/* GENERATED from src/airrounds.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* airrounds.ts (Wings C1): the rounds a Wings aircraft's guns fire, flown through the air until they strike or fall.

   A gun (wings.ts, effect 'gun') only lets its rounds go, into its body's `fired`; here they fly. Each is a point mass
   under its weight and its drag, in the air the aircraft fly in:

       dv/dt = g - (rho / 2m) Cd(M) A |v - w| (v - w),   M = |v - w| / a

   with g the gravity of its height (CinderAir), rho and a the air's density and speed of sound there, w the wind (none
   unless the world gives one), A its cross-section (pi d^2 / 4) and Cd its drag coefficient at its Mach number. That
   coefficient is the standard G1 projectile's times the round's form factor ff: the G1 curve is the drag of the Aberdeen
   reference projectile (a flat-based bullet with a two-calibre ogive) measured from Mach 0 to 5, the shape every
   published G1 ballistic coefficient is reckoned against (the table as the BRL published it, here from py-ballisticcalc's
   drag_tables.py), and ff = (m / d^2) / BC, the round's sectional density over its coefficient (lb/in^2). Its shape is the
   physics of a bullet in air: a little drag below the sound barrier, a wall at it, and a slow fall beyond.

   Each round is stepped from its own time (the instant its gun let it go) to the world's, at most `H` a step, by the
   midpoint rule; it is gone when it has flown its life, or when it goes below the ground the world gives. Nothing here
   reads the battle: presentation and the air fights read it. */
