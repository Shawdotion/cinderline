/* GENERATED from src/waves.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* waves.ts (Open water, piece 1): the sea's waves, the one model of them. What a battle's hulls ride, what a man in the
   water rises and falls on, what the page draws, and the sea the world's ships make their way through.

   THE SEA AS A SUM. A wind blowing over open water raises waves of every length at once, each running at its own speed,
   and the sea is all of them added together (linear wave theory, Airy 1845; the random sea as a sum of such waves,
   Longuet-Higgins 1957). How the sea's energy is shared among the frequencies is its spectrum, and how among the
   directions its spread. A sea here is some seventy such waves drawn from its spectrum and spread, each a frequency, a
   direction, a height and a phase, seeded by the place, so the same sea is the same sea in every run and on every
   machine. One wave to a frequency, its direction drawn from the spread (the "single summation" way): the sum never
   repeats and never lines up in rows.

   A WAVE'S SPEED FROM ITS LENGTH. Water waves are dispersive. In deep water a wave of wavenumber k (2 pi over its
   length) has the frequency omega = sqrt(g k), so its crests run at c = omega / k = sqrt(g / k) and long waves outrun
   short ones. Over a bottom of depth h, omega^2 = g k tanh(k h): a wave longer than about twice the depth feels the
   bottom and slows. Its energy goes at the group speed, half the crests' in deep water. A 10 s swell is 156 m from
   crest to crest, its crests run at 15.6 m/s and its energy at 7.8 m/s; a 4 s chop is 25 m long and runs at 6.2 m/s.

   THE WATER GOES ROUND. Under a wave the water does not travel with it: each particle goes round an orbit as the wave
   passes, forward under the crest and back under the trough, the orbit's radius the wave's amplitude at the surface and
   shrinking as exp(-k d) at the depth d below it (half a wavelength down, to a twenty-third). Moving each point of the
   surface round its orbit (the first-order Lagrangian solution, Gerstner's wave of 1802, summed over the waves: the
   choppy wave model of Nouguier, Guerin and Chapron, 2009) gives the sea its real shape, crests sharper than troughs,
   from the same waves. Where the orbits of neighbouring water cross, the surface folds over: the crest is breaking. So
   the whitecaps are where the surface's own Jacobian falls toward zero, not a noise laid over it.

   THE SPECTRUM. JONSWAP (Hasselmann et al. 1973): a growing sea is peaked (gamma 3.3) round the frequency the wind has
   raised so far; a sea the wind can raise no further is Pierson and Moskowitz's (1964, gamma 1), and gamma falls
   between them over the last third of the growth (EST). Its height and period from the wind's speed at 10 m and the
   fetch it has blown over (JONSWAP's growth laws, the ones ships.ts used for the world's sea and now takes from here),
   or from how long it has blown where that is less (the Coastal Engineering Manual's duration, 2002: g t / U =
   77.23 (g F / U^2)^0.67), never more than the fully developed sea of that wind. Its spread in direction is Mitsuyasu's
   (1975): cos^2s of half the angle off the mean, s greatest at the peak and greater the older the sea (s_p =
   11.5 (U / c_p)^-2.5, c_p the peak's phase speed), falling away above and below it. A swell, what is left of a sea
   the wind no longer raises, is a narrow spectrum (gamma EST 6) in a narrow spread (s EST 40: Goda's swell band, 25 to
   75).

   WHAT IT DOES NOT CARRY. Waves shorter than two metres move no hull and no man the battle has: the sum stops there,
   and the drawing gives the surface the rest of its roughness as its texture, by Cox and Munk's (1954) mean square
   slope for the wind less what the sum already has. Waves shoaling, bending and breaking on a beach are the surf's
   (a later piece): over shallow water the sea here is held to what the depth will carry (EST: its significant height
   to 0.45 of the depth, the inner surf zone's ratio, Thornton and Guza 1983). Currents and the waves' own drift are
   not counted.

   THE BATTLE'S SEA. CinderWaves.forBody(sim, body) makes a water body's sea from the battle's wind (sim.wind, the sky's
   10 m wind in a placed battle), the body's fetch (body.fetchKm: the open sea beyond a beach, a pool's own width) and
   how long the wind has blown (EST 12 h where the battle does not know), and keeps it on body.waves. A body that takes
   no fetch (a river) has no waves of its own. sim.seaSurface(x, y, o) is where the sea's surface is at a place now,
   used by everything that floats or wades.

     CinderWaves.k(w, h)                    the wavenumber of a wave of frequency w over depth h (rad/m)
     CinderWaves.cg(w, h)                   its group speed (m/s)
     CinderWaves.windSea(U, fetchKm, hours) a wind sea's {Hs, Tp, gamma, by, U, fetchKm}
     CinderWaves.spectrum(w, Hs, Tp, gamma) the spectral density S(w) (m^2 s / rad), its m0 = (Hs / 4)^2
     CinderWaves.make(parts, opts)          a sea from its parts (a wind sea, swells): its components, typed arrays
     CinderWaves.surface(sea, x, y, t, o)   the surface over (x, y): o.z its height, o.vz, o.vx, o.vy its water's
                                            velocity there, o.sx, o.sy its slope, o.j its Jacobian (folds at 0)
     CinderWaves.under(sea, x, y, t, d)     the incident wave's height as felt d metres down (linear: each wave times
                                            exp(-k d)), what a hull's pressure reads
     CinderWaves.tailSlope(sea)             the mean square slope the drawing adds for the waves the sum does not carry
     CinderWaves.forBody(sim, body)         a battle's water body's sea, made once and kept */
