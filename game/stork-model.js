/* GENERATED from src/stork-model.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* stork-model.ts (Brought down 7.363, piece 1): the Stork drawn from the figures it flies by.

   The drop aircraft fly as the Stork (wings-lift.ts: a tactical transport of the C-130 class) and were drawn as
   air-models.ts's transport: a loft of eight rings, wings that were slabs 0.6 m thick laid three metres ahead of where the
   flying wing is, engines as boxes, propellers as flat plates; the other side's drawn as an An-12, with a glazed nose and
   a tail gunner it does not fly with. Here the drawing is built from the flying body's own figures (CinderWings.resolve
   of 'stork': the wing's panels, their spans and chords, its dihedral and its height; the engines', the tail's, the fin's
   and the wheels' places; the propellers' diameter and blades; the flaps' and ailerons' chords), in the frame the body is
   reckoned in, turned to the drawing's axes: x forward from the wing's quarter chord on the fuselage's axis, y up, z to
   starboard, metres. So a part drawn here is where its forces act there, and where a round strikes it (wings-struck.ts).

     FUSELAGE   a loft of its own from the radome's tip to the tail cone: its upper half round, its lower flat-bottomed,
                the cargo floor 1.03 m over the ground on its wheels, the underside swept up from the ramp's hinge to the
                tail; the main gear's sponsons along its lower sides; the fairing over the wing's centre section.
     FLIGHT DECK the C-130's glasshouse: five panes across the windscreen, two side windows and an eyebrow each side, the
                two low windows each side of the nose a pilot sees his feet's way through; the radome under it.
     WING       NACA four-digit sections from 18 % thick at the root to 12 at the tip, on the flying wing's own planform,
                dihedral and height; the Fowler flaps on their tracks (they move aft as they go down), cut round the
                nacelles; the ailerons; rounded tips with their lights.
     NACELLES   each engine's where the body has it: the big spinner, the intake under it (the T56's gearbox sits over its
                engine), the nacelle rising into the wing's underside, its tailpipe past the trailing edge, sooted.
     PROPELLERS four wide blades of the type's diameter, twisted, turning one way as the body turns them; a second set
                feathered (blades edge on to the air), drawn when the crew have feathered that engine.
     TAIL       the tailplane's halves and their elevators on the flying parts' places and chords; the fin swept back from
                a dorsal fillet, its rudder; the tail cone.
     DOORS      the two paratroop doors where the battle's men leave (paratroopers.ts AIR.door), open on the run in with
                their air deflectors out; the ramp and the cargo door over it, cut from the skin itself, lowered and
                raised for a drop off the ramp; inside, a dark hold. The static lines of the men gone out of each door,
                streaming aft until they are pulled in.
     DETAIL     beacons, navigation and formation lights, pitot tubes, antennas and the HF wires, the crew door, the
                portholes, the radome's seam.

   Page only: it adds MODELS.stork (the Compact's paint) and MODELS['stork-owl'] (Zarechye's) to CinderAirModels and draws
   nothing by itself. Handed: built with z to starboard; the battle turns it over side for side once (battle-air.ts). */
