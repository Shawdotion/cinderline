/* GENERATED from src/gun-plasma.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-plasma.ts (Sparks): the TR-1 "Torus" plasma carbine, close to. Drawing's side; the battle's is plasma-gun.ts.

   Nobody has made one, so there is no photograph to measure. What it looks like is what it would have to have, from the sums at the
   head of plasma-gun.ts, laid out so that a man can hold it. From the butt forward:
     the bank      two cans of capacitors end to end, which are the stock: a shot's worth of current has to be let go in a ten
                   thousandth of a second, and no cell can do that
     the chamber   a block of white ceramic where the arc is struck in the gas, with a round window each side to see it by
     the cell      forty shots of power and of gas in one box, in the well a magazine would have. The tube down the middle of it is
                   its gauge: gas from its own bottle, alight up to the level of what is left
     the throat    fourteen fins and a collar round the narrowest place, where the heat stays. It is the part that glows
     the coils     six of them, each wound in six turns between two discs of clear silica on a silica tube. The arc in the tube
                   lights the discs, one after another as the bank fills, so how far the light has got is whether it will fire
     the rods      four, that hold it all together: the coils push at one another with some hundreds of kilogrammes
     the horn      copper, with the last and widest coil round its mouth: a ring, which is where the name comes from
   Copper bars down both sides carry the current in; the guard under them keeps his hand off five thousand volts.

   MILLIMETRES, x forward from the rear of the sight's rail, y to the right, z up from the bore (gun-shapes.ts). All EST. */
