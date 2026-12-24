/* GENERATED from src/gun-sights.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-sights.ts (Openings): what a gun is aimed with: telescopes and their rings, the red dots' cousins (the holographic
   sight, the two prisms), a carrying handle with its rear sight, and the mounts that hold a sight on a gun that was not made
   for one. Browser and node.

   Millimetres, in the gun's own frame: x forward along the bore from the rear sight, y to the right, z up from the bore; the
   sight line is `s` over it. Each sight is made round the same places the drawing puts its glass (pov-weapons.ts optic()):
   the eyepiece where his eye is at its eye relief, the front glass where its picture hangs. */
(function (root     ) {
  'use strict';
  const K = root.CinderGunShapes, G = root.CinderGunParts, PI = Math.PI, cos = Math.cos, sin = Math.sin, min = Math.min, max = Math.max, abs = Math.abs;
  const { rect, oval } = K, { pin, screw, redDot, form, rail } = G;

  /* small ribs round a ring to turn it by: n of them from xa to xb on a cylinder of radius r whose axis is at height z */
  function grips(g     , xa        , xb        , r        , z        , n        , h = .7) {
    g.near(() => { const w = r * PI / n * .52; for (let i = 0; i < n; i++) g.turn([0, 0, z], [1, 0, 0], i / n * 2 * PI, () => g.box(xa, xb, -w, w, z + r - .2, z + r + h, .25, 'z-')); });
  }
  /* a knob standing on a face at p along d: its dial with its marks, a groove, and the cap that is turned */
  function knob(g     , p          , d          , r        , h        , o      = {}) {
    g.frame(p, d, abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1], () => {
      const n = g.far ? 9 : 26, q = o.dial ? h * .34 : 1;
      g.lathe([[-3, 0], [-3, r * .98], [q, r * .98, .4], [q + .1, r * .84, .2], [q + 1.3, r * .84, .2], [q + 1.4, r, .4], [h, r, .9], [h, r * .55, .3], [h - .7, r * .5, .3], [h - .7, 0]], { n, in: 0 });
      grips(g, q + 2.4, h - 1.6, r, 0, o.teeth || 18, .6);
      g.near(() => { if (o.slot) g.is('soot', () => g.box(h - .72, h - .64, -r * .46, r * .46, -.7, .7, 0, 'x-')); if (o.dial) g.is('white', () => { for (let i = 0; i < 20; i++) g.turn([0, 0, 0], [1, 0, 0], i / 20 * 2 * PI, () => { const l = i % 5 ? .9 : 1.8; g.box(q - .3 - l, q - .3, -.13, .13, r * .98 - .1, r * .98 + .03, 0, 'z-'); }); }); });
    });
  }
  /* a rubber cap thrown open on the end of a tube of radius R at x, hinged at the top */
  function flipped(g     , x        , R        , s        , a = -.35) {
    g.is('rubber', () => {
      g.spin([[x - 9, R + .1], [x - 9, R + 1.7, .5], [x, R + 1.7, .5], [x, R - .2]], { z: s, n: g.far ? 10 : 26 });
      g.box(x - 5, x + 2, -5, 5, s + R + .6, s + R + 5, .8);
      g.turn([x + 1, 0, s + R + 3], [0, 1, 0], a, () => g.lathe([[0, 0], [0, R + .6, .8], [3.6, R + .6, .8], [3.6, R - 1.2, .3], [1.6, R - 1.8, .3], [1.6, 0]].map(([p, r, q]) => [p + s + R + 1, r, q]), { ax: 'z', y: x + R + 2, z: 0, n: g.far ? 10 : 24, in: 0 }));
    });
  }
  /* A RING round a tube of radius R at x, split across and screwed together, on a foot down to `base`; clamped to a rail
     where there is one */
  function ring(g     , x        , R        , s        , base        , o      = {}) {
    const w = o.w || 20, lo = s - R - 3.4, a = x - w / 2, b = x + w / 2, f = o.foot || 11;
    g.is(o.mat || 'anod');
    g.spin([[a, R - .6], [a, R + 3.4, .7], [b, R + 3.4, .7], [b, R - .6]], { z: s, n: g.far ? 10 : 28 });
    g.both(() => {
      g.box(a + .6, b - .6, R + .6, R + 8.4, s - 5.4, s + 5.4, 1, 'y-');
      g.near(() => { g.is('crack', () => g.box(a + .8, b - .8, R + 3, R + 8.45, s - .2, s + .2, 0, 'y-')); for (const q of [-1, 1]) screw(g, [x + q * w * .26, R + 5.6, s + 5.3], [0, 0, 1], 2.1, .6); });
    });
    if (lo > base + .5) g.plate([[-8, lo + 3], [-9, lo - (lo - base) * .4, 4], [-f, base + 3, 3], [-f, base], [f, base], [f, base + 3, 3], [9, lo - (lo - base) * .4, 4], [8, lo + 3]], a + .4, b - .4, { ax: 'x', b: .8 });
    if (o.rail) {
      g.plate([[-15, base + 4.4, 1.4], [15, base + 4.4, 1.4], [15, base - 3.4, 1], [11.6, base - 6.6, 1], [11.2, base - .4], [-11.2, base - .4], [-11.6, base - 6.6, 1], [-15, base - 3.4, 1]], a, b, { ax: 'x', b: .8 });
      g.is('park', () => { const n6 = [0, 1, 2, 3, 4, 5].map((i) => [cos(i * PI / 3) * 6.4, sin(i * PI / 3) * 6.4, .6]); g.move(x, 0, base, () => g.plate(n6, 15, 20.4, { b: .8, lo0: true })); pin(g, x, base, 15, 21, 3, { out: 1.4 }); });
    }
  }

  /* A TELESCOPE. x0, x1 its ends; R its tube's radius, ocu and obj those of the bells at the eye's end and the far end, ocuL
     and objL how long they are. knobs: 'tall' (a marksman's: turned with the dial in view), 'low' (capped: a hunter's), 'pso' */
  function scopeBody(g     , o     ) {
    const { x0, x1, R, obj, ocu, s } = o, L = x1 - x0, ocuL = o.ocuL || L * .24, objL = o.objL || L * .3, n = g.far ? 12 : 34, eye = g.far ? 12 : 56, a = x0 + ocuL, b = x1 - objL, tx = a + (b - a) * .5;
    g.is(o.col || 'anod');
    const e = x0 + ocuL * .55, sd = min(21, (b - a) * .42), sr = R + 3.2;
    /* (what is a hand's breadth from his eye is rounder than the rest; the two meet in the bottom of a groove) */
    g.spin([[x0 + 11, ocu - 5], [x0 + 4, ocu - 3.6, .3], [x0, ocu - 2.2, .3], [x0, ocu, .9], [x0 + 11, ocu, .3], [x0 + 11.6, ocu - .7, .2], [x0 + 12.8, ocu - .7, .2], [x0 + 13.4, ocu, .3], [e, ocu - .4, 1], [e + .8, ocu - 1.6, .3], [e + 1.6, ocu - 1.6]], { z: s, n: eye });
    g.spin([[e + 1.6, ocu - 1.6], [e + 2.4, ocu - 1.6, .3], [e + 3, ocu - .5, .5], [e + 13, ocu - .5, .5], [e + 14, ocu - 1.6, 1],
      [a - 3, R + 2, 6], [a, R, 1], [tx - sd - 3, R, .4], [tx - sd, sr, 2.4], [tx + sd, sr, 2.4], [tx + sd + 3, R, .4], [b, R, 14], [b + objL * .42, obj - .4, 12], [b + objL * .46, obj, 1], [x1 - 5, obj, .3], [x1 - 4.6, obj - .5, .2], [x1 - 3.4, obj - .5, .2], [x1 - 3, obj, .3], [x1, obj, .8], [x1, obj - 2.4, .4], [x1 - 6, obj - 3.4, .2], [x1 - 12, obj - 3.8]], { z: s, n });
    grips(g, e + 4, e + 12, ocu - .5, s, 26, .6); grips(g, x0 + 2.6, x0 + 9.4, ocu, s, 30, .4);
    g.near(() => { g.box(e + 3.4, e + 12.6, -2.2, 2.2, s + ocu - 1.4, s + ocu + 3.6, 1); g.is('white', () => g.box(a - 5, a - 2.4, -.3, .3, s + R + 3.05, s + R + 3.2, 0)); });
    if (o.knobs === 'pso') {
      knob(g, [tx + 6, 0, s + sr - .6], [0, 0, 1], 15.4, 14, { dial: true, teeth: 26 }); knob(g, [tx + 6, sr - .6, s], [0, 1, 0], 15.4, 13, { dial: true, teeth: 26 });
      /* the lamp's battery in its own tube, and the switch */
      g.lathe([[tx - 34, 0], [tx - 34, 7.4, 1.6], [tx - 8, 7.4], [tx - 8, 0]], { y: -5, z: s + R + 7, n: g.far ? 7 : 16 }); g.lathe([[0, 0], [0, 5, .4], [9, 5, 1], [9, 0]].map((p) => [p[0] + s + R + 6, p[1], p[2]]), { ax: 'z', y: tx - 16, z: -5, n: g.far ? 6 : 14 });
    } else if (o.knobs === 'low') {
      knob(g, [tx, 0, s + sr - .6], [0, 0, 1], 11, 9.4, { slot: true, teeth: 20 }); knob(g, [tx, sr - .6, s], [0, 1, 0], 11, 9.4, { slot: true, teeth: 20 });
    } else {
      knob(g, [tx, 0, s + sr - .6], [0, 0, 1], 14.6, 19, { dial: true, slot: true, teeth: 24 }); knob(g, [tx, sr - .6, s], [0, 1, 0], 14, 17, { dial: true, slot: true, teeth: 24 });
      knob(g, [tx, -sr + .6, s], [0, -1, 0], 14, 12, { dial: true, slot: true, teeth: 24 });
    }
    if (o.eyecup) g.is('rubber', () => { const c = o.eyecup; g.spin([[x0 + 1, ocu - 1.6], [x0 - c + 2, ocu + .8], [x0 - c, ocu + 2.4, .8], [x0 - c + 1, ocu + 4, .8], [x0 - c * .55, ocu + 2.2, 2], [x0 - c * .5, ocu + 3.4, 1], [x0 - c * .3, ocu + 1.8, 1], [x0 + 9, ocu + 1.6, .8], [x0 + 9, ocu - .2]], { z: s, n: eye }); });
    if (o.shade) g.spin([[x1 - 2, obj + .1], [x1 - 2, obj + 1.6, .5], [x1 + o.shade, obj + 1.6, .6], [x1 + o.shade, obj - .4, .2], [x1 - 1, obj - .4]], { z: s, n });
    if (o.caps) flipped(g, x1, obj, s);
    return { a, b, tx, sd };
  }
  function telescope(g     , o     ) {
    g.on('scope', () => {
      const m = scopeBody(g, o), xs = o.rings || [m.a + 14, m.b - 14];
      if (o.oneBase) {
        /* both rings on one block, that hangs out over the front of the rail so that the eye comes to the glass */
        const p = min(...xs) - 12, q = max(...xs) + 12; g.is(o.ringMat || 'anod');
        g.plate([[-15, o.base + 12, 1.6], [15, o.base + 12, 1.6], [15, o.base - 3.4, 1], [11.6, o.base - 6.6, 1], [11.2, o.base - .4], [-11.2, o.base - .4], [-11.6, o.base - 6.6, 1], [-15, o.base - 3.4, 1]], p + (o.lead || 0), q, { ax: 'x', b: 1.2 });
        if (o.lead) g.plate([[-11, o.base + 12, 1.6], [11, o.base + 12, 1.6], [11, o.base + 3, 1], [-11, o.base + 3, 1]], p, p + o.lead + 1, { ax: 'x', b: 1 });
        for (const x of xs) ring(g, x, o.R, o.s, o.base + 11, { w: o.ringW || 22, mat: o.ringMat, foot: 13 });
        if (o.nuts === false) g.near(() => g.both(() => { for (const x of [p + 10, (p + q) / 2, q - 10]) g.is('park', () => g.lathe([[14, 0], [14, 4.4], [15.6, 4.4, .4], [15.6, 2.4, .3], [15.1, 2.2], [15.1, 0]], { ax: 'y', y: x, z: o.base + 4.6, n: 16, in: 0 })); }));
        else g.is('park', () => { for (const x of [p + (o.lead || 0) + 14, q - 14]) { g.lathe([[14.6, 0], [14.6, 8.4, .5], [24, 8.4, .9], [24, 0]], { ax: 'y', y: x, z: o.base + 3.4, n: g.far ? 7 : 16 }); } });
      } else for (const x of xs) ring(g, x, o.R, o.s, o.base, { w: o.ringW, mat: o.ringMat, rail: o.rail, foot: o.foot });
    });
    g.lens(o.x0 + 4, 0, o.s, o.ocu - 3.5, 'scope'); g.lens(o.x1 - 4, 0, o.s, o.obj - 4, 'objective');
  }

  /* THE HOLOGRAPHIC SIGHT (EOTech's EXPS3): a square window under a hood, over the box that holds its battery and laser */
  function holo(g     , x        , L        , s        , base        , extra     ) {
    const b = x + L, c = x + L * .40;
    g.on('optic', () => {
      g.is('anod');
      g.plate([[-15, base - 3.4, 1], [-11.6, base - 6.6, 1], [-11.2, base - .4], [11.2, base - .4], [11.6, base - 6.6, 1], [15, base - 3.4, 1], [15.4, base + 7, 2], [23, base + 10, 3], [24.6, s - 21, 2], [-24.6, s - 21, 2], [-23, base + 10, 3], [-15.4, base + 7, 2]], x + 6, b - 4, { ax: 'x', b: 1.2 });
      g.plate([[-24.4, s - 22], [24.4, s - 22], [24.4, s - 17.6, 3], [-24.4, s - 17.6, 3]], x, c + 2, { ax: 'x', b: 1.4 });
      g.plate([[-24.8, s - 22], [24.8, s - 22], [26.8, s + 7, 8], [21.4, s + 21, 5], [-21.4, s + 21, 5], [-26.8, s + 7, 8]], c, b, { ax: 'x', b: 1.4, deep: .8, holes: [[[-18.6, s - 16, 2], [18.6, s - 16, 2], [18.6, s + 12, 3], [15.4, s + 16.6, 3], [-15.4, s + 16.6, 3], [-18.6, s + 12, 3]]] });
      g.lathe([[-26, 0], [-26, 8.6, 1], [22, 8.6], [23, 9.6, .6], [29, 9.6, 1.2], [29, 0]], { ax: 'y', y: b - 11, z: s - 29, n: g.far ? 9 : 22 });
      g.near(() => { g.is('soot', () => g.box(b - 16, b - 6, 28.95, 29.05, s - 29.8, s - 28.2, 0, 'y-')); g.is('rubber', () => { for (const y of [-10, 0, 10]) g.frame([x + .4, y, s - 27], [-1, 0, 0], [0, 0, 1], () => g.lathe([[-1, 0], [-1, 3.8], [1.2, 3.8, .7], [1.2, 0]], { n: 14 })); }); for (const y of [-19, 19]) screw(g, [b - 14, y, s + 20.6], [0, 0, 1], 2.2, .5); });
      g.is('park', () => g.plate([[x + 22, base - 5, 2], [x + 44, base - 5, 3], [x + 62, base - 2, 2], [x + 62, base + 3, 2], [x + 22, base + 5, 3]], -20, -15.4, { b: .9 }));
    });
    g.lens(b - 8, 0, s, 14, 'reflex', extra);
  }
  /* THE FOUR-POWER PRISM (Trijicon's ACOG): one forging, square where the prism is, with the red fibre along its back that
     gathers daylight for its reticle, on a mount with two thumb nuts */
  function acog(g     , x        , L        , s        , base        , lit         ) {
    const b = x + L, sec = (w        , h        , p        , c = 0) => oval(-w, w, h, p, g.far ? 10 : 26).map(([u, v]          ) => [u, v + c, -1]);
    g.on('scope', () => {
      const n = g.far ? 12 : 56; g.is('anod');
      g.spin([[x + 10, 12], [x + 3, 13, .3], [x, 14.2, .3], [x, 16.8, 1], [x + 12, 16.8, .4], [x + 13, 16.1, .3], [x + 30, 16.1, 1], [x + 38, 14]], { z: s, n }); g.is('rubber', () => g.spin([[x - .6, 13.6], [x - .6, 17.6, .8], [x + 10, 17.6, .8], [x + 10, 16]], { z: s, n })); g.is('anod');
      g.loft([[x + 29, 15.6, 15.6, 2.1], [x + 40, 16.6, 18, 3], [x + 48, 17, 19, 4], [x + 92, 17, 19, 4], [x + 102, 19, 19.6, 2.8], [x + 110, 20.4, 20.4, 2.05]].map(([X, w, h, p]) => ({ o: [X, 0, s], u: [0, 1, 0], v: [0, 0, 1], L: sec(w, h, p) })));
      g.spin([[x + 104, 18], [x + 107, 21.4, 1.4], [b - 4, 22, .5], [b, 22, 1], [b, 19.4, .4], [b - 8, 17.4, .3], [b - 16, 16.6]], { z: s, n });
      g.plate([[x + 60, s + 17], [x + 60, s + 21, 1.6], [x + 67, s + 24.4, 2], [x + 71, s + 22], [x + 108, s + 22], [x + 111, s + 25, 2], [x + 122, s + 22, 2], [x + 122, s + 17]], -5.6, 5.6, { b: 1 });
      g.is(lit || 'red', () => g.lathe([[x + 68, 0], [x + 68, 1.9], [x + 111, 1.9], [x + 111, 0]], { z: s + 23.4, n: g.far ? 5 : 10 }));
      knob(g, [x + 50, 0, s + 18.4], [0, 0, 1], 9.4, 8, { slot: true, teeth: 16 }); knob(g, [x + 60, 16.4, s], [0, 1, 0], 9.4, 8, { slot: true, teeth: 16 });
      const h1 = min(base + 12, s - 17), h2 = min(base + 5, h1 - 2);
      g.plate([[-7, s - 16], [7, s - 16], [8, h1, 3], [15, h2, 2], [15, base - 3.4, 1], [11.6, base - 6.6, 1], [11.2, base - .4], [-11.2, base - .4], [-11.6, base - 6.6, 1], [-15, base - 3.4, 1], [-15, h2, 2], [-8, h1, 3]], x + 36, x + 112, { ax: 'x', b: 1 });
      g.is('park', () => { for (const q of [x + 51, x + 97]) g.frame([q, -15, base + .6], [0, -1, 0], [0, 0, 1], () => { g.lathe([[0, 0], [0, 7], [2, 8.6, .5], [9, 8.6, 1], [9, 0]], { n: g.far ? 7 : 16 }); grips(g, 2.6, 8.4, 8.6, 0, 12, .7); }); });
    });
    g.lens(x + 4, 0, s, 12.5, 'scope'); g.lens(b - 4, 0, s, 16, 'objective');
  }
  /* THE TWO-POWER PRISM (Elcan's SpecterDR): a fat squared body whose glass a lever on its left turns from four power to one */
  function specter(g     , x        , L        , s        , base        ) {
    const b = x + L, sec = (w        , h        , p        , c = 0) => oval(-w, w, h, p, g.far ? 10 : 26).map(([u, v]          ) => [u, v + c, -1]);
    g.on('scope', () => {
      const n = g.far ? 12 : 56; g.is('anod');
      g.is('rubber', () => g.spin([[x + 8, 15.8], [x, 17.4, .3], [x, 20.6, 1], [x + 14, 20.6, 1], [x + 14, 18]], { z: s, n })); g.spin([[x + 13, 18], [x + 13, 20, .6], [x + 28, 20, 1], [x + 34, 18]], { z: s, n });
      g.loft([[x + 24, 19, 19, 2.1], [x + 34, 24, 25, 4], [x + 40, 25.4, 27, 5], [x + 96, 25.4, 27, 5], [x + 104, 23.6, 24, 3], [x + 110, 22, 22, 2.05]].map(([X, w, h, p]) => ({ o: [X, 0, s], u: [0, 1, 0], v: [0, 0, 1], L: sec(w, h, p, -1.4) })));
      g.spin([[x + 104, 19], [x + 106, 23, 1.4], [b, 23.6, 1], [b, 20.6, .4], [b - 10, 17.6, .3], [b - 18, 17]], { z: s, n });
      g.near(() => { g.both(() => { for (let i = 0; i < 4; i++) g.box(x + 46 + i * 11, x + 52 + i * 11, 25, 26.4, s - 16, s + 12, .5, 'y-'); }); });
      knob(g, [x + 40, -24, s + 12], [0, -1, 0], 10, 9, { dial: true, teeth: 14 });
      g.is('park', () => { g.frame([x + 82, -25, s], [0, -1, 0], [0, 0, 1], () => g.lathe([[0, 0], [0, 11], [6, 11, 1.4], [6, 0]], { n: g.far ? 8 : 20 })); g.plate([[x + 76, s, 5], [x + 78, s - 33, 4], [x + 88, s - 33, 4], [x + 88, s, 5]], -37, -31, { b: 1.4 }); });
      g.is('anod'); knob(g, [x + 100, 0, s + 23], [0, 0, 1], 9, 7, { slot: true, teeth: 14 });
      g.plate([[-13, s - 26], [13, s - 26], [15.6, base + 9, 3], [15.6, base - 3.4, 1], [11.6, base - 6.6, 1], [11.2, base - .4], [-11.2, base - .4], [-11.6, base - 6.6, 1], [-15.6, base - 3.4, 1], [-15.6, base + 9, 3]], x + 40, x + 150, { ax: 'x', b: 1.2 });
      g.is('park', () => { for (const q of [x + 58, x + 128]) { g.plate([[q - 7, base - 4, 3], [q + 26, base - 3, 3], [q + 26, base + 3, 3], [q - 7, base + 5, 4]], 15.4, 20, { b: 1 }); pin(g, q, base + .6, 15, 21, 4, { out: .6 }); } });
    });
    g.lens(x + 4, 0, s, 16, 'scope'); g.lens(b - 4, 0, s, 16, 'objective');
  }

  /* THE CARRYING HANDLE of an M4 or M16A4, off its rail with two nuts: the bar over its open middle, and at the back of it the
     rear sight: the wheel under it for the range, the knob on its right for the wind, and the leaf with the small hole he
     looks through between two wings. (EST from photographs: 152 long, 47 high.) */
  function carryHandle(g     , s        , base        ) {
    g.is('anod');
    const X = -26, z0 = base - 1, top = s - 5;
    g.plate([[X, z0], [X, z0 + 14, 3], [X + 4, top - 8, 8], [X + 14, top, 6], [X + 140, top, 7], [X + 149, top - 9, 8], [X + 154, z0 + 9, 6], [X + 154, z0]], -6.6, 6.6, { b: 1.8, holes: [[[X + 40, z0 + 8, 6], [X + 124, z0 + 8, 6], [X + 132, top - 11, 5], [X + 38, top - 11, 5]]] });
    /* the bar's flanks, wider than its web, with the groove along the top that is a sight of its own */
    g.both(() => g.plate([[X + 34, top - 10.4, 2], [X + 139, top - 10.4, 2], [X + 141, top + 2.4, 2], [X + 34, top + 2.4, 2]], 4.4, 9.8, { b: 1.2 }));
    /* the foot, on the rail */
    g.plate([[-15, base + 5, 2], [15, base + 5, 2], [15, base - 3.4, 1], [11.6, base - 6.6, 1], [11.2, base - .4], [-11.2, base - .4], [-11.6, base - 6.6, 1], [-15, base - 3.4, 1]], X, X + 154, { ax: 'x', b: 1 });
    g.is('park', () => { for (const x of [X + 30, X + 126]) g.frame([x, -14.6, base + 1], [0, -1, 0], [0, 0, 1], () => { g.lathe([[0, 0], [0, 7.6, .4], [2, 7.6, .4], [2.4, 9.4, .5], [10, 9.4, 1], [10, 0]], { n: g.far ? 7 : 18 }); grips(g, 3, 9.4, 9.4, 0, 14, .7); }); });
    /* the rear sight's housing, its wings and its wheels */
    g.is('anod'); g.plate([[X + 6, top - 12], [X + 6, top + 1, 2], [X + 44, top + 1, 2], [X + 44, top - 12]], -11.6, 11.6, { b: 1.2 });
    g.both(() => g.plate([[X + 9, top - 2], [X + 11, s + 6.4, 4], [X + 20, s + 9.6, 5], [X + 32, s + 9.6, 5], [X + 41, s + 3, 6], [X + 43, top - 2]], 9.4, 12.4, { b: .9 }));
    g.is('park', () => {
      /* (the elevation wheel, in its slot through the bar under the housing) */
      g.lathe([[top - 17.8, 0], [top - 17.8, 12.2, .6], [top - 12.3, 12.2, .6], [top - 12.3, 0]], { ax: 'z', y: X + 26, z: 0, n: g.far ? 9 : 24 });
      g.near(() => { for (let i = 0; i < 20; i++) g.turn([X + 26, 0, 0], [0, 0, 1], i / 20 * 2 * PI, () => g.box(X + 26 + 12, X + 26 + 12.9, -.9, .9, top - 17.4, top - 12.7, .2, 'x-')); });
      g.frame([X + 24, 11.8, s - 4.4], [0, 1, 0], [0, 0, 1], () => { g.lathe([[0, 0], [0, 8.4], [3, 8.4, .5], [3.4, 7.6, .3], [7.6, 7.6, .8], [7.6, 0]], { n: g.far ? 8 : 22 }); grips(g, 3.8, 7, 7.6, 0, 14, .6); });
    });
    /* the leaf he looks through: hidden when the eye is at it, and drawn soft by the drawing's own glass */
    g.on('leaf', () => g.is('park', () => {
      g.lathe([[-9.4, 0], [-9.4, 2.2], [9.4, 2.2], [9.4, 0]], { ax: 'y', y: X + 24, z: s - 4.6, n: 8 });
      g.plate([[-6, s - 8, 1], [6, s - 8, 1], [6, s + 3, 3], [3, s + 6, 3], [-3, s + 6, 3], [-6, s + 3, 3]], -1.6, 1.4, { ax: 'x', b: .5, holes: g.far ? [] : [g.circle(0, s, 1, 10)] });
    }));
  }

  /* what holds a sight on a gun with no rail of its own: on a Warsaw gun a bracket cast in one piece: two feet that hook on
     the rail riveted to the receiver's left side, a lever that locks them, two posts with daylight between them, and a shelf
     that reaches over to the middle. o: x0, x1 the rail's ends; y its outer face, to the left; z0, z1 its bottom and top;
     base the shelf's underside; a, b where the sight sits; top how high the saddle under it stands (none for a sight that
     sits on the shelf itself) */
  function sideMount(g     , o     ) {
    const { x0, x1, y, z0, z1, base, a, b } = o, p0 = x0 + 6, q1 = x1 - 6, s0 = min(p0, a - 4), s1 = max(q1, b + 4), t = base + 7;
    g.mirror(() => {
      g.is('anod');
      for (const [p, q] of [[p0, p0 + 18], [q1 - 20, q1]]) {
        g.plate([[p, z0 - 2, 3], [q, z0 - 2, 3], [q, base - 2], [q + 3, base + 1], [q + 3, t], [p - 3, t], [p - 3, base + 1], [p, base - 2]], y - .2, y + 6.6, { b: 1.4 });
        g.near(() => { for (const z of [z0 + 5, z1 - 5]) g.is('brass', () => screw(g, [(p + q) / 2, y + 6.5, z], [0, 1, 0], 3.4, 1, { slot: true })); });
      }
      g.plate([[p0 + 17, z0, 2], [q1 - 19, z0, 2], [q1 - 19, z1 - 3, 2], [p0 + 17, z1 - 3, 2]], y - .2, y + 5, { b: 1 });
      g.is('steel', () => { g.plate([[p0 + 26, z0 + 9, 4], [q1 - 26, z0 + 6, 3], [q1 - 17, z0 + 8, 3], [q1 - 26, z0 + 13, 3], [p0 + 26, z0 + 17, 4]], y + 5, y + 8, { b: .9 }); pin(g, p0 + 31, z0 + 13, y + 5, y + 9.4, 3.4, { out: .5 }); });
      g.is('anod'); g.plate([[-13, base, 2], [y - 6, base, 1.5], [y + 6.6, base - 5, 2], [y + 6.6, base + 3, 6], [y - 1, t, 4], [-13, t, 2]], s0, s1, { ax: 'x', b: 1.2 });
      if (o.top > t + 1) g.plate([[a - 3, t - 1], [a, t + 2, 3], [a + 3, o.top], [b - 3, o.top], [b, t + 2, 3], [b + 3, t - 1]], -7, 7, { b: 1.4 });
    });
  }
  /* THE KALASHNIKOV'S OWN OPEN SIGHTS: a low box with a glass standing up at its front end under a hood. kobra: four rubber
     buttons for its mark and its brightness at the back, and the battery's cap on the right. The older Obzor is a taller box
     lit by the daylight that its orange window gathers. (EST from photographs.) */
  function hooded(g     , x        , L        , s        , base        , o      = {}) {
    const b = x + L, c = x + L * (o.old ? .3 : .46), R = o.old ? 20 : 17.4, z0 = s - (o.old ? 19 : 17.5);
    const arch = (r        , lo        , k        )             => { const P             = [[-r, lo, k], [r, lo, k]]; for (let i = 0; i <= 8; i++) P.push([r * cos(PI * i / 8), s + r * .86 * sin(PI * i / 8), -1]); return P; };
    g.on('optic', () => {
      g.is('anod');
      g.plate([[x, base + 1, 1.4], [b, base + 1, 1.4], [b, z0 + 1], [c, z0 + 1], [x + 6, z0 - 3, 3], [x, z0 - 8, 3]], -20.6, 20.6, { b: 2.2 });
      g.plate(arch(R + 2.8, z0 - 1, 2), c, b, { ax: 'x', b: 1.2, deep: .8, holes: [arch(R - 1, z0 + 2.6, 2.4)] });
      if (o.old) { g.is('orange', () => g.plate([[-9, s + R * .86 + 1.2, 2], [9, s + R * .86 + 1.2, 2], [7, s + R * .86 + 8, 3], [-7, s + R * .86 + 8, 3]], b - 40, b - 8, { ax: 'x', b: 1.2 })); g.plate([[-11, s + R * .86], [11, s + R * .86], [11, s + R * .86 + 4, 1], [-11, s + R * .86 + 4, 1]], b - 44, b - 4, { ax: 'x', b: .8 }); }
      else {
        g.lathe([[20, 0], [20, 8.4, .5], [31, 8.4, 1.2], [31, 0]], { ax: 'y', y: b - 18, z: base + 11, n: g.far ? 8 : 20 }); g.near(() => g.is('soot', () => g.box(b - 23, b - 13, 30.95, 31.05, base + 10.2, base + 11.8, 0, 'y-')));
        g.near(() => g.is('rubber', () => { for (const [y, z] of [[-11, 0], [-4, 0], [4, 0], [11, 0]]) g.frame([x + .3, y, base + 8 + z], [-1, 0, 0], [0, 0, 1], () => g.lathe([[-1, 0], [-1, 2.8], [1.4, 2.8, .7], [1.4, 0]], { n: 12 })); }));
      }
      g.near(() => { for (const y of [-15.4, 15.4]) screw(g, [b - 9, y, z0 + .8], [0, 0, 1], 2, .5); });
    });
    g.lens(b - 7, 0, s, R - 4, 'reflex');
  }
  function claws(g     , xa        , xb        , base        , w        , z        ) {
    g.is('anod');
    g.plate([[-13, base, 1], [13, base, 1], [13, base - 7, 1], [-13, base - 7, 1]], xa - 4, xb + 4, { ax: 'x', b: 1 });
    for (const x of [xa, xb - 22]) { g.plate([[-13, base - 5], [13, base - 5], [w + 5, base - 14, 5], [w + 5, z - 5, 2], [w, z - 5, 1], [w, base - 14, 4], [-w, base - 14, 4], [-w, z - 5, 1], [-w - 5, z - 5, 2], [-w - 5, base - 14, 5]], x, x + 22, { ax: 'x', b: 1 }); g.is('park', () => { g.lathe([[w + 4.6, 0], [w + 4.6, 6], [w + 14, 6, 1], [w + 14, 0]], { ax: 'y', y: x + 11, z: base - 20, n: g.far ? 6 : 14 }); }); g.is('anod'); }
  }

  /* where a sight's foot stands, mm along the gun; how high its line runs over the top of a rail (a prism, a ring or a red dot
     1.6 inches, as they are sold for a carbine; a telescope as low as its front bell lets it) */
  function foot(s     , tel      )           {
    const o = s.optic, x = (o.x0 || 0) * 1000, L = (o.len || .12) * 1000;
    if (o.kind === 'reflex') return o.holo ? [x + 6, x + L - 4] : [x + 40, x + 80];
    if (o.body) return o.body === 'acog' ? [x + 36, x + 112] : [x + 40, x + 150];
    const r = tel && tel.rings && tel.rings.length ? tel.rings : tel ? [tel.x0 + (tel.ocuL || .075) + .03, tel.x1 - (tel.objL || .09) - .03] : [0, .1];
    return [min(...r) * 1000 - 11, max(...r) * 1000 + 11];
  }
  const RISE = 40.4, OVER = 9;
  const short = (s     , tel      ) => !!s.railX && foot(s, tel)[0] < s.railX[0] - 3;
  function line(s     , tel      )         { return s.railZ + (short(s, tel) ? OVER : 0) + (s.optic.kind === 'reflex' || s.optic.body ? RISE : max(31, ((tel && tel.objR) || .025) * 1000 + 3)); }

  /* ---- the sight a gun has on it. s: its row in pov-weapons.ts SPECS; tel: where its telescope is (telAt there), mm ---- */
  function optic(g     , s     , tel      ) {
    const o = s.optic; if (!o) return;
    const sh = s.sightH * 1000, m = s.mount, W = m === 'ak' && (s.side || { x0: -106, x1: -6, y: 22.4, z0: -30, z1: -12, base: 41 }), over = !W && m !== 'claw' && short(s, tel), base = W ? W.base + 7 : m === 'claw' ? 36 : (s.railZ || 27.6) + (over ? OVER : 0), x = (o.x0 || 0) * 1000, L = (o.len || .12) * 1000, look = s.look || {};
    /* a gun whose rail begins too far from his eye: a bar clamped to it that runs back to him */
    if (over) g.on(o.kind === 'reflex' ? 'optic' : 'scope', () => { const a = foot(s, tel)[0] - 4, r = s.railX[0], q = min(r + 66, s.railX[1]); g.is('anod'); rail(g, a, q, base, { low: base - OVER + .3 }); for (const x1 of [r + 4, q - 24]) { g.plate([[-15, base - OVER + 3.6, 1.4], [15, base - OVER + 3.6, 1.4], [15, base - OVER - 3.4, 1], [11.6, base - OVER - 6.6, 1], [11.2, base - OVER - .4], [-11.2, base - OVER - .4], [-11.6, base - OVER - 6.6, 1], [-15, base - OVER - 3.4, 1]], x1, x1 + 20, { ax: 'x', b: .8 }); g.is('park', () => pin(g, x1 + 10, base - OVER, 14.6, 18.4, 4.4, { out: .8 })); g.is('anod'); } });
    if (o.kind === 'reflex' && o.holo) holo(g, x, L, sh, base, o.lens);
    else if (o.kind === 'reflex' && W) hooded(g, x, L, sh, base - .5, { old: o.id === 'p1p63' });
    else if (o.kind === 'reflex') redDot(g, x, L, sh, base);
    else if (o.body === 'acog') acog(g, x, L, sh, base, o.lit);
    else if (o.body === 'specter') specter(g, x, L, sh, base);
    else if (tel) {
      const t = tel, k = (v        ) => v * 1000;
      telescope(g, { x0: k(t.x0), x1: k(t.x1), R: k(t.tubeR), obj: k(t.objR), ocu: k(t.ocuR), ocuL: t.ocuL && k(t.ocuL), objL: t.objL && k(t.objL), eyecup: t.eyecup && k(t.eyecup), shade: t.shade && k(t.shade), rings: t.rings && t.rings.map(k), s: sh, base, rail: m !== 'ak' && m !== 'claw', knobs: t.knobs || look.knobs, col: look.scope, ringMat: look.rings, oneBase: look.oneBase, nuts: look.nuts, lead: look.lead, caps: look.caps, foot: look.foot });
    }
    if (W) {
      /* a telescope of a known make has a foot of its own on the shelf; a bought one goes on in rings */
      const rings = tel && tel.rings && tel.rings.length ? tel.rings.map((v        ) => v * 1000) : null, own = tel && !rings, a = o.kind === 'reflex' ? x : rings ? min(...rings) - 12 : tel.x0 * 1000 + tel.ocuL * 1000 + 8, b = o.kind === 'reflex' ? x + L : rings ? max(...rings) + 12 : tel.x1 * 1000 - tel.objL * 1000 - 6;
      g.on(o.kind === 'reflex' ? 'optic' : 'scope', () => sideMount(g, { ...W, a, b, top: own ? sh - tel.tubeR * 1000 + 1 : 0 }));
    }
    if (m === 'claw') { const xa = o.kind === 'reflex' ? x + 20 : (tel ? tel.x0 * 1000 : x) + 60; g.on(o.kind === 'reflex' ? 'optic' : 'scope', () => claws(g, xa, xa + 90, base, s.clawW || 22, s.clawZ || 14)); }
    if (o.behind) redDot(g, 128, 110, sh, base, { caps: false });
  }

  root.CinderGunSights = { grips, knob, flipped, ring, telescope, scopeBody, holo, acog, specter, carryHandle, sideMount, hooded, claws, optic, foot, line };
})(typeof globalThis !== 'undefined' ? globalThis : this);
