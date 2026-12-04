/* GENERATED from src/c172-cockpit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* c172-cockpit.ts (The panel, 7.149, piece 2c): the 172's panel and controls as its pilot sees them from the left seat,
   each instrument showing what it reads (planes-instruments.ts) and each control where its hand has put it.

     THE LAYOUT     the 1980 172RG's own (its handbook's figure 7-2, page 7-8): the basic T in front of the pilot (the
                    airspeed indicator, the attitude indicator over the directional gyro, the altimeter; the turn
                    coordinator and the vertical speed indicator in the corners), the manifold pressure gauge to the left
                    of the control column and the tachometer to its right; to the left of the flight instruments the
                    engine's: the fuel pressure gauge, two clusters (the fuel tanks and the ammeter; the oil's pressure and
                    temperature and the heads'), the clock, the LOW VOLTAGE light by the manifold gauge; the radios on the
                    centre line (audio panel, two NAV/COMs, the transponder), a VOR head and an ADF head beside them; on
                    the right the suction gauge in the top corner, the economy mixture indicator (EGT), the hour meter.
                    Below, the switch and control panel: the auxiliary fuel pump, primer, master (ALT and BAT), ignition
                    switch, breakers and rocker switches on the left with the gear lever and its two lights; the carb
                    heat, throttle, propeller and mixture knobs in the middle; the flap switch with its pointer, the cabin
                    heat and air on the right. The pedestal down to the floor: the elevator trim wheel and its pointer,
                    the rudder trim, the cowl flap lever; the fuel selector at its foot. Two yokes on their columns, two
                    pairs of rudder pedals. Sizes are the instruments' own (3 1/8 in and 2 1/4 in cases); places EST from
                    the figure, within a centimetre or two.
     EACH DIAL      drawn from the handbook's markings (figures 2-2 and 2-3): the airspeed indicator's white arc 42 to 100
                    KIAS, green 50 to 145, yellow to 164, the red line; the tachometer's two green arcs and its red line at
                    2,700; the manifold gauge's green 15 to 25 inHg; the oil's, the heads', the suction gauge's arcs and
                    red lines. Numerals and marks are strokes laid on the dial (a single-stroke face of this file's own),
                    so they take the cabin's light as the panel does.
     WHAT MOVES     every needle; the attitude indicator's card (its horizon turned by the bank and set down by the pitch,
                    seen through its case's window), the directional gyro's card, the turn coordinator's little aeroplane
                    and its ball; the yokes in and out with the elevator and turned with the ailerons (the surfaces' own
                    places, so the trim shows as the yoke's rest); the pedals with the rudder and tipped by the toe
                    brakes; the throttle knob in and out; the flap switch and the flaps' own pointer; the gear lever and
                    its lights; the trim wheel and its pointer; the master switch and the ignition key. The lit lamps and
                    the radios' figures give their own light.
     THE SEAT VIEW  drawn in the aeroplane's own frame (gl-world.ts GL.craft, as aew-cabin.ts draws the Stork's cabin): its
                    skin, wings and propeller in the world's light, its cabin and this panel in the cabin's (the sky's
                    light through its windows), its glass last; the world through it.

   Page only: it adds MODELS.c172cockpit and draws nothing in the battle's step. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const AM = root.CinderAirModels, C = root.CinderC172;
  if (!AM || !C) return;
  const Mesh = AM.Mesh, hex = AM.hex, PI = Math.PI, DEG = PI / 180;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  /* ---- colours ---- */
  const BLACK = hex('#121314'), PANEL = hex('#2a2c2e'), FACE = hex('#0d0e0f'), WHITE = hex('#eceee8'), GREEN = hex('#2fa84a'), YELLOW = hex('#e0b52a');
  const RED = hex('#d0302a'), ORANGE = hex('#ee7a22'), SKY = hex('#3f7fc0'), EARTH = hex('#7a5130'), CHROME = hex('#b8bcc0'), GREY = hex('#6c7176');
  /* (Inside) the glare shield a dark grey of some 3 % (the video's lip against its lining: 0.063 of the lining's 0.5), not
     the black of 0.9 % it was */
  const BEZEL = hex('#1a1b1c'), SHIELD = hex('#2e3033'), RADIO = hex('#1c1e20'), KNOB = hex('#0f1010'), BLUE = hex('#2852a8'), CREAM = hex('#d8d2bd');

  /* ---- a single-stroke face: each glyph its strokes on a grid 4 wide and 6 high (x right, y up), points as "xy" ---- */
  const GLYPH                         = {
    '0': '10 30 41 45 36 16 05 01 10', '1': '15 26 20|10 30', '2': '05 16 36 45 44 00 40', '3': '05 16 36 45 44 33 13|33 42 41 30 10 01',
    '4': '30 36 02 42', '5': '46 06 04 34 43 41 30 10 01', '6': '45 36 16 05 01 10 30 41 42 33 13 02', '7': '06 46 20',
    '8': '13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33', '9': '44 33 13 04 05 16 36 45 41 30 10 01',
    A: '00 26 40|12 32', B: '00 06 36 45 44 33 03|33 42 41 30 00', C: '45 36 16 05 01 10 30 41', D: '00 06 26 44 42 20 00',
    E: '40 00 06 46|03 33', F: '00 06 46|03 33', G: '45 36 16 05 01 10 30 41 43 23', H: '00 06|40 46|03 43', I: '10 30|20 26|16 36',
    J: '46 41 30 10 01', K: '00 06|46 02|23 40', L: '06 00 40', M: '00 06 23 46 40', N: '00 06 40 46', O: '10 30 41 45 36 16 05 01 10',
    P: '00 06 36 45 44 33 03', Q: '10 30 41 45 36 16 05 01 10|22 40', R: '00 06 36 45 44 33 03|23 40', S: '45 36 16 05 04 13 33 42 41 30 10 01',
    T: '06 46|26 20', U: '06 01 10 30 41 46', V: '06 20 46', W: '06 10 23 30 46', X: '00 46|06 40', Y: '06 23 46|23 20', Z: '06 46 00 40',
    '-': '03 43', '/': '00 46', '.': '20 21', ':': '22 23|24 25', '+': '03 43|21 25', '%': '06 15|00 46|31 40',
  };
  const STROKES                               = {};
  for (const k in GLYPH) STROKES[k] = GLYPH[k].split('|').map((p) => p.split(' ').map((q) => [+q[0], +q[1]]));
  const ADV = 5.4;
  /* a text's strokes as segments in a plane: origin o (its middle when align 'c'), along u, up v (unit 3-vectors), height h */
  function strokes(str        , o          , u          , v          , h        , align         )               {
    const k = h / 6, n = str.length, w = (n * ADV - 1.4) * k, x0 = align === 'l' ? 0 : align === 'r' ? -w : -w / 2, out               = [];
    for (let i = 0; i < n; i++) {
      const g = STROKES[str[i].toUpperCase()]; if (!g) continue;
      for (const line of g) for (let j = 0; j + 1 < line.length; j++) {
        const P = (q          ) => { const a = x0 + (i * ADV + q[0]) * k, b = (q[1] - 3) * k; return [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b]; };
        out.push([P(line[j]), P(line[j + 1])]);
      }
    }
    return out;
  }
  /* each segment a thin strip w wide in the plane whose normal is n, its ends carried on by half its width */
  function strip(M     , a          , b          , w        , n          , col          )       {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1, t = [d[0] / L, d[1] / L, d[2] / L];
    const s = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]], h = w / 2;
    const A = [a[0] - t[0] * h, a[1] - t[1] * h, a[2] - t[2] * h], B = [b[0] + t[0] * h, b[1] + t[1] * h, b[2] + t[2] * h];
    M.quad([A[0] - s[0] * h, A[1] - s[1] * h, A[2] - s[2] * h], [B[0] - s[0] * h, B[1] - s[1] * h, B[2] - s[2] * h],
      [B[0] + s[0] * h, B[1] + s[1] * h, B[2] + s[2] * h], [A[0] + s[0] * h, A[1] + s[1] * h, A[2] + s[2] * h], col);
  }
  const AFT = [-1, 0, 0], UZ = [0, 0, 1], UY = [0, 1, 0];
  /* text on the panel (in the plane x, read from the seat: along +z, up +y) */
  function label(M     , str        , x        , y        , z        , h        , col          , align         , w         )       {
    for (const [a, b] of strokes(str, [x, y, z], UZ, UY, h, align)) strip(M, a, b, w || h * 0.14, AFT, col);
  }

  /* ---- shapes in a plane x = const (the panel's way): y up, z to starboard; a dial's angle clockwise from 12 o'clock ---- */
  const onDial = (x        , yc        , zc        , r        , a        ) => [x, yc + r * Math.cos(a), zc + r * Math.sin(a)];
  function rectX(M     , x        , y0        , y1        , z0        , z1        , col          )       { M.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], col); }
  function discX(M     , x        , yc        , zc        , r        , col          , n         )       {
    const N = n || 36, c = [x, yc, zc];
    for (let i = 0; i < N; i++) M.tri(c, onDial(x, yc, zc, r, i / N * 2 * PI), onDial(x, yc, zc, r, (i + 1) / N * 2 * PI), col);
  }
  /* an arc band from a0 to a1 (rad, clockwise from 12), between radii r0 and r1 */
  function bandX(M     , x        , yc        , zc        , r0        , r1        , a0        , a1        , col          )       {
    const N = Math.max(2, Math.ceil(Math.abs(a1 - a0) / (4 * DEG)));
    for (let i = 0; i < N; i++) {
      const a = a0 + (a1 - a0) * i / N, b = a0 + (a1 - a0) * (i + 1) / N;
      M.quad(onDial(x, yc, zc, r0, a), onDial(x, yc, zc, r0, b), onDial(x, yc, zc, r1, b), onDial(x, yc, zc, r1, a), col);
    }
  }
  /* a radial mark at angle a from r0 to r1, w wide */
  const tickX = (M     , x        , yc        , zc        , a        , r0        , r1        , w        , col          ) => strip(M, onDial(x, yc, zc, r0, a), onDial(x, yc, zc, r1, a), w, AFT, col);
  /* a square plate (half-size s) with a round hole (r), its front at x, d deep */
  function bezelX(M     , x        , yc        , zc        , s        , r        , d        , col          )       {
    const N = 48;
    for (let i = 0; i < N; i++) {
      const a = i / N * 2 * PI, b = (i + 1) / N * 2 * PI, sq = (t        ) => { const c = Math.cos(t), si = Math.sin(t), k = s / Math.max(Math.abs(c), Math.abs(si)); return [x, yc + c * k, zc + si * k]; };
      M.quad(onDial(x, yc, zc, r, a), sq(a), sq(b), onDial(x, yc, zc, r, b), col);
    }
    for (const [y0, z0, y1, z1] of [[-s, -s, -s, s], [-s, s, s, s], [s, s, s, -s], [s, -s, -s, -s]]) M.quad([x, yc + y0, zc + z0], [x, yc + y1, zc + z1], [x + d, yc + y1, zc + z1], [x + d, yc + y0, zc + z0], col);
  }
  /* the case's wall from the bezel's hole back to the dial */
  function tubeX(M     , x0        , x1        , yc        , zc        , r        , col          )       {
    const N = 36;
    for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, b = (i + 1) / N * 2 * PI; M.quad(onDial(x0, yc, zc, r, a), onDial(x0, yc, zc, r, b), onDial(x1, yc, zc, r, b), onDial(x1, yc, zc, r, a), col); }
  }

  /* ---- the panel's planes (m, the drawing's frame: x forward from the firewall, y up from the propeller's axis, z to
     starboard): its face, a bezel's front, a dial's face, its marks, its needles, the cards between ---- */
  const XP = -0.262, XB = XP - 0.004, XD = XP + 0.010, XM = XD - 0.0006, XN = XD - 0.0045, XK = XD - 0.0022;
  /* the switch panel under the board leans back toward the pilot's knees: its face's x at height y, and a hair in front */
  const Y0P = -0.112, SPf = (y        ) => XP - (Y0P - y) * 0.30, sxf = (y        ) => SPf(y) - 0.0015;
  const R3 = 0.0355, B3 = 0.0415, R2 = 0.0255, B2 = 0.030, R1 = 0.016, B1 = 0.0195;
  /* each instrument: its middle (y, z), its dial's radius, its bezel's half-size */
  const INS                      = {
    asi: { y: 0.150, z: -0.360, R: R3, B: B3 }, ai: { y: 0.150, z: -0.270, R: R3, B: B3 }, alt: { y: 0.150, z: -0.180, R: R3, B: B3 },
    tc: { y: 0.060, z: -0.360, R: R3, B: B3 }, dg: { y: 0.060, z: -0.270, R: R3, B: B3 }, vsi: { y: 0.060, z: -0.180, R: R3, B: B3 },
    vor: { y: 0.150, z: -0.090, R: R3, B: B3 }, adf: { y: 0.060, z: -0.090, R: R3, B: B3 },
    mp: { y: -0.028, z: -0.352, R: R2, B: B2 }, tach: { y: -0.028, z: -0.188, R: R2 + 0.004, B: B2 + 0.004 },
    fuelP: { y: 0.212, z: -0.470, R: R1, B: B1 }, egt: { y: 0.190, z: 0.410, R: R2, B: B2 }, suction: { y: 0.210, z: 0.492, R: R1, B: B1 },
    cat: { y: 0.160, z: 0.492, R: R1, B: B1 },
  };
  /* the two engine clusters: three small gauges each, one over another */
  const CL = [{ z: -0.497, keys: ['fuelL', 'fuelR', 'amps'] }, { z: -0.442, keys: ['oilP', 'oilT', 'cht'] }];
  const CLY = [0.160, 0.115, 0.070], CLW = 0.024, CLH = 0.020;
  /* the dials' laws: a reading to its needle's angle (rad, clockwise from 12) */
  const tab = (T            , v        ) => { if (v <= T[0][0]) return T[0][1] * DEG; for (let i = 0; i + 1 < T.length; i++) if (v <= T[i + 1][0]) return (T[i][1] + (T[i + 1][1] - T[i][1]) * (v - T[i][0]) / (T[i + 1][0] - T[i][0])) * DEG; return T[T.length - 1][1] * DEG; };
  const ASI_T = [[0, 0], [40, 32], [60, 74], [80, 116], [100, 157], [120, 196], [140, 234], [160, 271], [180, 304], [200, 334]];
  const VSI_T = [[-2000, -262], [-1500, -218], [-1000, -176], [-500, -134], [0, -90], [500, -46], [1000, -4], [1500, 38], [2000, 82]];
  const LAW                                        = {
    asi: (kt) => tab(ASI_T, clamp(kt, 0, 205)),
    vsi: (fpm) => tab(VSI_T, clamp(fpm, -2050, 2050)),
    mp: (inHg) => (-135 + (clamp(inHg, 9, 36) - 10) / 25 * 270) * DEG,
    tach: (rpm) => (-135 + clamp(rpm, 0, 3550) / 3500 * 270) * DEG,
    fuelP: (psi) => (-120 + clamp(psi, 0, 10.5) / 10 * 240) * DEG,
    suction: (inHg) => (-120 + clamp(inHg, 0, 10.5) / 10 * 240) * DEG,
    egt: (F) => (-60 + clamp((F - 1000) / 600, -0.1, 1.1) * 120) * DEG,
    cat: (C) => (clamp(C, -32, 32) / 30 * 60) * DEG,
    /* the clusters' small gauges: their needles from -40 to +40 deg over their ranges (gal 0 to 31, A -60 to 60, psi 0 to
       115, F 75 to 250 and 100 to 600) */
    fuelL: (g) => (-40 + clamp(g, -1, 31) / 31 * 80) * DEG, fuelR: (g) => (-40 + clamp(g, -1, 31) / 31 * 80) * DEG,
    amps: (a) => (clamp(a, -60, 60) / 60 * 40) * DEG, oilP: (p) => (-40 + clamp(p, 0, 115) / 115 * 80) * DEG,
    oilT: (F) => (-40 + (clamp(F, 60, 255) - 75) / 175 * 80) * DEG, cht: (F) => (-40 + (clamp(F, 80, 610) - 100) / 500 * 80) * DEG,
  };

  /* ---- the static panel: its face, bezels, dials and their marks, the glare shield, radios, switch panel, pedestal ---- */
  const parts        = [];
  /* a part posed each picture: its mesh about its pivot (pv, kept in the drawing's frame), its pose's kind */
  function part(name        , M     , pv          , kind        , extra      )      {
    const p = Object.assign({ name, mesh: M, pivot: pv.slice(), axis: [1, 0, 0], posed: true, pv: pv.slice(), kind }, extra || {});
    parts.push(p); return p;
  }
  /* a needle: from a short tail to its tip, tapering, white, its hub black; in its own frame about its pivot (pointing up) */
  function needle(len        , w0        , col           , tail         )      {
    const M = new Mesh(), t = tail == null ? len * 0.18 : tail, c = col || WHITE;
    M.quad([0, -t, -w0 / 2], [0, -t, w0 / 2], [0, len * 0.86, w0 * 0.35], [0, len * 0.86, -w0 * 0.35], c);
    M.tri([0, len * 0.86, -w0 * 0.35], [0, len * 0.86, w0 * 0.35], [0, len, 0], c);
    discX(M, -0.0005, 0, 0, Math.max(0.0022, w0 * 1.2), BLACK, 16);
    return M;
  }

  function build()      {
    const m = new Mesh();
    /* ---- the panel's face: the whole board less a square for each instrument (its bezel covers the cut) ---- */
    const holes             = [];
    for (const k in INS) { const I = INS[k]; holes.push([I.y - I.B, I.y + I.B, I.z - I.B, I.z + I.B]); }
    for (const c of CL) holes.push([CLY[2] - CLH - 0.004, CLY[0] + CLH + 0.004, c.z - CLW - 0.002, c.z + CLW + 0.002]);
    /* (the radio stack's opening, its sets' faces stand in it) */
    holes.push([-0.035, 0.232, -0.040, 0.140]);
    const Y0 = -0.112, Y1 = 0.246, Z0 = -0.536, Z1 = 0.536;
    const ys = [Y0, Y1]; for (const h of holes) ys.push(h[0], h[1]);
    ys.sort((a, b) => a - b);
    for (let i = 0; i + 1 < ys.length; i++) {
      const ya = ys[i], yb = ys[i + 1]; if (yb - ya < 1e-6 || ya < Y0 - 1e-9 || yb > Y1 + 1e-9) continue;
      const ym = (ya + yb) / 2, cut = holes.filter((h) => ym > h[0] && ym < h[1]).map((h) => [h[2], h[3]]).sort((a, b) => a[0] - b[0]);
      let z = Z0;
      for (const [za, zb] of cut) { if (za > z) rectX(m, XP, ya, yb, z, za, PANEL); z = Math.max(z, zb); }
      if (z < Z1) rectX(m, XP, ya, yb, z, Z1, PANEL);
    }
    /* behind the board, black, so no gap round a set shows anything through it */
    rectX(m, XP + 0.035, Y0 - 0.10, Y1 + 0.05, Z0, Z1, BLACK);
    /* the board's edges back to the cabin's sides, and its lower lip */
    m.quad([XP, Y0, Z0], [XP, Y0, Z1], [XP + 0.05, Y0, Z1], [XP + 0.05, Y0, Z0], PANEL);
    /* ---- the glare shield: a padded hood from the windscreen's foot back over the panel to its lip, its ends turned down ---- */
    const GS = [[-0.205, 0.336], [-0.235, 0.318], [-0.275, 0.296], [-0.305, 0.283], [-0.322, 0.270], [-0.326, 0.256], [-0.318, 0.247], [-0.300, 0.245], [XP, 0.246]];
    const gz = (y        ) => 0.52 - 0.04 * clamp((0.336 - y) / 0.09, 0, 1);
    for (let i = 0; i + 1 < GS.length; i++) {
      const [xa, ya] = GS[i], [xb, yb] = GS[i + 1];
      m.quad([xa, ya, -gz(ya)], [xb, yb, -gz(yb)], [xb, yb, gz(yb)], [xa, ya, gz(ya)], SHIELD);
      for (const s of [-1, 1]) m.quad([xa, ya, s * gz(ya)], [xb, yb, s * gz(yb)], [xb, Y1 - 0.01, s * gz(yb)], [xa, Y1 - 0.01, s * gz(ya)], SHIELD);
    }

    /* ---- each round instrument: its bezel, its case's wall, its dial ---- */
    const dial = (k        ) => {
      const I = INS[k];
      bezelX(m, XB, I.y, I.z, I.B, I.R + 0.001, XP - XB + 0.001, BEZEL);
      tubeX(m, XB, XD, I.y, I.z, I.R + 0.001, BLACK);
      discX(m, XD, I.y, I.z, I.R + 0.001, FACE, 48);
      /* the bezel's screws, four at the corners */
      for (const [dy, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) discX(m, XB - 0.0004, I.y + dy * I.B * 0.82, I.z + dz * I.B * 0.82, 0.0022, GREY, 8);
      return I;
    };
    const marks = (I     , law                       , from        , to        , step        , major        , len        , lenMaj        , w        , nums                               , numR         , numH         ) => {
      for (let v = from; v <= to + 1e-9; v += step) {
        const a = law(v), mj = Math.abs(v / major - Math.round(v / major)) < 1e-6;
        tickX(m, XM, I.y, I.z, a, I.R - (mj ? lenMaj : len), I.R - 0.0008, mj ? w * 1.5 : w, WHITE);
        const s = mj && nums ? nums(v) : null;
        if (s) { const p = onDial(XM, I.y, I.z, numR || I.R - lenMaj - 0.006, a); label(m, s, XM, p[1], p[2], numH || 0.0055, WHITE, 'c'); }
      }
    };
    const arc = (I     , law                       , v0        , v1        , r0        , r1        , col          ) => bandX(m, XM + 0.0002, I.y, I.z, r0, r1, law(v0), law(v1), col);
    const redline = (I     , law                       , v        , r0        , r1        ) => tickX(m, XM - 0.0002, I.y, I.z, law(v), r0, r1, 0.0016, RED);

    /* THE AIRSPEED INDICATOR: knots, the handbook's arcs (white 42-100 inside the green, green 50-145, yellow 145-164, red 164) */
    {
      const I = dial('asi'), L = LAW.asi, R = I.R;
      arc(I, L, 42, 100, R - 0.0092, R - 0.0062, WHITE);
      arc(I, L, 50, 145, R - 0.0060, R - 0.0020, GREEN); arc(I, L, 145, 164, R - 0.0060, R - 0.0020, YELLOW); redline(I, L, 164, R - 0.0070, R - 0.0005);
      marks(I, L, 40, 200, 5, 10, 0.0025, 0.0045, 0.0006, (v) => (v % 20 === 0 ? String(v) : null), R - 0.0128, 0.0040);
      label(m, 'AIRSPEED', XM, I.y + 0.0045, I.z, 0.0019, WHITE); label(m, 'KNOTS', XM, I.y - 0.0050, I.z, 0.0019, WHITE);
      part('asiNeedle', needle(R - 0.003, 0.0018), [XN, I.y, I.z], 'dial', { gauge: 'asi' });
    }
    /* THE ATTITUDE INDICATOR: its card behind the window (sky over the earth, the horizon bar, the pitch lines every 5 deg,
       the bank pointer at its top), the bank scale fixed round the window (10, 20, 30, 60, 90 deg), the little aeroplane */
    {
      const I = dial('ai'), R = I.R, K = 0.00105, card = new Mesh(), RC = 0.060;
      /* (the card in its own frame about the instrument's middle: up is its up; drawn a little forward of the dial's face) */
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * 2 * PI, b = (i + 1) / 48 * 2 * PI, pa = [0, RC * Math.cos(a), RC * Math.sin(a)], pb = [0, RC * Math.cos(b), RC * Math.sin(b)];
        /* (split at the horizon: each wedge clipped to its half) */
        const ya = pa[1], yb = pb[1];
        if ((ya >= 0) === (yb >= 0)) card.tri([0, 0, 0], pa, pb, ya >= 0 ? SKY : EARTH);
        else { const t = ya / (ya - yb), pm = [0, 0, pa[2] + (pb[2] - pa[2]) * t]; card.tri([0, 0, 0], pa, pm, ya >= 0 ? SKY : EARTH); card.tri([0, 0, 0], pm, pb, yb >= 0 ? SKY : EARTH); }
      }
      strip(card, [-0.0003, 0, -RC], [-0.0003, 0, RC], 0.0011, AFT, WHITE);
      for (const p of [-20, -15, -10, -5, 5, 10, 15, 20]) {
        const y = p * K, w = p % 10 === 0 ? 0.008 : 0.0045;
        strip(card, [-0.0003, y, -w], [-0.0003, y, w], 0.0006, AFT, WHITE);
        if (p % 10 === 0) { for (const s of [-1, 1]) label(card, String(Math.abs(p)), -0.0003, y, s * (w + 0.0045), 0.0028, WHITE); }
      }
      /* the bank pointer on the card's top edge, inside the window */
      card.tri([-0.0004, R - 0.0062, 0], [-0.0004, R - 0.0010, -0.0024], [-0.0004, R - 0.0010, 0.0024], WHITE);
      part('aiCard', card, [XK, I.y, I.z], 'ai', { K });
      /* the fixed bank scale on the dial's rim (seen above the card: the rim's band is in front of it) */
      bandX(m, XN + 0.0008, I.y, I.z, R - 0.0045, R + 0.0008, -95 * DEG, 95 * DEG, FACE);
      for (const a of [0, 10, 20, 30, 60, 90, -10, -20, -30, -60, -90]) tickX(m, XN + 0.0005, I.y, I.z, a * DEG, R - (a === 0 || Math.abs(a) >= 30 ? 0.0042 : 0.0030), R - 0.0002, a === 0 ? 0.0016 : 0.0008, WHITE);
      /* the little aeroplane, orange, fixed in front */
      const ac = new Mesh();
      for (const s of [-1, 1]) { strip(ac, [0, 0, s * 0.0045], [0, 0, s * 0.018], 0.0016, AFT, ORANGE); strip(ac, [0, 0, s * 0.0045], [0, -0.003, s * 0.0015], 0.0013, AFT, ORANGE); }
      discX(ac, 0, 0, 0, 0.0011, ORANGE, 10);
      for (let i = 0; i < ac.i.length; i += 3) { const v = (j        ) => [ac.p[3 * j] + XN - 0.001, ac.p[3 * j + 1] + I.y, ac.p[3 * j + 2] + I.z]; m.tri(v(ac.i[i]), v(ac.i[i + 1]), v(ac.i[i + 2]), ORANGE); }
    }
    /* THE ALTIMETER: 0 to 9 (hundreds of feet), a mark every 20 ft; three needles; the setting's window at three o'clock */
    {
      const I = dial('alt'), R = I.R, L = (v        ) => v / 1000 * 2 * PI;
      marks(I, L, 0, 980, 20, 100, 0.0022, 0.0045, 0.0006, (v) => (v < 1000 ? String(v / 100) : null), R - 0.0092, 0.0060);
      label(m, 'ALT', XM, I.y + 0.0105, I.z, 0.0024, WHITE); label(m, '100 FEET', XM, I.y - 0.0105, I.z, 0.0019, WHITE);
      rectX(m, XM - 0.0003, I.y - 0.0032, I.y + 0.0032, I.z + 0.0070, I.z + 0.0196, BLACK);
      part('altLong', needle(R - 0.003, 0.0016), [XN, I.y, I.z], 'dial', { gauge: 'alt100' });
      part('altShort', needle(R * 0.58, 0.0032), [XN + 0.0004, I.y, I.z], 'dial', { gauge: 'alt1000' });
      const p10 = new Mesh(); strip(p10, [0, 0, 0], [0, R - 0.006, 0], 0.0006, AFT, WHITE); p10.tri([0, R - 0.006, -0.0022], [0, R - 0.006, 0.0022], [0, R - 0.0015, 0], WHITE);
      part('alt10k', p10, [XN + 0.0008, I.y, I.z], 'dial', { gauge: 'alt10000' });
    }
    /* THE TURN COORDINATOR: L and R at the standard rate's marks, the little aeroplane that leans, the ball in its tube */
    {
      const I = dial('tc'), R = I.R, STD = 18 * DEG;
      for (const s of [-1, 1]) { tickX(m, XM, I.y, I.z, s * (90 * DEG), R - 0.006, R - 0.0008, 0.0012, WHITE); tickX(m, XM, I.y, I.z, s * (90 * DEG + STD), R - 0.006, R - 0.0008, 0.0012, WHITE); }
      label(m, 'L', XM, I.y - 0.016, I.z - 0.028, 0.0045, WHITE); label(m, 'R', XM, I.y - 0.016, I.z + 0.028, 0.0045, WHITE);
      label(m, 'TURN COORDINATOR', XM, I.y + 0.016, I.z, 0.0021, WHITE); label(m, '2 MIN', XM, I.y - 0.006, I.z, 0.0024, WHITE);
      label(m, 'NO PITCH', XM, I.y + 0.0105, I.z, 0.0019, WHITE); label(m, 'INFORMATION', XM, I.y + 0.0075, I.z, 0.0019, WHITE);
      const ac = new Mesh();
      for (const s of [-1, 1]) strip(ac, [0, 0, s * 0.004], [0, 0, s * 0.024], 0.0022, AFT, WHITE);
      discX(ac, 0, 0, 0, 0.0040, WHITE, 16); strip(ac, [0, 0.0035, 0], [0, 0.0065, 0], 0.0018, AFT, WHITE);
      strip(ac, [0, -0.002, -0.006], [0, -0.002, 0.006], 0.0012, AFT, WHITE);
      part('tcPlane', ac, [XN, I.y + 0.002, I.z], 'tc', { std: STD });
      /* the tube: a curved glass of kerosene, its middle marked by two wires; the ball rolls along its arc */
      const RT = 0.060, yb = I.y - 0.0155;
      for (let i = -10; i < 10; i++) { const a = i / 10 * 0.42, b = (i + 1) / 10 * 0.42; const pa = [XM - 0.0004, yb + RT - RT * Math.cos(a), I.z + RT * Math.sin(a)], pb = [XM - 0.0004, yb + RT - RT * Math.cos(b), I.z + RT * Math.sin(b)]; strip(m, pa, pb, 0.0052, AFT, CREAM); }
      for (const s of [-1, 1]) strip(m, [XN + 0.0006, yb - 0.003, I.z + s * 0.0031], [XN + 0.0006, yb + 0.003, I.z + s * 0.0031], 0.0005, AFT, BLACK);
      const ball = new Mesh(); discX(ball, 0, 0, 0, 0.0022, BLACK, 14);
      part('tcBall', ball, [XN + 0.0004, yb + 0.0005, I.z], 'ball', { RT });
    }
    /* THE DIRECTIONAL GYRO: its card (N 3 6 E ... 33, a mark every 5 deg), the aeroplane fixed over it, the lubber line */
    {
      const I = dial('dg'), R = I.R, card = new Mesh(), RC = R - 0.0008;
      discX(card, 0.0003, 0, 0, RC, FACE, 48);
      for (let d = 0; d < 360; d += 5) {
        const a = d * DEG, mj = d % 10 === 0;
        tickX(card, 0, 0, 0, a, RC - (mj ? 0.0045 : 0.0028), RC, mj ? 0.0008 : 0.0005, WHITE);
        if (d % 30 === 0) {
          const s = d === 0 ? 'N' : d === 90 ? 'E' : d === 180 ? 'S' : d === 270 ? 'W' : String(d / 10), p = onDial(0, 0, 0, RC - 0.0095, a);
          for (const [qa, qb] of strokes(s, p, [0, -Math.sin(a), Math.cos(a)], [0, Math.cos(a), Math.sin(a)], 0.0050)) strip(card, qa, qb, 0.0007, AFT, WHITE);
        }
      }
      part('dgCard', card, [XK, I.y, I.z], 'dg');
      for (const a of [0, 45, 90, 135, 180, 225, 270, 315]) tickX(m, XN + 0.0006, I.y, I.z, a * DEG, R + 0.0001, R + 0.0009, a % 90 ? 0.0007 : 0.0016, a ? WHITE : ORANGE);
      const ac = new Mesh();
      strip(ac, [0, -0.010, 0], [0, 0.010, 0], 0.0018, AFT, ORANGE); strip(ac, [0, 0.002, -0.009], [0, 0.002, 0.009], 0.0018, AFT, ORANGE); strip(ac, [0, -0.008, -0.004], [0, -0.008, 0.004], 0.0014, AFT, ORANGE);
      for (let i = 0; i < ac.i.length; i += 3) { const v = (j        ) => [ac.p[3 * j] + XN - 0.0008, ac.p[3 * j + 1] + I.y, ac.p[3 * j + 2] + I.z]; m.tri(v(ac.i[i]), v(ac.i[i + 1]), v(ac.i[i + 2]), ORANGE); }
      tickX(m, XN - 0.0008, I.y, I.z, 0, R - 0.0035, R + 0.0005, 0.0012, ORANGE);
    }
    /* THE VERTICAL SPEED INDICATOR: 0 at nine o'clock, up to 2,000 fpm above it, down below */
    {
      const I = dial('vsi'), R = I.R, L = LAW.vsi;
      marks(I, L, -2000, 2000, 100, 500, 0.0022, 0.0045, 0.0006, (v) => (v === 0 ? '0' : String(Math.abs(v) / 100)), R - 0.0105, 0.0055);
      label(m, 'UP', XM, I.y + 0.010, I.z - 0.010, 0.0030, WHITE); label(m, 'DOWN', XM, I.y - 0.010, I.z - 0.010, 0.0030, WHITE);
      label(m, 'VERTICAL SPEED', XM, I.y + 0.0085, I.z + 0.004, 0.0016, WHITE); label(m, '100 FT PER MIN', XM, I.y - 0.0085, I.z + 0.004, 0.0016, WHITE);
      part('vsiNeedle', needle(R - 0.003, 0.0018), [XN, I.y, I.z], 'dial', { gauge: 'vsi' });
    }
    /* THE VOR HEAD and THE ADF HEAD. (On the beam) Each reads its receiver (navaids.ts, NAV 1 and the ADF): the VOR head's
       course card turned by its OBS knob under a fixed index, its needle hanging from the top and swinging across five
       dots a side (10 deg a side on a VOR, the localizer's full course on an ILS), its TO and FROM flags, the red NAV flag
       when there is nothing it can trust, the glide slope's needle across from the left over two dots a side with its own
       GS flag; the ADF's needle on its servo over a card fixed with 0 at the nose. (Before: no station to tune, the NAV
       flag drawn up and the needles drawn still.) */
    {
      const I = dial('vor'), R = I.R, XF = XD - 0.0034;
      /* the course card: a mark each 10 deg, the figures each 30 */
      const card = new Mesh();
      for (let d = 0; d < 360; d += 10) tickX(card, 0, 0, 0, d * DEG, R - (d % 30 ? 0.003 : 0.0048), R - 0.0006, 0.0006, WHITE);
      for (let d = 0; d < 360; d += 30) {
        const s = d === 0 ? 'N' : d === 90 ? 'E' : d === 180 ? 'S' : d === 270 ? 'W' : String(d / 10), a = d * DEG, p = onDial(0, 0, 0, R - 0.0095, a);
        for (const [qa, qb] of strokes(s, p, [0, -Math.sin(a), Math.cos(a)], [0, Math.cos(a), Math.sin(a)], 0.0042)) strip(card, qa, qb, 0.0006, AFT, WHITE);
      }
      part('obsCard', card, [XK, I.y, I.z], 'obsCard');
      /* the fixed index over the card at the top, its reciprocal at the bottom */
      m.tri([XN + 0.0012, I.y + R - 0.0052, I.z], [XN + 0.0012, I.y + R + 0.0002, I.z - 0.0028], [XN + 0.0012, I.y + R + 0.0002, I.z + 0.0028], ORANGE);
      tickX(m, XN + 0.0012, I.y, I.z, PI, R - 0.004, R + 0.0002, 0.0012, WHITE);
      /* the course needle's dots, five a side; the glide slope's, two above and two below at the right */
      for (let i = -5; i <= 5; i++) if (i) discX(m, XM - 0.0002, I.y - 0.002, I.z + i * 0.0042, 0.0007, WHITE, 8);
      for (let i = -2; i <= 2; i++) if (i) discX(m, XM - 0.0002, I.y - 0.002 + i * 0.005, I.z + 0.021, 0.0007, WHITE, 8);
      const cdi = new Mesh(); strip(cdi, [0, 0, 0], [0, -0.044, 0], 0.0013, AFT, WHITE); discX(cdi, -0.0005, 0, 0, 0.0016, BLACK, 12);
      part('cdi', cdi, [XN, I.y + 0.024, I.z], 'cdi', { full: Math.atan2(0.021, 0.026) });
      const gsn = new Mesh(); strip(gsn, [0, 0, 0], [0, 0, 0.042], 0.0013, AFT, WHITE); discX(gsn, -0.0005, 0, 0, 0.0014, BLACK, 12);
      part('gsNeedle', gsn, [XN - 0.0004, I.y - 0.002, I.z - 0.022], 'gsNeedle', { full: Math.atan2(0.010, 0.043) });
      /* the flags: each shows in front when it is out, and drops behind the dial's face when not */
      const flag = (name        , y0        , y1        , z0        , z1        , col          , txt        , show        ) => {
        const F = new Mesh(); rectX(F, 0, y0, y1, z0, z1, col); if (txt) label(F, txt, -0.0003, (y0 + y1) / 2, (z0 + z1) / 2, 0.0030, WHITE);
        part(name, F, [XF, I.y, I.z], 'flag', { show });
      };
      flag('navFlag', 0.006, 0.012, -0.021, -0.008, RED, 'NAV', 'nav');
      flag('gsFlag', -0.016, -0.010, -0.021, -0.009, RED, 'GS', 'gs');
      const tri = (name        , up         , show        ) => {
        const F = new Mesh(), y = up ? 0.009 : -0.013, s = up ? 1 : -1;
        F.tri([0, y + s * 0.0028, 0.011], [0, y - s * 0.0012, 0.0085], [0, y - s * 0.0012, 0.0135], WHITE);
        label(F, up ? 'TO' : 'FR', -0.0003, y - s * 0.0034, 0.011, 0.0018, WHITE);
        part(name, F, [XF, I.y, I.z], 'flag', { show });
      };
      tri('toFlag', true, 'to'); tri('frFlag', false, 'from');
      const J = dial('adf');
      for (let d = 0; d < 360; d += 10) tickX(m, XM, J.y, J.z, d * DEG, J.R - (d % 30 ? 0.003 : 0.0048), J.R - 0.0006, 0.0006, WHITE);
      for (let d = 0; d < 360; d += 30) { const p = onDial(XM, J.y, J.z, J.R - 0.0095, d * DEG); label(m, String(d / 10), XM, p[1], p[2], 0.0040, WHITE); }
      label(m, 'ADF', XM, J.y - 0.012, J.z, 0.0030, WHITE);
      const adf = new Mesh(); strip(adf, [0, -J.R * 0.55, 0], [0, J.R - 0.008, 0], 0.0016, AFT, YELLOW); adf.tri([0, J.R - 0.004, 0], [0, J.R - 0.0105, -0.0025], [0, J.R - 0.0105, 0.0025], YELLOW);
      discX(adf, -0.0005, 0, 0, 0.0022, BLACK, 12);
      part('adfNeedle', adf, [XN, J.y, J.z], 'adf');
    }
    /* THE MANIFOLD PRESSURE GAUGE: 10 to 35 inHg, green 15 to 25 */
    {
      const I = dial('mp'), R = I.R, L = LAW.mp;
      arc(I, L, 15, 25, R - 0.0048, R - 0.0018, GREEN);
      marks(I, L, 10, 35, 1, 5, 0.0018, 0.0036, 0.0005, (v) => String(v), R - 0.0095, 0.0045);
      label(m, 'MAN PRESS', XM, I.y - 0.009, I.z, 0.0020, WHITE); label(m, 'IN HG', XM, I.y - 0.013, I.z, 0.0020, WHITE);
      part('mpNeedle', needle(R - 0.002, 0.0015), [XN, I.y, I.z], 'dial', { gauge: 'mp' });
    }
    /* THE TACHOMETER: hundreds of rpm, green 2,100 to 2,500 inside and 2,100 to 2,700 outside, red at 2,700; its hour meter */
    {
      const I = dial('tach'), R = I.R, L = LAW.tach;
      arc(I, L, 2100, 2500, R - 0.0074, R - 0.0050, GREEN); arc(I, L, 2100, 2700, R - 0.0046, R - 0.0018, GREEN); redline(I, L, 2700, R - 0.0080, R - 0.0004);
      marks(I, L, 0, 3500, 100, 500, 0.0018, 0.0036, 0.0005, (v) => String(v / 100), R - 0.0110, 0.0045);
      label(m, 'RPM', XM, I.y + 0.010, I.z, 0.0028, WHITE); label(m, 'X100', XM, I.y + 0.0065, I.z, 0.0020, WHITE);
      rectX(m, XM - 0.0003, I.y - 0.016, I.y - 0.0105, I.z - 0.0085, I.z + 0.0085, BLACK);
      part('tachNeedle', needle(R - 0.002, 0.0016), [XN, I.y, I.z], 'dial', { gauge: 'tach' });
    }
    /* small round gauges: fuel pressure (0 to 10 psi, red 0.5 and 8, green between), suction (green 4.5 to 5.4 inHg), the
       economy mixture indicator (no figures: a mark each 25 F, its own reference pointer). (The carburettor air gauge comes
       with the carburettor's ice, piece 4.) */
    {
      const I = dial('fuelP'), L = LAW.fuelP, R = I.R;
      arc(I, L, 0.5, 8, R - 0.0030, R - 0.0010, GREEN); redline(I, L, 0.5, R - 0.0035, R - 0.0004); redline(I, L, 8, R - 0.0035, R - 0.0004);
      marks(I, L, 0, 10, 1, 5, 0.0012, 0.0022, 0.0004, (v) => String(v), R - 0.0060, 0.0028);
      label(m, 'FUEL', XM, I.y - 0.006, I.z, 0.0015, WHITE); label(m, 'PSI', XM, I.y - 0.0085, I.z, 0.0015, WHITE);
      part('fuelPNeedle', needle(R - 0.0015, 0.0011), [XN, I.y, I.z], 'dial', { gauge: 'fuelP' });
      const S = dial('suction'), Ls = LAW.suction;
      arc(S, Ls, 4.5, 5.4, S.R - 0.0032, S.R - 0.0010, GREEN);
      marks(S, Ls, 0, 10, 1, 2, 0.0012, 0.0022, 0.0004, (v) => String(v), S.R - 0.0060, 0.0028);
      label(m, 'SUCTION', XM, S.y - 0.0065, S.z, 0.0014, WHITE);
      part('suctionNeedle', needle(S.R - 0.0015, 0.0011), [XN, S.y, S.z], 'dial', { gauge: 'suction' });
      /* (Operation 7.151) the carburettor's air: -30 to 30 C, its yellow arc -15 to 5 where ice forms */
      const A = dial('cat'), Lc = LAW.cat;
      arc(A, Lc, -15, 5, A.R - 0.0032, A.R - 0.0010, YELLOW);
      marks(A, Lc, -30, 30, 5, 10, 0.0012, 0.0022, 0.0004, (v) => (v % 30 === 0 ? String(Math.abs(v)) : null), A.R - 0.0060, 0.0026);
      label(m, 'CARB C', XM, A.y - 0.0065, A.z, 0.0014, WHITE);
      part('catNeedle', needle(A.R - 0.0015, 0.0011), [XN, A.y, A.z], 'dial', { gauge: 'cat' });
      const E = dial('egt'), Le = LAW.egt;
      marks(E, Le, 1000, 1600, 25, 100, 0.0016, 0.0026, 0.0005);
      label(m, 'EGT', XM, E.y - 0.010, E.z, 0.0030, WHITE); label(m, 'ECONOMY MIXTURE', XM, E.y + 0.009, E.z, 0.0015, WHITE);
      part('egtRef', needle(E.R - 0.002, 0.0012, ORANGE, 0.003), [XN + 0.0004, E.y, E.z], 'dial', { gauge: 'egtRef' });
      part('egtNeedle', needle(E.R - 0.002, 0.0016), [XN, E.y, E.z], 'dial', { gauge: 'egt' });
    }
    /* THE ENGINE CLUSTERS: three small gauges in each, a needle swinging across a short scale from its foot */
    const SUB                      = {
      fuelL: { t: 'L FUEL', arcs: [[-1, 0, RED]], ends: ['E', 'F'] }, fuelR: { t: 'R FUEL', arcs: [[-1, 0, RED]], ends: ['E', 'F'] },
      amps: { t: 'AMPS', arcs: [], ends: ['-', '+'] }, oilP: { t: 'OIL PRESS', arcs: [[60, 90, GREEN], [0, 25, RED], [100, 115, RED]], ends: ['', ''] },
      oilT: { t: 'OIL TEMP', arcs: [[100, 245, GREEN], [245, 250, RED]], ends: ['', ''] }, cht: { t: 'CYL HEAD', arcs: [[200, 500, GREEN], [500, 520, RED]], ends: ['', ''] },
    };
    for (const c of CL) {
      rectX(m, XB, CLY[2] - CLH - 0.004, CLY[0] + CLH + 0.004, c.z - CLW - 0.002, c.z + CLW + 0.002, BEZEL);
      c.keys.forEach((k        , i        ) => {
        const y = CLY[i], S = SUB[k], L = LAW[k], RP = 0.030, yp = y - 0.016, zc = c.z;
        rectX(m, XB - 0.0004, y - CLH + 0.0012, y + CLH - 0.0012, zc - CLW + 0.0012, zc + CLW - 0.0012, FACE);
        /* (the scale an arc of radius 3 cm about the needle's foot, below the gauge's middle) */
        const pt = (a        , r        ) => [XB - 0.0008, yp + r * Math.cos(a), zc + r * Math.sin(a)];
        for (const [v0, v1, col] of S.arcs) { const N = 6, a0 = L(v0), a1 = L(v1); for (let j = 0; j < N; j++) { const a = a0 + (a1 - a0) * j / N, b = a0 + (a1 - a0) * (j + 1) / N; m.quad(pt(a, RP - 0.0016), pt(b, RP - 0.0016), pt(b, RP + 0.0002), pt(a, RP + 0.0002), col); } }
        for (let j = 0; j <= 8; j++) { const a = (-40 + j * 10) * DEG; strip(m, pt(a, RP + 0.0004), pt(a, RP + (j % 4 ? 0.0024 : 0.0038)), 0.0004, AFT, WHITE); }
        label(m, S.t, XB - 0.0008, y - 0.0125, zc, 0.0021, WHITE);
        if (S.ends[0]) { const pa = pt(-44 * DEG, RP + 0.0055), pb = pt(44 * DEG, RP + 0.0055); label(m, S.ends[0], pa[0], pa[1], pa[2], 0.0030, WHITE); label(m, S.ends[1], pb[0], pb[1], pb[2], 0.0030, WHITE); }
        part(k + 'Needle', needle(RP + 0.003, 0.0009, WHITE, 0), [XB - 0.0014, yp, zc], 'dial', { gauge: k });
      });
    }
    /* the clock's face (its figures are drawn as it runs), the LOW VOLTAGE lamp by the manifold gauge, the registration */
    rectX(m, XB, 0.004, 0.026, -0.506, -0.434, BEZEL); rectX(m, XB - 0.0004, 0.009, 0.021, -0.497, -0.443, hex('#9aa38c'));
    label(m, 'LOW VOLTAGE', XP - 0.0005, -0.068, -0.418, 0.0016, WHITE); discX(m, XB, -0.060, -0.418, 0.0042, hex('#4a1210'), 16);
    label(m, 'N172RG', XP - 0.0005, 0.228, -0.270, 0.0060, CREAM);
    label(m, 'N172RG', XP - 0.0005, 0.115, 0.410, 0.0060, CREAM);
    /* blank holes on the right, the hour recorder */
    for (const [y, z] of [[0.150, 0.230], [0.150, 0.320], [0.060, 0.230], [0.060, 0.320], [0.060, 0.410]]) { bezelX(m, XB, y, z, B3, R3, 0.004, BEZEL); discX(m, XB + 0.002, y, z, R3, BLACK, 32); }
    rectX(m, XB, 0.198, 0.222, 0.315, 0.365, BEZEL); rectX(m, XB - 0.0004, 0.203, 0.217, 0.322, 0.358, BLACK); label(m, 'HOURS', XB - 0.0006, 0.193, 0.340, 0.0017, WHITE);

    /* ---- the radios in the stack: audio panel, NAV/COM 1 and 2, transponder; their windows dark (the figures glow) ---- */
    const RAD = [{ y: 0.212, h: 0.032, k: 'audio' }, { y: 0.163, h: 0.048, k: 'nc1' }, { y: 0.111, h: 0.048, k: 'nc2' }, { y: 0.062, h: 0.042, k: 'xpdr' }, { y: 0.010, h: 0.042, k: 'ap' }];
    for (const r of RAD) {
      const y0 = r.y - r.h / 2, y1 = r.y + r.h / 2, z0 = -0.036, z1 = 0.136;
      m.box([XP - 0.006, r.y, (z0 + z1) / 2], [0.006, r.h / 2 - 0.0008, (z1 - z0) / 2], RADIO);
      if (r.k === 'nc1' || r.k === 'nc2') {
        rectX(m, XP - 0.0125, y0 + 0.020, y1 - 0.008, z0 + 0.010, z0 + 0.068, BLACK); rectX(m, XP - 0.0125, y0 + 0.020, y1 - 0.008, z0 + 0.074, z0 + 0.132, BLACK);
        for (const z of [z0 + 0.150, z0 + 0.024, z0 + 0.105]) { m.cyl([XP - 0.012, y0 + 0.010, z], [XP - 0.024, y0 + 0.010, z], 0.0062, 0.0058, KNOB, 14, true); }
        label(m, r.k === 'nc1' ? 'COM 1' : 'COM 2', XP - 0.0125, y1 - 0.0045, z0 + 0.039, 0.0022, WHITE); label(m, 'NAV', XP - 0.0125, y1 - 0.0045, z0 + 0.103, 0.0022, WHITE);
      } else if (r.k === 'xpdr') {
        rectX(m, XP - 0.0125, y0 + 0.012, y1 - 0.008, z0 + 0.030, z0 + 0.100, BLACK);
        for (let i = 0; i < 4; i++) m.cyl([XP - 0.012, y0 + 0.007, z0 + 0.040 + i * 0.017], [XP - 0.020, y0 + 0.007, z0 + 0.040 + i * 0.017], 0.0045, 0.0042, KNOB, 12, true);
        label(m, 'TRANSPONDER', XP - 0.0125, y1 - 0.004, z0 + 0.065, 0.0020, WHITE);
      } else if (r.k === 'audio') {
        for (let i = 0; i < 7; i++) { m.box([XP - 0.014, r.y - 0.002, z0 + 0.020 + i * 0.020], [0.003, 0.006, 0.0042], i % 3 ? GREY : CREAM); }
        label(m, 'AUDIO', XP - 0.0125, y1 - 0.004, z0 + 0.086, 0.0018, WHITE);
      } else {
        for (let i = 0; i < 4; i++) m.box([XP - 0.014, r.y, z0 + 0.030 + i * 0.030], [0.003, 0.007, 0.009], GREY);
        label(m, 'AUTOPILOT', XP - 0.0125, y1 - 0.004, z0 + 0.086, 0.0018, WHITE);
      }
    }

    /* ---- the switch and control panel below the board, leaning back toward the pilot's knees ---- */
    const SP = SPf;
    m.quad([SP(-0.205), -0.205, Z0], [SP(-0.205), -0.205, Z1], [XP, Y0, Z1], [XP, Y0, Z0], PANEL);
    m.quad([SP(-0.205), -0.205, Z0], [SP(-0.205) + 0.06, -0.212, Z0], [SP(-0.205) + 0.06, -0.212, Z1], [SP(-0.205), -0.205, Z1], PANEL);
    /* its left part: aux fuel pump, primer, master (two red halves), ignition, the breakers, the rocker switches */
    const sx = sxf;
    m.box([sx(-0.150) - 0.004, -0.150, -0.505], [0.004, 0.011, 0.0055], RED); label(m, 'AUX FUEL', sx(-0.170), -0.170, -0.505, 0.0016, WHITE);
    label(m, 'PRIMER', sx(-0.170), -0.170, -0.470, 0.0016, WHITE);
    label(m, 'MASTER', sx(-0.170), -0.170, -0.425, 0.0016, WHITE); label(m, 'ALT  BAT', sx(-0.135), -0.135, -0.425, 0.0015, WHITE);
    label(m, 'OFF R L BOTH START', sx(-0.124), -0.124, -0.375, 0.0013, WHITE);
    discX(m, sx(-0.150) + 0.0005, -0.150, -0.375, 0.0105, BEZEL, 24);
    for (let i = 0; i < 9; i++) { const z = -0.505 + i * 0.024; m.cyl([sx(-0.192), -0.192, z], [sx(-0.192) - 0.004, -0.192, z], 0.0036, 0.0036, hex('#e8e6df'), 10, true); }
    const ROCK = ['BCN', 'LAND', 'TAXI', 'NAV', 'STROBE', 'PITOT'];
    const ROCKH = ['beacon', 'land', 'taxi', 'nav', 'strobe', 'pitotHeat'];
    ROCK.forEach((t, i) => { const z = -0.315 + i * 0.022, Rk = new Mesh(); Rk.box([-0.004, 0, 0], [0.0045, 0.010, 0.0075], hex('#e2e0d8')); part('rock' + i, Rk, [sx(-0.150), -0.150, z], 'rocker', { hand: ROCKH[i] }); label(m, t, sx(-0.168), -0.168, z, 0.0014, WHITE); });
    /* the avionics power switch, at the panel's left edge (on the real one, the sidewall's breaker panel beside it) */
    { const Rk = new Mesh(); Rk.box([-0.004, 0, 0], [0.0045, 0.010, 0.0075], hex('#e2e0d8')); part('rockAvn', Rk, [sx(-0.150), -0.150, -0.530 + 0.012], 'rocker', { hand: 'avionics' }); label(m, 'AVN', sx(-0.168), -0.168, -0.518, 0.0014, WHITE); }
    /* its middle: carb heat, the dimmers, throttle, propeller and mixture, the alternate static source under the throttle */
    label(m, 'CARB', sx(-0.170), -0.170, -0.098, 0.0016, WHITE); label(m, 'HEAT', sx(-0.175), -0.175, -0.098, 0.0016, WHITE);
    label(m, 'THROTTLE', sx(-0.175), -0.175, -0.040, 0.0016, WHITE); label(m, 'PROP RPM', sx(-0.175), -0.175, 0.012, 0.0016, WHITE); label(m, 'PUSH INC', sx(-0.180), -0.180, 0.012, 0.0013, WHITE);
    label(m, 'MIXTURE', sx(-0.175), -0.175, 0.064, 0.0016, WHITE); label(m, 'STATIC ALT', sx(-0.198), -0.198, -0.040, 0.0013, WHITE);
    discX(m, sx(-0.190) - 0.001, -0.190, -0.040, 0.0045, BLACK, 14);
    for (const z of [-0.128, -0.118]) m.cyl([sx(-0.150), -0.150, z], [sx(-0.150) - 0.010, -0.150, z], 0.0042, 0.0042, KNOB, 10, true);
    /* (Operation 7.151) the propeller (blue, crenellated), mixture (red) and carb heat knobs: each a part, out by its hand */
    for (const [nm, z, col, r0] of [['propKnob', 0.012, BLUE, 0.0115], ['mixKnob', 0.064, RED, 0.0110], ['carbKnob', -0.098, GREY, 0.0085]]       ) {
      const Kn = new Mesh(); Kn.cyl([0.06, 0, 0], [-0.028, 0, 0], 0.0025, 0.0025, CHROME, 8, true); Kn.cyl([-0.028, 0, 0], [-0.046, 0, 0], r0, r0, col, 16, true);
      if (nm === 'propKnob') for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; Kn.box([-0.037, r0 * Math.cos(a), r0 * Math.sin(a)], [0.009, 0.0012, 0.0012], col); }
      part(nm, Kn, [sx(-0.150), -0.150, z], 'pull', { hand: nm === 'propKnob' ? 'prop' : nm === 'mixKnob' ? 'mix' : 'carb' });
    }
    /* its right part: the flap switch's slot and scale, cabin heat and air, the lighter, the map compartment */
    rectX(m, sx(-0.150) - 0.0005, -0.172, -0.124, 0.137, 0.145, BLACK);
    for (const [y, t] of [[-0.128, '0'], [-0.141, '10'], [-0.154, '20'], [-0.167, '30']]       ) { strip(m, [sx(y) - 0.0006, y, 0.126], [sx(y) - 0.0006, y, 0.133], 0.0006, AFT, WHITE); label(m, t, sx(y) - 0.0006, y, 0.120, 0.0022, WHITE, 'r'); }
    label(m, 'FLAPS', sx(-0.118), -0.118, 0.141, 0.0018, WHITE);
    for (const [z, t] of [[0.200, 'CABIN HT'], [0.240, 'CABIN AIR']]       ) { m.cyl([sx(-0.150), -0.150, z], [sx(-0.150) - 0.014, -0.150, z], 0.0062, 0.0062, KNOB, 12, true); label(m, t, sx(-0.168), -0.168, z, 0.0014, WHITE); }
    discX(m, sx(-0.150) - 0.0006, -0.150, 0.282, 0.0072, CHROME, 14);
    rectX(m, sx(-0.160) - 0.0004, -0.190, -0.128, 0.318, 0.500, hex('#26282a')); discX(m, sx(-0.159) - 0.0008, -0.159, 0.409, 0.0040, CHROME, 12);
    /* ---- the pedestal: from the switch panel down to the floor, between the seats' knees ---- */
    const PX0 = SP(-0.205), PZ = 0.055;
    m.box([PX0 + 0.06, -0.355, 0], [0.065, 0.150, PZ], PANEL);
    rectX(m, PX0 - 0.0055, -0.340, -0.262, -0.008, 0.008, BLACK);
    label(m, 'NOSE', PX0 - 0.006, -0.250, -0.028, 0.0018, WHITE); label(m, 'DN', PX0 - 0.006, -0.256, -0.028, 0.0018, WHITE);
    label(m, 'TRIM', PX0 - 0.006, -0.300, -0.030, 0.0018, WHITE);
    label(m, 'COWL', PX0 - 0.006, -0.420, 0.030, 0.0016, WHITE); label(m, 'FLAPS', PX0 - 0.006, -0.425, 0.030, 0.0016, WHITE);
    /* the fuel selector's plate on the floor at its foot: BOTH LEFT RIGHT OFF */
    const FSY = -0.490, FSX = PX0 + 0.02;
    for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, b = (i + 1) / 24 * 2 * PI; m.tri([FSX, FSY, 0], [FSX + 0.045 * Math.cos(a), FSY, 0.045 * Math.sin(a)], [FSX + 0.045 * Math.cos(b), FSY, 0.045 * Math.sin(b)], hex('#3a3c3e')); }
    for (const [a, t] of [[0, 'BOTH'], [-90, 'LEFT'], [90, 'RIGHT'], [180, 'OFF']]       ) {
      const c = Math.cos(a * DEG), s = Math.sin(a * DEG), p = [FSX + 0.034 * c, FSY + 0.0005, 0.034 * s];
      for (const [qa, qb] of strokes(t, p, [0, 0, 1], [1, 0, 0], 0.0045)) strip(m, qa, qb, 0.0006, [0, 1, 0], WHITE);
    }
    { const Fh = new Mesh(); Fh.box([0.004, 0.010, 0], [0.030, 0.010, 0.006], hex('#c8c4b8')); Fh.tri([0.034, 0.0205, -0.008], [0.034, 0.0205, 0.008], [0.046, 0.0205, 0], hex('#c8c4b8')); part('fuelSel', Fh, [FSX, FSY, 0], 'selector'); }

    /* ---- the moving controls: each a part about its own pivot ---- */
    /* the yokes, each a column out of the panel to its hub, the hub and its two horns (the 1980 ram's horn) */
    for (const [z, nm] of [[-0.270, 'yokeL'], [0.250, 'yokeR']]       ) {
      const Y = new Mesh(), ly = -0.062;
      Y.cyl([0.10, 0, 0], [-0.205, 0, 0], 0.0115, 0.0115, CHROME, 12, true);
      Y.box([-0.215, 0.006, 0], [0.012, 0.024, 0.034], KNOB);
      for (const s of [-1, 1]) {
        let prev                  = null;
        for (let i = 0; i <= 10; i++) {
          const t = i / 10, zz = s * (0.034 + 0.110 * Math.sin(t * PI * 0.55)), yy = 0.010 + 0.085 * (1 - Math.cos(t * PI * 0.5)) - 0.020 * t, p = [-0.218 + 0.004 * t, yy, zz];
          if (prev) Y.cyl(prev, p, 0.0115 - 0.002 * t, 0.0115 - 0.002 * (t + 0.1), KNOB, 10, false);
          prev = p;
        }
      }
      label(Y, 'CESSNA', -0.2275, 0.006, 0, 0.0040, CREAM);
      part(nm, Y, [XP, ly, z], 'yoke');
    }
    /* the pedals, two each side, hinged at the floor, their tops tipped forward by the toe brakes */
    for (const [z, nm] of [[-0.355, 'pedLL'], [-0.185, 'pedLR'], [0.165, 'pedRL'], [0.335, 'pedRR']]       ) {
      const D = new Mesh();
      D.cyl([0, 0, 0], [-0.020, 0.085, 0], 0.006, 0.006, GREY, 8, true);
      D.box([-0.022, 0.110, 0], [0.006, 0.040, 0.034], hex('#1b1c1c'));
      for (let i = 0; i < 5; i++) D.box([-0.0285, 0.085 + i * 0.012, 0], [0.0008, 0.0025, 0.030], GREY);
      part(nm, D, [-0.330, -0.495, z], 'pedal', { left: /L$/.test(nm) });
    }
    /* the throttle: its shaft and its black knob, out of the panel by what is left of its travel */
    { const T = new Mesh(); T.cyl([0.06, 0, 0], [-0.030, 0, 0], 0.0026, 0.0026, CHROME, 8, true); T.cyl([-0.030, 0, 0], [-0.048, 0, 0], 0.0125, 0.0115, KNOB, 18, true); part('throttle', T, [sx(-0.150), -0.150, -0.040], 'knob'); }
    /* the flap switch's lever, the flaps' own pointer beside it */
    { const Fm = new Mesh(); Fm.box([-0.008, 0, 0], [0.008, 0.0025, 0.0022], CHROME); Fm.box([-0.018, 0, 0], [0.006, 0.0045, 0.0065], WHITE); part('flapLever', Fm, [sx(-0.128) - 0.001, -0.128, 0.141], 'flapLever'); }
    { const Fp = new Mesh(); Fp.tri([0, 0.0018, -0.004], [0, -0.0018, -0.004], [0, 0, 0.002], WHITE); part('flapPtr', Fp, [sx(-0.128) - 0.0012, -0.128, 0.122], 'flapPtr'); }
    /* the gear lever, its wheel-shaped knob, up or down in its slot; its two lamps above it are drawn lit (they glow) */
    {
      const G = new Mesh(); G.cyl([0, 0, 0], [-0.034, 0, 0], 0.0028, 0.0028, CHROME, 8, true);
      for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, b = (i + 1) / 12 * 2 * PI; G.cyl([-0.034, 0.010 * Math.cos(a), 0.010 * Math.sin(a)], [-0.034, 0.010 * Math.cos(b), 0.010 * Math.sin(b)], 0.0032, 0.0032, WHITE, 6, false); }
      G.cyl([-0.0315, 0, 0], [-0.0365, 0, 0], 0.0045, 0.0045, WHITE, 10, true);
      part('gearLever', G, [sx(-0.150), -0.150, -0.160], 'gearLever');
      rectX(m, sx(-0.150) - 0.0005, -0.180, -0.120, -0.164, -0.156, BLACK); label(m, 'GEAR', sx(-0.114), -0.114, -0.160, 0.0018, WHITE);
      label(m, 'UP', sx(-0.124), -0.124, -0.142, 0.0015, WHITE); label(m, 'DOWN', sx(-0.178), -0.178, -0.142, 0.0015, WHITE);
      for (const [y, c] of [[-0.130, hex('#4a3410')], [-0.146, hex('#123a1a')]]       ) discX(m, sx(y) - 0.0008, y, -0.127, 0.0042, c, 14);
    }
    /* the master switch's halves and the ignition key */
    { const Ms = new Mesh(); Ms.box([-0.004, 0, 0], [0.004, 0.0105, 0.0065], RED); part('masterAlt', Ms, [sx(-0.150), -0.150, -0.432], 'rocker', { hand: 'master' }); }
    { const Ms = new Mesh(); Ms.box([-0.004, 0, 0], [0.004, 0.0105, 0.0065], RED); part('masterBat', Ms, [sx(-0.150), -0.150, -0.418], 'rocker', { hand: 'master' }); }
    { const K = new Mesh(); K.box([-0.006, 0, 0], [0.006, 0.0085, 0.0028], CHROME); K.box([-0.0125, 0.003, 0], [0.0012, 0.008, 0.008], hex('#2a2a2a')); part('key', K, [sx(-0.150) - 0.001, -0.150, -0.375], 'key'); }
    /* the elevator trim wheel in the pedestal's face, its rim standing proud; its pointer */
    {
      const T = new Mesh(), RT = 0.052;
      for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI, b = (i + 1) / 28 * 2 * PI; T.cyl([RT * Math.sin(a), RT * Math.cos(a), 0], [RT * Math.sin(b), RT * Math.cos(b), 0], 0.0060, 0.0060, KNOB, 6, false); }
      for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI; T.box([RT * Math.sin(a) * 1.08, RT * Math.cos(a) * 1.08, 0], [0.0018, 0.0018, 0.0062], hex('#232323')); }
      T.box([RT * 0.98 * Math.sin(0), RT * 0.98, 0], [0.0025, 0.0025, 0.0066], WHITE);
      part('trimWheel', T, [PX0 + 0.045, -0.300, 0], 'trim', { axis: [0, 0, 1] });
      const Tp = new Mesh(); Tp.tri([0, 0.002, 0], [0, -0.002, 0], [0, 0, -0.0055], ORANGE);
      part('trimPtr', Tp, [PX0 - 0.0062, -0.301, -0.010], 'trimPtr');
    }
    /* the cowl flap lever on the pedestal's right side */
    { const Cw = new Mesh(); Cw.box([0, 0.018, 0], [0.004, 0.022, 0.003], CHROME); Cw.box([0, 0.042, 0.004], [0.006, 0.006, 0.006], KNOB); part('cowlLever', Cw, [PX0 + 0.02, -0.430, PZ + 0.004], 'cowl', { axis: [0, 0, 1] }); }

    /* (Inside) what the POV video shows round the panel that the handbook's figure leaves out. The compass on the glare
       shield's top, right of the middle, on its bracket: its card a drum behind a window in its back, turning with the
       aeroplane's heading ((The compass 7.185) the wet compass's own reading, planes-instruments.ts: the magnetic heading,
       with its turning and acceleration errors), its marks every 10 deg, a long one every 30, the letter N's bar where the
       pilot reads north */
    {
      const CP = [-0.252, 0.372, 0.105];
      /* (The compass 7.185) the case drawn open at its back, a frame round the window: before, a solid box with a dark plate
         over its back held the card inside it, and nobody had seen the card turn since Inside 7.154. The case's front part
         holds the card's far side; the frame, 18 mm deep, stands round the near side, which shows through the window. */
      m.box([CP[0] + 0.015, CP[1], CP[2]], [0.025, 0.034, 0.043], BLACK);
      m.box([CP[0] - 0.019, CP[1] + 0.0235, CP[2]], [0.009, 0.0105, 0.043], BLACK);
      m.box([CP[0] - 0.019, CP[1] - 0.0225, CP[2]], [0.009, 0.0115, 0.043], BLACK);
      for (const s of [-1, 1]) m.box([CP[0] - 0.019, CP[1] + 0.0005, CP[2] + s * 0.034], [0.009, 0.0125, 0.009], BLACK);
      m.box([-0.236, 0.338, CP[2]], [0.016, 0.014, 0.022], BLACK);
      const Cd = new Mesh(), RC = 0.026, NS = 36;
      for (let i = 0; i < NS; i++) {
        const a = i / NS * 2 * PI, b = (i + 1) / NS * 2 * PI, P = (t        , y        ) => [-RC * Math.cos(t), y, RC * Math.sin(t)];
        Cd.quad(P(a, -0.009), P(b, -0.009), P(b, 0.009), P(a, 0.009), hex('#1d1e1f'));
        /* (a mark at each 10 deg, long at each 30; north's mark, at the card's south-pointing edge, the one the pilot reads at
           north, a broad white bar) */
        const long = i % 3 === 0, north = i === 18, hm = north ? 0.008 : long ? 0.006 : 0.003, wm = north ? 0.0035 : 0.0007;
        const q = (t        , y        ) => [-(RC + 0.0004) * Math.cos(t), y, (RC + 0.0004) * Math.sin(t)];
        Cd.quad(q(a - wm / RC, -hm), q(a + wm / RC, -hm), q(a + wm / RC, hm), q(a - wm / RC, hm), north ? WHITE : CREAM);
      }
      part('compassCard', Cd, [CP[0] + 0.004, CP[1], CP[2]], 'compass');
    }
    /* the two wing-root air vents at the cabin's top front corners, each a pale housing with its black ball nozzle turned
       in toward the seats */
    for (const s of [-1, 1]) {
      const c = [-0.905, 0.572, s * 0.462], ax = [0.05, -0.45, -s * 0.89], al = Math.hypot(ax[0], ax[1], ax[2]), d = [ax[0] / al, ax[1] / al, ax[2] / al];
      m.cyl([c[0] - d[0] * 0.012, c[1] - d[1] * 0.012, c[2] - d[2] * 0.012], [c[0] + d[0] * 0.006, c[1] + d[1] * 0.006, c[2] + d[2] * 0.006], 0.046, 0.044, hex('#d3d1ca'), 20, true);
      m.cyl([c[0] + d[0] * 0.006, c[1] + d[1] * 0.006, c[2] + d[2] * 0.006], [c[0] + d[0] * 0.034, c[1] + d[1] * 0.034, c[2] + d[2] * 0.034], 0.021, 0.017, hex('#141516'), 14, true);
    }
    /* each door's armrest along its lower lining and its handle forward of it */
    for (const s of [-1, 1]) {
      m.box([-1.275, 0.040, s * 0.478], [0.225, 0.024, 0.028], hex('#8f8d86'));
      m.box([-0.985, 0.120, s * 0.490], [0.040, 0.008, 0.012], CHROME);
    }

    return { body: m, parts, len: 1.2, kind: 'c172cockpit', handed: true };
  }
  AM.MODELS.c172cockpit = build;

  /* ---- each picture: the parts' poses ---- */
  const KIT = () => root.CinderBattleAir && root.CinderBattleAir.kit;
  /* a turn about the drawing's x axis by a (clockwise from the seat), then carried to p, in the battle's turned-over frame
     (its z negated: a turn about x the other way, a place's z the other way) */
  const M16 = () => new Float32Array(16);
  function turnX(p          , a        , dy         )               {
    const m = M16(), c = Math.cos(a), s = Math.sin(a), t = dy || 0;
    /* the drawing's frame: y' = y c - z s, z' = y s + z c (up turned toward starboard); turned over, R' = F R F with F
       negating z, so the two terms that mix y and z change sign */
    m[0] = 1; m[5] = c; m[6] = -s; m[9] = s; m[10] = c;
    /* the offset along the dial's own up before the turn: (dy c, dy s) in the drawing's (y, z), z negated */
    m[12] = p[0]; m[13] = p[1] + t * c; m[14] = -(p[2] + t * s); m[15] = 1;
    return m;
  }
  function turnZ(p          , a        )               {
    /* a turn about the side axis (the drawing's z: positive brings x toward y), unchanged by the turning over but for its
       place's z */
    const m = M16(), c = Math.cos(a), s = Math.sin(a);
    m[0] = c; m[1] = s; m[4] = -s; m[5] = c; m[10] = 1; m[12] = p[0]; m[13] = p[1]; m[14] = -p[2]; m[15] = 1;
    return m;
  }
  /* a turn about the drawing's up axis (positive takes x toward -z), turned over as the others */
  function turnY(p          , a        )               {
    const m = M16(), c = Math.cos(a), s = Math.sin(a);
    m[0] = c; m[2] = s; m[5] = 1; m[8] = -s; m[10] = c; m[12] = p[0]; m[13] = p[1]; m[14] = -p[2]; m[15] = 1;
    return m;
  }
  function move(p          , d          )               { const m = M16(); m[0] = 1; m[5] = 1; m[10] = 1; m[12] = p[0] + d[0]; m[13] = p[1] + d[1]; m[14] = -(p[2] + d[2]); m[15] = 1; return m; }

  let S      = null;
  function readingsOf(rec     )      {
    const IN = root.CinderPlaneInstruments, W = root.CinderWings, d = IN && rec.ins ? IN.dial(rec) : null, b = rec.b, h = rec.hands;
    if (!d || !W) return null;
    const CH = W.CH, ctl = b.ctl, fig = b.af.ctl ? b.af.ctl.e.fig : null;
    const elev = ctl[CH.elevator], ail = ctl[CH.aileron], rud = ctl[CH.rudder];
    return Object.assign(d, {
      yokeX: -(elev >= 0 ? elev / (fig ? fig.eHi : 0.49) : elev / (fig ? -fig.eLo : 0.40)) * 0.070,
      yokeA: (ail >= 0 ? ail / (fig ? fig.aHi : 0.35) : ail / (fig ? -fig.aLo : 0.35)) * 70 * DEG,
      rud: rud / (fig ? fig.rHi : 0.31), brake: clamp(h.brake, 0, 1), thr: clamp(h.throttle, 0, 1), flapCmd: clamp(h.flap, 0, 1), flapAct: ctl[CH.flap] / (30 * DEG),
      gearCmd: h.gear > 0.5 ? 1 : 0, gearAct: ctl[CH.gear], trim: h.trim, mags: !!h.mags, cowl: h.cowl == null ? 1 : h.cowl,
      key: h.key != null ? h.key : h.mags ? 3 : 0, mix: h.mix == null ? 1 : h.mix, prop: h.prop == null ? 1 : h.prop, carb: h.carb || 0, fuel: h.fuel == null ? 3 : h.fuel,
      sw: { beacon: !!h.beacon, land: !!h.land, taxi: !!h.taxi, nav: !!h.nav, strobe: !!h.strobe, pitotHeat: !!h.pitotHeat, avionics: !!h.avionics },
      /* (Inside) the heading the compass's card holds to, clockwise from north: (The compass 7.185) the wet compass's own
         reading (planes-instruments.ts), magnetic, swinging and lagging in a turn as its card does; the true heading only before
         its card has read the field */
      psi: rec.ins && rec.ins.cmp && rec.ins.cmp.set ? rec.ins.cmp.read : W.eulerOf(b).psi,
      /* (On the beam) NAV 1's head and the ADF's needle, from their receivers (navaids.ts); a dead stack drops every flag */
      nav1: rec.radio && rec.radio.nav ? rec.radio.nav[0] : null, adf: rec.radio ? rec.radio.adf : null, navOn: !!(rec.radio && rec.radio.on),
    });
  }
  function pose(part     )                      {
    const r = S; if (!r) return null;
    const p = part.pv, k = part.kind;
    if (k === 'dial') {
      const g = part.gauge; let a = 0;
      if (g === 'alt100') a = (r.altFt % 1000) / 1000 * 2 * PI;
      else if (g === 'alt1000') a = (r.altFt % 10000) / 10000 * 2 * PI;
      else if (g === 'alt10000') a = r.altFt / 100000 * 2 * PI;
      else if (g === 'asi') a = LAW.asi(r.kias);
      else if (g === 'vsi') a = LAW.vsi(r.vsiFpm);
      else if (g === 'mp') a = LAW.mp(r.mp);
      else if (g === 'tach') a = LAW.tach(r.rpm);
      else if (g === 'fuelP') a = LAW.fuelP(r.fuelPsi);
      else if (g === 'suction') a = LAW.suction(r.suction);
      else if (g === 'egt') a = LAW.egt(r.egtF);
      else if (g === 'egtRef') a = LAW.egt(1350);
      else if (g === 'cat') a = LAW.cat(r.master && r.catC != null ? r.catC : -32);
      else if (g === 'fuelL') a = LAW.fuelL(r.master ? r.fuelL : -1);
      else if (g === 'fuelR') a = LAW.fuelR(r.master ? r.fuelR : -1);
      else if (g === 'amps') a = LAW.amps(r.amps);
      else if (g === 'oilP') a = LAW.oilP(r.oilPsi);
      else if (g === 'oilT') a = LAW.oilT(r.master ? r.oilF : 60);
      else if (g === 'cht') a = LAW.cht(r.master ? r.chtF : 80);
      return turnX(p, a);
    }
    /* the attitude card: turned against the bank, set down by the pitch along its own up */
    if (k === 'ai') return turnX(p, -r.bank, -clamp(r.pitch / DEG, -25, 25) * part.K);
    if (k === 'dg') return turnX(p, -r.hdg);
    /* (Inside) the compass's card holds to the north while the aeroplane turns under it: against the cabin it turns by the
       heading the other way */
    if (k === 'compass') return turnY(p, r.psi);
    if (k === 'tc') return turnX(p, clamp(r.turn, -2, 2) * part.std);
    /* the ball rolls along its tube's arc (its middle RT over the ball) */
    if (k === 'ball') { const a = clamp(r.ball, -0.36, 0.36); return turnX([p[0], p[1] + part.RT, p[2]], -a, -part.RT); }
    if (k === 'yoke') return turnX([p[0] + r.yokeX, p[1], p[2]], r.yokeA);
    if (k === 'pedal') { const t = (part.left ? -1 : 1) * clamp(r.rud, -1, 1) * 0.055, tip = r.brake * 7 * DEG; return turnZ(p, -t / 0.11 - tip); }
    if (k === 'knob') return move(p, [-(1 - r.thr) * 0.062, 0, 0]);
    if (k === 'flapLever') return move(p, [0, -r.flapCmd * 0.039, 0]);
    if (k === 'flapPtr') return move(p, [0, -clamp(r.flapAct, 0, 1) * 0.039, 0]);
    if (k === 'gearLever') return move(p, [0, r.gearCmd ? -0.022 : 0.008, 0]);
    if (k === 'rocker') return turnZ(p, ((part.hand && part.hand !== 'master' ? r.sw[part.hand] : r.master) ? 1 : -1) * 8 * DEG);
    /* (the key: OFF R L BOTH START clockwise, 30 deg apart) */
    if (k === 'key') return turnX(p, (-60 + 30 * clamp(r.key, 0, 4)) * DEG);
    if (k === 'pull') { const v = part.hand === 'carb' ? r.carb : 1 - (part.hand === 'prop' ? r.prop : r.mix); return move(p, [-clamp(v, 0, 1) * 0.055, 0, 0]); }
    if (k === 'selector') return turnY(p, -[180, -90, 90, 0][clamp(r.fuel, 0, 3)] * DEG);
    /* (nose-up trim rolls the wheel's top back toward him; its pointer goes down, away from NOSE DN) */
    if (k === 'trim') return turnZ(p, r.trim / (15 * DEG) * 1.5 * 2 * PI);
    if (k === 'trimPtr') return move(p, [0, -clamp(r.trim / (15 * DEG), -1, 1) * 0.030, 0]);
    if (k === 'cowl') return turnZ(p, (r.cowl > 0.5 ? 25 : -25) * DEG);
    /* (On the beam) the VOR head: its card turned so the course set is under the index; its needles by their receiver (a
       needle to the right swings its foot right, a glide slope above the aeroplane lifts its tip); a flag out, or dropped
       behind the dial's face. The ADF's needle at its bearing from the nose. */
    const N = r.nav1;
    if (k === 'obsCard') return turnX(p, -((N && N.obs) || 0) * DEG);
    if (k === 'cdi') return turnX(p, -clamp((N && N.cdi) || 0, -1.1, 1.1) * part.full);
    if (k === 'gsNeedle') return turnX(p, -clamp((N && N.gs) || 0, -1.1, 1.1) * part.full);
    if (k === 'flag') {
      const on = r.navOn && N, out = part.show === 'nav' ? !on || N.flag : part.show === 'gs' ? !on || N.gsFlag || N.kind !== 'loc' : part.show === 'to' ? !!on && !N.flag && N.tofrom > 0 : !!on && !N.flag && N.tofrom < 0;
      return move(p, [out ? 0 : 0.03, 0, 0]);
    }
    if (k === 'adf') return turnX(p, ((r.adf && r.adf.needle != null ? r.adf.needle : 90)) * DEG);
    return null;
  }

  /* ---- the seat's view in the aeroplane's own frame (GL.craft) ---- */
  const GLX = root.CinderGL;
  let rec      = null, K      = null;
  /* (Wet glass) the drops handed to the drawing, eight numbers each, and a point of the glass looked up */
  let DROP_F = new Float32Array(8 * 1024);
  const DROP_O = new Float64Array(12), DROP_W = new Float64Array(12);
  const LPOS = new Float32Array(64), LCOL = new Float32Array(64);
  /* the cabin's light. (Inside) From its own shape: how much of what each face sees, weighted by the cosine (the view
     factor; design-work/c172/cabin-light.cjs casts the rays: the cabin a box with its windows cut where the model cuts
     them) is the sky through the glass, the ground through it, or the cabin itself. A face turned up sees the sky for
     0.26 of its view, one turned down the ground for 0.185 (through the doors' windows, below the horizon), one turned to
     the side the sky for 0.161; the rest is the cabin. The walls hand light round: each takes its share of their
     radiosity, M = rho Ebar, where what they receive on the mean, Ebar = Edirect / (1 - F rho), counts what they hand
     each other (F 0.81, their mean share of the cabin; rho 0.36, the lining's 0.5 over 7 m2 with the carpet's 0.06 and
     the panel's 0.03; the windows a fifth of the 12.6 m2 of the cabin). The glass lets 0.85 through. The sun's beam comes
     through each window by its area and how square it stands to the sun, six tenths of it on the seats and the floor.
     The share of the open light the walls get (df) is what the eye adapts to (gl-world.ts oneEye), as it does in a room.
     (Before: the sky's light raised to 1.6 of the open's on every face, a quarter of the sun's, and the eye adapted to
     the open field. Each window was a lamp of the sky's colour, a few hundred candela, nothing beside daylight's lux.) */
  const VF = { upSky: 0.26, upCab: 0.74, downGnd: 0.185, downCab: 0.815, sideSky: 0.161, sideCab: 0.839, skyMean: 0.148, gndMean: 0.04, Fcab: 0.81, tau: 0.85, Aopq: 10.1, Aup: 2.5, onUp: 0.6 };
  /* the walls' mean reflectance, in the lining's tint */
  const RHO = [0.369, 0.360, 0.331];
  /* the windows (m2) and their outward normals in the cabin's frame (forward, starboard, up): the doors', the rear side
     windows, the windscreen's sides, its face and its top, the rear window */
  const WIN = [[0.275, 0, -1, 0], [0.275, 0, 1, 0], [0.144, 0, -1, 0], [0.144, 0, 1, 0], [0.151, 0, -1, 0], [0.151, 0, 1, 0], [0.312, 1, 0, 0], [0.593, 0, 0, 1], [0.416, 0, 0, 1]];
  const lum = (c          ) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  function lightOf(A          )      { const I = GLX && GLX.internal; return cabinLight((I && I.look) || {}, A); }
  /* (the cabin's light for a look (its sky's and ground's light, the sun's beam and way) and the cabin's axes: a function
     of those alone, so a test can ask it) */
  function cabinLight(LK     , A          )      {
    const day = LK.on === false ? 0.04 : 1;
    const Es = LK.up || [0, 0, 0], Eg = LK.down || [0, 0, 0], Eb = LK.sunCol || [0, 0, 0], S = LK.sun || [0, 0, 1];
    /* the sun in the cabin's frame, and the beam through the glass (none with the sun down) */
    const s = [A[0] * S[0] + A[1] * S[1] + A[2] * S[2], A[3] * S[0] + A[4] * S[1] + A[5] * S[2], A[6] * S[0] + A[7] * S[1] + A[8] * S[2]];
    let Ab = 0;
    if (S[2] > 0) for (const w of WIN) Ab += w[0] * Math.max(0, w[1] * s[0] + w[2] * s[1] + w[3] * s[2]);
    Ab *= VF.tau * day;
    const Ed = [0, 1, 2].map((c) => VF.tau * (VF.skyMean * Es[c] + VF.gndMean * Eg[c]) + Eb[c] * Ab / VF.Aopq);
    const Ebar = Ed.map((v, c) => v / (1 - VF.Fcab * RHO[c])), M = Ebar.map((v, c) => RHO[c] * v);
    const up = [0, 1, 2].map((c) => VF.tau * VF.upSky * Es[c] + VF.upCab * M[c] + VF.onUp * Eb[c] * Ab / VF.Aup);
    const down = [0, 1, 2].map((c) => VF.tau * VF.downGnd * Eg[c] + VF.downCab * M[c]);
    const side = [0, 1, 2].map((c) => VF.tau * VF.sideSky * Es[c] + VF.sideCab * M[c]);
    /* (a face turned to the side: the world's belt term, what it gets over the mean of up and down) */
    const belt = side.map((v, c) => v - (up[c] + down[c]) / 2);
    const open = lum(Es) + lum(Eb) * Math.max(0, S[2]);
    const df = open > 1e-9 ? lum(Ebar) / open : 0.2;
    return { n: 0, pos: LPOS, col: LCOL, up, down, belt, df };
  }
  const B2C = (v          ) => [v[0], v[2], v[1]];
  function submit(api     , c     )       {
    const r = S; if (!r) return;
    /* the lit lamps: the gear's green (down and locked) and amber (up), the LOW VOLTAGE light, with the master on */
    const lamp = (p          , col        , rr        ) => { const q = B2C(p); api.disc(q[0], q[1], q[2], rr, 1, api.col(col), 1, api.DISC_GLOW); };
    if (r.master) {
      const gl = r.gearLight != null ? r.gearLight : r.gearAct > 0.995 ? 1 : r.gearAct < 0.005 ? -1 : 0;
      if (gl === 1) lamp([sxf(-0.146) - 0.0016, -0.146, -0.127], '#3dff6a', 0.0042);
      if (gl === -1) lamp([sxf(-0.130) - 0.0016, -0.130, -0.127], '#ffb22a', 0.0042);
      if (r.lowV) lamp([XB - 0.0010, -0.060, -0.418], '#ff3a2a', 0.0042);
    }
    /* the radios' figures, glowing, and the clock's, the hour meter's and the Kollsman window's, drawn as they read */
    const glowText = (s        , p          , h        , col        ) => { for (const [a, b] of strokes(s, p, UZ, UY, h, 'c')) { const A = B2C(a), Bq = B2C(b); api.seg(A[0], A[1], A[2], Bq[0], Bq[1], Bq[2], h * 0.12, 1, api.col(col), api.SEG_GLOW); } };
    /* (The stack 7.156) the sets' own tuning (planes-radios.ts on radio.ts), lit while the stack has its power; a TX lamp by
       the COM keyed, an RX by the one hearing a call */
    const RS = rec && rec.radio;
    if (RS ? RS.on : (r.master && (r.sw.avionics || !('avionics' in (rec ? rec.hands : {}))))) {
      const xr = -0.262 - 0.013, mhz = (v        ) => v.toFixed(2), com = RS ? RS.com : [{ act: 122.8 }, { act: 118.3 }], nav = RS ? RS.nav : [{ act: 110.4 }, { act: 116.8 }];
      glowText(mhz(com[0].act), [xr, 0.169, 0.003], 0.0072, '#ff8c3a'); glowText(mhz(nav[0].act), [xr, 0.169, 0.067], 0.0072, '#ff8c3a');
      glowText(mhz(com[1].act), [xr, 0.117, 0.003], 0.0072, '#ff8c3a'); glowText(mhz(nav[1].act), [xr, 0.117, 0.067], 0.0072, '#ff8c3a');
      glowText(String(RS ? RS.xpdr.code : 1200).padStart(4, '0'), [xr, 0.064, 0.029], 0.0080, '#ff8c3a');
      if (RS) for (let k = 0; k < 2; k++) {
        const y = k ? 0.117 : 0.169, tx = RS.tx && (RS.mic || 0) === k, rx = RS.rx && Math.abs(RS.rx.f - com[k].act) < 0.0125;
        if (tx) glowText('TX', [xr, y - 0.011, -0.022], 0.0042, '#ff4a2a');
        else if (rx) glowText(RS.rx.blocked ? 'RX ~' : 'RX', [xr, y - 0.011, -0.022], 0.0042, '#7dff6a');
      }
      /* (The receiver 7.163) the nav/com's GPS (gnss-receiver.ts): its fix and the satellites in it, or how many it is tracking
         while it acquires; RAIM when its integrity check fails */
      const gp = RS && RS.gps;
      if (gp && gp.on) {
        const f = gp.fix || {}, fixed = f.mode === '3D' || f.mode === '2D';
        glowText(fixed ? f.mode + ' ' + f.n + (f.raim && f.raim.alert ? ' RAIM' : '') : 'ACQ ' + (f.tracked || 0), [xr, 0.158, 0.067], 0.0042, fixed && !(f.raim && f.raim.alert) ? '#7dff6a' : '#ffb22a');
      }
      /* (On the beam) the 430 decodes its NAV's ident and shows it by the frequency, once it has heard one whole */
      const n1 = RS && RS.nav && RS.nav[0];
      if (n1 && n1.ident) glowText(n1.ident, [xr, 0.158, 0.104], 0.0042, '#7dff6a');
      if (RS && RS.ident) for (let k = 0; k < 2; k++) if (RS.ident[k]) glowText('ID', [xr, k ? 0.106 : 0.158, 0.128], 0.0036, '#ffb22a');
    }
    const plain = (s        , p          , h        , col        ) => { const cc = api.col(col); for (const [a, b] of strokes(s, p, UZ, UY, h, 'c')) { const A = B2C(a), Bq = B2C(b); api.seg(A[0], A[1], A[2], Bq[0], Bq[1], Bq[2], h * 0.13, 1, cc, 0); } };
    plain(r.set.toFixed(2), [-0.262 + 0.010 - 0.0012, 0.150, -0.180 + 0.0133], 0.0036, '#eceee8');
    const hrs = Math.floor(r.hours * 10) / 10 + 1834.2;
    plain(hrs.toFixed(1), [-0.262 + 0.010 - 0.0012, -0.028 - 0.0133, -0.188], 0.0035, '#eceee8');
    /* the clock in its elapsed-time mode, from the engine's start (minutes and seconds) */
    const ins = rec && rec.ins, et = ins && ins.runT != null ? Math.max(0, ((root.sim && root.sim.time) || 0) - ins.runT) : 0, mi = Math.floor(et / 60) % 100, se = Math.floor(et) % 60;
    plain((mi < 10 ? '0' : '') + mi + ':' + (se < 10 ? '0' : '') + se, [-0.262 - 0.0045, 0.015, -0.470], 0.0070, '#202020');
    plain('ET', [-0.262 - 0.0045, 0.006, -0.437], 0.0022, '#eceee8');
    /* (Wet glass 7.156.1) the water on the windscreen (glass-water.ts), each drop where it sits on the glass itself
       (c172.ts glass: its place round the curve and the glass's outward normal there), handed to the drawing's drop pass,
       which draws each as the lens it is: the world through it bent and turned over, its rim dark where the light
       cannot leave the water (gl-world.ts dropsDraw). (Rain on the glass 7.155 laid them on a flat board bent round by
       eye, as grey discs with a light middle: orbs, some off the glass on the cabin's walls.) One sliding leaves a faint
       streak along its way, the length it runs in a fiftieth of a second, as the eye smears it. */
    const gw = rec && rec.glass;
    if (gw && gw.n && gw.P && gw.P.at && api.dropsSet) {
      const P = gw.P, o = DROP_O, wake = api.col('#cfd8e030');
      if (DROP_F.length < gw.n * 8) DROP_F = new Float32Array(gw.n * 8);
      let n = 0;
      for (let i = 0; i < gw.n; i++) {
        const a = gw.a[i]; if (a < 0.00015 || !P.at(gw.u[i], gw.v[i], o)) continue;
        const k = n * 8, e = 0.0003;
        DROP_F[k] = o[0] + o[3] * e; DROP_F[k + 1] = o[2] + o[5] * e; DROP_F[k + 2] = o[1] + o[4] * e; DROP_F[k + 3] = a;
        DROP_F[k + 4] = o[3]; DROP_F[k + 5] = o[5]; DROP_F[k + 6] = o[4]; DROP_F[k + 7] = 0;
        n++;
        const sp = Math.hypot(gw.su[i], gw.sv[i]);
        if (sp > 0.05 && P.at(gw.u[i] - gw.su[i] * 0.02, gw.v[i] - gw.sv[i] * 0.02, DROP_W)) api.seg(DROP_W[0], DROP_W[2], DROP_W[1], DROP_F[k], DROP_F[k + 1], DROP_F[k + 2], a * 0.8, 0.5, wake, 0);
      }
      api.dropsSet(DROP_F, n);
    }
  }
  function scene(api     , c     )       {
    const BA = root.CinderBattleAir, PG = root.CinderPlanesPage, sim = root.sim;
    if (!BA || !BA.drawIn || !rec || !PG || !sim) return;
    const Q = PG.drawn(sim, rec);
    c.out = true;
    try { BA.drawIn(rec.model, 0, 0, 0, 0, 0, 0, { side: 'outside', body: rec.b, gear: Q.gear, prop: { ang: Q.prop, rpm: Q.rpm }, noPilot: true }); }
    finally { c.out = false; }
    BA.drawIn(rec.model, 0, 0, 0, 0, 0, 0, { side: 'inside' });
    BA.drawIn('c172cockpit', 0, 0, 0, 0, 0, 0, { pose });
    /* (Through the blades 7.193) the propeller's smear (rotor-look.ts) over what is outside, before the windscreen's glass */
    c.out = true;
    try { BA.drawIn(rec.model, 0, 0, 0, 0, 0, 0, { side: 'veil', prop: { ang: Q.prop, rpm: Q.rpm } }); }
    finally { c.out = false; }
    /* (Wet glass) the drops on the windscreen, before its glass: the glass's tint lies over them, as it does */
    if (api.dropsDraw) api.dropsDraw();
    c.out = true;
    try { BA.drawIn(rec.model, 0, 0, 0, 0, 0, 0, { side: 'glass' }); }
    finally { c.out = false; }
  }
  const CRAFT = { frame: () => K, submit, scene, hides: (r     ) => !!K && r === rec };
  /* each picture, from the page's camera (planes-page.ts place): the frame for the seat, or none */
  function tick(r     , Q     , A          , eye          , look     )       {
    const GLc = root.CinderGL; if (!GLc) return;
    if (!r) { if (GLc.craft === CRAFT) GLc.craft = null; rec = null; K = null; S = null; return; }
    rec = r; S = readingsOf(r);
    /* (Inside) the frame carries the cabin's share of the open light at the eye (df), which the eye adapts to */
    const L = lightOf(A);
    K = { O: [Q.x, Q.y, Q.z], A, eye, yaw: look.yaw, pitch: look.pitch, roll: 0, near: 0.02, far: 150, light: L, df: L.df, faces: true };
    if (GLc.craft !== CRAFT) GLc.craft = CRAFT;
  }
  root.CinderC172Cockpit = { build, tick, pose, readingsOf, INS, LAW, strokes, CRAFT, cabinLight, VF };
})(typeof globalThis !== 'undefined' ? globalThis : this);
