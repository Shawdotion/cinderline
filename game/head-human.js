/* GENERATED from src/head-human.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* A man's head, as a head (The face 7.365). Browser and node; shape only.

   The battle's head was a ball with a round barrel for a nose ('toynose', chosen 2026-10-20 for a battle seen from the
   map). Seen close (a pilot on the camera on his panel, a mate beside the eye) it is a toy. This is the head as a man's:
   a skull's vault, the brow over the eyes' sockets, eyes with lids, a nose with its bridge, tip and wings, lips, a chin, the
   jaw back to its angle, and the neck it stands on.

     THE SHAPE     one solid, written as the distance from any point to its surface (sd: under zero inside), made of a few
                   dozen round pieces melted together (smin, a smooth union) or pressed in (smax): the vault is the battle's
                   own egg (helmets.ts S.headShape: B0, RA), so every hat and helmet fitted to that egg fits this head; the
                   face is built on its front, at the same landmarks (the eyes 2.2 cm under its middle, the brow 2.6 over
                   them, the chin 22.4 cm under the crown). Lengths in metres in his head's frame: x along his gaze, y to
                   his left, z up, from the middle of his head.
     ITS SURFACE   found from the middle of the egg outward: for each direction, how far out the surface is (radius). A
                   head is all in view from its own middle (nothing on it hides behind anything else seen from there), so
                   one distance a direction is the whole shape, and a grid of directions is a mesh with no seams. The grid
                   is fine where a face is fine (the eyes' band, the nostrils to the lips) and coarse over the vault.
     ITS LIGHT     each corner carries how open it is to the sky (occl: the shape itself says how near its own other
                   parts stand over that corner), so the sockets, under the nose, under the lip and under the jaw are
                   darker whichever light the battle has; and its colour's blend toward a second colour (the lips, the
                   brows, a day's beard, the flush of the cheeks and the nose).
     THE EYES      each a ball of its own in its socket: the white, the iris and the pupil as rings about the way it
                   looks, so their edges are true circles, the cornea standing a little proud. The drawing turns them
                   where he looks.

   HM.human.grid(level)   the surface at a level of detail (0 close to 3 far): rows of points from the crown down, with
                          their normals, shade and paint
   HM.human.radius(d)     how far out the surface is along the unit direction d from B0 (a kept table; for what lies on him)
   HM.human.eye(level, side)   an eye's triangles; HM.human.MARK  its landmarks (chin, mouth, eyes, nose tip)
   EST throughout: a median man's proportions (ANSUR II's head as helmets.ts has it; the face's from the published
   landmarks as remembered), one face for every man for now. */
