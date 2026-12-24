/* GENERATED from src/skylight.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* skylight.ts (One light): the light of the sun, the sky and the air, as one model for every picture.

   WHY. Every picture drawn through an eye had its own idea of the light. The battle's open sky was one colour for each
   time of day (gl-world.js povSky: three numbers); the film's light was a table of two sky colours and a sun on a fixed
   bearing (duel-arenas.js duelLooks); the cloud worked the sun's colour out from the air and then bent it to fit the
   picture beside it (cloud-look.js battleLight); the air viewer kept tables of its own. So a cloud could be lit from
   one side while the men's shadows fell from a sun somewhere else, and a sky between orange and blue came out mauve,
   because a mix of two colours is not what the air does. This file is the one model they can all ask.

   WHAT IT WORKS OUT. Sunlight is a beam. The air takes some of it out on the way, and what it takes out by scattering
   it sends on in other directions: that is the sky.
     THE BEAM  keeps e^(-tau) of itself (Beer-Lambert), tau the optical depth along its path: what the air's molecules
               scatter (Rayleigh: as wavelength^-4.05, so blue at 0.464 microns goes three times as readily as red at 0.611),
               what the haze takes (Angstrom: as wavelength^-1.3), and what the ozone absorbs (the Chappuis band, most of
               it in the orange: the reason the zenith stays blue at dusk). At noon the path is one air deep
               and the beam is a little warm of white; at one degree it is 27 airs long and nearly all that is left is red.
     THE SKY   is that scattered light, summed along the line of sight: at each point of the line, the beam that reaches
               it (through its own path, or nothing where the earth's shadow has it), times how much the air there
               scatters, times how much of that goes the eye's way (the phase function: Rayleigh's two lobes, the haze's
               strong forward one), times what the air between lets back to the eye. Light scattered more than once is
               added as Hillaire's sum (2020): the second scattering worked for an even phase function, and every
               further one as the same share again, a geometric series. Without it the twilight zenith is far too dark.
     THE LIGHT ON A FACE is then the beam by the cosine it meets the face at, and the sky's radiance gathered over the
               half of the sky the face is turned to. Four numbers a colour give it for any facing: level and turned up,
               level and turned down (the ground's light thrown back), and upright toward and away from the sun, since
               at dusk the bright band low in the west lights a wall far more than the sky overhead lights the ground.

   The moon is the same beam 400,000 times weaker, by its phase; under it and the stars the sky keeps a floor (airglow
   and starlight). Cloud overhead is taken as a deck that lets through a share of what falls on it (two-stream) and
   sends it down as the overcast sky's even light (CIE: brightest overhead, a third of that at the horizon).

   UNITS. Inside, light is photometric and per colour: lux for what falls on a face, candela a square metre for what
   comes from a direction, red green and blue weighed so that 0.2126 r + 0.7152 g + 0.0722 b is the figure a light
   meter reads. A picture wants it as shares of its own white, so the bundle `light()` gives the same things divided by
   the REFERENCE: the sun's beam on a face square to it, 40 degrees up through clean air, with the daylight of that
   moment on level ground as the white (the eye's own white by day, and a camera's daylight setting). In those shares
   a white card facing the noon sun is 1, the blue sky overhead about 0.15, and the last of a sunset 0.003.

   SOURCES. Rayleigh's optical depth 0.0088 lambda^-4.05 (after Leckner 1978) with the pressure's scale height 8,434 m,
   and the haze's 1.2 km, as clouds.ts has had them since 7.38; Angstrom's turbidity from the air's visibility by
   Koschmieder's 3.912 / V; ozone 300 Dobson units between 10 and 40 km (the layer's shape after Hillaire 2020, its
   Chappuis depths 0.041, 0.028 and 0.004 for red, green and blue: EST from the band's cross-sections); the sun above
   the air 133,100 lux, its colour the 5,900 K of its spectrum; the haze's phase function Cornette and Shanks 1992 with
   g = 0.76 and an albedo of 0.92 (EST: continental haze); the moon's phase law Allen's; the overcast sky the CIE's
   (Moon and Spencer 1942); the eye's brightness for its adaptation Krawczyk, Myszkowski and Seidel 2005. The referee
   for the whole of it is the light on level ground against the sun's height, which is long measured (about 100,000 lux
   with the sun high, 400 to 800 as it sets, 3.4 at the end of civil twilight): test-onelight.cjs prints the model
   beside those and UPDATE-ONELIGHT.md says where they part.

     CinderSkylight.air({visKm?, beta?, albedo?, o3?})   an air: its haze, the ground under it
     CinderSkylight.sunE(air, elevDeg, h?, out?)        the beam on a face square to it (lux: r, g, b) at height h
     CinderSkylight.sky(air, elevDeg, h?)                the clear sky for a sun (or moon) at that height: its radiance
                                                         by direction (lut, W x H), and what it puts on level ground
     CinderSkylight.light(spec)                          all a picture needs, in shares of the reference (see below)
     CinderSkylight.adapt(L)                             the eye's exposure for a scene of mean luminance L
     CinderSkylight.appear(L)                            the colour and contrast a screen needs to show it as it looked
     CinderSkylight.visOfRh(rh)                          the air's visibility (km) for its humidity near the ground
     CinderSkylight.beamShare(el, h?)                    the beam as a share of the sun above the air, a fair day's air
     CinderSkylight.shadowShare(el, h?)                  the beam's share of the daylight on level ground, the same air
     CinderSkylight.REF()                                the reference: {lux, wb, Lbar}
     CinderSkylight.moonFor(spec, lux)                   (In the flash) the moon's phase that puts lux on level ground
     CinderSkylight.eyeStep(eye, L, dt, up, down)        (In the flash) the eye's adaptation a step on, toward L

   The cloud code's own sun (clouds.ts sunLight, sunShare) asks this model, so there is one beam in the game.

   Drawing only, so far: nothing in the battle reads it (the men's light is still the three levels of power.js
   ambientLux, which this model can now replace: what is left, in the update). The same numbers come out for the same
   questions, and nothing here is random. */
