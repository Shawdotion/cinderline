/* GENERATED from src/gun-parts.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-parts.ts (Openings): the parts that more than one gun has, made of gun-shapes.ts. Browser and node.

   The finishes (STEEL), muzzles, rails, cartridges, magazines, sights and telescopes. Everything is in millimetres in the
   gun's own frame: x forward along the bore, y to the right, z up from the bore.

   A MUZZLE SAYS WHERE ITS GAS GOES. Whatever cuts a slot in a muzzle also writes down where that slot is, which way it
   faces and how big it is (`g.outlet`), from the same numbers it was cut with, so the smoke (gun-gas.ts) leaves by the
   opening that is drawn. What share of the round's gas each opening carries is the smoke's own table (DEV there), with the
   angles set to where the openings really are.

   Sizes marked EST are read off photographs with a millimetre grid laid over them, or judged; the rest are as published. */
(function (root     ) {
  'use strict';
  const K = root.CinderGunShapes, PI = Math.PI, cos = Math.cos, sin = Math.sin, min = Math.min, max = Math.max, abs = Math.abs, hypot = Math.hypot;
  const { rect, slot, pad, curve } = K;

  /* ---- finishes ----------------------------------------------------------------------------------------------------
     What a surface is made of, as the light sees it. c: the colour of what it scatters. f0: the share of light it mirrors
     when looked at squarely (4 % for a plastic or a varnish, 50 % and more for bare metal). rough: how blurred that mirror
     is, 0 a looking-glass, 1 chalk. metal: whether the mirrored light takes the metal's colour (brass) and little is
     scattered. wear: how readily its edges rub through to bright metal. pat: a pattern (1 a moulded stipple, 2 wood grain,
     3 cloth, 4 the crystals of a phosphate finish, 5 swirled, 6 cut in small diamonds for the hand, 7 the same moulded and twice as large). EST throughout: set by eye against photographs in daylight. */
  const M      = {}, STEEL        = [];
  const mat = (name        , c        , f0        , rough        , metal = 0, wear = 0, pat = 0, glow = 0) => { M[name] = STEEL.length; STEEL.push({ name, hex: c, c: [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), f0, rough, metal, wear, pat, glow }); };
  mat('park', '#373a3b', .10, .62, 0, .55, 4);          // phosphated steel: barrels, bolts' housings, an M249's receiver
  mat('anod', '#2b2d2f', .07, .50, 0, .75, 4);          // hard-anodised aluminium: an AR's receivers, a rail
  mat('blued', '#1b1e22', .12, .30, 0, .8);             // blued steel: old pistols, a deer rifle
  mat('steel', '#74787a', .50, .34, .85, 0);            // bare or chromed steel: a bolt, an AK's carrier
  mat('oiled', '#4b4e4f', .24, .40, .4, .3);            // phosphated and oiled, rubbed grey: an M16's bolt carrier
  mat('poly', '#222426', .045, .58, 0, 0, 1);           // moulded plastic, black
  mat('smooth', '#25272a', .045, .40, 0, 0);            // the same, smooth
  mat('rubber', '#1b1c1d', .04, .85, 0, 0);
  mat('wood', '#6e3d1f', .045, .38, 0, 0, 2);           // laminated birch, varnished: a Kalashnikov's
  mat('walnut', '#4b301d', .045, .42, 0, 0, 2);
  mat('brass', '#b5923f', .55, .32, 1, 0);
  mat('copper', '#b06a42', .55, .34, 1, 0);
  mat('soot', '#0d0d0d', .02, .95);                     // the inside of anything fired
  mat('nickel', '#b3b5b4', .60, .24, 1, 0);             // stainless or nickelled
  mat('tan', '#8c7b5b', .045, .62, 0, .5);              // painted or moulded, tan
  mat('tanDark', '#75684c', .05, .58, 0, .5);
  mat('od', '#565f41', .045, .62, 0, .5);               // olive paint
  mat('odDark', '#3e4330', .05, .55, 0, .5);
  mat('plum', '#33191d', .05, .34, 0, 0);               // the glass-filled plastic of a Soviet magazine
  mat('bakelite', '#6b2d14', .05, .28, 0, 0, 5);        // pressed phenolic and glass: swirled
  mat('white', '#e8e6dc', .045, .7);
  mat('tritium', '#b9f27a', .04, .5, 0, 0, 0, 1);
  mat('glass', '#131c22', .06, .08);
  mat('red', '#a8352b', .045, .6);
  mat('alu', '#5d6163', .09, .52, 0, .6, 4);            // grey dry-film magazines
  mat('canvas', '#6f6248', .035, .95, 0, 0, 3);
  mat('warhead', '#4c5638', .05, .55, 0, .4);
  mat('enamel', '#1a1b1c', .05, .34, 0, .42);           // black paint over steel: an AKM, a PKM
  mat('sheet', '#1f2122', .05, .46, 0, .32, 4);         // baked on over phosphate: the pressed steel of an M249, an M240
  mat('lacquer', '#58553d', .10, .38, .2, 0);           // a steel case, lacquered
  mat('laminate', '#6f4b2a', .045, .40, 0, 0, 2);
  mat('mark', '#7f8486', .05, .7);                      // lettering rolled or cut into a finish, its bottom bare
  mat('yellow', '#c9a431', .045, .6);
  mat('orange', '#b4602c', .045, .55);                  // a tracer's nose, American
  mat('green', '#3d6a38', .045, .55);                   // and Soviet
  mat('crack', '#060606', .02, 1);                      // a joint: the gap between two parts that meet
  mat('fde', '#6f5b3e', .06, .55, 0, .6, 4);            // the brown-tan of an M110, over aluminium and steel
  mat('fdePoly', '#6a5538', .045, .6, 0, 0, 1);         // and its plastics
  mat('scopeTan', '#85755f', .05, .5, 0, .4);
  mat('khaki', '#45413a', .06, .5, 0, .5);              // its rings
  mat('gold', '#a08034', .3, .4, .7, 0);                // a grenade's ogive, anodised

  mat('checker', '#4b301d', .045, .55, 0, 0, 6);        // walnut, chequered: fine lines cut across each other for the hand
  mat('checkerPoly', '#232527', .045, .5, 0, 0, 7);     // the same moulded in plastic, coarser
  mat('stockGreen', '#474e39', .045, .60, 0, .3);       // the moulded green of a British rifle's stock
  mat('leather', '#33221a', .045, .5, 0, 0, 1);
  mat('parkGreen', '#41453e', .09, .60, 0, .5, 4);      // the same phosphate a wartime pistol has: greyer, with green in it
  mat('checkerBrown', '#4a2f22', .05, .42, 0, 0, 6);    // its brown plastic grips, chequered
  mat('bakeliteDark', '#3f1b10', .05, .30, 0, 0, 5);    // a Makarov's grip
  mat('plumDark', '#3a1f16', .05, .36, 0, 0);           // the red-brown phenolic of a P38's
  mat('straw', '#5d5138', .30, .36, .5, 0);             // small steel parts tempered to the colour of straw
  mat('blue', '#27518f', .06, .4);                      // the stop screw of a laser box
  mat('tape', '#454a39', .05, .46, 0, 0, 3);            // cloth tape, olive, its plastic side out
  mat('stainless', '#8d908f', .52, .36, .85, 0);        // brushed stainless: a revolver's frame
  /* (Sparks) a plasma gun's (gun-plasma.ts). A glow of 2 is lit by its arc, 3 is as hot as its throat, 4 is its gauge (gl-guns.ts) */
  mat('ceramic', '#c4c1b6', .05, .40, 0, .1);           // fired alumina
  mat('winding', '#8f4c2a', .32, .34, .8, 0);           // copper wire in its lacquer
  mat('sleeve', '#24406d', .05, .42);                   // the shrunk sleeve on a can
  mat('cable', '#b0481f', .045, .5);                    // a power cable's
  mat('arcglass', '#46545f', .05, .16, 0, 0, 0, 2);     // clear silica
  mat('throat', '#3d3936', .34, .48, .6, 0, 0, 3);      // tungsten on steel, blued by heat
  mat('gauge', '#20262b', .05, .14, 0, 0, 0, 4);

  /* ---- a gun being made -------------------------------------------------------------------------------------------- */
  function gun(far        )      {
    const g = K.solid(far);
    g.outlets = []; g.lenses = [];
    /* `swap`: a gun finished otherwise throughout (an M110 is an AR in brown) */
    g.swap = null;
    g.is = (name        , f             ) => { const q = g.swap && g.swap[name] || name; if (M[q] == null) throw new Error('no finish ' + q); return g.mat(M[q], f); };
    /* an opening gas leaves by: at and dir as they are where it is being made */
    g.outlet = (kind        , at          , dir          , r        , mom        , smoke        , cone = 1) => {
      const l = hypot(dir[0], dir[1], dir[2]) || 1;
      g.outlets.push({ kind, at: g.place(at[0], at[1], at[2]), dir: g.faces(dir[0] / l, dir[1] / l, dir[2] / l), r, mom, smoke, cone });
    };
    /* a point something turns on, by name, kept as it is where it is being made (gun-mesh.ts places) */
    g.marks = {};
    g.mark = (name        , at          , extra      ) => { g.marks[name] = { at: g.place(at[0], at[1], at[2]), ...(extra || {}) }; };
    /* where a thing that clamps to it sits (gun-kit.ts): the middle of a rail's top, how far round the bore that rail lies (0 the
       top, on to the right), and what must be fixed there first where there is no rail */
    g.seats = {};
    g.seat = (name        , at          , roll        , on         ) => { g.seats[name] = { at: g.place(at[0], at[1], at[2]), roll, on }; };
    /* a lens, for the drawing to put the sight's picture on (pov-weapons.ts says what each kind is); and the glass itself, a
       shallow dome facing the way it looks (a red dot's window looks both ways). In his own hands the picture takes its place */
    g.lens = (x        , y        , z        , r        , kind        , extra      ) => {
      g.lenses.push({ kind, at: g.place(x, y, z), r, ...(extra || {}) });
      const dome = (s        ) => g.spin([[x + s * .05, r], [x + s * r * .062, r * .72, -1], [x + s * r * .1, r * .4, -1], [x + s * r * .115, 0]], { y, z, n: far ? 9 : 26, in: 0 });
      g.on('lens', () => g.is('glass', () => { if (kind !== 'scope') dome(1); if (kind !== 'objective') dome(-1); }));
    };
    /* only near the eye; only far off */
    g.near = (f            ) => { if (!far) f(); return g; };
    g.afar = (f            ) => { if (far) f(); return g; };
    return g;
  }

  /* ---- small things ------------------------------------------------------------------------------------------------- */
  /* a pin or a screw's head seen from the side: a short round bar across the gun at (x, z), standing `e` out of the
     surface at y0 and y1, its rim broken and its end a little dished */
  function pin(g     , x        , z        , y0        , y1        , r        , o      = {}) {
    const e = o.out != null ? o.out : .5, a = y0 - e, b = y1 + e, d = o.dish != null ? o.dish : .25, c = min(.45, r * .3);
    /* (its two ends are all that is seen of most pins: only those are rounded off) */
    const n = o.n || (g.far ? 7 : max(9, min(26, Math.round(5.4 * Math.sqrt(r) + 2))));
    g.lathe(g.far ? [[a, 0], [a, r, 0], [b, r, 0], [b, 0]] : abs(d) < .15 && r < 6 ? [[a, 0], [a, r - c, 0], [a + c, r, 0], [b - c, r, 0], [b, r - c, 0], [b, 0]] : [[a + d, 0], [a + d, r * .55, 0], [a, r * .74, 0], [a, r - c, 0], [a + c, r, 0], [b - c, r, 0], [b, r - c, 0], [b, r * .74, 0], [b - d, r * .55, 0], [b - d, 0]], { ax: 'y', y: x, z, in: 0, n });
  }
  /* a slotted or hexagon-socket screw on a face: at p, standing out along d */
  function screw(g     , p          , d          , r        , h        , o      = {}) {
    if (g.far && r < 4) return;
    g.frame(p, d, abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1], () => {
      if (o.slot) { g.spin([[0, r], [h, r, min(.5, h * .4)], [h, 0]], { n: max(8, Math.round(r * 3)) }); g.is('soot', () => g.box(h - .02, h + .03, -r * .85, r * .85, -.45, .45, 0, 'x-')); }
      else g.spin([[0, r], [h, r, min(.5, h * .4)], [h, r * .55], [h * .3, r * .5], [h * .3, 0]], { n: max(8, Math.round(r * 3)), mouth: h });
    });
  }
  /* a round knob's outline with n flutes or teeth cut in it */
  function knurled(r        , n        , deep        )             {
    const p             = []; for (let i = 0; i < n; i++) for (const [k, d] of [[.08, 0], [.42, 0], [.58, deep], [.92, deep]]) { const a = (i + k) / n * 2 * PI; p.push([cos(a) * (r - d), sin(a) * (r - d), 0]); } return p;
  }

  /* LETTERING, as it is rolled or cut into a receiver: each letter a few straight strokes on a grid 4 wide and 6 high. At p,
     on a face that looks along n with `up` its upright, h mm high, reading from the reader's left. */
  const LETTER      = {
    A: '00264 0,1232', B: '000636454 43303,334241300 0', C: '41301001051636 45', D: '000626444 1200 0', E: '40000646,0333', F: '000646,0333', G: '45361605011030 414323', H: '0006,4046,0343', I: '2026', J: '011030 4146', K: '0006,4602,1440', L: '060040', M: '000622 4640', N: '00064046', O: '10010516364541 3010', P: '0006364543 3202', Q: '10010516364541 3010,2140', R: '0006364543 3202,2240', S: '45361605041332 41301001', T: '2026,0646', U: '06011030 4146', V: '062046', W: '06102430 46', X: '0046,0640', Y: '062346,2320', Z: '06460040',
    0: '10010516364541 3010', 1: '152620', 2: '051636454400 40', 3: '05163645443313,334241301001', 4: '30360242', 5: '460603334241 301001', 6: '453616050110304142 3303', 7: '064610', 8: '13040516364544 331302011030414233', 9: '01103041453616 05041343', '-': '0343', '.': '2021', '/': '0046', Д: '0100404 1,0016364 0', П: '00064640', И: '06004640', О: '10010516364541 3010', А: '00264 0,1232', В: '000636454 43303,334241300 0', П_: ''
  };
  function text(g     , str        , p          , n          , up          , h        , o      = {}) {
    if (g.far) return;
    const k = h / 6, step = 5.4 * k, w = (o.w || .75) * k, len = str.length * step - 1.4 * k, lift = o.lift != null ? o.lift : .035, u0 = -(o.al != null ? o.al : 0) * len;
    g.frame(p, n, up, () => g.is(o.mat || 'mark', () => {
      for (let i = 0; i < str.length; i++) {
        const L = LETTER[str[i]]; if (!L) continue;
        for (const run of L.replace(/ /g, '').split(',')) for (let j = 0; j + 3 < run.length; j += 2) {
          const a = [+run[j] * k + u0 + i * step, +run[j + 1] * k], b = [+run[j + 2] * k + u0 + i * step, +run[j + 3] * k], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, du = (b[0] - a[0]) / l * w / 2, dv = (b[1] - a[1]) / l * w / 2;
          const V = (q          , s        , t        ) => g.vert(lift, -(q[0] + du * s - dv * t), q[1] + dv * s + du * t, 1, 0, 0, 0, 1);
          g.quad(V(a, -1, -1), V(b, 1, -1), V(b, 1, 1), V(a, -1, 1));
        }
      }
    }));
  }

  /* FORM: a solid between two edges traced off a side view: A its one edge (a grip's back, a stock's top), B the other, point
     for point, [x, z]; W its half width at each (or one number). What it is across is an oval (o.p: 2 round, 4 nearly square)
     (or a number for each x), or a box with its corners rounded (o.r), or `o.sec(l, w, t)`: an outline in (along from A to B, y). Shapes made for a
     hand are drawn this way, because a side view and a width is what there is to go by. `o.at`: the places along it (0 to 1)
     where it is drawn, and `o.dent(t)` how far in it lies there: ribs for the hand (see ribs). */
  function form(g     , A            , B            , W     , o      = {}) {
    const k = o.smooth != null ? (g.far ? min(1, o.smooth) : o.smooth) : g.far ? 1 : 3, a = k > 1 ? curve(A, k) : A, b = k > 1 ? curve(B, k) : B, n = a.length, m = A.length - 1, N = o.n || (g.far ? 10 : 24), c = g.far ? 1 : 4;
    const st        = [], on = !g.far && o.at, pick = (P            , t        ) => { const h = t * (n - 1), i = min(n - 2, Math.floor(h)), f = h - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
    for (let i = 0; i < (on ? on.length : n); i++) {
      const t = on ? on[i] : i / (n - 1), d = on && o.dent ? o.dent(t) : 0; let p = on ? pick(a, t) : a[i], q = on ? pick(b, t) : b[i]; const l0 = hypot(q[0] - p[0], q[1] - p[1]) || 1e-3;
      if (d) { const u = (q[0] - p[0]) / l0 * d, v = (q[1] - p[1]) / l0 * d; p = [p[0] + u, p[1] + v]; q = [q[0] - u, q[1] - v]; }
      const l = l0 - 2 * d, h = t * m, j = min(m - 1, Math.floor(h)), w = (typeof W === 'number' ? W : W[j] + (W[j + 1] - W[j]) * (h - j)) - d, e = o.r;
      const L = o.sec ? o.sec(l, w, t) : e != null ? [[0, -w, e, c], [l, -w, e, c], [l, w, e, c], [0, w, e, c]] : K.oval(0, l, w, typeof o.p === 'function' ? o.p((p[0] + q[0]) / 2) : o.p || 2.6, N, l / 2);
      st.push({ o: [p[0], o.y || 0, p[1]], u: [(q[0] - p[0]) / l, 0, (q[1] - p[1]) / l], v: [0, 1, 0], L });
    }
    g.loft(st, { c0: o.c0, c1: o.c1, in: o.in });
  }
  /* n grooves across a form from t0 to t1 of its length, `deep` in, each taking `w` of the way from one to the next */
  const ribs = (t0        , t1        , n        , deep        , w = .42) => {
    const p = (t1 - t0) / n, at           = []; for (let i = 0; i < 5; i++) at.push(t0 * i / 5);
    for (let i = 0; i < n; i++) for (const u of [0, .22, .78, 1]) at.push(t0 + (i + w * u) * p);
    for (let i = 0; i <= 4; i++) at.push(t1 + (1 - t1) * i / 4);
    return { at, dent: (t        ) => { const u = (t - t0) / p, f = (u - Math.floor(u)) / w; return u > 0 && u < n && f > .2 && f < .8 ? deep : 0; } };
  };
  /* an outline with its corners already rounded, as plain points: every outline of a pressing then has as many of them */
  const bake = (P            , far        ) => { const L = K.outline(P, far ? .5 : .12, 0); return L.u.map((u        , i        ) => [u, L.v[i], L.au[i] === L.bu[i] && L.av[i] === L.bv[i] ? -1 : 0]); };
  /* such an outline (in y and z) standing at x, cut off level at `top`: a row of them is a receiver whose top slopes away */
  const capped = (x        , L            , top = 1e9) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: L.map((p) => [p[0], min(p[1], top), p[2]]) });
  /* a value read off a list of [x, value], straight between its points */
  const lerp = (P            , x        )         => { let i = 1; while (i < P.length - 1 && x > P[i][0]) i++; const a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  /* A PANEL ON A ROUNDED SIDE, where the wood is chequered: it lies on a form whose top edge is T, bottom edge U and half width W
     (each a list of [x, value]), of roundness p, from x0 to x1 and from t0 to t1 of its height (-1 the bottom, 1 the top);
     `ends(t)`: how much further in it begins and ends at that height, so that it can come to a point. */
  function patch(g     , T            , U            , W            , P     , x0        , x1        , t0        , t1        , o      = {}) {
    const nx = o.nx || 8, nt = o.nt || 6, lift = o.lift != null ? o.lift : .14, id             = [];
    for (let i = 0; i <= nx; i++) { id.push([]); for (let j = 0; j <= nt; j++) {
      const t = t0 + (t1 - t0) * j / nt, e = o.ends ? o.ends(t) : 0, x = x0 + e + (x1 - x0 - 2 * e) * i / nx, a = lerp(T, x), b = lerp(U, x), h = (a - b) / 2, w = lerp(W, x), p = typeof P === 'function' ? P(x) : P, y = Math.pow(max(0, 1 - Math.pow(abs(t), p)), 1 / p);
      const ny = Math.pow(y, p - 1) / w, nz = Math.sign(t) * Math.pow(abs(t), p - 1) / h, l = hypot(ny, nz) || 1, rim = i === 0 || i === nx || j === 0 || j === nt ? -.02 : lift;
      id[i].push(g.vert(x, w * y + rim * ny / l, (a + b) / 2 + h * t + rim * nz / l, 0, ny / l, nz / l, 0, 1));
    } }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nt; j++) g.quad(id[i][j], id[i + 1][j], id[i + 1][j + 1], id[i][j + 1]);
  }
  /* a joint, or a fine groove, on a flat side at y: a dark line through the points [x, z] */
  function seam(g     , P            , y        , w = .5, m = 'crack') {
    if (g.far) return;
    const s = y > 0 ? 1 : -1;
    g.is(m, () => { for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l * w / 2, dz = (b[1] - a[1]) / l * w / 2, V = (q          , k        , e        ) => g.vert(q[0] - dz * k + dx * e, y + s * .03, q[1] + dx * k + dz * e, 0, s, 0, 0, 1);
      g.quad(V(a, -1, -1), V(b, -1, 1), V(b, 1, 1), V(a, 1, -1));
    } });
  }
  /* a trigger, or anything else that is a curved blade: its front edge f from the top down and its back b from the bottom up */
  function blade(g     , f            , b            , w        , bev = 1) {
    const q = (e            ) => curve(e, g.far ? 1 : 3).map((p          ) => [p[0], p[1], -1]); g.plate(q(f).concat(q(b)), -w, w, { b: bev });
  }
  /* the dark opening under a gun that its magazine goes up into, seen when the magazine is out: an outline in x and y */
  function mouth(g     , L            , z        ) { g.is('soot', () => g.open(.08, () => g.plate(L, z - .06, z + .4, { ax: 'z', b: 0, nohi: true, nowall: true }))); }
  /* A FLUTED BARREL from x0 to x1: n long hollows milled along it to save weight and shed heat, each running out at its ends.
     w: half of what each takes up of the way from one to the next; turn: where the first lies, round from the top. */
  function fluted(g     , x0        , x1        , r0        , r1        , n        , deep        , o      = {}) {
    if (g.far) { g.spin([[x0, r0], [x1, r1]], { n: 10 }); return; }
    const w = o.w || .3, turn = o.turn || 0, run = o.run || r0 * 1.5, st        = [];
    for (const [x, d] of [[x0, 0], [x0 + run * .08, .42], [x0 + run * .3, .76], [x0 + run, 1], [x1 - run, 1], [x1 - run * .3, .76], [x1 - run * .08, .42], [x1, 0]]) {
      const r = r0 + (r1 - r0) * (x - x0) / (x1 - x0), L             = [], q = w * (.35 + .65 * Math.sqrt(d));
      for (let i = 0; i < n; i++) for (const [u, k] of [[-q, 0], [-q * .55, .68], [0, 1], [q * .55, .68], [q, 0], [.5, 0]]) { const a = turn + (i + u) / n * 2 * PI, rr = r - deep * d * k; L.push([rr * sin(a), rr * cos(a), k || u === .5 ? -1 : 0]); }
      st.push({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L });
    }
    g.loft(st);
  }
  /* a hole in a face, seen into: a broken rim and the dark inside it. At p, the face looking along d */
  function hole(g     , p          , d          , r        , o      = {}) {
    if (g.far && r < 2.5) return;
    g.frame(p, d, abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1], () => {
      g.spin([[.02, r * 1.28], [.14, r * 1.24], [.14, r * 1.02], [.05, r]], { n: g.far ? 7 : 14 });
      g.is(o.mat || 'crack', () => g.open(o.open != null ? o.open : .12, () => g.spin([[.1, r * 1.03], [.1, 0]], { n: g.far ? 7 : 14 })));
    });
  }
  /* a round post standing at (x, y) from z up or down to a tube of radius R that lies along the bore, its end cut to the tube's
     own curve so the two meet all the way round */
  function boss(g     , x        , y        , z        , r        , R        , n = 24) {
    const m = g.far ? 8 : n, V             = [];
    for (let i = 0; i < m; i++) { const a = i / m * 2 * PI, c = cos(a), s = sin(a), Y = y + r * s, h = Math.sqrt(max(0, R * R - Y * Y)) - .5; V.push([g.vert(x + r * c, Y, z, c, s, 0), g.vert(x + r * c, Y, z < 0 ? -h : h, c, s, 0)]); }
    for (let i = 0; i < m; i++) { const p = V[i], q = V[(i + 1) % m]; g.quad(p[0], q[0], q[1], p[1]); }
  }
  /* a tube with its mouth cut to any shape: `end` says how far along it reaches at each angle round it (0 up, + right) */
  function cutTube(g     , x        , end                       , r        , t        , o      = {}) {
    const n = g.far ? 12 : 32, V        = [];
    for (let i = 0; i <= n; i++) {
      const a = i / n * 2 * PI, s = sin(a), c = cos(a), e = end(a), ri = r - t, d = .5, f = (end(a + .02) - end(a - .02)) / .04 / r, l = hypot(1, f), nx = 1 / l, nt = -f / l;
      const N = (k        ) => [nx, s * k * .6 + c * nt, c * k * .6 - s * nt];
      V.push({ s, c, e, o0: [x, r * s, r * c], o1: [e - d, r * s, r * c], f0: [e, (r - d) * s, (r - d) * c], f1: [e, (ri + d * .6) * s, (ri + d * .6) * c], i1: [e - d * .6, ri * s, ri * c], i0: [x + 1, ri * s, ri * c], nf: [nx, c * nt, -s * nt], N });
    }
    for (let i = 0; i < n; i++) {
      const p = V[i], q = V[i + 1], v = (w          , m          , e = 0, op = 1) => g.vert(w[0], w[1], w[2], m[0], m[1], m[2], e, op), O = (k     ) => [0, k.s, k.c], I = (k     ) => [0, -k.s, -k.c];
      g.quad(v(p.o0, O(p)), v(p.o1, O(p)), v(q.o1, O(q)), v(q.o0, O(q)));
      g.quad(v(p.o1, O(p), 1), v(p.f0, p.nf, 1), v(q.f0, q.nf, 1), v(q.o1, O(q), 1));
      g.quad(v(p.f0, p.nf), v(p.f1, p.nf), v(q.f1, q.nf), v(q.f0, q.nf));
      g.is('soot', () => { g.quad(v(p.f1, p.nf, 0, .8), v(p.i1, I(p), 0, .7), v(q.i1, I(q), 0, .7), v(q.f1, q.nf, 0, .8)); g.quad(v(p.i1, I(p), 0, .7), v(p.i0, I(p), 0, .12), v(q.i0, I(q), 0, .12), v(q.i1, I(q), 0, .7)); });
    }
  }

  /* ---- the Picatinny rail (MIL-STD-1913) ------------------------------------------------------------------------------
     Slots 5.23 mm wide and 3 mm deep, every 10.01 mm; 21.2 mm across its widest, its flanks at 45 degrees to a top 15.7
     wide. Laid along x from x0 to x1 with its top at z; `a`: rolled round the bore by that much (a hand guard's sides). */
  function rail(g     , x0        , x1        , z        , o      = {}) {
    const low = o.low != null ? o.low : z - 6, W = 10.6, T = 7.83, pitch = 10.007, cut = 5.23;
    const body = () => {
      g.plate([[W, z - 3], [7.7, z - 5.9], [7.7, low], [-7.7, low], [-7.7, z - 5.9], [-W, z - 3]], x0, x1, { ax: 'x', b: .3 });
      const n = max(1, Math.round((x1 - x0 + cut) / pitch)), first = x0 + ((x1 - x0) - (n * pitch - cut)) / 2;
      const tooth = [[W, z - 3.01, 0], [W, z - 2.77, 0], [T, z], [-T, z], [-W, z - 2.77, 0], [-W, z - 3.01, 0]];
      if (g.far > 1) { g.plate(tooth, x0, x1, { ax: 'x' }); return; }
      for (let i = 0; i < n; i++) {
        /* the end teeth run out to the rail's ends */
        const a = i ? first + i * pitch : x0, b = i < n - 1 ? first + i * pitch + pitch - cut : x1;
        if (b - a > .8) g.plate(tooth, a, b, { ax: 'x', b: .35 });
      }
    };
    if (o.a) g.round(0, 0, o.a, body); else body();
  }

  /* A BIPOD'S TWO LEGS, made folded: each hangs from its own pin at (x, out to its side, z) and lies along the barrel, `dir` 1
     forward or -1 back. The drawing turns each about its pin to stand on the ground (actions.ts place). What they hang from is
     made by the gun that has them. leg: its outline, [how far along, radius] */
  function legs(g     , x        , y        , z        , dir        , leg            , o      = {}) {
    { const v = [dir, 0, o.dip || 0], n = hypot(v[0], v[2]); g.mark('legs', [x, y, z], { dir: [v[0] / n, 0, v[2] / n], l: o.l || leg[leg.length - 1][0], splay: o.splay || .38 }); }
    for (const sd of [1, -1]) g.on(sd > 0 ? 'bipodR' : 'bipodL', () => g.frame([x, y * sd, z], [dir, o.toe ? -o.toe * sd * .01 : 0, o.dip || 0], [0, 0, 1], () => {
      g.is(o.mat || 'park', () => g.lathe(leg, { n: g.far ? 7 : 16 })); if (o.more) o.more(sd);
      g.is('oiled', () => g.lathe([[-5.4, 0], [-5.4, o.eye || 6, .6], [5.4, o.eye || 6, .6], [5.4, 0]], { ax: 'y', y: 0, z: 0, n: g.far ? 6 : 14 }));
    }));
  }
  /* the one most rifles carry (a Harris): a block under the fore-end, two legs in two stages with a spring along each */
  function harris(g     , x        , z        , o      = {}) {
    g.is('park');
    g.plate([[-13, z], [13, z], [13, z - 5, 1], [19, z - 9, 2], [19, z - 17, 3], [-19, z - 17, 3], [-19, z - 9, 2], [-13, z - 5, 1]], x - 22, x + 20, { ax: 'x', b: 1 });
    g.both(() => g.plate([[x - 24, z - 6, 3], [x + 14, z - 6, 3], [x + 16, z - 20, 6], [x - 14, z - 20, 6]], 17, 22, { b: 1 }));
    g.lathe([[z - 24, 0], [z - 24, 8, 1], [z - 17, 8], [z - 17, 0]], { ax: 'z', y: x - 6, n: g.far ? 7 : 16 });
    legs(g, x, 26, z - 13, 1, [[-6, 0], [-6, 6.6, 1], [4, 6.6, .4], [5, 7.6, .4], [118, 7.6, .4], [119, 9, .5], [131, 9, .5], [132, 6, .4], [178, 6], [178, 0]], { eye: 6.4, more: () => {
      g.is('rubber', () => g.lathe([[176, 0], [176, 7.4, .6], [186, 8.4, 1], [198, 9.4, 1.4], [201, 8, 1.4], [201, 0]], { n: g.far ? 7 : 16 }));
      g.near(() => { g.box(120, 130, -3.6, 3.6, 7.6, 12.4, .8, 'z-'); g.is('steel', () => { for (let i = 0; i < 22; i++) g.spin([[8 + i * 3.6, 1.6], [9.2 + i * 3.6, 2.5], [10.4 + i * 3.6, 1.6]], { y: 0, z: 10.6, n: 8 }); g.lathe([[84, 0], [84, .9], [122, .9], [122, 0]], { z: 10.6, n: 6 }); }); });
    } });
  }

  /* ---- muzzles ---------------------------------------------------------------------------------------------------------
     x: where the device begins; each returns where it ends. `rb` the bore's radius. */
  /* a bore to look down: a dark tube back from a face at x */
  function bore(g     , x        , rb        , deep = 40) { g.is('soot', () => g.spin([[x, rb], [x - deep * .25, rb], [x - deep, rb], [x - deep, 0]], { n: g.far ? 6 : 14 })); }
  /* A RIFLED BORE wide enough to look down: n grooves `deep` in its wall, turning `turn` radians for each metre as they go back
     from its mouth at x; `len` of it is drawn, and it darkens as the light from its mouth falls off */
  function rifled(g     , x        , r        , n        , deep        , len        , turn        ) {
    const N = g.far ? 2 : 12, m = g.far ? 12 : n, V             = [];
    for (let i = 0; i <= N; i++) {
      const d = len * Math.pow(i / N, 1.5), row           = [], q = max(.05, r * r / (r * r + d * d));
      for (let j = 0; j < m; j++) for (const [k, e] of [[0, 0], [.5, 0], [.5, 1], [1, 1]]) { const a = (j + k) / m * 2 * PI + turn * d / 1000, R = r + (g.far ? 0 : deep * e), s = sin(a), c = cos(a); row.push(g.vert(x - d, R * s, R * c, 0, -s, -c, 0, q * (e ? .7 : 1))); }
      V.push(row);
    }
    const w = m * 4; for (let i = 0; i < N; i++) for (let j = 0; j < w; j++) g.quad(V[i][j], V[i + 1][j], V[i + 1][(j + 1) % w], V[i][(j + 1) % w]);
  }
  /* its outline, for the face it opens in */
  const lands = (r        , n        , deep        ) => { const L             = []; for (let j = 0; j < n; j++) for (const [k, e] of [[0, 0], [.5, 0], [.5, 1], [1, 1]]) { const a = (j + k) / n * 2 * PI; L.push([(r + deep * e) * sin(a), (r + deep * e) * cos(a), 0]); } return L; };
  /* the end of a plain barrel: a turned face, dished to keep a knock off the bore's edge */
  function crown(g     , x0        , x1        , r        , rb        , o      = {}) {
    g.spin([[x0, r], [x1, r, o.round || 1.1], [x1, r * .74, .4], [x1 - 1.1, r * .60, .3], [x1 - 1.1, rb + .35, .25], [x1 - 1.5, rb]]);
    bore(g, x1 - 1.5, rb); g.outlet('muzzle', [x1, 0, 0], [1, 0, 0], rb, 1, 1);
    return x1;
  }

  /* THE BIRD CAGE (the M16A2's, on every AR here). 44.5 mm long and 22 mm across; five slots on its top and sides and none
     underneath, so that it does not blow dust up at a man lying down and holds the muzzle down a little. The gas spreads in
     the space inside, and what does not go on forward finds the slots. */
  function cage(g     , x        , rb        , o      = {}) {
    const L = o.L || 44.5, R = o.r || 11, t = o.t || 3.4, a = x + 20.5, b = x + L, sl = o.len || 19, sw = o.w || 3.9, mid = a + (b - 3.6 - a) / 2;
    g.spin([[x - 2.4, 8.5], [x - 2.4, 10, .4], [x - .3, 10.4, .4], [x, 9.2, .2], [x + .4, R, .8], [x + 7.6, R, .8], [x + 8.6, R - 1.3, .3], [x + 10, R - 1.3, .3], [x + 11, R, .6], [x + 14.6, R, .6], [x + 15.6, R - 1.2, .3], [x + 16.8, R - 1.2, .3], [x + 17.8, R, .5], [a, R]]);
    /* the flats a spanner takes */
    g.near(() => { for (const s of [0, 1]) g.round(0, 0, PI / 2 + s * PI, () => g.plate(rect(x + 1.2, -4.6, x + 7, 4.6, .4), R - .6, R + .12, { ax: 'z', nolo: true, b: .3 })); });
    const at = o.at || [0, .87, -.87, 1.6, -1.6];
    g.skin(g.circle(0, 0, R), a, b, t, at.map((w        ) => ({ a: w, x: mid, at: slot(sw, sl) })), { no0: true, b1: 1.6, in: .3, im: M.soot });
    /* the barrel's own end, down inside it */
    g.is('soot', () => g.spin([[a + 1.5, R - t], [a + 1.5, rb + .6, .3], [a + .9, rb]], { n: g.far ? 8 : 20 }));
    bore(g, a + .9, rb);
    g.outlet('muzzle', [b, 0, 0], [1, 0, 0], R - t, .93, .80, 1.1);
    for (const w of at) g.outlet('muzzle', [mid + 3, R * sin(w), R * cos(w)], [cos(1.05), sin(1.05) * sin(w), sin(1.05) * cos(w)], Math.sqrt(sw * sl / PI), w ? abs(w) > 1.3 ? .012 : .014 : .014, w ? abs(w) > 1.3 ? .035 : .04 : .05, .8);
    return b;
  }

  /* OPEN PRONGS OR LONG SLOTS (an M240's, a G3's, an SVD's, a PKM's): the bore opens into a widening tube cut through by
     long slots, closed by a ring at the front or not. r0, r1 its radius behind and in front; n slots from `turn` round. */
  function prong(g     , x        , L        , rb        , o     ) {
    const r0 = o.r0, r1 = o.r1 || r0, t = o.t || 2.6, a = x + (o.neck || 12), b = x + L, n = o.n || 5, w = o.w || 3.6, open = !!o.open, sl = o.len || b - a - (open ? 3 : 9), mid = open ? b - sl / 2 + 1 : b - (o.ring || 5) - sl / 2, at           = o.at || [];
    if (!o.at) for (let i = 0; i < n; i++) at.push((o.turn || 0) + i / n * 2 * PI);
    g.spin(o.collar ? o.collar(x, a, r0) : [[x, 8.2], [x, r0 + (o.lip || 0), .8], [a - 3, r0 + (o.lip || 0), .8], [a - 2, r0, .3], [a, r0]]);
    if (!open) g.skin(g.circle(0, 0, r1), a, b, t, at.map((q) => ({ a: q, x: mid, at: slot(w, sl) })), { k0: r0 / r1, k1: 1, no0: true, b1: .8, in: .32, im: M.soot });
    else {
      /* prongs: each a strip of the tube's wall between two slots, its end rounded off */
      const m = at.length, step = 2 * PI / m;
      g.skin(g.circle(0, 0, r1), a, b - sl, t, [], { k0: r0 / r1, k1: (r0 + (r1 - r0) * (b - sl - a) / (b - a)) / r1, no0: true, no1: true, in: .36, im: M.soot });
      for (let i = 0; i < m; i++) {
        const half = step / 2 - w / 2 / r1, c = at[i] + step / 2, k = g.far ? 2 : 5, st        = [], N = g.far ? 3 : 8;
        for (let j = 0; j <= N; j++) {
          const f = j / N, xx = b - sl + sl * f, r = r0 + (r1 - r0) * (xx - a) / (b - a), e = max(0, (xx - (b - 3)) / 3), h = half * (1 - .35 * e * e), out             = [], inn             = [];
          for (let q = 0; q <= k; q++) { const u = c - h + 2 * h * q / k; out.push([r * sin(u), r * cos(u), q === 0 || q === k ? .3 : 0]); inn.unshift([(r - t) * sin(u), (r - t) * cos(u), 0]); }
          st.push({ o: [xx, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: out.concat(inn) });
        }
        g.loft(st, { c1: .7 });
      }
    }
    g.is('soot', () => g.spin([[a + 1.5, r0 - t + .05], [a + 1.5, rb + .8, .3], [a + .8, rb]], { n: g.far ? 8 : 20 }));
    bore(g, a + .8, rb);
    g.outlet('muzzle', [b, 0, 0], [1, 0, 0], r1 - t, .90, .78, 1.15);
    for (const q of at) g.outlet('muzzle', [mid + 2, r1 * sin(q), r1 * cos(q)], [cos(.8), sin(.8) * sin(q), sin(.8) * cos(q)], Math.sqrt(w * sl / PI), .10 / at.length, .22 / at.length, .8);
    return b;
  }

  /* A SUPPRESSOR. A tube with its end caps, the hole in the front one hardly bigger than the bullet: the gas is held back
     behind the baffles and comes out of that hole after the round has gone, slowly and for longer. */
  function can(g     , x        , L        , R        , rb        , o      = {}) {
    const b = x + L, hole = o.hole || rb + 1.3;
    g.spin([[x, 9], [x, R - 3, 1], [x + 3, R - 1.2, .6], [x + 14, R - 1.2, .3], [x + 15, R, .5], [b - 17, R, .4], [b - 16.2, R - .7, .2], [b - 15, R - .7, .2], [b - 14.2, R, .4], [b, R, 1.8], [b, R * .62, .5], [b - 1.6, R * .5, .4], [b - 1.6, hole, .5], [b - 9, hole]], { a: hole, mouth: b });
    /* the lugs a spanner takes in the front cap, and the mount's latch behind */
    g.near(() => {
      for (let i = 0; i < 4; i++) g.round(0, 0, i * PI / 2 + PI / 4, () => g.is('soot', () => g.box(b - .7, b + .02, -2.2, 2.2, R * .66, R * .88, 0, 'x-')));
      for (let i = 0; i < 12; i++) g.round(0, 0, i * PI / 6, () => g.box(x + 3.4, x + 13.6, -1.6, 1.6, R - 1.6, R - .2, .5, 'z-'));
    });
    if (o.latch) g.round(0, 0, PI, () => { g.box(x - 4, x + 9, -5, 5, R - 2.4, R + 1.6, 1, 'z-'); g.is('steel', () => g.box(x - 5, x - 1, -3.5, 3.5, R - 1, R + .8, .6)); });
    bore(g, b - 9, hole, 20);
    g.outlet('muzzle', [b, 0, 0], [1, 0, 0], hole, .16, .75, 1.25);
    return b;
  }

  /* THE AKM'S SLANT: a tube with its mouth cut away at the top on one side and left long below on the other, so that the gas
     is thrown up and to the right and pushes the muzzle down and to the left. `roll`: how far round to the right it faces. */
  function slant(g     , x        , rb        , o      = {}) {
    const r = o.r || 8.4, t = 1.7, roll = .42, up = o.short || 15, low = o.long || 30, b = x + low;
    g.spin([[x - 1.4, 7.2], [x - 1.4, 8.6, .5], [x + 2.4, 8.6, .5], [x + 2.8, r - .8, .2], [x + 3.6, r - .8, .2], [x + 4, r, .3], [x + 6, r]]);
    cutTube(g, x + 6, (a) => { const z = cos(a - roll), f = max(0, min(1, (.92 - z) / 1.55)); return x + up + (low - up) * f * f * (3 - 2 * f) * (z < -.8 ? 1 - (-.8 - z) * .25 : 1); }, r, t);
    g.is('soot', () => g.spin([[x + 7.6, r - t], [x + 7.6, rb + .7, .3], [x + 7, rb]], { n: g.far ? 8 : 18 }));
    bore(g, x + 7, rb);
    g.outlet('muzzle', [b - 4, r * .3 * sin(roll), r * .3 * cos(roll)], [cos(.16), sin(.16) * sin(roll), sin(.16) * cos(roll)], r - t, .85, .8, 1.1);
    g.outlet('muzzle', [x + up + 3, r * .8 * sin(roll), r * .8 * cos(roll)], [cos(.75), sin(.75) * sin(roll), sin(.75) * cos(roll)], 5, .15, .2, .9);
    return b;
  }
  /* THE AK-74'S BRAKE. A long chamber behind; three small holes let some of the gas out of the top and the right of it, which
     holds the muzzle down and left; and near the front a tall window clean through both sides, just behind a flat plate that
     the rest of the gas strikes: it pulls the rifle forward. The bullet goes on through a short nozzle. (82 mm in all.) */
  function brake74(g     , x        , rb        , o      = {}) {
    const R = o.r || 12.8, t = 2.6, w0 = x + 57, w1 = x + 64.6, h = o.h || 13.6, b = x + 82, by = R * cos(Math.asin(h / 2 / R));
    g.spin([[x - 1, 7], [x - 1, R - 1.6, .8], [x + 1.4, R, .5], [x + 7, R, .3], [x + 7.6, R - .8, .3], [x + 9.4, R - .8, .3], [x + 10, R, .3], [x + 14, R]]);
    const holes = [[.0, x + 31], [.95, x + 31], [PI / 2, x + 31]];
    g.skin(g.circle(0, 0, R), x + 14, x + 72, t, [1, -1].map((s) => ({ a: s * PI / 2, x: (w0 + w1) / 2, at: pad(h, w1 - w0, 1) })).concat(holes.map(([a, xx]) => ({ a, x: xx, at: g.circle(0, 0, 2.3, g.far ? 5 : 12) }))       ), { no0: true, b1: 2.2, in: .16, im: M.soot });
    /* behind the window, the wall the bullet leaves the chamber by; before it the plate */
    g.is('soot', () => g.open(.4, () => g.plate(g.circle(0, 0, R - t + .1), w0 - 3, w0 - .4, { ax: 'x', holes: [g.circle(0, 0, rb + 1.6)], nowall: true, b: .3 })));
    g.plate(g.circle(0, 0, R - t + .1), w1 + .4, x + 72, { ax: 'x', holes: [g.circle(0, 0, rb + 1.6)], nowall: true, b: .3 });
    g.both(() => hole(g, [x + 68.4, R + .01, 0], [0, 1, 0], 2.4));
    g.spin([[x + 71, R - 2.6], [x + 73.4, R - 3.2, .5], [x + 75, 9.2, .4], [x + 75, 8.2, .3], [b, 8.2, .9], [b, rb + 2.4, .4], [b - 1.6, rb + 1.5]]);
    bore(g, b - 1.6, rb + 1.5, 9);
    g.outlet('muzzle', [b, 0, 0], [1, 0, 0], rb + 1.5, .34, .34, 1);
    for (const s of [1, -1]) g.outlet('muzzle', [(w0 + w1) / 2, s * by, 0], [cos(1.72), s * sin(1.72), 0], Math.sqrt(h * (w1 - w0) / PI), .27, .27, .9);
    for (const [a, xx] of holes) g.outlet('muzzle', [xx, R * sin(a), R * cos(a)], [cos(.9), sin(.9) * sin(a), sin(.9) * cos(a)], 2.3, .023, .04, .7);
    return b;
  }

  /* A CHAMBERED BRAKE on a precision or a heavy rifle: the bullet passes through a row of walls, the gas behind it meets
     each wall and is turned out of the side, a little backwards, and pulls the rifle forward as it goes. `c` chambers, each
     [from, to] along it; the body `sec` (its section), the ports on both sides, h high. */
  function brake(g     , x        , L        , rb        , o     ) {
    const b = x + L, sec = o.sec, t = o.t || 3, h = o.h, y = o.y, C = o.c, n = C.length, hole = rb + (o.gap || 1.4), back = o.back != null ? o.back : .28;
    const wins        = []; for (const [p, q] of C) for (const s of [1, -1]) wins.push({ y: s * y, z: 0, x: x + (p + q) / 2, at: pad(h, q - p, o.rr != null ? o.rr : min(3, (q - p) * .45)) });
    for (const [p, q, w] of o.top || []) wins.push({ y: 0, z: 1e3, x: x + (p + q) / 2, at: pad(w, q - p, min(w, q - p) * .49) });
    g.skin(sec, x, b, t, wins, { b0: 1, b1: o.b1 != null ? o.b1 : 1.2, in: .2, im: M.soot });
    /* the walls between, each with the bullet's hole through it, and the last one the front */
    const inner = o.wall, walls = [[C[0][0] - 6, C[0][0]]]; for (let i = 1; i < n; i++) walls.push([C[i - 1][1], C[i][0]]); walls.push([C[n - 1][1], L - .2]);
    walls.forEach(([p, q], i) => { if (q - p < .6) return; g.open(.5, () => g.plate(inner, x + p, x + q, { ax: 'x', holes: [g.circle(0, 0, i ? hole : rb)], b: .3, deep: .25, nowall: true })); });
    bore(g, x + C[0][0] - 6, rb);
    g.outlet('muzzle', [b, 0, 0], [1, 0, 0], hole, .32, .30);
    C.forEach(([p, q]          , i        ) => { const share = (n === 1 ? [1] : n === 2 ? [.62, .38] : [.52, .30, .18])[i] || .1; for (const s of [1, -1]) g.outlet('muzzle', [x + (p + q) / 2, s * y, 0], [-sin(back), s * cos(back), 0], Math.sqrt(h * (q - p) / PI), .34 * share, .35 * share, .9); });
    return b;
  }

  /* ---- cartridges -----------------------------------------------------------------------------------------------------
     [case length, head radius, shoulder's radius, neck radius, where the shoulder begins, where the neck begins, bullet
     radius, whole length, rim radius (0: rimless, cut in)], mm, as the standard drawings give them (C.I.P., SAAMI) */
  const ROUND      = {
    '5.56': [44.7, 4.78, 4.5, 3.2, 36.5, 39.6, 2.85, 57.4, 0], '.300': [34.7, 4.78, 4.6, 4.2, 27.6, 28.5, 3.91, 56, 0], '7.62': [51.2, 5.97, 5.77, 4.37, 39.6, 43.5, 3.91, 71.1, 0],
    '7.62x39': [38.7, 5.67, 5.04, 4.3, 30.5, 33, 3.95, 56, 0], '5.45': [39.8, 5.0, 4.65, 3.15, 32, 35, 2.8, 57, 0], '7.62x54': [53.7, 6.2, 5.8, 4.26, 39.4, 44, 3.95, 77.2, 7.2],
    '.338': [69.2, 7.46, 6.9, 4.75, 54, 59.5, 4.29, 93.5, 0], '12.7': [99.3, 10.2, 9.1, 7.1, 76, 84, 6.49, 138.4, 0],
    '9': [19.15, 4.96, 4.85, 4.82, 15, 17, 4.51, 29.69, 0], '.40': [21.6, 5.39, 5.38, 5.37, 17, 19, 5.08, 28.8, 0], '.45': [22.8, 6.05, 6.0, 5.98, 18, 20, 5.73, 32.4, 0], '7.62x25': [25.1, 4.97, 4.7, 4.2, 18.3, 20.3, 3.9, 34.7, 0],
    '9x18': [18.1, 4.97, 4.95, 4.95, 14, 16, 4.6, 25, 0], '.38': [29.3, 4.8, 4.8, 4.8, 24, 26, 4.54, 39.4, 5.5], '.357': [32.6, 4.8, 4.8, 4.8, 28, 30, 4.54, 40.4, 5.5], '.455': [19.6, 6.1, 6.05, 6.05, 15, 17, 5.77, 31, 6.8], '.22': [15.6, 2.87, 2.85, 2.85, 12, 13, 2.83, 25.4, 3.5]
  };
  /* a round lying along x with its base at x, about (y, z); `spent`: the case alone, its mouth open */
  function cartridge(g     , kind        , x        , y        , z        , o      = {}) {
    const [Lc, rh, rs, rn, xs, xn, rb, L, rim] = ROUND[kind], n = o.n || (g.far ? 6 : 12), blunt = L - Lc < 14;
    g.is(o.case || 'brass', () => g.lathe(rim ? [[x, 0], [x, rim, .3], [x + 1.4, rim, .3], [x + 1.5, rh], [x + xs, rs], [x + xn, rn], [x + Lc, rn]].concat(o.spent ? [[x + Lc, rn - .4], [x + 6, rh - .8], [x + 6, 0]] : [[x + Lc, 0]])
      : (g.far ? [[x, 0], [x, rh, 0]] : [[x, 0], [x, rh - .25, 0], [x + .25, rh, 0], [x + 1.2, rh, 0], [x + 1.6, rh - .8, 0], [x + 2.7, rh - .8, 0], [x + 3.3, rh, 0]]).concat([[x + xs, rs, 0], [x + xn, rn, 0], [x + Lc, rn, 0]], o.spent ? [[x + Lc, rn - .4], [x + 6, rh - .8], [x + 6, 0]] : [[x + Lc, 0]]), { y, z, n }));
    if (o.spent) return;
    const nose = L - Lc, p             = [[x + Lc - .5, rb]];
    if (blunt) for (let i = 0; i <= 4; i++) { const a = i / 4 * PI / 2, s = min(nose * .8, rb * 1.7); p.push([x + L - s + s * sin(a), rb * cos(a), i ? -1 : 0]); }
    else { p.push([x + Lc + nose * .3, rb, -1], [x + Lc + nose * .55, rb * .88, -1], [x + Lc + nose * .78, rb * .6, -1], [x + L - .6, rb * .26, 0], [x + L, 0]); }
    g.is(o.bullet || 'copper', () => g.spin(p, { y, z, n }));
  }

  /* A LONG GUN'S MAGAZINE, ITS MOUTH: what is seen of it when it is out of the gun, and down through the port when it is in.
     Thin walls up from the shell's top at z0, the two sides bent in over the case to hold the round down (the lips), cut away
     in front for the bullet to leave by; the first round under them, the second beside and below it, and the plate that
     pushes them up (`follower`), which is all there is to see once they are gone. The first round lies at (y, z) from x;
     the lips reach half way up it, which leaves the bolt its way over the top. */
  function lips(g     , o     ) {
    if (g.far) return;
    const r = ROUND[o.round][1], t = o.t || 1.1, { x0, x1, w, z0 } = o, y = o.y || 0, z = o.z, top = z + r * .62, l = x1 - x0, xb = x0 + l * (o.reach || .56), low = top - r * 1.5, gap = Math.max(1.6, (y ? r * .72 + y : r * .8));
    g.on('mag', () => {
      g.is(o.mat);
      g.both(() => {
        g.plate([[x0, z0 - 3], [x1, z0 - 3], [x1, low, 2], [xb + r * 1.6, low, 3], [xb, top - 2.4, 1], [x0 + 3, top - 2.4, 1], [x0 + 1.4, low, 1], [x0, low, 1]], w - t, w, { b: .3 });
        g.plate([[w - t, top - 3], [w, top - 3], [w, top - 1.6, 1.4], [gap + .8, top + .5, .5], [gap, top + .1, .3], [gap + .4, top - .7], [w - t, top - 2.4, .8]], x0 + 3, xb, { ax: 'x', b: .3 });
      });
      g.plate([[-w, z0 - 3], [w, z0 - 3], [w, low, 1], [-w, low, 1]], x0, x0 + t, { ax: 'x', b: .3 }); g.plate([[-w, z0 - 3], [w, z0 - 3], [w, low, 1], [-w, low, 1]], x1 - t, x1, { ax: 'x', b: .3 });
      g.is('soot', () => g.open(.1, () => g.plate(rect(x0 + .4, -w + .4, x1 - .4, w - .4), z0, z0 + .25, { ax: 'z', b: 0, nolo: true, nowall: true })));
    });
    const a = o.x != null ? o.x : x0 + 2, q = y || w - t - r, dz = 2 * Math.sqrt(max(4, r * r - q * q));
    g.on('top', () => cartridge(g, o.round, a, y, z, { case: o.case }), 0); g.on('top', () => cartridge(g, o.round, a, -q, z - dz, { case: o.case }), 1);
    g.on('follower', () => { g.is(o.fol || 'blued'); g.plate(rect(x0 + 2.4, -(w - t - .5), x1 - 2.4, w - t - .5, 2), top - r * 1.5, top - r * 1.1, { ax: 'z', b: .4 }); g.rod(x0 + 4, xb + r, r * .55, { y: y ? 1.6 : 0, z: top - r * 1.05, n: 12 }); });
  }

  /* ---- the magazine: a row of outlines down a curve ----------------------------------------------------------------------
     `path`: points [x, z, lean] down its middle (lean: how far it has turned forward, radians), `L(i, t)`: its outline there,
     in its own front (u) and side (v). */
  function magazine(g     , path            , L                                      , o      = {}) {
    const n = path.length - 1;
    g.loft(path.map(([x, z, a], i) => ({ o: [x, 0, z], u: [cos(a), 0, sin(a)], v: [0, 1, 0], L: L(i / n, i) })), { c0: o.c0 != null ? o.c0 : .4, c1: o.c1 != null ? o.c1 : .6 });
  }
  /* points down an arc: from (x, z), leaning a0 at the top, `len` long and turning by `turn` in all, in n pieces */
  function arc(x        , z        , a0        , len        , turn        , n        , straight = 0)             {
    const p = [[x, z, a0]]; let a = a0; const m = straight ? 1 : 0;
    if (straight) { x += sin(a) * straight; z -= cos(a) * straight; p.push([x, z, a]); }
    for (let i = 0; i < n; i++) { const s = (len - straight) / n; a += turn / n / 2; x += sin(a) * s; z -= cos(a) * s; a += turn / n / 2; p.push([x, z, a]); }
    return m ? p : p;
  }

  /* ---- sights --------------------------------------------------------------------------------------------------------- */
  /* THE RED DOT, an Aimpoint CompM2 (the M68 CCO) on its mount: a tube 38 mm across about the sight line, its battery in a
     smaller tube along the top right, the dot's switch behind it, the caps of its two adjusters, and a one-piece ring on a
     block with its cross-bolt. x: its rear end; s: the sight line's height over the bore; base: the rail's top. */
  function redDot(g     , x        , L        , s        , base        , o      = {}) {
    const b = x + L, R = 19.5;
    g.on('optic', () => {
      g.is('anod');
      g.lathe([[x, R - 3.9], [x, R - .6, .8], [x + 3, R, .4], [x + 15, R, .5], [x + 17, R - 1.8, .6], [x + 44, R - 1.8, .8], [x + 47, R, .8], [x + 74, R, .8], [x + 77, R - 1.4, .8], [b - 28, R - 1.4, .8], [b - 25, R + .4, .8], [b - 1.5, R + .4, .4], [b, R - 1, .4], [b, R - 3.9], [b - 9, R - 3.9], [b - 9, R - 4.4], [x + 9, R - 4.4], [x + 9, R - 3.9]], { z: s, a: 60, in: 1, n: g.far ? 14 : 30 });
      /* the battery's tube and its cap; the switch */
      g.round(0, s, .95, () => {
        g.lathe([[x + 20, 0], [x + 20, 8.2, 1], [x + 28, 8.2, .4], [x + 29, 7.4, .3], [x + 60, 7.4, .3], [x + 61, 8, .5], [x + 70, 8, 1.2], [x + 70, 0]], { z: s + R + 3, n: g.far ? 8 : 18 });
        g.plate(rect(x + 26, -5.5, x + 62, 5.5, 1.5), s + R - 4, s + R + 2, { ax: 'z', nolo: true });
        g.near(() => { for (let i = 0; i < 14; i++) g.turn([0, 0, s + R + 3], [1, 0, 0], i / 14 * 2 * PI, () => g.box(x + 20.8, x + 27.4, -.7, .7, s + R + 3 + 7.6, s + R + 3 + 8.6, .3, 'z-')); });
      });
      for (const [a, xx] of [[0, x + 60.5], [PI / 2 + .25, x + 60.5]]) g.round(0, s, a, () => g.frame([xx, 0, s + R - 1.5], [0, 0, 1], [1, 0, 0], () => { g.spin([[0, 9.2], [2.6, 9.2, .4], [3, 8.4, .2], [9.4, 8.4, .8], [9.4, 5.6, .4], [8.4, 4.8, .3], [8.4, 0]], { n: g.far ? 9 : 22 }); g.near(() => g.box(8.2, 9.8, -5, 5, -.8, .8, .3)); }));
      /* its ring and the mount down to the rail */
      const rx = x + 47, rl = 26, low = s - R;
      g.is('park');
      g.spin([[rx, R - 2], [rx, R + 3, .8], [rx + rl, R + 3, .8], [rx + rl, R - 2]], { z: s, n: g.far ? 12 : 28 });
      g.plate([[-9, low - 1], [9, low - 1], [7.2, low - 8], [7.2, base + 9], [14.5, base + 5], [14.5, base - 3.4], [11.2, base - 6.4], [-11.2, base - 6.4], [-14.5, base - 3.4], [-14.5, base + 5], [-7.2, base + 9], [-7.2, low - 8]], rx - 6, rx + rl + 6, { ax: 'x', b: 1 });
      g.near(() => { for (let i = 0; i < 5; i++) g.is('soot', () => g.both(() => g.frame([rx + 1 + i * 6, 7.21, base + 12.5], [0, 1, 0], [0, 0, 1], () => g.spin([[.02, 2], [.02, 0]], { n: 10 })))); });
      g.both((sd        ) => { for (const q of [rx + 4, rx + rl - 4]) screw(g, [q, R + 1.5, s - 4.5], [0, 1, 0], 2.4, 2.6); if (sd > 0) { screw(g, [rx + rl / 2, 14.4, base + 1], [0, 1, 0], 5.6, 7, { slot: true }); } });
      if (o.caps !== false) {
        /* the front cap, thrown open and lying forward */
        g.is('rubber', () => g.turn([b + 1, 0, s + R], [0, 1, 0], -.35, () => { g.lathe([[0, 0], [0, 18.5, .8], [3.4, 18.5, .8], [3.4, 16.8, .3], [1.6, 16.2, .3], [1.6, 0]].map(([p, r, q]) => [p + s + R + 1, r, q]), { ax: 'z', y: b + 18, z: 0, n: g.far ? 10 : 22, in: 0 }); g.box(b - 4, b + 3, -5, 5, s + R - .6, s + R + 3.4, .8); }));
      }
    });
    g.lens(x + 6, 0, s, R - 4, 'glass'); g.lens(b - 6, 0, s, R - 4, 'reflex');
  }

  root.CinderGunParts = { M, STEEL, gun, pin, screw, text, form, ribs, bake, capped, rifled, lands, boss, lerp, patch, seam, blade, mouth, fluted, hole, cutTube, slant, brake74, knurled, rail, bore, crown, cage, prong, can, brake, ROUND, cartridge, lips, magazine, arc, redDot, legs, harris };
})(typeof globalThis !== 'undefined' ? globalThis : this);