(function (root     ) {
  'use strict';
  const HM = root.CinderHeadMesh; if (!HM) return;
  const B0 = [0, 0, -0.01];
  const PI = Math.PI, TAU = PI * 2;

  /* ---- round pieces, and melting them together ---- */
  /* an ellipsoid about c with half-lengths r (the usual first-order distance: exact on its surface) */
  const ell = (x        , y        , z        , cx        , cy        , cz        , rx        , ry        , rz        ) => {
    const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz, k0 = Math.sqrt(px * px + py * py + pz * pz);
    if (k0 < 1e-6) return -Math.min(rx, ry, rz);
    const qx = px / rx, qy = py / ry, qz = pz / rz;
    return k0 * (k0 - 1) / Math.sqrt(qx * qx + qy * qy + qz * qz);
  };
  const sph = (x        , y        , z        , cx        , cy        , cz        , r        ) => Math.hypot(x - cx, y - cy, z - cz) - r;
  /* a round bar from a to b, its radius ra at a and rb at b */
  const bar = (x        , y        , z        , ax        , ay        , az        , bx        , by        , bz        , ra        , rb        ) => {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)));
    return Math.hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - (ra + (rb - ra) * t);
  };
  /* the smaller of two distances, rounded where they meet over a width k: two pieces become one with a fillet between */
  const smin = (a        , b        , k        ) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a        , b        , k        ) => -smin(-a, -b, k);

  /* ---- the landmarks (his head's frame, metres) ---- */
  const EYE = [0.0735, 0.032, -0.022], EYE_R = 0.0122;
  const MARK = HM.humanMark = {
    eye: EYE, eyeR: EYE_R, brow: [0.098, 0.03, 0.006], noseTip: [0.127, 0, -0.0535], subnasal: [0.107, 0, -0.0625],
    mouth: [0.106, 0, -0.0838], mouthHalf: 0.0255, chin: [0.1, 0, -0.109], menton: [0.086, 0, -0.122], jaw: [0, 0.053, -0.092],
    neck: [-0.022, 0, -0.13], neckR: 0.057, cut: 2.79,
  };
  /* the opening between his lids: where two ovals overlap, so its corners are points */
  const fissure = (x        , y        , z        ) => Math.max(
    ell(x, y, z, 0.0862, 0.0322, -0.0285, 0.011, 0.0166, 0.01),
    ell(x, y, z, 0.0862, 0.0322, -0.0186, 0.011, 0.0166, 0.0085));

  /* ---- the head: the distance to its surface ---- */
  function sd(x        , y0        , z        ) {
    const y = Math.abs(y0);
    let d = ell(x, y, z, 0, 0, -0.01, 0.1, 0.081, 0.112);                                   // the vault: the battle's egg
    d = smin(d, ell(x, y, z, 0.04, 0, -0.063, 0.057, 0.05, 0.055), 0.022);                   // the face's mass under the brow
    d = smin(d, bar(x, y, z, 0, 0.048, -0.09, 0.078, 0.012, -0.11, 0.013, 0.012), 0.016);    // the jaw, its angle to the chin
    d = smin(d, ell(x, y, z, 0.087, 0, -0.108, 0.017, 0.018, 0.014), 0.014);                // the chin
    d = smin(d, ell(x, y, z, 0.066, 0.049, -0.041, 0.022, 0.019, 0.014), 0.028);               // a cheekbone
    d = smin(d, bar(x, y, z, 0.0885, 0.01, 0.007, 0.077, 0.05, 0.003, 0.0085, 0.0075), 0.018);    // the brow's ridge
    d = smin(d, sph(x, y, z, 0.0875, 0, 0.006, 0.012), 0.024);                                // between the brows
    d = smin(d, ell(x, y, z, 0.074, 0, -0.082, 0.031, 0.031, 0.026), 0.026);                // round the mouth
    /* the nose: its bridge from between the eyes, its tip, a wing, the strip between the nostrils */
    let n = bar(x, y, z, 0.089, 0, -0.01, 0.114, 0, -0.048, 0.0072, 0.0088);
    n = smin(n, sph(x, y, z, 0.1165, 0, -0.0535, 0.0104), 0.008);
    n = smin(n, ell(x, y, z, 0.1035, 0.0128, -0.058, 0.0105, 0.0088, 0.009), 0.011);
    n = smin(n, bar(x, y, z, 0.119, 0, -0.059, 0.106, 0, -0.0625, 0.0045, 0.005), 0.005);
    d = smin(d, n, 0.01);
    d = smax(d, -sph(x, y, z, 0.1075, 0.0072, -0.0668, 0.0034), 0.004);                      // a nostril
    /* the lips, the line between them and the groove under the nose (the fold over the chin is what the lower lip and the chin leave between them) */
    d = smin(d, ell(x, y, z, 0.0995, 0, -0.0795, 0.0095, 0.0235, 0.0052), 0.005);
    d = smin(d, ell(x, y, z, 0.098, 0, -0.0889, 0.0092, 0.0198, 0.0063), 0.005);
    d = smax(d, -bar(x, y, z, 0.1095, 0, -0.0838, 0.099, 0.0255, -0.0829, 0.0012, 0.001), 0.004);
    d = smax(d, -bar(x, y, z, 0.1115, 0, -0.0645, 0.11, 0, -0.0745, 0.0026, 0.003), 0.006);
    /* an eye: its socket pressed in under the brow, the lids as a shell round the ball, the opening cut between them */
    d = smax(d, -ell(x, y, z, 0.097, 0.0335, -0.021, 0.019, 0.021, 0.0125), 0.014);
    d = smin(d, sph(x, y, z, EYE[0], EYE[1], EYE[2], 0.01365), 0.0035);
    d = smax(d, -fissure(x, y, z), 0.0012);
    d = Math.min(d, sph(x, y, z, EYE[0], EYE[1], EYE[2], EYE_R - 0.0004));
    d = smax(d, -ell(x, y, z, 0.052, 0.088, 0.01, 0.038, 0.014, 0.03), 0.02);               // the temple, a little hollow
    d = smin(d, bar(x, y, z, -0.012, 0, -0.075, -0.03, 0, -0.21, 0.052, 0.057), 0.022);    // the neck
    d = smin(d, sph(x, y, z, 0.03, 0, -0.148, 0.011), 0.012);                               // the larynx
    return d;
  }

  /* ---- its surface, from the middle of the egg outward ---- */
  /* how far out it is along the unit direction (dx, dy, dz): stepped in from outside by the distance itself (each step
     cannot pass the surface by more than the fillets' own error), then halved in on where it crosses */
  function radius(dx        , dy        , dz        ) {
    let t = 0.26, prev = t, v = 1;
    for (let i = 0; i < 80; i++) {
      v = sd(B0[0] + dx * t, B0[1] + dy * t, B0[2] + dz * t);
      if (v < 2e-5) break;
      prev = t; t -= v * 0.7; if (t < 0.02) return 0.02;
    }
    if (v < -2e-5) { let a = t, b = prev; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (sd(B0[0] + dx * m, B0[1] + dy * m, B0[2] + dz * m) < 0) a = m; else b = m; } t = (a + b) / 2; }
    return t;
  }
  function normal(x        , y        , z        ) {
    const h = 0.0005, nx = sd(x + h, y, z) - sd(x - h, y, z), ny = sd(x, y + h, z) - sd(x, y - h, z), nz = sd(x, y, z + h) - sd(x, y, z - h), l = Math.hypot(nx, ny, nz) || 1;
    return [nx / l, ny / l, nz / l];
  }
  /* how open a point of the surface is: the shape's own distance a little way out along its normal is that far where
     nothing else of him stands near, and less where it does (a socket's wall, the lip over the chin's fold). 1 open */
  function occl(x        , y        , z        , n          ) {
    let o = 0, w = 1;
    for (const h of [0.003, 0.007, 0.014, 0.026]) { o += w * Math.max(0, h - sd(x + n[0] * h, y + n[1] * h, z + n[2] * h)) / h; w *= 0.62; }
    return Math.max(0.64, 1 - 0.36 * o);
  }

  /* ---- its colour's blend, a corner at a time ---- */
  /* slots of the head's palette these blend toward (head-style-toynose.ts gives them their colours) */
  const P_NONE = 0, P_LIP = 1, P_HAIR = 2, P_FLUSH = 3, P_STUBBLE = 4, P_DARK = 5;
  const sstep = (a        , b        , v        ) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  function paint(x        , y0        , z        )           {
    const y = Math.abs(y0);
    if (x > 0.08) {
      /* the lips' red: over the line between them up to the bow, under it down to the lower lip's edge, thinning to the corners */
      const q = y / 0.0245;
      if (q < 1) {
        const top = -0.0752 - 0.0014 * Math.exp(-((y / 0.004) ** 2)) - 0.0075 * q * q, bot = -0.0922 + 0.0082 * q * q;
        const w = sstep(bot - 0.0008, bot + 0.0008, z) * (1 - sstep(top - 0.0008, top + 0.0008, z));
        const ln = -0.0838 + 0.0009 * q * q;
        if (Math.abs(z - ln) < 0.0011) return [P_DARK, 0.5 * (1 - sstep(0.0004, 0.0011, Math.abs(z - ln)))];
        if (w > 0.02) return [P_LIP, w * 0.82];
      }
      /* a brow: a band of hair along the ridge, rising from by the nose and falling to its tail */
      if (y > 0.006 && y < 0.056 && z > -0.004 && z < 0.022) {
        const s = (y - 0.006) / 0.05, mid = s < 0.6 ? 0.003 + 0.0075 * Math.sin(PI / 2 * s / 0.6) : 0.0105 - 0.0055 * ((s - 0.6) / 0.4) ** 2, half = 0.0042 * (1 - 0.62 * s * s);
        const w = (1 - sstep(half - 0.0016, half + 0.0008, Math.abs(z - mid))) * sstep(0, 0.08, s) * (1 - sstep(0.9, 1, s));
        if (w > 0.02) return [P_HAIR, w * 0.86];
      }
      /* the lids' edges, as the lashes darken them, heavier along the upper */
      const f = fissure(x, y, z);
      if (f > -0.0002 && f < 0.0012 && Math.hypot(x - EYE[0], y - EYE[1], z - EYE[2]) < 0.0155) return [P_DARK, (z > EYE[2] - 0.001 ? 0.62 : 0.14) * (1 - sstep(0.0004, 0.0012, f))];
      if (f <= -0.0002) return [P_DARK, 0.55];                                                 // behind the ball, inside the lids
      { const nd = sph(x, y, z, 0.1075, 0.0072, -0.0668, 0.0034); if (nd < 0.0015) return [P_DARK, 0.5 * (1 - sstep(-0.0006, 0.0015, nd))]; }             // in a nostril
    }
    /* a day's beard: over the lip, round the mouth and along the jaw to the ear, fading up the cheek */
    const jawLine = -0.062 - 0.03 * sstep(0.02, 0.1, x);
    const st = sstep(jawLine + 0.014, jawLine - 0.008, z) * sstep(-0.035, -0.005, x) * (1 - sstep(-0.128, -0.14, z));
    const lipTop = x > 0.09 && y < 0.03 && z < -0.064 && z > -0.079 ? 1 - sstep(0.022, 0.03, y) : 0;
    const sb = Math.max(st, lipTop * 0.55) * 0.22;
    /* the flush of the cheeks and of the nose's end */
    const fl = Math.max(Math.exp(-(((x - 0.082) / 0.022) ** 2 + ((y - 0.043) / 0.02) ** 2 + ((z + 0.05) / 0.018) ** 2)),
      0.8 * Math.exp(-(((x - 0.118) / 0.012) ** 2 + (y / 0.014) ** 2 + ((z + 0.054) / 0.012) ** 2))) * 0.3;
    return sb > fl ? (sb > 0.02 ? [P_STUBBLE, sb] : [P_NONE, 0]) : (fl > 0.02 ? [P_FLUSH, fl] : [P_NONE, 0]);
  }

  /* ---- the grid: where the rows and the columns of directions fall ---- */
  /* knots from stretches [from, to, how many at the closest level], thinned by f at the farther levels */
  function knots(segs            , f        ) {
    const out = [segs[0][0]];
    for (const [a, b, n] of segs) { const m = Math.max(1, Math.round(n / f)); for (let i = 1; i <= m; i++) out.push(a + (b - a) * i / m); }
    return out;
  }
  /* rows by the angle down from the crown: the vault, the forehead, the eyes' band, the nose, the nostrils to the fold over
     the chin, the chin, under it to where the neck is cut. Columns by the angle round from his front: the nose and the
     mouth's middle, the eyes, the temple and cheek, the side, the back. */
  const ROWS = [[0, 0.55, 3], [0.55, 1.1, 5], [1.1, 1.3, 3], [1.3, 1.5, 9], [1.5, 1.86, 24], [1.86, 2.02, 6], [2.02, 2.32, 20], [2.32, 2.52, 8], [2.52, MARK.cut, 5]];
  const COLS = [[0, 0.16, 7], [0.16, 0.56, 20], [0.56, 1.0, 9], [1.0, 1.7, 7], [1.7, PI, 7]];
  const THIN = [1, 1.7, 3.6, 7];
  const GRIDS        = [];
  function grid(level        ) {
    level = Math.max(0, Math.min(3, level | 0));
    if (GRIDS[level]) return GRIDS[level];
    const th = knots(ROWS, THIN[level]), half = knots(COLS, THIN[level]);
    const ph = half.slice(); for (let i = half.length - 2; i >= 1; i--) ph.push(-half[i]);
    const R = th.length, C = ph.length;
    const pos               = [], nrm               = [], shade             = [], pnt               = [];
    for (let j = 0; j < R; j++) {
      const rp             = [], rn             = [], rs           = [], rq             = [];
      for (let i = 0; i < C; i++) {
        const st = Math.sin(th[j]), dx = st * Math.cos(ph[i]), dy = st * Math.sin(ph[i]), dz = Math.cos(th[j]);
        const t = radius(dx, dy, dz), p = [B0[0] + dx * t, B0[1] + dy * t, B0[2] + dz * t], n = normal(p[0], p[1], p[2]);
        rp.push(p); rn.push(n); rs.push(occl(p[0], p[1], p[2], n)); rq.push(paint(p[0], p[1], p[2]));
      }
      pos.push(rp); nrm.push(rn); shade.push(rs); pnt.push(rq);
    }
    return (GRIDS[level] = { th, ph, R, C, pos, nrm, shade, pnt });
  }

  /* ---- the kept table of how far out the surface is, for what lies on him (a beard, a strap, a mask) ---- */
  const TN = 48, PN = 96; let TABLE                      = null;
  function table() {
    const T = new Float32Array((TN + 1) * PN);
    for (let j = 0; j <= TN; j++) { const th = PI * j / TN; for (let i = 0; i < PN; i++) { const a = TAU * i / PN; T[j * PN + i] = radius(Math.sin(th) * Math.cos(a), Math.sin(th) * Math.sin(a), Math.cos(th)); } }
    return T;
  }
  function radiusOf(d          ) {
    const T = TABLE || (TABLE = table());
    const th = Math.acos(Math.max(-1, Math.min(1, d[2]))), a = ((Math.atan2(d[1], d[0]) % TAU) + TAU) % TAU;
    const fj = th / PI * TN, j = Math.min(TN - 1, Math.floor(fj)), tj = fj - j, fi = a / TAU * PN, i = Math.floor(fi) % PN, ti = fi - Math.floor(fi), i1 = (i + 1) % PN;
    return (T[j * PN + i] * (1 - ti) + T[j * PN + i1] * ti) * (1 - tj) + (T[(j + 1) * PN + i] * (1 - ti) + T[(j + 1) * PN + i1] * ti) * tj;
  }

  /* ---- an eye: the front of its ball as rings about the way it looks ---- */
  /* rings by their angle from its gaze: the pupil's edge, the iris's (5.9 mm across the ball's 12.2: 0.5 rad), then the
     white round to where the lids have it. The cornea stands proud of the ball over the iris. Each triangle: its three
     corners, their normals, which part it is (0 the white, 1 the iris, 2 the pupil) and each corner's shade */
  const E_PUPIL = 0.155, E_IRIS = 0.5;
  const EYES        = [];
  function eye(level        ) {
    level = Math.max(0, Math.min(3, level | 0));
    if (EYES[level]) return EYES[level];
    const seg = [20, 14, 8, 6][level];
    const rings = level < 2 ? [0, E_PUPIL, E_PUPIL + 0.001, 0.33, E_IRIS, E_IRIS + 0.001, 0.68, 0.9, 1.15, 1.42] : [0, E_PUPIL, E_IRIS, 0.9, 1.42];
    const part = (a        ) => a < E_PUPIL + 0.0005 ? 2 : a < E_IRIS + 0.0005 ? 1 : 0;
    /* a point at angle a from the gaze (the eye's own x), q round it; the cornea's rise over the iris */
    const P = (a        , q        ) => { const r = EYE_R + 0.0011 * Math.max(0, 1 - (a / (E_IRIS + 0.08)) ** 2) ** 2; return [r * Math.cos(a), r * Math.sin(a) * Math.cos(q), r * Math.sin(a) * Math.sin(q)]; };
    const N = (a        , q        ) => [Math.cos(a), Math.sin(a) * Math.cos(q), Math.sin(a) * Math.sin(q)];
    /* the iris darker at its edge and lighter toward the pupil; the white a little shaded toward the lids */
    const sh = (a        , pt        ) => pt === 1 ? 0.62 + 0.38 * Math.sin(PI * (a - E_PUPIL) / (E_IRIS - E_PUPIL)) ** 0.7 * (a > 0.42 ? 1 - 3 * (a - 0.42) : 1) : pt === 0 ? 1 - 0.3 * sstep(0.55, 1.42, a) : 1;
    const tris        = [];
    for (let j = 0; j < rings.length - 1; j++) {
      const a0 = rings[j], a1 = rings[j + 1], pt = part((a0 + a1) / 2);
      for (let i = 0; i < seg; i++) {
        const q0 = TAU * i / seg, q1 = TAU * (i + 1) / seg;
        const A = P(a0, q0), B = P(a0, q1), Cc = P(a1, q1), D = P(a1, q0), s0 = sh(a0 + 1e-4, pt), s1 = sh(a1 - 1e-4, pt);
        if (a0 > 0) tris.push([A, B, Cc, N(a0, q0), N(a0, q1), N(a1, q1), pt, s0, s0, s1]);
        tris.push([A, Cc, D, N(a0, q0), N(a1, q1), N(a1, q0), pt, s0, s1, s1]);
      }
    }
    return (EYES[level] = tris);
  }

  HM.human = { sd, radius: radiusOf, grid, eye, fissure, B0, MARK, P_NONE, P_LIP, P_HAIR, P_FLUSH, P_STUBBLE, P_DARK };
})(typeof globalThis !== 'undefined' ? globalThis : this);
