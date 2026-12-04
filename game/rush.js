/* GENERATED from src/rush.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* rush.ts (Incoming 7.264): a fast body's air, heard from its own flight.

   A body going fast through the air sheds a turbulent wake, and the wake's pressure is sound: the rush of a shell coming
   down, the roar of a falling bomb, the whoosh of a rocket, a bullet's zip. Until now the page made up the first and
   left the rest out. A round coming in played one take for every round (support-audio.js renderIncoming): a sine swept
   from 430 to 980 Hz with a 5.5 Hz wobble, put where it would land, started at a time worked out for a man standing on
   that spot; a gun shell's started a quarter of a second before its own burst and went on for two seconds after it; and
   a jet's bombs fell their twenty seconds in silence.

   Here the rush is one law, heard from the flight the battle gives the body:

     THE SOURCE    the wake's dipole, as loud as crack-field.js's zip has it (100 dB at a metre for a 7.62 bullet at
                   330 m/s, going as v^6 d^2 / r^2: Curle's dipole, EST), less the air's 1.2 dB a kilometre
                   (soundscape.js AIR.blast). Its sound is a hump about the wake's shedding frequency, f = St v / d with
                   St 0.2 (a blunt base's Strouhal number, EST), and a broad band three times higher; it flutters slowly
                   as the body yaws on its way (one wavelength in 300 calibres, 15 % deep, EST).
     THE FLIGHT    what the body sends at the moment tau, from where it was then, x(tau), reaches the listener at
                   t = tau + |L - x(tau)| / c, c the speed of sound in the battle's air. Each moment of the source is
                   laid in the take at its own arrival, and that one rule is all of it: a body coming on packs what it
                   sends into less time, so it is heard higher and louder by 1 / (1 - M cos theta) (theta between its
                   way and the line to the listener); going away, lower and softer; and for a listener off its line,
                   cos theta falls as it comes in, so the rush slides down as it lands. Faster than sound the arrivals
                   fold back on themselves (what it sent last reaches him first); where they fold, its cone reaches
                   him, and that is the crack (crack-field.js nwave: Whitham's law, played as every crack is played).
     THE AIR       each moment dulled over its own path (gunaudio.js propagation's cutoff) and put on the ear's one law
                   by its loudest (gunaudio.js earAmp), as every report is.

   Heard from: every round coming in (sim.incoming, on its arc back from where it lands: ordnance.js shellPosition), and
   every bomb falling (sim.descending, flown forward by the battle's own rule: flight.js stepRound). The old whistle is
   refused at the tap. Nothing here writes to the battle or asks it anything but where its things are. Headless only
   the law and the render are loaded (the test's). Every figure is an estimate (EST) unless named. */
