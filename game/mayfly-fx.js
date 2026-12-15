/* GENERATED from src/mayfly-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The mayfly 7.348 — the hover vehicle, seen. Page only: it reads the battle's records and draws; nothing here changes
   the battle, and its sparks and flicker draw on its own clock and its own numbers.

   WHAT IS DRAWN. A Mayfly is a drone record of the battle's (mayfly.ts): where it is, how it lies (a quaternion), each
   thruster's chamber level over the last step and its valve's history a substep a bit. From those and its design's own
   table (thrusters.ts: where each nozzle is, which way it pushes, how wide its exit is) it is drawn as what it is:

     the airframe   the ring: a foil-wrapped core, four propellant tanks on the diagonals, four pressure bottles between
                    them, a deck of electronics on top, four legs; the four-poster: a cross of struts, an engine at each
                    end, the tanks stacked in the middle. Spheres, tubes and boxes of the renderer's own (lit by the
                    scene's light as everything is), at the design's size.
     the nozzles    one for every thruster of the table, where the table has it, pointing the way its gas leaves: a
                    design that is not one of these two is still drawn with its nozzles and its tanks.
     the flames     along each nozzle's line by its chamber's level, 38 nozzle radii long at full pressure (EST: a
                    1.3 m flame under the 950 N engine), a white core with the first shock cells in it and an orange
                    sheath that widens as the jet does (mayfly.ts: 0.12 m a metre); dimmer in the substeps its valve
                    was shut, so a pulsed engine is seen to pulse; cut short where it meets the floor, and spread there.
     the sparks     what a jet blasts loose from the floor under it: many in the first second over a spot (the loose
                    grit and scale goes first), few after, again over the next spot. Hot specks on their own arcs.
     its light      the candela the battle gives its flames (mayfly.ts candela: 6,000 cd under the main engine), given
                    to the scene's lights with the alarm lamps (beeps.ts alarmLamps, which the renderer reads): a dark
                    hall is lit by it, orange, flickering as it pulses.
     on the map     a mark, a line to the ground, its height and what is left in its tanks.
     the shake      the map's picture trembles with the noise at the middle of the view (blast-fx.ts blastShake): a
                    pixel or two at thirty metres, three beside it.

     CinderMayflyFX.model    the numbers above
     CinderMayflyFX.stats    the last frame's counts
     CinderMayflyFX.frame(d) where a record is drawn and how it lies: { x, y, z, R } (for the laboratory's drawing) */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const prevEffects = typeof effects === 'function' ? effects : null;
  if (!prevEffects) return;
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, TR = S.thrusterModel, MF = S.mayflyModel;
  if (!TR || !MF) return;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  const FX      = {
    on: true,
    far: 220,                                   // m from the eye: past it the tanks and the flame alone
    flame: 38,                                  // a flame's bright length in nozzle radii at full chamber pressure (EST)
    shut: 0.4,                                  // how bright it is in a substep its valve was shut (the chamber emptying)
    sparks: { rate: 520, max: 900, grit: 1.3, v0: 3, v1: 14, life0: 0.3, life1: 1.0, reach: 1.4 },
    shake: { at: 100, per: 10, max: 3 },        // px: none under 100 dB at the view's middle, one more every 10 dB
    /* what its instruments have, drawn over it: the ring's eight ranges (amber where it is nearer than it likes), the
       altimeter's line, the opening its eye has fixed (grey until three looks agree) and the eye's lines to its corners */
    sense: false,
    stats: { drawn: 0, flames: 0, sparks: 0, lamps: 0, sensed: 0 },
  };

  /* ---- how each design is built (its own axes: x forward, y right, z up, from its centre of mass; metres at scale 1) -- */

  const HEX      = {
    foil: '#b08a3c', tank: '#cfc9b8', bottle: '#2b2d30', deck: '#3b4046', box: '#8d9296', steel: '#9aa0a4',
    nozzle: '#3a332e', pad: '#5b5f62', pod: '#6f757a', red: '#a3231c',
  };
                                                                 
  const LOOKS                       = {
    ring: (() => {
      const L       = { balls: [], tubes: [], boxes: [] }, q = 0.212;
      /* the core, wrapped; the engine's chamber under it */
      L.tubes.push([0, 0, -0.1, 0, 0, 0.15, 0.25, 0.25, 'foil', 1], [0, 0, -0.17, 0, 0, -0.1, 0.075, 0.075, 'steel', 0]);
      /* the deck: electronics, a receiver's box, the beacon it is tracked by */
      L.boxes.push([0, 0, 0.2, 0.36, 0.36, 0.035, 'deck'], [0.09, 0.05, 0.235, 0.11, 0.08, 0.04, 'box'], [-0.1, -0.06, 0.232, 0.07, 0.12, 0.03, 'box']);
      L.balls.push([-0.02, 0.1, 0.25, 0.022, 'red']);
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        /* a propellant tank on the diagonal; under it a leg and its foot */
        L.balls.push([sx * q, sy * q, 0, 0.158, 'tank']);
        L.tubes.push([sx * 0.2, sy * 0.2, -0.11, sx * 0.27, sy * 0.27, -0.285, 0.024, 0.024, 'steel', 1]);
        L.boxes.push([sx * 0.27, sy * 0.27, -0.292, 0.075, 0.075, 0.016, 'pad']);
      }
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        /* a pressure bottle on the axis, and the arm that carries that side's thrusters out to the rim */
        L.balls.push([ax * 0.2, ay * 0.2, 0.15, 0.085, 'bottle']);
        L.tubes.push([ax * 0.12, ay * 0.12, 0.02, ax * 0.385, ay * 0.385, 0.02, 0.034, 0.034, 'steel', 0]);
        L.boxes.push([ax * 0.39, ay * 0.39, 0.012, 0.06, 0.06, 0.11, 'pod']);
      }
      return L;
    })(),
    poster: (() => {
      const L       = { balls: [], tubes: [], boxes: [] };
      L.balls.push([0, 0, 0.0, 0.2, 'tank'], [0, 0, 0.21, 0.1, 'bottle']);
      L.boxes.push([0, 0, 0.3, 0.26, 0.26, 0.03, 'deck'], [0.05, 0, 0.33, 0.1, 0.08, 0.035, 'box']);
      L.balls.push([-0.06, 0.04, 0.345, 0.02, 'red']);
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        L.tubes.push([sx * 0.1, sy * 0.1, -0.03, sx * 0.3, sy * 0.3, -0.05, 0.04, 0.04, 'steel', 0]);
        L.tubes.push([sx * 0.3, sy * 0.3, -0.07, sx * 0.3, sy * 0.3, 0.03, 0.085, 0.085, 'foil', 1]);
        L.tubes.push([sx * 0.24, sy * 0.24, -0.1, sx * 0.27, sy * 0.27, -0.285, 0.024, 0.024, 'steel', 1]);
        L.boxes.push([sx * 0.27, sy * 0.27, -0.292, 0.075, 0.075, 0.016, 'pad']);
      }
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) L.balls.push([ax * 0.24, ay * 0.24, 0.02, 0.08, 'bottle']);
      return L;
    })(),
  };
  /* a design with no sheet here: a tank in the middle by its size, and its nozzles */
  const PLAIN       = { balls: [[0, 0, 0, 0.22, 'tank']], tubes: [], boxes: [[0, 0, 0.2, 0.3, 0.3, 0.03, 'deck']] };

  /* ---- a record's frame ------------------------------------------------------------------------------------------------ */

  const R = new Float64Array(9), P0 = [0, 0, 0], W = [0, 0, 0], V = [0, 0, 0], QB = [0, 0, 0, 1];
  let SC = 1;
  function frameOf(d     , back        )       {
    const q = d.q || [1, 0, 0, 0], w = q[0], x = q[1], y = q[2], z = q[3];
    R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y);
    R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x);
    R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y);
    /* the picture stands a little before the battle's last step: back along its speed by that */
    P0[0] = d.x - (d.vx || 0) * back; P0[1] = d.y - (d.vy || 0) * back; P0[2] = d.z - (d.vz || 0) * back;
    QB[0] = x; QB[1] = y; QB[2] = z; QB[3] = w;
    SC = d.scale || 1;
  }
  /* a point of its own axes (at scale 1) in the world; and a line of them */
  function at(bx        , by        , bz        , out          )           {
    const x = bx * SC, y = by * SC, z = bz * SC;
    out[0] = P0[0] + R[0] * x + R[1] * y + R[2] * z; out[1] = P0[1] + R[3] * x + R[4] * y + R[5] * z; out[2] = P0[2] + R[6] * x + R[7] * y + R[8] * z;
    return out;
  }
  function dirOf(bx        , by        , bz        , out          )           {
    out[0] = R[0] * bx + R[1] * by + R[2] * bz; out[1] = R[3] * bx + R[4] * by + R[5] * bz; out[2] = R[6] * bx + R[7] * by + R[8] * bz;
    return out;
  }

  /* ---- colours, packed once for the renderer ---------------------------------------------------------------------------- */
  let COL      = null, COLA      = null;
  function colours(A     )      {
    if (COL && COLA === A) return COL;
    COL = {}; COLA = A;
    for (const k in HEX) COL[k] = A.col(HEX[k]);
    return COL;
  }
  const GC = root.CinderGLCore;
  const glow = (A     , hex        , a        ) => (GC && GC.packColour ? GC.packColour(hex, clamp(a, 0, 1)) : A.col(hex));

  /* ---- sparks: specks blasted off the floor, on their own arcs (the page's own, drawn and forgotten) ---------------------- */
  const SP        = [];
  let seed = 0x2f6e2b1;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const GRIT = new Map             ();
  function sparksAt(d     , x        , y        , z        , lev        , dtF        )       {
    const Q = FX.sparks;
    let g = GRIT.get(d.id);
    if (!g) { g = { x, y, left: 1 }; GRIT.set(d.id, g); }
    /* a new spot has its grit still on it */
    const moved = Math.hypot(x - g.x, y - g.y);
    if (moved > 0.6) { g.left = Math.min(1, g.left + moved * 0.5); g.x = x; g.y = y; }
    const n = Q.rate * g.left * lev * dtF;
    g.left *= Math.exp(-dtF / Q.grit);
    let k = Math.floor(n) + (rnd() < n - Math.floor(n) ? 1 : 0);
    while (k-- > 0 && SP.length < Q.max) {
      const a = rnd() * 6.2832, v = Q.v0 + (Q.v1 - Q.v0) * rnd() * rnd(), up = 0.15 + rnd() * 0.9, life = Q.life0 + (Q.life1 - Q.life0) * rnd();
      SP.push({ x: x + Math.cos(a) * 0.05, y: y + Math.sin(a) * 0.05, z: z + 0.02, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: v * up * 0.45, life, max: life, g: z });
    }
  }
  function sparksStep(A     , dtF        )       {
    for (let i = SP.length - 1; i >= 0; i--) {
      const s = SP[i];
      s.life -= dtF;
      if (s.life <= 0) { SP[i] = SP[SP.length - 1]; SP.pop(); continue; }
      const px = s.x, py = s.y, pz = s.z;
      s.vz -= 9.81 * dtF; s.vx *= 1 - 1.4 * dtF; s.vy *= 1 - 1.4 * dtF;
      s.x += s.vx * dtF; s.y += s.vy * dtF; s.z += s.vz * dtF;
      if (s.z < s.g + 0.01) { s.z = s.g + 0.01; s.vz = -s.vz * 0.35; s.vx *= 0.7; s.vy *= 0.7; }
      const f = s.life / s.max, hot = f > 0.5 ? '#fff0c4' : f > 0.25 ? '#ffb24a' : '#e2581c';
      A.seg(px, py, pz, s.x, s.y, s.z, 0.02, 1.6, glow(A, hot, 0.4 + 0.6 * f), A.SEG_GLOW | A.SEG_ROUND);
    }
    FX.stats.sparks = SP.length;
  }

  /* ---- what its instruments have (from its record: the battle's own figures, drawn where they are in the world) ---------- */
  const FC = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  function senseDraw(A     , d     , D     )       {
    const SNm = MF.sense, half = 0.5 * Math.max(D.l, D.w), GL = A.SEG_GLOW | A.SEG_ROUND;
    const ring = d.ring, n = ring ? ring.length : 0, h0 = Math.atan2(R[3], R[0]);
    const gap = SNm ? SNm.keep.gap + SNm.keep.bySize * half : 0.3;
    let any = false;
    for (let k = 0; k < n; k++) {
      const c = ring[k];
      if (!(c >= 0)) continue;
      const a = h0 + k * 2 * Math.PI / n, cx = Math.cos(a), cy = Math.sin(a), r = c + half, near = c < gap;
      const col = glow(A, near ? '#ffb347' : '#6fe09a', near ? 0.9 : 0.45);
      A.seg(P0[0] + cx * half, P0[1] + cy * half, P0[2], P0[0] + cx * r, P0[1] + cy * r, P0[2], 0.008, 1, col, GL);
      A.glowParticle(P0[0] + cx * r, P0[1] + cy * r, P0[2], near ? 0.05 : 0.035, col, 1);
      any = true;
    }
    /* the altimeter: down its own axis to what is under it, when that is not the ground */
    if (any && d.agl > 0.05) {
      const col = glow(A, '#9fc4d6', 0.4), s = (d.agl + (D.cgz || 0)) / Math.max(0.3, R[8]);
      A.seg(P0[0], P0[1], P0[2], P0[0] - R[2] * s, P0[1] - R[5] * s, P0[2] - R[8] * s, 0.006, 1, col, GL);
      A.glowParticle(P0[0] - R[2] * s, P0[1] - R[5] * s, P0[2] - R[8] * s + 0.01, 0.03, col, 1, 0.4);
    }
    /* the opening it has fixed: its rectangle on the wall, the way through it, the eye's lines to its corners */
    const f = d.fix;
    if (f && f[8] > 0) {
      const tx = -f[4], ty = f[3], w2 = f[5] / 2, h2 = f[6] / 2, sure = f[8] >= (MF.run ? MF.run.fixes : 3);
      const col = glow(A, sure ? '#5fd0ff' : '#c9d2d6', sure ? 0.95 : 0.55), faint = glow(A, sure ? '#5fd0ff' : '#c9d2d6', 0.16);
      for (let i = 0; i < 4; i++) {
        const sx = i === 0 || i === 3 ? -1 : 1, sz = i < 2 ? -1 : 1;
        FC[i][0] = f[0] + tx * w2 * sx; FC[i][1] = f[1] + ty * w2 * sx; FC[i][2] = f[2] + h2 * sz;
      }
      for (let i = 0; i < 4; i++) {
        const a = FC[i], b = FC[(i + 1) % 4];
        A.seg(a[0], a[1], a[2], b[0], b[1], b[2], 0.014, 1.4, col, GL);
        A.seg(P0[0], P0[1], P0[2], a[0], a[1], a[2], 0.004, 1, faint, A.SEG_GLOW);
      }
      A.seg(f[0] - f[3] * 0.5, f[1] - f[4] * 0.5, f[2], f[0] + f[3] * 0.9, f[1] + f[4] * 0.9, f[2], 0.008, 1, col, GL);
      A.glowParticle(f[0], f[1], f[2], 0.045, col, 1);
      any = true;
    }
    if (any) FX.stats.sensed++;
  }

  /* ---- one vehicle -------------------------------------------------------------------------------------------------------- */
  const E0 = [0, 0, 0], E1 = [0, 0, 0], GD = [0, 0, 0];
  let lastT = 0;
  function drawOne(A     , d     , C     , now        , dtF        , tSub        )       {
    const D = TR.sized(d.design || 'ring', d.scale || 1);
    if (!D) return;
    const back = clamp(sim.time - now, 0, 0.1);
    frameOf(d, back);
    const eye = A.eye, far = eye ? Math.hypot(eye.x - P0[0], eye.y - P0[1], eye.z - P0[2]) > FX.far : false;
    const L = LOOKS[d.design] || PLAIN, FL = A.SEG_SHADED, FR = A.SEG_SHADED | A.SEG_ROUND, dead = !!d.dead;
    const tone = (c        ) => (dead ? A.shade(c, 0.45) : c);
    FX.stats.drawn++;
    /* the airframe */
    for (const b of L.balls) { if (far && b[3] < 0.1) continue; at(b[0], b[1], b[2], W); A.disc(W[0], W[1], W[2], b[3] * SC, 1, tone(C[b[4]]), 1, A.DISC_SHADED); }
    if (!far) {
      for (const t of L.tubes) {
        at(t[0], t[1], t[2], W); at(t[3], t[4], t[5], V);
        A.seg(W[0], W[1], W[2], V[0], V[1], V[2], t[6] * SC, 0.8, tone(C[t[8]]), A.taperF(t[9] ? FR : FL, t[6] * SC, t[7] * SC));
      }
      for (const b of L.boxes) { at(b[0], b[1], b[2], W); A.boxI(W[0], W[1], W[2] - b[5] * SC * 0.5, b[3] * SC, b[4] * SC, b[5] * SC, QB, tone(C[b[6]]), 1); }
    }
    if (FX.sense && !far && !dead && d.armed) senseDraw(A, d, D);
    /* its nozzles, and the flame out of each */
    const lev = d.lev || [], bits = d.bits || [], ns = Math.max(1, d.nsub || 1), sub = Math.floor(tSub * ns) % ns;
    const floorZ = d.z - (D.cgz || 0) - (d.agl || 0);
    for (let k = 0; k < D.n; k++) {
      const j = 3 * k, ex = D.exit[k] / SC;                 // (the table's nozzle is at its size already: back to scale 1 for at())
      const rx = D.r[j] / SC, ry = D.r[j + 1] / SC, rz = D.r[j + 2] / SC, dx = D.d[j], dy = D.d[j + 1], dz = D.d[j + 2];
      at(rx, ry, rz, E0);
      if (!far) {
        /* the bell: from its throat inside to its lip, where the table has the exit */
        at(rx + dx * ex * 3.4, ry + dy * ex * 3.4, rz + dz * ex * 3.4, W);
        A.seg(W[0], W[1], W[2], E0[0], E0[1], E0[2], ex * 0.9 * SC, 0.8, tone(C.nozzle), A.taperF(FL, ex * 0.9 * SC, ex * 2 * SC));
      }
      const lv = dead ? 0 : lev[k] || 0;
      if (!(lv > 0.03)) continue;
      /* lit: brighter in a substep its valve was open */
      const open = (bits[k] >> sub) & 1, br = clamp(lv * (open ? 1 : FX.shut) * (0.9 + 0.2 * rnd()), 0, 1.3);
      dirOf(-dx, -dy, -dz, GD);
      const e = D.exit[k];
      let len = FX.flame * e * (0.35 + 0.65 * Math.min(1, lv)), hit = false;
      if (GD[2] < -0.2) { const s = (E0[2] - floorZ) / -GD[2]; if (s < len) { len = Math.max(0.02, s); hit = true; } }
      E1[0] = E0[0] + GD[0] * len; E1[1] = E0[1] + GD[1] * len; E1[2] = E0[2] + GD[2] * len;
      /* The flame is the part of the jet still hot enough to glow, which is narrower than the jet and gives out along
         its length: a sheath in three lengths, each dimmer and the last drawn to a point; a white core over the first
         half; the first shock cells in it. (One even cone as wide as the jet read as a lamp's beam, not a flame.) */
      const full = FX.flame * e * (0.35 + 0.65 * Math.min(1, lv));
      const piece = (s0        , s1        , w0        , w1        , col        ) => {
        if (s0 >= len) return;
        if (s1 > len) { w1 = w0 + (w1 - w0) * (len - s0) / (s1 - s0); s1 = len; }
        A.seg(E0[0] + GD[0] * s0, E0[1] + GD[1] * s0, E0[2] + GD[2] * s0, E0[0] + GD[0] * s1, E0[1] + GD[1] * s1, E0[2] + GD[2] * s1, w0, 1, col, A.taperF(A.SEG_GLOW, w0, w1));
      };
      piece(0, 0.38 * full, 2.3 * e, 2.9 * e, glow(A, '#ff8a2e', 0.40 * br));
      piece(0.38 * full, 0.72 * full, 2.9 * e, 2.7 * e, glow(A, '#f2701f', 0.22 * br));
      piece(0.72 * full, full, 2.7 * e, 0.9 * e, glow(A, '#d9541a', 0.10 * br));
      piece(0, 0.3 * full, 1.5 * e, 1.25 * e, glow(A, '#fff3d6', 0.9 * br));
      piece(0.3 * full, 0.56 * full, 1.25 * e, 0.5 * e, glow(A, '#ffe2ae', 0.5 * br));
      if (!far) for (let i = 1; i <= 4; i++) {
        const s = i * 2.7 * e * (1 + 0.06 * (rnd() - 0.5));
        if (s > len) break;
        A.glowParticle(E0[0] + GD[0] * s, E0[1] + GD[1] * s, E0[2] + GD[2] * s, e * (1.9 - 0.25 * i), glow(A, '#ffffff', br * (1 - 0.2 * i)), 1);
      }
      A.glowParticle(E0[0], E0[1], E0[2], e * 3.2, glow(A, '#ffd9a0', 0.7 * br), 1);
      FX.stats.flames++;
      /* where it meets the floor: the gas spread on it, and what it blasts loose */
      if (hit) {
        const spread = clamp((FX.flame * e - len) * 0.6 + 2.5 * e, 0.05, 1.2);
        A.glowParticle(E1[0], E1[1], floorZ + 0.03, spread, glow(A, '#ffb060', 0.5 * br), 1, 0.3);
        A.glowParticle(E1[0], E1[1], floorZ + 0.03, spread * 0.45, glow(A, '#fff2d2', 0.7 * br), 1, 0.3);
        if (!far && D.F[k] > 60 * SC * SC * SC && len < FX.sparks.reach * Math.sqrt(SC)) sparksAt(d, E1[0], E1[1], floorZ, lv, dtF);
      }
    }
  }

  function glDraw(A     )       {
    const Dr = sim.drones;
    const now = A.dT ? A.dT() : sim.time, wall = performance.now() / 1000;
    const dtF = clamp(now - lastT, 0, 0.1);
    lastT = now;
    FX.stats.drawn = 0; FX.stats.flames = 0; FX.stats.sensed = 0;
    if (FX.on && Dr && Dr.mayflies && Dr.list.length) {
      const C = colours(A), pov = root.CinderGL && root.CinderGL.pov;
      /* which substep of the last step's valve history this picture shows: the wall's clock through the pulses */
      const tSub = (wall * 30) % 1;
      for (const d of Dr.list) {
        if (d.kind !== 'mayfly' || d.state === 'GONE') continue;
        if (pov && pov.on && pov.droneId === d.id) continue;
        if (!A.inView(d.x, d.y, 8)) continue;
        drawOne(A, d, C, now, dtF, tSub);
      }
    }
    if (SP.length) sparksStep(A, dtF);
  }

  /* The canvas's fallback: a ring, and its flame as a line. */
  function draw2D()       {
    const Dr = sim.drones;
    if (!Dr || !Dr.mayflies || typeof project !== 'function' || typeof ctx === 'undefined') return;
    for (const d of Dr.list) {
      if (d.kind !== 'mayfly' || d.state === 'GONE') continue;
      const p = project(d.x, d.y, d.z), k = typeof scale === 'function' ? scale() : 4, r = Math.max(2, k * 0.45 * (d.scale || 1));
      ctx.save();
      try {
        ctx.strokeStyle = d.dead ? '#5a5a5a' : '#cfc9b8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
        if (d.thrust > 0) { ctx.strokeStyle = '#ff9a3c'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + r * 2.4); ctx.stroke(); }
      } finally { ctx.restore(); }
    }
  }

  effects = function () {
    prevEffects();
    if (typeof sim === 'undefined' || !sim) return;
    const GLr = root.CinderGL;
    if (GLr && GLr.active && GLr.api) glDraw(GLr.api); else draw2D();
  };

  /* (its light among the scene's lamps is the battle's own to say: mayfly.ts, beeps.ts BEEP.lights) */

  /* ---- the shake, with the blasts' ---------------------------------------------------------------------------------------- */
  const shakeBefore = typeof root.blastShake === 'function' ? root.blastShake : null;
  if (shakeBefore) {
    root.blastShake = function ()      {
      const q = shakeBefore();
      if (typeof sim === 'undefined' || !sim || !FX.on) return q;
      const Dr = sim.drones;
      if (!Dr || !Dr.mayflies || typeof paused !== 'undefined' && paused) return q;
      const GLr = root.CinderGL, v = GLr && GLr.api && GLr.api.view;
      if (!v) return q;
      const cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2;
      let L = 0;
      for (const d of Dr.list) {
        if (d.kind !== 'mayfly' || !(d.thrust > 1) || !d.L1) continue;
        const r = Math.max(1, Math.hypot(d.x - cx, d.y - cy));
        L = Math.max(L, d.L1 - 20 * Math.log10(r));
      }
      const amp = clamp((L - FX.shake.at) / FX.shake.per, 0, FX.shake.max);
      if (amp > 0.05) { const t = performance.now() / 1000; q.x += Math.sin(t * 173.1) * amp * 0.7 + Math.sin(t * 97.3) * amp * 0.3; q.y += Math.cos(t * 151.7) * amp * 0.5; }
      return q;
    };
  }

  /* ---- on the map: a mark, a line to the ground, what it is and what it has left -------------------------------------- */
  if (typeof appendTacticalEntries === 'function') {
    const baseEntries = appendTacticalEntries;
    appendTacticalEntries = function (entries     ) {
      baseEntries(entries);
      const Dr = sim.drones;
      if (!Dr || !Dr.mayflies) return;
      for (const d of Dr.list) {
        if (d.kind !== 'mayfly' || d.state === 'GONE') continue;
        if (d.x < -20 || d.x > sim.map.w + 20) continue;
        entries.push({ depth: project(d.x, d.y, d.z).y + 300, draw: () => {
          const g = sim.heightAt ? sim.heightAt(clamp(d.x, 0, sim.map.w), clamp(d.y, 0, sim.map.h)) : 0;
          const top = project(d.x, d.y, d.z), foot = project(d.x, d.y, g);
          const col = d.dead ? '#6b6b6bcc' : d.team ? '#b0483ecc' : '#3c7fa0cc';
          ctx.save();
          try {
            if (d.z - g > 0.6) line(foot, top, col.slice(0, 7) + '55', 1, [2, 3]);
            ctx.font = '8px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = col;
            ctx.fillText(d.dead ? 'MAYFLY · WRECK' : 'MAYFLY · ' + Math.max(0, d.agl || 0).toFixed(1) + ' m · ' + Math.round((d.prop || 0) * 100) + '%', top.x, top.y - 9);
          } finally { ctx.restore(); }
        } });
      }
    };
  }

  root.CinderMayflyFX = {
    model: FX, stats: FX.stats, looks: LOOKS,
    frame(d     ) { frameOf(d, 0); return { x: P0[0], y: P0[1], z: P0[2], R: Array.from(R) }; },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
