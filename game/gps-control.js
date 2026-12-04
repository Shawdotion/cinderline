/* GENERATED from src/gps-control.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gps-control.ts (The message 7.162): what GPS's satellites know and say. A receiver never knows where a satellite is or what its
   clock reads; it knows what the satellite tells it, which is what the control segment last uploaded. So the world keeps
   both: the truth (orbits.ts's orbit; the clock below) and the message (the upload's forecast of them, in the interface
   specification's own form), and a receiver's error is the difference, as it is in life.

     THE CLOCK     Each satellite's oscillator (its block's: rubidium, EST for every block flying) is a phase x(t) that its
                   frequency y(t) drives: y has its own offset, it ages (EST: 0.5 to 3 parts in 1e13 a day, either way),
                   and it wanders by its two physical noises: white frequency noise (EST: Allan deviation 1e-12 at one
                   second for a IIF or III, 2e-12 for a IIR) and a random walk of frequency (1e-14 at a day; 3e-14 for a
                   IIR), drawn from the satellite's own number on a lattice of 15 minutes (the stand-in for each clock's
                   own noise; the phase is continuous, the frequency steps a little at each knot). Every 180 days the
                   control segment resets its phase and frequency near zero (the clock adjustments that keep af0 under
                   a millisecond), and the satellite is unhealthy for the hour after (EST).
                     Relativity: the clock moves with the satellite, fast and high, and its proper time runs differently
                   from GPS time on the ground. The steady part, 4.4647e-10 fast, the factory takes out (the 10.23 MHz
                   set at 10.22999999543); the rest is -2 r.v / c^2 (Ashby 2003), which for a Keplerian orbit is
                   F e sqrt(a) sin E, F = -4.442807633e-10 s m^-1/2: some 23 ns at e = 0.01, from the satellite's own
                   orbit at the moment, not a formula laid over it.
     THE UPLOAD    Once a day each satellite is uploaded (EST: at its PRN's own hour of the day), with what the control
                   segment knows of it then: its clock's phase, its frequency (the rate the clock's random walk has
                   brought it to: its filter, watching for days, averages the white noise out), its ageing, and its orbit (EST: its estimate is
                   the truth at the upload; its own tracking noise and its forecast of the sun's radiation, not yet in the
                   world's orbits, are left out, so the orbit part of the error is the fit's, centimetres). From the
                   upload the clock is forecast as a quadratic; what the clock really does after it is its noise, so the
                   broadcast clock's error grows with the data's age, as GPS's does (some 0.3 to 1 ns after a day).
     THE EPHEMERIS Every two hours a new set (toe on the even hour of GPS time), fitted over its four hours to the forecast
                   orbit in IS-GPS-200's own model (Table 20-III): sqrt(A), e, i0, OMEGA0, w, M0, delta n, IDOT, OMEGA dot,
                   and the six harmonic corrections Cuc, Cus, Crc, Crs, Cic, Cis, by least squares on the Earth-fixed
                   positions every ten minutes (Gauss-Newton, the partials numerical). The user's algorithm (Table 20-IV,
                   with the ICD's own mu and Earth rate) turns a set back into a position: the same algorithm a receiver
                   runs.
     THE IONOSPHERE The broadcast ionosphere is Klobuchar's (1987, IS-GPS-200 20.3.3.5.2.5): a half cosine of local time
                   peaking at 14:00, its amplitude and period cubics in geomagnetic latitude, eight coefficients. The
                   control segment fits them each day to the day before's ionosphere as it was (this world's: its
                   vertical delays over the planet between 70 degrees either side, every two hours), so tomorrow's
                   storm is never in today's coefficients, and what the model cannot follow (some half the delay, by
                   day) is left in every single-frequency receiver's error.
     THE FRAME     The navigation message (LNAV, 50 bits a second): five six-second subframes to a thirty-second frame,
                   the clock in the first, the ephemeris in the second and third, the almanac and the ionosphere's
                   coefficients paged through the fourth and fifth (25 pages: 12.5 minutes). timing(t) says what is on the
                   air; a receiver collects what it needs from it (the next piece).

     CinderGPSControl.clock(sat, t)            the truth: {osc (s), rate, rel (s), dt (s): the clock's offset from GPS time}
     CinderGPSControl.upload(sat, t)           the last upload before t: {t, x, y, D}
     CinderGPSControl.ephemeris(sat, t)        the set on the air at t: {toe, toc, sqrtA, e, i0, OMEGA0, w, M0, dn, IDOT,
                                               OMEGAdot, Cuc, Cus, Crc, Crs, Cic, Cis, af0, af1, af2, tgd, iode, age, rms}
     CinderGPSControl.ephPos(eph, tow)         IS-GPS-200 Table 20-IV: Earth-fixed position at a time of week, and the
                                               relativistic clock term
     CinderGPSControl.klobuchar(t)             the coefficients on the air: {alpha[4], beta[4], day, rms}
     CinderGPSControl.klobDelay(K, lat, lon, el, az, tow)   the model's L1 delay (s) for a receiver
     CinderGPSControl.timing(t)                {tow, subframe, page, frameStart} */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath, OR = root.CinderOrbits, G = root.CinderGPS, AT = root.CinderAtlasTime;
  if (!DM || !OR || !G) return;
  const PI = Math.PI, DAY = 86400, WEEK = 604800, C = 299792458;
  const MU = 3.986005e14, OMEGA_E = 7.2921151467e-5, F_REL = -4.442807633e-10;   /* the ICD's own constants */
  const sin = (x        )         => DM.sin(x), cos = (x        )         => DM.cos(x), atan2 = (y        , x        )         => DM.atan2(y, x);
  const hash = (n        , k        , j        )         => { let h = Math.imul(n | 0, 374761393) ^ Math.imul(k | 0, 668265263) ^ Math.imul(j | 0, 1274126177) ^ 0x51ed27; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) + 0.5) / 4294967296; };
  const gauss = (n        , k        , j        )         => Math.sqrt(-2 * DM.ln(hash(n, k, j))) * DM.cos(2 * PI * hash(n, k, j + 7919));

  /* ---- the clock ------------------------------------------------------------------------------------------------- */
  const KNOT = 900, PERIOD = 180 * DAY;
  const CLOCKS                      = { IIR: { wf: 2e-12, rw: 3e-14 }, 'IIR-M': { wf: 2e-12, rw: 3e-14 }, IIF: { wf: 1e-12, rw: 1e-14 }, III: { wf: 1e-12, rw: 1e-14 } };
                                                                                                 
  const RUNS = new Map             ();
  /* the clock's run since its last adjustment: phase and frequency at each knot, worked forward once and kept */
  function runOf(s     , p        , upto        )      {
    const key = s.svn * 1000 + p;
    let R = RUNS.get(key);
    if (!R) {
      const t0 = s.from + p * PERIOD, D = (0.5 + 2.5 * hash(s.svn, p, 1)) * 1e-13 / DAY * (hash(s.svn, p, 2) < 0.5 ? -1 : 1);
      R = { p, t0, x: new Float64Array(64), y: new Float64Array(64), n: 1, D };
      R.x[0] = (hash(s.svn, p, 3) - 0.5) * 1e-4; R.y[0] = (hash(s.svn, p, 4) - 0.5) * 2e-11;
      RUNS.set(key, R);
    }
    const k = Math.floor((upto - R.t0) / KNOT) + 1, Q = CLOCKS[s.block] || CLOCKS.IIF;
    if (k >= R.x.length) { const nx = new Float64Array(Math.max(k + 1, R.x.length * 2)), ny = new Float64Array(nx.length); nx.set(R.x); ny.set(R.y); R.x = nx; R.y = ny; }
    while (R.n <= k) {
      const i = R.n, dxw = Q.wf * Math.sqrt(KNOT) * gauss(s.svn, p * 100000 + i, 5), dyr = Math.sqrt(3 * Q.rw * Q.rw / DAY * KNOT) * gauss(s.svn, p * 100000 + i, 6);
      R.x[i] = R.x[i - 1] + R.y[i - 1] * KNOT + 0.5 * R.D * KNOT * KNOT + dxw;
      R.y[i] = R.y[i - 1] + R.D * KNOT + dyr;
      R.n++;
    }
    return R;
  }
  /* the oscillator's phase and rate at t, within its run (the white noise's step spread over its quarter hour) */
  function osc(s     , t        )                                                                         {
    const p = Math.max(0, Math.floor((t - s.from) / PERIOD)), R = runOf(s, p, t);
    const k = Math.max(0, Math.min(R.n - 2, Math.floor((t - R.t0) / KNOT))), dt = t - (R.t0 + k * KNOT);
    const slope = (R.x[k + 1] - R.x[k] - 0.5 * R.D * KNOT * KNOT) / KNOT;
    /* (yk: the frequency the random walk has brought it to, without the quarter hour's white noise: what a filter that has
       watched the clock for days knows of its rate) */
    return { x: R.x[k] + slope * dt + 0.5 * R.D * dt * dt, y: slope + R.D * dt, yk: R.y[k] + R.D * dt, p, t0: R.t0, D: R.D };
  }
  const ST = OR.newState();
  function clock(s     , t        )      {
    const o = osc(s, t), st = OR.state(s.body, t, ST);
    const rel = -2 * (st.r[0] * st.v[0] + st.r[1] * st.v[1] + st.r[2] * st.v[2]) / (C * C);
    return { osc: o.x, rate: o.y, rel, dt: o.x + rel, period: o.p };
  }
  /* the hour after a clock adjustment the satellite is set unhealthy */
  function adjusting(s     , t        )          { const into = (t - s.from) % PERIOD; return t > s.from + PERIOD && into >= 0 && into < 3600; }

  /* ---- the upload ------------------------------------------------------------------------------------------------ */
  function upload(s     , t        )      {
    const hourOf = (s.prn * 47 % 24) * 3600, d0 = Math.floor((t - hourOf) / DAY) * DAY + hourOf;
    /* (after a clock adjustment the control segment uploads again as soon as the satellite is set healthy, an hour on) */
    const pa = Math.floor((t - s.from) / PERIOD), adj = s.from + pa * PERIOD + 3600;
    const tu = Math.max(d0, s.from, pa >= 1 && adj <= t ? adj : -Infinity);
    const o = osc(s, tu);
    return { t: tu, x: o.x, y: o.yk, D: o.D, p: o.p };
  }

  /* ---- the ephemeris: IS-GPS-200's model and its fit --------------------------------------------------------------- */
  /* Table 20-IV: a set's Earth-fixed position at a time of week (with the week's turnover) and its relativistic term */
  function ephPos(e     , tow        )                                                              {
    let tk = tow - e.toe; if (tk > 302400) tk -= WEEK; else if (tk < -302400) tk += WEEK;
    const A = e.sqrtA * e.sqrtA, n0 = Math.sqrt(MU / (A * A * A)), n = n0 + e.dn, M = e.M0 + n * tk;
    let E = M; for (let i = 0; i < 12; i++) { const d = (E - e.e * sin(E) - M) / (1 - e.e * cos(E)); E -= d; if (Math.abs(d) < 1e-14) break; }
    const sE = sin(E), cE = cos(E), v = atan2(Math.sqrt(1 - e.e * e.e) * sE, cE - e.e), phi = v + e.w;
    const s2 = sin(2 * phi), c2 = cos(2 * phi);
    const u = phi + e.Cus * s2 + e.Cuc * c2, r = A * (1 - e.e * cE) + e.Crs * s2 + e.Crc * c2, i = e.i0 + e.IDOT * tk + e.Cis * s2 + e.Cic * c2;
    const xp = r * cos(u), yp = r * sin(u), Om = e.OMEGA0 + (e.OMEGAdot - OMEGA_E) * tk - OMEGA_E * e.toe;
    const cO = cos(Om), sO = sin(Om), ci = cos(i), si = sin(i);
    return { x: xp * cO - yp * ci * sO, y: xp * sO + yp * ci * cO, z: yp * si, dtr: F_REL * e.e * e.sqrtA * sE, E };
  }
  const KEYS = ['sqrtA', 'e', 'i0', 'OMEGA0', 'w', 'M0', 'dn', 'IDOT', 'OMEGAdot', 'Cuc', 'Cus', 'Crc', 'Crs', 'Cic', 'Cis'];
  const STEPS = [0.01, 1e-9, 1e-9, 1e-9, 1e-9, 1e-9, 1e-13, 1e-13, 1e-13, 1e-9, 1e-9, 0.01, 0.01, 1e-9, 1e-9];
  /* the Keplerian elements of an Earth-fixed state, as the ICD counts them at toe: a first guess for the fit */
  function guess(t        , toe        , s     )      {
    const st = OR.state(s.body, t), r = st.r, v = st.v;
    const h = [r[1] * v[2] - r[2] * v[1], r[2] * v[0] - r[0] * v[2], r[0] * v[1] - r[1] * v[0]], hn = Math.hypot(h[0], h[1], h[2]);
    const rn = Math.hypot(r[0], r[1], r[2]), v2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], A = 1 / (2 / rn - v2 / MU);
    const ev = [0, 1, 2].map((k) => ((v2 - MU / rn) * r[k] - (r[0] * v[0] + r[1] * v[1] + r[2] * v[2]) * v[k]) / MU), ecc = Math.hypot(ev[0], ev[1], ev[2]);
    const inc = DM.acos(h[2] / hn), raan = atan2(h[0], -h[1]), nn = [cos(raan), sin(raan), 0];
    const u = atan2((r[2]) / sin(inc), r[0] * nn[0] + r[1] * nn[1]);
    const w = atan2(ev[2] / sin(inc), ev[0] * nn[0] + ev[1] * nn[1]), nu = u - w;
    const E = 2 * DM.atan(Math.sqrt((1 - ecc) / (1 + ecc)) * DM.tan(nu / 2)), M = E - ecc * sin(E);
    const lam = raan - OR.era(t);
    return { toe, sqrtA: Math.sqrt(A), e: ecc, i0: inc, OMEGA0: lam + OMEGA_E * toe, w, M0: M, dn: 0, IDOT: 0, OMEGAdot: -8e-9, Cuc: 0, Cus: 0, Crc: 0, Crs: 0, Cic: 0, Cis: 0 };
  }
  const EPHS = new Map             ();
  function fitEph(s     , tToe        )      {
    const g = OR.gps(tToe), toe = g.tow, up = upload(s, tToe);
    /* the forecast orbit over the four hours: the truth at the samples (EST: the control segment's estimate is the truth) */
    const ts           = [], obs           = [];
    for (let k = -12; k <= 12; k++) { const t = tToe + k * 600, st = OR.state(s.body, t); ts.push(toe + k * 600); obs.push(st.re[0], st.re[1], st.re[2]); }
    const e = guess(tToe, toe, s), m = ts.length * 3, np = KEYS.length;
    const res = (q     )               => { const out = new Float64Array(m); for (let j = 0; j < ts.length; j++) { const p = ephPos(q, ts[j]); out[3 * j] = p.x - obs[3 * j]; out[3 * j + 1] = p.y - obs[3 * j + 1]; out[3 * j + 2] = p.z - obs[3 * j + 2]; } return out; };
    let r0 = res(e), rms = 0;
    for (let it = 0; it < 8; it++) {
      const J                 = [];
      for (let k = 0; k < np; k++) { const q = { ...e }; q[KEYS[k]] += STEPS[k]; const rk = res(q); const col = new Float64Array(m); for (let i = 0; i < m; i++) col[i] = (rk[i] - r0[i]) / STEPS[k]; J.push(col); }
      /* the normal equations, scaled by their diagonal, solved by Gaussian elimination */
      const N = Array.from({ length: np }, () => new Float64Array(np + 1));
      for (let a = 0; a < np; a++) { for (let b = a; b < np; b++) { let sum = 0; for (let i = 0; i < m; i++) sum += J[a][i] * J[b][i]; N[a][b] = sum; N[b][a] = sum; } let sb = 0; for (let i = 0; i < m; i++) sb -= J[a][i] * r0[i]; N[a][np] = sb; }
      const dsc = N.map((row, a) => Math.sqrt(row[a]) || 1);
      for (let a = 0; a < np; a++) { for (let b = 0; b < np; b++) N[a][b] /= dsc[a] * dsc[b]; N[a][np] /= dsc[a]; N[a][a] *= 1 + 1e-9; }
      for (let c = 0; c < np; c++) { let piv = c; for (let r = c + 1; r < np; r++) if (Math.abs(N[r][c]) > Math.abs(N[piv][c])) piv = r; [N[c], N[piv]] = [N[piv], N[c]]; for (let r = 0; r < np; r++) { if (r === c) continue; const f = N[r][c] / N[c][c]; for (let k = c; k <= np; k++) N[r][k] -= f * N[c][k]; } }
      for (let a = 0; a < np; a++) e[KEYS[a]] += N[a][np] / N[a][a] / dsc[a];
      r0 = res(e); let ss = 0; for (let i = 0; i < m; i++) ss += r0[i] * r0[i]; const nr = Math.sqrt(ss / m);
      if (Math.abs(nr - rms) < 1e-4) { rms = nr; break; } rms = nr;
    }
    /* the clock's forecast from the upload, at toc = toe */
    const dtu = tToe - up.t;
    e.toc = toe; e.af0 = up.x + up.y * dtu + 0.5 * up.D * dtu * dtu; e.af1 = up.y + up.D * dtu; e.af2 = 0.5 * up.D;
    e.tgd = (hash(s.svn, 0, 9) - 0.5) * 1.2e-8; e.iode = Math.floor(tToe / 7200) % 256; e.age = tToe - up.t; e.rms = rms; e.week = g.week; e.prn = s.prn;
    return e;
  }
  /* the set on the air at t: the one whose toe is the even hour nearest, cut over an hour before it (EST: as the control
     segment's two-hour cutovers fall) */
  function ephemeris(s     , t        )      {
    const g = OR.gps(t), toeTow = Math.round(g.tow / 7200) * 7200, tToe = t + (toeTow - g.tow);
    const key = s.svn + ':' + Math.round(tToe);
    let e = EPHS.get(key);
    if (!e) { e = fitEph(s, tToe); if (EPHS.size > 4000) EPHS.clear(); EPHS.set(key, e); }
    return e;
  }

  /* ---- the ionosphere's broadcast: Klobuchar's coefficients fitted to yesterday ------------------------------------- */
  const SC = 1 / PI;   /* (the ICD counts angles in semicircles) */
  function klobDelay(K     , latDeg        , lonDeg        , el        , az        , tow        )         {
    const E = el * SC, psi = 0.0137 / (E + 0.11) - 0.022;
    let phi = latDeg / 180 + psi * cos(az); phi = Math.max(-0.416, Math.min(0.416, phi));
    const lam = lonDeg / 180 + psi * sin(az) / cos(phi * PI), phm = phi + 0.064 * cos((lam - 1.617) * PI);
    let tl = (43200 * lam + tow) % 86400; if (tl < 0) tl += 86400;
    const F = 1 + 16 * (0.53 - E) ** 3;
    let amp = K.alpha[0] + phm * (K.alpha[1] + phm * (K.alpha[2] + phm * K.alpha[3])); if (amp < 0) amp = 0;
    let per = K.beta[0] + phm * (K.beta[1] + phm * (K.beta[2] + phm * K.beta[3])); if (per < 72000) per = 72000;
    const x = 2 * PI * (tl - 50400) / per;
    return F * (Math.abs(x) < 1.57 ? 5e-9 + amp * (1 - x * x / 2 + x * x * x * x / 24) : 5e-9);
  }
  const KLOB = new Map             ();
  function klobuchar(t        )      {
    const I = root.CinderIono, day = Math.floor(t / DAY);
    let K = KLOB.get(day);
    if (K) return K;
    /* yesterday's ionosphere: the vertical delay at L1 over the planet, every 20 degrees of latitude between 60 either side,
       every 30 of longitude, every two hours */
    const pts             = [], f = 1575.42e6;
    for (let h = 0; h < 24; h += 2) for (let la = -60; la <= 60; la += 20) for (let lo = -165; lo < 180; lo += 30) {
      const tt = (day - 1) * DAY + h * 3600, g = OR.gps(tt);
      const vt = I.slantTec(la, lo, 0, PI / 2, 0, 20200, tt).tec;
      pts.push([la, lo, g.tow, 40.3 * vt * 1e16 / (f * f) / C]);
    }
    let q = [1.2e-8, 0, -6e-8, 0, 1.4e5, 0, -1.3e5, 0];
    const model = (p          , x          )         => klobDelay({ alpha: p.slice(0, 4), beta: p.slice(4) }, x[0], x[1], PI / 2, 0, x[2]);
    const res = (p          )           => pts.map((x) => model(p, x) - x[3]);
    const steps = [1e-10, 1e-10, 1e-10, 1e-10, 100, 100, 100, 100];
    let r0 = res(q), rms = 0;
    for (let it = 0; it < 12; it++) {
      const J = steps.map((st, k) => { const p = q.slice(); p[k] += st; const rk = res(p); return rk.map((v, i) => (v - r0[i]) / st); });
      const n = 8, N = Array.from({ length: n }, () => new Float64Array(n + 1));
      for (let a = 0; a < n; a++) { for (let b = 0; b < n; b++) { let s2 = 0; for (let i = 0; i < r0.length; i++) s2 += J[a][i] * J[b][i]; N[a][b] = s2; } let sb = 0; for (let i = 0; i < r0.length; i++) sb -= J[a][i] * r0[i]; N[a][n] = sb; }
      const dsc = N.map((row, a) => Math.sqrt(row[a]) || 1);
      for (let a = 0; a < n; a++) { for (let b = 0; b < n; b++) N[a][b] /= dsc[a] * dsc[b]; N[a][n] /= dsc[a]; N[a][a] *= 1.001; }
      for (let c = 0; c < n; c++) { let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(N[r][c]) > Math.abs(N[piv][c])) piv = r; [N[c], N[piv]] = [N[piv], N[c]]; for (let r = 0; r < n; r++) { if (r === c) continue; const fc = N[r][c] / N[c][c]; for (let k = c; k <= n; k++) N[r][k] -= fc * N[c][k]; } }
      const nq = q.map((v, a) => v + N[a][n] / N[a][a] / dsc[a]);
      const rn = res(nq), ss = Math.sqrt(rn.reduce((s2, v) => s2 + v * v, 0) / rn.length);
      if (it > 0 && ss > rms) break;
      q = nq; r0 = rn; if (Math.abs(ss - rms) < 1e-12) { rms = ss; break; } rms = ss;
    }
    const meanD = pts.reduce((s2, x) => s2 + x[3], 0) / pts.length;
    K = { alpha: q.slice(0, 4), beta: q.slice(4), day, rms: rms * C, mean: meanD * C, points: pts.length };
    if (KLOB.size > 64) KLOB.clear();
    KLOB.set(day, K);
    return K;
  }

  /* ---- the frame on the air ---------------------------------------------------------------------------------------- */
  function timing(t        )      { const g = OR.gps(t), sf = Math.floor(g.tow / 6) % 5 + 1, page = Math.floor(g.tow / 30) % 25 + 1; return { tow: g.tow, week: g.week, subframe: sf, page, frameStart: g.tow - (g.tow % 30) }; }

  const api = { clock, osc, adjusting, upload, ephemeris, ephPos, fitEph, klobuchar, klobDelay, timing, MU, OMEGA_E, F_REL, CLOCKS };
  root.CinderGPSControl = api;
  if (root.CinderSim && root.CinderSim.Simulation) root.CinderSim.Simulation.gpsControl = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