(function (root     ) {
  'use strict';

  const AIR = root.CinderAir, DM = root.CinderDMath;
  if (!AIR || !DM) return;
  const PI = Math.PI, LB_IN2 = 703.0696;     /* kg/m^2 in one lb/in^2 */
  const H = 1 / 120;                          /* the longest step a round takes (s) */

  /* the G1 drag function: Mach, C_d */
  const G1M = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 0.725, 0.75, 0.775, 0.8, 0.825, 0.85, 0.875, 0.9, 0.925, 0.95, 0.975, 1, 1.025, 1.05, 1.075, 1.1, 1.125, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.45, 1.5, 1.55, 1.6, 1.65, 1.7, 1.75, 1.8, 1.85, 1.9, 1.95, 2, 2.05, 2.1, 2.15, 2.2, 2.25, 2.3, 2.35, 2.4, 2.45, 2.5, 2.6, 2.7, 2.8, 2.9, 3, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 4, 4.2, 4.4, 4.6, 4.8, 5];
  const G1C = [0.2629, 0.2558, 0.2487, 0.2413, 0.2344, 0.2278, 0.2214, 0.2155, 0.2104, 0.2061, 0.2032, 0.202, 0.2034, 0.2165, 0.223, 0.2313, 0.2417, 0.2546, 0.2706, 0.2901, 0.3136, 0.3415, 0.3734, 0.4084, 0.4448, 0.4805, 0.5136, 0.5427, 0.5677, 0.5883, 0.6053, 0.6191, 0.6393, 0.6518, 0.6589, 0.6621, 0.6625, 0.6607, 0.6573, 0.6528, 0.6474, 0.6413, 0.6347, 0.628, 0.621, 0.6141, 0.6072, 0.6003, 0.5934, 0.5867, 0.5804, 0.5743, 0.5685, 0.563, 0.5577, 0.5527, 0.5481, 0.5438, 0.5397, 0.5325, 0.5264, 0.5211, 0.5168, 0.5133, 0.5105, 0.5084, 0.5067, 0.5054, 0.504, 0.503, 0.5022, 0.5016, 0.501, 0.5006, 0.4998, 0.4995, 0.4992, 0.499, 0.4988];
  function cdG1(M        )         {
    if (!(M > 0)) return G1C[0];
    const n = G1M.length;
    if (M >= G1M[n - 1]) return G1C[n - 1];
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (G1M[m] <= M) lo = m; else hi = m; }
    return G1C[lo] + (G1C[hi] - G1C[lo]) * (M - G1M[lo]) / (G1M[hi] - G1M[lo]);
  }
  /* the form factor from a round's mass (kg), calibre (m) and published G1 ballistic coefficient (lb/in^2) */
  function formFactor(m        , d        , bc        )         { return (m / (d * d)) / LB_IN2 / bc; }

                                                                                                                                                                                                                                                                                                                   
  /* (the ground's height over the datum at east, north: the scene's own order, as wings-fly hands it on; `air`, the air of
     the place the fight is over by height above sea level and the world's time `t`, airfight.ts, else the standard day's) */
                                                                                                                                                                                                                      

  const AC = [0, 0, 0], AS      = {};
  /* the acceleration of round R at (n, e, d) moving (vn, ve, vd), into AC */
  function accel(R       , world              , n        , e        , d        , vn        , ve        , vd        )           {
    const datum = world && world.datum != null ? world.datum : 0, hASL = datum - d;
    const A = world && world.air ? world.air(hASL, world.t || 0, AS) : AIR.at(hASL, world && world.dT || 0, AS);
    let un = vn, ue = ve, ud = vd;
    if (world && world.wind) { const w = world.wind(n, e, d); un -= w[0]; ue -= w[1]; ud -= w[2]; }
    const V = Math.sqrt(un * un + ue * ue + ud * ud), k = A.rho * cdG1(V / A.a) * R.ff * PI * R.cal * R.cal / 4 / (2 * R.m);
    AC[0] = -k * V * un; AC[1] = -k * V * ue; AC[2] = -k * V * ud + AIR.gEff(hASL, Math.sqrt(vn * vn + ve * ve));
    return AC;
  }
  /* one step of h for round R, by the midpoint rule */
  function stepRound(R       , h        , world              )       {
    let a = accel(R, world, R.n, R.e, R.d, R.vn, R.ve, R.vd);
    const hn = R.n + R.vn * h / 2, he = R.e + R.ve * h / 2, hd = R.d + R.vd * h / 2;
    const mn = R.vn + a[0] * h / 2, me = R.ve + a[1] * h / 2, md = R.vd + a[2] * h / 2;
    a = accel(R, world, hn, he, hd, mn, me, md);
    R.n += mn * h; R.e += me * h; R.d += md * h;
    R.vn += a[0] * h; R.ve += a[1] * h; R.vd += a[2] * h;
    R.t += h;
  }
  /* ---- (C2a) strikes -------------------------------------------------------------------------------------------------

     Each step of a round is a segment through the air; each body it might meet has flown its whole step already, so the
     body's centre at each end's instant is taken back along its own velocity, and its attitude back along its own turn
     (the end's, turned back by its rates over the time between). The segment, so, in the body's axes, is crossed against
     each strike volume (wings.ts, shapesOf): a slab test for a plate or a box, the root of a quadratic for an ellipsoid,
     and for a fuselage or a hull its own profile (an ellipsoid's half ahead of its widest section, a tapering oval cone
     behind: the fuselage effect's own shape), cut to a bay where a gas cell fills it. What the round meets is a surface:
     going in, or coming out; a step wholly inside a volume meets nothing. In order along the path:
       ARMOUR    a plate stops the round if its penetration now is less than the plate's thickness along the round's path
                 through it (its thickness over the cosine of the angle off its face's normal): its penetration at the
                 muzzle (pen, mm of steel at its muzzle speed) falling with its speed against the target as De Marre's law
                 has it, (v / v0)^1.43 (a round's penetration goes as (m v^2)^0.7 for one shape and calibre). A plate guards
                 the faces its `face` names: all (0), the back one (1, against rounds from behind), the front one (2). A
                 shell meeting a guarded face bursts on the plate, wounding nothing behind it.
       SHELLS    a shell bursts on the first surface it meets (its nose fuze set off by the skin).
       STOPPED   the rest go on through skins, a man, a gas cell; an engine, a boiler or the ammunition stops them, and a
                 round that stops never comes out of anything it went into.
     Each strike is reported with the point (the body's reference axes), whether going in or out, the round's velocity
     against the body there, and what stopped it. What a strike does is the struck body's business (C2b). */
  const W = root.CinderWings;
  const STOPS                          = { 1: false, 2: false, 3: true, 9: true, 10: true };
                                                                                                                                                  
  const CR = new Float64Array(9);
  /* the crossing's result: the parameters along a->b of going in and coming out (unclamped: below 0 it was inside at the
     start, above 1 still inside at the end), the axis and sign of the box face it went in by (-1 the minus face), and the
     cosine of its path off that face's normal */
  const XO = { t1: 0, t2: 0, ax: -1, sg: 0, cos: 1 };
  function quadIn(A        , B        , C        , lo        , hi        )          {
    /* inside where A t^2 + 2 B t + C <= 0, within [lo, hi]: into XO.t1, t2 (the first piece) */
    if (Math.abs(A) < 1e-14) {
      if (Math.abs(B) < 1e-14) { if (C > 0) return false; XO.t1 = lo; XO.t2 = hi; return lo <= hi; }
      const r = -C / (2 * B);
      if (B > 0) { XO.t1 = lo; XO.t2 = r < hi ? r : hi; } else { XO.t1 = r > lo ? r : lo; XO.t2 = hi; }
      return XO.t1 <= XO.t2;
    }
    const disc = B * B - A * C;
    if (A > 0) {
      if (disc < 0) return false;
      const q = Math.sqrt(disc), r1 = (-B - q) / A, r2 = (-B + q) / A;
      XO.t1 = r1 > lo ? r1 : lo; XO.t2 = r2 < hi ? r2 : hi;
      return XO.t1 <= XO.t2;
    }
    if (disc < 0) { XO.t1 = lo; XO.t2 = hi; return lo <= hi; }
    const q = Math.sqrt(disc), r1 = (-B + q) / A, r2 = (-B - q) / A;
    if (r1 > lo) { XO.t1 = lo; XO.t2 = r1 < hi ? r1 : hi; return true; }
    if (r2 < hi) { XO.t1 = r2 > lo ? r2 : lo; XO.t2 = hi; return true; }
    return false;
  }
  /* where the line a + t d (t any) is inside shape s, in the reference axes, into XO; false if never */
  function cross(s     , ax        , ay        , az        , bx        , by        , bz        )          {
    const R = s.R, cx = ax - s.c[0], cy = ay - s.c[1], cz = az - s.c[2], dx = bx - ax, dy = by - ay, dz = bz - az;
    const u0 = R[0] * cx + R[1] * cy + R[2] * cz, u1 = R[3] * cx + R[4] * cy + R[5] * cz, u2 = R[6] * cx + R[7] * cy + R[8] * cz;
    const w0 = R[0] * dx + R[1] * dy + R[2] * dz, w1 = R[3] * dx + R[4] * dy + R[5] * dz, w2 = R[6] * dx + R[7] * dy + R[8] * dz;
    const h = s.h, wl = Math.sqrt(w0 * w0 + w1 * w1 + w2 * w2) || 1;
    XO.ax = -1; XO.sg = 0; XO.cos = 1;
    if (s.sh === 1) {
      const a0 = u0 / h[0], a1 = u1 / h[1], a2 = u2 / h[2], d0 = w0 / h[0], d1 = w1 / h[1], d2 = w2 / h[2];
      if (!quadIn(d0 * d0 + d1 * d1 + d2 * d2, a0 * d0 + a1 * d1 + a2 * d2, a0 * a0 + a1 * a1 + a2 * a2 - 1, -1e9, 1e9)) return false;
      /* (the angle off the surface's normal where it goes in: the gradient there) */
      const t = XO.t1, n0 = (u0 + t * w0) / (h[0] * h[0]), n1 = (u1 + t * w1) / (h[1] * h[1]), n2 = (u2 + t * w2) / (h[2] * h[2]), nl = Math.sqrt(n0 * n0 + n1 * n1 + n2 * n2) || 1;
      XO.cos = Math.abs(n0 * w0 + n1 * w1 + n2 * w2) / (nl * wl);
      return true;
    }
    if (s.sh === 2) {
      /* a profile, along the body's x from its nose xn through its widest xw to its tail xt, its oval a by b at its widest
         (inset by `inset`), the tail's k of it; cut to the bay x0..x1 */
      const P = s.prof, a = P.a - P.inset, bb = P.b - P.inset, X = u0 + s.c[0], Y = u1, Z = u2;
      let lo = -1e9, hi = 1e9;
      const slab = (x0        , x1        ) => {
        if (Math.abs(w0) < 1e-12) { if (X < x0 || X > x1) { lo = 1; hi = 0; } return; }
        let t1 = (x0 - X) / w0, t2 = (x1 - X) / w0; if (t1 > t2) { const k = t1; t1 = t2; t2 = k; }
        if (t1 > lo) lo = t1; if (t2 < hi) hi = t2;
      };
      slab(P.x0, P.x1);
      if (lo > hi) return false;
      const L0 = lo, H0 = hi;
      let f1 = 1, f2 = 0, g1 = 1, g2 = 0;
      /* ahead of the widest: the ellipsoid of semi-axes (xn - xw, a, bb) round (xw, 0, 0), its front half */
      lo = L0; hi = H0; slab(P.xw, P.xn);
      if (lo <= hi) {
        const ex = P.xn - P.xw, A0 = (X - P.xw) / ex, D0 = w0 / ex, A1 = Y / a, D1 = w1 / a, A2 = Z / bb, D2 = w2 / bb;
        if (quadIn(D0 * D0 + D1 * D1 + D2 * D2, A0 * D0 + A1 * D1 + A2 * D2, A0 * A0 + A1 * A1 + A2 * A2 - 1, lo, hi)) { f1 = XO.t1; f2 = XO.t2; }
      }
      /* behind it: the oval cone, its size falling from 1 at xw to k at xt, linear in x and so in t */
      lo = L0; hi = H0; slab(P.xt, P.xw);
      if (lo <= hi) {
        const sl = (1 - P.k) / (P.xw - P.xt), al = 1 - sl * (P.xw - X), be = sl * w0;
        if (quadIn(w1 * w1 / (a * a) + w2 * w2 / (bb * bb) - be * be, Y * w1 / (a * a) + Z * w2 / (bb * bb) - al * be, Y * Y / (a * a) + Z * Z / (bb * bb) - al * al, lo, hi)) { g1 = XO.t1; g2 = XO.t2; }
      }
      const okF = f1 <= f2, okG = g1 <= g2;
      if (!okF && !okG) return false;
      if (okF && okG && Math.min(f2, g2) >= Math.max(f1, g1) - 1e-9) { XO.t1 = Math.min(f1, g1); XO.t2 = Math.max(f2, g2); }
      else if (okF && (!okG || f1 <= g1)) { XO.t1 = f1; XO.t2 = f2; } else { XO.t1 = g1; XO.t2 = g2; }
      return true;
    }
    let lo = -1e9, hi = 1e9, ax0 = -1, sg0 = 0;
    const U = u0, V = u1, Wv = w0, Wv1 = w1;
    for (let i = 0; i < 3; i++) {
      const Ui = i === 0 ? U : i === 1 ? V : u2, Di = i === 0 ? Wv : i === 1 ? Wv1 : w2;
      if (Math.abs(Di) < 1e-12) { if (Ui < -h[i] || Ui > h[i]) return false; continue; }
      let t1 = (-h[i] - Ui) / Di, t2 = (h[i] - Ui) / Di, sg = -1;
      if (t1 > t2) { const k = t1; t1 = t2; t2 = k; sg = 1; }
      if (t1 > lo) { lo = t1; ax0 = i; sg0 = sg; }
      if (t2 < hi) hi = t2;
      if (lo > hi) return false;
    }
    XO.t1 = lo; XO.t2 = hi; XO.ax = ax0; XO.sg = sg0;
    if (ax0 >= 0) XO.cos = Math.abs(ax0 === 0 ? w0 : ax0 === 1 ? w1 : w2) / wl;
    return true;
  }
  /* round R's segment from (n0, e0, d0) at time t0 to its position now (time R.t), against body b (stepped to tEnd) */
  const EV                                                                            = [];
  function strikes(R       , n0        , e0        , d0        , t0        , b     , tEnd        , out       )          {
    const k0 = tEnd - t0, k1 = tEnd - R.t;
    const an = n0 - (b.n - b.vn * k0), ae = e0 - (b.e - b.ve * k0), ad = d0 - (b.d - b.vd * k0);
    const bn = R.n - (b.n - b.vn * k1), be = R.e - (b.e - b.ve * k1), bd = R.d - (b.d - b.vd * k1);
    /* (broad: the segment's nearest to the body's centre, against the reach of its volumes) */
    const sn = bn - an, se = be - ae, sd = bd - ad, ll = sn * sn + se * se + sd * sd;
    let f = ll > 0 ? -(an * sn + ae * se + ad * sd) / ll : 0; f = f < 0 ? 0 : f > 1 ? 1 : f;
    const mn = an + f * sn, me = ae + f * se, md = ad + f * sd, reach = b._reach || (b._reach = W.reachOf(b));
    if (mn * mn + me * me + md * md > (reach + 1) * (reach + 1)) return false;
    const C = W.dcm(b, CR);
    /* into the body's axes at the end (the transpose), turned back by its rates to each end's instant
       (a_t = a_end + dt omega x a_end), then onto its reference axes' origin */
    let ax = C[0] * an + C[3] * ae + C[6] * ad, ay = C[1] * an + C[4] * ae + C[7] * ad, az = C[2] * an + C[5] * ae + C[8] * ad;
    let bx = C[0] * bn + C[3] * be + C[6] * bd, by = C[1] * bn + C[4] * be + C[7] * bd, bz = C[2] * bn + C[5] * be + C[8] * bd;
    { const x = ax, y = ay, z = az; ax += k0 * (b.q * z - b.r * y); ay += k0 * (b.r * x - b.p * z); az += k0 * (b.p * y - b.q * x); }
    { const x = bx, y = by, z = bz; bx += k1 * (b.q * z - b.r * y); by += k1 * (b.r * x - b.p * z); bz += k1 * (b.p * y - b.q * x); }
    ax += b.cgx; ay += b.cgy; az += b.cgz; bx += b.cgx; by += b.cgy; bz += b.cgz;
    const rn = R.vn - b.vn, re = R.ve - b.ve, rd = R.vd - b.vd;
    const vx = C[0] * rn + C[3] * re + C[6] * rd, vy = C[1] * rn + C[4] * re + C[7] * rd, vz = C[2] * rn + C[5] * re + C[8] * rd;
    const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
    EV.length = 0;
    for (const s of W.shapesOf(b.af)) {
      if (!cross(s, ax, ay, az, bx, by, bz)) continue;
      if (XO.t1 >= 0 && XO.t1 <= 1) EV.push({ s, t: XO.t1, dir: 'in', ax: XO.ax, sg: XO.sg, cos: XO.cos });
      if (XO.t2 >= 0 && XO.t2 <= 1) EV.push({ s, t: XO.t2, dir: 'out', ax: -1, sg: 0, cos: 1 });
    }
    if (!EV.length) return false;
    EV.sort((x, y) => x.t - y.t);
    for (const E of EV) {
      const s = E.s, k = E.t, pt = [ax + (bx - ax) * k, ay + (by - ay) * k, az + (bz - az) * k];
      const H      = { R, b, s, t: t0 + (R.t - t0) * k, p: pt, q: pt, dir: E.dir, v: [vx, vy, vz], speed, stopped: null };
      if (E.dir === 'in') {
        const guarded = s.armour > 0 && (s.face === 0 || (s.face === 1 && E.ax === 0 && E.sg < 0) || (s.face === 2 && E.ax === 0 && E.sg > 0));
        if (guarded) {
          const pen = R.nat === 3 ? 0 : (R.pen || 0) * DM.pow(speed / (R.vref || speed), 1.43);
          if (pen < s.armour / (E.cos > 0.05 ? E.cos : 0.05)) { H.stopped = 'armour'; out.push(H); return true; }
        }
        if (R.nat === 3) { H.stopped = 'burst'; out.push(H); return true; }
        if (STOPS[s.kind]) { H.stopped = 'stopped'; out.push(H); return true; }
      }
      out.push(H);
    }
    return false;
  }
  /* Every round in `list` flown on to time tEnd; those gone are taken out and returned, each with why (gone: 'life',
     'ground', 'struck'). Each round keeps where it was at the start of this call (pn, pe, pd), for a tracer's streak.
     Given bodies (stepped to tEnd already) and a list for the strikes, every round is crossed against every body but
     the one that fired it, step by step. */
  function fly(list         , tEnd        , world              , bodies        , hits        )          {
    const out          = [];
    let j = 0;
    for (let i = 0; i < list.length; i++) {
      const R = list[i];
      R.pn = R.n; R.pe = R.e; R.pd = R.d;
      while (R.t < tEnd - 1e-9 && !R.gone) {
        const h = Math.min(H, tEnd - R.t), n0 = R.n, e0 = R.e, d0 = R.d, t0 = R.t;
        stepRound(R, h, world);
        if (bodies && hits) for (const b of bodies) if (b !== R.from && !b.gone && strikes(R, n0, e0, d0, t0, b, tEnd, hits)) { R.gone = 'struck'; break; }
        if (R.gone) break;
        if (R.t - R.t0 >= R.life) R.gone = 'life';
        else if (world && world.ground && -R.d <= world.ground(R.e, R.n)) R.gone = 'ground';
      }
      if (R.gone) out.push(R); else list[j++] = R;
    }
    list.length = j;
    return out;
  }
  /* the rounds a body's guns have fired since last asked, moved into `list` */
  function take(b     , list         )         {
    const f = b.fired; if (!f || !f.length) return 0;
    for (let i = 0; i < f.length; i++) list.push(f[i]);
    const n = f.length; f.length = 0; return n;
  }
  /* A round's flight in still air along a line from a muzzle at rest, for the checks and the gunsights: its speed, time
     and drop below its line at each range in `ranges` (m), fired level at hASL. */
  function table(spec                                                    , ranges          , hASL         )                                                      {
    const R        = { n: 0, e: 0, d: -(hASL || 0), vn: spec.v0, ve: 0, vd: 0, t: 0, t0: 0, cal: spec.cal, m: spec.m, ff: spec.ff, nat: 0, heKg: 0, life: 60, gun: '', k: 0, from: null };
    const w        = { datum: 0 }, rows                                                      = [];
    let i = 0;
    while (i < ranges.length && R.t < 60) {
      const n0 = R.n, d0 = R.d, v0 = Math.sqrt(R.vn * R.vn + R.vd * R.vd), t0 = R.t;
      stepRound(R, 1 / 2000, w);
      while (i < ranges.length && R.n >= ranges[i]) {
        const k = (ranges[i] - n0) / (R.n - n0), v1 = Math.sqrt(R.vn * R.vn + R.vd * R.vd);
        rows.push({ r: ranges[i], v: v0 + (v1 - v0) * k, t: t0 + (R.t - t0) * k, drop: (d0 + (R.d - d0) * k) + (hASL || 0) });
        i++;
      }
    }
    return rows;
  }

  root.CinderAirRounds = { G1M, G1C, cdG1, formFactor, cross, XO, strikes, STOPS, accel: (R       , w              , n        , e        , d        , vn        , ve        , vd        ) => accel(R, w, n, e, d, vn, ve, vd).slice(), stepRound, fly, take, table, H };
  if (typeof module !== 'undefined') module.exports = root.CinderAirRounds;
})(typeof globalThis !== 'undefined' ? globalThis : this);
