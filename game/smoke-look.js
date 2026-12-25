/* GENERATED from src/smoke-look.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* smoke-look.ts (7.2.1 Smoke, as it looks): the smoke field drawn as what it is, a body of air with smoke in it.

   The field (smoke-field.ts) has held the smoke as it really lies since 7.1: one-metre cells in three slabs following
   the ground (0-0.8, 0.8-2.2 and 2.2-8 m), carried by each slab's wind. It was drawn as one soft round blob for every
   four-metre block, at the block's middle and at its slab's middle height: a lattice of glowing bulbs from above and a
   row of white domes from a man's eye, which is not what smoke looks like. Smoke is one continuous thing, with billows
   on every scale, bright where the sun reaches its top and grey beneath, its edges torn, its shadow on the ground.

   Now the renderer looks through it. For every pixel a ray is walked through the field, from the eye to whatever the
   pixel shows, and the smoke along it is added up by the law the men's eyes use (smoke-field.ts depth(): transmission
   exp(-sum of sigma times length)). The billows move the smoke about without changing its mean, and (Through the gaps
   7.287) the men's sight walks the very same billows (smoke-billows.ts, smoke-field.ts depth): a line that runs along a
   gap between them sees further than the mean says, for the player and a man alike, as a real one does, and light
   through lumps is on average more than through as much smoke spread even.

     THE FIELD ON THE CARD   Each time the field steps (ten times a second) its tiles go up to the graphics card as one
                             texture, a texel a metre: the three slabs' sigma and the ground under them. Between steps
                             each slab is slid along its own wind for the time since the step, so it streams.
     ONE BODY, NOT SLABS     At the slabs' boundaries the density blends over half a metre, symmetric about them, and the
                             top slab is filled from the bottom up to the height its smoke would reach if it were as
                             thick as the slab under it, with a soft top, keeping every slab's mass. So low smoke is a
                             mound with a top, and smoke lifted off the ground stays up.
     BILLOWS                 (Plume 7.280) The field holds the smoke's mean: what the air's stirring leaves on average.
                             Smoke at any one moment is that mean torn about by the eddies, thick in lumps and thin
                             between, and how much depends on how mixed it is: a young cloud and the ragged edge of any
                             cloud are lumps and gaps, an old haze an even veil. So the smoke at a point is the mean
                             times a fluctuation F = exp(s z) / M(s): z a turbulence made standard (gradient noise in
                             six octaves from 6 m down to 0.6 m, the largest signed for the big masses, the rest
                             billowed into rounded lumps with creases between, the fine three turned against the coarse
                             so that the two lattices never line up), and M(s) the mean of exp(s z) measured on this
                             very noise as it is read (between its texels: measured at them, until 7.287, F averaged
                             0.90 to 0.97 and the billows thinned the smoke), so that F averages one: the billows hold
                             exactly the smoke the men see through, moved about. Its strength s runs from 0.45 (a veil: most of it
                             within a half either way of its mean) to 1.25 (lumps and gaps, a lump five times the mean)
                             by how young the smoke is, read off the field each time it steps: thick smoke has not yet
                             had time to spread, and smoke whose own length scale (its mean over its slope) is under
                             3 m is an edge. Until Plume thin smoke was drawn as separate puffs, the share of space it
                             filled set by its thickness and the puffs put where a noise of round cells (Worley) was
                             highest; those cells sit on a jittered 4.5 m lattice, so an old haze came out as rows of
                             white popcorn, and the thinner the haze the harder the popcorn. The top rises over large
                             billows and sinks between them (about a metre either way at most), billows are drawn out
                             along the wind, and they ride it and slowly turn over. Far off, where a pixel covers more
                             than the finest octaves, they fade and then the billows do, towards the plain mean, so
                             they neither shimmer nor thin out.
     LIGHT                   What the smoke takes from the sun is worked out each time the field steps, seven steps
                             towards the sun from three heights in every cell, into a texture the walk reads once a
                             step; (Plume) the billow beside a point on the sun's side shades it (the coarse noise read
                             a metre towards the sun), so a lump is bright on top and grey beneath, and the lumps read
                             as lumps. Light scattered forward makes thin edges glow towards the sun (a two-lobed
                             Henyey-Greenstein phase, g 0.7 for white smoke, 0.45 for soot, in octaves for light
                             scattered more than once); the sky lights it from above, and stays in white smoke (albedo
                             about 0.96) and is lost in soot; snow throws light back up under it. Colour is the source's
                             (canister grey-white, phosphorus white, fire soot, plaster dust), finished by the same night
                             and lamp light as everything else, so at night it is a dark veil lit only by what burns or
                             flares. In the duel's own light, the sun, sky and ground light are that light's.
     ITS SHADOW              Where something is in view under smoke, the smoke between it and the sun, from that thing's
                             own height, darkens it by the sun's share of a lit surface's light (the renderer's 0.4 of
                             0.92). Which way the surface faces is not known here.
     THE WAY THROUGH         (Plume 7.280) A ray from above first comes down to the smoke in a step or two: the field
                             says how high the smoke reaches in each 16 m tile, and over all of it there is nothing to
                             meet. Then it reads the smoke's mean at twelve points along the rest of its way. A ray
                             with next to nothing on it (under a fifth of a per cent of the light) is done there; one
                             with smoke on it walks only the stretch where the smoke is, in as many steps as that smoke
                             needs: six through a faint veil, up to thirty through a thick cloud. Each step is read at
                             its middle, the whole run shifted by the pixel's own jitter, so that a step's error is the
                             other way to its neighbour's and they cancel (read at the jitter's fraction of every step,
                             one pixel's errors all went one way and the next pixel's the other: a dither over every
                             cloud's edge). The jitter comes from a tile of blue noise, so what the steps still get
                             wrong is the finest grain the picture has, with no direction in it (from a formula of the
                             pixel's place it ran in diagonal lines, a hatching on the billows' lit faces). No step
                             holds more than 0.35 of an optical depth of the smoke met while the
                             light is all there, more as less of it is left, and the walk stops with a twentieth of the
                             light left, the rest of the way had as its plain mean. It took a step every 0.4 m (and
                             more, further off) whether there was smoke to see or not.

   How it is drawn. When smoke is on the field and its box is in view, the frame is drawn into a picture of its own
   (multisampled, as the screen) so that its depth can be read; after the solid world, the depth is copied into a texture
   and the rays are walked at half the picture's size in CSS pixels, each stopping at the depth it meets; that answer is
   laid over the frame at full size, each pixel taking the samples nearest it in depth, so a man standing in smoke keeps a
   sharp outline. In a telescope it is drawn the same way; a helmet camera's corner picture, drawn straight to the
   screen, keeps the old puffs. Without smoke in view nothing of this runs and the frame is drawn as it was, and what it
   held is let go after a few seconds. The shaders are compiled and the noise made while the page is idle after loading;
   until they are ready the old puffs are drawn.

   The drawing only: the billows' model (the column's shape, the noise, the fluctuation, where the billows are) is the
   battle's, in smoke-billows.ts, and the men see through it; nothing here is read by the battle.
   CinderGL.smokeVolume.on = false draws the old puffs. */
