/* GENERATED from src/c172-model.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* c172-model.ts (The 172, 7.148, piece 2): the Cessna 172RG drawn, from the same figures it flies by.

   Its frame is the flying body's own (c172.ts), turned to the drawing's axes: x forward from the firewall's front face,
   y up from the propeller's axis, z to starboard; metres. So a part drawn here is where its forces act there: the wing
   is cut from CinderC172.PLAN (its 64 in chord to 100 in, its taper to the tip the handbook's area leaves, its 1 deg 44
   min of dihedral, its quarter-chord line, its height), with NACA 2412 sections at their incidence (+1.5 deg, washed out
   to -1.5 at the tip), the flaps and ailerons as moving parts on their hinge lines where the type puts them, the tail
   where the type has it, the gear where its wheels touch, the propeller its 76 in.

     THE SHAPE  (2b, redrawn) the handbook's own three-view (POH D1174-13 fig. 1-1), its side view read point by point in
                the aircraft's frame (design-work/c172/digitise-side.cjs: the drawing lies 4.45 deg off level, its scale
                the 27 ft 5 in along the propeller's axis) and its top view for the widths and the tailplane. 2a's shape
                was drawn by eye and had the windscreen on the roof: its loft climbed from the cowling to the cabin in a
                short white step behind the firewall, and the glass lay on the flat behind it. Here the cowling runs from
                the spinner 1.50 m ahead of the firewall back to the windscreen's foot 0.2 m behind it, the windscreen
                climbs 41 deg to the wing's leading edge, the cabin's top runs a little over the wing's own section, the
                rear window falls behind the wing to the tail cone, and the dorsal fillet rises along the cone to the fin.
                The drawing is an illustration: its own height dimension puts its verticals some 4 % long, so heights here
                are good to a few centimetres.
     FUSELAGE   a loft of its own (top and bottom halves each with their own squareness: the cabin flat-floored and
                square-shouldered, the cowling rounder, the cone oval), with holes where the windows are, so the cabin is
                seen through its glass: a grey lining inside, the floor, the panel and its glare shield, the seats, two
                yokes and a pilot.
     WING       NACA 2412 upper and lower surfaces, each section at its incidence about its leading edge; cut back where
                a flap or an aileron hangs; conical tips. Two streamlined struts from the cabin's lower side to 100 in out.
     TAIL       the tailplane as the top view draws it (its root chord 1.25 m, its tip 0.73, its leading edge swept back
                0.34 m, its elevators behind a straight hinge line; NACA 0012 at -3 deg); the fin swept back from its
                dorsal fillet, its rudder on a hinge line raked 27 deg aft with a horn at its top; the beacon on top.
     GEAR       the RG's tubular main legs raked forward from the belly to the 8 ft 6 in track; its oleo nose leg under
                the cowling; each a part that folds aft into its well (the battle folds it by what is left of the gear's
                travel).
     PROPELLER  two blades of 76 in, wide at 0.4 R and narrowing to the tip, twisted from 40 deg at the root to 14 at the
                tip (the governed blade at its fine stop, drawn), black with white tips; the blur of its disc a part of
                its own; the spinner.
     DETAIL     the nose bowl's two inlets beside the spinner and its two lights under it, the carburettor's air inlet in
                the chin, the exhaust, the cowl flaps; the door seams, the baggage door, the steps; two com antennas on
                the cone, the VOR whiskers on the fin, the transponder's stub; fuel caps, the pitot, the stall warning's
                slot; red, green and white navigation lights; white, with a navy cheat line over a red one.

   Page only: it adds MODELS.c172 to CinderAirModels and draws nothing by itself. */
