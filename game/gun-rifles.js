/* GENERATED from src/gun-rifles.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-rifles.ts (Openings): the rifles, each built from its own measurements. Browser and node.

   Millimetres, in the gun's own frame: x forward along the bore from the rear sight, y to the right, z up from the bore.
   The outlines are read off photographs of the real guns with a millimetre grid laid over them, scaled by something on the
   gun whose size is published (a rail's slots, 10.007 mm apart; the distance between the sights; the barrel's length).

   What moves is made under its own name (`g.on`), so that the drawing can move it: bolt, dust, charge, trigger, mag, stock.
   actions.ts says how each of those moves. */
(function (root     ) {
  'use strict';
  const K = root.CinderGunShapes, G = root.CinderGunParts, S = root.CinderGunSights, PI = Math.PI, cos = Math.cos, sin = Math.sin, min = Math.min, max = Math.max, abs = Math.abs;
  const { rect, slot, pad, oval, curve } = K, { pin, rifled, screw, text, form, hole, rail, cage, can, slant, brake74, cartridge, lips, magazine, arc, harris } = G;

  /* ==== the AR ===========================================================================================================
     Read off two photographs of M4s (one with a railed hand guard, one with the ribbed round one), the first scaled by its
     rail's slots and the second by its sights, 368 mm apart; they agree to 2 %. Bolt face 157, barrel 368 long, muzzle 539. */

  /* the upper receiver: a tube of aluminium with a flat side, the rail on its back, the ejection port cut through its right
     wall, the bump that throws the brass clear of a left-hander's face, and the forward assist's housing behind it */
  function arUpper(g     , o     ) {
    const x0 = -37, x1 = 153;
    g.is('anod');
    g.skin([[-14.2, -17.5, 1], [14.2, -17.5, 1], [14.2, 10.5, 3], [9.4, 19.4, 3], [-9.4, 19.4, 3], [-14.2, 10.5, 3]], x0, x1, 2.3, [{ y: 14.2, z: .8, x: 97, at: [[-9.2, -37.5, 4], [9.2, -37.5, 6], [9.2, 37.5, 6], [-9.2, 37.5, 4]], o: .5 }], { b0: 1, b1: .8, in: .16 });
    rail(g, -21, x1, 27.6, { low: 17.5 });
    /* the back of it, over the charging handle */
    g.plate([[-37, 8], [-20.5, 8], [-20.5, 26.4, 1], [-23, 26.4, 1.5], [-37, 21.5, 2]], -8, 8, { b: 1 });
    /* the bump behind the port */
    g.plate([[40, 13], [60.3, 13], [60.3, 19.6, 1.2], [57.6, 21.8, 2], [53, 21.6, 3]], 2.6, 17.2, { ax: 'z', b: 1.4 });
    /* the forward assist: its housing runs forward into the receiver, its plunger stands out behind */
    g.loft([[-25.5, 16.2, -3.6, 8.1], [-12, 15.2, -3.4, 8.3], [6, 12.6, -2.8, 8], [21, 8.6, -2, 6.6]].map(([x, y, z, r]) => ({ o: [x, y, z], u: [0, 1, 0], v: [0, 0, 1], L: g.circle(0, 0, r, g.far ? 8 : 20) })), { c0: .8 });
    g.is('park', () => g.frame([-25.6, 16.2, -3.6], [-1, .12, -.01], [0, 0, 1], () => g.lathe([[0, 0], [0, 4.6], [6, 4.6, .3], [6.6, 5.6, .3], [12.4, 5.6, 1], [12.4, 0]], { n: g.far ? 8 : 18 })));
    /* the lugs that hold the port cover's rod, and the rod */
    for (const [a, b] of [[54.6, 58.2], [136.2, 141]]) g.plate(rect(a, 13.8, b, 17.4, 1), -12.4, -4.6, { ax: 'z', b: .5 });
    g.is('oiled', () => g.bar([51.5, 15.7, -8.2], [152, 15.7, -8.2], 1.35, { n: g.far ? 6 : 10 }));
    /* what is seen through the port when the bolt is back: the barrel's own end with the lugs the bolt locks behind, and the
       ramps the rounds are pushed up */
    g.is('park', () => {
      g.spin([[134.6, 11.9], [134.6, 9.9, .5], [139, 9.9]], { a: 10, mouth: 134.6 });
      g.near(() => { for (let i = 0; i < 8; i++) g.round(0, 0, (i + .5) * PI / 4, () => g.open(.3, () => g.box(134.7, 141, -2.3, 2.3, 7.7, 10.1, .5, 'z+'))); });
      g.open(.12, () => g.spin([[139, 9.9], [150, 9.9], [150, 3]], { in: 0 }));
    });
  }

  /* the lower receiver: the body with its magazine well, the trigger guard, and the controls on both sides */
  function arLower(g     , o     ) {
    g.is('anod');
    g.plate([[-39, -17.6, 1], [152.6, -17.6, 1], [152.6, -25, 4], [147.5, -31, 5], [139, -33, 2], [139, -49.8], [33.4, -49.8, 2], [31.4, -51.4, 2], [-13.8, -51.4, 1], [-15.2, -44.5, 7], [-22, -37.6, 9], [-31, -34.2, 6], [-39, -33.4, 4]], -11.2, 11.2, { b: .9 });
    /* the ring behind that the buffer's tube screws into */
    g.spin([[-39.2, 14], [-39.2, 17.3, .8], [-29, 17.3, 2.5], [-24, 14]]);
    g.plate([[-39, -19], [-25, -19], [-25, -6], [-39, -6]], -10.5, 10.5, { b: 1 });
    /* the web in front of the grip, the guard under the trigger and its two ends */
    g.plate([[19.2, -50.6], [32, -50.6], [28.2, -53.4, 4], [25.2, -59, 6], [24.6, -66, 6], [28, -72.5, 5], [32.4, -75, 1.5], [32.4, -79.6, 1.4], [19.2, -79.6, 1]], -7.6, 7.6, { b: .8 });
    g.plate([[30, -76.1], [73, -76.1], [73, -78.9], [30, -78.9]], -5.6, 5.6, { b: .8 });
    g.plate([[66.8, -49], [74, -49], [77, -81, 1.6], [69.6, -81, 2.6], [68.4, -76, 1], [71.6, -70, 5], [72.8, -62, 6], [70.6, -54.6, 5]], -6.4, 6.4, { b: .8 });
    pin(g, 27.6, -76.9, -7.6, 7.6, 1.5); pin(g, 72.8, -77.6, -6.4, 6.4, 1.5);
    /* THE MAGAZINE WELL. Hollow, so that with the magazine out it is a hole; its mouth is cut on the slant, lower behind,
       with a lip all round it */
    const tilt = .244, c = cos(tilt), sn = sin(tilt), mouth = (d        ) => [107 + d * sn, 0, -71.2 - d * c], W             = [[-34.6, -14.3, 3], [33.4, -14.3, 3], [33.4, 14.3, 3], [-34.6, 14.3, 3]], N = (r            , f        , e        ) => r.map(([u, v, q]) => [u * f * (o.well || 1) + Math.sign(u) * e, v + Math.sign(v) * e, q, g.far ? 1 : 3]);
    const at = (d        , L            ) => ({ o: mouth(d), u: [c, 0, sn], v: [0, 1, 0], L });
    g.loft([{ o: [107, 0, -29.5], u: [1, 0, 0], v: [0, 1, 0], L: N(W, 1, -.6) }, { o: [107, 0, -31], u: [1, 0, 0], v: [0, 1, 0], L: N(W, 1, 0) }, at(-7, N(W, 1.03, 0)), at(-5, N(W, 1.03, .1)), at(-3, N(W, 1.03, 1.5)), at(0, N(W, 1.03, 1.7))], { c0: 0 });
    const hole             = [[-31.4, -11.9, 2], [30.6, -11.9, 2], [30.6, 11.9, 2], [-31.4, 11.9, 2]];
    g.with([c, 0, -sn, 107, 0, 1, 0, 0, sn, 0, c, -71.2], () => g.plate(N(W, 1.03, 1.7), -.6, 0, { ax: 'z', holes: [N(hole, 1.03, 0)], lo0: true, nohi: true, nowall: true, b: .6 }));
    g.open((x        , y        , z        ) => max(.03, .5 + (z - 0) / 90), () => g.loft([{ o: mouth(0), u: [c, 0, sn], v: [0, 1, 0], L: N(hole, 1.03, 0) }, { o: [107, 0, -31], u: [1, 0, 0], v: [0, 1, 0], L: N(hole, 1, 0) }], { in: true, c1: g.far ? undefined : 0 }));
    /* the joint between upper and lower */
    g.near(() => g.is('crack', () => g.both(() => g.box(-37, 152, 11.22, 11.3, -17.75, -17.35, 0, 'y-'))));
    /* what is rolled into its left side, and the selector's three places */
    const L = [0, -1, 0], U = [0, 0, 1];
    if (o.marks) o.marks.forEach((t        , i        ) => text(g, t, [134, -14.35, -40.5 - i * 4.4], L, U, 2.5));
    text(g, 'SAFE', [-1.5, -11.2, -37.2], L, U, 2.2); text(g, 'SEMI', [8.6, -11.2, -28.6], L, U, 2.2, { al: .5 }); text(g, 'AUTO', [27, -11.2, -31.4], L, U, 2.2);
    /* pins, and the two that take the rifle apart */
    g.is('park', () => {
      pin(g, 36, -41, -11.2, 11.2, 1.95, { out: .15 }); pin(g, 56.6, -34, -11.2, 11.2, 1.95, { out: .15 });
      pin(g, -11.4, -25, -11.2, 13, 4.9, { out: .9 }); pin(g, 146, -24, -11.2, 12.6, 4.4, { out: .9 });
      /* the bolt catch, a ribbed paddle on the left */
      g.plate([[66.6, -19.5, 1.5], [75.4, -19.5, 1.5], [76, -27, 1], [74.6, -36.5, 2.4], [68.6, -36.5, 2.4], [67, -27, 1]], -14.6, -11.9, { b: .7 });
      g.near(() => { for (let i = 0; i < 4; i++) g.box(67.8, 74.6, -15.5, -14.3, -22.6 - i * 1.9, -21.6 - i * 1.9, .35, 'y+'); });
    });
    /* the magazine's release: its button inside a fence on the right, its arm on the left */
    g.plate([[61.6, -30.4, 2], [77.6, -30.4, 2], [77.6, -49, 4], [61.6, -49, 4]], 11, 14.5, { holes: [g.circle(69.6, -40, 5.3)], b: .8, lo0: true });
    g.is('park', () => { g.frame([69.6, 11.2, -40], [0, 1, 0], [0, 0, 1], () => g.spin([[0, 4.7], [2.6, 4.7, .5], [2.6, 0]], { n: g.far ? 7 : 16 })); g.near(() => { for (let i = -2; i <= 2; i++) g.box(66.6, 72.6, 13.6, 14.05, -40.35 + i * 1.5, -39.65 + i * 1.5, .2, 'y-'); }); g.plate(pad(17, 8.6, 2, 81, -39), -13.4, -11.1, { b: .6 }); });
    /* the selector: a drum through the receiver, its lever on the left pointing forward and down at SEMI */
    g.on('selector', () => g.is('park', () => { pin(g, 8.6, -36, -11.4, 11.5, 4.9, { out: .5, dish: .6 }); g.near(() => g.is('white', () => g.box(8.2, 12.6, 11.98, 12.06, -36.5, -35.5, 0, 'y-'))); g.turn([8.6, 0, -36], [0, 1, 0], 1.35, () => g.plate([[4.4, -33, 3], [11, -31.8, 3], [27.6, -33.6, 2], [27.6, -38.4, 2], [11, -40.2, 3], [4.4, -39, 3]], -15, -12, { b: .8 })); }));
  }

  /* THE TRIGGER, a curved tongue on its pin */
  function arTrigger(g     ) {
    g.on('trigger', () => g.is('park', () => { const f = [[37.6, -46], [37, -52], [38, -59], [41, -66.5], [45.4, -73.4]], b = [[42.6, -75.2], [37.4, -69], [33.6, -61.4], [32, -53.4], [31.8, -46]]; g.plate(curve(f, 3).map((p          ) => [p[0], p[1], -1]).concat(curve(b, 3).map((p          ) => [p[0], p[1], -1])), -3.1, 3.1, { b: 1 }); }));
  }

  /* the bolt carrier: a phosphated cylinder 25.3 mm through. Its flank fills the port; it is notched where the forward
     assist catches it, relieved where the port's cover snaps shut, and has two small holes, 2.77 mm (measured on an M16A1):
     the gas that has driven it back leaves by them, straight out of the port, as the bolt unlocks. */
  function arBolt(g     ) {
    g.on('bolt', () => {
      const R = 12.6; g.is('oiled');
      g.lathe([[-34, 0], [-34, R, .8], [89, R, .4], [92.4, R - 1.7, .4], [113, R - 1.7, .4], [116.4, R, .6], [118.6, R, .8], [118.6, 9.9], [118.6, 0]], { n: g.far ? 10 : 28 });
      g.near(() => {
        /* the notches: a strip let into its side, its back edge cut into teeth */
        for (let i = 0; i < 10; i++) g.round(0, 0, PI / 2 + .1, () => g.plate([[61.4 + i * 2.85, R - 1.2], [63.8 + i * 2.85, R - 1.2], [61.6 + i * 2.85, R + .7]], -2.6, 2.6, { ax: 'y', b: .12 }));
        for (const [x, a] of [[103, 1.28], [103, 1.72]]) g.round(0, 0, a, () => g.frame([x, 0, R - 1.66], [0, 0, 1], [1, 0, 0], () => { g.is('steel', () => g.spin([[0, 2.3], [.12, 2.3], [.12, 1.4]], { n: 14 })); g.is('soot', () => g.open(.1, () => g.spin([[.13, 1.42], [.13, 0]], { n: 10 }))); }));
      });
      /* the bolt itself, bright, standing out of it into the barrel */
      g.is('steel', () => { g.lathe([[118.5, 0], [118.5, 9.3], [147, 9.3, .4], [147, 0]], { n: g.far ? 8 : 24 }); g.near(() => { for (let i = 0; i < 7; i++) g.round(0, 0, (i + .5) * PI / 4 - PI / 2, () => g.box(140, 149, -1.9, 1.9, 6, 9.5, .4)); }); });
      g.outlet('port', [103, 13.5, 1.5], [.12, .97, .2], 2, .5, .5, 1);
    });
  }

  /* the port's cover: a pressed plate on a rod, held shut by its catch until the bolt first moves. Made shut. */
  function arDust(g     ) {
    g.on('dust', () => g.is('anod', () => {
      g.plate([[59.4, -7.4, 1], [135.2, -7.4, 1], [135.2, 9.6, 3], [132, 11.4, 3], [62.4, 11.4, 3], [59.4, 9.6, 3]], 15, 16.6, { b: .5, holes: [] });
      /* the two panels pressed into it, and the spring's box and catch between them */
      g.plate(rect(62.6, -3.6, 88.4, 8.4, 2), 16.4, 17.5, { b: .7, lo0: true }); g.plate(rect(105, -3.6, 131.6, 8.4, 2), 16.4, 17.5, { b: .7, lo0: true });
      g.lathe([[58.6, 0], [58.6, 2.7, .4], [88, 2.7, .4], [88, 0]], { y: 15.9, z: -8.2, n: g.far ? 6 : 12 }); g.lathe([[105.4, 0], [105.4, 2.7, .4], [135.8, 2.7, .4], [135.8, 0]], { y: 15.9, z: -8.2, n: g.far ? 6 : 12 });
      g.is('oiled', () => { g.near(() => { for (let i = 0; i < 7; i++) g.spin([[89 + i * 2.2, 2], [89.7 + i * 2.2, 2.55], [90.4 + i * 2.2, 2]], { y: 15.9, z: -8.2, n: 10 }); }); g.frame([96.6, 15.4, 9], [0, 0, -1], [0, 1, 0], () => g.lathe([[0, 0], [0, 3, .8], [11, 3, .8], [11, 0]], { n: g.far ? 6 : 14 })); });
    }));
  }

  /* the charging handle: a T whose arms stand out behind the receiver, with its latch on the left */
  function arCharge(g     ) {
    g.on('charge', () => g.is('anod', () => {
      g.plate([[-33.6, -9], [-33.6, 9], [-32.6, 19.4, 2], [-29, 21.4, 2], [-24.6, 20.6, 1.6], [-22.6, 9.4, 2], [-7, 7.4, 1], [-7, -7.4, 1], [-22.6, -9.4, 2], [-24.6, -20.6, 1.6], [-29, -21.4, 2], [-32.6, -19.4, 2]], 16.4, 24.2, { ax: 'z', b: 1.1 });
      g.near(() => { for (const s of [1, -1]) for (let i = 0; i < 4; i++) g.box(-24.9, -23.4, s * (12.6 + i * 2.1) - .55, s * (12.6 + i * 2.1) + .55, 17.4, 23.2, .3, 'x-'); });
      g.is('park', () => g.plate([[-31.6, -22.4, 1.4], [-24, -24.4, 1.4], [-9, -11.4, 2], [-9, -7.6, 1], [-22, -9.6, 2], [-26, -15, 2]], 17.6, 22.8, { ax: 'z', b: .8 }));
      g.box(-8, 124, -5.6, 5.6, 14.6, 19.2, .6);
    }));
  }

  /* the grip: the A2's, with its one ridge between the fingers. Each row: how far down its axis, how far back and forward
     of it, half its width */
  const GRIP = [[-3, -14.6, 15.4, 11.2], [6, -14.4, 18, 11.4], [15, -11.4, 21.8, 11.8], [24, -10.6, 24.4, 12.2], [33, -11.4, 24.6, 12.6], [38, -12.4, 26.6, 12.7], [41.4, -13, 29.6, 12.8], [44, -13.8, 27, 12.9], [47.6, -14.8, 23.2, 13], [56, -16.8, 21.2, 13.2], [66, -18.6, 20.6, 13.4], [76, -20.4, 21.4, 13.6], [84, -21.8, 24.6, 13.7], [90, -22.8, 24, 13.6], [93, -22.6, 22, 13]];
  function a2grip(g     , o      = {}) {
    const d = [-.408, 0, -.913], u = [.913, 0, -.408], top = [2.5, 0, -50], rows = g.far ? GRIP.filter((_, i) => i % 2 === 0) : GRIP;
    g.is(o.mat || 'poly', () => g.loft(rows.map(([t, a, b, w]) => ({ o: [top[0] + d[0] * t, 0, top[2] + d[2] * t], u, v: [0, 1, 0], L: oval(a, b, w, 3, g.far ? 10 : 24, (a + b) / 2) })), { c1: 1.6 }));
    g.near(() => g.is('soot', () => g.frame([top[0] + d[0] * 93.6, 0, top[2] + d[2] * 93.6], d, u, () => g.open(.2, () => g.spin([[.02, 6.4], [.02, 0]], { n: 14 })))));
  }

  /* ---- the magazine: thirty rounds, a pressed aluminium box, straight in the well and curved below it ---- */
  function stanag(g     , o      = {}) {
    g.on('mag', () => {
      g.is(o.mat || 'alu');
      const x = 107, len = o.len || 176, P = arc(x - .6, -26, .03, len - 27, .30, g.far ? 4 : 9, 44), k = g.far ? 1 : 2, rib = g.far ? 0 : .75;
      /* its outline: a box with rounded corners, two ribs pressed out of each side below the well */
      const L = (t        , i        ) => {
        const r = i > 1 ? rib : 0, side             = [], w = 11.1; for (const u of [-17.4, 11.6]) side.push([u - 2.6, w], [u - 1.4, w + r], [u + 1.4, w + r], [u + 2.6, w]);
        const right = side.map((p) => [p[0], p[1], 0]), left = side.slice().reverse().map((p) => [p[0], -p[1], 0]);
        return [[-30.4, -w, 2.6, k], [29.6, -w, 2.6, k]            ].slice(0, 1).concat(side.map((p) => [p[0], -p[1], 0]), [[29.6, -w, 2.6, k], [29.6, w, 2.6, k]], side.slice().reverse().map((p) => [p[0], p[1], 0]), [[-30.4, w, 2.6, k]]);
      };
      magazine(g, P, L, { c1: .4 });
      const e = P[P.length - 1], c = cos(e[2]), s = sin(e[2]);
      g.is('park', () => g.with([c, 0, -s, e[0], 0, 1, 0, 0, s, 0, c, e[1]], () => g.plate(rect(-32, -12.3, 31.2, 12.3, 2.6), -2.6, .4, { ax: 'z', b: .6 })));
    });
    /* the round at the top of it, seen through the port when the bolt is back */
    lips(g, { x0: 76.4, x1: 136.2, w: 11.1, z0: -26, round: o.round || '5.56', y: 2.6, z: -17.7, x: 78.6, mat: o.mat || 'alu', fol: 'od' });
  }

  /* ---- behind: the buffer's tube, and the two stocks that slide on it. `b`: where the butt is ---- */
  function bufferTube(g     , b        ) {
    g.is('anod');
    g.lathe([[b + 14, 0], [b + 14, 14.5, 1.5], [-42.6, 14.5], [-42.6, 0]], { n: g.far ? 10 : 24 });
    g.plate(rect(b + 20, -3.8, -51, 3.8, 1), -18.4, -12, { ax: 'z', b: .5, nohi: true });
    /* the nut that locks it, notched for its spanner, and the plate under it */
    g.is('park', () => {
      g.lathe([[-51.4, 14], [-51.4, 16.2, .5], [-42.8, 16.2, .5], [-42.8, 14]], { n: g.far ? 10 : 24 });
      g.near(() => { for (let i = 0; i < 4; i++) g.round(0, 0, i * PI / 2 + .4, () => g.is('soot', () => g.box(-51.5, -47.4, -2.2, 2.2, 14.8, 16.28, 0, 'z-'))); });
      g.plate([[-13, 13], [13, 13], [17, 4, 5], [16.4, -14, 5], [9, -20, 4], [-9, -20, 4], [-16.4, -14, 5], [-17, 4, 5]], -42.8, -39.2, { ax: 'x', b: .6 });
    });
  }
  /* the M4's own stock (the later one): a tube over the buffer's, a strut under it, seven slots a side */
  function carStock(g     , b        ) {
    g.on('stock', () => {
      g.is('poly'); const x1 = b + 162, R = 21.4, n = g.far ? 12 : 28, k = g.far ? 1 : 3;
      g.skin(oval(-R - 1.6, R - 9, 18.6, 2.5, n, -5).map(([v, u]          ) => [u, v, -1]), b + 5, x1, 3.2, [], { b0: 1, b1: 1.2, cy: 0, cz: -5, in: .2 });
      g.near(() => g.both(() => { for (const z of [-10.4, -17.4]) for (let i = 0; i < 5; i++) g.is('soot', () => g.open(.35, () => g.plate(slot(24, 3.4).map((p          ) => [p[0] + b + 32 + i * 27.6, p[1] + z, p[2]]), 17.4, 18.6 + (z < -15 ? -1.2 : .02), { b: 0, lo0: true }))); }));
      /* the strut and the plate down to the toe, the lever that sets its length */
      g.plate([[b + 6, -22], [b + 132, -22, 2], [b + 132, -45, 3], [b + 104, -46, 4], [b + 66, -62, 8], [b + 38, -88, 14], [b + 26, -104, 6], [b + 14, -112, 4], [b + 9, -108, 3]], -8.4, 8.4, { b: 1.4 });
      g.plate([[b + 60, -76, 4], [b + 67, -81, 3], [b + 98, -56, 5], [b + 131, -54, 3], [b + 131, -42, 4], [b + 98, -40, 6], [b + 78, -52, 8]], -10.6, 10.6, { b: 1.6 });
      pin(g, b + 106, -50, -11, 11, 3.6);
      /* the butt plate */
      const st = [[-1, 20.4, 14.6], [2, 21.6, 15.6], [6, 21, 15.2]].map(([d, h, w]) => ({ o: [b + d, 0, -47], u: [0, 1, 0], v: [0, 0, 1], L: oval(-w, w, 1, 2, 4) }));
      g.is('rubber', () => g.plate([[-16.4, 9, 9], [16.4, 9, 9], [18.6, -10, 6], [15, -60, 14], [12.4, -106, 8], [-12.4, -106, 8], [-15, -60, 14], [-18.6, -10, 6]].map((p) => [p[0], p[1] + 5, p[2]]), b, b + 9.6, { ax: 'x', b: 1.4 }));
      g.near(() => { for (let i = 0; i < 16; i++) g.is('rubber', () => g.box(b - .7, b + .6, -11.6, 11.6, -98 + i * 6.6, -94.8 + i * 6.6, .4, 'x+')); });
      g.is('park', () => g.wire([[b + 24, -7, -101], [b + 25, -10.4, -112], [b + 28, -9, -120], [b + 28, 9, -120], [b + 25, 10.4, -112], [b + 24, 7, -101]], 1.7, { r: 5 }));
    });
  }
  /* the carbine stock issued with the special forces' M4 (SOPMOD): a wide cheek-piece with a battery's tube down each side */
  function sopmod(g     , b        ) {
    g.on('stock', () => {
      g.is('poly'); const x1 = b + 166, k = g.far ? 1 : 4;
      /* the cheek-piece: rounded on top, spreading to the two tubes; cut back on the slant in front */
      const L = (s        ) => [[13 * s, 14, 7, k], [-13 * s, 14, 7, k], [-20.6 * s, 6, 10, k], [-29.4 * s, -11, 9, k], [-30 * s, -24, 6, k], [-25 * s, -31.4, 5, k], [25 * s, -31.4, 5, k], [30 * s, -24, 6, k], [29.4 * s, -11, 9, k], [20.6 * s, 6, 10, k]];
      const at = (x        , lean        , s        ) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [lean, 0, 1], L: L(s) });
      g.loft([at(b + 7, 0, .9), at(b + 13, 0, .985), at(b + 60, 0, 1.01), at(x1 - 24, .16, .98), at(x1 - 3, .30, .95)], { c0: .6, c1: 1.8 });
      g.near(() => g.both(() => g.is('smooth', () => g.frame([x1 - 6.6, 22.4, -22.4], [1, 0, -.02], [0, 0, 1], () => g.lathe([[0, 0], [0, 6.8], [4.4, 6.8, 1.2], [4.4, 0]], { n: 20 })))));
      /* the web under it, cut through where it can be, and the lever */
      g.is('poly');
      g.plate([[b + 7, -30], [b + 158, -30, 2], [b + 151, -45, 3], [b + 118, -48, 5], [b + 74, -62, 6], [b + 26, -94, 5], [b + 10, -94, 3]], -7.6, 7.6, { b: 1.2, holes: g.far ? [] : [slot(42, 4.6).map((p          ) => [p[0] + b + 57, p[1] - 40.4, p[2]]), slot(4.6, 30).map((p          ) => [p[0] + b + 31, p[1] - 62, p[2]])] });
      g.near(() => { g.both(() => { g.plate([[b + 22, -36.4], [b + 27, -34], [b + 58, -65, 1], [b + 54, -67.4, 1]], 7.5, 9.4, { b: .6, lo0: true }); }); pin(g, b + 45, -57, -8.4, 9.8, 6.4, { dish: .9 }); });
      g.plate([[b + 74, -58, 4], [b + 79, -69.6, 4], [b + 88, -68, 4], [b + 116, -51, 6], [b + 134, -50.4, 3], [b + 141, -46, 4], [b + 131, -36, 8], [b + 98, -36, 8]], -10.4, 10.4, { b: 1.8 });
      pin(g, b + 119, -52, -6, 6, 5, { out: 1 });
      /* the pad: rubber, rounded at both ends */
      const P = curve([[b + 13, 14.2], [b + 5, 12.6], [b + .8, 5], [b, -10], [b + .4, -48], [b + 2.4, -80], [b + 7, -93.6], [b + 16, -99.6], [b + 24, -97.6], [b + 26, -92.6]], 3).map((p          ) => [p[0], p[1], -1]);
      g.is('rubber', () => g.plate(P.concat([[b + 14, -90, 3], [b + 11, -60], [b + 11, 0], [b + 13.6, 8]]), -18.4, 18.4, { b: 4 }));
      g.near(() => { for (let i = 0; i < 18; i++) g.is('soot', () => g.both(() => g.open(.4, () => g.box(b + 9, b + 11.4, 18.05, 18.45, -84 + i * 4.7, -82 + i * 4.7, 0, 'y-')))); });
    });
  }

  /* ---- in front: the ring behind the hand guard, the front sight's tower, the barrel and its gas tube ---- */
  function deltaRing(g     ) {
    g.is('anod', () => { 
      const p             = [[154, 12], [154, 21.4, .8], [156.6, 24.2, .8]]; if (!g.far) for (let i = 0; i < 4; i++) { const x = 160.4 + i * 2.6, r = 24.55 + i * .22; p.push([x, r, .15], [x + .5, r - .5, .15], [x + 1, r + .06, .15]); }
      g.spin(p.concat([[170.8, 25.6, 1.2], [173.6, 24.2, .8], [173.6, 14]]), { n: g.far ? 12 : 32 }); });
  }
  /* the barrel of a carbine: thin under the guard, a seat for the sight, waisted where a grenade launcher clamps (the M4's) */
  function carbineBarrel(g     , end        , o      = {}) {
    const f = o.fsb;
    g.is('park', () => g.spin(f ? [[150, 11], [168, 11, 1], [170, 8], [f - 36, 8], [f - 36, 9.5, .4], [f + 11, 9.5, .4], [f + 12, 8.65, .3], [f + 45, 8.65], [f + 50, 7.25, .8], [f + 68, 7.25, .8], [f + 69, 8.65, .3], [end, 8.65]] : [[150, 11], [168, 11, 1], [170, 8.65], [end, 8.65]], { n: g.far ? 10 : 24 }));
    /* the gas tube: from the sight's tower back over the barrel into the receiver */
    g.is('nickel', () => g.wire([[o.gas || f - 28, 0, 15.4], [168, 0, 15.6], [150, 0, 15.6]], 2.4, { n: g.far ? 5 : 10 }));
  }
  /* THE FRONT SIGHT'S TOWER, which is the gas block too: two bands forged round the barrel, pinned from below, the gas
     passage across the top of them, and the triangle that carries the post between its two ears */
  function tower(g     , f        , s        ) {
    const X = (x        ) => x - 370 + f;
    g.is('park');
    /* the frame: the sloping leg, the upright, the bridge along the bottom */
    const top = s + 3.8;
    g.plate([[X(332), 11], [X(332), 23.8, 4], [X(356.6), 56.6, 1], [X(376.6), 56.6, 1], [X(377), 11]], -5.4, 5.4, { b: 1.3, holes: [[[X(339.2), 20.6, 2.4], [X(370.8), 20.6, 2.4], [X(370.8), 34.6, 1.8], [X(364.4), 36.4, 2], [X(364), 47.8, 1.6], [X(355), 47.8, 2]]] });
    /* the two ears, either side of the post, spreading a little */
    g.both(() => g.with([1, 0, 0, 0, 0, 1, .13, -.13 * 54, 0, 0, 1, 0], () => g.plate([[X(351.9), 50.4], [X(361), 62.4, 3], [X(363.4), top - 2.8, 3], [X(366.8), top, 2.4], [X(371.4), top, 2.6], [X(374.6), top - 4.4, 5], [X(376.7), 57], [X(376.9), 50.4]], 2.7, 5.5, { b: .8 })));
    /* the post, square, on its threaded base */
    g.on('post', () => { g.box(X(370) - .9, X(370) + .9, -.9, .9, s - 9, s, .12); g.lathe([[s - 11, 0], [s - 11, 3.4, .4], [s - 8.4, 3.4, .4], [s - 8.4, 0]].map((p) => p), { ax: 'z', y: X(370), n: g.far ? 6 : 14 }); });
    /* the bands */
    for (const [a, b] of [[332.4, 343.6], [365.6, 377]]) {
      g.spin([[X(a), 9.3], [X(a), 12.8, .8], [X(b), 12.8, .8], [X(b), 9.3]], { n: g.far ? 9 : 22 });
      g.plate(rect(X(a), 8, X(b), 14, .6), -6.4, 6.4, { b: 1 });
      g.plate(rect(X(a), -14.6, X(b), -7, 1), -4.6, 4.6, { b: .9 });
      pin(g, X((a + b) / 2), -10.8, -5.6, 5.6, 1.5, { out: .4 });
    }
    g.plate([[X(342), 11.4], [X(367), 11.4], [X(367), 19.7, 1], [X(342), 19.7, 1]], -6.3, 6.3, { b: 1.4 });
    /* the bayonet's lug, and the sling's swivel */
    g.plate([[X(366), -13], [X(377), -13], [X(377.4), -15, 1], [X(384), -15, 1.2], [X(384), -20, 1.2], [X(377.4), -20.4, 1], [X(376.6), -23.6, 1], [X(367), -23.6, 1.4]], -4.4, 4.4, { b: .8 });
    g.wire([[X(338), -6, -13.4], [X(338), -13, -15.6], [X(338), -14, -20.4], [X(338), 14, -20.4], [X(338), 13, -15.6], [X(338), 6, -13.4]], 1.6, { r: 3, n: g.far ? 5 : 9 });
  }

  /* ---- hand guards ---- */
  /* THE RAILED ONE (Knight's M4 RAS): two halves of aluminium, each flat on five sides, a rail on the top, bottom and sides,
     and through each of the slanting faces between them seven holes 15 mm across, one every 21 mm. The barrel and the gas
     tube are there to be seen inside: on a hot gun that is where the air shimmers and the oil smokes. */
  function ras(g     , o      = {}) {
    const x0 = 173.6, x1 = 327, A = 22.4, h = 9.3, d = Math.SQRT1_2 * A * Math.SQRT2, wins        = [];
    for (const w of o.m203 ? [1, 7] : [1, 3, 5, 7]) for (let i = 0; i < 7; i++) wins.push({ a: w * PI / 4, x: 185.4 + i * 21, at: g.circle(0, 0, 7.4, g.far ? 7 : 18), o: .6 });
    g.is('anod', () => {
      g.skin([[A, -h, 1], [A, h, 1], [h, A, 1], [-h, A, 1], [-A, h, 1], [-A, -h, 1], [-h, -A, 1], [h, -A, 1]], x0, x1, 2.2, wins, { b0: .8, b1: .8, in: .3 });
      for (let i = 0; i < 4; i++) if (i !== 2 || !o.m203) rail(g, x0 + .4, x1, 28.5, { a: i * PI / 2, low: 21.6 });
      /* the seam between the halves, the clamp's screws and the round holes between the side rails' teeth */
      g.near(() => g.both(() => { for (let i = 0; i < 3; i++) g.is('soot', () => g.frame([208.4 + i * 40, 25.55, 0], [0, 1, 0], [0, 0, 1], () => g.open(.2, () => g.spin([[.03, 2.4], [.03, 0]], { n: 12 })))); }));
      /* the cap in front, that both halves sit in */
      g.spin([[326, 12], [326, 20.8, .8], [330.6, 20.8, 1.2], [333.8, 17, .8], [333.8, 9.6]], { n: g.far ? 12 : 28 });
    });
    g.near(() => ['T', 'R', 'B', 'L'].forEach((c, q) => (q !== 2 || !o.m203) && g.round(0, 0, q * PI / 2, () => { for (let i = 0; i < 8; i++) text(g, c + (i * 2 + 1), [176.3 + i * 2 * 9.86, 0, 28.5], [0, 0, 1], [1, 0, 0], 2.1, { al: .5, w: .6 }); })));
    for (const w of [1, -1]) for (const i of [1, 3, 5]) g.outlet('vent', [185.4 + i * 21, 16.4 * w, 16.4], [0, .5 * w, .87], 7.4, 0, 1 / 6, 1);
    /* a laser on top behind the front sight (on the left with a grenade launcher, whose own sight stands there), a light at the front
       of the right rail where his fingertips end, a grip his hand comes up against */
    g.seat('light', [313, 28.5, 0], PI / 2); if (o.m203) g.seat('laser', [262, -28.5, 0], -PI / 2); else { g.seat('laser', [226, 0, 28.5], 0); g.seat('grip', [316, 0, -28.5], PI); }
  }
  /* THE ROUND ONE: two mouldings with ribs round them, a row of holes along the top and one along the bottom, bright heat
     shields inside */
  function roundGuards(g     , o      = {}) {
    const x0 = 176, x1 = 328, r = 31, wins        = [];
    for (const w of [0, PI]) for (let i = 0; i < 7; i++) if (!(w && o.m203)) wins.push({ a: w, x: 189.6 + i * 21, at: slot(8, 12), o: .5 });
    g.is('poly', () => {
      g.skin(oval(-r * .94, r * .94, r, 2.3, g.far ? 14 : 36).map((p          ) => [p[1], p[0], -1]), x0, x1, 3, wins, { b0: 2.2, b1: 2.2, in: .35 });
      /* the ribs: raised bands, with a groove between, broken at the seam down each side and under the rows of holes */
      const side = (a0        , a1        ) => { for (let i = 0; i < 12; i++) { const a = x0 + 2.4 + i * 12.4, b = a + 10.6, n = g.far ? 4 : 11, pts        = []; for (let j = 0; j <= n; j++) { const t = a0 + (a1 - a0) * j / n, c = cos(t), s = sin(t), q = 2 / 2.3, y = Math.sign(s) * Math.pow(abs(s), q) * r, z = Math.sign(c) * Math.pow(abs(c), q) * r * .94, l = Math.hypot(y, z); pts.push([y, z, y / l, z / l]); }
        for (let j = 0; j < n; j++) { const p = pts[j], q = pts[j + 1], e = .9, V = (w          , x        , d        , nx        , up        ) => g.vert(x, w[0] + w[2] * d, w[1] + w[3] * d, nx, w[2] * up, w[3] * up, 0, 1); g.quad(V(p, a + e, e, 0, 1), V(p, b - e, e, 0, 1), V(q, b - e, e, 0, 1), V(q, a + e, e, 0, 1)); g.quad(V(p, a, 0, -.8, .6), V(p, a + e, e, -.5, .86), V(q, a + e, e, -.5, .86), V(q, a, 0, -.8, .6)); g.quad(V(p, b, 0, .8, .6), V(p, b - e, e, .5, .86), V(q, b - e, e, .5, .86), V(q, b, 0, .8, .6)); } } };
      for (const s of [1, -1]) { side(s * .24, s * 1.48); if (!o.m203) side(s * 1.66, s * 2.9); }
    });
    g.near(() => g.is('nickel', () => g.open(.3, () => g.spin([[x0 + 4, 25], [x1 - 4, 25]].map((p) => p), { n: 20, in: 0 }))));
    g.is('park', () => g.spin([[325, 12], [325, 24, 1], [331, 24, 1.6], [334, 18, .8], [334, 9.6]], { n: g.far ? 12 : 28 }));
    for (const i of [1, 3, 5]) g.outlet('vent', [189.6 + i * 21, 0, r], [0, 0, 1], 5, 0, 1 / 3, 1);
    /* no rail on these: a short length of it screwed through the holes, above and below, and a band on the barrel in front of the sight */
    g.seat('laser', [226, 0, 36], 0, 'rail'); g.seat('grip', [316, 0, -36], PI, 'rail'); g.seat('light', [396, 18, 0], PI / 2, 'band');
  }
  /* A LONG ONE THAT TOUCHES THE BARREL NOWHERE: a rail along its top and slots cut through its other seven faces, 32 by 7 mm
     and 40 mm apart (M-LOK), for whatever a man wants to hang on it */
  function freeRail(g     , x0        , x1        , o      = {}) {
    const A = o.A || 19.5, h = A * .4142, wins        = [], n = Math.floor((x1 - x0 - 22) / 40), first = x0 + ((x1 - x0) - (n - 1) * 40) / 2;
    for (let w = 1; w < 8; w++) for (let i = 0; i < n; i++) wins.push({ a: w * PI / 4, x: first + i * 40, at: slot(7, 32), o: .55 });
    g.is(o.mat || 'anod', () => {
      g.skin([[A, -h, 1.4], [A, h, 1.4], [h, A, 1.4], [-h, A, 1.4], [-A, h, 1.4], [-A, -h, 1.4], [-h, -A, 1.4], [h, -A, 1.4]], x0, x1, 2.4, wins, { b0: .8, b1: 1, in: .3 });
      rail(g, x0, x1, 27.6, { low: A - .6 });
      g.spin([[x0 - 19, 12], [x0 - 19, 17.6, .8], [x0, 17.6]], { n: g.far ? 10 : 24 });
      /* two short lengths of rail screwed into the slots, on the right at the front and underneath */
      for (const [a, p, q] of [[PI / 2, x1 - 50, x1 - 4], [PI, 292, 338]]) { rail(g, p, q, A + 9, { a, low: A - .4 }); g.near(() => g.round(0, 0, a, () => g.is('soot', () => { for (const x of [p + 8, q - 8]) g.spin([[A + 9.02, 3], [A + 6.6, 2.8], [A + 6.6, 0]], { ax: 'z', y: x, z: 0, n: 14, in: 0 }); }))); }
    });
    g.seat('laser', [x1 - 99, 0, 27.6], 0); g.seat('light', [x1 - 26, A + 9, 0], PI / 2); g.seat('grip', [316, 0, -A - 9], PI);
    for (const w of [1, 7]) for (const i of [0, n - 1]) g.outlet('vent', [first + i * 40, sin(w * PI / 4) * A, cos(w * PI / 4) * A], [0, sin(w * PI / 4), cos(w * PI / 4)], 8, 0, .25, 1);
  }

  /* a folding rear sight, lying down, on the back of the rail */
  function foldedSight(g     , x = -20, base = 27.6) {
    g.is('anod');
    g.plate([[-10.6, base - 3.6], [-10.6, base + 3.4, 1.4], [-6.8, base + 6, 1.2], [6.8, base + 6, 1.2], [10.6, base + 3.4, 1.4], [10.6, base - 3.6]], x + 6, x + 48, { ax: 'x', b: .8 });
    g.both(() => g.plate([[x + 12, base + 4], [x + 46, base + 4], [x + 46, base + 12, 2], [x + 41, base + 14.6, 2], [x + 12, base + 13.4, 2]], 5.4, 8, { b: .7 }));
    g.plate([[x + 2, base + 7.4, 1], [x + 44, base + 7.4, 1], [x + 44, base + 11.4, 1], [x + 2, base + 10.4, 1]], -5.2, 5.2, { b: .7 });
    g.is('park', () => { g.frame([x + 13.6, 8, base + 8.6], [0, 1, 0], [0, 0, 1], () => { g.spin([[0, 7.6], [6.4, 7.6, 1], [6.4, 3.2, .4], [5.4, 2.6, .3], [5.4, 0]], { n: g.far ? 8 : 22 }); g.near(() => { for (let i = 0; i < 14; i++) g.turn([0, 0, 0], [1, 0, 0], i / 14 * 2 * PI, () => g.box(.6, 5.4, -.7, .7, 7.2, 8, .25, 'z-')); }); }); screw(g, [x + 36, 8.2, base + 1.4], [0, 1, 0], 3, 3.4); });
  }

  /* ---- a carbine put together. s: its row in pov-weapons.ts SPECS ---- */
  function ar(g     , s     ) {
    const b = s.held ? s.held.butt * 1000 : -238, end = s.muzzle * 1000, sh = s.sightH * 1000, fsb = s.fsb ? s.fsb * 1000 : 0, canL = s.can ? s.can * 1000 : 0;
    arUpper(g, s); arLower(g, s); arTrigger(g); arBolt(g); arDust(g); arCharge(g); a2grip(g); stanag(g, { mat: s.magMat, round: s.round });
    bufferTube(g, b); if (s.stock === 'sopmod') sopmod(g, b); else carStock(g, b);
    if (s.guard === 'mlok') freeRail(g, 173, s.hgEnd * 1000); else { deltaRing(g); if (s.guard === 'round') roundGuards(g, s); else ras(g, s); }
    const cageAt = end - 44.5;
    carbineBarrel(g, canL ? end - canL + 6 : cageAt - 2, { fsb, gas: fsb ? 0 : s.hgEnd * 1000 - 30 });
    if (fsb) tower(g, fsb, sh); else gasBlock(g, min(s.hgEnd * 1000 - 24, fsb || 1e9));
    if (canL) can(g, end - canL, canL, 19.05, s.round === '.300' ? 3.9 : 2.85, { latch: true }); else cage(g, cageAt, 2.85);
    if (s.m203) m203(g, s);
    s.dustAt = [97, 15.9, -8.2, -2.9];
    if (s.optic) foldedSight(g); else S.carryHandle(g, sh, 27.6);
  }
  /* THE GRENADE LAUNCHER UNDER IT (M203): a tube of 40 mm that slides forward in the ribbed grip to load, on a long bracket
     clamped to the rifle's barrel, with its own trigger ahead of the magazine. Read off a photograph: the tube's middle lies
     56 mm under the rifle's bore. */
  function m203(g     , s     ) {
    const z = -56, R = 21.6, n = g.far ? 14 : 40;
    /* What the battle fires from this gun is the 40 mm: its gas is the tube's, and the rifle over it is cold. A low pressure
       behind a wide bore: a soft ball of smoke, hardly a flash. */
    g.outlets.length = 0; g.outlet('muzzle', [521, 0, z], [1, 0, 0], 20, 1, 1, 1);
    s.tube = { run: .112 };
    /* THE TUBE, thin, rifled, open at both ends, with the round's case in the back of it */
    g.on('tube', () => {
      g.is('anod');
      g.spin([[230, 20.5], [214, 20.5, .3], [214, R, .6], [517, R, .3], [518, R + .2, .5], [521, R + .2, .8], [521, 20.3, .5], [519, 20, .3], [470, 20]], { z, n });
      g.is('soot', () => { g.spin([[471, 20.02], [440, 20.02], [330, 20.02], [330, 0]], { z, n: g.far ? 10 : 24, in: 0 }); g.spin([[312, 0], [312, 20.5], [229, 20.5]], { z, n: g.far ? 10 : 24, in: 0 }); });
      g.near(() => g.is('sheet', () => g.move(521, 0, z, () => rifled(g, -1.4, 20, 6, .5, 60, 2.2))));
    /* the grip: eleven ribs round it, flat on top */
    const p             = [[224.6, R + .2], [224.6, 25, .8]]; for (let i = 0; i < 11; i++) { const c = 231.6 + i * 14.9; p.push([c - 5.4, 24.8, 1.5], [c - 3.6, 29.6, 2.2], [c + 3.6, 29.6, 2.2], [c + 5.4, 24.8, 1.5]); } p.push([387, 25, .8], [387, R + .2]);
    g.is('smooth', () => g.spin(p, { z, w: [.86, 2 * PI - .86], n: g.far ? 9 : 26 }));
    g.is('smooth', () => g.plate(rect(224.6, -19.4, 387, 19.4, 1), z + 14, z + 19.4, { ax: 'z', b: .8 }));
    });
    /* THE ROUND (an M406: a gold nose on a green body, in a short aluminium case), seen when the tube is run forward to load */
    g.on('round', () => g.open(.7, () => {
      g.is('alu'); g.spin([[216.4, 0], [216.4, 20], [218.4, 20, .4], [218.4, 19, .3], [262, 19.4], [262, 17]], { z, n: g.far ? 10 : 26 });
      g.is('od'); g.spin([[261, 19], [283, 19], [286, 17.6, 1]], { z, n: g.far ? 10 : 26 }); g.is('gold'); g.spin([[285, 17.8], [291, 17.6, 2], [303, 13.4, 9], [310, 6, 4], [312, 0]], { z, n: g.far ? 10 : 26 });
    }));
    /* the bracket the tube runs along, and the band that holds it to the barrel */
    g.is('anod');
    g.plate([[168, -15.4, 1], [410, -15.4, 1], [412, -18, 2], [447, -18, 2], [448, -31, 2], [443, -36.4, 2], [232, -36.4, 2], [222, -33.6, 2], [168, -33.6, 1]], -12.6, 12.6, { b: 1.2 });
    g.skin([[-12.4, -16, 1], [12.4, -16, 1], [12.4, 4, 5], [7, 9.6, 3], [-7, 9.6, 3], [-12.4, 4, 5]], 422.6, 445, 2.6, [1, -1].map((q) => ({ y: 12.4 * q, z: -3.4, x: 434, at: rect(-4.6, -6.4, 4.6, 6.4, 1.2), o: .4 })), { b0: .8, b1: .8 });
    g.is('park', () => { screw(g, [432, 12.6, -23.6], [0, 1, 0], 4.2, 3); pin(g, 405, -22.4, -12.6, 12.6, 2, { out: .2 }); });
    /* the receiver behind, with the firing works in it */
    g.is('anod');
    g.plate([[149, -33.4, 2], [173, -33.4, 5], [210, -48.4, 10], [215.4, -58, 6], [215.4, -78, 3], [211, -82.4, 2.4], [198, -80, 2], [192, -73.4, 3], [153.4, -73.4, 3], [149, -66, 3]], -18, 18, { b: 3.4 });
    g.is('park', () => { for (const [x, y] of [[157.6, -67], [181, -51], [197, -50], [188, -74]]) pin(g, x, y, -18, 18, 1.9, { out: .3 }); });
    /* its trigger and guard, and the safety, that is swung back into the guard to be on */
    g.is('park', () => g.plate(curve([[161, -70], [161.6, -80], [165.6, -92.4]], 4).map((q          ) => [q[0], q[1], -1]).concat(curve([[162.8, -92.8], [156.6, -84], [155.6, -70]], 4).map((q          ) => [q[0], q[1], -1])), -3.4, 3.4, { b: 1 }));
    g.is('park', () => g.plate(curve([[191, -72], [196, -80], [195, -90], [187.4, -96.6]], 3).map((q          ) => [q[0], q[1], -1]).concat(curve([[186.6, -94], [191.4, -88], [191.4, -80], [185, -73]], 3).map((q          ) => [q[0], q[1], -1])), -4.4, 4.4, { b: .8 }));
    g.is('anod', () => { g.wire([[142.4, 0, -68], [144, 0, -84], [156, 0, -101], [186, 0, -100.6], [199, 0, -91], [201, 0, -80]], rect(-1, -5, 1, 5, .6), { r: 14, up: [0, 1, 0] }); g.box(196, 206, -5.4, 5.4, -90, -80, 1.6); });
    /* its own sight for the high lobbed shot, lying down on the hand guard */
    g.plate(rect(228, -9.6, 262, 9.6, 2), 28, 33.4, { ax: 'z', b: 1 });
    g.plate(rect(238, -9.4, 318, 9.4, 3), 33.8, 36, { ax: 'z', b: .5, holes: g.far ? [] : [rect(246, -6, 310, 6, 1.4)] });
    g.is('park', () => { pin(g, 240, 34.4, -12.4, 12.4, 3.2, { out: 1 }); g.near(() => { for (let i = 0; i < 5; i++) g.box(252 + i * 12, 253 + i * 12, -6.4, 6.4, 34.2, 35.8, .2); }); });
    g.near(() => { text(g, 'M203', [181, 18.04, -62], [0, 1, 0], [0, 0, 1], 3.4, { al: .5 }); text(g, '40 MM', [181, 18.04, -67.4], [0, 1, 0], [0, 0, 1], 2.6, { al: .5 }); });
  }

  /* THE BIG AR (an SR-25: the M110). The same rifle drawn half as large again round a longer round: its receivers are an AR's
     an eighth larger (EST, 218 mm against 198), its magazine's well longer still, and round its barrel a long rail that the
     barrel touches nowhere. Brown all over. */
  function sr25(g     , s     ) {
    const q = 1.12, b = s.held ? s.held.butt * 1000 : -329, end = s.muzzle * 1000, R1 = s.hgEnd * 1000, zr = 27.6 * q, x0 = 153 * q;
    g.swap = { anod: 'fde', poly: 'fdePoly' };
    g.with([q, 0, 0, 0, 0, q, 0, 0, 0, 0, q, 0], () => { arUpper(g, s); arLower(g, { ...s, well: 1.2 }); arTrigger(g); arBolt(g); arDust(g); arCharge(g); });
    s.dustAt = [97 * q, 15.9 * q, -8.2 * q, -2.9];
    g.move(1, 0, -6.4, () => a2grip(g));
    /* twenty rounds of 7.62: a steel box, straight, ribbed down its sides */
    g.on('mag', () => {
      g.is('park');
      const k = g.far ? 1 : 3, sec = (l        , w        , t        ) => { const r = !g.far && t > .4 ? .9 : 0, a             = []; for (const u of [.2, .42, .64]) a.push([l * u - 3, w, 0], [l * u - 1.6, w + r, 0], [l * u + 1.6, w + r, 0], [l * u + 3, w, 0]); return [[0, -w, 3, k]].concat(a.map((p) => [p[0], -p[1], 0]), [[l, -w, 3, k], [l, w, 3, k]], a.slice().reverse(), [[0, w, 3, k]]); };
      form(g, [[79.8, -30], [79.8, -70], [79.8, -86], [80.6, -156]], [[160.4, -30], [160.4, -68], [160.4, -80], [161.6, -150]], 12.2, { sec, smooth: 1, c1: .6 });
      g.plate([[78.4, -159.4, 1], [163.8, -152.6, 1], [163.6, -149.6, .8], [78.2, -156.2, .8]], -13.6, 13.6, { b: .7 });
    });
    lips(g, { x0: 79.8, x1: 160.4, w: 12.2, z0: -30, round: '7.62', y: 2.8, z: -20.4, x: 82, mat: 'park', fol: 'od' });
    /* THE STOCK, fixed, with the wheel on its side that lets the butt plate out */
    const T = [[b + 5, 13], [b + 40, 15], [-190, 17], [-120, 18.4], [-70, 18.4], [-47, 18.4]], U = [[b + 5, -112], [b + 40, -96.6], [-190, -58], [-120, -31.4], [-70, -22.6], [-47, -21]];
    g.is('poly', () => form(g, T, U, [19.6, 20, 19.4, 18, 17.4, 17], { p: 3.4, c0: 0, c1: .8 }));
    g.is('poly', () => form(g, [[b, 9], [b + 1.4, 13.4], [b + 5.4, 13.4]], [[b, -108], [b + 1.4, -112.6], [b + 5.4, -112.6]], [16.4, 20, 20], { p: 3.6, smooth: 1, c0: 0 }));
    g.near(() => { for (let i = 0; i < 17; i++) g.is('fdePoly', () => g.box(b - .6, b + .5, -14, 14, -103 + i * 6.6, -99.6 + i * 6.6, .4, 'x+')); });
    g.is('smooth', () => g.frame([b + 60, 18.6, -36], [0, 1, 0], [0, 0, 1], () => { g.lathe([[-2, 0], [-2, 18], [2, 18, .6], [2.6, 17, .3], [10.6, 17, 1.6], [10.6, 7, .6], [9.4, 6.4, .4], [9.4, 0]], { n: g.far ? 10 : 28 }); S.grips(g, 3.2, 9.4, 17, 0, 14, 1.4); g.near(() => g.is('soot', () => g.box(9.38, 9.46, -5, 5, -.9, .9, 0, 'x-'))); }));
    hole(g, [-74, 17.5, -6], [0, 1, 0], 4.6); g.is('park', () => { pin(g, b + 60, -36, -20.4, -10, 7, { out: .8, dish: 1.2 }); g.wire([[b + 24, -6, -104], [b + 25, -10, -112], [b + 27, -9, -122], [b + 27, 9, -122], [b + 25, 10, -112], [b + 24, 6, -104]], 1.9, { r: 5 }); });
    /* the barrel; the rail round it, holed through its slanting faces so that it cools, with ribbed covers where it is held */
    g.is('park', () => { g.spin([[x0 - 4, 12], [x0 + 20, 12, 1], [x0 + 24, 10.6], [R1 - 40, 10.2], [end - 118, 9.8, .3], [end - 117, 11.6, .5], [end - 100, 11.6, .5], [end - 99, 9.5, .3], [end - 54, 9.5]], { n: g.far ? 10 : 26 }); g.plate([[-9, 21, 3], [9, 21, 3], [12, 10, 5], [12, -8, 6], [-12, -8, 6], [-12, 10, 5]], 392, 416, { ax: 'x', b: .8 }); });
    g.is('nickel', () => g.wire([[394, 0, 17.4], [x0, 0, 17.4]], 2.5, { n: g.far ? 5 : 10 }));
    g.is('anod');
    const A = 25.4, h = 10.5, wins        = [], m = 13; for (const w of [1, 3, 5, 7]) for (let i = 0; i < m; i++) wins.push({ a: w * PI / 4, x: x0 + 34 + i * 23, at: slot(10, 15), o: .55 });
    g.spin([[x0 - .4, 14], [x0 - .4, 23, .8], [x0 + 13, 23, .8], [x0 + 13.6, 24.6, .6], [x0 + 17, 24.6]], { n: g.far ? 12 : 30 });
    g.skin([[A, -h, 1.4], [A, h, 1.4], [h, A, 1.4], [-h, A, 1.4], [-A, h, 1.4], [-A, -h, 1.4], [-h, -A, 1.4], [h, -A, 1.4]], x0 + 16, R1, 2.6, wins, { b0: .8, b1: 1.2, in: .3 });
    for (let i = 0; i < 4; i++) rail(g, i ? x0 + 17 : x0 + .8, R1 - (i ? 6 : 0), zr, { a: i * PI / 2, low: A - 1 });
    g.is('fdePoly', () => { for (const a of [PI / 2, PI, -PI / 2]) g.round(0, 0, a, () => { const st        = [], c = g.far ? 1 : 3, L = (f        ) => [[-13.4, A + 1.4, 1, c], [13.4, A + 1.4, 1, c], [14 + f, A + 6, 2, c], [8.4, zr + 4 + f, 3, c], [-8.4, zr + 4 + f, 3, c], [-14 - f, A + 6, 2, c]], N = g.far ? 1 : 15, x1 = x0 + 34, len = 150;
      for (let i = 0; i < N; i++) { const p = x1 + len * i / N, d = len / N; for (const [t, f] of N > 1 ? [[0, 0], [.22, 1.7], [.62, 1.7], [.84, 0]] : [[0, 1.2], [1, 1.2]]) st.push({ o: [p + d * t, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: L(f) }); }
      g.loft(st, { c0: .6, c1: .6 }); }); });
    for (const w of [1, 7]) for (const i of [7, 10]) g.outlet('vent', [x0 + 34 + i * 23, sin(w * PI / 4) * 24, cos(w * PI / 4) * 24], [0, sin(w * PI / 4), cos(w * PI / 4)], 7, 0, .25, 1);
    /* the front sight, folded down on the end of the rail */
    g.plate(rect(R1 - 34, -10.4, R1 - 6, 10.4, 1.6), zr - 3, zr + 5, { ax: 'z', b: 1 }); g.plate([[R1 - 33, zr + 4], [R1 - 8, zr + 4], [R1 - 9, zr + 10, 3], [R1 - 27, zr + 12, 3], [R1 - 33, zr + 9, 2]], -6, 6, { b: 1.2 }); g.is('park', () => pin(g, R1 - 14, zr + 5.6, -12, 12, 3, { out: 1 }));
    g.is('park', () => cage(g, end - 52, 3.95, { L: 52, r: 11.4, len: 25, w: 4.1 }));
    g.swap = null;
    foldedSight(g, -34, zr); harris(g, b + 800, -zr - .2);
    g.seat('laser', [352, 0, zr], 0); g.seat('light', [394, zr, 0], PI / 2); g.seat('grip', [375, 0, -zr], PI);
  }
  /* a plain low gas block under a long guard */
  function gasBlock(g     , x        ) {
    g.is('park', () => { g.plate([[-9, 21, 2], [9, 21, 2], [11.4, 14, 3], [11.4, -6, 4], [6, -12, 4], [-6, -12, 4], [-11.4, -6, 4], [-11.4, 14, 3]].map((p) => [p[0], min(p[1], 17.4), p[2]]), x, x + 20, { ax: 'x', b: .8 }); });
  }

  /* ==== THE KALASHNIKOVS =================================================================================================
     Read off photographs of an AK-74M (943 mm over all) and an AKM (880 mm), both square on, scaled by those lengths; sight to
     sight they come to 371 and 375 mm against 379 as published. x from the notch of the rear sight. The bolt face is near
     x -10 (the magazine's top round lies x -76 to -17), the muzzle 385 and the devices beyond it. */

  /* the receiver: one pressed sheet folded up into a channel, riveted to a block at each end, deeper behind than before. Its
     right wall is cut down where the brass goes out and, behind that, lower than the cover by the height of the handle that
     runs along there. Over it lies a thin pressed cover, open on the right to match. */
  function akReceiver(g     , o     ) {
    g.is('enamel');
    g.plate([[-232, -3], [-232, -47.4, 1.2], [-104, -41.6], [31, -35.4, 1], [31, -3]], -15.6, 15.6, { b: 1.6 });
    const top             = [[31, 10.4, 1], [31, -4], [-232, -4], [-230.6, -1.4, 1], [-226.6, 4, 1], [-223, 10.4, 1]];
    g.plate(top.concat([[-129, 10.4, 1], [-129, 3.6, 1.2], [-71, 3.6, 2], [-68, .6, 2], [9.4, .6, 2], [9.4, 10.4, 1]]), 14.2, 15.6, { b: .5 });
    g.mirror(() => g.plate(top, 14.2, 15.6, { b: .5 }));
    g.box(10, 31, -14.4, 14.4, -4, 10.2, .4); g.box(-231, -214, -14.4, 14.4, -4, 8, .4);
    g.open(.1, () => g.plate(rect(-214, -14.3, 10, 14.3), -3.4, -2.9, { ax: 'z', nolo: true, nowall: true }));
    /* THE COVER */
    const C = (h        )             => [[-15.9, 10.6, 0], [15.9, 10.6, 0], [15.9, 10.6 + (h - 10.6) * .22, 1, 2], [15.2, 10.6 + (h - 10.6) * .46, 6, 3], [8.6, h, 8, 5], [-8.6, h, 8, 5], [-15.2, 10.6 + (h - 10.6) * .46, 6, 3], [-15.9, 10.6 + (h - 10.6) * .22, 1, 2]];
    g.skin(C(27.6), -201, 9.4, 1.1, [{ y: 15.9, z: 10.6, x: -30.8, at: [[-15, -98.2, 0], [3, -98.2, 2.4], [3, -42, 1], [7.6, -37.6, 4], [7.6, 40.2, 2], [-15, 40.2, 0]], o: .4 }], { b0: 0, b1: .4, in: .1, no0: true });
    g.loft([[-201, 27.6], [-203.4, 26.6], [-212, 18.6], [-219.6, 11.8], [-221, 11]].map(([x, h]) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: C(h) })), { c1: 0 });
    g.near(() => { g.both((sd        ) => { g.plate(rect(-198, 12.6, sd > 0 ? -133 : 4, 14, .6), 15.7, 16.5, { b: .4, lo0: true }); }); if (o.ribs) for (const x of [-182, -150, -118]) g.box(x, x + 5, -8.4, 8.4, 27, 28.2, .5, 'z-'); });
    /* the button behind it: the end of the return spring's guide, that holds the cover on */
    g.is('oiled', () => g.lathe([[-226.4, 0], [-226.4, 3.7, .6], [-216, 3.7], [-216, 0]], { z: 11.6, n: g.far ? 6 : 14 }));
    /* rivets, the dimples over the magazine that keep it true, the pins of the trigger */
    g.is('enamel', () => { for (const [x, z, r] of [[3, -7, 2.7], [21, -7, 2.7], [20.6, 5.6, 2.3], [-28, -25, 2.7], [-218, -10.4, 2.6], [-213, -38, 2.6], [-186, -24, 2.6]]) pin(g, x, z, -15.6, 15.6, r, { out: .9, dish: .05 }); });
    g.is('oiled', () => { for (const [x, z] of [[-147, -38], [-107, -30], [-92, -33]]) pin(g, x, z, -15.6, 15.6, 1.9, { out: .35 }); });
    g.near(() => g.both(() => g.open(.45, () => g.plate(pad(25, 10, 4.9, -51, -27), 15.62, 15.72, { b: 0, lo0: true }))));
    g.both((sd        ) => { if (sd > 0) { text(g, 'AB', [-63.6, 15.63, -3], [0, 1, 0], [0, 0, 1], 3); text(g, 'ОД', [-63.6, 15.63, -16], [0, 1, 0], [0, 0, 1], 3); } });
    text(g, o.no || 'КА 184427', [22, -15.63, -21], [0, -1, 0], [0, 0, 1], 3.4);
    /* the rail on its left for a telescope's mount */
    if (o.side) g.mirror(() => { g.plate([[-106, -12, 1], [-6, -12, 1], [-6, -27, 1], [-22, -30, 2], [-90, -30, 2], [-106, -27, 1]], 15.4, 19, { b: .6, lo0: true }); g.plate([[-104, -13.6, 1], [-8, -13.6, 1], [-8, -25.4, 1], [-104, -25.4, 1]], 18.8, 22.4, { b: 1.2, lo0: true }); for (const x of [-96, -56, -16]) pin(g, x, -20, 20, 22.4, 2.6, { out: .5 }); });
  }

  /* THE CARRIER. Half a kilogram of bare steel, piston and all, in one piece with the handle that sticks out of its side: it
     goes back 112 mm (measured), its tail then against the block the stock is held by, and slams home, and the handle goes with it. The bolt under it turns as it is driven. */
  function akBolt(g     ) {
    g.on('bolt', () => {
      g.is('steel');
      g.plate([[-101, 1.4], [-101, 9, 2], [-87, 16.4, 4], [-20, 18.6, 1], [4, 18.6, 3], [9, 14, 2], [9, 10.4, 1], [-37, 10.4, 2], [-41, 1.4, 1]], -10.6, 12.4, { b: .8 });
      /* the groove its rail runs in, all along its side */
      g.near(() => g.plate([[-99, 4.6, .5], [-42, 4.6, .5], [-42, 6.6, .5], [-99, 6.6, .5]], 12.42, 12.5, { b: 0, lo0: true, nowall: true }));
      /* THE BOLT: a round body, and a head with two lugs that lock into the block the barrel is in; the claw that pulls the
         case out lies along its right side */
      g.is('steel', () => { g.spin([[-46, 0], [-46, 7.4, .5], [-19, 7.4, .5], [-18.4, 9, .5], [-10.6, 9, .6], [-10.6, 5.4, .2], [-12, 5.2], [-12, 0]], { z: .4, n: g.far ? 8 : 20 }); });
      g.is('oiled', () => { g.plate([[-31, -.6, .8], [-11, -1.6, .6], [-11, 3.6, .6], [-16, 3.8, 1], [-31, 3, .8]], 6, 9.4, { b: .4 }); pin(g, -26, 1.2, 6, 9.4, 1.1, { out: .15 }); });
      /* the handle: out of the carrier's side, a little up and back, its end rounded for a thumb */
      const H = [[3.4, 11.6, 8.4, 4.7, 4.2], [3.6, 16.4, 8.5, 4.2, 4.1], [2.6, 23, 10, 3.6, 4.1], [.6, 30, 12.6, 4, 4.8], [-1.8, 36.4, 15.4, 4.4, 5.2], [-2.6, 39.4, 17, 3.2, 3.8]];
      g.loft(H.map(([x, y, z, a, b], i) => ({ o: [x, y, z], u: [1, 0, 0], v: [0, i > 2 ? -.4 : -.1, 1], L: oval(-a, a, b, 2.4, g.far ? 8 : 18) })), { c1: 1.4 });
    });
  }

  /* the lever that is safety and selector at once. It turns on a pin behind; up it shuts the handle's slot, here it stands at
     the middle place, automatic fire */
  function akSelector(g     ) {
    g.on('selector', () => g.is('enamel', () => g.turn([-172, 0, -17], [0, 1, 0], .17, () => {
      g.plate([[-180, -17, 6], [-178.6, -11, 5], [-172, -9, 5], [-160, -11.6, 6], [-102, 1, 3], [-97, 4, 2], [-68.4, 7.6, 2], [-66.6, 1.4, 2], [-70, -2.6, 2], [-92, -5.6, 5], [-160, -21.4, 6], [-168, -25.4, 5], [-176.6, -24, 5]], 15.9, 17.3, { b: .5 });
      g.near(() => { g.plate([[-158, -15.6], [-104, -3.6, 1], [-104.6, -6, 1], [-158.6, -18.6]], 17.2, 18, { b: .5, lo0: true });
        g.is('crack', () => g.plate([[-180.8, -17.4, 6], [-179.2, -10.4, 5], [-172, -8.2, 5], [-159.8, -11, 6], [-102.4, 1.6, 3], [-97, 4.8, 2], [-67.8, 8.4, 2], [-65.8, 1, 2], [-69.6, -3.4, 2], [-92, -6.5, 5], [-160, -22.4, 6], [-168, -26.4, 5], [-177, -25, 5]], 15.62, 15.72, { b: 0, lo0: true, nowall: true })); });
      g.box(-84, -72, 16.6, 23.6, -.6, 1.4, .6); pin(g, -172, -17, 14, 17.3, 5, { out: 1.4, dish: .8 });
    })));
  }

  /* under it: the trigger, its guard bent from a strip, and the catch that holds the magazine */
  function akBelow(g     ) {
    g.on('trigger', () => g.is('oiled', () => g.plate(curve([[-141, -42], [-141, -52], [-137, -62], [-130.6, -69]], 3).map((p          ) => [p[0], p[1], -1]).concat(curve([[-132, -70.8], [-141, -64.4], [-146.4, -54], [-147.6, -42]], 3).map((p          ) => [p[0], p[1], -1])), -3.6, 3.6, { b: 1 })));
    g.is('enamel');
    g.wire([[-160, 0, -45], [-158.4, 0, -73], [-149, 0, -81], [-112, 0, -77.4], [-104.6, 0, -70], [-104.6, 0, -42]], rect(-.9, -5.6, .9, 5.6, .5), { r: 8, up: [0, 1, 0] });
    g.plate([[-106, -42], [-87, -42], [-87, -72, 1], [-97, -73, 1], [-104, -70, 1]], -5.4, 5.4, { b: .6 }); pin(g, -92, -61, -5.4, 5.4, 2.2);
    g.is('oiled', () => g.plate([[-88, -44], [-82.6, -44], [-80.4, -58, 3], [-77, -80.4, .8], [-79.8, -81, .8], [-85, -64, 4]], -6, 6, { b: .6 }));
  }
  function akGrip(g     , o     ) {
    const R = [[-214.6, -44], [-211.4, -56], [-211, -70], [-215, -92], [-221.6, -115], [-227.4, -134], [-227.6, -143], [-222, -151.6]], F = [[-158.6, -40], [-160.4, -66], [-168, -77], [-176, -94], [-182.4, -114], [-187, -128], [-184.6, -141], [-192, -154.4]], W = [15, 15.4, 14.6, 14.8, 15.4, 16, 16, 14.4];
    g.is(o.grip || 'smooth', () => form(g, R, F, W, { p: 3.4, c1: 2.6 }));
    /* the chequered panel let into each side */
    g.near(() => {
      const n = 10, T = Array.from({ length: n }, (_, i) => i / (n - 1)), B = T.map((t) => [-201.4 - 20.6 * t, -70 - 69 * t]), E = T.map((t) => [-181 - 22 * t, -70 - 71 * t]), W2 = T.map((t) => 15 + 1.5 * t * t);
      g.both(() => g.is(o.grip ? 'bakelite' : 'poly', () => {
        form(g, B, E, W2, { smooth: 1, sec: (l        , w        ) => [[0, w - 2, 0], [l, w - 2, 0], [l, w + .45, .4], [0, w + .45, .4]] });
        /* chequered: two sets of fine ridges across each other */
        if (o.grip) for (const k of [1, -1]) for (let i = 0; i < 15; i++) {
          const v = i / 14, P = (t        , e        ) => { const j = Math.min(n - 2, Math.floor(t * (n - 1))), f = t * (n - 1) - j, m = (A            , q        ) => A[j][q] + (A[j + 1][q] - A[j][q]) * f; return [m(B, 0) + (m(E, 0) - m(B, 0)) * e, 15.5 + 1.5 * t * t, m(B, 1) + (m(E, 1) - m(B, 1)) * e]; };
          const t0 = Math.max(0, v - .14), t1 = Math.min(1, v + .14), e = (t        ) => .5 + k * (t - v) / .28 * .92;
          g.wire([P(t0, e(t0)), P((t0 + t1) / 2, e((t0 + t1) / 2)), P(t1, e(t1))], [[-.42, -.3, 0], [.42, -.3, 0], [0, .42, 0]], { up: [0, 1, 0] });
        }
      }));
    });
  }
  /* the stock, and what is under its butt plate. b: where the butt is */
  function akStock(g     , b        , o     ) {
    const X = (x        ) => -232 + (x + 232) * (b + 232) / (-477 + 232), T = [[-471, -11.2], [-430, -11], [-380, -11], [-334, -11], [-318, -13], [-303, -15.2], [-286, -13], [-258, -7.6], [-232, -6.2]], U = [[-471, -109.4], [-430, -104.6], [-380, -91], [-334, -71.6], [-318, -66.4], [-303, -62.6], [-286, -59], [-258, -53.6], [-232, -47.6]];
    const W = o.wood ? [18.6, 19.4, 19.4, 18, 17.2, 16.6, 16, 15.8, 15.4] : [19, 19.6, 19.6, 19, 18.4, 17.6, 17, 16.2, 15.4];
    g.is(o.wood ? 'wood' : 'poly', () => form(g, T.map(([x, z]) => [X(x), z]), U.map(([x, z]) => [X(x), z]), W, { p: o.wood ? 2.7 : 3.6, c0: 0 }));
    g.is(o.wood ? 'enamel' : 'rubber', () => form(g, [[b, -14.6], [b + 1.6, -11.4], [X(-470.6), -10.8]], [[b, -105.6], [b + 1.6, -109], [X(-470.6), -109.8]], [15.4, 18.6, 19.2], { p: 3.2, smooth: 1, c0: 0 }));
    if (!o.wood) g.near(() => g.both(() => {
      g.open(.5, () => g.is('smooth', () => g.plate([[X(-432), -50, 2], [X(-338), -35.4, 5], [X(-331), -40, 5], [X(-338), -46, 5], [X(-432), -62, 2]], 19.2, 19.72, { b: .1, lo0: true })));
      g.is('enamel', () => { g.box(X(-236), X(-229), 15, 16.4, -32, -10, .5); g.wire([[X(-270), 17.6, -14], [X(-258), 17.6, -20], [X(-257), 17.6, -40], [X(-268), 17.6, -48], [X(-274), 17.6, -40], [X(-274), 17.6, -18], [X(-270), 17.6, -14]], 1.5, { r: 4 }); });
    })); else g.is('enamel', () => { g.wire([[X(-424), 0, -96], [X(-416), 0, -91], [X(-398), 0, -86], [X(-390), 0, -86]].map((p) => [p[0], 0, p[2] - 3]), 1.8); g.wire([[X(-407), -9, -96], [X(-404), -15, -99], [X(-400), -15, -104], [X(-400), 15, -104], [X(-404), 15, -99], [X(-407), 9, -96]], 1.7, { r: 3 }); });
    /* the tang it is screwed to */
    g.is('enamel', () => { g.plate([[-262, -10.4], [-228, -8.4], [-228, -5], [-262, -7.4]], -7, 7, { b: .6 }); });
  }

  /* what is ahead of the receiver. The gas is bled from the barrel through the block 70 mm short of the front sight and drives
     the piston back down the tube over the barrel; when the piston has gone past, what gas is left puffs out by the small
     holes round the back of the block. */
  function akFront(g     , o     ) {
    const slow = o.akm, sh = o.sh;
    g.is('enamel');
    /* the rear sight's block, between the walls of the receiver and the hand guards */
    g.plate([[8, 9], [8, 31.6, 1], [15, 33.4, 2], [45, 33.4], [45, 36, 2], [64, 37.4, 3], [76.6, 31, 4], [76.6, 9]], -12.2, 12.2, { b: 1 });
    g.both(() => { g.plate([[43, 32], [44, 40.4, 3], [56, 41.4, 3], [60, 39.6, 1], [66, 41, 4], [74.6, 37, 4], [76, 31]], 8.6, 12, { b: .8 }); pin(g, 55, 38, 9, 12, 2.6, { out: .8 }); });
    /* the leaf, its slider, and the notch the eye looks through: the tops of its two shoulders on the sight line, level with the
       top of the front post when it is on */
    g.plate([[1, sh - 7.6], [1, sh - 5, .6], [58, 39.6, .6], [58, 37]], -6.4, 6.4, { b: .4 });
    g.plate([[-7.4, sh - 8.2], [7.4, sh - 8.2], [7.4, sh, 1.2], [1.05, sh, .3], [1.05, sh - 1.8, .2], [-1.05, sh - 1.8, .2], [-1.05, sh, .3], [-7.4, sh, 1.2]], -.4, 2.6, { ax: 'x', b: .3 });
    g.box(11, 18.4, -9.6, 9.6, sh - 9.4, sh - 3.4, .8); g.is('oiled', () => pin(g, 14.6, sh - 6.4, -10.6, 10.6, 3, { out: .6 }));
    g.near(() => { for (let i = 0; i < 7; i++) text(g, String(i + 3), [24 + i * 4.4, 0, sh - 4.9 - i * .07], [0, 0, 1], [1, 0, 0], 2, { al: .5 }); });
    /* the barrel, through both hand guards to the front sight */
    g.is('blued', () => g.spin([[31, 11.4], [60, 11.4, 1], [66, 8.4], [190, 8.4], [190, 7.9, .3], [300, 7.6], [388, 7.3]], { n: g.far ? 9 : 22 }));
    /* the gas tube: flutes pressed into it ahead of the wood so that it does not turn */
    const J = slow ? 239 : 247, zt = slow ? 23.4 : 21.6;
    g.is('enamel', () => { g.spin([[77, 8.9], [190, 8.9], [194, 8.9, .3], [195, 9.4, .3], [J - 3, 9.4, .5], [J - .6, 9, .3]], { z: zt, n: g.far ? 9 : 22 }); g.near(() => { for (const a of [PI / 2, -PI / 2, .6, -.6]) g.round(0, zt, a, () => g.open(.55, () => g.plate(slot(40, 3.6).map((p          ) => [p[0] + 212, p[1], p[2]]), zt + 9.38, zt + 9.52, { ax: 'z', b: .1, nolo: true }))); }); });
    /* THE GAS BLOCK */
    if (slow) {
      g.spin([[J, 7], [J, 9.7, .5], [256, 9.7]], { z: zt, n: g.far ? 9 : 22 });
      form(g, [[254, zt - 9.7], [256.4, zt - 9.7], [259, 12.6], [261.6, 8], [262, 2]], [[254, zt + 9.7], [261.4, zt + 9.5], [268, 23.6], [276, 14.6], [289.4, 8]], [9.7, 9.7, 9.3, 8.6, 7.6], { p: 2.1, smooth: 2, c0: 0 });
    } else {
      g.spin([[J, 7], [J, 9.7, .5], [270, 9.7, .3], [275.6, 8.8, 2.6], [277, 5, 1], [277, 0]], { z: zt, n: g.far ? 9 : 22 });
      form(g, [[261, 21], [261.6, 16], [262.4, 11], [263, 3]], [[276.6, 21], [277, 15.6], [282, 10.4], [297, 5]], [7.4, 6.8, 7, 8], { p: 2.6, smooth: 2, c0: 0 });
    }
    const e = slow ? 290 : 298;
    g.spin([[262, 7], [262, 11.2, .8], [e, 11.2, .8], [e, 7]], { n: g.far ? 9 : 22 });
    g.plate([[e - 12, -8], [e, -8], [e, -13], [e, -20.6, 1.4], [e - 11.4, -20.6, 1.4], [e - 13, -13, 2]], -4.8, 4.8, { b: 1 });
    for (const x of [270, e - 7]) pin(g, x, -7.6, -10.6, 10.6, 1.7, { out: .3 });
    /* its vents, two on each side and one on top, right behind the block where the piston leaves its cylinder */
    for (const a of [PI / 2 - .42, PI / 2 + .42, -PI / 2 + .42, -PI / 2 - .42]) { const c = [J + 3.4, 9.7 * sin(a), zt + 9.7 * cos(a)], d = [0, sin(a), cos(a)]; hole(g, c, d, 1.9); g.outlet('gas', c, [-.25, sin(a), cos(a)], 1.9, .25, .25, .9); }
    /* the front sight: its base round the barrel, and two ears that curl in over the post */
    g.spin([[361, 7], [361, 10.4, .8], [385.4, 10.4, .8], [385.4, 7]], { n: g.far ? 9 : 22 });
    g.plate([[361, 7], [363, 22, 6], [365.4, 33, 1], [380.6, 33, 1], [382.6, 18, 8], [384.4, 7]], -6.6, 6.6, { b: 1.4, holes: [[[367, 15.4, 2.6], [378.6, 15.4, 2.6], [378, 23.8, 2.6], [368.4, 23.8, 3]]] });
    g.both(() => g.with([1, 0, 0, 0, 0, 1, -.14, .14 * 34, 0, 0, 1, 0], () => g.plate([[365, 31], [366.6, 42, 4], [370, sh + 3.4, 3], [379.6, sh + 3.4, 2.4], [380.8, 42, 4], [381, 31]], 3.8, 7.3, { b: 1 })));
    pin(g, 373.6, 33.6, -7.2, 7.2, 4.4, { out: .3 });
    g.on('post', () => g.is('oiled', () => g.lathe([[30, 0], [30, 2.6, .3], [sh - 9, 2.6, .3], [sh - 8.4, 1.1, .1], [sh, 1.1, .1], [sh, 0]], { ax: 'z', y: 373, n: g.far ? 6 : 12 })));
    g.plate([[361.6, -7], [385.4, -7], [382, -13.6, 3], [368, -14.6, 3]], -4.4, 4.4, { b: 1 });
    /* the cleaning rod under the barrel */
    g.is('oiled', () => g.spin([[188, 2.1], [366, 2.1], [366, 2.9, .5], [382, 2.9, .8], [382, 0]].map((p) => p), { z: -15.4, n: g.far ? 5 : 10 }));
  }
  /* plastic hand guards (the AK-74M's), slotted near the front so that air passes round the barrel */
  function akPlastic(g     ) {
    g.is('poly');
    const S = [[-23.2, 6.6, 3], [-23.6, -16, 9], [-14, -28.6, 9], [14, -28.6, 9], [23.6, -16, 9], [23.2, 6.6, 3]], wins        = [];
    for (const sd of [1, -1]) for (let i = 0; i < 5; i++) wins.push({ y: sd * 23.4, z: 1.2, x: 153.4 + i * 6.4, at: pad(12, 4.2, 1.4), o: .3 });
    g.skin(S, 104, 185, 3, wins, { b0: 0, no0: true, b1: .8, in: .12 });
    const c = g.far ? 1 : 4, L = (l        , w        ) => [[0, -w, 3, c], [l - 10, -w - .4, 9, c], [l, -w + 9, 9, c], [l, w - 9, 9, c], [l - 10, w + .4, 9, c], [0, w, 3, c]];
    form(g, [32, 40, 48, 58, 72, 88, 104].map((x) => [x, 6.6]), [[32, -33], [40, -38.4], [48, -39.6], [58, -37.4], [72, -32.6], [88, -30.4], [104, -28.6]], [22, 23, 23.4, 23.4, 23.2, 23.2, 23.2], { sec: L, c0: 1 });
    g.near(() => g.both(() => { for (let i = 0; i < 6; i++) g.open(.28, () => g.is('soot', () => g.box(35, i ? 83 : 148, 23.3, 23.72 + (i > 4 ? -.1 : 0), 4.6 - i * 5.3, 6 - i * 5.3, .1, 'y-'))); }));
    /* the upper one, over the gas tube */
    g.skin([[-17.6, 11.6, 1], [17.6, 11.6, 1], [18, 22, 4], [13.4, 33, 9], [5, 36.2, 9], [-5, 36.2, 9], [-13.4, 33, 9], [-18, 22, 4]], 83, 184.6, 3, [], { b0: 1, b1: .8, in: .15 });
    g.is('enamel', () => { g.plate([[-16.6, 11, 2], [16.6, 11, 2], [17, 22, 4], [12.6, 34, 9], [-12.6, 34, 9], [-17, 22, 4]], 77, 82.6, { ax: 'x', b: .8, holes: [g.circle(0, 21.6, 9)] }); akCap(g, 24, 36.6, -24.4); });
  }
  /* wooden ones (the AKM's): the upper has two gaps along each lower edge, and there the tube shows */
  function akWood(g     ) {
    g.is('wood');
    form(g, [28, 36, 45, 57, 72, 95, 130, 177].map((x) => [x, 13]), [[28, -27], [36, -31.4], [45, -33], [57, -30.6], [72, -25.4], [95, -23.4], [130, -22.4], [177, -20.8]], [20.6, 22, 22.6, 22.6, 21.8, 21.6, 22, 21.4], { p: 3.2, c0: .6, c1: .6 });
    const wins        = []; for (const sd of [1, -1]) for (const [a, b] of [[87, 116], [125, 164]]) wins.push({ y: sd * 17.6, z: 17.4, x: (a + b) / 2, at: pad(7, b - a, 3), o: .3 });
    g.skin([[-17.2, 13.4, 1], [17.2, 13.4, 1], [18, 24, 5], [13, 35.4, 10], [4.6, 38.8, 10], [-4.6, 38.8, 10], [-13, 35.4, 10], [-18, 24, 5]], 78, 177, 4, wins, { b0: 1, b1: .6, in: .15 });
    g.is('enamel', () => { g.plate([[-16.6, 13, 2], [16.6, 13, 2], [17.4, 24, 4], [12.4, 37, 9], [-12.4, 37, 9], [-17.4, 24, 4]], 72, 77.6, { ax: 'x', b: .8, holes: [g.circle(0, 23.4, 9)] }); akCap(g, 23, 38.6, -21.6, -7.4); });
    g.outlet('vent', [101, 18, 18], [0, .9, .44], 6, 0, .25, 1); g.outlet('vent', [144, 18, 18], [0, .9, .44], 8, 0, .25, 1); g.outlet('vent', [101, -18, 18], [0, -.9, .44], 6, 0, .25, 1); g.outlet('vent', [144, -18, 18], [0, -.9, .44], 8, 0, .25, 1);
  }
  /* the cap that holds both guards at the front */
  function akCap(g     , w        , top        , low        , dx = 0) {
    g.plate([[-w, 6, 6], [-w + .4, -12, 8], [-w + 10, low, 8], [w - 10, low, 8], [w - .4, -12, 8], [w, 6, 6], [18.4, 13, 4], [18.4, 24, 6], [12.8, top - 1.4, 9], [-12.8, top - 1.4, 9], [-18.4, 24, 6], [-18.4, 13, 4]], 184.6 + dx, 193.6 + dx, { ax: 'x', b: 1.2 });
    g.spin([[190 + dx, 12], [198, 12, 1], [198, 8]], { n: g.far ? 9 : 20 }); g.box(186 + dx, 198, -3.4, 3.4, -20, -11, .8);
  }

  /* ---- the magazines. Each: its back edge and its front edge down the curve, half its width ---- */
  function akMag(g     , o     ) {
    const five = o.round === '5.45', B = five ? [[-79.4, -30], [-79, -42], [-74.6, -66], [-67, -88], [-58, -110], [-47, -136], [-35, -164], [-22, -192], [-9.6, -217.6]] : [[-79.4, -24], [-78.4, -36], [-73, -62], [-62, -92], [-50, -118], [-34, -143], [-15, -166], [5, -184], [27, -199]];
    const F = five ? [[-15, -30], [-14.6, -42], [-10, -64], [-3, -86], [6, -107], [16, -127], [26.6, -145], [36.6, -160], [45.6, -174]] : [[-20.4, -24], [-20, -40], [-15, -58], [-6, -78], [6.6, -99], [20, -116.6], [33, -130], [46, -141], [58.6, -150]];
    const w = five ? 11.8 : 13, k = g.far ? 1 : 3;
    g.on('mag', () => {
      const steel = o.mag === 'steel', ribs = steel ? [.16, .30, .44, .58] : [];
      g.is(steel ? 'blued' : o.mag);
      const sec = (l        , hw        , t        ) => {
        const r = !g.far && steel && t > .16 && t < .86 ? 1 : 0, R             = [];
        for (const q of ribs) R.push([l * q - 2.2, hw, 0], [l * q - .9, hw + r, 0], [l * q + .9, hw + r, 0], [l * q + 2.2, hw, 0]);
        /* a seam down each side near the front, where the box narrows to take the rounds' necks */
        const N = l * .74, e = steel ? 1.5 : 1.1, a = [[N, hw, 0], [N + 2, hw - e, 0]];
        const right = R.concat(a);
        return [[0, -hw, 4, k]].concat(right.map((p) => [p[0], -p[1], 0]), [[l, -hw + e, 3, k], [l, hw - e, 3, k]], right.slice().reverse(), [[0, hw, 4, k]]);
      };
      form(g, B, F, w, { sec, c0: .5, c1: .6 });
      const p = B[B.length - 1], q = F[F.length - 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]), l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      g.with([cos(a), 0, -sin(a), p[0], 0, 1, 0, 0, sin(a), 0, cos(a), p[1]], () => g.plate(rect(-1.6, -w - 1.2, l + 1.8, w + 1.2, 3), -2.4, 2.6, { ax: 'z', b: .8 }));
      /* the plastic one's front edge is ribbed to grip it by; the steel one has a stiffening cross near the bottom */
      g.near(() => {
        if (!steel) for (let i = 1; i < 9; i++) { const t = i / 9.6 * 8, j = Math.floor(t), f = t - j, P = (E            ) => [E[j][0] + (E[Math.min(8, j + 1)][0] - E[j][0]) * f, E[j][1] + (E[Math.min(8, j + 1)][1] - E[j][1]) * f], u = P(B), v = P(F), lu = Math.hypot(v[0] - u[0], v[1] - u[1]), c = (v[0] - u[0]) / lu, s2 = (v[1] - u[1]) / lu;
          g.both(() => g.with([c, 0, -s2, u[0], 0, 1, 0, 0, s2, 0, c, u[1]], () => g.box(lu * .79, lu * .96, w - 1.5, w - .2, -.8, .8, .4, 'y-'))); }
        else { const c = cos(a), s2 = sin(a); g.both(() => g.with([c, 0, -s2, p[0], 0, 1, 0, 0, s2, 0, c, p[1]], () => { g.box(8, l - 10, w - .6, w + .9, 12, 14.6, .7, 'y-'); g.box(8, l - 24, w - .6, w + .9, 20, 22.4, .7, 'y-'); })); }
      });
      /* the lug it hooks in by, behind */
      g.is(steel ? 'blued' : 'oiled', () => g.box(-83.4, -79, -4, 4, -45, -38, .6));
    });
    lips(g, { x0: B[0][0], x1: F[0][0], w: w - .4, z0: B[0][1], round: o.round, y: 2, z: five ? -14 : -14.6, x: -76, mat: o.mag === 'steel' ? 'blued' : o.mag, t: o.mag === 'steel' ? 1.1 : 1.8, case: 'lacquer', fol: o.mag === 'steel' ? 'blued' : 'poly' });
  }

  function ak(g     , s     ) {
    const b = s.held ? s.held.butt * 1000 : -477, sh = (s.ironH || s.sightH) * 1000, end = s.muzzle * 1000, akm = s.brakeKind === 'slant', o = { akm, sh, wood: akm, side: !akm, grip: akm ? 'bakelite' : null, round: s.round, mag: s.magMat, ribs: akm, no: s.no };
    akReceiver(g, o); akBolt(g); akSelector(g); akBelow(g); akGrip(g, o); akStock(g, b, o); akFront(g, o); if (akm) akWood(g); else akPlastic(g); akMag(g, o);
    g.is('blued', () => akm ? slant(g, end - 30, 3.9) : brake74(g, end - 82, s.round === '5.45' ? 2.8 : 3.95, { r: s.round === '5.45' ? 12.8 : 13.4 }));
    g.outlet('port', [-20, 15, 12], [.15, .9, .4], 7, 1, 1, 1);
    /* its magazine hangs by the top of its front edge on a lug at the front of the well, and is swung up at the back */
    s.rock = [s.round === '5.45' ? -.016 : -.021, (s.round === '5.45' ? -.030 : -.024) - s.sightH, .5]; s.loose = 'ak';
  }

  root.CinderGunRifles = { ar, ak, sr25, a2grip, foldedSight };
})(typeof globalThis !== 'undefined' ? globalThis : this);
