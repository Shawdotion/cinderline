/* GENERATED from src/cloud-look.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* cloud-look.js (The air aloft 7.38): the sky's cloud drawn at its true heights, in the battle's picture and in the air
   viewer's, by walking each line of sight through the cloud's own density.

   What is drawn is the cloud the men see by (clouds.ts look(): the sky's own field at the place and the moment), so a
   break in a deck on the screen is a break a man looks through, and a cumulus that hides a helicopter from him hides it
   from the player too. One pass, written once, which each renderer calls into its own GL context with its own camera
   and light: the battle's (gl-world.js, a scene pass after the solid world and the water, from a man's eye, the free
   camera, a helmet camera, a sight's window, a telescope) and the air viewer's (air-view.js, IN THE AIR). Nothing here is
   read by the battle.

     THE SHAPE   The cloud's extinction beta (1/m) at a point, from the sky's own shape through its GLSL twin (sky.ts
                 shapeGLSL: the same maths, constants and noises the men's sight reads): each deck's pattern of breaks,
                 baked from the sky's integer hash worked bit for bit on the card, with its relief; and each cumulus cell,
                 its outline eroded by the billows and wisps, found through a grid of the cells over the place. So a line
                 the men walk at 40 m steps (clouds.ts lineTau) and a pixel's ray meet the same cloud.
     THE WALK    Each ray is cut to the bands the layers lie in, on a curved earth (a ray's height over the ground grows
                 by s^2 / 2R with its length s along the ground, so a deck at 1 km meets the horizon 113 km off), and
                 walked through them front to back: long steps through clear air (longer still where the cells' grid says
                 nothing stands near), and on meeting cloud its edge found by halving and short steps through it (some
                 36 m near, longer far off as a pixel's footprint grows), until nothing more could be seen through it or
                 the bands end; the eye may be under, inside or over any of them. One sample of the cloud a turn, whatever
                 it is for, so the shape's code is in the program once.
     THE LIGHT   The volume rendering equation along the ray: L = sum over the steps of T(t) S (1 - e^(-beta dt)), the
                 transmittance T = e^(-tau) of what lies in front (Beer-Lambert), each step's own share integrated over
                 its length so a thick step neither adds light nor loses it (Hillaire 2016, the energy-conserving step:
                 the integral of S e^(-beta x) over dt is S (1 - e^(-beta dt)) / beta, here with the scattering equal to
                 the extinction, water's albedo near one), its light taken where what it sends comes from (its emission's
                 centroid). The light S scattered toward the eye at a point (round four, see lightAt) is the sun's scattered
                 once, E_sun(h) p(theta) e^(-tau_sun), p a two-lobed Henyey-Greenstein phase (a strong forward lobe, the
                 silver lining round a cloud against the sun, and a weak backward one), tau_sun from a short walk toward
                 the sun (four steps, each twice the last from 25 m, three times with a low sun) and a deck's own rest to
                 its top; the sun's scattered many times, as the two-stream solution has light diffuse through a cloud
                 that does not absorb (Bohren 1987); and the sky's and the ground's by the point's height in its cloud (a
                 base sees the ground, a top the sky). E_sun(h) is the sun's light through the air at the point's height
                 (clouds.ts sunLight: Rayleigh and haze along the air mass), so a base at dusk is lit red while a top three
                 kilometres up is still white. Far cloud fades into the picture's haze.
                 (7.41.1) A cell's diffuse light leaks from its sides as diffusion in a column of its radius has it,
                 kappa / sinh(kappa) against the slab (lightAt); the sun's line goes on past the walk through the point's
                 own cell by its outline (cellRest) and through the cells that may stand between it and the sun
                 (cellsOver, from each cell's list, shadeLists), so at dusk a field stands in its neighbours' shadow; a
                 deck's top takes the sun at the slope of its own face (mode 4, the density's gradient); the ground's
                 light on a base is the ground as the battle draws it; the battle's picture rolls a bright cloud off by
                 its largest channel, keeping its hue.
                 (7.41.1's fixer) The roll-off is each channel's own with the hue held, so a noon top over the white is
                 white and a dusk face orange; a deck top's slope is its height's (deckSlope), not the density's over its
                 skin; another cell's shadow has a soft edge, over the light point's transport mean free path and the
                 sun's penumbra (cellsOver).
     THE COST    (Round four) The picture is the camera's own size, built up over the pictures: each walks one pixel of
                 each block of B x B (B 3 to 6 as the walk's time allows), in an ordered dither, through a point of the
                 pixel that moves visit by visit; the rest are brought forward from the camera's last picture, each
                 along its ray to the cloud's depth there, back by its layer's wind, through the last camera, held within
                 what the walked pixels round it show now (RESOLVE_FS). A ray walks only the stretches that can hold cloud:
                 each deck's slab, and the cumulus layer only between where the ray first meets a cell's bound and leaves
                 the last (the bounds pass, the cells drawn as prisms). Each camera times its own walk and walks a coarser
                 block when it costs more than LOOK.budget, only while that saves time. Each half is laid over the frame
                 pixel for pixel with its own depth, so the renderer's depth test cuts it per sample: a hill, an aircraft or
                 a man in front of the cloud keeps a sharp edge, one behind it is hidden, and one inside its front half
                 fades as it goes in. The back half writes its depth, so what is drawn after the cloud (crowns, smoke,
                 tracers, flames) is hidden behind the cloud as the men's sight has it.
                 (Round four's fixer) A still camera's picture is the mean of each pixel's own walks (its new walk's share
                 falling with its visits, HIST), held in place to the bit (the point taken through this camera and the last,
                 so the inverse's rounding cancels) and read by a cubic where it moved; held to what its walked corners show
                 by clipping toward their mean, not number by number; the back half kept as it is seen through the front, so
                 a mean of walks lays over the frame as the mean of what they would lay. The walk's samples are never cut,
                 and the block is chosen on medians of the walk's timings.
                 (7.41.1) The history is half the picture's size each way, walked on its own pixels (a block of 3 to 6 of
                 them: one ray in 36 to 144 of the picture's pixels, each history pixel walked as often as each picture
                 pixel was) and laid over the picture's own pixels by Catmull-Rom's cubic, so a lobe's silver rim stays a
                 pixel wide (COMP_FS, upAt). At full size the resolve alone was 0.66 ms of the pass at dusk; the walk
                 costs the same at a block of 6 or 8, its slowest rays' 48 samples the whole of its time. What is drawn
                 after the cloud may fade into it by its own distance instead of meeting its depth (cloudT: IN THE AIR).
                 (7.41.1's fixer) A still eye keeps its history where no walked corner sees cloud this picture (the
                 resolve), so a soft edge or a thin far cell is no longer cleared in whole blocks; the battle's walk is
                 begun on its card when the page is idle.

   CinderCloudLook.on = false draws no cloud; the battle and the air viewer are then drawn as before. LOOK.block the walk's
   finest block (3: one pixel in nine each picture), LOOK.floor its coarsest (6), LOOK.steps its most samples a ray,
   LOOK.sunSteps the sun walk's, LOOK.temporal false walks every pixel every picture, LOOK.adapt false holds LOOK.block,
   LOOK.budget (ms) the walk's, LOOK.bounds false walks the whole cumulus layer, LOOK.hist the history's numbers, LOOK.det
   the far detail's fade, LOOK.mq the walk's trades, LOOK.light the light's numbers, LOOK.ctrl the block's controller;
   (7.41.1) LOOK.half false keeps the history at the picture's own size (a number: the picture's pixels to the history's
   each way, 2 by default), LOOK.hist.keep false clears a still eye's history wherever no walked corner sees cloud,
   LOOK.cubicUp false lays a half-size history by the
   card's linear filter, LOOK.onePass lays both halves in one pass at the back half's depth (cheaper; but a thing inside a
   cloud's front half is then not veiled until the cloud's light falls to a half, and a thin cloud hides what is drawn
   after it); a renderer's hooks.depth false writes no depth, where it fades what it draws after into the cloud (cloudT);
   LOOK.stage, LOOK.dbg, LOOK.source, LOOK.compSource, LOOK.compFS, LOOK.marchPatch, LOOK.peek, LOOK.slices,
   LOOK.compRules, LOOK.standIn and LOOK.hist.freeze are for the measures. */
