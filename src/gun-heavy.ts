/* gun-heavy.ts: two shotguns, an 84 mm recoilless rifle and an RPG-7.

   The shotguns are here because their works are large and slow enough to follow with the eye: a pump's bolt is drawn back by
   the hand on its fore-end through two flat bars that run into the receiver, and the self-loader's is thrown back by two
   short pistons under its barrel.

   The other two have no breech to speak of. A recoilless rifle lets as much go out of its back as goes out of its front, and
   that is why a man can fire 84 mm from the shoulder: so each has two muzzles, and says so to the smoke (`g.outlet`), one ahead
   and a far larger one behind. The 84 mm is rifled: 24 grooves in a bore wide enough to look down, and they are cut here.

   MILLIMETRES, x forward from the rear sight, y to the right, z up from the bore (gun-shapes.ts). Measured off square-on
   photographs of a Benelli M4, a Remington 870, a Carl Gustaf M3 and an RPG-7; widths are EST from other views. */
(function (root: any) {
  'use strict';
  const K = root.CinderGunShapes, G = root.CinderGunParts, PI = Math.PI, cos = Math.cos, sin = Math.sin, min = Math.min, max = Math.max, hypot = Math.hypot;
  const { rect, slot, pad } = K, { pin, screw, text, form, seam, blade, mouth, hole, crown, rail, ribs, bake, capped, rifled, lands, boss, lerp } = G;

  /* a 12-bore cartridge, 70 mm: a brass head and a plastic case folded shut at its mouth */
  function shell(g: any, x: number, y: number, z: number, o: any = {}) {
    const n = g.far ? 7 : 16;
    g.is('brass', () => g.lathe([[x, 0], [x, 11.2, .3], [x + 1.6, 11.2, .3], [x + 1.7, 10.3], [x + 17, 10.2, .4], [x + 17, 0]], { y, z, n }));
    g.is(o.mat || 'red', () => g.lathe(o.spent ? [[x + 16, 9.9], [x + 70, 9.9, .3], [x + 70, 9.3, .3], [x + 20, 9.3], [x + 20, 0]] : [[x + 16, 0], [x + 16, 9.9], [x + 57, 9.9, 1.4], [x + 58, 7, 1], [x + 56.4, 2], [x + 56.4, 0]], { y, z, n }));
  }

  /* ==== THE SELF-LOADER (M1014) ===========================================================================================
     Aluminium above, plastic below, and a stock on a tube that runs in and out. Its ghost ring is a thin ring with a large hole,
     between two ears, that the eye looks through without looking at. */
  function m1014(g: any, s: any) {
    const b = s.held ? s.held.butt * 1000 : -315, end = s.muzzle * 1000, n = g.far ? 9 : 26, k = (b + 76) / (-325 + 76), X = (x: number) => x > -76 ? x : -76 + (x + 76) * k;
    /* THE RECEIVER: flat sides, a rounded top; the port, and the slot its handle runs back in */
    g.is('anod');
    const R = bake([[-16.5, -48, 1.5], [16.5, -48, 1.5], [16.5, 12.5, 11], [-16.5, 12.5, 11]], g.far);
    g.loft([capped(-34.4, R, -5.4), capped(-12, R, 6.6), capped(-3, R, 10.8), capped(5, R)], { c0: .5 });
    g.skin(R, 4.9, 193.4, 3, [{ y: 16.5, z: -5, x: 136, at: [[-14, 40, 5], [13, 40, 5], [13, -40, 5], [-5.4, -40, 1.2], [-5.4, -102, 4.2], [-14, -102, 4.2]], o: .5 }], { no0: true, in: .16, b1: .5 });
    g.plate(R, 192.6, 193.6, { ax: 'x', b: 0 });
    rail(g, 50, 190, 17.4, { low: 10.6 });
    g.near(() => {
      pin(g, 151, -35, 6, 16.5, 3.8, { out: 1.8, dish: .9 }); for (const [x, z, r] of [[65, -37, 2.4], [-27, -40, 2.4]]) pin(g, x, z, -16.5, 16.5, r, { out: .3, dish: .5 });
      seam(g, [[-33, -46.4], [192, -46.4]], 16.52, .5); seam(g, [[-33, -46.4], [192, -46.4]], -16.52, .5);
      text(g, 'CAL. 12 GA', [-20, 16.52, -38], [0, 1, 0], [0, 0, 1], 4); text(g, 'NO. 018243', [24, 16.52, -46], [0, 1, 0], [0, 0, 1], 3.4); text(g, 'M1014', [10, -16.52, -30], [0, -1, 0], [0, 0, 1], 5);
    });
    /* WHAT IS IN IT: the bolt in its carrier, and the handle that stands out of it through the slot */
    g.on('bolt', () => {
      g.is('oiled'); g.lathe([[66, 0], [66, 12.2, 1.6], [120, 12.2, .4], [121, 11.4, .4], [176, 11.4, .4], [177, 12.2, .4], [184, 12.2, 1], [184, 9, .5], [182, 8.4], [182, 0]], { n: g.far ? 8 : 26 });
      g.plate([[62, -21, 3], [62, -7, 3], [168, -7, 3], [172, -21, 3]], -12.4, 12.4, { b: 2 });
      g.near(() => { g.is('steel', () => { g.box(118, 183.4, 9.4, 12.9, 2.4, 6.4, .6); }); hole(g, [104, 12.2, 2], [0, 1, 0], 2.2); for (let i = 0; i < 3; i++) g.round(0, 0, .5 + i * .24, () => g.is('soot', () => g.box(126, 174, -.5, .5, 11.4, 11.46, 0, 'z-'))); });
    });
    g.on('charge', () => g.is('sheet', () => g.lathe([[8, 0], [8, 3.4], [21, 3.4, .6], [23, 5.4, 1], [35, 5.6, 1.2], [36, 4.4, .6], [35, 2.6, .6], [33, 2.2], [33, 0]], { ax: 'y', y: 150, z: -14.7, n: g.far ? 7 : 20 })));
    g.outlet('port', [136, 16.5, -3], [.25, .88, .4], 14, 1, 1, 1);
    /* the way in for its cartridges, and the plate that lifts them */
    mouth(g, rect(86, -12, 184, 12, 4), -48); g.near(() => { g.is('sheet', () => g.plate([[86, -45], [178, -43], [178, -44.6], [86, -46.8]], -10.6, 10.6, { b: .3 })); });

    /* THE GHOST RING between its ears */
    g.is('sheet'); g.plate([[-11, 6], [-11, 13.4, 1], [46, 13.4, 1], [47, 6]], -12.6, 12.6, { b: .6 });
    g.both(() => { g.plate([[-11, 12], [-9, 19, 3], [0, 30, 4], [9, 31.4, 4], [17, 25, 4], [27, 23.6, 4], [38, 18, 3], [46, 12]], 9.4, 12.6, { b: .7 }); });
    g.near(() => { screw(g, [4, 12.6, 21], [0, 1, 0], 5.6, 1.6, { slot: true }); screw(g, [31, 12.6, 17.4], [0, 1, 0], 2.2, .7); screw(g, [4, -12.6, 21], [0, -1, 0], 4, 1, {}); });
    g.on('leaf', () => { g.plate(g.circle(0, 27, 7.4), 1, 3.4, { ax: 'x', holes: [g.circle(0, 27, 3.1)], b: .5 }); g.box(.6, 4, -4, 4, 12, 20.6, .5); });

    /* THE BARREL, the magazine under it, and the clamp that holds the two together with the front sight on it */
    g.is('park'); g.spin([[193, 13.4], [199, 13.4, .5], [201, 12.4, .4], [end - 40, 11.9]], { n }); crown(g, end - 40, end, 11.9, 9.2);
    g.lathe([[196, 0], [196, 13.6], [640, 13.6], [640, 0]], { z: -34.5, n });
    g.is('anod'); g.plate([[-11.6, 9, 8], [-14.4, 0, 8], [-14, -10, 6], [-17.4, -28, 6], [-17.4, -41, 9], [-9, -52, 7], [9, -52, 7], [17.4, -41, 9], [17.4, -28, 6], [14, -10, 6], [14.4, 0, 8], [11.6, 9, 8]], 637, 655, { ax: 'x', b: 1.4 }); g.spin([[619, 11], [619, 14.2, .8], [664, 14.2, .8], [664, 11]], { n });
    g.near(() => g.both(() => screw(g, [646, 17.2, -34], [0, 1, 0], 3.6, 1)));
    g.is('smooth'); g.lathe([[655, 0], [655, 17, .8], [660, 17, .6], [661, 15.8, .6], [674, 15.6, 2], [686, 10.6, 2], [688, 9, 1], [688, 0]], { z: -34.5, n }); g.near(() => { for (let i = 0; i < 20; i++) g.round(0, -34.5, i / 20 * 2 * PI, () => g.plate([[661.6, 0], [661.6, 2.2, .6], [674, 1.6, .8], [681, -1.6, .6], [681, -4]].map((p) => [p[0], p[1] + 15 - 34.5, p[2]]), -1.3, 1.3, { b: .4 })); });
    g.is('sheet'); g.plate([[619, 11], [620.6, 18.4, 1.4], [662, 18.4, 1.4], [664, 11]], -8.8, 8.8, { b: .7, holes: g.far ? [] : [rect(627, 12.6, 652, 16.4, 1.6)] });
    g.both(() => g.plate([[621, 17], [625, 25, 3], [629, 34, 2], [634, 36.6, 2.4], [647, 34.4, 3], [652, 25, 3], [661, 17]], 6, 8.8, { b: .7 }));
    g.on('post', () => { g.plate([[637, 17], [637, 26.6, .4], [638.2, 27.1, .3], [640.6, 27.1, .3], [644, 17]], -1.3, 1.3, { b: .3 }); g.near(() => g.is('white', () => g.frame([636.96, 0, 24.6], [-1, 0, 0], [0, 0, 1], () => g.rod(0, .06, 1, { n: 10 })))); });

    /* THE FORE-END, moulded, eighteen grooves a side; the pistons work under it, and what they let go comes out ahead of it */
    g.is('poly'); const F = (w: number, d: number): number[][] => { const h = [[w - 6, -4, 3, 2], [w, -12, 6, 3], [w, -23.6, 0], [w - d, -24.8, 0], [w - d, -52.4, 0], [w, -53.6, 0], [w - 10, -60, 6, 3]]; return h.concat(h.slice().reverse().map((p) => [-p[0], p[1], p[2], p[3]])); };
    const st: any[] = [], sec = (x: number, w: number, d = 0) => st.push({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: F(w, d) });
    sec(194.6, 20.6); sec(196, 21.8); if (!g.far) for (let i = 0; i < 18; i++) { const x = 238 + i * 6.6; sec(x, 21.8); sec(x + .5, 21.8, 1.4); sec(x + 2.5, 21.8, 1.4); sec(x + 3, 21.8); } sec(398, 21.4); sec(402, 20.2); g.loft(st, { c0: .4, c1: .6 });
    g.is('anod'); g.lathe([[401, 0], [401, 15.4], [411, 15.4, .6], [412.4, 17.6, 1], [436, 17.6, 1], [436, 0]], { z: -33, n }); g.plate([[404, -20], [404, -11.6, 1], [434, -11.6, 1], [434, -20]], -10, 10, { b: .8 });
    for (const sd of [1, -1]) g.outlet('gas', [404.4, sd * 16.4, -30], [.5, sd * .86, .1], 4, .5, .5, 1);
    g.is('sheet'); g.spin([[436.6, 13.8], [436.6, 16.2, .5], [443, 16.2, .5], [443, 13.8]], { z: -34.5, n }); g.plate([[435, -48], [435, -64, 3], [444.4, -66.6, 3], [444.4, -48]], -4, 4, { b: 1, holes: g.far ? [] : [pad(3.8, 9, 1.8, 439.8, -57.6)] });

    /* BELOW THE RECEIVER: the trigger's housing and guard, the grip with its level ribs */
    g.is('smooth'); g.plate([[-34, -9.4, 1], [-34, -47.4], [-84, -47.4, 2], [-79, -38, 5], [-66, -19.6, 8], [-42, -9.4, 5]], -15.4, 15.4, { b: 5, bh: 5, round: 3 });
    g.plate([[-54, -46], [-44, -58, 5], [-22, -61, 4], [36, -57.6, 4], [60, -55.4, 3], [77, -50, 2], [77, -46]], -12.4, 12.4, { b: 1.2 });
    g.wire([[-22, 0, -72], [-13, 0, -84], [1, 0, -87.6], [17, 0, -86.4], [30, 0, -78], [43, 0, -65.6], [57, 0, -57], [72, 0, -52]], rect(-1.6, -6, 1.6, 6, .9), { r: 9, up: [0, 1, 0] });
    g.on('trigger', () => g.is('sheet', () => blade(g, [[-1, -55], [-7, -63], [-8.6, -71.6], [-4, -80], [2.4, -83]], [[1, -84.2], [-8.4, -79.6], [-14.6, -71], [-14, -61], [-11, -55]], 3.6)));
    g.near(() => { g.is('steel', () => pin(g, -21, -65, -12, 12, 3.8, { out: 1.2, dish: 1 })); g.is('red', () => g.lathe([[-12.4, 3.9], [-12.9, 3.9], [-12.9, 2.8], [-12.4, 2.8]], { ax: 'y', y: -21, z: -65, n: 18 })); });
    const rb = ribs(.31, .93, 17, .9);
    form(g, [[-66, -47], [-74, -60], [-79, -76], [-79.6, -90], [-89, -114], [-100, -139], [-108.6, -159], [-107, -164]], [[-22, -47], [-15, -70], [-14, -82], [-24, -95], [-34, -118], [-41, -140], [-45, -158], [-42, -176.6]], [12.6, 13, 14, 15, 15.6, 16.2, 17, 17.4], { p: 2.7, smooth: 3, c1: 1.6, ...(g.far ? {} : rb) });
    form(g, [[-64, -47], [-86, -50], [-101, -60], [-109, -72]], [[-66, -66], [-83, -66.6], [-94, -73], [-102, -78]], [13, 11.4, 9, 6], { p: 2.6, smooth: 3, c1: 2 });

    /* THE STOCK, on its bright tube: run out, as it is for a man in no armour */
    g.is('steel'); g.bar([X(-66), 0, -38.6], [X(-136), 0, -57.6], 8, { n: g.far ? 7 : 18 });
    g.is('smooth'); const dx = X(-291) - X(-127), dz = -42.6, L = hypot(dx, dz); g.frame([X(-127), 0, -54.8], [dx, 0, dz], [0, 0, 1], () => g.spin([[0, 8.2], [0, 12, 1], [5, 12.8, .8], [7, 12.8, .5], [8, 11.8, .4], [46, 13.4], [L, 16.6], [L, 0]], { n }));
    g.plate([[-297, -34.4], [-272, -35.4, 3], [-269, -62, 9], [-267, -108, 7], [-277, -122, 9], [-283, -152, 3], [-297, -161]].map((p) => [X(p[0]), p[1], p[2]]), -15.4, 15.4, { b: 3, bh: 3, round: 3, holes: g.far ? [] : [pad(4.6, 33, 2.2, X(-277.4), -66)] });
    g.is('steel', () => g.plate([[-285, -124, 1], [-283, -112, 3], [-263, -111, 2], [-268, -122, 8], [-275, -138, 6], [-279, -151, 2], [-285, -152, 1]].map((p) => [X(p[0]), p[1], p[2]]), -2.4, 2.4, { b: .6, holes: g.far ? [] : [g.circle(X(-276.6), -121.4, 4.6)] }));
    g.plate([[-271, -34, 5], [-104, -8.6, 5], [-95.6, -10, 3], [-97, -18, 4], [-126, -36.6, 9], [-150, -49.6, 4], [-162, -52, 4], [-163, -45, 3], [-170, -40.6, 4], [-184, -45.4, 6], [-191, -56, 5], [-192, -73.6, 4], [-206, -80.4, 9], [-231, -83.4, 16], [-253, -73.6, 18], [-268, -54, 12]].map((p) => [X(p[0]), p[1], p[2]]), -17.6, 17.6, { b: 4.4, bh: 5, round: 4 });
    g.is('rubber'); g.plate([[-321, -39, 5], [-312, -35, 3], [-296, -33.6, 1], [-296, -162.6, 1], [-317, -167, 5], [-323, -146, 20], [-329.4, -96, 60], [-328, -56, 20]].map((p) => [X(p[0]), p[1], p[2]]), -17, 17, { b: 4, bh: 5, round: 4 });
    g.near(() => { for (let i = 0; i < 13; i++) { const z = -48 - i * 8.6, e = Math.pow((z + 100) / 60, 2) * 4.4; g.box(X(-329.8 + e), X(-322 + e), -12, 12, z - 1.6, z + 1.6, .8); } });
  }

  /* ==== THE PUMP (870) =====================================================================================================
     Steel and wood, no rear sight: he looks along the top of the receiver to a bead at the muzzle. */
  function r870(g: any, s: any) {
    const b = s.held ? s.held.butt * 1000 : -325, end = s.muzzle * 1000, n = g.far ? 9 : 26, k = (b + 24) / (-350 + 24), X = (x: number) => x > -24 ? x : -24 + (x + 24) * k, wood = s.wood || 'wood';
    /* THE RECEIVER, milled from one block */
    g.is('blued'); const R = bake([[-14.4, -39.4, 1.2], [14.4, -39.4, 1.2], [14.4, 13.4, 13], [-14.4, 13.4, 13]], g.far);
    g.loft([capped(-23, R, .2), capped(-11, R, 4.2), capped(3, R, 8), capped(15, R, 10.8), capped(26, R, 12.6), capped(34, R)], { c0: .5 });
    g.skin(R, 33.9, 163, 2, [{ y: 14.4, z: -1, x: 112.5, at: [[-10, 35.5, 9], [11, 35.5, 9], [11, -35.5, 9], [-10, -35.5, 9]], o: .5 }], { no0: true, in: .16, b1: .6 });
    g.plate(R, 162, 163.2, { ax: 'x', b: 0 });
    g.near(() => { for (const [x, z, r] of [[-7, -25, 2.9], [42, -25, 2.6]]) pin(g, x, z, -14.4, 14.4, r, { out: .25, dish: .5 }); text(g, 'CAL. 12', [104, -14.42, -14], [0, -1, 0], [0, 0, 1], 4.4); text(g, 'NO. S 730 418 V', [56, -14.42, -35], [0, -1, 0], [0, 0, 1], 3); });
    /* THE BOLT, polished, and the two bars that draw it back: they are part of the fore-end */
    g.on('bolt', () => {
      g.is('nickel'); /* sloped at the back, as the receiver over it is */ g.lathe([[70, 0], [70, 4, .8], [99, 11.2, 5], [146, 11.2, .6], [146, 8.6, .4], [144.6, 8.2], [144.6, 0]], { n: g.far ? 8 : 28 });
      g.near(() => { g.is('steel', () => { g.box(96, 146.2, 8.8, 11.7, 3.4, 7, .5); }); g.is('soot', () => g.box(80, 95, 11.16, 11.24, -6, 3, 0, 'y-')); }); g.is('oiled', () => g.plate([[66, -22, 2], [66, -9, 2], [118, -9, 2], [118, -22, 2]], -10.6, 10.6, { b: 1 }));
    });
    g.outlet('port', [112.5, 14.4, 0], [.1, .92, .38], 13, 1, 1, 1);
    mouth(g, [[97, -9.6, 3], [146, -9.6, 3], [152, -6, 5], [152, 6, 5], [146, 9.6, 3], [97, 9.6, 3]], -39.4); g.near(() => g.is('sheet', () => g.plate([[60, -36], [146, -35], [146, -36.8], [60, -38]], -8.6, 8.6, { b: .3 })));

    /* THE BARREL and the magazine */
    g.is('blued'); g.spin([[162, 13], [168, 13, .6], [170, 12, .5], [186, 11.6], [260, 10.9], [end - 30, 10.6]], { n }); crown(g, end - 30, end, 10.6, 9.2, { round: .5 });
    const mz = -29.8; g.lathe([[160, 0], [160, 12.7], [434, 12.7], [434, 0]], { z: mz, n }); g.spin([[424, 12.7], [424, 14.6, .6], [433.6, 14.6, .6], [433.6, 12.7]], { z: mz, n }); g.plate([[425, -17], [425, -7], [433, -7], [433, -17]], -3.4, 3.4, { b: .7 });
    g.lathe([[434, 0], [434, 13.4, .5], [438, 13.4, .5], [439, 12.4, .4], [440, 13, .4], [448, 12.6, 2], [451, 9.4, 1.6], [451, 0]], { z: mz, n }); g.near(() => { for (let i = 0; i < 26; i++) g.round(0, mz, i / 26 * 2 * PI, () => g.box(440.4, 447, -.8, .8, 12.3 + mz, 13.5 + mz, .3, 'z-')); });
    g.on('post', () => { g.is('steel'); g.lathe([[10, 0], [10, 1.5], [12.4, 1.5, .4], [12.4, 0]], { ax: 'z', y: 618, n: 10 }); g.is('brass'); g.lathe([[11.2, 0], [11.4, 1.2, .4], [12.2, 1.75, .5], [13.4, 1.75, .6], [14.4, .9, .5], [14.4, 0]], { ax: 'z', y: 618, n: g.far ? 6 : 14 }); });

    /* THE FORE-END, twenty grooves a side for a wet hand, and its bars */
    g.on('pump', () => g.move(0, 0, 4, () => {
      g.is(wood); const F = (w: number, d: number): number[][] => { const h = [[w - 7, -5, 3, 2], [w - .6, -13, 6, 3], [w, -20.6, 0], [w - d, -22, 0], [w - d, -49.4, 0], [w - .8, -50.8, 0], [w - 8, -56.6, 7, 4]]; return h.concat(h.slice().reverse().map((p) => [-p[0], p[1], p[2], p[3]])); };
      const st: any[] = [], sec = (x: number, w: number, d = 0) => st.push({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: F(w, d) });
      sec(250, 18.4); sec(252, 19.6); if (!g.far) for (let i = 0; i < 20; i++) { const x = 274 + i * 6.7; sec(x, 20); sec(x + .7, 20, 1.5); sec(x + 1.9, 20, 1.5); sec(x + 2.6, 20); } sec(424, 19.6); sec(429, 18.4); sec(431.6, 16.6); g.loft(st, { c0: .5, c1: .5 });
      g.is('sheet'); g.both(() => g.box(74, 256, 8.8, 11, -20.6, -14.6, .4)); g.spin([[246.4, 13], [246.4, 15.2, .5], [250.4, 15.2, .5], [250.4, 13]], { z: -33.8, n });
    }));

    /* THE TRIGGER'S PLATE, one casting with its guard */
    g.move(0, 0, 4, () => {
    g.is('anod'); g.plate([[-19, -42.6], [-19, -49, 2], [-10, -52, 4], [30, -50.4, 4], [58, -48.4, 3], [78, -44.8, 1], [78, -42.6]], -9.4, 9.4, { b: .8 });
    g.wire([[-16, 0, -46], [-15.4, 0, -58], [-8, 0, -68.6], [3, 0, -72], [19, 0, -71.4], [33, 0, -65.4], [45, 0, -55.6], [58, 0, -48]], rect(-1.6, -5.6, 1.6, 5.6, .9), { r: 8, up: [0, 1, 0] });
    g.on('trigger', () => g.is('blued', () => blade(g, [[7, -49], [2.4, -55], [2.2, -61], [8, -67.6]], [[6, -68.8], [-1.6, -63], [-2.8, -56], [0, -49]], 3.2))); g.near(() => pin(g, -9.4, -47.4, -9.4, 9.4, 3.4, { out: 1.6, dish: .8 }));

    /* THE STOCK: a full wrist, a pistol grip with its cap, and a thick rubber pad with daylight through it */
    const T = [[-24, -5], [-38, -9.6], [-52, -16.4], [-66, -23.6], [-78, -28.6], [-90, -30.4], [-100, -29.8], [-117, -26.6], [-138, -28.6], [-180, -34], [-245, -41], [-316, -47.4]], U = [[-18.6, -43.6], [-33, -49.6], [-46, -55.4], [-58, -62.6], [-68, -73], [-78, -88], [-83, -98.4], [-102, -97.4], [-121, -90.4], [-169, -99.6], [-245, -130], [-318, -156]], W = [14.6, 15, 15.6, 16.2, 16.4, 16.4, 16.6, 17.4, 18.4, 19.6, 20.6, 20.8];
    g.is(wood); form(g, T.map((p) => [X(p[0]), p[1]]), U.map((p) => [X(p[0]), p[1]]), W, { p: (x: number) => 2.3 + .5 * min(1, max(0, (-x - 90) / 120)), smooth: 3, c0: .4, c1: .3 });
    g.near(() => { g.is('smooth', () => g.frame([X(-91.6), 0, -98], [-.05, 0, -1], [1, 0, 0], () => g.plate(K.oval(-9.4, 9.4, 12.6, 2.6, 22), -.6, 1.2, { ax: 'x', b: .5 }))); });
    /* (the pad is as round as the wood in front of it, so it is made in three: a rounded head, a rounded toe, and between them
       a straight length that the triangles go through from side to side) */
    const back = (z: number) => lerp([[-168, -346], [-160, -350], [-140, -349.4], [-76, -346.4], [-62, -343.6], [-54, -339.6], [-48, -332]], z), front = (z: number) => lerp([[-158, -318.6], [-47, -315.8]], z), pw = (z: number) => lerp([[-169, 9], [-166.6, 13.4], [-162, 17], [-154, 19.8], [-144, 20.7], [-64, 20.7], [-56, 18.8], [-50.6, 14.4], [-47.4, 8.4]], z);
    const cap = (zs: number[], c0: number, c1: number) => form(g, zs.map((z) => [X(back(z)), z]), zs.map((z) => [X(front(max(-158, z)) + (z < -158 ? (z + 158) * 1.6 : 0)), z]), zs.map(pw), { r: 2.2, smooth: 0, c0, c1 });
    g.is('rubber'); cap([-47.4, -49, -51, -54, -58, -61.6], .4, 0); cap([-141.4, -146, -152, -157, -161, -164.6, -167.4], 0, .8);
    const holes: number[][][] = []; if (!g.far) for (let i = 0; i < 12; i++) for (const c of [0, 1]) { const z = -66 - i * 6.4, x = back(z) + 7.4 + c * 8.4, u = i % 2 ? 1 : -1; holes.push([[X(x - 3.2), z - 2.3 * u, .4], [X(x + 3.2), z - 2.3 * u, .4], [X(x), z + 2.6 * u, .4]]); }
    g.plate([[back(-61.6), -61.6, 0], [front(-61.6), -61.6, 0], [front(-141.4), -141.4, 0], [back(-141.4), -141.4, 0], [back(-110), -110, 0], [back(-76), -76, 0]].map((p) => [X(p[0]), p[1], p[2]]), -20.7, 20.7, { b: .8, holes, deep: .3 });
    });
  }

  /* ==== THE 84 MM =========================================================================================================
     A Carl Gustaf M3: a rifled steel liner wound in glass and carbon, open at both ends. Its sight stands out to the left, where the
     gunner's head is, so here the bore lies to the right of the sight line (`boreY`) and not only under it. The cone behind is on
     a hinge along its left side: it is swung clear for the empty case to come out and the next round to go in. */
  function gustaf(g: any, s: any) {
    const n = g.far ? 14 : 40, O = 340, by = (s.boreY || .08) * 1000, sz = s.sightH * 1000;
    g.move(0, by, 0, () => g.move(O, 0, 0, () => {
      /* THE TUBE, and what is bound round it */
      g.is('od'); g.spin([[-852, 43.6], [-852, 47, 1], [-700, 47.4], [-420, 48.4, .5], [-300, 48.4], [-190, 47.4, .5], [-16, 47, .4], [-15.2, 46.2, .3], [-13.4, 46.2, .3], [-12.6, 47.6, .5], [0, 47.6, 1.4], [0, 44.4]], { n });
      g.plate(g.circle(0, 0, 46.4), -1.2, -.4, { ax: 'x', holes: [g.far ? g.circle(0, 0, 42) : lands(42, 24, 1.7)], nowall: true, b: 0, nolo: true }); g.is('sheet', () => rifled(g, -.4, 42, 24, 1.7, 430, 4.2));
      /* the chamber, seen from behind with the cone swung aside: bare metal, a step, and the rifling beyond; and the ring the cone locks to,
         with the two lugs its hinge turns in */
      g.is('sheet', () => g.frame([-852, 0, 0], [-1, 0, 0], [0, 0, 1], () => g.spin([[-.2, 44.4], [-1, 43.6], [-212, 43.4], [-217, 42], [-424, 42]], { n, mouth: 0, a: 44 })));
      g.is('od'); g.spin([[-852.4, 46], [-852.4, 50.4, 1], [-828, 50.4, 1], [-827, 47.6, 1], [-819, 47.6, 1], [-818, 46]], { n });
      for (const L of [[[-73, 7, 4], [-73, 21, 4], [-41, 26], [-45, 6]], [[-73, -33, 4], [-73, -19, 4], [-44.6, -14], [-38, -31.6]]]) g.plate(L, -850, -830, { ax: 'x', b: 1.2 });
      g.near(() => { g.is('sheet', () => pin(g, -838, 34, -46, -36, 9, { out: 0, dish: .4, n: 24 })); text(g, 'M3-D', [-836, 50.6, -14], [0, .96, -.27], [0, .27, .96], 6, { mat: 'white' }); });
      g.outlet('muzzle', [0, 0, 0], [1, 0, 0], 42, .10, .15, 1);
      g.near(() => { for (const x of [-120, -196]) g.spin([[x - 5, 47.3], [x - 4.6, 48.2, .4], [x + 4.6, 48.2, .4], [x + 5, 47.2]], { n }); });
      /* the pad his cheek and shoulder lie against: thick at the back below, cut away in front for the shoulder's rest */
      g.is('rubber'); const P = (lo: number, w: number) => { const q: number[][] = [], m = g.far ? 10 : 32; for (let i = 0; i < m; i++) { const a = i / m * 2 * PI, z = cos(a), y = sin(a), h = z > 0 ? 41 + 9 * Math.pow(Math.abs(y), .7) : lo; q.push([w * y, h * z, -1]); } return q; }, pd = (x: number, lo: number, w: number) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: P(lo, w) });
      g.is('odDark'); g.loft([pd(-700, 56, 52), pd(-697, 59.6, 54.6), pd(-624, 60, 54.6), pd(-620, 57, 54)], { c0: .4, c1: .4 }); g.loft([pd(-622, 49.4, 54), pd(-432, 49.4, 52.6), pd(-428, 48.8, 50)], { c0: .3, c1: .3 });
      for (const [x, w, r] of [[-421, 9, 50.6], [-705.6, 9, 53]]) { g.is('rubber'); g.spin([[x - w / 2, r - 4], [x - w / 2, r, 1], [x + w / 2, r, 1], [x + w / 2, r - 4]], { n }); } g.is('od'); g.spin([[-722, 46], [-722, 51.6, 1], [-711.4, 51.6, 1], [-711.4, 46]], { n }); g.spin([[-429, 46], [-429, 50, .6], [-426, 50, .6], [-426, 46]], { n }); g.spin([[-416, 46], [-416, 50.6, .6], [-405, 50, .6], [-404, 46]], { n });
      g.is('rubber'); g.spin([[-815, 46], [-815, 50.4, 1.4], [-776, 51.4, 1.4], [-776, 46]], { n });
      g.is('od'); for (const [x, z] of [[-746, 50], [-274, 47]]) g.plate([[x - 13, z - 4], [x - 9, z + 6, 5], [x - 6, z + 15, 5], [x + 6, z + 15, 5], [x + 9, z + 6, 5], [x + 13, z - 4]], -3, 3, { b: .8, holes: g.far ? [] : [g.circle(x, z + 9.4, 3.2)] });

      /* THE HANDLE it is carried by */
      const HA = [[-676, 52], [-660, 58], [-648, 71], [-634, 86], [-622, 97], [-612, 99.6], [-585, 100], [-550, 100.4], [-524, 101.2], [-513, 99], [-501, 88], [-488, 73], [-477, 60], [-464, 56], [-446, 53.4]], HB = [[-676, 43], [-650, 44], [-634, 58], [-634, 71], [-622, 82], [-613, 87.4], [-588, 84], [-560, 82.4], [-534, 86], [-520, 88.4], [-510, 82], [-499, 69], [-499, 58], [-480, 44], [-446, 43]];
      g.is('od'); form(g, HA, HB, [15, 14, 11, 9.4, 9, 9.6, 11, 11.6, 11, 9.6, 9, 9.4, 11, 14, 15], { p: 2.6, smooth: 2, c0: .4, c1: .4, n: g.far ? 8 : 16 });

      /* THE TRIGGER: a box under the tube, a guard folded from strip, a moulded grip */
      g.is('sheet'); g.plate([[-352, -45], [-352, -72, 1], [-248, -72, 1], [-246, -45]], -13, 13, { b: .8 }); g.is('od'); g.plate([[-309, -44.6], [-309, -56, 2], [-249, -56, 2], [-249, -44.6]], -15.4, 15.4, { b: .8 });
      g.is('sheet'); g.wire([[-248.6, 0, -66], [-248.6, 0, -82], [-257.4, 0, -104], [-309, 0, -105.6]], rect(-1.5, -8, 1.5, 8, .7), { r: 5, up: [0, 1, 0] });
      g.on('trigger', () => blade(g, [[-279, -70], [-279.4, -80], [-276, -90], [-272.4, -97.4]], [[-275.4, -98], [-280.4, -91], [-284.4, -81], [-284.6, -70]], 4));
      g.near(() => { pin(g, -289, -64, -13, 13, 3, { out: .4, dish: .6 }); pin(g, -331, -62, -13, 13, 3, { out: .4, dish: .6 }); text(g, 'S', [-347, -13.02, -66], [0, -1, 0], [0, 0, 1], 5, { mat: 'white' }); g.on('selector', () => { g.lathe([[13, 0], [13, 6, .5], [16, 6, .8], [16, 0]], { ax: 'y', y: -322, z: -62, n: 16 }); g.plate([[-326, -60, 2], [-318, -58, 2], [-303, -72, 2], [-306, -76, 2]], 15, 18, { b: .7 }); }); });
      g.is('od'); form(g, [[-346, -71], [-359, -73.6], [-361, -78], [-353, -86], [-352.6, -98], [-356, -125], [-360, -150], [-366, -158], [-366, -162]], [[-309, -71], [-308.4, -74], [-308.2, -78], [-308, -88], [-309.4, -102], [-311, -125], [-313.6, -150], [-314, -164], [-313.4, -171]], [14, 15, 15.6, 16, 16, 16.4, 16.8, 18, 18], { p: 2.9, smooth: 2, c1: 1.4 });
      g.near(() => screw(g, [-334, -16.4, -118], [0, -1, 0], 3.4, .6, { slot: true }));
      /* the cocking lever, on the right, pushed forward with the thumb */
      g.on('hammer', () => { g.is('sheet'); g.plate([[-352, 22, 3], [-352, 30, 3], [-300, 30, 3], [-300, 22, 3]], 46, 49.6, { b: .8 }); g.lathe([[47, 0], [47, 5], [60, 5, .8], [62, 8, 1.4], [70, 8, 2], [70, 0]], { ax: 'y', y: -344, z: 26, n: g.far ? 7 : 18 }); }); g.is('od'); g.plate([[-362, 18, 4], [-362, 34, 4], [-214, 34, 4], [-214, 18, 4]], 42.4, 47, { b: 1.4 });

      /* THE FRONT GRIP */
      g.is('od'); g.lathe([[-173, 0], [-173, 24, 1.6], [-169, 24, 1.6], [-167, 21], [-120, 20.4], [-62, 20.6, 1.5], [-56, 24.6, 2], [-49, 25.4]], { ax: 'z', y: -129, n: g.far ? 9 : 28, ends: true }); boss(g, -129, 0, -49.1, 25.4, 47.4, 28);

      /* THE SHOULDER'S REST and the socket of its one leg, run in: slid along the tube until its pad is against the front of his
         shoulder, whose middle is 45 cm from the back end (ragdoll.ts GUNS) */
      g.move(62, 0, 0, () => { g.plate([[-600, -46], [-600, -152, 2], [-581, -152, 3], [-560, -152, 2], [-560, -46]], -2.4, 2.4, { b: .6 }); g.is('sheet'); g.plate(rect(-600, -67, -561, -55, 1), -15, 15, { b: .8 }); g.near(() => { g.is('sheet'); for (const y of [15, -15]) for (const x of [-591, -571]) screw(g, [x, y, -61], [0, Math.sign(y), 0], 5, 1.4, { slot: true }); for (const [x, z] of [[-573, -82], [-589, -98], [-572, -142]]) g.both(() => g.frame([x, 2.4, z], [0, 1, 0], [0, 0, 1], () => g.plate(K.outline([0, 1, 2, 3, 4, 5].map((i) => [6.4 * sin(i * PI / 3), 6.4 * cos(i * PI / 3)])), 0, 4, { ax: 'x', b: .8, nolo: true }))); });
      g.is('rubber'); form(g, [[-627, -62], [-632, -70], [-622, -86], [-614, -104], [-609, -126], [-606, -149]], [[-618, -58], [-621, -68], [-611, -84], [-602, -104], [-598, -126], [-597, -150]], [17, 20, 22, 22, 21, 18], { p: 3, smooth: 3, c0: 1.6, c1: 1.6 }); g.is('od'); g.plate([[-616, -52, 3], [-616, -72, 3], [-600, -112, 4], [-600, -52]], -13, 13, { b: 1 }); g.plate([[-603, -146, 2], [-603, -153, 2], [-566, -153, 1], [-566, -141, 1]], -12, 12, { b: .8 });
      g.lathe([[-156, 0], [-156, 19.6, 1], [-151, 19.6, 1], [-150, 17.4], [-57, 17.4, .5], [-56, 19.6, 1], [-51, 19.6, 1], [-46, 17], [-46, 0]], { ax: 'z', y: -540, n: g.far ? 8 : 26 }); g.plate([[-560, -150], [-560, -56], [-550, -56], [-550, -150]], -7, 7, { b: .8 }); g.is('rubber'); g.lathe([[-190, 0], [-190, 12, 3], [-184, 16, 1.4], [-155, 16], [-155, 0]], { ax: 'z', y: -540, n: g.far ? 8 : 24 }); g.is('sheet', () => { g.mirror(() => pin(g, -540, -120, 12, 21, 11, { out: 1, dish: .6, n: 26 })); }); });

      /* THE SIGHTS, raised: they stand on the left of the tube and lean out to where his eye is */
      const lean = Math.atan2(by - 57, sz + 6), arm = (x: number, f: () => void) => g.move(x, -57, -6, () => g.round(0, 0, -lean, f)), top = hypot(by - 57, sz + 6);
      g.is('sheet'); g.plate([[-354, -50, 1], [-354, 22, 1], [-326, 22, 1], [-326, -50, 1]], -57, -45, { b: .8 }); g.plate(rect(-114, -26, -56, 14, 2), -52, -45, { b: .8, holes: g.far ? [] : [rect(-108, -20, -62, 8, 2)] });
      g.near(() => { for (let i = 0; i < 22; i++) g.is(i % 5 ? 'mark' : 'white', () => g.box(-350, i % 5 ? -346.6 : -344, -57.05, -57, -40 + i * 2.6, -39.6 + i * 2.6, 0, 'y+')); for (let i = 0; i < 16; i++) g.is(i % 4 ? 'yellow' : 'white', () => g.box(i % 4 ? -334 : -337, -331, -57.05, -57, -36 + i * 3.2, -35.6 + i * 3.2, 0, 'y+')); });
      g.lathe([[-62, 0], [-62, 11, 1], [-52, 11, 1], [-51, 6], [-44, 6], [-44, 0]], { ax: 'z', y: -340, z: -51, n: g.far ? 8 : 26 }); g.near(() => { for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; g.turn([-340, -51, 0], [0, 0, 1], a, () => g.box(-330, -328.6, -51.8, -50.2, -61, -53, .3, 'x-')); } });
      arm(-340, () => { g.box(-3, 3, -5, 5, -4, top - 24, .8); g.on('leaf', () => { g.box(-1.4, 1.4, -1.8, 1.8, top - 26, top - 5, .4); g.plate(g.circle(0, top, 5.6), -1.4, 1.4, { ax: 'x', holes: [g.circle(0, top, 1.1)], b: .5 }); }); g.near(() => { g.lathe([[4.6, 0], [4.6, 6.4, .6], [10, 6.4, .8], [10, 0]], { ax: 'y', y: 0, z: top - 32, n: 18 }); g.lathe([[-10, 0], [-10, 3.4, .6], [-4.6, 3.4], [-4.6, 0]], { ax: 'y', y: 0, z: top - 32, n: 14 }); }); });
      arm(-85, () => { g.box(-2.6, 2.6, -8, 8, -6, 14, .8); g.plate([[-11, 12, 3], [-11, top + 11, 2], [-7.4, top + 11, 1.4], [-7.4, top - 24, 3], [7.4, top - 24, 3], [7.4, top + 11, 1.4], [11, top + 11, 2], [11, 12, 3]], -1.6, 1.6, { ax: 'x', b: .5 }); g.lathe([[-3, 0], [-3, 8, .8], [3, 8, .8], [3, 0]], { z: 0, n: g.far ? 8 : 20 }); g.on('post', () => { g.box(-1, 1, -1.2, 1.2, top - 25, top, .3); g.near(() => g.is('white', () => g.box(-1.06, -1, -.7, .7, top - 9, top - .6, 0, 'x+'))); }); });

      /* THE ROUND in the chamber: a case as long as a forearm, its base a ring of bare metal closed by the plate that blows out; its nose
         well down the bore. All one piece, as the loader slides it in from behind. */
      g.on('round', () => g.move(13.4, 0, 0, () => {
        const m = g.far ? 12 : 34; g.is('warhead'); g.lathe([[-640, 0], [-640, 40.4], [-470, 40.8, 1], [-466, 40.4], [-430, 36, -1], [-400, 27, -1], [-384, 19], [-378, 18, 1], [-350, 17, 2], [-346, 12, 1], [-346, 0]], { n: m, in: 0 }); g.is('yellow', () => g.spin([[-478, 40.7], [-470, 40.9]], { n }));
        g.is('od', () => g.spin([[-822, 41.4], [-640, 41.4], [-634, 41.2, 1], [-633, 39.8]], { n: m })); g.is('alu', () => { g.lathe([[-866, 0], [-866, 14], [-864.6, 15, .4], [-864.6, 36], [-866, 37, .5], [-866, 41.6, .8], [-862, 41.9, .6], [-823, 41.9, .5], [-822, 41.3], [-822, 0]], { n: m }); });
        g.is('soot', () => g.lathe([[-866.1, 0], [-866.1, 7], [-865, 7], [-865, 0]], { n: g.far ? 6 : 16 }));
      }));
      /* THE CONE BEHIND, on its hinge */
      s.breech = [by - 63, -6, 2.45];
      g.on('venturi', () => {
        g.is('od'); g.spin([[-868, 38], [-868, 47.4, 1], [-853, 47.4, .8], [-853, 38]], { n }); g.is('sheet', () => g.spin([[-853, 42.4], [-868, 42.4]], { n, in: .3 })); g.is('od');
        g.plate([[-63, -15, 2], [-63, 3, 2], [-40, 10], [-40, -22]], -867, -854, { ax: 'x', b: 1 });
        g.frame([-1065, 0, 0], [-1, 0, 0], [0, 0, 1], () => { g.spin([[-210, 38], [-203, 42.4, 1], [-190, 43], [-26, 61, .4]], { n }); g.is('rubber', () => g.spin([[-26, 60], [-24.6, 63.6, 1], [-6, 65.4, 1], [-5, 62]], { n })); g.is('od', () => g.spin([[-7, 62], [-6, 64.2, .6], [0, 63.4, 2], [-1.4, 59.6, 1], [-22, 57.6]], { n })); g.is('sheet', () => g.spin([[-20, 57.8], [-120, 46], [-180, 38], [-192, 36.4, 3], [-198, 40]], { n, mouth: 0, a: 44 })); });
        g.outlet('muzzle', [-1065, 0, 0], [-1, 0, 0], 57, .90, .85, 1.35);
        /* the hinge's barrel, the lever that turns the lock, and its knob */
        g.is('od'); g.lathe([[-878, 0], [-878, 11, 1], [-830, 11, 1], [-830, 0]], { y: -63, z: -6, n: g.far ? 7 : 20 }); g.is('sheet'); g.lathe([[-890, 0], [-890, 9, 1], [-878, 9], [-878, 0]], { y: -63, z: -6, n: g.far ? 7 : 16 });
        g.plate([[-866, 50, 3], [-864, 66, 4], [-857, 73, 4], [-828, 74, 3], [-817, 68, 3], [-817, 53, 2], [-826, 53, 2], [-829, 66, 2], [-848, 66, 3], [-853.6, 58, 4], [-853.6, 40], [-866, 40]], -8, 4, { b: 1 }); g.lathe([[52, 0], [52, 5], [66, 5], [70, 4], [70, 0]], { ax: 'z', y: -824, z: -2, n: 10 }); g.is('smooth', () => { const m = g.far ? 6 : 12, q: number[][] = []; for (let i = 0; i <= m; i++) { const a = i / m * PI; q.push([82 - 14.4 * cos(a), i && i < m ? 14.4 * sin(a) : 0, -1]); } g.lathe(q, { ax: 'z', y: -824, z: -2, n: g.far ? 9 : 26, in: 0 }); });
      });
    }));
    /* (a sight's line is what every weapon's figures are measured from, so the bore's own place goes with them) */
    s.boreY = by / 1000;
  }

  /* ==== THE RPG-7 =========================================================================================================
     Forty millimetres of steel tube with a wooden jacket where his cheek and shoulder come against it, and a bell behind. */
  function rpg7(g: any, s: any) {
    const n = g.far ? 10 : 30, O = 300;
    g.move(O, 0, 0, () => {
      /* THE TUBE, its thick middle, and the bell */
      g.is('enamel'); g.spin([[-340, 21.6], [-20, 21.8, .4], [-16, 22.6, .4], [0, 22.6, 1.2], [0, 20.6, .3]], { n }); g.is('sheet', () => g.spin([[-.3, 20.6], [-60, 20.2], [-330, 20.2]], { n, mouth: 0 }));
      g.outlet('muzzle', [0, 0, 0], [1, 0, 0], 20.4, .10, .12, 1);
      g.spin([[-326, 28], [-326, 32.4, 1], [-226, 32.4, 5], [-211, 23.4, 3], [-206, 21.6]], { n });
      g.frame([-950, 0, 0], [-1, 0, 0], [0, 0, 1], () => { g.spin([[-204, 26], [-199, 26.6, 1], [-196, 26.6, 1], [-195, 22.6, .4], [-190, 22.8], [-45, 42.4, .5], [-37, 44, 1], [-22, 44.6, 2], [-16, 48, 4], [-5, 66.4, 1.4], [-1, 66.6, 1], [-7, 50, 5], [-16, 42.6, 3], [-22, 41.8]], { n }); g.is('sheet', () => g.spin([[-20, 42], [-150, 24], [-190, 20.6], [-330, 20.2]], { n, mouth: 0, a: 34 })); });
      g.outlet('muzzle', [-950, 0, 0], [-1, 0, 0], 42, .90, .88, 1.35);
      /* THE JACKET: two halves of wood, held by three bands, a gap along the bottom of it */
      g.is('wood'); g.lathe([[-748, 21], [-748, 26.4, 1], [-736, 27.6], [-600, 28.2, -1], [-572, 28.8, -1], [-552, 30.6, -1], [-530, 34, -1], [-510, 36.2, -1], [-490, 37, -1], [-360, 36.4], [-334, 35.6, 2], [-325, 31, 2], [-325, 21]], { n, in: 0 });
      g.near(() => { g.is('crack', () => { for (const [a, w] of [[PI, 2.4], [0, .5]]) for (const [x0, x1, r0, r1] of [[-746, -600, 26.9, 28.3], [-600, -552, 28.3, 30.7], [-552, -510, 30.7, 36.3], [-510, -490, 36.3, 37.1], [-490, -328, 37.1, 35.8]]) g.round(0, 0, a, () => { const v = (x: number, y: number, r: number) => g.vert(x, y, r + .06, 0, 0, 1, 0, .6); g.quad(v(x0, -w, r0), v(x1, -w, r1), v(x1, w, r1), v(x0, w, r0)); }); }); });
      g.is('sheet'); for (const [x, r] of [[-351, 36.6], [-598, 28.3], [-739, 27.7]]) { g.spin([[x - 5, r - 1], [x - 5, r + 1.7, .5], [x + 5, r + 1.7, .5], [x + 5, r - 1]], { n }); g.near(() => { g.box(x - 6, x + 6, -6, 6, r, r + 6.4, 1); pin(g, x, r + 3.6, -8.4, 8.4, 2.2, { out: 1.4, dish: .5 }); }); } g.lathe([[-770, 0], [-770, 7, 1], [-757, 7, 1], [-757, 0]], { z: -28, n: 12 }); g.near(() => { screw(g, [-759, -6.4, -30], [0, -1, 0], 4.6, 1.6, { slot: true }); g.wire([[-757, 0, -26], [-778, 0, -27], [-786, 0, -31], [-783, 0, -37], [-776, 0, -38]], 1.6, { r: 4, n: 8 }); });

      /* THE REAR SIGHT, raised, with its slide run up for the range, and the front one */
      const sz = s.sightH * 1000, hx = -300;
      g.is('sheet'); g.plate([[-314, 28], [-314, 40, 2], [-306, 44, 3], [-294, 44, 3], [-288, 38, 2], [-242, 37, 2], [-238, 28]], -11, 11, { b: 1 }); g.near(() => g.both(() => pin(g, hx, 40, 6, 11, 3, { out: 1, dish: .5 })));
      const w = 11, d = 4.4, nw = 1.7;                                     // the notch the 'rpg7' picture has (pov-weapons.ts REAR)
      g.on('leaf', () => { g.plate([[-7.4, 38], [-7.4, sz + 21, 2], [7.4, sz + 21, 2], [7.4, 38]], hx + .4, hx + 2.6, { ax: 'x', b: .5, holes: g.far ? [] : [rect(-4, 46, 4, sz + 15, 1)] }); g.plate([[-w, sz - 11, 1.4], [-w, sz, 1], [-nw, sz, .2], [-nw * .7, sz - d, .8], [nw * .7, sz - d, .8], [nw, sz, .2], [w, sz, 1], [w, sz - 11, 1.4]], hx - 1.4, hx + .4, { ax: 'x', b: .4 }); g.near(() => g.both(() => pin(g, hx - .4, sz - 6, w - 1, w + 4, 3, { out: 0, dish: .5 }))); });
      g.plate([[-74, 20], [-74, 29, 2], [-60, 31, 2], [-30, 31, 2], [-18, 28, 2], [-18, 20]], -9.4, 9.4, { b: 1 }); g.near(() => { g.both(() => pin(g, -29, 27.4, 5, 9.4, 2.6, { out: 1, dish: .5 })); });
      g.plate([[-6, 26, 1], [-7.4, 34, 3], [-8.4, sz - 9, 3], [-7, sz + 5, 4], [0, sz + 9, 5], [7, sz + 5, 4], [8.4, sz - 9, 3], [7.4, 34, 3], [6, 26, 1]], -30.6, -27, { ax: 'x', b: .6, holes: g.far ? [] : [[[-4.6, sz - 14, 1.4], [-5.6, sz - 4, 3], [-4, sz + 4, 3], [0, sz + 5.4, 3], [4, sz + 4, 3], [5.6, sz - 4, 3], [4.6, sz - 14, 1.4]]] }); g.on('post', () => g.box(-29.8, -28, -.9, .9, sz - 16, sz, .3));

      /* the plate on the left that takes the telescope */
      g.plate([[-308, -2, 2], [-307, 14, 3], [-300, 16.4, 2], [-212, 14, 2], [-208, 0, 2]], -37.4, -29, { b: .9, holes: g.far ? [] : [pad(24, 8.4, 4, -275, 9.4), pad(20, 8.4, 4, -238, 8)] }); g.near(() => { for (const x of [-293, -222]) screw(g, [x, -37.4, 8], [0, -1, 0], 4.4, .8, { slot: true }); });

      /* THE TRIGGER'S HOUSING under it, the hammer he thumbs back behind, and two grips */
      g.is('sheet'); g.plate([[-206, -18], [-206, -30, 2], [-196, -44, 3], [-184, -44], [-184, -18]], -10, 10, { b: 1 }); g.plate([[-124, -18], [-124, -29, 1], [-104, -29, 2], [-104, -18]], -10, 10, { b: 1 }); g.near(() => screw(g, [-111, -10, -22.6], [0, -1, 0], 4, .8, { slot: true }));
      const H = [[-185, -20, 3], [-180, -34, 4], [-173, -60, 4], [-176, -67, 3], [-189, -72, 2], [-187, -78, 2], [-177, -82, 4], [-167, -88, 2], [-128, -80, 2], [-126, -62, 3], [-129, -40, 4], [-117, -34, 4], [-117, -20, 3]];
      g.is('alu'); g.plate(H, -11.4, 11.4, { b: 1.2 }); g.near(() => { for (const sd of [1, -1]) for (const [x, z, r] of [[-178, -26, 2.8], [-131.6, -29, 2.8], [-132, -70, 2.8], [-164, -66, 2.8], [-141, -58, 3.4]]) screw(g, [x, sd * 11.4, z], [0, sd, 0], r, .7, { slot: r < 3 }); text(g, '7П4 1966', [-133, -11.42, -48], [0, -1, 0], [0, 0, 1], 5); });
      g.wire([[-120, 0, -31], [-105, 0, -34], [-99, 0, -44], [-98, 0, -56], [-104, 0, -67], [-116, 0, -74], [-130, 0, -79]], rect(-1.7, -6, 1.7, 6, .9), { r: 7, up: [0, 1, 0] });
      g.on('trigger', () => g.is('sheet', () => blade(g, [[-126, -38], [-126.4, -47], [-122, -57], [-114, -65]], [[-116, -66.4], [-125.4, -60], [-131, -49], [-131, -38]], 3.4)));
      s.hammerPivot = [(O - 190) / 1000, 0, -s.sightH - .040]; g.on('hammer', () => g.is('sheet', () => { g.plate([[-193, -37, 2], [-186, -38, 2], [-184, -48, 3], [-176, -64, 2], [-181, -67, 2], [-191, -54, 4], [-204, -49, 3], [-206, -44, 2], [-196, -44, 3]], -4.4, 4.4, { b: 1 }); }));
      /* (its wood is cut in fine upright grooves) */
      const cut = (l: number, wd: number) => { const a: number[][] = [], m = g.far ? 0 : 9, q = (u: number, v: number, r: number) => a.push([u, v, r]); q(3.4, -wd + 1.4, -1); if (m) for (let i = 0; i < m; i++) { const u = 7 + (l - 14) * (i + .5) / m, e = (l - 14) / m; q(u - e * .2, -wd, 0); q(u - e * .12, -wd + .7, 0); q(u + e * .12, -wd + .7, 0); q(u + e * .2, -wd, 0); } else q(l / 2, -wd, -1); q(l - 3.4, -wd + 1.4, -1); q(l, -wd * .5, -1); const R = a.slice(0, -1).reverse().map((p) => [p[0], -p[1], p[2]]); return [[0, -wd * .5, -1]].concat(a, [[l, wd * .5, -1]], R, [[0, wd * .5, -1]]); };
      g.is('wood'); form(g, [[-165.6, -79], [-166, -92], [-162.6, -118], [-157.6, -146], [-154, -160], [-149, -165.4]], [[-128, -78], [-123, -92], [-118.4, -116], [-113.6, -140], [-112, -156], [-117, -165.4]], [12, 13.4, 14, 14.4, 14.2, 12], { sec: (l: number, wd: number) => cut(l, wd), smooth: 2, c1: 1.6 });
      form(g, [[-335, -31], [-331, -42], [-321, -51], [-315, -69], [-308.4, -98], [-303, -121], [-296, -128.4]], [[-271, -31], [-275.4, -43], [-277, -54], [-272.4, -74], [-267, -100], [-263, -120], [-269, -128.4]], [12, 12.6, 13.4, 14, 14.4, 14.2, 12], { sec: (l: number, wd: number) => cut(l, wd), smooth: 2, c0: .4, c1: 1.6 }); g.is('sheet'); g.plate(rect(-330, -34, -274, -28, 1), -11, 11, { b: .8 });
      g.near(() => { for (const sd of [1, -1]) for (const [x, z] of [[-138, -115], [-290, -76]]) g.is('steel', () => screw(g, [x, sd * 13.9, z], [0, sd, 0], 3.8, .7, { slot: true })); });

      /* THE ROUND: what stands out of the tube of it (PG-7V, 85 mm across) */
      g.on('round', () => {
        g.is('warhead'); const q = 332, st = [[q - 332, 19.4], [q - 306, 19.4, -1], [q - 286, 20.6, -1], [q - 180, 41.4, 3], [q - 176, 42.6, .6], [q - 152, 42.6, 2], [q - 146, 39, 3], [q - 137, 31.4, 1.6]];
        g.lathe([[0, 0], ...st, [q - 137, 0]], { n, in: 0 }); g.lathe([[q - 138, 0], [q - 138, 31], [q - 46, 13.6, 1], [q - 44, 12.2, 1], [q - 16, 11.6, 1], [q - 16, 0]], { n, in: 0 });
        g.near(() => { for (let i = 0; i < 8; i++) g.round(0, 0, i / 8 * 2 * PI, () => g.plate([[q - 132, 29], [q - 130, 31.6, 2], [q - 58, 17.2, 2], [q - 50, 13.6]], -1.7, 1.7, { b: .7 })); });
        g.is('sheet', () => { for (let i = 0; i < 6; i++) g.round(0, 0, i / 6 * 2 * PI, () => g.plate([[6, 18.6], [2, 30, 1], [8, 31, 1], [27, 19]], -4.6, 4.6, { b: .6 })); g.lathe([[q - 16, 0], [q - 16, 9, .6], [q - 4, 8.4, 1], [q - 2, 6.4, .8], [q, 5.6, .6], [q, 0]], { n: g.far ? 7 : 20, in: 0 }); });
        g.is('alu', () => g.lathe([[-24, 0], [-24, 20, .4], [1, 20, .4], [1, 0]], { n, in: 0 }));
        g.near(() => g.is('white', () => text(g, 'ПГ-7В', [q - 250, 0, 0], [0, -1, 0], [0, 0, 1], .01)));
      });
    });
  }

  root.CinderGunHeavy = { m1014, r870, gustaf, rpg7, shell };
})(typeof globalThis !== 'undefined' ? globalThis : this);
