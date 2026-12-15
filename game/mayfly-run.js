/* GENERATED from src/mayfly-run.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The mayfly 7.348: what it senses, and a dozen through a house.

   WHAT IT CARRIES. A basic suite, each instrument a line or a fan of lines through the battle's own walls (sim.ray, the
   line a man's sight and a round take):
     an altimeter   one laser down its own axis: the floor, a roof, a sill, a table under it (thrusters.ts J.floor)
     a ring         eight short rangers round its waist, 4 m: how near a wall is on each side. It keeps its skin off
                    what they see, and that alone centres it in an opening
     an eye         a small depth camera in its nose: ranges over a fan 70 by 50 degrees, to 12 m. A wall is the plane
                    most of the ranges lie on; an opening is where they jump past it; its edges are found to the eye's
                    own fineness by halving the angle between a ray that stops and one that goes through
     a sounder      ultrasound ahead. Glass stops it where the laser goes through, so a pane is known for a pane
   and the ranging radio it already has for the others near it (mayfly.ts apart). None of them reads the battle's
   records: a window is found as a hole in ranges and a pane as an echo, with each instrument's own noise.

   WHY. It steers by its own reckoning, which wanders (thrusters.ts nav: decimetres a minute), and the plan of a house
   it is given is as good as whoever drew it (RUN.planErr). A window leaves a small one 0.4 m a side. So it does not
   fly to where the window is on the plan: it flies to where it SEES the opening, measured from itself. Its goal and
   the opening are then measured from the same wrong place, and the error of that place cancels: what is left is the
   eye's own, a few centimetres. S.mayflyModel.sense.on false, or a run started blind: by the plan and its reckoning
   alone, as the measure of what the suite is worth.

   THE RUN (mayflyRunStart). A house of the battle's (district-gen.ts raiseBuilding: its walls, sills, heads and
   panes), one window to go in by and another to come out by, the doors between found on its plan room to room. Each
   opening is a GATE, and each vehicle does the same at each: to a point back from it on its axis, a fix on it that
   agrees with itself, then through, nose first. A rocket cannot wait in the air (a minute's propellant), so they stand
   on the ground and light one after another, each when the one before has gone in. One in an opening at a time, and
   none goes through an opening until there is room at the next (a railway's block rule): nothing queues inside.
   Glass in the way is told by the sounder, and the first to find it goes in at ram speed: whether the pane breaks is
   things.ts's rule (the push on it against what 6 mm of glass bears), not this file's. One that cannot get through
   backs off and tries again, then comes down. Out of the far window they go to a rally line and land.

   One world: the vehicle, the house, the glass, the rays and the ground are the battle's. sim.mayflyRun is the run's
   record (plain numbers, for the page and a battle fought on another thread). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const MF = S.mayflyModel, TR = S.thrusterModel, TH = S.thingsModel;
  if (!MF || !TR || !TH || !S.mayflyBody || !P.mayflyAdd) return;
  const DM = root.CinderDMath || Math, E = root.CinderEngine;
  const sqrt = Math.sqrt, abs = Math.abs, PI = Math.PI, RAD = PI / 180;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  /* ---- the instruments ------------------------------------------------------------------------------------------------ */

  const SN      = MF.sense = {
    on: true,
    /* the altimeter: how often it reads (s), how far (m), its noise (m) */
    alt: { every: 0.05, reach: 30, noise: 0.01 },
    /* the ring: rangers, how often, how far, noise */
    ring: { n: 8, every: 0.1, reach: 4, noise: 0.02 },
    /* the eye: how often it looks while it has an opening to find (s), how far, its fan across and up (rad), its rays
       across and up, noise (m), the finest angle it tells (rad), how far past the wall a range must be to be a hole (m),
       how far round where it expects the opening it looks for it (m), how far off the depth it expects the wall may be
       (m), how far off the size it was told an opening may be and still be the one (m) */
    eye: { every: 0.125, reach: 12, fovH: 70 * RAD, fovV: 50 * RAD, nx: 15, ny: 11, noise: 0.02, fine: 0.2 * RAD, past: 0.12, prior: 1.3, depth: 1.2, size: 0.4 },
    /* the sounder: how far, noise; glass is an echo this much nearer than the laser's range (m) */
    sonar: { reach: 6, noise: 0.03, nearer: 0.4 },
    /* keeping off what the ring sees: the gap it wants beyond its skin (m, and by its own half width), the push (1/s),
       the most (m/s) */
    keep: { gap: 0.22, bySize: 0.4, k: 2.4, most: 0.9 },
    stats: { rays: 0, alt: 0, ring: 0, scans: 0, fixes: 0, glass: 0 },
  };

  /* its own dice: the instruments' noise (not the thrusters' stream, which a sensor switched off must not move) */
  function bell(Q     )         {
    let s = 0;
    for (let i = 0; i < 3; i++) { Q.seed = (Math.imul(Q.seed, 1664525) + 1013904223) >>> 0; s += Q.seed / 4294967296; }
    return (s - 1.5) / 0.5;
  }
  /* One line of an instrument: from a point along a unit direction to its reach. The range (m), or Infinity; HIT what
     stopped it. solid: what stops a thing (glass too); else what stops light. */
  const A3 = { x: 0, y: 0, z: 0 }, B3 = { x: 0, y: 0, z: 0 };
  let HIT      = null;
  function range(sim     , x        , y        , z        , dx        , dy        , dz        , reach        , solid         )         {
    A3.x = x; A3.y = y; A3.z = z; B3.x = x + dx * reach; B3.y = y + dy * reach; B3.z = z + dz * reach;
    SN.stats.rays++;
    HIT = sim.ray(A3, B3, null, solid);
    return HIT ? HIT.t * reach : Infinity;
  }
  /* Is anything standing within r of a place (the battle's grid of boxes)? No box near: no ray is worth sending. */
  function anyNear(sim     , x        , y        , r        )          {
    const C = sim.GRID_CELL || 6, pad = sim.GRID_PAD || 2, cells = sim.cells;
    if (!cells || !sim.gridW) return true;
    const gx0 = Math.max(0, Math.floor((x - r) / C) + pad), gx1 = Math.min(sim.gridW - 1, Math.floor((x + r) / C) + pad);
    const gy0 = Math.max(0, Math.floor((y - r) / C) + pad), gy1 = Math.min(sim.gridH - 1, Math.floor((y + r) / C) + pad);
    for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) { const L = cells[gy * sim.gridW + gx]; if (L && L.length) return true; }
    return false;
  }
  const halfOf = (D0     ) => 0.5 * Math.max(D0.l, D0.w);

  /* What it carries, made when it first needs it (on its body: the battle's side). */
  function suite(t     )      {
    const Q = t.fly.sense;
    if (Q.ring) return Q;
    Q.seed = ((t.jets.seed ^ 0x5bd1e995) >>> 0) || 1;
    Q.ring = new Float32Array(SN.ring.n).fill(Infinity);
    return Q;
  }

  /* The altimeter: down its own axis. What is under it that is not the ground (a floor, a sill, a roof, a table). */
  function altimeter(sim     , t     , J     , Q     )       {
    const R = t.R, r = range(sim, t.px, t.py, t.pz, -R[2], -R[5], -R[8], SN.alt.reach, true);
    SN.stats.alt++;
    J.floor = r === Infinity || !HIT || !HIT.o || HIT.o.terrain ? NaN : t.pz - R[8] * r + bell(Q) * SN.alt.noise;
    Q.floor = J.floor;
  }
  /* The ring: eight ranges level round it from its nose, each its clearance beyond its skin; and the speed it adds to
     keep off what is nearer than it likes. */
  function ring(sim     , t     , J     , Q     )       {
    const G = SN.ring, K = SN.keep, n = G.n, out = Q.ring, half = halfOf(J.D), h0 = DM.atan2(t.R[3], t.R[0]);
    const gap = K.gap + K.bySize * half;
    let kx = 0, ky = 0;
    SN.stats.ring++;
    for (let k = 0; k < n; k++) {
      const a = h0 + k * 2 * PI / n, cx = DM.cos(a), cy = DM.sin(a);
      const r = range(sim, t.px, t.py, t.pz, cx, cy, 0, G.reach + half, true);
      const c = r === Infinity ? Infinity : Math.max(0, r - half + bell(Q) * G.noise);
      out[k] = c;
      if (c < gap) { const w = K.k * (gap - c); kx -= cx * w; ky -= cy * w; }
    }
    const kl = sqrt(kx * kx + ky * ky);
    if (kl > K.most) { kx *= K.most / kl; ky *= K.most / kl; }
    Q.kx = kx; Q.ky = ky;
    /* (on its record, for the page) */
    const rec = t.fly.d.ring;
    if (rec) for (let k = 0; k < n; k++) rec[k] = out[k] === Infinity ? -1 : Math.round(out[k] * 100) / 100;
  }

  /* The eye. Looking for an opening it expects near (ex, ey, ez) from its own middle (world axes, m), of about a width
     and height. Returns FIX filled (the opening's middle on the wall's near face from its own middle; the wall's
     normal away from it, level; width, height; whether it has a sill, or goes to the floor), or false.

     Ranges on a grid of the fan give each ray's point in its own axes (X ahead, Y to its side, Z up). The wall is the
     plane most of them lie on, X = D + m Y + n Z: the depth a third of the way up the sorted ranges, then least squares
     over the rays within half a metre of it. A ray is OPEN if it comes back from more than `past` beyond that plane, or
     not at all. The opening is the open patch joined to the ray nearest where it is expected, and each of its four
     edges lies between an open ray and its shut neighbour: halve the angle between them until the eye can tell no
     finer. */
  const FIX = { x: 0, y: 0, z: 0, nx: 0, ny: 0, w: 0, h: 0, sill: true, d: 0 };
  let EX               = new Float32Array(0), EO             = new Uint8Array(0), ES             = new Int16Array(0);
  const PT = [0, 0, 0];
  function eye(sim     , t     , J     , Q     , ex        , ey        , ez        , wide        , tall        , door         )          {
    const G = SN.eye, nx = G.nx, ny = G.ny, N = nx * ny, R = t.R, half = halfOf(J.D);
    const fx = R[0], fy = R[3], fz = R[6], sx = R[1], sy = R[4], sz = R[7], ux = R[2], uy = R[5], uz = R[8];
    const ox = t.px + fx * half, oy = t.py + fy * half, oz = t.pz + fz * half;
    if (EX.length < 3 * N) { EX = new Float32Array(3 * N); EO = new Uint8Array(N); ES = new Int16Array(N); }
    SN.stats.scans++;
    /* how high it is over what is under it: a range that comes back from that far down is the floor, not a wall */
    const g = J.floor > J.ground ? J.floor : J.ground, low = -(t.pz - g) + 0.12;
    const look = (az        , el        )          => {
      const ce = DM.cos(el), X = ce * DM.cos(az), Y = ce * DM.sin(az), Z = DM.sin(el);
      const r = range(sim, ox, oy, oz, fx * X + sx * Y + ux * Z, fy * X + sy * Y + uy * Z, fz * X + sz * Y + uz * Z, G.reach, false);
      if (r === Infinity) { PT[0] = Infinity; PT[1] = 0; PT[2] = 0; return false; }
      const rr = r + bell(Q) * G.noise;
      PT[0] = rr * X; PT[1] = rr * Y; PT[2] = rr * Z;
      return true;
    };
    const azOf = (i        ) => -G.fovH / 2 + i * G.fovH / (nx - 1), elOf = (j        ) => -G.fovV / 2 + j * G.fovV / (ny - 1);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, got = look(azOf(i), elOf(j));
      EX[3 * k] = PT[0]; EX[3 * k + 1] = PT[1]; EX[3 * k + 2] = PT[2];
      /* 0 nothing came back, 1 a wall or a thing, 2 the floor */
      EO[k] = !got ? 0 : PT[2] <= low ? 2 : 1;
    }
    /* where the opening is expected, in its own axes (from its nose) */
    const rx = ex - fx * half, ry = ey - fy * half, rz = ez - fz * half;
    const pX = rx * fx + ry * fy + rz * fz, pY = rx * sx + ry * sy + rz * sz, pZ = rx * ux + ry * uy + rz * uz;
    if (!(pX > 0.2)) return false;
    const reachY = wide / 2 + G.prior, reachZ = tall / 2 + G.prior;
    /* the wall it is in: the depth most of the ranges come back from in the part of the fan it is expected in and near
       as far off as it is expected (a room's corner puts a second wall in the fan: not that one), then its plane by
       least squares over the rays near that depth, and again over the rays that lie on the plane found */
    const xs           = [];
    for (let k = 0; k < N; k++) if (EO[k] === 1 && abs(EX[3 * k] - pX) < G.depth && abs(EX[3 * k + 1] - pY) < reachY + 1) xs.push(EX[3 * k]);
    if (xs.length < 8) return false;
    xs.sort((a, b) => a - b);
    let Dw = xs[xs.length >> 1], m = 0, n = 0;
    for (let pass = 0; pass < 2; pass++) {
      const band = pass ? 0.12 : 0.35;
      let s1 = 0, sy1 = 0, sz1 = 0, syy = 0, szz = 0, syz = 0, sX = 0, sXy = 0, sXz = 0;
      for (let k = 0; k < N; k++) {
        if (EO[k] !== 1) continue;
        const X = EX[3 * k], Y = EX[3 * k + 1], Z = EX[3 * k + 2];
        if (abs(X - (Dw + m * Y + n * Z)) > band || abs(Y - pY) > reachY + 1) continue;
        s1++; sy1 += Y; sz1 += Z; syy += Y * Y; szz += Z * Z; syz += Y * Z; sX += X; sXy += X * Y; sXz += X * Z;
      }
      if (s1 < 8) return false;
      /* (the 3 by 3 normal equations, by Cramer's rule) */
      const a11 = s1, a12 = sy1, a13 = sz1, a22 = syy, a23 = syz, a33 = szz;
      const det = a11 * (a22 * a33 - a23 * a23) - a12 * (a12 * a33 - a23 * a13) + a13 * (a12 * a23 - a22 * a13);
      if (!(abs(det) > 1e-9)) return false;
      const D1 = (sX * (a22 * a33 - a23 * a23) - a12 * (sXy * a33 - a23 * sXz) + a13 * (sXy * a23 - a22 * sXz)) / det;
      const m1 = (a11 * (sXy * a33 - sXz * a23) - sX * (a12 * a33 - a23 * a13) + a13 * (a12 * sXz - sXy * a13)) / det;
      const n1 = (a11 * (a22 * sXz - a23 * sXy) - a12 * (a12 * sXz - sXy * a13) + sX * (a12 * a23 - a22 * a13)) / det;
      Dw = D1; m = m1; n = n1;
    }
    if (!(Dw > 0.3) || abs(m) > 1.2 || abs(n) > 0.6) return false;
    /* where a ray of the fan meets that plane (its own axes) */
    const onWall = (az        , el        )       => {
      const ce = DM.cos(el), X = ce * DM.cos(az), Y = ce * DM.sin(az), Z = DM.sin(el), r = Dw / Math.max(1e-6, X - m * Y - n * Z);
      PT[0] = r * X; PT[1] = r * Y; PT[2] = r * Z;
    };
    /* is a ray open: nothing back, or from past the wall (and not the floor this side of it) */
    const openAt = (az        , el        )          => {
      const got = look(az, el);
      if (!got) return true;
      if (PT[2] <= low) { const X = PT[0]; onWall(az, el); return X > PT[0] + G.past; }
      return PT[0] > Dw + m * PT[1] + n * PT[2] + G.past;
    };
    /* which open ray looks nearest where the opening is expected */
    let best = -1, bd = Infinity;
    for (let k = 0; k < N; k++) {
      ES[k] = 0;
      const j = (k / nx) | 0, i = k - j * nx;
      let open = EO[k] === 0 || (EO[k] === 1 && EX[3 * k] > Dw + m * EX[3 * k + 1] + n * EX[3 * k + 2] + G.past);
      if (EO[k] === 2) { const X = EX[3 * k]; onWall(azOf(i), elOf(j)); open = X > PT[0] + G.past; }
      if (!open) continue;
      onWall(azOf(i), elOf(j));
      if (abs(PT[1] - pY) > reachY || abs(PT[2] - pZ) > reachZ) continue;
      ES[k] = 1;
      const dd = (PT[1] - pY) * (PT[1] - pY) + (PT[2] - pZ) * (PT[2] - pZ);
      if (dd < bd) { bd = dd; best = k; }
    }
    if (best < 0) return false;
    /* the patch joined to it */
    const stack = [best];
    ES[best] = 2;
    let i0 = nx, i1 = -1, j0 = ny, j1 = -1, si = 0, sj = 0, cnt = 0;
    while (stack.length) {
      const k = stack.pop()          , j = (k / nx) | 0, i = k - j * nx;
      cnt++; si += i; sj += j;
      if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j;
      if (i > 0 && ES[k - 1] === 1) { ES[k - 1] = 2; stack.push(k - 1); }
      if (i < nx - 1 && ES[k + 1] === 1) { ES[k + 1] = 2; stack.push(k + 1); }
      if (j > 0 && ES[k - nx] === 1) { ES[k - nx] = 2; stack.push(k - nx); }
      if (j < ny - 1 && ES[k + nx] === 1) { ES[k + nx] = 2; stack.push(k + nx); }
    }
    /* its sides must be in the fan (a shut ray beyond each); its top too; its foot may be the floor */
    if (i0 <= 0 || i1 >= nx - 1 || j1 >= ny - 1) return false;
    const ic = Math.round(si / cnt), jc = Math.round(sj / cnt);
    /* along the row through its middle: the patch's first and last ray on that row */
    let a0 = ic, a1 = ic;
    if (ES[jc * nx + ic] !== 2) return false;
    while (a0 > 0 && ES[jc * nx + a0 - 1] === 2) a0--;
    while (a1 < nx - 1 && ES[jc * nx + a1 + 1] === 2) a1++;
    let b0 = jc, b1 = jc;
    while (b0 > 0 && ES[(b0 - 1) * nx + ic] === 2) b0--;
    while (b1 < ny - 1 && ES[(b1 + 1) * nx + ic] === 2) b1++;
    if (a0 <= 0 || a1 >= nx - 1 || b1 >= ny - 1) return false;
    const halve = (shut        , open        , other        , across         )         => {
      let lo = shut, hi = open;
      while (abs(hi - lo) > G.fine) { const mid = (lo + hi) / 2; if (across ? openAt(mid, other) : openAt(other, mid)) hi = mid; else lo = mid; }
      return (lo + hi) / 2;
    };
    const elc = elOf(jc), azc = azOf(ic);
    const azL = halve(azOf(a0 - 1), azOf(a0), elc, true), azR = halve(azOf(a1 + 1), azOf(a1), elc, true);
    const elT = halve(elOf(b1 + 1), elOf(b1), azc, false);
    onWall(azL, elc); const YL = PT[1], XL = PT[0];
    onWall(azR, elc); const YR = PT[1], XR = PT[0];
    onWall(azc, elT); const ZT = PT[2];
    /* its foot: a sill if the ray under the patch stops at the wall; the floor if that ray stops on the floor. A patch
       that runs off the bottom of the fan has a foot it cannot see: taken for the floor if a door is what it was told
       to find, and no fix at all if a window (it is too near, or looking at something else) */
    let ZB = low - 0.12, sill = false;
    if (b0 > 0) {
      const kb = (b0 - 1) * nx + ic;
      if (EO[kb] === 1) {
        const elB = halve(elOf(b0 - 1), elOf(b0), azc, false);
        onWall(azc, elB); ZB = PT[2]; sill = true;
      }
    } else if (!door) return false;
    const Yc = (YL + YR) / 2, Zc = (ZB + ZT) / 2, Xc = Dw + m * Yc + n * Zc;
    const w = sqrt((YR - YL) * (YR - YL) + (XR - XL) * (XR - XL)), h = ZT - ZB;
    /* is it the opening it was told of: about that size, about there? (a hole of another size is something else) */
    if (abs(w - wide) > G.size || abs(h - tall) > (door ? 2 * G.size : G.size) || abs(Yc - pY) > G.prior || abs(Zc - pZ) > G.prior) return false;
    /* to the world's axes, from its own middle */
    FIX.x = fx * (Xc + half) + sx * Yc + ux * Zc; FIX.y = fy * (Xc + half) + sy * Yc + uy * Zc; FIX.z = fz * (Xc + half) + sz * Yc + uz * Zc;
    /* the wall's normal away from it: (1, -m, -n) in its own axes, laid level */
    let wx = fx - m * sx - n * ux, wy = fy - m * sy - n * uy;
    const wl = sqrt(wx * wx + wy * wy);
    if (!(wl > 1e-6)) return false;
    FIX.nx = wx / wl; FIX.ny = wy / wl; FIX.w = w; FIX.h = h; FIX.sill = sill; FIX.d = Xc;
    SN.stats.fixes++;
    return true;
  }
  /* The sounder, along a line from its middle: does an echo come from nearer than the light's range does? */
  function glazed(sim     , t     , Q     , dx        , dy        , dz        )          {
    const G = SN.sonar, light = range(sim, t.px, t.py, t.pz, dx, dy, dz, G.reach, false);
    const echo = range(sim, t.px, t.py, t.pz, dx, dy, dz, G.reach, true) + bell(Q) * G.noise;
    return echo < light - G.nearer;
  }

  /* ---- the run ------------------------------------------------------------------------------------------------------------ */

  const RUN      = MF.run = {
    count: 12, scale: 0.5, design: 'ring',
    gap: 2.5,                 // s, the least between one lighting and the next
    v: 1.2,                   // m/s through an opening
    ram: 2.8,                 // m/s into a pane, to break it
    cruise: [2.4, 1.5],       // m/s between openings: outside, inside
    standOut: 3,              // m back from an outside opening, where it stops to fix on it
    standIn: [1.5, 2.1],      // inside: the least and the most (by the room it has)
    clear: 1.0,               // m past the wall's far face before it turns for the next
    margin: 0.08,             // m it wants each side of itself in an opening
    fixes: 3,                 // fixes that agree before it goes
    agree: 0.08,              // m
    settle: 1.2,              // s still at the stand-off, flown blind, before it goes
    planErr: 0.25,            // m, 1 sigma: how far out the plan it is given puts the house (EST: a map and a photograph)
    featErr: 0.08,            // m, 1 sigma: each opening on that plan against the others
    stuck: 3, tries: 2,       // s without getting on; goes at it this many times more
    lost: 6,                  // s at the stand-off without a fix before it gives up
    door: 2.15,               // m, a door's head (district-gen.ts)
    stats: { runs: 0, lit: 0, through: 0, out: 0, down: 0, lost: 0, knocks: 0, rams: 0, retries: 0, panes: 0 },
  };
  const GEN = () => S.districtModel || { window: 1.3, sill: 0.95, head: 2.05, exteriorT: 0.5, interiorT: 0.3 };
  const groundAt = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map ? sim.map.w : 1e9), clamp(y, 0, sim.map ? sim.map.h : 1e9)) : 0);

  /* The openings from one window of a building to another, in the order they are gone through: the window in, the doors
     between the rooms (the fewest), the window out. Each: its middle on the wall's line, the way through it (a unit
     vector), its width, its foot and head over the ground, the wall's thickness. Null if there is no way. */
  function gatesOf(sim     , b     , wi        , wo        )               {
    const G = GEN(), W = b.windows || [], A = W[wi], B = W[wo];
    if (!A || !B || wi === wo) return null;
    const room = (id        ) => (b.rooms || []).find((r     ) => r.id === id) || null;
    const RA = room(A.room), RB = room(B.room);
    if (!RA || !RB) return null;
    const win = (w     , r     , into         )      => {
      const s = into ? 1 : -1, nx = w.axis === 'v' ? s * Math.sign(r.cx - w.x) : 0, ny = w.axis === 'v' ? 0 : s * Math.sign(r.cy - w.y);
      return { kind: 'window', x: w.x, y: w.y, nx, ny, w: w.w || G.window, z0: w.sill != null ? w.sill : G.sill, z1: w.head != null ? w.head : G.head, t: G.exteriorT, room: r.id };
    };
    /* the rooms between, breadth first over the inside doors */
    const prev = new Map             ();
    const queue = [RA.id];
    prev.set(RA.id, null);
    while (queue.length && !prev.has(RB.id)) {
      const id = queue.shift()          ;
      for (const d of b.doors || []) {
        if (d.exterior || !d.rooms || d.rooms.indexOf(id) < 0) continue;
        const other = d.rooms[0] === id ? d.rooms[1] : d.rooms[0];
        if (other == null || other < 0 || prev.has(other) || !room(other)) continue;
        prev.set(other, { from: id, door: d });
        queue.push(other);
      }
    }
    if (!prev.has(RB.id)) return null;
    const doors        = [];
    for (let id = RB.id; prev.get(id); id = prev.get(id).from) {
      const p = prev.get(id), d = p.door, r = room(id);
      doors.unshift({ kind: 'door', x: d.x, y: d.y, nx: d.axis === 'v' ? Math.sign(r.cx - d.x) : 0, ny: d.axis === 'v' ? 0 : Math.sign(r.cy - d.y), w: d.w || 1.2, z0: 0, z1: RUN.door, t: G.interiorT, room: p.from });
    }
    const out = [win(A, RA, true), ...doors, win(B, RB, false)];
    /* how far back from each it may stand: outside, the open air; inside, the room it is come at from (to its far wall) */
    for (let i = 0; i < out.length; i++) {
      const g = out[i];
      g.gz = groundAt(sim, g.x, g.y); g.busy = -1; g.stand = -1; g.glass = null; g.passed = 0; g.i = i;
      if (i === 0) { g.back = RUN.standOut; continue; }
      const r = room(g.room), depth = g.nx ? (g.nx > 0 ? g.x - r.x0 : r.x1 - g.x) : (g.ny > 0 ? g.y - r.y0 : r.y1 - g.y);
      g.back = clamp(depth - 2.2, RUN.standIn[0], RUN.standIn[1]);
    }
    return out;
  }

  /* A run's record. opts: { building (its id), in, out (which of its windows), ids (the vehicles, standing, in the order
     they go), blind, planErr, gap, seed }. */
  P.mayflyRunStart = function (           opts     )      {
    const o = opts || {}, b = (this.buildings || []).find((q     ) => q.id === o.building);
    if (!MF.on || !b || !Array.isArray(o.ids) || !o.ids.length) return null;
    const gates = gatesOf(this, b, o.in | 0, o.out | 0);
    if (!gates) return null;
    this.mayflyRuns = (this.mayflyRuns || 0) + 1;
    let seed = ((o.seed != null ? o.seed : (this.operationSeed || this.seed || 1) ^ Math.imul(this.mayflyRuns, 0x9e3779b1)) >>> 0) || 1;
    const Q = { seed };
    /* the plan they are given: the whole house out by so much, and each opening a little against the others along its
       wall. What they are told is (px, py); where it is, (x, y). */
    const pe = o.planErr != null ? +o.planErr : RUN.planErr, ox = bell(Q) * pe, oy = bell(Q) * pe;
    for (const g of gates) { const e = bell(Q) * RUN.featErr * (pe > 0 ? 1 : 0); g.px = g.x + ox - g.ny * e; g.py = g.y + oy + g.nx * e; }
    const last = gates[gates.length - 1];
    const run      = this.mayflyRun = {
      id: this.mayflyRuns, state: 'run', t0: this.time, t1: 0, building: b.id, blind: !!o.blind || !SN.on, planErr: pe,
      plan: { x: Math.round(ox * 100) / 100, y: Math.round(oy * 100) / 100 },
      gates, ids: []         , n: 0, lit: 0, out: 0, down: 0, lost: 0, knocks: 0, rams: 0, retries: 0, panes: 0,
      gap: o.gap != null ? +o.gap : RUN.gap,
      /* the rally line: beyond the far window, rows of four across the way they came out */
      rally: { x: last.x + last.nx * 5.5, y: last.y + last.ny * 5.5, nx: last.nx, ny: last.ny },
      log: []            ,
    };
    let k = 0;
    for (const id of o.ids) {
      const d = (this.drones.list || []).find((q     ) => q.kind === 'mayfly' && q.id === id), t = d ? S.mayflyBody(d) : null;
      if (!d || !t || !t.jets || d.dead) continue;
      t.fly.run = { run: run.id, k, g: 0, ph: 'wait', at: this.time + 1 + k * run.gap, t0: this.time, fix: null, n: 0, odd: 0, offx: 0, offy: 0, tries: 0, lift: 0,
        best: Infinity, bestAt: 0, hit: false, task: null, ram: false, x0: t.px, y0: t.py, why: '', seen: -1 };
      d.run = 'wait'; d.note = 'Window run: waiting its turn';
      run.ids.push(id); k++;
    }
    run.n = k;
    if (!k) { this.mayflyRun = null; return null; }
    RUN.stats.runs++;
    say(this, run, 'Window run: ' + k + ' to go in by one window and out by another, ' + gates.length + ' openings' + (run.blind ? ', flown blind.' : '.'));
    if (E) E.emit(this, 'mayfly.run', { run: run.id, what: 'start', n: k });
    return run;
  };
  function say(sim     , run     , text        )       {
    run.log.push('T+' + (sim.time - run.t0).toFixed(1) + ' ' + text);
    if (run.log.length > 60) run.log.shift();
    if (sim.log) sim.log('LAB', text);
  }

  /* An opening's axis as a runner has it (the world as it reckons it): the middle of the opening on the wall's near
     face, the way through, the height it goes through at. From its fix if it has one; else from the plan it was given
     and what it has learnt of how far out that plan is (off). */
  const AX = { x: 0, y: 0, z: 0, nx: 0, ny: 0, lo: 0, hi: 0, w: 0, fixed: false };
  function axisOf(Q     , g     , J     )       {
    const D0 = J.D, cz = D0.cgz, top = D0.h - cz, m = RUN.margin;
    const f = Q.fix;
    if (f) { AX.x = f.x; AX.y = f.y; AX.nx = f.nx; AX.ny = f.ny; AX.w = f.w; AX.lo = f.z - f.h / 2 + cz + m; AX.hi = f.z + f.h / 2 - top - m; AX.fixed = true; }
    else {
      AX.nx = g.nx; AX.ny = g.ny; AX.x = g.px + Q.offx - g.nx * g.t / 2; AX.y = g.py + Q.offy - g.ny * g.t / 2; AX.w = g.w;
      AX.lo = g.gz + g.z0 + cz + m; AX.hi = g.gz + g.z1 - top - m; AX.fixed = false;
    }
    /* through a window, its body in the middle of the opening; through a door, as it flies if that fits */
    const mid = (AX.lo + AX.hi) / 2;
    AX.z = g.kind === 'door' && AX.hi > AX.lo ? clamp(J.gz, AX.lo, AX.hi) : mid;
  }
  function free(run     , Q     )       {
    for (const g of run.gates) { if (g.busy === Q.k) g.busy = -1; if (g.stand === Q.k) g.stand = -1; }
  }
  function leave(sim     , run     , d     , Q     , how                         , why        )       {
    free(run, Q);
    Q.ph = how; Q.why = why; d.run = how;
    if (how === 'out') { run.out++; RUN.stats.out++; }
    else if (how === 'down') { run.down++; RUN.stats.down++; say(sim, run, 'Mayfly ' + (Q.k + 1) + ' is down at opening ' + (Q.g + 1) + ': ' + why + '.'); }
    else { run.lost++; RUN.stats.lost++; say(sim, run, 'Mayfly ' + (Q.k + 1) + ' is lost at opening ' + (Q.g + 1) + ': ' + why + '.'); }
    if (E) E.emit(sim, 'mayfly.run', { run: run.id, what: how, drone: d.id, gate: Q.g, why });
  }

  const PHASES      = { wait: 'Window run: waiting its turn', lift: 'Window run: lit', to: 'Window run: to the opening', stand: 'Window run: fixing on the opening',
    pass: 'Window run: through', rally: 'Window run: out, to the rally line', out: 'Window run: out and down', down: 'Window run: down', lost: 'Window run: lost' };
  function phase(sim     , d     , Q     , ph        )       { Q.ph = ph; Q.t0 = sim.time; Q.best = Infinity; Q.bestAt = sim.time; d.run = ph; d.note = PHASES[ph] || d.note; }

  function runner(sim     , run     , d     , t     , dt        )       {
    const F = t.fly, J = t.jets, Q = F.run, D0 = J.D, half = halfOf(D0);
    if (Q.ph === 'out' || Q.ph === 'down' || Q.ph === 'lost') return;
    if (d.dead) { leave(sim, run, d, Q, 'lost', d.note || 'broken'); return; }
    if (Q.ph === 'wait') {
      if (sim.time < Q.at) return;
      /* its turn: when the one before it has gone into the first opening (or is out of the run) */
      if (Q.k > 0) {
        const pd = sim.drones.list.find((q     ) => q.id === run.ids[Q.k - 1]), pt = pd ? S.mayflyBody(pd) : null, pq = pt && pt.fly.run;
        if (pq && (pq.ph === 'wait' || pq.ph === 'lift' || ((pq.ph === 'to' || pq.ph === 'stand') && pq.g === 0))) return;
      }
      Q.task = { kind: 'run' };
      if (!sim.mayflyTask(d, Q.task)) { leave(sim, run, d, Q, 'down', d.note || 'would not light'); return; }
      run.lit++; RUN.stats.lit++;
      phase(sim, d, Q, 'lift');
      return;
    }
    if (Q.ph === 'rally') {
      if (d.state === 'STAND' || !J.armed) leave(sim, run, d, Q, 'out', '');
      return;
    }
    /* taken off the run: its tanks low (mayfly.ts), or a hand's order */
    if (F.task !== Q.task) { leave(sim, run, d, Q, 'down', F.low ? 'tanks low' : 'taken off the run'); return; }
    const g = run.gates[Q.g], sense = !run.blind && SN.on, SQ = suite(t);
    /* the eye, while it has an opening to find and is near enough to see it */
    if (sense && (Q.ph === 'to' || Q.ph === 'stand' || Q.ph === 'pass') && sim.time >= SQ.eyeAt) {
      SQ.eyeAt = sim.time + SN.eye.every;
      axisOf(Q, g, J);
      const ex = AX.x - J.nx, ey = AX.y - J.ny, ez = (AX.lo + AX.hi) / 2 - (D0.cgz - D0.h / 2) - J.nz, far = sqrt(ex * ex + ey * ey);
      if (far < SN.eye.reach - 2 && ex * AX.nx + ey * AX.ny > 0.75) {
        if (eye(sim, t, J, SQ, ex, ey, ez, g.w, g.z1 - g.z0, g.kind === 'door')) {
          /* the way through is the wall's normal as it sees it, turned the way it is going */
          const sgn = FIX.nx * g.nx + FIX.ny * g.ny >= 0 ? 1 : -1;
          const nf = { x: J.nx + FIX.x, y: J.ny + FIX.y, z: J.nz + FIX.z, nx: FIX.nx * sgn, ny: FIX.ny * sgn, w: FIX.w, h: FIX.h, sill: FIX.sill, at: sim.time };
          const f = Q.fix;
          if (f && abs(nf.x - f.x) + abs(nf.y - f.y) + abs(nf.z - f.z) < 3 * RUN.agree) {
            /* agrees with the last: taken half way to it, and counted */
            f.x += (nf.x - f.x) * 0.5; f.y += (nf.y - f.y) * 0.5; f.z += (nf.z - f.z) * 0.5; f.w += (nf.w - f.w) * 0.5; f.h += (nf.h - f.h) * 0.5;
            const hx = f.nx + (nf.nx - f.nx) * 0.5, hy = f.ny + (nf.ny - f.ny) * 0.5, hl = sqrt(hx * hx + hy * hy) || 1;
            f.nx = hx / hl; f.ny = hy / hl; f.sill = nf.sill; f.at = sim.time; Q.n++;
            Q.odd = 0;
          } else if (!f || Q.n < RUN.fixes || Q.ph !== 'pass' && ++Q.odd >= 3) { Q.fix = nf; Q.n = 1; Q.odd = 0; }
          /* (one that disagrees with a fix it has counted on is not taken: on its way through, never; before that, only when
             three running say the same) */
          else if (Q.ph === 'pass') Q.odd = 0;
          /* what the fix says of the plan: how far out it is, for the openings to come */
          const ff = Q.fix;
          Q.offx = ff.x + ff.nx * g.t / 2 - g.px; Q.offy = ff.y + ff.ny * g.t / 2 - g.py;
          if (ff.at === sim.time) Q.seen = sim.time;
        }
      }
    }
    axisOf(Q, g, J);
    const ox = AX.x, oy = AX.y, nx = AX.nx, ny = AX.ny, zc = AX.z;
    const rx = J.nx - ox, ry = J.ny - oy, s = rx * nx + ry * ny, e = rx * -ny + ry * nx, head = DM.atan2(ny, nx);
    const inside = Q.g > 0;
    if (Q.ph === 'lift') {
      sim.thrustersGoal(t, Q.x0, Q.y0, zc, head, 1);
      if (abs(J.nz - zc) < 0.35) phase(sim, d, Q, 'to');
      return;
    }
    const back = g.back + half;
    if (Q.ph === 'to' || Q.ph === 'stand') {
      /* the point back from it on its axis; one behind that if another has it */
      let hold = back;
      if (g.stand !== Q.k) { if (g.stand < 0) g.stand = Q.k; else hold = back + 1.7 + 2 * half; }
      const tx = ox - nx * hold, ty = oy - ny * hold, dx = tx - J.nx, dy = ty - J.ny, dh = sqrt(dx * dx + dy * dy);
      /* its nose at the opening (the eye must have it), and square to it once it is on its axis */
      const bx = ox + nx * 0.4 - J.nx, by = oy + ny * 0.4 - J.ny, face = dh > 0.6 ? DM.atan2(by, bx) : head;
      sim.thrustersGoal(t, tx, ty, zc + (dh > 1 ? Q.lift : 0), face, RUN.cruise[inside ? 1 : 0]);
      if (Q.ph === 'to') {
        if (dh < 0.35 && hold === back) { phase(sim, d, Q, 'stand'); return; }
        /* not getting on (something in its way): higher, as far as there is room; then down */
        if (dh < Q.best - 0.15) { Q.best = dh; Q.bestAt = sim.time; }
        else if (sim.time - Q.bestAt > RUN.stuck && hold === back) {
          Q.bestAt = sim.time; Q.lift += 0.35;
          if (Q.lift > 1.1) { sim.mayflyTask(d, { kind: 'land' }); leave(sim, run, d, Q, 'down', 'its way to the opening is shut'); }
        }
        return;
      }
      /* at the stand-off: on the axis, still, a fix that agrees with itself, the opening free, and room at the next */
      const still = J.nvx * J.nvx + J.nvy * J.nvy < 0.12 && abs(J.nz - zc) < 0.1 && abs(e) < 0.1 && dh < 0.2;
      const next = run.gates[Q.g + 1];
      const ready = sense ? Q.n >= RUN.fixes && sim.time - Q.seen < 0.6 : sim.time - Q.t0 > RUN.settle;
      if (sense && !(Q.n >= RUN.fixes) && sim.time - Math.max(Q.t0, Q.seen) > RUN.lost) { sim.mayflyTask(d, { kind: 'land' }); leave(sim, run, d, Q, 'down', 'it cannot find the opening'); return; }
      if (!still || !ready || hold !== back || g.busy >= 0 || (next && next.stand >= 0)) return;
      if (sense) {
        /* too small for it? */
        const f = Q.fix;
        if (f.w < 2 * half + 2 * RUN.margin || f.h < D0.h + 2 * RUN.margin) { sim.mayflyTask(d, { kind: 'land' }); leave(sim, run, d, Q, 'down', 'the opening is too small for it (' + f.w.toFixed(2) + ' by ' + f.h.toFixed(2) + ' m)'); return; }
        /* glass? the sounder along the line to the opening's middle */
        const gx = f.x - J.nx, gy = f.y - J.ny, gzz = f.z - J.nz, gl = sqrt(gx * gx + gy * gy + gzz * gzz) || 1;
        Q.ram = glazed(sim, t, SQ, gx / gl, gy / gl, gzz / gl);
        if (Q.ram) { SN.stats.glass++; run.rams++; RUN.stats.rams++; g.glass = true; say(sim, run, 'Mayfly ' + (Q.k + 1) + ': glass in opening ' + (Q.g + 1) + '. Going in to break it.'); }
        else g.glass = false;
      } else Q.ram = false;
      g.busy = Q.k; g.stand = -1;
      if (next) next.stand = Q.k;
      Q.hit = false;
      phase(sim, d, Q, 'pass');
      return;
    }
    if (Q.ph === 'pass') {
      const end = g.t + half + RUN.clear, v = Q.ram && s < g.t ? RUN.ram : RUN.v, C = D0.ctl;
      /* a point ahead of it on the axis: far enough that it holds its speed, no further than where it is going */
      const L = Math.max(0.9, v / C.kv + 0.25), sc = Math.min(end, Math.max(s, -back) + L);
      sim.thrustersGoal(t, ox + nx * sc, oy + ny * sc, zc, head, v);
      /* (what it touched on the way, counted once a touch) */
      if (t.nc >= 1) { if (!Q.hit) { Q.hit = true; run.knocks++; RUN.stats.knocks++; } } else Q.hit = false;
      if (s >= end - 0.25) {
        g.busy = -1; g.passed++; RUN.stats.through++;
        if (E) E.emit(sim, 'mayfly.run', { run: run.id, what: 'through', drone: d.id, gate: Q.g });
        Q.fix = null; Q.n = 0; Q.tries = 0; Q.lift = 0; Q.ram = false;
        if (Q.g + 1 < run.gates.length) { Q.g++; phase(sim, d, Q, 'to'); return; }
        /* out: to its place on the rally line, and down */
        const Rl = run.rally, row = (Q.k / 4) | 0, col = Q.k % 4, sp = 2 * half + 0.85;
        const px = Rl.x + Q.offx + Rl.nx * row * sp - Rl.ny * (col - 1.5) * sp, py = Rl.y + Q.offy + Rl.ny * row * sp + Rl.nx * (col - 1.5) * sp;
        Q.task = { kind: 'route', pts: [{ x: px, y: py, z: J.gz, heading: head, v: RUN.cruise[0], tol: 0.3 }], then: 'land' };
        sim.mayflyTask(d, Q.task);
        phase(sim, d, Q, 'rally');
        return;
      }
      /* not getting on: back to the stand-off and at it again; then down */
      if (s > Q.best + 0.12 || Q.best === Infinity) { Q.best = s; Q.bestAt = sim.time; }
      else if (sim.time - Q.bestAt > RUN.stuck) {
        g.busy = -1;
        const nextG = run.gates[Q.g + 1];
        if (nextG && nextG.stand === Q.k) nextG.stand = -1;
        Q.tries++; run.retries++; RUN.stats.retries++;
        if (Q.tries > RUN.tries) { sim.mayflyTask(d, { kind: 'land' }); leave(sim, run, d, Q, 'down', 'it could not get through'); return; }
        /* back to the point it came from, which is its own again: one waiting there gives it up and stands further back */
        Q.fix = null; Q.n = 0; g.stand = Q.k;
        phase(sim, d, Q, 'to');
      }
    }
  }

  /* Each step: every armed Mayfly's altimeter and ring (their keep-off added to what the others' room asks of it), and
     the run's vehicles. */
  function step(sim     , dt        )       {
    const L = sim.mayflies(), run = sim.mayflyRun;
    const live = run && run.state === 'run';
    let going = 0;
    for (let i = 0; i < L.length; i++) {
      const d = L[i][0], t = L[i][1], J = t.jets, F = t.fly;
      if (!J || !F) continue;
      const Q = F.run && live && F.run.run === run.id ? F.run : null;
      if (J.armed && !d.dead) {
        if (SN.on && !(Q && run.blind)) {
          const SQ = suite(t);
          /* (is there anything standing near? asked a few times a second: with nothing near, no ray is sent) */
          if (sim.time >= SQ.nearAt) { SQ.nearAt = sim.time + 0.3; SQ.near = anyNear(sim, t.px, t.py, SN.ring.reach + 2); }
          if (SQ.near) {
            if (sim.time >= SQ.at) { SQ.at = sim.time + SN.alt.every; altimeter(sim, t, J, SQ); }
            if (sim.time >= SQ.ringAt) { SQ.ringAt = sim.time + SN.ring.every; ring(sim, t, J, SQ); }
            let kx = SQ.kx, ky = SQ.ky;
            /* through an opening it keeps off the sides only: the way through is its own business */
            if (Q && Q.ph === 'pass') { const g = Q.fix || run.gates[Q.g], along = kx * g.nx + ky * g.ny; kx -= g.nx * along; ky -= g.ny * along; }
            J.gvx += kx; J.gvy += ky;
          } else if (SQ.floor === SQ.floor || SQ.kx || SQ.ky) {
            SQ.floor = NaN; J.floor = NaN; SQ.kx = 0; SQ.ky = 0; SQ.ring.fill(Infinity);
            if (d.ring) for (let k = 0; k < d.ring.length; k++) d.ring[k] = -1;
          }
        } else if (J.floor === J.floor) J.floor = NaN;
      }
      if (Q) {
        runner(sim, run, d, t, dt);
        if (Q.ph !== 'out' && Q.ph !== 'down' && Q.ph !== 'lost') going++;
        /* its fix on its record, for the page: where in the world it is steering for (the fix is measured from where it
           reckons it is, so from where it is the fix lies as far off as its reckoning is out) */
        const fx = d.fix, f = Q.fix;
        if (fx) {
          if (f && (Q.ph === 'to' || Q.ph === 'stand' || Q.ph === 'pass')) {
            fx[0] = f.x - (J.nx - t.px); fx[1] = f.y - (J.ny - t.py); fx[2] = f.z - (J.nz - t.pz);
            fx[3] = f.nx; fx[4] = f.ny; fx[5] = f.w; fx[6] = f.h; fx[7] = f.sill ? 1 : 0; fx[8] = Q.n;
          } else if (fx[8]) fx[8] = 0;
        }
      }
    }
    if (live && !going) {
      run.state = 'done'; run.t1 = sim.time;
      say(sim, run, 'Window run over in ' + (run.t1 - run.t0).toFixed(0) + ' s: ' + run.out + ' of ' + run.n + ' out of the far window and down' +
        (run.down ? ', ' + run.down + ' down on the way' : '') + (run.lost ? ', ' + run.lost + ' lost' : '') + (run.knocks ? '; ' + run.knocks + ' touches' : '') + '.');
      if (E) E.emit(sim, 'mayfly.run', { run: run.id, what: 'done', out: run.out, down: run.down, lost: run.lost });
    }
  }

  /* ---- the test bed: a house and a dozen ---------------------------------------------------------------------------------

     A house of two rooms, 12 by 8 m, raised by the battle's own builder (district-gen.ts raiseBuilding: brick, a wooden
     partition, its furniture, glass in its windows). In by a window in one end wall, through the door in the partition
     (not in line with the window: a turn each side of it), out by a window in the other end wall. at: its middle; turn:
     quarter turns of the way through it from east (0) by south (1). */
  P.mayflyRunHouse = function (           at     , turn         )      {
    if (!this.raiseBuilding || !at) return null;
    const q = (((turn || 0) % 4) + 4) % 4, cx = Math.round(at.x), cy = Math.round(at.y), LEN = 12, WID = 8;
    /* the house's own axes (u the way through, v across) to the map's */
    const toMap = (u        , v        ) => { const a = u - LEN / 2, b = v - WID / 2; return q === 0 ? { x: cx + a, y: cy + b } : q === 1 ? { x: cx - b, y: cy + a } : q === 2 ? { x: cx - a, y: cy - b } : { x: cx + b, y: cy - a }; };
    const flip = q === 1 || q === 3;
    const box = (u0        , v0        , u1        , v1        ) => { const a = toMap(u0, v0), b = toMap(u1, v1); return { x0: Math.min(a.x, b.x), y0: Math.min(a.y, b.y), x1: Math.max(a.x, b.x), y1: Math.max(a.y, b.y) }; };
    /* a wall across the way through (at u) or along it (at v), an opening in it at the other co-ordinate */
    const cut = (across         , c        , at2        , w        , extra     ) => { const p = across ? toMap(c, at2) : toMap(at2, c), ax = across !== flip ? 'v' : 'h'; return { axis: ax, c: ax === 'v' ? p.x : p.y, at: ax === 'v' ? p.y : p.x, w, ...extra }; };
    const outer = box(0, 0, LEN, WID);
    if (outer.x0 < 4 || outer.y0 < 4 || outer.x1 > this.map.w - 4 || outer.y1 > this.map.h - 4) return null;
    const plan = {
      outer,
      rooms: [{ id: 0, ...box(0, 0, 6, WID), kind: 'room', roof: true }, { id: 1, ...box(6, 0, LEN, WID), kind: 'room', roof: true }],
      solid: []         , courtyard: null       ,
      doors: [cut(true, 6, 5.5, 1.2, { rooms: [0, 1], exterior: false }), cut(false, WID, 3, 1.2, { rooms: [0, -1], exterior: true })],
      windows: [cut(true, 0, 2.5, 1.3, { room: 0 }), cut(true, LEN, 2.5, 1.3, { room: 1 }), cut(false, 0, 9, 1.3, { room: 1 }), cut(false, WID, 9.5, 1.3, { room: 1 })],
    };
    let seed = (((this.operationSeed || this.seed || 1) ^ 0x7348) >>> 0) || 1;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const n0 = this.objects.length;
    const b = this.raiseBuilding({ kind: 'house', material: 'brick', rnd }, plan);
    /* (a number of its own, where a battle's buildings have been taken away and put back: the sandbox) */
    if (this.buildings.some((q     ) => q !== b && q.id === b.id)) { b.id = Math.max(...this.buildings.map((q     ) => q.id)) + 1; for (const o of this.objects.slice(n0)) o.building = b.id; }
    if (this.rebuildSpatial) this.rebuildSpatial();
    b.runBed = { turn: q, in: 0, out: 1 };
    return b;
  };

  /* By hand and by the sandbox (a battle fought on another thread takes these as orders: ghost-relay.ts).
       'bed'    arg: { x, y, turn (quarter turns), count, scale, design, team, blind, planErr, gap }
                the house there, the vehicles standing in rows before its first window, and the run begun
       'start'  arg: mayflyRunStart's
       'stop'   every vehicle of the run told to land */
  P.mayflyRunOrder = function (           op        , arg      )      {
    const a = arg || {};
    if (op === 'start') return !!this.mayflyRunStart(a);
    if (op === 'stop') {
      const run = this.mayflyRun;
      if (!run || run.state !== 'run') return false;
      for (const id of run.ids) { const d = this.drones.list.find((q     ) => q.id === id), t = d ? S.mayflyBody(d) : null; if (t && t.fly.run && t.fly.run.ph !== 'wait' && t.jets.armed) this.mayflyTask(d, { kind: 'land' }); else if (t && t.fly.run) t.fly.run.at = Infinity; }
      return true;
    }
    if (op !== 'bed') return false;
    if (!MF.on || !TR.on || !this.drones || !Number.isFinite(+a.x) || !Number.isFinite(+a.y)) return false;
    const b = this.mayflyRunHouse({ x: +a.x, y: +a.y }, a.turn | 0);
    if (!b) return false;
    const gates = gatesOf(this, b, b.runBed.in, b.runBed.out);
    if (!gates) return false;
    const g0 = gates[0], n = clamp(a.count | 0 || RUN.count, 1, 40), scale = +a.scale > 0 ? +a.scale : RUN.scale, D0 = TR.sized(a.design || RUN.design, scale);
    if (!D0) return false;
    /* standing in rows of four before the first window, the first row well back from where they stop to fix on it */
    const half = halfOf(D0), sp = 2 * half + 0.85, yaw = DM.atan2(g0.ny, g0.nx), ids        = [];
    for (let k = 0; k < n; k++) {
      const row = (k / 4) | 0, col = k % 4, back = RUN.standOut + 3.2 + row * sp, side = (col - 1.5) * sp;
      const x = g0.x - g0.nx * back - g0.ny * side, y = g0.y - g0.ny * back + g0.nx * side;
      const d = this.mayflyAdd(a.team ? 1 : 0, { x, y, yaw }, { design: a.design || RUN.design, scale });
      if (d) ids.push(d.id);
    }
    if (!ids.length) return false;
    return !!this.mayflyRunStart({ building: b.id, in: b.runBed.in, out: b.runBed.out, ids, blind: !!a.blind, planErr: a.planErr, gap: a.gap, seed: a.seed });
  };

  /* In the sandbox: the house where the tool is put, the way it faces by quarter turns, and a dozen small ones to go
     through it when the experiment runs; the same flown blind, for what the sensors are worth. */
  const BEDS      = { 'mayfly:run': {}, 'mayfly:run:blind': { blind: true }, 'mayfly:run:full': { scale: 1, count: 6 } };
  if (Array.isArray(S.sandboxKinds) && P.sandboxApply) {
    for (const k in BEDS) S.sandboxKinds.push(k);
    const applyBefore = P.sandboxApply;
    P.sandboxApply = function (           input     , record = true)      {
      const kind = input && input.kind, bed = typeof kind === 'string' ? BEDS[kind] : null;
      if (!bed) return applyBefore.call(this, input, record);
      if (this.mode !== 'sandbox') return 'Open Sandbox mode first.';
      const a = { weaponId: null, kind, x: Number(input.x), y: Number(input.y), team: Number(input.team) || 0, count: Number(input.count) || 1,
        stance: input.stance || 'auto', behavior: input.behavior || 'advance', rotation: Number(input.rotation) || 0 };
      if (![a.x, a.y, a.rotation].every(Number.isFinite)) return 'Invalid placement or outside map.';
      if (a.rotation % 90 !== 0) return 'The house turns by quarter turns only.';
      if (!MF.on || !TR.on) return 'Thrusters are off in this battle.';
      const q = Math.round(a.rotation / 90) % 4, lx = q % 2 ? 4 : 6, ly = q % 2 ? 6 : 4;
      /* room for the house, the rows before it and the rally line beyond it */
      const ux = q === 0 ? 1 : q === 2 ? -1 : 0, uy = q === 1 ? 1 : q === 3 ? -1 : 0;
      for (const s of [-17, 14]) { const x = a.x + ux * s, y = a.y + uy * s; if (x < 4 || y < 4 || x > this.map.w - 4 || y > this.map.h - 4) return 'Not enough room: it wants 17 m before the house and 14 m beyond it.'; }
      if (this.solids && this.solids().some((o     ) => Math.abs(o.x - a.x) < (o.w || 0) / 2 + lx + 1 && Math.abs(o.y - a.y) < (o.d || 0) / 2 + ly + 1)) return 'Environment pieces need clear space.';
      if (!this.mayflyRunOrder('bed', { x: a.x, y: a.y, turn: q, team: a.team, ...bed })) return 'No room for it there.';
      this.editorSerial++; this.planAt = 0;
      if (record) this.sandboxActions.push(a);
      return null;
    };
  }

  if (E) E.system({
    name: 'mayflyRun',
    reads: ['things', 'drones', 'objects', 'ground'], writes: ['drones', 'things'],
    phase: 'end', after: ['mayfly'],
    when: (sim     ) => MF.on === true && !!(sim.drones && sim.drones.mayflies),
    run(sim     , dt        ) { step(sim, dt); },
  });
  if (Array.isArray(S.battleShape)) S.battleShape.push('mayflyRuns');

  MF.runApi = { gatesOf, eye, ring, altimeter, glazed, FIX, suite, range };
})(typeof globalThis !== 'undefined' ? globalThis : this);