(function(root){
'use strict';
if(typeof document==='undefined')return;
const CL=()=>root.CinderClouds;
const LOOK     =root.CinderCloudLook={on:true,depth:true,block:3,floor:6,steps:48,sunSteps:4,temporal:true,adapt:true,budget:0.35,bounds:true,boundsFar:false,boundMargin:30,cut:30,det:[.12,.3],stats:{decks:0,cells:0,ms:0,bakes:0,maps:0}};

/* ---- the shaders --------------------------------------------------------------------------------------------------- */
/* the sky's hash and noise (sky.ts h3, vnoise, fbm), in 32-bit integers exactly as the battle works them */
const NOISE_GLSL=`
float h3(ivec2 i,int s){uint h=(uint(i.x)*0x27d4eb2du)^(uint(i.y)*0x165667b1u)^(uint(s)*0x2545f491u)^0x5bd1e995u;
 h=(h^(h>>15u))*0x85ebca6bu;h=(h^(h>>13u))*0xc2b2ae35u;h^=h>>16u;return float(h)*2.3283064365386963e-10;}
float vn(ivec2 ib,vec2 p,int s){vec2 fl=floor(p);ivec2 i=ib+ivec2(fl);vec2 f=p-fl,u=f*f*(3.-2.*f);
 float a=h3(i,s),b=h3(i+ivec2(1,0),s),d=h3(i+ivec2(0,1),s),e=h3(i+ivec2(1,1),s);
 return a+(b-a)*u.x+(d-a)*u.y+(a-b-d+e)*u.x*u.y;}`;
/* a triangle over the whole viewport */
const FULL_VS=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;
const QUAD_VS=`#version 300 es
layout(location=0)in vec2 aQ;
out vec2 vNdc;
void main(){vNdc=aQ;gl_Position=vec4(aQ,0.,1.);}`;
/* A deck's two samples of its noise baked over a square under the eye (the same integers, the same hash), each as it lies
   at the bake's time; between bakes the square slides on the deck's wind, as the pattern does (sky.ts mask: both samples
   move with the wind; only a sample's renewal, the minute's new wind, or the eye's going far makes a new bake). */
/* (Cloud shape) The pattern warped as the sky warps it (sky.ts fbmW): each sample's lattice bent by a value noise of twice
   its cells, read on its own lattice (its origin uIW, its fraction uFW, two to a sample), by uWp.x of a cell at most, with
   the sample's salt and the sky's warp salt (uWp.y) */
const BAKE_FS=`#version 300 es
precision highp float;precision highp int;
in vec2 vNdc;
uniform ivec4 uIB[2];uniform vec4 uFB[2];uniform ivec2 uSalt;uniform float uIs;
uniform ivec4 uIW;uniform vec4 uFW;uniform vec2 uWp;
uniform vec4 uJac;uniform float uJy;uniform vec3 uC;
out vec4 o;
${NOISE_GLSL}
void main(){
 vec2 en=uC.xy+vNdc*uC.z;
 vec2 q=vec2(uJac.x*en.x+uJac.y*en.y+uJac.z*en.x*en.y+uJac.w*en.y*en.y,uJy*en.y);
 vec2 f;int ws=int(uWp.y);
 for(int j=0;j<2;j++){int s=j==0?uSalt.x:uSalt.y;ivec2 iw=j==0?uIW.xy:uIW.zw;vec2 pw=(j==0?uFW.xy:uFW.zw)+q*(uIs*.5);
  vec2 d=uWp.x*vec2(vn(iw,pw,s+ws)-.5,vn(iw,pw,s+ws+1)-.5);
  vec2 p1=uFB[j].xy+q*uIs+d,p2=uFB[j].zw+q*(uIs*2.07)+2.07*d;
  float v=.62*vn(uIB[j].xy,p1,s)+.38*vn(uIB[j].zw,p2,s+1)-.5;if(j==0)f.x=v;else f.y=v;}
 o=vec4(f,0.,1.);
}`;
const BAKE_N=512,BAKE_HW=45000,BAKE_LAYERS=6;
/* THE SHAPE: the cloud's extinction at a point of the cloud's frame (e east, n north of the place, h m ASL), from the sky's
   own shape through its GLSL twin (sky.ts SHAPE_GLSL: skyDeckDensity, skyCellDensity, skyCellBeta; the same maths and
   constants as the men's sight reads, and the same two noises, uploaded from the sky's own arrays): each deck where its
   pattern (read back from its bake) passes the threshold its cover sets, with its relief and its thinning near a break;
   and each cumulus cell, an outline eroded by the billows and the detail, its water the parcel's by height times its
   share. The cells near a point are found in a grid over the place (each square of it lists the four largest cells whose
   outline reaches it), each cell's sixteen numbers (sky.ts cellShape) in a texture of their own after a texel of its bound. Far
   off, where a walked pixel spans a good part of a deck's pattern's cell, the deck goes to its mean (its cover), so it
   never shimmers. u: the point's height in its cloud, 0 at its base and 1 at its top (for the light from the sky and the
   ground). */
const SHAPE_GLSL=`
uniform int uN;
uniform vec4 uD[5];     // the slab (base less its relief, top with it, m ASL), beta (1/m), threshold
uniform vec4 uE[5];     // cover, 1/scale, kind (0 water, 1 ice, 2 fog, 3 the cumulus layer past its cells), the cells' reach (m)
uniform vec4 uWS[5];    // the two samples' weights
uniform vec4 uMC[5];    // its bake: middle e, n (drifted to now), half width, layer (-1 none)
uniform vec4 uK[35];    // its shape's numbers (sky.ts deckShape), seven a deck
uniform highp sampler2DArray uBake;
uniform vec4 uJac;uniform float uJy;   // the place's planet frame from e, n (clouds.ts look jac)
uniform vec4 uCu;       // the cumulus: base (m ASL), the tallest top, -, on
uniform vec4 uCgC;      // the near cells' grid: middle e, n, half width, its squares a side
uniform highp usampler2D uCg;   // (round four) both grids side by side, the near's squares then the far's: per square the cells (1 + their number), the most a cell stands over it; an empty square 0 and its clear distance
uniform highp sampler2D uCd;    // (round four) every cell's texels, 256 cells a row, the near from cell 0 and the far from 32768: its bound (middle, the square of its widest, its top), then its sixteen numbers; (7.41.1) then the cells that may stand between it and the sun (cellsOver)
uniform vec4 uCgF;      // the far cells' grid, as uCgC
uniform vec4 uCf;       // the far cells' drift on the layer's wind since they were listed (e, n m), the near cells' reach squared (m2), on
uniform float uStandIn; // (round four's fixer) the cumulus layer's stand-in past the far cells drawn (1) or not (0), by the eye's height over its top
float deckMask(int k,vec2 en){
 vec4 C=uMC[k];if(C.w<0.)return -1.;
 vec2 uv=(en-C.xy)/(2.*C.z)+.5;
 if(any(lessThan(uv,vec2(.002)))||any(greaterThan(uv,vec2(.998))))return -1.;
 vec2 v=textureLod(uBake,vec3(uv,C.w),0.).rg;
 return .5+uWS[k].x*v.x+uWS[k].y*v.y;}
/* (one texture and no division: the near and far cells in two of them, chosen by a condition, were both read, and the
   index divided in integers, five times a cell) */
vec4 cellTex(int i,int j){return texelFetch(uCd,ivec2((i&255)*7+j,i>>8),0);}
/* (round four) gCells: whether the cells are asked at all (a ray's own samples ask them only between where it first meets
   a cell's bound and where it leaves the last, the bounds pass's interval; its sun walk always) */
bool gCells=true;
/* (7.41.1) gCi: the cell that gives most of the extinction here (its index into the cells' numbers), or -1, so the light
   can follow the sun's line on through that cell past the end of its walk (cellRest) */
int gCi=-1;
/* ly: which layer gives most of the extinction here (the decks 0 to 4, the cells 5, and then a hundred-thousandth of the
   cell's radius in metres), so a pixel's history drifts on its own layer's wind and the light knows the cell's size */
float shapeAt(vec3 p,float lod,out float u,out float sk,out float ly){
 float b=0.,bm=0.;u=1.;sk=1e9;ly=5.;gCi=-1;
 vec2 q=vec2(uJac.x*p.x+uJac.y*p.y+uJac.z*p.x*p.y+uJac.w*p.y*p.y,uJy*p.y);
 /* (the loops bounded by the data, not by a constant: unrolled, the shape's code was written out once a deck and once a
    cell, and so large a program ran at a fraction of the card's speed) */
 int nd=min(uN,5);
 for(int k=0;k<nd;k++){
  vec4 D=uD[k];if(p.z<D.x||p.z>D.y)continue;
  vec4 E=uE[k],K0=uK[k*7];
  /* (the cumulus layer past its cells only beyond them) */
  float far=1.;if(E.z>2.5){far=smoothstep(E.w-3000.,E.w,length(p.xy))*uStandIn;if(far<=0.)continue;}
  sk=0.;
  /* (Cloud shape: a cirrus's ice read where it came from, its head up the shear, as the sky reads it: sky.ts fallShift;
     the shift in the planet's frame, and back to east and north for the bake, as bakeOf drifts it) */
  vec4 K3=uK[k*7+3];vec2 dq=skyFallShift(p.z,K0,K3,uK[k*7+6]),pe=p.xy;
  if(K3.w>.5){float dn=dq.y/uJy;pe+=vec2((dq.x-uJac.y*dn)/uJac.x,dn);}
  float m=deckMask(k,pe),fa=m<0.?1.:smoothstep(.08,.45,lod*E.y),dens=0.;
  /* (the cumulus layer past its cells, the drawing's stand-in for the cells past the far list's reach, 45 km in the battle
     and 50 in the air viewer, where the haze has taken three quarters of a cloud's light: a heap wherever its pattern is
     cloud, highest where the pattern stands furthest over its threshold and thinning to nothing at its edge and over its
     top's last third, so it reads as rounded heaps and not as boxes) */
  /* (Cloud shape: a heap a dome from nothing at its edge, not a wall of a third of the depth: seen 50 km off, walls of
     soft cloud stood up from the horizon as pillars) */
  if(fa<1.){if(E.z>2.5){float hh=K0.x+(K0.y-K0.x)*sqrt(smoothstep(D.w,D.w+.25,m));dens=m<D.w?0.:smoothstep(hh,hh-.3*(hh-K0.x),p.z)*smoothstep(D.w,D.w+.06,m);}
   else dens=skyDeckDensity(q+dq,p.z,m,K0,uK[k*7+1],uK[k*7+2],K3,uK[k*7+4],uK[k*7+5],uK[k*7+6]);}
  /* (far off, or past its bake, a deck is its mean: its cover through its slab. (Round four's fixer) The cumulus layer's
     stand-in is heaps, not a slab: its mean at a height is its cover times the share of its heaps that stand that high
     (their tops from 0.3 to all of its depth by the pattern, as above, each thinning over its top's last third: worked
     over the pattern, some 1 to a quarter of the depth, 0.74 at half, 0.18 at four fifths, none at the top), so it ends in
     a soft haze and not a level edge; as a slab, from 3 km up past the bake's square 45 km off, a grey band with a
     ruler-straight top ran along the whole horizon, the review) */
  if(fa>0.){float mn=p.z>=K0.x&&p.z<=K0.y?E.x:0.;if(E.z>2.5)mn*=1.-smoothstep(.25,1.,(p.z-K0.x)/max(1.,K0.y-K0.x));dens=mix(dens,mn,fa);}
  float bk=D.z*dens*far;
  if(bk>bm){bm=bk;u=clamp((p.z-K0.x)/max(1.,K0.y-K0.x),0.,1.);ly=float(k);gCi=-1;}
  b+=bk;
 }
 if(gCells&&uCu.w>.5&&p.z>=uCu.x&&p.z<=uCu.y){
  /* (past the near cells' reach, the far ones, as they were listed and moved on since by the layer's wind) */
  vec2 pc=p.xy;bool fr=dot(pc,pc)>uCf.z;
  if(fr){if(uCf.w<.5)return b;pc-=uCf.xy;}
  vec4 GC=fr?uCgF:uCgC;
  vec2 g=((pc-GC.xy)/GC.z*.5+.5)*GC.w;
  if(all(greaterThanEqual(g,vec2(0.)))&&all(lessThan(g,vec2(GC.w)))){
   uvec4 ids=texelFetch(uCg,ivec2(g)+ivec2(fr?int(GC.w):0,0),0);
   /* (a square no cell reaches holds its distance in squares to the nearest that one does: so much is clear round it) */
   if(ids.x==0u){sk=min(sk,max(0.,float(ids.y)-1.)*2.*GC.z/GC.w);return b;}
   sk=0.;
   /* (over the highest any of its cells stands over this square, nothing) */
   if(p.z-uCu.x>float(ids.w))return b;
   int nc=ids.z>0u?3:ids.y>0u?2:1;
   for(int j=0;j<nc;j++){
    /* (each slot by name: a vector indexed by a variable is copied out to memory by some compilers) */
    uint id=j==0?ids.x:j==1?ids.y:ids.z;
    int i=int(id)-1;
    /* (its bound first: outside its outline's widest, its anvil's for a cumulonimbus, or over its top, nothing, and its
       numbers left unread) */
    vec4 Bd=cellTex(i,0);vec2 rel=pc-Bd.xy;
    if(p.z>=Bd.w||dot(rel,rel)>=Bd.z)continue;
    vec4 S0=cellTex(i,1),S1=cellTex(i,2),S2=cellTex(i,3),S3=cellTex(i,4);
    if(p.z<S0.z)continue;
    float dn=skyCellDensity(rel,p.z,S0,S1,S2,S3);
    if(dn<=0.)continue;
    float bk=skyCellBeta(p.z,S0,S3)*dn;
    if(bk>bm){bm=bk;u=(p.z-S0.z)/max(1.,S0.w-S0.z);ly=5.+S1.x*1e-5;gCi=i;}
    b+=bk;
   }
  }
 }
 return b;}`;
/* (round four) The sky's twin as the drawing reads it: the very text sky.ts writes, with one thing more, the far detail.
   Its read of the detail noise is weighed by how well the step of the sample asking resolves it (gStep, the step's
   length, against the cell's own scale, uDetF: whole under the first, none over the second), the rest the noise's own
   mean, so the average thinning of a soft edge is kept while its wisps, which a step of a fifth of the cell's scale and
   more only aliases into noise, are left out. The cell's outline is the same billows' at every range. Should sky.ts's
   text change so that the two places are not found, the twin is used as written and every range reads the detail. */
let SHAPE_SRC     =null;
function shapeSrc(){
 if(SHAPE_SRC)return SHAPE_SRC;
 const K=root.CinderSky,N=K.shapeNoise();let m=0;for(let i=0;i<N.detail.length;i++)m+=N.detail[i];m/=255*N.detail.length;
 /* (7.41.1) the billows' mean bite, as the shape stretches them for it (sky.ts bm: 0.42 to 0.86 of their range to 0 to 1),
    worked over the noise itself: how far in from its outline a cell is cloud on the whole (cellRest) */
 let mb=0;for(let i=0;i<N.billow.length;i++)mb+=Math.min(1,Math.max(0,(N.billow[i]/255-.42)/(.86-.42)));mb/=N.billow.length;LOOK.stats.billowMean=+mb.toFixed(4);
 let g=K.shapeGLSL;const A='float skyBm(float b)',Bq='Dn=textureLod(uSkyDetail,vec3(rel,hb)*kd+S3.xyz,0.).r';
 if(g.includes(A)&&g.includes(Bq))g=g.replace(A,'float skyDetail(vec3 x,float ls){float k=uDetF.y>0.?1.-skySmooth(uDetF.x,uDetF.y,gStep/ls):1.;return k>.01?mix(SKY_DMEAN,textureLod(uSkyDetail,x,0.).r,k):SKY_DMEAN;}\n'+A).replace(Bq,'Dn=skyDetail(vec3(rel,hb)*kd+S3.xyz,S1.y)');
 else console.warn('Cinderline: the sky\'s cloud shape is not as the drawing knows it; the far detail is drawn as near.');
 SHAPE_SRC='\nfloat gStep=0.;uniform vec2 uDetF;const float SKY_DMEAN='+m.toFixed(5)+',SKY_BMEAN='+mb.toFixed(5)+';\n'+g+SHAPE_GLSL;
 LOOK.stats.detMean=+m.toFixed(4);
 return SHAPE_SRC;}
/* THE WALK (the walked pixels of one picture): see the head of the file */
const marchFS=(fin     ,shape     ,dbg      )=>`#version 300 es
${dbg?'#define CL_DBG 1\n#define LOOK_DBGL '+(dbg===2)+'\n':''}precision highp float;precision highp int;precision highp sampler2DArray;
uniform mat4 uInv;uniform vec3 uEye;uniform vec2 uFull;uniform float uRes,uPix,uG;
uniform vec4 uStep;     // the near step (m), its growth per metre of distance, the clear air's multiple, the most steps
uniform vec4 uLt;       // the sun walk's first step (m), its jitter (a share of it), each step's length over the last, the furthest walk (m)
uniform vec4 uPh;       // the phase: forward g, backward g, the backward lobe's weight, the picture's white (1 / sin 40 degrees)
uniform vec4 uMs;       // (round four) the light many times scattered: its strength at a lit face (its albedo over sin 40), 3/4 (1 - g), the sky's and the ground's shares
uniform vec3 uSun;uniform vec3 uSunT[12];uniform vec3 uAmb,uHor,uGnd;uniform float uVis;
uniform int uNSun;       // the sun walk's steps
uniform vec4 uMq;       // (round four) halvings to a cloud's edge near and far, the share of the picture under which a step reuses the last sun walk, where far begins (m)
uniform vec4 uLod;      // (round four) past where far begins: the steps' growth a metre, the clear air's multiple
uniform vec4 uSub;      // the walked pixels: every uSub.x-th pixel each way, from (uSub.y, uSub.z); the jitter's turn
uniform vec2 uPj;       // (round four) the ray's place in its pixel this visit (pixels from its middle)
uniform highp sampler2D uIv;   // (round four) each walked pixel's interval among the cells' bounds: its first entry, less its last exit (half metres)
uniform vec4 uIvOn;     // the intervals read (1) or not; the detail's fade over the step's length a cell's scale (from, to); counts read out (1)
${shape}
${fin}
/* (round four) the two halves' light and opacity, eight half floats in one texel, and their distances */
layout(location=0)out uvec4 oP;
layout(location=1)out vec4 oT;
uvec4 pack2(vec4 a,vec4 b){return uvec4(packHalf2x16(a.rg),packHalf2x16(a.ba),packHalf2x16(b.rg),packHalf2x16(b.ba));}
const float R2=12742000.;
/* the ray's height over the curved earth at distance t: h = e + dz t + c t^2, c = (1 - dz^2) / 2R */
float riseT(float H,float dz,float c){float a=H-uEye.z;return 2.*a/(dz+sqrt(max(0.,dz*dz+4.*c*a)));}
float fallT(float H,float dz,float c,out float t2){float a=uEye.z-H,disc=dz*dz-4.*c*a;
 if(dz>=0.||disc<0.){t2=-1.;return -1.;}float s=sqrt(disc);t2=(-dz+s)/(2.*c);return 2.*a/(-dz+s);}
vec2 span(float zb,float zt,float dz,float c){
 float e=uEye.z,t2,t3;
 if(e<zb)return vec2(riseT(zb,dz,c),riseT(zt,dz,c));
 if(e<=zt){float tb=fallT(zb,dz,c,t2);return vec2(0.,tb>0.?tb:riseT(zt,dz,c));}
 float ta=fallT(zt,dz,c,t2);if(ta<0.)return vec2(-1.);
 float tb=fallT(zb,dz,c,t3);return vec2(ta,tb>0.?tb:t2);}
/* (round four) the stretch of the ray layer k can hold cloud on (the decks 0 to 4, the cumulus layer 5): a deck's slab
   (the cumulus layer's stand-in only past the radius it begins at, where the ray's ground track leaves that circle); the
   cumulus layer's slab cut to the interval the cells' bounds give this ray */
vec2 spanK(int k,vec3 d,float c,float tMax,float tIn,float tOut){
 if(k<5){
  if(k>=uN)return vec2(-1.);
  if(uE[k].z>2.5&&uStandIn<=0.)return vec2(-1.);
  vec2 s=span(uD[k].x,uD[k].y,d.z,c);
  if(uE[k].z>2.5){float R0=uE[k].w-3000.,dd=dot(d.xy,d.xy),ed=dot(uEye.xy,d.xy),q=ed*ed-dd*(dot(uEye.xy,uEye.xy)-R0*R0);
   s.x=max(s.x,q>0.?(-ed+sqrt(q))/max(dd,1e-6):0.);}
  return vec2(s.x,min(s.y,tMax));}
 if(uCu.w<.5)return vec2(-1.);
 vec2 s=span(uCu.x,uCu.y,d.z,c);
 return vec2(max(s.x,tIn),min(min(s.y,tMax),tOut));}
/* the next stretch from t on that may hold cloud: where the first such span begins, and where the spans that overlap it
   end (found again at each end, not kept: an array kept through the walk held registers the walk needs) */
vec2 nextStretch(float t,vec3 d,float c,float tMax,float tIn,float tOut){
 float n0=1e9;
 for(int k=0;k<6;k++){vec2 s=spanK(k,d,c,tMax,tIn,tOut);if(s.x>=0.&&s.y>max(s.x,t))n0=min(n0,max(s.x,t));}
 if(n0>=1e8)return vec2(-1.);
 float te=n0;
 for(int r=0;r<2;r++)for(int k=0;k<6;k++){vec2 s=spanK(k,d,c,tMax,tIn,tOut);if(s.x>=0.&&s.y>max(s.x,t)&&s.x<=te+1.)te=max(te,s.y);}
 return vec2(n0,te);}
/* the step through cloud at distance t (m): some 36 m near, growing by 1.2 % of the distance, and past where far begins
   faster (the walk's own steps, below) */
float stepAt(float t){return max(uStep.x,t*uStep.y+max(0.,t-uMq.w)*uLod.x);}
float hg(float g,float mu){float g2=g*g;return (1.-g2)/(12.566371*pow(max(1e-4,1.+g2-2.*g*mu),1.5));}
vec3 sunAt(float h){float x=sqrt(max(0.,h-uG)/16000.)*11.;int i=int(min(10.,floor(x)));return mix(uSunT[i],uSunT[i+1],clamp(x-float(i),0.,1.));}
/* the optical depth toward the sun from p, where the sun walk ended, to the tops of the decks p is in: each its extinction
   at its cover (its mean through its breaks) over the slant to its top (the decks' own water, not the fog, not the
   cumulus layer's stand-in); the walk's four steps reach 375 m, and a deck is kilometres deep along a low sun's line */
/* (round four) with the sun under the horizon, a cloud aloft is lit from below: the way out is through the deck's base */
float deckRest(vec3 p){
 float r=0.;int nd=min(uN,5);bool dn=uSun.z<0.;
 for(int k=0;k<nd;k++){vec4 D=uD[k];if(p.z<D.x||p.z>=D.y||uE[k].z>1.5)continue;r+=D.z*uE[k].x*(dn?p.z-D.x:D.y-p.z);}
 return r/max(abs(uSun.z),.03);}
/* (round four) deep in deck k, below its relief and its top's skin: the way to the sun is the deck itself to its top
   (deckRest), with no walk, and its light is the deck's mean slope's (7.41.1: a function, worked where it is asked, not a
   flag kept through the walk).
   (Cloud shape) Where deep begins is dithered over 150 m by the walk's own jitter (jd, 0 to 1), so the history takes a
   mean of the two lights across it: one level for all, the walked light above it and the mean's below met in a line,
   which a deck's base, rising to it toward a break, drew as a contour round its thinning edge (the six-sided core in a
   stratocumulus at dusk, the 4 September frames) */
bool deepIn(int k,vec3 p,float jd){return k<5&&k<uN&&uE[k].z<.5&&uD[k].y-p.z>2.*uK[k*7].z+150.+150.*jd;}
/* (Cloud shape) The height of deck k's top over (e, n) xy as the sky's twin draws it before its skins and fine octaves:
   its relief's top, drawn in by its cells and lowered toward a break by its edge (skyDeckDensity's tl), from its baked
   pattern; past its bake, its slab's top */
float deckTl(int k,vec2 xy){
 vec4 K0=uK[k*7],K1=uK[k*7+1],K2=uK[k*7+2],K3=uK[k*7+3],K4=uK[k*7+4],K5=uK[k*7+5];
 float m=deckMask(k,xy);if(m<0.)return uD[k].y;
 vec2 q=vec2(uJac.x*xy.x+uJac.y*xy.y+uJac.z*xy.x*xy.y+uJac.w*xy.y*xy.y,uJy*xy.y),a=skyDeckA(q,K1,K3,uK[k*7+6]);
 float c=.5+K1.z*(skyBm(textureLod(uSkyBillow,vec3(a+K2.xy,K3.x),0.).r)-.5)+K1.w*(skyBm(textureLod(uSkyBillow,vec3(a+K2.zw,K3.y),0.).r)-.5);
 float base=K0.x,top=K0.y,mid=.5*(base+top),kk=(1.-K5.z)*(1.-skySmooth(K3.z,K3.z+K4.w,m)),cap=K5.z>.2?SKY_EDGEM:1e9;
 float ph=1.-K5.w*(1.-skySmooth(SKY_CL0,SKY_CL1,c)),t0=mid+(top+K0.z*(2.*c-1.)-mid)*ph;
 return t0-min(kk*(t0-mid),cap);}
/* (Cloud shape) The optical depth of the column over p up to the top of its own cloud (the independent column, Cahalan et
   al. 1994: each column of a broken cloud taken as a slab of its own depth): a deck's to its top there, its water through
   it; a cell's along the vertical through its outline (cellSpan up). What the sky and a high sun put on a cloud's top
   diffuses down through it (lightAt), so a deck's thin parts are bright from below and its thick middles dark */
float deckTv(int k,vec3 p){return k<5&&k<uN&&uE[k].z<.5?uD[k].z*max(0.,deckTl(k,p.xy)-p.z):0.;}
/* (Cloud shape) A deck's own thinness for the light many times scattered in it: ice (cirrus) lets its light through with
   little scattered more than once, its optical depth some 1 against a water deck's tens, so of the many-times light only
   the share 1 - e^(-tau) its depth scatters at all (its mean density some 0.4 over its slab); a water deck, 1 */
float deckThin(int k){return k<5&&k<uN&&uE[k].z>.5&&uE[k].z<1.5?1.-exp(-.4*uD[k].z*(uD[k].y-uD[k].x)):1.;}
/* (7.41.1's fixer) The slope of deck k's top at the light point p, for the light on its face (mode 4): the top's height H
   as the sky's twin draws it (skyDeckDensity, its numbers and noises), where the density is a half, H = tl - sT / 2 -
   cut (1 - b3): the relief's top tl (the pattern's two billows; lowered toward a break by its edge), the skin sT over
   which the density comes in, and the lobes' bite, cut times one less their noise b3. H is made of the card's linear
   reads and smooth steps, so it and its slope are continuous: the face's light changes as the lumps do, not in facets.
   Taken by central differences, the four turns j: 0 and 1 east and west, 2 and 3 north and south, each returning its
   share of dH/de or dH/dn. The relief over one and a half of the bake's texels (its pattern's edge read there, 176 m)
   and the lobes over one of theirs (some 75 m in a stratocumulus), or a pixel's footprint fp where that is more: closer
   than a texel, a linear read's slope is flat across the texel and steps at its edges. Far off, where the deck is drawn
   as its mean (shapeAt fa), so is its top: level. */
float deckSlope(int k,vec3 p,int j,float fp){
 vec4 K0=uK[k*7],K1=uK[k*7+1],K2=uK[k*7+2],K3=uK[k*7+3],K4=uK[k*7+4],K5=uK[k*7+5];
 float fa=smoothstep(.08,.45,fp*uE[k].y);if(fa>=1.||deckMask(k,p.xy)<0.)return 0.;
 float sg=(j&1)==0?1.:-1.,tx=1./(64.*max(K1.x,1e-7)),h1=max(max(3.*uMC[k].z/float(${BAKE_N}),tx),fp),h2=max(tx/SKY_DLOB,fp);
 vec2 e=j<2?vec2(sg,0.):vec2(0.,sg),p1=p.xy+e*h1,p2=p.xy+e*h2;
 float m=deckMask(k,p1);if(m<0.)m=K3.z+K4.w;
 vec2 q1=vec2(uJac.x*p1.x+uJac.y*p1.y+uJac.z*p1.x*p1.y+uJac.w*p1.y*p1.y,uJy*p1.y),a1=skyDeckA(q1,K1,K3,uK[k*7+6]);
 bool fib=K3.w>.5;
 float c0=textureLod(uSkyBillow,vec3(a1+K2.xy,K3.x),0.).r,c1=textureLod(uSkyBillow,vec3(a1+K2.zw,K3.y),0.).r;
 if(!fib){c0=skyBm(c0);c1=skyBm(c1);}
 /* (Cloud shape: the deck's own edge, its edg and edk, as the sky's density has them; the fine octaves are left out of
    the slope, which is the lumps' and the relief's, over a texel and more) */
 float c=.5+K1.z*(c0-.5)+K1.w*(c1-.5),base=K0.x,top=K0.y,rel=K0.z,relB=K0.w,mid=.5*(base+top),kk=(1.-K5.z)*(1.-skySmooth(K3.z,K3.z+K4.w,m)),cap=K5.z>.2?SKY_EDGEM:1e9;
 float ph=1.-K5.w*(1.-skySmooth(SKY_CL0,SKY_CL1,c));
 float t0=mid+(top+rel*(2.*c-1.)-mid)*ph,b0=mid-(mid-base+relB*(2.*c-1.))*ph,tl=t0-min(kk*(t0-mid),cap),bl=max(b0+min(kk*(mid-b0),cap),tl-1e4);
 if(fib)return (1.-fa)*sg*tl/(2.*h1);
 float sT=clamp(SKY_DSKT*(tl-bl),8.,SKY_DSKTM),cut=min(SKY_DERO*(rel+sT),.5*(tl-bl)),wn=K1.z+K1.w;
 vec2 q2=vec2(uJac.x*p2.x+uJac.y*p2.y+uJac.z*p2.x*p2.y+uJac.w*p2.y*p2.y,uJy*p2.y),al=vec2(q2.x*K1.x,q2.y*K1.x*K1.y)*SKY_DLOB;
 float zl=(p.z-base)*K1.x*SKY_DLOB;
 float b3=(K1.z*skyBm(textureLod(uSkyBillow,vec3(al+K2.xy,zl+K3.x),0.).r)+K1.w*skyBm(textureLod(uSkyBillow,vec3(al+K2.zw,zl+K3.y),0.).r))/max(1e-6,wn);
 return (1.-fa)*sg*((tl-.5*sT-cut)/(2.*h1)+cut*b3/(2.*h2));}
/* (7.41.1) The rest of the sun's line through cell i past q, where the sun walk ended still inside it: its optical depth,
   and its length (len). The walk's four steps reach 375 m (1 km with a low sun, 75 to 100 m past 8 km), and a cell is
   kilometres across: from the base of a tower at dusk its line toward a 3 degree sun runs along the base, where the cell
   holds least water (the adiabatic water grows from nothing at the condensation level), so the walk saw a tenth of an
   optical depth and the base was lit as if it faced the sun (orange-brown, the review); a far tower's 100 m walk lit
   its whole body as its own sunlit skin. The cell's outline (sky.ts cellR: a column of its radius to 0.4 of its depth,
   then a half ellipsoid of 0.6 of it, its turrets' mean cut taken off the dome) pulled in by the billows' mean bite
   (sky.ts cellDens: ERO lobes times one less the stretched billow, its mean SKY_BMEAN worked over the noise, and the
   decay's), inside which the cell is whole: so its water by height (skyCellBeta) at the stretch's middle over its
   length. Its anvil is left out.
   cellSpan: where the line q + s t (s toward the sun) is inside that outline, (entry, exit), empty when entry > exit; the
   column's circle between its base and 0.4 of its depth, and the dome's half ellipsoid (a sphere of radius R with the
   heights scaled by R / Hd) over it, joined (the outline is convex, so the two spans meet) */
/* (7.41.1's fixer) lr < 0: the outline as it is (cellRest). Else the outline grown by gr, lr plus the penumbra, the sun's
   angular radius (0.27 degrees) times the way to the cell's middle, for cellsOver's soft edge; R the outline's own
   radius (in the dome, of the sphere its heights are scaled to) */
/* (Cloud shape: along any way s, a unit vector: the sun's, or straight up for the column over a point, cellTv) */
vec2 cellSpan(int i,vec3 q,vec3 s,float lr,out vec4 S0,out vec4 S3,out float R,out float gr){
 S0=cellTex(i,1);vec4 S1=cellTex(i,2);S3=cellTex(i,4);
 float D=S0.w-S0.z,lob=SKY_LOBE*S1.y,bite=(SKY_ERO*(1.-SKY_BMEAN)+S1.z*SKY_DECAY)*lob,h0=S0.z+.4*D,zb=S0.z-h0;R=S1.x-bite;
 vec3 o=vec3(q.xy-S0.xy-(i>=32768?uCf.xy:vec2(0.)),q.z-h0);
 gr=lr<0.?0.:lr+.00465*length(o.xy);
 float Hd=.6*D*(1.-SKY_TUR*(1.-SKY_BMEAN))-bite,Rg=R+gr,Hg=Hd+gr;
 if(R<=0.||Hd<=0.)return vec2(1.,0.);
 float iz=abs(s.z)>1e-6?1./s.z:1e9;
 /* the column */
 float a=dot(s.xy,s.xy),b=dot(o.xy,s.xy),c=dot(o.xy,o.xy)-Rg*Rg,dc=b*b-a*c;
 vec2 tc=vec2(1.,0.);
 if(a>1e-8&&dc>0.){float r=sqrt(dc);tc=vec2(-b-r,-b+r)/a;}else if(c<0.)tc=vec2(-1e9,1e9);
 vec2 tz=abs(s.z)>1e-6?vec2(min((zb-o.z)*iz,-o.z*iz),max((zb-o.z)*iz,-o.z*iz)):(o.z>=zb&&o.z<=0.?vec2(-1e9,1e9):vec2(1.,0.));
 tc=vec2(max(tc.x,tz.x),min(tc.y,tz.y));
 /* the dome */
 vec3 o2=vec3(o.xy,o.z*Rg/Hg),s2=vec3(s.xy,s.z*Rg/Hg);
 float a2=dot(s2,s2),b2=dot(o2,s2),c2=dot(o2,o2)-Rg*Rg,d2=b2*b2-a2*c2;
 vec2 te=vec2(1.,0.);
 if(d2>0.){float r=sqrt(d2);te=vec2(-b2-r,-b2+r)/a2;
  if(abs(s.z)>1e-6){if(s.z>0.)te.x=max(te.x,-o.z*iz);else te.y=min(te.y,-o.z*iz);}else if(o.z<0.)te=vec2(1.,0.);}
 bool hc=tc.y>tc.x,he=te.y>te.x;
 return hc&&he?vec2(min(tc.x,te.x),max(tc.y,te.y)):hc?tc:te;}
float cellRest(int i,vec3 q,out float len){
 vec4 S0,S3;float R,gr;vec2 sp=cellSpan(i,q,uSun,-1.,S0,S3,R,gr);
 len=sp.x<=0.&&sp.y>0.?min(sp.y,uLt.w):0.;
 return len>0.?skyCellBeta(q.z+.5*len*uSun.z,S0,S3)*len:0.;}
/* (Cloud shape) the column over q through cell i to its outline's top: its optical depth by its water at the middle of
   the way (deckTv's twin for a cell) */
float cellTv(int i,vec3 q){
 vec4 S0,S3;float R,gr;vec2 sp=cellSpan(i,q,vec3(0.,0.,1.),-1.,S0,S3,R,gr);
 float len=sp.x<=0.&&sp.y>0.?sp.y:0.;
 return len>0.?skyCellBeta(q.z+.5*len,S0,S3)*len:0.;}
/* (7.41.1) The other cells on the line toward the sun past the walk's end (t0 from p): their optical depth, which takes
   the beam away (tg). With the sun low, the line runs tens of kilometres through the cumulus layer's heights (20 km to
   climb 1 km at 3 degrees): in a field of 25 % cover of cells 3 km across, the chance that it misses every cell is some
   (1 - c)^(4 L / (pi D)), a tenth, so most of a field at dusk stands in its neighbours' shadow and only the tops over
   them and its sunward edge glow. The walk reaches a kilometre and saw none of them: every sunward face of the field was
   lit orange to its base (the review's dusk). Each cell carries the cells that may stand between it and the sun (up to
   seven, the nearest upsun first, made with its numbers: cellGrid), and the line is followed through each of their
   outlines as cellRest follows it through its own.
   (7.41.1's fixer) Each caster's edge soft. Cut all or nothing by the stand-in's outline, every point of a face was in
   a caster's shadow or out of it, and the shadow of one tower on another had a ruler-straight edge, at dusk from 150 m
   up and from the ground (the fix review). But the light a cloud sends back from a point of its face went in up to a
   transport mean free path round it, 1 / ((1 - g) beta), some 130 m in a cumulus's water (lr: the multiply scattered
   light is most of a lit face's), and the sun is a disc half a degree across, so a caster 10 km off shades by degrees
   over 90 m more (the penumbra). So the line's share of shadow is that of a disc of lines of radius gr, the two summed,
   about it: by the line's chord through the outline grown by gr, its distance d from the outline's middle (a circle's:
   the column's, and the dome's in its heights' scaled frame), and so its depth into the outline x = R - d; the disc's
   share inside, smoothstep(-gr, gr, x) (EST: the exact share of a disc cut by a straight edge differs by under 4 % of the
   disc), lets through e^(-tau) of the chord of its lines half the disc's radius in, the rest all. Worked as a mean of
   the beam, T = 1 - f (1 - e^(-tau_c)), and given back as the optical depth -log T. Sampled a point of the disc each
   visit instead, the shadow's edge was a band of grain hundreds of pixels wide that the history took seconds to settle,
   and through the outline before the billows bite, times the cell's density at one point, the turrets of a dome's top
   were all or nothing on each line, and the mean of e^(-tau) over the visits let the setting sun through where they stand
   thick enough to stop it on every line (a mean of exponentials is not the exponential of the mean). */
float cellsOver(int ci,vec3 p,float t0,float lr){
 float tau=0.;vec4 C=cellTex(ci,5);int n=int(C.x);
 for(int j=0;j<n;j++){
  if(j==3)C=cellTex(ci,6);
  int m=(j+1)&3,fi=int(m==0?C.x:m==1?C.y:m==2?C.z:C.w);
  vec4 S0,S3;float R,gr;vec2 sp=cellSpan(fi,p,uSun,lr,S0,S3,R,gr);
  float a=max(sp.x,t0),b=min(sp.y,uLt.w);
  if(b>a){float L=sp.y-sp.x,hc=.5*L,Rg=R+gr,d=sqrt(max(0.,Rg*Rg-hc*hc)),f=smoothstep(-gr,gr,R-d),dr=min(d,R-.5*gr);
   float tc=skyCellBeta(p.z+.5*(a+b)*uSun.z,S0,S3)*2.*sqrt(max(0.,R*R-dr*dr))*(b-a)/max(L,1.);
   tau-=log(max(1e-4,1.-f*(1.-exp(-tc))));if(tau>8.)break;}}
 return tau;}
/* THE LIGHT at p, per unit of extinction, ts the optical depth toward the sun, in the renderer's units (its white is a
   white ground under the sun at 40 degrees: a radiance E sin 40 / pi, so the sun's irradiance E is pi / sin 40 of it).
   (Round four) Round three's octaves (Wrenninge 2015, a = b = c = 1/2, three of them) with a gain of 2.2 (EST) left a
   thick cloud's diffuse reflection at a third to an eighth of a white one's: a deck from above was a grey pillow. Now:
     ONCE   the sun scattered once toward the eye: E p(mu) e^(-tau), p the two-lobed Henyey-Greenstein phase (forward
            0.8, backward -0.25, a fifth of it, EST as before): pi p(mu) / sin 40 in the picture's units, worked once a ray;
     MANY   the rest, scattered many times, as diffusion has it, through the one cloud the point is in (the sun walk's
            depth up to its first clear sample; the clouds past that gap only take the beam away, e^(-tau)): a cloud of droplets scatters without absorbing (single
            scattering albedo 0.99999 in the visible), so what goes in comes out; its forward-peaked scattering (g 0.85 for
            water droplets in the visible, Hansen and Travis 1974) carries light deep before it turns, and the two-stream
            (Eddington) solution for such a layer lets through T = 1 / (1 + 3/4 (1 - g) tau) of the light that falls on it
            (Bohren 1987, Am. J. Phys. 55, 524; Bohren and Clothiaux 2006, ch. 6). So the light diffusing at a point tau
            from the sunlit face is the face's own, R mu0 / sin 40 (a white Lambert face, R the share of the reflection that
            is diffuse, 0.9), times T(mu0 tau): mu0 the sun's slope on the face (a deck's top: the horizontal's, sin of the
            sun's height; a cell: 1/2, the mean over a sphere's sunlit half), mu0 tau the depth under it. (7.41.1) A
            deck's top is a field of lumps, and a lump's face turned to the sun takes it at its own slope, n . s, its
            outward normal n from the slope of the top's height round the first lit point of the ray (the shape's own,
            mode 4, deckSlope); a face turned away is lit through the lump from faces that take it at the
            horizontal's, as before, so mu0 is the larger (joined smoothly, lightAt). A stratocumulus at 25 degrees: a
            face tilted 30 degrees to the sun takes 0.82 to the flat top's 0.42, nearly twice its light. A lit top is a
            white face; a hollow in a lump's shadow, tens of optical depths from the sun along its line, keeps some of it,
            grey; a cumulus's far side a tenth or so;
            A cell is not a slab: light diffusing into a column of cloud also leaks out of its sides. (7.41.1) Diffusion in
            a cylinder of radius R whose sides let the light go (the diffuse light falls to nothing at the extrapolated
            boundary, z_e = 2 / (3 (1 - g) beta) outside it: the Eddington, or Marshak, boundary) has its lowest mode
            J0(2.405 rho / R_e) e^(-2.405 x / R_e) along its axis, R_e = R + z_e; against a slab, whose diffuse light falls
            only linearly with depth (the two-stream law above), the column lets through kappa / sinh(kappa) as much at depth
            d, kappa = 2.405 d / R_e (Ishimaru 1978, Wave Propagation and Scattering in Random Media, ch. 9; Case and
            Zweifel 1967 for J0's first zero). d is the point's depth under the lit face, mu0 l, l its length in its cloud
            along the sun walk (each step counted by its own opacity) and the rest of the line through its cell past the
            walk's end (cellRest); R the cell's own radius; beta the walk's mean extinction, tau over l. For small d the
            factor is 1 - kappa^2 / 6: the column loses nothing the slab does not until the depth is a good part of its
            radius, and then dies away as e^(-kappa).
            Rounds three and four multiplied the slab's law by e^(-pi l / r), r at most 400 m (EST). That counted the
            slab's own fall with depth a second time (it is linear in l where the slab's is), and on a scale of the radius
            where the diameter and the extrapolation belong: a fold in a cumulus seen from 3 km, its sun line 200 m through
            the lobe beside it (tau 20), kept 0.20 of its diffuse light where diffusion keeps 0.97, and the tops were
            dotted with charcoal holes (Swiss cheese, the 7.38 review);
     SKY    the sky's light, its colour as the picture has it, at uMs.z of it on a top and three tenths of that on a base
            (a base sees the sky only round its sides), and the ground's thrown back at uMs.w on a base, a third of that on
            a top (EST: the sky gives some 15 % of a clear day's light on level ground, a meadow sends back 15 to 20 %).
     (Cloud shape) THE COLUMN  What the sky puts on a cloud's top, and a high sun, diffuse down through the column over
            the point (tv, its optical depth to its cloud's top there: deckTv, cellTv) and keep the two-stream share
            T(tv) = 1 / (1 + 3/4 (1 - g) tv) of it, the law MANY uses for the sun's (the independent column, Cahalan et al.
            1994). So the sky's share at a point runs from the whole of it at a top (tv 0) down to the three tenths a base
            sees round its sides, by T(tv), not by the point's height in its cloud: a base under a cell's thin rim is
            bright and one under its thick middle dark (a stratocumulus 290 m thick there keeps 0.41, 50 m thick 0.80);
            and of a deck the side's share is the sky its breaks leave open, 1 - 0.8 of its cover. The sun's diffuse
            light on a deck is the larger of the walk's (along the sun's line, the side a low sun lights) and the
            column's, sin h T(tv), the top's. By the height in the cloud every base was one flat grey, the slabs and
            lozenges of 7.53's dusk frames.
   No gain is left to set by eye. */
float phaseOnce(float mu){return uPh.w*3.14159265*mix(hg(uPh.x,mu),hg(uPh.y,mu),uPh.z);}
/* the column's share against the slab's at depth d (m) in a cell of radius rc, mean extinction bb (see MANY) */
float columnLeak(float d,float rc,float bb){float k=min(40.,2.40483*d/(max(rc,50.)+.5/(uMs.y*max(bb,1e-4))));return k>1e-3?2.*k/(exp(k)-exp(-k)):1.;}
vec3 lightAt(vec3 p,float u,float ph,float ts,float tg,bool deck,float li,float rc,float mu,float tv,float cov,float thin){
 vec3 sc=sunAt(p.z)*exp(-tg);
 /* (7.41.1's fixer) a deck's face: the larger of its own slope to the sun and the flat top's, joined smoothly over a
    tenth (the expected larger of the two over the spread of slope within a few mean free paths of the point, some 0.04,
    EST): taken by max, the light's change of slope where the two met drew a crease along the lumps */
 float s0=max(abs(uSun.z),.02),dm=mu-s0,kn=max(.1-abs(dm),0.),Tv=1./(1.+uMs.y*tv);
 float m0=deck?s0+max(dm,0.)+2.5*kn*kn:.5,ms=uMs.x*m0/(1.+uMs.y*m0*ts)*(deck?1.:columnLeak(m0*li,rc,ts/max(li,1.)));
 if(deck)ms=max(ms,uMs.x*s0*Tv)*thin;
 float side=deck?.3*(1.-.8*cov):.3;
 return sc*(ph*exp(-ts)+ms)+uAmb*(uMs.z*mix(side,1.,Tv))+uGnd*(uMs.w*(1.-.67*u));}
void main(){
 /* (round four) the ray through a point of its pixel that moves visit by visit (uPj, Halton's 2 and 3), so the history
    gathers the pixel's whole footprint and an edge is antialiased, not stepped at the pixel's middle */
 vec2 lp=floor(gl_FragCoord.xy)*uSub.x+uSub.yz+.5,ndc=(lp+uPj)*uRes/uFull*2.-1.;
 vec4 a=uInv*vec4(ndc,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);
 float c=(1.-d.z*d.z)/R2,tq,ih=1./max(length(d.xy),1e-3);
 /* the ground first: a ray that comes down to the place's ground before a slab sees none of it */
 float tG=1e9;
 if(uEye.z>uG){float x=fallT(uG,d.z,c,tq);if(x>0.)tG=x;}
 float tMax=min(tG,uLt.w);
 /* (round four) The stretches of the ray that can hold cloud: each deck's slab, and the cumulus layer's slab cut to the
    interval the cells' bounds give this ray (where it first meets a cell's bound, where it leaves the last: drawn as
    solids in the bounds pass), so a ray that passes between the cells walks none of the layer, and one that meets them
    walks only from the first to the last. Round three walked the whole layer wherever a cell might be: from the ground
    two thirds of a ray's samples, from 3 km up four fifths, were clear air. */
 vec2 iv=uIvOn.x>.5?texelFetch(uIv,ivec2(gl_FragCoord.xy),0).rg*2.:vec2(0.,-1e9);
 float tIn=iv.x>1e5?1e9:max(0.,iv.x*.998-20.),tOut=-iv.y*1.002+20.;
 /* (only the near cells' bounds drawn: past where the ray's ground track leaves their reach, every cell is asked) */
 if(uIvOn.x>.5&&uIvOn.y>.5&&uCf.w>.5){float dd=dot(d.xy,d.xy),ed=dot(uEye.xy,d.xy),q=ed*ed-dd*(dot(uEye.xy,uEye.xy)-uCf.z);
  if(q>0.){float tf=max(0.,(-ed+sqrt(q))/max(dd,1e-6));tIn=min(tIn,tf);tOut=1e9;}}
 oP=uvec4(0u);oT=vec4(-1.,-1.,-1.,0.);
#ifdef CL_DBG
 oT=vec4(tIn,tOut,0.,0.);
#endif
 vec2 st=nextStretch(0.,d,c,tMax,tIn,tOut);
 if(st.x<0.)return;
 float t=st.x,te=st.y;
 float PH=phaseOnce(dot(d,uSun));
 /* (a pixel's own offset into its first step, so the steps' edges do not draw rings)
    (7.41.1) Each walked pixel's own, from a hash of where it is (the sky's mix of 32-bit integers), and each of its visits
    the next of the golden ratio's sequence (uSub.w, by the pixel's own visits). Jimenez's interleaved gradient noise,
    taken over the picture's pixels at the walk's stride of 6, gave the next walked row an offset 0.86 of a step on from
    this one's everywhere, a ramp down the picture; and by the picture's count, a pixel walked once in 36 pictures took
    one of four offsets in all its visits (36 times 0.618 is 0.25 past a whole), so its history's mean was of four.
    (7.41.1's fixer) The hash of the history's own pixel the ray is walked for (lp), not of the walked picture's pixel:
    that is one for every place of the block, so all the pixels of a block took the same numbers through a round of the
    block, and anything drawn by them showed the block, a chequer of 8-pixel squares on the soft shadow of one tower on
    another at dusk */
 uvec2 hp=uvec2(lp);uint hh=(hp.x*0x27d4eb2du)^(hp.y*0x165667b1u)^0x5bd1e995u;hh=(hh^(hh>>15u))*0x85ebca6bu;hh=(hh^(hh>>13u))*0xc2b2ae35u;hh^=hh>>16u;
 float jit=fract(float(hh)*2.3283064365386963e-10+uSub.w);
 /* (and its own length to the sun walk's first step, 0.6 to 1.4 of it, each picture another: four samples at fixed
    distances read a deck's or a lobe's surface in steps, which drew bands of light in contours, the look review) */
 float jr=fract(52.9829189*fract(dot(lp+vec2(17.,5.),vec2(.06711056,.00583715)))+uSub.w*1.7)-.5,jsn=1.+uLt.y*jr;
 /* (Cloud shape) In a cell the walk's two steps start at 0.6 to 1.4 of the first step's length whatever LIGHT.jit says:
    where the line to the sun leaves a cell's flank between them the light changed in a step, and a big cumulus's flank
    kept two faint bands along its outline; dithered, each pixel's history takes the mean, and the steps go. (A deck top's
    walk keeps its fixed steps: its jitter made specks on sunlit tops in round four) */
 float jsc=1.+.8*jr;
 float TA=1.,TB=1.,s0=-1.,s1=-1.;vec3 LA=vec3(0.),LB=vec3(0.),Sl=vec3(-1.);bool inB=false;
 /* One sample of the cloud a turn, whatever it is for (one call: the shape's code is in the program once), by the walk's
    state: 0 long steps through clear air, 1 short steps through cloud, 2 halving toward cloud's edge, 3 the walk toward
    the sun from a step's light point. A step through cloud is the short step's sample, its edge's halvings when it
    comes in from clear air, then its sun walk, then its share of the light. */
 int most=int(uStep.w),nSun=uNSun,nSunH=uNSun,mode=0,empty=0,nb=0,js=0,it=0,nw=0;
#ifdef CL_DBG
 int cC=0,cS=0,cH=0,cL=0;vec4 dL=vec4(-1.);
#endif
 float tsL=-1.,tClr=t,tThin=-1.,bThr=0.,dt=0.,tm=t,lo=0.,hi=0.,bS=0.,uS=1.,ts=0.,ss=0.,ds=0.,tl=0.,lyS=5.;vec3 pl=vec3(0.);
 /* (7.41.1) the cell the step's sample lay in (gCi): a walk that ends still inside its cell goes on through it by its
    outline (cellRest); and the last cell the other cells' shadow was taken for on this ray, and that shadow (cellsOver,
    taken once a cell a ray meets: the lines from its light points are a few hundred metres apart, the cells that shade
    them kilometres off, and taken at every walk it was a third of a millisecond of the walk at dusk) */
 int ciS=-1,ciO=-1;float tgO=0.;
 /* (round four) the sun walk's depth in two: ts through the cloud the point is in, up to the walk's first sample in clear
    air past its first 150 m, through which the light diffuses; tg past that gap, other clouds, which only take the beam
    away (the light a far cloud scatters spreads before it gets here: wisps under a deck at dusk, the cells a kilometre
    off along the sun's line, glowed orange through thirty optical depths of separate clouds; but a lump of a deck's top
    a hundred metres off still lights the hollow beside it, which went black when any clear sample was a gap). Only a
    cell's walk is split: a deck's breaks are holes in its own layer, and the rest of the way to its top (deckRest) is its
    own, which the diffusion carries; tgL the last walk's */
 float tg=0.,tgL=0.;bool gap=false;
 /* (round four's fixer) li: the sun walk's length in the point's own cloud, up to the gap, for the diffuse light's leak
    (lightAt): each step's length times its own opacity, 1 - e^(-beta ds), so a step through thick cloud counts whole, a
    wisp's next to nothing, and the length grows smoothly as a sample comes into the cloud's soft edge (counted whole
    wherever its sample was any cloud, the length took the five values the walk's four steps can sum to, and the faces
    were lit in flat bands with hard edges between); liL the last walk's */
 float li=0.,liL=0.;
 /* (7.41.1) muL: the slope of the sun on the face of the deck's top this ray first lights (its outward normal, from the
    slope of the top's height round the light point, mode 4, deckSlope), or -2 when there is none; the slope is summed in
    the sun walk's own ts and tg, which its walk begins at nought just after (a vector of its own, live through the whole
    walk, cost every scene's walk a little) */
 float muL=-2.;
 /* (Cloud shape) tv: the column over the light point to its cloud's top (deckTv, cellTv), taken with each new walk and
    kept with its depth for the steps that reuse it (tvL) */
 float tv=0.,tvL=0.;
 /* (the cloud's depth for the history: the mean distance of what the eye sees of it, each step weighed by the share of
    the picture it gives, w = T (1 - e^(-beta dt)); and the layer that gave the most) */
 float zw=0.,ww=0.,lyM=-1.;
 /* (the pixel's own offset never past half its first band's span, nor any step past the band's end: a ray that crossed
    a few tens of metres of a deck, from an eye in its base, was sampled beyond it or not, pixel by pixel, a lattice of
    holes to the ground under an overcast, the look review's IN THE AIR)
    (7.41.1) The offset is a share of the step where the stretch begins, and every stretch has its own (only the first
    had one); each visit's another (uSub.w). The clear air's steps after it are dithered each (mode 0). */
 t+=jit*min(stepAt(t),.5*(te-t));
 for(;it<most;it++){
  if(mode<2&&t>=te){
   /* the next stretch after t */
   st=nextStretch(t,d,c,tMax,tIn,tOut);
   if(st.x<0.)break;
   t=st.x;te=st.y;
   tClr=t;mode=0;empty=0;
   t+=jit*min(stepAt(t),.5*(te-t));}
  vec3 ps;float tb=0.;
  /* (the step: some 36 m near, growing by 1.2 % of the distance as a pixel's footprint grows; past where far begins
     growing faster, and the clear air's longer, the far level of detail: a far cumulus is walked as a soft heap, its
     outline found by the same halving, its inside in a few long steps the history averages) */
  if(mode<2){float fz=max(0.,t-uMq.w),dtF=stepAt(t);dt=min(mode==1?dtF:dtF*(fz>0.?uLod.y:uStep.z),max(te-t,1.));tm=t+.5*dt;tb=tm;}
  else if(mode==2)tb=.5*(lo+hi);
  /* (the detail as far as this sample's step resolves it: the shape weighs its read by the step against the cell's own
     scale, uDetF; mode 4 reads round the light point itself, deckSlope) */
  if(mode<3){ps=uEye+d*tb;ps.z+=c*tb*tb;gCells=tb>=tIn&&tb<=tOut;gStep=dt;}else if(mode==3){ps=pl+uSun*(ss+.5*ds);gCells=true;gStep=ds;}
  else{ps=pl;gCells=true;gStep=0.;}
  /* (its outputs declared apart from the call: declared in the call's own statement, the translation for the card left
     the layer at its first value whatever the shape wrote, round four's first light took every deck for a cell)
     (7.41.1's fixer) In mode 4 the turn's read is of the deck top's height round the light point (deckSlope), not of the
     density: the density goes from nothing to whole through the top's skin, tens of metres, and four samples of it round
     the point, each in or out, gave the face a few normals only, flat cream facets with ruler-hard edges mid-deck (the fix
     review, scabove) */
  float u=1.,sk=0.,ly=5.;
  float b=mode==4?deckSlope(min(int(lyS+.5),4),pl,js,tl*uPix):shapeAt(ps,tm*uPix,u,sk,ly);
#ifdef CL_DBG
  if(mode==0)cC++;else if(mode==1)cS++;else if(mode==2)cH++;else cL++;
#endif
  bool step=false,fin=false;
  if(mode==0){
   /* clear air: on, past whatever the cells' grid says is clear round here */
   /* (7.41.1) Each clear step's length dithered about its own, 0.5 to 1.5 of it by the golden ratio's sequence from the
      pixel's offset, so the lattice of clear steps is the pixel's and the visit's own. Clear steps are four times a
      cloud's, and more past 8 km (1.2 km at 17 km); the offset into the first step, a share of the near step, moved the
      lattice a quarter of one, so a turret thinner than a clear step was met by the rows of rays whose lattice fell on
      it and missed by the rest, the same rows every visit, and the far towers and cells were drawn in horizontal bands
      (a column through a dusk tower 17 km off: rows 367, 368, 372, 373 and 378 missed it and took the cloud 24 km off
      behind it, in two walks of different offsets alike). Now such a turret is met on its share of the visits, and the
      history takes their mean: grain at first, that the history averages, not bands it keeps. Past where far begins
      only: nearer, the clear steps are 140 to 380 m and the cells' thin fringes, met each visit or never, are drawn
      whole or not at all as before (dithered there too, the sight's cloud was drawn on 1.6 % fewer of its rays in cu30)
      (7.41.1's fixer) Tried: past far, in a square a cell of the grid reaches, the clear step the cloud's own, so a far
      turret is met on every visit. The far rays then ran out of their 48 samples in the cumulus layer and were closed
      with their last light, flat lavender patches with hard edges on the towers at dusk; and the low sky's far bank,
      drawn on 68 % of its rays where the men's sight sees it as reviewed, was drawn on 79 to 92 % with or without it,
      once a still eye's history kept the thin far cells its walked corners missed (the resolve). Left out. */
   if(b>0.)mode=1;else{tClr=tm;t+=max(dt*(tm>uMq.w?.5+fract(jit+float(it)*.618034):1.),sk*ih);}
  }else if(mode==1){
   if(b<=0.){empty++;tClr=tm;tsL=-1.;t+=dt;if(empty>3)mode=0;}
   else{empty=0;bS=b;uS=u;lyS=ly;ciS=gCi;
    /* (a step stays short in thin cloud too: a cumulus's wisps lie on its dense core, and a thin sample's step stretched
       into it put its light deep in the core's shadow, a dark dot on a sunlit face) */
    /* coming into thick cloud from clear air: its edge found by halving between the last clear point and this one (to
       a thirty-second), and the step begun there; a cumulus's water puts a mean free path of 5 to 20 m into it, so a step of
       30 m begun anywhere drew its face mottled */
    if(tClr>=0.&&b*dt>.3){lo=tClr;hi=tm;nb=0;bThr=0.;mode=2;}
    /* (and coming into thick cloud from a thin fringe: where it thickens found the same way, between the fringe's sample
       and this one; begun at the thin step's end, the thick step's light lay up to a step inside the lobe's sunlit face,
       in its own shadow, a grey dot on a white top wherever a fringe lay thinner than a step over a core, in rings along
       the noise's contours, the look review) */
    else if(tThin>=0.&&b*dt>.3){lo=tThin;hi=tm;nb=0;bThr=.3/dt;mode=2;}
    else step=true;}
  }else if(mode==2){
   if(b>bThr){hi=tb;bS=b;uS=u;lyS=ly;ciS=gCi;}else lo=tb;
   /* (the edge found, the step begun there takes its own sample at its middle next) */
   nb++;if(nb>=int(tm>uMq.w?uMq.y:uMq.x)){t=hi;tClr=-1.;tThin=-1.;mode=1;}
  }else if(mode==4){
   /* (7.41.1) the deck top's face: (7.41.1's fixer) its outward normal from the slope of its height, east (the first two
      turns' terms summed in ts) and north (the last two's in tg), n = (-dH/de, -dH/dn, 1) made a unit */
   if(js<2)ts+=b;else tg+=b;js++;
   if(js>=4){muL=dot(normalize(vec3(-ts,-tg,1.)),uSun);js=0;ts=0.;tg=0.;li=0.;mode=3;}
  }else{if(b<=0.&&ds>150.&&lyS>4.5)gap=true;if(gap)tg+=b*ds;else{ts+=b*ds;li+=ds*(1.-exp(-b*ds));}ss+=ds;ds*=uLt.z;js++;
   if(js>=nSunH){vec3 qe=pl+uSun*ss;ts+=deckRest(qe);
    /* (7.41.1) a cell's walk that ends still inside it (its last sample, this one, in cloud): the rest of the line
       through it; and the cells between it and the sun past the walk */
    /* (Cloud shape: after the two short steps, whether or not the last fell in a fold between lobes: inside the outline
       the fold is walled by cloud, and taken as clear the point was lit as a sunlit face) */
    if(lyS>4.5&&ciS>=0){if(!gap&&(b>0.||nSunH<=2)){float lr;ts+=cellRest(ciS,qe,lr);li+=lr;}
     /* (7.41.1's fixer) the other cells' shadow, its edge soft over a transport mean free path of the light point's
        cell, 0.75 / (uMs.y beta), beta its whole cloud at the point's height (its water there, skyCellBeta), no more
        than its radius, and the penumbra (cellsOver) */
     if(ciS!=ciO){tgO=cellsOver(ciS,pl,ss,min(.75/(uMs.y*skyCellBeta(pl.z,cellTex(ciS,1),cellTex(ciS,4))),(lyS-5.)*1e5));ciO=ciS;}tg+=tgO;}
    fin=true;tsL=ts;tgL=tg;liL=li;}}
  if(step){
   /* the step's light where what it sends to the eye comes from: its emission's centroid, 1/beta - dt e^(-beta dt) /
      (1 - e^(-beta dt)) into it (half the step when thin, a mean free path when thick); the sun walk from there, four
      steps each twice the last */
   float ex=exp(-bS*dt),xc=bS*dt>.01?1./bS-dt*ex/(1.-ex):.5*dt;tl=t+xc;
   pl=uEye+d*tl;pl.z+=c*tl*tl;ss=0.;ds=uLt.x*jsn;js=0;
   vec3 sc=sunAt(pl.z);
   /* (a step that sends the eye little, within two of the last walk, takes that walk's depth: the light changes slowly
      along a ray inside a cloud, and a thin fringe is many such steps) */
   float w=TA*TB*(1.-ex);
   /* (past 8 km, where a walked pixel spans some 30 m and more, two steps of the sun walk, the first two, and three
      halvings to a cloud's edge: the trade that keeps a field of towering cumulus under a deck in its time) */
   nSunH=tm>uMq.w?min(nSun,2):nSun;
   /* (Cloud shape) In a cell, two steps (25 and 50 m, the lobes shading one another) and the rest of the sun's line
      through the cell's own outline taken whole (cellRest, from the walk's end): with its jitter off since round four
      (it made specks on sunlit tops) the walk's samples stood at fixed distances, 25, 75, 175 and 375 m, and the light
      jumped each time one left the cloud, so a big cumulus's sunlit flank met its shaded base in four or five steps of
      light along its outline (the 11 July day frames). The outline's chord is continuous, so the steps go */
   if(lyS>4.5&&ciS>=0){nSunH=min(nSunH,2);ds=uLt.x*jsc;}
   /* (round four) deep in a deck, below its relief and its top's skin, the way to the sun is the deck itself to its top:
      its mean extinction over the slant (deckRest), with no walk; the walk is kept in the top's lumps, where they shade
      one another, and near a cell. From under a deck at dusk a ray's every step walked toward the sun, ten samples a
      pixel of its twenty-two. */
   int kd=int(lyS+.5);
   if(deepIn(kd,pl,jit)){ts=deckRest(pl);tg=0.;tsL=ts;tgL=0.;li=0.;liL=0.;nw=0;tv=deckTv(kd,pl);tvL=tv;}
   else if(nSunH>0&&sc.r+sc.g+sc.b>1e-4&&(tsL<0.||w>uMq.z||nw>=2)){ts=0.;tg=0.;li=0.;gap=false;nw=0;tv=kd<5?deckTv(kd,pl):ciS>=0?cellTv(ciS,pl):0.;tvL=tv;
    /* (7.41.1) the first face of a deck's top this ray lights: its slope to the sun first (mode 4), then the walk; in
       the deck's upper half only, where its lumps are (its base is flat, and a base seen from below has no lumps to
       light: four samples a ray for nothing in a deck seen from under it) */
    mode=kd<5&&kd<uN&&uE[kd].z<.5&&muL<-1.5&&uSun.z>0.&&pl.z>.5*(uK[kd*7].x+uK[kd*7].y)?4:3;continue;}
   else{ts=max(tsL,0.);tg=tgL;li=liL;tv=tvL;nw++;}
   fin=true;
  }
  if(fin){
   int kl=min(int(lyS+.5),4);
   vec3 Ls=lightAt(pl,uS,PH,ts,tg,lyS<4.5&&uE[kl].z<2.5,li,(lyS-5.)*1e5,deepIn(int(lyS+.5),pl,jit)?-2.:muL,tv,uE[kl].x,lyS<4.5?deckThin(kl):1.);
#ifdef CL_DBG
   if(dL.x<0.)dL=vec4(ts,lyS,tg,bS);
#endif
   float ex=exp(-bS*dt),hz=exp(-tm/uVis);
   Sl=Ls*hz+uHor*(1.-hz);vec3 S=Sl*(1.-ex);
   float w=TA*TB*(1.-ex);zw+=w*tl;ww+=w;
   /* (the pixel's layer: the one whose step made it half opaque) */
   if(!inB){LA+=TA*S;if(s0<0.)s0=max(t,.5);float Tn=TA*ex;if(Tn<=.5){s1=max(t+log(2.*TA)/bS,s0);inB=true;lyM=lyS;}TA=Tn;}
   else{LB+=TB*S;TB*=ex;}
   tThin=bS*dt>.3?-1.:tm;
   t+=dt;mode=1;tClr=-1.;
   /* (nothing more would be seen through it: what is left of the line is cloud like this step's, so its light closes the
      picture and nothing behind shows; left open, the last 3 % let a sun's disc behind a deck 7 km deep show through it
      crisp, the look review's frame from IN THE AIR) */
   if(TA*TB<.03){vec3 Sx=S/max(1e-4,1.-ex);zw+=TA*TB*tl;ww+=TA*TB;if(inB){LB+=TB*Sx;TB=0.;}else{LA+=TA*Sx;TA=0.;}break;}
  }
 }
 /* (a ray whose samples ran out inside cloud, not in clear air between it: what is left of it is cloud like its last
    step, so its light closes the picture; an eye under a nimbostratus 7 km deep spent its samples in the deck's soft base,
    and the sun's disc came through the rest, dotted pixel by pixel, the look review's IN THE AIR.
    Round four found why that went on in the film's first second: the pilot at the deck's base, each 36 m step walked four
    samples toward the sun, and a ray's 64 were spent 757 m in with 8 % of the beam left (opacity 0.92, the sun behind a
    thousand times the picture's white); its last sample fell in the base's relief, in clear air, so this close did not
    take it. Now a deck's deep inside takes its depth to the sun from its top (deckRest, no walk), and a ray that runs out
    still inside a stretch that holds cloud is closed whatever its last sample was) */
 if(it>=most&&Sl.x>=0.&&(mode>=2||(mode==1&&empty==0)||t<te)){zw+=TA*TB*t;ww+=TA*TB;if(inB){LB+=TB*Sl;TB=0.;}else{if(s0<0.)s0=max(t,.5);LA+=TA*Sl;TA=0.;}}
 /* (the walk's own counts, for the measures: clear air, steps in cloud, halvings, the sun walk) */
#ifdef CL_DBG
 oP=floatBitsToUint(LOOK_DBGL?dL:vec4(float(cC),float(cS),float(cH),float(cL)));oT=vec4(tIn,tOut,float(it),1.-TA*TB);return;
#endif
 float aA=1.-TA,aB=1.-TB;
 /* (round four's fixer) The back half kept as it is seen: its light through the front half (times TA), and the opacity
    of the two together, 1 - TA TB; the composite takes the front's out of it again (COMP_FS). So both halves are sums
    over the walk, and the mean of a pixel's walks laid over the frame is the mean of what each walk would lay: kept as
    its own light and opacity, a back half (the cloud's shaded inside) averaged with walks that missed the cloud, under a
    front half averaged the same way, was laid under too thin a front, and the edges of thin far cells, where a pixel's
    walks part between cloud and sky, went black and blue in blocks (the history's mean of halves, not of pictures) */
 oP=pack2(aA>.002?vec4(finishCloud(LA/aA)*aA,aA):vec4(0.),vec4(aB>.002?finishCloud(LB/aB)*aB*TA:vec3(0.),aA>.002?1.-TA*TB:0.));
 oT=vec4(aA>.002?min(s0,6e4):-1.,aB>.002?min(s1,6e4):-1.,ww>1e-4?min(zw/ww,6e4):-1.,lyM<0.?lyS:lyM);
}`;
/* THE HISTORY (round four: the whole picture at its own size, a share walked each picture). Each picture walks one pixel
   of each block of B x B (2, 3 or 4 a side), in turn by an ordered (Bayer) dither so the walked pixels of successive
   pictures lie far apart, and the rest of the picture is brought forward from the camera's own last one: each pixel's ray
   is followed out to its cloud's depth (the mean distance of what it sees of the cloud, each step weighed by the share
   of the picture it gave), moved back by its layer's wind since the last picture (every cell of a layer drifts with it,
   every deck with its own), and that point taken through the last picture's camera to where it was then (Schneider 2015
   and 2017, Hillaire 2016: temporal reprojection with a rotating sub-pixel walk). What the history says there is held
   within what the walked pixels round it show now (a box of the four walked corners of its block, widened a little, so a
   soft lobe's crest between two walked pixels is not cut): a cloud that moved or came out from behind another leaves no
   trail, and in a still picture the history is kept whole and the picture converges to a walk of every pixel, its edges
   the picture's own pixels. A walked pixel takes uRx.x of its new walk (0.35, falling while the camera is held still to
   0.12: HIST) and the rest of its held history, so the walks' jitter (where its steps and its sun walk begin) averages
   over its visits. (Round four's fixer: the box opened where the history holds, and the history read by a cubic; see
   below.) Where there is no history (a camera's first
   picture, a cut, the eye gone far, the history's point off the last picture, or the depth it held a quarter away from the
   depth seen now: another cloud) a pixel takes its walked corners, weighed by nearness and toward the nearest cloud, so a
   near cell's edge is not smeared over the one behind it. */
const RESOLVE_FS=`#version 300 es
precision highp float;precision highp int;
uniform highp usampler2D uFP;uniform highp sampler2D uFT,uHA,uHB;
uniform ivec4 uLat;     // the block's side, the walked pixel's place in it (x, y), history (1) or none
uniform ivec2 uFm;      // the walked picture's last pixel
uniform vec2 uFull,uHTex;
uniform mat4 uInv,uPrev,uCur;uniform vec3 uEye;
uniform vec2 uWind[6];  // each layer's drift since the last picture (m east, north): the decks 0 to 4, the cells 5
uniform vec4 uTq;       // -; the box's widening (share of its range) and its floor; the depth that parts two clouds (share)
uniform vec4 uRx;       // (round four's fixer) a walked pixel's share of its new walk now; the eye's move since the last picture over the angle a pixel spans (m); the box's widening where the history holds (the picture's units); -
uniform float uKeep;    // (7.41.1's fixer) a still eye's history kept where no corner sees cloud (1) or not
uniform float uExK;     // (As dark as it is 7.421) the picture's exposure now over the last picture's, as the picture has light (to the 1/2.2)
layout(location=0)out vec4 oA;
layout(location=1)out vec4 oB;
/* (round four's fixer) The history read where its point fell by Catmull-Rom's cubic, from five bilinear reads (the corner
   taps, whose weights are a few hundredths, left out: Jimenez 2016, after Pettineo): read bilinearly, a picture moved a
   fraction of a pixel is the mean of two neighbours, and moved so each picture, while a pan goes on or the cloud drifts on
   its wind, the history blurred as it went, each pixel walked only once in 25 or 36 pictures to sharpen it again (the
   review: from a flown aircraft 3 km up the lobes' detail at 0.6 of a walk's). The cubic keeps what lies within a pixel
   of the point; its small overshoot is held by the box below. */
vec4 histAt(sampler2D T,vec2 hp){
 vec2 c=floor(hp-.5)+.5,f=hp-c;
 vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2;
 vec2 t0=max(c-1.,vec2(.5))/uHTex,t3=min(c+2.,uFull-.5)/uHTex,t12=(c+w2/w12)/uHTex;
 vec4 s=textureLod(T,vec2(t12.x,t0.y),0.)*(w12.x*w0.y)+textureLod(T,vec2(t0.x,t12.y),0.)*(w0.x*w12.y)+textureLod(T,t12,0.)*(w12.x*w12.y)
  +textureLod(T,vec2(t3.x,t12.y),0.)*(w3.x*w12.y)+textureLod(T,vec2(t12.x,t3.y),0.)*(w12.x*w3.y);
 return max(s/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y),vec4(0.));}
/* the least share of the way from h to m (inside the box lo..hi) that brings h into the box */
float clipT(vec4 h,vec4 m,vec4 lo,vec4 hi){vec4 d=h-m,t=max(max((h-hi)/max(d,vec4(1e-5)),(lo-h)/max(-d,vec4(1e-5))),vec4(0.));
 return min(1.,max(max(t.x,t.y),max(t.z,t.w)));}
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy),o=uLat.yz;int S=uLat.x;
 ivec2 r=p-o+ivec2(S*4),f0=r/S-ivec2(4),rm=r-(r/S)*S;
 bool walked=rm.x==0&&rm.y==0&&f0.x>=0&&f0.y>=0;
 vec2 fr=vec2(rm)/float(S);
 /* the four walked corners of its block (the walked pixel itself first when it is one) */
 vec4 cA[4],cB[4];
 for(int j=0;j<4;j++){uvec4 v=texelFetch(uFP,clamp(f0+ivec2(j&1,j>>1),ivec2(0),uFm),0);cA[j]=vec4(unpackHalf2x16(v.x),unpackHalf2x16(v.y));cB[j]=vec4(unpackHalf2x16(v.z),unpackHalf2x16(v.w));}
 vec4 mnA=min(min(cA[0],cA[1]),min(cA[2],cA[3])),mxA=max(max(cA[0],cA[1]),max(cA[2],cA[3]));
 vec4 mnB=min(min(cB[0],cB[1]),min(cB[2],cB[3])),mxB=max(max(cB[0],cB[1]),max(cB[2],cB[3]));
 /* (a walked pixel's box: the walked pixels on its other sides too) */
 if(walked){const ivec2 OFF[5]=ivec2[5](ivec2(-1,-1),ivec2(0,-1),ivec2(1,-1),ivec2(-1,0),ivec2(-1,1));
  for(int j=0;j<5;j++){uvec4 v=texelFetch(uFP,clamp(f0+OFF[j],ivec2(0),uFm),0);vec4 a=vec4(unpackHalf2x16(v.x),unpackHalf2x16(v.y)),b=vec4(unpackHalf2x16(v.z),unpackHalf2x16(v.w));mnA=min(mnA,a);mxA=max(mxA,a);mnB=min(mnB,b);mxB=max(mxB,b);}}
 /* (no cloud at any corner: none here, whatever the history held; most of a picture is open sky or the ground)
    (7.41.1's fixer) unless the eye has not moved and the history here holds cloud: a cloud's soft edge, or a thin far
    cell, that falls between this picture's walked corners was cleared every picture its corners missed it, so a
    cloud's outline was drawn in whole blocks of the walk's lattice, 12 of the picture's pixels with the history at half
    size, in stair steps that did not settle (the fix review). Kept, it is held to the box below like any other */
 if(mxA.a<.002&&mxB.a<.002&&(uKeep<.5||uLat.w==0||uRx.y>1e-3||textureLod(uHA,(vec2(p)+.5)/uHTex,0.).a<.002)){oA=vec4(0.);oB=vec4(0.);return;}
 /* its cloud's depth and layer: the nearest corner's (the walked pixel's own) */
 vec4 cT=texelFetch(uFT,clamp(f0+ivec2(fr+.5),ivec2(0),uFm),0);
 float zc=cT.z,ly=cT.w;
 if(uLat.w!=0){
  /* where this pixel's cloud was in the last picture: its ray out to the cloud's depth seen at its nearest walked corner
     (or far: a turn of the camera alone needs no depth), back by its layer's drift since, through the last camera */
  vec2 ndc=(vec2(p)+.5)/uFull*2.-1.;vec4 a=uInv*vec4(ndc,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);
  vec3 P=uEye+d*(zc>0.?zc:2e4);
  /* (round four's fixer) the point taken through this picture's camera as well as the last, and the history read where
     this pixel's middle moved by the difference: the ray out of the inverse's far plane is worked in single floats with a
     difference of two near-equal numbers (its w, 1/far, from 1/2near less as much), so the point came back through an
     unchanged camera up to a fraction of a pixel off its own pixel, a different fraction at each pixel and the same each
     picture: the history slid on that field picture by picture, blurring read bilinearly and hatching read by a cubic.
     Taken through both cameras the error is the same twice and cancels, and a camera held still reads its history in
     place to the bit */
  vec4 c0=uCur*vec4(P,1.);P.xy-=uWind[int(clamp(ly,0.,5.)+.5)];
  vec4 c=uPrev*vec4(P,1.);
  vec2 hp=vec2(p)+.5+(c.xy/c.w-c0.xy/c0.w)*.5*uFull;
  if(c.w>0.&&c0.w>0.&&all(greaterThanEqual(hp,vec2(.5)))&&all(lessThanEqual(hp,uFull-.5))){
   vec4 hA=uRx.w>.5?histAt(uHA,hp):textureLod(uHA,hp/uHTex,0.),hB=uRx.w>.5?histAt(uHB,hp):textureLod(uHB,hp/uHTex,0.);
   hA.rgb*=uExK;hB.rgb*=uExK;
   /* (round four's fixer) The box is there for what the history cannot know: a cloud seen from another place, whose
      point the depth of a corner may have put wrong (the eye's move over the depth, against a cloud at any other, is how
      far wrong at most, in pixels). Where that is under a tenth of a pixel (a turn of the camera alone, which brings the
      history back exactly at any depth, or an eye that has not moved) the history holds, and the box is opened by three
      of its ranges and a quarter of the picture's white: held to its four walked corners, every pixel of a block was
      forced into what its corners showed, and nothing finer than the block could live (a one-pixel hole in a cumulus, an
      oval in the mean of walks, drawn as a square of sky five pixels wide, the review). A cloud that is gone from here
      still is (half the white and more apart). */
   float rx=1.-smoothstep(.1,.4,uRx.y/max(zc>0.?zc:2e4,1.));
   vec4 gA=(uTq.y+3.*rx)*(mxA-mnA)+uTq.z+uRx.z*rx,gB=(uTq.y+3.*rx)*(mxB-mnB)+uTq.z+uRx.z*rx;
   /* (round four's fixer) Brought into the box along the line to what the corners say here (their mean weighed by
      nearness; a walked pixel's own walk), both halves by the one share, not each of the eight numbers on its own: a
      blend of two pictures is a picture, its light no more than its opacity allows. Clamped number by number, a pixel
      that was sky with cloud now at all its corners took the corners' least opacity and their least light apart, an
      opacity of 0.73 with no light, and the edges of thin far cells went black (Karis 2014, Salvi 2016: clipping) */
   vec4 mA=vec4(0.),mB=vec4(0.);
   if(walked){mA=cA[0];mB=cB[0];}
   else{float iw0=0.;for(int j=0;j<4;j++){float w=((j&1)==1?fr.x:1.-fr.x)*((j>>1)==1?fr.y:1.-fr.y)+1e-4;mA+=w*cA[j];mB+=w*cB[j];iw0+=w;}mA/=iw0;mB/=iw0;}
   float tc=max(clipT(hA,mA,mnA-gA,mxA+gA),clipT(hB,mB,mnB-gB,mxB+gB));
   hA=mix(hA,mA,tc);hB=mix(hB,mB,tc);
   if(walked){oA=mix(hA,cA[0],uRx.x);oB=mix(hB,cB[0],uRx.x);}else{oA=hA;oB=hB;}
   return;}}
 /* no history here: a walked pixel its walk; another its corners' own picture, weighed by nearness and toward the nearest
    cloud among them (a corner more than uTq.w further off than the nearest cloud's gives a third of its weight: a tenth,
    from a quarter further, chose one corner wherever the depths parted, and the leading edge of a turn, or of a climb
    through a deck's base, came in blocks of the walk's lattice) */
 if(walked){oA=cA[0];oB=cB[0];return;}
 vec4 T4[4];float zn=1e9;for(int j=0;j<4;j++){T4[j]=texelFetch(uFT,clamp(f0+ivec2(j&1,j>>1),ivec2(0),uFm),0);if(T4[j].z>0.)zn=min(zn,T4[j].z);}
 vec4 nA=vec4(0.),nB=vec4(0.);float iw=0.;
 for(int j=0;j<4;j++){float w=((j&1)==1?fr.x:1.-fr.x)*((j>>1)==1?fr.y:1.-fr.y)+1e-4;if(T4[j].z>zn*(1.+uTq.w))w*=.33;nA+=w*cA[j];nB+=w*cB[j];iw+=w;}
 oA=nA/iw;oB=nB/iw;
}`;
/* Each half laid over the frame, pixel for pixel, at the depth its walked corners give it (the nearest of them that saw
   that half), so the renderer's depth test cuts it as the solid world stands in it; a pixel whose corners saw none of it
   (a sliver of edge the history holds) lies behind everything */
/* (7.41.1) The history read between its pixels by Catmull-Rom's cubic from five bilinear reads (as the resolve reads it,
   histAt): read bilinearly, a half-size history laid over the picture is the mean of its neighbours, and a lobe's
   silver rim, a pixel wide, came out two wide and half as bright; the cubic keeps what lies within a pixel of the point.
   Its light is premultiplied by its opacity, so a weighed sum of pixels is a picture; its overshoot is held to nought */
const UPAT_GLSL=`
uniform float uCub;
vec4 upAt(sampler2D T,vec2 hp){
 if(uCub<.5)return textureLod(T,hp/uHs.yz,0.);
 vec2 hv=uVp.zw/uHs.x,c=floor(hp-.5)+.5,f=hp-c;
 vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2;
 vec2 t0=max(c-1.,vec2(.5))/uHs.yz,t3=min(c+2.,hv-.5)/uHs.yz,t12=(c+w2/w12)/uHs.yz;
 vec4 s=textureLod(T,vec2(t12.x,t0.y),0.)*(w12.x*w0.y)+textureLod(T,vec2(t0.x,t12.y),0.)*(w0.x*w12.y)+textureLod(T,t12,0.)*(w12.x*w12.y)
  +textureLod(T,vec2(t3.x,t12.y),0.)*(w3.x*w12.y)+textureLod(T,vec2(t12.x,t3.y),0.)*(w12.x*w3.y);
 vec4 r=max(s/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y),vec4(0.));r.a=min(r.a,1.);return r;}`;
const COMP_FS=`#version 300 es
precision highp float;precision highp int;
uniform highp sampler2D uS,uSA,uFT;uniform int uSlice;uniform vec4 uVp;uniform vec2 uCx;
uniform ivec4 uLat;uniform ivec2 uFm;
uniform mat4 uInv,uVPc;uniform vec3 uEye;
uniform vec3 uHs;       // (7.41.1) the picture's pixels to a pixel of the history (1 or 2), the history's size (its texels)
out vec4 o;
${UPAT_GLSL}
void main(){
 /* (7.41.1) the history's pixel this one lies in, and where in it: with the history at half the picture's size, read
    between its pixels (upAt); the depth is the history's pixel's own, its walked corners', as at full size */
 vec2 hx=(gl_FragCoord.xy-uVp.xy)/uHs.x;
 ivec2 p=ivec2(hx);
 bool up=uHs.x>1.01;
 vec4 c=up?upAt(uS,hx):texelFetch(uS,p,0);
 /* (round four's fixer) the back half as it is kept (its light seen through the front, the two halves' opacity
    together) made what the front half is then laid over: its light over the front's transmittance TA, and its own
    transmittance the two's over TA; laid under the front, a thing behind both keeps TA TB and gets TA LB + LA */
 if(uSlice>=1){vec4 f=up?upAt(uSA,hx):texelFetch(uSA,p,0);float ta=1.-f.a;
  /* (what the two let through under the walk's own close, 3 %, is closed, as the walk closes a ray: a pixel's history is
     a mean of walks most of which closed, and the last few thousandths it kept let the air viewer's sun, a thousand times
     its white, through 7 km of nimbostratus as a bright disc; a front that lets nothing through leaves the back nothing) */
  c=ta<.004&&uCx.x>.5?vec4(0.,0.,0.,c.a>.5?1.:0.):vec4(max(c.rgb,0.)/max(ta,1e-4),1.-c.a<.03&&uCx.y>.5?1.:clamp(1.-(1.-c.a)/max(ta,1e-4),0.,1.));
  if(uSlice==2){bool hb=c.a>=.003;c=vec4(f.rgb+ta*(hb?c.rgb:vec3(0.)),1.-ta*(hb?1.-c.a:1.));}}
 if(c.a<.003)discard;
 int S=uLat.x;ivec2 r=p-uLat.yz+ivec2(S*4),f0=r/S-ivec2(4),rm=r-(r/S)*S;vec2 fr=vec2(rm)/float(S);
 /* (round four's fixer) the depth between the corners that saw this half, weighed by nearness, among those within a
    quarter of the nearest (a corner on another cloud behind is left out, as the nearest alone was before): one depth for
    the whole block put what is drawn after the cloud on the walk's lattice, a smoke column rising into a deck's base cut
    off level with square notches a block wide, the review's IN THE AIR */
 /* (the front half's never behind the back half's, which is written first: the two weighed over different corners, the
    front half failed the depth test along contours, a crack of the back half alone) */
 vec2 T4[4],tn=vec2(1e9);
 for(int j=0;j<4;j++){vec4 tt=texelFetch(uFT,clamp(f0+ivec2(j&1,j>>1),ivec2(0),uFm),0);T4[j]=tt.xy;if(tt.x>0.)tn.x=min(tn.x,tt.x);if(tt.y>0.)tn.y=min(tn.y,tt.y);}
 vec2 tw=vec2(0.),ws=vec2(0.);
 for(int j=0;j<4;j++){float w=((j&1)==1?fr.x:1.-fr.x)*((j>>1)==1?fr.y:1.-fr.y)+1e-3;
  if(T4[j].x>0.&&T4[j].x<tn.x*1.25){tw.x+=w*T4[j].x;ws.x+=w;}if(T4[j].y>0.&&T4[j].y<tn.y*1.25){tw.y+=w*T4[j].y;ws.y+=w;}}
 float tf=ws.x>0.?tw.x/ws.x:1e9,tb=ws.y>0.?tw.y/ws.y:1e9,t=uSlice==1?tb:uSlice==2?(ws.y>0.?tb:tf):min(tf,tb);
 vec2 ndc=(gl_FragCoord.xy-uVp.xy)/uVp.zw*2.-1.;vec4 a=uInv*vec4(ndc,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);
 vec4 cc=uVPc*vec4(uEye+d*min(t,1e7),1.);
 gl_FragDepth=t<1e8&&cc.w>0.?min(.99999,clamp(cc.z/cc.w,-1.,1.)*.5+.5):.99999;
 /* (the front half a few steps of the depth buffer nearer than the back half's written depth at the same distance: the
    back's is stored rounded to the buffer's 24 bits, and the same depth coming in again in full was found behind it and
    failed the test, the front half left out wherever it lay at the back's depth or both lay past the far plane; with the
    back half closed under an opaque front, those pixels came out black, the far cells from 3 km up dotted with them) */
 if(uSlice==0)gl_FragDepth=max(0.,gl_FragDepth-4e-7);
 o=c;
}`;
/* (7.41.1) WHAT IS DRAWN AFTER THE CLOUD, FADED INTO IT: a renderer that draws its sprites (smoke, flame, flares) after
   the cloud takes for each fragment the share of its light the cloud lets through between the eye and it, cloudT(the
   fragment's place in the picture, its distance), and the cloud writes no depth for it (hooks.depth false). Laid
   behind the cloud's written depth, a smoke column rising into a deck's base was cut off where it crossed the depth at
   which the cloud's light fell to a half: a level line, the review's IN THE AIR. The cloud is taken as a medium of even
   extinction from where the pixel's walk first met it, s0, at the rate that leaves a half at s1, where its light fell to
   a half (Beer-Lambert, T = 2^(-(d - s0) / (s1 - s0))), and no clearer than the two halves together let through; a thin
   cloud whose light never fell to a half at the rate that leaves its own transmittance over twice its mean depth. The
   history's opacities are its pixel's mean (read between its pixels), the distances its nearest walked corner's. */
const FADE_GLSL=`
uniform highp sampler2D uCldA,uCldB,uCldT;
uniform ivec4 uCldLat;  // the walk's block, its offset (x, y), -
uniform ivec2 uCldFm;   // the walked picture's last pixel
uniform vec4 uCldHs;    // the picture's pixels to a pixel of the history, the history's size (its texels), on (1) or not
/* the share at distance d: s0 where the walk met the cloud, s1 where its light fell to a half (or none), zm its mean
   distance, aA the front half's opacity and aT the two halves' */
float fadeAt(float d,float s0,float s1,float zm,float aA,float aT){
 if(s0<=0.||d<=s0)return 1.;
 float L=s1>s0?s1-s0:max(2.*(zm-s0),1.),k=s1>s0?.6931472/L:-log(max(1.-aA,1e-3))/L;
 return max(1.-aT,exp(-k*(d-s0)));}
float cloudT(vec2 frag,float d){
 if(uCldHs.w<.5)return 1.;
 vec2 hx=frag/uCldHs.x,uv=hx/uCldHs.yz;
 float aA=textureLod(uCldA,uv,0.).a,aT=textureLod(uCldB,uv,0.).a;
 aT=max(aT,aA);if(aT<.003)return 1.;
 ivec2 p=ivec2(hx);int S=uCldLat.x;ivec2 r=p-uCldLat.yz+ivec2(S*4),f0=r/S-ivec2(4),rm=r-(r/S)*S;
 vec4 tt=texelFetch(uCldT,clamp(f0+ivec2(vec2(rm)/float(S)+.5),ivec2(0),uCldFm),0);
 return fadeAt(d,tt.x,tt.y,tt.z,aA,aT);}`;
LOOK.fadeGLSL=FADE_GLSL;
/* (7.41.1) cloudT's numbers for a program of the renderer's (its uniforms u, by name) after the cloud's pass for camera
   key: its textures on units[0..2]; off when the camera has no cloud this picture */
LOOK.cloudFade=function(gl     ,key     ,u     ,units     ){
 const X=CTX.get(gl),K=keeper(key),T=K.h[K.cur],F=X&&X.fresh;
 const on=!!(LOOK.on&&X&&T&&T.ok&&F&&K.ft===F.tex[1]&&K.lat&&performance.now()-K.at<200);
 if(u.uCldHs)gl.uniform4f(u.uCldHs,on?K.R:1,on?T.w:1,on?T.h:1,on?1:0);
 if(!on)return false;
 const tx=[T.tex[0],T.tex[1],F.tex[1]],nm=['uCldA','uCldB','uCldT'];
 for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+units[i]);gl.bindTexture(gl.TEXTURE_2D,tx[i]);if(u[nm[i]])gl.uniform1i(u[nm[i]],units[i]);}
 gl.activeTexture(gl.TEXTURE0);
 if(u.uCldLat)gl.uniform4i(u.uCldLat,K.lat[0],K.lat[1],K.lat[2],0);if(u.uCldFm)gl.uniform2i(u.uCldFm,K.lat[3],K.lat[4]);
 return true;};