(function (root     ) {
  'use strict';
  const K = root.CinderGunShapes, G = root.CinderGunParts, PI = Math.PI, cos = Math.cos, sin = Math.sin;
  const { rect, slot, pad, oval } = K, { pin, screw, text, blade, mouth, bore, rail, curve } = { ...G, curve: K.curve };

  /* where the row of coils starts and ends, and how many: the light runs from the one to the other (pov-weapons.ts `arc`) */
  const FROM = 270, STEP = 22.2, COILS = 6, FRONT = 406;
  /* half widths: the discs, the windings, the tube, and where the rods stand */
  const RF = 25, RW = 21.6, RT = 12, RR = 29.4;

  function torus(g     , s     ) {
    const b = s.held ? s.held.butt * 1000 : -318, end = s.muzzle * 1000, far = g.far, n = far ? 9 : 26;

    /* ---- THE BODY: a plain box for the works, a rail along the top of it ---- */
    g.is('anod');
    g.plate([[-62, 21, 3], [-62, -13, 9], [-42, -18, 6], [118, -18, 1], [118, 21, 1]], -17, 17, { b: 2 });
    rail(g, -22, 186, 27.6, { low: 19 });
    g.near(() => g.both((sd        ) => {
      /* a cover each side, let in, with its four screws */
      g.is('anod', () => g.plate([[-50, 13, 3], [-50, -7, 6], [-38, -12, 4], [46, -12, 3], [46, 13, 3]], 16.6, 18.2, { b: .7 }));
      for (const [x, z] of [[-44, 8], [40, 8], [-33, -7.4], [40, -7.4]]) screw(g, [x, 18.2, z], [0, 1, 0], 2.1, .8);
      G.seam(g, [[56, 21], [56, -18]], 17.04, .5);
      /* the slots its own small blower draws through */
      g.is('soot', () => g.open(.12, () => { for (let i = 0; i < 5; i++) g.plate([[-20 + i * 7, -3, 1], [-16.6 + i * 7, -3, 1], [-14.6 + i * 7, 8, 1], [-18 + i * 7, 8, 1]], 18.21, 18.25, { b: 0, lo0: true, nowall: true }); }));
    }));
    /* the back plate, and the lamp on it that says the bank is live */
    g.is('park', () => g.plate([[-18, -11, 6], [-18, 18, 3], [18, 18, 3], [18, -11, 6]], -65, -61.6, { ax: 'x', b: .8 }));

    /* ---- THE CHAMBER: ceramic, held in two straps ---- */
    const oct = (e        )             => [[-22.6 - e, -11, 3], [-22.6 - e, 13, 3], [-13, 22.6 + e, 3], [13, 22.6 + e, 3], [22.6 + e, 13, 3], [22.6 + e, -11, 3], [13, -20.6 - e, 3], [-13, -20.6 - e, 3]];
    g.is('ceramic', () => g.plate(oct(0), 118.2, 200, { ax: 'x', b: 1.6 }));
    g.is('park', () => { for (const x of [124, 187]) g.plate(oct(1.5), x, x + 6.5, { ax: 'x', b: .8 }); });
    g.both((sd        ) => {
      g.is('nickel', () => g.lathe([[22, 7], [22, 12.6, .6], [25.6, 12.6, .9], [25.6, 9.4, .5], [23.8, 7]], { ax: 'y', y: 159.5, z: 1, n: far ? 9 : 26 }));
      g.is('arcglass', () => g.lathe([[21, 0], [21, 7.4], [23.4, 7.2, -1], [24.3, 4, -1], [24.5, 0]], { ax: 'y', y: 159.5, z: 1, n: far ? 8 : 20, in: 0 }));
      g.near(() => {
        for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .3; screw(g, [159.5 + 11 * sin(a), 25.6, 1 + 11 * cos(a)], [0, 1, 0], 1.1, .5); }
        for (const x of [127.2, 190.2]) for (const z of [9.5, -7.5]) screw(g, [x, 24.1, z], [0, 1, 0], 2, 1.4);
      });
    });

    /* ---- THE THROAT, and its fins. It is what gets hot ---- */
    g.is('throat', () => {
      g.rod(199, 262, 18.4, { n });
      if (far) for (let i = 0; i < 4; i++) g.rod(202 + i * 14, 212 + i * 14, 25.5, { n: 9 });
      else for (let i = 0; i < 14; i++) { const x = 202 + i * 4; g.lathe([[x, 18], [x, 25.5, .35], [x + 1.6, 25.5, .35], [x + 1.6, 18]], { n: 28 }); }
      g.lathe([[258, 12], [258, 28, 1.2], [263.4, 28, 1.2], [263.4, 12]], { n: far ? 10 : 34 });
    });

    /* ---- THE COILS on their tube, between the two end plates ---- */
    const end4 = (e        )             => rect(-30 - e, -30 - e, 30 + e, 30 + e, 10);
    g.is('anod', () => { g.plate(end4(0), 264, 269, { ax: 'x', b: 1 }); g.plate(end4(0), FRONT, FRONT + 6, { ax: 'x', b: 1.2 }); });
    g.is('arcglass', () => {
      g.rod(262, FRONT + 4, RT, { n: far ? 8 : 22 });
      for (let i = 0; i <= COILS; i++) { const x = FROM + i * STEP; if (far) g.rod(x, x + 2.6, RF, { n: 10 }); else g.lathe([[x, RT - 1], [x, RF, .7], [x + 2.6, RF, .7], [x + 2.6, RT - 1]], { n: 34 }); }
    });
    for (let i = 0; i < COILS; i++) {
      const x0 = FROM + i * STEP + 3.2, w = STEP - 3.8;
      g.is('winding', () => {
        if (far) { g.rod(x0, x0 + w, RW, { n: 10 }); return; }
        const q = w / 6, L             = [[x0, RT + 1]]; for (let k = 0; k < 6; k++) { const x = x0 + k * q; L.push([x + .08, RW - 1.7], [x + q * .22, RW - .35, -1], [x + q * .5, RW, -1], [x + q * .78, RW - .35, -1], [x + q - .08, RW - 1.7]); } L.push([x0 + w, RT + 1]);
        g.lathe(L, { n: 30 });
      });
    }
    /* the rods, a nut on the end of each */
    for (const a of [.9, -.9, PI - .9, PI + .9]) {
      const y = RR * sin(a), z = RR * cos(a); g.is('steel', () => g.rod(262, FRONT + 9.6, 2.3, { y, z, n: far ? 5 : 12 }));
      g.near(() => g.is('park', () => { g.lathe([[FRONT + 6, 0], [FRONT + 6, 4.6], [FRONT + 9.8, 4.6, .5], [FRONT + 9.8, 0]], { y, z, n: 6 }); g.lathe([[269, 0], [269, 4.6, .5], [271.6, 4.6, .5], [271.6, 0]], { y, z, n: 6 }); }));
    }
    /* the bars that bring the current, and a tap to each coil: in on the right, back on the left */
    g.both(() => {
      g.is('copper', () => g.plate(rect(265, 5.2, FRONT + 3, 11.6, .8), 26.4, 28.4, { b: .5 }));
      g.near(() => { for (let i = 0; i < COILS; i++) { const x = FROM + i * STEP + 12.4; g.is('copper', () => g.box(x - 2.6, x + 2.6, RW - 3, 26.6, 6.2, 10.6, .4)); screw(g, [x, 28.4, 8.4], [0, 1, 0], 2.3, 1.5, { slot: true }); } });
    });

    /* ---- THE GUARD under them, where his other hand goes ---- */
    g.is('smooth');
    g.both(() => g.plate([[271, 1.5, 2], [271, -26], [FRONT - 1, -26], [FRONT - 1, 1.5, 2]], 27.2, 30, { b: .9, holes: far ? [] : [0, 1, 2, 3, 4, 5].map((i) => { const x = FROM + i * STEP + 7; return [[x, -17, 2.4], [x + 6.4, -17, 2.4], [x + 11.4, -5, 2.4], [x + 5, -5, 2.4]]; }) }));
    g.plate([[30, -25.4], [30, -29, 3], [21, -36.6, 6], [-21, -36.6, 6], [-30, -29, 3], [-30, -25.4], [-27.2, -25.4], [-27.2, -28, 3], [-20, -33.6, 5], [20, -33.6, 5], [27.2, -28, 3], [27.2, -25.4]], 271, FRONT - 1, { ax: 'x', b: .8 });
    g.near(() => g.is('rubber', () => { for (let i = 0; i < 9; i++) g.plate(pad(5.4, 34, 1.4, 296 + i * 10.4, 0), -37.8, -36.2, { ax: 'z', b: .7 }); }));

    /* ---- THE HORN, and the ring round its mouth ---- */
    g.is('copper', () => g.lathe([[FRONT + 6, 10], [FRONT + 6, 17, .6], [FRONT + 12, 17, 1], [FRONT + 15, 14.4, 1], [FRONT + 30, 15, -1], [end - 10, 19.4, -1], [end, 23.4, .7], [end, 20.6, .5], [end - 10, 16.4, -1], [FRONT + 30, 12, -1], [FRONT + 14, 10]], { n: far ? 10 : 30 }));
    g.is('winding', () => { const L             = [], m = far ? 5 : 12; for (let i = 0; i < m; i++) { const a = -i / m * 2 * PI; L.push([end - 9 + 3.8 * cos(a), 27.6 + 3.8 * sin(a), -1]); } g.lathe(L, { n: far ? 12 : 36 }); });
    g.is('steel', () => { for (const a of [PI / 3, PI, -PI / 3]) g.bar([FRONT + 5, 26.6 * sin(a), 26.6 * cos(a)], [end - 9, 27.4 * sin(a), 27.4 * cos(a)], 1.9, { n: far ? 5 : 10 }); });
    bore(g, FRONT + 22, 10.6, 14);
    g.outlet('muzzle', [end, 0, 0], [1, 0, 0], 20, 1, 0, .4);

    /* ---- THE CELL, in its well ---- */
    g.is('anod');
    g.plate([[80, -17], [80, -49, 3], [141, -55, 3], [143, -17]], -16.6, 16.6, { b: 1.6 });
    g.near(() => g.both(() => { for (const x of [88, 134]) screw(g, [x, 16.6, -26], [0, 1, 0], 2.4, 1); }));
    g.on('mag', () => {
      g.is('ceramic', () => g.plate([[89, -26, 2], [89, -156, 5], [93, -164, 4], [130, -164, 4], [134, -156, 5], [134, -26, 2]], -12, 12, { b: 2.6, round: far ? 0 : 2, holes: far ? [] : [pad(20, 88, 9.4, 111.5, -104)] }));
      g.is('gauge', () => g.lathe([[-149, 0], [-149, 8.8, 2.4], [-59, 8.8, 2.4], [-59, 0]], { ax: 'z', y: 111.5, z: 0, n: far ? 6 : 16 }));
      if (far) g.is('gauge', () => g.both(() => g.plate(pad(19, 86, 0, 111.5, -104), 11.9, 12.4, { b: 0 })));
      g.is('rubber', () => g.plate(rect(86.4, -14.4, 136.6, 14.4, 5), -172, -162.6, { ax: 'z', b: 1.8 }));
      g.near(() => { g.is('park', () => g.both(() => { for (const x of [95, 128]) pin(g, x, -157, 11.6, 12, 1.9, { out: .5 }); }));
        text(g, '40', [91.6, 12.03, -44], [0, 1, 0], [0, 0, 1], 5, { mat: 'soot', w: 1 }); text(g, '40', [131.4, -12.03, -44], [0, -1, 0], [0, 0, 1], 5, { mat: 'soot', w: 1 }); });
    });
    mouth(g, rect(88, -13, 135, 13, 2), -50);
    /* the bottle's line up into the chamber: a union, a thin steel pipe, a union */
    g.near(() => { g.is('stainless', () => { g.wire([[64, 18, -4], [76, 21, -5], [98, 22, -7], [116, 22.4, -7], [125, 23.4, -4]], 1.7, { n: 9, r: 9 }); for (const [x, y, z] of [[80, 21.3, -5.4], [112, 22.3, -7]]) g.lathe([[x, 0], [x, 3.4, .4], [x + 6, 3.4, .4], [x + 6, 0]], { y, z, n: 6 }); });
      /* its pressure, on a dial on the left where he can see it */
      g.mirror(() => { g.is('nickel', () => g.lathe([[16, 0], [16, 9.4], [21.4, 9.4, .7], [21.4, 8, .4], [20, 7.6], [20, 0]], { ax: 'y', y: 107, z: 5, n: 26 })); g.is('white', () => g.lathe([[20, 0], [20, 7.5], [20.2, 7.4], [20.2, 0]], { ax: 'y', y: 107, z: 5, n: 22 }));
        g.is('red', () => g.plate([[106.4, 4], [107.6, 4], [111.4, 10.6], [110.8, 11]], 20.22, 20.5, { b: 0 })); g.is('soot', () => { for (let i = 0; i < 9; i++) { const a = -2.2 + i * .55; g.bar([107 + 5.4 * sin(a), 20.26, 5 + 5.4 * cos(a)], [107 + 6.9 * sin(a), 20.26, 5 + 6.9 * cos(a)], .28, { n: 4 }); } }); }); });

    /* ---- the grip, the trigger and its guard: where an AR's are, for the same hand ---- */
    g.is('smooth');
    g.plate([[-46, -16], [-46, -24, 7], [-20, -40, 10], [4, -48, 3], [78, -48, 1.4], [80, -16]], -12.2, 12.2, { b: 1.8 });
    { const d = [-.36, 0, -.933], u = [.933, 0, -.36], rows = [[-4, -16, 15.6, 11.4], [10, -14, 19.6, 12.2], [22, -12.6, 23, 13], [36, -13, 23.6, 13.6], [50, -14.8, 22, 14], [64, -17, 21.4, 14.4], [78, -19.4, 21.8, 14.8], [90, -22, 24.4, 15], [97, -23.4, 26.4, 15.2], [101, -22.8, 25.8, 14.6]];
      const R = far ? rows.filter((_, i) => i % 3 === 0) : rows;
      g.is('smooth', () => g.loft(R.map(([t, a, c, w]) => ({ o: [1.6 + d[0] * t, 0, -44 + d[2] * t], u, v: [0, 1, 0], L: oval(a, c, w, 3, far ? 10 : 26, (a + c) / 2) })), { c1: 2 }));
      g.near(() => g.is('rubber', () => { for (let i = 0; i < 7; i++) { const t = 26 + i * 8.6, w = 13.3 + i * .22; g.loft([-1.7, 0, 1.7].map((k) => ({ o: [1.6 + d[0] * (t + k), 0, -44 + d[2] * (t + k)], u, v: [0, 1, 0], L: oval(-14.2 - i * .9, 23.4 - i * .25, w + (k ? 0 : .8), 3, 26, 4) })), {}); } })); }
    g.on('trigger', () => g.is('sheet', () => blade(g, [[37.6, -46], [37, -52], [38, -59], [41, -66.5], [45.4, -73.4]], [[42.6, -75.2], [37.4, -69], [33.6, -61.4], [32, -53.4], [31.8, -46]], 3.4)));
    g.is('sheet', () => g.wire([[20, 0, -73], [29, 0, -79.6], [64, 0, -80], [74, 0, -74], [77, 0, -47]], rect(-1.6, -6.4, 1.6, 6.4, 1.2), { r: 8, up: [0, 1, 0] }));
    /* its switch: safe, one, a stream */
    g.on('selector', () => g.is('steel', () => g.both(() => { g.lathe([[12, 0], [12, 6.2, .5], [15, 6.2, .8], [15, 0]], { ax: 'y', y: -2, z: -30, n: far ? 8 : 20 }); g.plate([[-4, -27, 1], [15, -28.6, 2], [15, -32.4, 2], [-4, -33, 1]], 14, 16.6, { b: .8 }); })));

    /* ---- THE BANK, which is the stock ---- */
    const Z = 3, can = (x0        , x1        ) => { g.is('alu', () => g.lathe([[x0, 0], [x0, 14, 1], [x0 + 2.6, 19.2, 1.4], [x1 - 2.6, 19.2, 1.4], [x1, 14, 1], [x1, 0]], { z: Z, n: far ? 10 : 32 })); g.is('sleeve', () => g.lathe([[x0 + 16, 19], [x0 + 16, 19.7, .3], [x1 - 16, 19.7, .3], [x1 - 16, 19]], { z: Z, n: far ? 10 : 32 })); };
    const rear = b + 24, mid = (rear - 66) / 2; can(mid + 3, -66); can(rear, mid - 3);
    g.is('park', () => { for (const [x, w] of [[-74, 7], [mid - 6, 12], [rear + 2, 8]]) g.lathe([[x, 18.8], [x, 21.4, .8], [x + w, 21.4, .8], [x + w, 18.8]], { z: Z, n: far ? 10 : 32 }); });
    g.is('smooth');
    g.plate([[-60, 20], [-60, 27, 3], [rear + 40, 31, 8], [rear + 4, 27, 6], [rear - 4, 16]], -9.5, 9.5, { b: 3.4, round: far ? 0 : 3 });
    g.plate([[rear - 14, -86, 5], [rear + 4, -84, 9], [mid + 20, -44, 20], [-62, -20, 3], [-44, -20, 3], [-44, -33, 6], [mid + 36, -30, 24], [rear + 16, -56, 18], [rear + 2, -14], [rear - 14, -14]]             , -8.4, 8.4, { b: 2.4 });
    g.is('rubber', () => g.plate([[b, 24, 8], [b + 6, 31, 5], [b + 24, 29, 6], [b + 22, 6, 16], [b + 25, -30, 30], [b + 18, -88, 7], [b + 5, -92, 6], [b - 2, -78, 9], [b + 4, -34, 40]], -18.6, 18.6, { b: 4, round: far ? 0 : 3 }));
    /* its cables: out of the back of it, along under it, and in */
    for (const [sd, m] of [[1, 'cable'], [-1, 'rubber']]                      ) g.is(m, () => g.wire([[rear + 22, sd * 8, -15], [rear + 34, sd * 12, -19.4], [mid, sd * 13, -19.6], [-84, sd * 13, -19.2], [-70, sd * 11.4, -14], [-60, sd * 11, -8]], 3.1, { n: far ? 5 : 10, r: 9 }));

    /* ---- what is written on it ---- */
    g.near(() => {
      text(g, 'TR-1 TORUS', [94, -17.03, 7], [0, -1, 0], [0, 0, 1], 4.2, { w: .9 }); text(g, 'NO. 0047', [94, -17.03, 1.6], [0, -1, 0], [0, 0, 1], 2.4);
      text(g, 'TR-1 TORUS', [60, 17.03, 7], [0, 1, 0], [0, 0, 1], 4.2, { w: .9 });
      text(g, 'DANGER 5000 V', [400, -30.03, -3.4], [0, -1, 0], [0, 0, 1], 3, { mat: 'yellow', w: .9 }); text(g, 'DANGER 5000 V', [275, 30.03, -3.4], [0, 1, 0], [0, 0, 1], 3, { mat: 'yellow', w: .9 });
      /* the sign for it: a yellow triangle with a bolt of lightning */
      g.both(() => { g.is('yellow', () => g.plate([[137, -15.4, .6], [151, -15.4, .6], [144, -3.6, .6]], 22.62, 22.8, { b: 0 })); g.is('soot', () => g.plate([[145.4, -5.8], [141.6, -10.6], [143.8, -10.6], [142.4, -14.4], [146.4, -9.4], [144.2, -9.4]], 22.82, 22.9, { b: 0 })); });
    });

    /* where a laser, a torch and a grip go: on the guard, a piece of rail put on first */
    g.seat('laser', [300, -30, -13], -PI / 2, 'rail'); g.seat('light', [388, 30, -13], PI / 2, 'rail'); g.seat('grip', [338, 0, -37], PI, 'rail');
  }

  root.CinderGunPlasma = { torus, FROM, STEP, COILS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
