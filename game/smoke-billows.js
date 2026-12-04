/* GENERATED from src/smoke-billows.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* smoke-billows.ts (Through the gaps 7.290): the smoke's billows, a part of the battle.

   The smoke field (smoke-field.ts) keeps the smoke's mean: what the air's stirring leaves on average, a metre at a time
   in three slabs. Smoke at any one moment is that mean torn about by eddies, thick in lumps and thin between, and how
   lumpy depends on how mixed it is: a young cloud and the ragged edge of any cloud are lumps and gaps, an old haze an
   even veil. Plume 7.280 drew it so (smoke-look.ts), but the drawing was the only place the lumps were. The men looked
   through the even mean, so a gap the player could see a man through was no gap to the man, and through lumpy smoke the
   men saw a little less, on average, than the player did: light through lumps is on average more than through as much
   smoke spread even (Jensen's inequality: the mean of exp(-tau) is more than exp of the mean of -tau).

   Now the billows are the battle's own, and the drawing takes them from here. One smoke:

     THE MEAN AT A POINT   The column's shape over its ground (profile below): the slabs as one body, blended over
                           half a metre at 0.8 and 2.2 m, the top slab's smoke laid from 2.2 m up to the height it
                           would reach as thick as the slab under it, with a soft top, every slab's mass kept. The field
                           is read between the four cells round a point, as the card's own filter reads its picture of
                           it (smoke-field.ts depth).
     THE BILLOWS           The mean times F = exp(s z) / M(s): z a turbulence made standard from gradient noise in six
                           octaves, 6 m down to 0.6 m (the largest signed, for the big masses; the rest billowed into
                           rounded lumps creased between; the fine three turned against the coarse, so the two
                           lattices never line up), and M(s) the mean of exp(s z) measured on this very noise as it
                           is read, between its texels, so that F averages one and the billows only move the smoke
                           about. The top rises over the large billows and sinks between them, about a metre either
                           way.
     THEIR STRENGTH        s from 0.45 (a veil: most of it within a half either way of its mean) to 1.25 (lumps five
                           times the mean, clear pockets between): the larger of how young the smoke is (thick smoke
                           has not yet had time to spread) and how sharp its edge is (its own length scale, its mean
                           over its slope, under 3 m), for each cell from the field.
     THEIR MOTION          They ride the wind of the upper slabs along its own way, drawn out along it, and turn over
                           slowly (the noise walked through its third axis at 0.18 m/s): a phase the field steps with
                           itself (advance), so where a gap is belongs to the battle and not to the page's clock. How
                           far they have gone is kept whole, and where that puts each look-up in the noise is wrapped
                           in the noise's own texture, which repeats there exactly, so they never jump.

   The noise is made once: four gradient noises in a 64 x 64 x 64 texture of bytes, a megabyte, the same bytes for the
   battle and for the card. Only the battle's maths kit (CinderDMath) makes its sines, cosines, exponentials and
   logarithms, so a gap is in the same place in every engine. */