/* THE BOUNDS (round four): each cell's bound (its outline's widest about its middle, a cumulonimbus's anvil's, from its
   base to its top: the shape is nothing outside it) drawn as a solid, an eight-sided prism round it, a little larger,
   on the walked pixels' own lattice, each pixel keeping the nearest distance along its ray at which it meets a bound and
   the furthest at which it leaves one (blended to the least of each, the second kept negative). The prisms stand on the
   curved earth as the walk has it (a point s metres off along the ground lies s^2 / 2R lower in the eye's flat frame). A
   ray that meets none walks none of the cumulus layer. */
const BOUND_VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;       // the unit prism: x, y on a circle's circumscribed octagon, z 0 at its base and 1 at its top
uniform mat4 uVPb;uniform vec3 uEye;
uniform highp sampler2D uCd;
uniform vec4 uBN;       // the near cells' count, the far's, -, the bound's margin (m)
uniform vec2 uFD;       // the far cells' drift since they were listed (m east, north)
out vec3 vP;
flat out float vIn;
const float R2=12742000.;
void main(){
 int id=gl_InstanceID,N=int(uBN.x);bool fr=id>=N;int i=fr?id-N+32768:id;
 ivec2 q=ivec2((i&255)*7,i>>8);
 vec4 Bd=texelFetch(uCd,q,0),S0=texelFetch(uCd,q+ivec2(1,0),0);
 vec2 m=Bd.xy+(fr?uFD:vec2(0.));
 float rb=sqrt(Bd.z)+uBN.w,z0=S0.z-uBN.w,z1=Bd.w+uBN.w;
 vec3 P=vec3(m+aP.xy*rb*1.0824,mix(z0,z1,aP.z));
 vec2 e=P.xy-uEye.xy;P.z-=dot(e,e)/R2;
 /* (an eye inside a bound meets it at once) */
 vec2 em=uEye.xy-m;vIn=dot(em,em)<(rb+5.)*(rb+5.)&&uEye.z>z0-5.&&uEye.z<z1+5.?1.:0.;
 /* (at the clip's middle depth: the renderer's far plane is nearer than most cells, and a bound cut by it was no bound;
    a corner behind the eye still falls outside, w < 0) */
 vec4 c=uVPb*vec4(P,1.);vP=P;gl_Position=vec4(c.xy,0.,c.w);
}`;
const BOUND_FS=`#version 300 es
precision highp float;
uniform vec3 uEye;
in vec3 vP;
flat in float vIn;
out vec4 o;
void main(){float t=length(vP-uEye)*.5;o=vec4(vIn>.5?0.:t,-t,0.,0.);}`;
/* the unit prism: eight sides and two caps, 84 corners */
const PRISM=(()=>{const a=[],c=(k     )=>[Math.cos(k*Math.PI/4),Math.sin(k*Math.PI/4)];
 for(let k=0;k<8;k++){const p=c(k),q=c(k+1);a.push(p[0],p[1],0,q[0],q[1],0,q[0],q[1],1, p[0],p[1],0,q[0],q[1],1,p[0],p[1],1);}
 for(let k=1;k<7;k++){const p=c(k),q=c(k+1),o=c(0);a.push(o[0],o[1],0,q[0],q[1],0,p[0],p[1],0, o[0],o[1],1,p[0],p[1],1,q[0],q[1],1);}
 return new Float32Array(a);})();
/* THE SHADOW (round three): the share of the sun's beam the cloud lets through, e^(-tau) of it along the line toward the
   sun (Beer-Lambert, tau the sum of beta ds), over a square of level ground just under the cloud's lowest: each texel's
   line walked toward the sun through the same shape as the picture's walk, clear air in long steps (or as far as the
   cells' grid says is clear round it), cloud in short ones, its edge found by halving where a long step lands in it, until
   nothing more of the beam would come through (tau 8, a three-thousandth) or the line has left the cloud's top. A point of
   the battle anywhere under the square's level finds its own line by sliding up its sun line to the square (gl-core.js
   cloudSunT): x_square = x + (level - z) (sun_x / sun_z). So at noon a cell's shadow lies a few hundred metres from under
   it, and at dusk, the sun 4 degrees up, a cell 1.5 km up throws it 20 km. */
const sunFS=(shape     )=>`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
uniform vec4 uMap;      // the square's corner e, n (m), its texel (m), its level (m ASL)
uniform vec3 uSunD;     // toward the sun (e, n, up; unit)
uniform vec4 uBand;     // the cloud's top (m ASL), the step in cloud and in clear air (m), the most samples
${shape}
out vec4 o;
/* how far up from z the next layer begins (a deck's slab, the cells' base): the cells' grid says only what is clear among
   the cells, and a point under a layer has nothing round it to say how far it may go */
