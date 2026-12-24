/* GENERATED from src/grips.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Each hand (piece 3) — each hand its own: it takes hold of a thing at any point of it, swings it, and lets it go.

   A man's two hands, each the battle's own hand: a mass at the end of his arm (the arm's share of a motion, handle.ts's
   1.2 kg by his mass), driven toward where he wants it by his arm's muscles (held as throwing.ts holds a joint: 5 Hz,
   critically damped), with no more force than his arm gives, and less the faster his hand already goes its way (Hill's
   law, throwing.ts's, to nothing at his hand's top speed), and no further from his shoulder than his arm reaches.

     TAKING HOLD   a hand closed on a thing takes it where its palm is: a stick or a bar round its girth (WRAP, under 9 cm
                   across); a corner between the fingers and thumb (PINCH); an edge (EDGE); a solid small enough for the
                   hand in the hand, round it (WRAP); a big thing's flat face, flat-handed (by friction alone, weak). Each
                   hold's most is the one grasp.ts gives it (HB.grip), by his strength.
     HOLDING       the point he holds is pulled to his palm by his hand's flesh (GM.flesh: 25 Hz on the two bodies' shared
                   mass, the thing's as the point held moves, the least of its three ways); his wrist turns it as his hand turns (the most a wrist turns, TB.musc.wr, or what the hold
                   grips by, at its lever, whichever is less). What it weighs and how it swings come back on his hand. A
                   long branch held by one end droops: its weight's lever is more than his wrist.
     SLIPPING      pulled out of the hand beyond what the hold has: the hold's most, no more, and the point held drawn
                   further from the palm than that most stretches the flesh, and GM.slip more, has slid out of it.
     LETTING GO    the hand opens and the thing goes on as it was going: its middle at its own speed, turning as it was. A
                   thing swung and let go is thrown by the swing; nothing is added.
     CATCHING      a hand that wants to hold and has nothing closes on whatever comes into its palm: the hold comes up from
                   nothing as the fingers close (GM.close), so a thing that comes too fast for it goes on through.

   The hands are each his own only while something gives them him (u.ownHands): the page, for the man in the player's hands
   (pov-control.ts: the mouse's buttons), or an act (the juggler). S.gripsModel.on false: nothing here does anything.
   EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const TH = S.thingsModel, HB = S.handleModel, TB = S.throwModel, SO = S.solidsModel;
  if (!TH || !TH.api || !HB || !TB) return;
  const sqrt = Math.sqrt, abs = Math.abs, min = Math.min, max = Math.max;

  const GM      = S.gripsModel = {
    on: true,
    palm: 0.05,      // m: what comes this near the middle of an open palm is in the hand
    close: 0.1,      // s: the fingers closing on it: the hold comes up from nothing over this (EST: a grasp's closing)
    slip: 0.03,      // m: the point held drawn this much further than the hold's most stretches its flesh has slid out of the hand
    /* the hand's flesh round what it holds: Hz on the two bodies' shared mass, and its damping (EST: as stiff as a 240th of a
       second's substep carries; the symplectic step is stable to h w = 1.04 at this damping, and this is 0.65) */
    flesh: { f: 25, zeta: 0.7 },
    corner: 0.03,    // m: this near a corner, it is held by the corner, between the fingers and thumb
    edge: 0.02,      // m: this near an edge, by the edge
    small: 0.1,      // m: a solid no further than this from its middle to its farthest point goes into the hand whole
    /* m: a thing no further than this from its middle to its farthest point sits in his palm, the fingers round it, held
       about its middle wherever the palm met it (a cricket ball's 3.6 cm, a juggler's 3.4; EST: a palm's hollow) */
    whole: 0.045,
    flat: 60,        // N: a flat hand on a big thing's face, by friction alone (EST)
    /* the lever each hold turns a thing by: its most torque is its force at this (m) */
    lever: { wrap: 0.04, pinch: 0.015, edge: 0.02, under: 0.03, hug: 0.08, flat: 0.03 }                          ,
    /* the most a man's arm pushes his hand (N), the standard man held still: TB.musc be 80 to 90 N m and al 120 over a
       0.6 m arm, the elbow's 50 over 0.35 (EST) */
    F0: 220,
    /* his hand's top speed by his arm, nothing in it (m/s): be 17 rad/s over 0.6 m, the elbow and wrist adding (EST) */
    V0: 12,
    reach: 0.97,     // the share of his arm's whole length his hand goes out to
    /* his hand's own unsteadiness: what his arm pushes wavers by this share of the push (signal-dependent noise: Harris
       and Wolpert 1998, the spread of a force grows with the force), for a man of no handling at all; practice takes up to
       0.7 of it off (EST: a novice's 6%, a master's under 2%), an unusually steady man a sixth more (experience.ts
       'steady', as his shots); it wanders with the muscles' own time (EST: s, a tremor's band and below) */
    shake: 0.06, shakeT: 0.05,
    stats: { holds: 0, lets: 0, slipped: 0, catches: 0, steps: 0 },
  };

  /* ---- small arithmetic: quaternions (w, x, y, z) ---------------------------------------------------------------------- */
  const qmul = (a          , b          ) => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qconj = (a          ) => [a[0], -a[1], -a[2], -a[3]];

  /* ---- his hands, his eye, his shoulders ------------------------------------------------------------------------------- */
  function handsOf(sim     , u     )      {
    if (u.ownHands) return u.ownHands;
    const b = sim.bodyOf ? sim.bodyOf(u) : null, M = b && b.mass > 0 ? b.mass : 80, sg = b && b.seg || null;
    const CB = TB.chainBody ? TB.chainBody(sim, u) : null;
    const hand = (side        ) => ({
      side, u, p: null       , v: [0, 0, 0], T: null       , vT: [0, 0, 0], loc: null       , want: false,
      t: null       , at: null       , kind: '', cap: 0, since: 0, k: 0, c: 0, q: null       , tried: null       ,
      letAt: null       , path: null       , nz: [0, 0, 0], freeFrom: null       , lastLet: null       , letT: 0, jugHeld: null       , most: 0, caughtAt: 0, stepped: 0, at3: null       , s: null       ,
    });
    const G = u.ownHands = {
      L: hand(-1), R: hand(1),
      m: HB.throw.ma * M / 80,                           // kg: the arm's share of a motion, at the hand (handle.ts)
      str: b && b.strength && b.strength.index || 1,
      quick: CB && CB.quick || 1,
      arm: ((sg && sg.upperArm) || 0.326) + ((sg && sg.forearm) || 0.256) + 0.5 * ((sg && sg.hand) || 0.19),
      drop: sg && sg.eye && sg.shoulderH ? max(0.12, sg.eye - sg.shoulderH) : 0.207,
      half: max(0.15, ((sg && sg.shoulderW) || 0.453) / 2 - 0.03),
      view: null       , view0: null       , qh: [1, 0, 0, 0], wh: [0, 0, 0], since: sim.time || 0,
      V: null       , F: null       , gun: null       , jug: null       , lastJuggle: null       ,
      shake: 0, rs: 0,
    };
    /* his hands' own unsteadiness, from his handling and whether he is unusually steady; its wander his own (seeded by him:
       the same battle shakes the same) */
    const per = sim.ensurePerson && !u.zombie ? sim.ensurePerson(u) : null, hd = per && per.skills && per.skills.handling != null ? per.skills.handling : 0.5;
    G.shake = GM.shake * (1 - 0.7 * max(0, min(1, hd))) * (1 - (sim.quirk ? sim.quirk(u, 'steady') : 0) * 0.16);
    let hsh = 2166136261; for (const ch of String(u.name || u.id || 'hands')) hsh = Math.imul(hsh ^ ch.charCodeAt(0), 16777619);
    G.rs = hsh >>> 0;
    (sim._grippers || (sim._grippers = new Set())).add(u);
    return G;
  }
  GM.handsOf = handsOf;
  /* where he looks from and which way: the page's eye for the man in the player's hands (G.view, set each frame), else his
     own eye height over his feet, the way he faces, level */
  function viewOf(sim     , u     , G     )      {
    if (G.view && G.view.t != null && (sim.time || 0) - G.view.t < 0.5) return G.view;
    const b = sim.bodyOf ? sim.bodyOf(u) : null, eye = b && b.seg && b.seg.eye || 1.62;
    const g = sim.heightAt ? sim.heightAt(u.x, u.y) : 0, ph = u._ph != null ? u._ph : 1;
    return { x: u.x, y: u.y, z: g + eye * max(0.35, ph), yaw: u.head != null ? u.head : (u.facing || 0), pitch: 0, t: sim.time || 0 };
  }
  GM.viewOf = viewOf;
  /* his eye's frame: ahead, his right (the battle's right of a man facing +x is +y), his up */
  function frameOf(V     )      {
    const cy = Math.cos(V.yaw), sy = Math.sin(V.yaw), cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
    return { f: [cy * cp, sy * cp, sp], r: [-sy, cy, 0], u: [-cy * sp, -sy * sp, cp], lf: [cy, sy, 0] };
  }
  /* his eye's turn as a quaternion: the yaw about the up, then the pitch (the ahead raised toward the up) */
  function quatOf(V     )           {
    const cy = Math.cos(V.yaw / 2), sy = Math.sin(V.yaw / 2), cp = Math.cos(V.pitch / 2), sp = Math.sin(V.pitch / 2);
    return [cy * cp, sy * sp, -cy * sp, sy * cp];
  }
  function shoulderAt(G     , V     , F     , side        )           {
    return [V.x - F.lf[0] * 0.07 + F.r[0] * side * G.half, V.y - F.lf[1] * 0.07 + F.r[1] * side * G.half, V.z - G.drop];
  }
  GM.frameOf = frameOf;

  /* Where a hand wants to be: its place in his eye's frame (X.loc: ahead, right, up from his eye), carried with his eye as
     he turns and looks, or a place in the world (X.at3). Called each step for the step's end; the substeps go along the
     line from the last step's (X.vT). */
  function aim(sim     , u     , G     , dt        )       {
    const V = viewOf(sim, u, G), F = frameOf(V), q = quatOf(V);
    /* his hand's turn rate: his eye's, as it turned this step */
    if (G.view0 && dt > 0) {
      let dy = V.yaw - G.view0.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
      const dp = (V.pitch - G.view0.pitch) / dt;
      G.wh = [-F.r[0] * dp, -F.r[1] * dp, dy / dt - F.r[2] * dp];
    } else G.wh = [0, 0, 0];
    G.view0 = { yaw: V.yaw, pitch: V.pitch }; G.qh = q; G.V = V; G.F = F;
    /* (Each hand) his shoulders turn with his body, not his head: a man glancing aside had his arm's reach swing round
       with his look and his hand pulled back out of a throw. The page's eye is the player's own body's way. */
    const own = !!(G.view && G.view.t != null && (sim.time || 0) - G.view.t < 0.5);
    const Fb = own || typeof u.facing !== 'number' ? F : frameOf({ yaw: u.facing, pitch: 0 });
    for (const X of [G.L, G.R]) {
      let T                  = null, PV      = null;
      if (X.path) { PV = X.path(sim.time || 0); T = PV.p.slice(); }
      else if (X.at3) T = X.at3.slice();
      else if (X.loc) {
        const l = X.loc;
        T = [V.x + F.f[0] * l[0] + F.r[0] * l[1] + F.u[0] * l[2], V.y + F.f[1] * l[0] + F.r[1] * l[1] + F.u[1] * l[2], V.z + F.f[2] * l[0] + F.r[2] * l[1] + F.u[2] * l[2]];
      }
      /* no further than his arm reaches */
      const s = shoulderAt(G, V, Fb, X.side);
      if (T) {
        const ex = T[0] - s[0], ey = T[1] - s[1], ez = T[2] - s[2], e = sqrt(ex * ex + ey * ey + ez * ez), L = G.arm * GM.reach;
        if (e > L) { const k = L / e; T = [s[0] + ex * k, s[1] + ey * k, s[2] + ez * k]; }
      }
      if (!X.p) X.p = T ? T.slice() : [s[0] + F.lf[0] * 0.2, s[1] + F.lf[1] * 0.2, s[2] - 0.35];
      if (PV) X.vT = PV.v.slice();
      else if (T && X.T && dt > 0) {
        const vx = (T[0] - X.T[0]) / dt, vy = (T[1] - X.T[1]) / dt, vz = (T[2] - X.T[2]) / dt, sp = sqrt(vx * vx + vy * vy + vz * vz);
        /* a place that jumps (a new hold's place, his eye put somewhere else) is gone to, not chased at its jump's speed */
        const k = sp > 25 ? 25 / sp : 1;
        X.vT = [vx * k, vy * k, vz * k];
      } else X.vT = [0, 0, 0];
      X.T = T; X.s = s;
    }
  }
  /* where a hand wants to be at the substep (its place at the step's end, gone back along its speed); (Each hand) a hand
     on a path (X.path: the moment -> {p, v}, the juggler's) asks it for the substep's own: a step's ends drawn straight
     cut across a throw, and his hand turned back before it let go */
  function targetNow(sim     , G     , X     )                  {
    if (!X.T) return null;
    if (X.path) {
      const PV = X.path(TH.subT != null ? TH.subT : sim.time || 0), T = PV.p, s = X.s;
      X.vT = PV.v;
      if (s) {
        const ex = T[0] - s[0], ey = T[1] - s[1], ez = T[2] - s[2], e = sqrt(ex * ex + ey * ey + ez * ez), L = G.arm * GM.reach;
        if (e > L) { const k = L / e; return [s[0] + ex * k, s[1] + ey * k, s[2] + ez * k]; }
      }
      return T;
    }
    const back = (sim.time || 0) - (TH.subT != null ? TH.subT : sim.time || 0);
    return back > 0 ? [X.T[0] - X.vT[0] * back, X.T[1] - X.vT[1] * back, X.T[2] - X.vT[2] * back] : X.T;
  }

  /* a normal draw from his hands' own seed (mulberry32, Box-Muller) */
  function gauss(G     )         {
    const next = () => { let t = (G.rs = (G.rs + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const u1 = max(1e-12, next()), u2 = next();
    return sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }
  /* One substep of a hand: its arm's push toward where it is wanted (the arm's most, less as the hand goes faster its way),
     with what it holds pulling back on it (fx, fy, fz), and no further than the arm reaches. */
  function stepHand(sim     , G     , X     , h        , fx        , fy        , fz        )       {
    const m = G.m, w = 2 * Math.PI * TB.hold.f, z = TB.hold.zeta, T = targetNow(sim, G, X), p = X.p, v = X.v;
    let sx = 0, sy = 0, sz = 0;
    if (T) {
      sx = m * (w * w * (T[0] - p[0]) + 2 * z * w * (X.vT[0] - v[0]));
      sy = m * (w * w * (T[1] - p[1]) + 2 * z * w * (X.vT[1] - v[1]));
      sz = m * (w * w * (T[2] - p[2]) + 2 * z * w * (X.vT[2] - v[2]));
      const F = sqrt(sx * sx + sy * sy + sz * sz);
      if (F > 1e-9) {
        const va = (v[0] * sx + v[1] * sy + v[2] * sz) / F, most = GM.F0 * G.str * TB.hill(va / (GM.V0 * G.quick));
        if (F > most) { const q = most / F; sx *= q; sy *= q; sz *= q; }
        /* (Each hand) his push wavers with its size (GM.shake): a wander of the muscles' own time, from his own seed */
        const c = G.shake * min(F, most);
        if (c > 0) {
          const a = Math.exp(-h / GM.shakeT), b = sqrt(1 - a * a), nz = X.nz;
          for (let k = 0; k < 3; k++) nz[k] = a * nz[k] + b * gauss(G);
          sx += c * nz[0]; sy += c * nz[1]; sz += c * nz[2];
        }
      }
    }
    v[0] += h * (sx + fx) / m; v[1] += h * (sy + fy) / m; v[2] += h * (sz + fz) / m;
    p[0] += h * v[0]; p[1] += h * v[1]; p[2] += h * v[2];
    const s = X.s;
    if (s) {
      const ex = p[0] - s[0], ey = p[1] - s[1], ez = p[2] - s[2], e = sqrt(ex * ex + ey * ey + ez * ez), L = G.arm * GM.reach;
      if (e > L) {
        const nx = ex / e, ny = ey / e, nz = ez / e;
        p[0] = s[0] + nx * L; p[1] = s[1] + ny * L; p[2] = s[2] + nz * L;
        const vn = v[0] * nx + v[1] * ny + v[2] * nz;
        if (vn > 0) { v[0] -= vn * nx; v[1] -= vn * ny; v[2] -= vn * nz; }
      }
    }
  }

  /* ---- where a hand takes a thing ----------------------------------------------------------------------------------------- */
  /* the point of a segment a..b nearest q (in the thing's own axes) */
  function onSeg(q          , a          , b          )           {
    const sx = b[0] - a[0], sy = b[1] - a[1], sz = b[2] - a[2], ss = sx * sx + sy * sy + sz * sz;
    let k = ss > 0 ? ((q[0] - a[0]) * sx + (q[1] - a[1]) * sy + (q[2] - a[2]) * sz) / ss : 0;
    k = k < 0 ? 0 : k > 1 ? 1 : k;
    return [a[0] + sx * k, a[1] + sy * k, a[2] + sz * k];
  }
  /* the point of a triangle nearest q (Ericson's regions) */
  function onTri(q          , a          , b          , c          )           {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], ap = [q[0] - a[0], q[1] - a[1], q[2] - a[2]];
    const dot = (x          , y          ) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
    const d1 = dot(ab, ap), d2 = dot(ac, ap);
    if (d1 <= 0 && d2 <= 0) return a.slice();
    const bp = [q[0] - b[0], q[1] - b[1], q[2] - b[2]], d3 = dot(ab, bp), d4 = dot(ac, bp);
    if (d3 >= 0 && d4 <= d3) return b.slice();
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; }
    const cp = [q[0] - c[0], q[1] - c[1], q[2] - c[2]], d5 = dot(ab, cp), d6 = dot(ac, cp);
    if (d6 >= 0 && d5 <= d6) return c.slice();
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; }
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; }
    const den = 1 / (va + vb + vc), v = vb * den, w = vc * den;
    return [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w];
  }
  const dist = (a          , b          ) => sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  /* A solid's corners and its edges (two faces that are not one plane meet there), worked out once */
  function featuresOf(g     )      {
    if (g._feat) return g._feat;
    const key = (p          ) => p.map(x => x.toFixed(5)).join(',');
    const verts = new Map                  (), edges = new Map             ();
    for (const t of g.tris) {
      const n = (() => { const u = [t[1][0] - t[0][0], t[1][1] - t[0][1], t[1][2] - t[0][2]], v = [t[2][0] - t[0][0], t[2][1] - t[0][1], t[2][2] - t[0][2]];
        const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = sqrt(c[0] * c[0] + c[1] * c[1] + c[2] * c[2]) || 1; return [c[0] / l, c[1] / l, c[2] / l]; })();
      for (let i = 0; i < 3; i++) {
        const a = t[i], b = t[(i + 1) % 3], ka = key(a), kb = key(b);
        verts.set(ka, a);
        const k = ka < kb ? ka + '|' + kb : kb + '|' + ka, e = edges.get(k);
        if (e) e.n2 = n; else edges.set(k, { a, b, n1: n, n2: null });
      }
    }
    const E = [...edges.values()].filter(e => !e.n2 || e.n1[0] * e.n2[0] + e.n1[1] * e.n2[1] + e.n1[2] * e.n2[2] < 0.999);
    /* a corner: where its real edges meet (a face's fan of triangles meets at points that are no corner) */
    const ck = new Set        (); for (const e of E) { ck.add(key(e.a)); ck.add(key(e.b)); }
    return (g._feat = { corners: [...ck].map(k => verts.get(k) ), edges: E.map(e => [e.a, e.b]) });
  }
  /* Where on thing t a palm at world point p takes it: {at (its own axes, from its middle), kind, d (m from the palm to it,
     0 inside it)}, or null */
  function holdAt(t     , p          )      {
    const R = t.R, dx = p[0] - t.px, dy = p[1] - t.py, dz = p[2] - t.pz;
    const q = [R[0] * dx + R[3] * dy + R[6] * dz, R[1] * dx + R[4] * dy + R[7] * dz, R[2] * dx + R[5] * dy + R[8] * dz];
    const g = t.geo;
    if (g && g.kind === 'stick') {
      let best      = null;
      for (const pc of g.pieces) {
        const a = onSeg(q, pc.a, pc.b), d = max(0, dist(q, a) - pc.r);
        if (!best || d < best.d) best = { at: a, kind: pc.r * 2 <= 0.09 ? 'wrap' : 'hug', d };
      }
      return best;
    }
    if (g && g.kind === 'poly') {
      let sp                  = null, d = Infinity;
      for (const tr of g.tris) { const c = onTri(q, tr[0], tr[1], tr[2]), e = dist(q, c); if (e < d) { d = e; sp = c; } }
      if (!sp) return null;
      /* inside it (a palm pressed into it): no distance */
      const inside = g.pieces.some((pc            ) => pc.every(pl => pl[0] * q[0] + pl[1] * q[1] + pl[2] * q[2] < pl[3]));
      const dd = inside ? 0 : d, Fz = featuresOf(g);
      let cv                  = null, cd = Infinity;
      for (const v of Fz.corners) { const e = dist(q, v); if (e < cd) { cd = e; cv = v; } }
      if (cv && cd <= dd + GM.corner) return { at: cv.slice(), kind: 'pinch', d: dd };
      let ep                  = null, ed = Infinity;
      for (const e of Fz.edges) { const c = onSeg(q, e[0], e[1]), k = dist(q, c); if (k < ed) { ed = k; ep = c; } }
      if (ep && ed <= dd + GM.edge) return { at: ep, kind: 'edge', d: dd };
      return { at: sp, kind: g.R <= GM.small ? 'wrap' : 'flat', d: dd };
    }
    /* any other thing: its box (a gun, a bar, a crate) */
    const bo = t.box || [t.l / 2, t.w / 2, t.h / 2, 0, 0, 0], c = [0, 0, 0], h3 = [bo[0], bo[1], bo[2]], o3 = [bo[3], bo[4], bo[5]];
    let inside = true;
    for (let i = 0; i < 3; i++) { const lo = o3[i] - h3[i], hi = o3[i] + h3[i]; c[i] = q[i] < lo ? lo : q[i] > hi ? hi : q[i]; if (q[i] < lo || q[i] > hi) inside = false; }
    if (inside) {
      /* on the nearest face */
      let k = 0, best = Infinity, sg = 1;
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const e = abs(o3[i] + s * h3[i] - q[i]); if (e < best) { best = e; k = i; sg = s; } }
      c[k] = o3[k] + sg * h3[k];
    }
    const d = inside ? 0 : dist(q, c), thin = 2 * min(h3[0], h3[1], h3[2]) <= 0.09;
    let near = 0; for (let i = 0; i < 3; i++) if (abs(abs(c[i] - o3[i]) - h3[i]) <= GM.edge) near++;
    return { at: c, kind: thin ? 'wrap' : near >= 2 ? 'edge' : 'flat', d };
  }
  /* (Each hand) a thing small enough to sit in the palm is held about its middle: a 7 cm ball taken by a corner turned
     about it at the step's whole rate (80 rad/s) as the fingers' pull on a point off its middle spun it */
  function holdOn(t     , p          )      {
    const H = holdAt(t, p);
    if (H && t.rad != null && t.rad <= GM.whole) { H.at = [0, 0, 0]; H.kind = 'wrap'; }
    return H;
  }
  GM.holdOn = holdOn;

  /* The least a thing moves as at a point of it (its own axes): along each of its axes, 1/m + (r x e)^2 over its turning
     weights; the least of the three (the stiffness set by it holds along every way) */
  function massAt(t     , r          )         {
    const m = t.m, Ix = t.Ix, Iy = t.Iy, Iz = t.Iz;
    const k0 = 1 / m + r[2] * r[2] / Iy + r[1] * r[1] / Iz, k1 = 1 / m + r[2] * r[2] / Ix + r[0] * r[0] / Iz, k2 = 1 / m + r[1] * r[1] / Ix + r[0] * r[0] / Iy;
    return 1 / max(k0, k1, k2);
  }

  /* ---- taking hold and letting go ------------------------------------------------------------------------------------------ */
  function canTake(u     , t     )          {
    if (!t || t.broken || t.aloft || t.onHull) return false;
    /* held another way (in a man's arms, a team's), or by another man's hands */
    if (t.held && (t.held !== u || !t.gripped)) return false;
    if (t.team || t.pair) return false;
    return true;
  }
  /* gap: from the palm to the point it takes, when they met (gripsStep), else as they are now */
  function takeHold(sim     , u     , X     , t     , H     , gap           )       {
    const G = u.ownHands;
    const R = t.R, a = H.at, rx = R[0] * a[0] + R[1] * a[1] + R[2] * a[2], ry = R[3] * a[0] + R[4] * a[1] + R[5] * a[2], rz = R[6] * a[0] + R[7] * a[1] + R[8] * a[2];
    const wx = R[0] * t.wx + R[1] * t.wy + R[2] * t.wz, wy = R[3] * t.wx + R[4] * t.wy + R[5] * t.wz, wz = R[6] * t.wx + R[7] * t.wy + R[8] * t.wz;
    const gv = [t.vx + wy * rz - wz * ry, t.vy + wz * rx - wx * rz, t.vz + wx * ry - wy * rx];
    const rel = sqrt((gv[0] - X.v[0]) ** 2 + (gv[1] - X.v[1]) ** 2 + (gv[2] - X.v[2]) ** 2);
    X.t = t; X.at = a.slice(); X.kind = H.kind; X.since = sim.time || 0; X.most = 0;
    X.cap = (H.kind === 'flat' ? GM.flat : (HB.grip[H.kind] || 250)) * G.str;
    /* the fingers closing bring the palm and the point it takes together (no more than a palm's reach apart): a thing in
       the air comes into the hand as the hand goes to it, each by the other's weight (the fingers push both alike; a
       65 g ball goes 95% of the way), and one lying on something stays while the hand goes to it */
    const gx = t.px + rx, gy = t.py + ry, gz = t.pz + rz, m0 = massAt(t, a), fh = t.asleep || t.nc ? 1 : m0 / (m0 + G.m);
    const ex = gap ? gap[0] : gx - X.p[0], ey = gap ? gap[1] : gy - X.p[1], ez = gap ? gap[2] : gz - X.p[2];
    X.p = [X.p[0] + ex * fh, X.p[1] + ey * fh, X.p[2] + ez * fh];
    if (fh < 1) { t.px -= ex * (1 - fh); t.py -= ey * (1 - fh); t.pz -= ez * (1 - fh); }
    /* the hand's flesh on the two bodies' shared mass: its stiffness and damping */
    const me = massAt(t, a), mu = me * G.m / (me + G.m), wg = 2 * Math.PI * GM.flesh.f;
    X.k = mu * wg * wg; X.c = 2 * GM.flesh.zeta * mu * wg;
    /* the way it is held: its turn in his hand's frame */
    X.q = qmul(qconj(G.qh), [t.qw, t.qx, t.qy, t.qz]);
    if (!t.grips) t.grips = [];
    t.grips.push(X);
    TH.api.wake(sim, t);
    t.held = u; t.gripped = true; t.host = null; t.hl = null;
    if (TH.setAside) TH.setAside(sim, t);
    GM.stats.holds++;
    if (rel > 1) GM.stats.catches++;
    X.caughtAt = rel;
    if (sim.requestGridRebuild) sim.requestGridRebuild();
  }
  function letGoOf(sim     , X     , slipped          )       {
    const t = X.t;
    if (!t) return;
    const L = t.grips, i = L ? L.indexOf(X) : -1;
    if (i >= 0) L.splice(i, 1);
    X.t = null; X.at = null; X.q = null;
    X.lastLet = t; X.letT = TH.subT != null ? TH.subT : sim.time || 0;
    if (!L || !L.length) {
      t.grips = null; t.gripped = false;
      if (t.held === X.u) t.held = null;
      t.still = 0; t.asleep = false;
      /* on its way out of his hand, not into him (handle.ts thrownBy) */
      t.thrownBy = X.u; t.thrownUntil = (sim.time || 0) + 0.4;
    }
    if (slipped) GM.stats.slipped++; else GM.stats.lets++;
  }
  GM.letGo = letGoOf; GM.take = takeHold;

  /* ---- the hook: each substep, each thing held by hands --------------------------------------------------------------------- */
  function gripForce(sim     , t     , h        )       {
    const L = t.grips;
    if (!L || !L.length || !GM.on) return;
    const R = t.R;
    const wx = R[0] * t.wx + R[1] * t.wy + R[2] * t.wz, wy = R[3] * t.wx + R[4] * t.wy + R[5] * t.wz, wz = R[6] * t.wx + R[7] * t.wy + R[8] * t.wz;
    for (let i = L.length - 1; i >= 0; i--) {
      const X = L[i], u = X.u, G = u.ownHands;
      if (!G || !(u.alive || u.inBed)) { letGoOf(sim, X); continue; }
      /* (Each hand) a release timed within the step (the juggler's throw): at its substep, and the hand goes on from there */
      const now = TH.subT != null ? TH.subT : sim.time || 0;
      if (X.letAt != null && now >= X.letAt - 1e-9) { X.letAt = null; X.want = false; letGoOf(sim, X); X.freeFrom = now; continue; }
      const a = X.at, rx = R[0] * a[0] + R[1] * a[1] + R[2] * a[2], ry = R[3] * a[0] + R[4] * a[1] + R[5] * a[2], rz = R[6] * a[0] + R[7] * a[1] + R[8] * a[2];
      const gx = t.px + rx, gy = t.py + ry, gz = t.pz + rz;
      const gvx = t.vx + wy * rz - wz * ry, gvy = t.vy + wz * rx - wx * rz, gvz = t.vz + wx * ry - wy * rx;
      const dx = X.p[0] - gx, dy = X.p[1] - gy, dz = X.p[2] - gz, d2 = dx * dx + dy * dy + dz * dz;
      /* the hand's flesh pulling the point held to the palm, no more than the hold has (coming up as the fingers close);
         drawn out further than that stretches it, and the slide through the fingers, it is gone */
      const up = min(1, max(0, ((TH.subT != null ? TH.subT : sim.time) - X.since) / GM.close)), cap = X.cap * (0.15 + 0.85 * up);
      const out = cap / X.k + GM.slip;
      if (d2 > out * out) { letGoOf(sim, X, true); continue; }
      if (d2 > (X.most || 0)) X.most = d2;
      let fx = X.k * dx + X.c * (X.v[0] - gvx), fy = X.k * dy + X.c * (X.v[1] - gvy), fz = X.k * dz + X.c * (X.v[2] - gvz);
      const F = sqrt(fx * fx + fy * fy + fz * fz);
      if (F > cap) { const q = cap / F; fx *= q; fy *= q; fz *= q; }
      t.fx += fx; t.fy += fy; t.fz += fz;
      t.tx += ry * fz - rz * fy; t.ty += rz * fx - rx * fz; t.tz += rx * fy - ry * fx;
      /* his wrist: it turns the thing as his hand turns, on its own weight about each of its own axes at the point held */
      if (X.q) {
        const qt = qmul(G.qh, X.q), qn = [t.qw, -t.qx, -t.qy, -t.qz];
        let e = qmul(qt, qn);
        if (e[0] < 0) e = [-e[0], -e[1], -e[2], -e[3]];
        const ebx = R[0] * e[1] + R[3] * e[2] + R[6] * e[3], eby = R[1] * e[1] + R[4] * e[2] + R[7] * e[3], ebz = R[2] * e[1] + R[5] * e[2] + R[8] * e[3];
        const wh = G.wh, hbx = R[0] * wh[0] + R[3] * wh[1] + R[6] * wh[2], hby = R[1] * wh[0] + R[4] * wh[1] + R[7] * wh[2], hbz = R[2] * wh[0] + R[5] * wh[1] + R[8] * wh[2];
        const ww = 2 * Math.PI * TB.hold.f, zz = TB.hold.zeta, r2 = a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
        const Ib = [t.Ix, t.Iy, t.Iz], eb = [ebx, eby, ebz], rb = [t.wx - hbx, t.wy - hby, t.wz - hbz], tb = [0, 0, 0];
        for (let k = 0; k < 3; k++) {
          const Ig = Ib[k] + t.m * (r2 - a[k] * a[k]);
          /* stiff and damped no more than a substep carries (a thin thing held off its axis turns about it on little) */
          const s = min(1, 1.2 / (h * 2 * zz * ww * Ig / Ib[k]));
          tb[k] = Ig * s * (ww * ww * 2 * eb[k] - 2 * zz * ww * rb[k]);
        }
        let tx = R[0] * tb[0] + R[1] * tb[1] + R[2] * tb[2], ty = R[3] * tb[0] + R[4] * tb[1] + R[5] * tb[2], tz = R[6] * tb[0] + R[7] * tb[1] + R[8] * tb[2];
        const most = min((TB.musc.wr.T[0] + TB.musc.wr.T[1]) / 2 * G.str, cap * (GM.lever[X.kind] || 0.03)), T = sqrt(tx * tx + ty * ty + tz * tz);
        if (T > most) { const q = most / T; tx *= q; ty *= q; tz *= q; }
        t.tx += tx; t.ty += ty; t.tz += tz;
      }
      /* his hand: his arm's push, less what holding it takes */
      stepHand(sim, G, X, h, -fx, -fy, -fz);
      X.stepped = TH.subStep;
    }
  }
  (TH.forces || (TH.forces = [])).push(gripForce);

  /* ---- each step: where his hands want to be; empty hands moved; a hand that wants to hold closing on what is there --------- */
  function gripsStep(sim     , dt        )       {
    if (!GM.on || !sim._grippers) return;
    for (const u of sim._grippers) {
      const G = u.ownHands;
      if (!G) { sim._grippers.delete(u); continue; }
      if (!(u.alive || u.inBed)) { for (const X of [G.L, G.R]) letGoOf(sim, X); continue; }
      aim(sim, u, G, dt);
      for (const X of [G.L, G.R]) {
        if (X.t && !X.want) letGoOf(sim, X);
        if (X.t && (sim.things.indexOf(X.t) < 0)) letGoOf(sim, X);
        if (X.t) continue;
        /* an empty hand: moved by its arm alone, in substeps as the things' */
        const t1 = sim.time || 0, back = X.freeFrom != null ? min(dt, max(0, t1 - dt - X.freeFrom)) : 0, span = dt + back;
        const p0 = X.p.slice(), v0 = X.v.slice();
        X.freeFrom = null;
        const n = max(1, Math.ceil(span / TH.hmax - 1e-9)), h = span / n;
        for (let s = 0; s < n; s++) { TH.subT = t1 - span + (s + 1) * h; stepHand(sim, G, X, h, 0, 0, 0); }
        TH.subT = t1;
        if (!X.want || back > 0) { X.tried = null; continue; }
        /* wanting to hold: the nearest thing in its palm (another man's, or one held some other way, not). (Each hand) The
           things are where they were at the step's start (they move after his hands), his hand where it is at its end: each
           thing is looked at along the step against his hand as both were at the same moment, the first touch taken (a ball
           at 2.4 m/s goes 8 cm in a step, more than a palm; one rising away from his hand had looked like one coming in) */
        const hx = X.p[0] - p0[0], hy = X.p[1] - p0[1], hz = X.p[2] - p0[2], hs = sqrt(hx * hx + hy * hy + hz * hz);
        let best      = null, bt      = null, bg                  = null, bf = 2;
        for (const t of sim.things || []) {   // (To hand 7.414) none made yet: nothing loose in this battle
          const bx = t.asleep ? 0 : t.vx * dt, by = t.asleep ? 0 : t.vy * dt, bz = t.asleep ? 0 : t.vz * dt, bs = sqrt(bx * bx + by * by + bz * bz);
          const box = t.rad + GM.palm + hs + bs;
          if (abs(t.px - X.p[0]) > box || abs(t.py - X.p[1]) > box || abs(t.pz - X.p[2]) > box) continue;
          if (!canTake(u, t)) continue;
          if (t === X.lastLet && (sim.time || 0) - X.letT < GM.close * 1.5) continue;
          const rx = bx - hx, ry = by - hy, rz = bz - hz, rs = sqrt(rx * rx + ry * ry + rz * rz);
          const m = max(1, Math.ceil(rs / (GM.palm * 0.5)));
          for (let k = 0; k <= m; k++) {
            const f = k / m, q = [p0[0] + (hx - bx) * f, p0[1] + (hy - by) * f, p0[2] + (hz - bz) * f], H = holdOn(t, q);
            if (!H || H.d > GM.palm) continue;
            if (f < bf || (f === bf && H.d < best.d)) {
              const R = t.R, A = H.at, gx = t.px + R[0] * A[0] + R[1] * A[1] + R[2] * A[2], gy = t.py + R[3] * A[0] + R[4] * A[1] + R[5] * A[2], gz = t.pz + R[6] * A[0] + R[7] * A[1] + R[8] * A[2];
              best = H; bt = t; bf = f; bg = [gx - q[0], gy - q[1], gz - q[2]];
            }
            break;
          }
        }
        /* taken: his hand back to the step's start (it goes through the step again holding it, with the things) and the two
           brought together as they were when they met */
        if (best) { X.p = p0; X.v = v0; takeHold(sim, u, X, bt, best, bg ); }
      }
    }
    GM.stats.steps++;
  }
  GM.step = gripsStep;
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'grips',
    reads: ['things', 'men'], writes: ['things'],
    phase: 'end', before: ['things'], after: ['chassis', 'aboard'],
    when: (sim     ) => GM.on && !!(sim._grippers && sim._grippers.size),
    run(sim     , dt        ) { gripsStep(sim, dt); },
  });

  /* ---- the battle's words for them ----------------------------------------------------------------------------------------- */
  /* His hands his own (or given back): u.ownHands made, both hands at rest before him */
  P.handsOwn = function (           u     , on          )      {
    if (!u) return null;
    if (on === false) {
      const G = u.ownHands;
      if (G) { for (const X of [G.L, G.R]) letGoOf(this, X); }
      u.ownHands = null;
      if (this._grippers) this._grippers.delete(u);
      return null;
    }
    return handsOf(this, u);
  };
  /* One hand: where he wants it (loc: ahead, right, up from his eye, m; or at3: a place in the world) and whether it holds */
  P.handTo = function (           u     , side        , o     )      {
    const G = handsOf(this, u), X = side === 'L' ? G.L : G.R;
    if (o.loc) { X.loc = o.loc.slice(); X.at3 = null; }
    if (o.at3 !== undefined) X.at3 = o.at3 ? o.at3.slice() : null;   // null: no place of its own, back to where it is held out
    if (o.want != null) X.want = !!o.want;
    return X;
  };
  /* his eye, from the page (the man in the player's hands): where it is and which way it looks */
  P.handsView = function (           u     , V     )       {
    const G = handsOf(this, u);
    G.view = { x: V.x, y: V.y, z: V.z, yaw: V.yaw, pitch: V.pitch, t: this.time || 0 };
  };
  /* A thing's turn from its three axes in the world (its length F, across R, up U: x, y, z in its own frame), as a
     quaternion (the trace's largest term first, for the root) */
  function quatCols(F          , R          , U          )           {
    const m00 = F[0], m01 = R[0], m02 = U[0], m10 = F[1], m11 = R[1], m12 = U[1], m20 = F[2], m21 = R[2], m22 = U[2], tr = m00 + m11 + m22;
    let q          ;
    if (tr > 0) { const s = sqrt(tr + 1) * 2; q = [0.25 * s, (m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s]; }
    else if (m00 > m11 && m00 > m22) { const s = sqrt(1 + m00 - m11 - m22) * 2; q = [(m21 - m12) / s, 0.25 * s, (m01 + m10) / s, (m02 + m20) / s]; }
    else if (m11 > m22) { const s = sqrt(1 + m11 - m00 - m22) * 2; q = [(m02 - m20) / s, (m01 + m10) / s, 0.25 * s, (m12 + m21) / s]; }
    else { const s = sqrt(1 + m22 - m00 - m11) * 2; q = [(m10 - m01) / s, (m02 + m20) / s, (m12 + m21) / s, 0.25 * s]; }
    const n = sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1;
    return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
  }
  /* Where a hand holds a thing of its kind (throwing.ts TB.grips: a rifle by its pistol grip, the right hand, and its
     handguard, the left; a pistol by its grip, the right; a crate by its rope handles), in the world now. -> [x, y, z] or
     null (no such grip: any point of it is a hold, holdOn) */
  P.thingGripPoint = function (           t     , side        )      {
    const f = TB.grips && t && TB.grips[t.kind];
    if (!f || !TB.gripWorld) return null;
    const G0 = f(t), g = side === 'L' ? G0[1] : G0[0];
    return g ? TB.gripWorld(t, g) : null;
  };
  /* (Each hand) The gun in his hands made a thing his hands hold (V and a mouse button, pov-control.ts): out of his kit
     as its own body (kit.ts kitLetGoLong for his long gun, kitLetGoGun for a pistol; things.ts thingOfItem, as a gun
     thrown is), where it is in his hands (pose {p: its middle, F along it, R across, U up}, as the page draws it; else
     before him at his hands' height), moving as he moves, and the hands that are asked (sides {L, R}) taken at once
     where a hand holds such a gun. Each hand keeps its place in his eye's frame, so the gun turns as his eye turns. From
     then it is held as any thing is held: let go, it falls, or flies with what his hands gave it; it is his weapon again
     only when it is taken up into his kit (kit.ts kitTakeNow). -> the thing, or null (no gun in his hands to take out) */
  P.handsTakeWeapon = function (           u     , pose     , sides     )      {
    if (!GM.on || !u || !u.alive || u.carry || u.vehicle || !this.thingOfItem) return null;
    const sec = u.activeSlot === 'secondary';
    const it = sec ? (this.kitLetGoGun ? this.kitLetGoGun(u, 'in his hands') : null) : (this.kitLetGoLong ? this.kitLetGoLong(u, 'in his hands') : null);
    if (!it) return null;
    const G = handsOf(this, u), V = viewOf(this, u, G), Fr = frameOf(V);
    const F = pose && pose.F || Fr.f, Rr = pose && pose.R || Fr.r, U = pose && pose.U || Fr.u;
    const p = pose && pose.p || [V.x + Fr.f[0] * 0.45 - Fr.u[0] * 0.25, V.y + Fr.f[1] * 0.45 - Fr.u[1] * 0.25, V.z + Fr.f[2] * 0.45 - Fr.u[2] * 0.25];
    const t = this.thingOfItem(it, { x: p[0], y: p[1], z: p[2], yaw: Math.atan2(F[1], F[0]) });
    if (!t) return null;
    const q = quatCols(F, Rr, U);
    t.qw = q[0]; t.qx = q[1]; t.qy = q[2]; t.qz = q[3]; TH.api.matrix(t);
    t.vx = u._vx || 0; t.vy = u._vy || 0; t.vz = 0; t.wx = 0; t.wy = 0; t.wz = 0;
    t.asleep = false; t.still = 0;
    /* a gun of one grip (a pistol) in the hand that asked (his right, if both did); of two, each hand on its own */
    const one = !(TB.grips[t.kind](t)[1]), want = (s        ) => !sides || !!sides[s];
    let held = 0;
    for (const side of ['R', 'L']) {
      if (!want(side) || one && side === 'L' && want('R')) continue;
      const w = one ? TB.gripWorld(t, TB.grips[t.kind](t)[0]) : this.thingGripPoint(t, side);
      if (!w) continue;
      const X = side === 'L' ? G.L : G.R, d = [w[0] - V.x, w[1] - V.y, w[2] - V.z];
      X.p = w.slice(); X.v = [t.vx, t.vy, t.vz]; X.want = true; X.at3 = null;
      X.loc = [d[0] * Fr.f[0] + d[1] * Fr.f[1] + d[2] * Fr.f[2], d[0] * Fr.r[0] + d[1] * Fr.r[1] + d[2] * Fr.r[2], d[0] * Fr.u[0] + d[1] * Fr.u[1] + d[2] * Fr.u[2]];
      const H = holdOn(t, w);
      if (H) { takeHold(this, u, X, t, H); held++; }
    }
    /* no hand on it: it never left him (back into his kit; its body goes with its item, things.ts syncItems) */
    if (!held) { if (this.kitTakeNow) this.kitTakeNow(u, it); return null; }
    G.gun = t;
    return t;
  };
  /* (Each hand) the turn his wrist holds what that hand holds at, in his hand's frame (his eye's: ahead, right, up), as a
     quaternion [w, x, y, z]: his wrist turns it there in its own time, no harder than a wrist can (gripForce) */
  P.handHoldTurn = function (           u     , side        , q          )       {
    const G = u && u.ownHands, X = G && (side === 'L' ? G.L : G.R);
    if (X && X.t && q && q.length === 4) X.q = q.slice();
  };
  /* what a hand holds, for the drawing and the page */
  P.handHolds = function (           u     , side        )      {
    const G = u && u.ownHands;
    if (!G) return null;
    const X = side === 'L' ? G.L : G.R;
    return { p: X.p, v: X.v, t: X.t, kind: X.kind, want: X.want, s: X.s };
  };
})(typeof window !== 'undefined' ? window : globalThis);
