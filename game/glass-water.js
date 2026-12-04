/* GENERATED from src/glass-water.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Rain on the glass (7.155). The water on an aeroplane's windscreen, drop by drop: each one sits pinned by its contact
   line until the air over the glass, its weight down the slope and the aeroplane's own pull on it together pull harder
   than the line holds; then it slides, takes in any drop it meets, and leaves over the glass's edge. The rain lays new
   water on the glass by what it brings to it; the drops dry slowly. As a pilot's video shows it: a windscreen thick with
   drops from the rain before, still while the engine is cold; the propeller's wash, once it runs, drives them up and
   across the glass in streaks, and the glass is clear in a quarter of a minute. Nothing here is fitted to the video: the
   figures are the physics' own, or marked EST.

   THE GLASS  the type's own curved glass (c172.ts): a drop's place is u up its middle and v across it round its curve
              (m); at each place its outward normal and its ways up and across; the run of air before it (the boundary
              layer's, m). The felt force, the air and the rain are each taken along the glass where the drop is.
   A DROP     a cap of water on the glass: contact radius a, contact angle 70 deg (acrylic's, EST), its volume
              V = (pi a^3 / 3)(2 - 3 cos t + cos^3 t) / sin^3 t and its height h = a (1 - cos t) / sin t.
   HELD       by its contact line, Furmidge's retention F = k gamma 2a (cos tR - cos tA), k = 24 / pi^3 (ElSherbini and
              Jacobi 2006), gamma 0.072 N/m, acrylic's advancing angle 80 deg and receding 60 deg (EST, clean PMMA).
   PULLED     by the air over the glass, D = 1/2 rho u^2 Cd (2a h), Cd 1.2 (a bump on a wall, EST), u the air's speed at half
              the drop's height in the boundary layer (a seventh-power profile, its thickness 0.37 x Re_x^-0.2 over the run
              of the cowling before it): the propeller's slipstream, v = sqrt(V^2 + 2T / (rho A)), turned across the glass
              by its swirl, v_t = Q / (rho A v 0.7R) (the torque the shaft hands the air), or the airspeed where there is
              no thrust; and by the felt force on its mass, -m f: its weight down the slope, the aeroplane's run pressing
              it back.
   SLIDES     at (F - F_held) / (c eta a) past its hold, c 60 (the contact line's and the bulk's dissipation, EST).
   MERGES     with any drop it touches: their water one drop, at their mean place by volume.
   LEAVES     over the glass's edges: over the top, down onto the deck, off the sides.
   RAIN       lays water at the rain's liquid water content W = R / (3.6e6 v_fall) times the rain's speed into the glass
              (its fall, 6.5 m/s, and the aeroplane's own way through it): what falls on a drop joins it, what falls on the
              dry glass leaves drops of mean radius 0.6 mm (EST: a raindrop breaks on the glass), 20,000 at most at once, after which a
              new one joins its nearest; the rain is the battle's where the aeroplane is (radar.ts rainPoint: the sky's own,
              or the battle's RAIN and STORM). Raining when the battle begins, the glass begins as twenty minutes of it
              have left it.
   DRIES      by vapour's diffusion from it, dV/dt = -2 pi a Dv dc (1 + 0.3 Re^0.5) / rho_w, dc the saturated vapour's
              density less the air's (EST relative humidity 0.95 in rain, 0.75 after).
   Battle only: each drop is four numbers in its aeroplane's record (rec.glass); the page draws them (c172-cockpit.ts). */
