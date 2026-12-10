/* GENERATED from src/gnss-receiver.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gnss-receiver.ts (The receiver 7.163): a satellite navigation receiver, one model for every one the world has: the 172's GNS
   430 first, a soldier's handset, a vehicle's set, a monitor station after it. It knows only what a receiver knows: the
   signals its antenna hears (radio.ts spaceLink: the battle's ground, the airframe round the antenna, the noise), the
   navigation message it has read off them (gps-control.ts: the broadcast ephemeris, clocks and ionosphere), and its own
   clock. From them it measures and solves, and its errors are the world's differences, never a die laid on a true answer.

     ITS CLOCK     A temperature-compensated crystal: some parts in ten million fast or slow (drawn from its owner, EST
                   +-0.5 ppm) and wandering (a random walk of frequency, EST 1e-9 a second); a millisecond's jump when it
                   strays past one (as receivers steer themselves). The fix solves its bias every second, so its error
                   never reaches the position.
     ITS CHANNELS  Twelve (the 430's). A channel searches for a satellite over code phase and Doppler: with an almanac, its
                   position and the time the satellite's Doppler is known to the receiver's own drift (EST: two 500 Hz bins);
                   without (a cold start) the whole +-10 kHz (forty bins) for every code in turn, as it can only guess which
                   are up. A search's dwell grows as the signal weakens (EST: half a second a bin at 40 dB-Hz and more,
                   ten times longer each 10 dB under, nothing found under 33). A found satellite is tracked while the
                   loops hold (EST: 28 dB-Hz at the correlator) and lost below; under the wing or behind a hill it goes.
                   The correlator reads 2 dB under the antenna (its quantising and filtering, EST).
     THE MESSAGE   A tracked satellite's message is read as it is sent (LNAV, 50 bits a second, 300-bit subframes every six
                   seconds): each subframe is read whole if none of its bits is wrong, the bit error rate that of BPSK at the
                   signal's Eb/N0 = C/N0 - 17 dB (50 bits a second), drawn per subframe as the bits' own noise. The
                   ephemeris wants subframes 1, 2 and 3 of one issue; the ionosphere's coefficients come on page 18 of
                   subframe 4 every 12.5 minutes, the almanac in all 25 pages.
     ITS RANGES    A pseudorange is the flight time by its own clock: the geometric range (light time, the Earth turning
                   under the flight), plus the receiver's clock less the satellite's (the satellite's truth: its oscillator
                   and its relativity, gps-control.ts), plus the ionosphere's and the air's delays along that line (the
                   world's own: ionosphere.ts slantTec, radio.ts airDelay), plus the code loop's noise: sigma = lambda_c
                   sqrt(B_L d / (2 C/N0)) for a half-chip correlator in a 0.5 Hz loop (Kaplan's, as recalled), smoothed by
                   the carrier a hundred seconds (EST: a fifth of it). Its Doppler is the range rate and the clock's drift,
                   with the carrier loop's few cm/s.
     THE FIX       What the receiver can correct it does, from the message alone: the satellite's clock (af0, af1, af2, the
                   relativistic term, TGD), its position by the ICD's algorithm at the time the signal left, the Earth's
                   turn in the flight, the ionosphere by Klobuchar's model (once page 18 is read), the air by a standard
                   model (2.3 m at the zenith thinning with height, the MOPS mapping). Then weighted least squares for x, y, z
                   and its clock, from four satellites (three with the altitude held, 2D), its DOPs from the geometry, its
                   velocity from the Dopplers. RAIM with five or more: the residuals' sum of squares against a chi-square
                   threshold (a false alert in 1e5), and its horizontal protection level by the largest slope.

     CinderGNSS.receiver(opts)          a new receiver {kind, seed, channels}
     CinderGNSS.step(rcv, ctx, t)       one second of it: ctx {site, bore, vel, end, sim, place, hAsl}
     CinderGNSS.solve(meas, guess)      the least squares fix
     CinderGNSS.model                    the switch (S.gnssModel) and its figures */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const Sim = root.CinderSim, S = Sim ? Sim.Simulation : null;
  const OR = ()      => root.CinderOrbits, X = ()      => root.CinderGPSControl, SA = ()      => root.CinderSats, IO = ()      => root.CinderIono;
  const RD = ()      => (S && S.radio) || root.CinderRadio;
  const PI = Math.PI, RAD = PI / 180, C = 299792458, OMEGA_E = 7.2921151467e-5, L1 = 1575.42e6, LC = C / 1.023e6;
  const model      = S ? (S.gnssModel || (S.gnssModel = {})) : {};
  if (model.on === undefined) model.on = true;
  Object.assign(model, Object.assign({ every: 1, channels: 12, track: 28, reacq: 31, acq: 33, impl: 2.0, mask: 5 * RAD, ionoEvery: 20,
    /* (Stars 7.326) scint: the F layer's irregularities on each line; phaseDb: what a radian of the phase's wander costs
       the carrier loop of its margin (EST) */
    scint: true, phaseDb: 6 }, model));
  const hash = (n        , k        , j        )         => { let h = Math.imul(n | 0, 374761393) ^ Math.imul(k | 0, 668265263) ^ Math.imul(j | 0, 1274126177) ^ 0x7a3c19; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) + 0.5) / 4294967296; };
  const gauss = (n        , k        , j        )         => Math.sqrt(-2 * DM.ln(hash(n, k, j))) * DM.cos(2 * PI * hash(n, k, j + 7919));
  /* the complementary error function (Abramowitz and Stegun 7.1.26), for the bits' error rate */
  const erfc = (x        )         => { const t = 1 / (1 + 0.3275911 * x); return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * DM.exp(-x * x); };

  function receiver(opts     )      {
    const seed = opts.seed | 0;
    return { kind: opts.kind || 'GNSS', seed, n: opts.channels || model.channels, on: false, ch: new Map             (), tried: new Set        (),
      clk: { b: (hash(seed, 1, 1) - 0.5) * 1e-3, d: (hash(seed, 1, 2) - 0.5) * 1e-6, t: null                  },
      almanac: !!opts.almanac, iono: null       , last: opts.last || null, fix: { mode: 'none', n: 0 }, start: null                 , first: null                 , epoch: 0, log: []          };
  }

  /* ---- one second of a receiver ---------------------------------------------------------------------------------- */
  function step(r     , ctx     , t        )       {
    const O = OR(), Xc = X(), Sa = SA(), R = RD(), I = IO();
    if (!O || !Xc || !Sa || !R) return;
    r.epoch++;
    if (r.start == null) r.start = t;
    /* its clock: the drift's random walk, the bias it piles up, a millisecond's jump when it strays */
    const dtc = r.clk.t == null ? 0 : t - r.clk.t; r.clk.t = t;
    r.clk.d += 1e-9 * Math.sqrt(Math.max(dtc, 0)) * gauss(r.seed, r.epoch, 3);
    r.clk.b += r.clk.d * dtc;
    if (Math.abs(r.clk.b) > 1e-3) r.clk.b -= Math.sign(r.clk.b) * 1e-3;
    const g = O.gps(t);
    /* what is up, and how each sounds at this antenna */
    const sky = new Map             ();
    for (const e of Sa.inOrbit(t)) {
      if (e.sat.sys !== 'gps' || !(e.status === 'healthy' || e.status === 'testing')) continue;
      const lk = O.look(ctx.site, e.st.re, e.st.ve); if (lk.el < -5 * RAD) continue;
      const L = R.spaceLink({ id: e.sat.id, re: e.st.re, ve: e.st.ve, W: e.sat.W, gain: e.sat.gain, f: e.sat.f }, ctx.end, { sim: ctx.sim, t, bore: ctx.bore, site: ctx.site });
      if (!L.visible) continue;
      /* (Stars 7.326) the F layer's irregularities on this line (ionosphere.ts scint): the fade this second off its
         signal, and the phase's wander against what its carrier loop can hold. The world's own, so two receivers side
         by side lose the same satellite in the same second. */
      const sc = I && I.scint && model.scint !== false && lk.el > 0 && ctx.lat != null ? I.scint(ctx.lat, ctx.lon, t, lk.el, lk.az, e.sat.index) : null;
      sky.set(e.sat.index, { sat: e.sat, st: e.st, lk, cn0: L.cn0 - model.impl + (sc ? sc.fade : 0), need: model.track + (sc ? model.phaseDb * sc.sigPhi : 0), s4: sc ? sc.s4 : 0, healthy: e.status === 'healthy' && !Xc.adjusting(e.sat, t) });
    }
    /* the channels: hold what the loops can hold, lose the rest */
    for (const [k, c] of r.ch) {
      const s = sky.get(k);
      c.cn0 = s ? s.cn0 : -99;
      if (c.state === 'track' && !(c.cn0 >= (s ? s.need : model.track))) { r.log.push(s && s.s4 > 0.2 ? { t, lost: c.id, cn0: +c.cn0.toFixed(1), s4: +s.s4.toFixed(2) } : { t, lost: c.id, cn0: +c.cn0.toFixed(1) }); r.ch.delete(k); r.tried.delete(k); }
      else if (c.state === 'search' && t >= c.until) {
        if (s && s.cn0 >= (c.again ? model.reacq : model.acq)) { c.state = 'track'; c.since = t; c.sf = [false, false, false]; c.iode = -1; c.eph = null; r.log.push({ t, acquired: c.id, cn0: +c.cn0.toFixed(1) }); }
        else { r.ch.delete(k); }
      }
    }
    /* free channels search: with an almanac and a place, the satellites up; without, every code in turn */
    if (r.ch.size < r.n) {
      const known = r.almanac && r.last;
      const order           = [];
      if (known) { for (const [k, s] of [...sky].sort((a, b) => b[1].lk.el - a[1].lk.el)) if (s.lk.el > model.mask && !r.ch.has(k) && !r.tried.has(k)) order.push(k); }
      else { for (const s of Sa.list) if (s.sys === 'gps' && !r.ch.has(s.index) && !r.tried.has(s.index) && t >= s.inOrbit) order.push(s.index); }
      if (!order.length) r.tried.clear();
      for (const k of order) {
        if (r.ch.size >= r.n) break;
        const s = sky.get(k), cn0 = s ? s.cn0 : -99, bins = known ? 2 : 40;
        const dwell = 0.5 * bins * Math.max(1, DM.pow(10, (40 - Math.max(cn0, model.acq)) / 10)) / (known ? 1 : 4);
        const sat = Sa.list[k];
        r.ch.set(k, { id: sat.id, prn: sat.prn, state: 'search', until: t + dwell, cn0, again: false });
        r.tried.add(k);
      }
    }
    /* the message: each subframe that went by while tracked, read whole or not */
    for (const [k, c] of r.ch) {
      if (c.state !== 'track') continue;
      const s = sky.get(k); if (!s) continue;
      const eb = DM.pow(10, (c.cn0 - 17) / 10), ber = 0.5 * erfc(Math.sqrt(Math.max(eb, 0))), pSf = DM.pow(1 - ber, 300);
      /* (the subframes that ended in the last second and began while it was tracked) */
      const g0 = O.gps(Math.max(c.since, t - 1.0001)), gs = O.gps(c.since), nA = Math.floor(g0.tow / 6), nB = Math.floor(g.tow / 6) - 1;
      for (let n = nA; n <= nB; n++) {
        if (n * 6 < gs.tow - 1e-9) continue;
        const id = (n % 5) + 1, ok = hash(r.seed, k * 100003 + n, 11) < pSf;
        if (!ok) continue;
        const eph = Xc.ephemeris(s.sat, t);
        if (id <= 3) { if (eph.iode !== c.iode) { c.iode = eph.iode; c.sf = [false, false, false]; } c.sf[id - 1] = true; if (c.sf[0] && c.sf[1] && c.sf[2]) c.eph = eph; }
        if (id === 4 && (Math.floor(n / 5) % 25) + 1 === 18) r.iono = Xc.klobuchar(t);
        if (id === 4 || id === 5) c.pages = (c.pages || 0) + 1;
        if ((c.pages || 0) >= 50) r.almanac = true;
      }
      /* (the ephemeris moves on: a new issue's subframes are read as they come; the old one serves till then) */
    }
    /* the ranges and the Dopplers it measures */
    const meas        = [];
    const site = ctx.site;
    for (const [k, c] of r.ch) {
      if (c.state !== 'track' || !c.eph) continue;
      const s = sky.get(k); if (!s || !s.healthy) continue;
      const tx = O.transmit(s.sat.body, site, t), cl = Xc.clock(s.sat, tx.tTx);
      /* the world's delays on this line: the air's every second, the ionosphere's every 20 s (staggered) */
      c.tropo = R.airDelay(ctx.place.lat, ctx.place.lon, ctx.hAsl, Math.max(s.lk.el, 0.001), t).total;
      if (c.ionoT == null || (t - c.ionoT >= model.ionoEvery && (r.epoch + k) % model.ionoEvery === 0) || t - c.ionoT >= 2 * model.ionoEvery) { c.iono = I.ionoDelay(I.slantTec(ctx.lat, ctx.lon, ctx.hAsl / 1000, Math.max(s.lk.el, 0.001), s.lk.az, 20200, t).tec, s.sat.f); c.ionoT = t; }
      const cn0 = DM.pow(10, c.cn0 / 10), sDll = LC * Math.sqrt(0.5 * 0.5 / (2 * cn0)) * 0.2;
      const pr = tx.range + C * (r.clk.b - (cl.dt - c.eph.tgd)) + c.iono + c.tropo + sDll * gauss(r.seed, k * 1000003 + r.epoch, 21);
      const rr = (s.st.ve[0] - ctx.vel[0]) * s.lk.los[0] + (s.st.ve[1] - ctx.vel[1]) * s.lk.los[1] + (s.st.ve[2] - ctx.vel[2]) * s.lk.los[2];
      const dop = rr + C * (r.clk.d - cl.rate) + 0.03 * gauss(r.seed, k * 1000003 + r.epoch, 22);
      meas.push({ k, id: c.id, eph: c.eph, pr, dop, el: s.lk.el, az: s.lk.az, cn0: c.cn0, sDll });
    }
    /* the fix, from the measurements and the message alone */
    const towRx = g.tow + r.clk.b;   /* (what its own clock says) */
    const sol = solve(meas, r, towRx, ctx);
    if (sol) {
      r.fix = sol; r.last = { lat: sol.lat, lon: sol.lon, h: sol.h };
      if (r.first == null && sol.mode === '3D') { r.first = t; r.log.push({ t, firstFix: +(t - r.start).toFixed(0) }); }
    } else r.fix = { mode: 'none', n: meas.length, tracked: [...r.ch.values()].filter((c     ) => c.state === 'track').length };
    r.fix.t = t; r.fix.tracked = [...r.ch.values()].filter((c     ) => c.state === 'track').length;
    if (r.log.length > 200) r.log.splice(0, r.log.length - 200);
  }

  /* ---- the least squares fix ------------------------------------------------------------------------------------- */
  function satAt(e     , tow        , pr        )                               {
    const Xc = X();
    /* the satellite's clock at the time it sent, by the message, then where it was then, turned by the Earth in the flight */
    let tsv = tow - pr / C, q = Xc.ephPos(e, tsv);
    let dt = tsv - e.toc; if (dt > 302400) dt -= 604800; else if (dt < -302400) dt += 604800;
    const dts = e.af0 + e.af1 * dt + e.af2 * dt * dt + q.dtr - e.tgd;
    tsv -= dts; q = Xc.ephPos(e, tsv);
    return { p: [q.x, q.y, q.z], dts: e.af0 + e.af1 * dt + e.af2 * dt * dt + q.dtr - e.tgd };
  }
  function invert(A            )                    {
    const n = A.length, M = A.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-14) return null;
      [M[c], M[p]] = [M[p], M[c]];
      const d = M[c][c]; for (let k = 0; k < 2 * n; k++) M[c][k] /= d;
      for (let r = 0; r < n; r++) { if (r === c) continue; const f = M[r][c]; if (f) for (let k = 0; k < 2 * n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((row) => row.slice(n));
  }
  const CHI2           = [0, 19.51, 23.03, 25.90, 28.47, 30.86, 33.11, 35.26, 37.33];   /* chi-square at 1e-5 for 1..8 degrees (as recalled) */
  function solve(meas       , r     , tow        , ctx     )      {
    const O = OR(), Xc = X(), n = meas.length;
    if (n < 3) return null;
    const two = n === 3;
    /* a first guess: the last fix, else the Earth's centre */
    let x = r.last ? (() => { const s = O.site(r.last.lat, r.last.lon, r.last.h); return [s.x, s.y, s.z]; })() : [0, 0, 0], b = 0;
    const K = r.iono;
    let H             = [], res           = [], w           = [], sats        = [];
    for (let it = 0; it < 10; it++) {
      H = []; res = []; w = []; sats = [];
      const g = O.geodetic(x[0], x[1], x[2]), st = O.site(g.lat, g.lon, g.h);
      for (const m of meas) {
        const sp = satAt(m.eph, tow, m.pr);
        let dx = sp.p[0] - x[0], dy = sp.p[1] - x[1], dz = sp.p[2] - x[2], rho = Math.sqrt(dx * dx + dy * dy + dz * dz);
        /* the Earth's turn in the flight */
        const wt = OMEGA_E * rho / C, px = sp.p[0] + wt * sp.p[1], py = sp.p[1] - wt * sp.p[0];
        dx = px - x[0]; dy = py - x[1]; rho = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const ux = dx / rho, uy = dy / rho, uz = dz / rho;
        /* (with no place yet the first pass knows no elevations: it takes 45 degrees for all) */
        const el = it === 0 && !r.last ? 45 * RAD : DM.atan2(ux * st.u[0] + uy * st.u[1] + uz * st.u[2], Math.hypot(ux * st.e[0] + uy * st.e[1], ux * st.n[0] + uy * st.n[1] + uz * st.n[2]));
        const az = DM.atan2(ux * st.e[0] + uy * st.e[1], ux * st.n[0] + uy * st.n[1] + uz * st.n[2]);
        const iono = K ? Xc.klobDelay(K, g.lat, g.lon, Math.max(el, 0), az, tow) * C : 0;
        const se = DM.sin(Math.max(el, 2 * RAD)), hgt = Math.max(-500, Math.min(9000, g.h));
        const trop = (2.3 * DM.exp(-hgt / 8000) + 0.1 * DM.exp(-hgt / 2000)) * 1.001 / Math.sqrt(0.002001 + se * se);
        res.push(m.pr - (rho + b - C * sp.dts + iono + trop));
        H.push([-ux, -uy, -uz, 1]);
        w.push(1 / (0.8 * 0.8 + (1.5 / se) * (1.5 / se) + m.sDll * m.sDll));
        sats.push({ id: m.id, el, az });
      }
      /* 2D: the height held at the last, as a fourth measurement on the radius */
      if (two) { const rr = Math.hypot(x[0], x[1], x[2]), hh = r.last ? r.last.h : (ctx.hAsl || 0); const g2 = O.geodetic(x[0], x[1], x[2]); res.push(hh - g2.h); H.push([x[0] / rr, x[1] / rr, x[2] / rr, 0]); w.push(1 / 25); }
      const N = [0, 1, 2, 3].map((a) => [0, 1, 2, 3].map((c) => H.reduce((s, h, i) => s + h[a] * w[i] * h[c], 0)));
      const Ni = invert(N); if (!Ni) return null;
      const v = [0, 1, 2, 3].map((a) => H.reduce((s, h, i) => s + h[a] * w[i] * res[i], 0));
      const d = [0, 1, 2, 3].map((a) => Ni[a][0] * v[0] + Ni[a][1] * v[1] + Ni[a][2] * v[2] + Ni[a][3] * v[3]);
      x = [x[0] + d[0], x[1] + d[1], x[2] + d[2]]; b += d[3];
      if (Math.hypot(d[0], d[1], d[2]) < 1e-3) break;
    }
    const g = O.geodetic(x[0], x[1], x[2]), st = O.site(g.lat, g.lon, g.h);
    /* the geometry's dilution, unweighted, in the local frame */
    const N0 = [0, 1, 2, 3].map((a) => [0, 1, 2, 3].map((c) => H.reduce((s, h) => s + h[a] * h[c], 0))), Q = invert(N0);
    if (!Q) return null;
    const R3 = [st.e, st.n, st.u], qe = (i        , j        )         => { let s = 0; for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) s += R3[i][a] * Q[a][c] * R3[j][c]; return s; };
    const hdop = Math.sqrt(Math.max(0, qe(0, 0) + qe(1, 1))), vdop = Math.sqrt(Math.max(0, qe(2, 2))), tdop = Math.sqrt(Math.max(0, Q[3][3]));
    /* RAIM: the post-fit residuals' weighted sum of squares against chi-square, and the protection level by the largest slope */
    let raim      = { available: false };
    if (!two && n >= 5) {
      const Nw = [0, 1, 2, 3].map((a) => [0, 1, 2, 3].map((c) => H.reduce((s, h, i) => s + h[a] * w[i] * h[c], 0))), Nwi = invert(Nw);
      if (Nwi) {
        const A = H.map((h, i) => [0, 1, 2, 3].map((a) => (Nwi[a][0] * h[0] + Nwi[a][1] * h[1] + Nwi[a][2] * h[2] + Nwi[a][3] * h[3]) * w[i]));
        let sse = 0; for (let i = 0; i < n; i++) sse += res[i] * res[i] * w[i];
        const dof = n - 4, thr = CHI2[Math.min(dof, 8)];
        let slope = 0;
        for (let i = 0; i < n; i++) {
          let hi = 0; for (let a = 0; a < 4; a++) hi += H[i][a] * A[i][a];
          const sii = 1 - hi; if (sii < 1e-6) continue;
          const ae = A[i][0] * st.e[0] + A[i][1] * st.e[1] + A[i][2] * st.e[2], an = A[i][0] * st.n[0] + A[i][1] * st.n[1] + A[i][2] * st.n[2];
          slope = Math.max(slope, Math.hypot(ae, an) / Math.sqrt(sii * w[i]));
        }
        raim = { available: true, sse, threshold: thr, alert: sse > thr, hpl: slope * Math.sqrt(thr) };
      }
    }
    /* the velocity from the Dopplers: the range rates against the line of sight, and the clock's drift */
    let vel      = null;
    if (n >= 4) {
      const Hv             = [], rv           = [];
      for (const m of meas) {
        const sp = satAt(m.eph, tow, m.pr), sp2 = satAt(m.eph, tow + 0.5, m.pr);
        const vs = [(sp2.p[0] - sp.p[0]) / 0.5, (sp2.p[1] - sp.p[1]) / 0.5, (sp2.p[2] - sp.p[2]) / 0.5];
        const dx = sp.p[0] - x[0], dy = sp.p[1] - x[1], dz = sp.p[2] - x[2], rho = Math.hypot(dx, dy, dz), u = [dx / rho, dy / rho, dz / rho];
        rv.push(m.dop - (vs[0] * u[0] + vs[1] * u[1] + vs[2] * u[2]));
        Hv.push([-u[0], -u[1], -u[2], 1]);
      }
      const Nv = [0, 1, 2, 3].map((a) => [0, 1, 2, 3].map((c) => Hv.reduce((s, h) => s + h[a] * h[c], 0))), Nvi = invert(Nv);
      if (Nvi) {
        const vv = [0, 1, 2, 3].map((a) => Hv.reduce((s, h, i) => s + h[a] * rv[i], 0)), d = [0, 1, 2, 3].map((a) => Nvi[a].reduce((s, q, c) => s + q * vv[c], 0));
        const ve = d[0] * st.e[0] + d[1] * st.e[1] + d[2] * st.e[2], vn = d[0] * st.n[0] + d[1] * st.n[1] + d[2] * st.n[2], vu = d[0] * st.u[0] + d[1] * st.u[1] + d[2] * st.u[2];
        vel = { e: ve, n: vn, u: vu, gs: Math.hypot(ve, vn), trk: ((DM.atan2(ve, vn) / RAD) + 360) % 360, drift: d[3] / C };
      }
    }
    const pdop = Math.sqrt(hdop * hdop + vdop * vdop);
    return { mode: two ? '2D' : '3D', n, x: x[0], y: x[1], z: x[2], lat: g.lat, lon: g.lon, h: g.h, b: b / C, hdop, vdop, pdop, tdop, gdop: Math.sqrt(pdop * pdop + tdop * tdop), raim, vel, epe: 2 * hdop * 4.5, sats };
  }

  /* ---- aboard the battle's aeroplanes: each stack's GPS, its antenna on the cabin's roof ---------------------------- */
  const CM = new Float64Array(9);
  function planes(sim     )       {
    const PR = root.CinderPlaneRadios, W = root.CinderWings, O = OR(), A = sim.atlas, t0 = A && A.when ? A.when.t : null;
    if (!PR || !W || !O || t0 == null) return;
    const t = t0 + (sim.time || 0), lat0 = A.where.lat, lon0 = A.where.lon, cx = sim.map ? sim.map.w / 2 : 0, cy = sim.map ? sim.map.h / 2 : 0;
    const K = root.CinderSky, elev = K ? K.site(lat0, lon0).elev : 0, g0 = sim.heightAt ? sim.heightAt(cx, cy) : 0;
    for (const rec of sim.planes) {
      if (!rec.radio || !rec.p || !rec.b) continue;
      if (!rec.radio.gps) rec.radio.gps = receiver({ kind: 'GNS 430', seed: hashStr(String(rec.id)), almanac: true });
      const r = rec.radio.gps;
      if (!PR.powered(rec)) { if (r.on) { r.on = false; r.ch.clear(); r.tried.clear(); r.fix = { mode: 'none', n: 0 }; r.start = null; r.first = null; } continue; }
      r.on = true;
      const p = rec.p, lat = lat0 - (p.y - cy) / 111200, lon = lon0 + (p.x - cx) / (111320 * DM.cos(lat0 * RAD));
      /* (the antenna on the roof, its height the aeroplane's over the place's own ground; EST: the battle's relief and the geoid
         left out, as the sky's are) */
      const hAsl = elev + (p.z - g0) + 1.2, site = O.site(lat, lon, hAsl);
      /* (the 430 keeps its last place from the last flight, here at this field: a warm start, EST) */
      if (!r.last) r.last = { lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100, h: Math.round(hAsl / 100) * 100 };
      W.dcm(rec.b, CM);
      const be = -CM[5], bn = -CM[2], bu = CM[8];
      const bore = [be * site.e[0] + bn * site.n[0] + bu * site.u[0], be * site.e[1] + bn * site.n[1] + bu * site.u[1], bn * site.n[2] + bu * site.u[2]];
      const vx = p.vx || 0, vy = p.vy || 0, vz = p.vz || 0;
      const vel = [vx * site.e[0] - vy * site.n[0] + vz * site.u[0], vx * site.e[1] - vy * site.n[1] + vz * site.u[1], -vy * site.n[2] + vz * site.u[2]];
      step(r, { site, bore, vel, end: { x: p.x, y: p.y, alt: Math.max(p.agl || 0, 1.2), set: 'gnss', site }, sim, place: { lat, lon }, lat, lon, hAsl }, t);
    }
  }
  function hashStr(s        )         { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'planes.gps', reads: ['planes', 'planes.radio', 'atlas'], writes: ['planes.radio.gps'], phase: 'end', every: model.every, after: ['planes.radios'],
    when: (sim     ) => model.on === true && !!(sim.planes && sim.planes.length && sim.atlas && sim.atlas.when),
    run(sim     ) { planes(sim); },
  });

  const api = { receiver, step, solve, planes, model };
  root.CinderGNSS = api;
  if (S) S.gnss = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
