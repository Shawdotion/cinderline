/* GENERATED from src/aurora.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* aurora.ts: the aurora, where the ionosphere's own oval puts it (Stars 7.326).

   ionosphere.ts already has the sun's weather and what it does to the air: the storms (Kp), the oval they push toward
   the equator (66.5 - 2 Kp degrees of magnetic latitude at magnetic midnight), the absorption under it that kills HF.
   This is the light of the same thing: the electrons that make the D layer under the oval also make the air glow.

   What is modelled, in the oval's own coordinates (magnetic latitude and longitude, the ionosphere's dipole):
   - three sheets (arcs) along the oval near its equatorward edge, curtains 3 to 7 km through, folded along their
     length and rayed, drifting slowly; and the dim even band of the diffuse aurora across the oval's width;
   - each sheet standing along the Earth's field, which leans toward the equator as it climbs (by the dip), so that
     from under it the rays run together at the magnetic zenith;
   - its light by height: oxygen's green line (557.7 nm) from a sharp foot near 100 km, fading over some 26 km above
     110; oxygen's red (630 nm) only high up, round 240 km, where the air is thin enough to let that slow line shine;
     nitrogen's violet at the foot;
   - how bright: seen from straight below, an arc of 2 x 10^(0.28 Kp) kilorayleighs (7 at Kp 2, the Milky Way's own
     brightness; 50 at Kp 5; some 660 at Kp 9, bright enough to read by), most in the hours before magnetic midnight,
     trebled for the minutes of a substorm (EST: the International Brightness Coefficient's classes laid along Kp).
     That figure is of a sheet a tenth of a degree through, seen up its whole height; the curtain has the same light
     through it in a fifth of the thickness (thin), so it is five times as bright up its own length, which is the
     corona seen at the magnetic zenith, and its rays stand apart when it is seen aslant;
   - a kilorayleigh of the green line is 1.93 x 10^-4 cd/m2 (10^10 / 4 pi photons a second a square metre a steradian,
     each of 3.56 x 10^-19 J, at 680 lumens a watt).

   The picture draws it from these numbers in the sky's shader (gl-world.ts skyAurora: the same sheets, the same
   constants; it takes each sheet where a line of sight crosses it, which is the same light and shows its rays);
   seen() here is that light summed in steps along one line of sight, its rays as their mean, for the sky card, the
   tests and the light it puts on the ground. What a storm does to radio is the ionosphere's and is not repeated here.

   Substorms are the world's own, by its clock: each 90 minutes holds one with a chance that grows with Kp, at a moment
   and of a strength fixed by that slot's number, the same for every place and every run. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  const PI = Math.PI, RAD = PI / 180, RE = 6371;
  const clamp = (v        , a        , b        )         => Math.max(a, Math.min(b, v));
  const model      = {
    on: true,
    kR: 1.927e-4,                 // a kilorayleigh of the green line, cd/m2
    arc0: 2, arcKp: 0.28,         // an arc seen from below: arc0 x 10^(arcKp Kp) kR (EST)
    band0: 0.4, bandKp: 0.15,     // the diffuse band the same way (EST)
    red0: 0.15, redStorm: 0.3,    // the red line's share of the green's light, and its growth a step of Kp above 5 (EST: a great storm's high red is as bright as its green and more, the type A aurora of the middle latitudes)
    violet0: 0.2, violetKp: 0.03,
    slot: 5400,                   // s: one substorm at most in each
    pole: [80.65, -72.68],        // the dipole's pole (ionosphere.ts)
    foot: 95, top: 360,           // km: the shell the light comes from
    thin: 5,                      // how many times thinner the curtain is than the sheet its light is reckoned through (the picture's shader has the same)
  };
  const IO = ()      => root.CinderIono;
  /* a number from 0 to 1 fixed by two whole numbers (whole-number arithmetic alone, the same on every machine) */
  const hsh = (a        , b        )         => { let x = (Math.imul(a | 0, 0x9E3779B1) ^ Math.imul(b | 0, 0x85EBCA6B)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2C1B3C6D) >>> 0; x ^= x >>> 12; x = Math.imul(x, 0x297A2D39) >>> 0; x ^= x >>> 15; return (x >>> 0) / 4294967296; };
  /* the substorm's swell at a world time for a Kp: 0, or up to 1 through its six minutes of growth and forty of fading */
  function swell(t        , kp        )         {
    let s = 0;
    for (let d = -1; d <= 0; d++) {
      const k = Math.floor(t / model.slot) + d;
      if (hsh(k, 7411) > clamp(0.12 + 0.11 * kp, 0, 0.95)) continue;
      const t0 = (k + 0.1 + 0.8 * hsh(k, 7412)) * model.slot, dt = t - t0, amp = 0.45 + 0.55 * hsh(k, 7413);
      if (dt < 0) continue;
      s = Math.max(s, amp * (dt < 360 ? dt / 360 : Math.exp(-(dt - 360) / 2400)));
    }
    return s;
  }
  /* toward the magnetic pole from a place: its compass bearing, degrees (the hemisphere's own pole) */
  function poleBearing(lat        , lon        , south         )         {
    const pl = (south ? -model.pole[0] : model.pole[0]) * RAD, po = (south ? model.pole[1] + 180 : model.pole[1]) * RAD, la = lat * RAD, dl = po - lon * RAD;
    return Math.atan2(Math.sin(dl) * Math.cos(pl), Math.cos(la) * Math.sin(pl) - Math.sin(la) * Math.cos(pl) * Math.cos(dl)) / RAD;
  }
  const gss = (x        , w        )         => Math.exp(-(x * x) / (w * w));
  const wrap12 = (h        )         => ((h + 12) % 24 + 24) % 24 - 12;
  /* The aurora over a place at a world time: whether any of it can stand above this horizon (on), and what the sky's
     shader needs: the place's magnetic latitude (taken toward its own pole), the oval's edges there, Kp, the swell, how
     bright an arc and the band are from below (kR), the red's and violet's shares, the field's lean (the cotangent of
     its dip), magnetic north in the battle's frame (x east, y south), the eye from the Earth's centre (km). */
  const LK      = { key: '', v: null };
  function look(lat        , lon        , t        , h = 0)      {
    const key = lat + '|' + lon + '|' + Math.floor(t);
    if (LK.key === key) return LK.v;
    const I = IO();
    let v      = { on: false };
    if (model.on && I && I.dAt && I.mag) {
      const d = I.dAt(lat, lon, t), mg = I.mag(lat, lon), south = d.mlat < 0, ml = Math.abs(d.mlat), kp = d.kp, ov = d.oval, sw = swell(t, kp);
      const reach = Math.acos(RE / (RE + model.top)) / RAD;
      const brg = poleBearing(lat, lon, south) * RAD, dip = Math.max(20, Math.abs(mg.dip));
      const night = 0.35 + 0.65 * gss(wrap12(d.mlt - 23), 4);
      v = {
        on: ml + reach > ov.eq - 1 && ml - reach < ov.pole + 1, mlat: ml, mlt: d.mlt, eq: ov.eq, pole: ov.pole, kp, swell: sw, south,
        arcKR: model.arc0 * Math.pow(10, model.arcKp * kp) * night, bandKR: model.band0 * Math.pow(10, model.bandKp * kp),
        red: model.red0 + model.redStorm * Math.max(0, kp - 5), violet: model.violet0 + model.violetKp * kp,
        lean: 1 / Math.tan(dip * RAD), north: [Math.sin(brg), -Math.cos(brg)], bearing: (brg / RAD + 360) % 360, eyeKm: RE + h / 1000, time: ((t % 86400) + 86400) % 86400,
      };
    }
    LK.key = key; LK.v = v;
    return v;
  }
  /* ---- the same sum the shader makes, along one line of sight ------------------------------------------------------------ */
  const fr = (x        )         => x - Math.floor(x);
  const aurN = (x        )         => { const i = Math.floor(x), f0 = x - i, f = f0 * f0 * (3 - 2 * f0), a = fr(Math.sin(i * 127.1) * 43758.5453), b = fr(Math.sin((i + 1) * 127.1) * 43758.5453); return a + (b - a) * f; };
  const sstep = (a        , b        , x        )         => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* The aurora's light along a line of sight el degrees up on the compass bearing az, from a look(): the green line's,
     the red's and the violet's, each in kilorayleighs, and their luminance together (cd/m2). Above the air: the
     picture and the card put the air's own extinction on it. */
  function seen(A     , el        , az        )                                                            {
    const out = { green: 0, red: 0, violet: 0, L: 0 };
    if (!A || !A.on || el <= 0.2) return out;
    const ce = Math.cos(el * RAD), d = [ce * Math.sin(az * RAD), -ce * Math.cos(az * RAD), Math.sin(el * RAD)];
    const R = A.eyeKm, b = R * d[2], r0 = RE + model.foot, r1 = RE + model.top;
    const sa = -b + Math.sqrt(Math.max(b * b + (r0 * r0 - R * R), 0)), sb = Math.min(-b + Math.sqrt(b * b + (r1 * r1 - R * R)), sa + 1300);
    const mn = A.north, me = [-mn[1], mn[0]], N = 28, ds = (sb - sa) / N, t = A.time, kp = A.kp;
    for (let i = 0; i < N; i++) {
      const s = sa + (i + 0.5) * ds, px = s * d[0], py = s * d[1], pz = R + s * d[2], rr = Math.hypot(px, py, pz), h = rr - RE;
      const la = A.mlat + Math.atan2(px * mn[0] + py * mn[1], pz) / RAD, lf = la + (h - 110) * A.lean / rr / RAD;
      if (lf < A.eq - 2 || lf > A.pole + 1.5) continue;
      const lo = Math.atan2(px * me[0] + py * me[1], pz) / RAD / Math.max(0.2, Math.cos(la * RAD));
      const dl = Math.abs(d[0] * mn[0] + d[1] * mn[1] + d[2] * A.lean) * ds / rr / RAD;
      let em = 0;
      for (let k = 0; k < 3; k++) {
        const l0 = A.eq + 0.3 + k * (0.8 + 0.1 * kp) + 0.35 * Math.sin(lo * 0.21 + t * 0.004 + k * 2.1) + 0.2 * (aurN(lo * 0.9 + t * 0.02 + k * 17) - 0.5) + 0.5 * A.swell * Math.sin(lo * 0.5 - t * 0.03 + k);
        /* (a curtain thinner than a step is summed a step wide and as much dimmer: at less than a step its samples'
           sum rose and fell as it passed between them) */
        const w0 = 0.07 + 0.04 * k, w = Math.max(w0 / model.thin, dl), x = (lf - l0) / w;
        em += Math.exp(-x * x) * (w0 / w) * 0.75 * (1 - 0.25 * k) * (0.4 + 0.6 * aurN(lo * 0.33 + t * 0.013 + k * 5));
      }
      const arcs = em * A.arcKR * (1 + 2 * A.swell), band = A.bandKR * sstep(A.eq - 1, A.eq + 0.5, lf) * (1 - sstep(A.pole - 1, A.pole + 1, lf));
      const gr = h < 110 ? Math.exp(-(110 - h) * (110 - h) / 50) : Math.exp(-(h - 110) / 26), rd = Math.exp(-(h - 240) * (h - 240) / 5000), vi = Math.exp(-(h - 98) * (h - 98) / 40);
      out.green += ds * (arcs + band) * gr / 33; out.red += ds * (0.6 * arcs + band) * A.red * rd / 125.3; out.violet += ds * (arcs + band) * A.violet * vi / 11.2;
    }
    out.L = model.kR * (out.green + 0.235 * out.red + 0.0157 * out.violet);
    return out;
  }
  /* The aurora's light on level ground at a place, lux, and its mean luminance over the sky (cd/m2): 48 lines of sight
     spread evenly over the dome, each weighted as it lights level ground; kept for the minute. */
  const LX = new Map             ();
  function light(lat        , lon        , t        )                                           {
    const key = lat.toFixed(2) + '|' + lon.toFixed(2) + '|' + Math.floor(t / 60);
    let r = LX.get(key);
    if (r) return r;
    const A = look(lat, lon, Math.floor(t / 60) * 60), N = 48;
    let s = 0, m = 0, pk = 0;
    if (A.on) for (let k = 0; k < N; k++) {
      const u = (k + 0.5) / N, L = seen(A, Math.asin(u) / RAD, (k * 137.50776405) % 360).L;
      s += L * u; m += L; if (L > pk) pk = L;
    }
    /* quantised, so the last figures of a sine do not reach the battle's light */
    r = { lux: Math.round(2 * PI * s / N * 1e7) / 1e7, L: m / N, peak: pk };
    if (LX.size > 64) LX.clear();
    LX.set(key, r);
    return r;
  }
  /* the lowest magnetic latitude from which the arcs' feet stand above the horizon at a Kp, at magnetic midnight: where
     a watcher first sees a glow low in the poleward sky */
  const seenFrom = (kp        )         => 66.5 - 2 * kp - Math.acos(RE / (RE + 110)) / RAD;
  const api = { model, look, seen, light, swell, poleBearing, seenFrom };
  root.CinderAurora = api;
  if (S) S.aurora = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