(function (root     ) {
  'use strict';
  const G = 9.81, TAU = 2 * Math.PI;
  /* the simulation's transcendentals are the maths kit's, never Math's (dmath.js says why) */
  const DM      = root.CinderDMath || { sin: Math.sin, cos: Math.cos, exp: Math.exp, tanh: Math.tanh, ln: Math.log, cbrt: Math.cbrt, atan2: Math.atan2 };
  const W      = root.CinderWaves || (root.CinderWaves = {});
  W.G = G;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;

  /* ---- a wave's length from its frequency ------------------------------------------------------------------------- */
  /* omega^2 = g k tanh(k h), by Newton from Eckart's (1952) first guess; deep where k h passes 10 (tanh 10 is 1 to 4e-9) */
  W.k = function (w        , h         )         {
    const k0 = w * w / G;
    if (h == null || !(h > 0) || !isFinite(h) || k0 * h > 10) return k0;
    let k = k0 / Math.sqrt(DM.tanh(k0 * h));
    for (let i = 0; i < 5; i++) {
      const t = DM.tanh(k * h), f = G * k * t - w * w, df = G * t + G * k * h * (1 - t * t);
      k -= f / df;
    }
    return k;
  };
  /* the group speed: half the crests' in deep water, all of it in very shallow */
  W.cg = function (w        , h         )         {
    const k = W.k(w, h), c = w / k;
    if (h == null || !(h > 0) || !isFinite(h) || k * h > 10) return c / 2;
    const kh2 = 2 * k * h, e = DM.exp(kh2);
    return c / 2 * (1 + 2 * kh2 / (e - 1 / e));
  };

  /* ---- a wind sea's height and period -------------------------------------------------------------------------------- */
  /* JONSWAP's growth with fetch, in the wind at 10 m: g Hs / U^2 = 1.6e-3 sqrt(g F / U^2), g Tp / U = 0.286 (g F / U^2)^(1/3),
     each no more than the fully developed sea's 0.243 and 8.13 (Pierson-Moskowitz). The duration counts where it is the
     less: the fetch the waves can have grown over in that time (CEM II-2-35). */
  W.windSea = function (U        , fetchKm        , hours         )      {
    const u = Math.max(0.5, U || 0), u2g = u * u / G;
    let F = Math.max(1, (fetchKm || 0) * 1000), by = 'fetch';
    if (hours != null && isFinite(hours)) {
      const Fd = u2g * Math.pow(G * Math.max(0, hours) * 3600 / (77.23 * u), 1 / 0.67);
      if (Fd < F) { F = Math.max(1, Fd); by = 'duration'; }
    }
    const x = F / u2g, h = Math.min(1.6e-3 * Math.sqrt(x), 0.243), p = Math.min(0.286 * DM.cbrt(x), 8.13);
    if (h >= 0.243) by = 'full';
    /* how grown it is: peaked while young, Pierson-Moskowitz's when grown (EST: gamma from 3.3 to 1 over the last third) */
    const r = h / 0.243, gamma = r < 0.67 ? 3.3 : 3.3 - 2.3 * Math.min(1, (r - 0.67) / 0.33);
    return { Hs: h * u2g, Tp: p * u / G, gamma, by, U: u, fetchKm: F / 1000 };
  };

  /* ---- the spectrum ---------------------------------------------------------------------------------------------------- */
  /* Pierson-Moskowitz in Bretschneider's form, 5/16 Hs^2 wp^4 w^-5 exp(-5/4 (wp/w)^4), whose m0 is (Hs/4)^2 exactly;
     JONSWAP is it times gamma^r about the peak (sigma 0.07 below, 0.09 above) and (1 - 0.287 ln gamma), which keeps its
     m0 to within a per cent or two (Goda; DNV-RP-C205). The sum below makes its own m0 exact. */
  W.spectrum = function (w        , Hs        , Tp        , gamma         )         {
    if (!(w > 0) || !(Hs > 0)) return 0;
    const wp = TAU / Math.max(0.5, Tp), r = wp / w, r2 = r * r, w2 = w * w;
    let S = 5 / 16 * Hs * Hs * wp * wp * wp * wp / (w2 * w2 * w) * DM.exp(-1.25 * r2 * r2);
    const g = gamma || 1;
    if (g !== 1) {
      const sg = w <= wp ? 0.07 : 0.09, d = (w - wp) / (sg * wp);
      S *= (1 - 0.287 * DM.ln(g)) * Math.pow(g, DM.exp(-0.5 * d * d));
    }
    return S;
  };

  /* ---- the spread ------------------------------------------------------------------------------------------------------ */
  /* a direction off the mean drawn from cos^2s(theta / 2) on (-pi, pi): by rejection, the same draws in every run */
  function spreadDraw(s        , rnd              )         {
    for (let i = 0; i < 400; i++) {
      const th = (2 * rnd() - 1) * Math.PI, c = DM.cos(th / 2);
      if (rnd() <= Math.pow(c * c, s)) return th;
    }
    return 0;
  }
  /* the dice: mulberry32, seeded by the place (the sea's own stream, apart from the battle's) */
  function mulberry(a        )               {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---- a sea ------------------------------------------------------------------------------------------------------------ */
  /* parts: [{kind: 'wind' | 'swell', Hs, Tp, gamma, dir (rad, the way it runs, in the battle's x and y), U (the wind
     sea's wind, m/s), s (a swell's spread), n (how many waves)}]; opts: {depth (m, the sea's own; Infinity, deep), seed,
     lMin (the shortest wave, m: 2)}. Each part's waves are spaced evenly in log frequency from a little below its peak
     (0.6 of it; a swell 0.75) to the shortest wave (a swell to 1.6 of its peak), each at a point drawn inside its band,
     a^2 = 2 S(w) dw, and the part's sum scaled to its own Hs. */
  W.make = function (parts       , opts      )      {
    const o = opts || {}, depth = o.depth > 0 ? o.depth : Infinity, seed = (o.seed >>> 0) || 1;
    const wTop = Math.sqrt(G * TAU / (o.lMin || 2));
    const rnd = mulberry(seed);
    const list        = [];
    let Hs2 = 0, Tm = 0, peak      = null;
    for (const p of parts || []) {
      /* a sea whose peak is shorter than the shortest wave the sum carries is all texture (a pond's ripples) */
      if (!(p.Hs > 0.004) || !(p.Tp > 0.3) || G * p.Tp * p.Tp / TAU < (o.lMin || 2)) continue;
      const swell = p.kind === 'swell', n = p.n || (swell ? 12 : 60), wp = TAU / p.Tp;
      const w0 = wp * (swell ? 0.75 : 0.6), w1 = swell ? wp * 1.6 : Math.max(wp * 2.5, wTop);
      const ratio = Math.pow(w1 / w0, 1 / n);
      const sp = swell ? (p.s || 40) : clamp(11.5 * Math.pow(Math.max(0.5, p.U || 5) / (G / wp), -2.5), 2, 60);
      const mine        = []; let sum = 0;
      for (let i = 0; i < n; i++) {
        const lo = w0 * Math.pow(ratio, i), hi = lo * ratio, w = lo + (hi - lo) * (0.15 + 0.7 * rnd());
        const a2 = 2 * W.spectrum(w, p.Hs, p.Tp, p.gamma || (swell ? 6 : 1)) * (hi - lo);
        const s = w <= wp ? sp * Math.pow(w / wp, 5) : sp * Math.pow(w / wp, -2.5);
        mine.push({ w, a2, th: (p.dir || 0) + spreadDraw(Math.max(0.3, s), rnd) });
        sum += a2 / 2;
      }
      const f = sum > 0 ? (p.Hs / 4) * (p.Hs / 4) / sum : 0;
      for (const c of mine) list.push({ w: c.w, a: Math.sqrt(c.a2 * f), th: c.th, ph: TAU * rnd(), swell });
      Hs2 += p.Hs * p.Hs; Tm += p.Hs * p.Hs * p.Tp;
      if (!peak || p.Hs > peak.Hs) peak = p;
    }
    const n = list.length;
    const sea      = {
      n, depth, seed,
      KX: new Float64Array(n), KY: new Float64Array(n), K: new Float64Array(n), UX: new Float64Array(n), UY: new Float64Array(n),
      W: new Float64Array(n), A: new Float64Array(n), AH: new Float64Array(n), PH: new Float64Array(n),
      parts: (parts || []).map((p     ) => ({ ...p })),
      Hs: Math.sqrt(Hs2), Tp: peak ? peak.Tp : 0, dir: peak ? peak.dir || 0 : 0, Tmean: Hs2 > 0 ? Tm / Hs2 : 0,
      U: o.U != null ? o.U : (parts || []).reduce((u        , p     ) => p.kind === 'wind' ? Math.max(u, p.U || 0) : u, 0)
    };
    for (let i = 0; i < n; i++) {
      const c = list[i], k = W.k(c.w, depth), ux = DM.cos(c.th), uy = DM.sin(c.th);
      sea.K[i] = k; sea.KX[i] = k * ux; sea.KY[i] = k * uy; sea.UX[i] = ux; sea.UY[i] = uy;
      sea.W[i] = c.w; sea.A[i] = c.a; sea.PH[i] = c.ph;
      /* the orbit's horizontal half-axis at the surface: a / tanh(k h), the amplitude itself in deep water */
      sea.AH[i] = isFinite(depth) && k * depth < 10 ? c.a / DM.tanh(k * depth) : c.a;
    }
    /* the sum's own mean square slope (what the drawing's texture need not add), sum k^2 a^2 / 2 */
    let mss = 0; for (let i = 0; i < n; i++) mss += sea.K[i] * sea.K[i] * sea.A[i] * sea.A[i] / 2;
    sea.mss = mss;
    /* The mean level kept. Moving the water round its orbits widens the troughs and narrows the crests, so the surface over
       fixed ground averages sum k a ah / 2 below the water's level (a single deep wave's k a^2 / 2); that much is given
       back, which also puts each crest and trough where Stokes's second order has them (a + k a^2 / 2, -a + k a^2 / 2). */
    let lift = 0; for (let i = 0; i < n; i++) lift += sea.K[i] * sea.A[i] * sea.AH[i] / 2;
    sea.lift = lift;
    return sea;
  };

  /* ---- the surface ------------------------------------------------------------------------------------------------------ */
  /* The water that is over (x, y) now came round its orbit from its own mean place (x0, y0): x = x0 + D(x0, y0, t), so
     x0 is found by going back along the displacement, three times (it converges as (k a)^n, and is exact wherever the
     surface has not folded). Then everything is read at the water's own place. sea.hold (0 to 1) holds the whole sea
     down where the depth will not carry it (forBody). */
  const SO = { z: 0, vz: 0, vx: 0, vy: 0, sx: 0, sy: 0, j: 1, x0: 0, y0: 0 };
  W.surface = function (sea     , x        , y        , t        , out      , hold         )      {
    const o = out || SO, n = sea.n, KX = sea.KX, KY = sea.KY, UX = sea.UX, UY = sea.UY, WW = sea.W, A = sea.A, AH = sea.AH, PH = sea.PH;
    /* (Surf) over a shore's shallows each wave as the bottom has made it (its tables carry the depth's hold too) */
    if (sea.surf && surfCtx(sea.surf, x, y, QS).on) return surfSurface(sea, sea.surf, x, y, t, o);
    o.qb = 0; o.hs = 0; o.brk = 0;
    const f = hold == null ? 1 : hold;
    let x0 = x, y0 = y;
    for (let it = 0; it < 3; it++) {
      let dx = 0, dy = 0;
      for (let i = 0; i < n; i++) {
        const s = DM.sin(KX[i] * x0 + KY[i] * y0 - WW[i] * t + PH[i]) * AH[i];
        dx -= UX[i] * s; dy -= UY[i] * s;
      }
      x0 = x - f * dx; y0 = y - f * dy;
    }
    let z = 0, vz = 0, vx = 0, vy = 0, zx = 0, zy = 0, dxx = 0, dyy = 0, dxy = 0;
    for (let i = 0; i < n; i++) {
      const th = KX[i] * x0 + KY[i] * y0 - WW[i] * t + PH[i], s = DM.sin(th), c = DM.cos(th);
      const a = A[i], ah = AH[i], w = WW[i], kx = KX[i], ky = KY[i], ux = UX[i], uy = UY[i];
      z += a * c; vz += a * w * s; vx += ux * ah * w * c; vy += uy * ah * w * c;
      zx -= kx * a * s; zy -= ky * a * s;
      const q = ah * c; dxx -= ux * kx * q; dyy -= uy * ky * q; dxy -= ux * ky * q;
    }
    /* the surface's tangents along x0 and y0 and its slope in the world: dz/dx = (zx (1 + dyy) - zy dxy) / J */
    const jx = 1 + f * dxx, jy = 1 + f * dyy, jxy = f * dxy, J = jx * jy - jxy * jxy, Js = J > 0.05 ? J : 0.05;
    o.z = f * z + f * f * (sea.lift || 0); o.vz = f * vz; o.vx = f * vx; o.vy = f * vy;
    o.sx = f * (zx * jy - zy * jxy) / Js; o.sy = f * (zy * jx - zx * jxy) / Js;
    o.j = J; o.x0 = x0; o.y0 = y0;
    return o;
  };
  /* Breaking, wave by wave: the height of the waves passing a place is twice their envelope there, sqrt(C^2 + S^2), C the sum
     of a cos(theta) (the surface) and S of a sin(theta) (its quarter-turn twin). A wave starts to break when it is 0.78 of
     the depth high (McCowan), and once broken runs on as a bore whose height falls toward 0.4 of the depth (Dally, Dean
     and Dalrymple 1985); what would stand over the limit there (Q.lim: from the one to the other as the share of the sea
     already broken, Q.qb, grows) is broken off it (the share of it left). So the sea over the shallows breaks where its
     waves reach McCowan's height and the broken sea inshore of that settles where Thornton and Guza measured it (its root
     mean square height some 0.42 of the depth). */
  function clipOf(lim        , C        , Sn        )         { const env = 2 * Math.sqrt(C * C + Sn * Sn); return env > lim ? lim / env : 1; }
  /* (Surf) the surface over a shore's shallows: as W.surface, each wave with the phase it gathered coming in, its length and
     its turn there (k_n across the shore, k_t along it), its height shoaled (g) and its orbit's horizontal half-axis
     a / tanh(k h), read at the water's own place; the waves there broken down to McCowan's limit (clipOf); the mean level
     kept with these waves' own k a ah / 2; how hard the wave there is breaking (brk: nought, not at all, to one, half its
     height again over the limit), the sea's shoaled height (hs) and the share of its waves past the limit (qb) */
  function surfSurface(sea     , S     , x        , y        , t        , o     )      {
    const n = sea.n, KX = sea.KX, KY = sea.KY, WW = sea.W, A = sea.A, PH = sea.PH;
    let x0 = x, y0 = y;
    for (let it = 0; it < 3; it++) {
      if (!surfCtx(S, x0, y0, QS).on) break;
      let dx = 0, dy = 0, C = 0, Sn = 0;
      for (let i = 0; i < n; i++) {
        const w = surfWave(S, QS, i), kt = KY[i], kl = Math.sqrt(w.kn * w.kn + kt * kt) || 1, a = A[i] * w.g, ah = a / Math.max(0.05, w.th);
        const th = KX[i] * x0 + kt * y0 + w.psi - WW[i] * t + PH[i], s = DM.sin(th), c = DM.cos(th);
        dx -= (w.kn / kl) * s * ah; dy -= (kt / kl) * s * ah; C += a * c; Sn += a * s;
      }
      const kp = clipOf(QS.lim, C, Sn);
      x0 = x - kp * dx; y0 = y - kp * dy;
    }
    if (!surfCtx(S, x0, y0, QS).on) surfCtx(S, x, y, QS);
    let z = 0, vz = 0, vx = 0, vy = 0, zx = 0, zy = 0, dxx = 0, dyy = 0, dxy = 0, lift = 0, Sn = 0;
    if (QS.on) for (let i = 0; i < n; i++) {
      const w = surfWave(S, QS, i), kx = w.kn, ky = KY[i], kl = Math.sqrt(kx * kx + ky * ky) || 1, ux = kx / kl, uy = ky / kl;
      const a = A[i] * w.g, ah = a / Math.max(0.05, w.th), th = KX[i] * x0 + ky * y0 + w.psi - WW[i] * t + PH[i], s = DM.sin(th), c = DM.cos(th), ww = WW[i];
      z += a * c; Sn += a * s; vz += a * ww * s; vx += ux * ah * ww * c; vy += uy * ah * ww * c;
      zx -= kx * a * s; zy -= ky * a * s;
      const q = ah * c; dxx -= ux * kx * q; dyy -= uy * ky * q; dxy -= ux * ky * q;
      lift += kl * a * ah / 2;
    }
    const kp = QS.on ? clipOf(QS.lim, z, Sn) : 1, env = 2 * Math.sqrt(z * z + Sn * Sn);
    dxx *= kp; dyy *= kp; dxy *= kp;
    const jx = 1 + dxx, jy = 1 + dyy, J = jx * jy - dxy * dxy, Js = J > 0.05 ? J : 0.05;
    o.z = kp * z + kp * kp * lift; o.vz = kp * vz; o.vx = kp * vx; o.vy = kp * vy;
    o.sx = kp * (zx * jy - zy * dxy) / Js; o.sy = kp * (zy * jx - zx * dxy) / Js;
    o.j = J; o.x0 = x0; o.y0 = y0; o.qb = QS.on ? QS.qb : 0; o.hs = QS.on ? QS.hs : 0;
    o.brk = QS.on && env > QS.lim ? Math.min(1, (env / QS.lim - 1) * 2) : 0;
    return o;
  }
  /* The incident wave's height as felt d metres down, at a fixed place (linear theory: each wave times exp(-k d) in deep
     water, cosh(k (h - d)) / cosh(k h) over a bottom): what a hull's section reads for the pressure of the waves on it
     (its Froude-Krylov force, with the Smith effect's depth). Linear and Eulerian: the drawn crest's sharpening is of
     the second order and moves no hull. Also its rate. */
  /* with its slope (o.sx, o.sy) and its vertical acceleration (o.az): a section reads the plane of the wave across it, and
     the water's acceleration for the water it carries with it. kMax: waves shorter than this (rad/m) are left out (a hull
     longer than many of them feels none of them: their pressure cancels along it). */
  /* (Surf) and the water's own velocity across the ground there (vx, vy): each wave's orbit at that depth, a omega cosh(k (h -
     d)) / sinh(k h), which a hull's sections push against (hull.ts) */
  const UO = { z: 0, vz: 0, az: 0, sx: 0, sy: 0, vx: 0, vy: 0 };
  W.under = function (sea     , x        , y        , t        , d        , out      , hold         , kMax         )      {
    const o = out || UO, n = sea.n, KX = sea.KX, KY = sea.KY, K = sea.K, WW = sea.W, A = sea.A, PH = sea.PH, h = sea.depth;
    const f = hold == null ? 1 : hold, dd = Math.max(0, d || 0), km = kMax || Infinity;
    let z = 0, vz = 0, az = 0, sx = 0, sy = 0, vx = 0, vy = 0;
    /* (Surf) over a shore's shallows each wave as the bottom has made it, felt at its own depth below the surface by its
       own k there */
    const S = sea.surf;
    if (S && surfCtx(S, x, y, QS).on) {
      const hl = QS.h, de = Math.min(dd, hl);
      let C = 0, Sn = 0;
      for (let i = 0; i < n; i++) {
        const w = surfWave(S, QS, i), kx = w.kn, ky = KY[i], kl = Math.sqrt(kx * kx + ky * ky);
        { const th0 = KX[i] * x + ky * y + w.psi - WW[i] * t + PH[i], a0 = A[i] * w.g; C += a0 * DM.cos(th0); Sn += a0 * DM.sin(th0); }
        if (kl > km) continue;
        let e = 1;
        if (de > 0) { if (kl * hl < 10) { const a1 = DM.exp(kl * (hl - de)), a0 = DM.exp(kl * hl); e = (a1 + 1 / a1) / (a0 + 1 / a0); } else e = DM.exp(-kl * de); }
        if (e < 1e-4) continue;
        const th = KX[i] * x + ky * y + w.psi - WW[i] * t + PH[i], a = A[i] * w.g * e, c = DM.cos(th), s = DM.sin(th), ww = WW[i];
        z += a * c; vz += a * ww * s; az -= a * ww * ww * c; sx -= a * kx * s; sy -= a * ky * s;
        const u = a * ww * c / Math.max(0.05, w.th); vx += (kx / (kl || 1)) * u; vy += (ky / (kl || 1)) * u;
      }
      /* broken down to McCowan's limit as the surface over it is (clipOf) */
      const kp = clipOf(QS.lim, C, Sn);
      o.z = kp * z; o.vz = kp * vz; o.az = kp * az; o.sx = kp * sx; o.sy = kp * sy; o.vx = kp * vx; o.vy = kp * vy;
      return o;
    }
    for (let i = 0; i < n; i++) {
      const k = K[i];
      if (k > km) continue;
      let e = 1;
      if (dd > 0) {
        if (isFinite(h) && k * h < 10) { const a1 = DM.exp(k * (h - dd)), a0 = DM.exp(k * h); e = (a1 + 1 / a1) / (a0 + 1 / a0); }
        else e = DM.exp(-k * dd);
      }
      if (e < 1e-4) continue;
      const th = KX[i] * x + KY[i] * y - WW[i] * t + PH[i], a = A[i] * e, c = DM.cos(th), s = DM.sin(th), w = WW[i];
      z += a * c; vz += a * w * s; az -= a * w * w * c; sx -= a * KX[i] * s; sy -= a * KY[i] * s;
      const u = a * w * c / (isFinite(h) && k * h < 10 ? DM.tanh(k * h) : 1); vx += sea.UX[i] * u; vy += sea.UY[i] * u;
    }
    o.z = f * z; o.vz = f * vz; o.az = f * az; o.sx = f * sx; o.sy = f * sy; o.vx = f * vx; o.vy = f * vy;
    return o;
  };

  /* ---- what the drawing adds ------------------------------------------------------------------------------------------- */
  /* Cox and Munk (1954): the clean sea's mean square slope, 0.003 + 5.12e-3 U (U the wind at 12.5 m, read as the 10 m
     wind: EST), less what the sum's own waves give; the texture carries the rest */
  W.tailSlope = function (sea     )         {
    const U = Math.max(0, sea.U || 0);
    return Math.max(0, 0.003 + 5.12e-3 * U - (sea.mss || 0));
  };

  /* ---- (Surf) the sea coming ashore ----------------------------------------------------------------------------------- */
  /* Over a bottom shallower than the open sea's (the depth its waves were made for, sea.depth), each wave is the one the
     open sea sent in, changed by the water it is in. The shore runs along the battle's y and the land lies toward +x
     (the sea bodies with a shore say where its still-water line is, body.shoreline(y)).
       SLOWER AND SHORTER  its wavenumber from omega^2 = g k tanh(k h) at the depth where it is. Along the shore it keeps the
                           k_t it came in with (the bottom changes across the shore, not along it: Snell's law, k sin(theta)
                           the same everywhere), and across it has the rest, k_n = sqrt(k^2 - k_t^2), so it turns toward the
                           beach as it slows. Its phase is what it gathered on its way in, the integral of k_n over the bottom
                           it crossed from where the water was as deep as the open sea's (WKB): one crest stays one crest all
                           the way in, closer to the next the shallower it runs.
       HIGHER, THEN BROKEN its height grows as its energy, carried at its group speed, crowds into slower water (shoaling,
                           K_s = sqrt(cg0 / cg)) and as it turns shoreward (refraction, K_r = sqrt(cos theta0 / cos theta)), until
                           the sea is as high as the depth will carry: its root mean square height held to 0.42 of the depth
                           (the inner surf zone's ratio, Thornton and Guza 1983), so its significant height to 0.59 of it
                           (the sea held before was held to 0.45 for its significant height, the same ratio misread), what
                           was over that broken away.
       BREAKING            a wave breaks when its height reaches 0.78 of the depth (McCowan 1894): a crest standing more than
                           0.39 of the depth over the still water is breaking where it stands (brk; white water there, in the
                           battle and the drawing alike). The linear sum cannot show it by its own folding: in shallow water a
                           wave's orbit folds only when it is twice as high as the water is deep. Of a sea whose heights go as
                           Rayleigh's, the share of its waves that high is Q_b = exp(-(0.78 h / H_rms)^2) (qb).
     Tables, made for a sea body with a shore and made again when its level moves (the tide): per wave, by depth (hStep), its
     k_n, K_s K_r and tanh(k h); and per stretch of the shore (dy) and per wave, the phase gathered from the open sea's depth
     to each place in from it (dx). Read by W.surface and W.under where a sea has them (sea.surf); the drawing sums the same
     (water.js). */
  const SF      = W.surfModel = { on: true, cap: 0.42 * Math.SQRT2, gamma: 0.78, stable: 0.4, hStep: 0.02, dx: 2, dy: 16, hMin: 0.04, far: 1500, gMax: 4 };
  const cgOf = (w        , k        , h        ) => { const kh = k * h; return (w / k) * (kh > 20 ? 0.5 : 0.5 * (1 + 2 * kh / Math.sinh(2 * kh))); };
  W.surfTables = function (sea     , body     )      {
    const n = sea.n, hOpen = isFinite(sea.depth) ? sea.depth : 30;
    if (!n || !body || !body.shoreline || !(hOpen > 0.5)) return null;
    const nh = Math.ceil(hOpen / SF.hStep) + 2;
    const KN = new Float32Array(n * nh), GG = new Float32Array(n * nh), TH = new Float32Array(n * nh), HS = new Float32Array(nh);
    for (let i = 0; i < n; i++) {
      const w = sea.W[i], k0 = sea.K[i], kt = sea.KY[i], sg = sea.KX[i] < 0 ? -1 : 1, cg0 = cgOf(w, k0, hOpen), c0 = Math.max(0.05, Math.abs(sea.KX[i]) / k0);
      for (let j = 0; j < nh; j++) {
        const h = Math.max(SF.hMin, Math.min(hOpen, j * SF.hStep)), k = j * SF.hStep >= hOpen ? k0 : W.k(w, h), kn = Math.sqrt(Math.max(0, k * k - kt * kt)), cs = kn / k;
        KN[i * nh + j] = sg * kn;
        GG[i * nh + j] = Math.min(SF.gMax, Math.sqrt(cg0 / cgOf(w, k, h)) * Math.sqrt(c0 / Math.max(0.05, cs)));
        TH[i * nh + j] = DM.tanh(k * h);
      }
    }
    for (let j = 0; j < nh; j++) { let e = 0; for (let i = 0; i < n; i++) { const a = sea.A[i] * GG[i * nh + j]; e += a * a / 2; } HS[j] = 4 * Math.sqrt(e); }
    /* the stretches of shore, each from where the water is the open sea's depth in to its still-water line */
    const bb = body.bbox || { x0: 0, y0: 0, x1: 0, y1: 0 }, y0 = bb.y0, nb = Math.max(1, Math.round((bb.y1 - bb.y0) / SF.dy) + 1), dy = nb > 1 ? (bb.y1 - bb.y0) / (nb - 1) : 1;
    const depth = (x        , y        ) => { const inside = x >= bb.x0 && x <= bb.x1 && y >= bb.y0 && y <= bb.y1; return inside ? body.depthAt(x, y) : body.beyond && body.beyond(x, y) ? (body.depthBeyond ? body.depthBeyond(x, y) : hOpen) : -1; };
    const X0 = new Float32Array(nb), NX = new Int32Array(nb), DO = new Int32Array(nb), PO = new Int32Array(nb);
    const rows        = [];
    let nd = 0, np = 0;
    for (let b = 0; b < nb; b++) {
      const y = y0 + b * dy, xs = body.shoreline(y);
      let xd = xs - SF.dx;
      while (xd > xs - SF.far && !(depth(xd, y) >= hOpen)) xd -= SF.dx;
      const nx = Math.max(2, Math.round((xs + 2 - xd) / SF.dx) + 1);
      X0[b] = xd; NX[b] = nx; DO[b] = nd; PO[b] = np; nd += nx; np += nx * n;
      rows.push({ y, xd, nx });
    }
    const DEP = new Float32Array(nd), PSI = new Float32Array(np);
    for (let b = 0; b < nb; b++) {
      const { y, xd, nx } = rows[b];
      for (let q = 0; q < nx; q++) DEP[DO[b] + q] = Math.max(0, Math.min(hOpen, depth(xd + q * SF.dx, y)));
      for (let i = 0; i < n; i++) {
        const base = PO[b] + i * nx, kn0 = sea.KX[i];
        let acc = 0, prev = 0;
        for (let q = 0; q < nx; q++) {
          const h = DEP[DO[b] + q], jf = Math.min(nh - 1.001, Math.max(SF.hMin, h) / SF.hStep), j = jf | 0, f = jf - j;
          const kn = (KN[i * nh + j] * (1 - f) + KN[i * nh + j + 1] * f) - kn0;
          if (q > 0) acc += 0.5 * (prev + kn) * SF.dx;
          PSI[base + q] = acc; prev = kn;
        }
      }
    }
    return { n, hOpen, nh, KN, GG, TH, HS, y0, dy, nb, X0, NX, DO, PO, DEP, PSI, level: body.level };
  };
  /* where a place is in a sea's shore tables: the depth there (interpolated along and across the shore), and the wave's
     own reading at it (surfWave); Q.on false where the sea is its open self (deeper than the open sea's, or off the shore's
     length) */
  const QS      = { on: false, h: 0, b0: 0, b1: 0, wb: 0, ia: -1, fa: 0, ib: -1, fb: 0, j: 0, f: 0, F: 1, qb: 0, hs: 0, lim: 0 };
  function bandAt(S     , b        , x        , Q     , which        )         {
    const xi = (x - S.X0[b]) / SF.dx, nx = S.NX[b];
    if (!(xi > 0)) { if (which) { Q.ib = -1; Q.fb = 0; } else { Q.ia = -1; Q.fa = 0; } return S.hOpen; }
    const i = Math.min(nx - 2, xi | 0), f = Math.min(1, xi - i), D = S.DEP, o = S.DO[b];
    if (which) { Q.ib = i; Q.fb = f; } else { Q.ia = i; Q.fa = f; }
    return D[o + i] * (1 - f) + D[o + i + 1] * f;
  }
  function surfCtx(S     , x        , y        , Q     )      {
    Q.on = false;
    if (!S || !SF.on) return Q;
    let yb = (y - S.y0) / S.dy;
    if (yb < -0.5 || yb > S.nb - 0.5) return Q;
    yb = yb < 0 ? 0 : yb > S.nb - 1 ? S.nb - 1 : yb;
    const b0 = yb | 0, b1 = Math.min(S.nb - 1, b0 + 1), wb = yb - b0;
    const ha = bandAt(S, b0, x, Q, 0), hb = bandAt(S, b1, x, Q, 1), h = ha * (1 - wb) + hb * wb;
    if (!(h < S.hOpen - 1e-3)) return Q;
    Q.on = true; Q.b0 = b0; Q.b1 = b1; Q.wb = wb; Q.h = Math.max(SF.hMin, h);
    const jf = Math.min(S.nh - 1.001, Q.h / SF.hStep); Q.j = jf | 0; Q.f = jf - Q.j;
    /* the sea's height there as shoaled (before any of it breaks), and the share of its waves past McCowan's height */
    const hs = S.HS[Q.j] * (1 - Q.f) + S.HS[Q.j + 1] * Q.f;
    Q.F = 1; Q.hs = hs;
    const hr = hs / Math.SQRT2;
    Q.qb = hr > 0 ? DM.exp(-((SF.gamma * Q.h / hr) ** 2)) : 0;
    /* the height a wave is broken down to here: McCowan's where none of the sea has broken yet, a bore's stable height
       (Dally, Dean and Dalrymple 1985: 0.4 of the depth) where all of it has */
    Q.lim = (SF.gamma - (SF.gamma - SF.stable) * Q.qb) * Q.h;
    return Q;
  }
  /* one wave read at a place in the shore tables: its phase gathered on its way in (PSI), its k_n, its height's factor and
     tanh(k h) there; into WV */
  const WV = { psi: 0, kn: 0, g: 0, th: 1 };
  function surfWave(S     , Q     , i        )      {
    const n = S.n, P = S.PSI;
    let pa = 0, pb = 0;
    if (Q.ia >= 0) { const o = S.PO[Q.b0] + i * S.NX[Q.b0] + Q.ia; pa = P[o] * (1 - Q.fa) + P[o + 1] * Q.fa; }
    if (Q.ib >= 0) { const o = S.PO[Q.b1] + i * S.NX[Q.b1] + Q.ib; pb = P[o] * (1 - Q.fb) + P[o + 1] * Q.fb; }
    WV.psi = pa * (1 - Q.wb) + pb * Q.wb;
    const o = i * S.nh + Q.j, f = Q.f;
    WV.kn = S.KN[o] * (1 - f) + S.KN[o + 1] * f; WV.g = (S.GG[o] * (1 - f) + S.GG[o + 1] * f) * Q.F; WV.th = S.TH[o] * (1 - f) + S.TH[o + 1] * f;
    void n;
    return WV;
  }
  W.surfCtx = surfCtx; W.surfWave = surfWave;

  /* ---- the battle's sea ----------------------------------------------------------------------------------------------- */
  /* A water body's sea: the wind sea the battle's wind raises over the body's fetch in the time it has blown, and any
     swell the body or the settings bring. Made once per battle and kept on the body (the wind's mean is the battle's
     for its whole length). Its depth for the waves' speeds is the body's open-water depth (body.openDepth: the sea off
     a beach; Infinity, the ocean). */
  W.forBody = function (sim     , b     )      {
    if (!b || b.fetchKm == null && !b.swell) return null;
    const key = (sim.operationSeed | 0) + ':' + (b.id || '') + ':' + (sim.wind ? sim.wind.x.toFixed(3) + ',' + sim.wind.y.toFixed(3) : '0') + ':' + (b.fetchKm || 0) + ':' + (b.hours || '');
    if (b.waves && b.waves.key === key) return b.waves;
    const w = sim.wind || { x: 0, y: 0 }, U = Math.hypot(w.x || 0, w.y || 0);
    const parts        = [];
    if (b.fetchKm > 0 && U > 0.3) {
      const ws = W.windSea(U, b.fetchKm, b.hours != null ? b.hours : 12);
      parts.push({ kind: 'wind', Hs: ws.Hs, Tp: ws.Tp, gamma: ws.gamma, U, dir: DM.atan2(w.y || 0, w.x || 0), by: ws.by });
    }
    for (const s of b.swell || []) parts.push({ kind: 'swell', Hs: s.Hs, Tp: s.Tp, dir: s.dir || 0, s: s.s, gamma: s.gamma });
    let h = 0; const id = String(b.id || 'sea');
    for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
    const sea = W.make(parts, { depth: b.openDepth || Infinity, seed: (Math.imul(sim.operationSeed | 0, 0x9E3779B1) ^ h) >>> 0, U });
    sea.key = key; sea.body = b.id; sea.windDir = DM.atan2(w.y || 0, w.x || 0);
    b.waves = sea;
    return sea;
  };
  /* how much of the open sea a depth will carry where a sea has no shore tables (a lake, a pool): its significant height held
     to the surf's ratio of the depth (SF.cap: Thornton and Guza's 0.42 for the root mean square height); the hold is a share
     of every wave alike, so the sea over a shelf is the same sea, lower */
  W.holdAt = function (sea     , depth        )         {
    if (!sea || !(sea.Hs > 0)) return 0;
    const cap = SF.cap * Math.max(0, depth);
    if (cap >= sea.Hs) return 1;
    return Math.max(0, cap / sea.Hs);
  };

  /* ---- in the battle --------------------------------------------------------------------------------------------- */
  const SIM = root.CinderSim, Sx = SIM && SIM.Simulation, P = Sx && Sx.prototype, E = root.CinderEngine;
  /* the open sea's depth where a body gives none (EST: a shelf's) */
  const OPEN = 30;
  if (P) {
    /* Where the sea's surface is over (x, y) now: {z (m, the water's level and the waves), vz, vx, vy (the water's
       velocity there), sx, sy (its slope), j (its Jacobian: under nought, a crest breaking), depth (the still water's), body}.
       null where no sea with waves is. out is filled and returned when given. */
    P.seaSurfaceAt = function (           x        , y        , out      )      {
      const B = this.waterBodies; if (!B) return null;
      for (let i = 0; i < B.length; i++) {
        const b = B[i], sea = b.waves;
        if (!sea || !sea.n || b.kind !== 'sea') continue;
        const bb = b.bbox, inside = !bb || (x >= bb.x0 && x <= bb.x1 && y >= bb.y0 && y <= bb.y1);
        /* (Ship to shore) past its box a sea body may say how deep it is there (depthBeyond), or be openDepth deep */
        const d = inside ? b.depthAt(x, y) : b.beyond && b.beyond(x, y) ? (b.depthBeyond ? b.depthBeyond(x, y) : b.openDepth || OPEN) : -1;
        if (!(d > 0)) continue;
        const o = W.surface(sea, x, y, this.time, out, W.holdAt(sea, d));
        o.z += b.level; o.depth = d; o.body = b;
        return o;
      }
      return null;
    };
    /* The sea body over a place, and how much of its sea the depth there carries: {body, sea, hold, depth}, or null */
    const SB = { body: null       , sea: null       , hold: 0, depth: 0 };
    P.seaBodyAt = function (           x        , y        , out      )      {
      const B = this.waterBodies; if (!B) return null;
      for (let i = 0; i < B.length; i++) {
        const b = B[i];
        if (b.kind !== 'sea') continue;
        const bb = b.bbox, inside = !bb || (x >= bb.x0 && x <= bb.x1 && y >= bb.y0 && y <= bb.y1);
        /* (Ship to shore) past its box a sea body may say how deep it is there (depthBeyond), or be openDepth deep */
        const d = inside ? b.depthAt(x, y) : b.beyond && b.beyond(x, y) ? (b.depthBeyond ? b.depthBeyond(x, y) : b.openDepth || OPEN) : -1;
        if (!(d > 0)) continue;
        const o = out || SB;
        o.body = b; o.sea = b.waves && b.waves.n ? b.waves : null; o.hold = o.sea ? W.holdAt(o.sea, d) : 0; o.depth = d;
        return o;
      }
      return null;
    };
  }
  /* each water body that is a sea gets its waves at the battle's start, from the battle's wind; then they are kept (a sea
     changes over hours, and a battle's sea is the one it began with) */
  const wanting = (b     ) => b.kind === 'sea' && !b.waves && (b.fetchKm != null || !!b.swell);
  if (E && E.system) E.system({
    name: 'sea.waves', reads: ['water.bodies', 'weather.wind'], writes: ['water.waves'],
    when: (sim     ) => !!(sim.waterBodies && sim.waterBodies.some(wanting)),
    run(sim     ) { for (const b of sim.waterBodies) if (wanting(b)) W.forBody(sim, b); }
  });
  /* (Surf) a sea with a shore (body.shoreline) gets its shore tables once it has its waves, and again when its level has
     moved two centimetres (the tide), so the depths the waves read are the water's as it stands */
  const surfWanting = (b     ) => b.kind === 'sea' && b.waves && b.waves.n && b.shoreline && (!b.waves.surf || Math.abs((b.waves.surf.level || 0) - (b.level || 0)) > 0.02);
  if (E && E.system) E.system({
    name: 'sea.surf', reads: ['water.bodies', 'water.waves'], writes: ['water.surf'], after: ['sea.waves'],
    when: (sim     ) => !!(SF.on && sim.waterBodies && sim.waterBodies.some(surfWanting)),
    run(sim     ) {
      for (const b of sim.waterBodies) if (surfWanting(b)) {
        const v = b.waves.surf ? b.waves.surf.version || 0 : 0, S = W.surfTables(b.waves, b);
        if (S) S.version = v + 1;
        b.waves.surf = S;
      }
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
