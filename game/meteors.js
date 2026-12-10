/* GENERATED from src/meteors.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* meteors.ts: the meteors, as things that happen in the world's own air (Stars 7.326).

   A grain of a comet's dust meets the air at 11 to 72 km/s and is gone in half a second, a hundred kilometres up. What
   is seen of it is a streak; what it leaves is a column of free electrons a few metres wide and kilometres long, which
   for a second or so turns back radio waves no ionosphere would: the meteor-burst path of the low VHF.

   Each meteor here is an event of the world, not of a watcher: it begins over a place (latitude, longitude, height) at
   a world time, runs along a line from its radiant and ends. Two men a street apart see the same one; a man two hundred
   kilometres off sees it low in his sky and fainter; a radio path has it or has not by where it lay. They are found by
   number alone (whole-number arithmetic on the square of the Earth, the slot of time and the stream), so every run and
   every machine has the same meteors and nothing is kept between steps: this is a law of the world's clock, like the
   aurora's substorms, and has no step of its own on the engine.

   What is modelled:
   - the streams: thirteen showers (the sun's longitude at their greatest, the radiant there and its drift, the speed,
     the zenithal hourly rate, how steeply the fainter outnumber the brighter, how fast the rate falls either side) and
     the six places the sporadic meteors come from, fixed to the sun's own direction (toward the Earth's way and to
     either side of the sun and of the point against it). The dawn's many and the evening's few are those places' own
     heights, not a table of hours;
   - how many: the rate a watcher counts under a clear dark sky with the radiant overhead is the stream's ZHR; the
     number through a square kilometre of sky face-on to the radiant in an hour, to magnitude 6.5, is
     ZHR (13.1 r - 16.5) (r - 1.3)^0.748 / 37200 (Koschack and Rendtel), and r times fewer for each magnitude brighter;
   - one meteor: its magnitude as it would be seen from 100 km, by that law of numbers; where it begins (higher the
     faster: 95 km and 0.3 km for each km/s over 30); how far down it burns (10 km and 2.5 for each magnitude brighter
     than 5); its light along the way (rising to two thirds of the way and falling); its colour by its speed;
   - the trail: 10^((40 - M) / 2.5) electrons a metre at its brightest (McKinley), along the way as its light is, spread
     at first over a radius that grows with height and then by diffusion. Between two stations it is a mirror only at
     the one point of its length (if it has one) where it lies square to the line that halves the angle between them;
     a thin (underdense) trail turns the wave by every electron in step, as q^2, and fades in
     lambda^2 sec^2(phi) / (32 pi^2 D) (Eshleman); a thick (overdense) one turns it like a wire, as q^(1/2), until
     diffusion has thinned its middle (Hines and Forsyth). The lesser of the two laws is the trail's. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  const PI = Math.PI, RAD = PI / 180, RE = 6371, KMD = 111.19;
  const clamp = (v        , a        , b        )         => Math.max(a, Math.min(b, v));
  const model      = {
    on: true,
    slot: 20,                 // s: the world's time is cut in slots of this, the Earth in squares of a degree by a degree and a half
    cellLon: 1.5,
    magMax: 6.5,              // the faintest the world keeps, as seen from 100 km
    range: 350,               // km: how far off a watcher's meteors are looked for
    re: 2.8179e-15,           // m: the electron's radius
    vEsc: 11.1,               // km/s: the speed the Earth's pull alone gives what falls to a hundred kilometres up
    hold: 30,                 // s: the longest a thick trail stays a mirror, before the high winds bend it out of true (EST)
    least: 0.5,               // degrees: the lowest a trail stands over a station's horizon and still serves it
  };
  const ST = ()      => root.CinderStars, AT = ()      => root.CinderAtlasTime;
  /* name, the sun's longitude at the greatest (J2000), radiant RA and Dec there and their drift a degree of the sun's
     longitude, km/s, ZHR, r, the fall before and after (powers of ten a degree) */
  const SHOWERS        = [
    ['Quadrantids', 283.15, 230.1, 48.5, 0.4, -0.2, 41, 110, 2.1, 2.5, 2.5],
    ['Lyrids', 32.32, 271.4, 33.6, 1.1, 0, 49, 18, 2.1, 0.22, 0.22],
    ['Eta Aquariids', 45.5, 338, -1, 0.9, 0.4, 66, 50, 2.4, 0.08, 0.08],
    ['Arietids', 76.6, 44, 24, 0.7, 0.2, 39, 30, 2.8, 0.1, 0.1],          /* a stream of the day: up with the sun, heard and not seen */
    ['Delta Aquariids', 127, 340, -16, 0.7, 0.2, 41, 25, 2.5, 0.09, 0.09],
    ['Alpha Capricornids', 127, 307, -10, 0.6, 0.3, 23, 5, 2.5, 0.04, 0.04],
    ['Perseids', 140, 48.2, 58.1, 1.4, 0.2, 59, 100, 2.2, 0.12, 0.2],
    ['Draconids', 195.4, 262, 54, 0, 0, 20, 5, 2.6, 3, 3],
    ['Orionids', 208, 95, 16, 0.7, 0.1, 66, 20, 2.5, 0.12, 0.12],
    ['Taurids', 225, 55, 18, 0.8, 0.2, 28, 7, 2.3, 0.026, 0.026],
    ['Leonids', 235.27, 152, 22, 0.7, -0.4, 71, 15, 2.5, 0.55, 0.55],
    ['Geminids', 262.2, 112, 33, 1, -0.1, 35, 150, 2.6, 0.33, 0.7],
    ['Ursids', 270.7, 217, 76, 0, 0, 33, 10, 3, 0.9, 0.9],
  ];
  /* the sporadic meteors' six places: name, ecliptic longitude from the sun's, latitude, km/s, ZHR, r */
  const SPORADIC        = [
    ['antihelion', 198, 0, 30, 4, 3], ['helion', 342, 0, 30, 4, 3],
    ['north apex', 270, 15, 57, 5, 2.95], ['south apex', 270, -15, 57, 5, 2.95],
    ['north toroidal', 270, 58, 36, 2, 3], ['south toroidal', 270, -58, 36, 2, 3],
  ];
  const EPS = 23.4393 * RAD;
  /* the sun's longitude on J2000's ecliptic at a world time, degrees (the clock's is of date: 1.397 degrees a century on) */
  function sunLon(t        )         {
    const A = AT(), s = A && A.sunEcl ? A.sunEcl(t) : null, yr = ST() && ST().yearOf ? ST().yearOf(t) : 2027;
    const l = s ? s.lon : ((t / 86400 / 365.2422) % 1) * 360;
    return ((l - 1.397 * (yr - 2000) / 100) % 360 + 360) % 360;
  }
  const wrap180 = (d        )         => ((d + 180) % 360 + 360) % 360 - 180;
  const eq = (ra        , dec        )           => [Math.cos(dec * RAD) * Math.cos(ra * RAD), Math.cos(dec * RAD) * Math.sin(ra * RAD), Math.sin(dec * RAD)];
  /* the streams awake at a world time: each {name, dir (to its radiant, J2000), v, zhr, r, q65 (meteors a km2 an hour
     to magnitude 6.5 through a face square to the radiant), bv (its colour), shower} */
  let SRC      = { k: NaN, v: [] };
  function sources(t        )        {
    const k = Math.floor(t / 600);
    if (SRC.k === k) return SRC.v;
    const ls = sunLon(k * 600 + 300), out        = [];
    const add = (name        , dir          , v        , zhr        , r        , shower         )       => {
      const vg = Math.sqrt(Math.max(1, v * v - model.vEsc * model.vEsc));
      out.push({ name, dir, v, zhr, r, q65: zhr * (13.1 * r - 16.5) * Math.pow(r - 1.3, 0.748) / 37200, bv: clamp(1.25 - v / 60, 0, 1.1), shower, i: out.length, k: (v - vg) / (v + vg) });
    };
    for (const s of SHOWERS) {
      const d = wrap180(ls - s[1]), zhr = s[7] * Math.pow(10, -(d < 0 ? s[9] : s[10]) * Math.abs(d));
      if (zhr >= 0.3) add(s[0], eq(s[2] + s[4] * d, s[3] + s[5] * d), s[6], zhr, s[8], true);
    }
    for (const s of SPORADIC) {
      const l = (ls + s[1]) * RAD, b = s[2] * RAD;
      add(s[0], [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l) * Math.cos(EPS) - Math.sin(b) * Math.sin(EPS), Math.cos(b) * Math.sin(l) * Math.sin(EPS) + Math.sin(b) * Math.cos(EPS)], s[3], s[4], s[5], false);
    }
    SRC = { k, v: out };
    return out;
  }
  /* A stream's radiant over a place, east, north and up, as its meteors come there: lifted toward the zenith by the
     Earth's pull on them, the more the slower (dz = 2 atan(k tan(z / 2)), k = (v - vg) / (v + vg), vg the speed they
     had before the Earth drew them in). M is the star frame's turn for the place and time. */
  const RV = [0, 0, 0];
  function radiant(M                   , s     )           {
    const d = s.dir;
    let e = M[0] * d[0] + M[1] * d[1] + M[2] * d[2], n = M[3] * d[0] + M[4] * d[1] + M[5] * d[2], u = M[6] * d[0] + M[7] * d[1] + M[8] * d[2];
    const z = Math.acos(clamp(u, -1, 1)), z2 = z - 2 * Math.atan(s.k * Math.tan(z / 2)), hl = Math.hypot(e, n);
    if (hl > 1e-9) { const f = Math.sin(z2) / hl; e *= f; n *= f; u = Math.cos(z2); }
    RV[0] = e; RV[1] = n; RV[2] = u;
    return RV;
  }
  /* numbers from whole numbers: the same on every machine */
  const mix = (a        , b        )         => { let x = (Math.imul(a | 0, 0x9E3779B1) ^ Math.imul(b | 0, 0x85EBCA6B)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2C1B3C6D) >>> 0; x ^= x >>> 12; x = Math.imul(x, 0x297A2D39) >>> 0; x ^= x >>> 15; return x >>> 0; };
  const u01 = (h        , n        )         => (mix(h, n) + 0.5) / 4294967296;
  /* how many of a mean number, from one number between 0 and 1 (Poisson's law, summed up to it) */
  function count(mu        , u        )         {
    let p = Math.exp(-mu), c = p, n = 0;
    while (u > c && n < 40) { n++; p *= mu / n; c += p; }
    return n;
  }
  /* The meteors that begin over one square of the Earth in one slot of time: each {name, src, lat, lon, hb (km), v (its
     way, east-north-up there), len (km), speed (km/s), dur (s), t0, M (seen from 100 km at its brightest), bv, q
     (electrons a metre), el (its radiant's height there)}. */
  const CELLS = new Map               ();
  function cell(k        , ci        , cj        )        {
    const key = k + '|' + ci + '|' + cj;
    let L = CELLS.get(key);
    if (L) return L;
    L = [];
    const S0 = ST();
    if (model.on && S0 && S0.frame) {
      const t = (k + 0.5) * model.slot, lat = ci + 0.5, lon = (cj + 0.5) * model.cellLon, M = S0.frame(lat, lon, t, 0).M;
      const area = KMD * KMD * model.cellLon * Math.cos(lat * RAD), h0 = mix(mix(ci, cj), k);
      for (const s of sources(t)) {
        const rv = radiant(M, s), e = rv[0], n = rv[1], u = rv[2];
        if (u <= 0.02) continue;                     /* its radiant is down: none of it meets the air here */
        const mu = s.q65 * Math.pow(s.r, model.magMax - 6.5) * area * u * model.slot / 3600, hs = mix(h0, 7919 + s.i * 31 + (s.shower ? 0 : 1000));
        const N = count(mu, u01(hs, 0));
        for (let j = 0; j < N; j++) {
          const hj = mix(hs, j + 1), Mg = Math.max(-12, model.magMax + Math.log(u01(hj, 4)) / Math.log(s.r));
          const dh = clamp(10 + 2.5 * (5 - Mg), 8, 45), len = Math.min(160, dh / Math.max(u, 0.12));
          L.push({ name: s.name, src: s.i, shower: s.shower, lat: ci + u01(hj, 1), lon: (cj + u01(hj, 2)) * model.cellLon, hb: 95 + 0.3 * (s.v - 30) + 4 * (u01(hj, 5) - 0.5),
            v: [-e, -n, -u], len, speed: s.v, dur: len / s.v, t0: (k + u01(hj, 3)) * model.slot, M: Mg, bv: s.bv, q: Math.pow(10, (40 - Mg) / 2.5), el: Math.asin(u) / RAD, id: hj });
        }
      }
    }
    if (CELLS.size > 900) CELLS.clear();
    CELLS.set(key, L);
    return L;
  }
  /* a meteor's light along its way, of its greatest: rising to two thirds of the way and falling */
  const curve = (x        )         => x <= 0 || x >= 1 ? 0 : 6.75 * x * x * (1 - x);
  /* where a meteor's head is at a world time: {lat, lon, h (km), x (how far along, 0 to 1)} */
  function at(m     , t        )                                                     {
    const x = clamp((t - m.t0) / m.dur, 0, 1), a = x * m.len;
    return { lat: m.lat + m.v[1] * a / KMD, lon: m.lon + m.v[0] * a / (KMD * Math.cos(m.lat * RAD)), h: m.hb + m.v[2] * a, x };
  }
  /* A meteor as a watcher has it at a world time: its height and bearing in his sky (degrees), how far off (km), how
     bright (magnitude above the air: the air's own dimming is the picture's), how far along. */
  function seen(m     , lat        , lon        , hKm        , t        )                                                                           {
    const p = at(m, t), dN = (p.lat - lat) * KMD, dE = (p.lon - lon) * KMD * Math.cos((p.lat + lat) / 2 * RAD), g = Math.hypot(dN, dE), psi = g / RE;
    const up = (RE + p.h) * Math.cos(psi) - (RE + hKm), hor = (RE + p.h) * Math.sin(psi), d = Math.hypot(up, hor), f = curve(p.x);
    return { el: Math.atan2(up, hor) / RAD, az: (Math.atan2(dE, dN) / RAD + 360) % 360, d, mag: m.M + 5 * Math.log10(Math.max(d, 1) / 100) - 2.5 * Math.log10(Math.max(f, 1e-4)), x: p.x, h: p.h };
  }
  /* every meteor of the squares within a range of a place, in the slots that touch a span of time */
  function each(lat        , lon        , t0        , t1        , range        , f                  )       {
    const dl = range / KMD, dn = dl / Math.max(0.2, Math.cos(lat * RAD)) / model.cellLon;
    const i0 = Math.floor(lat - dl), i1 = Math.floor(lat + dl), j0 = Math.floor(lon / model.cellLon - dn), j1 = Math.floor(lon / model.cellLon + dn);
    for (let k = Math.floor(t0 / model.slot); k <= Math.floor(t1 / model.slot); k++) for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const m of cell(k, i, j)) f(m);
  }
  /* the meteors alight at a world time near a place (and those that went out within `tail` seconds before it) */
  function near(lat        , lon        , t        , tail = 0, range = model.range)        {
    const out        = [];
    each(lat, lon, t - 6 - tail, t, range, (m) => { if (t >= m.t0 && t <= m.t0 + m.dur + tail) out.push(m); });
    return out;
  }
  /* the next meteor a watcher at a place would see as bright as a magnitude and at least so high, within a span: {m,
     t (its brightest moment), el, az, mag}; null if none */
  function next(lat        , lon        , t        , mag = 0, span = 3600, hKm = 0, minEl = 8)      {
    let best      = null;
    for (let k = Math.floor(t / model.slot); k <= Math.floor((t + span) / model.slot) && !best; k++) {
      each(lat, lon, k * model.slot, k * model.slot, model.range, (m) => {
        const tp = m.t0 + m.dur * 2 / 3;
        if (tp < t || tp > t + span) return;
        const s = seen(m, lat, lon, hKm, tp);
        if (s.el > minEl && s.mag <= mag && (!best || tp < best.t)) best = { m, t: tp, el: s.el, az: s.az, mag: s.mag };
      });
    }
    return best;
  }
  /* how many an hour a watcher at a place would count at a world time, his faintest star of magnitude lm: every stream's
     ZHR by the sine of its radiant's height and r^(lm - 6.5); and each stream's share */
  function rate(lat        , lon        , t        , lm = 6.5)                               {
    const S0 = ST(), list        = [];
    let all = 0;
    if (!S0 || !S0.frame) return { all, list };
    const M = S0.frame(lat, lon, t, 0).M;
    for (const s of sources(t)) {
      const rv = radiant(M, s), u = rv[2], hr = u > 0 ? s.zhr * u * Math.pow(s.r, lm - 6.5) : 0;
      list.push({ name: s.name, shower: s.shower, zhr: s.zhr, el: Math.asin(clamp(u, -1, 1)) / RAD, az: (Math.atan2(rv[0], rv[1]) / RAD + 360) % 360, hr });
      all += hr;
    }
    return { all, list };
  }

  /* ---- the trail, to radio -------------------------------------------------------------------------------------------- */
  /* the trail's first radius (m) and how fast it spreads (m2/s) at a height (km): both grow as the air thins */
  const r0At = (h        )         => Math.pow(10, 0.075 * h - 7.2), dAt = (h        )         => Math.pow(10, 0.067 * h - 5.6);
  /* The echo off a trail between two stations, for a watt sent from an aerial of gain one into an aerial of gain one:
     {gain (received over sent, a ratio), tau (s: a thin trail's echo falls by e in this), over (the trail is thick),
     last (s a thick trail holds before it falls)}. q electrons a metre where the trail mirrors; f MHz; r1, r2 km from
     each station to that point; phi half the angle the wave turns through there, rad; h its height, km; cb2 the
     squared cosine of the angle between the trail and the plane the wave travels in (a trail lying in that plane sends
     sec^2(phi) the more: more of its length is in step).
       thin:   lambda^3 q^2 re^2 / (16 pi^2 R1 R2 (R1 + R2) (1 - cb2 sin^2(phi))), less by what its first width undoes
       thick:  lambda^2 / (32 pi^2 R1 R2 (R1 + R2) (1 - cb2 sin^2(phi))) * (re q lambda^2 sec^2(phi) / (pi^2 e))^(1/2)
     (the wave's own polarisation is taken as square to the turn: its sin^2 is one) */
  function echo(q        , f        , r1        , r2        , phi        , h = 95, cb2 = 0)                                                             {
    const lam = 299.792458 / f, c2 = Math.max(1e-4, Math.cos(phi) * Math.cos(phi)), s2 = 1 / c2, R1 = r1 * 1000, R2 = r2 * 1000, D = dAt(h), r0 = r0At(h);
    const geo = 1 / (R1 * R2 * (R1 + R2) * Math.max(c2, 1 - cb2 * (1 - c2)));
    const thin = lam * lam * lam * q * q * model.re * model.re * geo / (16 * PI * PI) * Math.exp(-8 * PI * PI * r0 * r0 / (lam * lam * s2));
    const thick = lam * lam * geo / (32 * PI * PI) * Math.sqrt(model.re * q * lam * lam * s2 / (PI * PI * Math.E));
    const over = thick < thin;
    return { gain: over ? thick : thin, tau: lam * lam * s2 / (32 * PI * PI * D), over, last: over ? Math.min(model.hold, model.re * q * lam * lam * s2 / (4 * PI * PI * D)) : 0 };
  }
  /* The meteor-burst path between two places at a world time on a frequency: the strongest echo there now, or null.
     {gain (ratio, aerials of gain one), db, m (the meteor), age (s since the trail was laid at its mirror point), over,
     tau, last, phi, el1, el2 (the trail's height over each station's horizon, rad), d1, d2 (km), h (km)}.
     Worked flat about the path's middle with the Earth's curve taken off every height (good to a kilometre or two
     over these spans). */
  const BUR      = { key: '', v: null };
  const sub = (a          , b          )           => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a          , b          )         => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function burst(lat1        , lon1        , lat2        , lon2        , f        , t        )      {
    const la = (lat1 + lat2) / 2, lo = (lon1 + lon2) / 2, cl = Math.cos(la * RAD);
    const ax = (lon1 - lo) * KMD * cl, ay = (lat1 - la) * KMD, half = Math.hypot(ax, ay);
    /* (nearer than this the ends have the ground's own ways; farther, no trail stands over both horizons) */
    if (!model.on || !(half > 60 && half < 1150)) return null;
    const key = lat1.toFixed(3) + '|' + lon1.toFixed(3) + '|' + lat2.toFixed(3) + '|' + lon2.toFixed(3) + '|' + f.toFixed(1) + '|' + Math.floor(t * 10);
    if (BUR.key === key) return BUR.v;
    let best      = null;
    {
      const loc = (p                                         )           => { const x = (p.lon - lo) * KMD * cl, y = (p.lat - la) * KMD; return [x, y, p.h - (x * x + y * y) / (2 * RE)]; };
      const A = [ax, ay, -half * half / (2 * RE)], B = [-ax, -ay, A[2]];
      /* a station's own up, the frame's tilted by where it stands */
      const upA = [ax / RE, ay / RE, 1], upB = [-ax / RE, -ay / RE, 1], sinLeast = Math.sin(model.least * RAD);
      each(la, lo, t - model.hold - 2, t, 250, (m) => {
        if (t < m.t0) return;
        const P0 = loc(at(m, m.t0 + 0.05 * m.dur)), P1 = loc(at(m, m.t0 + 0.98 * m.dur)), dv = sub(P1, P0), L = Math.hypot(dv[0], dv[1], dv[2]) || 1, v = [dv[0] / L, dv[1] / L, dv[2] / L];
        /* how far from square the trail lies at a point of its length: it falls steadily along it, so the trail has a
           mirror point only if it is over at one end and under at the other */
        const g = (s        )         => { const P = [P0[0] + dv[0] * s, P0[1] + dv[1] * s, P0[2] + dv[2] * s], a = sub(A, P), b = sub(B, P); return dot(v, a) / Math.hypot(a[0], a[1], a[2]) + dot(v, b) / Math.hypot(b[0], b[1], b[2]); };
        const g0 = g(0), g1 = g(1);
        if (!(g0 >= 0 && g1 <= 0) || g0 === g1) return;
        let s = g0 / (g0 - g1); const gs = g(s);
        s = gs > 0 ? s + (1 - s) * gs / (gs - g1) : s * g0 / (g0 - gs);
        const x = 0.05 + 0.93 * clamp(s, 0, 1), age = t - (m.t0 + x * m.dur);
        if (age < 0) return;
        const P = [P0[0] + dv[0] * s, P0[1] + dv[1] * s, P0[2] + dv[2] * s], a = sub(A, P), b = sub(B, P), ra = Math.hypot(a[0], a[1], a[2]), rb = Math.hypot(b[0], b[1], b[2]);
        const s1 = -dot(a, upA) / (ra * Math.hypot(upA[0], upA[1], 1)), s2 = -dot(b, upB) / (rb * Math.hypot(upB[0], upB[1], 1));
        if (s1 < sinLeast || s2 < sinLeast) return;
        const ah = [a[0] / ra, a[1] / ra, a[2] / ra], bh = [b[0] / rb, b[1] / rb, b[2] / rb], n = [ah[0] + bh[0], ah[1] + bh[1], ah[2] + bh[2]], w = sub(bh, ah), wl = Math.hypot(w[0], w[1], w[2]);
        const phi = Math.acos(clamp(Math.hypot(n[0], n[1], n[2]) / 2, 0, 1)), cb = wl > 1e-9 ? dot(v, w) / wl : 0;
        const h = P[2] + (P[0] * P[0] + P[1] * P[1]) / (2 * RE), e = echo(m.q * curve(x), f, ra, rb, phi, h, cb * cb);
        const now = age < e.last ? e.gain : e.gain * Math.exp(-(age - e.last) / e.tau);
        if (now > 0 && (!best || now > best.gain)) best = { gain: now, db: 10 * Math.log10(now), m, age, over: e.over, tau: e.tau, last: e.last, phi, el1: Math.asin(clamp(s1, -1, 1)), el2: Math.asin(clamp(s2, -1, 1)), d1: ra, d2: rb, h };
      });
    }
    BUR.key = key; BUR.v = best;
    return best;
  }
  const lineDensity = (M        )         => Math.pow(10, (40 - M) / 2.5);
  const api = { model, SHOWERS, SPORADIC, sunLon, sources, radiant, cell, at, seen, near, next, rate, curve, echo, burst, lineDensity, r0At, dAt };
  root.CinderMeteors = api;
  if (S) S.meteors = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