(function (root     ) {
  'use strict';
  const AM = root.CinderAirModels, W = root.CinderWings, CM = root.CinderC172Model;
  if (!AM || !W || !W.resolve || !CM || !CM.naca) return;
  const Mesh = AM.Mesh, hex = AM.hex, naca = CM.naca, RAD = Math.PI / 180, PI = Math.PI;
  const add = (a          , b          ) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a          , b          ) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a          , k        ) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a          , b          ) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a          ) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a          , b          ) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const mix = (a          , b          , k        ) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, 1];
  /* The battle's cameras mirror the picture (gl-core.ts, on the cloth), so a face whose winding turns away from the eye is
     the one drawn as facing it, and the shader turns a normal over for a face seen from behind. A smooth surface here is
     therefore wound against its outward normals, as air-models.ts's loft, cylinder and sphere are; and a flat face takes
     the normal its winding does not, which lights it from whichever side the eye is on. (Mesh.quad, tri and box give a
     flat face its winding's normal, which this picture lights from behind.) */
  const turnN = (M     , v0        ) => { for (let k = v0 * 3; k < M.n.length; k++) M.n[k] = -M.n[k]; };
  const fquad = (M     , a          , b          , c          , d          , col          ) => { const v0 = M.p.length / 3; M.quad(a, b, c, d, col); turnN(M, v0); };
  const ftri = (M     , a          , b          , c          , col          ) => { const v0 = M.p.length / 3; M.tri(a, b, c, col); turnN(M, v0); };
  const fbox = (M     , c          , h          , col          , ax           , ay           , az           ) => { const v0 = M.p.length / 3; M.box(c, h, col, ax, ay, az); turnN(M, v0); };

  /* the two sides' paints: the transports' as they were (air-models.ts PALJ shadow and owl), the radome a shade darker */
  const PAINT      = {
    shadow: { skin: '#5b6457', dark: '#454c42', belly: '#6c7468', radome: '#4b5249' },
    owl: { skin: '#8d9095', dark: '#6b6e72', belly: '#a6a9ad', radome: '#74777b' },
  };
  const BLACK = hex('#141516'), SOOT = hex('#26221f'), FRAME = hex('#222527'), STEEL = hex('#5d6164');
  const HOLD = hex('#30352f'), FLOORC = hex('#3b3934'), RED = hex('#d21f1f'), GREEN = hex('#1fbf4a'), WHITE = hex('#f2f2ec');
  const SLIME = hex('#b4d08a'), BLADE = hex('#2b2e31'), TIP = hex('#cfcab5'), RUBBER = hex('#1d1f20');
  const GLASS0 = hex('#1d272e'), GLASS1 = hex('#4d5d68');

  /* ---- a monotone cubic through a table's rows (x falling): smooth, and never overshooting a row ---- */
  function mono(T            , k        )                        {
    const n = T.length, xs = T.map((r) => r[0]), ys = T.map((r) => r[k]), d           = [], m           = [];
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    m.push(d[0]);
    for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
    m.push(d[n - 2]);
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    return (x        ) => {
      if (x >= xs[0]) return ys[0];
      if (x <= xs[n - 1]) return ys[n - 1];
      let i = 0; while (i < n - 2 && x < xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
    };
  }

  /* ---- the flying body's figures (wings-lift.ts, the type 'stork'), in the drawing's axes ---- */
  function figures()      {
    const af = W.resolve('stork'), part = (id        ) => af.parts.find((q     ) => q.id === id);
    const fig = (q     , name        ) => { if (q) for (const e of q.fx) if (e.def.name === name) return e.fig; return null; };
    /* the wing's panels, root out: each panel's span is its area over its mean chord, and on a straight taper its mean
       chord is its chord at its middle, so two panels give the chord's law */
    const panels = [1, 2, 3, 4, 5].map((i) => { const q = part('wingR' + i); return { q, f: fig(q, 'panel'), s: fig(q, 'surface') }; });
    const cuts = [0];
    for (const p of panels) cuts.push(cuts[cuts.length - 1] + p.f.S / p.f.c);
    const mid = panels.map((p     , i        ) => (cuts[i] + cuts[i + 1]) / 2);
    const k = (panels[4].f.c - panels[0].f.c) / (mid[4] - mid[0]), C0 = panels[0].f.c - k * mid[0];
    const dih = -(panels[0].f.phi || 0), tanD = Math.tan(dih);
    /* the wing's chord plane over the fuselage's axis at the root (a panel's place is ZW - y tan(dihedral), z down) */
    const yw0 = -(panels[0].q.at[2] + panels[0].q.at[1] * tanD);
    const engines = ['eng1', 'eng2', 'eng3', 'eng4'].map((id) => {
      const q = part(id), pr = fig(q, 'propeller'), s = Math.abs(q.at[1]);
      let pi = 0; while (pi < 4 && s > cuts[pi + 1]) pi++;
      return { id, x: q.at[0], y: -q.at[2], z: q.at[1], R: pr ? pr.D / 2 : 2.05, B: pr ? pr.B : 4, panel: pi + 1 };
    });
    const tail = part('tailR'), tp = fig(tail, 'panel'), ts = fig(tail, 'surface');
    const fin = part('fin'), fp = fig(fin, 'panel'), fs = fig(fin, 'surface');
    const fus = part('fuselage'), ff = fig(fus, 'fuselage');
    const main = part('mainR'), mw = fig(main, 'wheel'), nose = part('nose'), nw = fig(nose, 'wheel');
    return {
      half: cuts[5], cuts, C0, k, dih, tanD, yw0, panels, engines,
      flapCf: panels[0].s.cf, flapIn: cuts[1] - panels[0].s.sf * (cuts[1] - cuts[0]), ailCf: panels[3].s.cf,
      tail: { x: tail.at[0], y: -tail.at[2], ac: tail.at[1], S: tp.S, c: tp.c, inc: (tp.i || 0) / RAD, cf: ts.cf, sf: ts.sf },
      fin: { x: fin.at[0], y: -fin.at[2], S: fp.S, c: fp.c, cf: fs.cf, sf: fs.sf },
      fus: { xn: fus.at[0], L: ff.L, W: ff.W, H: ff.H },
      ground: -(main.at[2] + (mw ? mw.L : 0.8)), main: { x: main.at[0], z: main.at[1] }, nose: { x: nose.at[0], ground: -(nose.at[2] + (nw ? nw.L : 0.8)) },
    };
  }

  /* ---- a lifting surface between two sections, smooth-shaded ----
     Each section {o: its leading edge, c: chord, inc: incidence (deg, nose up +), cut: the share of the chord drawn,
     m, p, t: its NACA section}, laid along the span with `up` its normal; closed at the cut (the hinge's face) and, when
     asked, at either end. `fwd` the chord's forward way (x, unless a surface stands on edge). */
  function foil(M     , a     , b     , upv          , col          , capA         , capB         , fwd           , n         )       {
    const N = n || 14, F = fwd || [1, 0, 0];
    const ring = (s     ) => {
      const sec = naca(s.m, s.p, s.t, N, s.cut), ci = Math.cos(s.inc * RAD), si = Math.sin(s.inc * RAD), out             = [];
      const pts = sec.up.slice().reverse().concat(sec.lo.slice(1));
      for (const [x, y] of pts) {
        const ax = -x * s.c, ay = y * s.c, rx = ax * ci - ay * si, ry = ax * si + ay * ci;
        out.push(add(s.o, add(mul(F, rx), mul(upv, ry))));
      }
      return out;
    };
    const A = ring(a), B = ring(b), L = A.length, km = Math.floor(L / 4);
    /* each point's normal: square to the way round the section and the way along the span. Worked the same way at every
       point, they all fall on one side; which side is settled once, at the middle of the upper surface (km), where the
       way out is plainly the way from the chord line to the surface */
    const normals = (R            , S            , o          ) => {
      const Nn = R.map((p, k) => norm(cross(sub(R[Math.min(L - 1, k + 1)], R[Math.max(0, k - 1)]), sub(S[k], p))));
      const rel = sub(R[km], o), off = sub(rel, mul(F, dot(rel, F)));
      return dot(Nn[km], off) < 0 ? Nn.map((v) => mul(v, -1)) : Nn;
    };
    const nA = normals(A, B, a.o), nB = normals(B, A, b.o);
    const base = M.p.length / 3;
    for (let k = 0; k < L; k++) M.vert(A[k], nA[k], col);
    for (let k = 0; k < L; k++) M.vert(B[k], nB[k], col);
    /* wound against the outward normals (the mirrored picture, above): the winding's sense settled at km too */
    const out = dot(cross(sub(A[km + 1], A[km]), sub(B[km], A[km])), nA[km]) > 0;
    for (let k = 0; k < L - 1; k++) {
      const i0 = base + k, i1 = base + k + 1, j0 = base + L + k, j1 = base + L + k + 1;
      if (out) M.i.push(i0, j0, i1, i1, j0, j1); else M.i.push(i0, i1, j0, i1, j1, j0);
    }
    /* the face at the cut (or the trailing edge's sliver) */
    fquad(M, A[L - 1], A[0], B[0], B[L - 1], col);
    const cap = (R            , flip         ) => { for (let k = 1; k < L - 1; k++) flip ? ftri(M, R[0], R[k + 1], R[k], col) : ftri(M, R[0], R[k], R[k + 1], col); };
    if (capA) cap(A, false);
    if (capB) cap(B, true);
  }
  /* a NACA section's surfaces at the share u of its chord (shares of the chord: [upper, lower]) */
  function surfAt(m        , p        , t        , u        )           {
    const x = clamp(u, 0, 1), yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x);
    const yc = m === 0 ? 0 : x < p ? m / (p * p) * (2 * p * x - x * x) : m / ((1 - p) * (1 - p)) * (1 - 2 * p + 2 * p * x - x * x);
    return [yc + yt, yc - yt];
  }

  function build(paint        )      {
    const PT = PAINT[paint] || PAINT.shadow, SKIN = hex(PT.skin), DARK = hex(PT.dark), BELLY = hex(PT.belly), RADOME = hex(PT.radome);
    const F = figures(), m = new Mesh(), parts        = [];
    const AIRB = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.airborneModel;

    /* ==== THE FUSELAGE ===============================================================================================
       Its nose at the flying fuselage's nose, its tail that fuselage's length behind. Under the flight deck the radome, an
       ellipsoid's front from its joint (XJ) to its tip; from there the tables (x falling): TOP and BOT its upper and lower
       lines, HW its half-width, SQ the squareness of its upper and lower halves (a superellipse each:
       |z / w|^q + |dy / h|^q = 1, q = 2 + 6 sq). The cargo floor 1.03 m over the ground (the ground 2.4 m under the axis
       on its wheels): 1.37 m under the axis; the belly 0.3 m under the floor; the cabin's roof round over it. */
    const XN = F.fus.xn, XT = XN - F.fus.L, XJ = XN - 1.15, G0 = F.ground, FLOOR = G0 + 1.03;
    const XH = -4.9, XRL = -7.9, XD = -12.8;            // the ramp's hinge, its lip, the cargo door's top hinge
    const TOPT = [[XJ, 1.04], [11.30, 1.27], [11.0, 1.53], [10.7, 1.77], [10.4, 1.95], [10.0, 2.06], [9.4, 2.10], [-10.5, 2.10], [-12.5, 2.06], [-14.5, 1.98], [-16.0, 1.90], [-16.8, 1.80], [XT, 1.64]];
    const BOTT = [[XJ, -1.50], [11.0, -1.60], [10.4, -1.67], [9.6, -1.70], [XH, -1.70], [-5.6, -1.62], [-6.5, -1.43], [XRL, -1.10], [-9.5, -0.62], [-11.0, -0.10], [-12.5, 0.40], [-14.0, 0.82], [-15.5, 1.18], [-16.5, 1.38], [XT, 1.56]];
    const HWT = [[XJ, 1.50], [11.2, 1.69], [10.8, 1.85], [10.4, 1.96], [9.9, 2.03], [9.2, 2.05], [XH, 2.05], [XRL, 2.00], [-9.5, 1.86], [-11.0, 1.64], [-12.5, 1.36], [-14.0, 1.04], [-15.5, 0.70], [-16.5, 0.44], [XT, 0.10]];
    const SQT = [[XJ, 0.02, 0.18], [10.0, 0.0, 0.28], [XH, 0.0, 0.30], [-12.5, 0.02, 0.22], [XT, 0.0, 0.05]];
    const topF = mono(TOPT, 1), botF = mono(BOTT, 1), hwF = mono(HWT, 1), squF = mono(SQT, 1), sqlF = mono(SQT, 2);

    /* the wing: its chord, leading edge, chord plane and thickness at y out from the axis */
    const chord = (s        ) => F.C0 + F.k * s, le = (s        ) => 0.25 * chord(s), yw = (s        ) => F.yw0 + s * F.tanD;
    const thick = (s        ) => 0.18 - 0.06 * s / F.half, CAMB = 0.02, CPOS = 0.4;
    /* the root section's lower surface (x falling): the fuselage's top is never above it, so the wing sits on the cabin */
    const RLO             = [];
    for (let i = 0; i <= 40; i++) { const u = (1 - Math.cos(i / 40 * PI)) / 2, c = chord(0); RLO.push([le(0) - u * c, yw(0) + surfAt(CAMB, CPOS, thick(0), u)[1] * c]); }
    const rootLo = mono(RLO, 1), rootTE = le(0) - chord(0);
    const topAt = (x        ) => { const t = topF(x); return x < le(0) && x > rootTE ? Math.min(t, rootLo(x) - 0.04) : t; };

    /* the radome: its section shrinks as an ellipsoid's to the tip, its middle sinking to the tip's height */
    const NOSEY = -0.32;
    const SEC = (x        , g        ) => {
      if (x > XJ) {
        const u = clamp((x - XJ) / (XN - XJ), 0, 1), f = Math.pow(Math.max(0, 1 - Math.pow(u, 2.2)), 1 / 2.2);
        const yc0 = (TOPT[0][1] + BOTT[0][1]) / 2, h0 = (TOPT[0][1] - BOTT[0][1]) / 2;
        return { yc: yc0 + (NOSEY - yc0) * u, h: Math.max(0.004, h0 * f) + g, w: Math.max(0.004, HWT[0][1] * f) + g, qu: 2.12, ql: 2 + 6 * 0.18 * (1 - u) };
      }
      const tp = topAt(x) + g, bt = botF(x) - g;
      return { yc: (tp + bt) / 2, h: (tp - bt) / 2, w: hwF(x) + g, qu: 2 + 6 * squF(x), ql: 2 + 6 * sqlF(x) };
    };
    const pt = (x        , th        , g        ) => {
      const S = SEC(x, g), c = Math.cos(th), s = Math.sin(th), q = s >= 0 ? S.qu : S.ql;
      const r = Math.pow(Math.pow(Math.abs(c) / S.w, q) + Math.pow(Math.abs(s) / S.h, q), -1 / q);
      return [x, S.yc + r * s, r * c];
    };
    /* the skin's half-width at height y on station x (0 above or below it), and the height of its upper skin at z */
    const zAt = (x        , y        , g        ) => {
      const S = SEC(x, g), d = (y - S.yc) / S.h, q = d >= 0 ? S.qu : S.ql, k = 1 - Math.pow(Math.min(1, Math.abs(d)), q);
      return S.w * Math.pow(Math.max(0, k), 1 / q);
    };
    const yTop = (x        , z        , g        ) => { const S = SEC(x, g), k = 1 - Math.pow(Math.min(1, Math.abs(z) / S.w), S.qu); return S.yc + S.h * Math.pow(Math.max(0, k), 1 / S.qu); };
    const thAt = (x        , y        , g        ) => { let lo = -PI / 2, hi = PI / 2; for (let i = 0; i < 40; i++) { const md = (lo + hi) / 2; if (pt(x, md, g)[1] < y) lo = md; else hi = md; } return (lo + hi) / 2; };

    /* ---- the stations: close at the nose and round the openings aft ---- */
    const STA           = [];
    for (let k = 0; k <= 18; k++) STA.push(XJ + (XN - XJ) * (1 - Math.pow(k / 18, 1.7)));
    for (let x = XJ - 0.06; x > 9.0; x -= 0.06) STA.push(+x.toFixed(4));
    for (let x = 9.0; x > -3.8; x -= 0.4) STA.push(+x.toFixed(4));
    for (let i = 0; i <= 90; i++) STA.push(+(-3.8 - 0.1 * i).toFixed(4));
    for (let x = XD - 0.2; x > XT + 0.05; x -= 0.2) STA.push(+x.toFixed(4));
    STA.push(XT);
    STA.sort((a, b) => b - a);
    const SEG = 128;
    /* a ring at station x: SEG points spaced evenly along its skin, from the keel round by starboard */
    const ringOf = (x        , g        ) => {
      const N = 720, Q             = [], acc = [0];
      for (let k = 0; k <= N; k++) { Q.push(pt(x, -PI / 2 + k / N * PI * 2, g)); if (k) acc.push(acc[k - 1] + Math.hypot(Q[k][1] - Q[k - 1][1], Q[k][2] - Q[k - 1][2])); }
      const L = acc[N], r             = [];
      for (let k = 0, j = 0; k <= SEG; k++) { const sk = L * k / SEG; while (j < N - 1 && acc[j + 1] < sk) j++; const u = (sk - acc[j]) / Math.max(1e-9, acc[j + 1] - acc[j]); r.push([x, Q[j][1] + (Q[j + 1][1] - Q[j][1]) * u, Q[j][2] + (Q[j + 1][2] - Q[j][2]) * u]); }
      r[SEG] = r[0].slice();
      return r;
    };

    /* the aft opening the ramp and the cargo door close: under a line along each side from just over the keel at the
       hinge to the cargo door's top hinge under the tail */
    const yEdge = (x        ) => (x > XRL ? -1.50 + (-0.90 + 1.50) * (XH - x) / (XH - XRL) : -0.90 + (0.78 + 0.90) * (XRL - x) / (XRL - XD));
    const inOpen = (x        , y        ) => x < XH && x > XD && y < yEdge(x);
    /* the paint: the belly a shade lighter under the section's middle, the radome its own, the walkway's soot behind the
       exhausts left to the nacelles */
    const paintAt = (x        , y        ) => { if (x > XJ - 0.02) return RADOME; const S = SEC(x, 0); return y < S.yc - S.h * 0.55 ? BELLY : SKIN; };

    /* the skin, and inside the hold its lining (the skin's rings 0.10 m in along their normals, facing in), with the ramp
       and the cargo door taken out as parts of their own */
    const RAMP = new Mesh(), DOOR = new Mesh(), LINER = new Mesh();
    {
      const R = STA.map((x) => ringOf(x, 0)), NR               = [], vid             = [], rid             = [], did             = [];
      for (let i = 0; i < R.length; i++) {
        const row           = [], rr           = [], dr           = [], nrow             = [];
        for (let k = 0; k <= SEG; k++) {
          const p = R[i][k], along = sub(R[Math.min(R.length - 1, i + 1)][k], R[Math.max(0, i - 1)][k]), round = sub(R[i][(k + 1) % SEG], R[i][(k + SEG - 1) % SEG]);
          let n = norm(cross(round, along));
          const S = SEC(p[0], 0), out = [0, p[1] - S.yc, p[2]];
          if (n[1] * out[1] + n[2] * out[2] < 0) n = mul(n, -1);
          if (i === 0) n = [1, 0, 0];
          nrow.push(n);
          const col = paintAt(p[0], p[1]);
          row.push(m.vert(p, n, col));
          /* (the ramp's and the door's own copies, in their frames about their hinges, below: only the rings they use) */
          if (p[0] <= XH + 0.01 && p[0] >= XD - 0.01) {
            if (p[0] >= XRL - 0.01) rr.push(RAMP.vert(sub(p, [XH, FLOOR - 0.13, 0]), n, col));
            if (p[0] <= XRL + 0.01) dr.push(DOOR.vert(sub(p, [XD, 0.78, 0]), n, col));
          }
        }
        vid.push(row); rid.push(rr); did.push(dr); NR.push(nrow);
      }
      for (let i = 0; i + 1 < R.length; i++) {
        for (let k = 0; k < SEG; k++) {
          const a = R[i][k], c = R[i + 1][k + 1], mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
          /* (a quad of the opening lies between two rings at or between its ends: there are rings at the hinge, the lip
             and the door's top, so each quad is wholly the ramp's, the door's or the skin's) */
          const T = inOpen(mx, my) ? (mx > XRL ? rid : did) : vid, M = T === vid ? m : T === rid ? RAMP : DOOR;
          const A = T[i][k], B = T[i + 1][k], Cc = T[i + 1][k + 1], D = T[i][k + 1];
          M.i.push(A, B, Cc, A, Cc, D);
        }
      }
      /* the hold's lining, from the cargo door's top hinge to 4 m ahead of the wing, closed there by a dark bulkhead */
      const X0 = 4.0;
      const lid             = [], li           = [];
      for (let i = 0; i < R.length; i++) {
        if (STA[i] > X0 + 1e-6 || STA[i] < XD - 1e-6) { lid.push([]); continue; }
        li.push(i);
        const row           = [];
        for (let k = 0; k <= SEG; k++) row.push(LINER.vert(sub(R[i][k], mul(NR[i][k], 0.10)), mul(NR[i][k], -1), HOLD));
        lid.push(row);
      }
      for (let j = 0; j + 1 < li.length; j++) {
        const i = li[j], i2 = li[j + 1];
        for (let k = 0; k < SEG; k++) { const A = lid[i][k], B = lid[i2][k], Cc = lid[i2][k + 1], D = lid[i][k + 1]; LINER.i.push(A, Cc, B, A, D, Cc); }
      }
      /* the floor, the roller tracks along it, the bulkhead */
      const fw = zAt(X0, FLOOR, -0.1);
      fquad(LINER, [X0, FLOOR, -fw], [X0, FLOOR, fw], [XH, FLOOR, fw], [XH, FLOOR, -fw], FLOORC);
      for (const z of [-1.1, -0.45, 0.45, 1.1]) fbox(LINER, [(X0 + XH) / 2, FLOOR + 0.012, z], [(X0 - XH) / 2, 0.012, 0.05], STEEL);
      { const bc = [X0, SEC(X0, 0).yc, 0]; LINER.sphere(bc, 1, HOLD, 10, [0.02, SEC(X0, 0).h - 0.1, hwF(X0) - 0.1]); }
    }
    m.merge(LINER);
    /* the tail cone's end, closed under the rudder, with its white light */
    m.sphere([XT, (topF(XT) + botF(XT)) / 2, 0], 0.06, SKIN, 6, [0.8, 1.4, 1]);
    m.sphere([XT - 0.04, (topF(XT) + botF(XT)) / 2 + 0.02, 0], 0.035, WHITE, 5);

    /* ---- the ramp and the cargo door ----
       The ramp: the hold's floor carried on aft, hinged at the floor's end; closed it slopes up 11 degrees with the
       underside, and for a drop off the ramp it is let down level (its own figure: the closed underside's slope at the
       hinge). Its upper face is the floor's own (the roller tracks). The cargo door: the underside of the swept-up tail
       over it, hinged at its top under the tail; for a drop it swings up inside, its forward edge rising some 2.3 m. */
    const RAMPANG = Math.atan2(botF(XRL) - botF(XH), XH - XRL);
    {
      const fy = FLOOR - (FLOOR - 0.13), wr = zAt(XH, FLOOR, -0.1) - 0.05;
      /* (its upper face as it lies closed: from the hinge up the slope to the lip, in the ramp's frame) */
      const up = (x        ) => fy + (XH - x) * Math.tan(RAMPANG) * 0;
      const ca = Math.cos(RAMPANG), sa = Math.sin(RAMPANG), L = (XH - XRL) / ca;
      const P = (s        , z        ) => [-s * ca, fy + s * sa, z];
      fquad(RAMP, P(0, -wr), P(0, wr), P(L, wr), P(L, -wr), FLOORC);
      for (const z of [-1.1, -0.45, 0.45, 1.1]) { const a = P(0, z - 0.05), b = P(L, z - 0.05), c = P(L, z + 0.05), d = P(0, z + 0.05); fquad(RAMP, add(a, [0, 0.02, 0]), add(d, [0, 0.02, 0]), add(c, [0, 0.02, 0]), add(b, [0, 0.02, 0]), STEEL); }
      void up;
      parts.push({ name: 'ramp', mesh: RAMP, pivot: [XH, FLOOR - 0.13, 0], axis: [0, 0, 1], opens: 'ramp', openAng: RAMPANG });
      parts.push({ name: 'cargodoor', mesh: DOOR, pivot: [XD, 0.78, 0], axis: [0, 0, 1], opens: 'ramp', openAng: 28 * RAD });
    }

    /* ---- the sponsons along the lower sides, the main gear's, and the fairing over the wing's centre section ---- */
    {
      const S0 = [[2.62, 0.04, 0.04], [2.52, 0.40, 0.38], [2.30, 0.64, 0.60], [1.95, 0.75, 0.71], [1.40, 0.79, 0.75], [-2.70, 0.79, 0.75], [-3.25, 0.70, 0.66], [-3.60, 0.48, 0.46], [-3.78, 0.10, 0.10]];
      const sp = new Mesh();
      sp.loft(S0.map(([x, w, h]) => ({ x, y: -0.97, w, h, sq: 0.35 })), SKIN, 24, (s     , t        , p          ) => (p[1] < -1.25 ? BELLY : SKIN));
      for (const side of [-1, 1]) {
        const q = new Mesh();
        for (let i = 0; i < sp.p.length; i += 3) q.vert([sp.p[i], sp.p[i + 1], sp.p[i + 2] + side * 1.86], [sp.n[i], sp.n[i + 1], sp.n[i + 2]], [sp.c[i / 3 * 4], sp.c[i / 3 * 4 + 1], sp.c[i / 3 * 4 + 2], 1]);
        q.i = sp.i.slice(); m.merge(q);
      }
      /* (the fairing: its sides come down inside the round of the cabin's top, so no gap shows under its edge) */
      const FA = [[2.75, 0.10, 1.55, 0.05], [2.15, 1.05, 1.62, 0.62], [1.25, 1.40, 1.50, 1.20], [-1.2, 1.45, 1.50, 1.30], [-3.5, 1.40, 1.50, 1.20], [-4.7, 1.10, 1.50, 0.85], [-5.9, 0.55, 1.62, 0.42], [-6.6, 0.08, 1.70, 0.05]];
      m.loft(FA.map(([x, w, y, h]) => ({ x, y, w, h, sq: 0.22 })), SKIN, 28, null, true);
    }

    /* ==== THE FLIGHT DECK'S GLASS ======================================================================================
       Laid 8 mm over the skin on grids of their own; their frames dark strips 12 mm out. The windscreen: five panes across
       the front from the radome's joint to the brow; behind it each side two side windows and an eyebrow over them; in
       the nose's sides, under the windscreen, the two low windows. */
    const G = new Mesh(), GL = 0.008, FL = 0.012;
    const glassCol = (y        ) => mix(GLASS0, GLASS1, clamp((y - 0.8) / 1.4, 0, 1) * 0.7);
    const WSF = 11.48, WST = 10.66, footY = (x        ) => 1.02 + 0.06 * (WSF - x) / (WSF - WST);
    {
      const nx = 16, nt = 96;
      const Pw = (i        , j        ) => { const x = WSF + (WST - WSF) * i / nx, t0 = thAt(x, Math.min(footY(x), topAt(x) - 0.01), GL), th = t0 + (PI - 2 * t0) * j / nt; return pt(x, th, GL); };
      for (let i = 0; i < nx; i++) for (let j = 0; j < nt; j++) { const a = Pw(i, j), b = Pw(i + 1, j), c = Pw(i + 1, j + 1), d = Pw(i, j + 1); fquad(G, a, d, c, b, glassCol((a[1] + c[1]) / 2)); }
    }
    /* a strip on the side of the skin along (x0, y0) to (x1, y1), w wide, g out */
    const strip = (M     , x0        , y0        , x1        , y1        , side        , w        , g        , col          ) => {
      const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 0.05)), nx = -(y1 - y0) / L * w / 2, ny = (x1 - x0) / L * w / 2;
      for (let i = 0; i < n; i++) {
        const xa = x0 + (x1 - x0) * i / n, ya = y0 + (y1 - y0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n, yb = y0 + (y1 - y0) * (i + 1) / n;
        const q = [[xa - nx, ya - ny], [xb - nx, yb - ny], [xb + nx, yb + ny], [xa + nx, ya + ny]].map(([x, y]) => [x, y, side * zAt(x, y, g)]);
        if (q.some((p) => !(Math.abs(p[2]) > 0.02))) continue;
        side < 0 ? fquad(M, q[0], q[1], q[2], q[3], col) : fquad(M, q[3], q[2], q[1], q[0], col);
      }
    };
    const outline = (M     , P            , side        , w        , g        , col          ) => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; strip(M, a[0], a[1], b[0], b[1], side, w, g, col); } };
    /* a window on a side: glass over (x0..x1) x (b..t) and its frame */
    const sideWin = (x0        , x1        , b0        , t0        , b1        , t1        ) => {
      for (const side of [-1, 1]) {
        const nx = 8, ny = 6, Pp = (i        , j        ) => { const u = i / nx, x = x0 + (x1 - x0) * u, b = b0 + (b1 - b0) * u, t = Math.min(t0 + (t1 - t0) * u, topAt(x) - 0.03), y = b + (t - b) * j / ny; return [x, y, side * zAt(x, y, GL)]; };
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = Pp(i, j), b = Pp(i + 1, j), c = Pp(i + 1, j + 1), d = Pp(i, j + 1); side > 0 ? fquad(G, a, b, c, d, glassCol(a[1])) : fquad(G, d, c, b, a, glassCol(a[1])); }
        outline(m, [[x0, b0], [x1, b1], [x1, Math.min(t1, topAt(x1) - 0.03)], [x0, Math.min(t0, topAt(x0) - 0.03)]], side, 0.05, FL, FRAME);
      }
    };
    sideWin(10.64, 10.10, 1.09, 1.78, 1.10, 1.79);           // the side windows
    sideWin(10.02, 9.44, 1.11, 1.77, 1.12, 1.74);
    sideWin(10.52, 10.08, 1.84, 1.95, 1.86, 2.00);          // the eyebrows
    sideWin(11.36, 11.08, -0.12, 0.60, -0.16, 0.66);        // the low windows in the nose's sides
    sideWin(11.03, 10.76, -0.18, 0.67, -0.20, 0.70);
    /* the windscreen's posts (where the skin's z is each post's), its foot along the radome's joint and its top at the brow */
    {
      const post = (z0        ) => {
        const n = 14;
        for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
          const xa = WSF + (WST - WSF) * i / n, xb = WSF + (WST - WSF) * (i + 1) / n, za = s * z0, w = 0.032;
          const q = [[xa, za - w], [xb, za - w], [xb, za + w], [xa, za + w]].map(([x, z]) => [x, yTop(x, z, FL), z]);
          if (q.some((p) => p[1] < footY(p[0]))) continue;
          fquad(m, q[0], q[3], q[2], q[1], FRAME);
        }
      };
      post(0.0); post(0.62); post(1.18);
      const across = (x        , yE        , dir        ) => {
        const t0 = thAt(x, Math.min(yE, topAt(x) - 0.01), FL), nt = 48;
        for (let k = 0; k < nt; k++) {
          const ta = t0 + (PI - 2 * t0) * k / nt, tb = t0 + (PI - 2 * t0) * (k + 1) / nt, xi = x + dir * 0.06, xo = x - dir * 0.01;
          const q = [pt(xo, ta, FL), pt(xo, tb, FL), pt(xi, tb, FL), pt(xi, ta, FL)];
          dir < 0 ? fquad(m, q[0], q[1], q[2], q[3], FRAME) : fquad(m, q[3], q[2], q[1], q[0], FRAME);
        }
      };
      across(WSF + 0.02, footY(WSF), -1); across(WST - 0.02, 1.06, 1);
      for (const side of [-1, 1]) strip(m, WSF, footY(WSF), WST, footY(WST), side, 0.06, FL, FRAME);
    }
    parts.push({ name: 'glass', mesh: G, pivot: [0, 0, 0], axis: [0, 1, 0], glass: true });

    /* ---- the doors: the crew's forward on the left, and the paratroop doors where the battle's men leave ----
       (AIR.door.at, reference axes: x the door's middle, y its side, z a man's harness as he steps out; the door 0.91 m
       wide and 1.83 high from the floor, as a C-130's) */
    const DA = AIRB && AIRB.door && AIRB.door.at ? AIRB.door.at : [-4.35, 2.15, 0.27], DX = DA[0], DW = 0.91, DH = 1.83;
    for (const side of [-1, 1]) {
      /* the paratroop door's seam and its window; open, a doorway into the dark hold, and its air deflector standing out
         ahead of it into the stream (a panel hinged at its forward edge, swung out 65 degrees) */
      const x0 = DX + DW / 2, x1 = DX - DW / 2, y0 = FLOOR, y1 = FLOOR + DH;
      outline(m, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], side, 0.03, 0.006, FRAME);
      { const zc = side * zAt(DX, 0.15, 0.008); m.sphere([DX, 0.15, zc], 1, GLASS0, 8, [0.15, 0.15, 0.02]); }
      const way = new Mesh(), nx = 6, ny = 10;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const P = (a        , b        ) => { const x = x0 + (x1 - x0) * a / nx, y = y0 + (y1 - y0) * b / ny; return [x, y, side * zAt(x, y, 0.01)]; };
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        side > 0 ? fquad(way, a, b, c, d, HOLD) : fquad(way, d, c, b, a, HOLD);
      }
      parts.push({ name: 'doorway' + (side < 0 ? 'L' : 'R'), mesh: way, pivot: [0, 0, 0], axis: [0, 1, 0], shows: 'door' });
      const zf = side * zAt(x0 + 0.04, (y0 + y1) / 2, 0), df = new Mesh();
      fbox(df, [-0.16, 0, 0], [0.16, DH * 0.45, 0.012], SKIN);
      parts.push({ name: 'deflector' + (side < 0 ? 'L' : 'R'), mesh: df, pivot: [x0 + 0.06, (y0 + y1) / 2, zf], axis: [0, side, 0], opens: 'door', openAng: 65 * RAD });
      /* the static lines of the men out of this door, each from the anchor cable inside the door aft along the skin with
         its deployment bag on its end, until the loadmaster pulls them in */
      const ln = new Mesh();
      for (let j = 0; j < 8; j++) {
        const yy = y1 - 0.12 - j * 0.035, len = 3.2 + 0.45 * (j % 4), zz = side * (zAt(x1, yy, 0) + 0.10 + 0.05 * (j % 3));
        const a = [x1 + 0.05, yy, zz], b = [x1 - len, yy - 0.5 - 0.12 * j, zz + side * (0.25 + 0.06 * j)];
        ln.cyl(a, b, 0.014, 0.014, hex('#c9c2a0'), 4, false);
        fbox(ln, add(b, [-0.18, 0, 0]), [0.18, 0.07, 0.07], hex('#5f6047'), norm(sub(b, a)), [0, 1, 0], [0, 0, 1]);
      }
      parts.push({ name: 'lines' + (side < 0 ? 'L' : 'R'), mesh: ln, pivot: [0, 0, 0], axis: [0, 1, 0], shows: 'lines' });
      /* the portholes: two a side, ahead of the wing and behind it */
      for (const x of [5.3, -2.4]) { const zc = side * zAt(x, 0.40, 0.008); m.sphere([x, 0.40, zc], 1, GLASS0, 8, [0.16, 0.16, 0.02]); }
    }
    /* the crew's door under the flight deck on the left, with its window */
    outline(m, [[8.35, -1.62], [7.40, -1.62], [7.40, 0.18], [8.35, 0.18]], -1, 0.03, 0.006, FRAME);
    { const zc = -zAt(7.88, -0.05, 0.008); m.sphere([7.88, -0.05, zc], 1, GLASS0, 8, [0.15, 0.15, 0.02]); }
    /* the ramp's and the cargo door's seams along each side, and the cargo door's top */
    for (const side of [-1, 1]) {
      for (let i = 0; i < 40; i++) { const xa = XH - (XH - XD) * i / 40, xb = XH - (XH - XD) * (i + 1) / 40; strip(m, xa, yEdge(xa) + 0.02, xb, yEdge(xb) + 0.02, side, 0.05, 0.006, FRAME); }
    }

    /* ==== THE WING =================================================================================================
       The fixed wing in pieces between stations: its root inside the fairing, the flaps' inner end at the fuselage's
       side, the nacelles' sides (the flaps cut round them), the panels' own cuts and the tip; cut at the flap's or the
       aileron's hinge where one hangs. Each piece is drawn with the panel it belongs to (a part following that panel: not
       drawn once it has broken off, wings.ts isGone). */
    const NACW = 0.65, FLAPIN = Math.max(F.flapIn, 2.2), FLAPOUT = F.cuts[3], STIP = F.half - 0.3, AILOUT = STIP;
    const flapC = 1 - F.flapCf, ailC = 1 - F.ailCf;
    const nacS = F.engines.map((e     ) => Math.abs(e.z));
    const panelOf = (s        ) => { let i = 0; while (i < 4 && s >= F.cuts[i + 1] - 1e-6) i++; return i + 1; };
    const sec = (s        , cut        , side        ) => ({ o: [le(s), yw(s), side * s], c: chord(s), inc: 0, cut, m: CAMB, p: CPOS, t: thick(s) });
    const PANEL                      = {};
    const panelMesh = (side        , i        ) => { const id = 'wing' + (side < 0 ? 'L' : 'R') + i; return PANEL[id] || (PANEL[id] = new Mesh()); };
    for (const side of [-1, 1]) {
      const upv = [0, Math.cos(F.dih), -side * Math.sin(F.dih)];
      const st = [1.2, FLAPIN, ...nacS.filter((s        , j        ) => F.engines[j].z * side > 0).flatMap((s        ) => [s - NACW, s + NACW]), ...F.cuts.slice(1, 5), STIP];
      const ss = Array.from(new Set(st.map((v        ) => +v.toFixed(4)))).sort((a, b) => a - b);
      const covered = (s        ) => s > FLAPIN && s < AILOUT && !nacS.some((n        ) => Math.abs(s - n) < NACW);
      for (let j = 0; j + 1 < ss.length; j++) {
        const s0 = ss[j], s1 = ss[j + 1], md = (s0 + s1) / 2, cut = !covered(md) ? 1 : md < FLAPOUT ? flapC : ailC;
        const M = panelMesh(side, panelOf(md)), a = sec(s0, cut, side), b = sec(s1, cut, side);
        side < 0 ? foil(M, b, a, upv, SKIN, true, j > 0, undefined, 16) : foil(M, a, b, upv, SKIN, j > 0, true, undefined, 16);
      }
      /* the tip: the section rounding off over its last 0.3 m (the span the flying wing has), its navigation light on the end */
      const t0 = sec(STIP, ailC, side), t1 = { o: [le(STIP) - 0.12, yw(STIP) + 0.30 * F.tanD + 0.01, side * F.half], c: chord(STIP) * 0.78, inc: 0, cut: 1, m: 0, p: 0.4, t: 0.05 };
      const Mt = panelMesh(side, 5);
      side < 0 ? foil(Mt, t1, t0, upv, SKIN, true, false, undefined, 16) : foil(Mt, t0, t1, upv, SKIN, false, true, undefined, 16);
      Mt.sphere([le(STIP) - 0.35, yw(STIP) + 0.33 * F.tanD, side * (F.half + 0.01)], 0.06, side < 0 ? RED : GREEN, 6);
      /* the formation light near the tip, on the top */
      fbox(Mt, [le(STIP) - 0.9, yw(STIP) + 0.17, side * (STIP - 0.4)], [0.35, 0.006, 0.04], SLIME);
      /* the moving surfaces. A Fowler flap runs aft on its tracks as it goes down: drawn as a turn about a point 1.2 m under
         its leading edge, which takes it 0.37 m aft at the run's 18 degrees and 0.7 m at full flap. An aileron turns on
         its hinge. Each names the panel whose surface it is (and whose deflection the body gives it) and its sense: its
         axis is the starboard axis turned by the dihedral, so a positive turn takes its trailing edge down. */
      const LR = side < 0 ? 'L' : 'R';
      const moving = (name        , s0        , s1        , cut        , kind        , depth        ) => {
        const h0 = [le(s0) - cut * chord(s0), yw(s0) - 0.01, side * s0], h1 = [le(s1) - cut * chord(s1), yw(s1) - 0.01, side * s1];
        const ax = norm(sub(h1, h0)), pv = add(h0, mul(upv, -depth)), M = new Mesh();
        const f0 = { o: sub(h0, pv), c: chord(s0) * (1 - cut) * 1.02, inc: 0, cut: 1, m: 0.02, p: 0.3, t: 0.10 };
        const f1 = { o: sub(h1, pv), c: chord(s1) * (1 - cut) * 1.02, inc: 0, cut: 1, m: 0.02, p: 0.3, t: 0.10 };
        side < 0 ? foil(M, f1, f0, upv, SKIN, true, true, undefined, 10) : foil(M, f0, f1, upv, SKIN, true, true, undefined, 10);
        parts.push({ name: name + LR + '_' + s0.toFixed(1), mesh: M, pivot: pv, axis: side < 0 ? mul(ax, -1) : ax, surf: kind, side, follows: 'wing' + LR + panelOf((s0 + s1) / 2), sense: 1 });
      };
      for (let j = 0; j + 1 < ss.length; j++) {
        const s0 = ss[j], s1 = ss[j + 1], md = (s0 + s1) / 2;
        if (!covered(md)) continue;
        if (md < FLAPOUT) moving('flap', s0, s1, flapC, 'flap', 1.2);
        else moving('aileron', s0, s1, ailC, 'aileron', 0);
      }
    }
    for (const id in PANEL) parts.push({ name: id, mesh: PANEL[id], pivot: [0, 0, 0], axis: [0, 0, 1], on: id });

    /* ==== THE NACELLES AND THE PROPELLERS ============================================================================ */
    const BR = 2.05;
    const bladeC = (x        ) => (x < 0.30 ? 0.30 : x < 0.55 ? 0.30 + 0.10 * (x - 0.30) / 0.25 : x < 0.92 ? 0.40 - 0.06 * (x - 0.55) / 0.37 : 0.34 * Math.sqrt(Math.max(0.03, 1 - Math.pow((x - 0.92) / 0.08, 2))));
    const LOOK = { blades: 4, R: BR, root: 0.5 / BR, chord: (x        ) => bladeC(x), e: [0, 1, 0], prop: true, bands: [[0.93, BLADE.slice(0, 3)], [1, TIP.slice(0, 3)]] };
    /* the blades (four, blade 0 along up), each twisted from its root to its tip about its blade angle at three quarters
       of its radius: (beta75) 30 degrees as it turns on the run, 86 feathered. Turning clockwise seen from behind (the
       type's hand): a blade going up-and-to-starboard leads with its leading edge, forward. */
    const blades = (R        , beta75        ) => {
      const M = new Mesh(), r0 = 0.5;
      for (let k = 0; k < 4; k++) {
        const ph = k * PI / 2, e = [0, Math.cos(ph), Math.sin(ph)], tg = [0, -Math.sin(ph), Math.cos(ph)];
        let prev                    = null;
        for (let i = 0; i <= 12; i++) {
          const r = r0 + (R - r0) * i / 12, x = r / R, c = bladeC(x), th = (beta75 + 22 * (0.75 - x) / 0.5) * RAD;
          const ch = add(mul(tg, Math.cos(th)), mul([1, 0, 0], Math.sin(th))), nn = norm(cross(ch, e)), tk = c * (0.10 - 0.05 * x) / 2;
          const cen = mul(e, r), q = [add(cen, mul(ch, 0.4 * c)), add(add(cen, mul(ch, -0.05 * c)), mul(nn, tk)), add(cen, mul(ch, -0.6 * c)), add(add(cen, mul(ch, -0.05 * c)), mul(nn, -tk))];
          const col = x > 0.93 ? TIP : BLADE;
          if (prev) for (let j = 0; j < 4; j++) { const j2 = (j + 1) % 4; fquad(M, prev[j], prev[j2], q[j2], q[j], col); }
          prev = q;
        }
      }
      return M;
    };
    const PROPRUN = blades(BR, 30), PROPFEA = blades(BR, 86);
    for (const E of F.engines) {
      const xp = E.x, ye = E.y, ze = E.z, s = Math.abs(ze), side = ze < 0 ? -1 : 1, c = chord(s), xl = le(s), xt = xl - c;
      const lo = (u        ) => yw(s) + surfAt(CAMB, CPOS, thick(s), u)[1] * c;
      const N = new Mesh();
      /* (x, middle's height, half-width, half-height, squareness): from the spinner's back up into the wing's underside,
         on under it past the trailing edge to the tailpipe */
      /* (its floor 0.95 m under the thrust line, where the engine and its intake hang under the gearbox the propeller's
         shaft comes out of) */
      const NS = [[xp - 0.20, ye - 0.18, 0.60, 0.76, 0.25], [xp - 0.95, ye - 0.12, 0.66, 0.84, 0.3],
        [xl + 0.55, (yw(s) + ye - 0.95) / 2, 0.66, (yw(s) - ye + 0.95) / 2, 0.3], [xl - 0.25 * c, (yw(s) + ye - 0.90) / 2, 0.62, (yw(s) - ye + 0.90) / 2, 0.3],
        [xl - 0.55 * c, (lo(0.55) + 0.05 + ye - 0.72) / 2, 0.52, (lo(0.55) + 0.05 - ye + 0.72) / 2, 0.3], [xt + 0.25, lo(0.95) - 0.30, 0.42, 0.40, 0.3], [xt - 0.75, lo(1) - 0.32, 0.24, 0.22, 0.1]];
      N.loft(NS.map(([x, y, w, h, sq]) => ({ x, y, w, h, sq })), SKIN, 22, (S     , t        , p          ) => (p[0] < xt + 0.6 && p[1] < S.y ? SOOT : p[1] < (S.y || 0) - S.h * 0.5 ? BELLY : SKIN));
      /* the spinner, the intake under it, the oil cooler's scoop, the tailpipe */
      /* (lofted from its tip aft, as every loft here runs, so its winding is against its normals: the mirrored picture) */
      const sp = [];
      for (let i = 10; i >= 0; i--) { const u = i / 10; sp.push({ x: xp - 0.20 + 1.15 * u, y: ye, w: Math.max(0.01, 0.56 * Math.pow(1 - Math.pow(u, 1.8), 0.5)), h: Math.max(0.01, 0.56 * Math.pow(1 - Math.pow(u, 1.8), 0.5)) }); }
      N.loft(sp, DARK, 20);
      /* its face behind the spinner closed, and the intake's dark mouth in it under the spinner */
      const fan = (x        , yc        , w        , h        , sq        , col          ) => {
        const e = 2 / (2 + sq * 6), R             = [];
        for (let k = 0; k <= 32; k++) { const t = k / 32 * PI * 2, cs = Math.cos(t), sn = Math.sin(t); R.push([x, yc + Math.sign(sn) * Math.pow(Math.abs(sn), e) * h, Math.sign(cs) * Math.pow(Math.abs(cs), e) * w]); }
        for (let k = 0; k < 32; k++) ftri(N, [x, yc, 0], R[k], R[k + 1], col);
      };
      fan(NS[0][0], NS[0][1], NS[0][2], NS[0][3], NS[0][4], SKIN);
      fan(NS[0][0] + 0.012, ye - 0.62, 0.36, 0.22, 0.2, BLACK);
      fbox(N, [xp - 1.45, ye - 1.30, 0], [0.30, 0.05, 0.20], BLACK);
      N.cyl([xt - 0.70, lo(1) - 0.32, 0], [xt - 0.95, lo(1) - 0.32, 0], 0.20, 0.18, SOOT, 12, true);
      /* (built about its own middle line, set out to the engine's place) */
      const Q = new Mesh();
      for (let i = 0; i < N.p.length; i += 3) Q.vert([N.p[i], N.p[i + 1], N.p[i + 2] + ze], [N.n[i], N.n[i + 1], N.n[i + 2]], [N.c[i / 3 * 4], N.c[i / 3 * 4 + 1], N.c[i / 3 * 4 + 2], 1]);
      Q.i = N.i.slice();
      const on = 'wing' + (side < 0 ? 'L' : 'R') + E.panel;
      parts.push({ name: 'nacelle' + E.id, mesh: Q, pivot: [0, 0, 0], axis: [0, 1, 0], on });
      parts.push({ name: 'prop' + E.id, mesh: PROPRUN, pivot: [xp, ye, ze], axis: [1, 0, 0], blades: true, radius: BR, look: LOOK, eng: E.id, on, feather: false });
      parts.push({ name: 'prop' + E.id + 'f', mesh: PROPFEA, pivot: [xp, ye, ze], axis: [1, 0, 0], blades: true, radius: BR, look: LOOK, eng: E.id, on, feather: true });
    }

    /* ==== THE TAIL ===================================================================================================
       The tailplane's halves on the flying parts' place and figures: each half's span its area over its mean chord
       (8.0 m), a taper of one half, its quarter-chord line straight across at the parts' station, its root 0.5 m out of
       the middle so that each half's centre of area is the parts' (4 m out); NACA 0012 at its incidence; its elevator
       behind the hinge at its chord's share, over its span's. The fin likewise: its height its area over its chord, its
       centre of area at the fin's place, its quarter-chord line swept back 22 degrees; the rudder; the dorsal fillet. */
    {
      const T = F.tail, b = T.S / T.c, lam = 0.5, cr = 2 * T.c / (1 + lam), ct = cr * lam;
      const yc = b / 3 * (1 + 2 * lam) / (1 + lam), r0 = Math.max(0, T.ac - yc);
      const tc = (s        ) => cr + (ct - cr) * (s - r0) / b, tle = (s        ) => T.x + 0.25 * tc(s);
      const hc = 1 - T.cf, e0 = r0 + (1 - T.sf) * b * 0.6, e1 = r0 + b - (1 - T.sf) * b * 0.4;
      for (const side of [-1, 1]) {
        const LR = side < 0 ? 'L' : 'R', TP = new Mesh(), st = [r0, e0, e1, r0 + b];
        const ts = (s        , cut        ) => ({ o: [tle(s), T.y, side * s], c: tc(s), inc: T.inc, cut, m: 0, p: 0.4, t: 0.12 });
        for (let j = 0; j + 1 < st.length; j++) {
          const cut = j === 1 ? hc : 1, a = ts(st[j], cut), bb = ts(st[j + 1], cut);
          side < 0 ? foil(TP, bb, a, [0, 1, 0], SKIN, true, true, undefined, 12) : foil(TP, a, bb, [0, 1, 0], SKIN, true, true, undefined, 12);
        }
        fbox(TP, [tle(r0 + b) - 0.5, T.y + 0.02, side * (r0 + b + 0.02)], [0.3, 0.01, 0.02], SLIME);
        parts.push({ name: 'tailplane' + LR, mesh: TP, pivot: [0, 0, 0], axis: [0, 0, 1], side, follows: 'tail' + LR, sense: 0 });
        const E = new Mesh(), hx0 = tle(e0) - hc * tc(e0), hx1 = tle(e1) - hc * tc(e1);
        const a = { o: [0, 0, 0], c: tc(e0) * T.cf * 1.02, inc: T.inc, cut: 1, m: 0, p: 0.4, t: 0.10 };
        const bb = { o: [hx1 - hx0, 0, side * (e1 - e0)], c: tc(e1) * T.cf * 1.02, inc: T.inc, cut: 1, m: 0, p: 0.4, t: 0.10 };
        side < 0 ? foil(E, bb, a, [0, 1, 0], SKIN, true, true, undefined, 10) : foil(E, a, bb, [0, 1, 0], SKIN, true, true, undefined, 10);
        parts.push({ name: 'elevator' + LR, mesh: E, pivot: [hx0, T.y, side * e0], axis: [0, 0, 1], surf: 'elevator', side, follows: 'tail' + LR, sense: 1 });
      }
      const FN = F.fin, h = FN.S / FN.c, fcr = 2 * FN.c / 1.5, fct = fcr * 0.5, fyc = h / 3 * (1 + 2 * 0.5) / 1.5, root0 = FN.y - fyc, tip = root0 + h, sw = Math.tan(22 * RAD);
      const fc = (y        ) => fcr + (fct - fcr) * (y - root0) / h, fq = (y        ) => FN.x - (y - FN.y) * sw, fle = (y        ) => fq(y) + 0.25 * fc(y);
      const yb = topF(fq(root0)) - 0.12, rc = 1 - FN.cf, r0y = yb + (tip - yb) * (1 - FN.sf) * 0.5, r1y = tip - (tip - yb) * (1 - FN.sf) * 0.5;
      const fs = (y        , cut        ) => ({ o: [fle(y), y, 0], c: fc(y), inc: 0, cut, m: 0, p: 0.4, t: 0.11 });
      const FV = new Mesh(), fst = [yb, r0y, r1y, tip];
      for (let j = 0; j + 1 < fst.length; j++) { const cut = j === 1 ? rc : 1; foil(FV, fs(fst[j], cut), fs(fst[j + 1], cut), [0, 0, 1], SKIN, false, j === 2, undefined, 12); }
      /* the dorsal fillet: a blade along the cabin's top from behind the wing's fairing, rising to the fin's leading edge */
      const DOR = [[-8.6, topF(-8.6) - 0.03], [-10.0, topF(-10.0) + 0.16], [-11.0, topF(-11.0) + 0.45], [fle(root0 + 0.9), root0 + 0.9]];
      for (let i = 0; i + 1 < DOR.length; i++) {
        const [xa, ya] = DOR[i], [xb, yb2] = DOR[i + 1], ta = topF(xa) - 0.03, tb = topF(xb) - 0.03, ka = 0.03 + 0.10 * i / 3, kb = 0.03 + 0.10 * (i + 1) / 3;
        for (const s of [-1, 1]) { const q = [[xa, ta, s * ka], [xb, tb, s * kb], [xb, yb2, s * 0.01], [xa, ya, s * 0.01]]; s < 0 ? fquad(FV, q[0], q[1], q[2], q[3], SKIN) : fquad(FV, q[3], q[2], q[1], q[0], SKIN); }
      }
      /* its beacon light on top, the formation lights on its sides */
      FV.sphere([fle(tip) - fc(tip) * 0.45, tip + 0.04, 0], 0.07, RED, 6, [1, 0.6, 1]);
      for (const s of [-1, 1]) fbox(FV, [fle(root0 + 2.5) - 0.9, root0 + 2.5, s * 0.15], [0.03, 0.45, 0.005], SLIME);
      parts.push({ name: 'fin', mesh: FV, pivot: [0, 0, 0], axis: [0, 1, 0], follows: 'fin', sense: 0 });
      /* the rudder: about its hinge line (raked as the fin's 65 % chord line is), its sense as the 172's: the fin's surface
         is deflected to port for a right rudder (the effect's gain -1), and about the upward hinge a positive turn takes
         the trailing edge to starboard */
      const hb = [fle(r0y) - rc * fc(r0y), r0y, 0], ht = [fle(r1y) - rc * fc(r1y), r1y, 0], RU = new Mesh();
      foil(RU, { o: [0, 0, 0], c: fc(r0y) * FN.cf * 1.02, inc: 0, cut: 1, m: 0, p: 0.4, t: 0.09 }, { o: sub(ht, hb), c: fc(r1y) * FN.cf * 1.02, inc: 0, cut: 1, m: 0, p: 0.4, t: 0.09 }, [0, 0, 1], SKIN, true, true, undefined, 10);
      parts.push({ name: 'rudder', mesh: RU, pivot: hb, axis: norm(sub(ht, hb)), surf: 'rudder', side: 1, follows: 'fin', sense: -1 });
      /* the HF wires from the fin's leading edge near its top to the wing's fairing */
      for (const s of [-0.22, 0.22]) m.cyl([fle(tip - 0.8) + 0.05, tip - 0.8, s * 0.1], [-4.4, 2.75, s * 1.0], 0.009, 0.009, BLACK, 4, false);
    }

    /* ==== LIGHTS, AERIALS, PITOTS, THE GEAR ============================================================================ */
    m.sphere([-6.9, topF(-6.9) + 0.03, 0], 0.09, RED, 6, [1.2, 0.6, 1]);                       // the beacons, top and bottom
    m.sphere([1.6, botF(1.6) - 0.03, 0], 0.09, RED, 6, [1.2, 0.6, 1]);
    for (const side of [-1, 1]) {
      /* formation lights on the nose's and the aft fuselage's sides */
      for (const [x, ya, yb] of [[9.2, 0.15, 1.0], [-1.4, -0.2, 0.7], [-9.4, 0.3, 1.2]]              ) strip(m, x, ya, x, yb, side, 0.06, 0.007, SLIME);
      /* the pitot tubes on the nose's sides */
      const zp = side * (zAt(11.1, 0.95, 0) + 0.02);
      m.cyl([11.05, 0.95, zp], [11.55, 0.95, zp + side * 0.12], 0.018, 0.012, STEEL, 6, true);
    }
    for (const [x, y, hgt] of [[6.4, topF(6.4), 0.30], [-8.0, topF(-8.0), 0.22], [4.2, botF(4.2), -0.26]]              ) {
      fbox(m, [x - 0.05, y + hgt / 2, 0], [0.12, Math.abs(hgt) / 2, 0.008], BLACK, [Math.cos(-25 * RAD), Math.sin(-25 * RAD) * Math.sign(hgt), 0], [-Math.sin(-25 * RAD) * Math.sign(hgt), Math.cos(-25 * RAD), 0], [0, 0, 1]);
    }
    /* the radome's seam */
    { const t0 = thAt(XJ, -1.49, 0.004), nt = 64; for (let k = 0; k < nt; k++) { const ta = -PI / 2 + (k / nt) * 2 * PI, tb = -PI / 2 + ((k + 1) / nt) * 2 * PI; const q = [pt(XJ + 0.015, ta, 0.004), pt(XJ + 0.015, tb, 0.004), pt(XJ - 0.015, tb, 0.004), pt(XJ - 0.015, ta, 0.004)]; fquad(m, q[3], q[2], q[1], q[0], FRAME); } void t0; }
    /* the gear: two wheels in tandem each side out of the sponsons and two on the nose leg; drawn only on the ground
       (the battle leaves a part with `gear` out while its gear is up) */
    {
      const RW = 0.71, axY = G0 + RW;
      for (const side of [-1, 1]) {
        const g = new Mesh();
        for (const dx of [0.76, -0.76]) {
          g.cyl([F.main.x + dx, axY, side * (Math.abs(F.main.z) - 0.25)], [F.main.x + dx, axY, side * (Math.abs(F.main.z) + 0.25)], RW, RW, RUBBER, 18, true);
          g.cyl([F.main.x + dx, axY, side * (Math.abs(F.main.z) - 0.26)], [F.main.x + dx, axY, side * (Math.abs(F.main.z) + 0.26)], 0.32, 0.32, STEEL, 12, true);
          g.cyl([F.main.x + dx, axY, side * Math.abs(F.main.z)], [F.main.x + dx, -0.9, side * 1.95], 0.09, 0.09, STEEL, 8, true);
        }
        parts.push({ name: 'gear' + (side < 0 ? 'L' : 'R'), mesh: g, pivot: [F.main.x, -0.9, side * 1.9], axis: [1, 0, 0], gear: true, foldAng: 0 });
      }
      const ng = new Mesh(), NX = F.nose.x, NR = 0.50, nY = F.nose.ground + NR;
      ng.cyl([0, 0, 0], [0, nY - (-1.45), 0], 0.08, 0.08, STEEL, 8, true);
      for (const s of [-1, 1]) { ng.cyl([0, nY + 1.45, s * 0.12], [0, nY + 1.45, s * 0.42], NR, NR, RUBBER, 16, true); ng.cyl([0, nY + 1.45, s * 0.11], [0, nY + 1.45, s * 0.43], 0.22, 0.22, STEEL, 10, true); }
      parts.push({ name: 'gearN', mesh: ng, pivot: [NX, -1.45, 0], axis: [0, 0, 1], gear: true, foldAng: PI / 2 });
    }

    /* (handed: z to starboard, as the books draw it; battle-air.ts turns it over side for side when it first draws it) */
    return { body: m, parts, len: F.fus.L, gearH: -G0, engines: F.engines.map((e     ) => [e.x - 8.2, e.y - 0.3, e.z]), nozzle: [-4.0, 0.5, 0],
      cockpit: [10.4, 1.25, -0.55], wingtips: [[le(STIP) - 0.35, yw(F.half), F.half], [le(STIP) - 0.35, yw(F.half), -F.half]],
      kind: 'transport', handed: true, figures: F, door: { x: DX, w: DW, h: DH, floor: FLOOR }, ramp: { hinge: XH, lip: XRL, top: XD, angle: RAMPANG } };
  }

  AM.MODELS.stork = () => build('shadow');
  AM.MODELS['stork-owl'] = () => build('owl');
  root.CinderStorkModel = { build, figures, PAINT };
})(typeof globalThis !== 'undefined' ? globalThis : this);
