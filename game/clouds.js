/* GENERATED from src/clouds.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* clouds.ts (The air aloft 7.38, round two): the battle's cloud, as its men see it and as it is drawn.

   The sky (sky.ts) holds the cloud over every place: its decks, each with its pattern of breaks drifting on the wind at
   its height, and its cumulus as a field of cells, each with a place, a size and a life, and the liquid water of all of
   them, whence their extinction (beta = 3 LWC / (2 rho_w r_e), 1/m). A battle placed on the atlas stands under that cloud
   at its place (sky.ts field: the minute's column read anywhere near it). This file reads that one cloud in the battle's
   own frame (x east, y south, z over the battle's datum) for its two readers, so what the player sees is what the men see:

     SIGHT    Light along a line through cloud keeps e^(-tau) of what it had, tau the optical depth along it (the sum of
              beta ds). An object stands out from what lies behind it by its contrast, and that contrast is cut by the same
              e^(-tau) (the cloud's own light fills in what it takes away: Koschmieder 1924, Middleton 1952). The eye makes
              out a contrast down to some 0.02 (the meteorological threshold, whence visibility = 3.91 / beta), so an
              object of inherent contrast C0 is lost once tau > ln(C0 / 0.02). An aircraft against the sky has C0 near 1
              (EST: dark against bright), lost at tau 3.9; a man on the ground seen from above some 0.3 (EST, after the
              0.2 to 0.4 of drab clothing against vegetation), lost at tau 2.7. So a stratocumulus deck (tau some 15
              straight through) hides everything beyond it, so does a cumulus cell, and a veil of cirrus (tau under 2) does
              not. The aircraft's eyes on the men, the men's on the aircraft, the gunship's sight, the gunner with his
              launcher, the observer watching a jet in (rotors.ts, manpads.ts, sights.ts, passes.ts) and the fighters of a
              fight over a place (airfight.ts) all ask it.
     LOOK     What a renderer needs to draw the same cloud (cloud-look.js): the decks with the very numbers of their
              pattern (the noise lattice's integer origin and fraction, the weights and salts of its two samples in time,
              the threshold its cover sets), so the breaks drawn are the breaks the men see through; the cumulus cells
              near the place; the sun's way and its colour after the air between it and each cloud (Rayleigh and haze
              extinction along the air mass: the reddening at dawn and dusk). All in the cloud's own frame: e east, n
              north of the place, h metres above sea level.

     CinderClouds.place(sim)                  the battle's place under the sky {lat, lon, t0, cx, cy, datum}, or null
     CinderClouds.field(sim, t?)              the sky's cloud field at the battle's place for battle time t (the minute's)
     CinderClouds.lineTau(F, e0, n0, h0, e1, n1, h1, tw, stop?)   the optical depth along a line in a field's frame
     CinderClouds.tau(sim, a, b)              the same between two battle points {x, y, z}
     CinderClouds.seen(tau, c0?)              whether contrast c0 (default 1) survives tau
     CinderClouds.fightClear(f, a, b, c0?)    the same for a fight over a place (airfight.ts), points {n, e, d}
     Simulation.prototype.cloudClear(a, b, c0?)   true when nothing of the cloud hides b from a (true off the atlas)
     CinderClouds.look(F, tw, opts?)          the drawing's numbers for a field at world time tw
     CinderClouds.sunLight(el, h)             the sun's light (r, g, b; 1 above the air) reaching height h at elevation el
     CinderClouds.sunT(F, e, n, h, tw)        (round three) the share of the sun's beam the cloud lets through to a point
     CinderClouds.sunThrough(sim, p)          the same at a battle point
     CinderClouds.sunShare(el, h)             the sun's share of the daylight on level ground (r, g, b): what a shadow takes

   Deterministic: the sky's own hash streams and the battle's maths kit; nothing random. A battle with no atlas place, or
   with S.cloudSightModel off, sees and is drawn as before. */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const Sim = root.CinderSim, SIMC = Sim ? Sim.Simulation : null;
  const SKY = ()      => root.CinderSky, AT = ()      => root.CinderAtlasTime;
  const M = SIMC ? (SIMC.cloudSightModel || (SIMC.cloudSightModel = { on: true })) : { on: true };
  if (SIMC) { const L = SIMC.livingSwitches || (SIMC.livingSwitches = []); if (!L.includes('cloudSightModel')) L.push('cloudSightModel'); }
  const RAD = Math.PI / 180;
  const EPS = 0.02;          /* the eye's contrast threshold (Koschmieder 1924; the WMO's for visibility) */
  const C_AIR = 1;           /* an aircraft's contrast against the sky (EST) */
  const C_GROUND = 0.3;      /* a man's, or a lorry's, against the ground seen from above (EST) */
  const STEP = 40;           /* m between the samples of a line through cloud: a young cumulus is some 150 m across */
  const NMAX = 96;           /* at most this many samples a line (a longer line takes longer steps) */

  /* ---- the battle's place -------------------------------------------------------------------------------------------- */
                                                                                                                             
  const ST = new WeakMap            ();
  /* placed as air.ts places it: the sky loaded, an atlas place and world time */
  function place(sim     )            {
    if (M.on === false || !sim) return null;
    const K = SKY(), A = sim.atlas;
    if (!K || !K.field || !A || !A.where || !A.when || typeof A.when.t !== 'number' || typeof A.where.lat !== 'number' || typeof A.where.lon !== 'number') return null;
    let st = ST.get(sim);
    if (st && st.atlas === A) return st;
    const cx = sim.map ? sim.map.w / 2 : 0, cy = sim.map ? sim.map.h / 2 : 0;
    /* the datum: air.ts's (one air) when it has set one, else the sky's ground under the map's middle */
    const d = sim.datumASL, g = sim.heightAt && sim.map ? sim.heightAt(cx, cy) : 0;
    const datum = typeof d === 'number' && Number.isFinite(d) ? d : K.site(A.where.lat, A.where.lon).elev - g;
    st = { atlas: A, lat: A.where.lat, lon: A.where.lon, t0: A.when.t, cx, cy, datum, m: NaN, F: null };
    ST.set(sim, st);
    return st;
  }
  /* the field for the minute of battle time t (a field holds its minute's column; its patterns are read at any time) */
  function fieldOf(st    , tw        )      {
    const m = Math.floor(tw / 60);
    if (st.m !== m || !st.F) { st.F = SKY().field(st.lat, st.lon, tw); st.m = m; }
    return st.F;
  }
  function field(sim     , t         )      {
    const st = place(sim);
    return st ? fieldOf(st, st.t0 + (t ?? sim.time ?? 0)) : null;
  }

  /* ---- a line through the cloud -------------------------------------------------------------------------------------- */
  /* the heights a field's cloud lies between (m ASL), kept on the field */
  function band(F     )                  {
    if (F._band !== undefined) return F._band;
    /* (round three: the field's own, which holds the decks' relief and the tallest cell that can stand this minute,
       each cell's top its own parcel's) */
    if (F.band) { F._band = F.band(); return F._band; }
    let lo = Infinity, hi = -Infinity;
    for (const l of F.clouds.layers) if (l.cover > 0.005 && l.top > l.base) { if (l.base < lo) lo = l.base; if (l.top > hi) hi = l.top; }
    /* (a cumulonimbus's anvil spreads past its cell's top; the layer's top already holds it) */
    F._band = lo < hi ? [lo, hi] : null;
    return F._band;
  }
  const PT      = { cloud: 0, kind: null, lwc: 0, beta: 0 };
  /* The optical depth along a straight line from (e0, n0, h0) to (e1, n1, h1) (m east and north of the field's place, m
     ASL) at world time tw: only the part of it inside the heights the cloud lies between is walked, at the middle of
     each of n equal steps (the midpoint rule; a step of STEP m, at most NMAX of them), each sample the field's own
     reading of the cloud there (sky.ts atXY: a deck where its pattern is cloud, a cumulus cell where its shape is). Stops
     early once past `stop` (nothing is seen through more). */
  function lineTau(F     , e0        , n0        , h0        , e1        , n1        , h1        , tw        , stop         )         {
    const B = band(F);
    if (!B) return 0;
    let s0 = 0, s1 = 1;
    const dh = h1 - h0;
    if (Math.abs(dh) < 1e-6) { if (h0 < B[0] || h0 > B[1]) return 0; }
    else {
      let a = (B[0] - h0) / dh, b = (B[1] - h0) / dh;
      if (a > b) { const x = a; a = b; b = x; }
      s0 = Math.max(0, a); s1 = Math.min(1, b);
      if (s0 >= s1) return 0;
    }
    const de = e1 - e0, dn = n1 - n0, len = Math.sqrt(de * de + dn * dn + dh * dh) * (s1 - s0);
    if (len < 0.5) return 0;
    const n = Math.min(NMAX, Math.max(1, Math.ceil(len / STEP))), ds = len / n, lim = stop ?? Infinity;
    let tau = 0;
    for (let k = 0; k < n; k++) {
      const s = s0 + (s1 - s0) * (k + 0.5) / n;
      F.atXY(e0 + de * s, n0 + dn * s, h0 + dh * s, tw, PT);
      if (PT.beta > 0) { tau += PT.beta * ds; if (tau > lim) break; }
    }
    return tau;
  }
  /* between two battle points {x, y, z (over the datum)} at the battle's time */
  function tau(sim     , a     , b     , stop         )         {
    const st = place(sim);
    if (!st) return 0;
    const tw = st.t0 + (sim.time || 0), F = fieldOf(st, tw);
    return lineTau(F, a.x - st.cx, st.cy - a.y, st.datum + a.z, b.x - st.cx, st.cy - b.y, st.datum + b.z, tw, stop);
  }
  const seen = (t        , c0         )          => t < DM.ln((c0 ?? C_AIR) / EPS);
  if (SIMC) {
    /* nothing of the cloud hides b from a: true off the atlas, or with the switch off. c0 the object's contrast (default
       an aircraft's against the sky; C_GROUND for a man or a lorry seen from above). Cheap where the line stays out of
       the heights the cloud lies between: a helicopter at 150 m under a cumulus base at 900 m costs one comparison. */
    SIMC.prototype.cloudClear = function (           a     , b     , c0         )          {
      if (!place(this)) return true;
      const lim = DM.ln((c0 ?? C_AIR) / EPS);
      return tau(this, a, b, lim) < lim;
    };
  }

  /* A fight over a place (airfight.ts: f.sky {lat, lon, t0 world seconds at its start}, f.datum m ASL, f.t s; points
     {n north, e east, d down over the datum} about the place): the same cloud and the same rule. True without a sky. */
  function fightClear(f     , a     , b     , c0         )          {
    const K = SKY(), Y = f && f.sky;
    if (M.on === false || !K || !K.field || !Y || typeof Y.lat !== 'number' || typeof Y.lon !== 'number' || typeof Y.t0 !== 'number') return true;
    const tw = Y.t0 + (f.t || 0), F = K.field(Y.lat, Y.lon, tw), lim = DM.ln((c0 ?? C_AIR) / EPS), dz = f.datum || 0;
    return lineTau(F, a.e, a.n, dz - a.d, b.e, b.n, dz - b.d, tw, lim) < lim;
  }

  /* ---- the sun's light at a cloud ---------------------------------------------------------------------------------- */
  /* The relative air mass along the sun's ray (Kasten and Young 1989: m = 1 / (sin h + 0.50572 (h + 6.07995)^-1.6364),
     h in degrees); with the sun below the horizon a cloud aloft is still lit until the earth's shadow reaches it, at a
     depression of acos(R / (R + z)) (some 1.2 degrees at 1.5 km, 2.9 at 8 km), through an ever longer grazing path (EST:
     the horizon's air mass, twice over as the shadow comes). The air's extinction by wavelength: Rayleigh's, tau_R =
     0.0088 lambda^-4.05 (lambda in microns; after Leckner 1978's 0.008735 lambda^-4.08), scaled by the pressure above
     the cloud (a scale height of 8,434 m), and the haze's, tau_A = 0.06 lambda^-1.3 (Angstrom's law, a turbidity of 0.06
     for clean continental air, EST) with a scale height of 1.2 km (EST). Red, green and blue at 0.65, 0.55 and 0.45
     microns. So at noon the sun on a cloud at 1 km is a little warm of white, at 2 degrees it is orange-red (green at
     a third of red, blue a thirtieth), and a cloud at 3 km stays lit a quarter of an hour after the ground is dark. */
  const LAM = [0.65, 0.55, 0.45];
  function sunLight(el        , h        , out           )           {
    /* (One light 7.53) one beam in the game: where skylight.ts is loaded the sun's light at a height is its own (the
       same law, worked along the true path through the air's shells, with the ozone, in the three wavelengths a
       screen's colours stand for). What follows is 7.38's sum, for a page without it. */
    const SL = root.CinderSkylight;
    if (SL && SL.beamShare) return SL.beamShare(el, h, out);
    const o = out || [0, 0, 0], z = Math.max(0, h), dip = Math.acos(6371000 / (6371000 + z)) / RAD;
    if (el <= -dip) { o[0] = o[1] = o[2] = 0; return o; }
    let m        ;
    if (el >= 0) m = 1 / (Math.sin(el * RAD) + 0.50572 * Math.pow(el + 6.07995, -1.6364));
    else m = 37.9 * (1 + Math.min(1, -el / Math.max(0.05, dip)));
    const pR = Math.exp(-z / 8434), pA = Math.exp(-z / 1200);
    for (let i = 0; i < 3; i++) o[i] = Math.exp(-(0.0088 * Math.pow(LAM[i], -4.05) * pR + 0.06 * Math.pow(LAM[i], -1.3) * pA) * m);
    /* (the last of it fades over the last tenth of a degree before the shadow, the sun's own half-width going down) */
    const k = Math.min(1, (el + dip) / 0.27);
    o[0] *= k; o[1] *= k; o[2] *= k;
    return o;
  }

  /* ---- the cloud's shadow ---------------------------------------------------------------------------------------------
     (7.38, round three) The sun's beam reaches a point through the cloud along the line toward the sun, and keeps e^(-tau)
     of itself, tau the cloud's optical depth along that line: the same walk as the men's sight (lineTau), from the point
     out past the top of the heights the cloud lies between. So a man under a cumulus at noon stands in its shadow, and at
     dusk the shadow of a cell 1.5 km up lies 20 km from under it (a run of h / tan(el)). The drawing's shadow map
     (cloud-look.js) is this transmittance worked on the card for the ground in view; nothing in the battle reads it (the
     battle's light is the sky's light by the time of day, the same everywhere on the map: power.js ambientLux).
     sunT(F, e, n, h, tw)   the share of the direct beam the cloud lets through to (e, n, h) of field F at world time tw:
                            1 in the open, 0 with the sun under the horizon (there is no beam) */
  function sunT(F     , e        , n        , h        , tw        )         {
    const A = AT();
    if (!A || !F) return 1;
    const s = A.sun(F.lat, F.lon, tw);
    if (!(s.elev > 0)) return 0;
    const B = band(F);
    if (!B || h >= B[1]) return 1;
    const ce = DM.cos(s.elev * RAD), dz = DM.sin(s.elev * RAD), L = (B[1] + 1 - h) / dz;
    return DM.exp(-lineTau(F, e, n, h, e + DM.sin(s.az * RAD) * ce * L, n + DM.cos(s.az * RAD) * ce * L, h + dz * L, tw, 12));
  }
  /* the same at a battle point {x, y, z over the datum} at the battle's time (1 off the atlas) */
  function sunThrough(sim     , p     )         {
    const st = place(sim);
    if (!st) return 1;
    const tw = st.t0 + (sim.time || 0);
    return sunT(fieldOf(st, tw), p.x - st.cx, st.cy - p.y, st.datum + p.z, tw);
  }
  /* The sun's share of the daylight on level ground (r, g, b), so a shadow takes that share away. The beam on level ground
     is B = sin(el) T_R T_A, what the air's Rayleigh and haze extinction leave of it (sunLight's own optical depths along
     its air mass m); what they take from it is scattered, and the sky's light on level ground is the share of that which
     comes down, D = sin(el) 0.79 (0.5 (1 - T_R) + 0.84 (1 - T_A)) / (1 - m + m^1.02) (Bird and Hulstrom 1981, their
     clear sky's diffuse: half of what the air's molecules scatter goes down, 0.84 of what the haze scatters, which
     scatters forward; the ozone's, the gases' and the water's absorption left out). At noon, the sun 51 degrees up, the
     sun's share is 0.89, 0.84 and 0.74 of red, green and blue, so a shadow leaves 0.11 to 0.26 of the light and the shade
     is bluer; at 4 degrees the beam is red and weak, 0.31, 0.13 and 0.02, so a dusk shadow is long and faint; at night
     nothing (no beam, no shadow). (EST: the light the cumulus' own sunlit sides send into the shade is left out, so a
     shadow under a field of them is a little deep.) */
  function sunShare(el        , h        , out           )           {
    /* (One light 7.53) and one sky: the beam's share of the daylight on level ground from the same model's beam and
       sky (at 51 degrees 0.80, 0.77 and 0.69 of red, green and blue where Bird and Hulstrom's sum below gave 0.89,
       0.84 and 0.74: its sky is brighter, having the light scattered more than once) */
    const SL = root.CinderSkylight;
    if (SL && SL.shadowShare) return SL.shadowShare(el, h, out);
    const o = out || [0, 0, 0];
    if (!(el > 0)) { o[0] = o[1] = o[2] = 0; return o; }
    const z = Math.max(0, h), m = 1 / (DM.sin(el * RAD) + 0.50572 * Math.pow(el + 6.07995, -1.6364)), pR = DM.exp(-z / 8434), pA = DM.exp(-z / 1200);
    const dm = 1 - m + Math.pow(m, 1.02);
    for (let i = 0; i < 3; i++) {
      const tR = DM.exp(-0.0088 * Math.pow(LAM[i], -4.05) * pR * m), tA = DM.exp(-0.06 * Math.pow(LAM[i], -1.3) * pA * m);
      const b = tR * tA, d = 0.79 * (0.5 * (1 - tR) + 0.84 * (1 - tA)) / dm;
      o[i] = b / Math.max(1e-9, b + d);
    }
    return o;
  }

  /* ---- what a renderer needs ----------------------------------------------------------------------------------------- */
  const KIND_CODE                         = { fog: 2 };
  /* The drawing's numbers for field F at world time tw (opts.radiusKm, the reach of the cumulus listed, default 20): the
     place's frame on the planet (the sinusoidal projection's X and Y about the place to second order, as sky.ts reads a
     point: X - X0 = ax e + bx n + cx e n + dx n^2, Y - Y0 = ay n, good to a metre over 30 km), each deck's pattern as the
     sky computes it (mask: two samples of its noise half a life apart, cross-faded, drifting with its wind; cloud where it
     passes the threshold its cover sets), its sun, and the cumulus cells with their wind and extinction. */
  /* the numbers of a deck's pattern for a renderer: per sample the lattice's integer origin and fraction for both octaves,
     the samples' weights and salts (sky.ts mask, worked about the place's own X0, Y0) */
  /* (Cloud shape) and the warp's lattice (sky.ts fbmW: a value noise of twice the pattern's cells, at 0.5 x + 7.13 and
     0.5 y + 3.37), its integer origin iw and fraction fw for each sample */
  function deckNumbers(Kd     , l     , tw        , X0        , Y0        )      {
    const g = tw / Kd.life, ib = new Int32Array(8), fb = new Float64Array(8), iw = new Int32Array(4), fw = new Float64Array(4), w = [0, 0], salt = [0, 0];
    for (let j = 0; j < 2; j++) {
      const gj = g + 0.5 * j, n = Math.floor(gj), f = gj - n, dt = f * Kd.life;
      w[j] = 1 - Math.abs(2 * f - 1); salt[j] = (Kd.salt * 4093 + 2 * n + j) | 0;
      const bx = (X0 - l.u * dt) / Kd.scale, by = (Y0 - l.v * dt) / Kd.scale, b2x = 2.07 * bx + 31.7, b2y = 2.07 * by - 12.3;
      const q = [bx, by, b2x, b2y];
      for (let i = 0; i < 4; i++) { const fl = Math.floor(q[i]); ib[j * 4 + i] = fl; fb[j * 4 + i] = q[i] - fl; }
      const wq = [0.5 * bx + 7.13, 0.5 * by + 3.37];
      for (let i = 0; i < 2; i++) { const fl = Math.floor(wq[i]); iw[j * 2 + i] = fl; fw[j * 2 + i] = wq[i] - fl; }
    }
    const wn = Math.sqrt(Math.max(1e-9, w[0] * w[0] + w[1] * w[1]));
    return { w: [w[0] / wn, w[1] / wn], salt, ib, fb, iw, fw };
  }
  function look(F     , tw        , opts      )      {
    const K = SKY(), A = AT(), lat0 = F.lat, lon0 = F.lon, RE = K.RE, cos0 = DM.cos(lat0 * RAD), sin0 = DM.sin(lat0 * RAD);
    const X0 = RE * RAD * lon0 * cos0, Y0 = RE * RAD * lat0, kn = RAD / 111200;
    const jac = [RE * RAD / 111320, RE * RAD * lon0 * -sin0 * kn, RE * RAD / (111320 * cos0) * -sin0 * kn, RE * RAD * lon0 * -cos0 * kn * kn / 2, RE * RAD / 111200];
    const s = A ? A.sun(lat0, lon0, tw) : { elev: 45, az: 180 }, ce = Math.cos(s.elev * RAD);
    const sun = [Math.sin(s.az * RAD) * ce, Math.cos(s.az * RAD) * ce, Math.sin(s.elev * RAD)];
    const decks        = [];
    let cu      = null;
    for (const l of F.clouds.layers) {
      if (l.cells) { cu = l; continue; }
      if (l.cover < 0.02 || l.top <= l.base) continue;
      const Kd = K.patOf ? K.patOf(l) : K.KINDS[l.kind], N = deckNumbers(Kd, l, tw, X0, Y0);
      /* (with its shape's numbers for the drawing's twin: its relief over its top and under its base, field.deckShape;
         its threshold its shape's own, Cloud shape: a fibrous deck's is the warped pattern's alone) */
      const sh = F.deckShape ? F.deckShape(l, tw) : null;
      decks.push({ kind: l.kind, code: KIND_CODE[l.kind] ?? (l.ice ? 1 : 0), base: l.base, top: l.top, cover: l.cover, beta: l.beta, tau: l.tau,
        thr: sh ? sh[14] : F.thr(l.cover), scale: Kd.scale, w: N.w, salt: N.salt, ib: N.ib, fb: N.fb, iw: N.iw, fw: N.fw, u: l.u, v: l.v, sun: sunLight(s.elev, (l.base + l.top) / 2),
        rel: l.rel || 0, relB: l.relB || 0, edg: l.edg ?? 0.06, shape: sh });
    }
    /* (opts.cells: a list already made, for a renderer that re-reads the cells less often than the decks) */
    const reachKm = opts && opts.radiusKm || 20;
    const cells = cu ? (opts && opts.cells ? opts.cells : F.cells(reachKm, tw)) : [];
    /* The cumulus layer past the cells listed: a deck of its own pattern (the convection's: cells some 1.2 km apart) at its
       cover, from its base to its cells' mean top (each cell's own parcel's, conv.dMean over the base; 0.775 of the
       layer's depth where the sky gives no mean), drawn only beyond the cells' reach (code 3, reach in m), so the field
       runs on to the horizon as the men's own does (their sight reads the cells everywhere); where the first cut stopped
       it at 22 km, 3.5 degrees of clear sky stood above the horizon under every cumulus field (the fixer's measure, round
       two) */
    /* (Cloud shape) Of the small cumulus alone (the field's standIn share): its towering cumulus and cumulonimbus a renderer
       lists as cells to their own reach (cloud-look.js farOf), and a stand-in of the field's whole cover raised to its
       mean depth drew a cumulonimbus day past 45 km as pillars 1.2 km wide and 5 km tall along the horizon (the 11 July
       day frames) */
    const sc = F.standIn ? F.standIn.cover : cu ? cu.cover : 0;
    if (cu && sc > 0.01) {
      const cv = F.clouds.conv, dm = cv && cv.dMean > 0 ? cv.dMean : 0.775 * (cu.top - cu.base);
      const Kd = K.patOf ? K.patOf(cu) : K.KINDS.cu, N = deckNumbers(Kd, cu, tw, X0, Y0), top = cu.base + dm;
      decks.push({ kind: cu.kind, code: 3, reach: reachKm * 1000, base: cu.base, top, cover: sc, beta: cu.beta, tau: cu.beta * (top - cu.base),
        thr: F.thr(sc, true), scale: Kd.scale, w: N.w, salt: N.salt, ib: N.ib, fb: N.fb, iw: N.iw, fw: N.fw, u: cu.u, v: cu.v, sun: sunLight(s.elev, (cu.base + top) / 2),
        rel: 0, relB: 0, edg: 0.06, shape: F.deckShape ? F.deckShape(cu, tw) : null });
    }
    /* (shape: the field's numbers for the twin, sky.ts field.shape: the place's frame, the cells' water by height) */
    return { lat: lat0, lon: lon0, t: tw, ground: F.clouds.ground, jac, sun, sunEl: s.elev, sunAz: s.az, decks,
      cu: cu ? { base: cu.base, top: cu.top, beta: cu.beta, u: cu.u, v: cu.v, sun: sunLight(s.elev, (cu.base + cu.top) / 2) } : null, cells,
      shape: F.shape || null, fog: decks.find((d) => d.code === 2) || null };
  }

  const api = { place, field, lineTau, tau, seen, fightClear, look, sunLight, sunT, sunThrough, sunShare, band, EPS, C_AIR, C_GROUND, STEP, NMAX, model: M };
  root.CinderClouds = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