float nextUp(float z){
 float m=1e9;
 for(int k=0;k<5;k++){if(k>=uN)break;if(uD[k].x>z)m=min(m,uD[k].x-z);}
 if(uCu.w>.5&&uCu.x>z)m=min(m,uCu.x-z);
 return m;}
void main(){
 vec2 ij=floor(gl_FragCoord.xy);
 vec3 p0=vec3(uMap.xy+(ij+.5)*uMap.z,uMap.w);
 /* where the line leaves the cloud's top over the curved earth (its height h = p0.z + dz t + c t^2) */
 float dz=max(uSunD.z,.01),c=(1.-dz*dz)/12742000.,a=max(0.,uBand.x-p0.z);
 float tE=2.*a/(dz+sqrt(dz*dz+4.*c*a)),ih=1./max(length(uSunD.xy),1e-3),fine=uBand.y;
 float tau=0.,t=fract(52.9829189*fract(dot(ij,vec2(.06711056,.00583715))))*fine,dc=0.,lo=0.,hi=0.,bh=0.;
 int most=int(uBand.w),nb=-1;
 for(int i=0;i<256;i++){
  if(i>=most||tau>8.)break;
  if(nb<0&&t>=tE)break;
  float ts=nb>=0?.5*(lo+hi):t;
  vec3 p=p0+uSunD*ts;p.z+=c*ts*ts;
  float u,sk,ly,b=shapeAt(p,uMap.z,u,sk,ly);
  if(nb>=0){
   /* halving between the last clear point and the first in cloud, to a fine step */
   if(b>0.){hi=ts;bh=b;}else lo=ts;
   if(hi-lo<=fine){tau+=bh*fine;t=hi+fine;nb=-1;dc=0.;}
   continue;
  }
  if(b>0.){if(dc>fine){lo=t-dc;hi=t;bh=b;nb=0;continue;}tau+=b*fine;t+=fine;dc=0.;}
  else{float up=nextUp(p.z);dc=max(uBand.z,min(sk*ih,up<1e8?up/dz+1.:1e9));t+=dc;}
 }
 o=vec4(exp(-tau),0.,0.,1.);
}`;

/* ---- per context: programs, targets, the bakes and the map ---------------------------------------------------------- */
const CTX=new WeakMap();
function compile(gl     ,type     ,src     ){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(s);gl.deleteShader(s);throw new Error('cloud-look shader: '+e);}return s;}
function compile0(gl     ,type     ,src     ){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;}
/* a program; later=true starts its compile and leaves it to linked() to finish when the card has done it */
function program(gl     ,vs     ,fs     ,later      ){
 if(later){const p=gl.createProgram(),a=compile0(gl,gl.VERTEX_SHADER,vs),b=compile0(gl,gl.FRAGMENT_SHADER,fs);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);return{p,u:null,pending:true,sh:[a,b]};}
 const p=gl.createProgram();gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
 return finish(gl,p);}
function finish(gl     ,p     ){
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('cloud-look link: '+gl.getProgramInfoLog(p));
 const u     ={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const info=gl.getActiveUniform(p,i);u[info.name.replace(/\[0\]$/,'')]=gl.getUniformLocation(p,info.name);}
 return{p,u};}
/* whether a program started later is done (and, once it is, its uniforms read and its errors told).
   (Cloud shape) now=true finishes it there and then: asked for its link, the card's driver ends the compile before it
   answers. The walk's program takes 9 to 29 s to compile and link on this machine's card through Direct3D (measured
   2026-11-18 under the load of other work; 2.4 s on an idle machine in 7.41.1), and a page's first battle was drawn
   without its cloud all that while: the first picture that needs the cloud now waits for it, once a page (LOOK.wait
   false draws on without it, as before) */
function linked(gl     ,X     ,P     ,now     ){
 if(!now&&!gl.getProgramParameter(P.p,X.par.COMPLETION_STATUS_KHR))return false;
 try{for(const s of P.sh)if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('cloud-look shader: '+gl.getShaderInfoLog(s));Object.assign(P,finish(gl,P.p));P.pending=false;}
 catch(e){console.warn('Cinderline: the cloud\'s shaders failed; no cloud is drawn.',e);X.failed=true;return false;}
 return true;}
function tex2D(gl     ,w     ,h     ,ifmt     ,fmt     ,type     ,filter     ){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
function ctxOf(gl     ,hooks     ,need     ){
 let X=CTX.get(gl);
 if(!X){
  X={progs:new Map(),failed:false,baked:[],tick:0,low:null,cg:null,cd:null,lw:null};
  try{
   if(!gl.getExtension('EXT_color_buffer_float'))throw new Error('no float targets');
   X.par=gl.getExtension('KHR_parallel_shader_compile');X.tq=gl.getExtension('EXT_disjoint_timer_query_webgl2');
   X.quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,X.quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   X.quadVao=gl.createVertexArray();gl.bindVertexArray(X.quadVao);gl.bindBuffer(gl.ARRAY_BUFFER,X.quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
   X.empty=gl.createVertexArray();
   /* (round four) the unit prism the cells' bounds are drawn from */
   X.prism=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,X.prism);gl.bufferData(gl.ARRAY_BUFFER,PRISM,gl.STATIC_DRAW);
   X.prismVao=gl.createVertexArray();gl.bindVertexArray(X.prismVao);gl.bindBuffer(gl.ARRAY_BUFFER,X.prism);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
   gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
   X.bake=program(gl,QUAD_VS,BAKE_FS);X.comp=program(gl,FULL_VS,LOOK.compFS||COMP_FS);X.resolve=program(gl,FULL_VS,RESOLVE_FS);X.bound=program(gl,BOUND_VS,BOUND_FS);
   /* the bakes: one array of six layers, each a deck's two samples over 90 km square */
   X.bakeArr=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,X.bakeArr);
   gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RG16F,BAKE_N,BAKE_N,BAKE_LAYERS,0,gl.RG,gl.HALF_FLOAT,null);
   for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);
   gl.bindTexture(gl.TEXTURE_2D_ARRAY,null);
   X.bakeFb=gl.createFramebuffer();
   for(let i=0;i<BAKE_LAYERS;i++)X.baked.push({layer:i,key:null});
   /* the sky's two noises, its own arrays as they are (sky.ts shapeNoise: the men's sight reads the same bytes) */
   const K=root.CinderSky;if(!K||!K.shapeNoise||!K.shapeGLSL)throw new Error('no cloud shape in the sky');
   const N=K.shapeNoise(),n3=(a     ,n     )=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,n,n,n,0,gl.RED,gl.UNSIGNED_BYTE,a);
    for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,w,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_3D,null);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);return t;};
   X.billow=n3(N.billow,N.nb);X.detail=n3(N.detail,N.nd);
  }catch(e){console.warn('Cinderline: no cloud for this picture.',e);X.failed=true;}
  CTX.set(gl,X);
 }
 if(X.failed)return null;
 let P=X.progs.get(hooks.key);
 if(!P){
  try{P={march:program(gl,FULL_VS,(LOOK.marchPatch||((s     )=>s))(marchFS(hooks.glsl,shapeSrc())),!!X.par),dbg:null};}
  catch(e){console.warn('Cinderline: the cloud\'s shaders failed; no cloud is drawn.',e);X.failed=true;return null;}
  X.progs.set(hooks.key,P);
 }
 /* (need: a picture is being drawn that has cloud in it, which waits for the program; the page's early start does not) */
 if(P.march.pending&&!linked(gl,X,P.march,!!need&&LOOK.wait!==false))return null;
 X.P=P;
 return X;
}
/* (the walk with its counts compiled in, for the measures: LOOK.dbg 1; 2 the first lit step's depth to the sun, layer,
   height and extinction instead) */
function dbgProg(gl     ,X     ,hooks     ){const P=X.progs.get(hooks.key);if(!P)return null;const m=LOOK.dbg===2?2:1,k='dbg'+m;
 if(!P[k])try{P[k]=program(gl,FULL_VS,marchFS(hooks.glsl,shapeSrc(),m),false);}catch(e){console.warn(e);P[k]=null;}
 return P[k];}
/* the walk's three small pictures, made big enough for the largest picture asked of them and drawn into from their corner
   (sizes round up to 64), so a telescope easing its field makes nothing new */
function lowTargets(gl     ,X     ,w     ,h     ,T     ){
 if(T&&T.w>=w&&T.h>=h)return T.ok?T:null;
 const W=Math.ceil(Math.max(w,T?T.w:0)/64)*64,H=Math.ceil(Math.max(h,T?T.h:0)/64)*64;
 if(T){gl.deleteFramebuffer(T.fb);for(const t of T.tex)gl.deleteTexture(t);}
 const N     ={w:W,h:H,tex:[tex2D(gl,W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR),tex2D(gl,W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR),tex2D(gl,W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.NEAREST)],fb:gl.createFramebuffer()};
 const was=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,N.fb);
 for(let i=0;i<3;i++)gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,N.tex[i],0);
 gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2]);
 N.ok=gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,was);
 return N;
}
/* (round four) the walked pixels' picture: the two halves packed (RGBA32UI) and their distances (RGBA16F), as large as
   the largest walk asked of it */
function freshTargets(gl     ,X     ,w     ,h     ,T     ){
 if(T&&T.w>=w&&T.h>=h)return T.ok?T:null;
 const W=Math.ceil(Math.max(w,T?T.w:0)/64)*64,H=Math.ceil(Math.max(h,T?T.h:0)/64)*64;
 if(T){gl.deleteFramebuffer(T.fb);for(const t of T.tex)gl.deleteTexture(t);}
 const N     ={w:W,h:H,tex:[tex2D(gl,W,H,gl.RGBA32UI,gl.RGBA_INTEGER,gl.UNSIGNED_INT,gl.NEAREST),tex2D(gl,W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.NEAREST)],fb:gl.createFramebuffer()};
 const was=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,N.fb);
 for(let i=0;i<2;i++)gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,N.tex[i],0);
 gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
 N.ok=gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,was);
 return N;
}
/* (round four) a camera's history: its two halves' light and opacity at the picture's own size, eight bits a channel
   where the renderer's finish is the picture's (the battle's: what it lays over is eight bits too), half floats where it
   is not (the air viewer's, whose light runs over its white before its own exposure) */
function histTargets(gl     ,X     ,w     ,h     ,T     ,hdr     ){
 if(T&&T.w>=w&&T.h>=h&&T.hdr===hdr)return T.ok?T:null;
 const W=Math.ceil(Math.max(w,T&&T.hdr===hdr?T.w:0)/64)*64,H=Math.ceil(Math.max(h,T&&T.hdr===hdr?T.h:0)/64)*64;
 if(T){gl.deleteFramebuffer(T.fb);for(const t of T.tex)gl.deleteTexture(t);}
 const mk=()=>hdr?tex2D(gl,W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR):tex2D(gl,W,H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);
 const N     ={w:W,h:H,hdr,tex:[mk(),mk()],fb:gl.createFramebuffer()};
 const was=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,N.fb);
 for(let i=0;i<2;i++)gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,N.tex[i],0);
 gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
 N.ok=gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,was);
 return N;
}
/* (round four) the walked pixels' intervals among the cells' bounds: one RG16F picture, as large as the walk's */
function ivTarget(gl     ,X     ,w     ,h     ,T     ){
 if(T&&T.w>=w&&T.h>=h)return T.ok?T:null;
 const W=Math.ceil(Math.max(w,T?T.w:0)/64)*64,H=Math.ceil(Math.max(h,T?T.h:0)/64)*64;
 if(T){gl.deleteFramebuffer(T.fb);gl.deleteTexture(T.tex);}
 const N     ={w:W,h:H,tex:tex2D(gl,W,H,gl.RG16F,gl.RG,gl.HALF_FLOAT,gl.NEAREST),fb:gl.createFramebuffer()};
 const was=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,N.fb);gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,N.tex,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
 N.ok=gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,was);
 return N;
}

/* ---- the numbers on the CPU -------------------------------------------------------------------------------------------- */
function mul4(a     ,b     ,o     ){o=o||new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
function inv4(m     ,o     ){
 o=o||new Float32Array(16);
 const a=m,b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],
  b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
 let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!det)return null;det=1/det;
 o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*det;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*det;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*det;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*det;
 o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*det;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*det;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*det;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*det;
 o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*det;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*det;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*det;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*det;
 o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*det;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*det;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*det;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*det;
 return o;
}
const F32=(n     )=>new Float32Array(n);
/* a deck's shape's numbers (sky.ts deckShape, KN a deck) into K at deck k; a deck without them is whole where its pattern
   is cloud, with a heaped deck's edge and no fine octaves */
const KN=28;
function deckK(K     ,k     ,d     ,S     ){
 if(S){for(let j=0;j<KN;j++)K[k*KN+j]=S[j]||0;return;}
 for(let j=0;j<KN;j++)K[k*KN+j]=0;K[k*KN]=d.base;K[k*KN+1]=d.top;K[k*KN+14]=d.thr;K[k*KN+19]=.06;K[k*KN+22]=.35;}
const U={inv:F32(16),vpc:F32(16),D:F32(20),E:F32(20),WS:F32(20),MC:F32(20),K:F32(140),slab:F32(24),sunT:F32(36),lw:F32(128)};
/* the bake of deck d for this picture: kept while its samples, its minute and the eye's neighbourhood hold (six kept, the
   least lately used made again) */
function bakeOf(gl     ,X     ,V     ,L     ,d     ,used     ){
 const key=L.lat+'|'+L.lon+'|'+d.kind+'|'+d.salt[0]+'|'+d.salt[1]+'|'+Math.floor(L.t/60)+'|'+Math.round(d.base);
 const jx=L.jac[0],jy=L.jac[1],ay=L.jac[4];
 let B=X.baked.find((b     )=>b.key===key);
 if(B){
  /* where the bake's middle has drifted to now (the deck's wind, through the frame's shear) */
  const dt=L.t-B.tb,dn=(d.v||0)*dt/ay,de=((d.u||0)*dt-jy*dn)/jx;
  B.ce=B.e0+de;B.cn=B.n0+dn;
  if(Math.hypot(V.eye[0]-B.ce,V.eye[1]-B.cn)<BAKE_HW*.4){B.at=++X.tick;return B;}
 }
 if(!B){let o=null;for(const b of X.baked)if(!used.has(b)&&(!o||(b.at||0)<(o.at||0)))o=b;if(!o)return null;B=o;}
 B.key=key;B.tb=L.t;B.e0=B.ce=V.eye[0];B.n0=B.cn=V.eye[1];B.at=++X.tick;
 const P=X.bake,u=P.u;
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,X.bakeFb);gl.framebufferTextureLayer(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,X.bakeArr,0,B.layer);
 gl.viewport(0,0,BAKE_N,BAKE_N);
 gl.useProgram(P.p);
 const ib=new Int32Array(8),fb=new Float32Array(8);for(let j=0;j<8;j++){ib[j]=d.ib[j];fb[j]=d.fb[j];}
 gl.uniform4iv(u.uIB,ib);gl.uniform4fv(u.uFB,fb);gl.uniform2i(u.uSalt,d.salt[0],d.salt[1]);gl.uniform1f(u.uIs,1/d.scale);
 /* (Cloud shape) the warp's lattice, and the sky's warp and its salt (none where the look has no warp's numbers) */
 const SH=root.CinderSky&&root.CinderSky.SHP,iw=d.iw||[0,0,0,0],fw=d.fw||[0,0,0,0];
 gl.uniform4i(u.uIW,iw[0],iw[1],iw[2],iw[3]);gl.uniform4f(u.uFW,fw[0],fw[1],fw[2],fw[3]);gl.uniform2f(u.uWp,d.iw&&SH?SH.WARP:0,SH?SH.WSALT:0);
 gl.uniform4f(u.uJac,L.jac[0],L.jac[1],L.jac[2],L.jac[3]);gl.uniform1f(u.uJy,L.jac[4]);gl.uniform3f(u.uC,B.e0,B.n0,BAKE_HW);
 gl.bindVertexArray(X.quadVao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 LOOK.stats.bakes++;
 return B;
}
/* The cumulus cells for look L (the cells re-read each half second of the cloud's clock): their numbers (sky.ts
   cellShape, sixteen a cell) after a texel of its bound, and (7.41.1) two of the cells that may shade it, seven texels a cell, and a grid over their reach (256 squares a side, some 190 m in the
   battle) listing in each square the four largest cells whose outline reaches it (a cumulonimbus's with its anvil): a
   point asks only the cells that can hold it. Made on the CPU (some 0.3 ms for 900 cells) and sent up when the list is
   new. */
const CG_N=256,CD_K=7,CD_W=256*CD_K,CD_ROWS=256,FAR0=32768;
/* (round three's fixer) The far cells: the sky's own cells from the near list's reach out to FAR_KM, listed every FAR_S
   seconds (some 2 ms for 4,000 cells) with their own grid (squares of some 360 m), each moved on in the shader by the
   layer's wind since (every cell of a layer drifts with it, sky.ts eachCell), so a far cell is where the men's sight has
   it to the metre and its growth a few seconds behind. Where the drawing stood a stand-in from 22 km out, a field of the
   layer's own pattern, its cloud agreed with the sight's in 3.8 % of columns 25 to 40 km out where either had cloud in 14
   to 15 % (two independent patterns of one cover, the world review). Past FAR_KM the stand-in is left, three quarters
   lost in the haze. */
const FAR_KM=45,FAR_AIR_KM=50,FAR_S=3;
/* (Cloud shape) and the bigger kinds further, each to where its cells still stand a few pixels over the horizon (a
   towering cumulus 3 km deep 100 km off, 1.7 degrees; a cumulonimbus's anvil 160 km off, 2.4 degrees): their lattices are
   3.5 and 10 km apart, so few (some 300 cumulonimbus within 160 km at most). The stand-in past the far cells is then the
   small cumulus's alone */
const FAR_BY={tcu:100,cb:160};LOOK.farBy=FAR_BY;
function cellTex(gl     ,X     ,L     ){
 const cu=L.cu;if(!cu||!L.cells.length||!L.cells[0].shape)return null;
 if(X.cgCells!==L.cells){X.cgInfo=cellGrid(gl,X,'',L.cells,cu.base,0,L.sun);X.cgCells=L.cells;LOOK.stats.maps++;}
 const fl=L.far&&L.far.cells.length&&L.far.cells[0].shape?L.far:null;
 if(fl&&X.cfCells!==fl.cells){X.cfInfo=cellGrid(gl,X,'f',fl.cells,cu.base,fl.margin,L.sun);X.cfCells=fl.cells;}
 const I=X.cgInfo,J=fl?X.cfInfo:null,dt=fl?L.t-fl.t:0;
 return{hw:I.hw,n:I.n,top:Math.max(I.top,J?J.top:-Infinity),base:cu.base,far:J?{hw:J.hw,n:J.n,de:(cu.u||0)*dt,dn:(cu.v||0)*dt,r2:fl.rn*fl.rn}:null};
}
/* the far cells' numbers for a program: their grid, their drift since they were listed, where the near cells end */
function farNumbers(gl     ,u     ,cm     ){
 const f=cm&&cm.far;
 gl.uniform4f(u.uCgF,0,0,f?f.hw:1,CG_N);gl.uniform4f(u.uCf,f?f.de:0,f?f.dn:0,f?f.r2:1e18,f?1:0);
}
/* (7.41.1) Each cell's list of the cells that may stand between it and the sun (the march's cellsOver follows the line
   through them), into its sixth and seventh texels: the count, then their numbers, the nearest upsun first, seven at
   most. B may shade A when B lies upsun of A (along the sun's bearing), its bound within the sum of the two radii of the
   line through A's middle across that bearing, and the lowest of A's lines (from A's base, rising tan h a metre) still
   under B's top where it first reaches B's bound. Found among the cells in a band across the bearing (sorted by where
   they lie across it): 0.2 ms for 133 cells, 0.4 ms for 388, once a list. With the sun under the horizon, or a cell
   with none, the count is 0. */
const SHADE_N=7;
function shadeLists(cells     ,n     ,id0     ,sun     ,cd     ){
 const S     =LOOK.stats,t0=performance.now();S.shadeLists=(S.shadeLists||0)+1;
 if(!sun||!(sun[2]>.005)||!n)return;
 const hl=Math.hypot(sun[0],sun[1]);if(hl<1e-6)return;
 const hx=sun[0]/hl,hy=sun[1]/hl,tanEl=sun[2]/hl,P=new Float64Array(n),A=new Float64Array(n),R=new Float64Array(n),ord=new Int32Array(n);
 let rmax=0;
 for(let i=0;i<n;i++){const s=cells[i].shape;P[i]=-s[0]*hy+s[1]*hx;A[i]=s[0]*hx+s[1]*hy;R[i]=s[4]*(s[7]>1.5?2.5:1);rmax=Math.max(rmax,R[i]);ord[i]=i;}
 ord.sort((a,b)=>P[a]-P[b]);
 const Ps=new Float64Array(n);for(let k=0;k<n;k++)Ps[k]=P[ord[k]];
 const best       =[],bd       =[];let total=0;
 for(let i=0;i<n;i++){
  const sa=cells[i].shape,w=R[i]+rmax;best.length=0;bd.length=0;
  /* the first in the band, by halving */
  let lo=0,hi=n;while(lo<hi){const m=(lo+hi)>>1;if(Ps[m]<P[i]-w)lo=m+1;else hi=m;}
  for(let k=lo;k<n&&Ps[k]<=P[i]+w;k++){const j=ord[k];if(j===i)continue;
   if(Math.abs(P[j]-P[i])>=R[i]+R[j])continue;
   const al=A[j]-A[i];if(al<=0)continue;
   const sb=cells[j].shape;
   if(sa[2]+Math.max(0,al-R[i]-R[j])*tanEl>=sb[3])continue;
   /* (kept the nearest SHADE_N, by along) */
   let at=bd.length;while(at>0&&bd[at-1]>al)at--;
   if(at>=SHADE_N)continue;
   best.splice(at,0,id0+j);bd.splice(at,0,al);if(best.length>SHADE_N){best.pop();bd.pop();}}
  const o=((i>>8)*CD_W+(i&255)*CD_K+5)*4;
  cd[o]=best.length;for(let k=0;k<best.length;k++)cd[o+1+k]=best[k];total+=best.length;}
 S.shaders=+(total/n).toFixed(2);S.shadeMs=+(performance.now()-t0).toFixed(2);S.shadeN=n;
}
/* one set of cells ('' the near, 'f' the far) into its grid and its numbers: margin (m) widens each cell's squares by
   what it drifts before the next list */
function cellGrid(gl     ,X     ,set     ,cells     ,base     ,margin     ,sun     ){
 const fr=set==='f',n=Math.min(cells.length,fr?32000:32000),id0=fr?FAR0:0;
 let reach=0,top=base;
 for(let i=0;i<n;i++){const q=cells[i];reach=Math.max(reach,Math.hypot(q.x,q.y)+q.r*(q.kind==='cb'?2.5:1));top=Math.max(top,q.top);}
 const hw=reach+300+margin,sq=2*hw/CG_N;
 /* the numbers */
 const rows=Math.max(1,Math.ceil(n/256)),cd=new Float32Array(CD_W*rows*4);
 for(let i=0;i<n;i++){const q=cells[i],s=q.shape,o=((i>>8)*CD_W+(i&255)*CD_K)*4,rb=s[4]*(s[7]>1.5?2.5:1);
  cd[o]=s[0];cd[o+1]=s[1];cd[o+2]=rb*rb;cd[o+3]=s[3];for(let j=0;j<16;j++)cd[o+4+j]=s[j];}
 shadeLists(cells,n,id0,sun,cd);
 /* The grid: the largest cells first, three at most a square, and in the fourth slot the highest any of them stands over
    the square (m over the base). A cell is round in the battle's own frame, east and north of the place (the twin's note;
    in the sky's planet frame, sheared against east and north away from the meridian, X - X0 = e - 0.37 n at 26 E, 53 N,
    it was a leaning ellipse): each square's nearest point to the cell, and the dome's height there (sky.ts cellR: 0.4 +
    0.6 sqrt(1 - (rho / r)^2) of the depth; the billows only bite into it). */
 const ord=[];for(let i=0;i<n;i++)ord.push(i);
 ord.sort((a,b)=>cells[b].r*(cells[b].kind==='cb'?2.5:1)-cells[a].r*(cells[a].kind==='cb'?2.5:1));
 const cg=new Uint16Array(CG_N*CG_N*4);
 for(const i of ord){const q=cells[i],cb=q.kind==='cb',rb=q.r*(cb?2.5:1)+5+margin,D=Math.max(0,q.top-q.base);
  const x0=Math.max(0,Math.floor((q.x-rb+hw)/sq)),x1=Math.min(CG_N-1,Math.floor((q.x+rb+hw)/sq)),y0=Math.max(0,Math.floor((q.y-rb+hw)/sq)),y1=Math.min(CG_N-1,Math.floor((q.y+rb+hw)/sq));
  for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){
   const ex=Math.max(gx*sq-hw-q.x,0,q.x-(gx+1)*sq+hw),ey=Math.max(gy*sq-hw-q.y,0,q.y-(gy+1)*sq+hw),m2=ex*ex+ey*ey;
   if(m2>rb*rb)continue;
   /* (a cumulonimbus's anvil spreads through the top fifth of its depth over its core as well as beyond it, sky.ts
      cellDens: over every square it reaches it stands its full depth; the dome's height cut the anvil's ring over the
      core's outer half, 55 % of its points, from the drawing and the shadow, the world review's measure) */
   const rho=Math.sqrt(m2),hgt=cb?D:rho<q.r?D*(.4+.6*Math.sqrt(Math.max(0,1-(rho/q.r)*(rho/q.r)))):0;
   const o=(gy*CG_N+gx)*4;
   if(cg[o+2])continue;
   for(let j=0;j<3;j++)if(!cg[o+j]){cg[o+j]=id0+i+1;break;}
   cg[o+3]=Math.max(cg[o+3],Math.min(65000,Math.ceil(q.base-base+hgt+2)));}}
 /* each empty square's distance (in squares, the most of the two ways, to 255) to the nearest square a cell reaches, by
    two sweeps, in its second slot, its first left 0 */
 const N=CG_N,dist=new Uint16Array(N*N);
 for(let s=0;s<N*N;s++)dist[s]=cg[s*4]?0:255;
 /* (the clear distance is measured in east and north; the sheared frame stretches a cell's outline by up to 1 + |b|
    across, which the listing above has already counted in the squares it marks) */
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=y*N+x;let v=dist[s];if(!v)continue;
  if(x>0)v=Math.min(v,dist[s-1]+1);if(y>0){v=Math.min(v,dist[s-N]+1);if(x>0)v=Math.min(v,dist[s-N-1]+1);if(x<N-1)v=Math.min(v,dist[s-N+1]+1);}dist[s]=v;}
 for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){const s=y*N+x;let v=dist[s];if(!v)continue;
  if(x<N-1)v=Math.min(v,dist[s+1]+1);if(y<N-1){v=Math.min(v,dist[s+N]+1);if(x<N-1)v=Math.min(v,dist[s+N+1]+1);if(x>0)v=Math.min(v,dist[s+N-1]+1);}dist[s]=v;}
 for(let s=0;s<N*N;s++)if(dist[s])cg[s*4+1]=dist[s];
 /* (the near set at the grid texture's left and the numbers' first rows, the far at its right and from row 128) */
 if(!X.cg){X.cg=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,X.cg);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16UI,2*CG_N,CG_N);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);}
 gl.bindTexture(gl.TEXTURE_2D,X.cg);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 gl.texSubImage2D(gl.TEXTURE_2D,0,fr?CG_N:0,0,CG_N,CG_N,gl.RGBA_INTEGER,gl.UNSIGNED_SHORT,cg);
 if(!X.cd){X.cd=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,X.cd);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,CD_W,CD_ROWS);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);}
 gl.bindTexture(gl.TEXTURE_2D,X.cd);gl.texSubImage2D(gl.TEXTURE_2D,0,0,fr?FAR0>>8:0,CD_W,rows,gl.RGBA,gl.FLOAT,cd);
 gl.bindTexture(gl.TEXTURE_2D,null);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
 return{hw,top,base,n};
}

/* ---- one picture ---------------------------------------------------------------------------------------------------- */
/* draw(gl, V, L, hooks): V the camera {VP (the renderer's clip from its world), Mcw (the cloud's frame, e east, n north, h m
   ASL, to the renderer's world), eye [e, n, h], key (who asks: a string or the camera's canvas)}; L the look (clouds.ts
   look()); hooks {key, glsl (a GLSL finishCloud(vec3) for the renderer's own exposure), set(gl, u), light: {sunAt(h) (the
   sun's light at a height, in the renderer's units), amb, hor, gnd, vis}}. Draws into the renderer's bound target and
   viewport, against its depth. */
/* each camera's history (by its key: a name, or its picture's canvas), let go after ten seconds unseen */
const KEEP=new Map(),KEEP_W=new WeakMap(),KEEPS     =new Set();
function keeper(k     ){const M=k&&typeof k==='object'?KEEP_W:KEEP;let K=M.get(k);
 if(!K){K={h:[null,null],cur:0,vpc:new Float32Array(16),eye:null,t:-1e9,at:-1e9,lw:0,lh:0,n:0,res:0,qb:0,ql:0,cost:0,since:0,q:null,was:0,bHeld:0,lHeld:0};M.set(k,K);KEEPS.add(K);}return K;}
/* The walk traded for time: each camera times its own walk on the card (a timer query round the walk's draw alone, read
   back a picture or two later, never waited for), and when its smoothed cost passes LOOK.budget it steps down: first to a
   third of the picture's width, never less (LOOK.floor), then to a shorter sun walk (three steps, then two: SAMPLES; the
   walk's own samples a ray are kept, which the far cells need: cut to 48 they ran out short of the horizon from 3 km up,
   and the far field was gone); back up a step when it has fallen under half the budget.
   A step down is kept only while it saved a fifth of the walk's time: a walk bound by its samples' latency costs the same
   at any width, and then the coarser picture bought nothing (held for 600 timings, some ten seconds). At least nine
   timings between changes, each of which walks its first picture whole.
   (Round three's fixer) The first cut timed the whole pass, its two full-size layings-over and the shadow's slice with it,
   some 0.55 ms that no width changes, and stepped to a fifth: settled there in the common scenes, never climbing back,
   for a picture of five-pixel blocks that shimmered and trailed (the look review).
   (Round four) Two ways down, each kept only while it pays: a coarser block (fewer rays), or fewer samples a ray (the
   slowest rays shorter). A block that saved too little is held where it was and the samples are tried instead: with all
   of a picture's rays in flight at once the walk is as slow as its slowest rays, and a coarser block bought nothing.
   Back up the samples first, then the block.
   (Round four's fixer) Only the block now; a ray's samples are never cut (SAMPLES), and the steps are judged by medians.
   Cut to 32 and 24 samples a ray, the rays at dusk ended in clear air short of the towers and the deck: whole towers
   went from the sky (drawn cloud in their band 70 % of a whole walk's), and the shortened sun walk let the low sun light
   the deck's underside orange-brown in contours (the review). And each step was judged on a smoothed timing against a
   fifth: on this card one timing to the next swings by a third, so a scene settled by luck (dusk, six resets: block 4 to 6,
   samples cut none to twice, 1.95 to 3.32 ms) and a step that saved 18 % was taken back and held ten seconds. Now each
   decision is on the median of CTRL.n timings (the first CTRL.skip after a change left out, in flight across it), and a
   coarser block is kept whenever it saved CTRL.keep of the median before it: more than the medians' own spread, which is
   some 2 to 3 %. A camera over budget steps down a block each CTRL.n timings, some half a second, until the floor or a
   step that saved nothing (taken back and held CTRL.hold timings); one under 0.45 of it steps up, and a step up that is
   at once over budget again is not tried for CTRL.hold. */
const CTRL={n:24,skip:2,keep:.95,hold:600};LOOK.ctrl=CTRL;
function timing(gl     ,X     ,K     ){
 const TQ=X.tq;if(!TQ||!K.q||!gl.getQueryParameter(K.q,gl.QUERY_RESULT_AVAILABLE))return;
 const ok=!gl.getParameter(TQ.GPU_DISJOINT_EXT),c=ok?gl.getQueryParameter(K.q,gl.QUERY_RESULT)/1e6:0;gl.deleteQuery(K.q);K.q=null;
 if(!ok)return;
 if(K.bHeld>0)K.bHeld--;if(K.noUp>0)K.noUp--;
 if(K.skip>0){K.skip--;return;}
 const W=K.tw||(K.tw=[]);W.push(c);if(W.length<CTRL.n)return;
 const med=W.sort((a     ,b     )=>a-b)[W.length>>1];W.length=0;K.cost=med;LOOK.stats.walk=+med.toFixed(3);
 const B=LOOK.budget,M=stepOf(K);
 /* (the step down just taken: kept if it saved, else back and held) */
 if(K.was>0){const saved=med<=CTRL.keep*K.was;K.was=0;if(!saved){K.qb--;K.bHeld=CTRL.hold;K.skip=CTRL.skip;return;}}
 if(med>B&&K.qb<M.nb&&!K.bHeld){if(K.upd)K.noUp=CTRL.hold;K.was=med;K.qb++;K.upd=false;K.skip=CTRL.skip;}
 else if(med<.45*B&&K.qb>0&&!K.noUp){K.qb--;K.upd=true;K.skip=CTRL.skip;}
 else K.upd=false;
}
/* a camera's step: its walk's block (res) and its samples' share (lv into SAMPLES: the share of LOOK.steps a ray may take,
   and the sun walk's steps taken off). (Round four) Past the coarsest block the longest rays are cut first: the walk is
   bound by its slowest rays, not by how many there are (at a block of 6 a picture's walked pixels are all in flight at
   once on this machine's card), so a ray's most samples, 48 then 32 then 24, save more than the sun walk's (48 to 40
   saved under a tenth and was always taken back). (Round four's fixer) No longer: a ray walks all of LOOK.steps and its
   whole sun walk at every block (see timing). */
const SAMPLES=[[1,0]];
/* (7.41.1) With the history at half size the rest of the pass is some 0.6 ms, not 1.1, and the walk's budget is 0.35 ms
   (LOOK.budget): at 0.55 a scene whose walk is cheap, a stratocumulus deck, stepped up to finer blocks and spent there what
   the half size saved (sc20 at a block of 4, 1.57 ms the whole picture, paced; at 6, 1.28), where at full size every
   scene walked the coarsest block */
function stepOf(K     ){const lo=Math.max(1,Math.min(8,LOOK.block|0)),nb=Math.max(lo,Math.min(8,LOOK.floor|0))-lo,nl=SAMPLES.length-1;
 return{res:lo+Math.min(Math.max(0,K.qb|0),nb),lv:Math.min(Math.max(0,K.ql|0),nl),nb,nl};}
/* (round four) the history's numbers: a walked pixel's share of its new walk (take), the box's widening as a share of its
   range (widen) and its least (floor, in the picture's units), and the depth that parts two clouds (part, a share) */
/* (round four's fixer) While the camera is held still, its walked pixels' share falls with the visits each has had since,
   1 / (2 + n), to min: in a still picture the history is then the mean of a pixel's own last walks, some 2 / min of them
   (each walk's ray through another point of its pixel, its steps begun elsewhere), and not a fixed 0.35 of the last, which
   kept a fifth of one walk's spread at every pixel (the review: 5.85 levels off the mean of 32 whole walks at a block of 6,
   with the box opened 7.08). A turn, a move or a cut and it is take again. open: the box's widening where the history
   holds (the picture's units: a quarter of its white); stillTurn (degrees) and stillMove (m): a picture's camera still */
const HIST={take:.35,widen:.25,floor:.02,part:1,min:.12,open:.25,stillTurn:.02,stillMove:.5};
LOOK.hist=HIST;
function letGo(gl     ,now     ){for(const K of KEEPS)if(now-K.at>1e4&&K.h[0]){for(const T of K.h)if(T){gl.deleteFramebuffer(T.fb);for(const t of T.tex)gl.deleteTexture(t);}K.h=[null,null];K.lw=0;}}
const STEP={near:36,grow:.012,coarse:4};
/* (round four) the walk's trades: halvings to a cloud's edge near and past far (m), the share of the picture under which
   a step takes the last sun walk's depth, and past far the steps' added growth a metre and the clear air's multiple (the
   far level of detail: at 0.03 and 5 the far cells' thin edges were stepped over, and the sight's cloud drawn on 88.7 %
   of its rays in cu30 against 94.3 % without; at 0.01 and 4, 92.3 %, for the same time) */
const MQ={halve:[5,3],reuse:.05,far:8000,grow:.01,coarse:4};LOOK.mq=MQ;
/* (round four) the light's numbers: the sun walk's first step (m), each next step that many times the last (2, or 3 with
   a low sun: its line runs kilometres through a cell, and a walk that stopped at 375 m let a dusk sun through a cumulus
   to light its far side brown), the phase, the picture's white (1 / sin 40), and the many-times scattered light: the
   diffuse share of a thick cloud's reflection (0.9), g (0.85), the sky's and the ground's shares. (7.41.1) No cap on a
   cell's radius for its leak: the column's law (lightAt) takes the cell as it is */
const LIGHT={first:25,jit:0,grow:2,growLow:3,reach:80000,ph:[.8,-.25,.2],white:1/Math.sin(40*Math.PI/180),R:.9,g:.85,sky:.35,gnd:.65};
LOOK.step=STEP;LOOK.light=LIGHT;
/* ---- the cloud's shadow on the ground (round three) ------------------------------------------------------------------
   One map a context (the sun's beam through the cloud is the same whoever looks), made for the battle's own camera: N
   texels a side over a square of 2 hw, hw from 6 km for an eye on the ground to 16 km for one 3 km up (the ground it
   sees), its middle where the line toward the sun from the ground under the eye crosses the square's level. Two of them:
   one read by the world while the other is walked, a thirty-second of its rows each picture (a hundred and twenty-eighth
   with the sun low; all of it at once when there is none, or the one read is of somewhere or some time else), so a map is
   new every half second or so, the clouds having drifted a few metres meanwhile, and its cost is spread. None at night
   (no beam), nor off the atlas. (Round four: a sixteenth a picture was 0.15 to 0.4 ms of the cloud's pass, paced; a
   thirty-second halves it, and the shadow is a few metres later.)
   (Round four, part C) A camera drawn beside the battle's own (a sight, a pilot's eye, a camera the page points) reads
   the battle's map while that map's square holds the ground it sees; one whose square would be another (its eye a quarter
   of the square from the battle's, or its height asking a square 2 km wider or narrower) walks a map of its own, kept for
   it while it draws and let go 10 s after. Before, a sight 3 km up read the square round a man's eye on the ground, 6 km
   of it, and the ground further off had no shadow at all, with the square's edge across the shadows it did have.
   LOOK.shadow.on false draws none; N, slices, most (samples a texel), stepIn and stepOut (m), min and max (hw, m), own
   (false: every camera reads the battle's map, as round three had it). */
const SHADOW=LOOK.shadow={on:true,N:512,slices:32,most:64,stepIn:40,stepOut:150,min:6000,max:16000,own:true,stats:{maps:0,whole:0,cams:0}};
const US={D:F32(20),E:F32(20),WS:F32(20),MC:F32(20),K:F32(140)};
let NLW=1;
function sunMapInit(gl     ,X     ,prog      ){
 const S     ={ok:false,tex:[],fb:[],front:-1,busy:false,row:0,P:null,Pb:null,at:0,used:0,K:[0,0,0],W:{M:new Float32Array(4),P:new Float32Array(4),K:new Float32Array(3)}};
 try{
  const N=S.N=SHADOW.N,was=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
  for(let i=0;i<2;i++){
   const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.R8,N,N);
   for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
   const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
   gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
   if(gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('no R8 target');
   S.tex.push(t);S.fb.push(fb);
  }
  gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,was);
  /* (a camera's own map walks with the battle's map's program) */
  S.prog=prog||program(gl,FULL_VS,sunFS(shapeSrc()),!!X.par);
  S.ok=true;
 }catch(e){console.warn('Cinderline: no cloud shadows for this picture.',e);}
 return S;
}
/* (round four) a camera's own map let go: its two textures and their framebuffers */
function sunMapFree(gl     ,S     ){for(const fb of S.fb)gl.deleteFramebuffer(fb);for(const t of S.tex)gl.deleteTexture(t);S.tex=[];S.fb=[];S.ok=false;S.front=-1;}
/* the square an eye wants: its half width hw (m) by its height over the ground, its level hr (m ASL) just under the
   cloud's lowest (lo), its middle (ec, nc) up the sun's line from the ground under the eye to that level */
function squareFor(V     ,L     ,lo     ,sun     ,sz     ){
 const hgt=Math.max(0,V.eye[2]-L.ground),hw=Math.min(SHADOW.max,Math.max(SHADOW.min,Math.round((SHADOW.min+3.3*hgt)/1000)*1000)),hr=lo-1,run=(hr-L.ground)/sz;
 return{ec:V.eye[0]+sun[0]*run,nc:V.eye[1]+sun[1]*run,hw,hr};
}
/* whether map P (made) is of another square than q, or another place: the rule that makes a map whole at once */
function squareMoved(P     ,q     ,L     ){return P.lat!==L.lat||P.lon!==L.lon||Math.hypot(q.ec-P.ec,q.nc-P.nc)>.25*P.hw||Math.abs(P.hr-q.hr)>100||Math.abs(P.hw-q.hw)>2000;}
/* the shape's numbers for a program (as the march's, for the decks given): the textures are the march's, at its units */
function deckNumbers(O     ,decks     ,bakes     ){
 O.D.fill(0);O.E.fill(0);O.WS.fill(0);O.MC.fill(0);O.K.fill(0);
 for(let k=0;k<decks.length;k++){
  const d=decks[k],o4=k*4,B=bakes[k],S=d.shape;
  O.D[o4]=d.base-(d.relB||0);O.D[o4+1]=d.top+(d.rel||0);O.D[o4+2]=d.beta;O.D[o4+3]=d.thr;O.E[o4]=d.cover;O.E[o4+1]=1/d.scale;O.E[o4+2]=d.code;O.E[o4+3]=d.reach||0;O.WS[o4]=d.w[0];O.WS[o4+1]=d.w[1];
  if(B){O.MC[o4]=B.ce;O.MC[o4+1]=B.cn;O.MC[o4+2]=BAKE_HW;O.MC[o4+3]=B.layer;}else O.MC[o4+3]=-1;
  deckK(O.K,k,d,S);
 }
 for(let k=decks.length;k<5;k++)O.MC[k*4+3]=-1;
}
/* One slice of the map being walked, at the end of the battle camera's march (its textures still bound). Fog is left out:
   a man in it has no beam to lose (the battle's own fog look stands for it), and one over it looks down on its top. */
function sunMapSlice(gl     ,X     ,V     ,L     ,decks     ,bakes     ,cm     ){
 const S0=X.sm||(X.sm=sunMapInit(gl,X));
 if(!S0.ok)return;
 /* (its program compiled while the pictures went on; a failure costs the shadows, not the cloud. (Cloud shape) The first
    picture with cloud waits for it as for the walk, so the ground under the first cloud drawn has its shadow) */
 if(S0.prog.pending){
  if(LOOK.wait===false&&!gl.getProgramParameter(S0.prog.p,X.par.COMPLETION_STATUS_KHR))return;
  try{for(const s of S0.prog.sh)if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));Object.assign(S0.prog,finish(gl,S0.prog.p));S0.prog.pending=false;}
  catch(e){console.warn('Cinderline: the cloud shadow\'s shader failed; no shadows are drawn.',e);S0.ok=false;return;}
 }
 /* (round four) the cameras' own maps not drawn for 10 s are let go */
 const now=performance.now();
 if(X.sms)for(const [k,M] of X.sms)if(now-M.used>1e4){sunMapFree(gl,M);X.sms.delete(k);}
 const C=CL(),K3=C.sunShare?C.sunShare(L.sunEl,L.ground,S0.K):[0,0,0];
 const sd=[],sb=[];let lo=Infinity,hi=-Infinity;
 for(let k=0;k<decks.length;k++){const d=decks[k];if(d.code===2)continue;sd.push(d);sb.push(bakes[k]);lo=Math.min(lo,d.base-(d.relB||0));hi=Math.max(hi,d.top+(d.rel||0));}
 if(cm){lo=Math.min(lo,cm.base);hi=Math.max(hi,cm.top);}
 if(!(SHADOW.on!==false&&Math.max(K3[0],K3[1],K3[2])>.004&&lo<hi)){
  const M=V.own?S0:X.sms&&X.sms.get(V.key);if(M){M.front=-1;M.busy=false;}return;}
 const sun=L.sun,sz=Math.max(.01,sun[2]),q=squareFor(V,L,lo,sun,sz);
 /* the battle's own camera walks the battle's map; another walks one of its own only where the battle's square does not
    hold the ground it sees (or there is none yet) */
 let S=S0;
 if(!V.own){
  if(SHADOW.own===false)return;
  const F=S0.front>=0?S0.P:null;
  if(F&&!squareMoved(F,q,L))return;
  if(!X.sms)X.sms=new Map();
  S=X.sms.get(V.key);
  if(!S){S=sunMapInit(gl,X,S0.prog);if(!S.ok)return;X.sms.set(V.key,S);SHADOW.stats.cams++;}
 }
 S.used=now;
 const N=S.N;
 if(!S.busy){
  /* the next map: its square, its level just under the cloud's lowest, its middle up the sun's line from under the eye */
  const Pb={ec:q.ec,nc:q.nc,hw:q.hw,hr:q.hr,hi,sun:[sun[0],sun[1],sun[2]],K:[K3[0],K3[1],K3[2]],eye:V.eye.slice(),lat:L.lat,lon:L.lon,t:L.t};
  /* (all at once when the one read is of somewhere or some time else: another place, the eye gone a quarter of the square,
     the cloud's clock moved half a minute, the square's level or size changed) */
  const F=S.front>=0?S.P:null;
  S.whole=!F||squareMoved(F,q,L)||Math.abs(F.t-Pb.t)>30;
  S.Pb=Pb;S.row=0;S.busy=true;
 }
 /* (a low sun's lines run tens of kilometres through the cloud's heights and cost some three times a high one's: so many
    more pictures to a map, up to four times, as 1 / (2 sin el) asks, a map then new every second or so, the clouds having
    drifted ten metres) */
 const Pb=S.Pb,r0=S.row,sl=Math.max(1,SHADOW.slices|0)*Math.min(4,Math.max(1,.5/Math.max(.01,Pb.sun[2])));
 const r1=S.whole?N:Math.min(N,r0+Math.ceil(N/sl));
 deckNumbers(US,sd,sb);
 const back=S.front===0?1:0,P=S.prog,u=P.u;
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,S.fb[back]);gl.viewport(0,0,N,N);
 gl.enable(gl.SCISSOR_TEST);gl.scissor(0,r0,N,r1-r0);
 gl.useProgram(P.p);
 gl.uniform1i(u.uN,sd.length);gl.uniform4fv(u.uD,US.D);gl.uniform4fv(u.uE,US.E);gl.uniform4fv(u.uWS,US.WS);gl.uniform4fv(u.uMC,US.MC);gl.uniform4fv(u.uK,US.K);
 gl.uniform4f(u.uJac,L.jac[0],L.jac[1],L.jac[2],L.jac[3]);gl.uniform1f(u.uJy,L.jac[4]);
 gl.uniform4f(u.uCu,cm?cm.base:0,cm?cm.top:0,0,cm?1:0);gl.uniform4f(u.uCgC,0,0,cm?cm.hw:1,CG_N);farNumbers(gl,u,cm);
 gl.uniform4fv(u.uSkyLw,U.lw);gl.uniform1f(u.uSkyLwN,NLW);
 gl.uniform1i(u.uBake,12);gl.uniform1i(u.uCg,13);gl.uniform1i(u.uCd,15);gl.uniform1i(u.uSkyBillow,10);gl.uniform1i(u.uSkyDetail,11);
 gl.uniform4f(u.uMap,Pb.ec-Pb.hw,Pb.nc-Pb.hw,2*Pb.hw/N,Pb.hr);
 gl.uniform3f(u.uSunD,Pb.sun[0],Pb.sun[1],Pb.sun[2]);
 gl.uniform4f(u.uBand,Pb.hi,SHADOW.stepIn,SHADOW.stepOut,SHADOW.most);
 gl.drawArrays(gl.TRIANGLES,0,3);
 gl.disable(gl.SCISSOR_TEST);
 S.row=r1;
 if(r1>=N){S.front=back;S.P=Pb;S.busy=false;S.at=performance.now();SHADOW.stats.maps++;if(S.whole)SHADOW.stats.whole++;S.whole=false;}
}
/* The map the battle's world reads (gl-world.js setCommon, unit 12), in the battle's own frame (x east, y south, z over
   the datum, st the battle's place): {tex, M (the square's west x, north y, 1 / its side, on), P (the sun's run along x and
   y a metre of its climb, the square's level z), K (the sun's share of the daylight)}; null when there is none. key: the
   camera being drawn (its scene pass's key), whose own map is read while it has a fresh one, else the battle's */
LOOK.sunMap=function(gl     ,st     ,t     ,key     ){
 const X=CTX.get(gl);if(!X)return null;
 const now=performance.now(),fresh=(M     )=>M&&M.ok&&M.front>=0&&M.P&&now-M.at<=4000&&!(t!=null&&Math.abs(M.P.t-t)>30)?M:null;
 const S=fresh(key!=null&&X.sms?X.sms.get(key):null)||fresh(X.sm);
 if(!LOOK.on||SHADOW.on===false||!S||!st)return null;
 const P=S.P,W=S.W,sz=Math.max(.01,P.sun[2]);
 W.M[0]=st.cx+P.ec-P.hw;W.M[1]=st.cy-P.nc+P.hw;W.M[2]=1/(2*P.hw);W.M[3]=1;
 W.P[0]=P.sun[0]/sz;W.P[1]=-P.sun[1]/sz;W.P[2]=P.hr-st.datum;W.P[3]=0;
 W.K[0]=P.K[0];W.K[1]=P.K[1];W.K[2]=P.K[2];W.tex=S.tex[S.front];
 return W;
};
/* the walked pixel's place in its block, picture by picture: the ordered dither of each size (2: Bayer's 2 x 2; 3: the
   3 x 3 dispersed-dot order; 4: Bayer's 4 x 4; larger blocks, each next place the one furthest from those already
   walked, the block wrapping round), so each picture's walk lies as far as it can from the last few */
const ORDER     ={1:[[0,0]],2:[[0,0],[1,1],[1,0],[0,1]],3:[[0,0],[1,2],[2,1],[2,0],[0,2],[1,1],[0,1],[1,0],[2,2]],
 4:[[0,0],[2,2],[2,0],[0,2],[1,1],[3,3],[3,1],[1,3],[1,0],[3,2],[3,0],[1,2],[0,1],[2,3],[2,1],[0,3]]};
function orderOf(B     ){
 if(ORDER[B])return ORDER[B];
 const o=[[0,0]],seen=new Set(['0,0']),d=(a     ,b     )=>{const x=Math.min(Math.abs(a[0]-b[0]),B-Math.abs(a[0]-b[0])),y=Math.min(Math.abs(a[1]-b[1]),B-Math.abs(a[1]-b[1]));return x*x+y*y;};
 while(o.length<B*B){let best     =null,bd=-1;for(let y=0;y<B;y++)for(let x=0;x<B;x++){if(seen.has(x+','+y))continue;let m=1e9;for(const q of o)m=Math.min(m,d([x,y],q));if(m>bd){bd=m;best=[x,y];}}o.push(best       );seen.add(best[0]+','+best[1]);}
 return ORDER[B]=o;}
const UB={vpb:F32(16),wind:F32(12)};
/* (the measures' hook: LOOK.stage names one part of the pass, 'bounds', 'march', 'shadow', 'resolve' or 'comp', and each
   picture times that part alone on the card into LOOK.stageQ, when nothing else is being timed) */
function stg(gl     ,X     ,name     ,on     ){
 if(LOOK.stage!==name||!X.tq)return;
 if(on){if(gl.getQuery(X.tq.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))return;X.sq=gl.createQuery();gl.beginQuery(X.tq.TIME_ELAPSED_EXT,X.sq);}
 else if(X.sq){gl.endQuery(X.tq.TIME_ELAPSED_EXT);(LOOK.stageQ=LOOK.stageQ||[]).push(X.sq);X.sq=null;}}
function draw(gl     ,V     ,L     ,hooks     ){
 if(!LOOK.on||!L)return;
 const X=ctxOf(gl,hooks,true);if(!X)return;
 const t0=performance.now(),light=hooks.light,tq=LOOK.timer?LOOK.timer(gl):null,K=keeper(V.key);
 const SQ=stepOf(K);K.res=SQ.res;
 timing(gl,X,K);
 const fin=()=>{if(tq)tq();LOOK.stats.ms=performance.now()-t0;LOOK.stats.res=LOOK.stats.block=K.res;LOOK.stats.lv=SQ.lv;};
 mul4(V.VP,V.Mcw,U.vpc);if(!inv4(U.vpc,U.inv)){fin();return;}
 const fbWas=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),scis=gl.isEnabled(gl.SCISSOR_TEST);
 const w=vp[2],h=vp[3],temporal=LOOK.temporal!==false;
 /* (7.41.1) the history at half the picture's size each way (R 2), its walk on its own pixels, laid over the picture's
    own pixels by the composite (see THE COST) */
 const R=LOOK.half===false?1:typeof LOOK.half==='number'?Math.max(1,LOOK.half):2,w2=Math.ceil(w/R),h2=Math.ceil(h/R);
 const Bk=temporal?(LOOK.adapt===false?Math.max(1,Math.min(8,LOOK.block|0)):K.res):1,SL=LOOK.adapt===false?SAMPLES[0]:SAMPLES[SQ.lv];
 /* this camera's history: two sets of the picture's own size, its last camera; a jump (a new size, the cloud's clock moved
    more than two seconds, the eye more than 300 m, half a second unseen, a turn of more than LOOK.cut degrees between two
    pictures: a cut) and it starts again from its walked pixels */
 const now=performance.now();
 const moved=K.eye?Math.hypot(V.eye[0]-K.eye[0],V.eye[1]-K.eye[1],V.eye[2]-K.eye[2]):1e9;
 let turn=0;if(K.eye){/* (the turn: the angle between the two cameras' middle rays) */const a=U.inv,b=K.inv,m=(M     ,o     )=>{const x=M[8]+M[12],y=M[9]+M[13],z=M[10]+M[14],ww=M[11]+M[15],e=K.eye;return[x/ww-o[0],y/ww-o[1],z/ww-o[2]];};
  const p=m(a,V.eye),q=m(b,K.eye),lp=Math.hypot(p[0],p[1],p[2]),lq=Math.hypot(q[0],q[1],q[2]);turn=Math.acos(Math.max(-1,Math.min(1,(p[0]*q[0]+p[1]*q[1]+p[2]*q[2])/(lp*lq||1))))*180/Math.PI;}
 const have=temporal&&K.lw===w&&K.lh===h&&K.R===R&&Math.abs(L.t-K.t)<2&&moved<300&&now-K.at<500&&turn<(LOOK.cut||30);
 /* (round four's fixer) a cut walks the usual lattice, and the rest of its picture is its walked pixels' own (the
    resolve's fallback), blocky for a few pictures while the history fills: walking every pixel of a cut at the picture's
    size took one picture of 9 to 13 ms on this machine's card, a dropped frame at each view switched or camera jumped
    (the review). The pictures the camera has held still (no turn of a fiftieth of a degree, no move of half a metre),
    for the walked pixels' share of their new walk below */
 const OR=orderOf(Bk),ph=OR[K.n%OR.length],ox=ph[0],oy=ph[1],S=Bk;
 K.still=have&&turn<HIST.stillTurn&&moved<HIST.stillMove?(K.still||0)+1:0;
 /* (held still since a cut, the history is the walked corners' own picture, counted as one walk: a pixel's first walk
    after it is taken a half, its second a third, and so on, a mean of its walks and that; taken whole, one dark walk of a
    far cell's fold stood alone for 36 pictures, and the cells 10 to 20 km off came up speckled for the first seconds of a
    view; held still after a turn or a move, the history is good and is taken down from take) */
 if(!have)K.fromCut=true;else if(!K.still)K.fromCut=false;
 const fw=Math.max(1,Math.ceil((w2-ox)/S)),fh=Math.max(1,Math.ceil((h2-oy)/S));
 X.fresh=freshTargets(gl,X,fw,fh,X.fresh);X.ivT=ivTarget(gl,X,fw,fh,X.ivT);
 const hdr=!!hooks.hdr;K.h[0]=histTargets(gl,X,w2,h2,K.h[0],hdr);K.h[1]=histTargets(gl,X,w2,h2,K.h[1],hdr);
 const T=K.h[1-K.cur],H=K.h[K.cur],Fr=X.fresh,IV=X.ivT;
 if(!Fr||!T||!H||!IV||!Fr.ok||!T.ok||!H.ok||!IV.ok){fin();return;}
 /* the angle a pixel spans: the clip's y row is the focal length times the up axis */
 const fy=Math.hypot(V.VP[1],V.VP[5],V.VP[9])||1,pix=2/(fy*h);
 /* the decks this eye walks: fog it stands in is the battle's own haze */
 const eh=V.eye[2],decks=L.decks.filter((d     )=>!(d.code===2&&eh>=d.base&&eh<=d.top)).slice(0,5);
 const cu=L.cu&&L.cells.length?L.cu:null;
 if(scis)gl.disable(gl.SCISSOR_TEST);
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.BLEND);
 /* the bakes and the cells' map (into their own targets) */
 const used=new Set(),bakes=decks.map((d     )=>{const B=LOOK.bake===false?null:bakeOf(gl,X,V,L,d,used);if(B)used.add(B);return B;});
 const cm=cu?cellTex(gl,X,L):null;
 /* the cells' water by height (the twin's uSkyLw: kg/m3 every 200 m over the base, four to a vec4) */
 {const lwa=L.shape&&L.shape.lw;U.lw.fill(0);let nlw=1;
  if(lwa&&lwa.length){nlw=Math.min(128,lwa.length);for(let i=0;i<nlw;i++)U.lw[i]=lwa[i];}NLW=nlw;}
 /* (its own timing of the walk alone, the bounds and the march, when nothing else is timing: a card times one thing at a
    time) */
 let tqo=null;if(X.tq&&!tq&&!K.q&&LOOK.adapt!==false&&!gl.getQuery(X.tq.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)){tqo=gl.createQuery();gl.beginQuery(X.tq.TIME_ELAPSED_EXT,tqo);}
 /* the cells' bounds on the walked pixels' lattice: the full picture's clip mapped so that walked pixel (i, j) is the
    picture's pixel (S i + ox, S j + oy) */
 const useIv=!!cm&&LOOK.bounds!==false;
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,IV.fb);gl.viewport(0,0,fw,fh);
 stg(gl,X,'bounds',1);
 gl.clearColor(6e4,6e4,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.clearColor(0,0,0,0);
 if(useIv){
  /* (7.41.1) walked pixel (i, j) is the history's pixel (S i + ox, S j + oy), whose middle is the picture's
     R (S i + ox) + R / 2 */
  const ax=w/(R*S*fw),bx=(w-R*(2*ox+1-S))/(R*S*fw)-1,ay=h/(R*S*fh),by=(h-R*(2*oy+1-S))/(R*S*fh)-1,M=U.vpc,O=UB.vpb;
  for(let c=0;c<4;c++){O[c*4]=ax*M[c*4]+bx*M[c*4+3];O[c*4+1]=ay*M[c*4+1]+by*M[c*4+3];O[c*4+2]=M[c*4+2];O[c*4+3]=M[c*4+3];}
  const Q=X.bound,q=Q.u;gl.useProgram(Q.p);
  gl.uniformMatrix4fv(q.uVPb,false,O);gl.uniform3fv(q.uEye,V.eye);
  const nN=cm.n||0,nF=cm.far&&LOOK.boundsFar!==false?cm.far.n||0:0;
  gl.uniform4f(q.uBN,nN,nF,0,LOOK.boundMargin??30);gl.uniform2f(q.uFD,cm.far?cm.far.de:0,cm.far?cm.far.dn:0);
  gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,X.cd);gl.uniform1i(q.uCd,15);
  gl.enable(gl.BLEND);gl.blendEquation(gl.MIN);gl.disable(gl.CULL_FACE);
  gl.bindVertexArray(X.prismVao);gl.drawArraysInstanced(gl.TRIANGLES,0,PRISM.length/3,nN+nF);
  gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);
 }
 stg(gl,X,'bounds',0);
 /* the walk */
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,Fr.fb);gl.viewport(0,0,fw,fh);
 const P=(LOOK.dbg&&dbgProg(gl,X,hooks))||X.P.march,u=P.u;
 gl.useProgram(P.p);
 gl.uniformMatrix4fv(u.uInv,false,U.inv);gl.uniform3fv(u.uEye,V.eye);gl.uniform2f(u.uFull,w,h);gl.uniform1f(u.uRes,R);gl.uniform1f(u.uPix,pix);
 gl.uniform4f(u.uSub,S,ox,oy,(Math.floor(K.n/(S*S))*.618034)%1);gl.uniform1f(u.uG,L.ground);
 {const v=Math.floor(K.n/(S*S))+1,hal=(i     ,b     )=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};gl.uniform2f(u.uPj,S>1?hal(v,2)-.5:0,S>1?hal(v,3)-.5:0);}
 U.D.fill(0);U.E.fill(0);U.WS.fill(0);U.MC.fill(0);U.K.fill(0);UB.wind.fill(0);
 for(let k=0;k<decks.length;k++){
  const d=decks[k],o4=k*4,B=bakes[k],lo=d.base-(d.relB||0),hi=d.top+(d.rel||0),Sh=d.shape;
  U.D[o4]=lo;U.D[o4+1]=hi;U.D[o4+2]=d.beta;U.D[o4+3]=d.thr;U.E[o4]=d.cover;U.E[o4+1]=1/d.scale;U.E[o4+2]=d.code;U.E[o4+3]=d.reach||0;U.WS[o4]=d.w[0];U.WS[o4+1]=d.w[1];
  if(B){U.MC[o4]=B.ce;U.MC[o4+1]=B.cn;U.MC[o4+2]=BAKE_HW;U.MC[o4+3]=B.layer;}else U.MC[o4+3]=-1;
  deckK(U.K,k,d,Sh);
  UB.wind[k*2]=d.u||0;UB.wind[k*2+1]=d.v||0;
 }
 for(let k=decks.length;k<5;k++)U.MC[k*4+3]=-1;
 if(cu){UB.wind[10]=cu.u||0;UB.wind[11]=cu.v||0;}
 gl.uniform1i(u.uN,decks.length);gl.uniform4fv(u.uD,U.D);gl.uniform4fv(u.uE,U.E);gl.uniform4fv(u.uWS,U.WS);gl.uniform4fv(u.uMC,U.MC);gl.uniform4fv(u.uK,U.K);
 gl.uniform4f(u.uJac,L.jac[0],L.jac[1],L.jac[2],L.jac[3]);gl.uniform1f(u.uJy,L.jac[4]);
 gl.uniform4f(u.uCu,cm?cm.base:0,cm?cm.top:0,0,cm?1:0);
 gl.uniform4f(u.uCgC,0,0,cm?cm.hw:1,CG_N);
 farNumbers(gl,u,cm);
 /* (round four's fixer) The cumulus layer's stand-in past the far cells is drawn for an eye under its top and let go over
    the 300 m above it. Seen from below it fills the horizon under the layer where the cells stand too far off to list;
    seen from above it is a field's mean, a slab with a level top, and from 3 km up it ran along the whole horizon as a
    grey band ruled straight (the review), which no field of cumulus shows. There the haze has taken three quarters of a
    cloud's light 45 km off, and the field's own cells to 45 km go into it. */
 {const sd=decks.find((d     )=>d.code===3),top=sd?sd.top+(sd.rel||0):0,x=sd?Math.min(1,Math.max(0,(V.eye[2]-top)/300)):1;
  gl.uniform1f(u.uStandIn,LOOK.standIn??(sd?1-x*x*(3-2*x):0));}
 gl.uniform4f(u.uIvOn,useIv?1:0,LOOK.boundsFar===false?1:0,0,0);gl.uniform4f(u.uMq,MQ.halve[0],MQ.halve[1],MQ.reuse,MQ.far);gl.uniform4f(u.uLod,MQ.grow,MQ.coarse,0,0);gl.uniform2f(u.uDetF,LOOK.det?LOOK.det[0]:0,LOOK.det?LOOK.det[1]:0);
 gl.uniform4fv(u.uSkyLw,U.lw);gl.uniform1f(u.uSkyLwN,NLW);
 gl.uniform4f(u.uStep,STEP.near,STEP.grow,STEP.coarse,Math.round(LOOK.steps*SL[0]));gl.uniform1i(u.uNSun,Math.max(1,LOOK.sunSteps-SL[1]));
 {const low=1-Math.min(1,Math.max(0,(Math.abs(L.sun[2])-.15)/.25));
  gl.uniform4f(u.uLt,LIGHT.first,LIGHT.jit,LIGHT.grow+(LIGHT.growLow-LIGHT.grow)*low,LIGHT.reach);gl.uniform4f(u.uPh,LIGHT.ph[0],LIGHT.ph[1],LIGHT.ph[2],LIGHT.white);
  gl.uniform4f(u.uMs,LIGHT.R*LIGHT.white,.75*(1-LIGHT.g),LIGHT.sky,LIGHT.gnd);}
 /* the sun's light by height (at the ground and 16 km over it, closer together low down, where the haze reddens it) */
 for(let i=0;i<12;i++){const s=light.sunAt(L.ground+16000*(i/11)*(i/11));U.sunT[i*3]=s[0];U.sunT[i*3+1]=s[1];U.sunT[i*3+2]=s[2];}
 gl.uniform3fv(u.uSun,L.sun);gl.uniform3fv(u.uSunT,U.sunT);gl.uniform3fv(u.uAmb,light.amb);gl.uniform3fv(u.uHor,light.hor);gl.uniform3fv(u.uGnd,light.gnd);gl.uniform1f(u.uVis,light.vis);
 gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D_ARRAY,X.bakeArr);gl.uniform1i(u.uBake,12);
 gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,cm?X.cg:null);gl.uniform1i(u.uCg,13);
 gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,cm?X.cd:null);gl.uniform1i(u.uCd,15);
 gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_3D,X.billow);gl.uniform1i(u.uSkyBillow,10);
 gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_3D,X.detail);gl.uniform1i(u.uSkyDetail,11);
 gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,IV.tex);gl.uniform1i(u.uIv,8);
 if(hooks.set)hooks.set(gl,u);
 stg(gl,X,'march',1);
 gl.bindVertexArray(X.empty);gl.drawArrays(gl.TRIANGLES,0,3);
 stg(gl,X,'march',0);
 if(tqo){gl.endQuery(X.tq.TIME_ELAPSED_EXT);K.q=tqo;}
 /* (the walk's own counts, read out for the measures: LOOK.dbg) */
 if(LOOK.dbg){const n=fw*fh,a=new Uint32Array(n*4),c=new Float32Array(n*4);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,Fr.fb);
  gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.readPixels(0,0,fw,fh,gl.RGBA_INTEGER,gl.UNSIGNED_INT,a);gl.readBuffer(gl.COLOR_ATTACHMENT1);gl.readPixels(0,0,fw,fh,gl.RGBA,gl.FLOAT,c);
  gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);LOOK.dbgOut={w:fw,h:fh,a:new Float32Array(a.buffer),c};}
 /* (the battle's own camera walks a slice of the cloud's shadow on the ground, with the same textures) */
 stg(gl,X,'shadow',1);
 if(hooks.shadow)sunMapSlice(gl,X,V,L,decks,bakes,cm);
 stg(gl,X,'shadow',0);
 gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D_ARRAY,null);
 for(const k of [10,11]){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_3D,null);}
 for(const k of [8,9,15]){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,null);}
 /* the history: the walked pixels and the rest brought forward */
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.fb);gl.viewport(0,0,w2,h2);
 {const Q=X.resolve,q=Q.u,dtc=have?L.t-K.t:0,HT=LOOK.hist||HIST;gl.useProgram(Q.p);
  for(let i=0;i<6;i++){UB.wind[i*2]*=dtc;UB.wind[i*2+1]*=dtc;}
  gl.uniform4i(q.uLat,S,ox,oy,have&&K.hdr===hdr?1:0);gl.uniform2i(q.uFm,fw-1,fh-1);gl.uniform2f(q.uFull,w/R,h/R);gl.uniform2f(q.uHTex,H.w,H.h);
  gl.uniformMatrix4fv(q.uInv,false,U.inv);gl.uniformMatrix4fv(q.uPrev,false,K.vpc);gl.uniformMatrix4fv(q.uCur,false,U.vpc);gl.uniform3fv(q.uEye,V.eye);gl.uniform2fv(q.uWind,UB.wind);
  gl.uniform4f(q.uTq,HT.take,HT.widen,HT.floor,HT.part);
  {const v=Math.floor(Math.max(0,(K.still||0)-1)/(S*S)),take=HT.freeze?0:Math.max(HT.min??HT.take,Math.min(K.fromCut?1:HT.take,1/(2+v)));gl.uniform4f(q.uRx,take,have?moved/(R*pix):0,HT.open??0,HT.cubic===false?0:1);gl.uniform1f(q.uKeep,HT.keep===false?0:1);}
  /* (As dark as it is 7.421) a lamp switched on takes the eye down ten thousand times over in a moment: the history was lit through the
     eye of the picture before, and stood out block by block till each pixel had been walked again */
  {const ex=hooks.expo>0?hooks.expo:1;gl.uniform1f(q.uExK,K.expo>0?Math.pow(ex/K.expo,1/2.2):1);K.expo=ex;}
  for(let i=0;i<2;i++){gl.activeTexture(gl.TEXTURE10+i);gl.bindTexture(gl.TEXTURE_2D,Fr.tex[i]);gl.uniform1i(q[['uFP','uFT'][i]],10+i);}
  for(let i=0;i<2;i++){gl.activeTexture(gl.TEXTURE13+i);gl.bindTexture(gl.TEXTURE_2D,H.tex[i]);gl.uniform1i(q[['uHA','uHB'][i]],13+i);}
  stg(gl,X,'resolve',1);gl.drawArrays(gl.TRIANGLES,0,3);stg(gl,X,'resolve',0);
  for(let i=10;i<16;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,null);}}
 K.hdr=hdr;K.cur=1-K.cur;K.vpc.set(U.vpc);K.inv=K.inv||new Float32Array(16);K.inv.set(U.inv);K.eye=V.eye.slice();K.t=L.t;K.at=now;K.lw=w;K.lh=h;K.R=R;K.n++;
 /* (7.41.1, for what is drawn after the cloud and fades into it: cloudFade) this picture's lattice and its distances */
 K.lat=[S,ox,oy,fw-1,fh-1];K.ft=Fr.tex[1];
 /* laid over the frame: the back half first (its depth written), then the front half over it */
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fbWas);gl.viewport(vp[0],vp[1],vp[2],vp[3]);if(scis)gl.enable(gl.SCISSOR_TEST);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const Q=X.comp,q=Q.u;gl.useProgram(Q.p);
 gl.uniform4f(q.uVp,vp[0],vp[1],vp[2],vp[3]);
 gl.uniformMatrix4fv(q.uInv,false,U.inv);gl.uniformMatrix4fv(q.uVPc,false,U.vpc);gl.uniform3fv(q.uEye,V.eye);
 gl.uniform4i(q.uLat,S,ox,oy,0);gl.uniform2i(q.uFm,fw-1,fh-1);gl.uniform3f(q.uHs,R,T.w,T.h);gl.uniform1f(q.uCub,LOOK.cubicUp===false?0:1);
 gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,Fr.tex[1]);gl.uniform1i(q.uFT,14);
 gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,T.tex[0]);gl.uniform1i(q.uSA,9);
 {const R=LOOK.compRules||[1,1];gl.uniform2f(q.uCx,R[0],R[1]);}
 stg(gl,X,'comp',1);
 /* (7.41.1) no depth where the renderer fades what it draws after the cloud into it by its own distance (cloudT) */
 const dw=LOOK.depth!==false&&hooks.depth!==false;
 for(const s of LOOK.slices||(LOOK.onePass?[2]:[1,0])){
  gl.depthMask(s>=1&&dw);
  gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,T.tex[s===2?1:s]);gl.uniform1i(q.uS,13);gl.uniform1i(q.uSlice,s);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
 stg(gl,X,'comp',0);
 for(const k of [9,13,14]){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,null);}
 gl.activeTexture(gl.TEXTURE0);
 gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);
 LOOK.stats.decks=decks.length;LOOK.stats.cells=cu?L.cells.length:0;LOOK.stats.walked=S===1?'whole':'1 in '+(S*S);LOOK.stats.turn=+turn.toFixed(2);
 if((K.n&63)===0)letGo(gl,now);
 fin();
}
LOOK.draw=draw;
/* (for the measures) a camera's history at a pixel (x from the left, y from the bottom): its two halves as last written */
LOOK.peek=(gl     ,key     ,x     ,y     )=>{const K=keeper(key),T=K.h[K.cur];if(!T||!T.ok)return null;const out=[];const was=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.fb);
 for(let i=0;i<2;i++){gl.readBuffer(gl.COLOR_ATTACHMENT0+i);if(T.hdr){const a=new Float32Array(4);gl.readPixels(x,y,1,1,gl.RGBA,gl.FLOAT,a);out.push(Array.from(a));}else{const a=new Uint8Array(4);gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);out.push(Array.from(a));}}
 gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,was);return out;};
/* (for the measures) the walk's own source as a renderer's finish makes it */
LOOK.source=(glsl     )=>marchFS(glsl||'vec3 finishCloud(vec3 c){return c;}',shapeSrc());
LOOK.compSource=COMP_FS;
/* every camera's resolution back to LOOK.res, to be found again (a new battle, or a measure from a known start) */
LOOK.forget=()=>{for(const K of KEEPS){K.qb=0;K.ql=0;K.res=0;K.cost=0;K.since=0;K.was=0;K.bHeld=0;K.lHeld=0;K.noUp=0;K.upd=false;K.tw=[];K.skip=0;K.still=0;}};

/* ---- the battle's picture (gl-world.js) ------------------------------------------------------------------------------------ */
/* The look, kept for each tenth of a second of world time (its decks' numbers move with it); the cumulus cells, some
   1.4 ms of work for a field of 900 within 22 km, are re-read each half second (a cell drifts 5 m in it) or with a new
   minute's column. */
const BL     ={sim:null,t:-1,L:null,tc:-1,cells:null,F:null,light:null,lightL:null,lightTh:null,lightSky:null};
const BAND_KM=22;
/* the one light's figures where the moon is what lights the cloud (gl-world.ts oneResolve), else null */
function moonLit(){
 const G=root.CinderGL&&root.CinderGL.look,s=G&&G.on&&G.one&&G.spec;
 return s&&s.body==='moon'&&s.el<-8&&s.moonEl>-1?s:null;
}
function battleLook(sim     ){
 const C=CL();if(!C)return null;
 const st=C.place(sim);if(!st)return null;
 const tw=st.t0+(sim.time||0),F=C.field(sim);
 /* (As dark as it is 7.421) By night the cloud's light is the moon's, once the sun is far enough down to have left the high cloud
    too: the look is made with the moon where the sun would be, so the walk, the clouds' shadows on each other and theirs
    on the ground are all along its beam. Before, a moonlit cloud was lit by a sun under the horizon, and stood black
    against the sky. */
 const Ms=moonLit(),mk=Ms?1:0;
 if(BL.sim!==sim||Math.abs(tw-BL.t)>=.1||!BL.L||BL.L.field!==F||BL.moon!==mk){
  const fresh=BL.sim!==sim||BL.F!==F||!BL.cells||Math.abs(tw-BL.tc)>=.5||BL.moon!==mk;
  BL.L=C.look(F,tw,{radiusKm:BAND_KM,cells:fresh?null:BL.cells});BL.moon=mk;
  if(Ms){const el=Math.max(1,Ms.moonEl)*Math.PI/180,az=Ms.moonAz*Math.PI/180,ce=Math.cos(el);BL.L .sun=[Math.sin(az)*ce,Math.cos(az)*ce,Math.sin(el)];BL.L .sunEl=Ms.moonEl;BL.L .sunAz=Ms.moonAz;}
  if(fresh){BL.cells=BL.L .cells;BL.tc=tw;BL.F=F;}
  BL.L .far=BL.far=farOf(BL.sim!==sim?null:BL.far,F,BL.L,tw,BAND_KM,FAR_KM);
  if(BL.sim!==sim)LOOK.forget();
  BL.L .field=F;BL.L .st=st;BL.t=tw;BL.sim=sim;}
 return BL.L;
}
LOOK.battleLook=battleLook;
/* the far cells for look L (kept in was while its field holds and FAR_S seconds of the cloud's clock have not passed): the
   sky's own cells to far km, past near km where the near list ends; and the layer's stand-in begun only past them */
function farOf(was     ,F     ,L     ,tw     ,near     ,far     ){
 for(const d of L.decks)if(d.code===3)d.reach=far*1000;
 if(!L.cu)return null;
 if(was&&was.F===F&&Math.abs(tw-was.t)<FAR_S)return was;
 const t0=performance.now(),cells=F.cells(far,tw,LOOK.farBy||undefined);
 LOOK.stats.far=cells.length;LOOK.stats.farMs=+(performance.now()-t0).toFixed(2);
 return{F,cells,t:tw,rn:near*1000,margin:Math.hypot(L.cu.u||0,L.cu.v||0)*FAR_S*1.3+10};
}
/* the light for the battle's picture: the sun's colour at each height from the air between (clouds.ts), the sky's own
   colour from the battle's time of day (gl-world.js POV.sky), as the battle's drawing has it; a thermal sight sees cloud
   as a cold grey */
/* (the battle's picture has no exposure of its own outside the duel's light: a sunlit top over the picture's white is
   rolled off towards it, so its modelling is kept, not clipped flat)
   (7.41.1) Rolled off by its largest channel, the colour scaled as a whole, so it keeps its hue: rolled off channel by
   channel, a colour over the white lost its red's lead while its green still rose, and the setting sun's orange on a
   tower's face (1.5, 0.8, 0.2 of the white) came out lemon yellow (0.99, 0.80, 0.2), the yellow rims of the review.
   (7.41.1's fixer) But a colour scaled as a whole keeps every lead it has, however far over the white: a sunlit
   cumulus top at noon, some 1.2, 1.27, 1.4 of the white (the sky's blue on it and the haze's), came out 0.85, 0.90, 0.99,
   as blue as the open sky beside it (B - R 36 levels to the sky's 33; 7 before), and small cells read as pale patches of
   sky (the fix review). Now each channel saturates on its own, as a film's layers or the eye's cones do, so a colour
   whose channels are all over the white goes white by its own saturation (that top 0.967, 0.974, 0.987); and the hue,
   where the middle channel lies between the least and the most, is the colour's own before the roll-off, so the setting
   sun's orange stays orange (1.5, 0.8, 0.2 to 0.99, 0.57, 0.2: rolled off channel by channel, the green, under the knee,
   kept all of itself while the red lost a third, and the hue went to lemon). Under the knee nothing changes. */
const GW_HOOK     ={key:'gl-world',glsl:'float cloudRoll(float x){return x>.78?.78+.22*(1.-exp(-(x-.78)/.22)):x;}\nvec3 finishCloud(vec3 c){float a=min(c.r,min(c.g,c.b)),b=max(c.r,max(c.g,c.b));if(b<=.78)return c;float fa=cloudRoll(a),fb=cloudRoll(b);return b-a>1e-5?fa+(fb-fa)*(c-a)/(b-a):vec3(fb);}',set:null,light:null,shadow:true};
/* (One light) In the one light the cloud's colour is light, and the picture takes its value from it as it does from
   every lit face (the 1/2.2 power); the roll-off above is the battle's own light's, and the picture's own shoulder does
   its work after. One program for both: a uniform says which (battleLight sets GW_HOOK.one). */
GW_HOOK.one=false;
GW_HOOK.glsl='uniform float uOneC;\n'+GW_HOOK.glsl.replace('vec3 finishCloud(vec3 c){','vec3 finishCloud(vec3 c){if(uOneC>.5)return pow(max(c,vec3(0.)),vec3(.4545));');
GW_HOOK.set=(gl     ,u     )=>{if(u.uOneC)gl.uniform1f(u.uOneC,GW_HOOK.one?1:0);};
const ZERO3=[0,0,0];
function battleLight(L     ,POV     ,thermal     ){
 const sky=POV.sky||[.74,.81,.87];
 /* (One light) Where the battle's picture is in the one light (gl-world.js oneResolve), the cloud is lit by the same sun
    and sky, as light: the beam at each height from the same air (skylight.ts sunE: above the haze a low sun is far
    brighter and less red than on the ground, which is why a cloud glows while the field under it is already dull, and
    a cloud two kilometres up is still lit after the ground's sunset), the sky's light on a top and the ground's on a
    base as the ground has them, the air between the same air. All through the eye's one exposure, so none of the fits
    below is asked for, and the cloud's colour is given to the picture as its value (GW_HOOK finishCloud). */
 const GLk=root.CinderGL&&root.CinderGL.look,SLm=root.CinderSkylight;
 /* (As dark as it is 7.421) and by the moon as by the sun: the same beam through the same air, by the moon's colour, its phase and
    how near it is; and with neither, by the sky alone */
 const one=!thermal&&GLk&&GLk.on&&GLk.one&&GLk.lg&&GLk.spec&&SLm?GLk.lg:null;
 GW_HOOK.one=!!one;
 /* (As dark as it is 7.421) by night the picture is lifted for the eye after it is drawn (eye-fx.ts), by far more than eight bits
    hold: a dark cloud kept in them came up as the walk's own dither. Then its history is kept in half floats. */
 GW_HOOK.hdr=!!one&&GLk.spec.el<-4;GW_HOOK.expo=one?GLk.expo:1;
 /* (worked once a look, a tenth of a second of the cloud's clock, not once a frame) */
 if(BL.light&&BL.lightL===L&&BL.lightTh===thermal&&BL.lightOne===one&&BL.lightEx===GW_HOOK.expo&&(one||BL.lightSky&&BL.lightSky[0]===sky[0]&&BL.lightSky[1]===sky[1]&&BL.lightSky[2]===sky[2]))return BL.light;
 let out;
 if(one){
  const Ms=moonLit(),km=Ms&&SLm.moonF?SLm.moonF(Ms.moon)*(Ms.moonGain!=null?Ms.moonGain:1):1;
  const lux=Ms&&SLm.MOON?GLk.lux.map((v     ,c     )=>v*SLm.MOON[c]*km):GLk.lux,el=Ms?Ms.moonEl:GLk.spec.el,A=one.air,s3=[0,0,0];
  out={sunAt:(h     )=>{SLm.sunE(A,el,h,s3);return[s3[0]*lux[0],s3[1]*lux[1],s3[2]*lux[2]];},
   amb:GLk.up.map((v     )=>v/LIGHT.sky),gnd:(GLk.gndSky||GLk.down).map((v     )=>v/LIGHT.gnd),hor:GLk.hor.slice(),vis:1/(A.kR[1]+.3*A.kA[1])};
  LOOK.stats.exposure=+GLk.expo.toFixed(2);
 }
 else if(thermal){const g=[.22,.22,.22];out={sunAt:()=>ZERO3,amb:g,hor:[.3,.3,.3],gnd:[.1,.1,.1],vis:6e4};}
 else{
  /* the sky's light on a cloud is the battle's own sky colour (already the picture's for its time of day) */
  const amb=[sky[0]*.72+.01,sky[1]*.74+.012,sky[2]*.8+.015];
  /* The picture's white is the sun's light at 40 degrees on the ground (the eye adapts to daylight, as a camera's white
     balance does), so a cloud at noon is white and at dusk red; and the eye opens as the light falls: the light on level
     ground, the sun's (its luminance times sin h) and the sky's (EST: an eighth of noon's, fading through the civil
     twilight), against noon's, opens it by up to 8 times.
     (Round four) But the battle's own picture does not open so far: its dusk is its daylight look darkened by a fill to 0.62
     (gl-world.js atmosphere(): a dusk fill of 0.38), whatever the sun's height. The cloud takes the picture's own exposure,
     the eye's opening times that fill: the cloud's sun at dusk is 0.62 of what round three gave it, the same share the
     ground and the trees beside it lose, so a cloud the setting sun reaches still glows beside them and one it does not
     is as grey as they are. */
  const C=CL(),el=L.sunEl,wb=C.sunLight(40,0),lum=(s     )=>.2126*s[0]+.7152*s[1]+.0722*s[2],sm=(a     ,b     ,x     )=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
  const E=(h     )=>lum(C.sunLight(h,0))*Math.max(0,Math.sin(h*Math.PI/180))+.12*sm(-6,10,h),adapt=Math.min(8,Math.max(1,E(40)/Math.max(1e-4,E(el))));
  const fill=SIMDUSK()?.62:1,K=.9*adapt*fill,s3=[0,0,0];LOOK.stats.exposure=+(adapt*fill).toFixed(2);
  const sunAt=(h     )=>{C.sunLight(el,h,s3);return[s3[0]/wb[0]*K,s3[1]/wb[1]*K,s3[2]/wb[2]*K];};
  /* (7.41.1) The ground's light on a cloud's base is the ground as the battle draws it: the daylight ground the rounds
     before took (EST: a meadow sends back 15 to 20 per cent), through the battle's own dusk fill (gl-world.js
     atmosphere(): the picture darkened to 0.62 and tinted by a mauve add) and the clouds' mean shadow on it (each layer
     lets 1 - cover of the beam by and its cloud e^(-tau) of the rest, tau its own over the slant; the shadow taking the
     sun's share of the daylight, sunShare, by the 2.2 power as gl-core.js finish() takes it), faded as the sun goes
     (smoothstep over -8 to 8 degrees, as before). Before, it was held at a daylight grey-brown through the dusk, whose
     fill the battle draws its ground in. */
  const k=sm(-8,8,el),dusk=SIMDUSK(),fm=dusk?.62:1,fa=dusk?[64*.38/255,35*.38/255,49*.38/255]:[0,0,0],sinE=Math.max(0,Math.sin(el*Math.PI/180));
  let share=1;for(const d of L.decks){if(d.code===2)continue;const tau=d.code===3?Infinity:d.beta*Math.max(0,d.top-d.base)/Math.max(.03,sinE);share*=1-d.cover*(1-Math.exp(-tau));}
  const K3=C.sunShare?C.sunShare(el,L.ground):[0,0,0],G0=[.3,.29,.24],gnd=[0,1,2].map(i=>k*(G0[i]*fm*Math.pow(Math.max(1e-4,1-K3[i]*(1-share)),.4545)+fa[i])+[.02,.02,.03][i]);
  LOOK.stats.groundShare=+share.toFixed(3);
  out={sunAt,amb,hor:sky,gnd,vis:3.5e4};
 }
 BL.light=out;BL.lightL=L;BL.lightTh=thermal;BL.lightOne=one;BL.lightEx=GW_HOOK.expo;   // (what it holds is light by that exposure: a lamp switched on in a held battle left the sky as bright as before it)
 BL.lightSky=[sky[0],sky[1],sky[2]];
 return out;
}
/* whether the battle is at dusk (its picture then darkened by the dusk fill) */
const SIMDUSK=()=>{const S=battleSim();return !!S&&S.timeOfDay==='dusk';};
/* the page's battle (the page keeps it as a top-level binding, `sim`, as the other scene passes read it) */
/* (The sand table) a battle on the drawing table under its work light has a clear sky: its eye is a kilometre up, which
   is inside the cloud on any dull day */
function battleSim(){try{return typeof sim!=='undefined'&&sim&&sim.map&&!(sim.onTable===true&&root.CinderGL&&root.CinderGL.fairSky===true)?sim:null;}catch(e){return null;}}
const MCW=new Float32Array(16),EYE3=[0,0,0];
function hookBattle(){
 const GL=root.CinderGL;if(!GL||!GL.scene||!GL.internal)return false;
 const I=GL.internal;
 /* (one pass, whichever copy of this file asked last: the page can load it again without a second pass) */
 const had=!!GL.cloudPass;
 GL.cloudPass=()=>{
  const POV=I.POV;
  if(!LOOK.on||!POV||!POV.on)return;
  const S=battleSim();if(!S)return;
  const L     =battleLook(S);if(!L)return;
  const st=L.st,gl=I.gl,RT=I.RT,e=RT&&RT.eye||POV.eye;
  /* the cloud's frame to the battle's: x = cx + e, y = cy - n, z = h - datum */
  MCW.set([1,0,0,0, 0,-1,0,0, 0,0,1,0, st.cx,st.cy,-st.datum,1]);
  EYE3[0]=e.x-st.cx;EYE3[1]=st.cy-e.y;EYE3[2]=e.z+st.datum;
  /* (own: the battle's main picture, whose eye the cloud's shadow on the ground is made round; or, when it has not been
     drawn for half a second, a sight's or a camera's picture drawn alone) */
  const now=performance.now();if(!RT)BL.mainAt=now;
  const V={VP:I.MVP,Mcw:MCW,eye:EYE3.slice(),key:RT?(RT.key||'gl-rt'):'gl-main',own:!RT||!(now-(BL.mainAt||-1e9)<500)};
  GW_HOOK.light=battleLight(L,POV,!!(GL.shot&&GL.shot.thermal));
  draw(gl,V,L,GW_HOOK);
 };
 /* the cloud's shadow for the world's shaders (gl-world.js setCommon): the map made at the end of the last pictures */
 GL.cloudSun=()=>{
  if(!LOOK.on||SHADOW.on===false)return null;
  const S=battleSim();if(!S||!BL.L||BL.sim!==S)return null;
  /* (round four) the map of the camera being drawn: its scene pass's key, as the cloud's pass names it */
  const RT=I.RT;
  return LOOK.sunMap(I.gl,BL.L.st,BL.L.t,RT?(RT.key||'gl-rt'):'gl-main');
 };
 if(!had)GL.scene.add('water',()=>GL.cloudPass(),'cloud');
 /* (7.41.1's fixer) The walk's program begun on the battle's card once the page is idle, not at a battle's first picture
    with cloud: compiled and linked fresh (no copy in the browser's cache, as after a new edition) it takes some 2.4 s on
    this machine's card, and until it has, a battle is drawn with no cloud and then the cloud comes in (the fix review).
    Only begun here (KHR_parallel_shader_compile: the card's driver compiles it while the page goes on); the battle's
    first picture with cloud finishes it, as before.
    (Cloud shape) Begun at once, the walk's and the shadow's both, not when the page is first idle (up to 4 s later),
    and again on the first cloud pass if the battle's card was not yet made: the compile takes 9 to 29 s here, and the
    first picture with cloud now waits for whatever of it is left (linked, now) */
 const warm=()=>{try{if(LOOK.on&&I.gl&&!CTX.get(I.gl)){const X=ctxOf(I.gl,GW_HOOK,false);if(X&&!X.sm)X.sm=sunMapInit(I.gl,X);else{const Y=CTX.get(I.gl);if(Y&&!Y.failed&&!Y.sm)Y.sm=sunMapInit(I.gl,Y);}}}catch(e){}};
 warm();
 if(root.requestIdleCallback)root.requestIdleCallback(warm,{timeout:1000});else setTimeout(warm,500);
 /* fog lying on the ground (the sky's fog layer, clouds.ts): an eye over its top looks down on it, not through it, so the
    battle's own fog haze is lifted off an eye that is above it (a helicopter's, a sight's) and the walk draws its top;
    an eye in it keeps the battle's fog */
 GL.cloudHaze=(POV     )=>{
  if(!LOOK.on||!POV)return;
  const S=battleSim();const L=S&&battleLook(S);if(!L||!L.fog)return;
  const st=L.st,h=POV.eye.z+st.datum;
  if(h>L.fog.top+5&&S.weather==='FOG')POV.haze=Math.min(POV.haze,1/900);
 };
 return true;
}
if(!hookBattle())root.addEventListener&&root.addEventListener('load',hookBattle,{once:true});

/* ---- the air viewer's picture (air-view.js): a fight over a place (wings-range.js, its sky) -------------------------------- */
/* its world: x east, y up over the fight's datum, z south; its light is its own (the scene's sun, sky and exposure), and
   its finish is its own (hooks.glsl from air-view.js) */
const AV_KEEP=new WeakMap();
LOOK.airView=function(R     ,C     ,E     ,Y     ,hook     ){
 const C2=CL();if(!LOOK.on||!C2||!R||!R.gl||!Y||!Y.sky)return;
 const K=root.CinderSky;if(!K||!K.field)return;
 const tw=Y.sky.t0+(Y.t||0);
 let A=AV_KEEP.get(Y.sky);
 if(!A||Math.abs(A.t-tw)>=.1){
  const F=K.field(Y.sky.lat,Y.sky.lon,tw),fresh=!A||A.F!==F||Math.abs(tw-A.tc)>=.5;
  const L2=C2.look(F,tw,{radiusKm:30,cells:fresh?null:A.L.cells});
  L2.far=farOf(A?A.far:null,F,L2,tw,30,FAR_AIR_KM);
  A={t:tw,L:L2,F,tc:fresh?tw:A.tc,far:L2.far};AV_KEEP.set(Y.sky,A);}
 const L=A.L,dz=Y.datum||0;
 const Mcw=new Float32Array([1,0,0,0, 0,0,-1,0, 0,1,0,0, 0,-dz,0,1]);
 const V={VP:R.VP,Mcw,eye:[C.pos[0],-C.pos[2],C.pos[1]+dz],key:'air-view'};
 /* (the sun at each cloud is the sky's own light after the air between, at 1.3 of the air viewer's units (EST, so a lit
    top comes out of its exposure white with its modelling kept):
    its own sun colour is for the ground, and is nothing once the sun is down there while a cloud aloft is still lit) */
 const SK=1.3,s3=[0,0,0];
 hook.light={sunAt:(h     )=>{C2.sunLight(L.sunEl,h,s3);return[s3[0]*SK,s3[1]*SK,s3[2]*SK];},
  amb:E.skyAmb.map((v     )=>v*.85),hor:E.fogCol||E.hor,gnd:E.gndAmb||[.1,.1,.08],vis:Math.min(6e4,1/Math.max(1e-6,E.fogDen||1/6e4))};
 /* (its picture runs over its white before its exposure: the history in half floats) */
 hook.hdr=!!(R.hdr&&R.targets);
 draw(R.gl,V,L,hook);
};

/* ---- the player's choice ------------------------------------------------------------------------------------------- */
/* CLOUDS ALOFT in the battle's setup: drawn (the default) or not, for a machine whose graphics card cannot spare their
   1 to 3 ms a picture (AMD iGPU, 1024 x 768, 7.38's measures). Only the drawing and its shadows go: the men see the sky's
   cloud either way (clouds.ts). Kept in this browser; a private window or blocked storage simply draws them. The form
   is made by environment-ui.js, after this file, so the choice is added once the page has loaded. */
const KEY='cinderline.cloudsDrawn';
try{if(root.localStorage&&root.localStorage.getItem(KEY)==='off')LOOK.on=false;}catch(e){}
function cloudChoice(){
 const w=document.querySelector('#battleWeather');
 if(!w||document.querySelector('#cloudsDrawn'))return;
 const lab=w.closest('label');if(!lab)return;
 lab.insertAdjacentHTML('afterend','<label class="setup-label">CLOUDS ALOFT<select id="cloudsDrawn"><option value="on">Drawn · the sky’s own cloud</option><option value="off">Not drawn · lighter on the graphics card</option></select></label>');
 const s     =document.querySelector('#cloudsDrawn');if(!s)return;
 s.value=LOOK.on?'on':'off';
 s.addEventListener('change',()=>{LOOK.on=s.value!=='off';try{if(root.localStorage)root.localStorage.setItem(KEY,LOOK.on?'on':'off');}catch(e){}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cloudChoice);else cloudChoice();
})(typeof globalThis!=='undefined'?globalThis:this);
