/* GENERATED from src/hand-mesh.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* hand-mesh.ts (Small things in the hand): the player's own hand, drawn as a hand.

     Until now his hands before his eyes were a fist, an open hand or a slack one, each made of a few rounded lines, whatever he held. Here each is a glove of
     one skin over the bones of a hand, and it holds what he holds: the battle says which way he holds it and where on the thing his fingertips are
     (fingers.ts), and this finds where the wrist must be and how far every joint must bend for them to be there.

     THE HAND        the pilot's own measures (pilot-hands.ts FING and THUMB: a man's hand 19 cm long and 8.6 cm across the knuckles, gloved), so that there is
                     one table for both. Four fingers of three bones and a thumb of three, the first of these in the ball of the thumb. A joint goes no further
                     than a man's: a knuckle 20 degrees back and 90 down, 20 to a side, the next 110, the last 70 (LIM; EST, from the ranges a physician's tables
                     give; the palm cups 14 degrees at the little finger's side).
     THE GLOVE       one closed surface: the back of the hand over its four bones, the heel, the ball of the thumb, the web between it and the forefinger, the
                     wrist and the five digits, each a distance to a rounded shape, melted together where they meet (shape). A net is drawn over it once, some
                     3 mm to a square, and evened out: 15,686 triangles, and 1,144 for the end of his sleeve.
     ITS SKIN        each of its corners goes with up to four of 53 places (bones): the bones, and between two bones the same joint a half or a quarter of the way
                     bent. So a knuckle bends round like a hose and not like a hinge: no gap opens behind it and no ball stands out of it, and the web goes a
                     third and two thirds of the way with the thumb.
     THE HOLD        solve(): the palm's place and turn and the joints of the fingers that have places, found together: each wish (a fingertip on its place, its
                     pad to the face, the palm as he was told to hold it, the wrist bent no more than it is with ease, the back of his hand not between his eye and
                     the thing, each joint near its rest, no bone in the thing or in the next finger) is a square of how far off it is, and the sum is made least
                     (round, settle). Where a hand can come at the same places from several sides, the easiest is taken, and kept while he holds the thing so. The
                     fingers without a place close until they meet the thing, the palm or each other (closeOn).
     IN TIME         hand(): from one hold to the next the joints go as a hand's own quiet move does, without passing the mark, no faster than 20 radians a second.
                     Within a hold it keeps up with the thing as it turns, the fingertips stay on it, and the palm shifts round it only slowly. A hand on its way to
                     a corner, an edge or two faces makes that hold as it goes, its fingers open, and closes them as it comes (coming).
     ON THE CARD     draw(): the bones are sent, and the card bends the glove, shades it by its own fingers and sews it: a stretch cloth on the back, hide on the
                     palm and the digits' insides, the seams between them, a strap at the wrist. Lit by the page's one light (gl-core.ts LIGHT_GLSL).

     WHAT IT COSTS, measured in Node 24 on a laptop, a hand, each picture at its quickest of forty: .04 to .15 ms while his arm moves with a thing in it, and .15 to .3
     with a hatchet or a knife, which have the most faces; and once, as a new hold is worked out, .5 to .9 by the fingertips and .1 to .7 for a hand closed round a
     thing (up to three such looks in a reach); its bones and shades .04; one call to draw the hand and one for the depth of each thing by it. On the weaker card of two (an AMD Radeon in the processor) .6 to .7 ms for a hand
     that fills 640 by 480 points, by the road a browser takes.

     AXES            the hand's own: X from the wrist to the knuckles, Y toward the thumb, Z out of the back, from the crease of the wrist. It is modelled once; his
                     right hand is its mirror, by its axes in the world alone.

   Presentation only: it reads the battle (where each hand is going, ownHands.L and R goal) and writes nothing in it, but for three notes to itself on the pose it is
   handed: P.arm, P.T and P.eye.
   CinderHandMesh = {solve(pose, keep), hand(pose, who, now), draw(pose, arms, cuffFrom, who), ready(), stats, on}. EST where no source is named. */