(function (root     ) {
  'use strict';

  /* ---- the model: the battle's, drawn -------------------------------------------------------------------------- */

  /* (Through the gaps 7.290) The billows' model is the battle's own (smoke-billows.ts): the column's shape over its
     ground, the noise and what makes it standard, the fluctuation and its strength, and where the billows are. The page
     loads it before the field; a test that loads this file by name has it loaded here. Its numbers are still read and
     set through LOOK, and setting one sets the battle's: what the player sees and what the men see through are one. */
  if (typeof CinderSmokeBillows === 'undefined' && typeof require === 'function' && typeof module === 'object') require('./smoke-billows.js');
  const B = root.CinderSmokeBillows, BM = B.MODEL;

  const LOOK = {
    on: true,
    /* (Through the gaps 7.290) the billows' numbers, the battle's own (smoke-billows.ts MODEL): set here, set there */
    get lo()         { return BM.lo; }, set lo(v        ) { BM.lo = v; },       // metres a period of the coarse noise (lumps some 6, 3 and 1.5 m)
    get hi()         { return BM.hi; }, set hi(v        ) { BM.hi = v; },       // ...and of the fine one, turned against it (2.2, 1.1 and 0.56 m)
    get warp()         { return BM.warp; }, set warp(v        ) { BM.warp = v; }, // metres the fine look-up is pushed about by the coarse
    get sLo()         { return BM.sLo; }, set sLo(v        ) { BM.sLo = v; },   // (Plume) the fluctuation's strength in mixed smoke: a veil
    get sHi()         { return BM.sHi; }, set sHi(v        ) { BM.sHi = v; },   // ...and in a young cloud, or the torn edge of any cloud
    get edge()         { return BM.edge; }, set edge(v        ) { BM.edge = v; }, // metres: smoke whose own length scale is this or less is an edge
    get young()                   { return BM.young; }, set young(v                  ) { BM.young = v; }, // sigma (1/m), mixed to young
    get rise()         { return BM.rise; }, set rise(v        ) { BM.rise = v; }, // m/s the billows turn over
    get lift()         { return BM.lift; }, set lift(v        ) { BM.lift = v; }, // metres of lift per unit of the coarse noise from its mean
    steps: 30,           // (Plume) most steps through the smoke on a ray (six through a faint veil): see walk()
    shadow: 0.43,        // the share of a lit surface's light that is the sun's (the renderer's own .4 of .92)
    idle: 4,             // seconds without smoke in view before what it held on the card is let go
    edges: false,        // (7.37.3) the gallery's: the pixels walked again at full size drawn red
    refine: true,        // (7.37.3) walk again the pixels no half-size walk fits (off: the half-size answer everywhere, as 7.37.2)
    share: true,         // (Plume) each walk sample shared with the eight round it on its own surface (SHARE_FS)
    carry: 0.2,          // (Carried) the share of each frame's own walk in what is drawn, the rest carried on from the frames
                         // before (CARRY_FS); 0 draws every frame alone, as Plume did
    afresh: 0.2,         // ...its share on a frame in which the field has stepped (the smoke itself has moved on)
    clip: 1,             // ...how far, in the spread of this frame's samples round a pixel, what is carried may lie from them
  };

  /* The density at height h of a column whose slabs hold s0, s1, s2 (1/m), its integral and its mean between two heights:
     the battle's (smoke-billows.ts profile, profileTo, profileMean), written out for the shader below (the test checks
     the two agree). */
  const { smooth, topOf, profile, rampTo, profileTo, profileMean } = B;
  const PROFILE_GLSL = `
float sm(float e0,float e1,float x){float t=clamp((x-e0)/(e1-e0),0.,1.);return t*t*(3.-2.*t);}
vec2 topOf(vec3 s){float r=clamp(s.z/max(s.y,1e-5),.121,1.),Z=2.2+5.4*r;return vec2(Z,s.z*5.8/(Z-2.2));}
float profile(vec3 s,float h){
 if(h<0.||h>8.)return 0.;
 vec2 T=topOf(s);
 return s.x+(s.y-s.x)*sm(.55,1.05,h)+(T.y-s.y)*sm(1.95,2.45,h)-T.y*sm(T.x-.4,T.x+.4,h);
}
float rampTo(float h,float e0,float w){float t=clamp((h-e0)/w,0.,1.);return w*(t*t*t-.5*t*t*t*t)+max(0.,h-e0-w);}
float profileTo(vec3 s,float h){
 h=clamp(h,0.,8.);vec2 T=topOf(s);
 return s.x*h+(s.y-s.x)*rampTo(h,.55,.5)+(T.y-s.y)*rampTo(h,1.95,.5)-T.y*rampTo(h,T.x-.4,.8);
}
float profileMean(vec3 s,float ha,float hb){
 float d=hb-ha;
 return abs(d)>1e-3?(profileTo(s,hb)-profileTo(s,ha))/d:profile(s,.5*(ha+hb));
}`;

  /* ---- the noise: the battle's, and the walk's jitter ----------------------------------------------------------- */

  /* (Through the gaps 7.290) The noise and what makes it standard are the battle's (smoke-billows.ts): four gradient
     noises in a 64-cube of bytes, the same bytes up to the card as the men's sight reads. The page makes them in its idle
     moments a slice at a time (noiseJob), unless a line through smoke has made them already. A byte is 128 + 140 v; the
     shader reads the texture twice, at two scales turned against each other: R, G and B are three octaves each time, A
     pushes the fine look-up about. The turbulence from one look-up's three octaves: coarse, the largest signed (the big
     masses) and the next two billowed (|x|: rounded lumps, creased where x is nought); fine, all three billowed, weaker. */
  const { N, MID, UNB, coarseOf, fineOf, TURN, rng } = B;
  const TURB_GLSL = `
float nx(float b){return (b-${MID.toFixed(6)})*${UNB.toFixed(6)};}
float coarseOf(vec4 c){return nx(c.r)+.62*abs(nx(c.g))+.38*abs(nx(c.b));}
float fineOf(vec4 c){return .42*abs(nx(c.r))+.3*abs(nx(c.g))+.2*abs(nx(c.b));}`;
  /* the fine look-up's turn against the coarse (smoke-billows.ts TURN), by columns as the card's mat3 holds it */
  const TURN_GLSL = `const mat3 TURN=mat3(${TURN.map((v        ) => v.toFixed(6)).join(',')});`;
  /* The noise as the page holds it: the battle's (bytes, means, spreads, tables) and the walk's jitter (blue). */
                                                                                                                                                                 
  let NOISE               = null;
  function* noiseJob()                                    {
    const nz = yield* B.noiseJob();
    const blue = yield* blueJob(64, 41);
    return { ...nz, blue };
  }
  /* (Plume) The walk's jitter: a tile of blue noise, n x n, each of its n^2 values once, spread so that no two near each
     other are alike and every patch of it holds about as many high values as low; tiled over the picture (the walk's
     pixel, wrapped). Made by void and cluster (Ulichney, 1993): each point set gives the places round it a share of
     "crowding", a Gaussian of 1.5 cells; a tenth of the cells are set at random and the most crowded is moved to the
     emptiest place until it would go straight back; then those are ranked down by taking away the most crowded, and the
     rest ranked up by filling the emptiest. Past half full the emptiest place among the unset is also the most crowded
     among them, on a tile that wraps (the shares round any place add to the same whole), so one rule ranks them all.
     Doubles for the crowding, as thousands of shares are added and taken away. */
  function* blueJob(n        , seed        )                                           {
    const M = n * n, R = 7, W = 2 * R + 1, k = new Float64Array(W * W), E = new Float64Array(M), on = new Uint8Array(M), rank = new Float32Array(M);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) k[(j + R) * W + i + R] = Math.exp(-(i * i + j * j) / (2 * 1.5 * 1.5));
    const put = (p        , sg        )       => {
      const px = p % n, py = (p - px) / n;
      for (let j = -R; j <= R; j++) { const row = ((py + j + n) % n) * n, kr = (j + R) * W + R; for (let i = -R; i <= R; i++) E[row + (px + i + n) % n] += sg * k[kr + i]; }
      on[p] = sg > 0 ? 1 : 0;
    };
    const crowded = ()         => { let b = -1, v = -Infinity; for (let p = 0; p < M; p++) if (on[p] && E[p] > v) { v = E[p]; b = p; } return b; };
    const emptiest = ()         => { let b = -1, v = Infinity; for (let p = 0; p < M; p++) if (!on[p] && E[p] < v) { v = E[p]; b = p; } return b; };
    const r = rng(seed), m0 = Math.round(M / 10);
    for (let c = 0; c < m0;) { const p = Math.floor(r() * M); if (!on[p]) { put(p, 1); c++; } }
    for (let g = 0; g < M; g++) { const a = crowded(); put(a, -1); const b = emptiest(); if (b === a) { put(a, 1); break; } put(b, 1); }
    yield 0;
    const start = on.slice(), E0 = E.slice();
    for (let c = m0 - 1; c >= 0; c--) { const a = crowded(); put(a, -1); rank[a] = c; }
    on.set(start); E.set(E0);
    for (let c = m0; c < M; c++) { const b = emptiest(); put(b, 1); rank[b] = c; if ((c & 511) === 511) yield c; }
    for (let p = 0; p < M; p++) rank[p] = (rank[p] + 0.5) / M;
    return rank;
  }
  function makeNoise()        {
    if (NOISE) return NOISE;
    const job = noiseJob();
    let r = job.next();
    while (!r.done) r = job.next();
    NOISE = r.value;
    return NOISE;
  }

  /* (Plume) The fluctuation F, its tables' look-up and its strength: the battle's (smoke-billows.ts), as the shader
     works them out (the tests check that F averages one). */
  const { lnM, fluctuation, strength } = B;

  /* One tile of the field as the card holds it: per cell, the three slabs' sigma (smoke and dust together) and the
     ground; from the smoke grid's slot, the dust grid's, or both. Returns the sums the colour is chosen by. */
  function packTile(F     , tile        , out              , ground                      )                                                                     {
    const S = F.smoke, D = F.dust, ss = S.dir[tile], ds = D ? D.dir[tile] : -1;
    let sum = 0, dust = 0, lo = Infinity, hi = -Infinity, top = -Infinity;
    for (let c = 0; c < 256; c++) {
      let a = 0, b = 0, e = 0, g = ground ? ground[c] : 0;
      if (ss >= 0) { const o = ss * 768 + c; a = S.cur[o]; b = S.cur[o + 256]; e = S.cur[o + 512]; g = S.ground[ss * 256 + c]; }
      if (ds >= 0) { const o = ds * 768 + c; const da = D.cur[o], db = D.cur[o + 256], de = D.cur[o + 512]; a += da; b += db; e += de; dust += da + db + de; if (ss < 0) g = D.ground[ds * 256 + c]; }
      out[c * 4] = a; out[c * 4 + 1] = b; out[c * 4 + 2] = e; out[c * 4 + 3] = g;
      sum += a + b + e;
      if (g < lo) lo = g; if (g > hi) hi = g;
      /* (Plume) the highest the column's smoke reaches over its ground, as the walk's own test has it: the top's ramp
         (topOf, Z + 0.4), or with nothing in the top slab the middle slab's at 2.45 m, or the ground slab's at 1.05 m. A
         point the field's picture blends from several cells has a top no higher than the highest of theirs. */
      if (a + b + e > 0) { const ct = e > 0 ? 2.6 + 5.4 * Math.min(1, Math.max(0.121, e / Math.max(b, 1e-5))) : b > 0 ? 2.45 : 1.05; if (ct > top) top = ct; }
    }
    return { sum, dust, lo, hi, top };
  }

  const CinderSmokeLook      = { model: LOOK, profile, profileTo, profileMean, PROFILE_GLSL, makeNoise, noiseJob, blueJob, packTile, coarseOf, fineOf, fluctuation, strength, lnM, TURN };
  root.CinderSmokeLook = CinderSmokeLook;
  if (typeof module !== 'undefined' && module.exports) module.exports = CinderSmokeLook;

  /* ---- on the page ------------------------------------------------------------------------------------------------ */

  if (typeof document === 'undefined' || !root.CinderGL || !root.CinderGL.internal || !root.CinderSmokeField) return;
  const GL = root.CinderGL, I = GL.internal, gl                         = I.gl, C = I.core;
  const K = root.CinderSmokeField;
  const SUN = (() => { const x = -0.964, y = -0.114, z = 0.971, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; })();

  const QUAD_VS = `#version 300 es
layout(location=0)in vec2 aP;
void main(){gl_Position=vec4(aP,0.,1.);}`;

  /* What the smoke takes from the sun, worked out once each time the field steps rather than at every step of every
     ray: for each metre of the field near the smoke, the optical depth towards the sun from 0.15, 1.5 and 5 m above the
     ground, seven steps out to 14 m (past the top of the smoke at any sun higher than about 30 degrees). */
  /* (Plume) And in its fourth channel, the strength of the smoke's fluctuation there (strength() above): the larger of
     how thick it is and how sharp its edge is, the edge read from the column's extinction C (s0 0.8 + s1 1.4 + s2 5.8,
     m^-1 m) and its slope over 4 m. */
  const LIGHT_FS = `#version 300 es
precision highp float;
uniform sampler2D uField;uniform vec4 uMap;uniform vec3 uSunDir;uniform float uEnc;
uniform vec4 uMix;                                                       // sLo, sHi, edge (m), unused
uniform vec2 uYoung;
${PROFILE_GLSL}
out vec4 outColor;
vec2 fuv(vec2 p){return (p-uMap.xy)*uMap.zw;}
float coarse(vec3 p){vec4 f=texture(uField,fuv(p.xy));return profile(f.xyz,p.z-f.w);}
float tauFrom(vec3 p){
 float s=0.;
 s+=coarse(p+uSunDir*.6)*1.2;s+=coarse(p+uSunDir*1.8)*1.4;s+=coarse(p+uSunDir*3.4)*1.8;s+=coarse(p+uSunDir*5.4)*2.2;
 s+=coarse(p+uSunDir*7.8)*2.6;s+=coarse(p+uSunDir*10.6)*3.;s+=coarse(p+uSunDir*13.8)*3.4;
 return s;
}
float column(vec2 xy){vec4 f=texture(uField,fuv(xy));return f.x*.8+f.y*1.4+f.z*5.8;}
void main(){
 vec2 c=gl_FragCoord.xy;
 vec2 xy=uMap.xy+c;                              // the texel's middle in the world (a texel is a metre)
 vec4 f=texelFetch(uField,ivec2(c),0);
 float g=f.w;
 float C=column(xy),gx=column(xy+vec2(2.,0.))-column(xy-vec2(2.,0.)),gy=column(xy+vec2(0.,2.))-column(xy-vec2(0.,2.));
 float rel=length(vec2(gx,gy))*.25/max(C,1e-4);
 float young=sm(uYoung.x,uYoung.y,max(f.x,max(f.y,f.z)));
 float s=mix(uMix.x,uMix.y,max(young,clamp(rel*uMix.z,0.,1.)));
 outColor=vec4(tauFrom(vec3(xy,g+.15)),tauFrom(vec3(xy,g+1.5)),tauFrom(vec3(xy,g+5.)),s)*uEnc;
}`;

  /* The walk through the smoke for one pixel. Out: the light the smoke sends to the eye (premultiplied) and what of the
     world behind still shows (its transmission, times the smoke's shadow on it). Per step: the field, the light, two of
     noise and, where there is smoke, its colour: five reads. Drawn at half the picture's size in CSS pixels (MARCH_FS),
     and again at full size for the few pixels the half-size answer does not fit (UP_FS, 7.37.3). */
  const WALK_GLSL = `
uniform mat4 uInv;
uniform sampler2D uDepth;uniform vec2 uFull;uniform float uRatio;
uniform sampler2D uField;uniform sampler2D uTint;uniform sampler2D uLightTau;uniform vec4 uMap;   // origin x, y; 1/width, 1/height (m)
uniform vec4 uBox;uniform vec2 uZ;                                      // the smoke's box; lowest ground, highest top
uniform sampler2D uTop;                                                 // (Plume) the highest smoke in a tile and the eight round it, world z
uniform sampler3D uNoise;uniform float uLnMc[21];uniform float uLnMf[21];
uniform sampler2D uBlue;                                                // (Plume) the walk's jitter, a 64 x 64 tile of blue noise
uniform vec4 uStat;                                                     // the coarse and fine turbulence's means and spreads
uniform vec2 uWind[3];uniform vec2 uWindDir;                           // each slab's wind; the billows' way
uniform vec3 uOffC;uniform vec3 uOffF;uniform float uSince;            // (7.287) where the billows put the coarse and fine look-ups; s since the field stepped
uniform vec4 uSun;uniform vec3 uSunCol;uniform vec3 uSkyCol;uniform vec3 uBounce;
uniform vec4 uLookK;                                                    // lo, hi, warp, lift
uniform vec4 uLookK2;                                                   // the coarse octave's mean (the lift's nought), the longest step (m), shadow share, persp
uniform float uFoot;                                                    // metres a walk's pixel covers (from an eye: at a metre)
uniform float uJit;                                                     // (Carried) this frame's turn of the jitter: the golden ratio's fraction a frame
uniform int uSteps;uniform float uDec;
${C.LIGHT_GLSL}
${PROFILE_GLSL}
${TURB_GLSL}
${TURN_GLSL}
${root.CinderAirWake ? root.CinderAirWake.FROM_GLSL : 'vec3 cameFrom(vec3 p){return p;}float stirred(vec3 p,float size){return 0.;}'}
vec2 fuv(vec2 p){return (p-uMap.xy)*uMap.zw;}
/* The slabs and the ground at a place, slid along the wind at that height for the time since the field last stepped. */
vec4 field(vec3 p,float hGuess,out float h){
 vec2 o=hGuess<1.?uWind[0]:hGuess<3.?uWind[1]:uWind[2];
 vec4 f=texture(uField,fuv(p.xy-o*uSince));
 h=p.z-f.w;
 return f;
}
float lnMc(float a){float x=clamp(a,0.,2.)*10.;int i=min(19,int(floor(x)));return mix(uLnMc[i],uLnMc[i+1],x-float(i));}
float lnMf(float a){float x=clamp(a,0.,2.)*10.;int i=min(19,int(floor(x)));return mix(uLnMf[i],uLnMf[i+1],x-float(i));}
/* in the wind's own frame, drawn out along it; its riding and turning over are the look-ups' offsets (uOffC, uOffF) */
vec3 windFrame(vec3 p){return vec3(dot(p.xy,uWindDir)*.6,dot(p.xy,vec2(-uWindDir.y,uWindDir.x)),p.z);}
/* (Plume) The smoke at p: the field's mean (its slabs at this height, the top lifted over the coarse billows and sunk
   between them) times its fluctuation F = exp(s z) / M(s), s its strength there. The noise is read at an explicit level
   for the size of the pixel at that distance; the fine octaves fade out as they get smaller than a pixel (z and M follow
   them), and where even the coarse billows are smaller than a few pixels the smoke goes to its plain mean.
   The mean is the profile's over the heights the step runs between, ha to hb, had exactly (profileMean): read at the
   sample alone, a step from the map spans a metre and more of height, and whether its sample fell in the thin ground slab
   or above it went by the walk's jitter, a speckle from pixel to pixel over every low haze. */
float dense(vec3 p,vec4 f,float h,float ha,float hb,float foot,float s,out float mean){
 vec3 q=windFrame(p);
 float lodLo=log2(max(foot*64./uLookK.x,1.)),lodHi=log2(max(foot*64./uLookK.y,1.));
 vec4 c=textureLod(uNoise,q/uLookK.x+uOffC,lodLo);
 /* the top rises over a large billow and sinks between them; the lift's mean is nought, so the column keeps its mass */
 float lift=(uLookK2.x-nx(c.r))*uLookK.w*sm(1.5,3.2,h);
 mean=profileMean(f.xyz,ha+lift,hb+lift);
 if(mean<2e-4)return 0.;
 float far=1.-smoothstep(2.,3.5,lodLo);
 if(far<=0.)return mean;
 /* the fine billows by how many walk samples span their smallest wave (uLookK.y / 16 m): all of them from six samples a
    wave, none under three. They went out from two texels a sample to eight, and at the map's middle zooms a wave half a
    metre long was walked at a third of a metre: under two samples a wave, it came back as a mottle of dots a pixel or two
    across over every haze. Fading them keeps F's mean at one (z and M are made for whatever w is). */
 float w=1.-smoothstep(-.6,.4,log2(foot*64./uLookK.y));
 float zc=coarseOf(c)-uStat.x,zf=0.;
 if(w>0.){
  vec3 qf=TURN*(q/uLookK.y)+vec3(.37,.11,.73)+uOffF+nx(c.a)*uLookK.z/uLookK.y;
  zf=fineOf(textureLod(uNoise,qf,lodHi))-uStat.z;
 }
 float sd=sqrt(uStat.y*uStat.y+w*w*uStat.w*uStat.w);
 float F=exp(s*(zc+w*zf)/sd-lnMc(s*uStat.y/sd)-lnMf(s*w*uStat.w/sd));
 return mix(mean,mean*F,far);
}
/* The coarse billow alone at p as a share of the mean (its own F): the walk's look a metre towards the sun */
float lumpAt(vec3 p,float foot,float s){
 float lodLo=log2(max(foot*64./uLookK.x,1.));
 float zc=coarseOf(textureLod(uNoise,windFrame(p)/uLookK.x+uOffC,lodLo))-uStat.x;
 return exp(s*zc/uStat.y-lnMc(s));
}
float HG(float mu,float g){float g2=g*g;return (1.-g2)/pow(1.+g2-2.*g*mu,1.5);}   // times 4 pi: isotropic is 1
float phase(float mu,float g){return min(4.,.8*HG(mu,g)+.2*HG(mu,-.3));}
vec2 boxHit(vec3 o,vec3 d,vec3 a,vec3 b){
 vec3 inv=1./d;vec3 t0=(a-o)*inv,t1=(b-o)*inv;
 vec3 lo=min(t0,t1),hi=max(t0,t1);
 return vec2(max(max(lo.x,lo.y),lo.z),min(min(hi.x,hi.y),hi.z));
}
/* The sun's optical depth through the field to height h, from what the light pass left at a place (decoded) */
float sunTauOf(vec4 s,float h){
 return h<1.5?mix(s.x,s.y,clamp((h-.15)/1.35,0.,1.)):h<5.?mix(s.y,s.z,(h-1.5)/3.5):s.z*clamp((8.-h)/3.,0.,1.);
}
float sunTau(vec2 xy,float h){return sunTauOf(texture(uLightTau,fuv(xy))*uDec,h);}
/* (Plume) the length of the ray walked, to what it stops at (m): the march writes it beside its answer */
float walkLen;
/* (Carried) and how far along it the smoke it met lies, by the light each part sent (m; the length, with none met): where a
   frame's answer is looked for in the frame before, the smoke having moved with the wind and the eye with the man */
float walkMid;
/* fp: the picture's pixel whose depth the ray stops at; px: where its noise is seeded */
vec4 walk(vec2 px,ivec2 fp){
 float d=texelFetch(uDepth,fp,0).r;
 vec2 ndc=(vec2(fp)+.5)/uFull*2.-1.;
 vec4 A=uInv*vec4(ndc,-1.,1.);A.xyz/=A.w;
 vec4 B=uInv*vec4(ndc,d*2.-1.,1.);B.xyz/=B.w;
 vec3 ro=A.xyz,rd=B.xyz-A.xyz;float tEnd=length(rd);walkLen=tEnd;walkMid=tEnd;rd/=max(tEnd,1e-6);
 float T=1.,shadow=1.;vec3 L=vec3(0.);
 float persp=uLookK2.w;
 /* its shadow on what is there, where the sun is out: through the smoke from that thing's own height */
 if(d<1.&&uSun.w>0.){
  vec3 s=B.xyz;
  if(s.x>uBox.x-14.&&s.y>uBox.y-14.&&s.x<uBox.z+14.&&s.y<uBox.w+14.){
   float hs=s.z-texture(uField,fuv(s.xy)).w;
   if(hs<8.5){
    float tau=sunTau(s.xy,max(hs,.15));
    shadow=1.-uLookK2.z*uSun.w*(1.-exp(-tau));
   }
  }
 }
 vec2 tb=boxHit(ro,rd,vec3(uBox.xy,uZ.x),vec3(uBox.zw,uZ.y));
 float t0=max(tb.x,0.),t1=min(tb.y,tEnd);
 /* (Plume) Down to the smoke first. The box's top sits 9.5 m over the highest ground whatever the smoke's height, and a
    ray from above came down through all that air a step at a time, and spent its first look (below) on it. Over all
    the smoke for 16 m round (the tile's bound, upload()), it goes on in one step to where it could first meet any: down
    to that height, or 14 m across (the field's picture slides with the wind by up to 2), and looks again. Asked on every
    empty step of the walk itself it cost more than it saved: by a young cloud the bound is high and seldom lets a ray
    by, and the asking was paid on every step anyway. */
 for(int k=0;k<6;k++){
  if(t0>=t1)break;
  vec3 q=ro+rd*t0;
  float over=q.z-textureLod(uTop,fuv(q.xy),0.).r;
  if(over<=.05)break;
  t0+=min(rd.z<-1e-4?over/-rd.z:1e4,14./max(length(rd.xy),1e-4));
 }
 vec3 pw=vec3(0.);float ws=0.;vec3 Slast=uSkyCol;
 /* (The sand table 7.406) the flashes' own part of it, which no roof keeps out (below) */
 vec3 Lf=vec3(0.),Flast=vec3(0.);
 /* (In the smoke) the smoke's own colour, weighed as its light is, for the lamps to light it by (below); and whether this
    is the one light, where the flashes light each step of it */
 vec3 tw=vec3(0.),tLast=vec3(1.);bool oneL=uLookFx.x>.5&&uLook.w>0.;
 /* (One light) the sun's own part of what the walk gathers, kept apart: the one light's beam is whole, and each thing
    it lights takes the cloud's shadow where it stands (below) */
 vec3 Ls=vec3(0.),SlastS=vec3(0.);
 if(t1>t0){
  /* (Plume) The pixel's jitter, from the tile of blue noise (blueJob). It was a formula of the pixel's place
     (interleaved gradient noise), made to be averaged over frames, which this walk is not: its lines ran diagonally
     across the picture, and what the steps got wrong was drawn along them, a hatching on the billows' lit faces. From
     blue noise, what they get wrong is the finest grain the picture has, with no direction in it, and the laying of the
     walk over the frame (UP_FS) smooths most of it away. */
  float j=fract(texelFetch(uBlue,ivec2(px)&ivec2(63),0).r+uJit);
  /* (Plume) A first look along the way: the smoke's mean at twelve points, each somewhere in its twelfth. What the ray
     holds (tau0), the thickest column it passes over, and the stretch where there is any. A ray with next to nothing on
     it (under a fifth of a per cent of the light, straight through or down the thickest column) is done here. */
  float seg=(t1-t0)/12.,tau0=0.,cmax=0.,ta=1e9,tb2=-1e9;
  /* (Gunsmoke) and the stretch where somebody has carried the air about: what he drew out of a cloud after him is half a metre
     thick, and twelve points meet it or miss it as the jitter has it */
  float wa=1e9,wb=-1e9;
  for(int k=0;k<12;k++){
   float tk=t0+seg*(float(k)+j);
   float h;vec4 f=field(cameFrom(ro+rd*tk),1.5,h);
   float col=f.x*.8+f.y*1.4+f.z*5.8;
   if(col>1e-5&&h<11.){ta=min(ta,tk);tb2=max(tb2,tk);cmax=max(cmax,col);}
   /* (Plume) read at h alone. A ray along a haze's top misses here the billows lifted into its way and is given fewer
      steps for it, but no step is longer than 2 m (below), and that gives it enough: read over the heights the lifted top
      can reach, the look cost the map 0.06 to 0.10 ms a frame at 2560 x 1600 and the eye came out further from a walk
      in steps ten times as fine (2.64 of 255 where it is 2.56) */
   tau0+=profile(f.xyz,h)*seg;
   if(h-abs(rd.z)*seg<3.&&stirred(ro+rd*tk,5.)>.015){wa=min(wa,tk);wb=max(wb,tk);}
  }
  bool some=tb2>=ta&&(tau0>=.002||cmax>=.004*max(abs(rd.z),.2));
  if(some||wb>=wa){
   float s0=max(t0,(some?ta:wa)-seg),s1=min(t1,(some?tb2:wb)+seg);
   /* as many steps as the smoke needs: six through a faint veil, up to uSteps through a thick cloud. From an eye they
      lengthen with distance so that that many span the stretch; from the map they are even. (Plume) Thirty, where it
      was forty: with the way down to the smoke taken in a step (above), the steps over a low haze no longer go on the
      air over it, and the haze came out nearer a walk in steps ten times as fine with thirty (0.77 off it, of 255) than
      it had with forty (1.36); a young cloud a little further (1.70 from 1.45), and the walk a tenth of a millisecond a
      frame quicker at 2560 x 1600. */
   float n=6.+(float(uSteps)-6.)*sqrt(min(tau0,4.)*.25);
   float g=persp>.5?max(.01,log((s1+1.)/(s0+1.))/n):0.;
   float dEven=max(.3,(s1-s0)/n);
   t0=min(s0,max(t0,wa-seg));t1=max(s1,min(t1,wb+seg));
   float t=t0;
   float hPrev=1.,mPrev=0.;
   float mu=dot(rd,uSun.xyz);
   /* the phase is the ray's own: once for white smoke and once for soot, an octave for each order of scattering
      (Wrenninge's: the light each time less forward), each half towards even */
   vec3 phW=mix(vec3(phase(mu,.7),phase(mu,.35),phase(mu,.175)),vec3(1.),.5);
   vec3 phS=mix(vec3(phase(mu,.45),phase(mu,.225),phase(mu,.1125)),vec3(1.),.5);
   /* (Plume) The jitter shifts the whole run of steps: the first is j and a half of a step long, and every step is read
      at its middle. It was read at its own fraction j of each step, with the profile's mean taken over the step itself:
      the billows were then had at a point anywhere in the span their mean stood for, an error as large as their slope
      times the step that changed from pixel to pixel, and a cloud's edge, where a ray crosses a metre or two of smoke,
      came out as a dither. Shifted whole and read in the middle, each step's error is the other way to its neighbour's
      and they cancel; the profile's mean is still had exactly over each step. */
   float lead=j+.5;
   for(int i=0;i<96;i++){
    /* (Plume) done with a twentieth of the light left: the rest of the way (below) is the plain mean, and the steps that
       went on to a fiftieth were a quarter of a thick cloud's walk for what no one could see */
    if(t>=t1||T<.05)break;
    /* (Plume) and never longer than a third of the coarse billows' lattice (LOOK.lo / 12: 2 m), so that each billow is
       met three times. From an eye the steps grew with distance to five and eight metres forty metres out, each read at
       one point, and one point stood for several billows. What a step lets through is the exponential of minus what it
       holds, which curves upward: a few points that miss most of a cloud's billows let more light through than all of
       them together do, so the smoke over a house sixty metres off came out thinner than a walk in steps ten times as
       fine draws it (the bricks showing where it has a billow), and grained where one point fell in a billow and the
       next did not. */
    float dt=min(persp>.5?max(.3+g*t,.3):dEven,uLookK2.y);
    /* (Plume) never more than 0.35 of an optical depth in a step, by the smoke the last one met: the smoke itself, its
       billows and all, while the light is all there; more as less of it is left, 0.35 over the square root of what is.
       It went by the profile's mean, and a billow five times as thick as that took two or three optical depths in one
       step: its lit top, where the sun's light dies within a few tenths of a metre, came out in ripples and a hatching
       where the step's middle fell at one depth or another in it. What a step gets wrong shows in the picture in
       proportion to the light left when it is taken, so deep in a cloud a step may be longer for the same harm; the
       steps grow more slowly than that would allow, and a thick cloud goes dark in six of them rather than twelve. */
    /* (Gunsmoke) nor longer than a man's lane through it is wide, where one has gone; and short enough near there not to step over it */
    if(wb>=wa&&hPrev<3.+2.*abs(rd.z)){vec3 a=ro+rd*t;if(stirred(a,5.)>.015)dt=min(dt,stirred(a,4.)>.03?max(.25,.012*t):.8);}
    float cap=.35*inversesqrt(max(T,.02));
    dt=min(dt,max(.05,cap/max(mPrev,1e-3)))*lead;
    /* (The last step) The step that reaches what the ray stops at is only as long as what is left of the way, and its
       sample lies in that part. It was a whole step: the smoke counted ran on past the surface by up to a step, so smoke
       over ground near the eye came out in bands, one for each whole step that fitted before the ground. */
    float dl=min(dt,t1-t);
    vec3 p=ro+rd*(t+dl*.5);
    /* (Gunsmoke) the smoke here is what the men and vehicles that went by have carried here (air-wake.ts); its light is this place's */
    vec3 q=cameFrom(p);
    float h;vec4 f=field(q,hPrev,h);hPrev=h;
    /* (Plume) the heights the step runs between, over the ground at its sample */
    float ha=h-dl*.5*rd.z,hb=h+dl*.5*rd.z,low=1.3*sm(1.5,3.2,h);
    /* an empty column, or a step all of it over the column's top even with the top lifted: on, without the work. (Plume)
       The top is where the profile ends: the top slab's ramp, or with nothing up there the middle slab's
       at 2.45 m, or the ground slab's at 1.05 m. It was asked of the profile's mean over the step, twice, on every step
       the walk took through a column with any smoke in it: a fifth of the walk's whole cost. */
    vec2 T2=topOf(f.xyz);float top=T2.y>1e-6?T2.x+.4:f.y>1e-6?2.45:1.05;
    if(f.x+f.y+f.z<1e-5||min(ha,hb)-low>top){t+=dt;mPrev=0.;lead=1.;continue;}
    float foot=persp>.5?uFoot*max(t,1.):uFoot;
    vec4 lt=texture(uLightTau,fuv(p.xy))*uDec;
    float mean;float sig=dense(q,f,h,ha,hb,foot,lt.w,mean);
    /* (Plume) A step that met more than twice that (from clear air into a cloud, or from between two billows into one)
       has the thick smoke's edge somewhere in it, and its one sample put that edge anywhere along it: walked again in
       steps that smoke allows. Each time the step is at most half what it was, so it is done in a few. */
    if(sig*dl>2.*cap&&dl>.075){mPrev=sig;continue;}
    mPrev=sig;lead=1.;
    if(sig>1e-5){
     vec4 tint=texture(uTint,fuv(q.xy));
     float soot=tint.a;
     /* the sun through the field to here, and through the coarse billow a metre towards it: a lump's top is lit, its
        belly in its own shade */
     float tau=sunTauOf(lt,h)+mean*lumpAt(q+uSun.xyz,foot,lt.w)*.8;
     vec3 ph=mix(phW,phS,soot);
     float k1=.5*(1.-.7*soot);
     float ms=exp(-tau)*ph.x+k1*exp(-.5*tau)*ph.y+k1*k1*exp(-.25*tau)*ph.z;
     /* The sky over it, less what is above it in this column: white smoke hardly at all, because light scattered many
        times inside it still comes out; soot keeps what it takes. And the ground's light thrown up under it. */
     float r=clamp(f.z/max(f.y,1e-5),.07,1.),Z=2.2+5.8*r;
     float up=f.x*max(0.,.8-max(h,0.))+f.y*max(0.,2.2-max(h,.8))+f.z*5.8*clamp((Z-max(h,2.2))/(Z-2.2),0.,1.);
     float sky=mix(.55+.45*exp(-.25*up),exp(-.7*up),soot);
     vec3 Lin=uSunCol*uSun.w*ms+uSkyCol*sky+uBounce*(1.-clamp(h*.12,0.,.7));
     /* (In the smoke) a flash's light falls as the square of the distance, so the smoke a metre from an arc or a muzzle
        takes a hundred times what the smoke ten metres off does: each step takes its own (pointLux as a body takes it,
        bodyLux, 1.2 as the battle's light lights smoke), in the one light, where light adds as light */
     vec3 open=Lin;
     if(oneL&&uLightCount>0)Lin+=pointLux(p,vec3(0.,0.,1.),0.,false)*1.2*uLookLux;
     Flast=tint.rgb*(Lin-open);
     vec3 S=tint.rgb*Lin;Slast=S;tLast=tint.rgb;
     vec3 Ss=tint.rgb*(uSunCol*uSun.w*ms);SlastS=Ss;
     float Ts=exp(-sig*dl);
     float wgt=T*(1.-Ts);
     L+=wgt*S;Ls+=wgt*Ss;Lf+=wgt*Flast;pw+=p*wgt;ws+=wgt;tw+=wgt*tint.rgb;
     T*=Ts;
    }
    t+=dt;
   }
   /* The rest of the way through the field's plain mean, four samples: for a ray that ran out of steps, and (7.37.3) for
      one that stopped because it was 98% smoke already ((Plume) 95%). That one still has the smoke between there and
      what it shows to go through; left at 2%, a door or a man thirty metres into a screen showed through it as a faint
      outline that the men, by the same law, could not see. */
   if(t<t1){
    float tau=0.,sg=(t1-t)/4.;
    for(int k=0;k<4;k++){vec3 p=ro+rd*(t+sg*(float(k)+.5));float h;vec4 f=field(p,1.5,h);tau+=profile(f.xyz,h)*sg;}
    float Tr=exp(-tau);vec3 p=ro+rd*((t+t1)*.5);
    float wgt=T*(1.-Tr);L+=wgt*Slast;Ls+=wgt*SlastS;Lf+=wgt*Flast;pw+=p*wgt;ws+=wgt;tw+=wgt*tLast;T*=Tr;
   }
  }
 }
 if(ws>0.){
  vec3 P=pw/ws;walkMid=min(dot(P-ro,rd),tEnd);
  vec3 c=L/max(1.-T,1e-4);
  /* (One light) the smoke is already lit by the one light as light (light() below takes the film's sun and sky, which
     are then light itself): its value is taken here, and the battle's own finish is not asked to light it again. The
     beam it was lit by is the whole beam, so the cloud's shadow where the smoke stands is taken from the sun's part
     here: finish did that in the battle's own light, and without it a smoke screen under an overcast stood in full sun,
     white in a picture exposed for the shade.
     (In the smoke) And the lamps light it as they light everything else (the flashes have lit it step by step, above):
     their lux where the smoke's light comes from (staticLux, as the battle's own light below takes it in bodyLux, 1.2
     with it), on the smoke's own colour, as finish lights a face of that colour in this light (E uLookLux). It had only
     the sun, the sky and the ground's light, so at night a burst's dust in a lit street was a black veil over the lamps'
     light and a live line's arc behind it.
     (The sand table 7.406) And under a roof the sun and the sky reach it as they reach the floor, by the room's daylight
     factor (staticLux leaves it in gDF), with the flashes in the room left as they are. It was lit as if it stood in the
     open: in the training hall, two parts in a hundred of the day, a screen was fifty times too bright, and an eye set
     for the lamps saw it as a lamp. */
  if(oneL){vec3 E=staticLux(P,vec3(0.))+fillLux(P);if(uLitN>0)E+=litLux(P,vec3(0.,0.,1.),0);c-=Ls/max(1.-T,1e-4)*(1.-cloudSunT(P));if(gDF<.999){vec3 f=Lf/max(1.-T,1e-4);c=(c-f)*gDF+f;}c+=tw/ws*E*1.2*uLookLux;c=lookEnc(max(c,vec3(0.)));}else c=finish(c,bodyLux(P)*1.2);
  c=haze(c,P);
  L=c*(1.-T);
 }
 return vec4(L,T*shadow);
}`;
  const MARCH_FS = `#version 300 es
precision highp float;precision highp sampler3D;
${WALK_GLSL}
uniform float uZf;
uniform int uChk;uniform int uPar;                                      // (Carried) half the rays, a checkerboard: which half
layout(location=0) out vec4 outColor;layout(location=1) out vec4 outZ;
/* (Plume) the ray's length packed in four bytes, where the card cannot draw floats (walkZ unpacks it) */
vec4 zPack(float z){vec4 e=fract(clamp(log2(z+1.)/24.,0.,.9999999)*vec4(1.,255.,65025.,16581375.));return e-e.yzww*vec4(1./255.,1./255.,1./255.,0.);}
void main(){
 vec2 px=gl_FragCoord.xy;
 /* (Carried) Drawn into a picture half as wide, its pixel x standing for the walk's pixel 2x or 2x + 1 by the row and the
    frame. Leaving out every other pixel of a full-size picture would save nothing: the card runs pixels in groups and
    a group waits on its slowest, and every group would still have a walk in it. */
 if(uChk>0){ivec2 c=ivec2(px);px=vec2(float(2*c.x+((c.y+uPar)&1)),float(c.y))+.5;}
 outColor=walk(px,clamp(ivec2(floor(px*uRatio)),ivec2(0),ivec2(uFull)-1));
 outZ=uZf>.5?vec4(walkLen,walkMid,0.,0.):zPack(walkLen);
}`;

  /* The walk's answer laid over the frame: each pixel takes the four walk samples round it, each weighted by how near it
     is and how near its depth is to this pixel's, so smoke does not bleed over a man's outline.
     (7.37.3) A walk sample stands for a square of the picture 2 pixels a side, or 4 on a screen of two pixels to the CSS
     pixel, and its ray stops at the depth of that square's corner. Where none of the four round a pixel stops near this
     pixel's own depth (the pixel is on a man and all four went past him into the screen, or it is the screen and all four
     stopped on him), their answer is not this pixel's at all: a rim of clear air round a man in smoke, or smoke laid over
     him, stepped in squares. That pixel is walked again, at full size, for itself. A surface the four lie on (the ground
     however steep it runs away) brackets the pixel's depth between theirs, so only edges are walked twice. In three
     steps, so that the few edge pixels cost a walk and the rest nothing more: MARK_FS marks them in the stencil (nothing
     after the smoke uses it), UP_FS lays the four's answer over the rest, EDGE_FS walks the marked ones. Walked inside the
     overlay, every pixel carried the walk's weight and every group of pixels the GPU runs together waited on its slowest:
     a frame with smoke in it took 4 to 5 ms more. */
  const DEPTHS_GLSL = `
uniform sampler2D uDepth;uniform vec2 uFull;uniform vec2 uHalf;uniform float uRatio;uniform mat4 uInv;uniform float uPersp;
uniform sampler2D uWalkZ;uniform float uZf;
float along(vec2 fp,float d){
 vec2 ndc=(fp+.5)/uFull*2.-1.;
 vec4 A=uInv*vec4(ndc,-1.,1.);A.xyz/=A.w;
 vec4 B=uInv*vec4(ndc,d*2.-1.,1.);B.xyz/=B.w;
 return distance(A.xyz,B.xyz);
}
float zAt(ivec2 p){p=clamp(p,ivec2(0),ivec2(uFull)-1);return along(vec2(p),texelFetch(uDepth,p,0).r);}
/* the k-th of the four walk samples round the pixel */
ivec2 walkTexel(ivec2 h0,int k){return clamp(h0+ivec2(k%2,k/2),ivec2(0),ivec2(uHalf)-1);}
/* (Plume) How far a walk sample's ray went, to what it stopped at (m), as the march wrote it beside its answer: a float,
   or where the card cannot draw floats, packed in four bytes. Each pass worked it out again, two matrix products a
   sample, from the depth of the pixel it took the ray to have gone through, and took the pixel beside that one
   (floor(hk x ratio), where the march's is floor((hk + 0.5) x ratio)): a sample at a man's edge was weighed by the depth
   of what was beside him. */
float walkZ(ivec2 hk){vec4 e=texelFetch(uWalkZ,hk,0);return uZf>.5?e.r:exp2(dot(e,vec4(1.,1./255.,1./65025.,1./16581375.))*24.)-1.;}`;
  const MARK_FS = `#version 300 es
precision highp float;
${DEPTHS_GLSL}
out vec4 outColor;
void main(){
 ivec2 fp=ivec2(gl_FragCoord.xy);
 float z=zAt(fp);
 ivec2 h0=ivec2(floor((vec2(fp)+.5)/uRatio-.5));
 float zlo=1e30,zhi=-1e30;
 for(int k=0;k<4;k++){float zk=walkZ(walkTexel(h0,k));zlo=min(zlo,zk);zhi=max(zhi,zk);}
 /* how far outside the four's depths is outside: from an eye 3% of the distance and 10 cm; on the map, whose depths are
    measured from a plane far over the field, a flat 25 cm */
 float tol=uPersp>.5?.03*z+.1:.25;
 if(z>=zlo-tol&&z<=zhi+tol)discard;
 outColor=vec4(0.);
}`;
  const EDGE_FS = `#version 300 es
precision highp float;precision highp sampler3D;
${WALK_GLSL}
uniform float uEdges;
out vec4 outColor;
void main(){outColor=uEdges>.5?vec4(1.,0.,0.,0.):walk(gl_FragCoord.xy,ivec2(gl_FragCoord.xy));}`;
  /* (Plume) Each walk sample shared with the eight round it, before it is laid over the frame. Neighbouring rays are
     a few centimetres apart where they cross billows a metre and more across: what they meet is all but the same, but
     each took its steps at its own jitter, two metres long forty metres from an eye (five or eight, before the steps
     were held to two), and one sample put in a dense billow or not makes a difference. Billows have a heavy tail (a few
     places five times the mean), so it showed as white dots over a haze, the fewer steps the whiter. Nine neighbours,
     their jitters spread by the blue tile, are nine times the samples, and what one got wrong the others mostly did
     not: from an eye the picture is 2.55 off a walk in steps ten times as fine (of 255), unshared 2.85, and its fine
     grain 1.24 where unshared it is 1.63.
     Shared only on one surface: a ray stopped by a man holds less smoke than the one beside him that went on to the
     wall, and a sample is weighed by how far its depth is off the plane through this one (the slope both sides agree
     on, else none: minmod), so a wall or the ground running away shares along itself and a pole or a man's edge keeps
     its own. Weights a tent (1, 2, 1 each way); the weights sum to one, so the smoke's mean is kept. */
  const SHARE_FS = `#version 300 es
precision highp float;
${DEPTHS_GLSL}
uniform sampler2D uVol;
out vec4 outColor;
float minmod(float a,float b){return a*b>0.?(abs(a)<abs(b)?a:b):0.;}
void main(){
 ivec2 hp=ivec2(gl_FragCoord.xy);
 float z[9];vec4 c[9];
 for(int k=0;k<9;k++){ivec2 hk=clamp(hp+ivec2(k%3-1,k/3-1),ivec2(0),ivec2(uHalf)-1);z[k]=walkZ(hk);c[k]=texelFetch(uVol,hk,0);}
 float z0=z[4],sx=minmod(z[5]-z0,z0-z[3]),sy=minmod(z[7]-z0,z0-z[1]);
 float tol=uPersp>.5?.02*z0+.05:.15;
 vec4 acc=vec4(0.);float ws=0.;
 for(int k=0;k<9;k++){
  vec2 o=vec2(k%3-1,k/3-1);
  float e=(z[k]-z0-sx*o.x-sy*o.y)/tol;
  float w=(2.-abs(o.x))*(2.-abs(o.y))*exp(-e*e);
  acc+=c[k]*w;ws+=w;
 }
 outColor=acc/ws;
}`;
  /* (Carried) How far every walk pixel's ray goes, to what it stops at (m), had again from the depth: the march walks half
     of them a frame, and every pass that weighs the samples by it wants all of them. */
  const ZLEN_FS = `#version 300 es
precision highp float;
${DEPTHS_GLSL}
out vec4 outColor;
void main(){outColor=vec4(zAt(ivec2(floor(gl_FragCoord.xy*uRatio))));}`;
  /* (Carried) The walk carried from frame to frame. Each frame walks half the rays, a checkerboard that changes places
     every frame, each with the jitter turned on by the golden ratio's fraction (0.618) from the frame before, so that the
     jitters one pixel has over a run of frames fill its span evenly. This frame's samples are shared on their own surface
     as SHARE_FS shares them (the four or five of the nine round a pixel that were walked), and then mixed with what was
     drawn there before: a fifth of this frame's to four fifths of the frames before, so an answer is in effect the mean of
     some nine frames' walks, each with its own jitter, and what one walk gets wrong the others mostly do not.
     Where it was drawn before. The point the pixel's smoke lies at (walkMid, the smoke's own middle along the ray) moved
     with the wind since the last frame, and the eye with the man: so it is put back by the wind's way for that time and
     seen through last frame's camera. The last frame's answer is read there, the four samples round it each weighed by
     how near its walk's length is to the length last frame's camera would have to what this pixel's ray stops at. A man
     walking through, or ground coming out from behind him, has no history that fits, and the pixel is this frame's alone.
     And what is carried must lie within this frame's samples' own spread of them (clip, in their spread): smoke that has
     moved otherwise than the wind says (the field stepped, a billow turned over, a new shell's cloud) is not dragged on
     as a trail but taken as it is now. */
  const CARRY_FS = `#version 300 es
precision highp float;
${DEPTHS_GLSL}
uniform sampler2D uVol;uniform sampler2D uMid;                          // this frame's walk, half the rays, and where its smoke lies
uniform sampler2D uHist;uniform sampler2D uHistZ;                       // last frame's answer and its walk lengths
uniform mat4 uPrevMVP;uniform mat4 uPrevInv;                            // last frame's camera
uniform int uPar;uniform float uFresh;uniform float uHave;uniform float uClip;
out vec4 outColor;
float minmod(float a,float b){return a*b>0.?(abs(a)<abs(b)?a:b):0.;}
bool walked(ivec2 h){return ((h.x+h.y+uPar)&1)==0;}
/* the length last frame's camera had to a point, as along() has this frame's */
float alongPrev(vec3 X){vec4 c=uPrevMVP*vec4(X,1.);vec4 A=uPrevInv*vec4(c.xy/c.w,-1.,1.);return distance(A.xyz/A.w,X);}
void main(){
 ivec2 hp=ivec2(gl_FragCoord.xy);
 float z[9];
 for(int k=0;k<9;k++)z[k]=walkZ(clamp(hp+ivec2(k%3-1,k/3-1),ivec2(0),ivec2(uHalf)-1));
 float z0=z[4],sx=minmod(z[5]-z0,z0-z[3]),sy=minmod(z[7]-z0,z0-z[1]);
 float tol=uPersp>.5?.02*z0+.05:.15;
 /* this frame's: the walked ones of the nine, shared on this pixel's surface (SHARE_FS), with their spread */
 vec4 acc=vec4(0.),acc2=vec4(0.),pl=vec4(0.);float ws=0.,wp=0.,md=0.;
 for(int k=0;k<9;k++){
  ivec2 hk=clamp(hp+ivec2(k%3-1,k/3-1),ivec2(0),ivec2(uHalf)-1);
  if(!walked(hk))continue;
  vec2 o=vec2(k%3-1,k/3-1);
  float e=(z[k]-z0-sx*o.x-sy*o.y)/tol;
  float t=(2.-abs(o.x))*(2.-abs(o.y)),w=t*exp(-e*e);
  ivec2 c=ivec2(hk.x>>1,hk.y);
  vec4 v=texelFetch(uVol,c,0);
  vec4 m=texelFetch(uMid,c,0);
  acc+=v*w;acc2+=v*v*w;ws+=w;md+=m.g*w;pl+=v*t;wp+=t;
 }
 /* none walked on this surface this frame (a pole a pixel wide, on the half not walked): the tent alone, and the history
    trusted more */
 bool on=ws>.02*wp;
 vec4 cur=on?acc/ws:pl/max(wp,1e-6);
 vec4 sd=sqrt(max(acc2/max(ws,1e-6)-cur*cur,0.));
 float dS=on?md/ws:z0;
 /* the ray, as the march has it */
 vec2 fp=min(floor((vec2(hp)+.5)*uRatio),uFull-1.)+.5,ndc=fp/uFull*2.-1.;
 vec4 A=uInv*vec4(ndc,-1.,1.);A.xyz/=A.w;
 vec4 B=uInv*vec4(ndc,1.,1.);B.xyz/=B.w;
 vec3 rd=normalize(B.xyz-A.xyz);
 /* Looked for where the smoke lies along the ray, as last frame's camera saw that point: the eye's own motion. Not put
    back by the wind. Every way of putting it back that was tried (each slab's wind by the smoke's height, the billows'
    wind, half of it, against it) drew the drifting smoke on the map further from the fine walk than leaving it (3.08 and
    3.10 against 2.60), and from an eye too (2.24 against 2.02): what the wind moves in a frame is a part of a walk pixel,
    the clamp below takes the change up in two frames, and the history put back lands between texels, read between. */
 vec3 Xe=A.xyz+rd*z0,X=A.xyz+rd*min(dS,z0);
 vec4 hist=cur;float conf=0.;
 vec4 cp=uPrevMVP*vec4(X,1.);
 if(uHave>.5&&cp.w>1e-6){
  vec2 kf=((cp.xy/cp.w*.5+.5)*uFull-.5)/uRatio-.5;
  ivec2 k0=ivec2(floor(kf));vec2 f=kf-vec2(k0);
  float zE=alongPrev(Xe);
  /* how near is near: as the share's, and the depth's own slope over the way the sample moved */
  float tolH=(uPersp>.5?.03*zE+.1:.25)+1.5*(abs(sx)+abs(sy));
  vec4 hs=vec4(0.);float hw=0.;
  for(int k=0;k<4;k++){
   ivec2 o=ivec2(k%2,k/2),hk=k0+o;
   if(hk.x<0||hk.y<0||hk.x>=int(uHalf.x)||hk.y>=int(uHalf.y))continue;
   float wb=(o.x==0?1.-f.x:f.x)*(o.y==0?1.-f.y:f.y);
   float e=(texelFetch(uHistZ,hk,0).r-zE)/tolH,a=exp(-e*e);
   vec4 v=texelFetch(uHist,hk,0);
   hs+=v*wb*a;hw+=wb*a;
  }
  if(hw>1e-3){hist=hs/hw;conf=smoothstep(.25,.75,hw);}
 }
 if(on)hist=clamp(hist,cur-sd*uClip-.004,cur+sd*uClip+.004);
 outColor=mix(hist,cur,mix(1.,on?uFresh:uFresh*.5,conf));
}`;
  const UP_FS = `#version 300 es
precision highp float;
${DEPTHS_GLSL}
uniform sampler2D uVol;
out vec4 outColor;
void main(){
 ivec2 fp=ivec2(gl_FragCoord.xy);
 float z=zAt(fp);
 vec2 hp=(vec2(fp)+.5)/uRatio-.5;
 ivec2 h0=ivec2(floor(hp));vec2 f=hp-vec2(h0);
 /* (7.37.3) how far the depth runs on this pixel's own surface over the span to a walk sample: its change to the next
    pixel across and up, each the smaller of the two sides (so a pixel at a man's edge takes his side, not the step off
    him), times the span. The four on this surface differ from it by up to that and are weighed as they lie; the four on
    another surface by much more and hardly count. The weight was by depth alone, a fixed share of the distance: a wall
    or the ground running away from the eye differs by more than that from one sample to the next, so each pixel took
    whichever sample was nearest in depth and the smoke over it came out in squares the walk's size. */
 float gx=min(abs(zAt(fp+ivec2(1,0))-z),abs(zAt(fp-ivec2(1,0))-z)),gy=min(abs(zAt(fp+ivec2(0,1))-z),abs(zAt(fp-ivec2(0,1))-z));
 float span=(gx+gy)*uRatio+(uPersp>.5?.004*z+.02:.05);
 vec4 acc=vec4(0.);float ws=0.;
 for(int k=0;k<4;k++){
  ivec2 o=ivec2(k%2,k/2),hk=walkTexel(h0,k);
  float zk=walkZ(hk);
  float wb=(o.x==0?1.-f.x:f.x)*(o.y==0?1.-f.y:f.y)+1e-3;
  float e=(z-zk)/span;
  float w=wb*(exp(-e*e)+1e-4);
  acc+=texelFetch(uVol,hk,0)*w;ws+=w;
 }
 outColor=acc/ws;
}`;

  const COPY_FS = `#version 300 es
precision highp float;
uniform sampler2D uImg;out vec4 outColor;
void main(){outColor=vec4(texelFetch(uImg,ivec2(gl_FragCoord.xy),0).rgb,1.);}`;

  /* ---- getting ready in idle moments --------------------------------------------------------------------------------- */

  const V      = {
    failed: false, pr: null, pending: null, vao: null, noise: null, noiseData: null, noiseJob: null,
    field: null, fieldW: 0, fieldH: 0, light: null, lightFb: null, lightOk: false, tint: null, tintData: null,
    fieldOf: null, fieldAt: -1, stepAt: 0, uploaded: new Set(), ring: new Set(), groundOf: new Map(),
    box: null, zLo: 0, zHi: 8, scratch: new Float32Array(16 * 16 * 4), float: false, top: null, topData: null, topRows: null, blue: null,
    frame: null, depthT: null, halfT: null, shareT: null, lastUse: 0, carry: null, carried: 0,
  };
  const idle = (fn            ) => { const r = root.requestIdleCallback; if (r) r(fn, { timeout: 1000 }); else setTimeout(fn, 50); };
  /* The programs: compiled and linked without waiting, then asked each frame whether they are done
     (KHR_parallel_shader_compile); where the context cannot say, asked once when the page is next idle. */
  function compileAll()       {
    if (V.pr || V.pending || V.failed) return;
    try {
      V.float = !!gl.getExtension('EXT_color_buffer_float');
      const ext = gl.getExtension('KHR_parallel_shader_compile');
      const make = (vs        , fs        , name        ) => {
        const p = gl.createProgram() , a = gl.createShader(gl.VERTEX_SHADER) , b = gl.createShader(gl.FRAGMENT_SHADER) ;
        gl.shaderSource(a, vs); gl.compileShader(a); gl.shaderSource(b, fs); gl.compileShader(b);
        gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
        return { p, a, b, name };
      };
      V.pending = { ext, list: { march: make(QUAD_VS, MARCH_FS, 'smoke march'), light: make(QUAD_VS, LIGHT_FS, 'smoke light'), up: make(QUAD_VS, UP_FS, 'smoke up'), copy: make(QUAD_VS, COPY_FS, 'smoke copy'),
        mark: make(QUAD_VS, MARK_FS, 'smoke edge mark'), edge: make(QUAD_VS, EDGE_FS, 'smoke edge walk'), share: make(QUAD_VS, SHARE_FS, 'smoke share'),
        zlen: make(QUAD_VS, ZLEN_FS, 'smoke walk length'), carry: make(QUAD_VS, CARRY_FS, 'smoke carried') } };
      if (!ext) idle(() => ready());
    } catch (e) { fail(e); }
  }
  function fail(e     )       { console.warn('Cinderline GL: smoke as a volume is unavailable; the puffs are drawn instead.', e); V.failed = true; V.pending = null; V.pr = null; }
  function ready()          {
    if (V.pr) return true;
    const P = V.pending;
    if (!P || V.failed) return false;
    if (P.ext) for (const k in P.list) if (!gl.getProgramParameter(P.list[k].p, P.ext.COMPLETION_STATUS_KHR)) return false;
    const pr      = {};
    for (const k in P.list) {
      const { p, a, b, name } = P.list[k];
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { fail(new Error(name + ': ' + (gl.getShaderInfoLog(b) || gl.getProgramInfoLog(p)))); return false; }
      const u      = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i) ; u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, info.name); }
      gl.deleteShader(a); gl.deleteShader(b);
      pr[k] = { p, u, name };
    }
    V.pending = null; V.pr = pr;
    V.vao = gl.createVertexArray(); gl.bindVertexArray(V.vao);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); gl.bindVertexArray(null);
    return true;
  }
  /* The noise, a slice at a time in idle moments (about 400 ms of work in all); and a few milliseconds of it in each
     frame that wants it, where a page in the background gets few idle moments. */
  function noiseStep(deadline      )       {
    if (V.noiseData || V.failed) return;
    if (!V.noiseJob) V.noiseJob = noiseJob();
    const until = performance.now() + (deadline ? 8 : 4);
    for (;;) {
      const r = V.noiseJob.next();
      if (r.done) { NOISE = r.value; V.noiseData = r.value; return; }
      if (deadline && deadline.timeRemaining ? deadline.timeRemaining() < 2 : performance.now() > until) break;
    }
    if (!V.noiseQueued) { V.noiseQueued = true; idle(((d     ) => { V.noiseQueued = false; noiseStep(d); })       ); }
  }
  /* Ready to draw: the programs linked and the noise made. Asked by every frame with smoke in it, which also sets the
     making going if the idle moments after loading have not. */
  function usable()          {
    if (V.failed) return false;
    if (!V.pr && !V.pending) compileAll();
    if (!V.noiseData) noiseStep();
    return ready() && !!V.noiseData;
  }
  setTimeout(() => { if (GL.active || GL.available) { compileAll(); idle(((d     ) => noiseStep(d))       ); } }, 1500);

  function tex2D(w        , h        , internal        , format        , type        , filter        )               {
    const t = gl.createTexture() ; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return t;
  }
  function noiseTexture()       {
    if (V.noise) return;
    const n = V.noiseData;
    V.noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, V.noise);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, N, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, n.data);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.REPEAT);
    gl.generateMipmap(gl.TEXTURE_3D);
    gl.bindTexture(gl.TEXTURE_3D, null);
    /* (Plume) the walk's jitter: read a texel at a time (texelFetch), so neither filtered nor wrapped by the card */
    V.blue = tex2D(64, 64, gl.R32F, gl.RED, gl.FLOAT, gl.NEAREST);
    gl.bindTexture(gl.TEXTURE_2D, V.blue); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 64, 64, gl.RED, gl.FLOAT, n.blue);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  /* ---- the field to the card -------------------------------------------------------------------------------------- */

  /* A tile no grid keeps, but inside the box the walk reads (a live tile's diagonal neighbour): its ground, so the walk
     does not read the ground there as nought. Worked out once a tile for a field. */
  function groundOf(sim     , F     , tile        )               {
    let g = V.groundOf.get(tile);
    if (g) return g;
    g = new Float32Array(256);
    const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX, ox = F.origin + tx * 16, oy = F.origin + ty * 16;
    const w = sim.map ? sim.map.w : 1e9, h = sim.map ? sim.map.h : 1e9;
    /* (Big guns) the water's surface over water, as the field has it (smoke.ts geometryOf) */
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
      const x = Math.min(w, Math.max(0, ox + i + 0.5)), y = Math.min(h, Math.max(0, oy + j + 0.5));
      g[j * 16 + i] = (sim.heightAt ? sim.heightAt(x, y) : 0) + (sim.waterDepth ? sim.waterDepth(x, y) || 0 : 0);
    }
    V.groundOf.set(tile, g);
    return g;
  }
  /* Every tile the smoke and dust grids keep, packed and sent; tiles inside the box (and a tile round it) that no grid
     keeps sent once with their ground alone; tiles sent before and kept by no grid now sent empty. The colour of each
     tile's smoke goes in a small texture of its own, a texel a tile, filled into empty neighbours and blended. */
  function upload(sim     , F     , now        )       {
    const W = F.tilesX * 16, H = F.tilesY * 16;
    if (V.fieldOf !== F || V.fieldW !== W || V.fieldH !== H) {
      freeField();
      const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
      if (W > max || H > max) { V.tooBig = F; return; }
      V.field = tex2D(W, H, gl.RGBA16F, gl.RGBA, gl.FLOAT, gl.LINEAR);
      V.tint = tex2D(F.tilesX, F.tilesY, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
      V.tintData = new Uint8Array(F.tilesX * F.tilesY * 4);
      /* (Plume) the highest the smoke reaches in each tile and the eight round it, world z (below): none anywhere yet */
      V.top = tex2D(F.tilesX, F.tilesY, gl.R32F, gl.RED, gl.FLOAT, gl.NEAREST);
      V.topData = new Float32Array(F.tilesX * F.tilesY).fill(-1e4); V.topRows = null;
      gl.bindTexture(gl.TEXTURE_2D, V.top); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, F.tilesX, F.tilesY, gl.RED, gl.FLOAT, V.topData);
      V.light = V.float ? tex2D(W, H, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR) : tex2D(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
      V.lightFb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, V.lightFb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, V.light, 0);
      V.lightOk = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      V.fieldOf = F; V.fieldW = W; V.fieldH = H; V.fieldAt = -1;
    }
    if (V.fieldAt === F.time) return;
    V.fieldAt = F.time; V.stepAt = now;
    const S = F.smoke, D = F.dust, sc = V.scratch, kept = new Set        (), tops           = [];
    let zLo = Infinity, zHi = -Infinity;
    const tint = V.tintData; tint.fill(0);
    const colourAt = (root.CinderSmoke && root.CinderSmoke.colourAt) ? root.CinderSmoke.colourAt : null;
    gl.bindTexture(gl.TEXTURE_2D, V.field);
    const send = (tile        ) => {
      if (kept.has(tile)) return;
      kept.add(tile);
      const r = packTile(F, tile, sc, null);
      const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX;
      gl.texSubImage2D(gl.TEXTURE_2D, 0, tx * 16, ty * 16, 16, 16, gl.RGBA, gl.FLOAT, sc);
      if (r.lo < zLo) zLo = r.lo; if (r.hi > zHi) zHi = r.hi;
      if (r.sum > 0) tops.push(tile, r.hi + r.top);
      if (r.sum > 0) {
        const cx = F.origin + tx * 16 + 8, cy = F.origin + ty * 16 + 8;
        const sm = colourAt ? colourAt(sim, cx, cy, false) : [225, 227, 225], pl = colourAt ? colourAt(sim, cx, cy, true) : [168, 156, 136];
        const k = r.dust / r.sum;
        const cr = sm[0] + (pl[0] - sm[0]) * k, cg = sm[1] + (pl[1] - sm[1]) * k, cb = sm[2] + (pl[2] - sm[2]) * k;
        const soot = Math.max(0, Math.min(1, (120 - (cr + cg + cb) / 3) / 70)) * (1 - k);
        const o = tile * 4; tint[o] = cr; tint[o + 1] = cg; tint[o + 2] = cb; tint[o + 3] = Math.round(soot * 255);
      }
    };
    for (let s = 0; s < S.count; s++) { const t = S.tileOf[s]; if (t >= 0) send(t); }
    for (let s = 0; s < D.count; s++) { const t = D.tileOf[s]; if (t >= 0) send(t); }
    /* tiles gone from the grids: empty, on their own ground */
    for (const t of V.uploaded) if (!kept.has(t)) {
      const g = groundOf(sim, F, t);
      for (let c = 0; c < 256; c++) { sc[c * 4] = sc[c * 4 + 1] = sc[c * 4 + 2] = 0; sc[c * 4 + 3] = g[c]; }
      const tx = t % F.tilesX, ty = (t - tx) / F.tilesX;
      gl.texSubImage2D(gl.TEXTURE_2D, 0, tx * 16, ty * 16, 16, 16, gl.RGBA, gl.FLOAT, sc);
      V.ring.add(t);
    }
    V.uploaded = kept;
    const bs = S.box, bd = D.box;
    const has = (b     ) => b && b.x1 > b.x0 && b.y1 > b.y0;
    V.box = has(bs) && has(bd) ? { x0: Math.min(bs.x0, bd.x0), y0: Math.min(bs.y0, bd.y0), x1: Math.max(bs.x1, bd.x1), y1: Math.max(bs.y1, bd.y1) } : has(bs) ? bs : has(bd) ? bd : null;
    /* the box's own tiles and a ring round it that no grid keeps: their ground, once */
    if (V.box) {
      const t0x = Math.max(0, Math.floor((V.box.x0 - F.origin) / 16) - 1), t1x = Math.min(F.tilesX - 1, Math.floor((V.box.x1 - F.origin) / 16) + 1);
      const t0y = Math.max(0, Math.floor((V.box.y0 - F.origin) / 16) - 1), t1y = Math.min(F.tilesY - 1, Math.floor((V.box.y1 - F.origin) / 16) + 1);
      for (let ty = t0y; ty <= t1y; ty++) for (let tx = t0x; tx <= t1x; tx++) {
        const t = ty * F.tilesX + tx;
        if (kept.has(t) || V.ring.has(t)) continue;
        const g = groundOf(sim, F, t);
        for (let c = 0; c < 256; c++) { sc[c * 4] = sc[c * 4 + 1] = sc[c * 4 + 2] = 0; sc[c * 4 + 3] = g[c]; }
        gl.texSubImage2D(gl.TEXTURE_2D, 0, tx * 16, ty * 16, 16, 16, gl.RGBA, gl.FLOAT, sc);
        V.ring.add(t);
      }
    }
    for (const t of kept) V.ring.delete(t);
    /* a tile's colour also into its empty neighbours, the eight round it, twice, so the colour does not fade to black
       at the smoke's edge or its corners */
    const X = F.tilesX, Y = F.tilesY;
    let cur = new Uint8Array(tint);
    for (let pass = 0; pass < 2; pass++) {
      const next = new Uint8Array(cur);
      for (let ty = 0; ty < Y; ty++) for (let tx = 0; tx < X; tx++) {
        const o = (ty * X + tx) * 4;
        if (cur[o] || cur[o + 1] || cur[o + 2]) continue;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = tx + dx, ny = ty + dy; if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= X || ny >= Y) continue;
          const q = (ny * X + nx) * 4;
          if (cur[q] || cur[q + 1] || cur[q + 2]) { next[o] = cur[q]; next[o + 1] = cur[q + 1]; next[o + 2] = cur[q + 2]; next[o + 3] = cur[q + 3]; dy = 2; break; }
        }
      }
      cur = next;
    }
    gl.bindTexture(gl.TEXTURE_2D, V.tint);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, X, Y, gl.RGBA, gl.UNSIGNED_BYTE, cur);
    /* (Plume) The highest the smoke reaches in each tile, in world z: its highest ground and its highest column top, and
       1.4 m over that for the top the billows lift (1.3 m at most, as the walk's own test has it). Put into the tile and
       the eight round it, so that from any point in a tile it bounds all the smoke for 16 m round: a ray over it has
       nothing to meet until it comes down to it or goes 16 m across, and the walk goes there in one step. Only the rows
       that held a bound the last time or hold one now go to the card. */
    const TD = V.topData, was = V.topRows;
    if (was) TD.fill(-1e4, was[0] * X, (was[1] + 1) * X);
    let n0 = Y, n1 = -1;
    for (let i = 0; i < tops.length; i += 2) {
      const t = tops[i], z = tops[i + 1] + 1.4, tx = t % X, ty = (t - tx) / X;
      for (let yy = Math.max(0, ty - 1); yy <= Math.min(Y - 1, ty + 1); yy++) for (let xx = Math.max(0, tx - 1); xx <= Math.min(X - 1, tx + 1); xx++) {
        const o = yy * X + xx; if (z > TD[o]) TD[o] = z;
      }
      if (ty - 1 < n0) n0 = Math.max(0, ty - 1); if (ty + 1 > n1) n1 = Math.min(Y - 1, ty + 1);
    }
    const u0 = Math.min(was ? was[0] : Y, n0), u1 = Math.max(was ? was[1] : -1, n1);
    if (u1 >= u0) { gl.bindTexture(gl.TEXTURE_2D, V.top); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, u0, X, u1 - u0 + 1, gl.RED, gl.FLOAT, TD.subarray(u0 * X, (u1 + 1) * X)); }
    V.topRows = n1 >= n0 ? [n0, n1] : null;
    gl.bindTexture(gl.TEXTURE_2D, null);
    /* room above for the lifted tops (about a metre) and a little more */
    V.zLo = isFinite(zLo) ? zLo : 0; V.zHi = (isFinite(zHi) ? zHi : 0) + 8 + 1.3 + 0.2;
    lightPass(sim, F);
  }
  /* The sun's way through the field (LIGHT_FS), over the box and 14 m round it, into its own texture, and (Plume) the
     strength of the smoke's fluctuation in its fourth channel. Without float targets it is kept in bytes, an eighth of
     the optical depth to a unit. Leaves the light texture's framebuffer bound; draw() binds its own afterwards. */
  function lightPass(sim     , F     )       {
    if (!V.lightOk || !V.box) return;
    const Lt = light(sim), P = V.pr.light, u = P.u, b = V.box;
    const x0 = Math.max(0, Math.floor(b.x0 - 14 - F.origin)), y0 = Math.max(0, Math.floor(b.y0 - 14 - F.origin));
    const x1 = Math.min(V.fieldW, Math.ceil(b.x1 + 14 - F.origin)), y1 = Math.min(V.fieldH, Math.ceil(b.y1 + 14 - F.origin));
    if (x1 <= x0 || y1 <= y0) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, V.lightFb); gl.viewport(x0, y0, x1 - x0, y1 - y0);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST);
    gl.useProgram(P.p);
    gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, V.field); gl.uniform1i(u.uField, 8);
    gl.uniform4f(u.uMap, F.origin, F.origin, 1 / V.fieldW, 1 / V.fieldH);
    gl.uniform3f(u.uSunDir, Lt.sun[0], Lt.sun[1], Lt.sun[2]); gl.uniform1f(u.uEnc, V.float ? 1 : 0.125);
    gl.uniform4f(u.uMix, LOOK.sLo, LOOK.sHi, LOOK.edge, 0); gl.uniform2f(u.uYoung, LOOK.young[0], LOOK.young[1]);
    gl.bindVertexArray(V.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
  }

  /* ---- targets ---------------------------------------------------------------------------------------------------- */

  /* The frame's own picture: multisampled colour and depth as the screen is, resolved into a texture at the end. One,
     the canvas's size, made again when the canvas changes size. */
  function frameTarget(w        , h        )      {
    const F0 = V.frame;
    if (F0 && F0.w === w && F0.h === h) return F0.ok ? F0 : null;
    freeFrame();
    const F      = { w, h, ok: false };
    F.tex = tex2D(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
    F.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, F.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, F.tex, 0);
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) || 0);
    if (samples > 1) {
      F.ms = gl.createFramebuffer(); F.msCol = gl.createRenderbuffer(); F.msDepth = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, F.msCol); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, w, h);
      gl.bindRenderbuffer(gl.RENDERBUFFER, F.msDepth); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH24_STENCIL8, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, F.msCol);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, F.msDepth);
      F.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      if (!F.ok) { gl.deleteFramebuffer(F.ms); gl.deleteRenderbuffer(F.msCol); gl.deleteRenderbuffer(F.msDepth); F.ms = F.msCol = F.msDepth = null; }
    }
    if (!F.ok) {
      F.depth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, F.depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, F.fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, F.depth);
      F.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    V.frame = F;
    return F.ok ? F : null;
  }
  /* The depth copy and the walk's target: one of each, made big enough for the largest picture asked of them (the
     frame, or a telescope's corner of its own target) and drawn into from their corner, so a telescope easing its field
     of view, a picture a different size every frame, makes nothing new. Sizes round up to 128. */
  function grown(T     , w        , h        )          { return !!T && T.w >= w && T.h >= h; }
  const up128 = (v        ) => Math.ceil(v / 128) * 128;
  function depthTarget(w        , h        )      {
    if (grown(V.depthT, w, h)) return V.depthT;
    const W = up128(Math.max(w, V.depthT ? V.depthT.w : 0)), H = up128(Math.max(h, V.depthT ? V.depthT.h : 0));
    freeTarget(V.depthT);
    const D      = { w: W, h: H, tex: tex2D(W, H, gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL, gl.UNSIGNED_INT_24_8, gl.NEAREST), fb: gl.createFramebuffer() };
    gl.bindFramebuffer(gl.FRAMEBUFFER, D.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, D.tex, 0);
    D.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    V.depthT = D;
    return D;
  }
  /* the walk's answer at half size (halfT) with (Plume) how far each of its rays went (ztex: walkZ), and that answer
     shared (shareT) */
  /* (Carried) and the carried walk's: the march's half of the rays with where each one's smoke lies (chkT), every pixel's
     walk length (zA, zB) and the answer carried (histA, histB), this frame's and last frame's in turn. Floats only. */
  const HALVES = ['halfT', 'shareT', 'chkT', 'zA', 'zB', 'histA', 'histB'];
  function halfTarget(w        , h        , key = 'halfT')      {
    const O = V[key];
    if (grown(O, w, h)) return O;
    const W = up128(Math.max(w, O ? O.w : 0)), H = up128(Math.max(h, O ? O.h : 0));
    freeTarget(O);
    const zOnly = key === 'zA' || key === 'zB';
    const T      = { w: W, h: H, tex: zOnly ? tex2D(W, H, gl.R32F, gl.RED, gl.FLOAT, gl.NEAREST) : V.float ? tex2D(W, H, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.NEAREST) : tex2D(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST), fb: gl.createFramebuffer() };
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.tex, 0);
    if (key === 'halfT' || key === 'chkT') {
      T.ztex = key === 'chkT' ? tex2D(W, H, gl.RG32F, gl.RG, gl.FLOAT, gl.NEAREST) : V.float ? tex2D(W, H, gl.R32F, gl.RED, gl.FLOAT, gl.NEAREST) : tex2D(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, T.ztex, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    }
    T.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    V[key] = T;
    return T;
  }
  function freeTarget(T     )       { if (!T) return; gl.deleteFramebuffer(T.fb); gl.deleteTexture(T.tex); if (T.ztex) gl.deleteTexture(T.ztex); }
  function freeFrame()       {
    const F = V.frame; if (!F) return;
    for (const f of [F.ms, F.fb]) if (f) gl.deleteFramebuffer(f);
    for (const r of [F.msCol, F.msDepth, F.depth]) if (r) gl.deleteRenderbuffer(r);
    if (F.tex) gl.deleteTexture(F.tex);
    V.frame = null;
  }
  function freeField()       {
    for (const t of [V.field, V.tint, V.light, V.top]) if (t) gl.deleteTexture(t);
    if (V.lightFb) gl.deleteFramebuffer(V.lightFb);
    V.field = V.tint = V.light = V.lightFb = V.top = V.topData = V.topRows = null; V.lightOk = false;
    V.fieldOf = null; V.fieldW = V.fieldH = 0; V.fieldAt = -1; V.uploaded = new Set(); V.ring = new Set(); V.groundOf = new Map(); V.box = null; V.tooBig = null;
  }
  /* After a few seconds with no smoke in view, what it held on the card (and the last battle's field) is let go. */
  function letGo()       {
    if (!V.frame && !V.depthT && !HALVES.some((k) => V[k]) && !V.field) return;
    if (performance.now() - V.lastUse < LOOK.idle * 1000) return;
    freeFrame(); freeTarget(V.depthT); V.depthT = null; for (const k of HALVES) { freeTarget(V[k]); V[k] = null; } V.carry = null; freeField();
  }

  /* ---- the light ---------------------------------------------------------------------------------------------------- */

  /* The sun's share of the light on smoke, its colour, the sky's and the ground's, by the time of day and the weather;
     in the duel's light, that light's own sun, sky and ground. */
  function light(sim     )                                                                                     {
    const L = GL.look;
    if (L && L.on && L.sun && L.sunCol) {
      const up = L.up || [0.55, 0.58, 0.62], down = L.down || [0.2, 0.2, 0.2];
      return { sun: L.sun, sunK: L.sun[2] < 0.02 ? 0 : 1, sunCol: L.sunCol, sky: up, bounce: [down[0] * 0.5, down[1] * 0.5, down[2] * 0.5] };
    }
    const tod = sim.timeOfDay, night = tod === 'night', low = tod === 'dusk' || tod === 'dawn', w = sim.weather;
    const grey = w === 'SNOWFALL' || w === 'RAIN' || w === 'STORM' || w === 'FOG' || w === 'OVERCAST';
    const sunK = night ? 0 : low ? 0.55 : grey ? 0.28 : 1;
    const sunCol = low ? [0.5, 0.36, 0.26] : [0.45, 0.44, 0.41];
    const sky = grey ? [0.66, 0.69, 0.73] : low ? [0.5, 0.48, 0.55] : [0.52, 0.56, 0.62];
    const snow = (sim.biome && sim.biome.key) === 'winter';
    const gk = (snow ? 0.75 : 0.22) * (0.25 + sunK * 0.45) * 0.45;
    return { sun: SUN, sunK, sunCol, sky, bounce: [gk, gk, gk * 1.02] };
  }

  /* ---- the pass ----------------------------------------------------------------------------------------------------- */

  function inverse(m                         , out              )          {
    const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
    const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
    const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
    const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) return false;
    det = 1 / det;
    out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det; out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
    out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det; out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
    out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det; out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
    out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det; out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
    out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det; out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
    out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det; out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
    out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det; out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
    out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det; out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
    return true;
  }
  const INV = new Float32Array(16);

  function fieldWanted()      {
    const sim = root.sim;
    if (!LOOK.on || V.failed || !sim || !sim.smokeField) return null;
    const F = sim.smokeField;
    if (!F.smoke || (!F.smoke.liveCount && !(F.dust && F.dust.liveCount))) return null;
    if (V.tooBig === F) return null;
    return F;
  }
  /* Whether the smoke can be in this picture: the box the field holds it in now (the grids keep it current, whether or
     not it has been sent), from the lowest to the highest ground last sent (any height before a field is first sent),
     its eight corners against the six planes of the view, in clip space. */
  function inView(M              , F     )          {
    const bs = F.smoke && F.smoke.box, bd = F.dust && F.dust.box, has = (b     ) => b && b.x1 > b.x0 && b.y1 > b.y0;
    const b = has(bs) && has(bd) ? { x0: Math.min(bs.x0, bd.x0), y0: Math.min(bs.y0, bd.y0), x1: Math.max(bs.x1, bd.x1), y1: Math.max(bs.y1, bd.y1) } : has(bs) ? bs : has(bd) ? bd : null;
    if (!b) return false;
    const sent = V.fieldOf === F, zLo = sent ? V.zLo - 20 : -1e4, zHi = sent ? V.zHi + 20 : 1e4;
    let out = [0, 0, 0, 0, 0, 0];
    for (let k = 0; k < 8; k++) {
      const x = k & 1 ? b.x1 : b.x0, y = k & 2 ? b.y1 : b.y0, z = k & 4 ? zHi : zLo;
      const cx = M[0] * x + M[4] * y + M[8] * z + M[12], cy = M[1] * x + M[5] * y + M[9] * z + M[13];
      const cz = M[2] * x + M[6] * y + M[10] * z + M[14], cw = M[3] * x + M[7] * y + M[11] * z + M[15];
      if (cx < -cw) out[0]++; if (cx > cw) out[1]++; if (cy < -cw) out[2]++; if (cy > cw) out[3]++; if (cz < -cw) out[4]++; if (cz > cw) out[5]++;
    }
    return out.every((n) => n < 8);
  }
  function now()         { const tw = root.CinderTween, sim = root.sim; return tw && tw.valid ? tw.time : sim ? sim.time : 0; }

  /* After the solid world, inside drawScene: the depth so far copied out, the walk drawn, laid over. */
  function draw(scope         )       {
    const sim = root.sim, F = fieldWanted();
    if (!F || !usable()) return;
    const src = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
    if (!src) return;                               // straight to the screen (a helmet's corner picture): no depth to read
    const vp = gl.getParameter(gl.VIEWPORT), w = vp[2], h = vp[3];
    if (vp[0] !== 0 || vp[1] !== 0 || !inView(I.MVP, F) || !inverse(I.MVP, INV)) return;
    const dpr = Math.max(1, Math.min(2, Math.round(I.dpr || 1))), R = 2 * dpr;
    const hw = Math.max(1, Math.ceil(w / R)), hh = Math.max(1, Math.ceil(h / R));
    /* (Carried) the walk carried from frame to frame: for the frame itself (a telescope's picture is drawn alone), where
       the card draws floats */
    const carry = !scope && V.float && LOOK.carry > 0;
    const D = depthTarget(w, h);
    const back = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, src); gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
    const C0 = carry ? V.carry : null, ci = C0 ? 1 - C0.i : 0, cw = Math.ceil(hw / 2);
    const Hf = halfTarget(carry ? cw : hw, hh, carry ? 'chkT' : 'halfT'), Sh = !carry && LOOK.share !== false ? halfTarget(hw, hh, 'shareT') : null;
    const Zt = carry ? halfTarget(hw, hh, ci ? 'zB' : 'zA') : null, Zp = carry ? halfTarget(hw, hh, ci ? 'zA' : 'zB') : null;
    const Ht = carry ? halfTarget(hw, hh, ci ? 'histB' : 'histA') : null, Hp = carry ? halfTarget(hw, hh, ci ? 'histA' : 'histB') : null;
    if (!D.ok || !Hf.ok || (Sh && !Sh.ok) || (carry && !(Zt.ok && Zp.ok && Ht.ok && Hp.ok))) { V.failed = true; back(); return; }
    noiseTexture();
    upload(sim, F, now());
    if (!V.box || !V.field) { back(); return; }
    V.lastUse = performance.now();
    /* (Gunsmoke) where the air has been carried to by who went through it: brought up to this picture here, before anything of the walk is set */
    const wakes = (GL       ).gunAir && (GL       ).gunAir.wakes, wake = wakes ? wakes.now() : null;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, D.fb);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    /* the walk */
    gl.bindFramebuffer(gl.FRAMEBUFFER, Hf.fb); gl.viewport(0, 0, hw, hh);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE);
    gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D, D.tex);
    gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, V.field);
    gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, V.tint);
    gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_3D, V.noise);
    gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, V.light);
    gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, V.top);
    gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, V.blue);
    gl.activeTexture(gl.TEXTURE30); gl.bindTexture(gl.TEXTURE_2D, wake ? wake.tex : V.top);
    const air = root.CinderSmoke && root.CinderSmoke.airOf ? root.CinderSmoke.airOf(sim) : { wx: 0, wy: 0, z0: 0.1 };
    const winds = [0, 1, 2].map((L) => K.layerWind(air, L));
    /* (Through the gaps 7.290) The billows are where the battle has them (smoke-billows.ts advance, stepped with the
       field), carried on along the wind for the time since the field stepped, so they stream between its steps; each
       look-up's offset is wrapped in the noise's own texture, where it repeats exactly. (The page wrapped the distances
       at 36 m along the wind and 18 m up, no whole number of either noise's periods, and the billows jumped at each.)
       mx, my: the upper slabs' wind, on which the carried picture drifts. */
    const mx = (winds[1].x + winds[2].x) / 2, my = (winds[1].y + winds[2].y) / 2, t = now();
    const billow = F.billow, sinceStep = Math.max(0, Math.min(0.1, t - V.stepAt)), offC = [0, 0, 0], offF = [0, 0, 0];
    B.offsets(billow.along + billow.speed * sinceStep, billow.rise + BM.rise * sinceStep, offC, offF);
    const Lt = light(sim), b = V.box, nz = V.noiseData;
    const persp = I.POV.on || scope;
    const RT = I.RT, focal = RT && RT.focal ? RT.focal : I.POV.focalPx || 1000, view = I.view;
    /* the same walk in both programs (the overlay walks the odd pixel again at full size): the same light, field, wind */
    const walkUniforms = (P     )       => {
      const u = P.u;
      gl.useProgram(P.p); I.setCommon(P, true);
      gl.uniformMatrix4fv(u.uInv, false, INV);
      gl.uniform1i(u.uDepth, 11); gl.uniform1i(u.uField, 8); gl.uniform1i(u.uTint, 9); gl.uniform1i(u.uNoise, 10); gl.uniform1i(u.uLightTau, 13); gl.uniform1i(u.uTop, 14); gl.uniform1i(u.uBlue, 15);
      gl.uniform1i(u.uWake, 30); gl.uniform4f(u.uWakeW, wake ? wake.x : 0, wake ? wake.y : 0, wake ? wake.k : 0, wake ? 1 : 0);
      gl.uniform1i(u.uSteps, LOOK.steps); gl.uniform1f(u.uDec, V.float ? 1 : 8);
      gl.uniform2f(u.uFull, w, h); gl.uniform1f(u.uRatio, R);
      gl.uniform4f(u.uMap, F.origin, F.origin, 1 / V.fieldW, 1 / V.fieldH);
      gl.uniform4f(u.uBox, b.x0, b.y0, b.x1, b.y1); gl.uniform2f(u.uZ, V.zLo - 0.2, V.zHi);
      gl.uniform1fv(u.uLnMc, nz.lnMc); gl.uniform1fv(u.uLnMf, nz.lnMf); gl.uniform4f(u.uStat, nz.mc, nz.sc, nz.mf, nz.sf);
      gl.uniform2fv(u.uWind, new Float32Array([winds[0].x, winds[0].y, winds[1].x, winds[1].y, winds[2].x, winds[2].y]));
      gl.uniform2f(u.uWindDir, billow.dx, billow.dy);
      gl.uniform3f(u.uOffC, offC[0], offC[1], offC[2]); gl.uniform3f(u.uOffF, offF[0], offF[1], offF[2]); gl.uniform1f(u.uSince, sinceStep);
      gl.uniform4f(u.uSun, Lt.sun[0], Lt.sun[1], Lt.sun[2], Lt.sunK);
      gl.uniform3fv(u.uSunCol, Lt.sunCol); gl.uniform3fv(u.uSkyCol, Lt.sky); gl.uniform3fv(u.uBounce, Lt.bounce);
      gl.uniform4f(u.uLookK, LOOK.lo, LOOK.hi, LOOK.warp, LOOK.lift);
      /* (Carried) the longest step: 2 m (LOOK.lo / 12), and 1.5 m with the walk carried, paid for by its half of the rays */
      gl.uniform4f(u.uLookK2, nz.meanR, carry ? LOOK.lo / 16 : LOOK.lo / 12, LOOK.shadow, persp ? 1 : 0);
      gl.uniform1f(u.uJit, 0);
      /* metres a walk's pixel covers: the full-size walk's are R times smaller, but its noise is read as the half-size
         walk's is, so a pixel walked twice matches the ones round it */
      gl.uniform1f(u.uFoot, persp ? R / focal : R / Math.max(1e-3, (view && view.k || 1) * (I.dpr || 1)));
    };
    /* (Carried) which half of the rays this frame walks, and its turn of the jitter */
    const par = C0 ? 1 - C0.par : 0, n = (V.carried = (V.carried + 1) % 1000003);
    const Mu = V.pr.march.u;
    walkUniforms(V.pr.march); gl.uniform1f(Mu.uZf, V.float ? 1 : 0);
    gl.uniform1i(Mu.uChk, carry ? 1 : 0); gl.uniform1i(Mu.uPar, par); gl.uniform1f(Mu.uJit, carry ? (n * 0.6180339887) % 1 : 0);
    if (carry) gl.viewport(0, 0, cw, hh);
    gl.bindVertexArray(V.vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* (Plume) how far each walk sample's ray went, for the passes that weigh the samples by it */
    gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, carry ? null : Hf.ztex);
    const depthUniforms = (P     )       => {
      const u = P.u;
      gl.useProgram(P.p);
      gl.uniform1i(u.uDepth, 11); gl.uniform2f(u.uFull, w, h); gl.uniform2f(u.uHalf, hw, hh); gl.uniform1f(u.uRatio, R);
      gl.uniformMatrix4fv(u.uInv, false, INV); gl.uniform1f(u.uPersp, persp ? 1 : 0);
      gl.uniform1i(u.uWalkZ, 7); gl.uniform1f(u.uZf, V.float ? 1 : 0);
    };
    /* (Plume) shared with its neighbours on its own surface (SHARE_FS), still at half size */
    let walked = Hf;
    if (carry) {
      /* (Carried) every walk pixel's length; then this frame's half shared and mixed with what was drawn before */
      gl.bindFramebuffer(gl.FRAMEBUFFER, Zt.fb); gl.viewport(0, 0, hw, hh);
      depthUniforms(V.pr.zlen);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, Zt.tex);
      const P = V.pr.carry, u = P.u;
      gl.bindFramebuffer(gl.FRAMEBUFFER, Ht.fb);
      depthUniforms(P);
      gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, Hf.tex); gl.uniform1i(u.uVol, 12);
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, Hf.ztex); gl.uniform1i(u.uMid, 6);
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, Hp.tex); gl.uniform1i(u.uHist, 5);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, Zp.tex); gl.uniform1i(u.uHistZ, 4);
      /* last frame's, if it was this view's, the picture the same and drawn a moment ago */
      const have = !!C0 && C0.w === w && C0.h === h && C0.R === R && C0.persp === persp && performance.now() - C0.at < 250;
      gl.uniformMatrix4fv(u.uPrevMVP, false, have ? C0.mvp : I.MVP); gl.uniformMatrix4fv(u.uPrevInv, false, have ? C0.inv : INV);
      gl.uniform1i(u.uPar, par); gl.uniform1f(u.uHave, have ? 1 : 0); gl.uniform1f(u.uClip, LOOK.clip);
      gl.uniform1f(u.uFresh, have && C0.fieldAt !== V.fieldAt ? LOOK.afresh : LOOK.carry);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const C1 = V.carry || (V.carry = { mvp: new Float32Array(16), inv: new Float32Array(16) });
      C1.mvp.set(I.MVP); C1.inv.set(INV);
      Object.assign(C1, { i: ci, par, w, h, R, persp, t, at: performance.now(), fieldAt: V.fieldAt });
      walked = Ht;
    }
    if (Sh) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, Sh.fb);
      const S = V.pr.share;
      depthUniforms(S);
      gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, Hf.tex); gl.uniform1i(S.u.uVol, 12);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      walked = Sh;
    }
    /* laid over the frame (its alpha left as it was), in three steps (UP_FS): the pixels no walk sample fits marked in the
       stencil, the walk's answer over the rest, the marked ones walked for themselves */
    gl.bindFramebuffer(gl.FRAMEBUFFER, src); gl.viewport(0, 0, w, h);
    const refine = LOOK.refine !== false;
    if (refine) {
      gl.enable(gl.STENCIL_TEST); gl.stencilMask(0xff); gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.stencilFunc(gl.ALWAYS, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.colorMask(false, false, false, false);
      depthUniforms(V.pr.mark);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.colorMask(true, true, true, true); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      gl.stencilFunc(gl.EQUAL, 0, 0xff);
    }
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.SRC_ALPHA, gl.ZERO, gl.ONE);
    const Q = V.pr.up;
    depthUniforms(Q);
    gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, walked.tex); gl.uniform1i(Q.u.uVol, 12);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (refine) {
      const E = V.pr.edge;
      walkUniforms(E); gl.uniform1f(E.u.uEdges, LOOK.edges ? 1 : 0);
      gl.stencilFunc(gl.EQUAL, 1, 0xff);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.STENCIL_TEST);
    }
    /* back as drawScene had it */
    for (const unit of [4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, null); }
    gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_3D, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(null);
    back();
  }

  /* The frame into its own picture when there is smoke in view to look through (drawGL, before the frame is cleared). */
  function begin(w        , h        )          {
    const Fw = fieldWanted();
    if (!Fw || !usable() || !inView(I.MVP, Fw)) { letGo(); return false; }
    const F = frameTarget(w, h);
    if (!F) { V.failed = true; return false; }
    V.lastUse = performance.now();
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms || F.fb);
    return true;
  }
  /* ...and onto the screen when it is done. */
  function end()       {
    const F = V.frame; if (!F) return;
    if (F.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.fb); gl.blitFramebuffer(0, 0, F.w, F.h, 0, 0, F.w, F.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, F.w, F.h);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST);
    const P = V.pr.copy;
    gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.tex); gl.uniform1i(P.u.uImg, 0);
    gl.bindVertexArray(V.vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  }

  GL.smokeVolume = LOOK;
  /* drawsField: whether the old puffs can be left out. Not while the shaders or the noise are still being made, not
     with the volume off, and never for a picture drawn straight to the screen (gl-world.js asks only for the frame and
     the telescope; a helmet camera keeps its puffs). */
  GL.volume = { begin, end, draw, drawsField: () => !!fieldWanted() && usable(), state: V };
})(typeof globalThis !== 'undefined' ? globalThis : this);
