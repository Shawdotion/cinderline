/* GENERATED from src/gun-rollers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-rollers.ts: the two guns that hold their bolt shut with a pair of rollers, the G3 rifle and the MP5.

   Neither has a gas system. The case itself pushes the bolt's head back against two rollers, which have to be squeezed inwards
   before the carrier behind can move: that small delay is all the lock there is. So nothing of the powder's comes out of these
   guns but at the muzzle and the port, and there is a great deal at the port, because the case starts back while there is still
   pressure behind it. (The flutes in the chamber that float it leave the soot stripes on every case.)

   Both are a sheet of steel folded round their works. What is seen from outside is that fold: a tube along the top for the
   cocking handle's rod, a shoulder, the body, and a channel pressed into each side that the carrier slides on. It is built here
   as exactly that, one outline drawn along the gun, so the light runs down it as it does on the pressing.

   MILLIMETRES, x forward from the rear sight, y to the right, z up from the bore (gun-shapes.ts). Measured off square-on
   photographs of an Ak 4 (the Swedish G3) and an MP5A3; widths, which a side view does not show, are EST from other views. */
(function (root     ) {
  'use strict';
  const K = root.CinderGunShapes, G = root.CinderGunParts, PI = Math.PI, cos = Math.cos, sin = Math.sin, min = Math.min, max = Math.max;
  const { rect, slot, pad } = K, { pin, screw, text, form, seam, blade, mouth, hole, bore, crown, prong, lips, bake, capped: at } = G;

  /* THE FOLD, seen from the end. T: the top of the tube, r its radius; hw: half the body's width; g: the channel's top, foot and
     depth (none: a plain side); zb: the foot; out: how much larger all of it is (a cap that slides over it) */
  function fold(o     , out = 0, chan = true)             {
    const { T, r, hw, zb } = o, zc = T - r, R             = [], n = o.far ? 3 : 6, e = out;
    for (let i = 0; i <= n; i++) { const a = i / n * 1.72; R.push([(r + e) * sin(a), zc + (r + e) * cos(a), -1]); }
    const s = zc - r * .24;
    R.push([r + 1 + e, s + e * .5, -1], [hw - 3 + e, s - 1.2 + e, 4], [hw + e, s - 7 + e, 6]);
    if (chan) R.push([hw + e, o.g[0], .8], [hw - o.g[2] + e, o.g[0] - 1.8, .8], [hw - o.g[2] + e, o.g[1] + 1.8, .8], [hw + e, o.g[1], .8]);
    R.push([hw + e, zb - e, 1.4]);
    return bake(R.concat(R.slice(1).reverse().map((p) => [-p[0], p[1], p[2]])), o.far);
  }

  /* the ring round the front sight's post: wide above and below, drawn in at the waist */
  function hood(g     , x        , z        , r        , t        , wide        , waist        ) {
    const N = g.far ? 12 : 32, st        = [], m = r - t / 2;
    for (let k = 0; k <= N; k++) { const a = -2 * PI * k / N, h = waist + (wide - waist) * cos(a) * cos(a); st.push({ o: [x, m * sin(a), z + m * cos(a)], u: [1, 0, 0], v: [0, sin(a), cos(a)], L: [[-h, -t / 2, .7, 1], [h, -t / 2, .7, 1], [h, t / 2, 1, 1], [-h, t / 2, 1, 1]] }); }
    g.loft(st);
  }
  /* the rear sight: a drum on a leaning post with a different hole in each of its sides, turned with the fingers to the range */
  function drum(g     , x        , z        , r        , h        , lean        , o      = {}) {
    g.on('leaf', () => g.is('sheet', () => g.frame([x - sin(lean) * h / 2, 0, z - cos(lean) * h / 2], [sin(lean), 0, cos(lean)], [-1, 0, 0], () => {
      g.lathe([[0, 0], [0, r - .6, .6], [h * .3, r], [h, r, 1.2], [h, 3], [h - 1, 2.6], [h - 1, 0]], { n: g.far ? 10 : 30 });
      g.near(() => { for (let i = 0; i < 4; i++) g.turn([0, 0, 0], [1, 0, 0], i * PI / 2, () => { hole(g, [h * .62, 0, r - .05], [0, 0, 1], i ? 2.2 : 1.7); }); for (let i = 0; i < 16; i++) g.turn([0, 0, 0], [1, 0, 0], i / 16 * 2 * PI + .2, () => g.box(.8, h * .26, -.5, .5, r - .6, r + .35, .2, 'z-')); if (o.num) g.is('yellow', () => text(g, o.num, [h * .36, r + .04, 0], [0, 1, 0], [1, 0, 0], 4)); });
    })));
  }

  /* safe in white, single shots and a burst in red, painted on both sides */
  function marks(g     , y        , h        , L       ) { g.near(() => { for (const sd of [1, -1]) for (const [c, x, z] of L) text(g, c, [x, sd * y, z], [0, sd, 0], [0, 0, 1], h, { mat: c === 'S' ? 'white' : 'red', w: 1 }); }); }

  /* ==== THE G3 ============================================================================================================
     The Swedish army's, green paint over its steel and black furniture. */
  function g3(g     , s     ) {
    const b = s.held ? s.held.butt * 1000 : -323, end = s.muzzle * 1000, n = g.far ? 9 : 24, steel = s.body || 'odDark', O      = { T: 31, r: 10, hw: 18, zb: -23, g: [-.6, -10.4, 2.8], far: g.far };
    /* THE RECEIVER */
    g.is(steel);
    g.skin(fold(O), -30, 205, 1.3, [{ y: 18, z: 7, x: 167, at: [[-5.4, -37, 5], [16, -37, 4], [16, 37, 4], [-5.4, 37, 6]], o: .5 }], { no0: true, in: .16, b1: .3 });
    g.skin(fold(O, 0, false), 205, 264, 1.3, [], { no1: false, no0: true, in: .16 }); g.plate(fold(O, -.1, false), 204.4, 206, { ax: 'x', b: 0, holes: [g.circle(0, 2, 13)] });
    g.is('sheet', () => g.plate(fold(O, -.8, false), 262, 264.4, { ax: 'x', b: .2 }));
    g.near(() => {
      /* what is pressed into it: a bead over the port, the line where its two halves are welded, the welds of its rails */
      g.both((sd        ) => { g.wire([[24, 17.9, 11.6], [118, 17.9, 11.6]], 1.1, { n: 6 }); for (const x of [58, 88, 112]) g.lathe([[16.6, 0], [16.6, 2.6], [18.2, 1.8, .5], [18.2, 0]], { ax: 'y', y: x, z: 7, n: 12 }); if (sd < 0) for (const x of [150, 184]) g.lathe([[16.6, 0], [16.6, 2.6], [18.2, 1.8, .5], [18.2, 0]], { ax: 'y', y: x, z: 7, n: 12 }); pin(g, 257, -15.4, 10, 18, 2.6, { out: .7, dish: .4 }); });
      seam(g, [[-16, -22.4], [132, -22.4]], 18.02, .7);
    });
    /* its cap, over the back of it */
    g.loft([at(-71.4, fold(O, 1.2), 24.4), at(-55, fold(O, 1.4), 31.6), at(-53, fold(O, 1.5)), at(-29.4, fold(O, 1.5)), at(-28.6, fold(O, .7))], { c0: .4, c1: 0 });
    g.plate([[-69, -20], [-8, -20], [-8, -42, 2], [-69, -42, 2]], -17.4, 17.4, { b: 1.2 }); g.near(() => g.is('sheet', () => { for (const x of [-45, -19]) pin(g, x, -33, -17.4, 17.4, 6.6, { out: 1.6, dish: 2.2, n: 20 }); }));

    /* WHAT MOVES IN IT: the carrier, a heavy block with a long nose that lies in the tube over the barrel */
    g.on('bolt', () => { g.is('oiled');
      g.plate([[78, -11, 2], [78, 11, 3], [196, 13, 3], [199, 4, 2], [199, -11, 2]], -13.6, 13.6, { b: 3 }); g.lathe([[84, 0], [84, 7.6, 1], [206, 7.6, 1], [207, 6.4], [330, 6.4, 1], [330, 0]], { z: 21, n: g.far ? 7 : 18 }); g.lathe([[198, 0], [198, 9.6], [206, 9.6, 1], [206, 0]], { n: g.far ? 7 : 18 });
      g.near(() => { for (let i = 0; i < 9; i++) g.plate([[166 + i * 2.1, -.6, .3], [167.2 + i * 2.1, -.6, .3], [167.2 + i * 2.1, 6.6, .3], [166 + i * 2.1, 6.6, .3]], 13.4, 14.5, { b: .3, lo0: true }); hole(g, [171, 13.6, 9.6], [0, 1, 0], 2.2); g.is('steel', () => g.plate(pad(9, 20, 2, 188, 0), 13.4, 14.2, { b: .4, lo0: true })); }); });
    g.outlet('port', [167, 18, 10], [.3, .86, .4], 13, 1, 1, 1);

    /* THE TUBE over the barrel, slotted on its left for the handle, which folds down along it and stays still in firing */
    g.is(steel); g.skin(g.circle(0, 21.6, 9.2), 264, 531, 1.3, [{ y: -9.2, z: 23, x: 370, at: slot(6.4, 158), o: .4 }], { no0: true, in: .2, cz: 21.6 });
    g.is('sheet', () => g.spin([[525, 9.4], [525, 10, .4], [533, 10, .4], [534, 7.8, .4], [552, 7.8]], { z: 21.6, n }));
    g.on('charge', () => g.is('sheet', () => { g.lathe([[424, 0], [424, 6.6, .8], [452, 6.6, .8], [452, 0]], { z: 21.6, n: g.far ? 7 : 16 }); g.move(0, 0, 21.6, () => g.round(0, 0, -1.2, () => { g.plate([[438, 5, 1], [438, 14, 2], [410, 14.4, 3], [410, 9.8, 2], [428, 9.4, 1], [430, 5, 1]], -3.4, 3.4, { b: 1 }); g.near(() => pin(g, 434, 11, -4.4, 4.4, 2, { out: .4 })); })); }));
    text(g, s.no || '31462 05/75', [150, 15.5, -32], [0, 1, 0], [0, 0, 1], 5);

    /* THE GROUP: trigger, hammer and the three-way lever in a box of their own, hung on two pins */
    g.is(steel); g.plate([[-8, -22.6], [-8, -40, 2], [6, -42.6, 6], [15, -50, 8], [21, -61, 6], [31, -66, 4], [128, -65.4, 2], [139, -63.4, 2], [134, -22.6]], -16, 16, { b: 1.4 });
    g.near(() => g.both((sd        ) => { seam(g, [[-6, -24.4], [128, -24.4]], 16.02, .4); for (const x of [42, 96]) { g.plate(pad(8, 6, 1.4, x, -60.4), 15.9, 16.8, { b: .5, lo0: true }); } pin(g, 132, -59, 8, 16, 4.6, { out: .8, dish: 1 }); g.is('soot', () => g.open(.2, () => g.plate(rect(123.6, -48, 130, -26, 1), 16.01, 16.05, { b: 0, lo0: true, nowall: true }))); }));
    marks(g, 16.03, 5.4, [['S', 50.6, -35.4], ['F', 47.6, -44.6], ['A', 55.6, -55.6]]);
    g.on('selector', () => g.near(() => g.is('sheet', () => { g.lathe([[15.6, 0], [15.6, 5, .3], [16.6, 5, .5], [16.6, 0]], { ax: 'y', y: 61, z: -43, n: 18 }); g.is('white', () => g.box(60.6, 61.4, 16.62, 16.66, -47, -43, 0)); g.mirror(() => { g.lathe([[15.6, 0], [15.6, 6, .4], [19, 6, .8], [19, 0]], { ax: 'y', y: 61, z: -43, n: 18 }); g.plate([[57, -46, 2], [64, -47, 3], [60, -36, 3], [44, -25, 3], [41, -29, 2], [54, -40, 6]], 17, 20.4, { b: .9 }); }); })));
    g.is('smooth'); form(g, [[-9, -40], [-1, -47], [7, -58], [9, -68], [5, -82], [-4, -97], [-16, -112], [-25, -125], [-27, -132]], [[34, -44], [46, -56], [54, -66], [51.6, -76], [45, -89], [36.6, -99], [32, -112], [28.6, -128], [21, -153.4]], [12.6, 13.6, 14, 14, 14.4, 15, 15.4, 15.4, 14.8], { p: 2.8, smooth: 2, c1: 2.4 }); g.near(() => { screw(g, [13, 14.9, -107], [0, 1, 0], 5.2, 1, { slot: true }); screw(g, [13, -14.9, -107], [0, -1, 0], 5.2, 1, { slot: true }); });
    g.on('trigger', () => g.is('sheet', () => blade(g, [[82, -62], [76.6, -72], [76, -84], [83, -96]], [[80, -97.4], [71.6, -87], [69.4, -74], [71, -62]], 4)));
    g.is(steel); g.wire([[46, 0, -89], [53, 0, -96], [62, 0, -98.6], [100, 0, -98.6], [108, 0, -88], [115, 0, -66]], rect(-1, -6.4, 1, 6.4, .5), { r: 7, up: [0, 1, 0] }); g.is('sheet', () => g.plate([[131, -62], [136, -62], [134.6, -84, 1.4], [131.6, -85, 1.4]], -5, 5, { b: .8 }));
    /* THE WELL, pressed too, a panel standing proud in each side; and twenty rounds in it */
    g.is(steel); g.plate([[132, -19], [216.6, -19], [216.6, -36.6, 1], [143, -64.4, 1]], -15.4, 15.4, { b: 1.2 }); g.near(() => g.both(() => { const P = [[147, -26, 4], [206, -26, 4], [206, -34.6, 5], [153, -54.6, 5]]; g.wire([[147, 15.3, -28], [150, 15.3, -26], [204, 15.3, -26], [206, 15.3, -28], [206, 15.3, -34], [204, 15.3, -36], [155, 15.3, -54], [152, 15.3, -53], [147, 15.3, -28]], 1.2, { n: 6, r: 1 }); }));
    g.on('mag', () => { g.is('sheet'); const k = g.far ? 1 : 3, sec = (l        , w        , u        ) => { const r = !g.far && u > .3 ? 1 : 0, a             = []; for (const q of [.24, .52, .72]) a.push([l * q - 3.2, w, 0], [l * q - 2, w + r, 0], [l * q + 2, w + r, 0], [l * q + 3.2, w, 0]); return [[0, -w, 2.6, k]].concat(a.map((p) => [p[0], -p[1], 0]), [[l, -w, 2.6, k], [l, w, 2.6, k]], a.slice().reverse(), [[0, w, 2.6, k]]); };
      form(g, [[141, -30], [142.4, -58], [143, -74], [150.6, -158]], [[214, -30], [214.6, -36], [215.4, -46], [223, -146]], 11.8, { sec, smooth: 1, c1: .6 }); g.plate([[149.8, -161, 1], [224.6, -149, 1], [224.4, -145.8, .8], [149.6, -157.8, .8]], -13, 13, { b: .7 }); });
    mouth(g, rect(143, -12.4, 214, 12.4, 2), -46); lips(g, { x0: 141, x1: 214, w: 11.8, z0: -30, round: '7.62', y: 2.6, z: -17.2, x: 142.6, mat: 'sheet' });

    /* THE HAND GUARD, moulded, with twelve slots a side and the barrel behind them */
    g.is('poly'); const wins        = [], few = (L            ) => L.map((p) => [p[0], p[1], p[2], 3]);
    if (!g.far) for (const sd of [1, -1]) for (const x of [282.6, 310, 337.4, 474.4, 496.6, 520]) for (const z of [5, -7]) wins.push({ y: sd * 23, z: 18 - (18 - z) / (1 - .14 * (x - 266) / 284), x, at: few(slot(5.6, 15.4)), o: .42 });
    g.skin([[21, 18, 2, 3], [-21, 18, 2, 3], [-23, 13, 6, 3], [-23, -10, 8, 4], [-14, -21, 9, 4], [14, -21, 9, 4], [23, -10, 8, 4], [23, 13, 6, 3]], 266, 550, 3, wins, { cz: 18, k1: .86, b0: .8, b1: 1.4, in: .25, im: G.M.sheet });
    for (const sd of [1, -1]) for (const [x, z] of [[310, 5], [496.6, 5], [474.4, -6]]) g.outlet('vent', [x, sd * 22.6, z], [0, sd * .96, .28], 5, 0, .3, 1);
    g.near(() => { g.both(() => { pin(g, 541, 9.4, 10, 19.4, 4.4, { out: .7, dish: 1.4 }); }); g.is('soot', () => g.plate(rect(268, -12, 548, 12), 17.6, 17.7, { ax: 'z', b: 0, nolo: true, nowall: true })); });

    /* THE BARREL, the front sight, and the hider */
    g.is('sheet'); g.spin([[206, 11], [262, 10], [300, 9], [560, 7.6, .4], [571, 7.6], [572, 9.8, .6], [576, 9.8, .6], [577, 8.4], [579, 8.4], [580, 11.2, .6], [586, 11.2, .6], [587, 7.6, .4], [642, 7.4]], { n });
    g.plate([[-10.6, 0, 8], [-10.6, 8, 5], [-9.4, 21.6, 7], [-6, 31, 6], [-5.4, 38, 2], [5.4, 38, 2], [6, 31, 6], [9.4, 21.6, 7], [10.6, 8, 5], [10.6, 0, 8], [6, -12, 6], [-6, -12, 6]], 551, 570, { ax: 'x', b: 1.4 }); hood(g, 558, 49.6, 13.2, 3, 10.4, 6.6); g.on('post', () => g.plate([[554, 34], [554, 48.4, .4], [556.4, 50, .3], [559, 50, .3], [562, 34]], -.9, .9, { b: .3 }));
    g.near(() => { g.both(() => pin(g, 556.6, 7, 6, 10.4, 3.2, { out: .8, dish: 1 })); }); g.plate([[552, -10], [553, -26, 3], [562, -30, 4], [567, -24, 4], [566, -10]], -2.4, 2.4, { b: .7, holes: g.far ? [] : [g.circle(558.6, -20, 3.4)] });
    prong(g, 641, end - 641, 3.95, { r0: 9.9, t: 2.4, neck: 30, n: 6, w: 4.4, len: 26, ring: 4, collar: (x        , a        , r        ) => [[x, 8], [x, 9.8, .6], [x + 8, 9.8, .6], [x + 9, 8.8, .4], [x + 11, 8.8, .4], [x + 12, r, .4], [a, r]] }); g.near(() => { for (let i = 0; i < 14; i++) g.round(0, 0, i / 14 * 2 * PI, () => g.box(642, 648, -.7, .7, 9.4, 10.3, .3, 'z-')); });
    /* THE REAR SIGHT on its saddle */
    g.is('sheet'); g.plate([[-19, 29], [-18, 42, 6], [-8, 45, 4], [-3, 35, 3], [22, 33, 1], [22, 29]], -8.6, 8.6, { b: 1.4 }); drum(g, 8, 43, 9.8, 15.4, .24, { num: '3' }); g.near(() => g.both(() => pin(g, -12, 35, 4, 8.6, 2.6, { out: .5, dish: 1 })));
    g.plate([[20, 30], [20, 32.4, .6], [38, 32.4, .6], [38, 30]], -4, 4, { b: .5 }); g.plate([[86, 29], [87, 31.8, 1], [226, 31.8, 1], [227, 29]], -5, 5, { b: .6 });

    /* THE STOCK, moulded, with its rubber end */
    const k = (b + 71.4 + 26) / (-323 + 71.4 + 26), X = (x        ) => x > -71.5 ? x : x < -296 ? b + (x + 323) : -71.4 + (x + 71.4) * k;
    g.is('poly'); form(g, [[-297, 0], [-240, 0], [-168, 0], [-130, -.2], [-106, -.6], [-96, 1.6], [-86, 9], [-78, 20], [-71.6, 24.6]].map((p) => [X(p[0]), p[1]]), [[-297, -110.6], [-240, -96.4], [-168, -73], [-130, -59], [-106, -48.6], [-96, -45], [-86, -43], [-78, -42.2], [-71.6, -42]].map((p) => [X(p[0]), p[1]]), [19.6, 18.6, 16.4, 15.6, 16, 17, 18.2, 19, 19.2], { p: 3.2, smooth: 2, c0: .6, c1: .4 });
    g.is('rubber', () => { form(g, [[b, -6], [b + 5, -1.4], [b + 14, -.4], [b + 25.8, -.4]], [[b + 7, -106.4], [b + 9, -110], [b + 16, -111.2], [b + 25.8, -110.8]], [15, 18.6, 19.8, 19.8], { p: 3.2, smooth: 1, c0: 2.4, c1: .4 }); g.near(() => { for (let i = 0; i < 12; i++) { const z = -14 - i * 7.6; g.box(b + .6 - z * .07 - 1.4, b + 6 - z * .07, -12, 12, z - 1.4, z + 1.4, .8); } }); });
    g.near(() => g.both(() => { for (const [x, z] of [[-281, -38], [-277.6, -72]]) { g.is('soot', () => g.lathe([[18.2, 0], [18.2, 4.8], [19.2, 4.8], [19.2, 0]], { ax: 'y', y: X(x), z, n: 16 })); g.is('sheet', () => g.lathe([[18, 4.9], [19.4, 4.9], [19.4, 7.4, .6], [18, 7.6]], { ax: 'y', y: X(x), z, n: 20 })); } }));
  }

  /* ==== THE MP5 ===========================================================================================================
     The same works made small, for a pistol's round: the lightest of them all to shoot, and it runs like a sewing machine. */
  function mp5(g     , s     ) {
    const b = s.held ? s.held.butt * 1000 : -294, end = s.muzzle * 1000, n = g.far ? 9 : 24, steel = s.body || 'enamel', O      = { T: 40, r: 8.8, hw: 16, zb: -14, g: [9.4, -.4, 2.6], far: g.far };
    g.is(steel);
    g.skin(fold(O), -30, 142, 1.2, [{ y: 16, z: 18, x: 122.4, at: [[-5.4, -20, 5], [17, -20, 4], [17, 20, 4], [-5.4, 20, 5]], o: .5 }], { no0: true, in: .16, b1: .3 }); g.plate(fold(O, -.1, false), 141.6, 143, { ax: 'x', b: 0, holes: [g.circle(0, 8, 12)] });
    /* the front of it, where the barrel is pressed in: rounder underneath */
    const P = { ...O, zb: -15 }, F = fold(P, 0, false), Fr = F.map(([y, z, r]          ) => { const k = z < 6 ? Math.sqrt(max(0, 1 - Math.pow((6 - z) / 24, 2))) : 1; return [y * (.5 + .5 * k) * (z < -10 ? .86 : 1), z < -10 ? z - 2.6 : z, r]; });
    g.loft([at(142.6, F), at(160, F), at(176, Fr), at(202.6, Fr)], { c1: .4 });
    g.near(() => { g.both((sd        ) => { hole(g, [162, 16, 4.4], [0, 1, 0], 3.4); hole(g, [191.6, 15.8, 16.6], [0, 1, 0], 2.8); hole(g, [194, 13.6, -8], [0, 1, -.2], 2.8); g.plate(pad(26, 7, 2, 166, 27.4), 11.2, 14.6, { b: 1 }); for (const x of [73, 88]) g.lathe([[14.4, 0], [14.4, 2.8], [16.3, 2, .6], [16.3, 0]], { ax: 'y', y: x, z: 18.4, n: 12 }); seam(g, [[-26, -12.6], [120, -12.6]], 16.02, .6); }); });
    for (const x of [79, 146]) g.plate([[x, 38], [x + 1, 41.6, 1], [x + 18, 41.6, 1], [x + 19, 38]], -6, 6, { b: .8 });
    /* THE CARRIER */
    g.on('bolt', () => { g.is('oiled'); g.plate([[44, -5, 2], [44, 20, 3], [136, 22, 3], [140, 12, 2], [140, -5, 2]], -12, 12, { b: 3 }); g.lathe([[46, 0], [46, 6.4, 1], [240, 6.4, 1], [240, 0]], { z: 31, n: g.far ? 7 : 16 }); g.near(() => { g.is('steel', () => g.plate(pad(26, 9, 2, 124, 13), 11.8, 12.7, { b: .4, lo0: true })); for (let i = 0; i < 7; i++) g.box(98 + i * 2.2, 99.2 + i * 2.2, 11.8, 12.8, 8, 17, .3, 'y-'); }); });
    g.outlet('port', [122, 15.6, 22], [.3, .82, .48], 11, 1, 1, 1);
    /* THE COCKING TUBE and its handle, on the left and up: slapped down with the hand to let the bolt go */
    g.is(steel); g.skin(g.circle(0, 31.4, 8.4), 202, 342, 1.2, [{ y: -8.4, z: 33.4, x: 267, at: slot(5.4, 112), o: .4 }], { no0: true, in: .2, cz: 31.4 }); g.spin([[340, 8.6], [342, 8.6, .4], [343, 7, .4], [350, 7]], { z: 31.4, n });
    g.on('charge', () => { g.is('sheet'); g.lathe([[298, 0], [298, 6, .8], [322, 6, .8], [322, 0]], { z: 31.4, n: g.far ? 7 : 16 }); g.move(46, 0, 31.4, () => g.round(0, 0, -.95, () => { g.plate([[262, 4], [262, 11, 1], [259, 13, 2], [259, 22, 3], [274, 22, 3], [274, 13, 2], [271, 11, 1], [271, 4]], -3.6, 3.6, { b: 1.2 }); })); });

    /* THE BOX under it, grip and all in one moulding */
    g.is('smooth'); g.plate([[-26, -12.8], [-25, -30, 6], [-10, -40, 12], [-2, -52, 8], [2, -62, 4], [119, -62, 2], [127, -60, 2], [121, -12.8]], -15.4, 15.4, { b: 2.4, round: g.far ? 0 : 3 });
    form(g, [[-6, -44], [-4, -58], [-8, -73], [-20, -92], [-34, -113], [-47, -134]], [[54, -50], [48.4, -64], [41, -80], [31, -100], [17, -127], [2.4, -160]], [13, 14.6, 15, 15.4, 16, 16.6], { p: 3, smooth: 2, c1: 2.4 });
    g.wire([[35, 0, -88], [40, 0, -97], [50, 0, -102], [84, 0, -102.4], [91, 0, -93], [101, 0, -62]], rect(-1.7, -7, 1.7, 7, 1.2), { r: 6, up: [0, 1, 0] });
    g.near(() => g.both(() => { g.is('sheet', () => { pin(g, 119, -38, 8, 15.4, 5.2, { out: 1.2, dish: 1.4 }); pin(g, 119, -55, 8, 15.4, 3.6, { out: .8, dish: 1 }); }); }));
    marks(g, 15.44, 5, [['S', 44, -51.6], ['E', 55, -43], ['F', 58.6, -33]]);
    g.on('selector', () => g.is('smooth', () => g.both(() => { g.plate([[25, -21, 5], [31, -16.4, 5], [44, -29, 9], [49.6, -46, 2], [45.6, -47, 2], [30, -36, 9]], 15.6, 18.4, { b: 1.2 }); g.near(() => g.is('white', () => g.box(44.6, 46, 18.42, 18.45, -44.6, -38, 0))); })));
    g.on('trigger', () => g.is('sheet', () => blade(g, [[66, -59], [60.6, -70], [60.6, -82], [68, -94]], [[65, -95.4], [56, -84], [54.6, -72], [56, -59]], 4)));
    g.is('sheet'); g.plate([[115.6, -58], [121.6, -58], [120, -78, 2], [115, -79.4, 2]], -5, 5, { b: .8 });
    /* THE WELL and thirty rounds, curved */
    g.is(steel); g.plate([[121, -13], [165.6, -13], [164, -32], [166.6, -47, 1], [131, -61.4, 1]], -14, 14, { b: 1.2 }); g.near(() => g.both(() => g.wire([[131, 13.9, -22], [133, 13.9, -20.4], [156, 13.9, -20.4], [158, 13.9, -22], [157, 13.9, -35], [155, 13.9, -37], [138, 13.9, -43.6], [135.6, 13.9, -42], [131, 13.9, -22]], 1.1, { n: 6, r: 1 })));
    g.on('mag', () => { g.is('sheet'); form(g, [[131.6, -24], [133, -56], [138, -78], [146, -104], [155, -130], [166, -155], [178, -182], [189.6, -205]], [[158, -24], [160, -48], [165.4, -70], [173.6, -98], [183, -125], [194, -150], [205.6, -173], [216, -188.6]], 10.4, { r: 2.4, smooth: 2, c1: .4 }); g.frame([189.6, 0, -205], [26.4, 0, 16.4], [0, 0, 1], () => { g.plate([[-2, -4.6, 1.6], [33, -4.6, 1.6], [33, .4, .8], [-2, .4, .8]], -11.8, 11.8, { b: 1 }); });
      g.near(() => g.both(() => { g.wire([[146, 10.2, -62], [152, 10.2, -86], [160, 10.2, -112], [170, 10.2, -140], [181, 10.2, -165], [192, 10.2, -186]], 1.3, { n: 6 }); })); });
    mouth(g, rect(133, -11, 160, 11, 2), -52); lips(g, { x0: 131.6, x1: 158, w: 10.4, z0: -24, round: '9', y: 2, z: -10.6, x: 133, mat: 'sheet' });

    /* THE HAND GUARD: chequered above and below a plain rib */
    g.is('smooth'); const S = (w        , z0        )             => [[w - 5, 25, 2, 3], [w - 1.6, 21, 3, 3], [w + .6, 8.4, 1, 2], [w + 2, 6.6, 1, 2], [w + 2, .4, 1, 2], [w + .6, -1.4, 1, 2], [w - 3, z0 + 5, 5, 3], [w - 10, z0, 5, 3], [-w + 10, z0, 5, 3], [-w + 3, z0 + 5, 5, 3], [-w - .6, -1.4, 1, 2], [-w - 2, .4, 1, 2], [-w - 2, 6.6, 1, 2], [-w - .6, 8.4, 1, 2], [-w + 1.6, 21, 3, 3], [-w + 5, 25, 2, 3]];
    const sta = (x        , w        , z0        ) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: S(w, z0) });
    g.loft([sta(203, 18.4, -16), sta(204, 19, -16.6), sta(211, 19, -16.6), sta(212, 18, -15.6), sta(334, 17.4, -15), sta(335, 18.4, -16), sta(349, 18, -15.6), sta(351, 16.6, -14)], { c0: 0, c1: 0 });
    g.near(() => g.both(() => { g.is('checkerPoly', () => { for (const [a, c, z0, z1] of [[16.6, 18.4, 20.4, 9.4], [18.2, 15.2, -2.4, -10.6]]) { const id           = [], nz = (a - c) / Math.hypot(a - c, z0 - z1) * -1, ny = Math.abs(z0 - z1) / Math.hypot(a - c, z0 - z1); for (const [x, w] of [[215, .1], [331, -.45]]) for (const [y, z] of [[a, z0], [c, z1]]) id.push(g.vert(x, y + w, z, 0, ny, nz, 0, 1)); g.quad(id[1], id[3], id[2], id[0]); } }); g.is('sheet', () => pin(g, 341, 14.6, 8, 17.4, 4, { out: .8, dish: 1.4 })); }));

    /* THE BARREL with the three lugs that a silencer or a blank cap hooks on */
    g.is('blued'); g.spin([[202, 9], [366, 7.4], [370, 7.4], [370.6, 8.2, .4], [382, 8.2, .4], [382.6, 7.2, .3]], { n }); for (let i = 0; i < 3; i++) g.round(0, 0, i / 3 * 2 * PI + PI, () => g.plate([[370.8, 6], [370.8, 9.6, .8], [380.6, 9.6, .8], [380.6, 6]], -3.6, 3.6, { b: .7 }));
    crown(g, 382.6, end, 7.2, 4.51, {});
    g.is('sheet'); g.plate([[-9.4, 0, 7], [-9.4, 9, 5], [-8.6, 31.4, 7], [-5.6, 40, 5], [-5, 47, 2], [5, 47, 2], [5.6, 40, 5], [8.6, 31.4, 7], [9.4, 9, 5], [9.4, 0, 7], [5.6, -10.4, 5], [-5.6, -10.4, 5]], 351, 367.6, { ax: 'x', b: 1.4 }); hood(g, 356, 57.2, 11.4, 2.8, 9, 5.6); g.on('post', () => g.plate([[352.6, 44], [352.6, 56, .4], [354.6, 57.4, .3], [357, 57.4, .3], [360, 44]], -.8, .8, { b: .3 })); g.near(() => { g.both(() => { pin(g, 360, 12, 5, 9.2, 3, { out: .8, dish: 1 }); pin(g, 359, 31, 5, 8.6, 2.4, { out: .6, dish: .6 }); }); });
    g.plate([[-17, 38.4], [-17, 48, 5], [-8, 51, 4], [-4, 44, 3], [18, 42.6, 1], [18, 38.4]], -7.6, 7.6, { b: 1.2 }); drum(g, 8.4, 51.6, 8.8, 13.6, .3, { num: '' }); g.near(() => g.both(() => pin(g, -11, 43, 4, 7.6, 2.2, { out: .5, dish: 1 })));

    /* THE CAP, and the stock that runs in and out through it on two bars, one down each side of the gun */
    g.is(steel); g.loft([at(-77, fold(O, 1.4), 13), at(-62.6, fold(O, 1.6), 41.4), at(-60, fold(O, 1.7)), at(-29, fold(O, 1.7)), at(-28.2, fold(O, .8))], { c0: .4, c1: 0 }); g.plate([[-80, -10, 2], [-66, -10, 2], [-66, -34, 3], [-69, -38, 3], [-79, -37, 3]], -14, 14, { b: 1.6 }); g.plate([[-68, -12], [-26, -12], [-26, -31, 3], [-66, -31, 2]], -15, 15, { b: 1.6 }); g.near(() => g.both(() => pin(g, -44, -22, 8, 15, 5.2, { out: 1.2, dish: 1.6, n: 18 })));
    g.on('stock', () => { const d = b + 294; g.is('sheet'); g.both(() => { g.plate([[-262 + d, -11.4, 2], [-62 + d, -11.4, 2], [-62 + d, 6.4, 2], [-262 + d, 6.4, 2]], 17.8, 20.8, { b: .9 }); g.near(() => g.is('soot', () => g.open(.4, () => g.plate(rect(-250 + d, -5.2, -66 + d, -.4, 1), 20.82, 20.86, { b: 0, lo0: true, nowall: true })))); });
      g.is('rubber', () => g.plate([[-290.6 + d, 7, 6], [-289 + d, 22, 5], [-280 + d, 26, 6], [-250 + d, 19, 5], [-244.6 + d, 9, 4], [-252 + d, -11, 8], [-262 + d, -20, 12], [-266 + d, -42, 30], [-273 + d, -84, 12], [-279 + d, -94, 6], [-290 + d, -93, 6], [-295 + d, -82, 9], [-288 + d, -46, 40], [-286.6 + d, -13, 40]], -21.6, 21.6, { b: 5, bh: 6, round: 4 })); });
  }

  root.CinderGunRollers = { g3, mp5, fold, hood, drum };
})(typeof globalThis !== 'undefined' ? globalThis : this);