(function (root     ) {
  'use strict';
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const TAU = Math.PI * 2;
  const CF = ()      => root.CinderCrack || null;

  const RUSH      = root.CinderRushModel || (root.CinderRushModel = {});
  Object.assign(RUSH, {
    on: RUSH.on === undefined ? true : RUSH.on,
    st: .2, q: 1.3,                        // the wake's hump: its Strouhal number and its width (EST)
    broad: { k: 3, q: .7, g: .45 },        // the broad band over it: at k times the hump, its Q, its share (EST)
    flutter: { cal: 300, depth: .15 },     // the yaw's wavelength in calibres and how deep it beats the sound (EST)
    fLo: 45, fHi: 5000,                    // the hump is held between these (Hz)
    rMin: 1,                               // m: nothing is nearer than this
    airDb: .0012,                          // dB a metre (soundscape.js AIR.blast)
    sr: 16000,                             // the take's rate: the rush lives under 5 kHz, Doppler and all
    sre: 8000, block: 16,                  // the source's own rate, and how many of its moments to a look at the flight
    lookback: 12,                          // s before it lands that a round is first listened for
    perStep: 1,                            // takes made in one step of the battle at most
    below: 50,                             // dB under its loudest that a take starts at...
    under: 8,                              // ...or under the place's noise, whichever comes later
    fadeIn: .06, fadeOut: .004,            // s
    cap: 5,                                // the most a fold is let squeeze the rush (the shock is played as itself)
    zip: { db1: 100, v1: 330, d1: .00762 },// crack-field.js ZIP, when it is not loaded
    /* the bodies: diameter and length (m). The 81 mm bomb (M821-like, 0.5 m), the 122 mm shell (OF-462, 0.56 m), a
       500 lb bomb slick (Mk 82: 0.273 m, 2.2 m) and with its fins or ballute open (the 0.6 m^2 of passes.js's
       retarded drag: about 0.8 m across), a rocket (crack-field.js BODY.rocket) */
    bodies: { mortar: { d: .081, l: .5 }, gun: { d: .122, l: .56 }, air: { d: .273, l: 2.2 }, bomb: { d: .273, l: 2.2 },
      retarded: { d: .8, l: 2.2 }, rocket: { d: .084, l: .45 }, grenade: { d: .055, l: .1 } }                                            ,
    /* a rocket's motor as it burns: its roar at a metre and its band (EST: a sustainer of some 0.3 kg/s at 1,200 m/s
       has a jet of 0.2 MW, and a jet that small turns about 0.2 % of it into sound, 430 W: 146 dB of sound power, 135 dB
       at a metre; its noise broad, about 2 kHz as heard beside it) */
    motor: { db1: 135, f: 2000, q: .5 },
    rocketRate: { sre: 16000, sr: 24000 },
    stats: { rounds: 0, stores: 0, rockets: 0, grenades: 0, renders: 0, played: 0, inaudible: 0, cracks: 0, refused: 0, again: 0, cut: 0, ms: 0 },
  });

  /* ---- the law ------------------------------------------------------------------------------------------------- */
  function zipLaw()      { const C = CF(); return C && C.ZIP ? C.ZIP : RUSH.zip; }
  /* dB at r metres from a body of diameter d going at v */
  function levelAt(v        , d        , r        )         {
    const Z = zipLaw(), rr = Math.max(RUSH.rMin, r);
    return Z.db1 + 60 * Math.log10(Math.max(1, v) / Z.v1) + 20 * Math.log10(d / Z.d1) - 20 * Math.log10(rr) - RUSH.airDb * rr;
  }
  /* the wake's shedding frequency (Hz) */
  function bandOf(v        , d        )         { return clamp(RUSH.st * v / d, RUSH.fLo, RUSH.fHi); }
  /* what the air leaves of the top of a sound over r metres: the cutoff every sound in the open is given (gunaudio.js
     propagation: 20 kHz e^(-r / 130 m), held between 620 Hz and 20 kHz), worked here without the rest of that call (the
     place's answer, worked there each time, was most of a take's cost when asked at every thirty-second sample) */
  function cutoffAt(r        )         { return clamp(20000 * Math.exp(-r / 130), 620, 20000); }
  /* white noise through a band-pass of Q at f keeps sqrt(pi f / (2 Q) / (sr / 2)) of its RMS (its noise bandwidth):
     the gain that puts the band back at an RMS of one */
  const bandNorm = (f        , q        , sr        ) => 1 / (Math.sqrt(1 / 3) * Math.sqrt(Math.PI * f / (q * sr)));

  /* ---- the take's two loops (flat, their arrays handed in: the page's thread runs them for every round) ---------- */
  /* The source at the rate sre: white noise through the wake's hump and the broad band (each brought to an RMS of one,
     then shared), the air over each moment's own path, the law's level and the yaw's flutter, each worked once a block
     and run straight across it. Fills T (when each moment arrives) and W (what it sends, as it arrives: 1 = 100 dB). */
  function source(T              , W              , N        , NB        , BL        , sre        , ts        , t1        , c        ,
    d        , BR              , BV              , seed        , motor     )       {
    const Z = zipLaw(), K = Math.pow(10, (Z.db1 + 20 * Math.log10(d / Z.d1) - 100) / 20) / (Z.v1 * Z.v1 * Z.v1), ka = RUSH.airDb * Math.LN10 / 20;
    const gB = RUSH.broad.g, gN = 1 / Math.sqrt(1 + gB * gB), dep = RUSH.flutter.depth, rMin = RUSH.rMin, q = RUSH.q, qb = RUSH.broad.q, kb = RUSH.broad.k;
    const amp = (v        , r        ) => { const rr = r > rMin ? r : rMin, vv = v > 1 ? v : 1; return K * vv * vv * vv / rr * Math.exp(-ka * rr); };
    let st = seed | 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0, u1 = 0, u2 = 0, w1 = 0, w2 = 0, lp = 0, ph = (seed % 6283) / 1000, m1 = 0, m2 = 0, e1 = 0, e2 = 0;
    /* a motor burning (a rocket's): its roar a third band, from the same place, while it burns (motor.until, battle time) */
    const MK = motor ? Math.pow(10, (motor.db1 - 100) / 20) : 0;
    for (let b = 0, k = 0; b < NB - 1 && k < N; b++) {
      const v = BV[b], r = BR[b], f = bandOf(v, d), fb = Math.min(kb * f, .4 * sre);
      let w = TAU * Math.min(f, .45 * sre) / sre, al = Math.sin(w) / (2 * q), n0 = 1 + al, g1 = bandNorm(f, q, sre) * gN;
      const p0 = al / n0 * g1, pa1 = -2 * Math.cos(w) / n0, pa2 = (1 - al) / n0;
      w = TAU * Math.min(fb, .45 * sre) / sre; al = Math.sin(w) / (2 * qb); n0 = 1 + al; g1 = bandNorm(fb, qb, sre) * gB * gN;
      const q0 = al / n0 * g1, qa1 = -2 * Math.cos(w) / n0, qa2 = (1 - al) / n0;
      const A0 = amp(v, r), A1 = amp(BV[b + 1], BR[b + 1]), dA = (A1 - A0) / BL;
      const fc = Math.exp(-TAU * Math.min(cutoffAt(r), .45 * sre) / sre), dph = TAU * (v / (RUSH.flutter.cal * d)) / sre;
      const F0 = 1 + dep * Math.sin(ph), dF = (1 + dep * Math.sin(ph + dph * BL) - F0) / BL;
      const r0 = BR[b], dr = (BR[b + 1] - r0) / BL;
      let c0 = 0, ca1 = 0, ca2 = 0, MA0 = 0, dMA = 0;
      if (motor && ts + k / sre < motor.until) {
        const fm = Math.min(motor.f, .45 * sre), wm = TAU * fm / sre, alm = Math.sin(wm) / (2 * motor.q), nm = 1 + alm;
        c0 = alm / nm * bandNorm(fm, motor.q, sre); ca1 = -2 * Math.cos(wm) / nm; ca2 = (1 - alm) / nm;
        const ka2 = (rr        ) => MK / Math.max(rMin, rr) * Math.exp(-ka * Math.max(rMin, rr));
        MA0 = ka2(r); dMA = (ka2(BR[b + 1]) - MA0) / BL;
      }
      for (let i = 0; i < BL && k < N; i++, k++) {
        const tau = ts + k / sre;
        T[k] = (tau < t1 ? tau : t1) + (r0 + dr * i) / c;
        st = st + 0x6D2B79F5 | 0; let t = Math.imul(st ^ st >>> 15, 1 | st); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        const nz = ((t ^ t >>> 14) >>> 0) / 2147483648 - 1;
        const s1 = p0 * (nz - x2) - pa1 * y1 - pa2 * y2; x2 = x1; x1 = nz; y2 = y1; y1 = s1;   // b2 = -b0
        const s2 = q0 * (nz - w2) - qa1 * u1 - qa2 * u2; w2 = w1; w1 = nz; u2 = u1; u1 = s2;
        let s = (s1 + s2) * (A0 + dA * i) * (F0 + dF * i);
        if (c0 !== 0) { const sm = c0 * (nz - e2) - ca1 * m1 - ca2 * m2; e2 = e1; e1 = nz; m2 = m1; m1 = sm; s += sm * (MA0 + dMA * i); }
        lp = s + fc * (lp - s);                                                // the air over its own path
        W[k] = lp;
      }
      ph += dph * BL;
    }
  }
  /* One run of the flight whose arrivals go one way (a0 to b0), read back at the take's own times between the two
     moments each falls between, times d tau / d t (held at cap). */
  function resample(T              , W              , a0        , b0        , out              , M        , tmin        , sr        , sre        , cap        )       {
    const up = T[b0] >= T[a0], n = b0 - a0, dtau = 1 / sre;
    for (let i = 0; i < n; i++) {
      const ka = up ? a0 + i : b0 - i, kb = up ? ka + 1 : ka - 1, ta = T[ka], tb = T[kb], span = tb - ta;
      if (!(span > 0)) continue;
      const sq = dtau / span < cap ? dtau / span : cap, wa = W[ka], dw = W[kb] - wa;
      let j = Math.ceil((ta - tmin) * sr); if (j < 0) j = 0;
      const j1 = Math.floor((tb - tmin) * sr);
      for (; j <= j1 && j < M; j++) out[j] += (wa + dw * (((tmin + j / sr) - ta) / span)) * sq;
    }
  }

  const SCR      = { T: null, W: null, B: null };
  /* ---- the take ------------------------------------------------------------------------------------------------ */
  /* What a listener at L hears of a flight. `path(tau, out)` puts where the body is at battle time tau and its
     velocity in out (x, y, z, vx, vy, vz) for tau in [o.t0, o.t1]; o.d and o.l are its body, o.c the speed of sound,
     o.floor the place's noise (dB), o.seed its own stream. Returns null when none of it would be heard; else the take
     (peak 1), its rate, the battle time of its first sample (at) and of its last (end), its loudest at the ear (peak,
     dB), where it was sent from at its loudest (loud) and how far that was (D), and the crack where its arrivals fold
     (crack: t, x, y, z, M, D, r) or null. */
  function render(path                                 , L     , o     )      {
    const t00 = Date.now();
    const sr = o.sr || RUSH.sr, c = o.c || 343, d = o.d, P      = {}, lz = L.z || 0;
    const t0 = o.t0, t1 = o.t1;
    if (!(t1 > t0) || !(d > 0)) return null;
    /* where to start: a look along the flight at its level here, every twentieth of a second */
    let Lmax = -Infinity;
    const look           = [];
    for (let tau = t0; tau <= t1 + 1e-9; tau += .05) {
      path(Math.min(tau, t1), P);
      const r = Math.hypot(L.x - P.x, L.y - P.y, lz - P.z), v = Math.hypot(P.vx, P.vy, P.vz);
      let lv = levelAt(v, d, r);
      if (o.motor && tau < o.motor.until) { const lm = o.motor.db1 - 20 * Math.log10(Math.max(RUSH.rMin, r)) - RUSH.airDb * r; lv = lm > lv ? lm : lv; }
      look.push(lv); if (lv > Lmax) Lmax = lv;
    }
    const floor = Number.isFinite(o.floor) ? o.floor : -Infinity;
    if (Lmax < floor - RUSH.under) return null;
    const from = Math.max(Lmax - RUSH.below, floor - RUSH.under);
    let k0 = 0; while (k0 < look.length - 1 && look[k0] < from) k0++;
    const ts = Math.min(t1 - .05, t0 + Math.max(0, k0 - 1) * .05);
    /* the source, moment by moment, at its own rate (RUSH.sre: what a body sends lies under a quarter of it), where it
       was and when what it sent then arrives here. The flight is asked where it is every BL moments (2 ms) and the
       distance run straight between: it bends by micrometres in that time. */
    const sre = o.sre || RUSH.sre, BL = RUSH.block;
    const N = Math.max(4, Math.ceil((t1 - ts) * sre) + 1), NB = Math.ceil(N / BL) + 1;
    /* the moments' arrays kept from take to take (a twelve-second flight is a megabyte of them, and made afresh for every
       round they were the page's collector's work in a barrage); only the take itself is new */
    if (!SCR.T || SCR.T.length < N) { SCR.T = new Float64Array(Math.ceil(N * 1.25)); SCR.W = new Float32Array(SCR.T.length); }
    if (!SCR.B || SCR.B.length < NB * 5) SCR.B = new Float64Array(Math.ceil(NB * 1.25) * 5);
    const T = SCR.T, W = SCR.W, BX = SCR.B.subarray(0, NB), BY = SCR.B.subarray(NB, 2 * NB), BZ = SCR.B.subarray(2 * NB, 3 * NB), BR = SCR.B.subarray(3 * NB, 4 * NB), BV = SCR.B.subarray(4 * NB, 5 * NB);
    for (let b = 0; b < NB; b++) {
      path(Math.min(t1, ts + b * BL / sre), P);
      const dx = L.x - P.x, dy = L.y - P.y, dz = lz - P.z;
      BX[b] = P.x; BY[b] = P.y; BZ[b] = P.z; BR[b] = Math.max(1e-3, Math.sqrt(dx * dx + dy * dy + dz * dz)); BV[b] = Math.sqrt(P.vx * P.vx + P.vy * P.vy + P.vz * P.vz);
    }
    source(T, W, N, NB, BL, sre, ts, t1, c, d, BR, BV, (o.seed | 0) || 1, o.motor || null);
    /* the take: each run of the flight whose arrivals go one way (all of it, below the speed of sound) read back at the
       take's own times, by where they fall between two moments sent; the squeeze between them (d tau / d t) is the
       Doppler's loudness, held at `cap` where the arrivals fold */
    let tmin = Infinity, tmax = -Infinity;
    for (let k = 0; k < N; k++) { if (T[k] < tmin) tmin = T[k]; if (T[k] > tmax) tmax = T[k]; }
    const M = Math.max(2, Math.ceil((tmax - tmin) * sr) + 2), out = new Float32Array(M);
    let pk = 0, pkK = 0, a0 = 0, crack      = null;
    for (let k = 1; k < N; k++) {
      const up = T[k] >= T[k - 1];
      const nextUp = k + 1 < N ? T[k + 1] >= T[k] : up;
      if (k === N - 1 || up !== nextUp) {
        resample(T, W, a0, k, out, M, tmin, sr, sre, RUSH.cap);
        /* a fold from coming on faster than sound to not: the first arrival, its cone reaching him */
        if (!up && nextUp && k < N - 1 && !crack) {
          const C = CF(), b = Math.min(NB - 1, Math.round(k / BL)), Mk = BV[b] / c;
          const D = Math.hypot(L.x - BX[b], L.y - BY[b], lz - BZ[b]);
          if (C && C.nwave && Mk > 1) { const r = D * Math.sqrt(Mk * Mk - 1) / Mk; crack = { t: T[k], x: BX[b], y: BY[b], z: BZ[b], M: Mk, D, r, N: C.nwave(d, o.l || 5 * d, Mk, r, c) }; }
        }
        a0 = k;
      }
    }
    /* the ends: in from nothing, and out at its burst */
    const fi = Math.min(M, Math.round(RUSH.fadeIn * sr)), fo = Math.min(M, Math.round(RUSH.fadeOut * sr));
    for (let j = 0; j < fi; j++) out[j] *= j / fi;
    /* it ends where its burst is heard: what a round faster than sound sent from far off reaches a man after its own
       burst, under it, and is left to the burst */
    const last = Math.min(M - 1, Math.round((T[N - 1] - tmin) * sr));
    for (let j = 0; j < fo; j++) { const q = last - j; if (q >= 0) out[q] *= j / fo; }
    const take = out.subarray(0, last + 1);
    for (let j = 0; j < take.length; j++) { const v = take[j] < 0 ? -take[j] : take[j]; if (v > pk) { pk = v; } }
    if (!(pk > 0)) return null;
    /* where it was loudest: the moment sent nearest the take's loudest arrival (by its level at its arrival) */
    let best = -Infinity;
    for (let b = 0; b < NB; b++) { const lv = levelAt(BV[b], d, BR[b]); if (lv > best) { best = lv; pkK = b; } }
    for (let j = 0; j < take.length; j++) take[j] /= pk;
    RUSH.stats.renders++; RUSH.stats.ms += Date.now() - t00;
    return { data: take, sr, at: tmin, end: T[N - 1], peak: 100 + 20 * Math.log10(pk), loud: { x: BX[pkK], y: BY[pkK], z: BZ[pkK] },
      D: BR[pkK], crack, n: N };
  }

  /* ---- the flights --------------------------------------------------------------------------------------------- */
  /* A round coming in: on its arc back from where it lands (ordnance.js shellPosition, the battle's one account of where
     it is), from the moment it is first listened for to its burst. */
  function shellPath(s     , shell     ) {
    const arc = s.shellArc ? s.shellArc(shell) : null;
    if (arc) return (tau        , out     ) => { arc(tau, out); };
    return (tau        , out     ) => {
      const p = s.shellPosition(shell, Math.min(tau, shell.at - 1e-4), true);
      if (p) { out.x = p.x; out.y = p.y; out.z = p.z; out.vx = p.vx; out.vy = p.vy; out.vz = p.vz; }
      else { out.x = shell.x; out.y = shell.y; out.z = s.heightAt ? s.heightAt(shell.x, shell.y) || 0 : 0; out.vx = out.vy = 0; out.vz = -1; }
    };
  }
  function bodyOfShell(shell     ) { return RUSH.bodies[shell.kind] || RUSH.bodies.gun; }
  /* A bomb falling: flown forward from where it is by the same steps the battle flies it (flight.js stepRound: its drag,
     the battle's air and wind), to the ground; its path read between the steps. */
  function storePath(s     , b     ) {
    const FL = root.CinderFlight, dt = .02, o      = { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, drag: b.drag || 0, t: 0, motor: null, air: b.air ? true : null };
    const pts           = [];
    const g = (x        , y        ) => FL && FL.ground ? FL.ground(s, x, y) : s.heightAt ? s.heightAt(x, y) || 0 : 0;
    let t = 0, land = -1;
    pts.push(t, o.x, o.y, o.z, o.vx, o.vy, o.vz);
    while (t < 90) {
      if (FL && FL.stepRound) FL.stepRound(s, o, dt); else { o.vz -= 9.81 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; }
      t += dt;
      pts.push(t, o.x, o.y, o.z, o.vx, o.vy, o.vz);
      const gz = g(o.x, o.y);
      /* through the ground in this step: where in it the ground was met (the steps stay even; the last one ends under it) */
      if (o.z <= gz) { const p = pts.length - 14, hp = pts[p + 3] - g(pts[p + 1], pts[p + 2]); land = t - dt + dt * clamp(hp / Math.max(1e-6, hp - (o.z - gz)), 0, 1); break; }
    }
    if (land < 0) land = t;
    const n = pts.length / 7, t0 = s.time;
    const path = (tau        , out     ) => {
      const u = clamp((tau - t0) / dt, 0, n - 1), i = Math.min(n - 2, Math.floor(u)), f = u - i, A = i * 7, B = A + 7;
      out.x = pts[A + 1] + (pts[B + 1] - pts[A + 1]) * f; out.y = pts[A + 2] + (pts[B + 2] - pts[A + 2]) * f; out.z = pts[A + 3] + (pts[B + 3] - pts[A + 3]) * f;
      out.vx = pts[A + 4] + (pts[B + 4] - pts[A + 4]) * f; out.vy = pts[A + 5] + (pts[B + 5] - pts[A + 5]) * f; out.vz = pts[A + 6] + (pts[B + 6] - pts[A + 6]) * f;
    };
    return { path, at: t0 + land, t0 };
  }

  /* A path read between states kept every dt from t0 (t, x, y, z, vx, vy, vz to a state). */
  function pathOf(pts          , dt        , t0        ) {
    const n = pts.length / 7;
    return (tau        , out     ) => {
      const u = clamp((tau - t0) / dt, 0, n - 1), i = Math.min(n - 2, Math.floor(u)), f = u - i, A = i * 7, B = A + 7;
      out.x = pts[A + 1] + (pts[B + 1] - pts[A + 1]) * f; out.y = pts[A + 2] + (pts[B + 2] - pts[A + 2]) * f; out.z = pts[A + 3] + (pts[B + 3] - pts[A + 3]) * f;
      out.vx = pts[A + 4] + (pts[B + 4] - pts[A + 4]) * f; out.vy = pts[A + 5] + (pts[B + 5] - pts[A + 5]) * f; out.vz = pts[A + 6] + (pts[B + 6] - pts[A + 6]) * f;
    };
  }
  /* A rocket in flight: flown on from where it is by the battle's own rule (flight.js flight: its motor as it has burned
     so far, timed on the flight's own clock, its drag, the battle's air), to the ground or four seconds; with when its
     motor stops. What it meets before then (a wall, a hull) ends it early, and the reader cuts its take there. */
  function rocketPath(s     , p     ) {
    const FL = root.CinderFlight; if (!FL || !FL.flight) return null;
    const dt = 1 / 240, pts           = [0, p.x, p.y, p.z, p.vx, p.vy, p.vz], M = p.motor;
    const m = M ? { to: M.to, burn: M.burn, startAt: M.startAt - s.time, spent: M.spent || 0, fin: M.fin, lead: M.lead, phi: M.phi } : null;
    const end = FL.flight(s, [p.x, p.y, p.z], [p.vx, p.vy, p.vz], p.drag || 0, m, dt, 4, (o     ) => { pts.push(o.t, o.x, o.y, o.z, o.vx, o.vy, o.vz); return false; }, false, true);
    const t0 = s.time;
    return { path: pathOf(pts, dt, t0), at: t0 + Math.max(dt, end.t), t0, until: m ? t0 + Math.max(0, m.startAt) + Math.max(0, m.burn - m.spent) : -Infinity };
  }
  /* A drone's grenade let go: it falls as drones.js lets it (gravity, the drone's own way at the moment it let go) */
  function fallPath(s     , m     ) {
    const g = s.heightAt ? s.heightAt(m.x, m.y) || 0 : 0, vz = m.vz || 0, vx = m.vx || 0, vy = m.vy || 0;
    const T = (vz + Math.sqrt(vz * vz + 19.62 * Math.max(0, m.z - g))) / 9.81, t0 = s.time, x0 = m.x, y0 = m.y, z0 = m.z;
    return { path: (tau        , out     ) => { const t = clamp(tau - t0, 0, T); out.x = x0 + vx * t; out.y = y0 + vy * t; out.z = z0 + vz * t - 4.905 * t * t; out.vx = vx; out.vy = vy; out.vz = vz - 9.81 * t; },
      at: t0 + T, t0 };
  }

  const API      = { RUSH, levelAt, bandOf, cutoffAt, render, shellPath, storePath, rocketPath, fallPath, bodyOfShell };
  root.CinderRush = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;

  /* ---- in the page: the reader ----------------------------------------------------------------------------------- */
  const TAP = root.CinderTap;
  if (!TAP || !TAP.afterStep) return;
  /* the old whistle: refused at the tap (the rush is heard from the battle's own rounds) */
  if (TAP.claim) TAP.claim('support-incoming', 'rush', function (type     , p     ) {
    if (RUSH.on !== true) { const bp = TAP.soundscapePlay && TAP.soundscapePlay(); if (bp) bp(type, p); return; }      // switched off: the old whistle
    RUSH.stats.refused++;
  });
  const SSk = () => root.CinderSoundscape || null;
  function player() { return typeof audio !== 'undefined' && audio && audio.player && (typeof audioOn === 'undefined' || audioOn) ? audio.player : null; }
  const smooth = (got        , floor        ) => { const S = SSk() && SSk().listening || { fadeFrom: -3, fadeTo: 9 }, t = clamp((got - floor - S.fadeFrom) / (S.fadeTo - S.fadeFrom), 0, 1); return t * t * (3 - 2 * t); };
  /* the speed of sound where it is heard: the battle's air at that height (sound-air.js cAir), else 343 */
  function cOf(s     , z        ) { const SA = root.CinderSoundAir; return SA && SA.cAir && SA.SA && SA.SA.on !== false && s && s.map ? SA.cAir(s, z) || 343 : 343; }
  /* the audio time of battle time t: the step's own time on the tap's clock, moved on by t's place after it */
  function slopeOf() { const O = TAP.offline, K = TAP.clock; return O ? O.speed : K && K.ok ? K.r : 1; }
  const HEARD                    = new WeakMap(), FLYING        = [];
  let lastSim      = null, seq = 0;

  function play(pl     , s     , R     , L     , what     ) {
    const SS = SSk();
    const pl0 = SS.place({ x: R.loud.x, y: R.loud.y }, R.loud.z, L), loss = SS.lossOf ? SS.lossOf(pl0, 'blast') : 0;
    const db = R.peak - loss, a = smooth(db, pl0.floor);
    if (a < .02) { RUSH.stats.inaudible++; return null; }
    const now = pl.ctx.currentTime, slope = slopeOf(), base = TAP.mapTime(s.time, now);
    /* laid so that it ends as the burst arrives (at a battle's own speed, also so that it starts as it should) */
    const dur = R.data.length / R.sr, endW = base + (R.end - s.time) / slope;
    let when = endW - (R.end - R.at), data = R.data;
    if (when < now) {
      const cut = Math.floor((now - when) * R.sr);
      if (cut >= data.length - R.sr * .05) return null;
      data = data.subarray(cut);
      const fi = Math.min(data.length, Math.round(.03 * R.sr)), d2 = new Float32Array(data);
      for (let j = 0; j < fi; j++) d2[j] *= j / fi;
      data = d2; when = now;
    }
    const buf = pl.ctx.createBuffer(1, data.length, R.sr); buf.copyToChannel(data, 0);
    const G = root.CinderGunAudio, vol = Math.min(1.2, (G && G.earAmp ? G.earAmp(db) : .3) * a);
    const src = pl.play(buf, { distance: R.D, reference: 1e9, pan: pl0.pan, occluded: pl0.occluded, muffled: pl0.muffled, indoor: pl0.indoor,
      env: pl0.env, env2: pl0.env2, wet2: pl0.wet2, when, skipDelay: true, rate: 1, volume: vol, db, dx: pl0.dx, dy: pl0.dy, listener: pl0.listener }, 'rush');
    if (src) RUSH.stats.played++;
    if (R.crack) crackOf(pl, s, R.crack, L, what, base, slope);
    if (RUSH.log) { RUSH.log.push({ t: s.time, what, at: R.at, end: R.end, peak: R.peak, db, vol, D: R.D, crack: R.crack ? { t: R.crack.t, M: R.crack.M, D: R.crack.D } : null, played: !!src, L: { x: L.x, y: L.y, z: L.z } }); if (RUSH.log.length > 400) RUSH.log.shift(); }
    return src;
  }
  /* the crack where the arrivals fold, played as crack-field.js plays every crack (its levels, its takes) */
  function crackOf(pl     , s     , K     , L     , what     , base        , slope        ) {
    const C = CF(), SS = SSk(); if (!C || !C.LV || !C.ANCHOR || !C.renderN) return;
    const pl0 = SS.place({ x: K.x, y: K.y }, K.z, L), loss = SS.lossOf ? SS.lossOf(pl0, 'crack') : 0, LV = C.LV, N = K.N;
    const db = N.eq - LV.air * K.D - loss, a = smooth(db, pl0.floor); if (a < .02) return;
    const take = C.renderN(N.T, C.riseOf(N.dp), pl.sr, 7262, (seq++) % 3), b = pl.ctx.createBuffer(1, take.length, pl.sr); b.copyToChannel(take, 0);
    const vol = Math.min(LV.cap, LV.anchor * N.dp / C.ANCHOR.dp * Math.pow(10, -(LV.air * K.D + loss) / 20) * a);
    const when = Math.max(pl.ctx.currentTime, base + (K.t - s.time) / slope - C.NB.onset);
    const pk = 20 * Math.log10(Math.max(1e-9, N.dp) / 2e-5) - LV.air * K.D - loss;
    if (pl.play(b, { distance: K.D, reference: 1e9, pan: pl0.pan, occluded: pl0.occluded, muffled: pl0.muffled, indoor: pl0.indoor, env: pl0.env, env2: pl0.env2, wet2: pl0.wet2,
      when, skipDelay: true, rate: 1, volume: vol, db, pk, dx: pl0.dx, dy: pl0.dy, listener: pl0.listener }, 'crack')) RUSH.stats.cracks++;
  }

  function hearShell(pl     , s     , shell     , L     ) {
    const B = bodyOfShell(shell), t0 = Math.max(s.time, shell.at - RUSH.lookback);
    const SS = SSk(), floor = SS.place ? SS.place({ x: shell.x, y: shell.y }, s.heightAt ? s.heightAt(shell.x, shell.y) || 0 : 0, L).floor : 30;
    const R = render(shellPath(s, shell), L, { t0, t1: shell.at, d: B.d, l: B.l, c: cOf(s, L.z || 0), floor, seed: Math.round(shell.x * 97 + shell.y * 131 + shell.at * 1000) });
    RUSH.stats.rounds++;
    if (!R) { RUSH.stats.inaudible++; return null; }
    return play(pl, s, R, L, 'round:' + shell.kind);
  }
  function hearRocket(pl     , s     , p     , L     , F     ) {
    const B = RUSH.bodies.rocket, R0 = RUSH.rocketRate, SS = SSk(), floor = SS.place ? SS.place({ x: p.x, y: p.y }, p.z, L).floor : 30;
    const R = render(F.path, L, { t0: s.time, t1: F.at, d: B.d, l: B.l, c: cOf(s, L.z || 0), floor, seed: Math.round(p.x * 41 + p.y * 53 + s.time * 1000),
      sre: R0.sre, sr: R0.sr, motor: F.until > s.time ? { until: F.until, db1: RUSH.motor.db1, f: RUSH.motor.f, q: RUSH.motor.q } : null });
    RUSH.stats.rockets++;
    if (!R) { RUSH.stats.inaudible++; return null; }
    return play(pl, s, R, L, 'rocket');
  }
  function hearGrenade(pl     , s     , m     , L     , F     ) {
    const B = RUSH.bodies.grenade, SS = SSk(), floor = SS.place ? SS.place({ x: m.x, y: m.y }, m.z, L).floor : 30;
    const R = render(F.path, L, { t0: s.time, t1: F.at, d: B.d, l: B.l, c: cOf(s, L.z || 0), floor, seed: Math.round(m.x * 29 + m.y * 31 + s.time * 1000) });
    RUSH.stats.grenades++;
    if (!R) { RUSH.stats.inaudible++; return null; }
    return play(pl, s, R, L, 'grenade');
  }
  function hearStore(pl     , s     , b     , L     , F     ) {
    const B = b.retarded ? RUSH.bodies.retarded : RUSH.bodies.bomb;
    const SS = SSk(), floor = SS.place ? SS.place({ x: b.x, y: b.y }, b.z, L).floor : 30;
    const R = render(F.path, L, { t0: s.time, t1: F.at, d: B.d, l: B.l, c: cOf(s, L.z || 0), floor, seed: Math.round(b.x * 61 + b.y * 89 + F.at * 1000) });
    RUSH.stats.stores++;
    if (!R) { RUSH.stats.inaudible++; return null; }
    return play(pl, s, R, L, b.retarded ? 'bomb:retarded' : 'bomb');
  }

  TAP.afterStep(function (s     ) {
    const heard = typeof sim !== 'undefined' ? sim : null; if (!TAP.stub && s !== heard) return;
    if (RUSH.on !== true) return;
    if (s !== lastSim) lastSim = s;
    const pl = player(), SS = SSk();
    if (!pl || !SS || !SS.listener || !SS.place) return;
    let L      = null, budget = RUSH.perStep;
    /* the rounds coming in, each once it is within the lookback of its landing; again if its landing is moved. A take
       is a few milliseconds of the page's thread, so a step makes at most `perStep` of them: a round is listened for
       twelve seconds before it lands and first heard some five before, so the rest wait a step or two for theirs. */
    if (s.incoming && s.incoming.length && s.shellPosition) for (const shell of s.incoming) {
      if (budget <= 0) break;
      if (!shell.descent || s.time < shell.at - RUSH.lookback || s.time >= shell.at) continue;
      const h = HEARD.get(shell);
      if (h && h.at === shell.at) continue;
      if (h && h.src) { try { h.src.stop(); } catch (e) { } RUSH.stats.again++; }
      L = L || SS.listener();
      HEARD.set(shell, { at: shell.at, src: hearShell(pl, s, shell, L) }); budget--;
    }
    /* the bombs falling, each once it is within the lookback of the ground */
    if (s.descending && s.descending.length) for (const b of s.descending) {
      if (budget <= 0) break;
      let h = HEARD.get(b);
      if (h && h.done) continue;
      if (!h) { h = { F: storePath(s, b) }; HEARD.set(b, h); }
      if (s.time < h.F.at - RUSH.lookback) continue;
      if (Math.abs(h.F.t0 - s.time) > .25) h.F = storePath(s, b);           // flown forward again from where it is now
      L = L || SS.listener();
      h.done = true; h.src = hearStore(pl, s, b, L, h.F); budget--;
    }
    /* rockets, each once, when first seen; cut where it ends if it ends early (in a wall, on a hull: its burst is heard
       there) */
    if (FLYING.length) {
      const now = new Set(s.projectiles || []);
      for (let i = FLYING.length - 1; i >= 0; i--) {
        const f = FLYING[i];
        if (now.has(f.p)) { f.x = f.p.x; f.y = f.p.y; f.z = f.p.z; continue; }
        FLYING.splice(i, 1);
        if (f.src && s.time < f.F.at - .02) {
          L = L || SS.listener();
          const D = Math.hypot(L.x - f.x, L.y - f.y, (L.z || 0) - f.z), when = TAP.mapTime(s.time, pl.ctx.currentTime) + D / cOf(s, L.z || 0) / slopeOf();
          try { f.src.stop(Math.max(pl.ctx.currentTime, when)); RUSH.stats.cut++; } catch (e) { }
        }
      }
    }
    if (s.projectiles && s.projectiles.length) for (const p of s.projectiles) {
      if (budget <= 0) break;
      if (p.kind !== 'rocket' || HEARD.has(p)) continue;
      const F = rocketPath(s, p); HEARD.set(p, { done: true });
      if (!F) continue;
      L = L || SS.listener();
      const src = hearRocket(pl, s, p, L, F); budget--;
      if (src) FLYING.push({ p, F, src, x: p.x, y: p.y, z: p.z });
    }
    /* a drone's grenades as they fall */
    const DM = s.drones && s.drones.munitions;
    if (DM && DM.length) for (const m of DM) {
      if (budget <= 0) break;
      if (HEARD.has(m)) continue;
      HEARD.set(m, { done: true });
      L = L || SS.listener();
      hearGrenade(pl, s, m, L, fallPath(s, m)); budget--;
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