(function (root     ) {
  'use strict';
  const AM = root.CinderAirModels, C = root.CinderC172;
  if (!AM || !C) return;
  const Mesh = AM.Mesh, hex = AM.hex, P = C.PLAN, RAD = Math.PI / 180;
  const add = (a          , b          ) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a          , b          ) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a          , k        ) => [a[0] * k, a[1] * k, a[2] * k];
  const norm = (a          ) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a          , b          ) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  const WHITE = hex('#f1f1ec'), NAVY = hex('#1d3566'), RED = hex('#a3282b'), BELLY = hex('#dcdcd6'), GREY = hex('#8f969a');
  const DARK = hex('#2b2f33'), BLACK = hex('#141516'), GLASS = [0.16, 0.21, 0.25, 0.62], CHROME = hex('#c9cdd0');
  /* (Inside) the lining a pale grey vinyl, reflecting half the light (from the POV video: the lining beside the window as
     bright as the grass outside, in a cabin a fifth as light as the field: (rho / rho_grass) x 0.21 = 1); it was a
     mid taupe that reflected a fifth */
  const LINER = hex('#bcbab3'), FLOOR = hex('#3a3c3d'), SEAT = hex('#4b4237'), PANEL = hex('#1c1e20'), SEALC = hex('#24272a');

  /* ---- a NACA four-digit section: upper and lower surfaces at n points, the chord from 0 (leading edge) to `cut` ---- */
  function naca(m        , p        , t        , n        , cut        )                                     {
    const up             = [], lo             = [];
    for (let k = 0; k <= n; k++) {
      const x = cut * (1 - Math.cos(k / n * Math.PI)) / 2;
      const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x);
      const yc = m === 0 ? 0 : x < p ? m / (p * p) * (2 * p * x - x * x) : m / ((1 - p) * (1 - p)) * (1 - 2 * p + 2 * p * x - x * x);
      up.push([x, yc + yt]); lo.push([x, yc - yt]);
    }
    return { up, lo };
  }
  /* A lifting surface between two sections, each {o: its leading edge, c: chord, inc: incidence (deg, nose up +),
     cut: the share of the chord drawn, m/p/t: its section}, laid along `span` (unit, root to tip) with `up` its normal;
     closed at the cut (the hinge's face) and, when asked, at either end. `fwd` is the chord's forward way (x, unless a
     surface stands on edge and wants another). */
  function wingSeg(M     , a     , b     , upv          , col          , capA         , capB         , fwd           )       {
    const n = 12, F = fwd || [1, 0, 0];
    const ring = (s     ) => {
      const sec = naca(s.m, s.p, s.t, n, s.cut), ci = Math.cos(s.inc * RAD), si = Math.sin(s.inc * RAD), out             = [];
      /* round the section from the trailing edge along the top to the nose and back along the bottom */
      const pts = sec.up.slice().reverse().concat(sec.lo.slice(1));
      for (const [x, y] of pts) {
        const ax = -x * s.c, ay = y * s.c, rx = ax * ci - ay * si, ry = ax * si + ay * ci;
        out.push(add(s.o, add(mul(F, rx), mul(upv, ry))));
      }
      return out;
    };
    const A = ring(a), B = ring(b), L = A.length;
    for (let k = 0; k < L - 1; k++) M.quad(A[k], A[k + 1], B[k + 1], B[k], col);
    M.quad(A[L - 1], A[0], B[0], B[L - 1], col);
    const cap = (R            , flip         ) => { for (let k = 1; k < L - 1; k++) flip ? M.tri(R[0], R[k + 1], R[k], col) : M.tri(R[0], R[k], R[k + 1], col); };
    if (capA) cap(A, false);
    if (capB) cap(B, true);
  }

  /* ---- the handbook's side view in the aircraft's frame (design-work/c172/digitise-side.cjs), x falling ----
     WS the cowling's top and the windscreen to its top at the wing; ROOF the cabin's top over the wing root; AFT the
     rear window and the tail cone's top; BOT the nose bowl's chin, the belly and the cone's bottom. HW the half-widths
     from the top view (the cabin 1.15 m across, between the drawing's 1.18 and the 1.12 a 172's cabin is). SQ the
     squareness of the upper and the lower halves of the section. */
  /* (the windscreen climbs from its foot to the wing's root leading edge, as on the aircraft: the drawing's own line ran
     on past the leading edge to a roof 5 to 7 cm over the wing's section, its verticals some 4 % long, and the glass
     stood up through the wing. Its curve is the drawing's, scaled to end at the leading edge; under the wing the cabin's
     top is inside the wing's own section, which carries over the cabin) */
  /* (2c) the tables are the type's own now (c172.ts LOFT), so the static ports read their air off the same skin */
  const LOFT = P.loft, WS = LOFT.ws, ROOF = LOFT.roof, AFT = LOFT.aft, TOPL = WS.concat(ROOF, AFT), BOT = LOFT.bot, HW = LOFT.hw, SQ = LOFT.sq;
  /* a table's value at x (its rows in falling x, column k), held at its ends */
  const at = C.tab                                                    ;

  function build()      {
    const m = new Mesh(), parts        = [], DIH = P.dih, TD = Math.tan(DIH);
    /* the wing's root leading edge: its quarter chord at the type's height, the incidence raising the nose */
    const RINC = 1.5 * RAD, YW = -P.Z0 + 0.25 * P.CR * Math.sin(RINC);
    const chord = (y        ) => (y <= P.Y1 ? P.CR : P.CR + (P.CT - P.CR) * (y - P.Y1) / (P.half - P.Y1));
    const le = (y        ) => P.XC4 + 0.25 * chord(y);
    const inc = (y        ) => (y <= P.Y1 ? 1.5 : 1.5 - 3 * (y - P.Y1) / (P.half - P.Y1));
    /* the root section's upper surface (x falling): the cabin's top is never under it */
    const rootUp             = [], rootLo             = [], RS = naca(0.02, 0.4, 0.12, 40, 1);
    const onRoot = (s        , y        ) => [P.LE - s * P.CR * Math.cos(RINC) - y * P.CR * Math.sin(RINC), YW - s * P.CR * Math.sin(RINC) + y * P.CR * Math.cos(RINC)];
    for (const [s, y] of RS.up) rootUp.push(onRoot(s, y));
    for (const [s, y] of RS.lo) rootLo.push(onRoot(s, y));
    const rootTE = rootUp[rootUp.length - 1][0];
    /* under the wing the cabin's top runs 3 cm over the root section's lower surface and 1 cm under its upper: inside it */
    const topAt = (x        ) => (x < P.LE && x > rootTE ? Math.min(at(rootUp, x) - 0.01, at(rootLo, x) + 0.03) : at(TOPL, x));
    const botAt = (x        ) => at(BOT, x), hwAt = (x        ) => at(HW, x);

    /* ---- the section at station x: a point at polar angle th round its middle (0 starboard, pi/2 the top), the skin
       grown by g (a lining inside is g < 0, glass outside g > 0). The upper and lower halves are superellipses of their
       own squareness: |z / w|^q + |dy / h|^q = 1, q = 2 + 6 sq; by the polar angle, so a flat side gets its share. */
    const SEC = (x        , g        ) => { const tp = topAt(x) + g, bt = botAt(x) - g; return { yc: (tp + bt) / 2, h: (tp - bt) / 2, w: hwAt(x) + g, qu: 2 + 6 * at(SQ, x, 1), ql: 2 + 6 * at(SQ, x, 2) }; };
    const pt = (x        , th        , g        ) => {
      const S = SEC(x, g), c = Math.cos(th), s = Math.sin(th), q = s >= 0 ? S.qu : S.ql;
      const r = Math.pow(Math.pow(Math.abs(c) / S.w, q) + Math.pow(Math.abs(s) / S.h, q), -1 / q);
      return [x, S.yc + r * s, r * c];
    };
    /* the skin's half-width at height y on station x (0 above or below it) */
    const zAt = (x        , y        , g        ) => {
      const S = SEC(x, g), d = (y - S.yc) / S.h, q = d >= 0 ? S.qu : S.ql, k = 1 - Math.pow(Math.min(1, Math.abs(d)), q);
      return S.w * Math.pow(Math.max(0, k), 1 / q);
    };
    /* the polar angle (starboard side, 0 to pi/2) at which station x's skin is at height y */
    const thAt = (x        , y        , g        ) => { let lo = -Math.PI / 2, hi = Math.PI / 2; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (pt(x, mid, g)[1] < y) lo = mid; else hi = mid; } return (lo + hi) / 2; };

    /* ---- the windows, as the side view draws them: each a hole in the skin and the lining, and glass over it ---- */
    const SIDEW = [
      { x0: -0.865, x1: -1.632, b0: 0.185, b1: 0.160, t0: 0.553, t1: 0.510 },   /* the door's */
      { x0: -1.732, x1: -2.347, b0: 0.185, b1: 0.270, t0: 0.492, t1: 0.431 },   /* the rear side window */
    ];
    const WSX = [-0.205, -0.775], WSY = 0.335, REARX = [-2.255, -2.655];
    const sideIn = (W     , x        , y        ) => { if (x > W.x0 || x < W.x1) return false; const u = (W.x0 - x) / (W.x0 - W.x1); return y > W.b0 + (W.b1 - W.b0) * u && y < W.t0 + (W.t1 - W.t0) * u; };
    /* (the hole is cut 2.5 cm inside each window's outline, along the skin's grid; the window's frame, laid on the
       exact outline 5 cm inward and 1 cm out, covers the grid's teeth: below) */
    const IN = 0.025, shrunk = (W     ) => ({ x0: W.x0 - IN, x1: W.x1 + IN, b0: W.b0 + IN, b1: W.b1 + IN, t0: W.t0 - IN, t1: W.t1 - IN });
    const SIDES = SIDEW.map(shrunk);
    const hole = (x        , y        ) => (x < WSX[0] - IN && x > WSX[1] + IN && y > WSY + IN) || (x < REARX[0] - IN && x > REARX[1] + IN && y > topAt(x) - 0.15 + IN) || SIDES.some((W) => sideIn(W, x, y));
    /* a window's own outline, unshrunk: which side of an edge its glass is */
    const inWin = (x        , y        ) => (x < WSX[0] && x > WSX[1] && y > WSY) || (x < REARX[0] && x > REARX[1] && y > topAt(x) - 0.15) || SIDEW.some((W) => sideIn(W, x, y));

    /* ---- the stations: close round the cabin, where the windows' edges are cut along them ---- */
    const STA           = [1.03, 1.00, 0.97, 0.94, 0.91, 0.88, 0.85, 0.80, 0.70, 0.55, 0.40, 0.25, 0.10, 0.0];
    for (let x = -0.05; x > -2.80; x -= 0.035) STA.push(+x.toFixed(4));
    for (const x of [-2.85, -3.0, -3.3, -3.7, -4.1, -4.5, -4.9, -5.3, -5.7, -6.0, -6.25, -6.40]) STA.push(x);
    const SEG = 128;
    /* the skin: rings of SEG points round each station, smooth normals, a quad left out where its middle is in a window */
    /* (each ring's points spaced evenly along its skin, from the keel round by starboard: by the polar angle the cabin's
       square shoulders got them 8 cm apart, and the windscreen's edge runs along a shoulder) */
    const ringOf = (x        , g        ) => {
      const N = 720, Q             = [], acc = [0];
      for (let k = 0; k <= N; k++) { Q.push(pt(x, -Math.PI / 2 + k / N * Math.PI * 2, g)); if (k) acc.push(acc[k - 1] + Math.hypot(Q[k][1] - Q[k - 1][1], Q[k][2] - Q[k - 1][2])); }
      const L = acc[N], r             = [];
      for (let k = 0, j = 0; k <= SEG; k++) { const sk = L * k / SEG; while (j < N - 1 && acc[j + 1] < sk) j++; const u = (sk - acc[j]) / Math.max(1e-9, acc[j + 1] - acc[j]); r.push([x, Q[j][1] + (Q[j + 1][1] - Q[j][1]) * u, Q[j][2] + (Q[j + 1][2] - Q[j][2]) * u]); }
      r[SEG] = r[0].slice();
      return r;
    };
    /* the skin: rings of SEG points round each station, smooth normals, a quad left out where its middle is in a window;
       and inside the cabin its lining, the same rings moved 1.5 cm in along their normals, facing in, the same quads
       left out, so the lining's window edges are the skin's own (a lining with holes of its own, 3 cm in, showed its
       edge through the glass above the frames) */
    const skin = (M     , paint                                    , lining                                                              ) => {
      const R = STA.map((x) => ringOf(x, 0)), NR               = [];
      const vid             = [];
      for (let i = 0; i < R.length; i++) {
        const row           = [], nrow             = [];
        for (let k = 0; k <= SEG; k++) {
          const p = R[i][k], along = sub(R[Math.min(R.length - 1, i + 1)][k], R[Math.max(0, i - 1)][k]), round = sub(R[i][(k + 1) % SEG], R[i][(k + SEG - 1) % SEG]);
          let n = norm(cross(round, along));
          const S = SEC(p[0], 0), out = [0, p[1] - S.yc, p[2]];
          if (n[1] * out[1] + n[2] * out[2] < 0) n = mul(n, -1);
          nrow.push(n); row.push(M.vert(p, n, paint(p[0], p[1])));
        }
        vid.push(row); NR.push(nrow);
      }
      const open              = [];
      for (let i = 0; i + 1 < R.length; i++) {
        const o            = [];
        for (let k = 0; k < SEG; k++) {
          const a = R[i][k], c = R[i + 1][k + 1], isHole = hole((a[0] + c[0]) / 2, (a[1] + c[1]) / 2);
          o.push(isHole);
          if (isHole) continue;
          const A = vid[i][k], B = vid[i + 1][k], Cc = vid[i + 1][k + 1], D = vid[i][k + 1];
          M.i.push(A, B, Cc, A, Cc, D);
        }
        open.push(o);
      }
      /* the lining */
      const lid             = [];
      for (let i = 0; i < R.length; i++) {
        const row           = [];
        for (let k = 0; k <= SEG; k++) { const n = NR[i][k], p = R[i][k]; row.push(lining.M.vert(sub(p, mul(n, lining.d)), mul(n, -1), lining.col)); }
        lid.push(row);
      }
      for (let i = 0; i + 1 < R.length; i++) {
        if (STA[i] > lining.x0 || STA[i + 1] < lining.x1) continue;
        for (let k = 0; k < SEG; k++) {
          if (open[i][k]) continue;
          const A = lid[i][k], B = lid[i + 1][k], Cc = lid[i + 1][k + 1], D = lid[i][k + 1];
          lining.M.i.push(A, Cc, B, A, D, Cc);
        }
      }
    };
    /* the paint: white, the belly a shade darker, the cowling's chin grey where the oil and exhaust stain it */
    const paint = (x        , y        ) => { const S = SEC(x, 0); return y < S.yc - S.h * 0.62 ? BELLY : WHITE; };
    /* (the cabin drawn first, so the glass drawn over it later sees it through: the floor, the panel, the seats, the
       lining; the skin after) */
    const FLY = -0.50;
    /* (2c) the cabin's own parts: what the seat sees of it (cab: the floor, the seats, the lining, the windows' inner frames),
       drawn in the cabin's light from the seat; and the plain panel and yokes (plain) for every other view, which the
       seat's own drawing replaces in detail (c172-cockpit.ts) */
    const cab = new Mesh(), plain = new Mesh();
    cab.box([-1.40, FLY, 0], [1.30, 0.015, 0.52], FLOOR);
    /* the panel across the cabin behind the cowling's top deck, its glare shield, the radios' stack in its middle, the
       two control columns coming through it with their yokes */
    plain.box([-0.22, 0.04, 0], [0.04, 0.20, 0.47], PANEL);
    plain.box([-0.30, 0.27, 0], [0.10, 0.02, 0.44], BLACK);
    plain.box([-0.21, 0.05, 0.02], [0.02, 0.17, 0.11], hex('#17191a'));
    for (const z of [-0.27, 0.25]) {
      plain.cyl([-0.18, 0.0, z], [-0.42, -0.02, z], 0.018, 0.018, BLACK, 8, true);
      plain.box([-0.43, -0.02, z], [0.015, 0.05, 0.16], BLACK);
    }
    /* two front seats and the rear bench, the seats' backs raked 12 deg */
    const rk = -12 * RAD, rf = [Math.cos(rk), Math.sin(rk), 0], ru = [-Math.sin(rk), Math.cos(rk), 0];
    for (const z of [-0.26, 0.26]) { cab.box([-0.98, -0.32, z], [0.24, 0.06, 0.21], SEAT); cab.box([-1.24, 0.02, z], [0.05, 0.32, 0.20], SEAT, rf, ru, [0, 0, 1]); }
    cab.box([-1.90, -0.34, 0], [0.24, 0.06, 0.48], SEAT); cab.box([-2.14, -0.02, 0], [0.05, 0.30, 0.48], SEAT, rf, ru, [0, 0, 1]);
    cab.box([-2.62, -0.25, 0], [0.04, 0.26, 0.44], LINER);
    /* the lining, facing in, and the skin */
    skin(m, paint, { x0: -0.12, x1: -2.68, col: LINER, d: 0.015, M: cab });
    /* the cone's end closed under the rudder */
    m.sphere([-6.40, (topAt(-6.40) + botAt(-6.40)) / 2, 0], 0.05, WHITE, 6, [0.6, 1, 1]);

    /* ---- the glass, laid just outside the skin over each hole, on grids of its own so its edges are smooth ---- */
    const G = new Mesh(), GL = 0.008;
    const glassQuad = (a          , b          , c          , d          , flip         ) => (flip ? G.quad(d, c, b, a, GLASS) : G.quad(a, b, c, d, GLASS));
    for (const side of [-1, 1]) for (const W of SIDEW) {
      const nx = 10, ny = 6, Pp = (i        , j        ) => { const u = i / nx, x = W.x0 + (W.x1 - W.x0) * u, b = W.b0 + (W.b1 - W.b0) * u, t = W.t0 + (W.t1 - W.t0) * u, y = b + (t - b) * j / ny; return [x, y, side * zAt(x, y, GL)]; };
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) glassQuad(Pp(i, j), Pp(i + 1, j), Pp(i + 1, j + 1), Pp(i, j + 1), side > 0);
    }
    /* the windscreen from its foot to its top and down to WSY on each side; the rear window over the top behind the wing */
    const overTop = (xa        , xb        , yEdge                       , nx        ) => {
      const nt = 24, Pq = (i        , k        ) => { const x = xa + (xb - xa) * i / nx, t0 = thAt(x, Math.min(yEdge(x), topAt(x) - 0.002), GL), th = t0 + (Math.PI - 2 * t0) * k / nt; return pt(x, th, GL); };
      for (let i = 0; i < nx; i++) for (let k = 0; k < nt; k++) glassQuad(Pq(i, k), Pq(i + 1, k), Pq(i + 1, k + 1), Pq(i, k + 1), false);
    };
    overTop(WSX[0], WSX[1], () => WSY, 14);
    overTop(REARX[0], REARX[1], (x) => topAt(x) - 0.15, 8);
    parts.push({ name: 'glass', mesh: G, pivot: [0, 0, 0], axis: [0, 1, 0], glass: true });
    /* (2c) the cabin's parts (filled as the frames are laid below): what the seat sees, and the plain stand-ins */
    parts.push({ name: 'cabin', mesh: cab, pivot: [0, 0, 0], axis: [0, 1, 0], inside: true });
    parts.push({ name: 'panelPlain', mesh: plain, pivot: [0, 0, 0], axis: [0, 1, 0], inside: 'simple' });
    /* the windows' frames: dark strips on the skin along each exact outline, 5 cm in from it and 1 cm out, lifted over
       the glass's edge; an outline is a run of (x, y) points on a side, its inside to the left going round */
    const FIN0 = 0.06, FOUT = 0.01, FL = 0.011;
    const frame = (pts            , side        , closed         , g         ) => {
      const gg = g == null ? FL : g;
      const n = pts.length, segs = closed ? n : n - 1;
      for (let i = 0; i < segs; i++) {
        const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(L / 0.03));
        /* (the strip's inward way: whichever side of the outline the window is on, found by looking 3 cm each way) */
        let nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        if (!inWin(mx + nx * 0.03, my + ny * 0.03) && inWin(mx - nx * 0.03, my - ny * 0.03)) { nx = -nx; ny = -ny; }
        for (let j = 0; j < k; j++) {
          const p0 = [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k], p1 = [a[0] + (b[0] - a[0]) * (j + 1) / k, a[1] + (b[1] - a[1]) * (j + 1) / k];
          const Q = [[p0[0] - nx * FOUT, p0[1] - ny * FOUT], [p1[0] - nx * FOUT, p1[1] - ny * FOUT], [p1[0] + nx * FIN0, p1[1] + ny * FIN0], [p0[0] + nx * FIN0, p0[1] + ny * FIN0]].map(([x, y]) => [x, y, side * zAt(x, y, gg)]);
          if (Q.some((q) => !(Math.abs(q[2]) > 0.01))) continue;
          /* (Inside) seen from the cabin a window's surround is the lining's moulded trim, as pale as the lining (the video's
             door posts and window frames); outside, the dark seal */
          const T = gg < 0 ? cab : m, col = gg < 0 ? LINER : SEALC;
          side < 0 ? T.quad(Q[0], Q[1], Q[2], Q[3], col) : T.quad(Q[3], Q[2], Q[1], Q[0], col);
        }
      }
    };
    /* (outside on the skin, and inside on the lining's face, 2.5 cm in: seen through the near glass, the far wall's
       windows have their frames too) */
    for (const g of [FL, -0.025]) for (const side of [-1, 1]) {
      /* (each outline drawn so its inside is to the left of its way round, seen from that side with x forward: the
         left wall's from the port side, whose "left" as drawn is up) */
      for (const W of SIDEW) { const o = [[W.x0, W.b0], [W.x1, W.b1], [W.x1, W.t1], [W.x0, W.t0]]; frame(side < 0 ? o : o.slice().reverse(), side, true, g); }
      /* the windscreen's foot on the side and its aft edge up to the cabin's top; the rear window's sill */
      const ws = [[WSX[0], WSY], [WSX[1], WSY], [WSX[1], topAt(WSX[1]) - 0.03]];
      frame(side < 0 ? ws : ws.slice().reverse(), side, false, g);
      const rw             = []; for (let i = 0; i <= 8; i++) { const x = REARX[0] + (REARX[1] - REARX[0]) * i / 8; rw.push([x, topAt(x) - 0.15]); }
      rw.push([REARX[1], topAt(REARX[1]) - 0.03]);
      frame(side < 0 ? rw : rw.slice().reverse(), side, false, g);
    }
    /* ...and the strips across the top: the windscreen's base where it meets the cowling's deck (its retaining strip),
       the rear window's aft edge; each from one side's edge over the top to the other's, 6 cm into the glass */
    const across = (x        , dir        , yEdge        , g        ) => {
      const t0 = thAt(x, Math.min(yEdge, topAt(x) - 0.002), g), nt = 24;
      for (let k = 0; k < nt; k++) {
        const ta = t0 + (Math.PI - 2 * t0) * k / nt, tb = t0 + (Math.PI - 2 * t0) * (k + 1) / nt, xi = x + dir * 0.07, xo = x - dir * 0.01;
        const q = [pt(xo, ta, g), pt(xo, tb, g), pt(xi, tb, g), pt(xi, ta, g)];
        const T = g < 0 ? cab : m, col = g < 0 ? LINER : SEALC;
        dir < 0 ? T.quad(q[0], q[1], q[2], q[3], col) : T.quad(q[3], q[2], q[1], q[0], col);
      }
    };
    for (const g of [FL, -0.025]) { across(WSX[0], -1, WSY, g); across(REARX[1], 1, topAt(REARX[1]) - 0.15, g); }
    /* the windscreen's centre strip and the door posts, dark, on the skin's line */
    for (const side of [-1, 1]) for (const [x, y0, y1] of [[-0.82, 0.17, 0.66], [-1.682, 0.17, 0.60]]) {
      const n = 8; for (let i = 0; i < n; i++) { const ya = y0 + (y1 - y0) * i / n, yb = y0 + (y1 - y0) * (i + 1) / n, za = side * zAt(x, ya, 0.006), zb = side * zAt(x, yb, 0.006), q = [[x + 0.025, ya, za], [x - 0.025, ya, za], [x - 0.025, yb, zb], [x + 0.025, yb, zb]]; side < 0 ? m.quad(q[0], q[1], q[2], q[3], SEALC) : m.quad(q[3], q[2], q[1], q[0], SEALC); }
    }

    /* ---- the cheat line: navy over red, strips on the skin from the cowling to the tail, rising with the cone ---- */
    const stripeY = (x        ) => (x > -2.4 ? -0.10 + 0.012 * (x + 2.4) * 0 : -0.10 + (-2.4 - x) * 0.06);
    for (const side of [-1, 1]) for (let x = 0.86; x > -6.1; x -= 0.12) {
      const xb = x - 0.12;
      for (const [y0, y1, col] of [[0, 0.05, RED], [0.06, 0.13, NAVY]]       ) {
        const q = [[x, stripeY(x) + y0], [xb, stripeY(xb) + y0], [xb, stripeY(xb) + y1], [x, stripeY(x) + y1]].map(([px, py]) => [px, py, side * zAt(px, py, 0.004)]);
        if (q.some((p) => !(Math.abs(p[2]) > 0.02))) continue;
        side < 0 ? m.quad(q[0], q[1], q[2], q[3], col) : m.quad(q[3], q[2], q[1], q[0], col);
      }
    }

    /* ---- the wing, root to tip each side: full chord over the cabin, cut for the flap, full, cut for the aileron, the tip ---- */
    const AILC = 13 * C.IN, FLAP0 = 0.60;
    const sec = (y        , cut        , side        ) => ({ o: [le(y), YW + y * TD, side * y], c: chord(y), inc: inc(y), cut, m: 0.02, p: 0.4, t: 0.12 });
    for (const side of [-1, 1]) {
      const upv = [0, Math.cos(DIH), -side * Math.sin(DIH)];
      const st = [0, FLAP0, P.Y1, P.ail[0], P.ail[1], P.half];
      const cutOf = (i        , y        ) => (i === 1 ? 0.70 : i === 3 ? 1 - AILC / chord(y) : 1);
      for (let i = 0; i < st.length - 1; i++) {
        const y0 = st[i], y1 = st[i + 1], c0 = cutOf(i, y0 + 1e-6), c1 = cutOf(i, y1 - 1e-6);
        const a = sec(y0, c0, side), b = sec(y1, c1, side);
        side < 0 ? wingSeg(m, b, a, upv, WHITE, false, false) : wingSeg(m, a, b, upv, WHITE, false, false);
      }
      /* the conical tip: the section shrinking to a blade over 0.14 m */
      const t0 = sec(P.half, 1, side), t1 = { o: [le(P.half) - 0.10, YW + (P.half + 0.14) * TD + 0.02, side * (P.half + 0.14)], c: chord(P.half) * 0.8, inc: -1.5, cut: 1, m: 0, p: 0.4, t: 0.03 };
      side < 0 ? wingSeg(m, t1, t0, upv, WHITE, true, false) : wingSeg(m, t0, t1, upv, WHITE, false, true);
      /* the flap and the aileron, each a part on its hinge line. (2b) Each names the flying part whose surface it is
         (c172.ts: the flap on the second panel out, the aileron on the fourth) and its sense: its axis points outboard
         on the right wing and inboard on the left, so on both it is the starboard axis turned by the dihedral, and a
         turn about it by a positive angle takes the trailing edge down, as the surface's own deflection does */
      const hinge = (y        , cut        ) => [le(y) - cut * chord(y), YW + y * TD - 0.02, side * y];
      const LR = side < 0 ? 'L' : 'R';
      const surf = (name        , y0        , y1        , cut0        , cut1        , kind        , follows        ) => {
        const h0 = hinge(y0, cut0), h1 = hinge(y1, cut1), axis = norm(sub(h1, h0)), M = new Mesh();
        const s0 = { o: [0, 0, 0], c: chord(y0) * (1 - cut0), inc: inc(y0), cut: 1, m: 0, p: 0.4, t: 0.09 };
        const s1 = { o: sub(h1, h0), c: chord(y1) * (1 - cut1), inc: inc(y1), cut: 1, m: 0, p: 0.4, t: 0.09 };
        side < 0 ? wingSeg(M, s1, s0, upv, WHITE, true, true) : wingSeg(M, s0, s1, upv, WHITE, true, true);
        parts.push({ name: name + LR, mesh: M, pivot: h0, axis: side < 0 ? mul(axis, -1) : axis, surf: kind, side, follows, sense: 1 });
      };
      surf('flap', FLAP0, P.Y1, 0.70, 0.70, 'flap', 'wing' + LR + '2');
      surf('aileron', P.ail[0], P.ail[1], 1 - AILC / chord(P.ail[0]), 1 - AILC / chord(P.ail[1]), 'aileron', 'wing' + LR + '4');
      /* the strut: from the cabin's lower side at the door's front post to the wing at 100 in, near its front spar,
         streamlined (a flattened box, 11 cm of chord) */
      const s0 = [-0.66, -0.50, side * 0.56], s1 = [-0.86, YW + P.Y1 * TD - 0.05, side * P.Y1];
      const ax = norm(sub(s1, s0)), cz = norm(cross([1, 0, 0], ax)), cx = norm(cross(ax, cz)), mid = mul(add(s0, s1), 0.5);
      m.box(mid, [Math.hypot(...sub(s1, s0)) / 2, 0.055, 0.019], WHITE, ax, cx, cz);
      /* a fuel cap on the wing over the tank, and the light at the tip */
      m.cyl([-1.15, YW + 1.6 * TD + 0.105, side * 1.6], [-1.15, YW + 1.6 * TD + 0.115, side * 1.6], 0.045, 0.045, GREY, 10, true);
      m.sphere([le(P.half) - 0.12, YW + P.half * TD + 0.01, side * (P.half + 0.10)], 0.035, side < 0 ? hex('#d81f1f') : hex('#1fbf4a'), 6);
    }
    /* the pitot under the left wing, the stall warning's slot in its leading edge */
    m.cyl([-0.85, YW + 2.2 * TD - 0.14, -2.2], [-0.35, YW + 2.2 * TD - 0.14, -2.2], 0.008, 0.008, GREY, 6, true);
    m.box([le(1.7) - 0.01, YW + 1.7 * TD + 0.01, -1.7], [0.012, 0.012, 0.06], BLACK);

    /* ---- the tail. The tailplane as the top view draws it: its leading edge at the centre line 4.91 m behind the
       firewall and at its tip (1.71 m out) 5.25; its elevators behind a straight hinge line 5.685 m back, their trailing
       edge 6.155 at the root and 5.984 at the tip; 0.20 m over the propeller's axis, NACA 0012 at -3 deg ---- */
    const YT = 0.20, HH = P.tailSpan / 2, XHG = -5.685, R0 = 0.10;
    const tle = (z        ) => -4.91 - 0.34 * z / HH, tte = (z        ) => -6.155 + 0.171 * z / HH;
    for (const side of [-1, 1]) {
      const st = (z        ) => ({ o: [tle(z), YT, side * z], c: tle(z) - XHG, inc: -3, cut: 1, m: 0, p: 0.4, t: 0.12 });
      const a = st(R0), b = st(HH);
      /* (Breaking point 7.198) each half a part of its own (its mesh in the model's frame, so turned about nothing), following
         its flying part (tailL, tailR) without turning: drawn
         where it always was, and not at all once that half has broken off (wings.ts isGone) */
      const TP = new Mesh();
      side < 0 ? wingSeg(TP, b, a, [0, 1, 0], WHITE, true, false) : wingSeg(TP, a, b, [0, 1, 0], WHITE, false, true);
      parts.push({ name: 'tailplane' + (side < 0 ? 'L' : 'R'), mesh: TP, pivot: [0, 0, 0], axis: [0, 0, 1], side, follows: 'tail' + (side < 0 ? 'L' : 'R'), sense: 0 });
      const E = new Mesh(), e0 = { o: [0, 0, 0], c: XHG - tte(R0 + 0.06), inc: -3, cut: 1, m: 0, p: 0.4, t: 0.10 }, e1 = { o: [0, 0, side * (HH - R0 - 0.06)], c: XHG - tte(HH), inc: -3, cut: 1, m: 0, p: 0.4, t: 0.10 };
      side < 0 ? wingSeg(E, e1, e0, [0, 1, 0], WHITE, true, true) : wingSeg(E, e0, e1, [0, 1, 0], WHITE, true, true);
      /* (2b: about the starboard axis on both sides, so a positive turn is the trailing edge down, as the tail's surface) */
      parts.push({ name: 'elevator' + (side < 0 ? 'L' : 'R'), mesh: E, pivot: [XHG, YT - 0.01, side * (R0 + 0.06)], axis: [0, 0, 1], surf: 'elevator', side, follows: 'tail' + (side < 0 ? 'L' : 'R'), sense: 1 });
    }
    /* the fin, standing on edge: its sections at their heights, swept back from the dorsal fillet to its top, its trailing
       edge the rudder's hinge line (from 5.82 m back at the cone's top to 6.47 at 1.53 m up, raked 27 deg) */
    const hingeX = (y        ) => -5.82 - 0.508 * (y - 0.25);
    const finSec = (y        , xle        ) => ({ o: [xle, y, 0], c: xle - hingeX(y), inc: 0, cut: 1, m: 0, p: 0.4, t: 0.10 });
    const FIN = [[0.24, -5.00], [0.613, -5.175], [0.771, -5.389], [1.164, -5.721], [1.627, -6.226]];
    for (let i = 0; i + 1 < FIN.length; i++) wingSeg(m, finSec(FIN[i][0], FIN[i][1]), finSec(FIN[i + 1][0], FIN[i + 1][1]), [0, 0, 1], WHITE, false, i + 2 === FIN.length);
    /* the dorsal fillet: a thin blade on the cone's top from behind the rear window, rising to the fin's leading edge */
    const DOR = [[-2.80, 0.37], [-3.485, 0.416], [-4.16, 0.481], [-4.836, 0.562], [-5.175, 0.613]];
    for (let i = 0; i + 1 < DOR.length; i++) {
      const [xa, ya] = DOR[i], [xb, yb] = DOR[i + 1], ta = topAt(xa) - 0.02, tb = topAt(xb) - 0.02, ka = 0.012 + 0.02 * i / 4, kb = 0.012 + 0.02 * (i + 1) / 4;
      for (const s of [-1, 1]) { const q = [[xa, ta, s * ka], [xb, tb, s * kb], [xb, yb, s * 0.004], [xa, ya, s * 0.004]]; s < 0 ? m.quad(q[0], q[1], q[2], q[3], WHITE) : m.quad(q[3], q[2], q[1], q[0], WHITE); }
      m.quad([xa, ya, -0.004], [xb, yb, -0.004], [xb, yb, 0.004], [xa, ya, 0.004], WHITE);
    }
    /* the rudder: about its hinge line, its trailing edge from 6.40 m back at its foot to 6.86 at its top, a horn
       balance ahead of the hinge over the fin's top */
    const hAx = norm([-0.65, 1.28, 0]), hP = [-5.82, 0.25, 0], R = new Mesh();
    const rSec = (y        , xle        , xte        ) => ({ o: sub([xle, y, 0], hP), c: xle - xte, inc: 0, cut: 1, m: 0, p: 0.4, t: 0.08 });
    wingSeg(R, rSec(0.16, hingeX(0.16), -6.396), rSec(0.80, hingeX(0.80), -6.55), [0, 0, 1], WHITE, true, false);
    wingSeg(R, rSec(0.80, hingeX(0.80), -6.55), rSec(1.53, hingeX(1.53), -6.83), [0, 0, 1], WHITE, false, false);
    wingSeg(R, rSec(1.53, -6.30, -6.83), rSec(1.64, -6.46, -6.857), [0, 0, 1], WHITE, true, true);
    /* (2b) the fin's surface is deflected toward its lower side, port, for a right rudder (the effect's gain -1); about
       the hinge's upward axis a positive turn takes the trailing edge to starboard, so its sense is -1 */
    parts.push({ name: 'rudder', mesh: R, pivot: hP, axis: hAx, surf: 'rudder', side: 1, follows: 'fin', sense: -1 });
    /* the beacon on the fin's top, the tail's white light, the VOR's whiskers */
    m.cyl([-6.33, 1.63, 0], [-6.33, 1.70, 0], 0.03, 0.025, hex('#c61a1a'), 8, true);
    R.sphere(sub([-6.46, 0.27, 0], hP), 0.025, hex('#f4f4f4'), 5);
    for (const s of [-1, 1]) m.cyl([-6.10, 1.40, 0], [-5.75, 1.47, s * 0.40], 0.005, 0.004, GREY, 4, true);

    /* ---- the nose: the spinner, the nose bowl's two inlets and its two lights, the carburettor's air inlet in the chin,
       the exhaust, the cowl flaps; antennas on the cone ---- */
    const sp = new Mesh();
    for (let k = 0; k < 8; k++) { const xa = 1.04 + 0.46 * k / 8, xb = 1.04 + 0.46 * (k + 1) / 8, ra = 0.19 * Math.sqrt(1 - Math.pow(k / 8, 1.6)), rb = 0.19 * Math.sqrt(Math.max(0, 1 - Math.pow((k + 1) / 8, 1.6))); sp.cyl([xa, 0, 0], [xb, 0, 0], ra, Math.max(rb, 0.002), CHROME, 16, false); }
    m.merge(sp);
    for (const s of [-1, 1]) {
      m.sphere([0.972, -0.02, s * 0.265], 0.085, BLACK, 8, [0.25, 0.75, 1.1]);
      m.sphere([0.925, -0.25, s * 0.11], 0.05, hex('#fff6d8'), 6, [0.3, 1, 1]);
    }
    m.box([0.885, -0.48, 0], [0.012, 0.05, 0.10], BLACK);
    m.cyl([0.10, -0.66, 0.30], [-0.10, -0.74, 0.32], 0.03, 0.03, DARK, 8, true);
    /* (Installed 7.167) the cowl flap, hinged at its front edge across the cowling's lower aft edge and standing at its
       channel's angle (the body's cowlflap part: 20 degrees full open, its trailing edge down into the stream) */
    { const CF = new Mesh(); CF.box([-0.10, 0, 0], [0.10, 0.008, 0.32], GREY); parts.push({ name: 'cowlflap', mesh: CF, pivot: [0.12, -0.715, 0], axis: [0, 0, 1], side: 1, follows: 'cowlflap', sense: 1 }); }
    /* the two com antennas on the cabin's top, standing on the wing's carry-through between its roots, raked aft (the
       three-view draws none on the cone, where 2a had put them) */
    for (const x of [-1.25, -1.75]) { const yu = at(rootUp, x); m.box([x - 0.03, yu + 0.13, 0], [0.04, 0.13, 0.004], DARK, [Math.cos(-22 * RAD), Math.sin(-22 * RAD), 0], [-Math.sin(-22 * RAD), Math.cos(-22 * RAD), 0], [0, 0, 1]); }
    m.cyl([-2.9, botAt(-2.9) + 0.01, 0], [-2.9, botAt(-2.9) - 0.09, 0], 0.006, 0.006, DARK, 4, true);
    /* the doors' seams and the steps under them; the baggage door on the left */
    for (const side of [-1, 1]) {
      const seam = (x0        , y0        , x1        , y1        ) => { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.05)); for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, ya = y0 + (y1 - y0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n, yb = y0 + (y1 - y0) * (i + 1) / n, za = side * zAt(xa, ya, 0.003), zb = side * zAt(xb, yb, 0.003), t = 0.006; m.quad([xa, ya - t, za], [xb, yb - t, zb], [xb, yb + t, zb], [xa, ya + t, za], GREY); m.quad([xa, ya + t, za], [xb, yb + t, zb], [xb, yb - t, zb], [xa, ya - t, za], GREY); } };
      seam(-0.83, 0.585, -1.70, 0.52); seam(-0.809, -0.465, -1.643, -0.429); seam(-0.83, 0.585, -0.809, -0.465); seam(-1.70, 0.52, -1.643, -0.429);
      if (side < 0) { seam(-2.25, 0.157, -2.74, 0.122); seam(-2.25, -0.426, -2.70, -0.461); seam(-2.25, 0.157, -2.25, -0.426); seam(-2.74, 0.122, -2.70, -0.461); }
      m.box([-1.25, -0.66, side * 0.64], [0.09, 0.012, 0.06], GREY);
      m.cyl([-1.25, -0.60, side * 0.58], [-1.25, -0.66, side * 0.64], 0.01, 0.01, GREY, 4, true);
    }
    parts.push({ name: 'pilot', mesh: AM.seated('#30343a'), pivot: [-1.04, 0.42, -0.26], axis: [0, 1, 0], pilot: true });

    /* ---- the gear. (2b) Each leg drawn from its pivot to its axle as it hangs, and folded as c172.ts's fold has it (one
       copy, the flying body's too: (Finals) its mass moves with it): the battle turns it about the fold's axis by its angle
       times what is left of the gear's travel. ---- */
    const RW = P.wheelR;
    for (const side of [-1, 1]) {
      const F = P.fold[side < 0 ? 'mainL' : 'mainR'], piv = F.pivot, axle = sub(F.axle, piv), g = new Mesh();
      const knee = [axle[0] * 0.35, axle[1] * 0.25, axle[2] * 0.62];
      g.cyl([0, 0, 0], knee, 0.042, 0.038, GREY, 8, true); g.cyl(knee, axle, 0.038, 0.03, GREY, 8, true);
      g.cyl(add(axle, [0, 0, side * -0.075]), add(axle, [0, 0, side * 0.075]), RW, RW, BLACK, 16, true);
      g.cyl(add(axle, [0, 0, side * -0.08]), add(axle, [0, 0, side * 0.08]), 0.09, 0.09, CHROME, 12, true);
      parts.push({ name: 'gear' + (side < 0 ? 'L' : 'R'), mesh: g, pivot: piv, axis: F.axis, gear: true, foldAng: F.ang });
    }
    const FN = P.fold.nose, ng = new Mesh(), npv = FN.pivot, nAxle = sub(FN.axle, npv);
    ng.cyl([0, 0, 0], [nAxle[0], nAxle[1] * 0.55, 0], 0.045, 0.045, CHROME, 10, true);
    ng.cyl([nAxle[0], nAxle[1] * 0.55, 0], [nAxle[0], nAxle[1] + 0.05, 0], 0.03, 0.03, GREY, 8, true);
    for (const s of [-1, 1]) ng.box([nAxle[0], nAxle[1] + 0.09, s * 0.07], [0.02, 0.07, 0.008], GREY);
    ng.cyl(add(nAxle, [0, 0, -0.06]), add(nAxle, [0, 0, 0.06]), 0.16, 0.16, BLACK, 16, true);
    ng.cyl(add(nAxle, [0, 0, -0.065]), add(nAxle, [0, 0, 0.065]), 0.07, 0.07, CHROME, 10, true);
    parts.push({ name: 'gearN', mesh: ng, pivot: npv, axis: FN.axis, gear: true, foldAng: FN.ang });

    /* ---- the propeller: two blades twisted along their span ---- */
    const pr = new Mesh(), PR = 0.965, PX = 1.04;
    /* (the blade's chord at its share x of the radius, m) */
    const chordAt = (x        ) => (x < 0.4 ? 0.09 + 0.20 * x : 0.17 - 0.13 * (x - 0.4) / 0.6);
    for (const s of [-1, 1]) {
      let prev                    = null;
      for (let k = 0; k <= 10; k++) {
        const x = 0.16 + 0.84 * k / 10, r = x * PR, ch = chordAt(x), tw = (40 - 26 * (x - 0.16) / 0.84) * RAD;
        const along = [0, s * r, 0], cvec = [-Math.sin(tw) * ch, 0, s * Math.cos(tw) * ch];
        const q = [add(along, mul(cvec, -0.35)), add(along, mul(cvec, 0.65))];
        if (prev) { const col = x > 0.92 ? WHITE : BLACK; pr.quad(prev[0], prev[1], q[1], q[0], col); pr.quad(prev[1], prev[0], q[0], q[1], col); }
        prev = q;
      }
    }
    /* (2b) the blades drawn where the shaft has turned them. (Inside) The blur was the blades' own share of each ring of the
       disc, B c / (2 pi r), a part of its own. (Through the blades 7.193) It is rotor-look.ts's now, for every rotor and
       propeller in the game, from these facts (its blades, their chord along the span, black with the tips' white band
       from 0.92 R): the same ring at speed, and below it the blades smeared over the angle they turn in a picture, sharp
       when they barely move, at the speed the shaft turns them, where a fade from 300 to 1,200 rpm stood in for it. */
    const look = { blades: 2, R: PR, root: 0.16, chord: (x        ) => chordAt(x), e: [0, 1, 0], prop: true,
      bands: [[0.92, BLACK.slice(0, 3)], [1, WHITE.slice(0, 3)]] };
    parts.push({ name: 'prop', mesh: pr, pivot: [PX, 0, 0], axis: [1, 0, 0], blades: true, radius: PR, look });

    /* (2b) handed: built with z to starboard, as the books draw it; the battle, whose frame sends a model's z to port,
       turns it over side for side when it first draws it (battle-air.ts overSide), as it does its jets */
    return { body: m, parts, len: P.length, gearH: P.ground, engines: [[0.55, 0, 0]], nozzle: [-0.10, -0.74, 0.32], cockpit: [-1.04, 0.42, -0.26],
      wingtips: [[le(P.half), YW + P.half * TD, P.half], [le(P.half), YW + P.half * TD, -P.half]], kind: 'c172', handed: true };
  }
  AM.MODELS.c172 = build;
  root.CinderC172Model = { build, naca };
})(typeof globalThis !== 'undefined' ? globalThis : this);