if (typeof CinderDMath === 'undefined' && typeof require === 'function' && typeof module === 'object') require('./dmath.js');
(function (root     ) {
  'use strict';
  const D = root.CinderDMath;

  /* ---- the model ------------------------------------------------------------------------------------------------ */

  const MODEL = {
    lo: 24,              // metres a period of the coarse noise (its octaves' lumps some 6, 3 and 1.5 m)
    hi: 8.9,             // ...and of the fine one, turned against it (2.2, 1.1 and 0.56 m)
    warp: 1.6,           // metres the fine noise's lookup is pushed about by the coarse, so its lumps tear and stream
    sLo: 0.45,           // the fluctuation's strength in smoke that has mixed: a veil
    sHi: 1.25,           // ...and in smoke that has not: a young cloud, or the torn edge of any cloud
    edge: 3,             // metres: smoke whose own length scale (its mean over its slope) is this or less is an edge
    young: [0.05, 0.6]                    , // sigma (1/m) between which smoke counts from mixed to young
    rise: 0.18,          // m/s the billows turn over (the noise is walked through its third axis)
    lift: 5,             // metres of lift per unit of the coarse noise away from its mean: about a metre either way
  };

  /* ---- the mean: one body over the ground ------------------------------------------------------------------------- */

  /* The density at height h (metres above the ground) of a column whose slabs hold s0, s1, s2 (1/m). Mass is kept:
     the blends at 0.8 and 2.2 m are symmetric about the boundary, and the top slab's smoke is laid from 2.2 m up to the
     height Z at which, about as thick as the slab below (clamped), it has all its mass, with a soft top. Three ramps
     added, each a smoothstep: the ground slab's s0, then up by s1 - s0 at 0.8 m, by T0 - s1 at 2.2 m, and down by T0
     at the top, Z, which is kept clear of the ramp at 2.2 m (Z at least 2.85 m) and under the field's 8 m (Z at most
     7.6 m); its integral is had exactly (profileTo): a smoothstep's is t^3 - t^4 / 2. smoke-look.ts writes the same
     functions out for the card (PROFILE_GLSL), and test-smokelook-721 checks the two agree. */
  function smooth(e0        , e1        , x        )         { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
  function topZ(s1        , s2        )         { return 2.2 + 5.4 * Math.min(1, Math.max(0.121, s2 / Math.max(s1, 1e-5))); }
  function topOf(s1        , s2        )                   { const Z = topZ(s1, s2); return [Z, s2 * 5.8 / (Z - 2.2)]; }
  /* (the same with the top, Z, and the top slab's density, T0, worked out once: a walk asks them on every step) */
  function profileAt(s0        , s1        , Z        , T0        , h        )         {
    if (h < 0 || h > 8) return 0;
    return s0 + (s1 - s0) * smooth(0.55, 1.05, h) + (T0 - s1) * smooth(1.95, 2.45, h) - T0 * smooth(Z - 0.4, Z + 0.4, h);
  }
  function profile(s0        , s1        , s2        , h        )         { const Z = topZ(s1, s2); return profileAt(s0, s1, Z, s2 * 5.8 / (Z - 2.2), h); }
  /* the integral of a smoothstep from e0 to e0 + w, from minus infinity to h (m) */
  function rampTo(h        , e0        , w        )         { const t = Math.min(1, Math.max(0, (h - e0) / w)); return w * (t * t * t - 0.5 * t * t * t * t) + Math.max(0, h - e0 - w); }
  /* the column's smoke from the ground to h (m, clamped to the field's 8): at 8, 0.8 s0 + 1.4 s1 + 5.8 s2, the column */
  function columnTo(s0        , s1        , Z        , T0        , h        )         {
    h = Math.min(8, Math.max(0, h));
    return s0 * h + (s1 - s0) * rampTo(h, 0.55, 0.5) + (T0 - s1) * rampTo(h, 1.95, 0.5) - T0 * rampTo(h, Z - 0.4, 0.8);
  }
  function profileTo(s0        , s1        , s2        , h        )         { const Z = topZ(s1, s2); return columnTo(s0, s1, Z, s2 * 5.8 / (Z - 2.2), h); }
  /* the profile's mean between two heights: what a step between them meets, wherever in it its sample lies */
  function profileMean(s0        , s1        , s2        , ha        , hb        )         {
    const d = hb - ha, Z = topZ(s1, s2), T0 = s2 * 5.8 / (Z - 2.2);
    return Math.abs(d) > 1e-3 ? (columnTo(s0, s1, Z, T0, hb) - columnTo(s0, s1, Z, T0, ha)) / d : profileAt(s0, s1, Z, T0, 0.5 * (ha + hb));
  }
  /* The highest the column's smoke reaches over its ground: the top's ramp, or with nothing in the top slab the middle
     slab's at 2.45 m, or the ground slab's at 1.05 m. */
  function columnTop(s1        , s2        )         {
    const Z = topZ(s1, s2);
    return s2 * 5.8 / (Z - 2.2) > 1e-6 ? Z + 0.4 : s1 > 1e-6 ? 2.45 : 1.05;
  }
  /* The thickest the column's mean is at any height (1/m): its ground slab's, its middle slab's or its top's. */
  function columnMax(s0        , s1        , s2        )         { return Math.max(s0, s1, s2 * 5.8 / (topZ(s1, s2) - 2.2)); }

  /* ---- the noise: turbulence, tileable, made once ----------------------------------------------------------------- */

  const N = 64;
  function rng(seed        )               { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* Gradient noise with a period of P lattice cells across the texture, one slice of z. */
  function perlinSlice(out              , g              , P        , z        )       {
    const k = P / N, fade = (t        ) => t * t * t * (t * (t * 6 - 15) + 10);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const ux = (x + 0.5) * k, uy = (y + 0.5) * k, uz = (z + 0.5) * k;
      const x0 = Math.floor(ux), y0 = Math.floor(uy), z0 = Math.floor(uz);
      const fx = ux - x0, fy = uy - y0, fz = uz - z0;
      let v = 0;
      for (let c = 0; c < 8; c++) {
        const ox = c & 1, oy = (c >> 1) & 1, oz = (c >> 2) & 1;
        const gi = ((((z0 + oz) % P) * P + ((y0 + oy) % P)) * P + ((x0 + ox) % P)) * 3;
        const dot = g[gi] * (fx - ox) + g[gi + 1] * (fy - oy) + g[gi + 2] * (fz - oz);
        const w = (ox ? fade(fx) : 1 - fade(fx)) * (oy ? fade(fy) : 1 - fade(fy)) * (oz ? fade(fz) : 1 - fade(fz));
        v += w * dot;
      }
      out[(z * N + y) * N + x] = v;
    }
  }
  /* The texture: four gradient noises, each tiling it, with 4 (R), 8 (G) and 16 (B) lattice cells across it and an
     independent 4 (A) for the warp; a byte is 128 + 140 v (the noise stays within about 0.87 either way). It is read
     twice, at two scales turned against each other: R, G and B are three octaves each time, A pushes the fine look-up
     about. */
  const ENC = 140, MID = 128 / 255, UNB = 255 / ENC;
  const X = (b        )         => (b - MID) * UNB;          // a byte as the card reads it (0-1) to the noise
  /* The turbulence from one look-up's three octaves: coarse, the largest signed (the big masses, above and below their
     mean) and the next two billowed (|x|: rounded lumps, creased where x is nought); fine, all three billowed, weaker. */
  function coarseOf(r        , g        , b        )         { return X(r) + 0.62 * Math.abs(X(g)) + 0.38 * Math.abs(X(b)); }
  function fineOf(r        , g        , b        )         { return 0.42 * Math.abs(X(r)) + 0.3 * Math.abs(X(g)) + 0.2 * Math.abs(X(b)); }
  /* A turn of the fine look-up against the coarse: 50 degrees about (1, 2, 3), so no lattice line of one runs along the
     other's and the two together never repeat where the eye can find it. Column by column, as the card's mat3 holds it. */
  const TURN = (()           => {
    const l = Math.sqrt(14), x = 1 / l, y = 2 / l, z = 3 / l, a = 50 * Math.PI / 180, c = D.cos(a), s = D.sin(a), t = 1 - c;
    return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c];
  })();

  /* What makes the turbulence standard and keeps F's mean at one, measured on this very noise (the bytes as the card
     holds them): the coarse and the fine parts' means and spreads, the coarse octave's own mean (the lift's nought), and
     for each part the logarithm of the mean of exp(a z) for a from 0 to 2 in tenths (z that part made standard). The
     fine look-up is at a turned, other scale, so it is as good as independent of the coarse: E exp(s z) is the product
     of the two parts' own.
     (Through the gaps 7.290) Measured where the noise is read: at random places between its texels, each read between
     the eight round it (sampleNoise, as the card's filter reads it). It was measured at the texels themselves; read
     between them a folded octave (|g|, |b|) comes out lower, a sign change smoothed away, and the finest varies less,
     so the tables overstated what exp(s z) averages and F's mean was not one but 0.97 at the weakest billows and 0.90
     at the strongest: the billows thinned the smoke they were meant only to tear. */
                                                                                                                                             
  function* build()                                    {
    const M = N * N * N, fields                 = [];
    let step = 0;
    for (const [P, seed] of [[4, 31], [8, 32], [16, 33], [4, 34]]) {
      const r = rng(seed), g = new Float32Array(P * P * P * 3);
      for (let i = 0; i < P * P * P; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u); g[i * 3] = s * D.cos(a); g[i * 3 + 1] = s * D.sin(a); g[i * 3 + 2] = u; }
      const out = new Float32Array(M);
      for (let z = 0; z < N; z++) { perlinSlice(out, g, P, z); yield ++step; }
      fields.push(out);
    }
    const data = new Uint8Array(M * 4);
    for (let i = 0; i < M; i++) for (let c = 0; c < 4; c++) data[i * 4 + c] = Math.min(255, Math.max(0, Math.round(128 + fields[c][i] * ENC)));
    yield ++step;
    const r = rng(99), K = 160000, vc = new Float32Array(K), vf = new Float32Array(K), S4 = new Float64Array(4);
    let mc = 0, mf = 0, meanR = 0;
    for (let k = 0; k < K; k++) {
      sampleNoise(data, r(), r(), r(), S4, 3);
      vc[k] = coarseOf(S4[0], S4[1], S4[2]); meanR += X(S4[0]);
      sampleNoise(data, r(), r(), r(), S4, 3);
      vf[k] = fineOf(S4[0], S4[1], S4[2]);
      mc += vc[k]; mf += vf[k];
      if ((k & 32767) === 32767) yield ++step;
    }
    mc /= K; mf /= K; meanR /= K;
    let sc = 0, sf = 0;
    for (let k = 0; k < K; k++) { sc += (vc[k] - mc) ** 2; sf += (vf[k] - mf) ** 2; }
    sc = Math.sqrt(sc / K); sf = Math.sqrt(sf / K);
    /* exp(a z) for the 21 a's as powers of exp(z / 10): one exponential a sample, not twenty-one */
    const table = (v              , m        , s        )               => {
      const sum = new Float64Array(21), t = new Float32Array(21);
      for (let k = 0; k < K; k++) { const e = D.exp((v[k] - m) / s / 10); let p = 1; for (let j = 0; j <= 20; j++) { sum[j] += p; p *= e; } }
      for (let j = 0; j <= 20; j++) t[j] = D.ln(sum[j] / K);
      return t;
    };
    const lnMc = table(vc, mc, sc); yield ++step;
    const lnMf = table(vf, mf, sf); yield ++step;
    return { data, mc, sc, mf, sf, lnMc, lnMf, meanR };
  }
  /* One making of the noise for everyone: the page's idle moments make it a slice at a time (noiseJob), the battle
     finishes it at once the first time a line meets smoke before it is done (noise), and either way it is made once. */
  let NOISE               = null;
  let JOB                                           = null;
  function noiseStep()          {
    if (NOISE) return true;
    if (!JOB) JOB = build();
    const r = JOB.next();
    if (r.done) { NOISE = r.value; JOB = null; }
    return !!NOISE;
  }
  function* noiseJob()                                    { let k = 0; while (!noiseStep()) yield ++k; return NOISE         ; }
  function noise()        { while (!noiseStep()); return NOISE         ; }

  /* ---- the fluctuation ------------------------------------------------------------------------------------------- */

  /* lnM: a part's table at a (0-2), read between its tenths in the logarithm, where it is nearly a parabola. */
  function lnM(t              , a        )         { const x = Math.min(2, Math.max(0, a)) * 10, i = Math.min(19, Math.floor(x)), f = x - i; return t[i] + (t[i + 1] - t[i]) * f; }
  /* F for coarse and fine turbulence values c and f (as coarseOf, fineOf make them), the fine part's weight w (the
     drawing fades it out where a pixel is larger than it; a man's eye has it all, 1) and strength s: z the sum made
     standard, over the mean of exp(s z), which for two independent parts is the product of their own means at their
     shares of s. */
  function fluctuation(nz       , s        , c        , f        , w        )         {
    const sd = Math.sqrt(nz.sc * nz.sc + w * w * nz.sf * nz.sf);
    const z = ((c - nz.mc) + w * (f - nz.mf)) / sd;
    return D.exp(s * z - lnM(nz.lnMc, s * nz.sc / sd) - lnM(nz.lnMf, s * w * nz.sf / sd));
  }
  /* The strength for smoke of the given slabs' sigma (1/m) and relative slope (|grad C| / C, 1/m, C the column's
     extinction): the larger of how thick it is (young) and how sharp its edge is. */
  function strength(s0        , s1        , s2        , rel        )         {
    const young = smooth(MODEL.young[0], MODEL.young[1], Math.max(s0, s1, s2)), edge = Math.min(1, Math.max(0, rel * MODEL.edge));
    return MODEL.sLo + (MODEL.sHi - MODEL.sLo) * Math.max(young, edge);
  }

  /* ---- where the billows are ------------------------------------------------------------------------------------- */

  /* The billows' place: how far they have ridden the wind along its way (m) and turned over (m), both kept whole, the
     way (a unit vector) and the wind's speed; and where that puts each look-up in the noise (oc the coarse one's, of the
     fine one's, in the texture's periods, each wrapped into 0-1). The page wrapped the distances themselves, at 36 m
     along the wind and 18 m up, as whole numbers of both noises' periods; they are not (along the wind the coarse noise,
     drawn out, repeats every 40 m, and the fine look-up is turned, so no distance at all is whole for it), and at every
     wrap the billows jumped: along the wind every twelve seconds in a 3 m/s breeze. The texture repeats exactly along
     each of its own axes, so an offset wrapped there never shows. */
                                                                                                                    
  function phase()        { return { along: 0, rise: 0, dx: 1, dy: 0, speed: 0, oc: [0, 0, 0], of: [0, 0, 0] }; }
  const frac = (v        )         => v - Math.floor(v);
  /* Where `along` and `rise` (m) put the coarse look-up (into oc) and the fine one (into of, through its turn, column by
     column as the card's mat3 holds it): the frame below, moved back along the wind and up. */
  function offsets(along        , rise        , oc          , of          )       {
    const ax = -along * 0.6, T = TURN, fx = ax / MODEL.hi, fz = rise / MODEL.hi;
    oc[0] = frac(ax / MODEL.lo); oc[1] = 0; oc[2] = frac(rise / MODEL.lo);
    of[0] = frac(T[0] * fx + T[6] * fz); of[1] = frac(T[1] * fx + T[7] * fz); of[2] = frac(T[2] * fx + T[8] * fz);
  }
  /* dt seconds of the wind (wx, wy), the mean of the upper slabs' (m/s): the billows ride it. */
  function advance(ph       , wx        , wy        , dt        )       {
    const l = Math.sqrt(wx * wx + wy * wy);
    if (l > 0.05) { ph.dx = wx / l; ph.dy = wy / l; } else { ph.dx = 1; ph.dy = 0; }
    ph.speed = l;
    ph.along += l * dt;
    ph.rise += MODEL.rise * dt;
    offsets(ph.along, ph.rise, ph.oc, ph.of);
  }

  /* The noise texture at a point given in its periods, as the card reads it at its finest: between the eight texels
     round it (trilinear), wrapping, each channel 0-1 as the card has a byte. Into out[0..3]. */
  function sampleNoise(data            , u        , v        , w        , out              , chans = 4)       {
    const x = u * N - 0.5, y = v * N - 0.5, z = w * N - 0.5;
    const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z);
    const fx = x - x0, fy = y - y0, fz = z - z0, gx = 1 - fx, gy = 1 - fy, gz = 1 - fz;
    const i0 = x0 & 63, i1 = (x0 + 1) & 63, j0 = (y0 & 63) * N, j1 = ((y0 + 1) & 63) * N, k0 = (z0 & 63) * N * N, k1 = ((z0 + 1) & 63) * N * N;
    const a = (k0 + j0 + i0) * 4, b = (k0 + j0 + i1) * 4, c = (k0 + j1 + i0) * 4, d = (k0 + j1 + i1) * 4;
    const e = (k1 + j0 + i0) * 4, f = (k1 + j0 + i1) * 4, g = (k1 + j1 + i0) * 4, h = (k1 + j1 + i1) * 4;
    for (let ch = 0; ch < chans; ch++) {
      const lo = (data[a + ch] * gx + data[b + ch] * fx) * gy + (data[c + ch] * gx + data[d + ch] * fx) * fy;
      const hi = (data[e + ch] * gx + data[f + ch] * fx) * gy + (data[g + ch] * gx + data[h + ch] * fx) * fy;
      out[ch] = (lo * gz + hi * fz) / 255;
    }
  }

  /* ---- the smoke at a point ---------------------------------------------------------------------------------------- */

  const C4 = new Float64Array(4), F4 = new Float64Array(4);
  /* The smoke (1/m) at (x, y, z), h metres over its ground, in a column whose slabs hold s0, s1, s2 and whose billows
     have strength s; ha and hb the heights the stretch it stands for runs between (both h for a point alone): the
     column's mean there, the top lifted over the coarse billows and sunk between them, times F. The drawing's dense()
     (smoke-look.ts) at its finest, where every octave is had. */
  function dense(nz       , ph       , s0        , s1        , s2        , x        , y        , z        , h        , ha        , hb        , s        )         {
    /* in the wind's own frame, drawn out along it; its riding and turning over are the look-ups' offsets (phase) */
    const qx = (x * ph.dx + y * ph.dy) * 0.6, qy = y * ph.dx - x * ph.dy, qz = z;
    const lo = MODEL.lo, hi = MODEL.hi, oc = ph.oc, of = ph.of;
    sampleNoise(nz.data, qx / lo + oc[0], qy / lo + oc[1], qz / lo + oc[2], C4);
    /* the top rises over a large billow and sinks between them; the lift's mean is nought, so the column keeps its mass */
    const lift = (nz.meanR - X(C4[0])) * MODEL.lift * smooth(1.5, 3.2, h);
    const mean = profileMean(s0, s1, s2, ha + lift, hb + lift);
    if (mean < 2e-4) return 0;
    const ux = qx / hi, uy = qy / hi, uz = qz / hi, wp = X(C4[3]) * MODEL.warp / hi, T = TURN;
    sampleNoise(nz.data, T[0] * ux + T[3] * uy + T[6] * uz + 0.37 + of[0] + wp, T[1] * ux + T[4] * uy + T[7] * uz + 0.11 + of[1] + wp,
      T[2] * ux + T[5] * uy + T[8] * uz + 0.73 + of[2] + wp, F4, 3);
    return mean * fluctuation(nz, s, coarseOf(C4[0], C4[1], C4[2]), fineOf(F4[0], F4[1], F4[2]), 1);
  }

  const CinderSmokeBillows = {
    MODEL, smooth, topOf, profile, rampTo, profileTo, profileMean, columnTop, columnMax,
    N, ENC, MID, UNB, X, coarseOf, fineOf, TURN, rng, perlinSlice,
    noise, noiseJob, noiseReady: ()          => !!NOISE, lnM, fluctuation, strength,
    phase, offsets, advance, sampleNoise, dense,
  };
  root.CinderSmokeBillows = CinderSmokeBillows;
  if (typeof module !== 'undefined' && module.exports) module.exports = CinderSmokeBillows;
})(typeof globalThis !== 'undefined' ? globalThis : this);