(function (root     ) {
  'use strict';
  const node = typeof module !== 'undefined' && !!(module       ).exports;
  if (!root.CinderHandSize && node) (require       )('./pilot-hands.js');
  const SIZE = root.CinderHandSize;
  if (!SIZE) return;
  const DEG = Math.PI / 180, sqrt = Math.sqrt, abs = Math.abs, min = Math.min, max = Math.max, sin = Math.sin, cos = Math.cos;
                     
  const sub = (a    , b    )     => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a    , b    )     => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sc = (a    , k        )     => [a[0] * k, a[1] * k, a[2] * k], dot = (a    , b    ) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a    , b    )     => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a    ) => sqrt(dot(a, a)), unit = (a    )     => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const smooth = (a        , b        , x        ) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---- measures ---- */
  const FING = SIZE.FING, THUMB = SIZE.THUMB;
  const KN = [   // knuckle's height; the finger's turn as modelled; its turn at rest; its plane's lean
    { z: .0002, rest: 12 * DEG, yaw: 1 * DEG, tilt: -1.5 * DEG },
    { z: .0018, rest: 2 * DEG, yaw: 0, tilt: 0 },
    { z: 0, rest: -9 * DEG, yaw: -2 * DEG, tilt: 1.5 * DEG },
    { z: -.0040, rest: -21 * DEG, yaw: -5 * DEG, tilt: 4 * DEG }];
  const TIP = .003;    // m: a finger's end past the measure (the glove's)
  /* a finger's outline down its length: where (whole numbers at its joints), half its breadth, the depth of its back, of its pad */
  const OUT = [[-.4, 1.12, 1.0, 1.10], [.25, 1.10, .98, 1.12], [.6, 1.03, .91, 1.07], [.85, 1.05, .95, .98], [1, 1.09, 1.03, .92], [1.2, 1.03, .95, .98],
    [1.5, .98, .87, 1.02], [1.8, .97, .88, .95], [2, .98, .92, .87], [2.25, .97, .87, .93], [2.6, .95, .82, .96], [3, .95, .82, .96]];
  const OUT_T = [[0, 1.42, 1.25, 1.35], [.5, 1.26, 1.12, 1.35], [.8, 1.18, 1.06, 1.2], [1, 1.2, 1.12, 1.06], [1.25, 1.06, .98, 1.02], [1.6, 1.0, .92, 1.0],
    [1.85, 1.04, .96, .94], [2, 1.08, 1.02, .92], [2.25, 1.08, .94, 1.0], [2.6, 1.08, .86, 1.04], [3, 1.08, .86, 1.04]];
                                                                                                                                                                                        
  const DS = .0005;
  function digit(o    , X    , Z    , L          , r        , st            , round        )        {
    const Y = cross(Z, X), J = [0, L[0], L[0] + L[1], L[0] + L[1] + L[2]], end = J[3] + TIP, n = Math.ceil((end + .02) / DS) + 2;
    const a = new Float64Array(n), bd = new Float64Array(n), bp = new Float64Array(n);
    const at = st.map(q => q[0] <= 0 ? q[0] * L[0] : J[Math.min(2, Math.floor(q[0]))] + (q[0] - Math.min(2, Math.floor(q[0]))) * L[Math.min(2, Math.floor(q[0]))]);
    for (let k = 0; k < n; k++) {
      const s = k * DS - .02; let i = 0; while (i + 2 < at.length && s > at[i + 1]) i++;
      const t = clamp((s - at[i]) / (at[i + 1] - at[i]), 0, 1), e = t * t * (3 - 2 * t);
      a[k] = r * (st[i][1] + (st[i + 1][1] - st[i][1]) * e); bd[k] = r * (st[i][2] + (st[i + 1][2] - st[i][2]) * e); bp[k] = r * (st[i][3] + (st[i + 1][3] - st[i][3]) * e);
    }
    const re = r * round;
    return { o, X, Y, Z, L, J, r, end, sc: end - re, re, a, bd, bp, n };
  }
  const D          = FING.map((F     , i        ) => {
    const y = KN[i].rest, X = [cos(y), sin(y), 0];
    return digit([F.m[0], F.m[1], KN[i].z], X, [0, 0, 1], F.L, F.r, OUT, 1.02);
  });
  const TX = unit([.74, .56, -.37]);
  { const pole = [-.1, .62, .60], Z = unit(sub(pole, sc(TX, dot(pole, TX)))); D.push(digit(THUMB.cmc.slice(), TX, Z, THUMB.L, THUMB.r, OUT_T, 1.0)); }

  /* ---- the shape: how far a point is from the glove's surface ---- */
  const smin = (a        , b        , k        ) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
  function digitD(d       , x        , y        , z        )         {
    const px = x - d.o[0], py = y - d.o[1], pz = z - d.o[2];
    const s = px * d.X[0] + py * d.X[1] + pz * d.X[2], v = px * d.Y[0] + py * d.Y[1] + pz * d.Y[2], w = px * d.Z[0] + py * d.Z[1] + pz * d.Z[2];
    const k = clamp((min(s, d.sc) + .02) / DS, 0, d.n - 2), i = k | 0, f = k - i;
    const a = d.a[i] + (d.a[i + 1] - d.a[i]) * f, B = w >= 0 ? d.bd : d.bp, b = B[i] + (B[i + 1] - B[i]) * f;
    const e = s > d.sc ? s - d.sc : s < -.012 ? s + .012 : 0, q = sqrt((e / d.re) ** 2 + (v / a) ** 2 + (w / b) ** 2), l = sqrt(e * e + v * v + w * w);
    return q < 1e-6 ? -min(a, b) : l * (1 - 1 / q);
  }
  /* a round bar from a to b, its girth from ra to rb */
  function bar(x        , y        , z        , a    , b    , ra        , rb        )         {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1), dx = px - ux * t, dy = py - uy * t, dz = pz - uz * t;
    return sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * t;
  }
  function sheetD(p    , a    , b    , c    , r        )         {
    const ba = sub(b, a), pa = sub(p, a), cb = sub(c, b), pb = sub(p, b), ac = sub(a, c), pc = sub(p, c), n = cross(ba, ac);
    const s = Math.sign(dot(cross(ba, n), pa)) + Math.sign(dot(cross(cb, n), pb)) + Math.sign(dot(cross(ac, n), pc));
    const e = (u    , q    ) => { const t = clamp(dot(u, q) / dot(u, u), 0, 1), w = sub(sc(u, t), q); return dot(w, w); };
    return sqrt(s < 2 ? min(e(ba, pa), e(cb, pb), e(ac, pc)) : dot(n, pa) ** 2 / dot(n, n)) - r;
  }
  const META                             = [
    [[.020, .017, .000], [.094, .029, .0002], .0150, .0136],
    [[.020, .006, .0025], [.098, .009, .0018], .0155, .0140],
    [[.020, -.006, .0015], [.094, -.011, 0], .0152, .0134],
    [[.020, -.016, -.001], [.086, -.029, -.004], .0145, .0122]];
  const WRIST = [[-.05, .0322, .0262], [-.035, .0320, .0256], [-.018, .0314, .0238], [0, .0310, .0222], [.02, .0330, .0190], [.034, .0325, .0160]];
  const WEB = [[.0150, .0140], [.0150, .0140], [.0145, .0125]];
  const webA       = [], webB       = [];
  for (let i = 0; i < 3; i++) { const a = D[i], b = D[i + 1]; webA.push(add(add(a.o, sc(a.X, WEB[i][0])), [0, 0, -.0035])); webB.push(add(add(b.o, sc(b.X, WEB[i][1])), [0, 0, -.0035])); }
  const TM = add(D[4].o, sc(TX, THUMB.L[0]));   // the thumb's knuckle
  function shape(x        , y        , z        )         {
    /* the back of the hand, over its four bones, and the knuckles at their ends */
    let d = 1e9;
    for (let i = 0; i < 4; i++) d = smin(d, bar(x, y, z, META[i][0], META[i][1], META[i][2], META[i][3]), .010);
    /* the palm: the pads under the knuckles, the heel by the little finger */
    d = smin(d, bar(x, y, z, [.0925, .029, -.0080], [.0845, -.0285, -.0100], .0098, .0092), .008);
    d = smin(d, bar(x, y, z, [.022, -.0175, -.0090], [.068, -.0295, -.0100], .0150, .0115), .010);
    /* the wrist, and the glove on over it */
    if (x < .06) {
      let i = 0; while (i + 2 < WRIST.length && x > WRIST[i + 1][0]) i++;
      const A = WRIST[i], B = WRIST[i + 1], t = clamp((x - A[0]) / (B[0] - A[0]), 0, 1), a = A[1] + (B[1] - A[1]) * t, b = A[2] + (B[2] - A[2]) * t;
      const e = max(0, x - .034), q = sqrt((y / a) ** 2 + (z / b) ** 2 + (e / .02) ** 2), l = sqrt(y * y + z * z + e * e);
      d = smin(d, q < 1e-6 ? -b : l * (1 - 1 / q), .012);
    }
    /* the fingers, and the webs between them */
    let f = 1e9;
    if (x > .07) {
      for (let i = 0; i < 4; i++) f = smin(f, digitD(D[i], x, y, z), .0015);
      for (let i = 0; i < 3; i++) f = smin(f, bar(x, y, z, webA[i], webB[i], .0068, .0068), .0045);
      d = smin(d, f, .008);
    }
    /* the thumb, its ball, and the web to the forefinger */
    if (y > -.02) {
      let t = digitD(D[4], x, y, z);
      t = smin(t, bar(x, y, z, [.024, .012, -.0100], [.0555, .0375, -.0245], .0150, .0120), .010);
      t = smin(t, sheetD([x, y, z], [.038, .028, -.0100], [.0830, .0330, -.0060], [.0575, .0470, -.0255], .0066), .010);
      d = smin(d, t, .010);
    }
    return max(d, -.036 - x);
  }
  const E = .0004;
  const grad = (p    )     => [(shape(p[0] + E, p[1], p[2]) - shape(p[0] - E, p[1], p[2])) / (2 * E), (shape(p[0], p[1] + E, p[2]) - shape(p[0], p[1] - E, p[2])) / (2 * E), (shape(p[0], p[1], p[2] + E) - shape(p[0], p[1], p[2] - E)) / (2 * E)];

  /* ---- the surface: a point in every cell of a grid the surface goes through, joined across the grid's lines ---- */
  function lines(a        , b        , step                       )           { const L = [a]; while (L[L.length - 1] < b) L.push(L[L.length - 1] + step(L[L.length - 1])); return L; }
  function* surfacing()                             {
    const X = lines(-.040, .208, x => x < .0 ? .0042 : x < .07 ? .0036 : .0030), Yl = lines(-.078, .096, () => .0030), Zl = lines(-.066, .026, () => .0030);
    const nx = X.length, ny = Yl.length, nz = Zl.length, S = new Float32Array(nx * ny * nz), id = (i        , j        , k        ) => (i * ny + j) * nz + k;
    /* coarse first: a block of cells the surface is nowhere near is not looked at */
    const Q = 4; let looked = 0;
    for (let i = 0; i < nx; i += Q) for (let j = 0; j < ny; j += Q) { yield; for (let k = 0; k < nz; k += Q) {
      const ci = min(nx - 1, i + Q / 2), cj = min(ny - 1, j + Q / 2), ck = min(nz - 1, k + Q / 2), c = shape(X[ci], Yl[cj], Zl[ck]), far = abs(c) > .0135; looked++;
      for (let a = i; a < min(nx, i + Q); a++) for (let b = j; b < min(ny, j + Q); b++) for (let e = k; e < min(nz, k + Q); e++) { S[id(a, b, e)] = far ? c : shape(X[a], Yl[b], Zl[e]); if (!far) looked++; }
    } }
    const cell = new Int32Array(nx * ny * nz).fill(-1), P           = [];
    for (let i = 0; i + 1 < nx; i++) { if (!(i & 3)) yield; for (let j = 0; j + 1 < ny; j++) for (let k = 0; k + 1 < nz; k++) {
      let m = 0; const v           = [];
      for (let q = 0; q < 8; q++) { const s = S[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; v.push(s); if (s < 0) m |= 1 << q; }
      if (m === 0 || m === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (let q = 0; q < 8; q++) for (const bit of [1, 2, 4]) {
        if (q & bit) continue; const r = q | bit; if ((v[q] < 0) === (v[r] < 0)) continue;
        const t = v[q] / (v[q] - v[r]); sx += (q & 1) + (bit === 1 ? t : 0); sy += (q >> 1 & 1) + (bit === 2 ? t : 0); sz += (q >> 2) + (bit === 4 ? t : 0); n++;
      }
      cell[id(i, j, k)] = P.length / 3;
      P.push(X[i] + (X[i + 1] - X[i]) * sx / n, Yl[j] + (Yl[j + 1] - Yl[j]) * sy / n, Zl[k] + (Zl[k + 1] - Zl[k]) * sz / n);
    } }
    const F             = []; yield;
    for (let i = 1; i + 1 < nx; i++) { if (!(i & 3)) yield; for (let j = 1; j + 1 < ny; j++) for (let k = 1; k + 1 < nz; k++) {
      const s = S[id(i, j, k)] < 0;
      const quad = (o         , a        , b        , c        , d        ) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; F.push(o ? [a, b, c, d] : [a, d, c, b]); };
      if (s !== (S[id(i + 1, j, k)] < 0)) quad(s, cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j, k)], cell[id(i, j - 1, k)]);
      if (s !== (S[id(i, j + 1, k)] < 0)) quad(s, cell[id(i - 1, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], cell[id(i, j, k - 1)]);
      if (s !== (S[id(i, j, k + 1)] < 0)) quad(s, cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i, j, k)], cell[id(i - 1, j, k)]);
    } }
    return { P, F, looked, grid: nx * ny * nz };
  }
  const through = (g                            )      => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
  const surface = () => through(surfacing());

  /* ---- the bones: 53 places a point of the glove can be carried by ---- */
  /* the palm; the wrist a third and two thirds of the way to the forearm, the forearm; the ring and little fingers' bones in the palm; ten a
     finger (its knuckle a quarter, a half and three quarters bent, its first bone, the same at the next joint, its second, half the last, its last);
     the thumb's seven (its root a third and two thirds turned, its first bone, half its knuckle, its second, half its last joint, its last) */
  const PALM = 0, W1 = 1, W2 = 2, FORE = 3, MR = 4, ML = 5, F0 = 6, FN = 10, T0 = 46, NB = 53;
  /* the joints: a finger's turn to the side, its three bends (four a finger), how the palm is cupped; the thumb's first bone (round, down, rolled), its
     two bends; the wrist's place and turn about the hand's own axes (kept by the solver), 0 all of them the hand open and flat */
  const JN = 22, CUP = 16, TA = 17, TE = 18, TR = 19, TM1 = 20, TI = 21;
                       // w, x, y, z
  const qOf = (X    , Y    , Z    )    => {   // from three axes (columns), a proper turn
    const t = X[0] + Y[1] + Z[2]; let q   ;
    if (t > 0) { const s = sqrt(t + 1) * 2; q = [.25 * s, (Y[2] - Z[1]) / s, (Z[0] - X[2]) / s, (X[1] - Y[0]) / s]; }
    else if (X[0] > Y[1] && X[0] > Z[2]) { const s = sqrt(1 + X[0] - Y[1] - Z[2]) * 2; q = [(Y[2] - Z[1]) / s, .25 * s, (Y[0] + X[1]) / s, (Z[0] + X[2]) / s]; }
    else if (Y[1] > Z[2]) { const s = sqrt(1 + Y[1] - X[0] - Z[2]) * 2; q = [(Z[0] - X[2]) / s, (Y[0] + X[1]) / s, .25 * s, (Z[1] + Y[2]) / s]; }
    else { const s = sqrt(1 + Z[2] - X[0] - Y[1]) * 2; q = [(X[1] - Y[0]) / s, (Z[0] + X[2]) / s, (Z[1] + Y[2]) / s, .25 * s]; }
    if (q[0] < 0) for (let k = 0; k < 4; k++) q[k] = -q[k];
    return q;
  };
  const M9 = new Float64Array(9);
  /* part f of the way round a turn, as nine numbers (rows) */
  function partOf(q   , f        , M              )               {
    const s0 = sqrt(q[1] * q[1] + q[2] * q[2] + q[3] * q[3]);
    let w = 1, x = 0, y = 0, z = 0;
    if (s0 > 1e-9) { const h = Math.atan2(s0, q[0]) * f, k = sin(h) / s0; w = cos(h); x = q[1] * k; y = q[2] * k; z = q[3] * k; }
    M[0] = 1 - 2 * (y * y + z * z); M[1] = 2 * (x * y - w * z); M[2] = 2 * (x * z + w * y); M[3] = 2 * (x * y + w * z); M[4] = 1 - 2 * (x * x + z * z); M[5] = 2 * (y * z - w * x);
    M[6] = 2 * (x * z - w * y); M[7] = 2 * (y * z + w * x); M[8] = 1 - 2 * (x * x + y * y);
    return M;
  }
  /* a place written: the turn M, taking the modelled point r to p */
  function put(B              , k        , M                   , r    , px        , py        , pz        )       {
    const o = k * 12;
    for (let i = 0; i < 3; i++) { B[o + i * 4] = M[i * 3]; B[o + i * 4 + 1] = M[i * 3 + 1]; B[o + i * 4 + 2] = M[i * 3 + 2]; }
    B[o + 3] = px - (M[0] * r[0] + M[1] * r[1] + M[2] * r[2]); B[o + 7] = py - (M[3] * r[0] + M[4] * r[1] + M[5] * r[2]); B[o + 11] = pz - (M[6] * r[0] + M[7] * r[1] + M[8] * r[2]);
  }
  /* the turn that takes a digit's modelled axes to these */
  function turnOf(d       , X    , Y    , Z    , M              )               {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i * 3 + j] = X[i] * d.X[j] + Y[i] * d.Y[j] + Z[i] * d.Z[j];
    return M;
  }
  const qMat = (M                   )    => qOf([M[0], M[3], M[6]], [M[1], M[4], M[7]], [M[2], M[5], M[8]]);
  /* the thumb's first bone's axes, from round (a), down (e), rolled (r): X along it, Z out of its nail's side */
  function thumbAxes(a        , e        , r        )       {
    const ca = cos(a), sa = sin(a), ce = cos(e), se = sin(e), X = [ce * ca, ce * sa, -se], Y0 = [-sa, ca, 0], Z0 = cross(X, Y0), cr = cos(r), sr = sin(r);
    const Z = [Z0[0] * cr + Y0[0] * sr, Z0[1] * cr + Y0[1] * sr, Z0[2] * cr + Y0[2] * sr];
    return [X, cross(Z, X), Z];
  }
  /* where the palm's cupping takes the ring and the little finger's knuckles: their bones in the palm bend at the wrist's end, by this share of it */
  const CUPS = [0, 0, .45, 1], ROOT       = [[.03, .012, 0], [.03, .004, .002], [.028, -.006, .001], [.026, -.014, -.001]];
  /* a finger's own frame at its knuckle, turned to the side by a (from its place at rest) */
  function fingerBase(i        , a        , cup        )       {
    const y = KN[i].yaw + a, t = KN[i].tilt, cy = cos(y), sy = sin(y), ct = cos(t), st = sin(t), c = cup * CUPS[i], cc = cos(c), sn = sin(c);
    const up = (v    )     => c ? [v[0] * cc + v[2] * sn, v[1], -v[0] * sn + v[2] * cc] : v;
    const X = up([cy, sy, 0]), Y = up([-sy * ct, cy * ct, st]), Z = up([sy * st, -cy * st, ct]), o = D[i].o, r = ROOT[i], q = up(sub(o, r));
    return [c ? add(r, q) : o, X, Y, Z];
  }
  /* Every bone's place for these joints, in the palm's own axes: B (12 numbers a bone, a row an axis). fore: the forearm's way back from the wrist in
     those axes (unit; null, straight back) */
  function bones(J                   , fore           , B              )               {
    const I9 = [1, 0, 0, 0, 1, 0, 0, 0, 1], M = M9, N = new Float64Array(9), O = [0, 0, 0];
    put(B, PALM, I9, O, 0, 0, 0);
    if (fore) {
      const X = sc(fore, -1), Z0 = sub([0, 0, 1], sc(X, X[2])), Z = unit(len(Z0) > 1e-6 ? Z0 : [1, 0, 0]), q = qOf(X, cross(Z, X), Z);
      put(B, W1, partOf(q, 1 / 3, M), O, 0, 0, 0); put(B, W2, partOf(q, 2 / 3, M), O, 0, 0, 0); put(B, FORE, partOf(q, 1, M), O, 0, 0, 0);
    } else for (const k of [W1, W2, FORE]) put(B, k, I9, O, 0, 0, 0);
    for (let i = 0; i < 4; i++) {
      const d = D[i], b = i * 4, G = fingerBase(i, J[b], J[CUP]), o = G[0], x1 = G[1], y1 = G[2], z1 = G[3], K = F0 + i * FN;
      const c = J[CUP] * CUPS[i], base           = c ? [cos(c), 0, sin(c), 0, 1, 0, -sin(c), 0, cos(c)] : I9;
      if (i > 1) put(B, i === 2 ? MR : ML, base, d.o, o[0], o[1], o[2]);
      const ax = (t        )       => { const ct = cos(t), st = sin(t); return [[x1[0] * ct - z1[0] * st, x1[1] * ct - z1[1] * st, x1[2] * ct - z1[2] * st], y1, [x1[0] * st + z1[0] * ct, x1[1] * st + z1[1] * ct, x1[2] * st + z1[2] * ct]]; };
      /* the knuckle: from the palm's (cupped) turn to the first bone's */
      let A = ax(J[b + 1]); turnOf(d, A[0], A[1], A[2], N);
      const R = new Float64Array(9); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) R[r * 3 + q] = base[r] * N[q] + base[3 + r] * N[3 + q] + base[6 + r] * N[6 + q];
      const qk = qMat(R), T = new Float64Array(9);
      for (let f = 1; f <= 3; f++) { partOf(qk, f / 4, M); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) T[r * 3 + q] = base[r * 3] * M[q] + base[r * 3 + 1] * M[3 + q] + base[r * 3 + 2] * M[6 + q]; put(B, K + f - 1, T, d.o, o[0], o[1], o[2]); }
      put(B, K + 3, N, d.o, o[0], o[1], o[2]);
      /* its middle joint and its last */
      let p = add(o, sc(A[0], d.L[0])), rp = add(d.o, sc(d.X, d.J[1])), t = J[b + 1];
      for (let f = 1; f <= 4; f++) { A = ax(t + J[b + 2] * f / 4); put(B, K + 3 + f, turnOf(d, A[0], A[1], A[2], M), rp, p[0], p[1], p[2]); }
      p = add(p, sc(A[0], d.L[1])); rp = add(d.o, sc(d.X, d.J[2])); t += J[b + 2];
      for (let f = 1; f <= 2; f++) { A = ax(t + J[b + 3] * f / 2); put(B, K + 7 + f, turnOf(d, A[0], A[1], A[2], M), rp, p[0], p[1], p[2]); }
    }
    {
      const d = D[4], G = thumbAxes(J[TA], J[TE], J[TR]), x1 = G[0], y1 = G[1], z1 = G[2], q = qMat(turnOf(d, x1, y1, z1, N)), o = d.o;
      const ax = (t        )       => { const ct = cos(t), st = sin(t); return [[x1[0] * ct - z1[0] * st, x1[1] * ct - z1[1] * st, x1[2] * ct - z1[2] * st], y1, [x1[0] * st + z1[0] * ct, x1[1] * st + z1[1] * ct, x1[2] * st + z1[2] * ct]]; };
      put(B, T0, partOf(q, 1 / 3, M), o, o[0], o[1], o[2]); put(B, T0 + 1, partOf(q, 2 / 3, M), o, o[0], o[1], o[2]); put(B, T0 + 2, N, o, o[0], o[1], o[2]);
      let p = add(o, sc(x1, d.L[0])), rp = add(o, sc(d.X, d.J[1])), A       = G;
      for (let f = 1; f <= 2; f++) { A = ax(J[TM1] * f / 2); put(B, T0 + 2 + f, turnOf(d, A[0], A[1], A[2], M), rp, p[0], p[1], p[2]); }
      p = add(p, sc(A[0], d.L[1])); rp = add(o, sc(d.X, d.J[2]));
      for (let f = 1; f <= 2; f++) { A = ax(J[TM1] + J[TI] * f / 2); put(B, T0 + 4 + f, turnOf(d, A[0], A[1], A[2], M), rp, p[0], p[1], p[2]); }
    }
    return B;
  }

  /* ---- which bones carry each point ---- */
  const local = (d       , p    )     => { const q = sub(p, d.o); return [dot(q, d.X), dot(q, d.Y), dot(q, d.Z)]; };
  const ramp = (a        , b        , x        ) => clamp((x - a) / (b - a), 0, 1);
  /* how far along its chain of bones a point of a finger is, 0 the palm's to 10 the last */
  function along(d       , q    )         {
    const pad = smooth(.35, -.55, q[2] / d.r);   // 1 on its pads' side: its flesh folds a little further on than its bone turns
    return 4 * ramp(-.0075 + .004 * pad, .0085 + .0085 * pad, q[0]) + 4 * ramp(d.J[1] - .0078, d.J[1] + .0074, q[0]) + 2 * ramp(d.J[2] - .0066, d.J[2] + .0062, q[0]);
  }
  function alongThumb(d       , q    )         { return 2 * ramp(d.J[1] - .009, d.J[1] + .0085, q[0]) + 2 * ramp(d.J[2] - .0085, d.J[2] + .008, q[0]); }
  function carried(p    )                       {
    const w = new Map                (), give = (k        , v        ) => { if (v > 1e-4) w.set(k, (w.get(k) || 0) + v); };
    /* the wrist */
    const wr = p[0] < .02 ? 3 * ramp(.013, -.017, p[0]) : 0;
    if (wr > 0) { const k = min(2, Math.floor(wr)), f = wr - k; give([PALM, W1, W2][k], 1 - f); give([W1, W2, FORE][k], f); }
    else {
      /* the thumb's share of the point: near its bone, it goes with the thumb; near the forefinger's in the palm, with the palm; the web is between */
      const d4 = D[4], q4 = local(d4, p), a = max(0, bar(p[0], p[1], p[2], d4.o, add(d4.o, sc(d4.X, .09)), .0135, .0115)) + .0015;
      let b = 1e9; for (let i = 0; i < 4; i++) b = min(b, bar(p[0], p[1], p[2], META[i][0], add(D[i].o, sc(D[i].X, .07)), .0125, .0105)); b = max(0, b) + .0015;
      const tau = smooth(.16, .86, b / (a + b)) * smooth(-.016, .008, q4[0]);
      if (tau > .999) { const u = alongThumb(d4, q4), k = min(3, Math.floor(u)), f = u - k; give(T0 + 2 + k, 1 - f); give(T0 + 3 + k, f); }
      else {
        const u = 3 * tau, k = min(2, Math.floor(u)), f = u - k, th = tau > .002;
        if (th) { if (k) give(T0 + k - 1, 1 - f); give(T0 + k, f); }
        const rest = th ? (k ? 0 : 1 - f) : 1;
        if (rest > 0) {
          /* the nearest fingers, two at the most, each by how near its surface is */
          const L = [0, 1, 2, 3].map(i => ({ i, q: local(D[i], p), s: max(0, digitD(D[i], p[0], p[1], p[2])) })).sort((x, y) => x.s - y.s);
          const e = L[1].s - L[0].s, w1 = .5 * (1 - smooth(0, .0062, e)), back = smooth(.045, .080, p[0]);
          for (const [g, v] of [[L[0], 1 - w1], [L[1], w1]]                   ) {
            const c = along(D[g.i], g.q), n = min(9, Math.floor(c)), h = c - n, m = n === 0 ? 1 - h : 0, share = rest * v;
            if (n === 0) { const own = g.i === 2 ? MR : g.i === 3 ? ML : PALM; give(own, share * m * back); give(PALM, share * m * (1 - back)); if (h > 0) give(F0 + g.i * FN, share * h); }
            else { give(F0 + g.i * FN + n - 1, share * (1 - h)); give(F0 + g.i * FN + n, share * h); }
          }
        }
      }
    }
    const L = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), t = L.reduce((x, y) => x + y[1], 0);
    while (L.length < 4) L.push([0, 0]);
    return [L.map(x => x[0]), L.map(x => x[1] / t)];
  }

  /* ---- the glove, made once ---- */
  /* and the end of his sleeve, a tube round the forearm that the glove comes out of (its outline from where it lies flat on the sleeve to its edge, and in
     again): x, half its breadth, half its depth */
  const SLEEVE = [[-.0806, .0285, .0285], [-.0800, .0326, .0324], [-.0788, .0336, .0332], [-.0765, .0341, .0335], [-.0700, .0346, .0337], [-.0540, .0354, .0338], [-.0380, .0360, .0340], [-.0260, .0364, .0342], [-.0210, .0361, .0339], [-.0196, .0350, .0328], [-.0204, .0338, .0316], [-.0250, .0333, .0311], [-.0420, .0326, .0304], [-.0445, .0290, .0230]];
  let GLOVE      = null, MAKING                                    = null;
  function* making()                             {
    const S = yield* surfacing(), n0 = S.P.length / 3, P       = []; for (let i = 0; i < n0; i++) P.push([S.P[i * 3], S.P[i * 3 + 1], S.P[i * 3 + 2]]);
    const settle = (v    ) => { const d = shape(v[0], v[1], v[2]), g = grad(v), l = dot(g, g) || 1, k = clamp(d / l, -.002, .002); v[0] -= g[0] * k; v[1] -= g[1] * k; v[2] -= g[2] * k; return g; };
    const near             = P.map(() => []); for (const f of S.F) for (let k = 0; k < 4; k++) { const a = f[k], b = f[(k + 1) & 3]; near[a].push(b); near[b].push(a); }
    yield; const N       = []; for (let i = 0; i < n0; i++) { if (!(i & 63)) yield; N.push(settle(P[i])); }
    for (let it = 0; it < 3; it++) {   // evened out along itself, and put back on the surface
      const M       = []; for (let i = 0; i < n0; i++) { if (!(i & 255)) yield; const p = P[i], L = near[i]; if (p[0] < -.034 || L.length < 6) { M.push(p); continue; } const c = [0, 0, 0]; for (const k of L) { c[0] += P[k][0]; c[1] += P[k][1]; c[2] += P[k][2]; } const q = sub(sc(c, 1 / L.length), p), g = N[i], h = dot(q, g) / (dot(g, g) || 1); M.push(add(p, sc(sub(q, sc(g, h)), .6))); }
      for (let i = 0; i < n0; i++) { if (!(i & 63)) yield; P[i] = M[i].slice(); N[i] = settle(P[i]); }
    }
    const K = 44, R = SLEEVE.length, n = n0 + K * R, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), bone = new Uint8Array(n * 4), share = new Uint8Array(n * 4), idx           = [];
    for (let i = 0; i < n0; i++) {
      if (!(i & 31)) yield;
      pos.set(P[i], i * 3); nor.set(unit(N[i]), i * 3);
      const [b, w] = carried(P[i]); let left = 255; for (let k = 3; k > 0; k--) { share[i * 4 + k] = Math.round(w[k] * 255); left -= share[i * 4 + k]; } share[i * 4] = left; bone.set(b, i * 4);
    }
    for (const f of S.F) { const d1 = len(sub(P[f[0]], P[f[2]])), d2 = len(sub(P[f[1]], P[f[3]])); if (d1 <= d2) idx.push(f[0], f[1], f[2], f[0], f[2], f[3]); else idx.push(f[1], f[2], f[3], f[1], f[3], f[0]); }
    const hand = idx.length / 3; yield;
    /* the sleeve's end: not a machined ring, but cloth, a little out of round and creased where the wrist works it */
    const at = (r        , k        )     => { const q = SLEEVE[r], a = 2 * Math.PI * k / K, f = 1 + smooth(-.079, -.055, q[0]) * (.016 * sin(2 * a + .7) + .010 * sin(5 * a + q[0] * 130) + .007 * sin(9 * a - q[0] * 210)); return [q[0] + .0012 * sin(3 * a + .4) * smooth(-.05, -.022, q[0]), q[1] * f * cos(a), q[2] * f * sin(a)]; };
    for (let r = 0; r < R; r++) for (let k = 0; k < K; k++) {
      const i = n0 + r * K + k, p = at(r, k), u = sub(at(r, k + 1), at(r, k - 1)), v = sub(at(min(R - 1, r + 1), k), at(max(0, r - 1), k)); pos.set(p, i * 3); nor.set(unit(cross(u, v)), i * 3); share[i * 4] = 255; bone[i * 4] = FORE;
      if (r + 1 < R) { const j = n0 + r * K + (k + 1) % K; idx.push(i, j, i + K, j, j + K, i + K); }
    }
    return GLOVE = { n, n0, pos, nor, bone, share, idx: n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), tris: idx.length / 3, hand };
  }
  const glove = ()      => GLOVE || (GLOVE = through(MAKING || making()));
  /* HIS SLEEVE from that cuff to his shoulder, a net the card bends (cloth, below): along it (0 to 1 the straight of his forearm, to 2 the bend of his elbow, to 3
     his upper arm and round its end) and round it (-pi to pi from the outside of his elbow, so that its two edges meet where a sleeve has its seam) */
  const ARM = { rings: [18, 20, 20], round: 40 };
  function sleeving()      {
    const T           = [0]; ARM.rings.forEach((n, i) => { for (let k = 1; k <= n; k++) T.push(i + k / n); });
    const K = ARM.round + 1, n = T.length * K, pos = new Float32Array(n * 3), idx           = [];
    T.forEach((t, r) => { for (let k = 0; k < K; k++) { const i = r * K + k; pos[i * 3] = t; pos[i * 3 + 1] = Math.PI * (2 * k / ARM.round - 1); if (r + 1 < T.length && k < ARM.round) idx.push(i, i + 1, i + K, i + 1, i + K + 1, i + K); } });
    return { n, pos, idx, tris: idx.length / 3 };
  }
  /* the glove as its bones carry it (what the card does, for a test and a picture with no card): in the palm's axes */
  function skin(B              )      {
    const G = glove(), p = new Float32Array(G.n * 3), m = new Float32Array(G.n * 3);
    for (let i = 0; i < G.n; i++) {
      const x = G.pos[i * 3], y = G.pos[i * 3 + 1], z = G.pos[i * 3 + 2], a = G.nor[i * 3], b = G.nor[i * 3 + 1], c = G.nor[i * 3 + 2]; let px = 0, py = 0, pz = 0, nx = 0, ny = 0, nz = 0;
      for (let k = 0; k < 4; k++) {
        const w = G.share[i * 4 + k] / 255; if (!w) continue; const o = G.bone[i * 4 + k] * 12;
        px += w * (B[o] * x + B[o + 1] * y + B[o + 2] * z + B[o + 3]); py += w * (B[o + 4] * x + B[o + 5] * y + B[o + 6] * z + B[o + 7]); pz += w * (B[o + 8] * x + B[o + 9] * y + B[o + 10] * z + B[o + 11]);
        nx += w * (B[o] * a + B[o + 1] * b + B[o + 2] * c); ny += w * (B[o + 4] * a + B[o + 5] * b + B[o + 6] * c); nz += w * (B[o + 8] * a + B[o + 9] * b + B[o + 10] * c);
      }
      const l = sqrt(nx * nx + ny * ny + nz * nz) || 1; p[i * 3] = px; p[i * 3 + 1] = py; p[i * 3 + 2] = pz; m[i * 3] = nx / l; m[i * 3 + 1] = ny / l; m[i * 3 + 2] = nz / l;
    }
    return { p, n: m };
  }

  /* ==== where the hand and its fingers go ================================================================================ */
  /* A digit as a chain: its joints and the middle of its rounded end (o), the way of each bone (X) and out of its nail's side (Z), the axes its
     joints turn it about (U, one a joint, and from which joint, F0J) */
                                                                                                                  
  const chainOf = ()        => ({ o: new Float64Array(12), X: new Float64Array(9), Z: new Float64Array(9), Y: new Float64Array(3), U: new Float64Array(15), n: 0 });
  const FROM = [[0, 0, 1, 2], [0, 0, 0, 1, 2]], JAT = [0, 4, 8, 12, TA], WR = (d       ) => d.sc - d.J[2];
  function chain(i        , J                   , K       )        {
    const d = D[i], q = JAT[i], o = K.o, X = K.X, Z = K.Z, Y = K.Y, U = K.U; let t        , xx    , yy    , zz    ;
    if (i < 4) {
      const G = fingerBase(i, J[q], J[CUP]), c = J[CUP] * CUPS[i]; xx = G[1]; yy = G[2]; zz = G[3];
      o[0] = G[0][0]; o[1] = G[0][1]; o[2] = G[0][2]; U[0] = sin(c); U[1] = 0; U[2] = cos(c); t = J[q + 1];
      for (let k = 1; k < 4; k++) { U[k * 3] = yy[0]; U[k * 3 + 1] = yy[1]; U[k * 3 + 2] = yy[2]; }
      K.n = 4;
    } else {
      const G = thumbAxes(J[q], J[q + 1], J[q + 2]); xx = G[0]; yy = G[1]; zz = G[2]; o[0] = d.o[0]; o[1] = d.o[1]; o[2] = d.o[2]; t = 0;
      U[0] = 0; U[1] = 0; U[2] = 1; U[3] = -sin(J[q]); U[4] = cos(J[q]); U[5] = 0; for (let k = 0; k < 3; k++) { U[6 + k] = -xx[k]; U[9 + k] = yy[k]; U[12 + k] = yy[k]; }
      K.n = 5;
    }
    Y[0] = yy[0]; Y[1] = yy[1]; Y[2] = yy[2];
    const b = q + K.n - 2;
    for (let k = 0; k < 3; k++) {
      if (k) t += J[b + k - 1];
      const c = cos(t), s = sin(t), l = k < 2 ? d.L[k] : WR(d);
      for (let e = 0; e < 3; e++) { X[k * 3 + e] = xx[e] * c - zz[e] * s; Z[k * 3 + e] = xx[e] * s + zz[e] * c; o[k * 3 + 3 + e] = o[k * 3 + e] + X[k * 3 + e] * l; }
    }
    return K;
  }

  /* ---- limits, and the hands' own ways of standing ---- */
  const lim = (a        , b        ) => [a * DEG, b * DEG];
  const LF = [lim(-20, 20), lim(-20, 90), lim(0, 110), lim(0, 70)], LT = [lim(-20, 80), lim(-12, 68), lim(15, 110), lim(-8, 60), lim(-12, 78)];
  const LIM             = [...LF, ...LF, ...LF, ...LF, lim(0, 14), ...LT];
  const stand = (f            , t          , cup        )               => { const J = new Float64Array(JN); f.forEach((q, i) => q.forEach((v, k) => { J[i * 4 + k] = v * DEG; })); t.forEach((v, k) => { J[TA + k] = v * DEG; }); J[CUP] = cup * DEG; return J; };
  const STAND                               = {
    open: stand([[7, 4, 15, 9], [1, 2, 15, 9], [-5, 5, 16, 10], [-12, 9, 16, 10]], [44, 24, 52, 3, 6], 0),
    half: stand([[4, 26, 36, 22], [0, 27, 38, 23], [-3, 30, 40, 24], [-8, 34, 40, 24]], [36, 40, 60, 12, 18], 4),
    slack: stand([[1, 26, 33, 18], [0, 31, 39, 22], [-2, 36, 43, 24], [-5, 40, 42, 22]], [27, 31, 60, 14, 18], 4),
    pinch: stand([[0, 46, 44, 24], [0, 50, 48, 28], [-1, 52, 62, 38], [-3, 52, 64, 40]], [28, 46, 72, 16, 22], 5),
    across: stand([[3, 38, 28, 17], [0, 40, 30, 18], [-3, 44, 42, 26], [-7, 46, 44, 28]], [38, 44, 66, 6, 12], 5),
    wrap: stand([[1, 78, 106, 62], [0, 80, 106, 62], [-1, 82, 106, 62], [-3, 84, 104, 62]], [6, 58, 96, 48, 66], 9),
    fist: stand([[0, 76, 101, 56], [0, 82, 101, 58], [0, 86, 101, 58], [0, 90, 97, 56]], [21, 46, 85, 35, 53], 11),
    palm: stand([[4, 14, 14, 9], [0, 14, 14, 9], [-4, 16, 14, 9], [-9, 20, 14, 9]], [46, 26, 52, 4, 6], 0),
    /* a fist with its forefinger straight out, the thumb along the next one's side */
    point: stand([[2, 3, 7, 4], [0, 80, 101, 58], [0, 85, 101, 58], [0, 90, 97, 56]], [18, 40, 82, 26, 40], 9),
  };
  STAND.edge = STAND.pinch;
  /* A thumb and fingers meet in two ways: bent round, the pads looking back toward the wrist (how a man picks a thing up from above), or held out flat, the
     pads looking the way the palm does (how he takes a thing by its far side). Each is tried */
  STAND.flat = stand([[1, 32, 10, 7], [0, 34, 11, 7], [-3, 40, 34, 22], [-6, 42, 38, 25]], [24, 52, 72, 8, 10], 5);

  /* where the middle of the grip lies in the hand, for each (m, the hand's own axes) */
  const HOLD                     = { open: [.068, 0, -.034], slack: [.072, 0, -.036], half: [.075, 0, -.042], pinch: [.118, .026, -.066], edge: [.118, .026, -.066], across: [.112, .028, -.072], fist: [.076, -.002, -.030], point: [.076, -.002, -.030], palm: [.062, 0, -.0175], wrap: [.078, 0, -.0165] };

  /* where a thumb and two fingers standing so would hold a thing between them (at, the hand's axes), and the way from the one to the others (a) */
  const BETWEEN = new Map                                 ();
  function between(J              )                    {
    let q = BETWEEN.get(J); if (q) return q;
    const K = chainOf(), pad = (i        )     => { chain(i, J, K); const b = D[i].bp[D[i].n - 1], c = cos(PADT), s = sin(PADT); return [0, 1, 2].map(k => K.o[9 + k] + b * (s * K.X[6 + k] - c * K.Z[6 + k])); };
    const t = pad(4), f = sc(add(pad(0), pad(1)), .5); q = { at: sc(add(t, f), .5), a: unit(sub(f, t)) }; BETWEEN.set(J, q);
    return q;
  }

  /* ---- what he holds, as a distance ---- */
  /* the gap from a point of the hand (its own axes) to what it holds, and the way out of it there (GN): the thing's own surface (solids.ts), or a ball or
     a bar of the hold's own radius where there is no thing */
  const GN = new Float64Array(3);
                                                                                                                                                                                   
  const heldOf = ()       => ({ k: 0, t: null, r: 0, A: new Float64Array(9), b: new Float64Array(3), a: new Float64Array(3), M: new Float64Array(9), c: new Float64Array(3), u: new Float64Array(3), near: null, flat: null });
  /* A hold asks for a thing's nearest point a few hundred times, and solids.ts goes through every triangle at each: nothing for the few a battle asks, but a combat
     knife has 148 of them, and a hand on one cost 3.4 ms a picture. So a many-sided thing's own triangles (geo.tris) are kept here in a tree of boxes: each box is parted
     across its longest way until three or fewer are left, and a box no nearer than the nearest place found so far is passed over with all that is in it. The triangle that
     was nearest last time is asked first, for the next question is nearly always about a place beside the last. The same place, way out and distance as solids.ts
     nearestIn gives. In rows: B a box's lowest and highest corners; N where its two halves are, or (less than nothing) its first triangle, and how many; T a triangle's
     corner, the two sides from it, the way out, and the sides' products; P the planes of the thing's convex pieces, at where each piece begins */
                                                                                                                 
  const FLAT = new WeakMap           (), WN = new Float64Array(3), WV = new Float64Array(5), STACK = new Int32Array(64), FAR = new Float64Array(64);
  function flatOf(g     )       {
    const had = FLAT.get(g); if (had) return had;
    const n = g.tris.length, K = g.pieces.length, F       = { B: new Float64Array(n * 12), N: new Int32Array(n * 4), T: new Float64Array(n * 15), P: new Float64Array(g.pieces.reduce((a        , q       ) => a + q.length, 0) * 4), at: new Int32Array(K + 1), last: 0 };
    const M = g.tris.map((q      ) => sc(add(add(q[0], q[1]), q[2]), 1 / 3)); let nn = 0, nt = 0;
    const part = (L          )         => {
      const k = nn++, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const i of L) for (let j = 0; j < 3; j++) { for (const q of g.tris[i]) { lo[j] = min(lo[j], q[j]); hi[j] = max(hi[j], q[j]); } a[j] = min(a[j], M[i][j]); b[j] = max(b[j], M[i][j]); }
      F.B.set([...lo, ...hi], k * 6);
      if (L.length <= 3) {
        F.N[k * 2] = -1 - nt; F.N[k * 2 + 1] = L.length;
        for (const i of L) { const q = g.tris[i], u = sub(q[1], q[0]), v = sub(q[2], q[0]); F.T.set([...q[0], ...u, ...v, ...unit(cross(u, v)), dot(u, u), dot(u, v), dot(v, v)], nt++ * 15); }
      } else {
        const w = [0, 1, 2].map(j => b[j] - a[j]), j = w[0] >= w[1] && w[0] >= w[2] ? 0 : w[1] >= w[2] ? 1 : 2, S = L.slice().sort((x, y) => M[x][j] - M[y][j]), h = S.length >> 1;
        F.N[k * 2] = part(S.slice(0, h)); F.N[k * 2 + 1] = part(S.slice(h));
      }
      return k;
    };
    part(g.tris.map((_     , i        ) => i));
    let k = 0; g.pieces.forEach((q            , i        ) => { for (const w of q) { F.P.set([w[0], w[1], w[2], w[3]], k * 4); k++; } F.at[i + 1] = k; });
    FLAT.set(g, F); return F;
  }
  /* the place of its triangle i nearest a point (Ericson's regions, as solids.ts onTri): a + s u + t v. When it beats WV[0] (that far, squared) it is kept in WV: how far,
     which, and the way from it to the point */
  function onOne(T              , i        , x        , y        , z        )       {
    const o = i * 15, px = x - T[o], py = y - T[o + 1], pz = z - T[o + 2], ux = T[o + 3], uy = T[o + 4], uz = T[o + 5], vx = T[o + 6], vy = T[o + 7], vz = T[o + 8], uv = T[o + 13];
    const d1 = ux * px + uy * py + uz * pz, d2 = vx * px + vy * py + vz * pz; let s = 0, t = 0;
    if (d1 > 0 || d2 > 0) {
      const d3 = d1 - T[o + 12], d4 = d2 - uv, d5 = d1 - uv, d6 = d2 - T[o + 14];
      if (d3 >= 0 && d4 <= d3) s = 1;
      else {
        const vc = d1 * d4 - d3 * d2;
        if (vc <= 0 && d1 >= 0 && d3 <= 0) s = d1 / (d1 - d3);
        else if (d6 >= 0 && d5 <= d6) t = 1;
        else {
          const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) t = d2 / (d2 - d6);
          else { const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 >= d3 && d5 >= d6) { t = (d4 - d3) / (d4 - d3 + (d5 - d6)); s = 1 - t; } else { const e = 1 / (va + vb + vc); s = vb * e; t = vc * e; } }
        }
      }
    }
    const ex = px - s * ux - t * vx, ey = py - s * uy - t * vy, ez = pz - s * uz - t * vz, e = ex * ex + ey * ey + ez * ez;
    if (e < WV[0]) { WV[0] = e; WV[1] = i; WV[2] = ex; WV[3] = ey; WV[4] = ez; }
  }
  /* how far a point is from a box, squared; nothing inside it */
  function boxed(B              , k        , x        , y        , z        )         {
    const o = k * 6, a = x < B[o] ? B[o] - x : x > B[o + 3] ? x - B[o + 3] : 0, b = y < B[o + 1] ? B[o + 1] - y : y > B[o + 4] ? y - B[o + 4] : 0, c = z < B[o + 2] ? B[o + 2] - z : z > B[o + 5] ? z - B[o + 5] : 0; return a * a + b * b + c * c;
  }
  /* -> how far (x, y, z) is from it, less than nothing inside; the way out there in WN */
  function flatGap(F      , x        , y        , z        )         {
    const B = F.B, N = F.N, T = F.T, P = F.P, at = F.at; let sp = 1; STACK[0] = 0; FAR[0] = 0; WV[0] = Infinity; onOne(T, F.last, x, y, z);
    while (sp) {
      if (FAR[--sp] >= WV[0]) continue; const k = STACK[sp], a = N[k * 2], b = N[k * 2 + 1];
      if (a < 0) { for (let i = -1 - a, e = i + b; i < e; i++) if (i !== F.last) onOne(T, i, x, y, z); continue; }
      const p = boxed(B, a, x, y, z), q = boxed(B, b, x, y, z), near = p <= q;   // the nearer half last in, so first out
      STACK[sp] = near ? b : a; FAR[sp++] = near ? q : p; STACK[sp] = near ? a : b; FAR[sp++] = near ? p : q;
    }
    const i = F.last = WV[1], d = sqrt(WV[0]); let ins = false;
    for (let k = 0; k + 1 < at.length && !ins; k++) { ins = true; for (let j = at[k] * 4, e = at[k + 1] * 4; j < e; j += 4) if (!(P[j] * x + P[j + 1] * y + P[j + 2] * z < P[j + 3])) { ins = false; break; } }
    if (ins || d < 1e-6) { const o = i * 15 + 9; WN[0] = T[o]; WN[1] = T[o + 1]; WN[2] = T[o + 2]; } else { WN[0] = WV[2] / d; WN[1] = WV[3] / d; WN[2] = WV[4] / d; }
    return ins ? -d : d;
  }
  function gap(H      , x        , y        , z        )         {
    const c = H.c;
    if (H.k === 3) {
      const M = H.M, qx = M[0] * x + M[1] * y + M[2] * z + c[0], qy = M[3] * x + M[4] * y + M[5] * z + c[1], qz = M[6] * x + M[7] * y + M[8] * z + c[2]; let n                    = WN, d = 0;
      if (H.flat) d = flatGap(H.flat, qx, qy, qz); else { const N = H.near(H.t, [qx, qy, qz]); n = N.n; d = N.d; }
      GN[0] = M[0] * n[0] + M[3] * n[1] + M[6] * n[2]; GN[1] = M[1] * n[0] + M[4] * n[1] + M[7] * n[2]; GN[2] = M[2] * n[0] + M[5] * n[1] + M[8] * n[2];
      stats.asked++;
      return d;
    }
    let dx = x - c[0], dy = y - c[1], dz = z - c[2];
    if (H.k === 2) { const u = H.u, s = dx * u[0] + dy * u[1] + dz * u[2]; dx -= u[0] * s; dy -= u[1] * s; dz -= u[2] * s; }
    const l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-9; GN[0] = dx / l; GN[1] = dy / l; GN[2] = dz / l;
    return H.k ? l - H.r : 1;
  }
  /* the hand moved: what it holds, in its axes again */
  function heldIn(H      , R              , o              )       {
    const A = H.A;
    if (H.k === 3) {
      for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) H.M[i * 3 + j] = A[i * 3] * R[j] + A[i * 3 + 1] * R[3 + j] + A[i * 3 + 2] * R[6 + j]; H.c[i] = A[i * 3] * o[0] + A[i * 3 + 1] * o[1] + A[i * 3 + 2] * o[2] + H.b[i]; }
    } else for (let j = 0; j < 3; j++) { H.c[j] = -(R[j] * o[0] + R[3 + j] * o[1] + R[6 + j] * o[2]); H.u[j] = R[j] * H.a[0] + R[3 + j] * H.a[1] + R[6 + j] * H.a[2]; }
  }

  /* ---- the least-squares fit of a palm and its placed fingertips ----

     Every wish is a row: how far off it is (e), how much that matters (w), how it changes with the digit's own joints (RJ, up to five) and with the palm's
     place (RP: a move t and a turn w, in the palm's axes). The sum of w e e is made least by Gauss and Newton's rounds. A digit's joints touch no other
     digit's rows, so the normal equations are an arrow: each digit's joints are put in terms of the palm's six, the six are solved for, and the joints
     found from them. */
                              
                                                                                                                                                                                                                                                                                                                 
  const KS          = [0, 1, 2, 3, 4].map(chainOf), HP = new Float64Array(36), GP = new Float64Array(6), RJ = new Float64Array(5), RP = new Float64Array(6), PS = new Float64Array(6);
  const HI = [0, 1, 2, 3, 4].map(() => ({ H: new Float64Array(25), g: new Float64Array(5), P: new Float64Array(30) }));
  let COST = 0; const HIDES = .35, SEES = 25;   // the back of his hand turned to his eye: from where it counts (the cosine; 1 is square on), and how much (EST, by eye)
  /* one row, into the digit's block W (n joints; none: the palm's alone) and the palm's */
  function row(W     , n        , e        , w        )       {
    COST += w * e * e;
    for (let i = 0; i < 6; i++) { const b = w * RP[i]; if (!b) continue; GP[i] += b * e; for (let j = 0; j < 6; j++) HP[i * 6 + j] += b * RP[j]; }
    if (!W) return;
    const H = W.H, g = W.g, P = W.P;
    for (let k = 0; k < n; k++) { const a = w * RJ[k]; if (!a) continue; g[k] += a * e; for (let l = 0; l <= k; l++) H[k * 5 + l] += a * RJ[l]; for (let j = 0; j < 6; j++) P[k * 6 + j] += a * RP[j]; }
  }
  /* how freely each joint leaves its way of standing (rad); where a fingertip's pad looks, from straight down toward its end; what a pressed fingertip gives
     (m, EST: a pulp some 3 mm on its bone at 10 N, less in a glove) */
  const SJ = [.16, .55, .55, .40], ST = [.36, .30, .24, .42, .48], PADT = 24 * DEG, SQUASH = .0011;
  function chol(A              , n        , w        )       {   // A (n x n in rows of w) = L L^T, in place
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i * w + j]; for (let k = 0; k < j; k++) s -= A[i * w + k] * A[j * w + k]; A[i * w + j] = i === j ? sqrt(max(s, 1e-12)) : s / A[j * w + j]; }
  }
  /* how a digit's rounded end stands on a face (its way out m, the hand's axes): from the face to the middle of the end, into SP. The end is half an egg with
     axes e, a, b along the bone, across it and through it; its farthest point the way v is (e e vx, a a vy, b b vz) / h, h = |(e vx, a vy, b vz)| */
  const SP = new Float64Array(3);
  function standOff(d       , K       , m                   )       {
    const X = K.X, Z = K.Z, Y = K.Y, n = d.n - 1, vx = -(m[0] * X[6] + m[1] * X[7] + m[2] * X[8]), vy = -(m[0] * Y[0] + m[1] * Y[1] + m[2] * Y[2]), vz = -(m[0] * Z[6] + m[1] * Z[7] + m[2] * Z[8]);
    const a = d.a[n], b = vz < 0 ? d.bp[n] : d.bd[n], e = d.re, h = sqrt(e * e * vx * vx + a * a * vy * vy + b * b * vz * vz) || 1e-9, k = -(1 - SQUASH / h) / h, sx = e * e * vx * k, sy = a * a * vy * k, sz = b * b * vz * k;
    for (let i = 0; i < 3; i++) SP[i] = sx * X[6 + i] + sy * Y[i] + sz * Z[6 + i];
  }
  /* what a joint k of a digit does to a point of it (x, y, z), into MV: the joint's axis across the way from it to the point */
  const MV = new Float64Array(3);
  function moved(K       , k        , f        , x        , y        , z        )       {
    const O = K.o, U = K.U, rx = x - O[f * 3], ry = y - O[f * 3 + 1], rz = z - O[f * 3 + 2], a = U[k * 3], b = U[k * 3 + 1], c = U[k * 3 + 2];
    MV[0] = b * rz - c * ry; MV[1] = c * rx - a * rz; MV[2] = a * ry - b * rx;
  }
  const SEG      = { a: [0, 0, 0], b: [0, 0, 1], r: 0 }, NQ = new Float64Array(3), M3 = new Float64Array(9), PALMAT       = [[.088, .020, -.0165], [.087, -.018, -.0165], [.060, .002, -.0150], [.042, -.024, -.0225], [.040, .022, -.0290]];
  /* One round for the palm F (R, o: its turn and place in the grip's axes) and the digits with places T, their pull w: -> how far the worst fingertip was from
     its place (m) */
  function round(F     , T                , damp        , w        )         {
    const R = F.R, o = F.o, J = F.J, N = F.Rn, C = F.C, U = F.H; let worst = 0;
    HP.fill(0); GP.fill(0); COST = 0;
    if (U.k) heldIn(U, R, o);
    for (let i = 0; i < 5; i++) if (T[i]) chain(i, J, KS[i]);
    /* the palm turned as he was told: the turn v from there to here, its axis times its angle a. A small turn w more, about the palm's own axes, changes v not
       by w but by w + v x w / 2 + c v x (v x w), c = 1 / a a - (1 + cos a) / (2 a sin a): at a radian and a half off, by as much again across it as along it */
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M3[i * 3 + j] = N[i] * R[j] + N[3 + i] * R[3 + j] + N[6 + i] * R[6 + j];
    { const x = (M3[7] - M3[5]) / 2, y = (M3[2] - M3[6]) / 2, z = (M3[3] - M3[1]) / 2, s = sqrt(x * x + y * y + z * z), a = Math.atan2(s, (M3[0] + M3[4] + M3[8] - 1) / 2), k = s > 1e-9 ? a / s : 1, v = [x * k, y * k, z * k], c = a < .02 ? 1 / 12 : 1 / (a * a) - (1 + cos(a)) / (2 * a * max(s, .05));
      for (let i = 0; i < 3; i++) { const u = (i + 1) % 3, r = (i + 2) % 3; RP.fill(0); for (let j = 0; j < 3; j++) RP[3 + j] = c * v[i] * v[j]; RP[3 + i] += 1 - c * a * a; RP[3 + u] -= v[r] / 2; RP[3 + r] += v[u] / 2; row(null, 0, v[i], 1 / (F.so * F.so)); } }
    /* and what it holds where a hand standing so has it (c, going by -t - w x c) */
    { const c0 = -(R[0] * o[0] + R[3] * o[1] + R[6] * o[2]), c1 = -(R[1] * o[0] + R[4] * o[1] + R[7] * o[2]), c2 = -(R[2] * o[0] + R[5] * o[1] + R[8] * o[2]), q = 1 / (F.sp * F.sp);
      RP.fill(0); RP[0] = -1; RP[4] = -c2; RP[5] = c1; row(null, 0, c0 - C[0], q); RP.fill(0); RP[1] = -1; RP[3] = c2; RP[5] = -c0; row(null, 0, c1 - C[1], q); RP.fill(0); RP[2] = -1; RP[3] = -c1; RP[4] = c0; row(null, 0, c2 - C[2], q); }
    /* and no faster round what he holds than a man shifts his palm on it: how far it has turned and moved since the last picture (was) */
    if (F.slow) {
      const A = F.was.R, b = F.was.o, d0 = o[0] - b[0], d1 = o[1] - b[1], d2 = o[2] - b[2], t = (j        , k        ) => A[j] * R[k] + A[3 + j] * R[3 + k] + A[6 + j] * R[6 + k], v = [(t(2, 1) - t(1, 2)) / 2, (t(0, 2) - t(2, 0)) / 2, (t(1, 0) - t(0, 1)) / 2];
      for (let i = 0; i < 3; i++) { RP.fill(0); RP[3 + i] = 1; row(null, 0, v[i], F.slow); RP.fill(0); RP[i] = 1; row(null, 0, R[i] * d0 + R[3 + i] * d1 + R[6 + i] * d2, 100 * F.slow); }
    }
    /* his wrist bent no further than it goes with ease: the forearm's way back in the palm's axes (x, y, z) goes by itself across the turn; bent down
       atan2(-z, -x), aside asin y */
    if (F.g) {
      const g = F.g, x = R[0] * g[0] + R[3] * g[1] + R[6] * g[2], y = R[1] * g[0] + R[4] * g[1] + R[7] * g[2], z = R[2] * g[0] + R[5] * g[1] + R[8] * g[2], b0 = Math.atan2(-z, -x), b1 = Math.asin(clamp(y, -1, 1)), h = max(.05, x * x + z * z), c = sqrt(h);
      const e0 = b0 > WRIST_EASE[0] ? b0 - WRIST_EASE[0] : b0 < -WRIST_EASE[1] ? b0 + WRIST_EASE[1] : 0, e1 = b1 > WRIST_EASE[3] ? b1 - WRIST_EASE[3] : b1 < -WRIST_EASE[2] ? b1 + WRIST_EASE[2] : 0;
      if (e0) { RP.fill(0); RP[3] = -x * y / h; RP[4] = 1; RP[5] = -y * z / h; row(null, 0, e0, 60); }
      if (e1) { RP.fill(0); RP[3] = z / c; RP[5] = -x / c; row(null, 0, e1, 60); }
    }
    /* and the back of his hand not square to his eye, where it would hide what he holds: how far it is turned that way (z; the eye's way in the palm's axes goes as the forearm's) */
    if (F.v) { const v = F.v, x = R[0] * v[0] + R[3] * v[1] + R[6] * v[2], y = R[1] * v[0] + R[4] * v[1] + R[7] * v[2], e = R[2] * v[0] + R[5] * v[1] + R[8] * v[2] - HIDES; if (e > 0) { RP.fill(0); RP[3] = -y; RP[4] = x; row(null, 0, e, SEES); } }
    /* the first two fingers side by side: the line between their places across the hand, not along it (v that line in the palm's axes; it goes by v x w) */
    if (T[0] && T[1]) {
      const a = T[0].c, b = T[1].c, x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2], l = sqrt(x * x + y * y + z * z);
      if (l > .006) { const v0 = (R[0] * x + R[3] * y + R[6] * z) / l, v1 = (R[1] * x + R[4] * y + R[7] * z) / l, v2 = (R[2] * x + R[5] * y + R[8] * z) / l; RP.fill(0); RP[4] = -v2; RP[5] = v1; row(null, 0, v0, 12); RP.fill(0); RP[3] = -v1; RP[4] = v0; row(null, 0, v2, 12); }
    }
    /* its palm outside what it holds (n the way out of the thing there: the gap goes by n . (t + w x p)) */
    if (U.k === 3) for (const p of PALMAT) { const e = gap(U, p[0], p[1], p[2]); if (e < 0) { RP[0] = GN[0]; RP[1] = GN[1]; RP[2] = GN[2]; RP[3] = p[1] * GN[2] - p[2] * GN[1]; RP[4] = p[2] * GN[0] - p[0] * GN[2]; RP[5] = p[0] * GN[1] - p[1] * GN[0]; row(null, 0, e, 2e5); } }
    for (let i = 0; i < 5; i++) {
      const t = T[i]; if (!t) continue;
      const d = D[i], K = KS[i], n = K.n, W = HI[i], H = W.H, g = W.g, P = W.P, q0 = JAT[i], fr = FROM[i < 4 ? 0 : 1], O = K.o, X = K.X, Z = K.Z;
      H.fill(0); g.fill(0); P.fill(0);
      const cx = t.c[0] - o[0], cy = t.c[1] - o[1], cz = t.c[2] - o[2], m0 = R[0] * t.m[0] + R[3] * t.m[1] + R[6] * t.m[2], m1 = R[1] * t.m[0] + R[4] * t.m[1] + R[7] * t.m[2], m2 = R[2] * t.m[0] + R[5] * t.m[1] + R[8] * t.m[2], m = [m0, m1, m2];
      standOff(d, K, m);
      /* its end where it stands on its place (l): each joint turns the end about its axis, and the palm carries it by t + w x l */
      const l = [R[0] * cx + R[3] * cy + R[6] * cz + SP[0], R[1] * cx + R[4] * cy + R[7] * cz + SP[1], R[2] * cx + R[5] * cy + R[8] * cz + SP[2]], e = [O[9] - l[0], O[10] - l[1], O[11] - l[2]];
      worst = max(worst, sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]));
      const A           = []; for (let k = 0; k < n; k++) { moved(K, k, fr[k], O[9], O[10], O[11]); A.push(MV[0], MV[1], MV[2]); }
      for (let r = 0; r < 3; r++) { const u = (r + 1) % 3, v = (r + 2) % 3; for (let k = 0; k < n; k++) RJ[k] = A[k * 3 + r]; RP.fill(0); RP[r] = 1; RP[3 + u] = l[v]; RP[3 + v] = -l[u]; row(W, n, e[r], w); }
      /* its pad to the face, as far as it goes; and the bone behind the pad standing off the face, not through it */
      const cp = cos(PADT), sp = sin(PADT), q = [sp * X[6] - cp * Z[6], sp * X[7] - cp * Z[7], sp * X[8] - cp * Z[8]];
      for (let k = 0; k < n; k++) { const a = K.U[k * 3], b = K.U[k * 3 + 1], c = K.U[k * 3 + 2]; A[k * 3] = b * q[2] - c * q[1]; A[k * 3 + 1] = c * q[0] - a * q[2]; A[k * 3 + 2] = a * q[1] - b * q[0]; }
      for (let r = 0; r < 3; r++) { const u = (r + 1) % 3, v = (r + 2) % 3; for (let k = 0; k < n; k++) RJ[k] = A[k * 3 + r]; RP.fill(0); RP[3 + u] = -m[v]; RP[3 + v] = m[u]; row(W, n, q[r] + m[r], 3); }
      const lie = X[6] * m0 + X[7] * m1 + X[8] * m2 + .05;
      if (lie > 0) { for (let k = 0; k < n; k++) { const a = K.U[k * 3], b = K.U[k * 3 + 1], c = K.U[k * 3 + 2]; RJ[k] = (b * X[8] - c * X[7]) * m0 + (c * X[6] - a * X[8]) * m1 + (a * X[7] - b * X[6]) * m2; } RP.fill(0); RP[3] = X[7] * m2 - X[8] * m1; RP[4] = X[8] * m0 - X[6] * m2; RP[5] = X[6] * m1 - X[7] * m0; row(W, n, lie, 60); }
      /* the rest of it outside the thing: its middle joint, its middle bone half way, its last joint */
      if (U.k === 3) for (let j = 0; j < 3; j++) {
        const b = j < 2 ? 1 : 2, h = j === 1 ? .5 : 0, x = O[b * 3] + X[b * 3] * d.L[b] * h, y = O[b * 3 + 1] + X[b * 3 + 1] * d.L[b] * h, z = O[b * 3 + 2] + X[b * 3 + 2] * d.L[b] * h, e = gap(U, x, y, z) - d.r * .9;
        if (e < 0) { const a = GN[0], f = GN[1], c = GN[2]; for (let k = 0; k < n; k++) { RJ[k] = 0; if (fr[k] < b || h && fr[k] === b) { moved(K, k, fr[k], x, y, z); RJ[k] = a * MV[0] + f * MV[1] + c * MV[2]; } } RP[0] = a; RP[1] = f; RP[2] = c; RP[3] = y * c - z * f; RP[4] = z * a - x * c; RP[5] = x * f - y * a; row(W, n, e, 2e5); }
      }
      /* (a thumb laid over the fingers: its knuckle, its last joint and the middle of its last bone off them) */
      if (i === 4 && F.bars) for (let b = 1; b < 4; b++) {
        const h = b === 3 ? .5 : 0, k0 = b === 3 ? 2 : b, x = O[k0 * 3] + X[k0 * 3] * WR(d) * h, y = O[k0 * 3 + 1] + X[k0 * 3 + 1] * WR(d) * h, z = O[k0 * 3 + 2] + X[k0 * 3 + 2] * WR(d) * h; let e = 1;
        for (const c of F.bars) { const g = barGap(c, x, y, z) - d.r * .9; if (g < e) { e = g; NQ.set(GN); } }
        if (e < 0) { for (let k = 0; k < n; k++) { RJ[k] = 0; if (fr[k] < k0 || h && fr[k] === k0) { moved(K, k, fr[k], x, y, z); RJ[k] = NQ[0] * MV[0] + NQ[1] * MV[1] + NQ[2] * MV[2]; } } RP.fill(0); row(W, n, e, 2e5); }
      }
      /* and out of the finger beside it, taken as it stands: its middle joint and its end off the other's last two bones */
      if (i < 4) for (const j of [i - 1, i + 1]) {
        if (j < 0 || j > 3 || !T[j]) continue; const Q = KS[j].o, need = (d.r + D[j].r) * .9;
        for (let b = 1; b < 3; b++) {
          const x = O[b * 3 + 3 * (b - 1)], y = O[b * 3 + 3 * (b - 1) + 1], z = O[b * 3 + 3 * (b - 1) + 2], at = b === 1 ? 1 : 3; let e = 1;
          for (let s = 1; s < 3; s++) { SEG.a = [Q[s * 3], Q[s * 3 + 1], Q[s * 3 + 2]]; SEG.b = [Q[s * 3 + 3], Q[s * 3 + 4], Q[s * 3 + 5]]; SEG.r = need; const g = barGap(SEG, x, y, z); if (g < e) { e = g; NQ.set(GN); } }
          if (e < 0) { for (let k = 0; k < n; k++) { RJ[k] = 0; if (fr[k] < at) { moved(K, k, fr[k], x, y, z); RJ[k] = NQ[0] * MV[0] + NQ[1] * MV[1] + NQ[2] * MV[2]; } } RP.fill(0); row(W, n, e, 2e5); }
        }
      }
      /* its joints as he stands them, the last two thirds of the middle one's bend (the thumb rolled as far as it is brought down), and none past its limits */
      const S0 = i < 4 ? SJ : ST; RP.fill(0);
      for (let k = 0; k < n; k++) {
        const v = J[q0 + k], L = LIM[q0 + k], u = 1 / (S0[k] * S0[k]), over = v < L[0] + .03 ? v - L[0] - .03 : v > L[1] - .03 ? v - L[1] + .03 : 0;
        H[k * 6] += u + damp + (over ? 400 : 0); g[k] += u * (v - F.J0[q0 + k]) + 400 * over; COST += u * (v - F.J0[q0 + k]) ** 2;
      }
      RJ.fill(0); if (i < 4) { RJ[3] = 1; RJ[2] = -2 / 3; row(W, n, J[q0 + 3] - J[q0 + 2] * 2 / 3, 40); } else { RJ[2] = 1; RJ[1] = -.55; row(W, n, J[q0 + 2] - 46 * DEG - .55 * J[q0 + 1], 30); }
      /* its joints put in terms of the palm's six */
      chol(H, n, 5);
      for (let k = 0; k < n; k++) { for (let l = 0; l < k; l++) { const h = H[k * 5 + l]; g[k] -= h * g[l]; for (let j = 0; j < 6; j++) P[k * 6 + j] -= h * P[l * 6 + j]; } const h = 1 / H[k * 6]; g[k] *= h; for (let j = 0; j < 6; j++) P[k * 6 + j] *= h; }
      for (let a = 0; a < 6; a++) for (let k = 0; k < n; k++) { const b = P[k * 6 + a]; GP[a] -= b * g[k]; for (let j = 0; j < 6; j++) HP[a * 6 + j] -= b * P[k * 6 + j]; }
    }
    if (F.fix) PS.fill(0);
    else {
      for (let i = 0; i < 6; i++) HP[i * 7] += i < 3 ? 1e3 * damp : damp;
      chol(HP, 6, 6);
      for (let i = 0; i < 6; i++) { let s = -GP[i]; for (let k = 0; k < i; k++) s -= HP[i * 6 + k] * PS[k]; PS[i] = s / HP[i * 7]; }
      for (let i = 5; i >= 0; i--) { let s = PS[i]; for (let k = i + 1; k < 6; k++) s -= HP[k * 6 + i] * PS[k]; PS[i] = s / HP[i * 7]; }
    }
    /* no more than 4 cm, half a radian of the palm and .6 of a joint a round */
    const far = min(1, .04 / max(sqrt(PS[0] ** 2 + PS[1] ** 2 + PS[2] ** 2), 1e-9), .5 / max(sqrt(PS[3] ** 2 + PS[4] ** 2 + PS[5] ** 2), 1e-9)); for (let i = 0; i < 6; i++) PS[i] *= far;
    F.d.fill(0); let most = 0;
    for (let i = 0; i < 5; i++) {
      if (!T[i]) continue; const n = KS[i].n, W = HI[i], x = [0, 0, 0, 0, 0], q0 = JAT[i];
      for (let k = n - 1; k >= 0; k--) { let s = -W.g[k]; for (let j = 0; j < 6; j++) s -= W.P[k * 6 + j] * PS[j]; for (let l = k + 1; l < n; l++) s -= W.H[l * 5 + k] * x[l]; x[k] = s / W.H[k * 6]; }
      for (let k = 0; k < n; k++) { const v = clamp(J[q0 + k] + clamp(x[k], -.6, .6), LIM[q0 + k][0], LIM[q0 + k][1]) - J[q0 + k]; F.d[q0 + k] = v; most = max(most, abs(v)); }
    }
    F.m.set(PS); F.cost = COST; F.step = sqrt(PS[0] ** 2 + PS[1] ** 2 + PS[2] ** 2) + .1 * sqrt(PS[3] ** 2 + PS[4] ** 2 + PS[5] ** 2) + .02 * most;
    return worst;
  }
  /* the round's step taken */
  function take(F     )       {
    const R = F.R, o = F.o, m = F.m; for (let k = 0; k < JN; k++) F.J[k] += F.d[k];
    for (let i = 0; i < 3; i++) o[i] += R[i * 3] * m[0] + R[i * 3 + 1] * m[1] + R[i * 3 + 2] * m[2];
    turnBy(R, m[3], m[4], m[5]);
  }
  /* Rounds until it stands still, at most n. A step that leaves the whole worse off than it was is taken back, and a shorter one tried: the more the digits are
     asked for something at odds with how he was told to hold his hand, the more a full step overshoots, and it would swing from side to side for ever
     (Levenberg and Marquardt's way: the damping eight times as much after a step taken back, a third after a good one) */
  function settle(F     , T                , w        , n        )         {
    let err = 0, worse = 0, c0 = Infinity, step = 0; const R = F.R.slice(), o = F.o.slice(), J = F.J.slice();
    for (let it = 0; it < n; it++) {
      stats.rounds++; const e = round(F, T, F.lam, w);
      if (F.cost > c0 * (1 + 1e-7) + 1e-9) { F.R.set(R); F.o.set(o); F.J.set(J); F.lam = min(F.lam * 8, 3e4); worse++; if (dbg) dbg('back', e, F); if (it === n - 1) return err; stats.rounds++; round(F, T, F.lam, w); }
      else { err = e; c0 = F.cost; if (it) F.lam = max(F.lam / 3, F.fix ? 30 : .1); R.set(F.R); o.set(F.o); J.set(F.J); if (dbg) dbg(it, e, F); }
      step = F.step; if (step < 6e-5 || it === n - 1) return err;
      take(F);
    }
    return err;
  }
  /* R turned on by a small turn w about its own axes, and kept square */
  function turnBy(R              , wx        , wy        , wz        )       {
    const a = sqrt(wx * wx + wy * wy + wz * wz); if (a < 1e-12) return;
    const s = sin(a / 2) / a; const x = wx * s, y = wy * s, z = wz * s, w = cos(a / 2), M = M9;
    M[0] = 1 - 2 * (y * y + z * z); M[1] = 2 * (x * y - w * z); M[2] = 2 * (x * z + w * y); M[3] = 2 * (x * y + w * z); M[4] = 1 - 2 * (x * x + z * z); M[5] = 2 * (y * z - w * x); M[6] = 2 * (x * z - w * y); M[7] = 2 * (y * z + w * x); M[8] = 1 - 2 * (x * x + y * y);
    for (let i = 0; i < 3; i++) { const p = R[i * 3], q = R[i * 3 + 1], r = R[i * 3 + 2]; for (let j = 0; j < 3; j++) R[i * 3 + j] = p * M[j] + q * M[3 + j] + r * M[6 + j]; }
    let l = sqrt(R[0] * R[0] + R[3] * R[3] + R[6] * R[6]); R[0] /= l; R[3] /= l; R[6] /= l;
    let k = R[0] * R[1] + R[3] * R[4] + R[6] * R[7]; R[1] -= k * R[0]; R[4] -= k * R[3]; R[7] -= k * R[6];
    l = sqrt(R[1] * R[1] + R[4] * R[4] + R[7] * R[7]); R[1] /= l; R[4] /= l; R[7] /= l;
    R[2] = R[3] * R[7] - R[6] * R[4]; R[5] = R[6] * R[1] - R[0] * R[7]; R[8] = R[0] * R[4] - R[3] * R[1];
  }

  /* ---- a finger with no place of its own closes until it meets something ---- */
  /* where each bone is felt: how far along it, and how thick its pad is there (a little less: the glove gives) */
  const FEEL                 = D.map(d => [0, 1, 2].map(b => (b < 2 ? [[.40, .0032], [.88, .0011]] : [[.35, .0016], [1, .0011]]).map(([f, g]) => { const s = b < 2 ? d.J[b] + f * d.L[b] : f < 1 ? d.J[2] + f * d.L[2] : d.sc, k = clamp((s + .02) / DS, 0, d.n - 1) | 0; return [b < 2 ? f * d.L[b] : s - d.J[2], d.bp[k] - g, d.a[k] - g]; })));
  /* The digit's bones turned from J toward to. how 0, together: as one of them meets what is there it and those before it stop, and those beyond go on (a finger
     at rest against a thing). 1, its first bone alone, until it lies on the thing; 2, then the next, then the last: so all three lie on it (a hand closed
     hard round a handle). No step is longer than the gaps allow: a point's gap changes no faster than the point moves. */
                                         
  /* where each of a digit's six points was when it was last asked about, and its gap there. A gap changes no faster than its point moves, so one that is still too far off
     to shorten the step is not asked again (wiped when the thing or the palm has moved: ask6) */
  const LAST = [0, 1, 2, 3, 4].map(() => new Float64Array(24)), NONE6 = new Float64Array(24), ask6 = ()       => { for (const L of LAST) for (let i = 0; i < 6; i++) L[i * 4 + 3] = -1e9; };
  function closeOn(i        , J              , to                   , H      , bars              , how        )       {
    const K = KS[i], q = JAT[i], n = i < 4 ? 4 : 5, fr = FROM[i < 4 ? 0 : 1], O = K.o, W = H.t ? LAST[i] : NONE6.fill(-1e9), dir = [0, 0, 0, 0, 0], T = [0, 0, 0, 0, 0]; let from = how === 2 ? 1 : 0;
    for (let k = 0; k < n; k++) T[k] = to[q + k];
    const own = (k        ) => k === n - 1 ? 2 : k === n - 2 ? 1 : 0;   // the bone each joint is the first to turn
    /* (what stops a finger's first bone early is broad there: the next does not hook round nothing) */
    const hook = () => { if (i < 4) { T[2] = min(T[2], max(20 * DEG, J[q + 1] + 72 * DEG)); T[3] = min(T[3], T[2] * 2 / 3); } };
    if (how === 2) hook();
    for (; from < 3; from++) {
      let any = 0; for (let k = 0; k < n; k++) { const b = own(k); dir[k] = (how ? b === from : b >= from) ? T[k] - J[q + k] : 0; any += abs(dir[k]); }
      let left = any < 1e-4 ? 0 : 1, hit = -1;
      for (let it = 0; it < 24 && left > 1e-4; it++) {
        chain(i, J, K); let step = left; hit = -1;
        for (let b = how === 1 ? 0 : 2; b >= from; b--) for (let e = 0; e < 2; e++) {
          const s = FEEL[i][b][e], x = O[b * 3] + K.X[b * 3] * s[0], y = O[b * 3 + 1] + K.X[b * 3 + 1] * s[0], z = O[b * 3 + 2] + K.X[b * 3 + 2] * s[0];
          let vx = 0, vy = 0, vz = 0; for (let k = 0; k < n; k++) if (dir[k] && fr[k] <= b) { moved(K, k, fr[k], x, y, z); vx += MV[0] * dir[k]; vy += MV[1] * dir[k]; vz += MV[2] * dir[k]; }
          const v = sqrt(vx * vx + vy * vy + vz * vz); if (v < 1e-9) continue;
          const meet = (g        ) => { const into = -(vx * GN[0] + vy * GN[1] + vz * GN[2]); if (g < 2.5e-4) { if (into > .02 * v) { if (b > hit) hit = b; } else step = min(step, .003 / v); } else step = min(step, g / max(into, v * clamp(g * 80, .3, 1))); };
          if (H.k) {
            const o = (b * 2 + e) * 4, dx = x - W[o], dy = y - W[o + 1], dz = z - W[o + 2], low = W[o + 3] - sqrt(dx * dx + dy * dy + dz * dz) - 1e-12 - s[1];
            if (!(low >= 2.5e-4 && low >= step * v)) { const g = gap(H, x, y, z); W[o] = x; W[o + 1] = y; W[o + 2] = z; W[o + 3] = g; meet(g - s[1]); }
          }
          if (bars && (b || i === 4)) for (const c of bars) meet(barGap(c, x, y, z) - s[2] + .0008);
        }
        if (hit >= 0) break;
        for (let k = 0; k < n; k++) J[q + k] += dir[k] * step;
        left -= step;
      }
      if (how === 1) return;
      if (how === 2) { if (from === 1 && i < 4) T[3] = min(T[3], max(12 * DEG, J[q + 2] * .8)); continue; }   // (one long tendon bends the last two)
      if (hit < 0) return;
      if (hit === 0) hook();
      from = hit;
    }
  }
  /* A thumb over closed fingers (a fist, a hand round something thin): its pad laid on the back of one of the first two, where it comes to most easily:
     each of a few places tried, the easiest kept */
  const OVER                                     = [[0, 1, .55, 0], [0, 2, .4, 0], [1, 1, .55, 0], [1, 2, .4, 0]];
  function over(F     , J0              , kept     )         {
    const R = F.R, o = F.o, J = F.J, bars        = [], T                 = [null, null, null, null, null], from = J0.slice(TA, TA + 5), Ks = [0, 1].map(i => chain(i, J, chainOf()));
    for (let i = 0; i < 2; i++) for (let b = 0; b < 3; b++) { const O = Ks[i].o; bars.push({ a: [O[b * 3], O[b * 3 + 1], O[b * 3 + 2]], b: [O[b * 3 + 3], O[b * 3 + 4], O[b * 3 + 5]], r: D[i].r * .97 }); }
    const G      = { R: R.slice(), o: o.slice(), J, Rn: R.slice(), C: F.C, so: .002, sp: 2e-5, J0, g: null, v: null, was: null, slow: 0, cost: 0, H: F.H, step: 0, bars, lam: .1, d: F.d, m: F.m }; let best = 1e18, which = 0;
    const warm = kept && kept.ov != null && kept.ov >= 0, L = warm ? [OVER[kept.ov]] : OVER; if (warm) from.set(kept.shut.subarray(TA, TA + 5));
    G.C = [0, 1, 2].map(j => -(R[j] * o[0] + R[3 + j] * o[1] + R[6 + j] * o[2]));
    for (const Q of L) {
      const [i, b, at, lean] = Q;
      const K = Ks[i], L = D[i].L[b], m = unit([0, 1, 2].map(e => K.Z[b * 3 + e] * cos(lean) + K.Y[e] * sin(lean))), p = [0, 1, 2].map(e => K.o[b * 3 + e] + K.X[b * 3 + e] * L * at + m[e] * D[i].r * .97);
      const g = (v    )     => [0, 1, 2].map(e => R[e * 3] * v[0] + R[e * 3 + 1] * v[1] + R[e * 3 + 2] * v[2]);
      T[4] = { c: add(g(p), [o[0], o[1], o[2]]), m: g(m) }; J.set(from, TA);
      let err = 0; for (let it = warm ? 4 : 0; it < 7; it++) { stats.rounds++; err = round(G, T, it < 3 ? 1 : .1, 3e4 * 4 ** min(it, 3)); take(G); }
      if (dbg) dbg('over ' + i + ' ' + b + ' ' + at, err, G);
      const v = G.cost; if (v < best) { best = v; which = OVER.indexOf(Q); TRY.set(J.subarray(TA, TA + 5)); }
    }
    J.set(TRY, TA); return which;
  }
  /* the thumb stood so (degrees): the least gap from any of its bones to what is there */
  const TRY = new Float64Array(5), TQ = new Float64Array(5), TJ = new Float64Array(JN);
  function clear(i        , a          , H      , bars       )         {
    for (let k = 0; k < 5; k++) TJ[TA + k] = TQ[k] = a[k] * DEG;
    const K = chain(i, TJ, KS[i]); let g = 1;
    for (let b = 0; b < 3; b++) for (const s of FEEL[i][b]) { const x = K.o[b * 3] + K.X[b * 3] * s[0], y = K.o[b * 3 + 1] + K.X[b * 3 + 1] * s[0], z = K.o[b * 3 + 2] + K.X[b * 3 + 2] * s[0]; g = min(g, gap(H, x, y, z) - s[1]); for (const c of bars) g = min(g, barGap(c, x, y, z) - s[2]); }
    return g;
  }
  function barGap(c     , x        , y        , z        )         {
    const ux = c.b[0] - c.a[0], uy = c.b[1] - c.a[1], uz = c.b[2] - c.a[2], px = x - c.a[0], py = y - c.a[1], pz = z - c.a[2], t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1);
    const dx = px - ux * t, dy = py - uy * t, dz = pz - uz * t, l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-9; GN[0] = dx / l; GN[1] = dy / l; GN[2] = dz / l; return l - c.r;
  }

  /* ---- the whole hand ---- */
  let dbg      = null;
  const stats      = { solves: 0, rounds: 0, asked: 0, worst: 0, ms: 0, most: 0, hands: 0, drawn: 0, tris: 0, calls: 0 };
  /* the palm's own flesh, where it can be met: some thirty points of the glove itself, spread over the palm's side of the hand (each the farthest from
     those before it), as the palm's cupping carries them; they give 2 mm */
  const PADS = new Map              ();
  function* padding(cup        )                              {
    const G = glove(), J = new Float64Array(JN), L       = [], out       = []; J[CUP] = cup; const B = bones(J, null, new Float32Array(NB * 12));
    for (let i = 0; i < G.n0; i++) {
      if (!(i & 511)) yield; if (G.nor[i * 3 + 2] > -.25 || G.pos[i * 3] < .012) continue;
      let w = 0; for (let k = 0; k < 4; k++) if (G.bone[i * 4 + k] === PALM || G.bone[i * 4 + k] === MR || G.bone[i * 4 + k] === ML) w += G.share[i * 4 + k]; if (w <= 110) continue;
      const p = [0, 0, 0], x = G.pos[i * 3], y = G.pos[i * 3 + 1], z = G.pos[i * 3 + 2];
      for (let k = 0; k < 4; k++) { const v = G.share[i * 4 + k] / 255, o = G.bone[i * 4 + k] * 12; if (v) for (let r = 0; r < 3; r++) p[r] += v * (B[o + r * 4] * x + B[o + r * 4 + 1] * y + B[o + r * 4 + 2] * z + B[o + r * 4 + 3]); }
      L.push(p);
    }
    const d = L.map(() => 1e9); let k = 0;
    for (let n = 0; n < 30 && L.length; n++) { if (!(n & 7)) yield; const p = L[k]; out.push([p[0], p[1], p[2] + .002]); let b = -1; for (let i = 0; i < L.length; i++) { const q = L[i]; d[i] = min(d[i], sqrt((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2)); if (b < 0 || d[i] > d[b]) b = i; } k = b; }
    PADS.set(cup, out); return out;
  }
  const pads = (cup        )       => PADS.get(cup) || through(padding(cup)), LOW = new Float64Array(32);
  /* the palm's flesh against a finger curled right in */
  const PALMS        = [{ a: [.024, -.0175, -.0090], b: [.066, -.0285, -.0100], r: .0115 }, { a: [.030, .016, -.0120], b: [.055, .032, -.0200], r: .0125 }, { a: [.050, .004, -.0040], b: [.070, .008, -.0050], r: .0110 }];
  /* ---- his wrist and his elbow ---- */
  /* A hand turned as he was told may ask more of the wrist than a wrist has. The elbow gives first: it swings about the line from his shoulder to his
     wrist (raised, or tucked in), and of the places it can be he keeps the one that bends the wrist least; what is still past the wrist's ease turns the
     hand itself. Down 52 degrees toward the palm, 46 back, 16 to the thumb's side, 30 to the little finger's (EST, some three quarters of a wrist's most:
     Ryu and others 1991 have a man's everyday work done in 40, 40 and 40 across) */
  const WRIST_EASE = [52 * DEG, 46 * DEG, 16 * DEG, 30 * DEG], SWING = [-50 * DEG, 62 * DEG];
  /* the forearm's way back from the wrist g (the palm's axes): how far bent down (+) and to the little finger's side (+) */
  const bendOf = (g                   )           => [Math.atan2(-g[2], -g[0]), Math.asin(clamp(g[1], -1, 1))];
  const wristCost = (g                   )         => { const b = bendOf(g), d = b[0] + 8 * DEG, s = b[1] - 4 * DEG, x = d / WRIST_EASE[d > 0 ? 0 : 1], y = s / (s > 0 ? WRIST_EASE[3] : WRIST_EASE[2]); return x * x + y * y; };
  /* the elbow for a wrist at w (world) under a palm with axes X, Y, Z (world): { e, s, g (the forearm's way back, in the palm's axes), phi }. arm.still: how much it is worth to him to keep
     it where it is told (.3 for a free arm; a man with a gun up keeps his elbows down, and lets his wrists bend). last: how it was swung a picture ago. It does
     not leave that for another way that is only a little easier; and near, with the fingertips on a thing, it only goes on from there a little at a time: an elbow that was
     tucked in one picture and raised the next would leave the palm behind it, bent double */
  function elbowFor(arm     , w    , X    , Y    , Z    , side        , phi0               , last                = null, near = false)      {
    let A = typeof arm === 'function' ? arm(w) : arm; if (!A) return null;
    const e0     = A.e || A, s            = A.s || null, own = (e    )     => { const q = unit(sub(e, w)); return [dot(q, X), dot(q, Y), dot(q, Z)]; };
    if (!s) return { e: e0, g: own(e0), phi: 0 };
    const u = unit(sub(w, s)), k = dot(sub(e0, s), u), c = add(s, sc(u, k)), h = sub(e0, c), r = len(h); if (r < .01) return { e: e0, s, g: own(e0), phi: 0 };
    /* (raised outward, away from his body: a right arm's one way round its line, a left arm's the other. Told by which of the two went up instead, it changed about for an arm that hung) */
    const q0 = sc(h, 1 / r), q1 = sc(cross(u, q0), side);
    const at = (p        )     => add(c, add(sc(q0, r * cos(p)), sc(q1, r * sin(p))));
    let best = 0, bc = 1e9;
    if (phi0 != null) best = phi0;
    else {
      const N = 8, cost = (p        ) => wristCost(own(at(p))) + (A.still || .30) * (p / (50 * DEG)) ** 2 + (last == null ? 0 : min(1, ((p - last) / .6) ** 2)); let C           = [];
      if (near && last != null) {
        const h = .06, m = clamp(last, SWING[0] + h, SWING[1] - h), a = cost(m - h), b = cost(m), d = cost(m + h), q = a - 2 * b + d; best = m + h * (q > 1e-9 ? clamp((a - d) / (2 * q), -1, 1) : a < d ? -1 : 1);
        const e = at(best); return { e, s, g: own(e), phi: best };
      }
      for (let i = 0; i <= N; i++) { const p = SWING[0] + (SWING[1] - SWING[0]) * i / N, v = cost(p); C.push(v); if (v < bc) { bc = v; best = i; } }
      const i = clamp(best, 1, N - 1), a = C[i - 1], b = C[i], d = C[i + 1], q = a - 2 * b + d, off = q > 1e-9 ? clamp((a - d) / (2 * q), -1, 1) : best - i;
      best = SWING[0] + (SWING[1] - SWING[0]) * (i + off) / N;
    }
    const e = at(best); return { e, s, g: own(e), phi: best };
  }
  /* what is past a wrist's ease taken out of the way the palm stands (R, the grip's axes; g the forearm's way back in the palm's) */
  function easeWrist(R              , g    )          {
    const b = bendOf(g), d = clamp(b[0], -WRIST_EASE[1], WRIST_EASE[0]), s = clamp(b[1], -WRIST_EASE[2], WRIST_EASE[3]);
    if (d === b[0] && s === b[1]) return false;
    const to = [-cos(d) * cos(s), sin(s), -sin(d) * cos(s)], Q = new Float64Array(9), M = R.slice(); minTurn(to, g, Q);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = M[i * 3] * Q[j] + M[i * 3 + 1] * Q[3 + j] + M[i * 3 + 2] * Q[6 + j];
    return true;
  }

  function solve(P     , keep      )      {
    stats.solves++;
    const side = P.side < 0 ? -1 : 1, f = unit(P.f), n0 = sub(P.n, sc(f, dot(P.n, f))), n = unit(len(n0) > 1e-6 ? n0 : abs(f[2]) < .9 ? cross(f, [0, 0, 1]) : [1, 0, 0]), y = side > 0 ? cross(n, f) : cross(f, n), z = sc(n, -1);
    const at = (w    )     => { const q = sub(w, P.p); return [dot(q, f), dot(q, y), dot(q, z)]; }, way = (w    )     => [dot(w, f), dot(w, y), dot(w, z)];
    const grip = STAND[P.grip] ? P.grip : 'slack', close = clamp(P.close == null ? 1 : P.close, 0, 1), r = P.r > 0 ? P.r : 0;
    const J0 = STAND[grip], H = heldOf(), T = P.T || P.t, S = root.CinderSim && root.CinderSim.Simulation, SO = S && S.solidsModel;
    if (P.t && SO && SO.nearestIn && T && T.R) {
      H.k = 3; H.t = P.t; H.near = SO.nearestIn; H.flat = P.t.geo && P.t.geo.kind === 'poly' && P.t.geo.pieces ? flatOf(P.t.geo) : null; const R = T.R, dx = P.p[0] - T.px, dy = P.p[1] - T.py, dz = P.p[2] - T.pz;
      for (let i = 0; i < 3; i++) { const c = (v    ) => R[i] * v[0] + R[3 + i] * v[1] + R[6 + i] * v[2]; H.A[i * 3] = c(f); H.A[i * 3 + 1] = c(y); H.A[i * 3 + 2] = c(z); H.b[i] = R[i] * dx + R[3 + i] * dy + R[6 + i] * dz; }
    } else if (r && grip === 'wrap') { H.k = P.axis ? 2 : 1; H.r = r; if (P.axis) { const a = way(unit(P.axis)); H.a[0] = a[0]; H.a[1] = a[1]; H.a[2] = a[2]; } }
    const tips                 = [4, 0, 1, 2, 3].map(() => null); let placed = 0;
    if (P.tips) for (let k = 0; k < 5; k++) { const q = P.tips[k]; if (!q) continue; tips[k === 0 ? 4 : k - 1] = { c: at(q.p), m: unit(way(q.n)) }; placed++; }
    const inWorld = (v                   , i        , k        )     => [f[0] * v[i] + y[0] * v[i + k] + z[0] * v[i + 2 * k], f[1] * v[i] + y[1] * v[i + k] + z[1] * v[i + 2 * k], f[2] * v[i] + y[2] * v[i + k] + z[2] * v[i + 2 * k]];
    /* two ends that would lie in one another are set apart, each by no more than 2.2 mm */
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const a = tips[i], b = tips[j]; if (!a || !b) continue; const ra = D[i].r, rb = D[j].r, v = sub(add(b.c, sc(b.m, rb)), add(a.c, sc(a.m, ra))), l = len(v), over = (ra + rb) * .95 - l; if (over <= 0 || l < 1e-6) continue;
      const k = min(over / 2, .0022) / l; for (const [q, g] of [[a, -k], [b, k]]                   ) { const u = sub(v, sc(q.m, dot(v, q.m))); q.c = add(q.c, sc(u, g)); }
    }
    /* the palm as he was told it: turned so a handle lies across it as handles do, from under the fore finger to the heel by the little one */
    const C = HOLD[grip].slice(), Rn = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), ax = P.axis && grip === 'wrap' ? way(unit(P.axis)) : null;
    const across = () => {   // the least turn more that lays the handle so
      if (!ax) return;
      let a = [0, 1, 2].map(j => Rn[j] * ax[0] + Rn[3 + j] * ax[1] + Rn[6 + j] * ax[2]); if (a[1] < 0) a = sc(a, -1);
      const b = clamp(Math.atan2(a[0], a[1]), 12 * DEG, 34 * DEG), Q = new Float64Array(9), M = Rn.slice(); minTurn([sin(b), cos(b), 0], a, Q);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) Rn[i * 3 + j] = M[i * 3] * Q[j] + M[i * 3 + 1] * Q[3 + j] + M[i * 3 + 2] * Q[6 + j];
    };
    if (grip === 'wrap') { C[2] = -.0165 - r; C[0] = .083 - .22 * min(r, .045); across(); }
    /* and turned no further from his forearm than his wrist goes with ease */
    let arm      = null;
    const wristAt = (R              , o                   ) => add(P.p, inWorld(o, 0, 1)), elbow = (R              , o                   , phi               ) => elbowFor(P.there || P.arm, wristAt(R, o), inWorld(R, 0, 3), inWorld(R, 1, 3), inWorld(R, 2, 3), side, phi, keep && keep.phi != null ? keep.phi : null, !!placed);
    if (P.arm && !(placed && grip !== 'wrap')) for (let it = 0; it < 4; it++) {
      const o = [0, 1, 2].map(i => -(Rn[i * 3] * C[0] + Rn[i * 3 + 1] * C[1] + Rn[i * 3 + 2] * C[2]));
      arm = elbow(Rn, o, null); if (!arm || grip === 'palm' || !easeWrist(Rn, arm.g)) break; across();
    }
    const F      = { R: Rn.slice(), o: new Float64Array(3), J: J0.slice(), Rn, C, so: grip === 'wrap' ? .08 : .45, sp: grip === 'wrap' ? .006 : .04, J0, g: null, v: null, was: null, slow: 0, cost: 0, H, step: 0, bars: null, lam: .1, d: new Float64Array(JN), m: new Float64Array(6) };
    if (P.eye) F.v = way(unit(sub(P.eye, P.p)));
    const seat = () => { for (let i = 0; i < 3; i++) F.o[i] = -(F.R[i * 3] * C[0] + F.R[i * 3 + 1] * C[1] + F.R[i * 3 + 2] * C[2]); };
    seat();
    if (H.k && (grip === 'wrap' || grip === 'palm') && !placed) {
      /* laid on what it holds: moved along the way it faces until its flesh meets it */
      /* (LOW: how near each point of it can be by now. A gap closes no faster than the point moves, so after the first look most need not be asked again) */
      const L = pads(J0[CUP]); let k0 = 0, g = 1; LOW.fill(-1);
      const ask = (k        ) => { if (LOW[k] >= g) return; const p = L[k], v = LOW[k] = gap(H, p[0], p[1], p[2]); if (v < g) { g = v; k0 = k; } };
      for (let it = 0; it < 7; it++) { heldIn(H, F.R, F.o); g = 1; ask(k0); for (let k = 0; k < L.length; k++) ask(k); if (abs(g) < 2e-4) break; const go = clamp(g, -.02, .02); C[2] += go; for (let k = 0; k < L.length; k++) LOW[k] -= abs(go) + 1e-12; seat(); }
    }
    let err = 0, swapped = false; const swap = () => { const q = tips[0]; tips[0] = tips[1]; tips[1] = q; swapped = !swapped; };
    if (placed) {
      const lean = () => { if (!P.arm) return; const a = elbow(F.R, F.o, null); if (a) { const g = a.g, R = F.R; F.g = [0, 1, 2].map(i => R[i * 3] * g[0] + R[i * 3 + 1] * g[1] + R[i * 3 + 2] * g[2]); } };
      if (keep && keep.R) {
        F.R.set(keep.R); F.o.set(keep.o); F.J.set(keep.J); F.J0 = keep.J0; F.C = keep.C; lean();
        if (keep.swap) swap(); F.lam = keep.lam; F.was = keep; F.slow = keep.slow || 0; err = settle(F, tips, 4e6, 3); F.slow = 0;
      } else {
        /* a hand can come at the same places from more than one side, turned about the line from the thumb to the fingers: each way is begun, the fingertips
           drawn to their places gently at first and four times as hard every other round, and the easiest of them is finished */
        const th = tips[4], fg = tips.slice(0, 4).filter(Boolean)         , a     = th && fg.length ? unit(sub(sc(fg.reduce((q, t) => add(q, t.c), [0, 0, 0]      ), 1 / fg.length), th.c)) : [0, 1, 0];
        const L        = [], B2        = [];
        if (!th || !fg.length) L.push({ R: Rn.slice(), J: J0, C, v: 0 });
        else for (const S0 of grip === 'wrap' ? [J0] : [J0, STAND.flat]) {
          const B = between(S0), b0 = [0, 1, 2].map(i => Rn[i * 3] * B.a[0] + Rn[i * 3 + 1] * B.a[1] + Rn[i * 3 + 2] * B.a[2]), Q = new Float64Array(9); minTurn(b0, a, Q);
          for (const w of [0, 45, -45, 90, -90]) {
            const R = new Float64Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = Q[i * 3] * Rn[j] + Q[i * 3 + 1] * Rn[3 + j] + Q[i * 3 + 2] * Rn[6 + j];
            spin(R, a, w * DEG);
            /* how far that is from what he was told, and what it asks of his wrist */
            const c = (R[0] * Rn[0] + R[1] * Rn[1] + R[2] * Rn[2] + R[3] * Rn[3] + R[4] * Rn[4] + R[5] * Rn[5] + R[6] * Rn[6] + R[7] * Rn[7] + R[8] * Rn[8] - 1) / 2, t = Math.acos(clamp(c, -1, 1)); let v = (t / F.so) ** 2;
            if (P.arm) { const o = [0, 1, 2].map(i => -(R[i * 3] * B.at[0] + R[i * 3 + 1] * B.at[1] + R[i * 3 + 2] * B.at[2])), e = elbow(R, o, null); if (e) v += 3 * wristCost(e.g); }
            if (F.v) v += SEES * max(0, R[2] * F.v[0] + R[5] * F.v[1] + R[8] * F.v[2] - HIDES) ** 2;
            L.push({ R, J: S0, C: B.at, v });
          }
        }
        L.sort((p, q) => p.v - q.v);
        for (const W of L.slice(0, 3)) {
          /* (the fore finger takes the place nearer the thumb's side of a hand standing so) */
          if (tips[0] && tips[1]) { const y = (t     ) => W.R[1] * t.c[0] + W.R[4] * t.c[1] + W.R[7] * t.c[2]; if (y(tips[0]) < y(tips[1])) swap(); }
          F.R.set(W.R); F.J.set(W.J); F.J0 = W.J; F.C = W.C; for (let i = 0; i < 3; i++) F.o[i] = -(F.R[i * 3] * W.C[0] + F.R[i * 3 + 1] * W.C[1] + F.R[i * 3 + 2] * W.C[2]);
          for (let it = 0; it < 8; it++) { if (!(it & 1)) lean(); stats.rounds++; err = round(F, tips, 4 / (1 + it), 1e3 * 2 ** it); take(F); }
          if (dbg) dbg('way ' + W.v.toFixed(1) + (W.J === STAND.flat ? ' flat' : ' bent'), err, F);
          B2.push({ cost: F.cost, R: F.R.slice(), o: F.o.slice(), J: F.J.slice(), J0: W.J, C: W.C, swapped });
        }
        /* the two that stand easiest so far are drawn right home, and the easier of them finished */
        B2.sort((p, q) => p.cost - q.cost); let best      = null;
        const go = (b     ) => { F.R.set(b.R); F.o.set(b.o); F.J.set(b.J); F.J0 = b.J0; F.C = b.C; F.lam = .1; if (swapped !== b.swapped) swap(); };
        for (const b of B2.slice(0, B2.length > 1 && B2[1].cost < 3 * B2[0].cost ? 2 : 1)) {
          go(b); for (let it = 0; it < 4; it++) { if (!(it & 1)) lean(); stats.rounds++; err = round(F, tips, .1, 2.5e5 * 2 ** it); take(F); if (dbg) dbg(it, err, F); }
          lean(); b.err = settle(F, tips, 4e6, 4); b.cost = F.cost; b.R = F.R.slice(); b.o = F.o.slice(); b.J = F.J.slice(); if (!best || b.cost < best.cost) best = b;
        }
        go(best); lean(); err = settle(F, tips, 4e6, 14);
      }
      stats.worst = err;
    }
    heldIn(H, F.R, F.o); ask6();
    const J = F.J, open = STAND.open, bars        = PALMS;
    J[CUP] = J0[CUP];
    /* (while the thing lies in the hand as it did, to a third of a millimetre, the hand is closed as it was) */
    const sig = new Float64Array(26); sig.set(F.R); sig.set(F.o, 9); if (H.k === 3) { sig.set(H.A, 12); sig.set(H.b, 21); } else sig[24] = r + H.k; sig[25] = placed;
    const same = !!(keep && keep.sig && keep.shut) && !P.tuck && sig.every((v, i) => abs(v - keep.sig[i]) < 3e-4);
    if (same) for (let i = 0; i < JN; i++) { const d = i >= TA ? 4 : i >> 2; if (i === CUP || !tips[d]) J[i] = keep.shut[i]; }
    /* the fingers with no place of their own: laid round what fills the hand, bone by bone (no finger's knuckle bent far from its neighbour's: their tendons
       are joined), or, beside a pinch, curled until they meet something */
    const round3 = grip === 'wrap' || grip === 'palm', free = same ? [] : [0, 1, 2, 3].filter(i => !tips[i]);
    for (const i of free) {
      const q = i * 4; if (!H.k) { for (let k = 0; k < 4; k++) J[q + k] = J0[q + k]; continue; }
      /* (begun open, and no further open than it must be to begin outside the thing) */
      J[q] = J0[q]; let bk = -1, ba = 0; for (const a of grip === 'palm' ? [-14, -20] : [-4, -12, -20]) { const g = clear(i, [J0[q] / DEG, a, 4, 3], H, []); if (g > bk + 1e-4) { bk = g; ba = a; } if (g > 0) break; }
      J[q + 1] = ba * DEG; J[q + 2] = 4 * DEG; J[q + 3] = 3 * DEG; closeOn(i, J, J0, H, bars, round3 ? 1 : 0);
    }
    if (H.k && round3) {
      for (let r = 0; r < 2; r++) for (const i of free) for (const j of [i - 1, i + 1]) if (free.includes(j)) J[i * 4 + 1] = min(J[i * 4 + 1], max(J[j * 4 + 1], 0) + 26 * DEG);
      for (const i of free) closeOn(i, J, J0, H, bars, 2);
    }
    if (!tips[4] && !same) {
      const L        = [], from = grip === 'wrap' ? [[40, 46, 58, -4, 0], [52, 46, 58, -4, 0], [64, 46, 58, -4, 0], [76, 46, 58, -4, 0]] : [[46, -8, 40, 0, 2]];
      if (H.k && round3) {
        for (let i = 0; i < 2; i++) { const K = chain(i, J, KS[i]), d = D[i], p = (k        )     => [K.o[k * 3], K.o[k * 3 + 1], K.o[k * 3 + 2]]; for (let b = 0; b < 3; b++) L.push({ a: p(b), b: p(b + 1), r: d.r * .92 }); }
        /* it comes round from outside: as far out from the forefinger as it must be to start clear */
        let bg = -1; for (const a of from) { const g = clear(4, a, H, L); if (g > bg + 1e-4) { bg = g; TRY.set(TQ); } if (g > .0015) break; }
        J.set(TRY, TA);
        closeOn(4, J, J0, H, L, 0);
      } else for (let k = 0; k < 5; k++) J[TA + k] = J0[TA + k];
    }
    let ov = same ? keep.ov : -1;
    if (!tips[4] && !same && grip === 'wrap' && r && r < .024) ov = over(F, J0, keep);
    /* a second small thing kept in the heel of the hand: the last two fingers round it */
    if (P.tuck && P.tuck.p && P.tuck.r > 0) {
      const g = at(P.tuck.p), q = heldOf(), R = F.R, d = sub(g, [F.o[0], F.o[1], F.o[2]]); q.k = 1; q.r = P.tuck.r; for (let j = 0; j < 3; j++) q.c[j] = R[j] * d[0] + R[3 + j] * d[1] + R[6 + j] * d[2];
      for (const i of [2, 3]) if (!tips[i]) { const b = i * 4; J[b] = STAND.wrap[b]; J[b + 1] = 10 * DEG; J[b + 2] = 6 * DEG; J[b + 3] = 4 * DEG; closeOn(i, J, STAND.wrap, q, bars, 1); closeOn(i, J, STAND.wrap, q, bars, 2); }
    }
    const shut = J.slice();
    /* a hand part closed: between the open one and this */
    if (close < 1 || grip === 'open') { const a = grip === 'open' ? STAND.half : J, k = close * close * (3 - 2 * close); for (let i = 0; i < JN; i++) J[i] = open[i] + (a[i] - open[i]) * k; }
    if (P.arm) arm = elbow(F.R, F.o, null);
    return { wrist: { p: wristAt(F.R, F.o), X: inWorld(F.R, 0, 3), Y: inWorld(F.R, 1, 3), Z: inWorld(F.R, 2, 3) }, joints: J, elbow: arm && arm.e, fore: arm && arm.g, swing: arm ? arm.phi : 0, err, cost: placed ? F.cost : 0, side, tips: placed ? tips : null, close, held: H, keep: { R: F.R, o: F.o, J: shut, J0: F.J0, C: F.C, swap: swapped, sig, shut, lam: F.lam, ov, phi: arm ? arm.phi : null } };
  }
  /* A made-up hold or two worked out piece by piece beforehand: what a browser runs for the first time it runs ten times slower, and the first thing he ever picked
     up would have cost him a picture (15 to 20 ms against 2) */
  function* warming()                             {
    yield* padding(STAND.wrap[CUP]); yield* padding(STAND.palm[CUP]);
    const tip = (x        , y        )      => ({ p: [x, y, 0], n: [0, y < 0 ? -1 : 1, 0] }), arm = (w    ) => ({ s: [w[0] - .45, w[1] + .1, w[2] + .25], e: [w[0] - .24, w[1] + .05, w[2] - .08] });
    const P      = { side: 1, p: [0, 0, 0], f: [1, 0, 0], n: [0, 0, -1], grip: 'pinch', close: 1, r: 0, axis: null, t: null, tips: [tip(0, .012), tip(-.005, -.012), tip(.012, -.012), null, null], arm };
    let keep      = { R: new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), o: new Float64Array([-.118, -.026, .066]), J: STAND.pinch.slice(), J0: STAND.pinch, C: HOLD.pinch, swap: false, lam: .1, ov: -1 };
    for (let i = 0; i < 30; i++) { yield; P.p = [i * 1e-3, 0, 0]; for (const q of P.tips) if (q) q.p[0] += 1e-3; keep = solve(P, keep).keep; }
    const Q      = { ...P, grip: 'wrap', tips: null, r: .034 }; for (let i = 0; i < 8; i++) { yield; Q.axis = i & 1 ? [0, 0, 1] : null; Q.r = i & 2 ? .013 : .034; solve(Q); }
    yield; solve(P); yield; solve(P);
  }
  /* R turned about the unit a (the axes R is told in) by t */
  function spin(R              , a    , t        )       {
    const c = cos(t), s = sin(t), M = R.slice();
    for (let j = 0; j < 3; j++) { const v = [M[j], M[3 + j], M[6 + j]], x = cross(a, v), k = dot(a, v) * (1 - c); for (let i = 0; i < 3; i++) R[i * 3 + j] = v[i] * c + x[i] * s + a[i] * k; }
  }
  /* the least turn that takes the unit a to the unit b, into R */
  function minTurn(a    , b    , R              )       {
    const v = cross(a, b), c = dot(a, b), k = 1 / max(1e-6, 1 + c);
    R[0] = c + k * v[0] * v[0]; R[1] = k * v[0] * v[1] - v[2]; R[2] = k * v[0] * v[2] + v[1]; R[3] = k * v[0] * v[1] + v[2]; R[4] = c + k * v[1] * v[1]; R[5] = k * v[1] * v[2] - v[0]; R[6] = k * v[0] * v[2] - v[1]; R[7] = k * v[1] * v[2] + v[0]; R[8] = c + k * v[2] * v[2];
  }

  /* ==== from one way of standing to the next ============================================================================ */
  /* solve() says where the hand should stand now. When that changes at a stroke (he lets go, takes a corner, another finger is given a place) the hand is not
     there yet: what is drawn is where it should be and an error e over, the rest of where it was, and the error dies away as a hand's own quiet move ends,
     without passing its mark,
         e'' = -2 w e' - w^2 e          so from a standing start  e = e0 (1 + w t) exp(-w t),   fastest at t = 1 / w, e0 w / 2.718 a second
     begun at the speed the hand was drawn going, so neither its place nor its speed jumps. With w = 28 a finger that has a radian to go does nine tenths of it
     in 0.14 s and turns at 10 rad a second at its fastest (a man's fingers shut on a ball he catches in 0.1 to 0.2 s, EST); none is let past 20.
       Within one hold the answer goes on as the thing turns in his fingers or his arm turns round it, now evenly, now by a small jump (a knuckle that comes
     against an edge). Told only where it should be, a hand that follows so would trail by 2 / w of a second; so it is told how fast that goes, too, judged over
     the last twentieth of a second: V. An even move is followed with no lag, and a jump is passed on over some tenth of a second.
       All of this is in the grip's own axes, which go with his arm: a hand that is swung about does not trail behind itself.
       And his fingertips stay where they are on the thing whatever his palm is doing: with the palm where it is drawn, the fingers that have places are put on
     them again (the fit's own rounds with the palm held still), as soon as they have come there */
  /* GOING TO A CORNER, an edge or two faces, his hand makes the hold on the way. A hand that only opened would come with the hollow of its palm to a place it is to have between
     its fingertips, some 10 cm further out: through the thing, and back again when he has it. So while the battle sends it there (grips.ts goal) his palm stands as it will
     when he has it, and only his fingers are open: thumb and fingertips WIDER further apart each way along the line between them, until half way, and closed by nine tenths,
     when the battle's hand takes hold (Jeannerod 1984: a reaching hand is widest at 60 to 70 hundredths of its time, a few centimetres wider than the thing, and closes as it
     comes; these reaches are quick ones, a quarter to half a second, and his fingers need the longer half of it). It is one hold before and after, so nothing changes at the touch.
       And when he lets such a thing go the hand opens where it is. The middle of its grip was between the fingertips and is the palm's hollow now; the hand comes forward
     by that much only as it goes home, over HOME */
  const WIDER = .018, HOME = [.1, .7];   // m, asked of each side: it gives 2 to 3 cm between them (EST); s
  function coming(P     , who     , now        )      {
    if (P.grip !== 'open') return P;
    const G = who && who.ownHands, X = G && (P.side < 0 ? G.L : G.R), g = P.goal || X && X.goal, H = g && g.H, t = g && g.t; if (!H || !H.con || !H.at || !t || !t.R || H.kind === 'palm' || !STAND[H.kind]) return P;
    const T = poseOf(t), R = T.R, out = (v    )     => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
    /* (the thing as it will lie in his hand: carried to it, so the hold is worked out once and stays) */
    const x = g.T > 0 ? clamp((now - g.t0) / g.T, 0, 1) : 1, at = out(H.at), m = [0, 1, 2].map(i => P.p[i] - at[i]), tips        = [null, null, null, null, null];
    for (const c of H.con) if (c.d >= 0) { const q = out(c.p); tips[c.d] = { p: [m[0] + q[0], m[1] + q[1], m[2] + q[2]], n: out(c.n) }; }
    /* (and his wrist and elbow judged as they will be when he is there, not as they are at his side: d the way still to go) */
    const d     = [T.px - m[0], T.py - m[1], T.pz - m[2]], there = (w    )      => { const A = typeof P.arm === 'function' ? P.arm(add(w, d)) : P.arm; return A && { s: A.s && sub(A.s, d), e: sub(A.e || A, d) }; };
    return tips.some(Boolean) ? Object.assign({}, P, { grip: H.kind, close: 1, tips, r: 0, axis: null, t, T: { px: m[0], py: m[1], pz: m[2], R }, seen: T, way: x, there: P.arm ? there : null, eye: P.eye && sub(P.eye, d), gape: 1 - smooth(.5, .92, x) }) : P;
  }
  /* the joints of a hold (J, of the hand A as it was found) opened, k of the way: the digits that have places by one step of the fit for ends that far apart, the others toward an open
     hand's by as much as these are */
  function openUp(A     , J              , k        )       {
    const T                 = A.tips, th = T[4], fg = T.slice(0, 4).filter(Boolean)         , J0 = A.keep.J0; if (!th || !fg.length) return;
    const a = sc(unit(sub(sc(fg.reduce((q, t) => add(q, t.c), [0, 0, 0]      ), 1 / fg.length), th.c)), WIDER);
    const F      = { R: A.keep.R, o: new Float64Array(A.keep.o), J: J.slice(), Rn: A.keep.R, C: A.keep.C, so: 1, sp: 1, J0, g: null, v: null, was: null, slow: 0, cost: 0, H: A.held, step: 0, bars: null, lam: .1, d: new Float64Array(JN), m: new Float64Array(6), fix: true };
    stats.rounds++; round(F, T.map((t, i) => t && { c: i < 4 ? add(t.c, a) : sub(t.c, a), m: t.m }), 1e3, 4e6);   // (held back much, so that no joint goes far for a little of the way)
    for (let i = 0; i < JN; i++) if (i !== CUP) J[i] = clamp(J[i] + (T[i < CUP ? i >> 2 : 4] ? F.d[i] : (STAND.open[i] - J0[i]) * .3) * k, LIM[i][0], LIM[i][1]);
  }
  /* the digits that have places, put on them with the palm held where it is (S.M, S.o), from how they stand (J): the fit's own rounds, six at most, and none that leaves them worse
     off (a thumb at full stretch has two ways to miss its place, and would tremble between them). The damping is the same at every picture, for one carried over ends them in another
     place; and it is light, for with ten times as much they stop short, now in one of those ways and now in the other */
  function reachFor(A     , S     , J              )               {
    const F      = { R: S.M, o: new Float64Array(S.o), J: J.slice(), Rn: A.keep.R, C: A.keep.C, so: 1, sp: 1, J0: A.keep.J0, g: null, v: null, was: null, slow: 0, cost: 0, H: A.held, step: 0, bars: null, lam: 30, d: new Float64Array(JN), m: new Float64Array(6), fix: true };
    settle(F, A.tips, 4e6, 6); return F.J;
  }
  const W_J = 28, W_P = 24, FASTEST = 20, GOES = .05, SHIFT = 20;   // (SHIFT: a palm shifting round what he holds is held back by so much a radian and second: against a wrist past its ease, 60, it takes 20 / 60 of a second)
  const STATE = new WeakMap            (), NOBODY = {};
  /* The time for a hand d m off its place and going v m/s past it (hand, below): T is enough for each of the two pulls by itself, and they add up. The hardest the two pull together is
     brought down to what an arm does, 45 m/s2, in a few looks. (Cut off at 2.6 m/s and half a metre from his gun, a hand was asked for 85.) */
  function wayT(d          , v          , T        )         {
    for (let k = 0; k < 4 && T > 0; k++) {
      let m = 0;
      for (let i = 0; i <= 10; i++) { const x = i / 10, a = (-60 + (180 - 120 * x) * x) * x / T, b = (-36 + (96 - 60 * x) * x) * x; m = max(m, Math.hypot(d[0] * a + v[0] * b, d[1] * a + v[1] * b, d[2] * a + v[2] * b) / T); }
      if (m <= 45.5) break; T *= Math.pow(m / 45, .62);
    }
    return T;
  }
  /* e and its rate v, dt on */
  function die(e                                             , v     , a        , b        , w        , dt        )       {
    const k = Math.exp(-w * dt); for (let i = a; i < b; i++) { const t = (v[i] + w * e[i]) * dt; e[i] = (e[i] + t) * k; v[i] = (v[i] - w * t) * k; }
  }
  const mulT = (A                   , B                   )               => { const M = new Float64Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i * 3 + j] = A[i * 3] * B[j * 3] + A[i * 3 + 1] * B[j * 3 + 1] + A[i * 3 + 2] * B[j * 3 + 2]; return M; };   // A B^T
  const mul = (A                   , B                   )               => { const M = new Float64Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return M; };
  const Tmul = (A                   , B                   )               => { const M = new Float64Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i * 3 + j] = A[i] * B[j] + A[3 + i] * B[3 + j] + A[6 + i] * B[6 + j]; return M; };   // A^T B
  const to = (A                   , v                   )     => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
  const into = (A                   , v                   )     => [A[0] * v[0] + A[3] * v[1] + A[6] * v[2], A[1] * v[0] + A[4] * v[1] + A[7] * v[2], A[2] * v[0] + A[5] * v[1] + A[8] * v[2]];
  /* a turn as its axis times its angle, and back */
  function logOf(M                   )     {
    const x = (M[7] - M[5]) / 2, y = (M[2] - M[6]) / 2, z = (M[3] - M[1]) / 2, s = sqrt(x * x + y * y + z * z), c = (M[0] + M[4] + M[8] - 1) / 2;
    if (s < 1e-6) { if (c > 0) return [x, y, z]; const d = [M[0], M[4], M[8]], i = d[0] > d[1] ? d[0] > d[2] ? 0 : 2 : d[1] > d[2] ? 1 : 2, a = [0, 0, 0]; a[i] = Math.PI; return a; }
    const k = Math.atan2(s, c) / s; return [x * k, y * k, z * k];
  }
  function expOf(v                   )               {
    const a = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]), M = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]); if (a < 1e-9) return M;
    spin(M, [v[0] / a, v[1] / a, v[2] / a], a); return M;
  }
  /* A hand as it was drawn last: its palm in the world (p, R, going v, w) and in the grip's axes (o, M), its joints (J drawn; Q followed, before the fingertips
     are put on their places). In rows of three (the palm's place), three (its turn) and one a joint: u how fast each goes, V how fast the hold itself goes,
     e the error (kept between calls only to save making it) */
  const NE = 6 + JN;
  const still = ()      => ({ t: -1, key: '', what: null, src: null, free: true, keep: null, since: 0, phi: 0, tipped: false, hung: 0, hang: null, way: null, lost: 0, cost: 0, p: [0, 0, 0], P: [0, 0, 0], R: new Float64Array(9), v: [0, 0, 0], w: [0, 0, 0], G: new Float64Array(9), o: [0, 0, 0], M: new Float64Array(9),
    J: new Float64Array(JN), Q: new Float64Array(JN), at: [0, 0, 0], turn: new Float64Array(9), JT: new Float64Array(JN), u: new Float64Array(NE), V: new Float64Array(NE), e: new Float64Array(NE) });
  /* His hand as it is drawn at the moment now (s, the battle's clock as drawn): P the pose, who whose it is. -> { p, X, Y, Z (world), J, e (his elbow, world), g (the
     forearm's way back, in the palm's axes), err, P (the pose as it was drawn: a reach is its hold to come) } */
  function hand(P0     , who     , now        )      {
    const key0 = who || NOBODY; let L = STATE.get(key0); if (!L) STATE.set(key0, L = [still(), still()]);
    const P = coming(P0, who, now), S = L[P.side < 0 ? 0 : 1], T = P.tips, tipped = !!(T && T.some(Boolean)); let key = P.grip + (P.as || '') + (P.axis ? '/' : '-') + (P.t ? P.t.id != null ? P.t.id : P.t.kind : '') + '-'; if (T) for (let i = 0; i < 5; i++) key += T[i] ? '1' : '0';
    const dt = now - S.t, cut = S.t < 0 || !(dt >= 0) || dt > .25, free = !P.t || P.way != null, moved = !cut && free && P.src != null && P.src !== S.src, fresh = cut || key !== S.key || P.t !== S.what || moved; let anew = false;
    /* A hold is looked for again when its fingertips no longer come to their places, his arm having gone round it (some ten times a second at most); and on the way to a thing,
       up to three fifths of it, whenever it has grown harder by a quarter: the easiest way round it for a hand still at his side can have his wrist bent double by the time
       he is there */
    if (S.keep) S.keep.slow = P.t && P.way == null && dt > 0 ? SHIFT / dt : 0;
    let A = solve(P, fresh ? null : S.keep); S.lost = fresh || !(A.err > 1e-3) ? 0 : S.lost + dt;
    const lost = S.lost > .1, round = !fresh && P.way < .6 && A.cost > 1.25 * S.cost;
    if (lost || round) { const B = solve(P, null); S.lost = 0; if (lost && B.err < .5 * A.err || round && B.cost < .7 * A.cost) { A = B; anew = true; } }
    if (fresh || lost || round) S.cost = A.cost;
    const q = A.wrist, RT = new Float64Array([q.X[0], q.Y[0], q.Z[0], q.X[1], q.Y[1], q.Z[1], q.X[2], q.Y[2], q.Z[2]]), J = A.joints, o     = [A.keep.o[0], A.keep.o[1], A.keep.o[2]], M = A.keep.R, G = mulT(RT, M), wide = A.tips && P.gape || 0;
    if (cut || P.t) S.hang = null;
    /* WHAT MOVES HIS HAND IS ANOTHER THING THAN IT WAS (P.src, gl-world.ts handSrc): his own will, an act of the battle's, his gun, a magazine change on it. Where the one had left it and
       where the other begins are not always the same place: a lift cut short for his rifle's key has it at a crate, and the act that takes the rifle up begins at his side. It goes from
       where it was, and with the speed it had, by the way of least jerk from the one to the other, in the time an arm needs for it (hands.ts Tlim: 4.5 m/s, 45 m/s2). For d m off its
       place and going v m/s past it, x the share of the time T (Flash and Hogan 1985):
         d (1 - 10 x^3 + 15 x^4 - 6 x^5) + v T (x - 6 x^3 + 8 x^4 - 3 x^5),  alone the one is pulled hardest at 5.774 d / T^2, the other at 3.94 v / T (together: wayT)
       told in the world and added to its place: pl, where that is this picture. How fast the place goes by itself is known at the next (had, q: his hand's speed, and where the place was).
       A hand that comes onto his gun (within .15 m of its hold on it) is stopped by the gun, and brings no speed of its own; one just off it, and called back to it, does. And a hand
       that happens to be at its new place as it goes by (4 m/s, and it stood still there in one picture) goes on past it, and comes back.
       No hand of his is two arms' length from where it goes next (1.7 m): he has been put somewhere else, and it is there with him.
       free: nothing in his hand, though it may be on its way to something */
    let pl     = P.p;
    if (cut || !free) S.way = null;
    else if (dt > 0) {
      if (moved) {
        const q = add(P.p, to(G, o)), d = [0, 1, 2].map(i => S.p[i] + S.v[i] * dt - q[i]), far = Math.hypot(d[0], d[1], d[2]);
        const lands = far < .15 && (P.src === 'gun' || P.src === 'mag') && S.v[0] * d[0] + S.v[1] * d[1] + S.v[2] * d[2] <= 0, goes = !lands && Math.hypot(S.v[0], S.v[1], S.v[2]) > .5;
        S.way = far < 1.7 && (far > .045 || goes) ? { d, v: [0, 0, 0], t: -dt, T: max(1.875 * far / 4.5, Math.sqrt(5.774 * far / 45)), had: lands ? null : S.v.slice(), q: [P.p[0], P.p[1], P.p[2]] } : null;
      }
      const Y = S.way;
      if (Y) {
        Y.t += dt; if (Y.had && Y.t > 0) { for (let i = 0; i < 3; i++) Y.v[i] = Y.had[i] - (P.p[i] - Y.q[i]) / dt; Y.T = wayT(Y.d, Y.v, max(Y.T, 3.94 * Math.hypot(Y.v[0], Y.v[1], Y.v[2]) / 45)); Y.had = null; }
        const x = min(1, Y.t / Y.T), k = 1 - x * x * x * (10 - 15 * x + 6 * x * x), y = Y.T * x * (1 - x * x * (6 - 8 * x + 3 * x * x));
        if (x < 1) pl = [P.p[0] + Y.d[0] * k + Y.v[0] * y, P.p[1] + Y.d[1] * k + Y.v[1] * y, P.p[2] + Y.d[2] * k + Y.v[2] * y]; else S.way = null;
      }
    }
    if (wide) openUp(A, J, wide);
    if (cut) { S.p = q.p.slice(); S.R = RT; S.o = [o[0], o[1], o[2]]; S.M = M.slice(); S.J.set(J); S.Q.set(J); S.phi = A.swing; S.v = [0, 0, 0]; S.w = [0, 0, 0]; S.u.fill(0); S.V.fill(0); S.since = 9; }
    else if (dt > 0) {
      const e = S.e, u = S.u, V = S.V;
      if (fresh) {
        /* the hand carried on as his arm was carrying it, told in the new grip's axes. (The same mover's, with nothing in it, and only its fingers standing otherwise: its place has
           gone where it has gone this picture, and the hand with it) */
        const same = !moved && free && S.free && P.src != null && P.src === S.src && P.src !== 'gun' && P.src !== 'mag';
        const a = to(S.G, u), b = to(S.G, [u[3], u[4], u[5]]), g = [0, 1, 2].map(i => same ? S.p[i] - S.P[i] : S.p[i] + (S.v[i] - a[i]) * dt - pl[i]), h = mul(expOf([0, 1, 2].map(i => (S.w[i] - b[i]) * dt)), S.R), x = into(G, a), y = into(G, b);
        S.o = into(G, g); S.M = Tmul(G, h); for (let i = 0; i < 3; i++) { u[i] = x[i]; u[3 + i] = y[i]; } V.fill(0); S.since = 0;
        if (moved && S.way) { S.o = [o[0], o[1], o[2]]; u[0] = u[1] = u[2] = 0; S.hang = null; }   // (its way has it all)
        else if (S.tipped && !tipped && !P.t) { S.hang = [0, 1, 2].map(i => S.o[i] - o[i]); S.hung = 0; }
      }
      if (S.hang) { S.hung += dt; const k = 1 - smooth(HOME[0], HOME[1], S.hung); if (k > 0) for (let i = 0; i < 3; i++) o[i] += S.hang[i] * k; else S.hang = null; }
      if (anew) { V.fill(0); S.since = 0; }
      else if (!fresh) {
        const k = (1 - Math.exp(-dt / GOES)), r = logOf(mulT(M, S.turn)); S.since += dt;
        for (let i = 0; i < 3; i++) { V[i] += ((o[i] - S.at[i]) / dt - V[i]) * k; V[3 + i] += (r[i] / dt - V[3 + i]) * k; }
        for (let i = 0; i < JN; i++) V[6 + i] += ((J[i] - S.JT[i]) / dt - V[6 + i]) * k;
      }
      const r = logOf(mulT(S.M, M));
      for (let i = 0; i < 3; i++) { e[i] = S.o[i] - o[i] + V[i] * dt; e[3 + i] = r[i] + V[3 + i] * dt; }
      for (let i = 0; i < JN; i++) e[6 + i] = S.Q[i] - J[i] + V[6 + i] * dt;
      for (let i = 0; i < NE; i++) u[i] -= V[i];
      die(e, u, 0, 6, W_P, dt); die(e, u, 6, NE, W_J, dt);
      for (let i = 0; i < NE; i++) u[i] += V[i];
      S.o = [o[0] + e[0], o[1] + e[1], o[2] + e[2]]; S.M = mul(expOf([e[3], e[4], e[5]]), M);
      const most = FASTEST * dt; for (let i = 0; i < JN; i++) { const x = J[i] + e[6 + i] - S.Q[i], y = clamp(x, -most, most); S.Q[i] += y; if (x !== y) u[6 + i] = y / dt; }
      const p = add(pl, to(G, S.o)), R = mul(G, S.M), w = logOf(mulT(R, S.R)); for (let i = 0; i < 3; i++) { S.v[i] = (p[i] - S.p[i]) / dt; S.w[i] = w[i] / dt; } S.p = p; S.R = R;
      /* the fingertips on their places */
      let off = 0; for (let i = 0; i < NE; i++) off = max(off, abs(e[i]) * (i < 3 ? 10 : 1));
      const c = off > 1e-3 && A.tips ? smooth(.05, .20, S.since) * smooth(.7, 1, A.close) * (1 - wide) : 0; let N = S.Q;   // (a hand still closing is not there yet)
      if (c > 0) {
        /* begun from the hold's own joints, so that the same hold and the same way still to go always end alike: a finger that began from where it was last could stay in a second way
           of reaching its place until it snapped out of it. The digits with no places as they stand now, for the others are kept out of them */
        const put = (i        ) => i !== CUP && A.tips[i < CUP ? i >> 2 : 4], B = S.Q.slice(); for (let i = 0; i < JN; i++) if (put(i)) B[i] = A.keep.J[i];
        const H = reachFor(A, S, B); N = S.Q.slice(); for (let i = 0; i < JN; i++) if (put(i)) N[i] += (H[i] - S.Q[i]) * c;
      }
      for (let i = 0; i < JN; i++) S.J[i] += clamp(N[i] - S.J[i], -most, most);
      S.phi += clamp((A.swing - S.phi) * (1 - Math.exp(-10 * dt)), -5 * dt, 5 * dt);
    }
    for (let i = 0; i < 3; i++) S.P[i] = pl[i];
    S.t = now; S.key = key; S.what = P.t; S.free = free; S.src = P.src == null ? null : P.src; S.tipped = tipped; S.keep = A.keep; S.G = G; S.at = [o[0], o[1], o[2]]; S.turn = M.slice(); S.JT.set(J);
    const R = S.R, X = [R[0], R[3], R[6]], Y = [R[1], R[4], R[7]], Z = [R[2], R[5], R[8]], E = P.arm ? elbowFor(P.arm, S.p, X, Y, Z, A.side, S.phi) : null;
    return { p: S.p, X, Y, Z, J: S.J, e: E && E.e, s: E && E.s, g: E && E.g, err: A.err, A, P };
  }

  /* ==== on the page: the glove on the card ================================================================================ */
  /* One buffer of corners and one of triangles, sent once and mirrored by its axes for the other hand; each picture sends fifty-three bones of twelve numbers
     and the card does the rest: one call a hand, in the hands' own picture (gl-world.ts drawGL: its own near plane, over the world, in the world's light), just
     after the player's own gun (gl-guns.ts hands).

     WHAT STANDS BEFORE THE HAND. The hands' picture is drawn over the finished world with its depth wiped, and what he holds was drawn in the world: the fingers
     behind a bottle would show through it. So first the things by the hand are put into the hands' depth and nothing else, each by its own true surface
     (solids.ts geo), where it is drawn; the fingers behind them are then not drawn, and what is seen there is the thing.

     SHADE. A hand's own fingers keep the light off each other and off the palm, and that is most of what makes a hand look like one. Each corner of the glove
     is shaded by the round bars of the other digits, the palm and the thing: a bar of radius r at a distance l covers about r / l of what a face turned to it
     sees (the share a long cylinder takes: r cos b / l). The sun is let through where the line toward it passes the bars by, point by point. */
  const GL = root.CinderGL, I = GL && GL.internal, gl      = I && I.gl, C = I && I.core, page = !node && typeof document !== 'undefined' && !!gl && !!C && !!C.LIGHT_GLSL && !!GL.guns;
  const BARS = 18, OUT_OF = .07;   // three a digit, the palm's two, what he holds; m: how far off a bar is lost in the open sky
  const g3 = (v    ) => 'vec3(' + v.map(x => x.toFixed(6)).join(',') + ')';
  /* (Written out bar by bar and digit by digit, each with its own number: the browser's road to the card (Direct3D) reads a list by a number it finds out as it goes
     some ten times slower than by one written down: .22 ms a hand against .02 for the shade alone) */
  const each = (n        , f                       , by        ) => Array.from({ length: n }, (_, k) => f(k)).join(by);
  const VS = () => `#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aPos;          // the glove as modelled: m, from the wrist
layout(location=1)in vec4 aNor;          // its way out; w: 1 the sleeve's end
layout(location=2)in uvec4 aBone;        // the bones that carry it, the heaviest first
layout(location=3)in vec4 aShare;        // how much of it each has
uniform mat4 uM;                          // the palm's axes to the picture
uniform vec4 uAt[3];                      // the palm's axes to the world, a row an axis
uniform vec4 uBone[${NB * 3}];
uniform vec4 uCap[${BARS * 2}];                    // a bar from a (w: its radius) to b
uniform uvec2 uBy[25];                    // for each part of the hand: the bars near enough to shade it; those that may stand between it and the sun
/* his arm, in the palm's axes: where the sleeve comes out of its cuff; the way from there to his elbow; the way to the inside of the bend (w: how long the
   straight of his forearm is, the bend, the straight of his upper arm); then the bend's radius, how far it bends (rad), how far its rounding cuts the corner, a number of his own */
uniform vec4 uArm[4];
${C.LIGHT_GLSL}
out vec3 vO;out vec4 vNo;out vec4 vL;out vec3 vNl;out vec3 vE;out vec2 vDay;flat out int vPart;flat out uint vBars;
/* which digit and which of its three bones: digit * 4 + bone; the palm 20, the sleeve's end 24 */
int partOf(int b){if(b<${F0})return 20;if(b<${T0}){int k=(b-${F0})%${FN};return ((b-${F0})/${FN})*4+(k<4?0:k<8?1:2);}int k=b-${T0};return 16+(k<3?0:k<5?1:2);}
/* the share of the open sky the bar AB keeps from a face n at q */
float kept(vec3 q,vec3 n,vec4 A,vec3 B){
 vec3 ba=B-A.xyz,pa=q-A.xyz,d=ba*clamp(dot(pa,ba)/max(dot(ba,ba),1e-9),0.,1.)-pa;float l=max(length(d),A.w*.6),f=min(1.,l/${OUT_OF.toFixed(3)});
 return clamp(dot(n,d)/l*.85+.15,0.,1.)*min(1.,A.w/l)*(1.-f*f);
}
/* THE CLOTH: a tube about the line of his arm, its elbow an arc with a point put back on the outside. In the hollow of the bend it cannot go past the arc's own middle:
   there the two halves of the sleeve lie against each other. What is too long for the inside of the bend is folded: a fan of folds out of the crease and round to the
   elbow, and short ones across it; straight, it hangs in a few long soft ones; and it is gathered into the cuff. s: m along from the cuff; ph: round from the outside
   of the elbow; f: how high the folds stand there */
float ridge(float x){float c=.5+.5*cos(x);return c*sqrt(c)*2.-.85;}
vec3 cloth(float s,float ph,out float f){
 vec3 a=uArm[1].xyz,m=uArm[2].xyz;float l1=uArm[0].w,lb=uArm[1].w,l2=uArm[2].w,R=uArm[3].x,B=uArm[3].y,own=uArm[3].w,th=clamp(s-l1,0.,lb)/max(R,1e-4),ct=cos(th),st=sin(th);
 vec3 T=a*ct+m*st,N=a*st-m*ct,Q=cross(T,N),p=uArm[0].xyz+a*min(s,l1)+(a*st+m*(1.-ct))*R+T*max(s-l1-lb,0.);
 float sE=l1+lb*.5,L=l1+lb+l2,e=s-sE,o=cos(ph),bend=smoothstep(.3,1.9,B),r=mix(.0285,.0395,sqrt(clamp((s-.001)/.017,0.,1.)));r=mix(r,.0385,smoothstep(.022,.060,s));
 r=mix(r,.0430,smoothstep(.05,max(sE,.09),s));r=mix(r,.0485,smoothstep(-.02,.13,e));r=mix(r,.0545,smoothstep(.10,.30,e));
 r+=uArm[3].z*exp(-e*e/.0018)*max(o,0.)*max(o,0.);
 vec2 q=vec2(e,(3.14159-abs(ph))*.044);float d=length(q),w=atan(q.y,q.x+1e-6),g=ph<0.?1.7:0.;
 f=.0042*bend*smoothstep(.004,.030,d)*(1.-smoothstep(.055,.125,d))*ridge(9.*w+g+own)+.0030*bend*exp(-d*d/.0022)*ridge(e*340.+g);
 f+=(1.-.55*bend)*smoothstep(.02,.07,s)*(.0019*ridge(2.*ph+27.*s+own*3.)+.0011*sin(3.*ph-49.*s+own*7.));
 f+=.0009*sin(5.*ph+73.*s+own)+.0016*ridge(11.*ph+sin(3.*ph))*smoothstep(.004,.012,s)*exp(-s/.026)+.0022*ridge(3.*ph+21.*e+own*5.)*smoothstep(.09,.22,e);
 r+=f;
 float in_=max(-o,0.);if(in_>.05)r=mix(r,min(r,R*.96/in_),1.-smoothstep(lb*.5,lb*.5+.025,abs(e)));
 float x=max(0.,(s-(L-.025))/.07);r*=sqrt(max(0.,1.-x*x));
 return p+(N*o+Q*sin(ph))*r;
}
void main(){
 if(aNor.w<-.5){
  /* his sleeve */
  float t=aPos.x,l1=uArm[0].w,lb=uArm[1].w,l2=uArm[2].w,s=t<1.?t*l1:t<2.?l1+(t-1.)*lb:l1+lb+(t-2.)*(l2+.045),e=s-l1-lb*.5,ph=aPos.y,f,k;
  vec3 q=cloth(s,ph,f),n=cross(cloth(s,ph+.07,k)-cloth(s,ph-.07,k),cloth(s+.003,ph,k)-cloth(s-.003,ph,k)),T=uArm[1].xyz*cos(uArm[3].y)+uArm[2].xyz*sin(uArm[3].y);
  n=t>2.98||length(n)<1e-9?T:normalize(n);
  /* where that is on the cloth as it was cut: m along from the elbow (+, to his shoulder), m round */
  vO=vec3(e<0.?e*.21/max(l1+lb*.5,.05):e*.326/max(l2+lb*.5,.05),ph*.045,1.);vNo=vec4(0.,0.,1.,-1.);
  float hol=smoothstep(.3,1.9,uArm[3].y)*max(-cos(ph),0.)*exp(-e*e/.0045);
  vL=vec4(q,(1.-.6*hol)*clamp(1.+f*70.,.62,1.)*mix(.45,1.,smoothstep(.005,.016,s)));vNl=n;vPart=24;vBars=0u;
  vec4 W=vec4(q,1.);vE=sceneLux(vec3(dot(uAt[0],W),dot(uAt[1],W),dot(uAt[2],W)),vec3(dot(uAt[0].xyz,n),dot(uAt[1].xyz,n),dot(uAt[2].xyz,n)),0.);vDay=vec2(gDF,gSunT);
  gl_Position=uM*W;return;
 }
 vec4 p=vec4(aPos,1.);ivec4 b=ivec4(aBone)*3;
 vec4 r0=aShare.x*uBone[b.x]+aShare.y*uBone[b.y]+aShare.z*uBone[b.z]+aShare.w*uBone[b.w],r1=aShare.x*uBone[b.x+1]+aShare.y*uBone[b.y+1]+aShare.z*uBone[b.z+1]+aShare.w*uBone[b.w+1],r2=aShare.x*uBone[b.x+2]+aShare.y*uBone[b.y+2]+aShare.z*uBone[b.z+2]+aShare.w*uBone[b.w+2];
 vec3 q=vec3(dot(r0,p),dot(r1,p),dot(r2,p)),n=normalize(vec3(dot(r0.xyz,aNor.xyz),dot(r1.xyz,aNor.xyz),dot(r2.xyz,aNor.xyz)));
 int me=aNor.w>.5?24:partOf(int(aBone.x));uint by=uBy[me].x;float op=1.;
${each(6, g => '{float o=0.;' + each(3, j => { const k = g * 3 + j; return `o=max(o,kept(q,n,uCap[${k * 2}],uCap[${k * 2 + 1}].xyz)*float(by>>${k}u&1u));`; }, '') + 'op*=1.-.75*o;}', '\n ')}
 vO=aPos;vNo=aNor;vL=vec4(q,op);vNl=n;vPart=me;vBars=uBy[me].y;
 /* the lamps, the flashes, the room, found here and not point by point: they hardly change between corners two millimetres apart; and the share of the day that reaches it */
 vec4 L=vec4(q,1.);vE=sceneLux(vec3(dot(uAt[0],L),dot(uAt[1],L),dot(uAt[2],L)),vec3(dot(uAt[0].xyz,n),dot(uAt[1].xyz,n),dot(uAt[2].xyz,n)),0.);vDay=vec2(gDF,gSunT);
 gl_Position=uM*L;
}`;
  const FS = () => `#version 300 es
precision highp float;precision highp int;
in vec3 vO;in vec4 vNo;in vec4 vL;in vec3 vNl;in vec3 vE;in vec2 vDay;flat in int vPart;flat in uint vBars;
uniform vec4 uAt[3];                      // the palm's axes to the world, a row an axis
uniform vec4 uSun[${BARS * 2 + 3}];                    // the bars as seen along the sun's way (alongSun below), and that way's three axes
uniform vec3 uCol[2];                     // the glove, the sleeve's end: light, not a picture's value
uniform vec4 uSleeve;                     // his jacket's cloth, a picture's value; w: the pattern it is printed in (gl-core.ts camo), 0 none
uniform vec2 uCut;                        // where on the pattern it was cut; which arm (0 left, 1 right)
${C.LIGHT_GLSL}
${C.CAMO_GLSL}
out vec4 outColor;
float gh(ivec3 p){uint n=uint(p.x)*1597334677u^uint(p.y)*3812015801u^uint(p.z)*2798796415u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;return float(n&0xffffffu)/16777215.;}
float gn(vec3 p){vec3 f=floor(p);ivec3 i=ivec3(f);f=p-f;f=f*f*(3.-2.*f);
 return mix(mix(mix(gh(i),gh(i+ivec3(1,0,0)),f.x),mix(gh(i+ivec3(0,1,0)),gh(i+ivec3(1,1,0)),f.x),f.y),mix(mix(gh(i+ivec3(0,0,1)),gh(i+ivec3(1,0,1)),f.x),mix(gh(i+ivec3(0,1,1)),gh(i+ivec3(1,1,1)),f.x),f.y),f.z);}
float gt(float v){v=fract(v);return 2.*min(v,1.-v);}
float bump(float x,float w){x/=w;return exp(-x*x);}
/* A line of stitching a distance e from a seam's middle, x along it: its groove (h, m of height; c, the colour), its thread */
void sewn(float e,float x,float m,float k,inout float h,inout vec3 c){
 float g=(1.-smoothstep(.00020,.00075+m*.6,abs(e)))*k;c*=1.-.55*g;h-=.00055*g;h+=.00035*bump(abs(e)-.0014,.0008)*k;
 float t=(1.-smoothstep(.00018,.00050+m*.5,abs(e-.0021)))*smoothstep(.30,.55,gt(x/.0034))*k;c*=1.+.45*t;h+=.00022*t;
}
/* How much of the sun the fingers, the palm and the thing let by to p. Seen along the sun's way a bar is a line with a width: p is in its shade where it lies within
   that width and the bar stands nearer the sun. The edge is a millimetre soft, and more the farther off the bar is */
float by1(vec3 p,vec4 A,vec4 B){vec2 o=p.xy-A.xy;float y=clamp(dot(o,A.zw)*B.x,0.,1.),t=B.y+B.z*y-p.z;return t<.003?1.:smoothstep(-.0016,.0010+t*.03,length(o-A.zw*y)-B.w);}
float past(vec3 q){
 vec3 p=vec3(dot(q,uSun[${BARS * 2}].xyz),dot(q,uSun[${BARS * 2 + 1}].xyz),dot(q,uSun[${BARS * 2 + 2}].xyz));float v=1.;
 ${each(BARS, k => `if((vBars&${1 << k}u)!=0u)v*=by1(p,uSun[${k * 2}],uSun[${k * 2 + 1}]);`, '\n ')}
 return v;
}
/* a point of his jacket's cloth, m metres down the sleeve and round it: light, not a picture's value */
vec3 printed(vec2 q,float m){return pow(max(camo(uSleeve.rgb,uSleeve.w,q+vec2(uCut.y*2.37,uCut.y*1.13),uCut.x,.09/max(m,1e-5)),vec3(0.)),vec3(2.2));}
void main(){
 vec3 nl=normalize(vNl),c;float m=max(length(dFdx(vO)),length(dFdy(vO))),op=vL.w,h=0.,ro=.72;
 /* how well the picture holds a line under a millimetre wide, a fold of two, the grain of a hide */
 float k2=1.-smoothstep(.00035,.0011,m),k1=1.-smoothstep(.0007,.0024,m),k9=1.-smoothstep(.00015,.00036,m);
 if(vNo.w<-.5){
  /* HIS SLEEVE: his jacket's own cloth, printed as it is on him to everybody else (gl-rig.ts: metres down the arm from the shoulder, and round it) */
  c=printed(vec2(.326-vO.x,vO.y),m);ro=.93;
  /* worn paler here and there, a patch over the elbow sewn round its edge, the seam down the inside, the weave with its stouter threads */
  c*=.88+.22*gn(vec3(vO.xy*24.,5.))+.05*gn(vec3(vO.xy*110.,2.));
  {vec2 b=abs(vO.xy)-vec2(.052,.030);float g=length(max(b,0.))+min(max(b.x,b.y),0.)-.016;h+=.0007*smoothstep(.0006,-.0006,g);if(g<0.)c*=.90;sewn(-g-.0010,vO.x+vO.y,m,k2,h,c);sewn(-g-.0060,vO.x+vO.y+.001,m,k2,h,c);}
  sewn(.14137-abs(vO.y)-.004,vO.x,m,k2,h,c);
  h+=(gn(vec3(vO.x*62.,vO.y*95.,1.7))-.5)*.0013*k1+(gn(vec3(vO.xy*170.,3.1))-.5)*.0005*k2;
  {vec2 w=abs(fract(vO.xy/.0050)-.5);c*=1.-.09*k2*(smoothstep(.40,.5,w.x)+smoothstep(.40,.5,w.y));c*=1.+.08*k9*sin(vO.x*5200.)*sin(vO.y*5200.);}
 }else if(vNo.w>.5){
  /* THE SLEEVE'S END: cloth, hemmed with two rows of stitches */
  ro=.92;float e=-.0196-vO.x,x=atan(vO.y,vO.z)*.035;c=uSleeve.w>.5?printed(vec2(.480-vO.x,x*1.3),m)*.86:uCol[1];
  if(dot(vNo.yz,vO.yz)<0.)op*=.25;                                 // its inside
  else{sewn(e-.0085,x,m,k2,h,c);sewn(e-.0120,x+.0011,m,k2,h,c);}
  c*=1.+.10*k9*sin((vO.x+x)*5200.)*sin((vO.x-x)*5200.);c*=.92+.16*gn(vO*vec3(70.,110.,110.));
 }else{
  /* whose part it is: the digit whose round it lies on (d; q along it, across it, out of its back), and how far that digit's own pattern has it (own): it comes in
     over the digit's root, so a finger's side seam goes on into the hand's */
  int d=-1;vec3 q=vec3(0.),n0=normalize(vNo.xyz),dx=vec3(0.),dz=dx;vec4 dl=vec4(0.);float best=.0045;   // (dl: its two other joints, its end, its girth)
  ${each(5, i => { const d = D[i]; return `{vec3 r=vO-${g3(d.o)},t=vec3(dot(r,${g3(d.X)}),dot(r,${g3(d.Y)}),dot(r,${g3(d.Z)}));float e=length(t.yz)-${(d.r * 1.1).toFixed(6)};if(t.x>${i < 4 ? '-.004' : '.008'}&&e<best){best=e;d=${i};q=t;dx=${g3(d.X)};dz=${g3(d.Z)};dl=vec4(${[d.J[1], d.J[2], d.end, d.r].map(x => x.toFixed(6)).join(',')});}}`; }, '\n  ')}
  /* two stuffs: a stretch cloth over the back (side over 0), hide on the palm and the digits' insides, which goes on over their ends; sewn together round each digit
     and down the hand's edges. e: how far from that seam, along the surface */
  float w0=smoothstep(-.03,.03,vO.y),side=vO.z+mix(.0056,.0012,w0),own=0.,x=vO.x;vec3 gs=vec3(0.,-.147*w0*(1.-w0),1.);
  if(d>=0){
   own=(d<4?smoothstep(-.004,.012,q.x):smoothstep(.008,.036,q.x))*(1.-smoothstep(.0010,.0045,best));
   float t=clamp((q.x-dl.z+.0165)/.0115,0.,1.);
   side=mix(side,q.z+.0014-.022*t*t*(3.-2.*t),own);gs=mix(gs,dz-dx*(11.5*t*(1.-t)),own);x=mix(x,q.x-abs(q.y),step(.5,own));
  }
  gs-=n0*dot(n0,gs);float e=side/max(length(gs),.3);bool hide=e<0.;
  c=uCol[0]*(hide?vec3(.80,.74,.68):vec3(1.04));ro=hide?.58:.88;
  c*=.90+.20*gn(vO*55.);                                            // handled: darker here, paler there
  sewn(e,x,m,k2,h,c);
  if(own>.5){
   for(int j=0;j<2;j++){
    float u=q.x-(j==0?dl.x:dl.y);
    if(hide){float f=bump(u,.0010);c*=1.-.30*f*k1;h-=.0004*f;}
    else if(abs(u)<.015){float w=bump(u,.0060)*smoothstep(.05,.75,q.z/dl.w),a=u*1950.+2.2*gn(vO*240.);h+=.00017*w*cos(a);c*=1.-.09*w*k1*(.5-.5*cos(a));}   // three slack folds over a joint, 3 mm apart
   }
   if(hide&&d<4){float f=bump(q.x-.0205,.0011);c*=1.-.26*f*k1;h-=.0004*f;}
  }else if(vNo.z<-.25){
   /* the palm: a second hide sewn over it where a rifle wears it, and the fold round the ball of the thumb */
   vec2 b=abs(vO.xy-vec2(.054,-.0085))-vec2(.0235,.0165);float g=length(max(b,0.))+min(max(b.x,b.y),0.)-.0075;
   if(g<0.){c*=vec3(.90,.88,.86);ro=.5;}
   sewn(-g-.0002,vO.x+vO.y,m,k2,h,c);h+=.0004*smoothstep(.0006,-.0006,g);
   float f=bump(length(vO.xy-vec2(.024,.036))-.0385,.0013)*step(.0075,g)*smoothstep(.012,.022,vO.x);c*=1.-.22*f*k1;h-=.0004*f;
  }else if(vNo.z>.3){
   /* the back: three ribs raised between the bones */
   for(int j=0;j<3;j++){float y0=j==0?.0135:j==1?-.0002:-.0135,y1=j==0?.0190:j==1?-.0010:-.0200,s=clamp((vO.x-.034)/.042,0.,1.),g=length(vec2(vO.y-mix(y0,y1,s),max(max(.034-vO.x,vO.x-.076),0.)));
    h+=.0006*bump(g,.0011);c*=1.-.22*k1*bump(g-.0017,.0008);}
  }
  /* the wrist: gathered on the palm's side, and a strap round it whose end lies fast on the back */
  {float a=atan(vO.y,vO.z),g=smoothstep(-.004,.002,vO.x)*(1.-smoothstep(.010,.021,vO.x))*smoothstep(.2,-.3,vNo.z);h+=.00016*g*cos(a*46.);c*=1.-.10*g*k1*(.5-.5*cos(a*46.));
   float b=min(vO.x+.0170,.0030-vO.x);
   if(b>-.001){
    float on=smoothstep(-.0004,.0004,b);h+=.0009*on;ro=mix(ro,.9,on);c*=mix(vec3(1.),vec3(.66,.65,.66)*(1.+.12*k9*sin(vO.x*4200.)*sin(vO.y*4200.+vO.z*4200.)),on);
    sewn(b-.0022,a*.028,m,k2*on,h,c);
    if(vNo.z>0.){float t=vO.y+.0085;h+=.0009*on*smoothstep(-.0004,.0004,t);c*=1.-.35*on*k1*bump(t,.0007);sewn(t-.0022,vO.x,m,k2*on,h,c);}   // the strap's end
   }}
  /* the grain of the one, the weave of the other */
  if(hide){if(k9>0.)h+=(gn(vO*850.)-.5)*.00016*k9;if(k2>0.)h+=(gn(vO*330.)-.5)*.00014*k2;}else{float w=sin(vO.x*6300.)*sin((vO.y+vO.z)*6300.);h+=.00004*w*k9;c*=1.+.07*w*k9;}
 }
 /* the folds and seams turn the face: its slope from how the height goes across the picture */
 {vec3 px=dFdx(vL.xyz),py=dFdy(vL.xyz),r1=cross(py,nl),r2=cross(nl,px);float dt=dot(px,r1);nl=normalize(abs(dt)*nl-sign(dt)*(dFdx(h)*r1+dFdy(h)*r2));}
 vec4 L=vec4(vL.xyz,1.);vec3 P=vec3(dot(uAt[0],L),dot(uAt[1],L),dot(uAt[2],L)),n=normalize(vec3(dot(uAt[0].xyz,nl),dot(uAt[1].xyz,nl),dot(uAt[2].xyz,nl)));
 vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-P):uView;
 float wet=clamp(uWet*.5,0.,1.);c*=1.-.28*wet;ro=mix(ro,ro*.6,wet);
 vec3 E=vE;gDF=vDay.x>.998?1.:vDay.x;gSunT=vDay.y;
 float nv=max(dot(n,V),.02),so=op*op;
 if(uLook.w>0.&&uLookFx.x>.5){
  vec3 S=uLookSun.xyz;float s=max((dot(n,S)+.12)/1.12,0.),vis=s>0.&&gDF>=.999?lookShadow(P,n)*cloudSunT(P):0.;   // (cloth and hide take the light a little round)
  if(vis>0.)vis*=past(vL.xyz+vNl*.0012);
  vec3 L1=gDF<.999?lookIrrOne(vec3(0.,0.,1.),max(S.z,0.)*gSunT)*gDF*op:lookIrrOne(n,0.)*op+uLookSunCol*(s*vis);
  /* a dull shine: what hide and cloth give back of the sky, and of the sun */
  float a2=ro*ro*ro*ro,Fv=.04+(max(1.-ro,.04)-.04)*pow(1.-nv,5.);vec3 sp=lookIrrOne(reflect(-V,n),0.)*(gDF*Fv*so*.8);
  if(vis>0.){vec3 H=normalize(S+V);float nh=max(dot(n,H),0.),z=nh*nh*(a2-1.)+1.;sp+=uLookSunCol*(vis*s*min(4.,a2/(z*z))*.25/max(nv,.25)*(.04+.96*pow(1.-max(dot(V,H),0.),5.)));}
  outColor=vec4(haze(lookEnc(c*(L1+E*uLookLux*min(1.,.25+op))+sp),P),1.);
  return;
 }
 vec3 b=lookEnc(c);
 if(uLook.w>0.)b=lookBody(b,P,n)*mix(.5,1.,op);
 else b*=(bodySunOn()?bodyShade(n):.8+.28*nv)*mix(.45,1.,op);
 outColor=vec4(haze(finish(b,E*mix(.4,1.,op)),P),1.);
}`;
  const VS_D = `#version 300 es
precision highp float;
layout(location=0)in vec3 aPos;
uniform mat4 uM;
void main(){gl_Position=uM*vec4(aPos,1.);}`;
  const FS_D = `#version 300 es
precision highp float;
void main(){}`;

  /* ---- made between pictures, and only for a player who looks out of a man's eyes: the glove (some .3 s of work) a millisecond or two at a time from the first
     picture with anything in his hands, so that it is done before they are empty, and faster once they are; the program when the browser has nothing else to
     build. Until both are done the hands are drawn as they were ---- */
  let prog      = null, progD      = null, state = 0, vao      = null, count = 0, bare = 0, type      = 0, awake = false, keen = false;   // state: 0 not begun, 1 building, 2 built, -1 would not build
  let WORK                                    = null;
  function* work()                             { if (!MAKING) MAKING = making(); while (!MAKING.next().done) yield; yield; send(); yield* warming(); }
  function more()       {
    const t = performance.now(), most = keen ? 4 : 1.5; if (!WORK) WORK = work();
    while (performance.now() - t < most) if (WORK.next().done) return;
    setTimeout(more, keen ? 6 : 25);
  }
  function stir()       { if (!awake) { awake = true; setTimeout(more, 0); } if (state === 0 || state === 1) built(); }
  function send()       {
    const G = GLOVE, A = sleeving(), n = G.n + A.n, buf = new ArrayBuffer(n * 24), f = new Float32Array(buf), u = new Uint32Array(buf), b = new Uint8Array(buf), q = (v        ) => Math.round(clamp(v, -1, 1) * 511) & 1023;
    for (let i = 0; i < A.n; i++) { const o = (G.n + i) * 6; f[o] = A.pos[i * 3]; f[o + 1] = A.pos[i * 3 + 1]; f[o + 2] = 0; u[o + 3] = (511 << 20 | 3 << 30) >>> 0; b[(G.n + i) * 24 + 20] = 255; }   // (the last two bits: -1, his sleeve)
    for (let i = 0; i < G.n; i++) {
      f[i * 6] = G.pos[i * 3]; f[i * 6 + 1] = G.pos[i * 3 + 1]; f[i * 6 + 2] = G.pos[i * 3 + 2]; u[i * 6 + 3] = (q(G.nor[i * 3]) | q(G.nor[i * 3 + 1]) << 10 | q(G.nor[i * 3 + 2]) << 20 | (i >= G.n0 ? 1 : 0) << 30) >>> 0;
      for (let k = 0; k < 4; k++) { b[i * 24 + 16 + k] = G.bone[i * 4 + k]; b[i * 24 + 20 + k] = G.share[i * 4 + k]; }
    }
    vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.INT_2_10_10_10_REV, true, 24, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribIPointer(2, 4, gl.UNSIGNED_BYTE, 24, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 24, 20);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); const all = [...G.idx, ...A.idx.map((i        ) => i + G.n)], I2 = n > 65535 ? new Uint32Array(all) : new Uint16Array(all); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I2, gl.STATIC_DRAW); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null);
    count = I2.length; bare = G.idx.length; type = I2 instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; stats.tris = G.tris + A.tris;
  }
  function fails(why        , e      )          { state = -1; console.warn('Cinderline: his own hands are drawn as their old shapes: ' + why, e || ''); return false; }
  function built()          {
    if (state === 2) return !!vao;
    if (state < 0) return false;
    if (state === 0) { if (C.programsLeft && C.programsLeft(gl) > 0) return false; try { prog = C.program(gl, VS(), FS(), 'hand'); progD = C.program(gl, VS_D, FS_D, 'handDepth'); state = 1; } catch (e) { return fails('their shader would not build.', e); } return false; }
    const X = gl.getExtension('KHR_parallel_shader_compile');
    if (X && !(gl.getProgramParameter(prog.p, X.COMPLETION_STATUS_KHR) && gl.getProgramParameter(progD.p, X.COMPLETION_STATUS_KHR))) return false;
    try { void prog.u; void progD.u; } catch (e) { return fails('their shader would not build.', e); }
    if (prog.failed || progD.failed || !prog.u.uBone) return fails('their shader would not build.');
    state = 2; return !!vao;
  }

  /* ---- a picture's hands ---- */
                                                                                                                                                                                                                                                 
  const Q          = []; let nQ = 0, frame = -1;
  const lin = (c        , k        ) => { const q = C.unpack(c); for (let i = 0; i < 3; i++) COLS[k + i] = Math.pow(q[i], 2.2); }, COLS = new Float32Array(6);
  /* where a thing is at the moment drawn, between its step's start and its end (as gl-things.ts tweenIn has it) */
  function poseOf(t     )      {
    const W = root.CinderTween, a = W && W.valid ? W.alpha : 1, d = t.dp; if (t.asleep || !d || !(a < 1)) return t;
    let bw = t.qw, bx = t.qx, by = t.qy, bz = t.qz; if (d[3] * bw + d[4] * bx + d[5] * by + d[6] * bz < 0) { bw = -bw; bx = -bx; by = -by; bz = -bz; }
    let w = d[3] + (bw - d[3]) * a, x = d[4] + (bx - d[4]) * a, y = d[5] + (by - d[5]) * a, z = d[6] + (bz - d[6]) * a; const l = sqrt(w * w + x * x + y * y + z * z) || 1; w /= l; x /= l; y /= l; z /= l;
    return { px: d[0] + (t.px - d[0]) * a, py: d[1] + (t.py - d[1]) * a, pz: d[2] + (t.pz - d[2]) * a, R: [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)] };
  }
  const KC = chainOf(), GIRTH = [1.04, .97, .93], BY = new Uint32Array(50);
  /* Which bars the card asks about for each part of the hand (a part: a digit's bone, the palm, the sleeve's end; own: the bar that part is itself).
     For the open sky, all but those that lie under its own skin: its own bone, the next of the same digit, and for the palm its own two */
  const PART             = []; for (let d = 0; d < 5; d++) for (let b = 0; b < 3; b++) PART.push([d * 4 + b, d * 3 + b]); PART.push([20, 15], [20, 16], [20, 18], [24, 19]);
  for (const [part, own] of PART) for (let k = 0; k < BARS; k++) if (!(own < 15 && k < 15 && (own / 3 | 0) === (k / 3 | 0) && abs(own % 3 - k % 3) < 2 || k > 14 && k < 17 && part >= 20)) BY[part * 2] |= 1 << k;
  /* For the sun, those that can stand between it and the part: nearer the sun than the part's far side, and within their two girths of it as seen along the sun's
     way, where both are flat lines (alongSun). The part a little stouter than its bar, for its flesh; the thumb's first bone more, which carries the web */
  const LAID = new Float64Array(20 * 7);
  function lay(o        , a                   , i        , b                   , j        , r        , S              )       {
    const x = BARS * 8, at = (p                   , k        , w        ) => p[k] * S[x + w] + p[k + 1] * S[x + w + 1] + p[k + 2] * S[x + w + 2];
    LAID[o] = at(a, i, 0); LAID[o + 1] = at(a, i, 4); LAID[o + 2] = at(b, j, 0) - LAID[o]; LAID[o + 3] = at(b, j, 4) - LAID[o + 1]; const s = at(a, i, 8), t = at(b, j, 8); LAID[o + 4] = min(s, t); LAID[o + 5] = max(s, t); LAID[o + 6] = r;
  }
  /* the nearest two lines in a plane come to each other: nothing where they cross, else from an end of one to the other */
  function endTo(px        , py        , o        )         { const x = LAID[o + 2], y = LAID[o + 3], l = x * x + y * y, a = px - LAID[o], b = py - LAID[o + 1], k = l > 1e-12 ? clamp((a * x + b * y) / l, 0, 1) : 0, u = a - x * k, v = b - y * k; return u * u + v * v; }
  function apart(i        , o        )         {
    const ux = LAID[i + 2], uy = LAID[i + 3], vx = LAID[o + 2], vy = LAID[o + 3], x = LAID[o] - LAID[i], y = LAID[o + 1] - LAID[i + 1], c = ux * vy - uy * vx;
    if (abs(c) > 1e-12) { const m = (x * vy - y * vx) / c, n = (x * uy - y * ux) / c; if (m >= 0 && m <= 1 && n >= 0 && n <= 1) return 0; }
    return sqrt(min(endTo(LAID[i], LAID[i + 1], o), endTo(LAID[i] + ux, LAID[i + 1] + uy, o), endTo(LAID[o], LAID[o + 1], i), endTo(LAID[o] + vx, LAID[o + 1] + vy, i)));
  }
  function whoShades(cap              , g    , S              )       {
    for (let k = 0; k < BARS; k++) lay(k * 7, cap, k * 8, cap, k * 8 + 4, cap[k * 8 + 3], S);
    lay(126, [-.030, 0, 0], 0, [.030, .010, 0], 0, .036, S); lay(133, sc(g, .018), 0, sc(g, .082), 0, .037, S);
    for (const q of PART) BY[q[0] * 2 + 1] = 0;
    for (const [part, own] of PART) {
      const i = own * 7, R = LAID[i + 6] * (own === 12 ? 1.8 : 1.35), low = LAID[i + 4] - R;
      for (let k = 0; k < BARS; k++) { const o = k * 7, r = LAID[o + 6]; if (r > 0 && LAID[o + 5] + r > low && apart(i, o) < R + r + .006) BY[part * 2 + 1] |= 1 << k; }
    }
  }
  /* The bars as the sun sees them: laid flat across its way s, two axes e and f. A bar's beginning and its run there, one over that run squared, how far toward the sun
     it begins and rises, its girth. A digit's first bone begins inside the palm, so its first third shades nothing */
  function alongSun(cap              , s    , out              )       {
    const e = unit(cross(s, abs(s[2]) < .8 ? [0, 0, 1] : [1, 0, 0])), f = cross(s, e);
    for (let k = 0; k < BARS; k++) {
      const o = k * 8, h = k < 15 && k % 3 === 0 ? .35 : 0, d = [cap[o + 4] - cap[o], cap[o + 5] - cap[o + 1], cap[o + 6] - cap[o + 2]], a = [cap[o] + d[0] * h, cap[o + 1] + d[1] * h, cap[o + 2] + d[2] * h]; for (let i = 0; i < 3; i++) d[i] *= 1 - h;
      const x = dot(d, e), y = dot(d, f); out[o] = dot(a, e); out[o + 1] = dot(a, f); out[o + 2] = x; out[o + 3] = y; out[o + 4] = 1 / max(x * x + y * y, 1e-9); out[o + 5] = dot(a, s); out[o + 6] = dot(d, s); out[o + 7] = cap[o + 3] * .94;
    }
    out.set(e, BARS * 8); out.set(f, BARS * 8 + 4); out.set(s, BARS * 8 + 8);
  }
  /* what shades the glove, in the palm's axes */
  function shaders(cap              , J              , P     , H     )       {
    cap.fill(0);
    const bar = (k        , a                   , i        , b                   , j        , r        ) => { const o = k * 8; cap[o] = a[i]; cap[o + 1] = a[i + 1]; cap[o + 2] = a[i + 2]; cap[o + 3] = r; cap[o + 4] = b[j]; cap[o + 5] = b[j + 1]; cap[o + 6] = b[j + 2]; cap[o + 7] = 1; };
    for (let i = 0; i < 5; i++) { chain(i, J, KC); for (let b = 0; b < 3; b++) bar(i * 3 + b, KC.o, b * 3, KC.o, b * 3 + 3, D[i].r * GIRTH[b]); }
    bar(15, [.030, .012, -.004], 0, [.082, .017, -.003], 0, .0150); bar(16, [.030, -.013, -.004], 0, [.076, -.019, -.005], 0, .0145);
    const t = P.t; if (!t && !(P.r > 0)) return;
    const own = (w    )     => { const d = sub(w, H.p); return [dot(d, H.X), dot(d, H.Y), dot(d, H.Z)]; };
    if (P.grip === 'wrap' && P.r > 0) { const a = P.axis ? sc(unit(P.axis), .045) : [0, 0, 0]; bar(17, own(sub(P.p, a)), 0, own(add(P.p, a)), 0, P.r); return; }
    if (t) { const T = P.seen || P.T || t, r = t.geo && t.geo.kind === 'ball' ? t.geo.r : t.rad * .55, c = own([T.px, T.py, T.pz]); bar(17, c, 0, c, 0, min(r, .12)); }
  }

  /* The line of his arm for the card (uArm), all in the palm's axes: g the forearm's way back from the wrist, e his elbow, s his shoulder. The corner at the elbow is
     rounded by an arc that begins T before it and ends T after, T = R tan(b / 2) for a bend of b: R as thick as the arm if there is room for it, and T no more than 8.5 cm
     nor .45 of either half. So the arc is R b long, and passes the corner by R (1 / cos(b / 2) - 1), which the elbow's point puts back */
  function sleeveAt(g    , e    , s    , own        , A              )               {
    const c0 = sc(g, .0735), f = sub(e, c0), lf = max(len(f), 1e-3), a = sc(f, 1 / lf), h = sub(s, e), lu = max(len(h), 1e-3), u = sc(h, 1 / lu), k = clamp(dot(a, u), -1, 1);
    let m = sub(u, sc(a, k)); const l = len(m); m = l > 1e-3 ? sc(m, 1 / l) : unit(abs(a[2]) < .9 ? cross(a, [0, 0, 1]) : cross(a, [1, 0, 0]));
    const b = max(Math.atan2(l, k), 1e-3), t = Math.tan(min(b, 2.9) / 2), T = min(.044 * t, .085, .45 * lf, .45 * lu), R = T / t;
    A[0] = c0[0]; A[1] = c0[1]; A[2] = c0[2]; A[3] = lf - T; A[4] = a[0]; A[5] = a[1]; A[6] = a[2]; A[7] = R * b; A[8] = m[0]; A[9] = m[1]; A[10] = m[2]; A[11] = lu - T;
    A[12] = R; A[13] = b; A[14] = min(.034, R * (1 / max(.2, cos(b / 2)) - 1)); A[15] = own; return A;
  }
  /* His hand for this picture (from gl-world.ts ownHand). P: the pose the battle's fingers make of it (fingers.ts pose), or null; arms: his glove's and his cuff's
     colours (vmArms); cuffFrom(w): his shoulder and elbow for a wrist at w (gl-world.ts armIK), { s, e }; who: whose hand. -> null when it cannot be drawn
     (yet), else { w, e, sleeve }: where the line of his sleeve ends, inside its cuff, and his elbow as the hand has it; sleeve: true when his arm is drawn with it (arms.sleeve his jacket's
     colour, pat the pattern it is printed in, seed where it was cut) */
  function draw(P     , arms     , cuffFrom     , who      )      {
    try { return drawn(P, arms, cuffFrom, who); } catch (e) { fails('a hold could not be worked out.', e); return null; }
  }
  function drawn(P     , arms     , cuffFrom     , who      )      {
    if (!page || api.on === false) return null;
    keen = true; stir(); if (state !== 2 || !vao || !P) return null;
    const t0 = performance.now(), W = root.CinderTween, now = W && W.valid ? W.time : root.sim ? root.sim.time : 0;
    if (frame !== I.frame) { frame = I.frame; nQ = 0; }
    P.arm = cuffFrom; if (P.t) P.T = poseOf(P.t); { const V = I.POV; P.eye = V && V.on !== false && V.eye ? [V.eye.x, V.eye.y, V.eye.z] : null; }
    const H = hand(P, who, now), q = Q[nQ] || (Q[nQ] = { B: new Float32Array(NB * 12), at: new Float32Array(12), cap: new Float32Array(BARS * 8), sun: new Float32Array(BARS * 8 + 12), by: new Uint32Array(50), col: new Float32Array(6), arm: new Float32Array(16), slv: new Float32Array(4), cut: new Float32Array(2), sleeve: false, e: [0, 0, 0], s: [0, 0, 0], p: [0, 0, 0], t: null, tuck: null }), g     = H.g || [-1, 0, 0]; nQ++;
    bones(H.J, g, q.B); shaders(q.cap, H.J, H.P, H);
    for (let i = 0; i < 3; i++) { q.at[i * 4] = H.X[i]; q.at[i * 4 + 1] = H.Y[i]; q.at[i * 4 + 2] = H.Z[i]; q.at[i * 4 + 3] = H.p[i]; q.p[i] = H.p[i]; }
    const S = I.look && I.look.on && I.look.sun, s = S ? unit([dot(H.X, S), dot(H.Y, S), dot(H.Z, S)]) : null; if (s) { alongSun(q.cap, s, q.sun); whoShades(q.cap, g, q.sun); } q.by.set(BY);
    lin(arms.glove, 0); lin(arms.cuff, 3); q.col.set(COLS); q.t = H.P.t || null; q.tuck = P.tuck && P.tuck.t || null;
    /* his sleeve, if his elbow and his shoulder are known */
    const own = (v    )     => { const d = sub(v, H.p); return [dot(d, H.X), dot(d, H.Y), dot(d, H.Z)]; }; q.sleeve = !!(H.e && H.s && arms.sleeve != null);
    if (q.sleeve) {
      sleeveAt(g, own(H.e), own(H.s), (arms.seed || 0) * 6 + (P.side < 0 ? 0 : 2.4), q.arm); const c = C.unpack(arms.sleeve); q.slv[0] = c[0]; q.slv[1] = c[1]; q.slv[2] = c[2]; q.slv[3] = arms.pat || 0; q.cut[0] = arms.seed || 0; q.cut[1] = P.side < 0 ? 0 : 1;
      for (let i = 0; i < 3; i++) { q.e[i] = H.e[i]; q.s[i] = H.s[i]; }
    } else { q.slv.fill(0); for (let i = 0; i < 3; i++) q.e[i] = q.s[i] = H.p[i]; }
    const back = [0, 1, 2].map(i => H.X[i] * g[0] + H.Y[i] * g[1] + H.Z[i] * g[2]), w = add(H.p, sc(back, .062));
    const ms = performance.now() - t0; stats.ms += (ms - stats.ms) * .05; stats.most = max(stats.most * .999, ms); stats.hands++;
    return { w, e: H.e || add(H.p, sc(back, .26)), sleeve: q.sleeve };
  }

  /* the camera's matrix M times a frame's, in doubles (gl-guns.ts framed): rows of a: the frame's axes and its place */
  const MG = new Float32Array(16), DD = new Float64Array(16);
  function framed(M     , a                   )         {
    for (let c = 0; c < 4; c++) { const x = a[c], y = a[4 + c], z = a[8 + c], w = c === 3 ? 1 : 0; for (let r = 0; r < 4; r++) DD[c * 4 + r] = M[r] * x + M[4 + r] * y + M[8 + r] * z + M[12 + r] * w; }
    MG.set(DD); const m = DD;
    const b0 = m[0] * m[5] - m[1] * m[4], b1 = m[0] * m[6] - m[2] * m[4], b2 = m[0] * m[7] - m[3] * m[4], b3 = m[1] * m[6] - m[2] * m[5], b4 = m[1] * m[7] - m[3] * m[5], b5 = m[2] * m[7] - m[3] * m[6];
    const c0 = m[8] * m[13] - m[9] * m[12], c1 = m[8] * m[14] - m[10] * m[12], c2 = m[8] * m[15] - m[11] * m[12], c3 = m[9] * m[14] - m[10] * m[13], c4 = m[9] * m[15] - m[11] * m[13], c5 = m[10] * m[15] - m[11] * m[14];
    return b0 * c5 - b1 * c4 + b2 * c3 + b3 * c2 - b4 * c1 + b5 * c0;
  }
  /* a thing's own surface as triangles, for the depth alone */
  const SOLID = new WeakMap          ();
  function solidOf(t     )                  {
    const g = t.geo, V           = [], tri = (a    , b    , c    ) => { V.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); };
    /* round about a line from a to b: rings of (how far along, how thick) */
    const lathe = (P            , a    , u    , n        ) => {
      const e = unit(cross(u, abs(u[0]) < .8 ? [1, 0, 0] : [0, 1, 0])), f = cross(u, e), at = (q          , k        )     => { const w = 2 * Math.PI * k / n; return [0, 1, 2].map(i => a[i] + u[i] * q[0] + (e[i] * cos(w) + f[i] * sin(w)) * q[1]); };
      const L = [[P[0][0], 0], ...P, [P[P.length - 1][0], 0]]; for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < n; k++) { const p = at(L[i], k), q = at(L[i], k + 1), r = at(L[i + 1], k), s = at(L[i + 1], k + 1); tri(p, q, r); tri(q, s, r); }
    };
    if (g && g.kind === 'ball') lathe(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (i + 1) / 16; return [-g.r * cos(a), g.r * sin(a)]; }).concat([[g.r, 0]]), [0, 0, 0], [1, 0, 0], 28);
    else if (g && g.kind === 'round') lathe(g.prof, [0, 0, 0], [1, 0, 0], 28);
    else if (g && g.kind === 'poly') for (const q of g.tris) tri(q[0], q[1], q[2]);
    else if (g && g.kind === 'stick') { for (const s of g.segs) { const d = sub(s.b, s.a), l = len(d); if (l > 1e-6) lathe([[0, s.r0], [l, s.r1]], s.a, sc(d, 1 / l), 10); } }
    else if (t.box && t.K && (t.K.shape === 'box' || t.K.shape === 'bag')) {
      const b = t.box, c = (i        )     => [(b[3] || 0) + (i & 1 ? b[0] : -b[0]), (b[4] || 0) + (i & 2 ? b[1] : -b[1]), (b[5] || 0) + (i & 4 ? b[2] : -b[2])];
      for (const q of [[0, 4, 6, 2], [1, 3, 7, 5], [0, 1, 5, 4], [2, 6, 7, 3], [0, 2, 3, 1], [4, 5, 7, 6]]) { tri(c(q[0]), c(q[1]), c(q[2])); tri(c(q[0]), c(q[2]), c(q[3])); }
    } else return null;
    return V;
  }
  const AT12 = new Float64Array(12);
  function solid(M     , t     )       {
    const key = t.geo || t; let S = SOLID.get(key);
    if (S === undefined) {
      const V = solidOf(t); S = null;
      if (V && V.length) { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.bindBuffer(gl.ARRAY_BUFFER, null); S = { a, n: V.length / 3 }; }
      SOLID.set(key, S);
    }
    if (!S) return;
    const T = poseOf(t), R = T.R, a = AT12; for (let i = 0; i < 3; i++) { a[i * 4] = R[i * 3]; a[i * 4 + 1] = R[i * 3 + 1]; a[i * 4 + 2] = R[i * 3 + 2]; } a[3] = T.px; a[7] = T.py; a[11] = T.pz;
    framed(M, a); gl.uniformMatrix4fv(progD.u.uM, false, MG); gl.bindVertexArray(S.a); gl.drawArrays(gl.TRIANGLES, 0, S.n); stats.calls++;
  }
  const NEAR = .2;   // m: a thing this near a hand (its own size past) can stand before it
  const nearLine = (t     , a    , b    )          => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], x = t.px - a[0], y = t.py - a[1], z = t.pz - a[2], k = clamp((x * ux + y * uy + z * uz) / max(ux * ux + uy * uy + uz * uz, 1e-9), 0, 1), dx = x - k * ux, dy = y - k * uy, dz = z - k * uz, r = t.rad + .25; return dx * dx + dy * dy + dz * dz < r * r; };
  /* the glass near a hand this picture, and the paper on it: [first index, how many] of the picture's glass (gl-things.ts GL.glassAt) */
  const PANES        = [], PAPERS        = [];
  function before(M     , guns     )       {
    const s = root.sim, L = s && s.things; if (!L || !L.length) return;
    let gun = false; PANES.length = PAPERS.length = 0; gl.colorMask(false, false, false, false); gl.depthMask(true); gl.disable(gl.BLEND); gl.useProgram(progD.p);
    for (const t of L) {
      let by = false; for (let i = 0; i < nQ && !by; i++) { const q = Q[i], r = t.rad + NEAR; by = t === q.t || t === q.tuck || abs(t.px - q.p[0]) < r && abs(t.py - q.p[1]) < r && abs(t.pz - q.p[2]) < r || q.sleeve && (nearLine(t, q.p, q.e) || nearLine(t, q.e, q.s)); }
      if (!by) continue;
      /* (glass hides nothing: only the paper on it does) */
      const G = GL.glassAt && GL.glassAt.get(t); if (G) { PANES.push(G.all); if (G.paper) PAPERS.push(G.paper); continue; }
      if (t.K && t.K.shape === 'gun') gun = true; else solid(M, t);
    }
    if (PAPERS.length) GL.api.glassAgain(PAPERS);
    /* a gun lying there, or held as a thing, by its own model (gl-guns.ts) */
    if (gun && guns.depth) guns.depth(M);
    gl.bindVertexArray(null); gl.colorMask(true, true, true, true);
  }
  function run(M     , guns     )       {
    if (!nQ || frame !== I.frame || state !== 2 || !vao) return;
    stats.calls = 0; before(M, guns);
    /* where a bottle is by, the hand marks its own pixels as it is drawn, and the glass before it goes over those alone (elsewhere it stands in the picture
       already, over the world behind it) */
    if (PANES.length) { gl.stencilMask(0xff); gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); }
    const u = prog.u; gl.useProgram(prog.p); I.setCommon(prog, true); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.bindVertexArray(vao);
    for (let i = 0; i < nQ; i++) {
      const q = Q[i], d = framed(M, q.at);
      /* (one glove, turned over in the world for his right hand: which way round its triangles are seen, by the matrix: gl-guns.ts run) */
      gl.frontFace(d < 0 ? gl.CCW : gl.CW); gl.uniformMatrix4fv(u.uM, false, MG); gl.uniform4fv(u.uAt, q.at); gl.uniform4fv(u.uBone, q.B); gl.uniform4fv(u.uCap, q.cap); gl.uniform4fv(u.uSun, q.sun); gl.uniform2uiv(u.uBy, q.by); gl.uniform3fv(u.uCol, q.col); gl.uniform4fv(u.uArm, q.arm); gl.uniform4fv(u.uSleeve, q.slv); gl.uniform2fv(u.uCut, q.cut);
      gl.drawElements(gl.TRIANGLES, q.sleeve ? count : bare, type, 0); stats.calls++;
    }
    gl.disable(gl.CULL_FACE); gl.frontFace(gl.CCW); gl.bindVertexArray(null); stats.drawn = nQ;
    if (PANES.length) {
      gl.stencilFunc(gl.EQUAL, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      GL.api.glassAgain(PANES); stats.calls += PANES.length;
      gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST);
    }
  }
  if (page) { const G = GL.guns, own = G.hands; G.hands = function (M     ) { own.call(G, M); if (api.on !== false) { stir(); run(M, G); } }; }

  const api      = { openUp, debug: (f     ) => { dbg = f; }, shape, grad, surface, D, KN, bones, glove, skin, NB, JN, CUP, TA, TE, TR, TM1, TI, thumbAxes, solve, coming, hand, draw, stats, at: (who     , side     ) => { const L = STATE.get(who || NOBODY), S = L && L[side < 0 || side === 'L' ? 0 : 1]; return S && S.t >= 0 ? { p: S.p, t: S.t, h: sub(S.p, to(S.G, S.o)) } : null; }, on: true, ready: () => state === 2 && !!vao, shaders, alongSun, whoShades, sleeveAt, sleeving, BY, BARS, VS, FS, solidOf, flatOf, flatGap, WN, chain, chainOf, STAND, HOLD, LIM, JAT, warming };
  root.CinderHandMesh = api;
  if (node) (module       ).exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
