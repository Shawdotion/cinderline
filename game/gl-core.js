/* GENERATED from src/gl-core.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* WebGL2 core for the battlefield renderer.

   WHY THIS EXISTS. The Canvas 2D renderer rebuilt the world on the CPU every frame: every brick
   of every wall was a path, every soldier a dozen strokes, every smoke puff a fresh radial
   gradient. Worse, the building sprite cache and the relief cache were both keyed on the camera,
   so the moment the camera moved — a pan, a zoom, a rotation — all 373 building sprites were
   re-rasterised into 373 freshly allocated canvases, every frame, and a 180 m district ran at
   about one and a half frames a second while you scrolled across it.

   Here the static world is uploaded to the GPU once and the camera is a matrix: moving it costs a
   uniform. Everything dynamic — men, vehicles, bodies, debris, smoke, tracers — is drawn in a few
   instanced batches, so the cost of a frame follows the number of DRAW CALLS (about fifteen)
   rather than the number of things on the screen.

   THE PROJECTION IS THE SAME ONE. `project()` in district.js/battlefield-ui.js maps a world point
   to the screen with an affine transform — a rotation, an isometric squash (.51) and a height
   scale (1.25) — and every overlay, every click and every label in the program is placed with
   it. The matrix below is exactly that transform, so a GL-drawn soldier and the 2D name label
   over his head land on the same pixel. Depth is the distance along the implied view ray, which
   for this projection is 1.25·(rx+ry) + 0.51·z: monotonic along any line of sight, so the depth
   buffer agrees with the painter's order the 2D renderer used to sort by.

   Nothing in this file reads or writes simulation state. */
(function(){
'use strict';

/* ---- colour parsing ------------------------------------------------------------------------ */
const colourCache=new Map();
/* Speed 7.3 (draw), S.speedDraw (gl-world.js says what it is): a colour asked for at an alpha other than 1, as the smoke,
   the flashes and every fading thing are each frame, made its cache key by printing the alpha, and missed the cache at
   nearly every new alpha. With the switch on the colour is parsed once (BASE) and the same alpha sum done on it: the
   same four bytes, with no string and no parse. */
const SPD=window.CinderSim&&CinderSim.Simulation?(CinderSim.Simulation.speedDraw||(CinderSim.Simulation.speedDraw={on:true})):{on:false};
const BASE=new Map();
function baseOf(css     ){
 let q=BASE.get(css);if(q!==undefined)return q;
 let r=0,g=0,b=0,a=255;
 if(typeof css==='string'&&css[0]==='#'){
  const h=css.slice(1);
  if(h.length===3||h.length===4){r=parseInt(h[0]+h[0],16);g=parseInt(h[1]+h[1],16);b=parseInt(h[2]+h[2],16);if(h.length===4)a=parseInt(h[3]+h[3],16);}
  else{r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16);if(h.length>=8)a=parseInt(h.slice(6,8),16);}
 }else if(typeof css==='string'){
  const m=css.match(/rgba?\(([^)]+)\)/);
  if(m){const p=m[1].split(',').map(s=>parseFloat(s));r=p[0]|0;g=p[1]|0;b=p[2]|0;a=p.length>3?Math.round(p[3]*255):255;}
 }
 q=[r,g,b,a];
 if(BASE.size>4096)BASE.clear();
 BASE.set(css,q);
 return q;
}
/* CSS hex (#rgb, #rgba, #rrggbb, #rrggbbaa) or rgb()/rgba() to a packed ABGR uint32, which is
   the byte order a Uint32Array view writes as R,G,B,A on little-endian hardware. */
function packColour(css     ,alphaMul=1){
 if(SPD.on&&alphaMul!==1&&typeof css==='string'){
  const q=baseOf(css),a=Math.max(0,Math.min(255,Math.round(q[3]*alphaMul)));
  return((a<<24)|(q[2]<<16)|(q[1]<<8)|q[0])>>>0;
 }
 const key=alphaMul===1?css:css+'|'+alphaMul;
 let v=colourCache.get(key);
 if(v!==undefined)return v;
 let r=0,g=0,b=0,a=255;
 if(typeof css==='string'&&css[0]==='#'){
  const h=css.slice(1);
  if(h.length===3||h.length===4){r=parseInt(h[0]+h[0],16);g=parseInt(h[1]+h[1],16);b=parseInt(h[2]+h[2],16);if(h.length===4)a=parseInt(h[3]+h[3],16);}
  else{r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16);if(h.length>=8)a=parseInt(h.slice(6,8),16);}
 }else if(typeof css==='string'){
  const m=css.match(/rgba?\(([^)]+)\)/);
  if(m){const p=m[1].split(',').map(s=>parseFloat(s));r=p[0]|0;g=p[1]|0;b=p[2]|0;a=p.length>3?Math.round(p[3]*255):255;}
 }
 a=Math.max(0,Math.min(255,Math.round(a*alphaMul)));
 v=((a<<24)|(b<<16)|(g<<8)|r)>>>0;
 if(colourCache.size>4096)colourCache.clear();
 colourCache.set(key,v);
 return v;
}
function rgba(r     ,g     ,b     ,a     ){return(((Math.max(0,Math.min(255,a*255))|0)<<24)|((Math.max(0,Math.min(255,b))|0)<<16)|((Math.max(0,Math.min(255,g))|0)<<8)|(Math.max(0,Math.min(255,r))|0))>>>0;}
function unpack(c     ){return[(c&255)/255,((c>>>8)&255)/255,((c>>>16)&255)/255,((c>>>24)&255)/255];}
/* Multiply a packed colour's RGB by f (a face shade), keeping alpha. */
function shadePacked(c     ,f     ){
 const r=Math.min(255,(c&255)*f),g=Math.min(255,((c>>>8)&255)*f),b=Math.min(255,((c>>>16)&255)*f);
 return((c&0xff000000)|((b|0)<<16)|((g|0)<<8)|(r|0))>>>0;
}

/* ---- shaders ----------------------------------------------------------------------------------

   Shared lighting. `ambMul`/`ambAdd` carry the time of day and the weather: a translucent fill
   of colour c at opacity a over a scene is scene·(1−a) + c·a, and two fills compose into one
   multiply and one add, so the whole of environment-ui's darkening becomes two uniforms applied
   to lit surfaces only — which is what lets muzzle flashes stay bright at night.

   Since Senses 2.7 light is a quantity, in lux, the same quantity the simulation reads (power.js):
   the lamps, lit rooms and floodlights arrive as a texture of lux over the map, one texel a metre,
   baked by the simulation against its own walls; flares, fires, bursts and muzzle flashes arrive as
   up to sixteen point sources in candela, falling off with the square of the distance and blocked by
   solid cover (the fragment marches toward the light through a height map of the static geometry).
   What the eye makes of the total is the simulation's own mapping, logarithmic from a moonlit night
   to daylight, and that fraction of the way to daylight MULTIPLIES the surface colour. Before this,
   light was screened on top of the scene, which turned a lit patch grey rather than showing what was
   in it. Men, smoke and decals are lit by the same arithmetic at their own positions. */
/* Living ground: the wind (sward.js P.windAt, one field W(x, y, z, t) for every reader), its gusts on the GPU: value
   noises hashed in whole numbers on the battle's own salts, their lattices wrapped every 4096 cells, so the battle (smoke,
   fire) and the drawing (grass, crowns, bushes, leaves) read one field. uGust: the wind's way (unit x, y), its 10 m speed
   (m/s), its gustiness (environment.js gust less 1, 0 to .8); uGustRun: the wind's run since the battle began in cells of
   the fast noise (x, y) and of the slow one (z, w), each modulo the lattice (sward.js S.gustRun); uGustSalt: the battle's
   three salts (speed, veer, vertical). gustF is the factor on the mean wind's speed at a point (1 + .8 g m1: 1 in a steady
   wind, about .6 to 1.4 in a gusty one); gustDir its way there, turned by the veer (up to .35 rad); gustAt both. */
const GUST_GLSL=`
uniform vec4 uGust;uniform vec4 uGustRun;uniform uvec3 uGustSalt;
float gHash(int i,int j,uint salt){uint h=(uint(i&4095)*0x27d4eb2du)^(uint(j&4095)*0x165667b1u)^salt;h=(h^(h>>15u))*0x85ebca6bu;h^=h>>13u;h*=0xc2b2ae35u;h^=h>>16u;return float(h)/4294967296.;}
float gNoise(vec2 p,uint salt){vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f);int x=int(i.x),y=int(i.y);
 float a=gHash(x,y,salt),b=gHash(x+1,y,salt),c=gHash(x,y+1,salt),d=gHash(x+1,y+1,salt);return a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y;}
float gStretch(float n){return clamp((n-.5)*2.6,-1.,1.);}
/* (factor on the speed, veer) at p */
vec2 gustAt(vec2 p){
 if(uGust.w<=0.)return vec2(1.,0.);
 vec2 q=p*.045-uGustRun.xy,s=p*.0045-uGustRun.zw;
 float m1=gStretch(gNoise(q,uGustSalt.x)*.5+gNoise(q*2.3+7.,uGustSalt.x)*.25+gNoise(s+3.,uGustSalt.x)*.25);
 float m2=gStretch(gNoise(q*.7+11.,uGustSalt.y)*.7+gNoise(s+5.,uGustSalt.y)*.3);
 return vec2(1.+.8*uGust.w*m1,.35*min(1.,uGust.w/.6)*m2);
}
float gustF(vec2 p){return gustAt(p).x;}
/* the wind's way at p, turned by its veer, and its 10 m speed there: (x, y, speed) */
vec3 gustDir(vec2 p){vec2 g=gustAt(p);float c=cos(g.y),s=sin(g.y);return vec3(uGust.x*c-uGust.y*s,uGust.x*s+uGust.y*c,uGust.z*g.x);}
`;
/* (Green) The sward's colour at every scale, in the world's metres. The ground's picture (district.js, ground-life.js
   tint) is 2048 texels over the whole map: on 320 m a texel is 16 cm, and the date's patches painted into it were a
   meadow's; on 2 km it is a metre, its noise was sampled every 7.8 m (coarser than its own 7 m), and each texel was one
   colour or the other by a hard line, so the ground came out a sheet of green and brown blots a few metres across. The
   picture now carries the date's colour only, and the grass's own variation is worked out here, for the ground and for
   the blades on it (ground-life.js GRASS_VS) alike, at the size it has in the world, whatever the map's size:
     the lie of the field   wetter ground greener and darker, drier paler and yellower, drifts of 70 to 170 m;
     the grasses' patches   where one grass or another has the ground (fescue grey-green, rye-grass bright, bent's tawny
                            heads), 7 to 19 m, their edges soft;
     the clumps             light and shade of clumps 2 to 3 m across.
   Each scale is kept while it is some six pixels and more across and faded to its mean by two and a half, so the map
   sees a tone and never a crawl. Value noise on an integer hash (the gusts' kind: exact at any distance from the
   origin, where a sine hash loses its digits). swardTone gives the factor on the colour. EST throughout. */
const SWARD_TONE_GLSL=`
float swH(int i,int j,uint s){uint h=(uint(i&65535)*0x27d4eb2du)^(uint(j&65535)*0x165667b1u)^s;h=(h^(h>>15u))*0x85ebca6bu;h^=h>>13u;h*=0xc2b2ae35u;h^=h>>16u;return float(h)/4294967296.;}
float swN(vec2 p,uint s){vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f);int x=int(i.x),y=int(i.y);
 float a=swH(x,y,s),b=swH(x+1,y,s),c=swH(x,y+1,s),d=swH(x+1,y+1,s);return a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y;}
/* a noise of period L metres kept while it is some six pixels across, gone to its mean by two and a half */
float swKeep(float L,float px){return 1.-smoothstep(L/6.,L/2.5,px);}
/* the factor on the sward's colour at p (m) seen at px metres a pixel; green is the date's (1 a June green, 0 straw) */
float swO(vec2 p,float L,float px,vec2 o,uint s){float k=swKeep(L,px);return k>0.?mix(.5,swN(p/L+o,s),k):.5;}
vec3 swardTone(vec2 p,float px,float green){
 float f=swO(p,170.,px,vec2(11.3,4.7),0x51a3u)*.6+swO(p,70.,px,vec2(3.1,9.2),0x52b7u)*.4;
 float q=swO(p,19.,px,vec2(5.5,1.9),0x53c1u)*.62+swO(p,7.3,px,vec2(8.4,6.6),0x54d5u)*.38;
 float b=swO(p,11.,px,vec2(2.2,7.7),0x55e9u);
 float c=swO(p,2.6,px,vec2(9.9,3.3),0x56f3u);
 /* the lie of the field: 0 dry to 1 wet; drier ground paler and yellower, wetter darker and bluer */
 float wet=smoothstep(.3,.72,f);
 vec3 m=mix(vec3(1.07,1.04,.9),vec3(.9,.97,.95),wet);
 /* the grasses' patches: tawny where the bents and the seed heads are (more of it as the year goes to straw), a bright
    rye-grass green, a grey-green fescue */
 float tawny=smoothstep(.56,.8,q)*(1.-.5*wet),bright=smoothstep(.6,.82,b)*(1.-smoothstep(.5,.75,q));
 m=mix(m,m*vec3(1.13,1.06,.8),tawny*(.45+.35*(1.-green)));
 m=mix(m,m*vec3(.97,1.07,.88),bright*.6*green);
 m=mix(m,m*vec3(.96,.99,1.04),smoothstep(.62,.85,1.-b)*.5);
 /* the clumps' light and shade */
 return m*(1.+(c-.5)*.18);
}
`;
/* (Green) The open ground's field (sward.js fieldRow: the same hash, the same four octaves of 16 m and 5 m and the same
   sums), worked out at the pixel: the battle's cells and the ground's picture read it at their own size (on 2 km, 2 m
   and a metre), and drew its patches in their steps; here a patch of bare earth or cut grass is as fine as the pixel
   and its edge as soft as a pixel's width. uOpenB: the bands (below lo, above hi), on, the picture's cell (m);
   uOpenK: the kinds below lo, between and above hi; uOpenSalt: the four octaves' salts; uOpenM: the map (m);
   uOpenT: the date's grass colour (the picture's tint, ground-life.js) and how much of it each grass kind takes
   (meadow and reeds, cut grass, forest floor), so a pixel of one kind in a texel of another takes its own colour. */
const OPEN_GLSL=`
uniform uvec4 uOpenSalt;uniform vec4 uOpenB;uniform vec4 uOpenK;uniform vec4 uOpenM;uniform vec4 uOpenT;uniform vec4 uOpenW;uniform vec4 uOpenS;
float ofH(int i,int j,uint s){uint h=(uint(i)*0x27d4eb2du)^(uint(j)*0x165667b1u)^s;h=(h^(h>>15u))*0x85ebca6bu;h^=h>>13u;h*=0xc2b2ae35u;h^=h>>16u;return float(h)/4294967296.;}
float ofN(vec2 p,uint s){vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f);int x=int(i.x),y=int(i.y);
 float a=ofH(x,y,s),b=ofH(x+1,y,s),c=ofH(x,y+1,s),d=ofH(x+1,y+1,s);return a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y;}
float ofK(float P,float cell){float t=clamp((cell-P/4.)/(P/4.),0.,1.);return 1.-t*t*(3.-2.*t);}
float ofO(vec2 p,float f,uint s,float k){return k>0.?.5+(ofN(p*f,s)-.5)*k:.5;}
float openField(vec2 p,float cell){
 return .4896*ofO(p,1./16.,uOpenSalt.x,ofK(16.,cell))+.2304*ofO(p,3.1/16.,uOpenSalt.y,ofK(16./3.1,cell))
  +.1904*ofO(p,.2,uOpenSalt.z,ofK(5.,cell))+.0896*ofO(p,3.1/5.,uOpenSalt.w,ofK(5./3.1,cell));}
int openKind(float n){return n>uOpenB.y?int(uOpenK.z+.5):n<uOpenB.x?int(uOpenK.x+.5):int(uOpenK.y+.5);}
bool openCan(int k){return k==int(uOpenK.x+.5)||k==int(uOpenK.y+.5)||k==int(uOpenK.z+.5);}
/* whether the texel holding p was laid by the open ground's field (and not by a road, a strip round a house, a wood) */
bool openTexel(vec2 p,int k){vec2 n=uOpenM.zw,tc=(min(floor(p/uOpenM.xy*n),n-1.)+.5)/n*uOpenM.xy;return openCan(k)&&openKind(openField(tc,uOpenB.w))==k;}
/* how much of the date's grass colour a kind's ground takes in the picture */
float openTint(int k){return k==8?uOpenW.x:k==17?uOpenW.x*.9:k==7?uOpenW.y:k==15?uOpenW.z:0.;}
/* how much of the soil's own colour (uOpenS: the loam by how wet the country lies, as the ploughland's) a kind's open ground
   shows: bare earth in a meadow is the field's soil, trodden, not the picture's pale ground */
float openSoil(int k){return k==9?uOpenS.w:0.;}
`;
/* The air aloft 7.38: the cloud's shadow (cloud-look.js, its sun map: e^(-tau) of the sky's cloud along the line toward the
   sun, worked on the card for a square of level ground just under the cloud's lowest, the same shape the men's sight
   reads). A point under that level slides up its own sun line to the square, so the ground, a roof, a man and a crown
   each take the shadow that falls on it; a point over it, or off the square, is in the sun (the square's last twentieth
   eases to no shadow). Off (uCloudSunM.w nought) wherever there is no sky's cloud and no sun: off the atlas, at night.
   (Round four) The one height convention: p is the drawn point's own place in the battle's frame (x east, y south, z over
   the datum), and the square's level (uCloudSunP.z) is in the same frame (cloud-look.js LOOK.sunMap: its level above the
   sea less the datum). Every reader passes the point it draws, never the ground under it nor a height of its own: the
   map's ground and the skirt beyond it their vertices, a crown its clump at its middle, a man his limb, a decal or a sun
   shadow its place on the ground, smoke its mote. So a thing up a tree's height takes the shadow its own sun line gives,
   a few metres along from the ground's under it (h / tan el: 10 m at noon, 120 m with the sun 5 degrees up), as the
   shadow of a cloud falls on a wood. Measured (round four, the map from 110 m at a soft edge, the share each pixel was
   given against the map read back at its own place, mean): the map's ground 0.011 to 0.013 off, the ground beyond 0.012
   to 0.014, crowns 0.046 to 0.056 at 8 m up and 0.15 to 0.16 if read at the ground behind them. */
/* (Breaking trail) The pressed ground round the eye (gl-world.js trailBind, unit 20): the battle's record of how deep each
   quarter metre has been pressed by a foot or a wheel (chassis-ground.ts P.rutAt), in a window 256 m across that follows the
   eye, wrapped (a cell's texel is its number modulo the window), R8 in 2 mm. uTrailM: on, one over the window's size (m), the
   eye (x, y); read within 110 m of it, nought past that or off. */
const TRAIL_GLSL=`
uniform sampler2D uTrail;uniform vec4 uTrailM;
float trailAt(vec2 p){
 if(uTrailM.x<.5)return 0.;
 vec2 d=abs(p-uTrailM.zw);if(max(d.x,d.y)>110.)return 0.;
 return texture(uTrail,p*uTrailM.y).r*.51;
}`;
const CLOUDSUN_GLSL=`
uniform highp sampler2D uCloudSun;
uniform vec4 uCloudSunM;        // the square's corner (its west edge x, its north edge y), 1 / its side (m), on
uniform vec4 uCloudSunP;        // the sun's run along x and y for each metre it climbs, the square's level (z), unused
uniform vec3 uCloudSunK;        // the sun's share of the daylight on level ground (r, g, b): what a full shadow takes
float cloudSunT(vec3 p){
 if(uCloudSunM.w<.5||p.z>=uCloudSunP.z)return 1.;
 vec2 q=p.xy+(uCloudSunP.z-p.z)*uCloudSunP.xy;
 vec2 uv=vec2(q.x-uCloudSunM.x,uCloudSunM.y-q.y)*uCloudSunM.z;
 float e=max(abs(uv.x-.5),abs(uv.y-.5));
 if(e>=.5)return 1.;
 /* (four taps half a texel about the point: a tent two texels wide, so an edge the square's texels cut runs round and
    not in steps) */
 vec2 o=.5/vec2(textureSize(uCloudSun,0));
 float T=.25*(texture(uCloudSun,uv+vec2(-o.x,-o.y)).r+texture(uCloudSun,uv+vec2(o.x,-o.y)).r+texture(uCloudSun,uv+vec2(-o.x,o.y)).r+texture(uCloudSun,uv+o).r);
 return mix(T,1.,smoothstep(.45,.5,e));
}`;
/* (Crowns) Where a ray from o along the unit dir meets a crown's shape (trees.js crownSpan, the battle's: a spheroid C.w
   wide and K.x half high about C.xyz, made a sphere by stretching its height by C.w/K.x; a dome, K.z 3, only above its
   foot; a cone, K.z 2, C.w wide at its foot K.x below C.z and coming to a point K.x above it): the two distances along
   the ray, in metres, or an empty pair (the second not past the first) where it misses. For the leaves' own light
   (DISC_FS) and the leaf map (gl-world.js LEAFMAP). */
const CROWN_GLSL=`
vec2 coneHit(vec3 o,vec3 d,vec4 C,vec4 K){
 float zt=C.z+K.x,zf=C.z-K.x,k=C.w/(2.*K.x),k2=k*k;
 vec2 q=o.xy-C.xy;float Q=zt-o.z;
 float A=dot(d.xy,d.xy)-k2*d.z*d.z,B=2.*(dot(q,d.xy)+k2*Q*d.z),c=dot(q,q)-k2*Q*Q;
 vec2 sl=vec2(-1e9,1e9);
 if(abs(d.z)>1e-6){vec2 s=vec2(zf-o.z,zt-o.z)/d.z;sl=vec2(min(s.x,s.y),max(s.x,s.y));}
 else if(o.z<zf||o.z>zt)return vec2(1.,0.);
 if(abs(A)<1e-8){if(abs(B)<1e-8)return c>0.?vec2(1.,0.):sl;float ts=-c/B;return B>0.?vec2(sl.x,min(sl.y,ts)):vec2(max(sl.x,ts),sl.y);}
 float D=B*B-4.*A*c;
 if(A>0.){if(D<=0.)return vec2(1.,0.);float r=sqrt(D);return vec2(max(sl.x,(-B-r)/(2.*A)),min(sl.y,(-B+r)/(2.*A)));}
 /* a line steeper than the cone's side: inside beyond its two roots, of which the slab keeps the cone below the point */
 if(D<=0.)return sl;
 float r=sqrt(D),r1=(-B-r)/(2.*A),r2=(-B+r)/(2.*A);
 vec2 a1=vec2(sl.x,min(sl.y,min(r1,r2))),a2=vec2(max(sl.x,max(r1,r2)),sl.y);
 return a1.y>a1.x?a1:a2;
}
vec2 crownHit(vec3 o,vec3 dir,vec4 C,vec4 K){
 if(K.z>1.5&&K.z<2.5)return coneHit(o,dir,C,K);
 float k=C.w/K.x;vec3 q=o-C.xyz;q.z*=k;vec3 e=vec3(dir.xy,dir.z*k);
 float A=dot(e,e),b=dot(q,e),c=dot(q,q)-C.w*C.w,D=b*b-A*c;
 if(D<=0.)return vec2(1.,0.);
 float r=sqrt(D);vec2 t=vec2(-b-r,-b+r)/A;
 if(K.z>2.5&&abs(dir.z)>1e-5){float tz=(C.z-o.z)/dir.z;if(dir.z<0.)t.y=min(t.y,tz);else t.x=max(t.x,tz);}
 return t;
}`;
const LIGHT_GLSL=`
${CLOUDSUN_GLSL}
uniform vec3 uAmbMul;
uniform vec3 uAmbAdd;
uniform float uAmbLux;          // the sky's own light, lux
uniform int uLightCount;
uniform vec4 uLightPos[16];     // xyz, reach metres
uniform vec4 uLightCol[16];     // rgb candela; w: 0 a light every way, 1 a beam (lightBeam), 2 + s a beam with a lens of its own (uBeamM)
/* (By their own light 7.422) the beams: each its lamp's line and what kind it is, and its law's numbers (beams.ts, gl-world.ts lights) */
uniform vec4 uBeamD[16];        // its line (a unit vector); w: 0 a mirror's beam (its rings' depth in the fraction), 1 a dipped pair, 2 a pool's light back, 3 the same in a room
uniform vec4 uBeamK[16];        // a mirror's: 1/al, n, the spill over the middle, the rim's edge (rad); a headlamp's: its hull's nose up, and its right side up (deg); a pool's: the box it lights
uniform vec4 uDip[3];           // the dipped beam's figures (traffic.ts lamps): its edge (deg), how soft, its climb at the kerb and the most of it; the hot spot's share, width and fall, the flood's width; its fall, the stray, its fall and width
uniform mat4 uBeamM[4];         // the lenses of the beams that throw shadows of their own (gl-world.ts beamMapsDraw)
uniform vec4 uBeamT[8];         // each: its square's corner and side in the depth texture (texels), metres a texel a metre off; the lamp's face (m), the lens's depth law (A, B), which light
uniform float uBeamB;           // the air's extinction, 1/m (beams.ts airOf)
uniform ivec4 uBeamQ;           // how many such lenses; how many looks for what stands between, and through how much of a soft edge (never known to the compiler, which would write each out)
/* (In the flash) what a flash hands round the room it is in, off the walls: lux everywhere in the room's box (x0, y0,
   x1, y1), up to the top of its walls (w), two rooms at most (gl-world.js lights) */
uniform vec4 uFill[2];
uniform vec4 uFillC[2];         // rgb lux, the walls' top
uniform float uWet;
uniform sampler2D uOcc;         // static occluder tops, absolute metres
uniform vec4 uOccMap;           // 1/mapW, 1/mapH, enabled, the highest of them (m)
uniform sampler2D uLux;         // lamps, rooms, floods: rgb lux at chest height, one texel a metre
uniform vec4 uLuxMap;           // 1/mapW, 1/mapH, enabled, unused
/* The Stronghold 7.0.3: inside a building with a plan, the share of the sky's light that reaches each half metre (the
   daylight factor, interior-light.js: r its square root) and its lamps (g, two hundred lux to one). staticLux reads it
   at the point being lit and leaves it in gDF; finish() then lights that point from the factor and the lamps rather
   than from the open sky, toward the night's darkening (uNightMul/uNightAdd) as far as the light is short of day. Out
   of doors, or with the map off, gDF is one and every line below gives what it gave. */
uniform sampler2D uInt;
uniform vec4 uIntMap;           // (Lit inside) 1/(the window's width), 1/(its height), its x0, its y0; x 0: none
uniform vec3 uIntZ;             // (Lit inside) the height the ceilings (B) are counted from, and over how many metres; (Glass and windows) its storeys' layers
uniform vec3 uNightMul;
uniform vec3 uNightAdd;
float gDF=1.;
uniform vec3 uView;
/* Distance haze, for a camera down among the men (POV, Combined Arms 3.0): the air between the eye and
   a thing far off lightens it towards the sky. In the map view the density is nought and this returns
   the colour it was given, untouched. */
uniform vec4 uHaze;             // eye xyz, density per metre
uniform vec3 uSky;
/* The duel's own light (Duel 6.5, gl-world.js LIGHT): a sun at a bearing and a height, the sky lighting what faces up and
   the ground what faces down, the sun's shadows from its own depth map (the place and the men as the sun sees them), and
   air that is thickest at the ground and takes the colour of the sky behind what it veils. Everywhere else uLook.w is nought and every function that
   reads it gives back exactly what it was given. */
uniform vec4 uLook;             // haze per metre at the ground, its fall-off per metre of height, the ground's height, on
uniform vec4 uLookSun;          // toward the sun (unit), its glow in the air
uniform vec3 uLookSunCol;       // the sun's light on a face square to it
uniform vec3 uLookZen;          // the sky overhead
uniform vec3 uLookHor;          // the sky at the horizon
uniform vec3 uLookUp;           // the sky's light on a face turned up
uniform vec3 uLookDown;         // the ground's light thrown back up, on a face turned down
uniform vec4 uLookFx;           // the one light on, unused, backlit rim, how sharply the low sky brightens toward the sun
/* One light (skylight.ts): with uLookFx.x set, every look uniform above is light itself and not a picture's value (shares
   of the reference daylight, already through the eye's exposure), the arithmetic is done in light, and the picture's
   value is taken at the end (value = light^(1/2.2), a screen's own curve). So a face lit twice as much is not drawn
   twice the value, a lamp adds to the daylight as light adds, and the air mixes light with light. The sky's light on a
   face is by how it is turned: up or down as before, and toward or away from the sun's bearing (uLookSide) and upright
   (uLookBelt), since a low sun's bright sky lights a wall more than the sky overhead lights the ground. */
uniform vec3 uLookSide;         // the sky's light more on a face turned to the sun's bearing, less on one turned from it
uniform vec3 uLookBelt;         // ...and more (or less) on an upright face than up and down's mean
uniform vec3 uLookHorS;         // the low sky toward the sun
uniform vec3 uLookHorA;         // ...and away from it (uLookHor is then the low sky across the sun's line)
uniform vec4 uLookAz;           // the sun's bearing on the ground (unit x, y), unused, unused
uniform vec3 uLookLux;          // lux to the same shares, for the lamps and the flares
/* The sun's depth map: two squares side by side, the fight's few metres finely on the left and the whole place on the
   right, each as far from the sun as anything in it is (gl-world.js SUNMAP). */
uniform sampler2D uSunMap;
uniform mat4 uSunM0;            // the world to the fine square's [0,1]³ (depth already less its bias)
uniform mat4 uSunM1;            // ...and to the whole place's
uniform vec4 uSunTex;           // texels a side, the fine square's texel (m), the whole place's (m), on
vec3 lookLin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 lookEnc(vec3 c){return pow(max(c,vec3(0.)),vec3(.4545));}
/* (One light) the sky as the air between takes its colour: the low sky by its bearing from the sun's, the high sky over
   it. Light, not a picture's value. (The dome itself is drawn from the sky's own table, gl-world.js.) */
vec3 lookSkyOne(vec3 d){
 float e=d.z,hl=length(d.xy),c=hl>1e-4?dot(d.xy/hl,uLookAz.xy):0.;
 vec3 hor=c>=0.?mix(uLookHor,uLookHorS,pow(c,max(uLookFx.w,1.))):mix(uLookHor,uLookHorA,-c);
 if(e<0.)return hor*mix(1.,.86,clamp(-e*4.,0.,1.));
 return mix(hor,uLookZen,pow(clamp(e,0.,1.),.55));
}
vec3 lookSky(vec3 d){
 if(uLookFx.x>.5)return lookSkyOne(d);
 float e=d.z;
 vec3 c=mix(uLookHor,uLookZen,pow(clamp(e,0.,1.),.55));
 if(e<0.)c=mix(uLookHor,uLookHor*.86,clamp(-e*4.,0.,1.));
 float mu=max(dot(d,uLookSun.xyz),0.);
 return c+uLookSunCol*uLookSun.w*(.14*pow(mu,5.)+.45*pow(mu,48.));
}
/* the air between the eye and p: thick at the ground and thinning with height (density ρ·e^(−a(z−z0)), integrated along
   the ray), so a tower's foot is veiled more than its top and the far ground goes to the horizon's colour.
   (The sand table 7.406) Said with both ends' densities, (e^(−a·h0) − e^(−a·h1)) / a(h1−h0), which holds at any height. It
   had the eye's own height held to 200 m, and from four kilometres up the ground was under 97 per cent haze, where a fair
   day's air is 14. */
float lookAir(vec3 p){
 float a=uLook.y,h0=max(uHaze.z-uLook.z,-60.),h1=max(p.z-uLook.z,-60.),q=a*(h1-h0),e0=exp(-a*h0);
 return uLook.x*distance(p,uHaze.xyz)*(abs(q)>1e-3?(e0-exp(-a*h1))/q:e0*(1.-q*.5));
}
vec3 lookHaze(vec3 c,vec3 p){
 vec3 s=lookSky(normalize(p-uHaze.xyz+vec3(0.,0.,1e-4)));float f=1.-exp(-lookAir(p));
 if(uLookFx.x>.5)return lookEnc(mix(lookLin(c),s,f));
 return mix(c,s,f);
}
vec3 haze(vec3 c,vec3 p){
 if(uLook.w>0.)return lookHaze(c,p);
 if(uHaze.w<=0.)return c;
 return mix(c,uSky,1.-exp(-distance(p,uHaze.xyz)*uHaze.w));
}
float hazeFade(vec3 p){if(uLook.w>0.)return exp(-lookAir(p));return uHaze.w<=0.?1.:exp(-distance(p,uHaze.xyz)*uHaze.w);}
/* In the sun or not: is anything nearer the sun along its ray than p? Four texels round the point, each compared, and the
   four answers blended by where p falls among them, so an edge is a texel soft rather than stepped. p is first moved off
   its face by two texels, so a face does not shadow itself. */
float sunTap(vec3 q,int c){
 int N=int(uSunTex.x);
 vec2 t=q.xy*uSunTex.x-.5;vec2 i=floor(t),f=t-i;
 ivec2 b=ivec2(i);int x0=c*N;
 float s[4];
 for(int k=0;k<4;k++){
  ivec2 o=b+ivec2(k%2,k/2);o=clamp(o,ivec2(0),ivec2(N-1));
  s[k]=q.z<=texelFetch(uSunMap,ivec2(o.x+x0,o.y),0).r?1.:0.;
 }
 return mix(mix(s[0],s[1],f.x),mix(s[2],s[3],f.x),f.y);
}
/* (Crowns) The leaf map (gl-world.js LEAFMAP): the battle's crowns as the sun sees them, each texel the leaves along the
   sun's line through it (tau, the crowns' sigma times their chords, summed) and how far along that line they begin and end.
   A point takes e^(-tau) of the beam behind them all, as much of tau as it lies among them, none before them: four texels
   round it, each its own answer, blended by where the point falls among them. 1 where the map is off. */
uniform highp sampler2D uLeafMap;
uniform mat4 uLeafL;            // the world to the map's [0,1]³, its depth as the sun's lens has it
uniform vec4 uLeafOn;           // on, texels a side, on when the soft one (below) is bound in its place, unused. (Never both: with one switch for the two, the compiler ran out of stack.)
float leafT(vec3 p){
 if(uLeafOn.x<.5)return 1.;
 vec4 q=uLeafL*vec4(p,1.);
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;
 int N=int(uLeafOn.y);vec2 t=q.xy*uLeafOn.y-.5,i=floor(t),f=t-i;ivec2 b=ivec2(i);float s[4];
 for(int k=0;k<4;k++){
  vec4 m=texelFetch(uLeafMap,clamp(b+ivec2(k%2,k/2),ivec2(0),ivec2(N-1)),0);
  s[k]=exp(-(m.r>0.?m.r*clamp((q.z-m.g)/max(-m.b-m.g,1e-5),0.,1.):0.));
 }
 return mix(mix(s[0],s[1],f.x),mix(s[2],s[3],f.x),f.y);
}
/* (Borrowed light 7.425) and what they take of a light half a mile across, whose shade has no edge: worked out from the leaf map for the whole of it
   when that light moves (gl-world.ts leafSoftDraw: how much comes through, and between what depths the leaves hang), so that one look here does */
float leafSoft(vec3 p){
 vec4 q=uLeafL*vec4(p,1.),m=textureLod(uLeafMap,q.xy,0.);
 return mix(1.,m.r,clamp((q.z-m.g)/max(m.b-m.g,1e-5),0.,1.));
}
float lookShadowSun(vec3 p,vec3 n){
 if(uSunTex.w<.5)return 1.;
 vec4 q=uSunM0*vec4(p+n*uSunTex.y*2.,1.);
 if(q.x>.001&&q.y>.001&&q.x<.999&&q.y<.999&&q.z<1.)return sunTap(q.xyz,0);
 q=uSunM1*vec4(p+n*uSunTex.z*2.,1.);
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>=1.)return 1.;
 return sunTap(q.xyz,1);
}
/* in the sun or not: the depth map's answer, and what the crowns' leaves let through (the leaf map) */
float lookShadow(vec3 p,vec3 n){return lookShadowSun(p,n)*leafT(p);}
/* the light on a face: the sky over it and the ground under it by how far it is turned up, and the sun by its cosine */
vec3 lookIrr(vec3 n,float sun){return mix(uLookDown,uLookUp,.5+.5*n.z)+uLookSunCol*sun;}
/* (One light) the same as light: the sky's and the ground's by how the face is turned, and the sun's beam. What a shader
   finds for its face it leaves in gLookE, and finish() lights the face with it and the lamps together. */
vec3 gLookE=vec3(-1.);
vec3 gLookAdd=vec3(0.);
vec3 lookIrrOne(vec3 n,float sun){
 return max(mix(uLookDown,uLookUp,.5+.5*n.z)+uLookSide*dot(n.xy,uLookAz.xy)+uLookBelt*(1.-n.z*n.z),vec3(0.))+uLookSunCol*sun;
}
/* A built face or the ground: its own shading's place is taken by the light it is turned to, the sun where it reaches. */
vec3 lookFace(vec3 base,vec3 p,vec3 n){
 float s=max(dot(n,uLookSun.xyz),0.);
 /* (7.38) and what the sky's cloud lets through of it */
 if(s>0.)s*=lookShadow(p,n)*cloudSunT(p);
 if(uLookFx.x>.5){gLookE=lookIrrOne(n,s);return base;}
 return base*lookIrr(n,s);
}
/* A man (a limb, his head, his clothes): lit by the same, and where the sun is behind him a little of it along his edges,
   as cloth and hair catch it. */
vec3 lookBody(vec3 c,vec3 p,vec3 n){
 vec3 V=normalize(uHaze.xyz-p);
 float vis=lookShadow(p,n)*cloudSunT(p);
 float s=max(dot(n,uLookSun.xyz),0.)*vis;
 float rim=uLookFx.z*pow(1.-max(dot(n,V),0.),3.)*max(0.,dot(-V,uLookSun.xyz))*vis;
 if(uLookFx.x>.5){gLookE=lookIrrOne(n,s);gLookAdd=uLookSunCol*rim*(lookLin(c)*.5+.004);return c;}
 return c*lookIrr(n,s)+uLookSunCol*rim*(c*.5+.03);
}
/* (Dressed) A MAN'S CLOTH IN THE BATTLE'S OWN LIGHT (the map, the plain light, a helmet cam, a sight's picture: wherever the
   one light is not on). Its shading had been a rim fixed to the screen, darkest along the right-hand side of the way each
   piece was handed in, so a leg drawn hip to knee was light on one side and the trunk drawn pelvis to chest on the other,
   and every piece of him had a dark edge of its own: what reads as outlines. Now each piece is lit as the round thing it
   is by one sun, the map's (gl-world.js SUN, which lays the map's own shadows): a wrapped cosine, as cloth takes light a
   little round its folds (the lamps' wrap, 0.3: bodyLuxN), and the sky over him lighter than the ground under him.
   uBodySun: toward the sun (unit), and the share of his light that comes from it (1 a clear day; less in cloud, at dusk
   and at night; 0 in a heat sight's even picture); w under 0, off. EST: .74 + .10 sky + .40 sun, so an upright limb in
   the map's day (the sun 46 degrees up) is 0.79 on its shadowed side and 1.10 on its lit one, about 0.90 seen across the
   sun and 1.0 seen from it (the old rim: 0.72 and 0.88 at its edges, 1.08 in the middle, whichever way the sun stood).
   At .82 + .36, the first try, the men stood out paler than the ground and the walls round them. */
uniform vec4 uBodySun;
/* on: set this frame (w at least 0) and pointing somewhere; a pass that never set it reads nought, and keeps the old rim */
bool bodySunOn(){return uBodySun.w>=0.&&dot(uBodySun.xyz,uBodySun.xyz)>.25;}
float bodyShade(vec3 n){
 float w=clamp(uBodySun.w,0.,1.),sun=clamp((dot(n,uBodySun.xyz)+.3)/1.3,0.,1.);
 return .74+.1*(.5+.5*n.z)+.4*mix(.45,sun,w);
}
float occluded(vec3 a,vec3 b){
 if(uOccMap.z<.5)return 0.;
 vec3 d=b-a;
 float len=length(d.xy);
 int n=int(clamp(len*2.,2.,14.));
 for(int i=1;i<14;i++){
  if(i>=n)break;
  float t=float(i)/float(n);
  vec3 q=a+d*t;
  float top=texture(uOcc,vec2(q.x*uOccMap.x,q.y*uOccMap.y)).r;
  if(q.z<top-.04)return 1.;
 }
 return 0.;
}
/* The simulation's mapping: .28 on a moonlit night (0.05 lux), 1 in daylight (2000 lux). */
float level(float E){return .28+.72*clamp(log(max(E,1e-6)*20.)/10.5966,0.,1.);}
/* (7.38) what the sky's cloud lets through of the sun's beam at the point being lit, read where the daylight factor is
   (every lit point asks staticLux before finish), for finish to take the sun's share of the daylight away by it */
float gSunT=1.;
vec3 staticLux(vec3 p,vec3 n){
 vec3 lamp=vec3(0.);
 float up=0.,outer=0.,roof=0.;
 gDF=1.;
 gSunT=cloudSunT(p)*leafT(p);
 if(uIntMap.x>0.){
  vec2 iu=vec2((p.x-uIntMap.z)*uIntMap.x,(p.y-uIntMap.w)*uIntMap.y);
  if(iu.x>0.&&iu.y>0.&&iu.x<1.&&iu.y<1.){
   /* inside or not, from the texel it stands in (A: a room 1, a wall .5, out 0), unfiltered: a wall's texel holds its
      faces both sides, so a face standing in one is inside when a step of 0.3 m off it along its normal is (its inner
      face steps into the room, its outer into the street); a floor in one is inside */
   /* (Glass and windows) a layer a storey, one over the other (uIntZ.z of them): the storey the point is in is the first
      whose top (B) it is under, going up while the building does */
   float NL=max(uIntZ.z,1.);
   vec2 sz=vec2(textureSize(uInt,0));sz.y=floor(sz.y/NL+.5);
   ivec2 ti=ivec2(iu*sz);
   vec4 c=texelFetch(uInt,ti,0);
   float ks=0.;
   for(int s=1;s<8;s++){
    if(float(s)>=NL||c.a<.25||p.z<uIntZ.x+c.b*uIntZ.y)break;
    vec4 c2=texelFetch(uInt,ti+ivec2(0,s*int(sz.y)),0);
    if(c2.a<.25)break;
    c=c2;ks=float(s);
   }
   float a=c.a;
   if(a>.25&&a<.75&&dot(n.xy,n.xy)>.25){
    a=texelFetch(uInt,ivec2(clamp(iu+n.xy*.3*uIntMap.xy,0.,.9999)*sz)+ivec2(0,int(ks*sz.y)),0).a;
    if(a<.25)outer=1.;   // a building's wall, the face that looks at the street
   }
   /* and the same face where it stands a hand outside the wall's own texel: a step back through it finds the wall */
   else if(a<.25&&dot(n.xy,n.xy)>.25&&texelFetch(uInt,ivec2(clamp(iu-n.xy*.4*uIntMap.xy,0.,.9999)*sz)+ivec2(0,int(ks*sz.y)),0).a>.25)outer=1.;
   /* (Town lights 7.332) a roof: a face that looks up, on or over the top of the building it stands over */
   if(a>.25&&n.z>.5&&p.z>=uIntZ.x+c.b*uIntZ.y)roof=1.;
   if(a>.25&&p.z<uIntZ.x+c.b*uIntZ.y){
    /* the light there, filtered: the factor (R squared) and the lamps (G squared, 2000 lux), within its storey's layer */
    vec2 fu=clamp(iu+n.xy*.12*uIntMap.xy,vec2(0.,.5/sz.y),vec2(1.,1.-.5/sz.y));
    vec4 t=texture(uInt,vec2(fu.x,(fu.y+ks)/NL));
    if(t.r<.999){gDF=t.r*t.r;lamp=vec3(1.,.86,.62)*t.g*t.g*2000.;up=ks;}
   }
  }
 }
 /* (Glass and windows) upstairs, the map of the lamps (uLux: their light at a man's chest over the ground) is the ground
    floor's; the storey's own bulbs are in its layer */
 if(up>.5)return lamp;
 if(uLuxMap.z<.5)return lamp;
 vec2 q=p.xy+n.xy*.35;
 vec4 t=texture(uLux,vec2(q.x*uLuxMap.x,q.y*uLuxMap.y));
 /* (Town lights 7.332) The map is the light on a man's chest a metre over the ground, whichever way it came. Under a
    roof that is the light on the floor of the room below (the street's, come in at the windows), none of it the
    roof's: a roof takes nothing from the map. A lamp that stands over a roof does not light it yet. */
 if(roof>.5)return lamp;
 /* What came out of a building's windows, or off a lit sign on its front (the map's fourth number: that share's
    three colours summed), left the wall going outward: the wall it came through has it behind its face, so a
    building's outer wall takes none of it. A lit shop's front was otherwise drawn as bright as the pavement under
    its window, to the roof. What crosses the street from the windows opposite, a few lux, is lost to the walls
    with it. */
 if(outer>.5){float m=t.r+t.g+t.b;if(m>1e-5)t.rgb*=1.-clamp(t.a/m,0.,1.);}
 return t.rgb+lamp;
}
/* (By their own light 7.422) A BEAM, of any lamp: the battle's own law (beams.ts candela) at the angle th the point stands off its
   line, as a share of its middle's candela:
     q = 1 / (1 + (th / al)^n)^4: the hot spot and the corona round it, blurred by the mirror's face
     + the spill: the bare lamp's light, out to its rim's shadow
   In the corona fewer of the mirror's pieces show the lamp, and those its edge, where the phosphor is seen aslant: a
   shade warmer (EST). A filament's coils in a smooth mirror leave rings. (l: from the point to the light.) */
vec3 beamSpill(int i,float th,float c){
 vec4 K=uBeamK[i];if(K.z<=0.||th>=K.w)return vec3(0.);
 float e=clamp((K.w-th)/(K.w*.131),0.,1.);return vec3(1.03,1.,.92)*(K.z*c*e*e*(3.-2.*e));
}
vec3 lightBeam(int i,vec3 l){
 if(uLightCol[i].w<.5)return vec3(1.);
 vec4 D=uBeamD[i],K=uBeamK[i];
 if(D.w>1.5)return vec3(max(0.,-dot(l,D.xyz)));
 if(D.w>.995){
  /* a headlamp (traffic.ts beamCd): x degrees to its right, d under the flood's edge, c under the hot spot's, which climbs at the kerb */
  float f=-(l.x*D.x+l.y*D.y);if(f<1e-5)return vec3(0.);
  float a=atan(l.x*D.y-l.y*D.x,f),x=degrees(a),q=x*x;
  float d=uDip[0].x+K.x*cos(a)+K.y*sin(a)-degrees(atan(-l.z,length(l.xy))),c=d+clamp(x*uDip[0].z,0.,uDip[0].w);
  float s=smoothstep(-uDip[0].y,uDip[0].y,d),t=smoothstep(-uDip[0].y,uDip[0].y,c);
  return vec3(uDip[2].y*exp(min(c,0.)/uDip[2].z-q/(uDip[2].w*uDip[2].w))*(1.-t)
   +uDip[1].x*exp(-max(c,0.)/uDip[1].z-q/(uDip[1].y*uDip[1].y))*t+(1.-uDip[1].x)*exp(-max(d,0.)/uDip[2].x-q/(uDip[1].w*uDip[1].w))*s);
 }
 float c=-dot(l,D.xyz);if(c<=0.)return vec3(0.);
 float th=atan(length(cross(l,D.xyz)),c);
 float y=1.+pow(th*K.x,K.y);y*=y;float q=max(0.,1./(y*y)-2.4414e-4)*1.000244;   // (its last 4,096th taken off, so that it ends)
 if(q<=0.&&th>=K.w)return vec3(0.);
 if(D.w>0.)q*=1.+D.w*sin(th*K.x*17.)*min(1.,th*K.x*1.6);
 return mix(vec3(1.07,.99,.78),vec3(1.),q)*q+beamSpill(i,th,c);
}
/* The flashes, fires, flares and beams on a point: candela over the distance squared, by the cosine of how the face is
   turned to each. wrap: cloth on a man takes the light a little round its folds (a wrapped cosine, (n.l + w)/(1 + w):
   0.3, EST), where a wall takes it square (0). */
/* (In the flash) THE FLASH'S OWN SHADOWS. The brightest flash or beam near the eye has the world round it drawn from where
   it is (gl-world.js FLASHMAP): six squares of depth, one a face of a cube about it (+x, -x, +y, -y, +z, -z, each a
   90 degree lens), laid three by two. A point is in its light where nothing is nearer the flash along the line between:
   the face is the one the line leaves the cube by (its largest part), the point is put through that face's lens, and its
   depth is compared at the four texels round it, blended by where it falls among them (as the sun's map, sunTap). The
   point is first moved off its face by a texel and a half at its distance, so a face does not shadow itself. 1 where it
   is lit; where the map is off, the old march over the occluders' heights stands. */
uniform highp sampler2D uFlashMap;
uniform vec4 uFlashOn;          // on, which of the lights, whether the structures are in it, its texels a side
uniform vec4 uFlashL;           // the flash's place, the lens's far reach
float flashShadow(vec3 p,vec3 n){
 float S=uFlashOn.w;vec3 v=p-uFlashL.xyz;float d=length(v);
 v+=n*(3.*d/S+.01);
 vec3 a=abs(v),f,r,u;vec2 o;
 if(a.x>=a.y&&a.x>=a.z){if(v.x>0.){f=vec3(1.,0.,0.);r=vec3(0.,1.,0.);u=vec3(0.,0.,1.);o=vec2(0.,0.);}else{f=vec3(-1.,0.,0.);r=vec3(0.,-1.,0.);u=vec3(0.,0.,1.);o=vec2(1.,0.);}}
 else if(a.y>=a.z){if(v.y>0.){f=vec3(0.,1.,0.);r=vec3(-1.,0.,0.);u=vec3(0.,0.,1.);o=vec2(2.,0.);}else{f=vec3(0.,-1.,0.);r=vec3(1.,0.,0.);u=vec3(0.,0.,1.);o=vec2(0.,1.);}}
 else{if(v.z>0.){f=vec3(0.,0.,1.);r=vec3(1.,0.,0.);u=vec3(0.,1.,0.);o=vec2(1.,1.);}else{f=vec3(0.,0.,-1.);r=vec3(1.,0.,0.);u=vec3(0.,-1.,0.);o=vec2(2.,1.);}}
 float zc=dot(f,v),N=.05,F=uFlashL.w;
 if(zc<=N||zc>=F)return 1.;
 vec2 xy=vec2(dot(r,v),dot(u,v))/zc;
 float zd=((F+N)/(F-N)-2.*F*N/((F-N)*zc))*.5+.5;
 vec2 t=(xy*.5+.5)*S-.5,i=floor(t),fr=t-i;int Si=int(S);ivec2 b=ivec2(i),oo=ivec2(o)*Si;
 float s[4];
 for(int k=0;k<4;k++){ivec2 c=clamp(b+ivec2(k%2,k/2),ivec2(0),ivec2(Si-1))+oo;s[k]=zd<=texelFetch(uFlashMap,c,0).r?1.:0.;}
 return mix(mix(s[0],s[1],fr.x),mix(s[2],s[3],fr.x),fr.y);
}
/* (By their own light 7.422) A BEAM'S OWN SHADOWS. The world drawn in depth from the lamp through one lens as wide as its beam, in
   a square of the flash's texture (gl-world.ts beamMapsDraw). A lamp has a face, so a shadow has a soft edge: what stands
   at wb throws on what is at w an edge R (w - wb) / wb either side of its line, R the face's radius: a hand's breadth on
   the far wall from a man close by the lamp, a line's width from one close by the wall. So what stands between is
   looked for first, then that much of the lens looked through. */
/* (-1 where the point is outside its lens: a searchlight's spill, which the march over the occluders' heights answers for) */
float beamLit(int s,vec3 p){
 vec4 q=uBeamM[s]*vec4(p,1.);if(q.w<=.03)return 1.;
 vec3 c=q.xyz/q.w;if(max(abs(c.x),abs(c.y))>=1.)return -1.;if(c.z>=1.)return 1.;
 if(c.z<-1.)return uBeamT[s*2+1].x<0.?0.:1.;          // (a wide mirror's beam goes as from a point behind its face: nothing behind the face is in it)
 vec4 T=uBeamT[s*2];
 return c.z*.5+.5<=texelFetch(uFlashMap,ivec2(T.xy+(c.xy*.5+.5)*T.z),0).r?1.:0.;
}
float beamShadow(int s,vec3 p,vec3 n){
 vec4 T=uBeamT[s*2],U=uBeamT[s*2+1];
 float w0=(uBeamM[s]*vec4(p,1.)).w;if(w0<=.03)return 1.;
 float tx=w0*T.w;                                       // metres a texel covers here
 vec4 q=uBeamM[s]*vec4(p+n*(1.7*tx+.008),1.);
 vec3 c=q.xyz/q.w;if(max(abs(c.x),abs(c.y))>=1.)return -1.;if(c.z>=1.)return 1.;
 if(U.x<0.){if(c.z<-1.)return 0.;U.x=-U.x;}
 float zd=c.z*.5+.5;vec2 t=(c.xy*.5+.5)*T.z,lo=vec2(0.),hi=vec2(T.z-1.);
 /* turned by a number of the place's own, so its grain stays on the wall as the eye moves */
 float a=6.2832*fract(52.9829189*fract(dot(floor(p*256.),vec3(.06711056,.00583715,.0437153))));
 vec2 r=vec2(cos(a),sin(a)),d=r;mat2 G=mat2(-.7373688,.6754903,-.6754903,-.7373688);   // (the golden angle's turn)
 float far=clamp(U.x*4./tx,2.,14.),zb=0.,nb=0.;
 for(int k=0;k<uBeamQ.y;k++){float z=texelFetch(uFlashMap,ivec2(clamp(t+d*far*sqrt((float(k)+.5)/float(uBeamQ.y)),lo,hi)+T.xy),0).r;if(z<zd){zb+=z;nb+=1.;}d=G*d;}
 if(nb<.5)return 1.;
 float wb=U.z/(zb/nb*2.-1.-U.y),e=clamp(U.x*max(q.w-wb,0.)/max(wb,.05)/tx,.9,18.),l=0.,m=0.;
 /* a sharp edge by the sixteen texels round the point, weighed by where it falls among them; a soft one by as many looks over its width */
 bool sharp=e<1.6;vec2 g=t-.5,b=floor(g),f=g-b;d=r;
 for(int k=0;k<uBeamQ.z;k++){
  float x=float(k%4),y=float(k/4),w=sharp?(x<.5?1.-f.x:x>2.5?f.x:1.)*(y<.5?1.-f.y:y>2.5?f.y:1.):1.;
  vec2 o=sharp?b+vec2(x-.5,y-.5):t+d*e*sqrt((float(k)+.5)/float(uBeamQ.z));
  l+=zd<=texelFetch(uFlashMap,ivec2(clamp(o,lo,hi)+T.xy),0).r?w:0.;m+=w;d=G*d;
 }
 return l/m;
}
/* (By their own light 7.422) WATER ON A SURFACE is a poor mirror looked straight down on and a good one looked along (Schlick's rise from
   .02), and what it lies on breaks it up: its faces stand tilted by about a (.2 a wet road's film, .08 standing water or ice, EST). So a man's
   own lamp goes on up a wet road and leaves it dark, and one that faces him lays a long streak down it. Trowbridge and
   Reitz's faces, Smith's shading of one by another; D's 1 / pi goes against the picture's pi (it counts light as a white face gives it back).
   gFilm how much of the surface has a film on it, gSlick how much of it standing water: the ground's shader says (roadWater).
   (Borrowed light 7.425) The film's .2, .3 before, is a street's in rain by its light: a lit wet road is as bright to a driver as its class says, and
   .2 over tar gives .21 cd/m2 for each lux and a lamp's streak 8 times the brightness under it, where the CIE's W3, the class lighting
   engineers take for rain, has .20 and 11 (its report 47 of 1979); .3 gave .14 and 5, a road half dried. */
float gFilm=1.,gSlick=0.;
float wetFace(vec3 n,vec3 l,vec3 V,float a){
 float nl=dot(n,l),nv=max(dot(n,V),.02);if(nl<=0.)return 0.;
 vec3 h=normalize(l+V);float nh=max(dot(n,h),0.),a2=a*a,q=nh*nh*(a2-1.)+1.;
 return nl*a2/(q*q)*.5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2))*(.02+.98*pow(1.-max(dot(V,h),0.),5.));
}
float wetShine(vec3 p,vec3 n,vec3 l){
 vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-p):uView;
 return (gFilm>0.?gFilm*(1.-gSlick)*wetFace(n,l,V,.2):0.)+(gSlick>0.?gSlick*wetFace(n,l,V,.08):0.);
}
vec3 pointLuxW(vec3 p,vec3 n,float specSurf,bool surface,float wrap){
 bool wet=specSurf>1.5&&uLookFx.x>.5&&uLook.w>0.;
 vec3 sum=vec3(0.);
 for(int i=0;i<16;i++){
  if(i>=uLightCount)break;
  vec4 L=uLightPos[i];
  vec3 d=L.xyz-p;float d2=dot(d,d);
  if(d2>=L.w*L.w||uLightCol[i].w>1.5)continue;
  float dist=sqrt(d2)+.001;vec3 l=d/dist;
  float c=surface?(dot(n,l)+wrap)/(1.+wrap):.8;
  if(c<=0.)continue;
  vec3 b=lightBeam(i,l);
  if(b.r+b.g<=0.)continue;
  /* (By their own light 7.422) a pool lights the box it is given (its room, else the open air round it) */
  if(uLightCol[i].w>.5){if(uBeamD[i].w>1.5){vec4 X=uBeamK[i];if(p.x<X.x||p.y<X.y||p.x>X.z||p.y>X.w)continue;}else b*=exp(-uBeamB*dist);}
  /* (In the flash) the light with a depth cube is shadowed by it (and by the occluders' march too where the structures
     were too many to draw into it); the rest by the march as before; a beam with a lens of its own below */
  if(surface&&uBeamD[i].w<2.5){
   if(uFlashOn.x>.5&&i==int(uFlashOn.y)){
    if(uFlashOn.z<.5&&occluded(p+n*.06,L.xyz)>.5)continue;
    b*=flashShadow(p,n);if(b.r+b.g<=0.)continue;
   }else if(occluded(p+n*.06,L.xyz)>.5)continue;
  }
  float e=c/max(d2,.25);
  if(wet)gLookAdd+=uLightCol[i].rgb*b*uLookLux*(wetShine(p,n,l)/max(d2,.25));
  else if(specSurf>0.){vec3 h=normalize(l+uView);e+=pow(max(0.,dot(n,h)),specSurf>1.5?48.:24.)*(specSurf>1.5?1.2:.5)/max(d2,.25);}
  sum+=uLightCol[i].rgb*e*b;
 }
 /* (By their own light 7.422) the beams with lenses of their own */
 for(int s=0;s<uBeamQ.x;s++){
  int i=int(uBeamT[s*2+1].w);vec4 L=uLightPos[i];
  vec3 d=L.xyz-p;float d2=dot(d,d);
  if(d2>=L.w*L.w)continue;
  vec3 l=d/(sqrt(d2)+.001);float c=surface?(dot(n,l)+wrap)/(1.+wrap):.8;
  if(c<=0.)continue;
  vec3 b=lightBeam(i,l);if(b.r+b.g<=0.)continue;
  b*=exp(-uBeamB*sqrt(d2));
  float k=surface?beamShadow(s,p,n):beamLit(s,p);
  if(k<0.)k=surface&&occluded(p+n*.06,L.xyz)>.5?0.:1.;
  if(k<=0.)continue;
  float e=c/max(d2,.25);
  if(wet)gLookAdd+=uLightCol[i].rgb*b*uLookLux*(k*wetShine(p,n,l)/max(d2,.25));
  else if(specSurf>0.){vec3 h=normalize(l+uView);e+=pow(max(0.,dot(n,h)),specSurf>1.5?48.:24.)*(specSurf>1.5?1.2:.5)/max(d2,.25);}
  sum+=uLightCol[i].rgb*e*b*k;
 }
 return sum;
}
vec3 pointLux(vec3 p,vec3 n,float specSurf,bool surface){return pointLuxW(p,n,specSurf,surface,0.);}
/* (In the flash) a room's own light off its walls, from a flash in it: light that adds as light, so in the one light only
   (the battle's own light puts every lux on its scale of levels, where a room-wide fill would light the whole room to day) */
vec3 fillLux(vec3 p){
 vec3 s=vec3(0.);
 if(uLookFx.x<.5||uLook.w<=0.)return s;
 for(int k=0;k<2;k++){vec4 B=uFill[k];if(p.x>B.x&&p.y>B.y&&p.x<B.z&&p.y<B.w&&p.z<uFillC[k].w)s+=uFillC[k].rgb;}
 return s;
}
/* (Borrowed light 7.425) THE LIGHT OFF A CLOUD A LAMP IS LAID ON, by the battle's own law for it (cloud-light.ts): a glow half a mile across
   that shines down evenly, I candela straight under it and as from h up, gives a face
       E = I (h / d) (n.l) / d2
   and what goes to and fro between the ground and the cloud comes from higher up and from every way. It is so wide that a face is not
   dark edge on to it, and what stands before it takes it away a little at a time. */
uniform int uLitN;
uniform vec4 uLitP[4];          // its middle (m), its candela
uniform vec4 uLitQ[4];          // the second's height and candela; how wide it is (half of it over its height); the cloud's base
uniform vec4 uLitC[4];          // its colour, and how deep light goes into the cloud (m)
/* how much of a glow half as wide as w stands clear of the tops round a: five lines, to its middle and four ways out from it, each walked
   as far as anything can stand, and each top met takes what it covers of that fifth. (Its own square of the map is left out: a wall's covers a
   hand's breadth of the pavement before it. The loops are as long as numbers the compiler cannot know: one it can, it writes out in full, and
   the page waits for it.) */
float litSeen(vec3 a,vec3 l,float w){
 if(uOccMap.z<.5||a.z>=uOccMap.w)return 1.;
 vec3 x=l.z>.999?vec3(1.,0.,0.):normalize(vec3(-l.y,l.x,0.)),y=cross(l,x);
 ivec2 hi=textureSize(uOcc,0);vec2 m=uOccMap.xy*vec2(hi);ivec2 own=ivec2(floor(a.xy*m));float sum=0.;int lines=uLitN>0?5:0;
 for(int j=0;j<lines;j++){
  vec3 v=normalize(l+(j==0?vec3(0.):j<3?x*(float(j)*2.-3.):y*(float(j)*2.-7.))*w*.62);
  float S=min((uOccMap.w-a.z)/max(v.z-.4*w,.05),120.),k=1.;int n=int(clamp(ceil(S*length(v.xy)*1.6),3.,12.));
  for(int i=0;i<n;i++){
   float s=S*(float(i)+.3+.12*float(j))/float(n);vec3 q=a+v*s;ivec2 t=ivec2(floor(q.xy*m));
   if(t!=own&&t.x>=0&&t.y>=0&&t.x<hi.x&&t.y<hi.y)k=min(k,(q.z-texelFetch(uOcc,t,0).r)/(s*w*.5));
  }
  sum+=clamp(.5+.5*k,0.,1.);
 }
 return sum*.2;
}
/* way: 0, which way the face is turned is not known; 1, a face; 2, cloth, which takes light a little round its folds. After staticLux, which leaves a room's
   share of the open light in gDF */
vec3 litLux(vec3 p,vec3 n,int way){
 vec3 s=vec3(0.);float leaf=1.;
 if(gDF>=.999)leaf=uLeafOn.z>.5?leafSoft(p):leafT(p);
 for(int i=0;i<uLitN;i++){
  vec4 P=uLitP[i],Q=uLitQ[i];vec3 d=P.xyz-p;
  if(d.z>1.){
   float d2=dot(d,d),r2=d2-d.z*d.z,h2=Q.x-p.z,q2=h2*h2+r2,w=.85*Q.z;vec3 l=d/sqrt(d2);
   float c=way==0||gDF<.999?l.z:way==2?(dot(n,l)+.3)/1.3:dot(n,l);c=.5*(c+sqrt(c*c+w*w))/(.5+.5*sqrt(1.+w*w));
   float E=P.w*l.z*c/d2*leaf;
   if(gDF>=.999&&E>uAmbLux*.01)E*=litSeen(p+vec3(n.xy*.55,.05+.1*n.z),l,Q.z);
   s+=uLitC[i].rgb*(E+Q.y*h2*h2/(q2*q2)*(way==0?1.:.5+.5*n.z));
  }
 }
 return s*gDF;
}
/* (Borrowed light 7.425) THE STREET'S LAMPS IN ITS WET ROAD. Their light on the ground is in a map (uLux), which knows how much falls on a place
   and not whence, and a mirror must know whence. So the dozen that the water shows the eye best (gl-world.ts wetLamps) are given by name, four
   rows each: where it hangs and its candela; the line it looks along and how narrowly; the rest of its lantern's law (power.ts candela: a lit
   bowl, the bare lamp up to its rim's shadow, the mirror's beam; or a floodlight's, by its bearing); its colour. Mirrored by the water's own law
   (wetFace), as a headlamp is; and where that is enough to be seen, the way to the lamp is walked for what stands in it. */
uniform int uLanN;
uniform vec4 uLan[48];
float lanCd(int i,vec3 u){
 vec4 B=uLan[i+1],C=uLan[i+2];
 if(C.w<0.)return clamp(1.-(abs(atan(u.y*B.x-u.x*B.y,u.x*B.x+u.y*B.y))-C.x)/.35,0.,1.)*(u.z<0.?.35-.65*u.z:.35*max(0.,1.-4.*u.z));
 float g=dot(u,B.xyz);return C.x*(1.+g)*.5+(g>C.y?C.z:0.)+(g>0.?C.w*pow(g,B.w):0.);
}
/* nothing between a place and a lamp: the tops round it (uOcc) looked at half a metre or so apart, as far up as anything stands. (The loop's length and the
   look-up are such as the compiler can leave a loop: written out in full, forty of these are half a minute's work for it.) */
float lanClear(vec3 a,vec3 b){
 if(uOccMap.z<.5||a.z>=uOccMap.w)return 1.;
 vec3 v=b-a;v*=min(1.,(uOccMap.w-a.z)/max(v.z,.01));
 ivec2 hi=textureSize(uOcc,0);vec2 m=uOccMap.xy*vec2(hi);ivec2 own=ivec2(floor(a.xy*m));int n=int(clamp(ceil(length(v.xy)*1.6),3.,40.));
 for(int i=0;i<n;i++){vec3 q=a+v*((float(i)+.5)/float(n));ivec2 t=ivec2(floor(q.xy*m));
  if(t!=own&&t.x>=0&&t.y>=0&&t.x<hi.x&&t.y<hi.y&&texelFetch(uOcc,t,0).r-.04>q.z)return 0.;}
 return 1.;
}
void streetShine(vec3 p,vec3 n){
 for(int i=0;i<uLanN*4;i+=4){
  vec3 d=uLan[i].xyz-p;float d2=dot(d,d);if(d.z<.3)continue;vec3 l=d/sqrt(d2);
  vec3 s=uLan[i+3].rgb*uLookLux*(uLan[i].w*lanCd(i,-l)*wetShine(p,n,l)/d2);
  float m=max(s.r,max(s.g,s.b));if(m<8e-4)continue;
  gLookAdd+=s*(smoothstep(8e-4,2.4e-3,m)*lanClear(p+n*.06,uLan[i].xyz));
 }
}
vec3 sceneLux(vec3 p,vec3 n,float specSurf){
 vec3 s=staticLux(p,n);
 if(specSurf>1.5){
  if(uLookFx.x<.5||uLook.w<=0.)s*=1.+.5*uWet;   // (off the one light) wet ground gives a lamp's pool back brighter
  else if(gDF>=.999)streetShine(p,n);
 }
 if(uLitN>0)s+=litLux(p,n,1);
 return s+pointLux(p,n,specSurf,true)+fillLux(p);
}
/* (Borrowed light 7.425) every lamp's but a lit cloud's: a crown takes that through its leaves (its own shader) */
vec3 lampLux(vec3 p){return staticLux(p,vec3(0.))+pointLux(p,vec3(0.,0.,1.),0.,false)+fillLux(p);}
vec3 bodyLux(vec3 p){vec3 s=staticLux(p,vec3(0.));if(uLitN>0)s+=litLux(p,vec3(0.,0.,1.),0);return s+pointLux(p,vec3(0.,0.,1.),0.,false)+fillLux(p);}
/* (In the flash) a man where the way his cloth or skin is turned is known: lit by the side he turns to each light, and
   not through a wall */
vec3 bodyLuxN(vec3 p,vec3 n){vec3 s=staticLux(p,vec3(0.));if(uLitN>0)s+=litLux(p,n,2);return s+pointLuxW(p,n,0.,true,.3)+fillLux(p);}
/* (The hall 7.192) a metal's own shine: each point light (an arc's among them) mirrored in it toward the eye. The eye is
   where this fragment is seen from (uHaze.xyz), not the frame's one view direction, so a highlight slides over a curved
   limb as it should; a metal's highlight takes the light's own colour, so an arc shows violet-white on the Lab's suit and a
   lamp warm. Normalised Blinn-Phong, (g + 8) / (8 pi) (cos)^g, with Schlick's Fresnel from F0 = .6 (aluminium reflects
   about 0.9 of the visible at normal incidence; a brushed, handled surface less, EST). */
vec3 metalLux(vec3 p,vec3 n,float gloss){
 vec3 sum=vec3(0.);vec3 V=normalize(uHaze.xyz-p);
 for(int i=0;i<16;i++){
  if(i>=uLightCount)break;
  vec4 L=uLightPos[i];vec3 d=L.xyz-p;float d2=dot(d,d);
  if(d2>=L.w*L.w)continue;
  vec3 l=d/(sqrt(d2)+.001);
  if(dot(n,l)<=0.)continue;
  vec3 b=lightBeam(i,l);if(b.r+b.g<=0.)continue;
  int own=int(uLightCol[i].w)-2;
  if(own>=0){b*=abs(beamLit(own,p+n*.03));if(b.g<=0.)continue;}else if(occluded(p+n*.06,L.xyz)>.5)continue;
  vec3 h=normalize(l+V);float nh=max(0.,dot(n,h)),vh=max(0.,dot(V,h));
  float F=.6+.4*pow(1.-vh,5.);
  sum+=uLightCol[i].rgb*F*pow(nh,gloss)*(gloss+8.)/25.13/max(d2,.25)*b;
 }
 return sum;
}
/* The fraction of the way from night to day this light brings a surface, per channel. */
vec3 lightMul(vec3 E){
 float L0=level(uAmbLux);
 return clamp((vec3(level(uAmbLux+E.r),level(uAmbLux+E.g),level(uAmbLux+E.b))-L0)/.72,0.,1.);
}
/* (One gun 7.375) A GUN'S FINISH. Oxide, parkerising, paint, polymer and oiled wood are dark, and a dark thing in daylight
   is seen by what its surface gives back more than by its own colour: about a twelfth of what its mirror line points at
   square on (between a polymer's twenty-fifth and oxided steel's eighth), more toward a grazing look (Schlick's rise), and never a mirror's all of it, because the finish is matt (its
   roughness holds the share to about a third). So the top of a slide looked along shows the sky's grey, its side the low
   sky, its underside the ground, and the sun stands on it as a broad soft highlight (the lobe a visor's has, far wider).
   A face square to the eye would give back the looker himself: nothing. Indoors, the sky by the room's daylight. Left
   in gLookAdd in the one light (finish adds it); returned for the older pictures. Asked for after the face's lamps are
   found (sceneLux: it sets gDF). */
vec3 gunSheen(vec3 p,vec3 n){
 vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-p):uView;
 float nv=clamp(dot(n,V),0.,1.),F=.08+.3*pow(1.-nv,5.),self=1.-smoothstep(.55,.95,nv);
 vec3 R=reflect(-V,n);
 if(uLook.w>0.){
  vec3 S=uLookSun.xyz;float vis=dot(n,S)>0.?lookShadow(p,n)*cloudSunT(p):0.;
  vec3 hor=uLookFx.x>.5?mix(uLookHorA,uLookHorS,.5+.5*dot(R.xy/max(length(R.xy),1e-4),uLookAz.xy)):uLookHor;
  vec3 env=mix(uLookDown*.3,mix(hor,uLookZen,sqrt(clamp(R.z,0.,1.))),smoothstep(-.05,.03,R.z))*gDF;
  vec3 add=uLookSunCol*(F*pow(max(dot(n,normalize(S+V)),0.),28.)*4.5*vis)+env*F*self;
  if(uLookFx.x>.5){gLookAdd+=add;return vec3(0.);}
  return add;
 }
 return uSky*F*self*smoothstep(-.05,.03,R.z)*gDF;
}
vec3 finish(vec3 base,vec3 E){
 if(uLookFx.x>.5&&uLook.w>0.){
  /* (One light) The face's own light where its shader has said how it is turned; else the light on level ground in the
     open, the sun where the cloud lets it (the grass, the smoke, anything that only asks to be finished). Indoors, the
     daylight factor's share of that open light. The lamps' and the flares' lux join it as light, and the picture's
     value is taken once, at the end. */
  vec3 open=lookIrrOne(vec3(0.,0.,1.),max(uLookSun.z,0.)*gSunT);
  vec3 El=gLookE.x<0.?open:gLookE;
  if(gDF<.999)El=open*gDF;
  return lookEnc(lookLin(base)*(El+E*uLookLux)+gLookAdd);
 }
 /* (7.38) In a cloud's shadow the daylight loses the sun's share of it as far as the cloud stops the beam: sh of the light
    is left (in the film's light the sun's own term takes it instead, lookFace). The picture's values are what the eye
    sees, not the light (a value of a half shows about a fifth of the light): the light's share is put in its terms by the
    2.2 power, so a full shadow at noon leaves some 0.37 to 0.54 of the value (red to blue), as the film light's own clear
    day leaves 0.33 to 0.46 under a wall. Without a shadow both are one, and the arithmetic is as it was. */
 vec3 sh=vec3(1.),sd=vec3(1.);
 if(gSunT<1.&&uLook.w<=0.){sh=1.-uCloudSunK*(1.-gSunT);sd=pow(max(sh,vec3(1e-4)),vec3(.4545));}
 if(gDF<.999){
  /* lit as the eye's scale has it (the night's darkening as far as the light is short of day), and no brighter than a
     picture exposed for the day outside would show it: eight stops of range, so a room at a twentieth of the daylight
     (four stops and more) is properly dark by day and a muzzle flash in it lights it; at night the room's own lamp is
     what lights it, against the dark outside */
  vec3 Ev=vec3(uAmbLux*gDF)*sh+E;
  vec3 tl=clamp((vec3(level(Ev.r),level(Ev.g),level(Ev.b))-.28)/.72,0.,1.);
  vec3 tp=clamp(1.+log2(max(Ev,vec3(1e-4))/max(uAmbLux,1e-4))/8.,0.,1.);
  vec3 t=min(tl,tp);
  return base*(uNightMul+t*(1.-uNightMul))+uNightAdd*(1.-max(t.r,max(t.g,t.b)));
 }
 vec3 m=lightMul(E);
 return base*(uAmbMul*sd+m*(1.-uAmbMul))+uAmbAdd*(1.-max(m.r,max(m.g,m.b)));
}`;

/* Camouflage (Colours 4.4). A segment or a disc whose flags carry a palette number (flags = base + 16 x n) is
   printed with that army's pattern: four colours from uCamo, the kind and scale from uCamoKind — soft blotches
   (Shingle, woodland), small square blocks (Pashnya), long broken streaks (Grava). The pattern is laid in the
   part's own metres, along it and across it, so it goes where the limb goes rather than sliding over it; and it
   fades into the base colour as the part gets too few pixels wide to carry it, so a man at map zoom is his army's
   colour and not a shimmer. The instance colour over the palette's base keeps the man's own shade and the dead's
   darkening. */
const CAMO_GLSL=`
uniform vec3 uCamo[32];
uniform vec4 uCamoKind[8];               // kind (1 blotch, 2 blocks, 3 streaks), scale metres, strength, unused
float camoHash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float camoNoise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(camoHash(i),camoHash(i+vec2(1.,0.)),f.x),mix(camoHash(i+vec2(0.,1.)),camoHash(i+vec2(1.,1.)),f.x),f.y);}
vec3 camo(vec3 c,float pat,vec2 m,float seed,float halfPx){
 int k=int(pat+.5)-1;
 if(k<0||k>7)return c;
 vec4 K=uCamoKind[k];
 vec3 b0=uCamo[k*4],b1=uCamo[k*4+1],b2=uCamo[k*4+2],b3=uCamo[k*4+3];
 vec2 q=m/max(K.y,.005)+vec2(seed*17.3,seed*5.1);
 float a,b;
 if(K.x<1.5){
  a=camoNoise(q)*.65+camoNoise(q*2.1+3.7)*.35;
  b=camoNoise(q*1.3+11.1)*.6+camoNoise(q*2.7+5.3)*.4;
 }else if(K.x<2.5){
  vec2 cell=floor(q);
  a=camoHash(cell)*.55+camoHash(floor(q*.5)+7.3)*.45;
  b=camoHash(cell+3.1)*.5+camoHash(floor(q*.33)+1.9)*.5;
 }else{
  vec2 st=vec2(q.x*.35,q.y*1.7);
  a=camoNoise(st)*.7+camoNoise(st*2.3+1.7)*.3;
  b=camoNoise(st*1.6+9.2);
 }
 vec3 col=b0;
 if(a>.6)col=b1;
 if(b>.67)col=b2;
 if(a<.3)col=b3;
 vec3 tone=c/max(b0,vec3(.02));
 float fade=smoothstep(2.,7.,halfPx)*K.z;
 return mix(c,col*tone,fade);
}`;

/* Static triangles: terrain-hugging world geometry, uploaded once. The brick courses are drawn
   in the fragment shader rather than as a box per brick, which is what the 2D renderer did and
   what cost a 10 m wall a hundred and four boxes. The course height (.42 m) and the brick
   length (.8 m) are the same numbers winter.js used, and so is the colour cycling. */
/* Pristan 7.10, the lift (gl-world.js THE LIFT): a building our side knows men are in is drawn cut down where the camera
   sees it, here rather than by building it again or by discarding fragments (a fragment shader that may discard loses
   the early depth test, and every fragment drawn over would run the facade). uLift holds up to sixteen footprints and
   uLiftZ each one's cut and its building's index; a vertex the tall pass wrote (flags bit 0) inside one, of a part wholly
   above the cut (bit 5), is put outside the clip volume, so its whole triangle goes; otherwise it is drawn no higher than
   the cut, its v with it so the courses stay where they were, and vCut marks it, so a top drawn at the cut is the cut's
   dark. A facade's or a roof's vertex (materials 9 and 10) knows its building and is lifted only with it, so a terrace's
   neighbour stands. With roofs turned off (uLiftOn.y) every roof's part (bit 7) goes. Cloth (8) keeps its flags for its
   pattern. With nothing lifted this is the old shader's arithmetic. */
const MESH_VS=`#version 300 es
layout(location=0)in vec3 aPos;
layout(location=1)in vec3 aNormal;
layout(location=2)in vec2 aUV;
layout(location=3)in vec4 aColor;
layout(location=4)in vec4 aMat;       // material, cell u, cell v (cm), flags
uniform mat4 uMVP;
uniform vec4 uLift[16];               // x0, y0, x1, y1 of a lifted building, widened to its eaves
uniform vec4 uLiftZ[16];              // its cut (world height), its index, unused, unused
uniform vec4 uLiftOn;                 // how many are lifted, roofs drawn (1) or not (0), unused, unused
out vec3 vPos;out vec3 vNormal;out vec2 vUV;out vec4 vColor;flat out vec4 vMat;out float vCut;
invariant gl_Position;                // to the last bit the same place in both programs that use it (FIRST_FS)
void main(){
 vec3 p=aPos;vec2 uv=aUV;vCut=0.;
 vNormal=aNormal;vColor=aColor;vMat=aMat;
 float mat=floor(aMat.x*255.+.5),fl=floor(aMat.w*255.+.5);
 if(mat<7.5||mat>8.5){
  if(uLiftOn.y<.5&&fl>127.5){vPos=p;vUV=uv;gl_Position=vec4(0.,0.,2.,1.);return;}
  int n=int(uLiftOn.x+.5);
  if(n>0&&mod(fl,2.)>.5){
   float bi=mat>8.5&&mat<10.5?floor(aMat.y*255.+.5)+256.*floor(aMat.z*255.+.5):-1.;
   for(int i=0;i<16;i++){
    if(i>=n)break;
    vec4 L=uLift[i];
    if(p.x<L.x||p.x>L.z||p.y<L.y||p.y>L.w)continue;
    if(bi>-.5&&abs(bi-uLiftZ[i].y)>.5)continue;
    if(mod(floor(fl/32.),2.)>.5){vPos=p;vUV=uv;gl_Position=vec4(0.,0.,2.,1.);return;}
    float dz=p.z-uLiftZ[i].x;
    if(dz>0.){p.z-=dz;if(abs(aNormal.z)<.5)uv.y-=dz;vCut=1.;}
    break;
   }
  }
 }
 vPos=p;vUV=uv;gl_Position=uMVP*vec4(p,1.);
}`;
const PROBE_GLSL=`
/* (In his hands 7.370) THE COCKPIT'S PROBE (gl-world.ts probeDraw). Round a point in a cockpit, the battle's own drawing
   of it (her panel and its lit displays, the HUD, her canopy's bows, the man in his seat, his hands) taken through six 90
   degree lenses into one texture three faces by two, its colour and its depth: the flash's depth cube's layout
   (FLASHMAP.faces). A mirrored ray from a glass (her canopy seen from inside, his visor) is walked out across it: at each
   step the point's distance from the probe's middle is set against how far off the probe saw something that way. Past
   it, by less than a thing there is thick, the ray has met that thing, and the glass gives back that thing's colour as it
   is drawn; out past the probe's reach it met nothing in her, and the sky the glass's own law gives stands. The steps
   grow as the ray goes (1.5 cm, then 5% further each time: near things finely, the far side of her coarsely), and the
   last one is halved five times onto the surface. uProbe: the middle (xyz), 1 while there is one (w); uProbeK: its near
   and far (m) and its texels a face. */
uniform vec4 uProbe;uniform vec4 uProbeK;uniform sampler2D uProbeC;uniform highp sampler2D uProbeZ;
vec2 probeUV(vec3 d,out float w){
 vec3 a=abs(d);vec2 xy;vec2 tile;
 if(a.x>=a.y&&a.x>=a.z){w=a.x;xy=d.x>0.?vec2(d.y,d.z):vec2(-d.y,d.z);tile=d.x>0.?vec2(0.,0.):vec2(1.,0.);}
 else if(a.y>=a.z){w=a.y;xy=d.y>0.?vec2(-d.x,d.z):vec2(d.x,d.z);tile=d.y>0.?vec2(2.,0.):vec2(0.,1.);}
 else{w=a.z;xy=d.z>0.?vec2(d.x,d.y):vec2(d.x,-d.y);tile=d.z>0.?vec2(1.,1.):vec2(2.,1.);}
 float h=.5/uProbeK.z;
 return(tile+clamp(xy/max(w,1e-6)*.5+.5,h,1.-h))/vec2(3.,2.);
}
/* how far from the probe's middle, along d, the first thing it saw lies: its depth turned back into that lens's w
   (w = 2FN/((F+N) - z(F-N)), z the depth from -1 to 1), then along d (w |d| / d's largest part) */
float probeAt(vec3 d){
 float w;vec2 uv=probeUV(d,w);
 float z=texture(uProbeZ,uv).r*2.-1.,N=uProbeK.x,F=uProbeK.y;
 return 2.*F*N/((F+N)-z*(F-N))*length(d)/max(w,1e-6);
}
vec4 probeTrace(vec3 X,vec3 r){
 if(uProbe.w<.5)return vec4(0.);
 vec3 o=X-uProbe.xyz;float t=.015,tp=t;bool hit=false;
 for(int i=0;i<40;i++){
  vec3 p=o+r*t;float L=length(p);
  if(L>uProbeK.y*.97)break;
  float s=probeAt(p);
  if(L>=s&&L-s<.1+.06*t){hit=true;break;}
  tp=t;t+=.015+.05*t;
 }
 if(!hit)return vec4(0.);
 float a=tp,b=t;
 for(int k=0;k<5;k++){float m=.5*(a+b);vec3 p=o+r*m;if(length(p)>=probeAt(p))b=m;else a=m;}
 float w;return vec4(texture(uProbeC,probeUV(o+r*b,w)).rgb,1.);
}
`;
const MESH_FS=`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vNormal;in vec2 vUV;in vec4 vColor;flat in vec4 vMat;in float vCut;
uniform vec3 uMasonry[4];
uniform vec3 uSandbag[3];
uniform float uAlpha;
/* Pristan 7.10, the look (gl-world.js THE LOOK): every building's look as texels (bldTexels), its storeys' light (Life's
   sim.lifeLit), and the switches: the look on, a night field, how dark the town keeps itself (a blackout), snow lying */
uniform highp sampler2D uBld;
uniform highp sampler2D uNight;
uniform vec4 uBldOn;
/* (7.33) the standing corn in the wind: the battle's gusts and the drawing's clock */
uniform float uTime;
${GUST_GLSL}
${LIGHT_GLSL}
${PROBE_GLSL}
${CAMO_GLSL}
/* (7.147.9 Standing maize) where the tall crops are drawn as plants (ground-life.js drawPlants): the ring's middle (x, y),
   where the field's sheet and its walls are gone (z) and where they are wholly back (w, m); w 0: no plants anywhere */
uniform vec4 uCropRing;
out vec4 outColor;
float faceShade(vec3 n){
 if(n.z>.5)return 1.;
 if(n.z<-.5)return .5;
 return .705+.045*n.x+.135*n.y;
}
/* Precast concrete (Duel 6.5, material 7): the film places' towers, walls and slabs (duel-arenas.js: a structure's
   o.look, and the drawing-only sim.duelScenery). It is drawn from the world position, so a facade's grid runs on round a
   tower's corners and onto the blocks that cling to it. vMat.y is the building's seed, vMat.z what it is: 0 a facade of
   windows, 1 plain precast panels, 2 a deep frame with dark bays, 3 a fine grid of small windows. Storeys are 3.2 m. Glass
   is dark and gives back the sky at a grazing look (Fresnel); some rooms are lit, more as the daylight goes, and a lit
   window is light of its own (glow, added after the lighting). A cell too few pixels across to show its parts is drawn
   as what its parts average to, so a far tower does not shimmer. */
float fHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float fNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(fHash(i),fHash(i+vec2(1,0)),f.x),mix(fHash(i+vec2(0,1)),fHash(i+vec2(1,1)),f.x),f.y);}
/* (The arena 7.189) the training hall's own surfaces (arena.ts): kinds 4, 6 and 7 a wall of modular panels whose strip is
   lit white, blue or red; 5 the hall's painted floor; 8 a barricade; 9 a lamp. On a wall vMat.y is its height in 5 cm steps, so the
   strip can run under its top. All EST: 1.22 m composite panels on a rubber kick plate under an aluminium cap, a 4 cm LED
   strip; a floor of sealed concrete with a fine metre grid, a bolder line every 5 m and an amber one every 25 m.
   A line is drawn by how much of the pixel it covers, so it neither crawls nor vanishes as the camera pulls back: the
   pixel's footprint px (fwidth), the line's width w and the distance d to it give coverage
   clamp((w/2 + px/2 - d)/px, 0, 1) * min(1, w/px). */
float lineCov(float d,float w,float px){px=max(px,1e-4);return clamp((w*.5+px*.5-d)/px,0.,1.)*min(1.,w/px);}
/* a family of lines S apart: the lines along y by how far x changes across the pixel, those along x by y's, each family
   faded out as its own footprint nears its spacing (seen at a grazing angle a pixel spans metres one way and centimetres
   the other, and a pixel across many lines can only show their average: the 250 m yard's floor streaked) */
float gridCov(vec2 p,float S,float w,vec2 fw){vec2 d=abs(fract(p/S+.5)-.5)*S;
 return max(lineCov(d.x,w,fw.x)*(1.-smoothstep(S*.12,S*.35,fw.x)),lineCov(d.y,w,fw.y)*(1.-smoothstep(S*.12,S*.35,fw.y)));}
/* a stencil figure: q in a box one wide and two tall, seven strokes (a top, b c the right, d the foot, e f the left, g the middle) */
float seg7(vec2 q,int d){
 int M=d==0?63:d==1?6:d==2?91:d==3?79:d==4?102:d==5?109:d==6?125:d==7?7:d==8?127:111;
 float t=.2;bool inX=q.x>t*.5&&q.x<1.-t*.5,up=q.y>1.&&q.y<2.,lo=q.y>0.&&q.y<1.,L=q.x>0.&&q.x<t,R=q.x>1.-t&&q.x<1.;
 if((M&1)!=0&&inX&&q.y>2.-t&&q.y<2.)return 1.;
 if((M&64)!=0&&inX&&abs(q.y-1.)<t*.5)return 1.;
 if((M&8)!=0&&inX&&q.y>0.&&q.y<t)return 1.;
 if((M&32)!=0&&L&&up||(M&2)!=0&&R&&up||(M&16)!=0&&L&&lo||(M&4)!=0&&R&&lo)return 1.;
 return 0.;
}
vec3 arenaSurface(vec3 base,vec3 n,float kind,float seed,out vec3 glow){
 glow=vec3(0.);
 /* (Quarters 7.424) the arena olive's stem (arena-tree.ts), by its own metres (u round it, v up it): 11 its timber, the
    grain running up it; 12 the line of light at its neck, the strips' white; 13 the dark of the joint round its foot. 14
    the plate over what has gone down through the floor, a dark line round it. */
 if(kind>10.5&&kind<14.5){
  if(kind<11.5){float q=max(fwidth(vUV.x),1e-5);
   return base*(.93+.14*(fNoise(vec2(vUV.x*8.,vUV.y*.55))-.5)+.2*(fNoise(vec2(vUV.x*75.,vUV.y*2.1))-.5)*(1.-smoothstep(.004,.016,q)));}
  if(kind<12.5){glow=vec3(.82,.92,1.)*1.5;return vec3(.8,.86,.9);}
  if(kind<13.5)return vec3(.022,.024,.026);
  return base*.62*(.96+.05*fNoise(vPos.xy*3.));
 }
 /* (Quarters 7.424) a hundred on its kind: it is on its way down through the floor (gl-world.ts drawSinking), and its
    surface is laid by its own height, which it brings in v, and not by where it is over the floor */
 float up=vPos.z;if(kind>99.5){kind-=100.;up=vUV.y;}
 if(kind>4.5&&kind<5.5){
  /* the floor, by the world's own metres: two scales of mottle and a few scuffs, then the grid */
  vec2 p=vPos.xy,fw=max(vec2(length(vec2(dFdx(p.x),dFdy(p.x))),length(vec2(dFdx(p.y),dFdy(p.y)))),vec2(1e-5));float px=max(fw.x,fw.y);
  float m=.94+.05*fNoise(p*.31)+.03*fNoise(p*2.7)-.035*smoothstep(.72,.95,fNoise(p*.85+7.))*(1.-smoothstep(.05,.3,px));
  vec3 c=base*m;
  c=mix(c,base*1.34+.015,gridCov(p,1.,.014,fw)*.6);
  c=mix(c,base*1.62+.03,gridCov(p,5.,.035,fw)*.85);
  c=mix(c,vec3(.74,.62,.3),gridCov(p,25.,.07,fw)*.9);
  return c;
 }
 /* along a face by its own tangent, to the right as seen from outside it (the world's x, y and up turn the other way
    round from a right hand's, so the tangent is (n.y, -n.x)), so a wall at any angle is laid true and its figures read */
 vec2 uv=n.z>.5?vPos.xy:vec2(dot(vPos.xy,normalize(vec2(n.y,-n.x)+1e-6)),up);
 float px=max(max(fwidth(uv.x),fwidth(uv.y)),1e-5),H=seed/20.;
 /* 9 a lamp: its face its own light */
 if(kind>8.5&&kind<9.5){glow=base*1.7;return base*.5+.45;}
 /* 10 (The hall floor) bonded steel: an 8 mm plate on a box-section frame, brushed up and down, the frame's bolts along
    its top every 30 cm, a little rust where it meets the floor; it shines in the lights (MESH_FS adds metalLux for it) */
 if(kind>9.5&&kind<10.5){
  vec3 c=base*(.88+.1*fNoise(vec2(uv.x*40.,uv.y*.8))+.04*fNoise(uv*3.));
  if(n.z>.5)return c*.9;
  c=mix(c,base*.62,lineCov(abs(uv.y-(H-.03)),.06,px));
  vec2 bq=vec2((fract(uv.x/.3+.5)-.5)*.3,uv.y-(H-.03));
  c=mix(c,base*1.3,(1.-smoothstep(.008,.014,length(bq)))*(1.-smoothstep(.01,.03,px)));
  return mix(c,vec3(.36,.2,.11),smoothstep(.12,0.,uv.y)*.5*fNoise(uv*7.));
 }
 if(n.z>.5)return kind>7.5?vec3(.16,.165,.17):vec3(.6,.62,.64)*(.96+.05*fNoise(uv*3.));   // a cap, or the barricade's pad
 if(kind>7.5){
  /* a barricade: a moulded block, its ribs up the face, a band of hazard stripes under its top */
  float rib=lineCov(abs(fract(uv.x/.3+.5)-.5)*.3,.03,px);
  vec3 c=base*(.95+.06*fNoise(uv*1.7))*(1.-.25*rib*(1.-smoothstep(.02,.06,px)));
  if(uv.y>H-.16&&uv.y<H-.06){float s=step(.5,fract((uv.x+uv.y)/.16));c=mix(vec3(.08,.08,.08),vec3(.86,.68,.12),s);
   c=mix(c,vec3(.47,.38,.1),smoothstep(.03,.08,px));}
  return c;
 }
 /* a wall of panels: each its own sheet, a dark seam between, the kick plate at the foot and the cap at the top */
 float W=1.22,ci=floor(uv.x/W),f=uv.x-ci*W;
 vec3 c=base*(.95+.07*fHash(vec2(ci,seed)))*(.97+.04*fNoise(uv*vec2(1.1,.7)+ci));
 float seam=lineCov(min(f,W-f),.012,px);
 c*=1.-.45*seam*(1.-smoothstep(.015,.05,px));
 if(uv.y<.16)c=vec3(.085,.09,.095)*(.95+.08*fNoise(uv*8.));
 else if(uv.y<.19)c=mix(c,vec3(.3,.31,.32),.7);
 if(H>.4&&uv.y>H-.05)c=vec3(.6,.62,.64);
 /* the strip, under the cap: its own light, and a glow down the panel just under it */
 if(H>.55){
  vec3 led=kind>6.5?vec3(1.,.16,.1):kind>5.5?vec3(.14,.42,1.):vec3(.82,.92,1.);
  float s=lineCov(abs(uv.y-(H-.13)),.04,px);
  c=mix(c,led*.55+.35,s);glow=led*1.6*s;
  float spill=smoothstep(.6,0.,H-.13-uv.y)*step(uv.y,H-.15);
  c+=led*.06*spill;
 }
 /* the panel's number, stencilled white at shoulder height on every fourth panel of a wall 2.2 m high or more */
 if(H>2.15&&px<.02&&mod(ci,4.)==1.){
  float num=mod(abs(ci)*7.+seed*13.,100.);int d1=int(floor(num/10.)),d0=int(mod(num,10.));
  vec2 q=vec2(f-W*.5,uv.y-1.52)/.17;
  float v=q.x>-1.15&&q.x<-.15?seg7(vec2(q.x+1.15,q.y),d1):q.x>.15&&q.x<1.15?seg7(vec2(q.x-.15,q.y),d0):0.;
  c=mix(c,vec3(.9,.91,.92),v*.9);
 }
 return c;
}
vec3 facade(vec3 base,vec3 n,out vec3 glow){
 glow=vec3(0.);
 float seed=floor(vMat.y*255.+.5),kind=floor(vMat.z*255.+.5);
 if(kind>3.5)return arenaSurface(base,n,kind,seed,glow);
 bool top=abs(n.z)>.5;
 vec2 uv=top?vPos.xy:vec2(abs(n.x)>.5?vPos.y:vPos.x,vPos.z);
 vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
 float day=clamp((level(uAmbLux)-.28)/.72,0.,1.);
 /* weather on the whole face first: big soft stains, and grime in long streaks down from whatever sheds water */
 float stain=.86+.2*fNoise(uv*vec2(.11,.07)+seed);
 float streak=top?1.:1.-.16*smoothstep(.55,1.,fHash(vec2(floor(uv.x*2.3),seed)))*fNoise(vec2(uv.x*2.3,uv.y*.09));
 base*=stain*streak;
 float px=max(fwidth(uv.x),fwidth(uv.y));
 if(top||kind>.5&&kind<1.5){
  /* plain panels, laid in a running bond, a joint between each, each panel its own pour */
  vec2 P=top?vec2(3.):vec2(2.4+fHash(vec2(seed,3.))*1.4,1.6);
  vec2 q=uv/P;q.x+=mod(floor(q.y),2.)*.5;
  vec2 c=floor(q),f=fract(q)*P;
  float lod=smoothstep(.02,.09,px);
  vec3 b=base*(.9+.18*fHash(c+seed));
  if(f.x<.035||f.y<.035)b*=.68;
  return mix(b,base*.97,lod);
 }
 vec2 C=kind>2.5?vec2(.62,.7):kind>1.5?vec2(5.8+fHash(vec2(seed,5.))*1.2,3.2):vec2(2.7+fHash(vec2(seed,1.))*1.5,3.2);
 vec2 c=floor(uv/C),f=uv-c*C;
 float r=fHash(c+seed*.37);
 float lod=smoothstep(C.x*.1,C.x*.28,px);
 float fres=.06+.86*pow(1.-clamp(abs(dot(n,V)),0.,1.),4.);
 vec3 sky=uSky*(.82+.3*fHash(c.yx+seed));
 float lp=.04+.42*(1.-day),gk=mix(1.,.16,day);
 vec3 warm=mix(vec3(1.,.74,.42),vec3(.82,.9,1.),step(.78,fHash(c+11.)));
 bool lit=fHash(c+seed*1.31+17.)<lp;
 vec3 d=base,g=vec3(0.),avg,avgG;
 if(kind<.5){
  /* a facade of windows: a floor slab's nose with the shadow under it, a fin each bay with its own, and the window,
     which by the building's seed is punched (small, a lot of wall), a ribbon (the bay's width) or a loggia (a dark
     room-deep recess); glass gives back the sky, more at a grazing look, over a dim room, a blind half down in some */
  float sty=fHash(vec2(seed,9.));
  vec4 W=sty<.45?vec4(.75,C.x-.55,1.15,2.45):sty<.8?vec4(.42,C.x-.12,1.05,2.6):vec4(.5,C.x-.3,.62,2.85);
  float room=.08+.16*fHash(c+7.),blind=step(.72,fHash(c+23.))*step(f.y,W.w-.5*(W.w-W.z));
  vec3 glass=mix(vec3(room)*vec3(.9,.95,1.)+blind*.16,sky,.16+.7*fres);
  bool inX=f.x>W.x&&f.x<W.y;
  if(f.y<.42)d=base*1.12;
  else if(f.y<.54)d=base*.6;
  else if(f.x<.3)d=base*1.03;
  else if(f.x<.42)d=base*.74;
  else if(r<.08)d=base*.9;                                         // a blank panel
  else if(inX&&f.y>W.z&&f.y<W.w){
   d=sty>=.8?base*.13+sky*.05:glass;
   if(lit&&sty<.8)g=warm*gk*(1.-fres*.6)*(.7+.6*fHash(c+5.))*(1.-blind*.6);
   if(f.x<W.x+.08||f.x>W.y-.08||f.y<W.z+.08)d=base*.5;            // the frame and the reveal
  }
  else if(inX&&f.y<=W.z)d=base*(1.-.22*smoothstep(W.z-.6,W.z,f.y)*fHash(vec2(c.x,seed)));   // grime run off the sill
  float wf=(W.y-W.x)*(W.w-W.z)/(C.x*C.y);
  avg=mix(base*.96,sty>=.8?base*.13:mix(vec3(.1),uSky,.3),wf);avgG=warm*gk*lp*wf*(sty<.8?1.:0.);
 }else if(kind<2.5){
  /* a deep frame: columns and slabs, and between them dark bays a room deep, a rail across each, some dimly lit */
  bool frame=f.x<.7||f.y<.6;
  if(frame)d=base*(f.y<.6&&f.y>.5?.7:1.);
  else{
   d=base*.1;
   if(f.y>.95&&f.y<1.08)d=base*.45;                                 // the rail
   if(abs(f.x-C.x*.55)<.1)d=base*.3;                                // a mullion back in the bay
   if(fHash(c+seed*2.1+3.)<.1+.3*(1.-day))g=vec3(.55,.48,.24)*mix(.5,.07,day)*(.6+.8*fHash(c+9.));
  }
  avg=base*.42;avgG=vec3(.55,.48,.24)*mix(.5,.07,day)*(.1+.3*(1.-day))*.7;
 }else{
  /* a screen wall: precast blocks laid as a lattice, each opening a hand deep and dark, the sky caught at its lip */
  if(f.x>.13&&f.x<C.x-.08&&f.y>.12&&f.y<C.y-.08){d=base*(f.y>C.y-.2?.55:.3)+sky*.08*fres;if(lit&&r<.3)g=warm*gk*.35;}
  else if(f.y<.12&&f.y>.06)d=base*.8;
  avg=mix(base,base*.18,.6);avgG=warm*gk*lp*.1;
 }
 glow=mix(g,avgG,lod);
 return mix(d,avg,lod);
}
/* ---- Pristan 7.10: a town's buildings (materials 9 to 12) -----------------------------------------------------------
   Material 9 is a building's facade, drawn from its look (gl-world.js bldTexels: storeys, bays, windows, finish,
   colours) wherever on the building the fragment is: u along the face from the building's corner, v up from its foot,
   so the storeys and the bays run on across its piers, sills and lintels. Painted windows only on the storeys its look
   paints (never the ground storey, where the battle's own openings are, nor storeys a builder raised for real); their
   light at night from Life's field, or the building's own share. A fragment a few pixels a bay or a storey is what the
   wall averages to, from one texel (this is the cost the performance critic set: no more than material 7, four texel
   fetches or fewer); near, three more. Material 10 is a roof by its material, 11 corrugated sheet with its ribs in the
   light, 12 glass. All EST: what such walls and roofs look like in the Line's towns. */
float lh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/* (7.33, the wheat stands) The corn's grain at any zoom: value noise (lh's hash, which keeps its precision far across a map
   where a sine hash does not) in three cell sizes chosen by the pixel, pe metres a pixel in p's own measure. The smallest
   cell is two to four pixels, never under, so it never shimmers; the sizes double, and each fades in and out across the
   doubling as the zoom moves, so nothing pops. A smaller cell is given more contrast (a few ears to a pixel vary more than
   a few hundred do): 1.2 (5 cm / cell)^0.75. Each size's place in the noise is its own (j), so a size looks the same whichever
   slot it is drawn in. Gives about -0.4..0.4, mean nought. */
float cNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1,1)),f.x),f.y);}
float cornGrain(vec2 p,float pe){
 float L=max(0.,log2(max(pe,1e-5)/.0125)),i0=floor(L),fr=L-i0,g=0.;
 for(int k=0;k<3;k++){
  float j=i0+float(k),c=.05*exp2(j),w=k==0?1.-fr:k==2?fr:1.;
  /* each size turned a little from the last, so no lattice lines up from size to size and none shows */
  float r=j*1.3+.4,cr=cos(r),sr=sin(r);
  float v=cNoise(mat2(cr,sr,-sr,cr)*p/c+j*17.31);
  /* crisper than plain value noise: ears in their clumps with the dark between, not a soft cloud */
  v=mix(v,smoothstep(.3,.7,v),.35);
  g+=w*1.2*pow(.05/c,.75)*(v-.5);
 }
 return g;
}
vec4 bldT(int b,int k){return texelFetch(uBld,ivec2((b>>10)*8+k,b&1023),0);}
vec3 rgb24(float p){float r=floor(p/65536.),q=floor(p/256.);return vec3(r,q-r*256.,p-q*256.)/255.;}
float nightAt(int b,float k){return texelFetch(uNight,ivec2((b>>10)*16+int(clamp(k,0.,15.)),b&1023),0).r;}
vec3 masonryAvg(){return (uMasonry[0]+uMasonry[1]+uMasonry[2]+uMasonry[3])*.25;}
/* what a finish averages to, seen from far enough off that its courses and boards are under a pixel */
vec3 finAvg(float f,vec3 C){
 if(f<.5)return masonryAvg()*C*.97;
 if(f>8.5)return mix(vec3(.09,.1,.11),uSky,.3);
 return C*(f<1.5?.99:f<2.5?.96:f<3.5?.92:f<4.5?.95:f<5.5?.9:f<6.5?.84:f<7.5?.95:.97);
}
/* The wall's own surface by its finish, faded to its average as its pattern gets too fine for the pixels. */
vec3 finishB(float f,vec3 C,vec2 uv,float px,float sd,float storeyH,float bay,float phase,float groundH){
 if(f<.5){
  /* the old courses, 80 by 42 cm, the battle's palette tinted by the building's colour */
  float c=floor(uv.x/.8),r=floor(uv.y/.42);int i=int(mod(c+r*3.,4.));
  vec3 m=(i==0?uMasonry[0]:i==1?uMasonry[1]:i==2?uMasonry[2]:uMasonry[3])*C;
  float j=uv.x-c*.8<.035||uv.y-r*.42<.025?.62:1.;
  return mix(m*j,masonryAvg()*C*.97,smoothstep(.012,.04,px));
 }
 if(f<1.5){
  /* render: a trowelled coat, patched here and there a shade off, flaking to the coat under it near the foot */
  float a=fNoise(uv*1.3+sd),p=fNoise(uv*.21+sd*3.1);
  vec3 c=C*(.955+.07*a*(1.-smoothstep(.02,.08,px)));
  c=mix(c,C*vec3(.95,.93,.9),smoothstep(.62,.68,p)*.6);
  return c;
 }
 if(f<2.5){
  /* large panels, a bay by a storey, the joints between the windows' columns and on the floors, each panel its own pour */
  float pu=(uv.x-phase)/bay+.5,su=uv.y<groundH?0.:1.+floor((uv.y-groundH)/storeyH),sv=uv.y<groundH?uv.y:uv.y-groundH-(su-1.)*storeyH;
  vec3 c=C*(.955+.07*lh(vec2(floor(pu),su)+sd));
  float j=min(abs(fract(pu)-.0)*bay,abs(1.-fract(pu))*bay);j=min(j,sv);
  return mix(j<.025?c*.66:c,C*.96,smoothstep(.01,.03,px));
 }
 if(f<3.5){
  /* brick in stretcher bond (250 x 65 mm and 10 mm joints), each brick its own, the mortar paler */
  vec2 q=uv/vec2(.25,.075);q.x+=mod(floor(q.y),2.)*.5;vec2 c=floor(q),g=fract(q)*vec2(.25,.075);
  vec3 b=C*(.86+.22*lh(c+sd));
  if(g.x<.01||g.y<.01)b=mix(C,vec3(.82,.8,.75),.6);
  return mix(b,C*.92,smoothstep(.006,.02,px));
 }
 if(f<4.5){
  /* corrugated sheet, the ribs up the wall, rust run from the fixings */
  float s=sin(uv.x/.076*6.2832);
  vec3 c=C*(.95+.08*s*(1.-smoothstep(.01,.03,px)));
  float rust=smoothstep(.55,.9,fNoise(vec2(floor(uv.x*1.3),uv.y*.35)+sd))*(1.-smoothstep(0.,2.5,mod(uv.y,1.15)));
  return mix(c,vec3(.45,.3,.2),rust*.18);
 }
 if(f<5.5){
  /* boarding: horizontal boards lapped, a shadow under each */
  float r=floor(uv.y/.16),y=fract(uv.y/.16);
  vec3 c=C*(.92+.12*lh(vec2(r,floor(uv.x/3.7))+sd));
  return mix(y<.14?c*.68:c,C*.9,smoothstep(.01,.035,px));
 }
 if(f<6.5){
  /* logs, round, the moss and caulking dark between them */
  float y=fract(uv.y/.24),s=sin(y*3.1416);
  vec3 c=C*(.62+.42*s)*(.94+.1*lh(vec2(floor(uv.y/.24),sd)));
  return mix(y<.07||y>.95?C*.38:c,C*.84,smoothstep(.015,.05,px));
 }
 if(f<7.5){
  /* coursed stone: courses of their own heights, blocks of their own lengths */
  float r=floor(uv.y/.42),h=lh(vec2(r,sd));float L=.5+.45*h,x=uv.x+h*3.;vec2 c=vec2(floor(x/L),r);
  vec3 b=C*(.88+.18*lh(c+sd));
  float g=min(fract(x/L)*L,fract(uv.y/.42)*.42);
  return mix(g<.018?C*.66:b,C*.95,smoothstep(.01,.035,px));
 }
 if(f<8.5){
  /* precast panels in a running bond, as material 7 lays them */
  vec2 P=vec2(2.4+lh(vec2(sd,3.))*1.4,1.6),q=uv/P;q.x+=mod(floor(q.y),2.)*.5;vec2 c=floor(q),g=fract(q)*P;
  vec3 b=C*(.91+.16*lh(c+sd));
  return mix(g.x<.035||g.y<.035?b*.7:b,C*.97,smoothstep(.02,.07,px));
 }
 /* a curtain wall: glass in a grid of mullions */
 vec2 q=uv/vec2(max(.6,bay*.5),max(1.,storeyH)),g=fract(q);
 return g.x<.04||g.y<.05?C*.55:mix(vec3(.08,.09,.1),uSky,.3);
}
vec3 facadeB(vec3 base,vec3 n,float fl,out vec3 glow){
 glow=vec3(0.);
 int b=int(floor(vMat.y*255.+.5))+256*int(floor(vMat.z*255.+.5)),role=int(mod(floor(fl/2.),8.));
 /* frames, fascias, rails, the coping: their own colour */
 if(role==3||role==4)return base;
 if(role==1)return base;
 bool top=n.z>.5,under=n.z<-.5;
 vec4 T0=bldT(b,0);
 vec3 C=rgb24(T0.z)*base;
 float A=T0.w,fin=mod(A,16.),share=mod(floor(A/16.),256.)/255.,wear=mod(floor(A/4096.),256.)/255.,lit0=floor(A/1048576.)/15.;
 if(top||under)return C*(top?1.03:.92);
 vec2 uv=vUV;
 /* the room's side of an outer wall: plaster, a dark skirting; over a flat roof, the parapet's inner face */
 if(mod(floor(fl/64.),2.)>.5){
  vec4 T3=bldT(b,3);
  if(uv.y>T3.z-floor(T3.w/65536.)/100.-.03)return C*.82;
  return uv.y-floor(uv.y/max(T0.x,1.))*T0.x<.1?vec3(.36,.33,.3):vec3(.84,.82,.77)*(.97+.05*lh(floor(uv*1.5)));
 }
 vec2 fw=fwidth(uv);float px=max(max(fw.x,fw.y),1e-5);
 float storeyH=max(T0.x,.5),bay=max(T0.y,.5);
 float far=1.-smoothstep(1.6,3.2,min(storeyH,bay)/px);
 float day=clamp((level(uAmbLux)-.28)/.72,0.,1.),gk=mix(1.,.16,day),bo=uBldOn.z;
 vec3 warm=vec3(1.,.74,.42),avg=finAvg(fin,C)*(1.-share*.62);
 bool reveal=mod(floor(fl/16.),2.)>.5;
 /* the far average, and an opening's sides: the finish alone */
 if(far>.999||reveal){
  if(!reveal&&gk>.25){float ls=uBldOn.y>.5?nightAt(b,floor(uv.y/storeyH)):lit0*(1.-day);glow=warm*gk*ls*share*.5*(1.-.86*bo);}
  return reveal?finAvg(fin,C)*.94:avg;
 }
 vec4 T1=bldT(b,1),T2=bldT(b,2),T3=bldT(b,3);
 float groundH=T1.x,phase=T1.y,Lf=abs(n.x)>.5?T1.w:T1.z;
 float ww=T2.x,wh=T2.y,sill=T2.z,B=T2.w;
 float Wst=mod(B,8.),Gst=mod(floor(B/8.),8.),Bal=mod(floor(B/64.),4.),storeys=mod(floor(B/256.),128.),paintFrom=mod(floor(B/32768.),128.),bside=floor(B/4194304.);
 vec3 trim=rgb24(T3.x),accent=rgb24(T3.y);
 float top_=T3.z,shut=mod(T3.w,256.)/255.,blinds=mod(floor(T3.w/256.),256.)/255.,par=floor(T3.w/65536.)/100.;
 float u=uv.x,v=uv.y,sd=float(b)*.731;
 float k=v<groundH?0.:1.+floor((v-groundH)/storeyH),sb=k<.5?0.:groundH+(k-1.)*storeyH,fv=v-sb,sh=k<.5?groundH:storeyH;
 vec3 d=finishB(fin,C,uv,px,sd,storeyH,bay,phase,groundH);
 /* weather on the whole face: big soft stains, damp at the foot, grime toward the top */
 d*=.94+.09*fNoise(uv*vec2(.13,.09)+sd);
 d*=1.-.2*(1.-smoothstep(0.,.45,v))*(.4+wear);
 d*=1.-.14*wear*smoothstep(top_-1.6,top_,v);
 /* a string course at each upper floor (render, brick, stone) */
 if(k>.5&&fv<.1&&(fin>.5&&fin<1.5||fin>2.5&&fin<3.5||fin>6.5&&fin<7.5))d=C*1.05;
 /* the ground storey: a plinth, a shop's fascia band, a loading dock's dark band, rustication */
 if(k<.5){
  if(Gst>.5&&Gst<1.5&&v<.55)d=C*.72*(v>.5?1.15:1.);
  else if(Gst>1.5&&Gst<2.5&&v>groundH-.8&&v<groundH-.2){d=accent*(.92+.08*lh(vec2(floor(u*2.),sd)));if(v>groundH-.62&&v<groundH-.38&&lh(vec2(floor(u*3.),sd))<.55)d=mix(d,trim,.75);}
  else if(Gst>2.5&&Gst<3.5&&v<1.15)d=C*.55*(fract(u/1.8)<.12?.7:1.);
  else if(Gst>3.5&&mod(v,.45)<.03)d*=.72;
 }
 /* which face this is (n, s, w, e), for the balconies' side */
 float face=n.y<-.5?0.:n.y>.5?1.:n.x<-.5?2.:3.;
 float ci=floor((u-phase)/bay+.5),cx=phase+ci*bay,du=u-cx;
 bool column=cx-ww*.5>.45&&cx+ww*.5<Lf-.45;
 bool painted=role!=5&&k>paintFrom-.5&&k<storeys-.5&&Wst>.5&&column&&v<top_-par-.15;
 /* a balcony's shadow on the wall under it (every other bay, as box-geom.js hangs them); a loggia's dark recess */
 if(Bal>.5&&abs(face-bside)<.5&&column){
  float half_=min(bay*.43,ww*.5+.55);
  if(Bal<1.5&&mod(ci,2.)<.5&&k+1.>max(1.,paintFrom)-.5&&k+1.<storeys-.5&&fv>sh-.55&&abs(du)<half_)d*=.68;
  if(Bal>1.5&&Bal<2.5&&painted&&abs(du)<bay*.44&&fv>.08&&fv<storeyH-.22)d=mix(d,C*.32,.85);
 }
 if(painted){
  float x=du,y=fv-sill,hw=ww*.5,whh=wh;
  if(Wst>2.5&&Wst<3.5)hw=bay*.5-.15;
  else if(Wst>4.5&&Wst<5.5)hw=.2;
  else if(Wst>5.5){hw=bay*.5-.04;y=fv-.1;whh=storeyH-.28;}
  bool inX=abs(x)<hw,inY=y>0.&&y<whh;
  if(Wst>3.5&&Wst<4.5&&y>whh-hw)inY=inY&&x*x+(y-whh+hw)*(y-whh+hw)<hw*hw;
  vec2 cell=vec2(ci,k+float(b)*7.);
  if(inX&&inY){
   bool mull=Wst>1.5&&Wst<2.5&&abs(x)<.06||(Wst>2.5&&Wst<3.5||Wst>5.5)&&mod(x+hw,1.25)<.05;
   bool frame=abs(x)>hw-.07||y<.07||y>whh-.07||mull;
   if(frame)d=trim*.93;
   else{
    vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
    float fres=.06+.86*pow(1.-clamp(abs(dot(n,V)),0.,1.),4.);
    float ax=abs(x)/hw;
    bool curtain=lh(cell+3.1)<.72&&ax>.6;
    float bl=lh(cell+7.7)<blinds?.25+.6*lh(cell+9.1):0.;
    bool blind=y>whh*(1.-bl);
    vec3 fab=mix(vec3(.58,.5,.4),vec3(.44,.48,.56),lh(cell+5.3));
    vec3 inside=blind?vec3(.55,.53,.48):curtain?fab*.55:vec3(.06+.08*lh(cell));
    d=mix(inside,uSky*(.82+.3*lh(cell.yx)),.16+.7*fres*(blind||curtain?.35:1.));
    float ls=uBldOn.y>.5?nightAt(b,k):lit0*(1.-day);
    if(lh(cell+11.3)<ls){
     vec3 wc=lh(cell+13.7)<.82?warm:vec3(.82,.9,1.);
     float g=gk*(1.-fres*.6)*(.7+.6*lh(cell+5.1))*(curtain||blind?.6:1.);
     /* a blackout: the curtains drawn, a dim glow through them and a line of light where they meet and at their edges */
     float seam=min(abs(x),hw-.07-abs(x));
     g*=mix(1.,.07+.35*(1.-smoothstep(0.,max(.05,px*1.5),seam)),bo);
     glow=wc*g;
    }
   }
  }else if(abs(x)<hw+.05&&y<0.&&y>-.07)d=trim*.96;
  else if(shut>.01&&lh(cell+17.)<shut&&abs(x)>hw&&abs(x)<hw*2.+.02&&inY&&Wst<2.5)d=accent*(.84+.16*step(.5,fract(y*9.)));
  else if(abs(x)<hw*.9&&y<0.&&y>-1.3)d*=1.-.25*wear*smoothstep(-1.3,0.,y)*lh(vec2(floor(u*6.),k));
 }
 float nearW=1.-far;
 glow*=nearW;
 if(far>0.){float ls=uBldOn.y>.5?nightAt(b,k):lit0*(1.-day);glow+=warm*gk*ls*share*.5*(1.-.86*bo)*far;}
 return mix(d,avg,far);
}
/* Material 10: a roof by its material; its eaves, fascia and plant in their own colour, a glass roof as glass. u runs
   along the ridge and v up the slope on a pitched roof; a flat one is laid by the ground's own metres. */
vec3 roofB(vec3 base,vec3 n,float fl,out vec3 glow){
 glow=vec3(0.);
 int b=int(floor(vMat.y*255.+.5))+256*int(floor(vMat.z*255.+.5)),role=int(mod(floor(fl/2.),8.));
 if(role==1||role==2)return base;
 vec4 T4=bldT(b,4);
 vec3 C=rgb24(T4.x)*base;
 float RM=mod(floor(T4.y/16.),16.),sd=float(b)*.53;
 vec2 uv=n.z>.97?vPos.xy:vUV;
 float px=max(max(fwidth(uv.x),fwidth(uv.y)),1e-5);
 vec3 d=C;
 if(role==3||RM>6.5){
  vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
  float fres=.06+.86*pow(1.-clamp(abs(dot(n,V)),0.,1.),4.);
  vec2 g=fract(uv/vec2(1.2,.9));
  return g.x<.05||g.y<.06?vec3(.3,.32,.33):mix(vec3(.07,.08,.09),uSky,.18+.6*fres);
 }
 if(RM<.5){
  /* membrane: rolls a metre wide, the laps dark, patches of a newer roll */
  float s=fract(uv.x/1.);d=C*(.94+.08*fNoise(uv*.7+sd));
  if(s<.03)d*=.8;d=mix(d,C*1.1,smoothstep(.7,.74,fNoise(uv*.12+sd))*.6);
  d=mix(d,C*.97,smoothstep(.01,.04,px));
 }else if(RM<1.5){
  d=C*(.82+.32*lh(floor(uv*40.)))*(1.-.1*fNoise(uv*.3+sd));d=mix(d,C*.98,smoothstep(.005,.02,px));
 }else if(RM<2.5){
  /* clay tiles: courses up the slope, each tile its own, a shadow under each course */
  vec2 q=uv/vec2(.22,.32);q.x+=mod(floor(q.y),2.)*.5;vec2 c=floor(q),g=fract(q);
  d=C*(.86+.22*lh(c+sd))*(g.y<.16?.66:1.)*(g.x<.05?.85:1.);
  d=mix(d,C*.9,smoothstep(.008,.03,px));
 }else if(RM<3.5){
  /* sheet: the ribs down the slope, the sheets' laps, rust here and there */
  float s=sin(uv.x/.2*6.2832);d=C*(.93+.1*s*(1.-smoothstep(.02,.06,px)));
  d*=fract(uv.y/2.4)<.015?.8:1.;
  d=mix(d,vec3(.5,.33,.22),smoothstep(.62,.8,fNoise(uv*vec2(.5,.25)+sd))*.16);
 }else if(RM<4.5){
  vec2 q=uv/vec2(.3,.2);q.x+=mod(floor(q.y),2.)*.5;vec2 c=floor(q),g=fract(q);
  d=C*(.88+.18*lh(c+sd))*(g.y<.12?.7:1.)*(g.x<.04?.8:1.);d=mix(d,C*.9,smoothstep(.008,.03,px));
 }else if(RM<5.5){
  vec2 q=uv/vec2(.18+.1*lh(vec2(floor(uv.y/.15),sd)),.15);vec2 c=floor(q),g=fract(q);
  d=C*(.8+.3*lh(c+sd))*(g.y<.18?.62:1.);d=mix(d,C*.86,smoothstep(.008,.03,px));
 }else{
  /* copper gone green, streaked */
  d=mix(C,C*vec3(.85,1.05,1.),fNoise(uv*vec2(.6,2.)+sd));d*=fract(uv.x/.55)<.04?.82:1.;
 }
 /* snow where it lies: on what faces up, thinner on the steep */
 if(uBldOn.w>.5)d=mix(d,vec3(.92,.94,.96),smoothstep(.45,.8,n.z)*.85);
 return d;
}
void main(){
 vec3 n=normalize(vNormal);
 vec3 base=vColor.rgb;
 float mat=vMat.x*255.;
 vec3 glow=vec3(0.);
 /* cloth (Motion 6.4.9, gl-world.js tri()): seen from either side, lit on the side that faces the eye. Which side that is
    comes from the surface itself (its screen-space derivatives), not the triangle's winding: both cameras mirror the
    picture, so gl_FrontFacing said the opposite and the hakama was lit from inside */
 bool cloth=mat>7.5&&mat<8.5;
 if(cloth){vec3 gn=cross(dFdx(vPos),dFdy(vPos));if(dot(n,gn)>0.)n=-n;}
 /* a helmet's cover on a solid head (Duel 6.5, head-mesh.js): his army's pattern, laid in the cover's own metres (vUV),
    its palette number in the flags byte; it fades as the camouflage on a disc does, by how many pixels a blotch is */
 float pat=floor(vMat.w*255.+.5),uvPx=max(max(fwidth(vUV.x),fwidth(vUV.y)),1e-5);
 /* (Carriers 7.179) a carrier's webbing (carrier-mesh.js: cloth whose flags byte carries 128): rows of inch tape an inch
    apart (a row every 5.08 cm), bar-tacked every inch and a half (3.81 cm), the gap between two rows in the tape's shadow;
    drawn as the rows' average once a row is under about four pixels, so a far carrier does not shimmer */
 bool web=cloth&&pat>127.5;if(web)pat-=128.;
 if(cloth&&pat>.5)base=camo(base,pat,vUV,vMat.y,.06/uvPx);
 /* (The face 7.365) a visor's glass (the flags' number 11): what it gives back of the sky takes its tint (a gold coat's, a
    dark lens's near none). (In his hands 7.370) The glass has no colour of its own to scatter: lit as cloth it was a
    painted lens, light on one side of the sun's shadow and dark on the other. What shows through it is his face (the
    blend at the end of this) */
 bool glassy=cloth&&pat>10.5&&pat<11.5;vec3 glassTint=vec3(1.);
 if(glassy){glassTint=mix(vec3(1.),base/max(max(base.r,max(base.g,base.b)),.02),.85);base*=0.;}
 /* (Cold steel 7.392) a blade's bare steel (the flags' number 14). A metal gives back the light it takes rather than
    scattering it: what shows on it is what its faces mirror (the sky on a face turned up, the ground's dark on one turned
    down), tinted by the steel's own colour (vColor over 0.75: a plain steel's #b9c0c6 gives back about all of it, a
    bright ground edge more, a fuller's shadowed groove less), and only a little is scattered, by the scratches of its
    finish (more for a satin finish than a mirror polish). Square on it gives back vMat.y of the light (iron and steel
    about 0.55, EST from the metals' optical constants as recalled), all of it at a grazing look; its polish is how sharp
    the sun's highlight is, vMat.z times 4 (a mirror polish 600, a satin finish 60) */
 bool steel=cloth&&pat>13.5&&pat<14.5;float stG=clamp(vMat.z*1020.,8.,900.);
 if(steel){glassTint=base/.75;base*=mix(.16,.04,clamp(stG/600.,0.,1.));}
 if(web){
  float wr=fract(vUV.y/.0508),tape=smoothstep(.03,.09,wr)*(1.-smoothstep(.47,.53,wr));
  float wt=abs(fract(vUV.x/.0381)-.5)*2.,tack=1.-smoothstep(.86,.95,wt);
  base*=mix(mix(.87,1.04*mix(.9,1.,tack),tape),.95,smoothstep(.004,.012,uvPx));
 }
 float refl=.65;float spec=0.;
 /* (Pristan 7.10) a top the lift has drawn at its cut: the cut view's dark */
 bool cutTop=vCut>.5&&n.z>.5;
 bool lookOn=uBldOn.x>.5;
 if(cutTop)base=vec3(.373,.388,.408);
 else if(mat>2.5&&mat<3.5){
  /* (The sand table 7.406) sandbags: each over the joint of two below it, full in its middle, drawn in and dark where it
     meets the next. A face with no courses (a bag drawn as itself, box-geom.ts, or the top of a pile) is plain cloth. */
  vec3 avg=(uSandbag[0]+uSandbag[1]+uSandbag[2])/3.;
  if(vMat.z<.004||abs(n.z)>.5)base=avg*vColor.rgb;
  else{
   float bw=max(.05,vMat.y*2.55),bh=max(.05,vMat.z*2.55),row=floor(vUV.y/bh),u=vUV.x/bw+mod(row,2.)*.5,c=floor(u);
   float q=abs(fract(u)-.5)*2.,r=(fract(vUV.y/bh)-.5)*2.,k=lh(vec2(c,row)+7.3),q2=q*q,q4=q2*q2,r2=r*r;
   vec3 bag=(k<.333?uSandbag[0]:k<.667?uSandbag[1]:uSandbag[2])*(.88+.24*fract(k*17.));
   float sh=(1.+.2*r)*(1.-.62*smoothstep(.42,1.25,q4*q2+r2*r2));
   base=mix(bag*sh,avg*.87,smoothstep(.03,.09,max(max(fwidth(vUV.x),fwidth(vUV.y)),1e-5)));
  }
 }else if(mat>.5&&mat<2.5&&abs(n.z)<.5){
  // Masonry (1 brick, 2 concrete): courses and brick joints.
  float bw=max(.05,vMat.y*2.55),bh=max(.05,vMat.z*2.55);
  float col=floor(vUV.x/bw),row=floor(vUV.y/bh);
  /* (Pristan 7.10: the palette times the part's own colour, white being the palette as it was) */
  {int i=int(mod(col+row*3.,4.));base=(i==0?uMasonry[0]:i==1?uMasonry[1]:i==2?uMasonry[2]:uMasonry[3])*vColor.rgb;}
  float fu=vUV.x-col*bw,fv=vUV.y-row*bh;
  /* (The sand table 7.406) a small brick's joint is small too (a wall that says its own, box-geom.ts o.bond) */
  bool fine=bh<.115;float ju=fine?bw*.058:.035,jv=fine?bh*.13:.025;
  float j=fu<ju||fv<jv?.62:1.;
  /* (Pristan 7.10) joints and blocks a third of a pixel apart shimmered at map zoom: faded to what they average to */
  if(lookOn){float px=max(max(fwidth(vUV.x),fwidth(vUV.y)),1e-5);
   vec3 avg=masonryAvg()*vColor.rgb;
   base=mix(base*j,avg*(1.-.38*(ju/bw+jv/bh)),smoothstep(.012,.04,px));}
  else base*=j;
  refl=mat<1.5?.68:.78;
 }else if(mat>3.5&&mat<4.5&&abs(n.z)<.5){
  // Timber: three dark uprights across the long face.
  float third=max(.05,vMat.y*25.5);
  float f=mod(vUV.x,third);
  float j=f<.06?.62:1.;
  if(lookOn){float px=max(fwidth(vUV.x),1e-5);j=mix(j,1.-.38*.06/third,smoothstep(.015,.05,px));}
  base=base*j;
  refl=.5;
 }else if(mat>3.5&&mat<4.5&&n.z>.5&&lookOn){
  /* (Pristan 7.10) planks on a top (a deck, a bench's seat, a crate's lid): the boards across its width */
  bool ax=mod(floor(pat/2.),2.)>.5;float sp=max(.05,vMat.y*25.5),s=ax?vPos.y:vPos.x,t=ax?vPos.x:vPos.y;
  float px=max(fwidth(s),1e-5),f=mod(s,sp);
  base*=mix((f<.025?.66:1.)*(.94+.1*lh(vec2(floor(s/sp),floor(t/3.1)))),.97,smoothstep(.01,.035,px));
  refl=.5;
 }else if(mat>4.5&&mat<5.5){refl=.48;spec=1.;}
 else if(mat>5.5&&mat<6.5){refl=1.;spec=uWet;}
 else if(mat>6.5&&mat<7.5){base=facade(base,n,glow);
  /* (The arena 7.189) the hall's sealed floor takes a little of the light's highlight, as polished concrete does */
  float ak=floor(vMat.z*255.+.5);if(ak>4.5&&ak<5.5)spec=.3;if(ak>9.5&&ak<10.5)spec=1.;}
 else if(mat>8.5&&mat<9.5&&lookOn)base=facadeB(base,n,pat,glow);
 else if(mat>9.5&&mat<10.5&&lookOn){base=roofB(base,n,pat,glow);spec=.4;}
 else if(mat>10.5&&mat<11.5){
  /* corrugated sheet: the ribs (their pitch in the u byte) bend the normal so the light picks them out; rust from the
     fixings; across the face when the flags' bit 1 says so */
  float pitch=max(.02,vMat.y*2.55);bool across=mod(floor(pat/2.),2.)>.5;
  vec2 q=abs(n.z)>.5?vPos.xy:vUV;float s=across?q.y:q.x,ph=s/pitch*6.2832;
  float px=max(fwidth(s),1e-5),r=1.-smoothstep(pitch*.3,pitch*.7,px);
  vec3 tg=abs(n.z)>.5?(across?vec3(0.,1.,0.):vec3(1.,0.,0.)):(across?vec3(0.,0.,1.):normalize(vec3(-n.y,n.x,0.)));
  n=normalize(n+tg*.5*cos(ph)*r);
  base*=.97+.05*sin(ph)*r;
  base=mix(base,vec3(.46,.31,.21),smoothstep(.6,.85,fNoise(vec2(floor(q.x*1.4),q.y*.4)))*.25*(1.-smoothstep(0.,2.,mod(q.y,1.1))));
  refl=.48;spec=1.;
 }else if(mat>11.5&&mat<12.5){
  /* glass: dark, the sky in it at a grazing look, a dim room behind, mullions where the flags' bit 1 asks; some panes lit
     at night by the share in the v byte */
  vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
  float fres=.06+.86*pow(1.-clamp(abs(dot(n,V)),0.,1.),4.);
  vec2 q=abs(n.z)>.5?vPos.xy:abs(n.x)>.5?vPos.yz:vPos.xz;
  vec2 cell=floor(q/vec2(1.2,1.1)),g=fract(q/vec2(1.2,1.1));
  bool mull=mod(floor(pat/2.),2.)>.5&&(g.x<.04||g.y<.05);
  base=mull?vec3(.2,.21,.22):mix(base*(.6+.5*lh(cell+vMat.y*255.)),uSky,.16+.7*fres);
  float day=clamp((level(uAmbLux)-.28)/.72,0.,1.);
  if(!mull&&lh(cell+vMat.y*97.)<vMat.z*(1.-day))glow=vec3(1.,.78,.5)*mix(1.,.16,day)*.6;
  refl=.3;spec=1.;
 }else if(mat>13.5&&mat<14.5){
  /* (Town lights 7.332) a face lit from within (a shop's lit sign, dress-fx.ts): it gives its own colour, the night's
     full; by day a lightbox's 300 cd/m2 is a small part of what the sun puts on its paint */
  float day=clamp((level(uAmbLux)-.28)/.72,0.,1.);
  glow=base*mix(.9,.08,day);
 }else if(mat>12.5&&mat<13.5){
  /* standing corn (7.33, gl-world.js cropCanopy): from above, the ears' surface. vMat.y how ripe it is; on the top vUV.x how far in
     from the field's edge (0 at the stalks, 1 a metre and more in). What makes a field of wheat read as one, largest first:
     - the wind going over it (the battle's gust field, GUST_GLSL, the same S.gustAt the grass and the crowns lean by): an
       ear bent over shows its paler side and its stalk, so where a gust is passing the field is lighter, in bands that
       run downwind with the gust; and under any breeze the short waves farmers know (EST 6 to 9 m crest to crest)
       travelling downwind at about the wind's speed at the ears, stronger where the gust is;
     - the drill's passes: the seed went in in strips a drill wide (EST 2.4 m), each a shade from the next, along the rows;
     - the rows, 17 cm apart along x, the ears in a row lit and the shade between them dark;
     - the ears, specks some 8 by 2 cm leaning the way the wind combs them, paler and yellower than the leaf;
     - patches that ripen ahead or stand thinner, metres across.
     Each is faded to what it averages to once it is under a pixel or two, so a far field does not shimmer. From the side
     (the field's edge) it is stalks, a few centimetres apart, dark toward the ground. */
  float ripe=vMat.y,inr=clamp(vUV.x,0.,1.),tv=floor(vMat.z*255.+.5),tall=mod(tv,4.);
  /* (7.147.9 Standing maize) a tall crop near the eye is its plants (ground-life.js drawPlants): there the sheet over the
     leaves and the wall down its edge step aside, each pixel by its own number across the band where the plants thin
     out, so the two hand over without a line. And seen from under it the sheet is not there at all: a field of maize
     has no ceiling, only leaves, and the leaves are the plants'. */
  if(tall>.5){
   if(uCropRing.w>0.){float d=distance(vPos.xy,uCropRing.xy);
    if(d<uCropRing.z||d<uCropRing.w&&fHash(floor(vPos.xy*9.)+floor(vPos.z*9.)*.37)>(d-uCropRing.z)/(uCropRing.w-uCropRing.z))discard;}
   vec3 Vc=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
   if(n.z>.5&&Vc.z<0.)discard;
  }
  if(n.z>.5&&tall>.5){
   /* (7.33) maize (tall 1) and sunflowers (2) from above, the country's tall crops in rows 75 cm apart (v byte 4 more: the rows
      run along y): the leaves a broken mass some 40 cm a blotch, lighter where they face up; the shade down between the
      rows; on maize the tassels, pale spikes at each plant's top (some 19 cm apart in the row) once it has tasselled; on
      sunflowers the heads, a disc 25 cm across on each plant, yellow in flower and brown hung over as they ripen; the
      gust's sheen over it all, less than corn's (big leaves, stiff stalks). Each faded once it is under a pixel or so. */
   vec2 q=vPos.xy;float px=max(max(fwidth(q.x),fwidth(q.y)),1e-5);
   bool ry=tv>3.5;float ac=ry?q.x:q.y,al=ry?q.y:q.x;
   float gf=gustF(q)-1.,lod=1.-smoothstep(.05,.2,px),lod2=1.-smoothstep(.02,.07,px);
   float lf=fNoise(q*2.5+3.)*.6+fNoise(q*6.3+8.)*.4;
   base*=1.+(lf-.5)*.4*lod+.08*(fNoise(q*.07+2.)-.5);
   float row=abs(fract(ac/.75)-.5)*2.;
   base*=mix(1.,.62+.38*(1.-smoothstep(.2,.75,row)),lod);
   vec2 cell=vec2(floor(ac/.75),floor(al/(tall>1.5?.3:.19)));
   vec2 f2=vec2(fract(ac/.75)-.5,fract(al/(tall>1.5?.3:.19))-.5)*vec2(.75,tall>1.5?.3:.19);
   f2+=(vec2(lh(cell+3.),lh(cell+9.))-.5)*vec2(.12,.08);
   if(tall<1.5){
    float tas=(1.-smoothstep(.015,.05,length(f2*vec2(1.,.45))))*step(.25,lh(cell+21.))*smoothstep(.05,.2,ripe+.15);
    base=mix(base,vec3(.78,.72,.48)*(.9+.2*lh(cell+5.)),tas*lod2*.8);
   }else{
    float hd=1.-smoothstep(.11,.15,length(f2));
    vec3 hc=ripe<.35?vec3(.86,.66,.12):vec3(.3,.23,.14);
    base=mix(base,hc*(.85+.3*lh(cell+5.)),hd*step(.15,lh(cell+21.))*mix(.75,1.,lod2));
   }
   base*=1.+.12*gf;
   base*=mix(.74,1.,inr);
   /* (7.147.9 Standing maize) as the plants come out on average from above (their leaves, the shade between them), so the
      sheet past their ring is the same field: their mean measured over the same view, 0.98, 0.89 and 1.03 of this */
   base*=vec3(.98,.89,1.03);
  }else if(n.z>.5){
   vec2 q=vPos.xy;float px=max(max(fwidth(q.x),fwidth(q.y)),1e-5);
   vec2 wd=uGust.w>0.||uGust.z>0.?normalize(uGust.xy+vec2(1e-4,0.)):vec2(1.,0.);vec2 wn=vec2(-wd.y,wd.x);
   float ws=uGust.z,gf=gustF(q)-1.;
   /* the waves: two trains a little across each other, their crests broken along their length */
   float t=uTime,c=ws*.55,a1=dot(q,wd),a2=dot(q,normalize(wd+.35*wn));
   float wv=sin((a1-c*t)*.82+2.*fNoise(q*vec2(.05,.09)))*.6+sin((a2-c*.9*t)*1.17+1.3)*.4;
   float amp=clamp(ws/5.,0.,1.)*(.45+.55*clamp(gf*1.6+.3,0.,1.))*(1.-smoothstep(.25,.9,px));
   float sheen=.2*gf+.1*wv*amp*fNoise(q*.06+vec2(t*.03,0.)+2.)*1.5;
   float drill=(fHash(vec2(floor(q.y/2.4),7.))-.5)*.05;
   /* the lie of the field, tens of metres across (the soil under it, where it stands thinner): a few per cent, and the
      places that ripen ahead a little yellower */
   float ptch=fNoise(q*.035)*.65+fNoise(q*.11+9.)*.35;
   base*=1.+drill+.14*(ptch-.5);
   base=mix(base,base*vec3(1.07,1.03,.86),smoothstep(.55,.8,ptch)*(.2+.8*ripe));
   /* (7.33, the wheat stands) The comb of the field: the ears do not all hang one way. Over a few metres to tens of
      metres they swing about the wind's way (the wind has laid them, the rain has, they grew so), and an ear hung toward
      the sun shows its lit back while one hung away shows its shaded face, so the field is brushed in broad light and
      dark swirls, as velvet is. The map's sun is fixed (gl-world.js SUN: shadows go along +x, so the light comes from
      the -x side, 3.26 rad on the ground). */
   float la=atan(wd.y,wd.x)+(fNoise(q*.03+4.)-.5)*3.4+(fNoise(q*.13+7.)-.5)*1.4;
   float comb=cos(la-3.26);
   base*=1.+.16*comb*(.5+.5*ripe);
   /* The grain: thousands of ears standing, each lit on its top and its sun side with the shade down among the stalks
      between them; seen from above and to one side, every one is drawn out up the picture, because what stands is seen
      from its side. So the cells are stretched five times along the eye's way across the ground (dFdy of the position:
      the way a stalk runs up the picture) and measured in pixels that way (cornGrain). Light ears go toward straw, the
      gaps toward the dark green-brown down in the crop. */
   vec2 ex=dFdx(q),ey=dFdy(q),vd=dot(ey,ey)>1e-12?normalize(ey):vec2(.7071),vn=vec2(-vd.y,vd.x);
   float pa=max(abs(dot(ex,vn)),abs(dot(ey,vn))),pl=max(abs(dot(ex,vd)),abs(dot(ey,vd)));
   float gr=cornGrain(vec2(dot(q,vn),dot(q,vd)*.2),max(pa,pl*.2));
   base=gr>0.?mix(base,base*vec3(1.24,1.16,.9),min(gr*3.,1.)):mix(base,base*vec3(.48,.5,.4),min(-gr*2.,1.));
   /* the ears: two scatters of them (cells 11 and 8 cm), each set anywhere in its cell */
   float lean=atan(wd.y,wd.x)+(fNoise(q*.35+4.)-.5)*1.2,cl=cos(lean),sl=sin(lean),ear=0.;
   for(int k=0;k<2;k++){
    float sz=k==0?9.:12.5;vec2 g=q*sz+float(k)*3.7,cell=floor(g),f=fract(g)-.5;
    vec2 o=(vec2(lh(cell+float(k)*11.),lh(cell.yx+5.+float(k)*7.))-.5)*.5,d=f-o;
    d=vec2(d.x*cl+d.y*sl,-d.x*sl+d.y*cl);
    ear=max(ear,(1.-smoothstep(.55,1.,length(d*vec2(1.9,6.5))))*step(.18,lh(cell+19.)));
   }
   /* among the men the ears near the eye stand up out of this surface as stems of their own (ground-life.js corn), so here
      what is seen between them is the shade down in the crop, and the flat specks give way to them over the first 30 m */
   float pv=dot(uHaze.xyz,uHaze.xyz)>0.?1.-smoothstep(12.,30.,distance(uHaze.xyz,vPos)):0.;
   ear*=1.-pv*.85;
   float row=abs(fract(q.y/.17)-.5)*2.;
   float fine=((.74+.12*(1.-row))+.42*ear)*(1.-.3*pv);
   float lod=smoothstep(.015,.06,px);
   base*=mix(fine,1.,lod);
   base=mix(base,base*vec3(1.1,1.07,.82),ear*(.35+.65*ripe)*(1.-lod));
   /* the wind's light last, over all of it, a little toward straw where it is lightest */
   base*=1.+sheen;base=mix(base,base*vec3(1.06,1.04,.9),clamp(sheen*4.,0.,1.)*(.4+.6*ripe));
   /* at the edge the ears thin, the stalks and the ground between them show: darker for the last half metre */
   base*=mix(.86,1.,inr);
  }else if(tall<.5){
   /* (7.33, the wheat stands) The field's edge from the side: a wall of stalks as high as the battle's corn, the ears a
      band of straw along its top, the stalks under them greener and darker toward the ground, where little light gets
      in; the same grain as the top, stretched four times up the stalks. vUV.x is how far up the wall (0 at the ground,
      1 at the ears), vUV.y the metres. A face turned from the map's sun (from the -x side) is in the corn's own shade. */
   float s=abs(n.x)>.5?vPos.y:vPos.x,hf=clamp(vUV.x,0.,1.);
   float gr=cornGrain(vec2(s,vUV.y*.25),max(fwidth(s),fwidth(vUV.y)*.25));
   float sun=clamp(dot(n.xy,vec2(-.964,-.114))*.5+.5,0.,1.);
   vec3 c=mix(base*vec3(.84,.9,.68)*(.38+.62*smoothstep(0.,.85,hf)),base*vec3(1.12,1.07,.88),smoothstep(.74,.9,hf));
   base=c*(1.+gr*1.5)*(.55+.6*sun);
  }else{
   /* (7.147.9 Standing maize) a tall crop's edge past the plants' ring (ground-life.js drawPlants): not a panel but the
      plants' own outline and leaf, as they are seen from 40 m and more. Each plant of the edge row (19 cm apart) its own
      height, its tassel a narrow spike over it, so the top is ragged and not a ruled line; under it the leaves, strokes
      slanting up and out, lit, with the dark of the crop between them, and the bare stalks over the lowest half metre.
      vUV.y is the metres up. Faded to what it averages to once a plant is under two pixels. */
   float s=abs(n.x)>.5?vPos.y:vPos.x,px=max(max(fwidth(s),fwidth(vUV.y)),1e-5),z=vUV.y,top=z/max(vUV.x,1e-3);
   float col=floor(s/.19),fs=fract(s/.19)-.5,hc=top*(.9+.14*lh(vec2(col,11.)));
   bool spike=abs(fs)<.09+px*2.6&&z<hc+.28*step(2.,top);
   float keep=1.-smoothstep(.04,.16,px);
   if(z>hc&&!spike&&keep>.5)discard;
   vec2 lc=vec2(s/.32,z/.36),cl=floor(lc),fl=fract(lc)-.5;
   float sl=lh(cl+3.)>.5?1.:-1.,dl=abs(fl.y-sl*fl.x*.8-(lh(cl+7.)-.5)*.3);
   float leaf=(1.-smoothstep(.1,.2,dl))*smoothstep(.35,.7,z);
   float stalk=1.-smoothstep(.05,.12,abs(fs));
   float lit=mix(.42+.35*stalk,1.05+.15*lh(cl+9.),leaf);
   base*=mix(lit,.78,1.-keep)*(.55+.45*smoothstep(0.,1.4,z));
  }
  refl=.6;
 }
 float shade=faceShade(n);
 /* cloth takes the light softly round its folds (a wrapped lambert from the same quarter as the faces' fixed shading);
    (Dressed) from the battle's sun where it lights the men (uBodySun, set over the map and in the plain light), so a solid
    head is lit from the side his limbs are */
 if(cloth){float dl=clamp(dot(n,bodySunOn()?uBodySun.xyz:normalize(vec3(.25,.5,.83)))*.6+.42,0.,1.);
  /* (Dressed) by the sun's share too, as a limb is (bodyShade): even at night and in a heat sight's picture */
  if(bodySunOn())dl=mix(.6,dl,clamp(uBodySun.w,0.,1.));
  shade=.52+.48*dl;}
 // Terrain carries its own relief shading in the colour; walls take the fixed face shading.
 if(mat>5.5&&mat<6.5)shade=1.;
 vec3 lit=base*shade;
 /* in the duel's own light (Duel 6.5): the sun and the sky on the face instead; cloth is on a man, lit as his limbs are,
    on the side already turned to the eye above */
 if(uLook.w>0.)lit=cloth?lookBody(base,vPos,n):lookFace(base,vPos,n);
 /* (The face 7.365) WHAT IS ON A MAN THAT IS NOT CLOTH, by the flags' number: 10 gloss (the paint of a flight helmet's shell,
    an eye), 11 a visor's tinted glass (the share of the light it gives back square on, in vMat.y), 12 skin (a soft sheen).
    Each gives back the sun as a highlight (the normalised Blinn-Phong lobe metalLux uses, by its gloss) and what its mirror
    line points at: the sky as it is drawn (the horizon's colour low, toward the sun's bearing or away from it, the
    zenith's overhead) or, under the horizon, a share of the ground's light (a man's own body and his cockpit are what is
    mirrored there, darker than open ground). Both by Schlick's share: f0 square on, rising to all of it at a grazing
    look. So a visor shows the sky in its upper half, a horizon across it and the dark below, as a real one does. */
 /* cloth and a solid head take a man's light at night (bodyLux), as the limbs under them do, not a wall's. (Quarters) Asked
    for before what the face mirrors: it finds out whether the face is under a roof (gDF). */
 vec3 E=cloth?bodyLuxN(vPos,n):sceneLux(vPos,n,spec);
 if(cloth&&(pat>9.5&&pat<12.5||steel)){
  vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
  float f0=steel?max(.04,vMat.y):pat<10.5?.05:pat<11.5?max(.04,vMat.y):.028,gl=steel?stG:pat<10.5?90.:pat<11.5?600.:24.;
  float ke=steel?1.:pat<10.5?.8:pat<11.5?1.:.3;
  float F=f0+(1.-f0)*pow(1.-clamp(dot(n,V),0.,1.),5.);
  vec3 R=reflect(-V,n);
  /* (Cold steel 7.392) where the mirrored sky gives way to the ground: a sharp line in glass and polished steel, blurred
     over the spread of a rougher finish's lobe (about 2/sqrt(polish) of a radian: a satin blade's face, a few degrees off
     upright, gives back the horizon's mix of both, not the one or the other) */
  float hz=steel?clamp(2./sqrt(gl),.04,.4):.05,hzs=smoothstep(-hz,hz*.6,R.z);
  /* and what lies below it: a visor mirrors the man's own body and his cockpit there (0.3 of the ground's light thrown
     back up); a blade held out from him mirrors the open ground itself */
  float gk=steel?1.:.3;
  /* (In his hands 7.370) a visor in a cockpit gives back the cockpit first (the probe: her panel and its displays, the
     HUD, her canopy's bows), and the sky past them; the sun only where none of those is in the way */
  vec4 pm=glassy?probeTrace(vPos,R):vec4(0.);
  if(uLook.w>0.){
   vec3 S=uLookSun.xyz;float vis=dot(n,S)>0.?lookShadow(vPos,n)*cloudSunT(vPos):0.;
   vec3 hor=uLookFx.x>.5?mix(uLookHorA,uLookHorS,.5+.5*dot(R.xy/max(length(R.xy),1e-4),uLookAz.xy)):uLookHor;
   vec3 env=mix(uLookDown*gk,mix(hor,uLookZen,sqrt(clamp(R.z,0.,1.))),hzs);
   /* (Quarters) under a roof it is the room that is mirrored: the open sky by the room's share of the daylight, as a gun's
      sheen has it (gunSheen), and the lamps' light as the room throws it back, about three tenths of it off a grey hall's
      walls, floor and deck (EST). A sword on a hall's floor had shone with the whole sky. */
   if(gDF<.999&&uLookFx.x>.5)env=env*gDF+.3*E*uLookLux;
   env=mix(env,pm.rgb,pm.a);
   vec3 add=(uLookSunCol*(F*pow(max(dot(n,normalize(S+V)),0.),gl)*(gl+8.)/8.*vis*(1.-pm.a))+env*F*ke)*glassTint;
   if(uLookFx.x>.5)gLookAdd+=add;else lit+=add;
  }else{
   vec3 S=bodySunOn()?uBodySun.xyz:normalize(vec3(.25,.5,.83));float sun=bodySunOn()?clamp(uBodySun.w,0.,1.):1.;
   lit+=(vec3(.5*sun*step(0.,dot(n,S))*F*pow(max(dot(n,normalize(S+V)),0.),gl)*(gl+8.)/8.*(1.-pm.a))+mix(mix(uSky*(.25+.2*(gk-.3)/.7),uSky,hzs),pm.rgb,pm.a)*F*ke)*glassTint;
  }
 }
 /* (The hall floor) cloth in pattern 9 is metal (the Lab's harness: its helmet's shell, its carrier's plates): its shine, as the
    suit's limbs have it in SEG_FS */
 if(cloth&&abs(pat-9.)<.5)E+=metalLux(vPos,n,48.);
 /* (Cold steel 7.392) a lamp's highlight on bare steel, as the sun's above (in the film's light it is light of its own: the
    steel scatters too little for the lamp's light on it to show through its colour); a black-coated blade (the flags' 13)
    has the sheen a gun's flat parts have, as 13 gives a gun's round parts in SEG_FS */
 if(steel){vec3 mg=metalLux(vPos,n,stG)*glassTint;if(uLookFx.x>.5&&uLook.w>0.)gLookAdd+=mg*uLookLux;else E+=mg;}
 if(cloth&&abs(pat-13.)<.5)lit+=gunSheen(vPos,n);
 /* (The hall floor) the hall's steel shines as the Lab's suit does: each light mirrored in it in its own colour, an arc's
    violet-white among them */
 if(mat>6.5&&mat<7.5){float ak7=floor(vMat.z*255.+.5);if(ak7>9.5&&ak7<10.5)E+=metalLux(vPos,n,32.);}
 /* (In his hands 7.370) a visor's lens lets his face behind it through, twice through its tint (the light in to his face,
    and back out): a dark lens about 15% each way (2.3% of his face shows), a gold one about 13% (1.7%). The face is drawn
    before it (head-style-toynose.ts pack), so the blend lays the lens over it: what the lens gives back, and T squared of
    the face */
 vec3 oc=haze(finish(lit,E)+glow,vPos);float oa=vColor.a*uAlpha;
 if(glassy){float T2=vMat.y>.3?.017:.023;oc/=1.-T2;oa*=1.-T2;}
 outColor=vec4(oc,oa);
}`;
/* (Already fought 7.407) The structures' distances and no colour (gl-world.ts wallsFirst): their own vertex shader, and
   nothing to work out at a point. Standing corn (material 13) is left out, for points of it are let through (every
   discard in MESH_FS is the corn's), and a distance put down here would hide what shows there. */
const FIRST_FS=`#version 300 es
precision highp float;
flat in vec4 vMat;
void main(){if(abs(vMat.x*255.-13.)<.5)discard;}`;

/* Terrain: the seeded district texture on a height field. The relief tint the 2D renderer
   applied cell by cell — cool on slopes facing one way, pale on the others — is a lambert term
   here, from the same direction. */
const TERRAIN_VS=`#version 300 es
layout(location=0)in vec3 aPos;
layout(location=1)in vec3 aNormal;
layout(location=2)in vec2 aUV;
uniform mat4 uMVP;
/* (the meadow) From a man's eyes the ground under long grass is drawn where the eye meets the grass. A look slanting down
   into grass is put out within 1/k of grass (Beer-Lambert; k the battle's own, sward.js: its hide times its grass's leaf,
   0.575 a metre in a meadow), so it reaches H - sin(slant)/k down into grass H tall and no further: 0.53 m up in 0.7 m
   at 10 m, 0.67 at 50. The ground is drawn at that depth from uMeadowR.x metres out, wholly by uMeadowR.y (the blades nearer stand
   on the ground itself); an eye down in the grass meets its top everywhere. uMeadow: the eye (x, y, z), on; uMeadowR:
   start, full, k. The heights are the battle's (sward.js), as the blades read them (ground-life.js). vRise: how far up. */
uniform highp sampler2D uSward;uniform vec4 uSwardM;
uniform vec4 uMeadow;uniform vec4 uMeadowR;
/* (One sheet) Where the ground is laid in two grids (gl-world.js fineTerrain: a square holding a drain or a road's bed
   drawn at half a metre, the rest at the coarse step), a fine square's border lies on the coarse quad's edge, and so did
   its rise until each vertex took its own: the coarse edge rises in a straight line between its two corners, the fine
   vertices along it by their own grass, and where the grass changes along the edge (a mown verge beside a meadow) the
   two parted by several centimetres, a slit the sky showed through, seen from a man lying in the grass as a pale line
   across it. So where there are fine squares the rise is the coarse grid's everywhere: worked out at the corners of the
   coarse triangle a vertex lies in (their heights from the ground's height picture, gl-world.js groundTex, a node every
   uMeadowC.y texels) and mixed as that triangle mixes them (a b d, a d c), so whatever is drawn along a coarse edge rises
   with it. uMeadowC: the coarse step (m; 0: each vertex by itself, as before), texels a step, the map's width and depth. */
uniform highp sampler2D uMeadowZ;uniform vec4 uMeadowC;
out vec3 vPos;out vec3 vNormal;out vec2 vUV;out float vRise;out float vUnder;
float meadowRise(vec2 q,float z){
 vec2 st=q*uSwardM.y/uSwardM.zw;
 if(st.x<0.||st.y<0.||st.x>=1.||st.y>=1.)return 0.;
 float H=texture(uSward,st).r*2.55,d=distance(q,uMeadow.xy),w=smoothstep(uMeadowR.x,uMeadowR.y,d);
 if(H<=.05||w<=0.)return 0.;
 float e=uMeadow.z-z-H,s=e>0.?e*inversesqrt(d*d+e*e):0.;
 return clamp(H-s/uMeadowR.z,0.,H)*w;
}
void main(){
 vec3 p=aPos;vRise=0.;vUnder=0.;
 if(uMeadow.w>.5){
  vec2 st=p.xy*uSwardM.y/uSwardM.zw;
  if(st.x>=0.&&st.y>=0.&&st.x<1.&&st.y<1.){
   vUnder=texture(uSward,st).r*2.55;
   if(uMeadowC.x>0.){
    float c=uMeadowC.x;int M=int(uMeadowC.y+.5);ivec2 n=(textureSize(uMeadowZ,0)-1)/M;
    ivec2 i=clamp(ivec2(floor(p.xy/c)),ivec2(0),n-1);
    vec2 a=vec2(i)*c,b=min(vec2(i+1)*c,uMeadowC.zw),t=clamp((p.xy-a)/max(b-a,vec2(1e-3)),0.,1.);
    float ra=meadowRise(a,texelFetch(uMeadowZ,i*M,0).r),rb=meadowRise(vec2(b.x,a.y),texelFetch(uMeadowZ,(i+ivec2(1,0))*M,0).r),
     rc=meadowRise(vec2(a.x,b.y),texelFetch(uMeadowZ,(i+ivec2(0,1))*M,0).r),rd=meadowRise(b,texelFetch(uMeadowZ,(i+1)*M,0).r);
    vRise=t.x>=t.y?ra+(rb-ra)*t.x+(rd-rb)*t.y:ra+(rd-rc)*t.x+(rc-ra)*t.y;
   }else vRise=meadowRise(p.xy,p.z);
   p.z+=vRise;
  }
 }
 vPos=p;vNormal=aNormal;vUV=aUV;gl_Position=uMVP*vec4(p,1.);}`;
const TERRAIN_FS=`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vNormal;in vec2 vUV;in float vRise;in float vUnder;
uniform sampler2D uTex;
uniform float uDetail;                   // 1 down among the men: grain in the ground the map never shows
uniform float uGlint;                    // 1 in a film place: snow sparkles (Duel 6.5)
/* (Snow) the snow as it lies (snow.ts sim.snow; gl-world.js snowBind, unit 19): its depth over the map and round it, R8 to
   the field's deepest. uSnowM: the field's corner less half a cell, and one over its size (m) each way; uSnowP: the mean
   depth (m), the deepest (the texture's 1), on; uSnowW: the way the wind drove it (a unit vector on the map) and how far
   it worked it (0 to 1) */
uniform sampler2D uSnowD;uniform vec4 uSnowM;uniform vec4 uSnowP;uniform vec4 uSnowW;
/* (Rock bands) the rock as it stands (gl-world.js rockBind). uRockB: the beds' dip (rise over run, east and south) and the
   height their count starts from, so that z + x dipX + y dipY + c is a point's height up through its beds (war-battle.ts
   sim.rockBeds, from the landform's own beds; level beds elsewhere), and their period; uRockS: on, the slope (rise over
   run) past which ground near rock stands bare, how far its edge wanders (a share of it); uRockF: a band's metres from
   foot to top, its brow's height over its foot (nought where the beds stand as no cliffs), and the metres of height
   under its foot where what has fallen from the face lies and where the slope's rock comes back */
uniform vec4 uRockB;uniform vec4 uRockS;uniform vec4 uRockF;
/* (The country's rock) the rock itself (rock.ts, sim.rock and sim.rockBeds; gl-world.js rockBind). uRockW: the folds, three
   waves each (kx, ky, phase, height): a point's place in its rock is hb = z + x dipX + y dipY + c less each wave's height
   times sin(kx x + ky y + phase). uRockT: the column's sixteen beds, each (its foot over its period's start, its thickness,
   how far it stands out 0 to 1), the place's bed the one of its period; uRockF: the thickest bed standing, the brow's
   share of a bed's thickness (nought where the beds stand as no cliffs), and the debris's metres as before. uRockK: the
   climate: how humid (0 a desert, 1), the warmest month's mean at the battle's nought (C), how wet the rock (lichen,
   moss, running water), a desert's varnish; uRockS.w: the climate's part on. uRockG: the rock's fabric on a face: a set
   of beds' thickness (m of hb), how open its partings, its master joints' spacing (m), its grain; uRockCa, Cb its two
   shades weathered, Cs its stain, Cf its fresh break. */
uniform vec4 uRockW[3];uniform vec4 uRockT[16];uniform vec4 uRockK;uniform vec4 uRockG;uniform vec3 uRockCa;uniform vec3 uRockCb;uniform vec3 uRockCs;uniform vec3 uRockCf;
${TRAIL_GLSL}
/* Pristan 7.10: what the ground is made of (ground-kind.js, the kind in the red channel, nearest, over the map with the
   district texture's UVs; gl-world.js kindTexture), and on (x), its texels across (y) and down (z), and (7.38) the kind
   the ground beyond the map takes (w: the kind its edge mostly is, gl-world.js kindBeyond; 0 none) */
uniform highp sampler2D uKind;
uniform vec4 uKindMap;
/* (Lie of the land) the ploughed and ridged fields (lie.ts): up to eight, each its box (x0, y0, x1, y1) then (its rows run
   along x: 1, the rows' spacing m); uRowsN how many */
uniform vec4 uRows[16];uniform float uRowsN;
/* Living ground (ground-life.js): the leaves lying on the ground by the date, and the wind going over the long grass.
   uLeaves: this autumn's fallen leaves (0 to 1, a share of the ground under a crown they cover), how far they had turned
   when they fell (0 green to 1 brown), last year's leaves lying matted (0 to 1), on. uLeafK: ground-kind.js DETAIL's
   leaves, the share of each kind's ground they lie on. uCanopy: the deciduous crowns over the ground (R8, smooth, the
   district's UVs), leaves lying thickest under them and a little downwind. The gusts (GUST_GLSL) run over the long grass
   as a sheen; uGrassTall: the long grass's height (m) by the date, the sheen growing with it. */
uniform vec4 uLeaves;
uniform float uLeafK[18];
uniform sampler2D uCanopy;
uniform float uGrassTall;
/* (7.37.3) The sward as the ground shows it (swardLook): what the grass blades read (ground-life.js GRASS_VS), the same
   numbers. uSward: the battle's grass heights (sward.js sim.swardGrid, cm), uSwardM: on, cells a metre, cells across,
   down; uGrassK: a kind's grass by the date (blade length m, share of cells with a tuft, stiffness, patchiness); uGrassC:
   green, share of dead stems, lodged, the most the drawing grows on its own (m); uSwardMap: 1/map w, 1/map h, on. */
uniform highp sampler2D uSward;uniform vec4 uSwardM;
uniform vec4 uGrassK[18];uniform vec4 uGrassC;uniform vec4 uSwardMap;
${GUST_GLSL}
${LIGHT_GLSL}
${SWARD_TONE_GLSL}
${OPEN_GLSL}
out vec4 outColor;
float th(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(th(i),th(i+vec2(1,0)),f.x),mix(th(i+vec2(0,1)),th(i+vec2(1,1)),f.x),f.y);}
float kh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/* Roads (gl-world.js roadFrame): the battle's roads as straight pieces (uRoadS: two texels each, (ax, ay, bx, by) and
   (half width, metres along at a, flags, lanes)) and, for each metre near a road, its two nearest pieces (uRoadI: one more
   than each piece's number, two bytes each). uRoadM: on, texels a metre, the battle's year, unused. gRoad: this pixel is
   on a road's own ground (set in main, read by groundKind). */
uniform highp sampler2D uRoadI;uniform highp sampler2D uRoadS;uniform vec4 uRoadM;uniform vec4 uRoadMap;   // 1 / map w, 1 / map h
/* gRoad: this pixel on a road's own ground; gPolish: how far into a wheel track (0 to 1), whose stones the tyres polish */
bool gRoad=false;float gPolish=0.;
/* (The arena 7.189) the pixel's footprint along x and along y in metres, taken in main before any branch (a derivative
   taken where neighbouring pixels branch apart is undefined), for the hall floor's grid */
vec2 gFw=vec2(1.);
/* a line w wide at distance d, by how much of a pixel px across it covers; and a family of lines S apart, each direction
   by its own footprint and faded out as that footprint nears the spacing (a pixel across many lines can only show their
   average: seen at a grazing angle the yard's floor streaked) */
float arLine(float d,float w,float px){px=max(px,1e-4);return clamp((w*.5+px*.5-d)/px,0.,1.)*min(1.,w/px);}
float arGrid(vec2 p,float S,float w,vec2 fw){vec2 d=abs(fract(p/S+.5)-.5)*S;
 return max(arLine(d.x,w,fw.x)*(1.-smoothstep(S*.12,S*.35,fw.x)),arLine(d.y,w,fw.y)*(1.-smoothstep(S*.12,S*.35,fw.y)));}
int roadPiece(vec4 t,int o){return int(t[o]*255.+.5)+256*int(t[o+1]*255.+.5)-1;}
/* where p lies on the nearer of its two pieces: across (m from the centre line, signed), along (m), and the piece's
   (half width, along at its start, flags, lanes); false off every road. The nearer is the one p is less far out of. */
/* (The roads' network) gJunction: this pixel is on the carriageways of two roads at once (a junction's mouth: the two
   pieces not the neighbours of one road's bend), where neither road's painted lines run and neither edge frays */
float gJunction=0.;
bool roadAt(vec2 p,out float across,out float along,out vec4 info,out vec2 side){
 ivec2 c=ivec2(floor(p*uRoadM.y)),sz=textureSize(uRoadI,0);
 if(c.x<0||c.y<0||c.x>=sz.x||c.y>=sz.y)return false;
 vec4 t=texelFetch(uRoadI,c,0);int W=textureSize(uRoadS,0).x;float best=1e9,second=1e9;bool ok=false;int bi=-1,si=-1;
 for(int k=0;k<2;k++){int i=roadPiece(t,2*k);if(i<0)continue;
  vec4 g=texelFetch(uRoadS,ivec2((2*i)%W,(2*i)/W),0),h=texelFetch(uRoadS,ivec2((2*i+1)%W,(2*i+1)/W),0);
  vec2 d=g.zw-g.xy;float L=max(length(d),1e-4);vec2 u=d/L,q=p-g.xy;float tt=dot(q,u),ex=distance(p,g.xy+u*clamp(tt,0.,L))-h.x;
  if(ex<best){second=best;si=bi;best=ex;bi=i;ok=true;side=vec2(-u.y,u.x);across=dot(q,side);along=h.y+tt;info=h;}
  else if(ex<second){second=ex;si=i;}}
 gJunction=ok&&si>=0&&abs(si-bi)>1?1.-smoothstep(-.3,.15,second):0.;
 return ok;
}
/* Roads: a road as its traffic, its weather and its years have left it (EST throughout: as such roads are). Its lanes,
   two on a carriageway of 5.4 m or more, else one down its middle; in each the wheels' two tracks 1.6 m apart (a car's
   track 1.4 to 1.6 m, a lorry's 1.8 to 2), worn smooth and a little paler, and the oil dropped between them; patches of
   newer tar over old holes; the edge broken back into the verge where wheels have run off it (not by a kerb); on a made
   road of tar or concrete, the lines of its year (a centre line from 1955, edge lines from 1975 on a road of 6.4 m and
   more), worn where wheels cross them. A gravel road's stones are thrown out of the wheel tracks into ridges. A track is
   two bare ruts with grass on the hump between and either side. After rain, water lies where the crown sheds it, at the
   edges, and in a track's ruts. */
/* in a lane: how far into a wheel track (two, 1.6 m apart about the lane's middle), and the oil line between them */
vec2 roadWear(float a,float s,vec4 info){float hw=info.x,lanes=info.w,lc=lanes>1.5?sign(a)*hw*.5:0.,la=a-lc;
 return vec2(exp(-pow((abs(la)-.8)/.24,2.)),exp(-pow(la/.2,2.))*smoothstep(.35,.6,tn(vec2(s*.7,lc*3.+1.))));}
vec3 roadWater(vec3 c,float w){gSlick=max(gSlick,min(w,1.));vec3 E=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;float fr=.05+.8*pow(1.-clamp(E.z,0.,1.),5.);return mix(c,mix(c*.58,uSky*.85,fr),w);}
/* (The motorway) A motorway's carriageways in their lanes (motorway.ts: the cross-section, MW's numbers, kept here as
   constants): the central reserve's hard strip each side of its barrier, three lanes of 3.65 m each way, the hard
   shoulder. Paved in concrete laid in slabs: a joint across each lane every 4.5 m (staggered lane to lane, as the paver's
   bays were poured), the lanes' own joints along their lines; the tyres' rubber darkening two wheel paths in each lane
   and polishing them; the shoulder unworn and a little darker. Its lines (EST, as motorways are marked): the edges solid
   white, the one by the shoulder ribbed (a rumble, raised every half metre: the drawing shows its ribs), the lanes
   broken, 3 m in 12. After rain the water lies along the shoulder's edge and in the wheel paths. */
vec3 roadSnow(vec3 c,float a,float s,vec4 info,float hw,float aa,float mid);
vec3 motorwayLook(int k,vec3 c,vec2 p,float px,float a,float s,vec4 info,float mid){
 float RES=1.55,STRIP=1.,LANE=3.65;
 float hw=info.x,lanes=info.w,aa=abs(a),c0=RES+STRIP,c1=c0+lanes*LANE;
 vec3 conc=vec3(.63,.62,.59)*(.96+.05*tn(p*.35)+.035*tn(p*6.1));
 c=mix(conc,c,.12);
 float li=floor((aa-c0)/LANE),la=aa-(c0+(li+.5)*LANE);
 bool inLane=aa>c0&&aa<c1;
 if(aa>c0-.2){float js=4.5,f=fract((s+(inLane?li*1.3:.7))/js)*js,d=min(f,js-f);c*=1.-.24*(1.-smoothstep(.01,.01+px*.5,d))*(1.-smoothstep(.02,.08,px));}
 if(inLane){c*=1.-.11*exp(-pow((abs(la)-.9)/.3,2.))*mid;c=mix(c,c*.9+vec3(.025),exp(-pow(la/.22,2.))*smoothstep(.4,.6,tn(vec2(s*.5,li*3.)))*.35*mid);}
 if(aa>c1)c*=.95;
 if(aa<RES)c*=.9;
 float show=.85*(1.-smoothstep(.08,.3,px));vec3 paint=vec3(.9,.9,.86);
 c=mix(c,paint,(1.-smoothstep(.1,.1+px,abs(aa-(c0-.12))))*show);
 c=mix(c,paint*(.82+.18*step(.5,fract(s/.5))),(1.-smoothstep(.1,.1+px,abs(aa-(c1+.12))))*show);
 for(float i=1.;i<4.;i++){if(i>=lanes)break;c=mix(c,paint,(1.-smoothstep(.07,.07+px,abs(aa-(c0+i*LANE))))*step(fract(s/12.),.25)*show);}
 if(uWet>.2)c=roadWater(c,(smoothstep(c1-.4,c1+.4,aa)*(1.-smoothstep(hw-.2,hw,aa))+.45*exp(-pow((abs(la)-.9)/.3,2.))*(inLane?1.:0.))*mid*.8*uWet);
 return roadSnow(c,a,s,info,hw,aa,mid);
}
vec3 roadLook(int k,vec3 c,vec2 p,float px,float a,float s,vec4 info,vec2 side){
 float hw=info.x,fl=info.z,lanes=info.w,aa=abs(a);
 /* (The motorway) flags 16 a motorway, 32 a slip road (one way, one lane, an edge line each side) */
 if(mod(floor(fl/16.),2.)>.5)return motorwayLook(k,c,p,px,a,s,info,1.-smoothstep(.12,.5,px));
 bool slip=mod(floor(fl/32.),2.)>.5;
 bool track=mod(fl,2.)>.5,street=mod(floor(fl/4.),2.)>.5,circuit=mod(floor(fl/8.),2.)>.5;
 float mid=1.-smoothstep(.12,.5,px);
 vec3 grass=mix(vec3(.55,.5,.3),vec3(.33,.42,.18),uGrassC.x);
 if(track){
  float rut=exp(-pow((aa-.8)/.2,2.)),g=clamp((1.-smoothstep(.3,.5,aa))+smoothstep(1.05,1.3,aa),0.,1.);
  vec3 o=mix(c,grass*(.85+.3*tn(p*3.1)),g*.85*mid);
  c=mix(o,c*(.82+.1*tn(vec2(s*2.,a*6.))),rut);
  if(uWet>.2)c=roadWater(c,rut*smoothstep(.5,.62,tn(vec2(s*.25,sign(a)*5.)))*mid*.85*uWet);
  return c;
 }
 float lc=lanes>1.5?sign(a)*hw*.5:0.,la=a-lc;
 vec2 wo=roadWear(a,s,info);float wb=wo.x;
 if(k==6){
  c*=1.-.12*wb*mid;
  c*=1.+.06*exp(-pow(la/.3,2.))*mid;
 }else if(k==9){
  /* (The roads' network) an unmade road: the wheels have pressed their tracks into ruts, darker and damp, and thrown the
     loose earth up between and beside them, paler and dry; a road of one lane keeps a ridge between its ruts where a few
     blades hold on; after rain its ruts hold water in their low lengths (EST, as such roads are) */
  float rut=wb,ridge=lanes<1.5?exp(-pow(la/.35,2.)):0.;
  c*=(1.-.2*rut*mid)*(1.+.08*(1.-rut)*mid);
  c=mix(c,mix(c,vec3(.36,.42,.2),.45),ridge*smoothstep(.45,.7,tn(vec2(s*.8,la*4.)))*mid*.7);
  if(uWet>.1)c=roadWater(c,rut*smoothstep(.48,.62,tn(vec2(s*.21,sign(a)*4.+lc)))*mid*.9*clamp(uWet,0.,1.));
 }else{
  /* (The roads' network) tar is tar: a made road of asphalt in its own dark grey, the biome's dust on it a third (the
     summer steppe's road colour drew a farm country's tarred roads the pale sand of a track) */
  if(k==1)c=mix(vec3(.37,.37,.355),c,.35);
  c*=(1.+.1*wb*mid)*(1.-.2*wo.y*mid);
  if(k==1){float cell=floor(s/7.),h=kh(vec2(cell,lc+3.));
   if(h<.22){float s0=cell*7.+kh(vec2(cell,9.))*3.,L=1.2+kh(vec2(cell,4.))*3.,e0=px+.01;
    float inS=smoothstep(s0,s0+e0,s)*(1.-smoothstep(s0+L,s0+L+e0,s)),inA=1.-smoothstep(hw*.5-.2,hw*.5-.2+e0,abs(la));
    c=mix(c,c*.8,inS*inA*mid);}}
 }
 if(!street&&gJunction<.5){
  float e=hw-.06-.16*tn(vec2(s*.9,sign(a)*7.3))-.08*tn(vec2(s*4.1,sign(a)*2.));
  if(aa>e){vec3 verge=texture(uTex,(p+side*sign(a)*(hw+.8-aa))*uRoadMap.xy).rgb;
   c=mix(c,mix(c*1.08,verge,.6+.3*tn(p*7.)),smoothstep(e,e+.1+px,aa));}
 }
 if(!circuit&&(k==1||k==2)){
  float y=uRoadM.z,wear=1.-.45*wb,show=.8*(1.-smoothstep(.08,.3,px))*(1.-gJunction);vec3 paint=vec3(.86,.86,.82);
  if(y>=1955.&&lanes>1.5)c=mix(c,paint,step(fract(s/12.),.25)*(1.-smoothstep(.05,.05+px,abs(a)))*wear*show);
  /* (The roads' network) edge lines on a road of the country, not on a kerbed street */
  if((y>=1975.&&hw>=3.2||slip)&&!street)c=mix(c,paint,(1.-smoothstep(.05,.05+px,abs(aa-(hw-.35))))*wear*show*.9);
 }
 if(uWet>.2)c=roadWater(c,smoothstep(hw-.45,hw-.15,aa)*smoothstep(.45,.6,tn(vec2(s*.3,sign(a)*3.)))*mid*.8*uWet);
 /* (Snow) a made road where snow lies (snow.ts): ploughed to a crust of packed snow over its paint; the wheels wear their
    tracks through it to the road's own surface glazed with ice, which takes the sky as a wet road does (roadWater: ice's
    reflection is near water's); the plough's loose snow lies along the edges under the banks, which are the ground's
    (snow.ts). The tracks where the road's wear puts them (roadWear), the crust patchy along the road. */
 return roadSnow(c,a,s,info,hw,aa,mid);
}
/* (Snow) a made road where snow lies (snow.ts): its crust over the paint, its wheel tracks worn through to ice */
vec3 roadSnow(vec3 c,float a,float s,vec4 info,float hw,float aa,float mid){
 if(uSnowP.z>.5){
  float wheel=smoothstep(.2,.7,roadWear(a,s,info).x);
  float crust=clamp((1.-.8*wheel)*(.72+.35*tn(vec2(s*.12,a*1.1)))+smoothstep(hw-1.,hw-.15,aa),0.,1.);
  vec3 packed=vec3(.82,.83,.85)*(.9+.12*tn(vec2(s*.6,a*2.7)))*(1.-.12*tn(vec2(s*3.1,a*9.))*mid);
  c=mix(c*.85,packed,crust);
  c=roadWater(c,wheel*(1.-crust)*.75*mid);
 }
 return c;
}
/* a grid's joint: how far p is from the nearest line of a grid of size g (a slab's, a flag's, a sett's) */
float joint(vec2 p,vec2 g){vec2 f=fract(p/g)*g;return min(min(f.x,g.x-f.x),min(f.y,g.y-f.y));}
/* The ground at real scale by what it is (EST, as such ground is in the Line's towns): the painted colour times a
   pattern, faded by how many metres a pixel holds, so the map sees a tone and the eye the joints and the grain. The
   litter, the leaves, the puddles, the cracks and the stains are these patterns, never geometry. */
/* (Rock bands) scree: the rock broken off a crag and lying under it, stones a hand to a forearm across, each its own grey
   or buff, the shade between them (EST) */
vec3 scree(vec2 p,float px){
 float near=1.-smoothstep(.02,.12,px),mid=1.-smoothstep(.1,.5,px);
 vec2 q=p*2.6+vec2(tn(p*1.3),tn(p*1.3+5.))*.8,ci=floor(q),f=fract(q);
 float r=length(f-.5-(vec2(kh(ci+1.7),kh(ci+3.1))-.5)*.4);
 vec3 c=mix(mix(uRockCa,uRockCf,.2)*.95,mix(uRockCb,uRockCf,.45)*.98,kh(ci))*(.86+.22*tn(p*.15));
 c*=1.-.35*smoothstep(.3,.48,r)*mid;
 return c*(1.+(kh(floor(p*14.))-.5)*.2*near);
}
vec3 groundKind(int k,vec3 c,vec2 p,float px){
 float near=1.-smoothstep(.02,.09,px),mid=1.-smoothstep(.15,.6,px);
 float big=tn(p*.07);
 if(k==21)return scree(p,px);   // (Rock bands) a look, not a kind the ground's picture holds: what lies under a crag
 if(k==20){   // (Crags 7.276) bare rock: its beds' grey, broad stains, joints a metre or two apart, lichen in patches (EST)
  vec3 r=vec3(.46,.45,.42)*(.8+.32*big)*(.9+.14*tn(p*.9));
  float j=abs(tn(p*.55+vec2(big*3.))-.5);
  r*=1.-.35*(1.-smoothstep(0.,.035,j))*mid;
  r=mix(r,vec3(.52,.53,.36),smoothstep(.62,.8,tn(p*.21+17.))*.35);
  return r*(1.+(kh(floor(p*12.))-.5)*.12*near);}
 if(k==18||k==19){   // (The arena 7.189) a training hall's sealed floor (18) and a yard's concrete pad (19): two scales of
  // mottle and the painted grid, a fine metre line, a bolder one every 5 m, an amber one every 25 m (EST)
  vec3 f=k==18?vec3(.231,.247,.263):vec3(.357,.373,.38);
  vec3 s=f*(.94+.05*tn(p*.31)+.03*tn(p*2.7)*near);
  s=mix(s,f*1.34+.015,arGrid(p,1.,.014,gFw)*.6);
  /* (The hall floor) under the courts' floor the Lab's earthing grid: its conductors are copper tape laid flush every 5 m
     (EST 50 x 3 mm), where the 5 m line was painted; the yard's pad keeps its painted line */
  if(k==18)s=mix(s,vec3(.6,.35,.19)*(.82+.3*tn(p*2.3)),arGrid(p,5.,.05,gFw)*.92);
  else s=mix(s,f*1.62+.03,arGrid(p,5.,.035,gFw)*.85);
  return mix(s,vec3(.74,.62,.3),arGrid(p,25.,.07,gFw)*.9);}
 if(k==1){   // asphalt: the aggregate, tar-sealed cracks, oil and wear in the wheel tracks
  /* the sealed cracks: where a slow noise crosses its middle, a line about 3 cm wide by the metres to it (the noise's
     distance from its middle over its slope), so it is as thin where the noise lies flat as where it is steep (by the
     noise alone it was a black snake a hand and more wide in the street); a shade darker than the road, in a few
     patches of it, and gone before it is narrower than a pixel */
  /* (the look's second pass) the line wanders a hand either way over a metre and is broken into lengths of a few metres
     with sound road between them: one smooth curve tens of metres long read as a black snake drawn on the car park */
  float g=mix(tn(p*34.)*.6+tn(p*91.+3.)*.4,.5,.65*gPolish);vec2 q=p*.22+(vec2(tn(p*1.9),tn(p*1.9+9.))-.5)*.07;float v=tn(q)-.5;
  vec2 dv=vec2(tn(q+vec2(.01,0.))-.5-v,tn(q+vec2(0.,.01))-.5-v)*22.;
  float d=abs(v)/max(length(dv),.05);
  float cr=(1.-smoothstep(.015,.015+px,d))*step(.64,tn(p*.05+3.))*step(.52,tn(p*.38+17.))*(1.-smoothstep(.025,.07,px));
  return c*(.93+.12*big)*(1.+(g-.5)*.16*near)*(1.-.16*cr)*(gRoad?1.:1.-.18*smoothstep(.62,.8,tn(p*.11+7.)));}
 if(k==2||k==3){   // concrete slabs, 5 m or the airfield's 7.5 m, each its own pour, the joints sealed with tar
  vec2 g=k==2?vec2(5.):vec2(7.5);vec2 cell=floor(p/g);float j=joint(p,g);
  vec3 s=c*(.92+.14*kh(cell+float(k)));s*=1.+(kh(floor(p*18.))-.5)*.08*near;
  return mix(s,c*.55,(1.-smoothstep(.03,.07,j))*(1.-smoothstep(.04,.2,px)));}
 if(k==4){   // setts: small stones, each its own, dark sand in the joints
  vec2 g=vec2(.16,.12);vec2 q=p/g;q.x+=mod(floor(q.y),2.)*.5;vec2 cell=floor(q),f=fract(q);
  float e=min(min(f.x,1.-f.x)*g.x,min(f.y,1.-f.y)*g.y);
  vec3 s=c*(.85+.25*kh(cell))*(.92+.1*smoothstep(0.,.04,e));
  return mix(mix(s,c*.6,1.-smoothstep(.006,.016,e)),c*.88,smoothstep(.01,.04,px));}
 if(k==5){   // paving flags, 60 cm, a few cracked
  /* (The roads' network) a flag is concrete or stone, in its own pale grey, the biome's dust on it a little */
  c=mix(vec3(.6,.6,.575),c,.4);
  vec2 g=vec2(.6);float j=joint(p,g);vec3 s=c*(.94+.1*kh(floor(p/g)));
  return mix(mix(s,c*.72,1.-smoothstep(.006,.018,j)),c*.95,smoothstep(.01,.05,px));}
 if(k==6||k==12){   // gravel, and the railway's coarser ballast
  float sc=k==6?55.:28.;float g=kh(floor(p*sc));return c*(.92+.1*big)*(1.+(g-.5)*(k==6?.3:.45)*(1.-smoothstep(.01,.05,px)));}
 if(k==7){   // cut grass: the mower's stripes, the grain of the blades
  float st=step(.5,fract((p.x+p.y*.15)/3.));return c*(.95+.06*st*mid)*(1.+(kh(floor(p*40.))-.5)*.14*near)*(.94+.1*big);}
 if(k==8||k==17){   // meadow, and reeds over wet ground: tussocks, paler stems, the dark between
  float t=tn(p*1.3),s=kh(floor(p*vec2(30.,k==17?6.:30.)));
  return c*(.84+.24*t*mid)*(1.+(s-.5)*.22*near)*(.92+.12*big);}
 if(k==9){   // bare earth and mud: trodden, the ruts and the low spots holding water
  /* the wet spots a metre or three across, only where the slow noise says the ground lies low, more of them in wet
     weather, and faded to the ground's tone before they are a few pixels wide: laid at 2.5 m everywhere at full
     strength they read from above as a camouflage of black blots over the whole town */
  float low=smoothstep(.55,.65,tn(p*.03+11.));
  float r=smoothstep(.8-.08*uWet,.85-.08*uWet,tn(p*.7+5.))*low*mid;
  /* (the look's second pass) a wet spot is water: dark looked down into, the sky in it looked along (Fresnel, as the
     glass has it), so from a man's eye it reads as a puddle and not as a stain on the ground */
  vec3 E=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;float fr=.05+.8*pow(1.-clamp(E.z,0.,1.),5.);
  vec3 dry=c*(.9+.14*mix(.5,tn(p*.9),mid)+.05*big)*(1.+(kh(floor(p*25.))-.5)*.12*near);
  return mix(dry,mix(c*.62,uSky*.85,fr),r*.85);}
 if(k==10){   // ploughland: furrows 30 cm apart
  /* (Lie of the land) along the field's own rows (lie.ts: its long side), roots' ridges 0.8 m apart: uRows, a field's box
     then (rows along x, the rows' spacing) */
  float across=p.x,wave=.3;
  for(int i=0;i<8;i++){if(float(i)>=uRowsN)break;vec4 b=uRows[2*i];if(p.x>=b.x&&p.x<=b.z&&p.y>=b.y&&p.y<=b.w){vec4 r=uRows[2*i+1];if(r.x>.5)across=p.y;wave=r.y;break;}}
  float f=sin(across/wave*6.2832+tn(p*.05)*6.);return c*(.9+.14*f*(1.-smoothstep(.04,.12,px)))*(.92+.1*big);}
 if(k==11){   // quay stone: granite setts a metre and more, worn
  vec2 g=vec2(1.2,.6);vec2 q=p/g;q.x+=mod(floor(q.y),2.)*.5;vec2 cell=floor(q),f=fract(q);
  float e=min(min(f.x,1.-f.x)*g.x,min(f.y,1.-f.y)*g.y);vec3 s=c*(.88+.18*kh(cell))*(1.+(kh(floor(p*20.))-.5)*.1*near);
  return mix(mix(s,c*.6,1.-smoothstep(.01,.03,e)),c*.93,smoothstep(.02,.1,px));}
 if(k==13){   // sand, rippled by the water
  return c*(.95+.06*sin(p.y*7.+tn(p*.3)*5.)*near)*(.95+.08*big);}
 if(k==14){   // a timber deck on the ground: planks
  float f=fract(p.y/.15);return mix(c*(.9+.14*kh(vec2(floor(p.y/.15),floor(p.x/4.))))*(f<.08?.7:1.),c*.92,smoothstep(.01,.04,px));}
 if(k==15){   // the forest floor: litter of leaves and needles
  return c*(.82+.22*tn(p*2.1))*(1.+(kh(floor(p*20.))-.5)*.2*near);}
 if(k==16){   // snow over the ground: soft, drifted
  return mix(c,vec3(.93,.95,.97),.6)*(.96+.05*tn(p*.3));}
 return c;
}
/* The leaves on the ground: one leaf to a cell of 9 cm where the hash falls under the share lying there (a birch leaf is
   4-6 cm, an oak's 8-12: EST), each turned its own way, this year's coloured by how far it had turned, last year's dark
   and matted; thicker under the crowns and in drifts; seen from far off, the colour they give the ground by their share. */
vec3 leafLitter(int k,vec3 c,vec2 p,float px,vec2 uv){
 if(k>17)return c;   // (The arena 7.189) the hall's floors: nothing lies on them, and the table stops at 17
 float share=uLeafK[k];
 if(share<=0.&&k!=8&&k!=7)return c;
 float can=texture(uCanopy,uv).r;
 /* under a crown the leaves fall on whatever ground is there; away from one they lie where the wind leaves them, by the
    kind's share (along kerbs and walls, in the wood's litter) */
 float fresh=uLeaves.x*(.9*can+.35*share),old=uLeaves.z*(.7*can+.3*share);
 float amt=(fresh+old)*(.45+.9*smoothstep(.25,.75,tn(p*.35+31.)));
 if(amt<.004)return c;
 amt=min(amt,.95);
 /* each leaf somewhere in its cell, not at its middle (in rows they read as a lattice a few metres off) */
 vec2 q=p/.09,cell=floor(q),f=fract(q)-.5-(vec2(kh(cell+41.),kh(cell+43.))-.5)*.4;
 float h=kh(cell+71.),h2=kh(cell+13.),h3=kh(cell+5.);
 float a=h2*6.2832,ca=cos(a),sa=sin(a);vec2 r=vec2(ca*f.x+sa*f.y,-sa*f.x+ca*f.y);
 float e=length(r/(vec2(.3,.18)*(.8+.4*h3)));
 float cover=step(h,amt)*(1.-smoothstep(.8,1.,e))*(1.-smoothstep(.012,.035,px));
 vec3 g=vec3(.4,.45,.18),y=vec3(.8,.64,.17),o=vec3(.74,.4,.13),b=vec3(.46,.31,.15),m=vec3(.27,.2,.13);
 float t=clamp(uLeaves.y+(h3-.5)*.6,0.,1.);
 vec3 lc=t<.33?mix(g,y,t*3.):t<.66?mix(y,o,(t-.33)*3.):mix(o,b,(t-.66)*3.);
 if(kh(cell+29.)<old/(fresh+old+1e-4))lc=m*(.8+.4*h2);
 /* nearer, the leaf itself; further, the ground taking their colour by the share of it they cover (an ellipse fills
    about a sixth of its cell) */
 vec3 avg=mix(mix(y,o,clamp(uLeaves.y*1.5-.2,0.,1.)),m,old/(fresh+old+1e-4));
 c=mix(c,avg,amt*.17*smoothstep(.008,.035,px));
 return mix(c,lc*(.85+.3*h2),cover);
}
/* ---- (7.37.3) THE SWARD FROM ABOVE --------------------------------------------------------------------------------------

   The blades are drawn near the eye and on the map pulled close; further out, and from the map at the height the battle
   is usually watched from, the ground showed a meadow as a flat tint, the same as a lawn. The grass is the battle's
   (sward.js, half-metre cells), so the ground draws what that grass is from there: how high it stands, how thick, in what.

   HEIGHT AND COVER   The height the grass stands to and the share of the ground its tufts cover, as GRASS_VS reads them:
                      the battle's grass where it has it, else the kind's by the date (the drawing's own no higher than
                      25 cm), patchy by the same noise. standAt below.
   TUSSOCKS           Long grass grows in tussocks, and its top is a rough surface: a canopy as high as the grass, lifted
                      and sunk a third of that over two scales (1.1 m and 40 cm), lit on the side toward the map's sun
                      (shadows fall along (0.964, 0.114) a metre of height: the sun 46 degrees up) and dark on the other.
                      Its slope over a pixel's step, so a tussock smaller than a few pixels goes to its plain mean.
   GAPS               Where the tufts cover less of the ground, the earth shows between them in the shade of the stems.
   THE STEMS' WALL    Where tall grass stands between a patch of lower ground and the eye (a meadow's edge on a road, a
                      path trodden through it), the eye's ray from that ground meets the side of the grass before it
                      climbs over it: that pixel shows stems, dark at the foot. Three steps along the ray, up to 1.6 m.
   ITS SHADOW         ...and on the side away from the sun the grass's shadow on that ground: three steps toward the sun.

   Faded by the pixel's size where it would be finer than a pixel. Drawing only: the battle reads its own grass. */
const vec2 SWARD_SUN=vec2(.9931,.1174);   // the way a shadow falls (gl-world.js SUN), unit; its length .971 m a metre up
int kindAt(vec2 q){vec2 uv=q*uSwardMap.xy;if(uv.x<0.||uv.y<0.||uv.x>=1.||uv.y>=1.)return 0;
 return int(texelFetch(uKind,ivec2(uv*uKindMap.yz),0).r*255.+.5)&127;}
float standAt(vec2 q,int k,out float cover){
 /* (The arena 7.189) the table has the first eighteen kinds; past it (a hall's floors) no grass grows: clamped, kind 18
    was read as 17, reeds, and the hall's floor grew a reed bed */
 cover=0.;vec4 K=k>17?vec4(0.):uGrassK[min(k,17)];
 if(k<=0||K.x<=0.)return 0.;
 float hb=0.;
 /* the battle's cells read smoothly between their middles (the picture is filtered), so an edge of its grass is not
    drawn in steps of half a metre */
 if(uSwardM.x>.5){vec2 sc=q*uSwardM.y;if(sc.x>=0.&&sc.y>=0.&&sc.x<uSwardM.z&&sc.y<uSwardM.w)hb=texture(uSward,sc/uSwardM.zw).r*2.55;}
 float tu=mix(1.,smoothstep(.28,.72,tn(q*.55+3.7)),K.w);
 float stand=1.-.55*uGrassC.z*(1.-K.z);
 cover=K.y*(hb>0.?1.:mix(.25,1.,tu));
 return hb>0.?hb:min(K.x,uGrassC.w/stand)*(.55+.45*tu)*stand;
}
float standAt(vec2 q){float cv;return standAt(q,kindAt(q),cv);}
/* the canopy's top, relative to the grass's height: two scales of tussock, the finer faded by the pixel */
float tussock(vec2 q,float px){return (tn(q*.9+11.)-.5)+(tn(q*2.5+5.)-.5)*.55*(1.-smoothstep(.1,.25,px));}
vec3 swardLook(int k,vec3 c,vec2 p,float px){
 float cov,h=standAt(p,k,cov);
 vec3 E=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
 /* the edges: lower ground beside taller grass */
 if(h<.3&&uGrassTall>.12){
  float le=max(length(E.xy),1e-3),tanE=E.z/le;vec2 v=E.xy/le;
  float reach=min(1.6,.9/max(tanE,.25)),wall=0.,wz=0.,wh=1.,shade=0.;
  for(int i=1;i<=3;i++){
   float d=reach*float(i)/3.;
   float Hq=standAt(p+v*d),over=Hq-h-d*tanE;
   if(over>0.&&wall<.5){wall=smoothstep(0.,.06,over);wz=h+d*tanE;wh=Hq;}
   float ds=float(i)/3.;
   float Hs=standAt(p-SWARD_SUN*ds);
   shade=max(shade,smoothstep(0.,.08,Hs-h-ds/.971));
  }
  /* the wall a pixel wide or more; the stems straw-green, dark at the foot where the grass shades them */
  wall*=smoothstep(.0,.6,reach/max(px,1e-3)*.5);
  vec3 stem=mix(vec3(.30,.36,.18),vec3(.62,.56,.36),.6-.6*uGrassC.x)*mix(.45,1.,clamp(wz/max(wh,.05),0.,1.));
  c=mix(c,mix(stem,c,.25),wall);
  c*=1.-.28*shade*(1.-wall);
 }
 if(h<.02)return c;
 /* how much there is to see in this grass: none in a lawn, all of it in a meadow */
 float amp=smoothstep(.04,.45,h);
 /* the tussocks, lit toward the sun (the sun is opposite the way a shadow falls) */
 float e=max(px,.06);
 float t0=tussock(p,px),tx=tussock(p+vec2(e,0.),px),ty=tussock(p+vec2(0.,e),px);
 vec2 g=vec2(tx-t0,ty-t0)/e*h*.35;
 float lit=clamp(1.+dot(g,-SWARD_SUN)*.6,.65,1.3);
 float far=1.-smoothstep(.6,2.5,px);   // past a few metres a pixel, the tussocks too are a tone
 c*=mix(1.,lit*(1.+.1*t0),amp*far);
 /* the grain: tufts 30 cm across, drawn out down the wind they lean in; a straw tuft here and there by the date */
 float fine=1.-smoothstep(.05,.16,px);
 vec2 wd=uGust.z>.05?uGust.xy:vec2(.7071);
 vec2 r=vec2(dot(p,wd),dot(p,vec2(-wd.y,wd.x)));
 float gr=tn(r*vec2(2.2,5.5)+17.);
 c*=1.+(gr-.5)*.34*amp*fine;
 /* a tuft a cell of 30 cm, round, somewhere in its cell */
 vec2 tc=floor(p/.3),tf=fract(p/.3)-.5-(vec2(kh(tc+1.3),kh(tc+2.9))-.5)*.3;
 float blob=1.-smoothstep(.22,.42,length(tf));
 float straw=step(kh(tc+3.7),uGrassC.y*.8)*blob;
 c=mix(c,c*vec3(1.14,1.06,.82),straw*amp*fine*.6+uGrassC.y*.2*amp*(1.-fine));
 /* the gaps: the earth between the tufts, in the stems' shade; a tuft's room near, their share of the ground far */
 vec3 soil=mix(vec3(.30,.25,.18),c*.55,.4);
 float gap=step(cov,kh(tc+9.1))*blob*fine+(1.-cov)*.6*(1.-fine);
 /* (Green) ...seen from above: looked along the ground, the blades between stand in front of the earth and hide it (a
    tuft of h over its gap's width w hides it when the eye is lower than h/w over the ground, so it is gone by a few
    degrees), where a sheet of brown blots read through the grass to the horizon */
 gap*=1.-.85*pow(1.-clamp(E.z,0.,1.),2.);
 c=mix(c,soil,gap*.45*smoothstep(.04,.2,h));
 /* (Green) a meadow's wildflowers from above, as its far canopy has them (the date's season, a hay meadow's count) */
 if(k==8){float fl=smoothstep(.3,.55,uGrassC.x)*.1*amp;
  if(fl>0.){vec2 fc=floor(p*7.);float pick=kh(fc+5.3),rr=length(fract(p*7.)-.5-(vec2(kh(fc+2.1),kh(fc+3.9))-.5)*.5);
   vec3 fcol=pick<.58?vec3(.93,.92,.86):pick<.9?vec3(.95,.8,.2):vec3(.62,.44,.66);
   float on=step(kh(fc+1.7),fl)*(1.-smoothstep(.18,.3,rr))*(1.-smoothstep(.04,.12,px));
   c=mix(c,fcol,on*.85+fl*.22*smoothstep(.04,.12,px));}}
 /* a deep sward is a little darker from above: the light goes down among the stems */
 return c*(1.-.05*amp*cov);
}
/* (Rock bands) THE ROCK AS IT STANDS. A crag's face was drawn as the ground is, its pattern laid from above, so on a wall
   of 80 degrees each metre of the picture was stretched over five of height and its joints ran down the face as
   smears; and where it was rock was a 4 m texel's say, so its edge with the snow went in steps. Now a face is drawn
   from the side (its pattern laid on the upright planes east-west and north-south, each by how much the face turns to
   it, the fourth powers of the normal's parts), in beds as the battle's own beds dip, and where it is rock is the drawn
   ground's own slope at the pixel, near rock the kinds mark (a trench's wall or a crater's lip is steep too, and earth).
   The beds some 0.4 to 2 m thick, thickening and thinning along the face, each its own grey or buff; a few centimetres
   proud of the seams between them, so the light finds each bed; joints across each bed a metre to four apart, a joint
   running through two beds and stopping; dark streaks down the face where water runs off the ledges; lichen, grey-green
   and here and there orange; and where snow lies, a line of it along each bed's top that holds it (EST, as bedded
   limestone and sandstone stand). The bed's relief tilts the normal (the face's own slope of it, read 2 cm or a pixel
   apart), faded to the plain face before a bed is a few pixels. */
/* (and how much of it lies near a cliff's face: the texel's top bit, the drawing's own mark, gl-world.js cliffFlags; and
   the ground round the rock, the highest other kind among the four texels, nought where all four are rock) */
vec2 rockKv(int k){return vec2((k&127)==20?1.:0.,k>=128?1.:0.);}
float rockOther(int k){int q=k&127;return q==20?0.:float(q);}
/* (What grows) stony ground (kind 21) near here: its share between the four texels round the point, and the kind beside
   it (what the stones lie among) */
vec2 fellNear(vec2 uv){
 vec2 f=uv*uKindMap.yz-.5,fr=fract(f);ivec2 i=ivec2(floor(f)),mx=ivec2(uKindMap.yz)-1;
 #define KT(o) (int(texelFetch(uKind,clamp(i+o,ivec2(0),mx),0).r*255.+.5)&127)
 int a=KT(ivec2(0,0)),b=KT(ivec2(1,0)),c=KT(ivec2(0,1)),d=KT(ivec2(1,1));
 #undef KT
 vec4 s=vec4(a==21?1.:0.,b==21?1.:0.,c==21?1.:0.,d==21?1.:0.);
 vec4 o=vec4(a==21||a==20?0.:float(a),b==21||b==20?0.:float(b),c==21||c==20?0.:float(c),d==21||d==20?0.:float(d));
 return vec2(mix(mix(s.x,s.y,fr.x),mix(s.z,s.w,fr.x),fr.y),max(max(o.x,o.y),max(o.z,o.w)));
}
vec3 rockNear(vec2 uv){
 vec2 f=uv*uKindMap.yz-.5,fr=fract(f);ivec2 i=ivec2(floor(f)),mx=ivec2(uKindMap.yz)-1;
 #define KT(o) int(texelFetch(uKind,clamp(i+o,ivec2(0),mx),0).r*255.+.5)
 int a=KT(ivec2(0,0)),b=KT(ivec2(1,0)),c=KT(ivec2(0,1)),d=KT(ivec2(1,1));
 #undef KT
 vec2 r=mix(mix(rockKv(a),rockKv(b),fr.x),mix(rockKv(c),rockKv(d),fr.x),fr.y);
 return vec3(r,max(max(rockOther(a),rockOther(b)),max(rockOther(c),rockOther(d))));
}
/* how much of this pixel is rock: its slope past the edge's, the edge wandering over some 10 m, 2 m and half a metre
   (EST: snow and soil hold a little steeper here, a little less there, by the rock's joints and the drifts; with the
   half metre the edge is ragged, as an outcrop's is, where it ran round a patch of steep ground as one smooth line) */
float gGreen=0.;    // (The country's rock) how far soil and plants cover what is not too steep here (0 to 1; nought with the climate's part off)
float gBare=0.;     // and how far the climate strips it (a desert, or the cold of the heights)
float rockShare(float sl,float slw,vec3 p){
 float wob=(tn(p.xy*.11+vec2(p.z*.07,3.))-.5)*.7+(tn(p.xy*.53+vec2(7.,p.z*.3))-.5)*.3+(tn(p.xy*1.9+vec2(p.z*.9,1.))-.5)*.45;
 /* (The country's rock) bare country holds no soil on ground a covered one would: rock shows from 42 degrees, not 55 */
 float t=uRockS.y*mix(1.,.62,gBare)*(1.+uRockS.z*wob),w=max(slw*.7,.04);
 return smoothstep(t-w,t+w,sl);
}
/* (Rock bands) where a band stands as a cliff, its parts told by height: the drawn ground's place up through its beds
   (m) with the band's foot at nought; its face up to the brow (uRockF.y) rock, its ledge on to the band's top (uRockF.x)
   none; under its foot what has fallen from the face, then the slope's own rock (sr) again over the next few metres of
   height (uRockF.z to .w). The slope the grid's triangles carry jumps from one vertex to the next across a brow or a
   foot (a vertex on the ledge 10 degrees, the next on the face 79), so an edge drawn by slope came out in the grid's
   teeth, hanging down the face; height runs on over the triangles, so an edge drawn by height is level along the face.
   The brow and the fallen rock's edge wander a metre or so, as a weathered brow and a fan of scree do. */
float gDebris=0.;   // how much of this pixel is what has fallen from a face above it (rockBand), drawn as scree
float gFell=0.;     // (What grows) how much of it is stony ground (the kinds' fell), between texels
float gScree=0.;    // how much of it is the broken rock of steep ground where no snow lies (the kind's rock not drawn as rock)
/* (The country's rock) a point's place in its rock: its height less the height of the rock's layering there (the tilt,
   and the folds' three waves) */
float rockHb(vec3 p){
 float h=p.z+uRockB.x*p.x+uRockB.y*p.y+uRockB.z;
 for(int i=0;i<3;i++){vec4 w=uRockW[i];h-=w.w*sin(w.x*p.x+w.y*p.y+w.z);}
 return h;
}
/* (The country's rock) each bed its own: the place's period n holds one bed (its foot b0.x over the period's start, b0.y
   thick, standing out b0.z), the next period up the bed whose fallen rock may lie here. In the bed: its face up to its
   brow, its ledge above (bare of soil in a bare climate: broken rock lies on it); a bed that does not stand out is the
   slope's own rock. Out of it: the slope's rock, less what lies fallen under the foot of the bed next above. */
float rockBand(vec3 p,float sr){
 float hb=rockHb(p),P=uRockB.w,n=floor(hb/P),l=hb-n*P,aa=max(fwidth(hb),.03);
 vec4 b0=uRockT[int(mod(n,16.))],b1=uRockT[int(mod(n+1.,16.))];
 float m=l-b0.x,wb=tn(p.xy*.19+vec2(2.,hb*.02))-.5,bw=b0.y*uRockF.y+wb*min(1.6,.12*b0.y);
 if(m>=0.&&m<b0.y){
  float face=smoothstep(-aa,aa,m)*(1.-smoothstep(bw-aa,bw+aa,m));
  gDebris=(1.-face)*b0.z*gBare*.8;
  return mix(sr,face,b0.z);
 }
 float dn=m<0.?-m:P+b1.x-l,sh=m<0.?b0.z:b1.z,under=smoothstep(uRockF.z,uRockF.w,dn+wb*2.);
 gDebris=(1.-under)*sh;
 return sr*(1.-sh*(1.-under));
}
/* q: along the face (m), up through the beds (m). The rock as a crag of bedded rock stands (EST, as limestone and
   sandstone crags do): sets of beds some 2 to 4 m thick, parted by bedding planes that wander a little along the face
   and hold a line of snow; master joints some 4 to 9 m apart running down through the sets a little off the plumb, here
   and there stopping at a plane, and lesser joints within each set 1.4 to 4 m apart; each block between them stands a
   hand or two out or back of its neighbours, weathered at its own pace, so the face is blocky and its edges catch the
   light. (7.276's first look laid one bed a joint's length with every joint offset, and from a hundred metres it read
   as a wall of bricks.) rockSet: the set's number, how far up it (0 to 1), its thickness (m) */
vec3 rockSet(vec2 q){
 /* (The country's rock) a set's thickness the rock's own (uRockG.x: 3.2 m in limestone, a hand's width of slate) */
 float st=uRockG.x,u=(q.y+.28*st*tn(vec2(q.x*.021,q.y*.013+2.1)))/st+1.5*tn(vec2(q.y*.29/st,7.3));
 float si=floor(u);return vec3(si,fract(u),st*(.6+.8*kh(vec2(si,1.9))));
}
/* the metres to the nearest master joint and to the nearest lesser one here, how open the master one stands, and the
   block's own number: a block a set's height between two master joints. Not every lesser joint shows, and those that
   do are hairlines (open every few metres, each block a shade and a step of its own, all of them alike, they read
   from a hundred metres as the courses of a wall). */
vec3 rockJoint(vec2 q,vec3 S,out vec2 blk){
 float x=q.x+(kh(vec2(S.x,3.7))-.5)*.25*q.y;
 /* (The country's rock) the joints' spacing the rock's own (uRockG.z: 6.5 m in limestone, 11 in granite) */
 float jm=uRockG.z,mx=x/jm+.3*tn(vec2(q.y*.05,x*.01)),mi=floor(mx+.5);
 float dm=kh(vec2(mi,floor(S.x*.5)))<.8?abs(mx-mi)*jm:1e3;
 float js=(1.4+2.6*kh(vec2(S.x,2.3)))*jm/6.5,ja=x/js+kh(vec2(S.x,7.7)),ji=floor(ja+.5);
 float dl=kh(vec2(S.x*3.1+ji,6.1))<.55?abs(ja-ji)*js:1e3;
 blk=vec2(S.x,mi);
 return vec3(dm,dl,.4+.6*kh(vec2(mi,4.4)));
}
/* the face's own lie, metres out of its plane, read the same near or far: buttresses some 4 to 14 m wide standing out
   of the bays between them by up to a metre and a half, each side a turn of a metre or so that the light picks out,
   stepping out or back every two or three sets (a tier); over them the broad swell of the face (EST, as a weathered
   crag stands: its joints open into bays and gullies, the rock between stands as buttresses) */
float rockBig(vec2 q){
 float g=floor(q.y/7.5+.4*tn(vec2(q.x*.03,1.1)));
 float u=q.x/8.+3.*kh(vec2(g,1.7))+.35*tn(vec2(q.x*.05,g)),ci=floor(u),cf=fract(u);
 float w=.08+.06*kh(vec2(ci,g+.5));
 return 1.5*mix(kh(vec2(ci,g)),kh(vec2(ci+1.,g)),smoothstep(1.-w,1.,cf))+1.8*(tn(vec2(q.x*.07,q.y*.015+4.))-.5);
}
/* and its small relief: the blocks a hand or so out or back of each other, the sets too, the planes and master joints
   open (some planes deep, most shallow), the lesser joints barely, and the rock's own roughness near */
float rockBump(vec2 q,float px){
 vec3 S=rockSet(q);vec2 blk;vec3 J=rockJoint(q,S,blk);float d=min(S.y,1.-S.y)*S.z,po=kh(vec2(S.x,6.6))*uRockG.y;
 return .12*(kh(blk)-.5)+.1*(kh(vec2(S.x,5.5))-.5)
  -.2*po*(1.-smoothstep(0.,.14+px,d))-.16*J.z*(1.-smoothstep(0.,.1+px,J.x))-.04*(1.-smoothstep(0.,.05+px,J.y))
  +.03*(tn(q*vec2(1.3,2.6))-.5)*(1.-smoothstep(.1,.4,px));
}
vec3 rockFace(vec2 q,float px){
 vec3 S=rockSet(q);vec2 blk;vec3 J=rockJoint(q,S,blk);float d=min(S.y,1.-S.y)*S.z,po=kh(vec2(S.x,6.6))*uRockG.y;
 float near=1.-smoothstep(.03,.25,px),mid=1.-smoothstep(.15,.9,px),far=1.-smoothstep(.5,3.,px);
 float wet=uRockK.z,sp=uRockG.x/3.2;
 /* each set its own stone (the rock's two weathered shades, a few stained where iron marks them), its blocks a shade
    apart, the weathering in broad patches, and here and there the rock's fresh colour where a block has come away of
    late (rarer where it is wet: lichen takes a scar in a few years) */
 vec3 c=mix(uRockCa,uRockCb,kh(vec2(S.x,5.1)));
 c=mix(c,uRockCs,smoothstep(.7,.95,kh(vec2(S.x,8.3)))*.7*uRockG.y);
 c*=(.93+.1*kh(blk+.37))*(.86+.28*tn(q*vec2(.05,.03)+2.));
 c=mix(c,uRockCf,smoothstep(.78,.9,tn(q*vec2(.13,.1)+17.))*.5*(1.-.4*wet));
 /* thin beds within a set, and the grain, near; a crystalline rock's own speckle (its dark and pale grains) */
 c*=1.-.08*near*uRockG.y*smoothstep(.6,.9,fract(S.y*S.z/(.35*sp)+.2*tn(q*.7)));
 c*=.94+.12*tn(q*vec2(2.3,5.1))*near;
 c*=1.+uRockG.w*((kh(floor(q*vec2(55.,55.)))-.5)*.3*near+(tn(q*vec2(1.7,1.7)+41.)-.5)*.12*mid);
 /* the master joints and the deep planes dark in their depth, the shallow planes and lesser joints faint */
 c*=1.-.6*J.z*(1.-smoothstep(.03,.07+max(px,.01),J.x))*far;
 c*=1.-.18*(1.-smoothstep(.015,.03+max(px,.01),J.y))*mid;
 c*=1.-(.05+.5*po*po)*(1.-smoothstep(.03,.06+max(px,.01),d))*far;
 /* water's dark streaks down from the planes (few where it seldom rains); the stain's under a few; and in a desert the
    dark varnish that skins a face left long alone */
 c*=1.-.28*mix(.25,1.,wet)*smoothstep(.55,.85,tn(vec2(q.x*1.1,q.y*.04+3.)))*(.5+.5*tn(vec2(q.x*.3,q.y*.2)));
 c=mix(c,uRockCs,smoothstep(.8,.95,tn(vec2(q.x*.7,q.y*.03+9.)))*.35*(1.-S.y));
 c=mix(c,c*vec3(.42,.34,.3),uRockK.w*.75*smoothstep(.35,.7,tn(vec2(q.x*.45,q.y*.05+5.))));
 /* lichen: grey-green broad, orange in spots; more of both the wetter the rock */
 c=mix(c,vec3(.50,.52,.38),smoothstep(.62,.78,tn(q*.4+11.))*.35*mix(.2,1.,wet));
 c=mix(c,vec3(.66,.52,.28),smoothstep(.82,.93,tn(q*1.1+31.))*.3*mid*mix(.3,1.,wet));
 /* where soil and plants cover the country: grass and moss along the top of a set whose parting stands open (a ledge) */
 if(gGreen>0.&&uSnowP.z<.5){float lg=(.05+.25*kh(vec2(S.x,3.3)))*po/S.z*sp;
  c=mix(c,vec3(.25,.33,.16)*(.8+.4*tn(q*vec2(2.1,3.3))),smoothstep(1.-lg-.03,1.-lg+.01,S.y)*smoothstep(.3,.5,tn(vec2(q.x*.35,S.x*1.7)))*.85*gGreen*mix(.5,1.,wet));}
 /* where snow lies: a line along a set's top where the plane over it stands open (a ledge) */
 if(uSnowP.z>.5){float lw=(.04+.22*kh(vec2(S.x,3.3)))*po/S.z;
  c=mix(c,vec3(.92,.94,.96),smoothstep(1.-lw-.03,1.-lw+.01,S.y)*smoothstep(.3,.5,tn(vec2(q.x*.35,S.x*1.7)))*.9);}
 return c;
}
vec3 rockLook(vec3 n,vec3 p,float px,out vec3 rn){
 float hb=rockHb(p);
 vec2 w=pow(abs(n.xy)+.001,vec2(4.));w/=w.x+w.y;
 vec3 c=vec3(0.),g=vec3(0.);
 float e=max(px,.02),fade=1.-smoothstep(.1,.5,px);
 /* the face's lie tilts it at every distance (read half a metre apart), its small relief near (a pixel apart) */
 if(w.x>.02){vec2 q=vec2(p.y,hb);c+=w.x*rockFace(q,px);float B0=rockBig(q);
  g+=w.x*vec3(0.,rockBig(q+vec2(.5,0.))-B0,rockBig(q+vec2(0.,.5))-B0)*2.;
  if(fade>0.){float b0=rockBump(q,px);g+=w.x*fade*vec3(0.,rockBump(q+vec2(e,0.),px)-b0,rockBump(q+vec2(0.,e),px)-b0)/e;}}
 if(w.y>.02){vec2 q=vec2(p.x,hb);c+=w.y*rockFace(q,px);float B0=rockBig(q);
  g+=w.y*vec3(rockBig(q+vec2(.5,0.))-B0,0.,rockBig(q+vec2(0.,.5))-B0)*2.;
  if(fade>0.){float b0=rockBump(q,px);g+=w.y*fade*vec3(rockBump(q+vec2(e,0.),px)-b0,0.,rockBump(q+vec2(0.,e),px)-b0)/e;}}
 rn=normalize(n-g);
 return c;
}
void main(){
 vec3 n=normalize(vNormal);
 vec3 base=texture(uTex,vUV).rgb;
 /* (Rock bands) how much of this pixel is drawn as rock, and how much of the ground round it the kinds mark rock; the
    drawn ground's slope (rise over run) and how fast it changes a pixel, and the metres a pixel spans on the ground drawn */
 float gRockW=0.,gRockM=0.,gSl=length(n.xy)/max(n.z,.02),gSlW=fwidth(gSl),gPx3=max(length(dFdx(vPos)),length(dFdy(vPos)));
 float gSnowD=-1.;bool gSnowOwn=false;   // (Snow) the snow's depth here (m), on snow; -1 elsewhere; its own ground under it shown
 /* (The air aloft 7.38, round four) Past the map's edge the skirt carries out the colours at the edge (gl-world.js
    buildSkirt: its texture's edge texels), and now a kind of ground too: the kind the map's edge mostly is (uKindMap.w),
    so the ground beyond is the same meadow, its grain and tone with it. Without it the kinds' patterns took 3 to 11 per
    cent off the map's ground that the skirt kept, and a square showed round the map, shadow or none. One kind for all
    of it, not the edge's own texels (those carried out drew every verge and track at the edge as a stripe to the
    horizon) nor one a side (a seam out from each corner). The gusts over the grass, the sward from above and the leaves
    lying stay the map's: they cost the most and change its tone least. (uKindMap.w nought: the map's own ground alone, as before.) */
 bool onMap=vUV.x>=0.&&vUV.y>=0.&&vUV.x<1.&&vUV.y<1.;
 gFw=max(vec2(length(vec2(dFdx(vPos.x),dFdy(vPos.x))),length(vec2(dFdx(vPos.y),dFdy(vPos.y)))),vec2(1e-5));
 if(uKindMap.x>.5&&(uKindMap.w>.5||onMap)){
  int k=onMap?int(texelFetch(uKind,ivec2(vUV*uKindMap.yz),0).r*255.+.5)&127:int(uKindMap.w+.5);   // (Rock bands) less the cliff's bit
  if(k>0){float px=max(max(fwidth(vPos.x),fwidth(vPos.y)),1e-4);
   /* (Green) open ground: its kind here by its own field at this pixel, where the picture's texel was laid by that
      field; the date's grass colour turned from the texel's kind's share to the pixel's own, blended over an edge's
      pixel or so, so a patch of bare earth in a meadow has the edge it has and not the texels' steps */
   if(onMap&&uOpenB.z>.5&&openTexel(vPos.xy,k)){
    float n=openField(vPos.xy,px),w=max(fwidth(n)*.75,.012);
    float tl=smoothstep(uOpenB.x-w,uOpenB.x+w,n),th=smoothstep(uOpenB.y-w,uOpenB.y+w,n);
    float wp=mix(mix(openTint(int(uOpenK.x+.5)),openTint(int(uOpenK.y+.5)),tl),openTint(int(uOpenK.z+.5)),th),wt=openTint(k);
    base=mix((base-uOpenT.rgb*wt)/max(1.-wt,.05),uOpenT.rgb,wp);
    float sp=mix(mix(openSoil(int(uOpenK.x+.5)),openSoil(int(uOpenK.y+.5)),tl),openSoil(int(uOpenK.z+.5)),th);
    base=mix(base,uOpenS.rgb,sp);
    k=openKind(n);
   }
   /* (Roads) on a road's own ground: where across and along it this pixel lies, then the road as it is worn */
   float ra=0.,rs=0.;vec4 ri=vec4(0.);
   vec2 rside=vec2(0.);gRoad=onMap&&uRoadM.x>.5&&(k==1||k==2||k==4||k==6||k==9)&&roadAt(vPos.xy,ra,rs,ri,rside)&&abs(ra)<ri.x+.3;
   gPolish=gRoad&&mod(ri.z,2.)<.5?roadWear(ra,rs,ri).x:0.;
   /* (What grows) stony ground: its share here wandering a metre or so, as the scree's does; drawn over the turf it
      lies among (below, after the grass's own look) */
   if(onMap&&!gRoad&&(k==21||k==7||k==8||k==9||k==15)){vec2 fl=fellNear(vUV);
    if(fl.x>0.)gFell=smoothstep(.42,.58,fl.x+(tn(vPos.xy*1.1+7.)-.5)*.5+(tn(vPos.xy*3.7+2.)-.5)*.25);
    if(k==21)k=fl.y>.5?int(fl.y+.5):7;}
   /* (Rock bands) rock where the drawn ground stands too steep to hold soil or snow, by its own slope here, near ground
      the kinds mark rock; a texel marked rock whose ground here is not that steep is what lies under a crag: snow where
      it lies, else scree */
   if(onMap&&uRockS.x>.5&&!gRoad&&(k==7||k==8||k==9||k==13||k==15||k==16||k==17||k==20)){
    vec3 rn2=rockNear(vUV);gRockM=rn2.x;
    /* (The country's rock) the cover here: the climate's, less with the cold of the height (the warmest month's mean
       6.5 C lower a km up: little grows where it is under 3 C, trees end near 10) */
    if(uRockS.w>.5){gGreen=uRockK.x*smoothstep(3.,10.,uRockK.y-.0065*vPos.z);gBare=1.-gGreen;}
    float sr=gRockM>0.?rockShare(gSl,gSlW,vPos)*smoothstep(0.,.25,gRockM):0.;
    /* near a cliff's face, its face and ledge by height (rockBand), wherever the drawn face strays */
    if(uRockF.y>0.&&rn2.y>0.){float cz=smoothstep(0.,.5,rn2.y);gRockW=mix(sr,rockBand(vPos,sr),cz);gDebris*=cz;}else gRockW=sr;
    /* where no snow lies, the rock the kinds mark and the drawing does not stand as rock is scree: its share read
       between texels and wandering a metre or so (a texel's own edge, seen aslant, came out a row of diamonds), over
       the ground round it */
    if(uSnowP.z<.5)gScree=smoothstep(.42,.58,gRockM+(tn(vPos.xy*1.3+3.)-.5)*.5+(tn(vPos.xy*4.1)-.5)*.25);
    /* (The country's rock) under cover most of what has fallen is grown over: old scree is turf with stones in it, and
       only the fans still fed stay bare, in tongues down the slope */
    if(gGreen>0.){float fed=.2+.6*smoothstep(.5,.72,tn(vPos.xy*vec2(.05,.05)+9.));gScree*=mix(1.,fed,gGreen);gDebris*=mix(1.,.45+.55*fed,gGreen);}
    if(k==20)k=uSnowP.z>.5?16:rn2.z>.5?int(rn2.z+.5):21;
   }
   base=groundKind(k,base,vPos.xy,px);
   /* (Rock bands) under a cliff's foot, what has fallen from it, and the steep ground's broken rock: scree over the
      ground's own (snow lies over it) */
   if(gDebris>0.||gScree>0.)base=mix(base,scree(vPos.xy,px),max(gDebris,gScree));
   /* (and on a pavement, which the plough leaves: snow by its depth, the flags showing through it thin) */
   if((k==16||k==6&&!gRoad)&&uSnowP.z>.5){gSnowD=texture(uSnowD,(vPos.xy-uSnowM.xy)*uSnowM.zw).r*uSnowP.y;gSnowOwn=k==6;}
   /* (Green) the sward's own variation at the size it has in the world (swardTone), the blades' the same */
   bool grassy=k==7||k==8||k==17;
   if(grassy)base*=swardTone(vPos.xy,px,uSwardMap.z>.5?uGrassC.x:.6);
   if(gRoad)base=roadLook(k,base,vPos.xy,px,ra,rs,ri,rside);
   /* Living ground: a gust over the long grass, and the leaves lying (the grass's kinds: cut grass, meadow, reeds). Where
      a gust is passing the blades bend over and show their paler sides and the sky on them: a lighter patch running
      downwind over the meadow, the same patch that bends the blades near the eye (ground-life.js) */
   if(onMap&&uGust.w>0.&&uGrassTall>.15&&(k==7||k==8||k==17))base*=1.+max(0.,gustF(vPos.xy)-1.)*.3*clamp(uGrassTall/.4,0.,1.)*(k==7?.25:1.);
   /* the sward from above (Thick and thin 7.37.3) reads the battle's own grass, which lies on the map only */
   if(onMap)if(uSwardMap.z>.5)base=swardLook(k,base,vPos.xy,px);
   if(onMap&&uLeaves.w>.5)base=leafLitter(k,base,vPos.xy,px,vUV);
   if(gFell>0.&&gSnowD<=0.)base=mix(base,scree(vPos.xy,px),gFell);
   /* (Green) grass by how it is seen. Looked along, the eye meets the blades' sides and tips and the sky's sheen on their
      wax, not the shade down among them: paler and a little yellower, by the square of how low the eye's line is
      (EST, as a field's far side is). With the sun at the eye's back nothing it sees is in shadow (the hot spot, a
      canopy's backscatter: brighter within some 35 degrees of the sun's line); looking into a low sun across the
      ground, the shaded faces of the blades. A factor on the colour, as the patterns' are. */
   if(grassy){
    vec3 E=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
    float gz=pow(1.-clamp(E.z,0.,1.),2.);
    base=mix(base,base*vec3(1.14,1.13,1.)+vec3(.01,.012,0.),gz*.6);
    if(uLook.w>0.){
     float hs=dot(E,uLookSun.xyz);base*=1.+.15*smoothstep(.82,1.,hs);
     vec2 ex=E.xy/max(length(E.xy),1e-4),sx=uLookSun.xy/max(length(uLookSun.xy),1e-4);
     base*=1.-.1*max(0.,-dot(ex,sx))*gz*smoothstep(-.05,.2,uLookSun.z);
    }
   }}
 }
 if(uDetail>.5){
  float g=tn(vPos.xy*1.7)*.55+tn(vPos.xy*6.3)*.3+tn(vPos.xy*23.)*.15;
  base*=.86+.26*g;
 }
 /* (Snow) the snow as it lies (snow.ts). Thin, the ground shows through it: the tussocks and stones first (EST: a meadow's
    tussocks 5 to 10 cm proud, short turf 2), then frozen earth and dry grass. Worked by the wind where it was lifted (its
    depth under the mean), its surface: sastrugi, ridges some 3 m along the wind and half a metre across and a hand high,
    and ripples across the wind a hand apart where a pixel is finer than they are (EST), drawn as the slope they give the
    surface, so the light finds them; smooth where it was dropped deep, and a little bluer there (the light that goes into
    deep snow comes out bluer). The drifts themselves are the ground's own (snow.ts lays them on it). */
 if(gSnowD>=0.){
  float spx=max(max(fwidth(vPos.x),fwidth(vPos.y)),1e-4),rel=gSnowD/max(uSnowP.x,.01);
  float tus=tn(vPos.xy*1.9+7.)*.6+tn(vPos.xy*7.3+3.)*.4;
  /* (Breaking trail) where it has been pressed (the battle's record, round the eye): how deep here (tz, m) and how its
     floor and walls slope (tg), from reads a few centimetres apart; tm how much of this pixel is trodden snow. The record
     is a quarter-metre cell's deepest, read between cells; a print in snow has a wall, not a slope, so the depth is drawn
     as the snow holds it: full where the record is past two fifths of what a foot goes down here (trail.ts: Bekker's
     sinkage, at most 0.7 of the snow), none where it is under a fifth, and the rim crumbled (a few centimetres of noise) */
  float tz=0.;vec2 tg=vec2(0.);
  if(uTrailM.x>.5){
   float ref=max(.025,min(.7*gSnowD,.28)),h=max(.035,spx);
   vec2 p0=vPos.xy,px=vec2(h,0.),py=vec2(0.,h);
   /* five reads, each shaped as the snow holds it only where something was pressed near (a pixel of untrodden snow pays
      the five reads and nothing more) */
   float r0=trailAt(p0),ra=trailAt(p0+px),rb=trailAt(p0-px),rc=trailAt(p0+py),rd=trailAt(p0-py);
   if(r0+ra+rb+rc+rd>0.){
    #define TSH(v,q) ((v)<ref?ref*smoothstep(.2,.5,(v)/ref+.16*(tn((q)*17.+3.)-.5)):(v))
    tz=TSH(r0,p0);tg=vec2(TSH(ra,p0+px)-TSH(rb,p0-px),TSH(rc,p0+py)-TSH(rd,p0-py))/(2.*h);
    #undef TSH
   }
  }
  float tm=smoothstep(.004,.03,tz);
  /* pressing moves no snow away: what covers the ground in a print is the same snow, packed (its mass, and so how much
     of the light it turns back, is what it was) */
  float cover=smoothstep(.01,.09,gSnowD-.05*(tus-.5));
  vec3 under=gSnowOwn?base:mix(vec3(.46,.39,.25),vec3(.31,.27,.21),tn(vPos.xy*.6+11.))*(.75+.5*tn(vPos.xy*13.));
  /* (Rock bands) under a crag, what the thin snow shows is its scree */
  if(gRockM>0.)under=mix(under,scree(vPos.xy,spx),smoothstep(.15,.6,gRockM));
  /* snow's own whiteness, not the ground's picture: fresh snow reflects some 0.9 of the light, its tone varying by a
     percent or two over tens of metres (the district's speckles and the ground's grain are soil's and grass's, a tenth
     either way, and read on snow as blotches) */
  vec3 snowC=vec3(.93,.95,.97)*(.985+.03*tn(vPos.xy*.05+5.));
  /* (Breaking trail) trodden snow: packed, its crystals broken, it is greyer and a little bluer than the fresh (EST: an
     albedo some 0.8 against 0.9), crumbled at its edges, darker down in the print where less of the sky reaches it */
  if(tm>0.){
   float crumb=tn(vPos.xy*31.+5.)*.6+tn(vPos.xy*83.+9.)*.4;
   snowC*=mix(vec3(1.),vec3(.85,.88,.92)*(.94+.12*crumb),tm);
   /* down in a print less of the sky reaches it: darker by how deep it is for its width (a quarter-metre print) */
   snowC*=1.-.38*smoothstep(0.,.25,tz);
  }
  base=mix(under,snowC,cover);
  vec2 wd=uSnowW.xy,wc=vec2(-wd.y,wd.x);
  float expo=uSnowW.z*clamp(1.15-rel,0.,1.)*cover*(1.-tm);
  if(expo>.01){
   /* in patches (a field of them here, smooth there), sharp-crested (a ridge's profile, not a wave's), at two sizes:
      some 5 m and 1.7 m along the wind, 0.9 and 0.4 m across, 6 cm and 3 cm high (EST) */
   vec2 q=vec2(dot(vPos.xy,wd),dot(vPos.xy,wc));
   float patchy=smoothstep(.35,.7,tn(q*vec2(.05,.08)+17.));
   vec2 gq=vec2(0.);float e=.06;
   for(int o=0;o<2;o++){vec2 L=o==0?vec2(5.,.9):vec2(1.7,.4);float A=o==0?.06:.03;vec2 Q=q/L+float(o)*31.;
    float r0=1.-abs(2.*tn(Q)-1.),rx=1.-abs(2.*tn(Q+vec2(e/L.x,0.))-1.),ry=1.-abs(2.*tn(Q+vec2(0.,e/L.y))-1.);
    gq+=vec2(rx*rx-r0*r0,ry*ry-r0*r0)/e*A;}
   /* ripples across the wind a hand apart, broken, only where a pixel is a centimetre or less (within a metre or two) */
   gq.x+=cos(q.x*52.+tn(q*.7)*9.)*.025*smoothstep(.45,.75,tn(q*.6+3.))*(1.-smoothstep(.006,.02,spx));
   vec2 g=(wd*gq.x+wc*gq.y)*expo*patchy*(1.-smoothstep(.08,.6,spx));
   n=normalize(n-vec3(g,0.));
  }
  base*=mix(vec3(1.),vec3(.96,.98,1.02),clamp(rel-1.,0.,1.)*.5);
  /* (Breaking trail) the print's floor and walls, as the slope they give the surface (its height is the snow's less the
     print's depth, so its normal leans along the depth's own slope), faded where a pixel is coarser than a print */
  if(tz>.002)n=normalize(n+vec3(tg,0.)*(1.-smoothstep(.08,.35,spx)));
 }
 /* (the meadow) where the ground is drawn risen into long grass (TERRAIN_VS), what the eye meets there is the grass's
    top: the blades' colour by the date (ground-life.js GRASS_VS: straw to green, the ground's own colour a little through
    it), their tips catching the light, broken into tufts a hand-breadth across and tussocks a few metres */
 /* (Rock bands) the rock over whatever lies here, by how much of the pixel is rock, and its beds' relief in the light */
 if(gRockW>0.){vec3 rn;vec3 rc=rockLook(n,vPos,gPx3,rn);base=mix(base,rc,gRockW);n=normalize(mix(n,rn,gRockW));}
 vec3 tipC=vec3(0.);float mw=0.;
 if(vRise>.02){
  /* the tips and the shade between them (EST: some 0.8 of the tips' light on the whole), tussocks a few metres across
     and tufts a third of a metre, the dead stems' straw by the date's share of them; the far ring of tips (ground-life.js)
     stands up out of it */
  vec2 q=vPos.xy;float tus=tn(q*.42+3.7),tf=tn(q*3.3+9.1);
  tipC=mix(mix(vec3(.30,.40,.14),vec3(.66,.58,.36),1.-uGrassC.x),vec3(.62,.55,.36),uGrassC.y*.5);
  tipC=mix(tipC,base,.22)*(.62+.28*tus+.16*tf)*swardTone(q,max(max(fwidth(q.x),fwidth(q.y)),1e-3),uGrassC.x);
  /* (Green) a meadow in flower far off: its heads stand over its leaves, so looked along it the heads are most of what
     the eye meets (purple-grey and green, then buff as they ripen); its dry leaves' tips by the date */
  {vec3 Eh=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;float along=smoothstep(.15,.9,1.-clamp(Eh.z*4.,0.,1.));
   float heads=step(.2,uGrassC.x)*step(uGrassC.x,.92)*.32,ripe=smoothstep(.45,.85,1.-uGrassC.x);
   tipC=mix(tipC,mix(vec3(.5,.49,.39),vec3(.74,.66,.48),ripe)*(.8+.3*tus),heads*along);
   tipC=mix(tipC,vec3(.6,.53,.36)*(.85+.3*tf),(.15+.5*(1.-uGrassC.x))*.35*along);
   /* its wildflowers far off (ground-life.js has them near): flecks of white and yellow a hand across, as many as a hay
      meadow has, while each is a pixel or more; past that their light in the meadow's own tone */
   float fl=smoothstep(.3,.55,uGrassC.x)*.1;
   if(fl>0.){float pxq=max(max(fwidth(q.x),fwidth(q.y)),1e-3);vec2 fc=floor(q*7.);float pick=kh(fc+5.3);
    vec3 fcol=pick<.58?vec3(.93,.92,.86):pick<.9?vec3(.95,.8,.2):vec3(.62,.44,.66);
    float rr=length(fract(q*7.)-.5-(vec2(kh(fc+2.1),kh(fc+3.9))-.5)*.5),on=step(kh(fc+1.7),fl)*(1.-smoothstep(.18,.3,rr))*(1.-smoothstep(.07,.2,pxq));
    tipC=mix(tipC,fcol,on*.85+fl*.25*smoothstep(.07,.2,pxq)*(1.-on));}}
  mw=smoothstep(.02,.2,vRise);
 }
 // The 2D relief pass tinted slopes about 4% toward slate on one side and toward white on the
 // other; the same, per pixel.
 float relief=clamp(dot(n.xy,vec2(.7071,-.7071))*1.6,-1.,1.);
 base=relief<0.?mix(base,vec3(.32,.40,.49),-relief*.075):mix(base,vec3(1.),relief*.05);
 if(uLook.w>0.)base=lookFace(base,vPos,n);   // the duel's sun on the slopes, and its shadows
 gFilm=uWet>0.?gRoad?1.:.12:0.;                 // (grass and earth hold little of a film)
 vec3 lit=finish(base,sceneLux(vPos,n,uWet>0.||gSlick>.01?2.:0.));
 /* (the meadow) and lit as the blades are (ground-life.js: the light a body has there, whichever way it faces), so that
    the grass's top far off goes on from the blades nearer as one meadow */
 if(mw>0.){
  /* (the meadow under the one light) there the grass's top takes the light its blades take (ground-life.js): the sun on
     blades turned every way, so the mean of |n.sun| over their bearings (a blade's n: 0.447 out, 0.894 up; A the sun's
     part along the ground, B its part up: B where the sun is high, (2/pi)(B asin(B/A) + sqrt(A^2 - B^2)) where it is
     low), and the sky from above. Level ground's cosine left a meadow dark under a low sun that its own blades stood lit
     in: at 10 degrees 0.17 of the beam on the top against 0.51 on the blades. */
  if(uLook.w>0.&&uLookFx.x>.5){
   float A=.447*sqrt(max(0.,1.-uLookSun.z*uLookSun.z)),B=.894*max(uLookSun.z,0.);
   float m=B>=A?B:.63662*(B*asin(B/max(A,1e-5))+sqrt(max(0.,A*A-B*B)));
   float vs=lookShadow(vPos,vec3(0.,0.,1.))*cloudSunT(vPos);
   gLookE=lookIrrOne(vec3(0.,0.,.97),(.3+.7*m)*vs);
   /* (Green) looking into the sun across it, the sun through its leaves and heads toward the eye, as the blades have it */
   vec3 Eg=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView;
   gLookAdd=uLookSunCol*vs*pow(max(dot(-Eg,uLookSun.xyz),0.),3.)*.2*lookLin(tipC)*vec3(.95,1.15,.55);
  }
  lit=mix(lit,finish(tipC,bodyLux(vPos)),mw);gLookAdd=vec3(0.);
 }
 /* the ground under long grass has the light the grass lets through to it: daylight's way down through it is some 1.5
    times its height (EST), so e^-1.2H of it, 0.43 under 0.7 m; seen between the near blades, dark, as it is */
 /* (under the one light the picture's value is the 2.2th root of its light, so the share is taken of the light: 0.43 of
    the light is 0.68 of the value, where 0.43 of the value was 0.16 of the light) */
 if(vUnder>.05){float uf=mix(exp(-1.2*vUnder),1.,mw);lit=uLook.w>0.&&uLookFx.x>.5?lookEnc(lookLin(lit)*uf):lit*uf;}
 /* Snow sparkles (Duel 6.5, film places): a facet here and there among the crystals turned just so between the sky and
    the eye, so which ones flash goes with where the eye is. Only near the eye, where a facet is still a pixel or more. */
 if((uGlint>.5||gSnowD>=0.)&&dot(base,vec3(.333))>.8){
  vec3 E=uHaze.xyz-vPos;float de=length(E);
  float a=th(floor(vPos.xy*30.)+floor(E.xy/de*18.)*7.1);
  /* (Snow) in the battle's own snow a facet flashes only where the sun's beam falls on it */
  float sv=uGlint>.5?1.:uLook.w>0.?step(0.,uLookSun.z)*lookShadow(vPos,vec3(0.,0.,1.))*cloudSunT(vPos):1.;
  lit+=vec3(1.,.98,.94)*step(.9965,a)*(1.-smoothstep(8.,26.,de))*.9*clamp(level(uAmbLux)*1.4-.4,0.,1.)*sv;
 }
 outColor=vec4(haze(lit,vPos),1.);
}`;

/* Instanced boxes: vehicles, debris, gibs, chips, rubble. Full rotation by quaternion, because a
   lump of masonry in the air is not yaw-only. */
const BOX_VS=`#version 300 es
layout(location=0)in vec3 aCorner;      // unit cube, -.5..+.5, z 0..1
layout(location=1)in vec3 aNormal;
layout(location=2)in vec4 iPos;         // base centre xyz, lit flag
layout(location=3)in vec3 iSize;
layout(location=4)in vec4 iQuat;
layout(location=5)in vec4 iColor;
uniform mat4 uMVP;
out vec3 vPos;out vec3 vNormal;out vec4 vColor;flat out float vLit;
/* (One gun 7.375) where on its box a pixel is, for a gun's edges (BOX_FS): the place in the box's own axes from its
   middle, its half sizes, the face's own normal there, and the box's turn */
out vec3 vBox;flat out vec3 vHalf;flat out vec3 vNrmL;flat out vec4 vQuat;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){
 vec3 local=vec3(aCorner.xy,aCorner.z-.5)*iSize;
 vec3 p=iPos.xyz+vec3(0.,0.,iSize.z*.5)+rot(iQuat,local);
 vPos=p;vNormal=rot(iQuat,aNormal);vColor=iColor;vLit=iPos.w;
 vBox=local;vHalf=abs(iSize)*.5;vNrmL=aNormal;vQuat=iQuat;
 gl_Position=uMVP*vec4(p,1.);
}`;
const BOX_FS=`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vNormal;in vec4 vColor;flat in float vLit;
in vec3 vBox;flat in vec3 vHalf;flat in vec3 vNrmL;flat in vec4 vQuat;
${LIGHT_GLSL}
out vec4 outColor;
vec3 boxTurn(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){
 vec3 n=normalize(vNormal);
 /* (One gun 7.375) A GUN'S EDGES. No machined or moulded edge is a knife's: it is broken to a small round, and a round
    turns through every direction between its two faces, so one of them is always the one that gives the eye the sky or
    the sun. That thin line of light is most of what shows the shape of a dark gun. Within half a millimetre of an edge of
    its face (a pixel's width where that is more, 4 mm at most) the face's normal is turned toward the face it meets
    there, half way at the edge itself, and the part is lit and gives back the sky by that. */
 if(vLit>1.5){
  /* A TUBE'S FACET (lit 3 and the half angle it subtends, in radians): a tube is drawn as flat staves round its
     axis (x along it, z out from it), and a stave shaded flat shows the tube as a many-sided nut. Across its width
     the normal turns as the round it stands for does, to meet its neighbour's at the seam, and the seam itself is no
     edge: only the tube's ends are. */
  bool tube=vLit>2.5;
  if(tube&&abs(vNrmL.z)>.5){float a=(vLit-3.)*clamp(vBox.y/max(vHalf.y,1e-6),-1.,1.);n=normalize(boxTurn(vQuat,vec3(0.,sin(a),cos(a))*sign(vNrmL.z)));}
  vec3 d=vHalf-abs(vBox),an=abs(vNrmL),nA=vec3(0.);float dA=1e9;
  if(an.x<.5&&d.x<dA){dA=d.x;nA=vec3(vBox.x<0.?-1.:1.,0.,0.);}
  if(!tube&&an.y<.5&&d.y<dA){dA=d.y;nA=vec3(0.,vBox.y<0.?-1.:1.,0.);}
  if(an.z<.5&&d.z<dA){dA=d.z;nA=vec3(0.,0.,vBox.z<0.?-1.:1.);}
  float e=1.-smoothstep(0.,clamp(fwidth(dA)*1.2,.0005,.004),dA);
  if(e>0.)n=normalize(n+boxTurn(vQuat,nA)*e);
 }
 float shade=n.z>.5?1.:n.z<-.5?.5:.705+.045*n.x+.135*n.y;
 vec3 c=vLit>.5?vColor.rgb*shade:vColor.rgb;
 if(uLook.w>0.&&vLit>.5)c=lookFace(vColor.rgb,vPos,n);
 vec3 E=sceneLux(vPos,n,0.);
 /* (One gun 7.375) lit 2 is a gun's finish: its sheen over its own colour */
 if(vLit>1.5)c+=gunSheen(vPos,n);
 outColor=vec4(haze(finish(c,E),vPos),vColor.a);
}`;
/* (Glass and windows) A PANE OF GLASS, AS GLASS IS. It had been drawn as a dark box blended over what lay behind it, both
   of its faces (nothing culls them), so every pane put its tint on twice: a window let through about a third of the
   picture's value, a tenth of its light, as dark glasses do, and gave back nothing.
   Each face of float glass (n 1.52) gives back light by Fresnel's law: the share r of each polarisation (s and p, which
   part company off the square), 4.3 % looked at square, more slantwise, all of it at a graze. Light runs back and forth
   between the two faces, so a pane whose body lets tau through once gives back R = r + (1-r)^2 r tau^2 / (1 - r^2 tau^2)
   and lets through T = (1-r)^2 tau / (1 - r^2 tau^2), each polarisation on its own, the two then averaged.
   The box's colour is the glass's body, as before: a (the share the body stops, in the picture's terms) lets (1-a)^2.2
   of the light through, and its own colour shows, lit, by a^2.2. A window's pane is clear float glass (tau 0.966);
   a vehicle's tinted glass keeps its tint.
   What it gives back lies along the mirrored ray: the sky, the street, a house across it (the occluders' tops), or, from
   inside a room, the room itself (the interior light's map: its daylight and its lamps); and the sun and the lamps where
   they mirror in it, each spread over the half-degree or so a real pane is out of flat. What comes through is the
   picture behind it, copied just before the glass is drawn (uWorld), taken as light (value^2.2) so that light is added
   to light, not value to value; the air between the eye and the pane veils the pane's own light, as haze() does.
   Written so a pane already drawn under this one is carried through: the colour is the exact sum less what the blend
   adds back of the copy (gl-world.js drawGlass, blend ONE, ONE_MINUS_SRC_ALPHA). Only the face turned to the eye is drawn. */
const GLASS_FS=`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vNormal;in vec4 vColor;flat in float vLit;
${LIGHT_GLSL}
uniform vec4 uEye;              // the eye (w 1), or the direction to it (w 0) over the map's flat view
uniform highp sampler2D uWorld; // the picture behind the glass, copied before it
uniform vec4 uGlass;            // the copy there, the occluders' tops there, the highest top (m), unused
out vec4 outColor;
const float NG=1.52;
/* the spread of a pane's mirror: sigma 0.012 rad of the mirrored ray (about 0.7 deg), as GK = 1/(2 sigma^2) */
const float GK=3472.;
/* Fresnel: the share one face gives back, s and p, light arriving at cos i */
vec2 fresnelSP(float ci){
 float ct=sqrt(max(0.,1.-(1.-ci*ci)/(NG*NG)));
 float rs=(ci-NG*ct)/(ci+NG*ct),rp=(NG*ci-ct)/(NG*ci+ct);
 return vec2(rs*rs,rp*rp);
}
/* the light coming to the pane along r from the open air: a house across the way where the ray meets one of the
   occluders' walls (lit by the sky and the sun as an upright face turned back to the pane), else the ground below the
   horizon and the sky above it */
vec3 openSeen(vec3 p,vec3 n,vec3 r,bool one){
 vec3 sky=one?lookSkyOne(r):uLook.w>0.?lookLin(lookSky(r)):lookLin(finish(uSky,vec3(0.)));
 vec3 ground=one?uLookDown:lookLin(finish(vec3(.42,.43,.38),vec3(0.)));
 if(r.z<-.05)return ground;
 if(uGlass.y>.5){
  float t=.5;vec3 qp=p;
  for(int i=0;i<64;i++){
   vec3 q=p+r*t;
   if(q.z>uGlass.z)break;
   float top=texture(uOcc,vec2(q.x*uOccMap.x,q.y*uOccMap.y)).r;
   /* a metre clear of its own wall first, so a ray along the facade does not meet the house it leaves */
   if(q.z<top-.04&&dot(q-p,n)>1.){
    vec3 nf=-normalize(vec3(r.xy,0.)+vec3(1e-5,0.,0.));
    if(!one)return lookLin(finish(vec3(.58),vec3(0.)));
    float s=max(dot(nf,uLookSun.xyz),0.);
    if(s>0.)s*=lookShadow(qp,nf)*cloudSunT(qp);
    return .3*lookIrrOne(nf,s);
   }
   qp=q;t+=max(.45,t*.06);
  }
 }
 return r.z<0.?mix(sky,ground,clamp(-r.z*20.,0.,1.)):sky;
}
void main(){
 vec3 p=vPos,n=normalize(vNormal);
 vec3 V=uEye.w>.5?normalize(uEye.xyz-p):normalize(uEye.xyz);
 float ci=dot(n,V);
 if(ci<=0.)discard;
 ci=min(ci,1.);
 bool one=uLookFx.x>.5&&uLook.w>0.;
 float a=vColor.a,tau=pow(1.-a,2.2);
 /* which side the eye is on: a room (the interior light's map says so a step off the pane toward the eye) or the open */
 vec3 lamp=staticLux(p,n);
 bool room=gDF<.999;float df=gDF;
 /* the body's own colour, lit as the boxes are; nothing worth the work in clear glass */
 vec3 body=vec3(0.);
 if(a>.02){
  float shade=n.z>.5?1.:n.z<-.5?.5:.705+.045*n.x+.135*n.y;
  vec3 c=vLit>.5?vColor.rgb*shade:vColor.rgb;
  if(uLook.w>0.&&vLit>.5)c=lookFace(vColor.rgb,p,n);
  body=lookLin(finish(c,lamp+(uLitN>0?litLux(p,n,1):vec3(0.))+pointLux(p,n,0.,true)+fillLux(p)))*pow(a,2.2);
 }
 vec3 r=reflect(-V,n),Lr;
 gLookE=vec3(-1.);
 if(room){
  /* the room: its walls and its things (0.45 of the light on them) a couple of metres back, where the ray meets them */
  vec3 h=vec3(r.xy,0.);float hl=length(h);h=hl>1e-3?h/hl:-vec3(n.xy,0.);
  vec3 lq=staticLux(vec3(p.xy+h.xy*2.,p.z),-h);
  if(gDF>=.999){gDF=df;lq=lamp;}
  Lr=lookLin(finish(vec3(.73),lq));
 }else{
  gDF=1.;
  Lr=openSeen(p,n,r,one);
  /* the sun mirrored, where it shines on the pane */
  if(one&&dot(n,uLookSun.xyz)>0.){
   float sv=lookShadow(p,n)*cloudSunT(p);
   if(sv>0.)Lr+=uLookSunCol*sv*GK*exp(-2.*GK*(1.-dot(r,uLookSun.xyz)));
  }
 }
 /* the lamps, flares and fires on the eye's side, mirrored: lux on the pane spread over the mirror's lobe */
 if(one)for(int i=0;i<16;i++){
  if(i>=uLightCount)break;
  vec4 L=uLightPos[i];vec3 d=L.xyz-p;float d2=dot(d,d);
  if(d2>=L.w*L.w)continue;
  vec3 l=d*inversesqrt(max(d2,1e-6));
  if(dot(n,l)<=0.)continue;
  vec3 b=lightBeam(i,l);if(b.r+b.g<=0.)continue;
  Lr+=uLightCol[i].rgb*b/max(d2,.25)*uLookLux*GK*exp(-2.*GK*(1.-dot(r,l)));
 }
 /* the pane: both faces, each polarisation */
 vec2 rr=fresnelSP(ci),t1=1.-rr,dd=1.-rr*rr*tau*tau;
 vec2 Rp=rr+t1*t1*rr*tau*tau/dd,Tp=t1*t1*tau/dd;
 float R=.5*(Rp.x+Rp.y),T=.5*(Tp.x+Tp.y);
 /* the air between the eye and the pane: it veils the pane's own light; what comes through was veiled in the copy */
 float f=hazeFade(p);
 vec3 S=one?lookSkyOne(-V):uLook.w>0.?lookLin(lookSky(-V)):lookLin(uSky);
 vec3 own=f*(R*Lr+body)+(1.-T)*(1.-f)*S;
 float tA=pow(T,.4545);
 if(uGlass.x>.5){
  vec3 G=texelFetch(uWorld,ivec2(gl_FragCoord.xy),0).rgb;
  outColor=vec4(lookEnc(T*lookLin(G)+own)-tA*G,1.-tA);
 }else outColor=vec4(lookEnc(own),1.-tA);
}`;

/* Thick segments: limbs, rifles, trunks, barrels, tracers. Expanded in screen space from the
   two projected ends, so the width is in pixels exactly as the 2D renderer's lineWidth was —
   `max(minPx, k·metres)` — and the depth is interpolated along the segment, so a leg behind a
   wall is behind the wall. Round caps are cut in the fragment shader. */

const SEG_VS=`#version 300 es
layout(location=0)in vec2 aCorner;      // x: 0..1 along, y: -1..1 across
layout(location=1)in vec4 iA;           // xyz, width metres
layout(location=2)in vec4 iB;           // xyz, min width px
layout(location=3)in vec4 iColor;
layout(location=4)in float iFlags;      // 1 round caps, 2 additive glow, 4 shaded, 8 a leaf clump, 16-240 the pattern;
                                        // (Dressed) 256 and up: the far end's width in mm (none: as wide as the near end)
uniform mat4 uMVP;
uniform vec2 uViewport;                  // device pixels
uniform float uPxPerMetre;               // device px (in perspective: the focal length, in device px)
uniform float uDpr;
uniform float uPersp;                    // 1 when the camera is a man's eye rather than the map's
uniform float uNearW;                    // the eye's near cut, metres (a hand's pass cuts much nearer)
out vec4 vColor;out vec2 vLocal;flat out float vFlags;flat out float vLen;flat out float vHalf;out vec3 vWorld;
out vec2 vMetres;flat out float vSeed;flat out float vRad;
/* (Dressed) A TAPERED SEGMENT, a limb as it is: a round end at each joint, each its own width, the sides straight between
   them (a thigh 0.19 m at the hip and 0.16 at the knee). vEnds: the half widths at the near and far ends, px; vRadB the far
   end's radius, m. An even segment has both the same, and every line below draws it exactly as before. */
flat out vec2 vEnds;flat out float vRadB;
/* the segment's own axis, and the world's direction of "across it" on the screen (the eye's right and up, uCamR/uCamU), from
   which the duel's light rebuilds a round limb's normal (Duel 6.5) */
uniform vec3 uCamR;uniform vec3 uCamU;
flat out vec3 vAxis;flat out vec3 vSide;
/* (Dressed) toward the eye: from its place through an eye, the map's one direction over the map (as LIGHT_GLSL's readers) */
uniform vec3 uView;uniform vec4 uHaze;
void main(){
 vec4 a=uMVP*vec4(iA.xyz,1.),b=uMVP*vec4(iB.xyz,1.);
 vWorld=mix(iA.xyz,iB.xyz,aCorner.x);
 float lenM=length(iB.xyz-iA.xyz);
 vAxis=lenM>1e-5?(iB.xyz-iA.xyz)/lenM:vec3(0.,0.,1.);vSide=uCamR;
 vMetres=vec2(aCorner.x*lenM,aCorner.y*iA.w*.5);
 vSeed=fract(lenM*7.31+iA.w*13.7);vRad=iA.w*.5;
 float wBm=iFlags>=256.?floor(iFlags/256.)*.001:iA.w;vRadB=wBm*.5;
 /* Through a perspective eye: the part of the segment behind the eye is cut off, and it is as wide as
    its distance makes it. In the map view w is exactly one and none of this changes anything. */
 float pxm=uPersp>.5?0.:uPxPerMetre;
 /* (Dressed) how much of the segment is drawn: through an eye, the part in front of the near cut (for vSide's test below) */
 float ta=0.,tb=1.;
 if(uPersp>.5){
  float N=uNearW;
  if(a.w<N&&b.w>=N)ta=(N-a.w)/(b.w-a.w);
  if(b.w<N&&a.w>=N)tb=1.-(N-b.w)/(a.w-b.w);
  pxm=uPxPerMetre;
  if(a.w<N&&b.w<N){gl_Position=vec4(2.,2.,2.,1.);vColor=iColor;vFlags=iFlags;vLen=0.;vHalf=0.;vEnds=vec2(0.);vLocal=vec2(0.);return;}
  if(a.w<N)a=mix(a,b,(N-a.w)/(b.w-a.w));
  if(b.w<N)b=mix(b,a,(N-b.w)/(a.w-b.w));
  pxm=uPxPerMetre/(.5*(a.w+b.w));
 }
 vec2 sa=(a.xy/a.w*.5+.5)*uViewport,sb=(b.xy/b.w*.5+.5)*uViewport;
 vec2 d=sb-sa;float len=length(d);
 vec2 dir=len>1e-4?d/len:vec2(1.,0.);
 vec2 nrm=vec2(-dir.y,dir.x);
 vSide=uCamR*nrm.x+uCamU*nrm.y;
 /* (Dressed) "across" the segment in the world, from the view itself: square to the eye's line and the segment's, turned
    to whichever way puts it on the drawn ribbon's +across side on the screen. The eye's axes (uCamR, uCamU) are set only
    while the one light is on; over the map and in the plain light they were stale or nought, and so was this. */
 {vec3 mid=mix(iA.xyz,iB.xyz,.5*(ta+tb)),Ve=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-mid):uView,sw=cross(Ve,vAxis);float sl=length(sw);
  vec4 m0=uMVP*vec4(mid,1.);
  if(sl>1e-5&&m0.w>1e-4){sw/=sl;vec4 m1=uMVP*vec4(mid+sw*.05,1.);
   if(m1.w>1e-4){vSide=dot((m1.xy/m1.w-m0.xy/m0.w)*uViewport,nrm)<0.?-sw:sw;}}}
 float w=max(iB.w*uDpr,iA.w*pxm),wB=wBm==iA.w?w:max(iB.w*uDpr,wBm*pxm);
 /* the quad as wide as the wider end; the fragment shader cuts the taper out of it (segHalf) */
 float half_=max(w,wB)*.5;
 vEnds=vec2(w,wB)*.5;
 float round_=mod(iFlags,2.);
 float cap=round_>.5?half_:0.;
 float t=aCorner.x;
 vec2 s=mix(sa,sb,t)+dir*(t<.5?-cap:cap)+nrm*aCorner.y*half_;
 float z=mix(a.z/a.w,b.z/b.w,t);
 gl_Position=vec4(s/uViewport*2.-1.,z,1.);
 vColor=iColor;vFlags=iFlags;vLen=len;vHalf=half_;
 vLocal=vec2(t*len+(t<.5?-cap:cap),aCorner.y*half_);
}`;
/* (Dressed) A segment's half width where a pixel is along it (px), and whether the pixel is outside it. An even segment
   is its own width all along; a tapered one goes straight from its near end's to its far end's, and past either end is
   that end's round cap (radius the end's own half width). The two sides meet each cap where it is as wide as they are,
   so the outline has no step; they are not quite the tangent of the caps' circles (for a thigh, 0.19 m to 0.16 over 0.43
   m, the two lean 2 degrees apart: nothing an eye finds). The battle's limbs, the sun's and the flash's shadows of them
   all cut by these. */
const SEG_HALF_GLSL=`
float segHalf(vec2 local,float len,vec2 ends){
 if(ends.x==ends.y)return ends.x;
 return mix(ends.x,ends.y,clamp(local.x/max(len,1e-4),0.,1.));
}
bool segOut(vec2 local,float len,vec2 ends,bool round_){
 float h=segHalf(local,len,ends);
 if(round_){float x=local.x,dx=x<0.?x:x>len?x-len:0.;return dx*dx+local.y*local.y>h*h;}
 return ends.x!=ends.y&&abs(local.y)>h;
}`;
/* (Clearance 7.127) Two of them: the flat one as it was, for everything static and the hand's own view; and one that
   writes each pixel at its depth on the round limb it draws, for the men, their weapons and their kit (gl-world.js
   draws the moving segments with it). A shader that writes its depth loses the early depth test, so the trees and
   posts keep the first. */
function segFS(depth     ){return `#version 300 es
precision highp float;
in vec4 vColor;in vec2 vLocal;flat in float vFlags;flat in float vLen;flat in float vHalf;in vec3 vWorld;
in vec2 vMetres;flat in float vSeed;flat in vec3 vAxis;flat in vec3 vSide;flat in vec2 vEnds;
${depth?'flat in float vRad;flat in float vRadB;uniform mat4 uMVP;uniform vec4 uEye;':''}
${SEG_HALF_GLSL}
uniform float uSolid;                    // 1: a trunk or a pole seen from beside it is not see-through
/* (Lightning strikes) a glow of pattern 15 is a light too bright for a colour to carry (a lightning channel): its alpha is a share of
   1e5 cd/m2, which uHot turns into the picture's own units through the eye's exposure (gl-world.ts hotGain) */
uniform float uHot;
${LIGHT_GLSL}
${CAMO_GLSL}
out vec4 outColor;
/* a round limb's normal where this pixel is across it (a: -1..1): toward the eye at the middle, square to it at the edges.
   (Dressed) b: how far past an end this pixel is, over the radius there (-1..1; 0 along the sides), so a round end is lit as
   the ball it is, not as the limb going on; and the eye's way from its place through an eye, the map's one way over the map,
   where uHaze is nought and the limb had been lit as seen from the map's corner. */
vec3 limbNormal(float a,float b){
 vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vWorld):uView,ax=vAxis;
 vec3 Vp=V-ax*dot(V,ax);float l=length(Vp);Vp=l>1e-4?Vp/l:V;
 vec3 sd=vSide-ax*dot(vSide,ax)-Vp*dot(vSide,Vp);float m=length(sd);sd=m>1e-4?sd/m:vec3(0.);
 a=clamp(a,-1.,1.);b=clamp(b,-1.,1.);
 return normalize(Vp*sqrt(max(0.,1.-a*a-b*b))+sd*a+ax*b);
}
void main(){
 float f=vFlags;
 bool round_=mod(f,2.)>.5;
 bool glow=mod(floor(f/2.),2.)>.5;
 bool shaded=mod(floor(f/4.),2.)>.5;
 /* (Dressed) a man's cloth and skin (8): lit as round by the battle's sun in its own light too (bodyShade) */
 bool cloth=mod(floor(f/8.),2.)>.5;
 float hl=segHalf(vLocal,vLen,vEnds);
 float across=vLocal.y/max(hl,.001);
 if(segOut(vLocal,vLen,vEnds,round_))discard;
 float along=round_?(vLocal.x<0.?vLocal.x:vLocal.x>vLen?vLocal.x-vLen:0.)/max(hl,.001):0.;
 vec3 c=vColor.rgb;
 float pat=mod(floor(f/16.),16.);
 if(pat>.5&&pat<14.5&&!glow)c=camo(c,pat,vMetres,vSeed,vHalf);
 /* in the duel's own light the limb is lit as the round thing it is, in place of the drawn shading */
 vec3 nb=vec3(0.);
 bool sunLit=cloth&&shaded&&bodySunOn();
 if(uLook.w>0.&&!glow){nb=limbNormal(across,along);c=lookBody(c,vWorld,nb);}
 else if(sunLit){nb=limbNormal(across,along);c*=bodyShade(nb);}
 else if(shaded)c*=.8+.28*sqrt(max(0.,1.-across*across))-.08*across;
 if(glow){
  float a=vColor.a*(1.-abs(across)*.7)*hazeFade(vWorld);
  if(abs(pat-15.)<.5){outColor=vec4(c*a*uHot,min(1.,a));return;}
  /* (Borrowed light 7.425) a lamp's face, given as the picture's own value (four at the most: twenty times white), its alpha far over any other thing's
     where it is as bright as white: by that the last pass knows that the cones see it, whatever the rest of the eye is used to */
  if(abs(pat-14.)<.5){outColor=vec4(c*a*4.,400.*min(1.,a*4.));return;}
  outColor=vec4(c*a,a);   // premultiplied, drawn additively
 }else{
  /* (In the flash) in the one light a limb takes the flash by the side it turns to it; (Dressed) a man's cloth in the
     battle's own light too, as his solid head already did (MESH_FS's cloth) */
  vec3 E=uLook.w>0.||sunLit?bodyLuxN(vWorld,nb):bodyLux(vWorld);
  /* (The hall 7.192) pattern 9 is metal (the Lab's silvered suit): its shine added to the light it takes */
  if(abs(pat-9.)<.5)E+=metalLux(vWorld,dot(nb,nb)>0.?nb:limbNormal(across,along),48.);
  /* (One gun 7.375) pattern 13 is a gun's finish on a round part (a barrel, a telescope's tube): the sheen its flat
     parts have (gunSheen), so a barrel carries the sky as a line along its top */
  if(abs(pat-13.)<.5)c+=gunSheen(vWorld,dot(nb,nb)>0.?nb:limbNormal(across,along));
  outColor=vec4(haze(finish(c,E),vWorld),max(vColor.a,uSolid));
 }
${depth?`
 /* (Clearance 7.127) the round thing it is, in depth as well as in shade: the pixel is written where the near side of the
    limb is, its radius toward the eye at its middle and nothing at its edges (a ball at a round end), not at its axis.
    The axis alone put a rifle held in front of a man's chest behind the chest's own axis whenever it was on his far
    side of it, and it was drawn inside him. uEye: the eye (w 1), or the direction to it (w 0) for the map's flat view. */
 {
  float ex=round_?(vLocal.x<0.?vLocal.x:vLocal.x>vLen?vLocal.x-vLen:0.):0.;
  float q=1.-(ex*ex+vLocal.y*vLocal.y)/max(hl*hl,1e-6);
  vec3 V=uEye.w>.5?normalize(uEye.xyz-vWorld):uEye.xyz;
  /* (Dressed) a tapered limb as deep here as it is wide here */
  float rM=vRad==vRadB?vRad:mix(vRad,vRadB,clamp(vLocal.x/max(vLen,1e-4),0.,1.));
  vec4 c4=uMVP*vec4(vWorld+V*rM*sqrt(max(q,0.)),1.);
  gl_FragDepth=glow||c4.w<=1e-5?gl_FragCoord.z:clamp(c4.z/c4.w*.5+.5,0.,1.);
 }`:''}
}`;}
const SEG_FS=segFS(false),SEG_FS_DEPTH=segFS(true);

/* Round billboards with a flat depth: heads, droplets, canopies, sparks. `squash` is the
   ellipse's height over its width, which is how a head drawn as k·.12 by k·.115 stays that. */
const DISC_VS=`#version 300 es
layout(location=0)in vec2 aCorner;       // -1..1
layout(location=1)in vec4 iPos;          // xyz, radius metres
layout(location=2)in vec4 iParam;        // min radius px, squash, flags, unused
layout(location=3)in vec4 iColor;
uniform mat4 uMVP;uniform vec2 uViewport;uniform float uPxPerMetre;uniform float uDpr;uniform float uPersp;uniform float uNearW;
/* Living ground (ground-life.js): a crown or a bush in the wind. uSway: the wind (x, y m/s), the drawing's clock (s), on:
   set only for the static canopies' pass, 0 for every other disc. uSwayG/uSwayM: the ground's heights (gl-world.js
   groundTexture), 1/w, 1/h, on. A shaded disc (a crown's mass, a bush) leans down the gust's way by the drag on it (as the
   square of the wind there, sward.js's field) and swings about that lean in a wave that runs downwind at the wind's speed,
   so a wood moves the way a gust goes through it, tree after tree; a bush, low in the slower air, shakes a few centimetres.
   Drawing only. */
uniform vec4 uSway;
uniform sampler2D uSwayG;uniform vec4 uSwayM;
/* The cut-away (7.33, gl-world.js cutBind): on the map, where a man of the battle is on the screen, a clump of leaf (flag 8)
   nearer the eye than he is and over him is thinned, so the men and the ground under the woods are never lost behind
   leaves. uCut[i]: his place on the screen (px), his depth (as gl_Position.z/w), how far round him to clear (px). Drawing
   only; uCutN is 0 in every other pass and from a man's eyes. */
uniform vec4 uCut[48];uniform int uCutN;
/* (Crowns) The crown a clump of leaf belongs to, as the battle has it (trees.js: where it stands, its shape, how thick its
   leaves are), two texels of uCrowns to a crown (gl-world.js crownsTex), found by the crown's number and one in iParam.x
   (a clump of leaf has no least size in pixels): its middle and radius, then its half height, its leaves' extinction per
   metre (sigma), its shape and what the crown's own leaves scatter back into it. Nought where a clump has no crown. */
uniform highp sampler2D uCrowns;uniform float uCrownsOn;
flat out vec4 vCrownC;flat out vec4 vCrownK;flat out vec3 vCrown0;flat out float vRadM;
${GUST_GLSL}
out vec2 vLocal;out vec4 vColor;flat out float vFlags;out vec3 vWorld;flat out float vRpx;out vec2 vMetres;
flat out float vSeed;flat out float vCut;
flat out vec3 vDR;flat out vec3 vDU;uniform vec3 uView;uniform vec4 uHaze;
void main(){
 vSeed=abs(iParam.w);vCut=0.;
 bool lf=mod(floor(iParam.z/8.),2.)>.5;
 vCrownC=vec4(0.);vCrownK=vec4(0.);vCrown0=vec3(0.);vRadM=iPos.w;
 vec3 P=iPos.xyz;
 if(uSway.w>.5&&mod(floor(iParam.z/4.),2.)>.5){
  float g=uSwayM.z>.5?texture(uSwayG,P.xy*uSwayM.xy).r:0.;
  float up=clamp((P.z-g-1.6)/10.,0.,1.),low=clamp((P.z-g-.2)/1.2,0.,1.)*(1.-up);
  float s=length(uSway.xy);
  if((up>0.||low>0.)&&s>.05){
   vec3 G=gustDir(P.xy);
   vec2 d=length(G.xy)>.01?normalize(G.xy):uSway.xy/s,n=vec2(-d.y,d.x);float t=uSway.z,k=1.3/max(s,.5);
   float sf=G.z>0.?G.z:s;
   float along=dot(P.xy,d),lean=min(.35,.006*sf*sf),wave=sin(t*1.3-along*k)*.6+sin(t*2.1-along*k*1.6+dot(P.xy,n)*.13)*.4;
   float a=pow(up,1.5);
   P.xy+=d*a*(lean+(.03+.022*sf)*wave)+n*a*(.012+.01*sf)*sin(t*1.7+dot(P.xy,vec2(.41,.37)));
   /* a bush: a quicker shake, smaller, in the slower air near the ground */
   P.xy+=(d*sin(t*3.1-along*k*1.3+dot(P.xy,n)*.4)+n*.5*sin(t*4.3+dot(P.xy,vec2(.73,.29))))*low*(.006+.006*sf);
  }
 }
 /* the crown moved as this clump was by the wind, so the clump keeps its place in it (vCrown0: where it stands still) */
 if(lf&&iParam.x>.5&&uCrownsOn>.5){
  int id=int(iParam.x+.5)-1;ivec2 at=ivec2((id%512)*2,id/512);
  vec4 A=texelFetch(uCrowns,at,0);vCrownK=texelFetch(uCrowns,at+ivec2(1,0),0);
  vCrown0=A.xyz;vCrownC=vec4(A.xyz+P-iPos.xyz,A.w);
 }
 vec4 c=uMVP*vec4(P,1.);vWorld=P;
 vLocal=aCorner;vColor=iColor;vFlags=iParam.z;vMetres=aCorner*iPos.w;vRpx=0.;
 if(uPersp>.5&&c.w<uNearW){gl_Position=vec4(2.,2.,2.,1.);return;}
 /* (Dressed) the screen's right and up in the world at this ball, for its normal in the battle's own light, where the eye's
    axes (uCamR, uCamU) are not set: two directions square to the eye's line, e1 and e2, put through the projection, and the
    two that land on the screen's +x and +y solved from where they land (a 2 by 2 inverse). Exact through a rolled eye, an eye
    looking straight down and the map's oblique view; taking the world's up for the screen's had lit a ball up to 90 degrees
    off in the first two. */
 vDR=vec3(1.,0.,0.);vDU=vec3(0.,0.,1.);
 {vec3 Ve=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-P):uView;
  if(dot(Ve,Ve)>.25){vec3 t=abs(Ve.z)<.95?vec3(0.,0.,1.):vec3(1.,0.,0.),e1=normalize(cross(t,Ve)),e2=cross(Ve,e1);
   vec4 c1=uMVP*vec4(P+e1*.05,1.),c2=uMVP*vec4(P+e2*.05,1.);
   if(c.w>1e-4&&c1.w>1e-4&&c2.w>1e-4){vec2 s0=c.xy/c.w,s1=(c1.xy/c1.w-s0)*uViewport,s2=(c2.xy/c2.w-s0)*uViewport;
    float det=s1.x*s2.y-s2.x*s1.y;
    if(abs(det)>1e-6){mat2 Mi=inverse(mat2(s1,s2));vec2 kx=Mi*vec2(1.,0.),ky=Mi*vec2(0.,1.);
     vDR=normalize(e1*kx.x+e2*kx.y);vDU=normalize(e1*ky.x+e2*ky.y);}}}}
 float pxm=uPersp>.5?uPxPerMetre/c.w:uPxPerMetre;
 /* (Crowns) a clump of a few pixels is drawn without its gaps (below), so it is drawn smaller by what its crown lets
    through: a crown covers 1 - Tbar of its disc (crownsTex), so its clumps that share of their area, and a thin crown far
    off reads as thin as it is near to */
 float rm=iPos.w;
 if(vCrownK.y>0.)rm*=mix(sqrt(clamp(4.*vCrownK.w,0.,1.)),1.,smoothstep(2.5,10.,iPos.w*pxm));
 float r=max((lf?0.:iParam.x)*uDpr,rm*pxm);
 vRpx=r;
 vec2 sc=(c.xy/c.w*.5+.5)*uViewport;
 if(uCutN>0&&mod(floor(iParam.z/8.),2.)>.5){
  float z=c.z/c.w;
  for(int i=0;i<48;i++){
   if(i>=uCutN)break;
   vec4 q=uCut[i];
   if(z>=q.z||q.z>=1.&&iParam.w<0.)continue;   // the middle of the screen thins crowns, not the bushes and hedges on the ground
   float e=length(sc-q.xy)-r*.7;
   vCut=max(vCut,1.-smoothstep(q.w*.65,q.w,e));
  }
 }
 vec2 s=sc+vec2(aCorner.x*r,aCorner.y*r*iParam.y);
 /* a clump of leaf is a ball, not a card: its depth is its near side's (four fifths of its radius toward the eye), so the
    leaf over a hedge's face or round a trunk is in front of what it grows round, as it would be, and not half behind it.
    The near side is the point that much nearer, so both c.z and c.w move: on the map w is 1 (its row of the matrix is
    nought) and only z moves, but through a perspective eye depth goes as 1/w, and moving z alone (7.33 to 7.36) put a
    bush 30 m off at about 5 m in the depth test, over every man and wall between. Never nearer than the near cut. */
 float zb=0.,zw=0.;
 if(mod(floor(iParam.z/8.),2.)>.5){
  float gw=length(vec3(uMVP[0][3],uMVP[1][3],uMVP[2][3])),dn=.8*iPos.w;
  if(gw>1e-6)dn=min(dn,max(0.,(c.w-uNearW)/gw));
  zb=dn*length(vec3(uMVP[0][2],uMVP[1][2],uMVP[2][2]));zw=dn*gw;
 }
 gl_Position=vec4(s/uViewport*2.-1.,(c.z-zb)/(c.w-zw),1.);
}`;
const DISC_FS=`#version 300 es
precision highp float;
in vec2 vLocal;in vec4 vColor;flat in float vFlags;in vec3 vWorld;flat in float vRpx;in vec2 vMetres;
flat in float vSeed;flat in float vCut;
flat in vec4 vCrownC;flat in vec4 vCrownK;flat in vec3 vCrown0;flat in float vRadM;
flat in vec3 vDR;flat in vec3 vDU;     // (Dressed) the screen's right and up in the world here (DISC_VS)
uniform float uSolid;                    // 1: a tree's crown from beside it is foliage, not a haze
uniform vec3 uCamR;uniform vec3 uCamU;   // the eye's right and up in the world (Duel 6.5: a ball's normal)
uniform float uPersp;
${LIGHT_GLSL}
${CAMO_GLSL}
out vec4 outColor;
${CROWN_GLSL}
/* A clump of leaf (7.33, flag 8: gl-world.js leafClump): not a disc but a mass of leaves. Its outline is broken by two
   octaves of noise over the clump (lobes a third of it across) and, where it is pixels enough to show them, by leaf groups
   about 20 cm across in its own metres; there are gaps of light through it, more toward its edge and more in an open crown
   (a birch); within it the groups of leaves catch the light and the hollows between them are dark, lighter toward its top.
   vSeed: the clump's number (whole part) and how open it is (fraction). Below a few pixels a clump is drawn as what its
   leaves average to, so a far wood does not shimmer. */
float leafH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float leafN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(leafH(i),leafH(i+vec2(1,0)),f.x),mix(leafH(i+vec2(0,1)),leafH(i+vec2(1,1)),f.x),f.y);}
void main(){
 float d=dot(vLocal,vLocal);
 if(d>1.)discard;
 bool glow=mod(floor(vFlags/2.),2.)>.5;
 bool shaded=mod(floor(vFlags/4.),2.)>.5;
 bool leaf=mod(floor(vFlags/8.),2.)>.5&&!glow;
 float lit=1.;
 /* (Crowns) a clump of a crown the battle knows, seen through an eye: what shows through it and how it is lit are the
    crown's own (below) */
 bool crown=leaf&&vCrownK.y>0.&&uPersp>.5;
 float lm=0.,ls=.5,dl=0.,hol=0.,tex=1.;vec3 nb=vec3(0.,0.,1.);vec2 hv=vec2(1.,0.);
 if(leaf){
  float seed=floor(vSeed),open=fract(vSeed),det=smoothstep(2.5,10.,vRpx);
  vec2 s1=vec2(fract(seed*.1031),fract(seed*.0713))*97.;
  float rr=sqrt(d);
  float blob=leafN(vLocal*1.6+s1)*.6+leafN(vLocal*3.3+s1.yx)*.3;
  float fine=leafN(vMetres*5.+s1.yx),fine2=leafN(vMetres*10.5+s1);
  float edge=.5+.55*blob-det*(.1*fine2+.05);
  if(rr>edge)discard;
  float inner=rr/max(edge,.01);
  /* the leaves themselves, when a leaf is pixels enough across to be one: two scatters of them (cells some 7 and 5 cm in the
     clump's own metres), each an ellipse about 7 by 4 cm turned its own way and lit its own shade. Toward the edge of the
     clump the outline is the leaves' (what is not a leaf there is sky), and inside, where no leaf is, it is dark, or in an
     open crown a gap of light */
  vec2 lp=vMetres*13.+s1;vec2 fw=fwidth(lp);dl=smoothstep(2.5,7.,1./max(max(fw.x,fw.y),1e-4));
  if(dl>0.)for(int k=0;k<2;k++){
   vec2 g=lp*(k==0?1.:1.37)+float(k)*5.3,cc=floor(g),f=fract(g)-.5,o=(vec2(leafH(cc),leafH(cc+3.1))-.5)*.45;
   float an=leafH(cc+7.7)*6.283,ca=cos(an),sa=sin(an);vec2 q=f-o;q=vec2(q.x*ca+q.y*sa,-q.x*sa+q.y*ca);
   float m=1.-smoothstep(.78,.98,length(q*vec2(2.,3.4)));
   if(m>lm){lm=m;ls=leafH(cc+1.3);}
  }
  if(crown){
   /* (Crowns) What the eye sees through a crown is what the battle's men see through it (trees.js foliageSee): of the
      lines through L metres of its leaves the share e^(-sigma L) pass clean through, sigma the crown's own. L is this
      pixel's line through the crown's shape (or through the clump, where the clump stands out of it), and every clump of
      the crown takes the same chance at this pixel, from noise laid on a plane across the crown's middle facing the eye
      (smoothstep(.03,.97) of it is even to within a hundredth), so where clumps lie one behind another they open the
      same gap and the crown as a whole lets through what the battle says. Leaf-sized gaps close to, leaf groups' further
      off, none on a clump of a few pixels (a far wood is drawn as its leaves average to, so it does not shimmer). */
   vec3 E=uHaze.xyz;
   nb=normalize(normalize(E-vWorld)*sqrt(1.-d)+uCamR*vLocal.x+uCamU*vLocal.y);
   vec3 Dv=normalize(vWorld+nb*vRadM-E);
   hv=crownHit(E,Dv,vCrownC,vCrownK);
   float Tv=exp(-vCrownK.y*max(max(0.,hv.y-max(hv.x,0.)),2.*vRadM*sqrt(1.-d)));
   vec3 Vc=normalize(E-vCrown0);float dv=dot(Dv,Vc);
   vec3 X=E+Dv*(dot(vCrown0-E,Vc)/min(dv,-1e-3))-vCrown0;
   vec2 cp=vec2(dot(X,uCamR),dot(X,uCamU)),cs=vec2(fract(vCrown0.x*.137),fract(vCrown0.y*.173))*91.;
   float u=smoothstep(.03,.97,leafN(cp*4.5+cs));
   if(dl>.5){if(lm<.5&&(inner>.8||u<Tv))discard;}
   else if(u<Tv*det)discard;
   /* how deep among the crown's leaves this pixel's leaf lies, as an even chance (its light, below): leaf groups some 45 cm
      across in the clump's own metres, and close to a leaf a little nearer and the dark between leaves a little deeper;
      and each leaf a little its own green (tex: its colour, not its light) */
   hol=clamp(smoothstep(.03,.97,leafN(vMetres*2.2+s1))+dl*(lm>.5?-.1*ls:.15),0.,1.);
   tex=mix(.9+.2*fine2,lm>.5?.84+.32*ls:.9,dl);
  }
  else{
   if(dl>.5&&lm<.5&&(inner>.8||fine<.05+.32*open))discard;
   if(dl<=.5&&fine<(.05+.32*open)*smoothstep(.3,1.,inner)*det)discard;
  }
  /* the screen door of the cut-away: a thinned clump keeps a lace of its leaves, and what is gone writes no depth */
  if(vCut>.01){ivec2 g=ivec2(gl_FragCoord.xy)&3;int a=g.x^g.y;float b=(float(((a&1)<<3)|((g.y&1)<<2)|(a&2)|((g.y&2)>>1))+.5)/16.;if(b<vCut*.9)discard;}
  lit=mix(.97-.1*inner*inner,.78+.38*fine+.16*fine2-.14*inner*inner,det)+.12*vLocal.y;
  lit*=mix(1.,mix(.6,.82+.4*ls,lm),dl);
 }
 vec3 c=vColor.rgb;
 float pat=floor(vFlags/16.);
 if(pat>.5)c=camo(c,pat,vMetres,.37,vRpx*.5);
 /* (In the flash) the ball's own normal where it is known (a head or a hand in the one light); else none (z below -2) */
 vec3 nd=vec3(0.,0.,-9.);
 if(crown&&uLook.w>0.&&uLookFx.x>.5){
  /* (Crowns) In the one light a crown is a volume of leaves. The pixel shows leaves at a point p under the clump's
     near skin. The sun's beam reaches p through the leaves between it and the sun, a share e^(-sigma Ls) of it, Ls the
     way from p out of the crown toward the sun (Beer and Lambert), and only as far as anything else lets it come to the
     crown (the sun's depth map where the beam enters, the cloud's shadow). A leaf sends on what reaches it by its two
     faces: back off the face it falls on (green, its colour) and through the leaf from the face behind, yellow-green
     (a leaf passes on 0.7, 0.95 and 0.2 of what it reflects at a screen's red, green and blue: PROSPECT's leaf). With
     leaves turned every way (a sphere's spread of them, Ross 1981) their light toward the eye at an angle beta between
     the beam's way and the eye's is F = 2/(3 pi) [(sin b - b cos b) + t/r (sin b + (pi - b) cos b)] of a face square to
     the beam: two thirds of it with the sun behind the eye, two thirds of the light through them looking into the sun,
     which is the rim a crown has against a low sun. The sky and the ground light p by how its clump is turned, through
     the leaves between p and the crown's skin: e^(-sigma d k), d its depth, k from 1.65 at the skin to 1 at the heart
     (the integral over the sky's directions out of a ball of leaves, fitted). And the crown's own leaves send on, both
     ways, what they take of the beam, spread through the crown: the beam times (1 - Tbar)/4 (Tbar the share a ball of
     leaves that thick lets through) times the leaves' own (1 + t/r) r, a second time green. */
  vec3 V=normalize(uHaze.xyz-vWorld),s=uLookSun.xyz;
  /* the leaf this pixel shows is where its line from the eye first meets a leaf in the crown: along Lv metres of leaves
     the first lies at a depth l with a chance falling as e^(-sigma l), so l = -ln(1 - u (1 - e^(-sigma Lv)))/sigma for an
     even u (here the leaf texture's hollowness: a leaf near the skin, a hollow deeper). Where the line grazes the crown
     its leaves are in the thin skin facing the sun as well, and they take the beam: the rim. Off the crown's shape, the
     clump's own skin. */
  vec3 Dv=normalize(vWorld+nb*vRadM-uHaze.xyz);
  float Lv=hv.y-max(hv.x,0.);
  vec3 p=vWorld+nb*vRadM*(1.-.45*hol);
  if(Lv>.02){float sv=max(vCrownK.y,1e-3);p=uHaze.xyz+Dv*(max(hv.x,0.)-log(1.-clamp(hol,.02,.98)*(1.-exp(-sv*Lv)))/sv);}
  vec2 hs=crownHit(p,s,vCrownC,vCrownK);
  float Ls=max(0.,hs.y-max(hs.x,0.)),Tb=exp(-vCrownK.y*Ls);
  vec3 pin=p+s*(Ls+.3);
  /* what else stops the beam before it comes to the crown: the sun map where it enters, and the leaf map (the other
     crowns) a crown's radius further toward the sun. For a crown no wider than that, a point so far out lies before every
     one of its own leaves on every line near it, so its leaves are not counted again (they are e^(-sigma Ls)); read at
     the skin itself, the map's four texels and its half-float depths put some of them in front of it */
  float vis=lookShadowSun(pin,s)*leafT(pin+s*max(vCrownC.w,vCrownK.x))*cloudSunT(pin);
  vec3 q=p-vCrownC.xyz;q.z*=vCrownC.w/vCrownK.x;
  float dr=clamp(1.-length(q)/vCrownC.w,0.,1.),Td=exp(-vCrownK.y*dr*min(vCrownC.w,vCrownK.x)*(1.65-.65*pow(dr,.6)));
  float cb=clamp(-dot(s,V),-1.,1.),be=acos(cb),sb=sqrt(max(0.,1.-cb*cb));
  const vec3 LTR=vec3(.7,.95,.2);
  vec3 F=.21221*((sb-be*cb)+LTR*(sb+(3.14159265-be)*cb));
  vec3 cl=lookLin(c);
  gLookE=lookIrrOne(nb,0.)*Td+uLookSunCol*vis*(F*Tb+cl*(1.+LTR)*(1.+LTR)*vCrownK.w);
  /* (Borrowed light 7.425) and the light off a cloud a lamp is laid on, by the same law from where it is */
  for(int i=0;i<uLitN;i++){
   vec3 g=uLitP[i].xyz-p;float g2=dot(g,g);g/=sqrt(g2);if(g.z<.02)continue;
   vec2 hg=crownHit(p,g,vCrownC,vCrownK);float Lg=max(0.,hg.y-max(hg.x,0.));
   cb=clamp(-dot(g,V),-1.,1.);be=acos(cb);sb=sqrt(max(0.,1.-cb*cb));F=.21221*((sb-be*cb)+LTR*(sb+(3.14159265-be)*cb));
   float h2=uLitQ[i].x-p.z,q2=h2*h2+g2*(1.-g.z*g.z);
   gLookE+=uLitC[i].rgb*uLookLux*(uLitP[i].w*g.z/g2*leafT(p+g*(Lg+.3+max(vCrownC.w,vCrownK.x)))*(F*exp(-vCrownK.y*Lg)+cl*(1.+LTR)*(1.+LTR)*vCrownK.w)+uLitQ[i].y*h2*h2/(q2*q2)*(.5+.5*nb.z)*Td);
  }
  gLookAdd=vec3(0.);
  c*=tex;
 }
 /* in the duel's own light a head or a hand is lit as the ball it is, in place of the drawn shading */
 else if(uLook.w>0.&&!glow){nd=normalize(normalize(uHaze.xyz-vWorld)*sqrt(1.-d)+uCamR*vLocal.x+uCamU*vLocal.y);c=lookBody(c,vWorld,nd)*(leaf?.6+.4*lit:1.);}
 else if(leaf)c*=lit;
 /* (Dressed) a man's ball (1: a helmet, a head, a hat) in the battle's own light, lit as a ball by its sun (bodyShade), where
    it had been lit from the top of the screen whichever way the sun stood */
 else if(shaded&&mod(vFlags,2.)>.5&&bodySunOn()){vec3 Ve=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vWorld):uView;
  nd=normalize(Ve*sqrt(max(0.,1.-d))+vDR*vLocal.x+vDU*vLocal.y);c*=bodyShade(nd);}
 else if(shaded)c*=.78+.3*sqrt(1.-d)+.12*vLocal.y;
 if(glow){float a=vColor.a*(1.-d)*hazeFade(vWorld);outColor=vec4(c*a,a);}
 else{
  float al=vColor.a;
  /* among the men (Trees 6.4.7): leaf is solid to its edge, and the pass writes depth, so a near crown hides a far one */
  if(uSolid>.5&&leaf)al=1.;
  else if(uSolid>.5){if(d>.9)discard;al=1.;c*=.82+.3*(1.-d);}
  /* (In the flash) a head or a hand takes the flash by the side it turns to it */
  outColor=vec4(haze(finish(c,nd.z>-2.?bodyLuxN(vWorld,nd):crown&&uLook.w>0.&&uLookFx.x>.5?lampLux(vWorld):bodyLux(vWorld)),vWorld),al);
 }
}`;

/* Soft particles: smoke, dust, fire, flashes, glows, blood mist, shock rings. Depth-tested
   against the world (so smoke behind a building is behind the building) but never written.
   `kind` picks the radial profile; the colour is premultiplied in the shader so one blend
   function serves both the alpha-blended and the additive passes. */
const PART_VS=`#version 300 es
layout(location=0)in vec2 aCorner;
layout(location=1)in vec4 iPos;          // xyz, radius metres
layout(location=2)in vec4 iColor;
layout(location=3)in vec4 iParam;        // kind, squash, inner (ring/hole), rotation
uniform mat4 uMVP;uniform vec2 uViewport;uniform float uPxPerMetre;uniform float uPersp;uniform float uNearW;
precision mediump int;                   // as a fragment shader has it: a uniform of both must be of one precision
${LIGHT_GLSL}
out vec2 vLocal;out vec4 vColor;flat out vec4 vParam;out vec3 vWorld;
/* (Already fought 7.407) What is the same all over a puff, since it is taken at its middle: the lamps' and flares' light on
   it, how much of the sun and of the day reach it, and the air between it and the eye. Worked out here, four times a puff,
   where every pixel of it had worked it out again: a village at night has two thousand puffs over it, sixty deep. */
flat out vec3 vLux;flat out vec3 vDay;flat out vec4 vAir;
void main(){
 vec4 c=uMVP*vec4(iPos.xyz,1.);vWorld=iPos.xyz;
 vLocal=aCorner;vColor=iColor;vParam=iParam;vLux=vec3(0.);vDay=vec3(1.);vAir=vec4(0.);
 if(uPersp>.5&&c.w<uNearW){gl_Position=vec4(2.,2.,2.,1.);return;}
 if(iParam.x<.5||iParam.x>4.5){
  vLux=bodyLux(iPos.xyz)*1.2;vDay=vec3(cloudSunT(iPos.xyz),gDF,gSunT);
  if(uLook.w>0.)vAir=vec4(lookSky(normalize(iPos.xyz-uHaze.xyz+vec3(0.,0.,1e-4))),1.-exp(-lookAir(iPos.xyz)));
  else vAir=vec4(uSky,uHaze.w<=0.?0.:1.-exp(-distance(iPos.xyz,uHaze.xyz)*uHaze.w));
 }else vAir.a=hazeFade(iPos.xyz);
 float pxm=uPersp>.5?uPxPerMetre/c.w:uPxPerMetre;
 float r=max(1.,iPos.w*pxm);
 float cs=cos(iParam.w),sn=sin(iParam.w);
 vec2 o=vec2(aCorner.x*r,aCorner.y*r*iParam.y);
 o=vec2(o.x*cs-o.y*sn,o.x*sn+o.y*cs);
 vec2 s=(c.xy/c.w*.5+.5)*uViewport+o;
 gl_Position=vec4(s/uViewport*2.-1.,c.z/c.w,1.);
}`;
const PART_FS=`#version 300 es
precision highp float;
in vec2 vLocal;in vec4 vColor;flat in vec4 vParam;in vec3 vWorld;flat in vec3 vLux;flat in vec3 vDay;flat in vec4 vAir;
uniform float uTime;
uniform vec3 uCamR;uniform vec3 uCamU;   // the eye's right and up in the world (One light: a puff's roundness)
${LIGHT_GLSL}
out vec4 outColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
/* that noise at p, a step s to its right and a step s above it (s under one). The three mostly lie between the same four points
   of the grid, so each point is hashed once, and two more only where the step passes over into the next square: the same
   numbers for two fifths of the work, which is most of what a puff's pixel costs. */
vec3 noise3(vec2 p,float s){
 vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
 float a=hash(i),b=hash(i+vec2(1,0)),c=hash(i+vec2(0,1)),d=hash(i+vec2(1,1)),lo=mix(a,b,u.x),hi=mix(c,d,u.x);
 vec2 g=f+s,o=step(1.,g);g-=o;g=g*g*(3.-2.*g);
 vec3 r=vec3(mix(lo,hi,u.y),0.,0.);
 if(o.x<.5)r.y=mix(mix(a,b,g.x),mix(c,d,g.x),u.y);else r.y=mix(mix(b,hash(i+vec2(2,0)),g.x),mix(d,hash(i+vec2(2,1)),g.x),u.y);
 if(o.y<.5)r.z=mix(lo,hi,g.y);else r.z=mix(hi,mix(hash(i+vec2(0,2)),hash(i+vec2(1,2)),u.x),g.y);
 return r;
}
/* a puff's lumps, there and a step e either way: three sizes of eddy, each half the last and carrying less (0 to 1, a half on
   the average) */
vec3 lump3(vec2 q,float e){return noise3(q,e)*.55+noise3(q*2.3+7.1,e*2.3)*.3+noise3(q*4.9-3.3,e*4.9)*.15;}
void main(){
 float d=length(vLocal);
 if(d>1.)discard;
 float kind=vParam.x;
 float a;
 vec3 c=vColor.rgb;
 vec2 bump=vec2(0.);float wrap=.6;
 if(kind>4.5){              // 5 the battle's smoke aloft (aloft.ts): a puff by its optical depth
  /* A puff is a Gaussian of smoke only on the average. At any moment the eddies of its own size and smaller have
     pulled it into lumps, thick here and thin there, and what the eye gets through it is e^(-tau) of each line, tau
     the depth through the middle (vParam.z) times the Gaussian across the disc (its edge at two sigma) times the
     lumps. Because of the exponential, thick smoke is solid with hard-edged lumps (a white rope) and the same puff
     spread thin is wisps: nothing here says which, only tau. The lumps' slope tilts the face the light falls on. */
  vec2 q=vLocal*1.7+vec2(vParam.w*3.1,-vParam.w*1.7);float e=.09;
  vec3 L=lump3(q,e);
  float m=.2+1.6*L.x;
  /* (Bursts) drawn wide (kind 5.5): the disc reaches out to where even the middle's depth has fallen to a fiftieth,
     kw sigmas (gl-world.js smokeWide, the same sum), so a thick puff ends at its lumps and not at the disc's rim.
     (Sparks) that last fiftieth goes in the outer fifth of the disc: cut there it was a thin hoop on a clear sky */
  float kw=fract(kind)>.25?max(2.,sqrt(2.*log(max(vParam.z,1.)/.02))):2.;
  a=1.-exp(-vParam.z*exp(-.5*kw*kw*d*d)*(1.-smoothstep(.8,1.,d))*m*m);
  bump=(L.x-L.yz)*(2.2/e)*.09;
  wrap=mix(1.,.3,clamp(vParam.z*.5,0.,1.));
 }
 if(kind<.5){               // 0 soft: smoke, dust, mist — lit by the ambient
  a=1.-smoothstep(0.,1.,d);a*=a;
  float n=noise(vLocal*2.6+vParam.w*3.1)*.5+noise(vLocal*5.3-vParam.w*1.7)*.25;
  a*=.7+n*.6;
 }
 if(kind<.5||kind>4.5){
  /* Smoke and mist are lit by what is round them: a lamp in smoke is a glowing cloud. */
  if(uLook.w>0.){
   if(uLookFx.x>.5){
    /* (One light) a puff is a ball of smoke: its face is the disc's own roundness toward the eye, lit by the sky and
       the ground as any face is; the sun reaches well round it, since a cloud of small particles has no sharp edge
       to its shade; and the lamps' and flares' light (bodyLux) joins as light, so the smoke by a burning flare is lit
       by it, strongly at a few metres and hardly at thirty */
    vec3 n=normalize(uCamR*(vLocal.x+bump.x)+uCamU*(vLocal.y+bump.y)+normalize(uHaze.xyz-vWorld)*sqrt(max(0.,1.-d*d)));
    gLookE=lookIrrOne(n,clamp((dot(n,uLookSun.xyz)+wrap)/(1.+wrap),0.,1.)*vDay.x);
   }else c*=mix(uLookDown,uLookUp,.6)+uLookSunCol*.45;   // and by the duel's sky and sun
  }
  gDF=vDay.y;gSunT=vDay.z;c=finish(c,vLux);
 }else if(kind<1.5){         // 1 glow: emissive, additive
  a=1.-d;a=a*a*(3.-2.*a);
 }else if(kind<2.5){         // 2 ring: a band between inner and 1
  float inner=vParam.z;
  float w=max(.02,(1.-inner)*.5);
  float m=inner+w;
  a=1.-smoothstep(0.,w,abs(d-m));
 }else if(kind<3.5){         // 3 fire: hot core, dirty edge
  a=1.-smoothstep(.15,1.,d);
  float n=noise(vLocal*3.5+vec2(0.,uTime*2.))*.6+.4;
  a*=n;
 }else{                      // 4 hard disc: droplets, embers
  a=1.-smoothstep(.75,1.,d);
 }
 a*=vColor.a;
 /* the air before it (haze and hazeFade, by what the corners say) */
 if(kind<.5||kind>4.5)c=uLook.w>0.&&uLookFx.x>.5?lookEnc(mix(lookLin(c),vAir.rgb,vAir.a)):mix(c,vAir.rgb,vAir.a);else a*=vAir.a;
 outColor=vec4(c*a,a);
}`;

/* Flat ground and wall decals: blood, scorch, brass, pock marks, shadows. One quad per decal,
   oriented by a tangent frame, with the shape cut in the fragment shader. */
const DECAL_VS=`#version 300 es
layout(location=0)in vec2 aCorner;
layout(location=1)in vec4 iPos;          // xyz, size u (half) metres
layout(location=2)in vec4 iAxis;         // tangent u xyz, size v (half) metres
layout(location=3)in vec4 iNormal;       // normal xyz, kind
layout(location=4)in vec4 iColor;
layout(location=5)in vec4 iParam;        // seed, age fade, unused, unused
layout(location=6)in vec4 iClip;         // (Clean edges) how far its face runs from the mark: along -e1, +e1, -e2, +e2 (m)
layout(location=7)in float iClipA;       // the angle of the mark's u from e1, plus ten; 0 (a batch without it): not cut
uniform mat4 uMVP;
out vec2 vLocal;out vec4 vColor;flat out vec4 vParam;flat out float vKind;out vec3 vWorld;
out vec2 vMet;flat out vec4 vClip;flat out vec3 vClipCS;
void main(){
 vec3 u=iAxis.xyz,n=iNormal.xyz,v=cross(n,u);
 vec3 p=iPos.xyz+u*aCorner.x*iPos.w+v*aCorner.y*iAxis.w+n*.012;vWorld=p;
 gl_Position=uMVP*vec4(p,1.);
 vLocal=aCorner;vColor=iColor;vParam=iParam;vKind=iNormal.w;
 vMet=aCorner*vec2(iPos.w,iAxis.w);vClip=iClip;vClipCS=vec3(cos(iClipA-10.),sin(iClipA-10.),step(1.,iClipA));
}`;
const DECAL_FS=`#version 300 es
precision highp float;
in vec2 vLocal;in vec4 vColor;flat in vec4 vParam;flat in float vKind;in vec3 vWorld;
in vec2 vMet;flat in vec4 vClip;flat in vec3 vClipCS;
${LIGHT_GLSL}
out vec4 outColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
/* (Crisp strikes) a strike's shapes: a disc of radius r with an edge a pixel wide, a thin ray out at angle a0 of half
   width w, a broken edge's lobes (the material's grain at this strike, s its hash) */
float smDisc(float d,float r,float aa){return 1.-smoothstep(r-aa,r+aa,d);}
float smRay(float ang,float a0,float d,float w,float aa){float da=abs(mod(ang-a0+3.14159,6.28318)-3.14159)*d;return 1.-smoothstep(w-aa,w+aa,da);}
float smLobe(float ang,float n,float amp,float s){return 1.+amp*(.6*sin(ang*n+s*6.2832)+.4*sin(ang*(n+3.)+s*17.3));}
void main(){
 /* (Clean edges) a mark cut where its face ends: the point s along u, t across, is q1 along e1 and q2 along e2 */
 if(vClipCS.z>.5){
  float q1=vMet.x*vClipCS.x-vMet.y*vClipCS.y,q2=vMet.x*vClipCS.y+vMet.y*vClipCS.x;
  if(q1< -vClip.x||q1>vClip.y||q2< -vClip.z||q2>vClip.w)discard;
 }
 float d=length(vLocal);
 float k=vKind;float a;vec3 c=vColor.rgb;
 float seed=vParam.x;
 if(k<.5){                  // 0 splat: irregular blob (blood)
  float ang=atan(vLocal.y,vLocal.x);
  float edge=.72+.28*noise(vec2(ang*2.2+seed*17.,seed*3.))+.12*noise(vec2(ang*6.+seed,seed*9.));
  if(d>edge)discard;
  a=1.-smoothstep(edge*.8,edge,d)*.35;
 }else if(k<1.5){            // 1 soft: scorch, shadow blobs
  a=1.-smoothstep(0.,1.,d);
  a*=.75+.5*noise(vLocal*3.+seed*11.);
  /* (7.38, round four) a shadow thrown along the sun (vParam.z one: a crown's, a man's long one) lies only where the beam
     does, as the structures' flat shadows do (FLAT_FS): read at its own place on the ground, whose sun line is the one
     through what throws it, so in a cloud's shadow it goes and at the cloud's edge it fades with the ground about it */
  if(vParam.z>.5)a*=cloudSunT(vWorld);
 }else if(k<2.5){            // 2 rect: brass, splinter marks
  if(abs(vLocal.x)>1.||abs(vLocal.y)>1.)discard;a=1.;
 }else if(k<3.5){            // 3 pock: a bullet strike in masonry — dark centre, pale bruise
  if(d>1.)discard;
  float ang=atan(vLocal.y,vLocal.x);
  float rim=.55+.3*noise(vec2(ang*3.+seed*13.,seed));
  if(d<.28){c*=.28;a=1.;}
  else if(d<rim){c=mix(c*.55,c*1.12,(d-.28)/(rim-.28));a=.95;}
  else{a=(1.-smoothstep(rim,1.,d))*.5;c*=1.15;}
 }else if(k<4.5){            // 4 streak: a smear along u
  a=(1.-smoothstep(.6,1.,abs(vLocal.y)))*(1.-smoothstep(.5,1.,abs(vLocal.x)));
 }else if(k<5.5){            // 5 flat fill
  if(d>1.)discard;a=1.;
 }else if(k<6.5){            // 6 ring: a band at the edge (width z), faint fill (w)
  if(d>1.)discard;
  float w=max(.01,vParam.z);
  float band=1.-smoothstep(0.,w*.5,abs(d-(1.-w*.5)));
  a=max(band,vParam.w);
 }else if(k<7.5){            // 7 (The hall floor) arc spots on steel: dark specks, dull metal round them
  if(d>1.)discard;
  float sp=0.;
  for(int i=0;i<14;i++){vec2 q=vec2(hash(vec2(seed*31.+float(i),1.7)),hash(vec2(seed*17.+float(i),5.3)))*2.-1.;
   q*=.85;sp=max(sp,1.-smoothstep(.035,.07,length(vLocal-q)));}
  c=mix(c,c*.45,sp);a=max(sp,(1.-smoothstep(.3,1.,d))*.18);
 }else if(k<8.5){            // 8 (The hall floor) a Lichtenberg burn: a charred root and branches crept over the skin
  if(d>1.)discard;
  float t=1.-smoothstep(.06,.14,d);
  float ang=atan(vLocal.y,vLocal.x);
  for(int i=0;i<7;i++){
   float a0=seed*6.2832+float(i)*.8976+(hash(vec2(seed,float(i)))-.5)*.6;
   float len=.45+.55*hash(vec2(float(i),seed*7.));
   float wig=(noise(vec2(d*7.,float(i)*3.1+seed*11.))-.5)*1.1*d;
   float da=abs(mod(ang-a0-wig+3.14159,6.28318)-3.14159)*d;
   float w=mix(.045,.006,clamp(d/len,0.,1.));
   if(d<len)t=max(t,(1.-smoothstep(w*.5,w,da))*(1.-smoothstep(len*.8,len,d)));
   float b0=a0+(hash(vec2(float(i),seed*3.))-.5)*1.4,bs=.25+.3*hash(vec2(seed*5.,float(i)));
   if(d>bs&&d<bs+len*.5){float db=abs(mod(ang-b0-wig*.7+3.14159,6.28318)-3.14159)*d,wb=mix(.02,.004,clamp((d-bs)/(len*.5),0.,1.));
    t=max(t,(1.-smoothstep(wb*.5,wb,db))*.8);}
  }
  a=t*(.85+.15*noise(vLocal*9.+seed));c*=mix(1.,.55,1.-smoothstep(0.,.2,d));
 }else if(k<9.5){            // 9 (Crisp strikes) a round's strike, drawn from its own numbers (strike-marks.ts): the
                             // mark laid along the round's line (u), z its face's code and the hole's radius (its
                             // fraction), w its energy (fraction) and 2 more if the round went through; every edge
                             // a pixel wide (fwidth), so a hole is sharp near and fades as a speck far off
  if(d>1.)discard;
  float code=floor(vParam.z+.001),hf=fract(vParam.z),en=fract(vParam.w),thru=step(1.5,vParam.w),ex=step(5.5,vParam.w);
  float ang=atan(vLocal.y,vLocal.x),aa=max(fwidth(d)*.7,1e-4);
  vec3 col=c;float al=0.;
  if(code<.5){                                     // a sheet: the hole punched, the wipe round it, its tears
   float tear=0.;
   for(int i=0;i<4;i++){
    float ta=hash(vec2(seed*7.1+float(i),2.3))*6.2832,tl=hf*(.12+.5*hash(vec2(seed*3.7+float(i),8.1)))*(1.+.6*ex);
    if(d>hf*.8&&d<hf+tl)tear=max(tear,smRay(ang,ta,d,hf*.09*(1.-(d-hf)/tl),aa));
   }
   float hole=max(smDisc(d,hf,aa),tear),wipe=smDisc(d,hf*1.32,aa)*(1.-hole)*(1.-ex);
   col=mix(c,vec3(.035,.035,.04),hole);al=max(hole,wipe*.72);
  }else if(code<1.5){                              // steel
   if(ex>.5){                                      // (Clean edges) the way out: the hole, its lip turned out in
                                                   // petals, the paint flaked off the back round it
    float hole=smDisc(d,hf*smLobe(ang,6.,.08,seed),aa),lip=smDisc(d,hf*1.6*smLobe(ang,6.,.22,seed+.4),aa)*(1.-hole);
    float bare=smDisc(d,.97*smLobe(ang,4.,.12,seed+.7),aa)*(1.-hole)*(1.-lip);
    col=mix(mix(c,c*1.18,lip),vec3(.04,.04,.045),hole);al=max(hole,max(lip,bare*.8));
   }else if(thru>.5){                              // a round through it: its hole, the paint gone round it
    float hole=smDisc(d,hf*smLobe(ang,6.,.05,seed),aa),bare=smDisc(d,min(.98,hf*2.2*smLobe(ang,4.,.12,seed)),aa)*(1.-hole);
    col=mix(c,vec3(.04,.04,.045),hole);al=max(hole,bare);
   }else{                                          // flattened on it: the bare disc, its lead smear, the spray out
    float rs=hf*smLobe(ang,5.,.12,seed),spot=smDisc(d,rs,aa),core=smDisc(d,rs*.4*smLobe(ang,3.,.2,seed+.3),aa),spray=0.;
    for(int i=0;i<14;i++){
     float a0=hash(vec2(seed*11.3+float(i),4.7))*6.2832,len=rs+(1.-rs)*(.3+.7*hash(vec2(seed*5.9+float(i),1.3)));
     if(d>rs*.7&&d<len)spray=max(spray,smRay(ang,a0,d,mix(.045,.006,clamp((d-rs)/max(len-rs,1e-3),0.,1.)),aa));
    }
    col=mix(mix(c,c*.42,spray*(1.-spot)),c*.36,core);al=max(spot,spray*.88);
   }
  }else if(code<2.5){                              // timber: the hole in torn fibre, splinters out from it
   /* (Clean edges) the way out: torn out to the plug's reach (.625 of the mark, strike-marks.ts exitMark) */
   float rr=hf*smLobe(ang,7.,.14,seed),hole=smDisc(d,rr,aa),fibre=smDisc(d,mix(hf*1.5,.625,ex)*smLobe(ang,5.,.2+.12*ex,seed+.6),aa)*(1.-hole),spl=0.;
   for(int i=0;i<7;i++){
    float a0=hash(vec2(seed*13.7+float(i),6.1))*6.2832,len=mix(hf*(1.4+1.6*hash(vec2(seed*2.3+float(i),9.7))),.625*(1.1+.5*hash(vec2(seed*2.3+float(i),9.7))),ex);
    if(d>rr*.9&&d<len)spl=max(spl,smRay(ang,a0,d,hf*.16*(1.-(d-rr)/max(len-rr,1e-3)),aa));
   }
   col=mix(c,vec3(.07,.05,.035),hole);al=max(hole,max(fibre,spl)*.85);
  }else if(code<3.5){                              // masonry
   if(ex>.5){                                      // (Clean edges) the way out: the plug's cone spalled off,
                                                   // wide and shallow, its floor broken in steps, the round's
                                                   // channel through its middle, its powder and cracks round it
    float Rc=.74*smLobe(ang,5.,.2,seed)*(1.+.1*sin(ang*11.+seed*23.)),spall=smDisc(d,Rc,aa);
    float step1=smDisc(d,Rc*.58*smLobe(ang,4.,.22,seed+.5),aa),hole=smDisc(d,hf*smLobe(ang,5.,.15,seed+.2),aa);
    float powder=smDisc(d,.97*smLobe(ang,3.,.1,seed+.37),aa)*(1.-spall),crack=0.;
    for(int i=0;i<6;i++){
     float a0=hash(vec2(seed*9.1+float(i),3.3))*6.2832,len=Rc*(1.08+.3*hash(vec2(seed*4.4+float(i),7.7)));
     if(d>Rc*.9&&d<min(len,1.))crack=max(crack,smRay(ang,a0,d,.01,aa));
    }
    col=mix(c*1.06,c*(.5+.3*clamp(d/Rc,0.,1.)),spall);col=mix(col,c*.4,step1*(1.-hole));col=mix(col,vec3(.03),hole);
    col=mix(col,c*.32,crack*(1.-spall));al=max(max(powder*.45,spall*.95),max(hole,crack*.8));
   }else{                                          // the crater: its broken edge, its powder, its cracks, the channel
                                                   // (open, the dark behind it, when the round went on through)
    float Rc=.74*smLobe(ang,4.,.13,seed)*(1.+.07*sin(ang*9.+seed*31.)),crater=smDisc(d,Rc,aa);
    float core=smDisc(d,hf*smLobe(ang,5.,.15,seed+.2),aa),powder=smDisc(d,.97*smLobe(ang,3.,.08,seed+.37),aa)*(1.-crater),crack=0.;
    for(int i=0;i<5;i++){
     float a0=hash(vec2(seed*9.1+float(i),3.3))*6.2832,len=Rc*(1.1+.5*hash(vec2(seed*4.4+float(i),7.7)))*(.75+.5*en);
     if(d>Rc*.9&&d<min(len,1.))crack=max(crack,smRay(ang,a0,d,.012,aa));
    }
    col=mix(c*1.08,c*(.42+.38*clamp(d/Rc,0.,1.)),crater);col=mix(col,mix(c*.16,vec3(.03),thru),core);col=mix(col,c*.3,crack*(1.-crater));
    al=max(max(powder*.5,crater*.96),max(core,crack*.85));
   }
  }else if(code<4.5){                              // a pane: the hole, the crushed ring, cracks out and round
   float hole=smDisc(d,hf*smLobe(ang,6.,.2,seed),aa),crush=smDisc(d,hf*2.4*smLobe(ang,5.,.15,seed+.4),aa)*(1.-hole),cr=0.;
   for(int i=0;i<12;i++){
    float a0=(float(i)+hash(vec2(seed*3.1+float(i),5.5)))*.5236,len=.45+.55*hash(vec2(seed*8.3+float(i),2.9));
    if(d>hf&&d<len)cr=max(cr,smRay(ang,a0,d,.006,aa));
   }
   for(int j=0;j<3;j++){
    float rj=(hf*2.4+(1.-hf*2.4)*(.25+.25*float(j))*(.8+.4*hash(vec2(seed*6.7+float(j),.9))))*smLobe(ang,12.,.05,seed+float(j)*.21);
    cr=max(cr,(1.-smoothstep(.006-aa,.006+aa,abs(d-rj)))*step(hash(vec2(floor(ang*1.9+seed*7.),float(j))),.75));
   }
   col=mix(c,vec3(.05,.06,.07),hole);al=max(hole,max(crush*.55,cr*.9));
  }else if(code<5.5){                              // fill, earth: the hole, what it threw up round it
   float hole=smDisc(d,hf*smLobe(ang,5.,.18,seed),aa),thrown=smDisc(d,.85*smLobe(ang,4.,.16,seed+.5),aa)*(1.-hole);
   col=mix(c*.78,c*.32,hole);al=max(hole*.95,thrown*.6);
  }else if(ex<.5){                                 // board: the hole in its powder
   float hole=smDisc(d,hf*smLobe(ang,6.,.1,seed),aa),pw=smDisc(d,.8*smLobe(ang,4.,.15,seed+.3),aa)*(1.-hole);
   col=mix(c*1.04,vec3(.06),hole);al=max(hole,pw*.5);
  }else{                                           // (Clean edges) board's way out: its paper face torn out round
                                                   // the hole in flaps, the crumbled core showing between them
   float hole=smDisc(d,hf*smLobe(ang,7.,.22,seed),aa),core=smDisc(d,hf*2.1*smLobe(ang,5.,.3,seed+.3),aa)*(1.-hole),flap=0.;
   for(int i=0;i<6;i++){
    float a0=(float(i)+.6*hash(vec2(seed*5.3+float(i),4.1)))*1.0472,len=hf*2.1+(.95-hf*2.1)*(.35+.65*hash(vec2(seed*8.9+float(i),6.3)));
    if(d>hf*1.6&&d<len)flap=max(flap,smRay(ang,a0,d,hf*.5*(1.-(d-hf*1.6)/max(len-hf*1.6,1e-3)),aa));
   }
   col=mix(mix(c*.86,c*1.05,flap),vec3(.05),hole);al=max(hole,max(core*.8,flap*.9));
  }
  if(al<.01)discard;
  c=col;a=al;
 }else{                      // 10 (The hall floor) the laser's ablation: paint gone in the middle, charred at the rim
  if(d>1.)discard;
  float rim=.62+.12*noise(vec2(atan(vLocal.y,vLocal.x)*2.+seed*9.,seed));
  if(d<rim){c=c*(.92+.1*noise(vLocal*6.));a=.9;}
  else{c=vec3(.11,.09,.08);a=(1.-smoothstep(rim+.12,1.,d))*.85;}
 }
 a*=vColor.a*vParam.y;
 if(uLook.w>0.)c=lookFace(c,vWorld,vec3(0.,0.,1.));
 vec3 mark=staticLux(vWorld,vec3(0.));if(uLitN>0)mark+=litLux(vWorld,vec3(0.,0.,1.),0);
 outColor=vec4(haze(finish(c,mark+pointLux(vWorld,vec3(0.,0.,1.),0.,false)),vWorld)*a,a);
}`;

/* Flat ground polygons with one colour each: shadows. Built per frame on the CPU. */
const FLAT_VS=`#version 300 es
layout(location=0)in vec3 aPos;
layout(location=1)in vec4 aColor;
uniform mat4 uMVP;
out vec4 vColor;out vec3 vPos;
void main(){vColor=aColor;vPos=aPos;gl_Position=uMVP*vec4(aPos,1.);}`;
/* (7.38) a sun shadow lies only where the sun's beam reaches: in a cloud's shadow there is no beam for a wall to stop, and
   its shadow goes with it */
const FLAT_FS=`#version 300 es
precision highp float;
in vec4 vColor;in vec3 vPos;
${CLOUDSUN_GLSL}
out vec4 outColor;
void main(){float a=vColor.a*cloudSunT(vPos);outColor=vec4(vColor.rgb*a,a);}`;

function compile(gl     ,type     ,src     ,name     ){
 const s=gl.createShader(type);
 gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){
  const log=gl.getShaderInfoLog(s);
  console.error('Cinderline GL: '+name+' shader failed\n'+log);
  gl.deleteShader(s);
  throw new Error('shader '+name+': '+log);
 }
 return s;
}
/* (Clear air 7.174) A program begun before it is wanted: compiled and linked with nothing asked of it, so the card's
   driver does the work while the page goes on (KHR_parallel_shader_compile, where there is one; the browser's own
   process otherwise), and kept by its two sources. program() takes a begun program of the very same sources and only
   asks it how it went, so it is the program it would have made. A page compiled a scene's programs the first time a
   picture wanted them, the picture waiting: the 172's field waited 3.2 s for its grass on this machine's card through
   Direct3D, with the browser's copy of the shader already made. */
const BEGUN=new WeakMap();
function programBegin(gl     ,vs     ,fs     ,name     ){
 if(!gl)return;
 let M=BEGUN.get(gl);if(!M)BEGUN.set(gl,M=new Map());
 const key=vs+'\u0000'+fs;if(M.has(key))return M.get(key);
 const p=gl.createProgram(),a=gl.createShader(gl.VERTEX_SHADER),b=gl.createShader(gl.FRAGMENT_SHADER);
 gl.shaderSource(a,vs);gl.compileShader(a);gl.shaderSource(b,fs);gl.compileShader(b);
 gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
 const B={p,a,b,name,key,done:null};M.set(key,B);return B;
}
function programNow(gl     ,vs     ,fs     ,name     ){
 const M=BEGUN.get(gl),B=M?M.get(vs+'\u0000'+fs):null;
 if(B)return finishBegun(gl,B,name);
 const p=gl.createProgram();
 gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,vs,name+'.vs'));
 gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,fs,name+'.fs'));
 gl.linkProgram(p);
 return linked(gl,p,name);
}
/* A begun program asked how it went (which waits for it if it is not done) and its uniforms looked up. The answer is
   kept on it: two parts of the page asking for the same two sources (program() hands both the one begun program) get
   the one program and the one set of uniform locations, where the second asked a second time made a second program,
   compiled while the page waited, its locations not the first's. */
function finishBegun(gl     ,B     ,name     ){
 if(B.done)return B.done;
 const M=BEGUN.get(gl);if(M&&M.get(B.key)===B)M.delete(B.key);
 for(const [s,t] of [[B.a,'.vs'],[B.b,'.fs']])if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){
  const log=gl.getShaderInfoLog(s);console.error('Cinderline GL: '+name+t+' shader failed\n'+log);throw new Error('shader '+name+t+': '+log);}
 return B.done=linked(gl,B.p,name);
}
function linked(gl     ,p     ,name     ){
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link '+name+': '+gl.getProgramInfoLog(p));
 const uniforms     ={};
 const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
 for(let i=0;i<n;i++){const info=gl.getActiveUniform(p,i);const base=info.name.replace(/\[0\]$/,'');uniforms[base]=gl.getUniformLocation(p,info.name);}
 return{p,u:uniforms,name};
}
/* (Off the page's back 7.292) A program that does not stop the page. Windows browsers draw WebGL through Direct3D 11
   (ANGLE), whose shader compiler is slow on long shaders: one core worked 28 s on the mesh program and 32 s on the
   ground's on this machine (an RTX 4070 laptop), and the page stood frozen while it waited for each in turn, 45 s of a
   100 s first load. The same two link in 0.2 s and 0.05 s on the browser's Vulkan backend, so the time is the compiler's
   and nothing the battle needs.

   So every program is begun at once, all of them side by side (KHR_parallel_shader_compile lets the browser compile
   them on several threads and say when each is done without waiting for it), and handed back at once: its program
   object is real, and its uniforms are looked up the first time anything reads `u`. The 3D view goes on only when every
   begun program says it is done (programsDone; gl-world.js), so no picture waits on the compiler; until then the map
   is drawn in 2D and the page answers. Anything that uses a program before then (it is legal) waits for it there, as
   every use did before. Without the extension a browser cannot say whether a program is done without waiting for it,
   and a program is made at once, as it always was.

   A shader that will not build is said once in the console when its uniforms are first wanted, and the program is then
   drawn with none (`failed`), which draws nothing: before, the caller's try/catch left that one thing out. */
function program(gl     ,vs     ,fs     ,name     ){
 if(!gl||!gl.getExtension('KHR_parallel_shader_compile'))return programNow(gl,vs,fs,name);
 const B=programBegin(gl,vs,fs,name);
 const rec     ={p:B.p,name,failed:false};
 Object.defineProperty(rec,'u',{configurable:true,enumerable:true,get(){
  let u     ={};
  try{u=finishBegun(gl,B,name).u;}catch(e){rec.failed=true;console.error('Cinderline GL: '+name+' would not build; drawn without it.',e);}
  Object.defineProperty(rec,'u',{value:u,writable:true,configurable:true,enumerable:true});
  return u;
 }});
 return rec;
}
/* How many begun programs the browser is still compiling, asked without waiting (0 where it cannot say). */
function programsLeft(gl     ){
 const X=gl&&gl.getExtension('KHR_parallel_shader_compile'),M=gl&&BEGUN.get(gl);
 if(!X||!M)return 0;
 let n=0;for(const B of M.values())if(!gl.getProgramParameter(B.p,X.COMPLETION_STATUS_KHR))n++;
 return n;
}
const programsDone=(gl     )=>programsLeft(gl)===0;

/* ---- growable instance storage -----------------------------------------------------------------

   One Float32Array per batch with a Uint32 view over the same bytes, so a colour is one packed
   write rather than four float writes. `stride` is in 4-byte words. */
class Batch{                                                                                                                                                                          
 constructor(gl     ,stride     ,layout     ){
  this.gl=gl;this.stride=stride;this.layout=layout;
  this.cap=256;this.count=0;
  this.f=new Float32Array(this.cap*stride);this.u=new Uint32Array(this.f.buffer);
  this.buf=gl.createBuffer();this.gpuBytes=0;
 }
 reset(){this.count=0;}
 alloc(){
  if(this.count>=this.cap){
   this.cap*=2;
   const f=new Float32Array(this.cap*this.stride);f.set(this.f);
   this.f=f;this.u=new Uint32Array(f.buffer);
  }
  return(this.count++)*this.stride;
 }
 /* room for n more at once, and where they begin */
 many(n        ){
  while(this.count+n>this.cap){
   this.cap*=2;
   const f=new Float32Array(this.cap*this.stride);f.set(this.f);
   this.f=f;this.u=new Uint32Array(f.buffer);
  }
  const o=this.count*this.stride;this.count+=n;return o;
 }
 upload(){
  const gl=this.gl,bytes=this.count*this.stride*4;
  gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
  if(bytes>this.gpuBytes){this.gpuBytes=Math.max(bytes,this.cap*this.stride*4);gl.bufferData(gl.ARRAY_BUFFER,this.gpuBytes,gl.DYNAMIC_DRAW);}
  if(bytes)gl.bufferSubData(gl.ARRAY_BUFFER,0,this.f,0,this.count*this.stride);
 }
}

/* A VAO that binds a static per-vertex buffer and one instance batch. `layout` entries are
   [location, size, type('f'|'u8n'), offsetWords]. */
function instancedVAO(gl     ,baseBuffer     ,baseLayout     ,baseStrideBytes     ,batch     ){
 const vao=gl.createVertexArray();
 gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,baseBuffer);
 for(const [loc,size,off] of baseLayout){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,baseStrideBytes,off);gl.vertexAttribDivisor(loc,0);}
 gl.bindBuffer(gl.ARRAY_BUFFER,batch.buf);
 for(const [loc,size,type,off] of batch.layout){
  gl.enableVertexAttribArray(loc);
  if(type==='u8n')gl.vertexAttribPointer(loc,4,gl.UNSIGNED_BYTE,true,batch.stride*4,off*4);
  else gl.vertexAttribPointer(loc,size,gl.FLOAT,false,batch.stride*4,off*4);
  gl.vertexAttribDivisor(loc,1);
 }
 gl.bindVertexArray(null);
 return vao;
}

/* ---- the camera -------------------------------------------------------------------------------

   Mirrors district.js `scale()`/`project()` exactly. Recomputed once per frame; overlays keep
   calling the page's own project(), which is the same arithmetic. */
function cameraMatrix(out     ,view     ){
 const {W,H,k,rot,panX,panY,mw,mh}=view;
 const c=Math.cos(rot),s=Math.sin(rot);
 const cx=mw/2,cy=mh/2;
 // screen x = W/2 + panX + k[(c−s)(x−cx) − (s+c)(y−cy)]
 const ax=k*(c-s),ay=-k*(s+c);
 const sx0=W/2+panX-ax*cx-ay*cy;
 // screen y = H·.49 + panY + .51k[(c+s)(x−cx) + (c−s)(y−cy)] − 1.25k·z
 const bx=.51*k*(c+s),by=.51*k*(c-s),bz=-1.25*k;
 const sy0=H*.49+panY-bx*cx-by*cy;
 // nearness = 1.25·(rx+ry) + .51·z, with rx+ry = (c+s)(x−cx) + (c−s)(y−cy)
 const nx=1.25*(c+s),ny=1.25*(c-s),nz=.51;
 const n0=-nx*cx-ny*cy;
 const span=(mw+mh)*1.25*1.5+120,mid=0;
 // clip = 2·screen/size − 1 (y flipped); depth: nearer → smaller clip z
 const X=[2*ax/W,2*ay/W,0,2*sx0/W-1];
 const Y=[-2*bx/H,-2*by/H,-2*bz/H,1-2*sy0/H];
 const Z=[-nx/span,-ny/span,-nz/span,-(n0-mid)/span];
 // column-major
 out[0]=X[0];out[1]=Y[0];out[2]=Z[0];out[3]=0;
 out[4]=X[1];out[5]=Y[1];out[6]=Z[1];out[7]=0;
 out[8]=X[2];out[9]=Y[2];out[10]=Z[2];out[11]=0;
 out[12]=X[3];out[13]=Y[3];out[14]=Z[3];out[15]=1;
 return out;
}

function create(canvas     ){
 let gl=null;
 try{gl=canvas.getContext('webgl2',{antialias:true,alpha:false,depth:true,stencil:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});}catch(e){gl=null;}
 if(!gl)return null;
 const programs={
  mesh:program(gl,MESH_VS,MESH_FS,'mesh'),
  first:program(gl,MESH_VS,FIRST_FS,'first'),
  terrain:program(gl,TERRAIN_VS,TERRAIN_FS,'terrain'),
  box:program(gl,BOX_VS,BOX_FS,'box'),
  /* (Glass and windows) the same boxes, as glass */
  glass:program(gl,BOX_VS,GLASS_FS,'glass'),
  seg:program(gl,SEG_VS,SEG_FS,'seg'),
  segDepth:program(gl,SEG_VS,SEG_FS_DEPTH,'segDepth'),
  disc:program(gl,DISC_VS,DISC_FS,'disc'),
  part:program(gl,PART_VS,PART_FS,'part'),
  decal:program(gl,DECAL_VS,DECAL_FS,'decal'),
  flat:program(gl,FLAT_VS,FLAT_FS,'flat')
 };
 // Shared unit geometry.
 const quad=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,quad);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const segQuad=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,segQuad);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,-1,1,-1,0,1,1,1]),gl.STATIC_DRAW);
 // Unit cube: x,y in −.5..+.5, z in 0..1, 24 vertices with face normals, drawn as 36 indices.
 const cubeData=[],cubeIdx=[];
 const faces     =[
  [[0,0,1],[[-.5,-.5,1],[.5,-.5,1],[.5,.5,1],[-.5,.5,1]]],
  [[0,0,-1],[[-.5,.5,0],[.5,.5,0],[.5,-.5,0],[-.5,-.5,0]]],
  [[1,0,0],[[.5,-.5,0],[.5,.5,0],[.5,.5,1],[.5,-.5,1]]],
  [[-1,0,0],[[-.5,.5,0],[-.5,-.5,0],[-.5,-.5,1],[-.5,.5,1]]],
  [[0,1,0],[[.5,.5,0],[-.5,.5,0],[-.5,.5,1],[.5,.5,1]]],
  [[0,-1,0],[[-.5,-.5,0],[.5,-.5,0],[.5,-.5,1],[-.5,-.5,1]]]
 ];
 for(const [n,vs] of faces){const b=cubeData.length/6;for(const v of vs)cubeData.push(v[0],v[1],v[2],n[0],n[1],n[2]);cubeIdx.push(b,b+1,b+2,b,b+2,b+3);}
 const cube=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,cube);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cubeData),gl.STATIC_DRAW);
 const cubeIndex=gl.createBuffer();
 return{gl,programs,quad,segQuad,cube,cubeIndex,cubeIdx:new Uint16Array(cubeIdx)};
}

window.CinderGLCore={BOX_VS,create,program,programNow,programBegin,programsLeft,programsDone,Batch,instancedVAO,cameraMatrix,packColour,rgba,unpack,shadePacked,LIGHT_GLSL,GUST_GLSL,CROWN_GLSL,SWARD_TONE_GLSL,OPEN_GLSL,TRAIL_GLSL,CAMO_GLSL,
 /* the limbs' and balls' vertex shaders, for the duel's sun's depth map (gl-world.js SUNMAP: the men as the sun sees them) */
 SEG_VS,DISC_VS,
 /* (Dressed) and the tapered segment's cut, for those maps' own fragment shaders */
 SEG_HALF_GLSL,PROBE_GLSL};
})();