(function (root     ) {
  'use strict';
  const RAD = Math.PI / 180, PI = Math.PI;
  const RE = 6371000, HTOP = 80000, RT = RE + HTOP;
  /* Red, green and blue as three wavelengths (microns): the ones a screen's own primaries stand for (sRGB's dominant
     wavelengths, 611, 549 and 464 nm). clouds.ts took 650, 550 and 450 in 7.38, which is redder and bluer than a screen's
     red and blue are: it makes the sky half as blue again as it measures (blue over red 3.8 where the clear zenith's is
     about 2.9; these give 2.6) and puts the ozone's bite in the green, where the band's peak is in the orange. */
  const LAM = [0.611, 0.549, 0.464];
  const HR = 8434, HA = 1200;
  const TAU_R = LAM.map((l) => 0.0088 * Math.pow(l, -4.05));
  const O3 = [0.041, 0.028, 0.004], O3_MID = 25000, O3_HALF = 15000;
  /* the sun above the air: 133,100 lux, split by its spectrum's colour (x 0.3233, y 0.3326 in linear sRGB) */
  const E0 = [1.097 * 133100, 0.977 * 133100, 0.944 * 133100];
  const LUM = [0.2126, 0.7152, 0.0722];
  const lum = (c                   , o = 0)         => LUM[0] * c[o] + LUM[1] * c[o + 1] + LUM[2] * c[o + 2];
  const W_A = 0.92, G_A = 0.76;
  /* the moon at the full against the sun (0.32 lux above the air), a little warmer than sunlight; the night sky's own
     light with neither (airglow and the stars: 2.2e-4 cd/m2, a dark country sky) */
  const MOON = [1.07 * 2.4e-6, 1.0 * 2.4e-6, 0.87 * 2.4e-6], FLOOR = [1.9e-4, 2.2e-4, 2.6e-4];
  const clamp = (x        , a        , b        )         => x < a ? a : x > b ? b : x;

  /* ---- the air's depth along a ray ----------------------------------------------------------------------------------
     Three sums along a ray from a point to the top of the air: of the molecules' density (as e^(-h / 8434) of the
     ground's), of the haze's (e^(-h / 1200)) and of the ozone's (a tent between 10 and 40 km whose whole is one). They
     are geometry only, so one table serves every air: by the point's height (finer near the ground) and by how far
     above its own horizon the ray points (finer near the horizon, where a degree changes the path by half). A ray that
     meets the ground has no beam: the earth's shadow. */
  const NH = 40, NT = 64, DEP = new Float32Array(NH * NT * 3);
  let depReady = false;
  const horizonMu = (h        )         => -Math.sqrt(Math.max(0, 1 - (RE / (RE + h)) * (RE / (RE + h))));
  const o3At = (h        )         => Math.max(0, 1 - Math.abs(h - O3_MID) / O3_HALF) / O3_HALF;
  function integrate(h        , mu        , out              , o        )       {
    const r = RE + h, b = r * mu, L = -b + Math.sqrt(Math.max(0, b * b - r * r + RT * RT)), N = 64;
    let iR = 0, iA = 0, iO = 0;
    /* steps that lengthen with the distance (s = L u^2): short where the air is thick about a low point, long far up */
    for (let k = 0; k < N; k++) {
      const u = (k + 0.5) / N, s = L * u * u, ds = 2 * L * u / N, hh = Math.max(0, Math.sqrt(r * r + s * s + 2 * r * s * mu) - RE);
      iR += Math.exp(-hh / HR) * ds; iA += Math.exp(-hh / HA) * ds; iO += o3At(hh) * ds;
    }
    out[o] = iR; out[o + 1] = iA; out[o + 2] = iO;
  }
  function depTable()       {
    for (let i = 0; i < NH; i++) {
      const h = HTOP * (i / (NH - 1)) * (i / (NH - 1)), mh = horizonMu(h);
      for (let j = 0; j < NT; j++) { const t = Math.pow(j / (NT - 1), 3); integrate(Math.min(h, HTOP - 1), mh + t * (1 - mh), DEP, (i * NT + j) * 3); }
    }
    depReady = true;
  }
  /* the three sums from height h along a ray whose cosine to the zenith is mu; false in the earth's shadow */
  function depths(h        , mu        , out          )          {
    if (!depReady) depTable();
    const hc = clamp(h, 0, HTOP), mh = horizonMu(hc);
    if (mu < mh) return false;
    const x = Math.sqrt(hc / HTOP) * (NH - 1), i0 = Math.min(NH - 2, Math.floor(x)), fx = x - i0;
    const y = Math.cbrt(clamp((mu - mh) / (1 - mh), 0, 1)) * (NT - 1), j0 = Math.min(NT - 2, Math.floor(y)), fy = y - j0;
    const a = (i0 * NT + j0) * 3, b = a + 3, c = a + NT * 3, d = c + 3;
    const w00 = (1 - fx) * (1 - fy), w01 = (1 - fx) * fy, w10 = fx * (1 - fy), w11 = fx * fy;
    for (let k = 0; k < 3; k++) out[k] = DEP[a + k] * w00 + DEP[b + k] * w01 + DEP[c + k] * w10 + DEP[d + k] * w11;
    return true;
  }

  /* ---- an air -------------------------------------------------------------------------------------------------------- */
                                                                                                                                              
  const AIRS = new Map             ();
  /* Angstrom's turbidity for a visibility of V km: Koschmieder's extinction at the ground (3.912 / V, at 0.55 microns),
     less the molecules' own, is the haze's there, and its scale height makes that a column */
  const betaOf = (visKm        )         => Math.max(0.005, (3.912 / (visKm * 1000) - TAU_R[1] / HR) * HA / Math.pow(LAM[1], -1.3));
  /* The air's visibility (km) for its relative humidity near the ground (0 to 1). Haze is small particles, and they
     take up water as the air nears saturation and swell, so the same dust hides more in damp air: its extinction goes
     as (1 - rh)^-0.6 (Hanel 1976, a continental haze). Set so that dry air (rh 0.4) sees 45 km (EST: clean country
     air): 41 km on a summer afternoon at 0.5, 25 at 0.8 as the evening cools, 11 in a dawn's mist at 0.95, and 4 km
     at 0.99, short of fog. */
  const visOfRh = (rh        )         => 3.912 / (0.0751 * Math.pow(Math.max(0.005, 1 - clamp(rh, 0, 0.995)) / 0.6, -0.6) + TAU_R[1] / HR * 1000);
  function air(o      )      {
    o = o || {};
    const beta = o.beta != null ? o.beta : betaOf(clamp(o.visKm != null ? o.visKm : 25, 0.3, 300));
    const alb = o.albedo || [0.095, 0.1, 0.06], o3 = o.o3 != null ? o.o3 : 1;
    const key = beta.toFixed(4) + '|' + alb.map((v        ) => v.toFixed(2)).join(',') + '|' + o3.toFixed(2);
    let A = AIRS.get(key);
    if (A) return A;
    A = { key, beta, visKm: 3.912 / ((beta * Math.pow(LAM[1], -1.3) / HA + TAU_R[1] / HR) * 1000),
      kR: TAU_R.map((t) => t / HR), kA: LAM.map((l) => beta * Math.pow(l, -1.3) / HA), kO: O3.map((t) => t * o3), alb, ms: null };
    if (AIRS.size > 12) AIRS.clear();
    AIRS.set(key, A);
    return A;
  }

  /* ---- the beam ------------------------------------------------------------------------------------------------------ */
  const D3 = [0, 0, 0];
  /* the sun's light on a face square to it (lux: r, g, b) at height h, the sun el degrees up as it is seen. Within the
     disc's own half-width of the horizon only part of the disc shows. */
  function sunE(A     , el        , h         , out           )           {
    const o = out || [0, 0, 0], z = Math.max(0, h || 0), mh = horizonMu(z), elH = Math.asin(mh) / RAD;
    const k = clamp((el - elH + 0.27) / 0.54, 0, 1);
    if (!(k > 0) || !depths(z, Math.max(Math.sin(el * RAD), mh + 1e-6), D3)) { o[0] = o[1] = o[2] = 0; return o; }
    for (let i = 0; i < 3; i++) o[i] = E0[i] * k * Math.exp(-(A.kR[i] * D3[0] + A.kA[i] * D3[1] + A.kO[i] * D3[2]));
    return o;
  }

  /* For a reader with no air of its own (clouds.ts): the beam at height h as a share of the sun's light above the air,
     and the beam's share of the daylight on level ground (what a shadow takes away), both through a fair day's 25 km
     air. So the cloud code's sun and this model's are one beam. */
  let STD             = null;
  const std = ()      => STD || (STD = air({ visKm: 25 }));
  function beamShare(el        , h         , out           )           {
    const o = sunE(std(), el, h, out);
    o[0] /= E0[0]; o[1] /= E0[1]; o[2] /= E0[2];
    return o;
  }
  function shadowShare(el        , h         , out           )           {
    const o = out || [0, 0, 0], sb = Math.sin(el * RAD);
    if (!(sb > 0)) { o[0] = o[1] = o[2] = 0; return o; }
    const S = sky(std(), el, h);
    for (let i = 0; i < 3; i++) { const b = S.sun[i] * sb; o[i] = b / Math.max(1e-12, b + S.up[i] + PI * FLOOR[i]); }
    return o;
  }

  /* ---- light scattered more than once -------------------------------------------------------------------------------
     At a point, for a sun at some height: the light that reaches it having been scattered once somewhere else (gathered
     over every direction, the ground's own lit face among them), as a share of the sun's light above the air; and the
     share of any light at the point that is scattered again to arrive back. The second gives the rest of the series:
     psi = second order / (1 - share). Kept by height and by the sun's height, finest about the horizon. */
  const ELS = [-20, -16, -12, -9, -7, -5, -3.5, -2, -1, 0, 1, 2, 3.5, 5, 7.5, 10, 14, 19, 26, 35, 46, 60, 75, 90];
  const NHM = 12, NSM = ELS.length;
  const hM = (i        )         => HTOP * 0.75 * (i / (NHM - 1)) * (i / (NHM - 1));
  function msTable(A     )               {
    if (A.ms) return A.ms;
    const T = new Float32Array(NHM * NSM * 3), NP = 8, NQ = 4, NS = 14, dS = [0, 0, 0];
    for (let ih = 0; ih < NHM; ih++) {
      const h0 = hM(ih), r0 = RE + h0;
      for (let is = 0; is < NSM; is++) {
        const el = ELS[is] * RAD, sx = Math.cos(el), sz = Math.sin(el), L2 = [0, 0, 0], F = [0, 0, 0];
        for (let ip = 0; ip < NP; ip++) for (let iq = 0; iq < NQ; iq++) {
          const cz = -1 + 2 * (ip + 0.5) / NP, sn = Math.sqrt(1 - cz * cz), ph = PI * (iq + 0.5) / NQ, vx = sn * Math.cos(ph), vs = vx * sx + cz * sz;
          /* how far this direction goes: to the ground if it meets it, else to the top of the air */
          const b = r0 * cz, dg = b * b - r0 * r0 + RE * RE, hit = cz < 0 && dg > 0;
          const D = hit ? -b - Math.sqrt(dg) : -b + Math.sqrt(Math.max(0, b * b - r0 * r0 + RT * RT));
          let vR = 0, vA = 0, vO = 0;
          for (let k = 0; k < NS; k++) {
            const u = (k + 0.5) / NS, t = D * u * u, dt = 2 * D * u / NS, r = Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * cz), h = Math.max(0, r - RE);
            const eR = Math.exp(-h / HR), eA = Math.exp(-h / HA);
            vR += eR * dt * 0.5; vA += eA * dt * 0.5; vO += o3At(h) * dt * 0.5;
            const lit = depths(h, (r0 * sz + t * vs) / r, dS);
            for (let i = 0; i < 3; i++) {
              const sc = A.kR[i] * eR + W_A * A.kA[i] * eA, tv = Math.exp(-(A.kR[i] * vR + A.kA[i] * vA + A.kO[i] * vO));
              F[i] += tv * sc * dt;
              if (lit) L2[i] += tv * sc * Math.exp(-(A.kR[i] * dS[0] + A.kA[i] * dS[1] + A.kO[i] * dS[2])) / (4 * PI) * dt;
            }
            vR += eR * dt * 0.5; vA += eA * dt * 0.5; vO += o3At(h) * dt * 0.5;
          }
          if (hit) {
            /* the ground where the direction meets it: lit by the beam there, sending back its albedo over pi */
            const mug = (r0 * sz + D * vs) / RE;
            if (mug > 0 && depths(0, mug, dS)) for (let i = 0; i < 3; i++)
              L2[i] += Math.exp(-(A.kR[i] * (vR + dS[0]) + A.kA[i] * (vA + dS[1]) + A.kO[i] * (vO + dS[2]))) * mug * A.alb[i] / PI;
          }
        }
        const n = NP * NQ, o = (ih * NSM + is) * 3;
        for (let i = 0; i < 3; i++) T[o + i] = (L2[i] / n) / Math.max(0.05, 1 - F[i] / n);
      }
    }
    A.ms = T;
    return T;
  }
  function psi(A     , h        , mus        , out          )       {
    const T = msTable(A), x = Math.sqrt(clamp(h, 0, HTOP * 0.75) / (HTOP * 0.75)) * (NHM - 1), i0 = Math.min(NHM - 2, Math.floor(x)), fx = x - i0;
    const e = clamp(Math.asin(clamp(mus, -1, 1)) / RAD, ELS[0], 90);
    let j0 = 0; while (j0 < NSM - 2 && ELS[j0 + 1] < e) j0++;
    const fy = clamp((e - ELS[j0]) / (ELS[j0 + 1] - ELS[j0]), 0, 1), a = (i0 * NSM + j0) * 3, c = a + NSM * 3;
    for (let k = 0; k < 3; k++) out[k] = (T[a + k] * (1 - fy) + T[a + 3 + k] * fy) * (1 - fx) + (T[c + k] * (1 - fy) + T[c + 3 + k] * fy) * fx;
  }

  /* ---- the sky ------------------------------------------------------------------------------------------------------
     The clear sky's radiance (cd/m2: r, g, b) for a light above the air of E0 lux, el degrees up, from an eye at height
     h0: a table W across by the bearing from the sun's (0 toward it, 180 degrees away: the sky is the same either side
     of the sun's line) and H up by the height above the horizon, as its square root, so the rows are close together
     low down, where the sky changes fastest. */
  const W = 64, H = 48, NV = 28;
  const rowEl = (j        )         => (PI / 2) * ((j + 0.5) / H) * ((j + 0.5) / H);
                                                                                                                                                                                                                                                  
  const SKIES = new Map             ();
  function sky(A     , elDeg        , h0         )      {
    const hb = Math.max(0, h0 || 0), hk = hb < 30 ? 0 : Math.round(Math.log2(1 + hb / 50) * 4) / 4, hq = hk ? 50 * (Math.pow(2, hk) - 1) : 0;
    const elq = Math.round(clamp(elDeg, -30, 90) * 10) / 10, key = A.key + '|' + elq + '|' + hk;
    let S = SKIES.get(key);
    if (S) return S;
    const lut = new Float32Array(W * H * 4), lutM = new Float32Array(W * H * 4), el = elq * RAD, sx = Math.cos(el), sz = Math.sin(el), r0 = RE + hq, dS = [0, 0, 0], ps = [0, 0, 0];
    msTable(A);
    for (let j = 0; j < H; j++) {
      const e = rowEl(j), ce = Math.cos(e), vz = Math.sin(e);
      for (let i = 0; i < W; i++) {
        const ph = PI * (i + 0.5) / W, vx = ce * Math.cos(ph), cs = vx * sx + vz * sz;
        const pR = 3 / (16 * PI) * (1 + cs * cs), pM = 3 / (8 * PI) * (1 - G_A * G_A) * (1 + cs * cs) / ((2 + G_A * G_A) * Math.pow(1 + G_A * G_A - 2 * G_A * cs, 1.5));
        const b = r0 * vz, D = -b + Math.sqrt(Math.max(0, b * b - r0 * r0 + RT * RT));
        let vR = 0, vA = 0, vO = 0, Lr = 0, Lg = 0, Lb = 0, Mr = 0, Mg = 0, Mb = 0;
        for (let k = 0; k < NV; k++) {
          const u = (k + 0.5) / NV, t = D * u * u, dt = 2 * D * u / NV, r = Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * vz), h = Math.max(0, r - RE);
          const eR = Math.exp(-h / HR), eA = Math.exp(-h / HA), mus = (r0 * sz + t * cs) / r;
          vR += eR * dt * 0.5; vA += eA * dt * 0.5; vO += o3At(h) * dt * 0.5;
          const lit = depths(h, mus, dS);
          psi(A, h, mus, ps);
          for (let c = 0; c < 3; c++) {
            const sR = A.kR[c] * eR, sA = W_A * A.kA[c] * eA, tv = Math.exp(-(A.kR[c] * vR + A.kA[c] * vA + A.kO[c] * vO));
            let v = (sR + sA) * ps[c];
            const vm = v * tv * dt * E0[c];
            if (lit) v += (sR * pR + sA * pM) * Math.exp(-(A.kR[c] * dS[0] + A.kA[c] * dS[1] + A.kO[c] * dS[2]));
            v *= tv * dt * E0[c];
            if (c === 0) { Lr += v; Mr += vm; } else if (c === 1) { Lg += v; Mg += vm; } else { Lb += v; Mb += vm; }
          }
          vR += eR * dt * 0.5; vA += eA * dt * 0.5; vO += o3At(h) * dt * 0.5;
        }
        const o = (j * W + i) * 4; lut[o] = Lr; lut[o + 1] = Lg; lut[o + 2] = Lb; lut[o + 3] = 1;
        lutM[o] = Mr; lutM[o + 1] = Mg; lutM[o + 2] = Mb; lutM[o + 3] = 1;
      }
    }
    S = measure({ key, el: elq, h: hq, lut, up: [0, 0, 0], toward: [0, 0, 0], away: [0, 0, 0], hor: [0, 0, 0], horSun: [0, 0, 0], horAway: [0, 0, 0], horN: 2, zen: [0, 0, 0], Lsky: 0, sun: sunE(A, elq, hq) });
    /* the same sky's light that has been scattered more than once, alone: the shape of what is left where the sun's own
       beam does not reach (under the moon's shadow). It has no beam and no bright surround where the sun stands. */
    S.ind = measure({ key: key + '|ind', el: elq, h: hq, lut: lutM, up: [0, 0, 0], toward: [0, 0, 0], away: [0, 0, 0], hor: [0, 0, 0], horSun: [0, 0, 0], horAway: [0, 0, 0], horN: 2, zen: [0, 0, 0], Lsky: 0, sun: [0, 0, 0] });
    if (SKIES.size > 24) SKIES.clear();
    SKIES.set(key, S);
    return S;
  }
  /* what a sky's table puts on a face, and its colours low down: gathered over the half of the sky a face sees (a patch
     of sky cos(e) de dphi wide, by the cosine it meets the face at). `up`: a level face. `toward`, `away`: upright ones
     facing the sun's bearing and its opposite (the sky's half only: the ground fills the other). `hor`: the sky a
     degree up, across the sun's line; `horSun` and `horAway` toward it and away, `horN` how sharply it brightens
     toward the sun; `zen`: straight overhead; `Lsky`: the mean luminance of the lowest 30 degrees, what an eye looking
     about on the ground has before it. */
  function measure(S     )      {
    const up = [0, 0, 0], tw = [0, 0, 0], aw = [0, 0, 0], L = S.lut;
    let ls = 0, lw = 0;
    for (let j = 0; j < H; j++) {
      const e = rowEl(j), de = PI * ((j + 0.5) / H) / H, ce = Math.cos(e), se = Math.sin(e), dw = 2 * ce * de * (PI / W);
      for (let i = 0; i < W; i++) {
        const cp = Math.cos(PI * (i + 0.5) / W), o = (j * W + i) * 4;
        for (let c = 0; c < 3; c++) { up[c] += L[o + c] * se * dw; if (cp > 0) tw[c] += L[o + c] * ce * cp * dw; else aw[c] -= L[o + c] * ce * cp * dw; }
        if (e < 30 * RAD) { ls += lum(L, o) * dw; lw += dw; }
      }
    }
    const row = (j        , i        , out          )       => { const o = (j * W + i) * 4; out[0] = L[o]; out[1] = L[o + 1]; out[2] = L[o + 2]; };
    const jh = 5, q = [0, 0, 0];
    row(jh, W / 2, S.hor); row(jh, 0, S.horSun); row(jh, W - 1, S.horAway); row(jh, W / 4, q);
    /* how sharply the low sky brightens toward the sun: the power of the bearing's cosine that puts the table's own
       value 45 degrees from the sun's line where it is */
    const a = lum(S.horSun) - lum(S.hor), m = lum(q) - lum(S.hor);
    S.horN = a > 1e-9 && m > 1e-9 && m < a ? clamp(Math.log(m / a) / Math.log(Math.SQRT1_2), 1, 24) : 2;
    const jz = H - 1;
    for (let i = 0; i < W; i++) { row(jz, i, q); for (let c = 0; c < 3; c++) S.zen[c] += q[c] / W; }
    S.up = up; S.toward = tw; S.away = aw; S.Lsky = lw > 0 ? ls / lw : 0;
    return S;
  }

  /* ---- the eye ------------------------------------------------------------------------------------------------------
     How bright a picture's middle should be for a scene of mean luminance L (cd/m2): the eye adapts to what is before
     it, but not wholly, so a dusk looks dimmer than a noon and a moonlit night dimmer again (Krawczyk et al. 2005:
     a = 1.03 - 2 / (2 + log10(L + 1)); 0.68 at 5,000 cd/m2, 0.53 at 100, 0.03 at 0.01). `adapt` is the exposure that
     does it: what the picture's light is multiplied by, 1 for the reference daylight. */
  const keyOf = (L        )         => 1.03 - 2 / (2 + Math.log10(Math.max(0, L) + 1));
  let REFV      = null;
  function REF()      {
    if (REFV) return REFV;
    const A = air({ visKm: 25 }), S = sky(A, 40, 0), sun = sunE(A, 40, 0), s40 = Math.sin(40 * RAD);
    /* the white: the daylight of that moment on level ground, beam and sky together */
    const day = [0, 1, 2].map((c) => sun[c] * s40 + S.up[c]), dl = lum(day);
    const R      = { lux: lum(sun), wb: day.map((v) => v / dl), level: dl };
    R.Lbar = Math.sqrt(0.18 * dl / PI * S.Lsky);
    REFV = R;
    return R;
  }
  /* How a scene's colour and contrast must be shown on a screen to look as they did. A screen is some 100 cd/m2, a
     summer noon fifty times that, and the eye sees both more colour and more contrast in brighter light (Hunt 1952,
     Stevens and Stevens 1963); a picture shown in a dimmer room than the scene was in wants its contrast raised
     besides (Bartleson and Breneman 1967). In CIECAM02's terms the colourfulness goes as the adapting luminance to the
     1/12, which would ask a noon's colour to be raised by 1.39. Half of that is given (the 1/24 power: 1.18 at noon,
     1 at a dusk as bright as the screen, held to 0.68 to 1.2), since a small picture corrected in full looks
     overdone (EST: preferred reproduction falls short of the full correction); contrast 1 to 1.08 over the same range
     upward (EST: half of the dim surround's 0.59 to the average's 0.69, for the same reason, and because a picture that
     must show men in shade cannot spend its dark end on contrast). */
  const SCREEN = 100;
  function appear(Lbar        )                               {
    const L = Math.max(1e-6, Lbar);
    return { sat: clamp(Math.pow(L / SCREEN, 1 / 24), 0.68, 1.2), con: 1 + 0.08 * clamp(Math.log10(L / SCREEN) / 1.7, 0, 1) };
  }
  /* (As dark as it is 7.421) That key stops falling at 0.03: held there, every night was given the same dark grey whatever its sky,
     a full moon's and a wood's under cloud alike, two million times the light of one for the other. In the rods' range the
     picture goes by what can be SEEN there instead (eyesight.ts gain: the least step an eye could see in that light is the
     least the player can see on the screen), so a full moon is a dim picture with its shadows in it and a night under cloud
     is black; in good light it goes by how bright it looks, as above; and the one is handed to the other, in the logarithm,
     between SIGHT.lo and SIGHT.hi (log10 cd/m2). S.nightModel.on false: the old key alone. */
  const SIGHT = { on: true, lo: -2, hi: 2 };
  function adapt(Lbar        )         {
    const R = REF(), L = Math.max(1e-6, Lbar), day = (keyOf(L) / keyOf(R.Lbar)) * (R.Lbar / L), EY = root.CinderEyesight, DM = root.CinderDMath;
    const NL = root.CinderNightLight;
    if (!SIGHT.on || !EY || !EY.gain || (NL && NL.model.on === false)) return day;
    const x = clamp((DM.log10(L) - SIGHT.lo) / (SIGHT.hi - SIGHT.lo), 0, 1), w = x * x * (3 - 2 * x);
    return w >= 1 ? day : DM.exp((1 - w) * DM.ln(EY.gain(L) * R.lux / PI) + w * DM.ln(day));
  }

  /* ---- all a picture needs ------------------------------------------------------------------------------------------
     light({el, h?, air?, cover?, tau?, moon?: {el, illum}, ground?})
       el      the sun's height as it is seen, degrees (below the horizon in twilight and at night)
       h       the eye's height above the sea, m
       air     an air, or what makes one ({visKm} or {beta})
       cover   the share of the sky under cloud (0 to 1) and tau its optical depth: what the deck lets down
       keepBeam  the beam left whole under that cover (a picture that shadows each point by the cloud itself)
       moon    the moon's height and how much of its face is lit; gain, its light against a full moon's at its mean
               distance (nearer is brighter; less in the Earth's shadow: stars.ts)
       floor   the night's own light (the stars, the zodiacal light, the airglow) as a share of the floor here (stars.ts
               floorAt: brighter at solar maximum and with the Milky Way up); 1 if not said
       dim     the share of the sun's own light an eclipse leaves (1 if not said: the uncovered part of its disc, and
               under the whole moon its corona): the beam and the sky's light fall together
       ind     under the moon's shadow, the light that comes round from the lit air beyond it, as a share of the whole
               day's light on level ground (0 if not said): it has no sun in it, neither a beam nor the bright surround
               where the sun stands
       aurora  an aurora's light on level ground, {lux}: it lights the ground and the eye adapts to it, but it is not in
               the sky's table (its shape over the sky is the picture's own, stars-fx.ts)
       glow    the lamps' glow in the air and on the cloud (sky-glow.ts), {lux, col, mean}: its light on level ground,
               that light's colour (luminance one) and the mean brightness of the sky's lowest 30 degrees from it (cd/m2:
               what an eye looking about on the ground has before it, as a sky's own Lsky is); it comes from under
               the cloud, so the cloud takes nothing more from it, and its shape over the sky is the picture's own
     Gives, in shares of the reference and in its white:
       body    'sun', 'moon' or 'none': whose beam it is, and bodyEl its height
       sun     the beam on a face square to it (after the cloud's share, where there is cover)
       up, down, side, belt   the sky's and the ground's light on any facing n, to be put together as
               (up + down) / 2 + (up - down) / 2 n.z + side (n . toward the sun's bearing) + belt (1 - n.z^2)
       hor, horSun, horAway, horN, zen   the low sky's colour by bearing and the high sky's, for the air between
       lut, W, H   the sky by direction (radiance, as shares of the reference white's luminance), for the dome
       disc    the sun's own disc, the same way (whole: an eclipse covers it, it does not dim what shows); discCos the
               cosine of its half-width; moonBeam the moon's own beam on a face square to it (at its mean distance, out
               of the Earth's shadow), for its drawn face
       expo    the eye's exposure for it all, and Lbar the mean luminance (cd/m2) it adapted to
       sat, con   what the picture's colour and contrast are to be multiplied by to look on a screen as the scene did
       lux     what a light meter on level ground would read: {sun, sky, all}; skyL the zenith's luminance (cd/m2) */
  const SUN_OMEGA = 6.794e-5;
  const AURORA = [0.3, 1.25, 0.2];   /* an aurora's light on the ground, by colour, its luminance one (EST: the green line, a little of the red and the violet) */
  const GRASS = [0.095, 0.1, 0.06];
  let LAST      = null, LASTKEY = '';
  function light(spec     )      {
    const A      = spec.air && spec.air.kR ? spec.air : air(spec.air), h = Math.max(0, spec.h || 0), R = REF();
    const cover = clamp(spec.cover || 0, 0, 1), tau = Math.max(0, spec.tau != null ? spec.tau : 15), M = spec.moon || null;
    const elq = Math.round(clamp(spec.el, -90, 90) * 10) / 10, mq = M ? Math.round(M.el * 5) / 5 + ':' + (+M.illum).toFixed(2) : '-';
    const fl = spec.floor != null ? Math.max(0, +spec.floor) : 1, dim = spec.dim != null ? clamp(+spec.dim, 0, 1) : 1, ind = spec.ind != null ? Math.max(0, +spec.ind) : 0, mg = M && M.gain != null ? Math.max(0, +M.gain) : 1;
    const au = spec.aurora && spec.aurora.lux > 0 ? +spec.aurora.lux : 0, gw = spec.glow && spec.glow.lux > 0 ? spec.glow : null;
    const key = A.key + '|' + elq + '|' + mq + '|' + cover.toFixed(2) + '|' + tau.toFixed(0) + '|' + (h < 30 ? 0 : Math.round(Math.log2(1 + h / 50) * 4)) + '|' + (spec.ground ? spec.ground.join(',') : '') + (spec.keepBeam ? '|beam' : '') +
      (fl !== 1 || dim !== 1 || mg !== 1 || ind > 0 ? '|' + fl.toFixed(2) + ':' + dim.toPrecision(2) + ':' + mg.toPrecision(2) + ':' + ind.toPrecision(2) : '') + (au > 0 ? '|au' + au.toPrecision(2) : '') + (gw ? '|gw' + (+gw.lux).toPrecision(2) + ':' + (+gw.mean || 0).toPrecision(2) : '');
    if (LAST && LASTKEY === key) return LAST;
    const alb = spec.ground || A.alb, lutP = new Float32Array(W * H * 4);
    const sunP = [0, 0, 0], moonP = [0, 0, 0], upP = [0, 0, 0], twP = [0, 0, 0], awP = [0, 0, 0], horP = [0, 0, 0], horSP = [0, 0, 0], horAP = [0, 0, 0], zenP = [0, 0, 0];
    let LskyP = 0, horN = 2, gotN = false, body = 'none', bodyEl = elq;
    /* a sky to the sum, k of it; first is the body whose beam it is */
    const add = (S     , k          , first         )       => {
      for (let o = 0; o < W * H * 4; o += 4) for (let c = 0; c < 3; c++) lutP[o + c] += S.lut[o + c] * k[c];
      for (let c = 0; c < 3; c++) {
        upP[c] += S.up[c] * k[c]; twP[c] += S.toward[c] * k[c]; awP[c] += S.away[c] * k[c];
        horP[c] += S.hor[c] * k[c]; horSP[c] += S.horSun[c] * k[c]; horAP[c] += S.horAway[c] * k[c]; zenP[c] += S.zen[c] * k[c];
        if (first) sunP[c] = S.sun[c] * k[c];
      }
      LskyP += S.Lsky * lum(k); if (first || !gotN) { horN = S.horN; gotN = true; }
    };
    const sunUp = elq > -0.3;
    if (elq > -18) {
      const S = sky(A, elq, h);
      add(S, [dim, dim, dim], sunUp);
      /* under the moon's shadow: the light that comes round from the lit air beyond it, as much of the sky's
         many-times-scattered light as puts that share of the whole day's light on level ground */
      if (ind > 0 && S.ind && lum(S.ind.up) > 0) { const k = ind * (lum(S.sun) * Math.max(0, Math.sin(elq * RAD)) + lum(S.up)) / lum(S.ind.up); add(S.ind, [k, k, k], false); }
    }
    if (sunUp) body = 'sun';
    if (M && M.el > -1 && M.illum > 0.02) {
      /* the moon by its phase (Allen: 0.026 mag a degree, and more toward the new) */
      const al = Math.acos(clamp(2 * M.illum - 1, -1, 1)) / RAD, f = Math.pow(10, -0.4 * (0.026 * al + 4e-9 * al * al * al * al));
      const first = !sunUp;
      add(sky(A, M.el, h), MOON.map((v) => v * f * mg), first);
      if (first) { body = 'moon'; bodyEl = Math.round(M.el * 5) / 5; }
    }
    /* the moon's own beam where it stands, at its mean distance and out of the Earth's shadow, whatever its phase and
       whether or not the beam is its (its drawn face is made from it: stars-fx.ts) */
    if (M && M.el > -1) { const al = Math.acos(clamp(2 * M.illum - 1, -1, 1)) / RAD, f = Math.pow(10, -0.4 * (0.026 * al + 4e-9 * al * al * al * al)); sunE(A, M.el, h, moonP); for (let c = 0; c < 3; c++) moonP[c] *= MOON[c] * f; }
    /* the night's own light, the same from everywhere here (its shape over the sky is the picture's: stars.ts) */
    const FL = FLOOR.map((v) => v * fl);
    for (let o = 0; o < W * H * 4; o += 4) for (let c = 0; c < 3; c++) lutP[o + c] += FL[c];
    for (let c = 0; c < 3; c++) { upP[c] += PI * FL[c]; twP[c] += PI / 2 * FL[c]; awP[c] += PI / 2 * FL[c]; horP[c] += FL[c]; horSP[c] += FL[c]; horAP[c] += FL[c]; zenP[c] += FL[c]; }
    LskyP += lum(FL);
    /* an aurora's light: mostly its green line, from the whole sky at once as far as the ground is concerned (an
       upright face has half of what level ground has); the mean brightness of the sky the eye adapts to rises by it */
    if (au > 0) for (let c = 0; c < 3; c++) { const v = au * AURORA[c]; upP[c] += v; twP[c] += v / 2; awP[c] += v / 2; }
    LskyP += au / PI;
    /* cloud overhead: the beam only where it is not, and under it the share of all that falls on the deck that comes
       through (two-stream, the drops throwing 0.85 of what they scatter forward), as the overcast sky's even light */
    const sb = Math.max(0, Math.sin(bodyEl * RAD));
    if (cover > 0) {
      const Td = 1 / (1 + 0.75 * tau * (1 - 0.85)), k = 1 - cover;
      /* What the country sends back up, the deck sends most of down again, 1 / (1 - ground x cloud) times over: reckoned against
         grass, so nothing changes there; over snow a covered sky is twice as bright (night-light.ts has the men's share of it) */
      const Eo = [0, 1, 2].map((c) => (sunP[c] * sb + upP[c]) * Td * (1 - GRASS[c] * (1 - Td)) / (1 - Math.min(0.9, A.alb[c]) * (1 - Td))), Lz = Eo.map((v) => 9 * v / (7 * PI));
      for (let j = 0; j < H; j++) { const g = (1 + 2 * Math.sin(rowEl(j))) / 3; for (let i = 0; i < W; i++) { const o = (j * W + i) * 4; for (let c = 0; c < 3; c++) lutP[o + c] = lutP[o + c] * k + Lz[c] * g * cover; } }
      for (let c = 0; c < 3; c++) {
        /* an upright face under the overcast sky has 0.396 of what level ground has (the CIE's sky, gathered) */
        upP[c] = upP[c] * k + Eo[c] * cover; twP[c] = twP[c] * k + 0.396 * Eo[c] * cover; awP[c] = awP[c] * k + 0.396 * Eo[c] * cover;
        horP[c] = horP[c] * k + Lz[c] / 3 * cover; horSP[c] = horSP[c] * k + Lz[c] / 3 * cover; horAP[c] = horAP[c] * k + Lz[c] / 3 * cover; zenP[c] = zenP[c] * k + Lz[c] * 0.91 * cover;
        if (!spec.keepBeam) sunP[c] *= k;
      }
      LskyP = LskyP * k + lum(Lz) * 0.5 * cover;
    }
    /* the lamps' glow: it lights the ground with its own colour, an upright face by half, and the eye adapts to it */
    if (gw) { const gc = gw.col || [1, 1, 1]; for (let c = 0; c < 3; c++) { const v = +gw.lux * gc[c]; upP[c] += v; twP[c] += v / 2; awP[c] += v / 2; } LskyP += +gw.mean > 0 ? +gw.mean : +gw.lux / PI; }
    const luxSun = lum(sunP) * sb, luxSky = lum(upP), all = luxSun + luxSky;
    /* the ground's light thrown back up, on a face turned down */
    const dnP = [0, 1, 2].map((c) => alb[c] * (sunP[c] * sb + upP[c]));
    const Lbar = Math.sqrt(Math.max(1e-9, 0.18 * all / PI) * Math.max(1e-9, LskyP)), expo = adapt(Lbar);
    /* to shares of the reference, in its white: what falls on a face by the reference beam; what comes from a direction
       by the luminance of a white card in that beam (the beam over pi) */
    const kE = (c        )         => 1 / (R.lux * R.wb[c]), kL = (c        )         => PI / (R.lux * R.wb[c]);
    const E3 = (v          )           => v.map((x, c) => x * kE(c)), L3 = (v          )           => v.map((x, c) => x * kL(c));
    const up = E3(upP), down = E3(dnP), tw = E3(twP), aw = E3(awP);
    const out      = { body, bodyEl, el: elq, sun: E3(sunP), up, down,
      side: [0, 1, 2].map((c) => (tw[c] - aw[c]) / 2), belt: [0, 1, 2].map((c) => (tw[c] + aw[c] - up[c]) / 2),
      hor: L3(horP), horSun: L3(horSP), horAway: L3(horAP), horN, zen: L3(zenP), lut: lutP, W, H,
      disc: sunP.map((v, c) => v / (body === 'sun' ? Math.max(dim, 1e-9) : 1) / SUN_OMEGA * kL(c)), discCos: Math.cos(0.267 * RAD), moonBeam: moonP.map((v, c) => v * kL(c)), floor: fl, dim,
      expo, Lbar, sat: appear(Lbar).sat, con: appear(Lbar).con, lux: { sun: luxSun, sky: luxSky, all }, skyL: lum(zenP), air: A, kE: 1 / R.lux, wb: R.wb };
    for (let o = 0; o < W * H * 4; o += 4) for (let c = 0; c < 3; c++) lutP[o + c] *= kL(c);
    LAST = out; LASTKEY = key;
    return out;
  }

  /* ---- (In the flash) the moon a battle's night asks for -------------------------------------------------------------
     A battle off the atlas says how much light its night has (power.js ambientLux, 0.05 lux), not where its moon is. What
     falls on level ground is the night's floor (airglow and the stars) and the moon's share, and the moon's share goes as
     its brightness at its phase, f(p) = 10^(-0.4 (0.026 a + 4e-9 a^4)) with a the phase angle in degrees (Allen). So two
     skies, one without the moon (A0) and one with it full (A1), say what every phase gives,
         lux(p) = A0 + (A1 - A0) f(p) / f(1)
     and the phase is found between them by halving. A full moon too dim for it is full; a night darker than the stars
     alone has the least moon there is. */
  const moonF = (il        )         => { const a = Math.acos(clamp(2 * il - 1, -1, 1)) / RAD; return Math.pow(10, -0.4 * (0.026 * a + 4e-9 * a * a * a * a)); };
  function moonFor(spec     , lux        )         {
    const A0 = light(Object.assign({}, spec, { moon: null })).lux.all;
    const A1 = light(Object.assign({}, spec, { moon: Object.assign({}, spec.moon, { illum: 1 }) })).lux.all;
    if (!(A1 > A0) || lux >= A1) return 1;
    const want = Math.max(0, (lux - A0) / (A1 - A0)) * moonF(1);
    let lo = 0.021, hi = 1;
    for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (moonF(m) < want) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  /* ---- (In the flash) the eye a step on -------------------------------------------------------------------------------
     An eye adapts to the light before it, and takes time. Two parts, each following the logarithm of that light L
     (cd/m2): the cones take their gain within a flash (in tens of milliseconds: at once, a frame being longer) and give it
     back with a tenth of a second's time constant; the dark is lost with time constant up (s) and comes back with down,
     the battle's own man's eye (senses.js at night 1.5 s and 60 s; interior-light.js by day 1.1 s and 9 s). The eye sees by
     the brighter, and never adapts below EYE_FLOOR, the rods' dark light (2e-5 cd/m2 through a night's pupil, Barlow
     1957): darker than that is darker than an eye can use. eye = {lc, lr} (log10 cd/m2), changed in place; gives the
     luminance it is adapted to. */
  const EYE_FLOOR = 2e-5, CONE_BACK = 0.1;
  function eyeStep(eye     , L        , dt        , up        , down        )         {
    const l = Math.log10(Math.max(EYE_FLOOR, L));
    if (eye.lc == null || eye.lr == null) { eye.lc = l; eye.lr = l; }
    else {
      const d = Math.max(0, dt);
      eye.lc = l > eye.lc ? l : l + (eye.lc - l) * Math.exp(-d / CONE_BACK);
      eye.lr += (l - eye.lr) * (1 - Math.exp(-d / (l > eye.lr ? up : down)));
    }
    return Math.max(EYE_FLOOR, Math.pow(10, Math.max(eye.lc, eye.lr)));
  }
  const api = { air, sunE, sky, light, adapt, SIGHT, appear, keyOf, visOfRh, beamShare, shadowShare, REF, depths, betaOf, rowEl, W, H, LAM, TAU_R, E0, HR, HA, W_A, G_A, ELS,
    moonFor, moonF, eyeStep, EYE_FLOOR, FLOOR, MOON, LUM };
  root.CinderSkylight = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