(function (root     ) {
  'use strict';
  const Sim = root.CinderSim && root.CinderSim.Simulation; if (!Sim) return;
  const W = root.CinderWings, AIR = root.CinderAir, PI = Math.PI, DEG = PI / 180, G = 9.80665;
  const GM = Sim.glassModel || (Sim.glassModel = {});
  if (GM.on === undefined) GM.on = true;
  Object.assign(GM, Object.assign({
    theta: 70 * DEG, tA: 80 * DEG, tR: 60 * DEG, gamma: 0.072, k: 24 / (PI * PI * PI), cd: 1.2, eta: 1.0e-3, slide: 60,
    rhoW: 1000, fall: 6.5, aNew: 0.0006, aMin: 0.00015, aMax: 0.004, max: 20000, cell: 0.008, Dv: 2.5e-5, nu: 1.5e-5,
    rhRain: 0.95, rhDry: 0.75, wet: 1200, rainEvery: 1,
  }, GM));
  /* each type's windscreen. (Wet glass 7.156.1) The 172's is its own curved glass (c172.ts glass: L up its middle, its
     half-width round the curve at each height, a point's place, normal and ways up and across); 1.2 m of cowling before
     it. (Rain on the glass 7.155 laid the water on a flat board 0.64 m by 1.0 m at 26 deg, which the drawing then bent
     round the glass by eye: the board's corners stood off the glass, on the cabin's side walls and the deck.) A type
     without a glass of its own has the flat board, its points made here. */
  const C172 = root.CinderC172, flatAt = (P     ) => (u        , v        , o     ) => {
    if (u < 0 || u > P.L || Math.abs(v) > P.Wd / 2) return false;
    const c = Math.cos(P.slope), s = Math.sin(P.slope);
    o[0] = P.foot[0] - u * c; o[1] = P.foot[1] + u * s; o[2] = v; o[3] = s; o[4] = c; o[5] = 0; o[6] = -c; o[7] = s; o[8] = 0; o[9] = 0; o[10] = 0; o[11] = 1;
    return true;
  };
  if (!GM.panels) {
    const G = C172 && C172.glass;
    const c172rg      = G ? { L: G.L, Wd: 2 * G.halfMax, half: G.half, at: G.at, area: G.area, run: 1.2, foot: G.foot }
      : { L: 0.64, Wd: 1.0, slope: 26 * DEG, run: 1.2, foot: [-0.205, 0.336] };
    GM.panels = { c172rg };
  }
  for (const k in GM.panels) { const P = GM.panels[k]; if (!P.at) { P.at = flatAt(P); P.half = () => P.Wd / 2; P.area = P.L * P.Wd; } }

  const capV = (a        ) => { const t = GM.theta, c = Math.cos(t), s = Math.sin(t); return PI * a * a * a / 3 * (2 - 3 * c + c * c * c) / (s * s * s); };
  const capH = (a        ) => a * (1 - Math.cos(GM.theta)) / Math.sin(GM.theta);
  const aOfV = (V        ) => Math.cbrt(V / capV(1));
  /* the saturated vapour's density over water (kg/m3) at T (K): Magnus's pressure over the gas constant of vapour */
  const satRho = (T        ) => 610.94 * Math.exp(17.625 * (T - 273.15) / (T - 30.11)) / (461.5 * T);

  function make(sim     , rec     )      {
    const n = GM.max, P = GM.panels[rec.mark];
    let seed = ((sim.operationSeed || sim.seed || 1) * 2654435761 + String(rec.id).split('').reduce((s        , c        ) => s * 31 + c.charCodeAt(0), 7)) >>> 0;
    const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
    return rec.glass = { P, n: 0, u: new Float32Array(n), v: new Float32Array(n), a: new Float32Array(n), su: new Float32Array(n), sv: new Float32Array(n), rnd, rain: 0, rainT: -1e9, owed: 0, wetDone: false, left: 0, dried: 0, laid: 0 };
  }
  function add(g     , u        , v        , a        )       { if (g.n >= GM.max) return; const i = g.n++; g.u[i] = u; g.v[i] = v; g.a[i] = a; g.su[i] = 0; g.sv[i] = 0; }
  function drop(g     , i        )       { const j = --g.n; if (i !== j) { g.u[i] = g.u[j]; g.v[i] = g.v[j]; g.a[i] = g.a[j]; g.su[i] = g.su[j]; g.sv[i] = g.sv[j]; } }

  const C9 = new Float64Array(9);
  /* the air over the glass and the felt force, in the glass's own way up (u) and across to the right (v) */
  function flowOf(rec     , g     , out     )       {
    const b = rec.b, rho = b.rho || 1.225, V = Math.max(0, b.tas || 0);
    let T = 0, Q = 0, R = 0.965;
    for (const Pt of b.af.parts) for (const e of Pt.fx) if (e.def.name === 'propeller') { const w = b.s[e.off]; if (w > 0) { T = b.s[e.off + 2]; Q = b.s[e.off + 3]; } R = (e.fig.D || 1.93) / 2; }
    const A = PI * R * R, vs = Math.sqrt(V * V + 2 * Math.max(0, T) / (rho * A)), vt = vs > 0.5 ? Math.max(0, Q) / (rho * A * vs * 0.7 * R) : 0;
    out.U = vs; out.swirl = Math.atan2(vt, Math.max(0.5, vs)); out.rho = rho;
    /* (Wet glass) the felt force (specific force) in the body's axes (forward, right, down): each drop takes its share
       along its own bit of the glass (water), -m f, its weight down the glass where it stands, the run pressing it back */
    const F = b.felt; let f = [0, 0, -G];
    if (F && F.dt > 0) { W.dcm(b, C9); const fn = [F.an, F.ae, F.ad]; f = [C9[0] * fn[0] + C9[3] * fn[1] + C9[6] * fn[2], C9[1] * fn[0] + C9[4] * fn[1] + C9[7] * fn[2], C9[2] * fn[0] + C9[5] * fn[1] + C9[8] * fn[2]]; }
    out.f = f; out.fMag = Math.hypot(f[0], f[1], f[2]);
    /* the rain's way past the aeroplane: its fall less the aeroplane's own way, in the body's axes; how much of it a bit
       of the glass takes is its share along that bit's outward normal */
    if (W.dcm) { W.dcm(b, C9); const rn = [-b.vn, -b.ve, GM.fall - b.vd]; out.rb = [C9[0] * rn[0] + C9[3] * rn[1] + C9[6] * rn[2], C9[1] * rn[0] + C9[4] * rn[1] + C9[7] * rn[2], C9[2] * rn[0] + C9[5] * rn[1] + C9[8] * rn[2]]; }
    else out.rb = [0, 0, GM.fall];
  }
  /* (Wet glass) a point of the glass in the drawing's frame (forward, up, starboard) as the body's (forward, right, down) */
  const frd = (o     , k        ) => [o[k], o[k + 2], -o[k + 1]];
  /* the air over the glass at a point, along it: the slipstream running aft, turned about the propeller's axis by its
     swirl (round the axis, the way it turns at the top of the glass, to starboard; at the side, down), each part taken
     along the glass's ways up and across there */
  function airAlong(fl     , o     , out          )       {
    const ry = o[2], rd = -o[1], rr = Math.hypot(ry, rd) || 1, cw = Math.cos(fl.swirl), sw = Math.sin(fl.swirl);
    const a = [-cw, sw * (-rd / rr), sw * (ry / rr)], eu = frd(o, 6), ev = frd(o, 9);
    const au = a[0] * eu[0] + a[1] * eu[1] + a[2] * eu[2], av = a[0] * ev[0] + a[1] * ev[1] + a[2] * ev[2], l = Math.hypot(au, av) || 1;
    out[0] = au / l; out[1] = av / l;
  }

  const FL      = {}, O12 = new Float64Array(12);
  /* (the drops by the square of the glass each stands in, a square of GM.cell a side: a linked list in typed arrays, made
     anew where it is wanted) */
  let HEAD = new Int32Array(0), NEXT = new Int32Array(0);
  function gridOf(g     )       {
    const P = g.P, nu = Math.ceil(P.L / GM.cell) + 3, nv = Math.ceil(P.Wd / GM.cell) + 3, nc = nu * nv;
    if (HEAD.length < nc) HEAD = new Int32Array(nc);
    if (NEXT.length < GM.max) NEXT = new Int32Array(GM.max);
    HEAD.fill(-1, 0, nc); g.gnu = nu; g.gnv = nv;
    for (let i = 0; i < g.n; i++) { const c = cellOf(g, g.u[i], g.v[i]); NEXT[i] = HEAD[c]; HEAD[c] = i; }
  }
  const cellOf = (g     , u        , v        ) => Math.min(g.gnu - 1, Math.max(0, Math.floor(u / GM.cell) + 1)) * g.gnv + Math.min(g.gnv - 1, Math.max(0, Math.floor((v + g.P.Wd / 2) / GM.cell) + 1));
  /* the drop a new one of radius a at (u, v) touches (touching only), or the nearest round it, or -1 */
  function nearOf(g     , u        , v        , a        , touchingOnly         )         {
    const iu = Math.floor(u / GM.cell) + 1, iv = Math.floor((v + g.P.Wd / 2) / GM.cell) + 1; let best = -1, bd = 1e9;
    for (let du = -1; du <= 1; du++) for (let dv = -1; dv <= 1; dv++) {
      const cu = iu + du, cv = iv + dv; if (cu < 0 || cv < 0 || cu >= g.gnu || cv >= g.gnv) continue;
      for (let j = HEAD[cu * g.gnv + cv]; j >= 0; j = NEXT[j]) { if (j >= g.n) continue; const d = Math.hypot(g.u[j] - u, g.v[j] - v) - g.a[j] - a; if (d < bd) { bd = d; best = j; } }
    }
    return best >= 0 && (bd < 0 || !touchingOnly) ? best : -1;
  }
  /* one step of the glass's water (dt s) */
  function step(sim     , rec     , dt        )       {
    const g = rec.glass || make(sim, rec), P = g.P; if (!P || !rec.b || !P.at) return;
    /* the rain where it is, read once a second; a dry glass in dry air has nothing to do */
    const t = sim.time || 0;
    if (t - g.rainT >= GM.rainEvery) { g.rainT = t; const RD = root.CinderRadar; g.rain = RD && RD.rainPoint ? RD.rainPoint(sim, rec.p.x, rec.p.y, t) : 0; }
    if (!g.n && !(g.rain > 0)) { g.wetDone = true; return; }
    flowOf(rec, g, FL);
    /* (raining when the battle began: the glass as twenty minutes of the rain have left it, standing) */
    if (!g.wetDone) { g.wetDone = true; if (g.rain > 0) { const keep = { U: 0, swirl: 0, rho: FL.rho, f: [0, 0, -G], fMag: G, rb: [0, 0, GM.fall] }; for (let k = 0; k < GM.wet / 5; k++) water(sim, rec, g, P, keep, 5); } }
    water(sim, rec, g, P, FL, dt);
  }
  function water(sim     , rec     , g     , P     , fl     , dt        )       {
    /* -- the rain laid on the glass: a drop that lands on or against a drop joins it; one on the dry glass stands as a new
       drop, and when the glass holds all it can count, joins the nearest -- */
    /* (Wet glass) a place tried at random over the glass's bounds, kept by the share of the rain its bit of the glass
       takes (the rain along its outward normal, against the most any bit could take): so a side standing near upright,
       or a part the rain comes at slantwise, gathers less */
    if (g.rain > 0) {
      const lwc = g.rain / (3.6e6 * GM.fall), vNew = capV(GM.aNew), rb = fl.rb, rMax = Math.hypot(rb[0], rb[1], rb[2]);
      g.owed += lwc * rMax * P.L * P.Wd * dt / vNew;
      if (g.owed >= 1) {
        gridOf(g);
        while (g.owed >= 1) {
          g.owed -= 1;
          const a = Math.min(GM.aMax, Math.max(GM.aMin, -GM.aNew * Math.log(1 - g.rnd() * 0.999))), u = g.rnd() * P.L, v = (g.rnd() - 0.5) * P.Wd, keep = g.rnd();
          if (!P.at(u, v, O12)) continue;
          const nb = frd(O12, 3), into = -(rb[0] * nb[0] + rb[1] * nb[1] + rb[2] * nb[2]);
          if (!(into > keep * rMax)) continue;
          const j = nearOf(g, u, v, a, g.n < GM.max);
          if (j >= 0) { const Vj = capV(g.a[j]), Vn = capV(a), V = Vj + Vn; g.u[j] = (g.u[j] * Vj + u * Vn) / V; g.v[j] = (g.v[j] * Vj + v * Vn) / V; g.a[j] = Math.min(GM.aMax, aOfV(V)); }
          else if (g.n < GM.max) add(g, u, v, a);
          g.laid++;
        }
      }
    }
    /* -- the pull on a drop of radius a past its hold (N): the air at half its height, the felt force on its mass -- */
    const dBL = 0.37 * P.run * Math.pow(Math.max(1, fl.U * P.run / GM.nu), -0.2);
    const hold = GM.k * GM.gamma * 2 * (Math.cos(GM.tR) - Math.cos(GM.tA));
    const airAt = (h        ) => fl.U * Math.min(1, Math.pow(Math.max(1e-6, h / 2) / Math.max(1e-4, dBL), 1 / 7));
    /* (Wet glass) the pull on a drop where it stands: the felt force along that bit of the glass's ways up and across
       (gu, gv), the air along it (cu, cv) */
    const fb = fl.f, AL = [0, 0];
    const pullOf = (a        , gu        , gv        , cu        , cv        , o           ) => { const h = capH(a), m = GM.rhoW * capV(a), uL = airAt(h), D = 0.5 * fl.rho * uL * uL * GM.cd * 2 * a * h, Fu = -m * gu + D * cu, Fv = -m * gv + D * cv; if (o) { o[0] = Fu; o[1] = Fv; } return Math.hypot(Fu, Fv) - hold * a; };
    /* (the drag grows as a^2 and the weight as a^3, the hold as a: the smallest drop that could move anywhere on the glass
       now, its whole weight and the whole air along it, found once; only the drops bigger than it are looked at) */
    const pullMost = (a        ) => { const h = capH(a), uL = airAt(h); return GM.rhoW * capV(a) * fl.fMag + 0.5 * fl.rho * uL * uL * GM.cd * 2 * a * h - hold * a; };
    let ac = Infinity;
    if (pullMost(GM.aMax) > 0) { if (pullMost(GM.aMin) > 0) ac = 0; else { let lo = GM.aMin, hi = GM.aMax; for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (pullMost(mid) > 0) hi = mid; else lo = mid; } ac = hi; } }
    g.ac = ac;
    const F2 = [0, 0];
    let moved = 0;
    for (let i = 0; i < g.n; i++) {
      const a = g.a[i];
      if (a <= ac || !P.at(g.u[i], g.v[i], O12)) { g.su[i] = 0; g.sv[i] = 0; continue; }
      const eu = frd(O12, 6), ev = frd(O12, 9);
      airAlong(fl, O12, AL);
      const past = pullOf(a, fb[0] * eu[0] + fb[1] * eu[1] + fb[2] * eu[2], fb[0] * ev[0] + fb[1] * ev[1] + fb[2] * ev[2], AL[0], AL[1], F2), Fn = Math.hypot(F2[0], F2[1]);
      if (past > 0 && Fn > 0) { const sp = past / (GM.slide * GM.eta * a); g.su[i] = sp * F2[0] / Fn; g.sv[i] = sp * F2[1] / Fn; g.u[i] += g.su[i] * dt; g.v[i] += g.sv[i] * dt; moved++; }
      else { g.su[i] = 0; g.sv[i] = 0; }
      if (g.u[i] > P.L || g.u[i] < 0 || Math.abs(g.v[i]) > P.half(g.u[i])) { drop(g, i); i--; g.left++; }
    }
    /* -- drying, once a second of it -- */
    g.dryT = (g.dryT || 0) + dt;
    if (g.dryT >= 1) {
      const T = (AIR && AIR.airOf ? AIR.airOf(sim, -(rec.b.d || 0), {}).T : 288) || 288, dc = satRho(T) * (1 - (g.rain > 0 ? GM.rhRain : GM.rhDry)), ts = g.dryT, vMin = capV(GM.aMin) * 0.3;
      g.dryT = 0;
      for (let i = 0; i < g.n; i++) {
        const a = g.a[i], Re = airAt(capH(a)) * 2 * a / GM.nu, V1 = capV(a) - 2 * PI * a * GM.Dv * dc * (1 + 0.3 * Math.sqrt(Re)) / GM.rhoW * ts;
        if (V1 <= vMin) { drop(g, i); i--; g.dried++; continue; }
        g.a[i] = aOfV(V1);
      }
    }
    /* -- the drops that moved take in any they now touch: their water one drop at their mean place -- */
    if (!moved) return;
    gridOf(g);
    const gone = new Uint8Array(g.n);
    for (let i = 0; i < g.n; i++) {
      if (gone[i] || !(g.su[i] || g.sv[i])) continue;
      const iu = Math.floor(g.u[i] / GM.cell) + 1, iv = Math.floor((g.v[i] + P.Wd / 2) / GM.cell) + 1;
      for (let du = -1; du <= 1; du++) for (let dv = -1; dv <= 1; dv++) {
        const c1 = iu + du, c2 = iv + dv; if (c1 < 0 || c2 < 0 || c1 >= g.gnu || c2 >= g.gnv) continue;
        for (let j = HEAD[c1 * g.gnv + c2]; j >= 0; j = NEXT[j]) {
          if (j === i || gone[j]) continue;
          if (Math.hypot(g.u[i] - g.u[j], g.v[i] - g.v[j]) < g.a[i] + g.a[j]) {
            const Vi = capV(g.a[i]), Vj = capV(g.a[j]), V = Vi + Vj;
            g.u[i] = (g.u[i] * Vi + g.u[j] * Vj) / V; g.v[i] = (g.v[i] * Vi + g.v[j] * Vj) / V; g.a[i] = Math.min(GM.aMax, aOfV(V));
            g.su[i] = (g.su[i] * Vi + g.su[j] * Vj) / V; g.sv[i] = (g.sv[i] * Vi + g.sv[j] * Vj) / V; gone[j] = 1;
          }
        }
      }
    }
    for (let i = g.n - 1; i >= 0; i--) if (gone[i]) drop(g, i);
  }

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'planes.glass', reads: ['planes', 'weather'], writes: ['planes.glass'], phase: 'end', after: ['planes.fly'],
    when: (sim     ) => GM.on === true && !!(sim.planes && sim.planes.length),
    run(sim     , dt        ) { for (const rec of sim.planes) if (!rec.gone && rec.b && GM.panels[rec.mark]) step(sim, rec, dt); },
  });
  root.CinderGlassWater = { model: GM, step, capV, capH, satRho, flowOf, airAlong };
  if (typeof module !== 'undefined') module.exports = root.CinderGlassWater;
})(typeof globalThis !== 'undefined' ? globalThis : this);
