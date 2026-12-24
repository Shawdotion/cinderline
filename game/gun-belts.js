/* GENERATED from src/gun-belts.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-belts.ts (Openings): the belt-fed guns, made of gun-shapes.ts and gun-parts.ts. Browser and node.

   The M249, the M240B, the PKM and the RPD. Each was laid out from a side-on photograph with a millimetre grid over it, its
   scale set by a length that is published (the pitch of a rail's slots, the gun's whole length), so where a hole or a handle
   is comes from the gun itself. Widths, that a side view does not give, are judged (EST).

   Everything is in millimetres from the BORE: x forward from the rear sight, y to the right, z up. A gun measured from some
   other point of its photograph is moved to its sight as a whole (`g.move`).

   They fire from an open bolt: between bursts the bolt is held back and the port is an empty hole you can see into.

   What moves has a tag of its own (`g.on`), and the drawing moves it by that tag (actions.ts place): `bolt`, `charge` (the
   cocking handle), `cover` (the feed cover, on a hinge at its front), `handle` (the carrying handle, that lies over to one
   side to shoot), `belt` and `tip` (the round in slot j, and its nose painted if it is a tracer), `beltOut` (the empty links),
   `box`, `bipodL`, `bipodR`, `trigger`, `leaf` (what the eye looks through), `post`. */
(function (root     ) {
  'use strict';
  const K = root.CinderGunShapes, G = root.CinderGunParts, PI = Math.PI, cos = Math.cos, sin = Math.sin, hypot = Math.hypot, min = Math.min, max = Math.max;
  const { rect, slot, pad, curve, oval } = K, { pin, screw, text, form, hole, rail, bore, crown, prong, cartridge, ROUND, arc, legs } = G;

  /* ---- the belt ------------------------------------------------------------------------------------------------------- */
  /* A belt's run in the plane across the gun, from the middle of the feed tray (slot 0, the round over the bolt) out to the
     tray's lip on the side `sd` it comes in from, round the lip and down to the mouth of its box, and on into the box. Kept
     as points an even step apart along it, so that a place `s` along the belt is two of them and what lies between. mm. */
  function beltPath(sd        , yL        , zT        , yM        , zM        , tail        ) {
    const B = [sd * yL, zT], M = [sd * yM, zM], bm = hypot(M[0] - B[0], M[1] - B[1]) || 1e-3, dy = (M[0] - B[0]) / bm, dz = (M[1] - B[1]) / bm;
    const rc = min(14, yL * .5, bm * .4), P0 = B[0] - sd * rc, P2 = [B[0] + dy * rc, B[1] + dz * rc], E = [M[0] + dy * tail, M[1] + dz * tail], pts             = [];
    for (let i = 0; i < 40; i++) pts.push([P0 * i / 40, zT]);
    for (let i = 0; i < 40; i++) { const t = i / 40, u = 1 - t; pts.push([u * u * P0 + 2 * u * t * B[0] + t * t * P2[0], u * u * zT + 2 * u * t * B[1] + t * t * P2[1]]); }
    const nLip = pts.length;
    for (let i = 0; i <= 80; i++) { const t = i / 80; pts.push([P2[0] + (E[0] - P2[0]) * t, P2[1] + (E[1] - P2[1]) * t]); }
    const ds = 2, Y = [pts[0][0]], Z = [pts[0][1]]; let acc = 0, sLip = 0, need = ds;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], c = pts[i], l = hypot(c[0] - a[0], c[1] - a[1]);
      while (l > 0 && acc + l >= need) { const t = (need - acc) / l; Y.push(a[0] + (c[0] - a[0]) * t); Z.push(a[1] + (c[1] - a[1]) * t); need += ds; }
      acc += l; if (i === nLip) sLip = acc;
    }
    return { ds, Y, Z, len: (Y.length - 1) * ds, sLip, sMouth: sLip + bm - rc, sd };
  }
  /* where the belt is `s` along its run and which way it runs there: [y, z, ty, tz] into o; past either end it runs straight on */
  function beltAt(R     , s        , o          ) {
    const n = R.Y.length - 1, f = max(0, min(n - 1e-6, s / R.ds)), i = Math.floor(f), t = f - i, ty = R.Y[i + 1] - R.Y[i], tz = R.Z[i + 1] - R.Z[i], l = hypot(ty, tz) || 1;
    o[0] = R.Y[i] + ty * t; o[1] = R.Z[i] + tz * t; o[2] = ty / l; o[3] = tz / l;
    if (s < 0) { o[0] += o[2] * s; o[1] += o[3] * s; } else if (s > R.len) { o[0] += o[2] * (s - R.len); o[1] += o[3] * (s - R.len); }
    return o;
  }
  /* the frame a slot of the belt stands in: x along the gun, y' along the belt towards the gun's right, z' out of the belt */
  const slotFrame = (o          , sd        ) => { const c = o[2] * sd, s = o[3] * sd; return [1, 0, 0, 0, 0, c, -s, o[0], 0, s, c, o[1]]; };

  /* A LINK. The American ones come apart: a wide loop round this round, joined to two narrow loops round the next, so a belt
     is held together by its own rounds and falls into links as each is drawn out. The Soviet ones do not: each is a clip open
     on top, that grips its round from below, and is hooked to the next by a coil of wire. h: the head's end of the case;
     nb: which way the next round out lies, and how far */
  function link(g     , kind        , h        , r        , nb        ) {
    const n = g.far ? 6 : 12, t = .55, loop = (y        , a        , b        , w           ) => g.spin([[a, r + .1], [a, r + t + .1, 0], [b, r + t + .1, 0], [b, r + .1]], { y, n, w });
    if (kind === 'pk' || kind === 'rpd') {
      const a = h + 5, b = h + (kind === 'pk' ? 33 : 26), w = [.95, 2 * PI - .95];
      g.is('oiled', () => {
        g.spin([[a, r + .15], [a, r + t + .25], [b, r + t + .25], [b, r + .15]], { y: 0, n, w });
        g.near(() => { for (const x of [a + 4, a + 13, b - 5]) g.wire([[x, nb * .32, -r - .4], [x + 1.6, nb * .5, -r * .35], [x + 3.2, nb * .68, -r - .4]], .75, { r: 1.6, n: 5 }); });
        g.afar(() => g.box(a + 6, a + 17, min(nb * .28, nb * .72), max(nb * .28, nb * .72), -r - .8, -r - .3, 0));
        /* the tongue that lies over the case's head */
        g.near(() => g.plate([[h - 1.4, -2.6, 1], [a + 2, -2.6], [a + 2, 2.6], [h - 1.4, 2.6, 1]], -r - 1, -r - .5, { ax: 'z', b: .15 }));
      });
      return;
    }
    const a = h + (kind === 'm13' ? 6 : 5), w = kind === 'm13' ? 7 : 6;
    g.is('park', () => {
      loop(0, a, a + w - .4); loop(0, a + 2 * w, a + 3 * w - .4); loop(nb, a + w, a + 2 * w - .4);
      /* the web between them */
      const y0 = nb > 0 ? r * .4 : nb + r * .4, y1 = nb > 0 ? nb - r * .4 : -r * .4;
      g.near(() => { g.box(a, a + 3 * w - .4, y0, y1, r - .35, r + .4, .2); g.box(a, a + 3 * w - .4, y0, y1, -r - .4, -r + .35, .2); });
    });
  }
  /* The belt laid out along its run, a round to a slot. o: round (cartridge), link, pitch, x (where the cases' heads lie), z
     (the round's height in the tray), lip and mouth ([out, up]), sd, tip (a tracer's colour), case and bullet finishes. What
     the drawing needs to pull it along afterwards is left on `s.beltRun` (gun-belts' own units: millimetres from the bore). */
  function belt(g     , s     , o     ) {
    const R = beltPath(o.sd, o.lip, o.z, o.mouth[0], o.mouth[1], o.pitch * 2.4), n = Math.floor(R.sMouth / o.pitch) + 2, q = [0, 0, 0, 0], C = ROUND[o.round], r = C[1], L = C[0];
    for (let j = 1; j <= n; j++) {
      const F = slotFrame(beltAt(R, j * o.pitch, q), o.sd);
      g.on('belt', () => g.with(F, () => { cartridge(g, o.round, o.x, 0, 0, { case: o.case, bullet: o.bullet, n: g.far ? 6 : 12 }); link(g, o.link, o.x, r, o.sd * o.pitch); }), j);
      g.on('tip', () => g.with(F, () => { const N = C[7] - L, x = o.x + L, R0 = C[6]; g.is(o.tip, () => g.spin([[x + N * .5, R0 * .9 + .1, 0], [x + N * .56, R0 * .87 + .12, -1], [x + N * .78, R0 * .6 + .12, -1], [x + N - .6, R0 * .26 + .14, 0], [x + N + .1, 0]], { n: g.far ? 6 : 12 })); }), j);
    }
    s.beltRun = { ...R, x: o.x + L / 2, pitch: o.pitch, n, r };
    if (o.out) {
      /* the belt stays whole: the empty links come out over the tray's far lip and hang there */
      const Q = beltPath(-o.sd, o.out[0], o.z, o.out[1], o.out[2], 20), m = o.out[3] || 9;
      for (let k = 1; k <= m; k++) { const F = slotFrame(beltAt(Q, (k + 1) * o.pitch, q), o.sd); g.on('beltOut', () => g.with(F, () => link(g, o.link, o.x, r, o.sd * o.pitch)), k); }
      s.beltOut = { ...Q, x: o.x + L / 2, pitch: o.pitch, n: m, r };
    }
  }
  /* the dark a belt goes down into: a face looking up, at the bottom of what can be seen of its box */
  const dark = (g     , L            , z        ) => g.is('soot', () => g.open(.05, () => g.plate(L, z - .4, z, { ax: 'z', b: 0, nolo: true, nowall: true })));
  /* a cloth pouch the belt lies in: a bag, swelling between its seams, on a stiff frame. o: x0 x1 y0 y1 z0 (top) z1 (bottom) */
  function pouch(g     , o     ) {
    const X = (o.x0 + o.x1) / 2, Y = (o.y0 + o.y1) / 2, a = (o.x1 - o.x0) / 2, b = (o.y1 - o.y0) / 2, H = o.z0 - o.z1, k = g.far ? 1 : 4, S = (f        , e        , c        ) => [[-a * f - e, -b * f - e, c, k], [a * f + e, -b * f - e, c, k], [a * f + e, b * f + e, c, k], [-a * f - e, b * f + e, c, k]];
    g.is(o.mat || 'canvas', () => g.loft([[0, .97, 0, 6], [.04, .99, 0, 8], [.16, 1, 1.4, 11], [.4, 1, 3.4, 14], [.66, 1, 3.2, 15], [.86, .97, 1.4, 16], [.96, .88, 0, 16], [1, .74, 0, 14]].map(([t, f, e, c]) => ({ o: [X, Y, o.z0 - H * t], u: [1, 0, 0], v: [0, 1, 0], L: S(f, e, c) })), { c0: o.open ? undefined : 0, c1: 0 }));
    g.near(() => {
      /* the webbing round it, and the zip across its front */
      const w = o.web || 'odDark', st        = []; for (const [t, f, e] of [[.02, .99, .8], [.16, 1, 2.4], [.4, 1, 4.4], [.66, 1, 4.2], [.86, .97, 2.4], [.965, .88, .9]]) st.push([o.z0 - H * t, b * f + e]);
      for (const sy of [1, -1]) g.is(w, () => g.loft(st.map(([z, y]) => ({ o: [X, Y + sy * y, z], u: [sy, 0, 0], v: [0, sy, 0], L: [[-12, -1.4, .3, 1], [12, -1.4, .3, 1], [12, .5, .4, 1], [-12, .5, .4, 1]] })), { c0: 0, c1: 0 }));
      g.is('rubber', () => { const z = o.z0 - H * .22; for (let i = 0; i < 26; i++) { const y = Y - b * .82 + b * 1.64 * i / 25; g.box(o.x1 + 2, o.x1 + 3.6, y - .9, y + .9, z - 2 + (i % 2) * 1.2, z - .6 + (i % 2) * 1.2, .2, 'x-'); } });
    });
  }
  /* rivets, on both sides or on the right alone: round heads, that each catch the sky */
  const rivets = (g     , P            , w        , r        , o      = {}) => { if (g.far) return; const f = () => { for (const [x, z] of P) screwless(g, [x, w, z], r, o.h || 1.4); }; if (o.right) f(); else g.both(f); };
  const screwless = (g     , p          , r        , h        ) => g.frame(p, [0, 1, 0], [0, 0, 1], () => g.spin([[-.3, r, 0], [h * .45, r * .86, -1], [h * .85, r * .5, -1], [h, 0]], { n: r > 4 ? 14 : 10 }));

  /* ---- THE M249 ----------------------------------------------------------------------------------------------------------
     Laid out from an official photograph (scale: its rail's slots, 10.007 mm apart), with the longer barrel, 116 mm more than
     the one photographed. Its muzzle has three rings of round holes, not slots. A pressed-steel box for a receiver; the gas
     cylinder in the long housing under the barrel, holed along its sides; over the barrel a pressed shield, holed too. The
     smoke of a long burst comes up out of all of those. */
  function m249(g     , s     ) {
    const b = s.held ? s.held.butt * 1000 : -235, end = s.muzzle * 1000, O = 28;
    g.move(-O, 0, 0, () => {
      const e = end + O, n = g.far ? 9 : 24, w = 22.5;
      /* THE RECEIVER: folded sheet, open where the cases go out on the right */
      g.is('sheet');
      g.skin([[-w, -47.6, 3], [w, -47.6, 3], [w, 5, .8], [-w, 5, .8]], -5, 236, 1.8, [{ y: w, z: -32.4, x: 192, at: pad(20, 68, 3), o: .5 }], { b0: .3, b1: .3, in: .1, im: G.M.sheet });
      g.is('soot', () => g.open(.08, () => { g.box(-4, 236, -3, w - 2, -46, -42.8, 0); g.box(-4, 236, -5, -3, -44, 4, 0, 'y-'); }));
      g.is('sheet');
      /* the plate behind that closes it and carries the stock */
      g.plate([[-45, 18, 2], [-40, 25.6, 3], [-29, 28, 4], [-21, 21, 3], [-5, 19.4, 1], [-3.6, -61.6, 2], [-15.6, -64, 3], [-22, -55, 4], [-44, 7, 3]], -25, 25, { b: 1.6 });
      g.is('poly', () => g.plate([[-46.4, 16, 2], [-41, 8, 3], [-31.6, -26, 4], [-21.6, -58, 3], [-40, -74, 2], [-44, -72, 2]], -21, 21, { b: 2 }));
      g.near(() => { g.is('park', () => { screw(g, [-16, 25, 21], [0, 1, 0], 4.4, 2.6); pin(g, -28.4, -6.6, -25, 25, 4, { out: 1 }); pin(g, -10.6, -58, -25, 25, 4.2, { out: 1.4 }); }); for (const [x, z] of [[-6, -40], [6, -36], [18, -31]]) g.is('sheet', () => pin(g, x, z, -w, w, 5, { out: .35, dish: -.2 })); g.plate([[-4, -24, 3], [17, -24, 6], [24.4, -31, 5], [22, -39, 5], [4, -47, 4], [-4, -47, 3]], w - .1, w + .8, { b: .5, lo0: true }); });
      /* the shape pressed into its side, the maker's marks */
      g.near(() => { g.both(() => g.open(.5, () => g.plate(slot(60, 5).map((p          ) => [p[0] + 128, p[1] - 26, p[2]]), w + .02, w + .12, { b: 0, lo0: true })));
        const mk = s.marks || ['U.S. MACHINE GUN', '5.56 MM M249', 'NO. 118404', 'MFR 3S679']; mk.forEach((t        , i        ) => text(g, t, [34, w + .06, -28 - i * 5.4], [0, 1, 0], [0, 0, 1], 3.2)); });
      /* the flap over the case port, on a spring along its lower edge: shut until the first round goes */
      g.on('dust', () => { g.is('sheet', () => g.plate(pad(70, 21.4, 3, 192, -32.4), w - .4, w + .9, { b: .4 })); g.near(() => { for (const k of [1, -1]) g.plate([[164, -32.4 - k * 6, 1], [168, -32.4 - k * 7.6, 1], [220, -32.4 + k * 6, 1], [216, -32.4 + k * 7.6, 1]], w + .8, w + 1.7, { b: .5, lo0: true }); }); });
      s.dustAt = [192 - O, w + .4, -43.2, -2.5];
      g.is('oiled', () => g.lathe([[158, 0], [158, 1.7], [226, 1.7], [226, 0]], { y: w + .8, z: -43.6, n: g.far ? 5 : 10 }));
      /* what goes by behind it: the bolt in its carrier, shown here forward, on the round */
      g.on('bolt', () => { g.is('oiled', () => { g.plate([[128, -43, 2], [236, -43, 2], [236, -18, 2], [222, -9, 4], [128, -9, 4]], 0, 18.6, { b: 1.4 }); g.near(() => { g.is('soot', () => g.plate(pad(44, 9, 3, 176, -26), 18.62, 18.7, { b: 0, lo0: true })); g.is('steel', () => g.plate(slot(74, 3.4).map((p          ) => [p[0] + 186, p[1] - 39, p[2]]), 18.5, 19.4, { b: .4, lo0: true })); }); }); });
      g.outlet('port', [192, w + 1, -32], [.1, .92, -.2], 10, 1, 1, 1);
      /* THE COCKING HANDLE on its rail down the right side: a stamped plate with a knob on the end of its arm. It is drawn
         back the whole length of the rail to cock the gun, pushed forward again, and stays there as it fires */
      g.is('sheet', () => { g.plate([[2, -16.4, 1], [238, -16.4, 1], [238, -13.6, 1], [2, -13.6, 1]], w - .2, w + 4, { b: .6 }); g.plate([[2, 1.8, 1], [238, 1.8, 1], [238, 4.8, 1], [2, 4.8, 1]], w - .2, w + 4, { b: .6 }); g.box(232, 238, w - .2, w + 4, -15, 3, .6); });
      g.near(() => g.is('soot', () => g.open(.3, () => g.box(4, 232, w, w + .12, -13.8, 2, 0, 'y-'))));
      g.is('park', () => g.plate([[4, -11.4, .6], [231, -11.4, .6], [231, -3.4, .6], [4, -3.4, .6]], w - .2, w + 2, { b: .5, lo0: true }));
      g.move(83, 0, 0, () => { g.on('charge', () => {
        g.is('park', () => { g.plate([[51, -14.6, 1], [61, -14.6, 1], [62, -7, 5], [84, -7.6, 1], [84, -4.6, 1], [64, -3, 5], [61.6, 9, 1.4], [51, 9, 1.4]], w + 4.1, w + 7.4, { b: .7 }); g.plate([[84, -10, 2], [112, -14.8, 5], [131, -21, 5], [132, -9, 5], [120, -5, 5], [84, -4.6, 1]], w + 4.1, w + 7.8, { b: 1 }); g.near(() => g.plate([[52, -13, .6], [62, -13, .6], [62, 1.2, .6], [52, 1.2, .6]], w + 2.1, w + 4.4, { b: .3 })); });
        g.is('sheet', () => { g.lathe([[w + 5, 0], [w + 5, 7.2, .8], [w + 13, 6.4, 3], [w + 22, 7.4, 1.6], [w + 26, 7.4, 1.4], [w + 26, 4.4, .5], [w + 16, 4.2], [w + 16, 0]], { ax: 'y', y: 123, z: -15, n: g.far ? 8 : 20, mouth: w + 26 }); });
      }); });
      /* THE TRIGGER'S HOUSING, the grip under it, ribbed to hold, and the eye a tripod's pin goes through */
      g.is('sheet');
      g.plate([[-15, -46, .4], [156, -46, .4], [156, -66, 1.4], [150, -68, 2], [26, -68, 3], [16, -63.6, 4], [-15, -63.6, 2]], -16, 16, { b: 1 });
      g.near(() => { g.is('park', () => { pin(g, 66.6, -57.6, -16, 16, 5.8, { out: 1.2, dish: .4 }); for (const [x, z, r] of [[91, -49.8, 3.4], [90, -62, 3], [114, -61, 1.7]]) pin(g, x, z, -16, 16, r, { out: .4 }); }); g.is('soot', () => g.frame([66.6, 17.0, -57.6], [0, 1, 0], [0, 0, 1], () => g.spin([[.2, 3.4], [.2, 2.4]], { n: 18 }))); });
      const GR = [[31, -66], [39, -72], [44, -82], [43, -94], [37, -106], [28, -120], [18, -135], [8, -149], [6, -154]], GF = [[94, -66], [92.6, -72], [89.4, -82], [85, -94], [81, -106], [77, -120], [73, -135], [69.4, -149], [68, -156]];
      g.is('smooth', () => form(g, GR, GF, [15.6, 15.6, 15, 15, 15.6, 16.4, 17, 17.4, 17], { p: 3, c0: .4, c1: 2.2 }));
      g.near(() => g.is('smooth', () => { for (let i = 0; i < 9; i++) { const z = -104 - i * 5, t = (-z - 94) / 55, x0 = 43 - 35 * t + 1, x1 = 85 - 15.6 * t; g.loft([0, .9, 2.1, 3].map((q, k) => ({ o: [x0 + (x1 - x0) / 2, 0, z - q], u: [1, 0, 0], v: [0, 1, 0], L: oval(-(x1 - x0) / 2 - (k % 3 ? .8 : 0), (x1 - x0) / 2 + (k % 3 ? .8 : 0), 15.4 + t * 2 + (k % 3 ? .8 : 0), 3, 24) })), { c0: 0, c1: 0 }); } }));
      g.on('trigger', () => g.is('park', () => g.plate(curve([[113, -64], [111, -76], [112.6, -88], [120, -98.6]], 4).map((p          ) => [p[0], p[1], -1]).concat(curve([[117.6, -99.6], [108, -94], [102.6, -84], [100, -64]], 4).map((p          ) => [p[0], p[1], -1])), -4, 4, { b: 1.2 })));
      g.is('park', () => g.wire([[91, 0, -68], [90.4, 0, -88], [97, 0, -102], [110, 0, -102.4], [138, 0, -99.6], [147.6, 0, -88], [148, 0, -66]], rect(-.9, -6, .9, 6, .5), { r: 9, up: [0, 1, 0] }));
      g.is('sheet', () => { g.plate([[127, -42, 4], [152, -42, 3], [158, -47, 3], [157, -53, 4], [151, -66, 6], [139, -70, 9], [129, -65, 5]], 17, 24, { b: 1.2, holes: [K.circle(139, -58.6, 5.6)] }); g.mirror(() => g.plate([[127, -42, 4], [152, -42, 3], [158, -47, 3], [157, -53, 4], [151, -66, 6], [139, -70, 9], [129, -65, 5]], 17, 24, { b: 1.2, holes: [K.circle(139, -58.6, 5.6)] })); });
      g.is('soot', () => g.open(.2, () => g.lathe([[-18, 5.7], [-18, 9], [18, 9], [18, 5.7]], { ax: 'y', y: 139, z: -58.6, n })));
      /* THE FEED COVER, on a hinge ahead of it, with a rail on its back */
      const CZ = 11.6;
      g.on('cover', () => {
        g.is('sheet');
        g.plate([[-23, 28, 2], [-4, 20, 2], [0, 13, 2], [66, 9.4, 2], [128, 9.4, 2], [140, CZ, 4], [150, 15.6, 2], [153, 28, 1], [230, 28, 2], [230, 31, 2], [-20, 31.4, 2]], -20.5, 20.5, { b: 1.4 });
        /* over the tray it is only a lid: the links are pushed out to the right under it */
        g.plate([[150, 14.6, 1], [198, 19.6, 1], [198, 29, 1], [150, 29, 1]], 14, 21.6, { b: 1 }); g.plate([[198, 20, 1], [206, 17.4, 4], [228, 19, 5], [236, 19.6, 4], [240, 24, 4], [236, 29.6, 4], [198, 30, 1]], -21.6, 21.6, { b: 1.4 });
        g.near(() => g.both(() => { g.plate([[4, 24.4, 2], [48, 27, 2], [130, 27.6, 3], [142, 18, 5], [132, 11.6, 4], [54, 11.4, 4], [4, 15, 2]], 20.3, 21.3, { b: .6, lo0: true }); g.is('oiled', () => { for (const x of [62, 123]) screw(g, [x, 21.3, 20.6], [0, 1, 0], 3.6, 2.4); }); g.is('steel', () => g.wire([[62, 23.4, 24], [78, 23, 21.4], [92, 23, 20.6], [107, 23, 21.4], [123, 23.4, 24]], .8, { n: 6 })); g.is('oiled', () => screw(g, [231, 21.6, 23.6], [0, 1, 0], 3.4, 2)); }));
        text(g, 'NSN 1005-01-127', [16, 21.34, 20.4], [0, 1, 0], [0, 0, 1], 2.4, { w: .6 });
        rail(g, 42, 214, 47.4, { low: 30 });
        /* the latch behind, pressed in from both sides to let it up */
        g.is('park', () => g.both(() => g.plate([[-24, 21, 2], [-15, 21, 2], [-15, 27, 2], [-24, 27, 2]], 20, 24.6, { b: 1 })));
        /* THE REAR SIGHT on the back of it: a plate with a hole, between two tall ears; a drum each for range and wind */
        g.is('sheet'); g.plate(rect(-20, -17, 42, 17, 2), 30.6, 34.4, { ax: 'z', b: .8 });
        g.both(() => g.plate([[-20, 33], [-19, 41, 6], [-11, 57, 12], [0, 62.6, 10], [13, 61, 10], [34, 49, 8], [41.6, 40, 4], [41.6, 33]], 14, 17, { b: .7, holes: [[[2, 41, 5], [14, 41, 5], [17, 50, 5], [6, 53, 5]]] }));
        g.is('park', () => { pin(g, 29.4, 41.4, -17, 17, 3.8, { out: 1.4 }); pin(g, -11, 42, -17, 17, 1.6, { out: .5 }); g.lathe([[17, 0], [17, 6.4, .6], [25, 6.4, 1], [25, 0]], { ax: 'y', y: 5, z: 40, n }); });
      });
      const sh = (s.ironH || s.sightH) * 1000;
      g.on('leaf', () => { g.is('park', () => { g.plate([[-11.6, 34], [11.6, 34], [11.6, 44, 3], [6.8, sh + 3.4, 5], [0, sh + 7, 5], [-6.8, sh + 3.4, 5], [-11.6, 44, 3]], O - 1.4, O + 1.8, { ax: 'x', b: .5, holes: [K.circle(0, sh, 1.7)] }); g.box(O - 6, O + 3, -11, 11, 34, 38, .8); }); });
      s.leafOn = 'cover'; s.coverHinge = [236 - O, 0, 23.6];
      g.is('sheet', () => { pin(g, 235, 23.6, -23, 23, 3.4, { out: .8 }); g.both(() => g.plate([[222, 4, 1], [246, 4, 1], [246, 24, 4], [238, 30, 5], [228, 29, 3], [226, 14, 5]], 21.8, 25, { b: 1 })); g.plate([[238, 2], [258, 2], [258, 27, 2], [250, 36, 2], [241, 34, 3]], -14, 14, { b: 1.4 }); });
      /* the tray under it, its lip out to the left where the belt comes in */
      g.is('park', () => { g.plate([[-39, 4.4, .6], [24, 4.4, .6], [24, 6.2, .4], [-32, 6.2, 2], [-39, 2.6, .6]], 158, 236, { ax: 'x', b: .3 }); for (const x of [166, 184, 214]) g.near(() => g.box(x, x + 2, -30, 20, 6, 6.9, .3)); });
      /* THE HOUSING ahead, with the gas cylinder in it: you see it through the holes */
      g.is('sheet');
      const holes        = []; for (const sd of [1, -1]) for (const x of [275, 298.2, 321.4, 344.6, 367.8, 391, 448]) holes.push({ y: sd * 20.5, z: -24.6, x, at: K.circle(0, 0, 5.3, .06, g.far ? 6 : 12), o: .45 });
      g.skin([[-17.4, -2, 2], [17.4, -2, 2], [20.5, -8, 4], [20.5, -36, 8], [13, -46.6, 7], [-13, -46.6, 7], [-20.5, -36, 8], [-20.5, -8, 4]], 236, 476, 2, holes, { b0: .4, b1: 1.2, in: .12, im: G.M.soot });
      g.is('steel', () => g.spin([[236, 11.4], [476, 11.4]], { z: -26, n: g.far ? 7 : 16 }));
      g.near(() => { g.both(() => { g.plate(rect(236, -18.6, 470, -14.6, 1.4), 20.3, 21.4, { b: .6, lo0: true }); pin(g, 248, -8, 18, 20.4, 6, { out: .6, dish: -.1 }); }); });
      for (const x of [298.2, 344.6, 391, 448]) for (const sd of [1, -1]) g.outlet('vent', [x, sd * 21, -24.6], [0, sd * .9, .44], 5.3, 0, .1, 1);
      g.is('sheet', () => { g.spin([[-20.4, 4], [-20.4, 14, 1.2], [20.4, 14, 1.2], [20.4, 4]], { ax: 'y', y: 420.6, z: -53, n }); g.is('steel', () => g.lathe([[-21, 6.9], [-21, 10, .4], [-19.4, 10], [19.4, 10], [21, 10, .4], [21, 6.9]], { ax: 'y', y: 420.6, z: -53, n, mouth: 21 })); });
      g.is('sheet', () => { g.plate([[460, -40, 4], [476, -40, 1], [476, -56, 4], [468, -61, 6], [461, -56, 5]], -9, 9, { b: 1.4 }); g.both(() => g.spin([[19.6, 0], [19.6, 7.6], [22.4, 7.6, .8], [22.4, 5, .4], [21, 4.6], [21, 0]], { ax: 'y', y: 461, z: -7, n, mouth: 22.4 })); });
      /* the railed guard under it */
      g.is('anod'); g.seat('laser', [379, -31.6, -40], -PI / 2); g.seat('light', [379.6, 31.6, -40], PI / 2); g.seat('grip', [386, 0, -62.6], PI);
      g.plate([[-22, -29, 1], [22, -29, 1], [25.4, -33, 2], [25.4, -50, 3], [17, -56.6, 3], [-17, -56.6, 3], [-25.4, -50, 3], [-25.4, -33, 2]], 252, 402, { ax: 'x', b: 1 });
      g.move(0, 0, -40, () => { rail(g, 252, 392, 31.6, { a: PI / 2, low: 22 }); rail(g, 252, 392, 31.6, { a: -PI / 2, low: 22 }); rail(g, 300, 402, 22.6, { a: PI, low: 15 }); });
      g.near(() => { for (const x of [246, 397]) g.is('oiled', () => pin(g, x, -51, -21, 21, 4, { out: 1.4, dish: 1.6 })); g.both(() => g.box(241, 254, 16, 21, -56, -46, 1.4)); });
      /* THE SHIELD OVER THE BARREL: pressed sheet, two rows of round holes a side, the barrel dark inside it */
      const vents        = []; for (const [i, x] of [309, 325, 341, 357, 383, 399, 415, 431].entries()) for (const sd of [1, -1]) { vents.push({ y: sd * 18.4, z: 21, x, at: K.circle(0, 0, 5.2, .06, g.far ? 6 : 12), o: .45 }, { y: sd * 8.6, z: 31, x, at: K.circle(0, 0, 4.6, .06, g.far ? 6 : 10), o: .5 }); if (i % 2) g.outlet('vent', [x, sd * 9, 31], [0, sd * .3, .95], 4.8, 0, .25, 1); }
      g.is('park', () => g.skin([[-19, -1, 1], [19, -1, 1], [19.6, 13, 6], [17.6, 26, 7], [11, 31.4, 6], [-11, 31.4, 6], [-17.6, 26, 7], [-19.6, 13, 6]], 280, 447, 1.4, vents, { b0: .5, b1: .5, in: .14, im: G.M.soot }));
      g.near(() => { g.is('oiled', () => { for (const x of [298, 371]) for (const sd of [1, -1]) g.frame([x, sd * 19.3, 3.6], [0, sd, 0], [0, 0, 1], () => g.lathe([[-1, 0], [-1, 1.8], [.6, 1.6, .4], [.6, 0]], { n: 10 })); }); });
      /* THE BARREL. Behind the gas block it is thick; the carrying handle is fixed to it, to lift it out by when it is hot */
      g.is('park', () => { g.spin([[238, 13], [262, 13, 1], [266, 10.4], [440, 10.2], [505, 9.8]], { n }); g.spin([[540, 9.4], [547, 8.8], [554, 8.8, .3], [555, 10.8, .5], [558, 10.8, .4], [558.6, 9.8, .3], [560, 9.8, .3], [560.6, 10.8, .4], [564, 10.8, .5], [566, 8.6, .6], [e - 50, 8.2]], { n }); });
      const hp = [0, 26];
      g.on('handle', () => {
        g.is('sheet', () => { g.spin([[258, 2], [258, 7.6, 1], [266, 7.6, .4], [267, 6.6, .3], [270, 6.6, .3], [271, 7.8, .4], [286, 7.8, 1.4], [292, 6, 1], [292, 2]], { z: hp[1], n: g.far ? 8 : 20 }); });
        g.is('park', () => g.wire([[290, 0, hp[1]], [331, 0, 24.6], [344, 0, 29], [350, 0, 44], [353.4, 0, 60], [350, 0, 72]], 4.4, { r: 9, n: g.far ? 6 : 14, up: [0, 1, 0] }));
        const A = [354.6, 64], B = [262, 90], m = g.far ? 6 : 26, P             = [[0, 0], [0, 10, 3]]; for (let i = 1; i < m; i++) { const t = i / m; P.push([96.2 * t, 11.8 + 1.5 * cos(t * 3.05 * 2 * PI + .5) + t * .8]); } P.push([96.2, 13, 2.6], [96.2, 0]);
        g.is('smooth', () => g.frame([A[0], 0, A[1]], [B[0] - A[0], 0, B[1] - A[1]], [0, 1, 0], () => g.lathe(P, { n: g.far ? 8 : 20 })));
      });
      s.handleHinge = [0, hp[1]];
      g.is('sheet', () => g.plate([[-9, 2], [9, 2], [9.6, 14, 3], [10, 28, 7], [4, 34.6, 7], [-4, 34.6, 7], [-10, 28, 7], [-9.6, 14, 3]], 293, 300, { ax: 'x', b: 1 }));
      /* THE GAS BLOCK, the front sight standing on it, the cylinder under it. What gas has done its work is let go upwards, by
         the block, so that it raises no dust */
      g.is('sheet');
      form(g, [[503, -12], [506, -13], [520, -15], [530, -16], [541, -16]], [[503, 12], [506, 13], [520, 14.6], [530, 15], [541, 15]], [11, 12.4, 13, 13, 12.6], { p: 3, smooth: 1, c0: .8, c1: 1 });
      g.plate([[517, -14], [542, -14], [542, -36, 5], [534, -39.6, 5], [520, -39.6, 5], [517, -34, 4]], -12.6, 12.6, { b: 2.2 });
      g.both((sd        ) => { g.wire([[449, 6, 9], [470, 11, 9], [500, 13.4, 4.4], [528, 13.8, 6]], rect(-1.2, -4.4, 1.2, 4.4, .6), { r: 12, up: [0, 0, 1] }); pin(g, 531, 8.6, 12, 13.6, 5.4, { out: .7, dish: .3 }); });
      g.plate([[520, 12], [541.4, 12], [541, 40, 3], [539.6, 44, 2], [530, 40, 6], [520.6, 27, 4]], -7.4, 7.4, { b: 1.3, holes: [K.circle(530.4, 27.4, 4.3)] });
      g.near(() => { g.box(521, 540, -9, 9, 14.6, 17.4, .8); });
      g.both(() => g.plate([[529, 38], [540.6, 38], [541.4, 57, 3], [540.6, 61.6, 2], [530.4, 61.6, 2], [530, 52, 3]], 5.4, 8, { b: .8 }));
      g.on('post', () => g.is('oiled', () => g.lathe([[38, 0], [38, 2.8, .3], [sh - 9.4, 2.8, .3], [sh - 8.8, .95, .1], [sh, .95, .1], [sh, 0]], { ax: 'z', y: 535, n: g.far ? 6 : 12 })));
      g.is('sheet', () => g.spin([[476, 8], [480, 13.8, 1], [500, 13.8, 1], [501, 11.6, .4], [503, 11.6, .4], [503.6, 13, .6], [506, 13, .6], [506.6, 12, .3], [507.6, 12, .3], [508.2, 13, .6], [511, 13, .6], [512, 8]], { z: -26, n }));
      g.is('steel', () => g.spin([[510, 9.4], [519, 9.4]], { z: -26, n: g.far ? 8 : 18 }));
      g.is('park', () => { g.spin([[540, 6], [541.6, 8.6, .4], [559, 8.6, .4], [559.6, 13.6, 1], [567, 13.6, 1], [567, 7, .6], [562, 6], [562, 0]], { z: -26, n: g.far ? 9 : 26, mouth: 567 }); g.near(() => { for (let i = 0; i < 26; i++) g.round(0, -26, i / 26 * 2 * PI, () => g.box(560.4, 566.4, -.8, .8, -12.9, -11.9, .3, 'z-')); }); g.plate([[559.6, -14, 1], [566, -14, 1], [566, -2, 1], [563, -.6, 1], [562.4, -7, 2], [559.6, -7, 2]], -4, 4, { b: .7 }); });
      for (const a of [.45, -.45]) { const c = [548, 8.6 * sin(a), -26 + 8.6 * cos(a)], d = [0, sin(a), cos(a)]; hole(g, c, d, 2); g.outlet('gas', c, [.2, sin(a), cos(a)], 2, .5, .5, .9); }
      /* THE MUZZLE: a nut, then a tube with three rings of round holes */
      g.is('park', () => {
        const x = e - 49; g.spin([[x - 3, 8], [x, 9.4, .6], [x + 1.6, 10.2, .6], [x + 14, 10.2, .6], [x + 15, 8.8, .4], [x + 17, 8.8, .4], [x + 18, 10.6, .5], [x + 20, 10.6]], { n });
        g.near(() => { for (let i = 0; i < 6; i++) g.round(0, 0, i * PI / 3 + PI / 6, () => g.plate(rect(x + 2.4, -4.6, x + 13.2, 4.6, .4), 9.6, 10.36, { ax: 'z', nolo: true, b: .3 })); });
        const H        = [], N = 6; for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) H.push({ a: PI / N + i / N * 2 * PI, x: e - 23.4 + k * 9.4, at: K.circle(0, 0, 2.9, .06, g.far ? 5 : 12), o: .6 });
        g.skin(g.circle(0, 0, 10.6), e - 29, e, 2.8, H, { no0: true, b1: 1, in: .3, im: G.M.soot });
        g.is('soot', () => g.spin([[e - 27.4, 7.9], [e - 27.4, 3.4, .3], [e - 28, 2.8]], { n: g.far ? 8 : 18 })); bore(g, e - 28, 2.85);
        g.outlet('muzzle', [e, 0, 0], [1, 0, 0], 7.8, .84, .7, 1.1);
        for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { const a = PI / N + i / N * 2 * PI; g.outlet('muzzle', [e - 23.4 + k * 9.4, 10.6 * sin(a), 10.6 * cos(a)], [cos(1.2), sin(1.2) * sin(a), sin(1.2) * cos(a)], 2.9, .16 / 18, .3 / 18, .8); }
      });
      /* THE LEGS: they hang from a yoke round the cylinder and lie back either side of the guard, clear of what is clamped to its
         rails */
      g.is('sheet'); g.plate([[482, -36, 1], [502, -36, 1], [502, -61, 2], [496, -69.4, 5], [488, -69.4, 5], [482, -61, 2]], -20.8, 20.8, { b: 1.4 }); g.is('steel', () => pin(g, 492, -62, -24, 24, 3));
      g.is('sheet'); legs(g, 492, 27.8, -62, -1, [[-7, 0], [-7, 5.6, 1], [0, 6.2, 1], [11, 6.2, .5], [13, 4.9, .5], [127, 4.9, .5], [128, 7.2, .5], [137, 7.2, .5], [138, 5, .4], [226, 5], [226, 0]], { mat: 'sheet', eye: 7.4, dip: -.07, more: () => {
        g.near(() => { for (const x of [34, 78]) g.is('soot', () => g.plate(slot(15, 4).map((p          ) => [p[0] + x, p[1], p[2]]), 4.8, 4.97, { b: 0, lo0: true })); g.is('oiled', () => g.lathe([[131, 0], [131, 2.4, .4], [135, 2.4, .4], [135, 0]], { z: 8, n: 10 })); });
        g.plate([[224, -8, 3], [231, -13, 3], [234, -11, 2], [233, 0, 6], [234, 11, 2], [231, 13, 3], [224, 8, 3]], -9.4, 9.4, { b: 1.2 });
      } });
      /* THE STOCK, that slides in and out on a tube: here run in to the shoulder that holds it */
      const B = b + O, X = (x        ) => x - (-193 - B);
      g.is('oiled', () => { g.spin([[X(-100), 12.6], [-40, 12.6]], { z: -22, n: g.far ? 9 : 22 }); g.near(() => { for (let i = 0; i < 4; i++) g.is('soot', () => g.frame([X(-60) + i * 9, 12.62, -30], [0, 1, 0], [0, 0, 1], () => g.spin([[.05, 2], [.05, 0]], { n: 10 }))); }); });
      g.is('poly');
      form(g, [[X(-174), 8.6], [X(-120), 6], [X(-86), 3.4], [X(-52), .6]], [[X(-174), -59], [X(-120), -59.6], [X(-86), -59.6], [X(-54), -58.6]], [19.4, 19.4, 18.6, 17.4], { p: 4, c0: .6, c1: 1.4 });
      g.plate([[X(-174), -56], [X(-52), -57, 1], [X(-47), -92, 3], [X(-54), -96, 2], [X(-65), -84, 5], [X(-84), -83, 7], [X(-121), -108, 1.4], [X(-121.4), -88, 3], [X(-144), -98, 5], [X(-160), -114, 3], [X(-174), -114, 2]], -12.4, 12.4, { b: 2 });
      g.near(() => { g.both(() => { for (const z of [-22.6, -51]) for (let i = 0; i < 4; i++) g.is('soot', () => g.open(.4, () => g.plate(slot(23, z < -40 ? 5 : 3).map((p          ) => [p[0] + X(-154) + i * 28.4, p[1] + z, p[2]]), 17, [19.5, 19.5, 19.2, 18.4][i], { b: 0, lo0: true }))); for (const [p, q] of [[[-164, -64], [-141, -92]], [[-141, -64], [-164, -92]], [[-141, -64], [-118, -82]], [[-118, -64], [-141, -92]], [[-118, -64], [-104, -76]]]) g.bar([X(p[0]), 12.2, p[1]], [X(q[0]), 12.2, q[1]], 1.5, { n: 6 }); }); g.is('oiled', () => pin(g, X(-69.6), -87, -13, 13, 3, { out: 1 })); });
      g.is('rubber', () => { form(g, [[B - 1, 0], [B + 1.6, 5.6], [B + 9, 7], [B + 20, 7]], [[B + 2, -100], [B + 4, -108], [B + 9.4, -113], [B + 20, -115]], [17, 20, 21, 20.6], { p: 3.6, smooth: 1, c0: 0 }); g.near(() => { for (let i = 0; i < 17; i++) g.box(B - 2 + i * .12, B + 2, -15, 15, -4.6 - i * 5.8, -1.6 - i * 5.8, .9, 'x+'); }); });
      g.is('poly', () => g.plate([[X(-198), 4, 3], [X(-181), 24, 7], [X(-173), 25, 7], [X(-169), 14, 5], [X(-168), 2]], -8, 8, { b: 2, holes: [K.circle(X(-176.6), 18.4, 4.6)] }));
      /* THE POUCH, a hundred rounds in a cloth bag hung from the well, and the belt out of its left side up to the tray */
      g.on('box', () => {
        g.is('smooth'); g.plate([[-39.4, -52], [27, -52, 3], [30, -57, 4], [30, -66, 3], [-39.4, -66]], 155, 223, { ax: 'x', b: 2 }); g.plate([[220, -40], [241.6, -40], [241.6, 27.4, 7], [238, 30, 5], [220, 30]], -67.2, -63.8, { ax: 'z', b: 1 }); g.plate([[172, -46, 1], [208, -46, 1], [212, -54, 2], [166, -54, 2]], -15, 15, { b: 1 }); g.near(() => g.is('oiled', () => { for (const y of [-46, -14, 14]) g.frame([223, y, -60], [1, 0, 0], [0, 0, 1], () => g.lathe([[-1, 0], [-1, 5.4], [1, 5.4, .8], [1, 0]], { n: 16 })); }));
        /* its chute: a collar on the left, that the belt comes up out of */
        const way = [[163.6, -61.4, 2], [235, -61.4, 2], [235, -41.6, 2], [163.6, -41.6, 2]];
        g.is('smooth', () => { g.plate([[160, -64.6, 3], [238.6, -64.6, 3], [238.6, -38.4, 3], [160, -38.4, 3]], -58, -44, { ax: 'z', b: .8, holes: [way] }); g.plate([[156, -67.4, 4], [242, -67.4, 4], [242, -38.4, 2], [156, -38.4, 2]], -67, -56, { ax: 'z', b: 1.4, holes: [way] }); });
        dark(g, way, -66.4);
        pouch(g, { open: true, x0: 158, x1: 240, y0: -65, y1: 28, z0: -65, z1: -154, mat: 'canvas', web: 'odDark' });
      });
      belt(g, s, { round: '5.56', link: 'm27', pitch: 12, x: 172, z: 11.7, lip: 42, mouth: [51, -52], sd: -1, tip: 'orange' });
    });
    s.beltRun.x -= O; s.beltRun.dx = -O;
  }

  /* ---- THE M240B ---------------------------------------------------------------------------------------------------------
     The FN MAG in American dress: riveted steel, 12 kg of it. A long square receiver put together from plates, the rivets
     showing; the gas cylinder hung under the barrel in its own thick collar; a holed shield over the barrel; the widest and
     longest slotted hider here. Its cases fall out of the bottom. Laid out from an official photograph taken a little from
     ahead, so lengths along it are good to about 2 % (EST). */
  function m240b(g     , s     ) {
    const b = s.held ? s.held.butt * 1000 : -280, end = s.muzzle * 1000, sh = (s.ironH || s.sightH) * 1000, n = g.far ? 9 : 24, w = 27;
    g.is('sheet');
    /* THE RECEIVER: two side plates, a floor with the hole the cases drop through, and the strips riveted along them */
    g.skin([[-w + 2, -59.4, 1], [w - 2, -59.4, 1], [w - 2, 21.6, 1], [-w + 2, 21.6, 1]], -36, 290, 2.4, [{ y: 0, z: -59.4, x: 214, at: pad(27, 82, 3), o: .45 }], { b0: .3, b1: .3, in: .1, im: G.M.sheet });
    g.is('soot', () => g.open(.06, () => { g.both(() => g.box(-34, 288, 14, 22.4, -56, -50, 0)); g.box(150, 288, -22, 22, -20, -18, 0); }));
    g.is('sheet');
    g.both(() => {
      g.plate([[-34, -59.6, .6], [282, -59.6, .6], [282, -44, .6], [-34, -44, .6]], w - 2.2, w + .6, { b: .6, lo0: true });
      g.plate([[-34, 14.6, .6], [40, 14.6, 3], [46, 20, 3], [46, 33, 1], [-22, 31.4, 5], [-34, 27, 3]], w - 2.4, w + .2, { b: .6, lo0: true });
      g.plate([[-33.6, -44, .4], [-20, -44, .4], [-20, 13, .4], [-33.6, 13, .4]], w - 2.2, w + .2, { b: .5, lo0: true });
      g.plate([[162, -22.6, .6], [292, -22.6, .6], [298, 19, 1], [168, 19, 1]], w - 2.2, w + .7, { b: .6, lo0: true });
    });
    g.box(-34, 44, -w + 2, w - 2, 20, 30.6, 1.2);
    g.near(() => g.is('sheet', () => { const P             = [[-20, 23], [12, 23], [39, 23], [174, 5], [174, -8.4], [206, 5], [252, 5], [228, -8.6], [284, -8.6], [3, -22.4]]; for (const x of [-20, 20, 60, 100, 140, 182, 226, 268]) P.push([x, -51.6]); rivets(g, P, w + .5, 3.5, { h: 2.2 }); }));
    /* THE COCKING HANDLE'S way: a strip with an ear at every rivet, the slide in it, the handle a short round bar */
    const ears             = [[24, -26.4, 1]]; for (const x of [32, 58, 86, 114]) ears.push([x - 8, -26.4, 3], [x - 4.6, -18, 4], [x + 4.6, -18, 4], [x + 8, -26.4, 3]); ears.push([133, -26.4, 3], [137, -12.6, 5], [150, -12.6, 5], [156, -25, 4], [280, -26.4, 1], [280, -33.4, 1], [24, -33.4, 1]);
    g.plate(ears, w - 2, w + 1.6, { b: .7, lo0: true });
    g.near(() => { for (const x of [32, 58, 86, 114, 184, 226, 268]) screwless(g, [x, w + 1.5, x < 150 ? -22 : -29.6], 3.4, 2); screwless(g, [143.4, w + 1.5, -19.6], 5, 2); g.is('soot', () => g.open(.3, () => g.box(26, 280, w - 2, w + .06, -43.4, -33.6, 0, 'y-'))); });
    g.on('charge', () => { g.is('park', () => { g.plate([[120, -42.4, 1], [290, -42.4, 1], [296, -39, 2], [296, -34.6, 2], [120, -34.4, 1]], w + .1, w + 4, { b: .9 }); g.plate([[104, -46, 6], [148, -46, 3], [152, -40, 2], [152, -34.4, 2], [118, -28, 4], [104, -28, 6]], w + .2, w + 9, { b: 1.6 }); g.near(() => g.plate([[268, -41.6, 2], [280, -41.6, 2], [280, -35, 2], [268, -35, 2]], w + 3.8, w + 6.4, { b: .8, lo0: true })); }); g.is('steel', () => g.lathe([[w + 6, 0], [w + 6, 8.6, .6], [w + 27, 8.6, 1.6], [w + 28.6, 7, .6], [w + 28.6, 5.2, .5], [w + 14, 5], [w + 14, 0]], { ax: 'y', y: 113, z: -36.6, n: g.far ? 8 : 22, mouth: w + 28.6 })); });
    /* the bolt, seen from under and through the tray */
    g.on('bolt', () => { g.is('oiled', () => { g.box(150, 252, -12.6, 12.6, -44, -26, 2); g.spin([[170, 0], [170, 10.6, 1], [252, 10.6, 1], [252, 6, .4], [249, 5], [249, 0]], { z: 0, n: g.far ? 8 : 18 }); g.near(() => g.is('soot', () => g.box(180, 236, -4, 4, -44.06, -43.9, 0, 'z+'))); }); });
    g.outlet('port', [214, 0, -61], [.12, .05, -1], 14, 1, 1, 1);
    /* the plates of the port's own shield, sprung against the floor */
    g.near(() => g.is('park', () => g.both(() => { g.box(168, 262, 14.6, 17.4, -66, -59, .8); g.lathe([[166, 0], [166, 1.8, .4], [264, 1.8, .4], [264, 0]], { y: 16, z: -66.4, n: 8 }); })));
    /* THE FEED COVER, a rail along its back; and its dome ahead, that the pawls work under */
    g.is('sheet');
    for (const [a, c] of [[40, 188.6], [269.4, 298]]) g.plate([[-26, 20, 1.5], [26, 20, 1.5], [26, 23.4, 1], [-26, 23.4, 1]], a, c, { ax: 'x', b: .6 });
    g.on('cover', () => {
      g.is('sheet');
      g.plate([[46, 24.4, 1], [188.6, 24.4, 1], [189.4, 34, 1], [267, 34, 1], [268, 24.4, 1], [294, 24.4, 2], [310, 20, 3], [345, 20, 4], [356, 30, 6], [340, 45, 5], [312, 51, 5], [176, 51, 2], [164, 45.4, 5], [50, 45.4, 2], [46, 42, 2]], -24, 24, { b: 2.2 });
      g.near(() => { g.both(() => { g.plate([[52, 28, 2], [152, 28, 2], [160, 34, 4], [160, 41.6, 2], [52, 41.6, 2]], 23.8, 24.8, { b: .6, lo0: true }); }); g.is('park', () => { pin(g, 338, 28, -26, 26, 4.2, { out: 1.4 }); }); });
      rail(g, 60, 196, 57.6, { low: 44 });
      g.is('park', () => g.both(() => g.plate([[42, 30, 2], [54, 30, 2], [54, 38, 2], [42, 38, 2]], 23, 28.4, { b: 1.2 })));
    });
    s.coverHinge = [338, 0, 28];
    /* the feed tray, and its way out on the right for the links */
    g.is('park', () => { g.plate([[-46, 18.2, .5], [27, 18.2, .5], [31, 14, 1], [32.4, 14.8, .6], [28, 20.4, .5], [-38, 20.4, 2], [-46, 16, .6]], 190, 268, { ax: 'x', b: .4 }); });
    g.is('soot', () => g.open(.08, () => g.box(196, 262, 23.6, 24.2, 21, 30, 0, 'y-')));
    /* THE REAR SIGHT: a leaf that lies forward along the cover's back edge, its short upright with a hole for near work */
    g.is('sheet'); g.plate([[-13, 30, 1], [13, 30, 1], [13, 37, 2], [-13, 37, 2]], -12, 42, { ax: 'x', b: .8 }); g.both(() => g.plate([[-12, 34], [44, 34], [44, 41, 3], [6, 45, 4], [-2, 52, 4], [-10, 52, 4]], 11, 14, { b: .7 }));
    g.is('park', () => { g.plate([[4, 47.4], [40, 41], [40, 43.6, .6], [4, 50.6, .6]], -9, 9, { b: .6 }); g.lathe([[-15.4, 0], [-15.4, 4, .6], [-19.6, 4, .8], [-19.6, 0]].map(([p, r, q]) => [-p, r, q       ].filter((v) => v !== undefined)), { ax: 'y', y: 0, z: 46.6, n: g.far ? 7 : 16 }); pin(g, 36, 40.6, -14, 14, 2.4, { out: .8 }); g.near(() => { for (let i = 0; i < 6; i++) g.box(9 + i * 5, 10 + i * 5, -7, 7, 50 - i * .92, 50.3 - i * .92, .1); }); });
    g.on('leaf', () => g.is('park', () => g.plate([[-9.6, 40, 1], [9.6, 40, 1], [9.6, sh - 1, 1], [7.2, sh + 7.2, 4], [-7.2, sh + 7.2, 4], [-9.6, sh - 1, 1]], -1.4, 1.6, { ax: 'x', b: .5, holes: [K.circle(0, sh, 1.6)] })));
    s.leafOn = null;
    /* THE FRONT OF IT: a square block that holds the barrel's catch and the pins a mount takes it by */
    g.is('sheet');
    g.plate([[290, -59.4, 1], [356, -72, 6], [432, -72, 2], [432, -20, 1], [356, -20, 1], [352, -4, 4], [330, -2, 4], [322, 16, 5], [290, 20, 1]], -w + 2.4, w - 2.4, { b: 1.6 });
    g.near(() => rivets(g, [[304, -24], [330, -26], [356, -26], [388, -26], [420, -26]], w - 2.5, 3.5, { h: 2.2 }));
    g.is('soot', () => g.near(() => g.both(() => { for (const x of [364, 385]) g.frame([x, w - 2.38, -66], [0, 1, 0], [0, 0, 1], () => g.spin([[0, 1.8], [0, 0]], { n: 9 })); g.box(401, 421, w - 2.4, w - 2.36, -68, -64.6, 0, 'y-'); })));
    for (const [x, z, r, h] of [[335, -69, 15.6, 8.4], [365, -82, 13.4, 5]]) { g.is('sheet', () => g.lathe([[-25, h + .1], [-25, r, 1.4], [-20, r, 1], [-19, r - 2.4, .6], [19, r - 2.4, .6], [20, r, 1], [25, r, 1.4], [25, h + .1]], { ax: 'y', y: x, z, n })); g.is('soot', () => g.open(.25, () => g.lathe([[-24.8, h], [-24.8, h + .6], [24.8, h + .6], [24.8, h]], { ax: 'y', y: x, z, n }))); }
    /* THE GUARD, railed on three sides, slotted along its flanks */
    g.is('anod');
    const sl        = []; for (const sd of [1, -1]) for (const x of [456, 488, 520]) sl.push({ y: sd * 25, z: -40, x, at: slot(6, 19), o: .4 }, ...(x < 520 ? [{ y: sd * 25, z: -60.6, x: x + 8, at: slot(7, 44).map((p          ) => [p[0], p[1] * (x === 456 ? 1 : 1), p[2]]), o: .35 }] : []));
    g.skin([[-22, -30, 1], [22, -30, 1], [25, -34, 3], [25, -66, 5], [18, -73, 4], [-18, -73, 4], [-25, -66, 5], [-25, -34, 3]], 434, 592, 3, sl.filter((q, i) => !(i % 5 === 3)), { b0: 1, b1: 1, in: .12, im: G.M.soot });
    g.move(0, 0, -20, () => { rail(g, 446, 588, 32, { a: PI / 2, low: 20 }); rail(g, 446, 588, 32, { a: -PI / 2, low: 20 }); }); g.both(() => g.box(440, 590, 16, 24, -31, -8, 1.4)); g.move(0, 0, -40, () => rail(g, 440, 588, 40, { a: PI, low: 31.5 }));
    g.near(() => g.is('park', () => g.both(() => { for (const x of [461, 566]) screw(g, [x, 32, -20], [0, 1, 0], 4, 1.4); })));
    /* THE SHIELD over the barrel, eleven round holes a side and as many on top */
    const V        = []; for (let i = 0; i < 11; i++) for (const sd of [1, -1]) { const x = 391 + i * 19.4; V.push({ y: sd * 23, z: 12.4, x, at: K.circle(0, 0, 6.4, .06, g.far ? 6 : 14), o: .45 }, { y: sd * 10, z: 34, x: x + 9.7, at: K.circle(0, 0, 4.6, .06, g.far ? 6 : 10), o: .5 }); if (i % 3 === 1) { g.outlet('vent', [x, sd * 23, 12.4], [0, sd * .8, .6], 6.4, 0, .2, 1); g.outlet('vent', [x + 9.7, sd * 10, 34], [0, sd * .3, .95], 4.6, 0, .25, 1); } }
    g.is('park', () => { g.skin([[-22.6, -9, 2], [22.6, -9, 2], [23.4, 8, 4], [21.6, 26, 8], [13, 34.6, 7], [-13, 34.6, 7], [-21.6, 26, 8], [-23.4, 8, 4]], 377, 612, 1.6, V.filter((q) => q.x < 604), { b0: .6, b1: .6, in: .14, im: G.M.soot }); g.near(() => g.is('steel', () => g.wire([[606, -12, 30], [618, -8, 25], [612, 0, 31], [620, 8, 25], [606, 12, 30]], 1.2, { r: 4 }))); });
    /* THE BARREL, its catch and the handle it is changed by */
    g.is('park', () => { g.spin([[330, 14], [640, 13.4]], { n }); g.spin([[704, 13.2], [712, 13.8, 1], [716, 13.8, .4], [717, 12.2, .4], [842, 11.6]], { n }); g.is('steel', () => g.near(() => g.spin([[716, 12.6], [717, 13.4, .4], [719, 13.4, .4], [720, 12.4]], { n }))); });
    g.on('handle', () => {
      g.is('sheet', () => { g.plate([[359, 14], [373, 14], [374, 44, 12], [364, 72, 16], [322, 92, 10], [275, 93, 3], [275, 74, 3], [312, 73, 10], [346, 60, 14], [359, 42, 10]], -4.6, 4.6, { b: 1.8 }); g.spin([[358, 14.4], [358, 19, 1], [374, 19, 1], [374, 14.4]], { n }); });
      g.is('smooth', () => { const Z = 83, P = [[278, 0], [278, 21, 2.4], [271, 21, 2.4], [266, 14.6, 4], [252, 14.4, -1], [226, 17.6, -1], [204, 18, -1], [186, 16, -1], [176, 17, 3], [170, 20, 3], [164, 17, 4], [161, 9, 4], [161, 0]]; g.lathe(P.slice().reverse(), { y: 0, z: Z, n: g.far ? 9 : 26 }); });
      g.is('park', () => g.lathe([[277.6, 0], [277.6, 7], [282, 7, 1.4], [282, 0]], { z: 83, n: g.far ? 7 : 16 }));
    });
    s.handleHinge = [0, 0];
    /* THE GAS BLOCK, finned on top to keep a hot barrel off the hand; the collar the legs turn in; the regulator's knob */
    g.is('sheet');
    g.plate([[640, -14, 4], [706, -14, 4], [706, 13, 5], [698, 15, 2], [686, 38, 3], [656, 38, 3], [644, 16, 3], [640, 12, 3]], -15, 15, { b: 3.4 });
    g.near(() => g.is('soot', () => g.open(.4, () => g.both(() => g.plate([[662, 20, 2], [688, 20, 2], [680, 34, 2], [664, 34, 2]], 15.0, 15.08, { b: 0, lo0: true })))));
    g.plate([[660, -10], [700, -10], [700, -32, 5], [690, -60, 6], [668, -62, 8], [660, -50, 5]], -14, 14, { b: 3 });
    g.spin([[590, 9], [590, 15.6, 1.2], [618, 15.6, 1], [620, 22, 1.6], [654, 22, 1.6], [656, 16, .6], [664, 16]], { z: -45, n });
    g.is('steel', () => g.spin([[588, 9.6], [593, 9.6]], { z: -45, n: g.far ? 8 : 18 }));
    g.is('park', () => { g.spin([[696, 9], [698, 13, .8], [704, 13, .4], [706, 11.4, .4], [718, 11.4, .5], [719, 15.4, .8], [731, 15.4, 1], [731, 8.4, .8], [724, 7.4], [724, 0]], { z: -45, n: g.far ? 9 : 28, mouth: 731 }); g.near(() => { for (let i = 0; i < 30; i++) g.round(0, -45, i / 30 * 2 * PI, () => g.box(720.4, 729, -.8, .8, -45 + 14.8, -45 + 16, .3, 'z-')); }); });
    /* spent gas leaves by holes round the regulator, down and to the sides */
    for (const a of [PI - .9, PI, PI + .9, PI / 2, -PI / 2]) { const c = [711.6, 11.4 * sin(a), -45 + 11.4 * cos(a)], d = [0, sin(a), cos(a)]; hole(g, c, d, 1.8); g.outlet('gas', c, [.1, sin(a), cos(a)], 1.8, .2, .2, .9); }
    /* the front sight: a blade between ears, on a post set in a collar */
    g.is('sheet'); g.spin([[842, 9], [842, 14.6, 1.4], [900, 14.6, 1.4], [902, 12.6, .6], [908, 12.6, .6], [908, 8]], { n }); g.plate([[850, 12], [884, 12], [884, 44, 2], [880, 46, 2], [854, 46, 2], [850, 42, 2]], -9.4, 9.4, { b: 1.4 });
    g.near(() => { for (const [x, z] of [[857, 38], [866, 38], [878, 24], [857, 18]]) hole(g, [x, 9.42, z], [0, 1, 0], 1.7); });
    g.both(() => g.plate([[857, 44], [879, 44], [879, sh - 5, 3], [876, sh + 6, 5], [861, sh + 6, 5], [857, sh - 6, 3]], 5.6, 8.8, { b: .9 }));
    g.on('post', () => g.is('oiled', () => g.lathe([[42, 0], [42, 3, .3], [sh - 11, 3, .3], [sh - 10, 1.05, .1], [sh, 1.05, .1], [sh, 0]], { ax: 'z', y: 868, n: g.far ? 6 : 12 })));
    /* THE MUZZLE: five long slots, wide where the gas leaves and narrow behind, open to the front through a thick ring */
    g.is('park', () => prong(g, end - 77, 77, 3.95, { r0: 12.4, r1: 13.6, neck: 17, n: 5, w: 6.4, len: 42, ring: 9, t: 3.2, turn: 0, collar: (x        , a        , r0        ) => [[x, 9], [x, 13.4, .8], [x + 8, 13.4, .8], [x + 9, 11.6, .5], [x + 12, 11.6, .5], [x + 13.6, r0, .5], [a, r0]] }));
    /* THE TRIGGER'S FRAME, one casting with its thick guard, and the grip's two cheeks on it */
    g.is('sheet');
    g.plate([[-20, -59, 1], [118, -59, 1], [118, -64, 2], [108, -70, 3], [107, -112, 9], [96, -132, 12], [72, -139, 6], [38, -133, 10], [32, -122, 6], [36, -92, 12], [28, -78, 4], [-14, -72, 6], [-22, -64, 3]], -8.4, 8.4, { b: 2, holes: [[[45, -92, 14], [62, -84, 9], [84, -90, 8], [88, -112, 14], [76, -128, 9], [52, -126, 10], [42, -110, 10]]] });
    g.plate([[-20, -59, 1], [84, -59, 1], [80, -66, 6], [60, -74, 6], [28, -76, 4], [-10, -72, 5], [-20, -65, 3]], -13, 13, { b: 2 });
    g.is('park', () => g.lathe([[-16, 5.6], [-16, 10, 1], [16, 10, 1], [16, 5.6]], { ax: 'y', y: 71, z: -75, n })); g.is('soot', () => g.open(.2, () => g.lathe([[-15.8, 5.5], [-15.8, 6], [15.8, 6], [15.8, 5.5]], { ax: 'y', y: 71, z: -75, n })));
    g.is('smooth', () => { const A = [[-14, -68], [-6, -80], [-2, -94], [-6, -108], [-16, -124], [-28, -142], [-38, -158], [-42, -168]], B = [[30, -72], [32, -86], [33, -98], [31, -110], [26, -126], [19, -144], [13, -160], [10, -172]]; form(g, A, B, [13, 15, 15.4, 15.4, 16, 16.6, 16.6, 15.4], { p: 3.4, c0: .6, c1: 2.4 }); });
    g.near(() => { g.is('park', () => { for (const [x, z] of [[11, -80], [10, -110], [-14, -150]]) pin(g, x, z, -16, 16, 3.6, { out: .7, dish: .5 }); }); });
    g.on('trigger', () => g.is('park', () => g.plate(curve([[62, -82], [58, -96], [58.6, -108], [66, -122]], 4).map((p          ) => [p[0], p[1], -1]).concat(curve([[62.6, -123.4], [53, -114], [49.4, -100], [50, -82]], 4).map((p          ) => [p[0], p[1], -1])), -4.6, 4.6, { b: 1.4 })));
    /* THE STOCK: one moulding, thin behind the receiver where the cheek goes and deep at the shoulder */
    const X = (x        ) => -38 + (x + 38) * (b + 38) / (-246 + 38);
    const T = [[-244, 40], [-236, 45], [-222, 44], [-192, 39], [-175, 25], [-155, 12], [-135, 4], [-118, 1], [-104, 0], [-85, 1], [-65, 8], [-47, 22], [-37, 29]], U = [[-248, -76], [-242, -88], [-224, -92], [-196, -92], [-176, -92], [-156, -92], [-136, -92], [-121, -88], [-110, -66], [-88, -57], [-66, -61], [-48, -68], [-37, -66]];
    g.is('poly', () => form(g, T.map(([x, z]) => [X(x), z]), U.map(([x, z]) => [X(x), z]), [17, 20, 21, 21, 20.4, 19.8, 19.4, 18.8, 18.4, 18.4, 19, 21, 22], { p: 3, c0: 1, smooth: 2 }));
    g.near(() => g.both(() => { for (let i = 0; i < 5; i++) g.is('soot', () => g.open(.35, () => g.with([1, 0, .11, X(-222) + i * 8.6 + 5, 0, 1, 0, 0, 0, 0, 1, -34], () => g.plate(slot(3.6, 64 - i * 6).map((p          ) => [p[0], p[1], p[2]]), 17, [20.9, 21.2, 21.1, 20.9, 20.8][i], { b: 0, lo0: true })))); }));
    g.is('rubber', () => g.near(() => { for (let i = 0; i < 20; i++) g.box(X(-248) - .6 - i * .16 + 1.6, X(-240), -14, 14, 32 - i * 5.8, 35 - i * 5.8, .9, 'x+'); }));
    g.is('sheet', () => { g.plate([[X(-246), 34, 4], [X(-243), 52, 6], [X(-233), 66, 9], [X(-220), 66, 9], [X(-210), 50, 8], [X(-206), 38, 3]], -7, 7, { b: 2.4, holes: [K.circle(X(-228), 55, 5)] }); g.plate(rect(-41, -66, -34, 29, 2), -25, 25, { b: 1.2 }); });
    /* THE LEGS and what they hang from */
    g.is('sheet'); g.plate([[618, -60, 1], [656, -60, 1], [656, -84, 9], [646, -92, 5], [628, -92, 5], [618, -84, 9]], -21, 21, { b: 2 });
    legs(g, 637, 27, -82, -1, [[-9, 0], [-9, 7, 1], [2, 8, 1], [150, 6.6, .5], [240, 6, .5], [240, 0]], { mat: 'sheet', eye: 9.6, more: () => { g.near(() => { g.is('soot', () => g.plate(slot(120, 5).map((p          ) => [p[0] + 88, p[1], p[2]]), 6.6, 7.4, { b: 0, lo0: true })); }); g.plate([[226, -7, 2], [238, -14, 5], [245, -15, 3], [249, -8, 5], [249, 8, 5], [245, 15, 3], [238, 14, 5], [226, 7, 2]], -8, 8, { b: 2.4 }); } });
    /* THE BELT, out of a cloth pouch hung on its left */
    g.is('sheet', () => g.mirror(() => g.plate([[190, -36, 2], [250, -36, 2], [250, -24, 2], [190, -24, 2]], 26, 40, { b: 1 })));
    g.on('box', () => { const way = [[189, -92, 3], [268, -92, 3], [268, -50, 3], [189, -50, 3]]; g.is('smooth', () => g.plate([[182, -104, 4], [272, -104, 4], [272, -38, 4], [182, -38, 4]], -52, -42, { ax: 'z', b: 1.2, holes: [way] })); g.is('odDark', () => g.plate([[187, -95, 4], [269.4, -95, 4], [269.4, -47, 4], [187, -47, 4]], -70, -51.6, { ax: 'z', b: .1, holes: [way] })); dark(g, way, -68); pouch(g, { open: true, x0: 184, x1: 270, y0: -103, y1: -39, z0: -50, z1: -154, mat: 'canvas', web: 'odDark' }); });
    belt(g, s, { round: '7.62', link: 'm13', pitch: 15, x: 192, z: 26.8, lip: 50, mouth: [72, -46], sd: -1, tip: 'orange' });
  }

  /* ---- THE PKM ------------------------------------------------------------------------------------------------------------
     A Kalashnikov turned over, with its gas tube below: light, long, black and wood. Its belt comes in from the right and
     does not come apart; the empty links go out to the left, and the cases too, further back, through a port with a sprung
     lid. The hider is a slim cone cut by long slots. Scale: its whole length, 1,192 mm. */
  function pkm(g     , s     ) {
    const b = s.held ? s.held.butt * 1000 : -427, end = s.muzzle * 1000, sh = (s.ironH || s.sightH) * 1000, O = 65, n = g.far ? 9 : 24, w = 21.6;
    g.move(-O, 0, 0, () => {
      const e = end + O, wood = s.wood || 'wood';
      /* THE RECEIVER: a folded trough of sheet, riveted to the block the barrel sits in */
      g.is('enamel');
      g.skin([[-w, -46, 3], [w, -46, 3], [w, 6, .8], [-w, 6, .8]], -84, 265, 1.6, [{ y: -w, z: -15, x: 112, at: pad(17, 64, 2), o: .5 }], { b0: .4, b1: .4, in: .1, im: G.M.enamel });
      g.is('soot', () => g.open(.06, () => { g.box(-82, 263, 12, 13, -44, 5, 0, 'y+'); g.box(-82, 263, -20, 20, -44, -40, 0); }));
      g.is('enamel'); g.plate([[-86, -48, 1], [-78, -48, 1], [-78, 7, 1], [-86, 7, 1]], -w - .8, w + .8, { b: .8 }); g.plate([[196, -45], [264, -45], [264, 17, 2], [228, 17, 2], [226, 8, 2], [196, 6]], -w + 1.4, w - 1.4, { b: 1 });
      g.near(() => { rivets(g, [[-75, -4.6], [-59, -4.6], [-59, -29], [166, -4], [181, -4], [174, -22], [174, -42], [252, -4], [252, -35]], w, 3.4, { h: 1.2 });
        /* the way the cocking handle runs in, on the right; the hollow pressed below it */
        g.is('soot', () => g.open(.25, () => g.plate(pad(154, 3.2, .6, 74, -2.6), w + .02, w + .1, { b: 0, lo0: true, nowall: true })));
        g.open(.62, () => g.plate(pad(86, 23, 3, 94, -26.6), w + .02, w + .1, { b: 0, lo0: true, nowall: true })); g.plate(pad(80, 17, 2.4, 94, -26.6), w, w + .9, { b: .7, lo0: true }); });
      text(g, s.no || 'АИ 0110', [140, w + .06, -9.5], [0, 1, 0], [0, 0, 1], 3); if (s.mount === 'ak') {
        /* the pattern made to take a night sight has the rail for one on its left */
        s.side = { x0: -66 - O, x1: 34 - O, y: w + 3, z0: -34, z1: -12, base: 50 };
        g.plate([[-66, -34, 2], [34, -34, 2], [34, -12, 2], [-66, -12, 2]], -w - 3, -w + .4, { b: .8 }); g.near(() => { for (const x of [-56, -16, 24]) pin(g, x, -23, -w - 3, -w - 2, 3, { out: .4 }); });
      } else text(g, 'ТД 2034', [40, -w - .06, -30], [0, -1, 0], [0, 0, 1], 3.6);
      g.on('charge', () => g.is('oiled', () => { g.plate([[88, -5.4, .6], [118, -5.4, .6], [118, .6, .6], [88, .6, .6]], w + .2, w + 3, { b: .5 }); const H = [[102, w + 1, -2.4, 6, 3.4], [102, w + 7, -2.4, 5, 3.6], [101, w + 15, -1.6, 4.4, 4.2], [98, w + 23, .4, 5, 5], [95.4, w + 29, 2.4, 4.4, 4.6], [94.6, w + 31.6, 3.2, 3, 3.2]]; g.loft(H.map(([x, y, z, a, c]) => ({ o: [x, y, z], u: [1, 0, 0], v: [0, -.12, 1], L: oval(-a, a, c, 2.4, g.far ? 8 : 16) })), { c1: 1.2 }); }));
      /* the bolt, going by behind the port on the left */
      g.on('bolt', () => g.is('steel', () => { g.plate([[70, -26, 2], [146, -26, 2], [146, -4, 2], [70, -4, 2]], -19.6, 0, { b: 1.4 }); g.near(() => { g.is('oiled', () => g.plate(pad(56, 7, 2, 112, -14), -20.4, -19.4, { b: .4 })); }); }));
      g.outlet('port', [112, -w - 1, -15], [.1, -.92, .2], 9, 1, 1, 1);
      g.on('dust', () => g.is('enamel', () => { g.plate(pad(66, 19, 2, 112, -15), -w - 1.2, -w + .3, { b: .4 }); g.near(() => g.plate(pad(50, 9, 2, 112, -15), -w - 2, -w - 1, { b: .6, hi0: true })); }));
      s.dustAt = [112 - O, -w - .6, -5.4, -1.7]; s.dustEach = true;
      g.is('oiled', () => g.lathe([[78, 0], [78, 1.6], [146, 1.6], [146, 0]], { y: -w - .9, z: -5, n: g.far ? 5 : 9 }));
      /* THE COVER, pressed with long folds to stiffen it, humped over the feed. The sight stands on it */
      g.is('enamel');
      const CT = [[-80, 7], [-80, 27, 2], [-73, 34, 5], [-58, 42, 6], [40, 41.4, 6], [52, 47, 8], [66, 52.4, 6], [92, 53, 2], [192, 53, 5], [206, 49, 6], [218, 43.6, 5], [224, 42, 2], [224, 30, 3], [214, 26, 4], [211, 13, 4], [207, 10, 2], [204.4, 22.6, 1], [117.6, 22.6, 1], [117, 8, 1], [66, 7]];
      g.on('cover', () => {
        g.plate(CT, -w + .4, w - .4, { b: 4 });
        g.near(() => { g.both(() => { const F = (P            , r        ) => g.wire(P.map(([x, z]) => [x, w - .5, z]), [[-r, -.6, 0], [r, -.6, 0], [r * .55, .8, .6], [-r * .55, .8, .6]], { up: [0, 1, 0], r: 7 }); F([[-48, 19], [56, 19], [72, 24], [100, 30.6]], 2.2); F([[-56, 33], [44, 32.6], [56, 37], [70, 43.4], [84, 44.4], [120, 44.6], [126, 47]], 2.6); });
          screw(g, [-68.6, w - .6, 17], [0, 1, 0], 4.8, 1.4, { slot: true }); g.is('oiled', () => pin(g, -72, 30.6, -w - 1, w + 1, 2.4, { out: 1 })); });
        /* the flap over the mouth the belt comes in by, turned up out of its way */
        g.is('enamel', () => { g.plate([[144, 23, 2], [197, 23, 2], [197, 46, 2], [144, 46, 2]], w - .6, w + 1.2, { b: .7 }); g.plate(pad(44, 15, 2, 170.6, 34.4), w + 1.1, w + 2.2, { b: .8, lo0: true }); });
        g.is('oiled', () => { g.lathe([[131, 0], [131, 1.7, .4], [197, 1.7, .4], [197, 0]], { y: w + 1, z: 46.8, n: g.far ? 5 : 9 }); });
        g.is('enamel', () => g.lathe([[-w - 2, 0], [-w - 2, 5.6, .6], [w + 2, 5.6, .6], [w + 2, 0]], { ax: 'y', y: 218, z: 29, n: g.far ? 8 : 18 }));
        /* the sight's bed, its leaf with the slide on it */
        g.is('enamel'); g.plate([[-13, 40], [-13, 49.6, 1], [-7, 53.6, 2], [2, 54.4, 3], [38, 48.6, 2], [52, 50, 3], [58, 45, 3], [58, 40]], -9.6, 9.6, { b: 1.2 }); g.is('park', () => pin(g, -3, 50.4, -9.6, 9.6, 2, { out: .5 }));
        g.is('enamel', () => { g.plate([[-1, 51, 1], [-1, 53.8, 1], [66, sh - .8, .6], [66, sh - 4, .6]], -5.6, 5.6, { b: .5 }); g.box(33, 41, -9, 9, 52.6, 60, 1.2); g.is('park', () => pin(g, 37, 56.2, -9.4, 9.4, 4.4, { out: 1 })); });
        g.near(() => { for (let i = 0; i < 9; i++) text(g, String(i + 1), [6 + i * 3 + (i > 7 ? 14 : 0), 0, 54.5 + (6 + i * 3 + (i > 7 ? 14 : 0)) * .115], [0, 0, 1], [1, 0, 0], 1.8, { al: .5 }); });
      });
      g.on('leaf', () => g.is('enamel', () => { g.plate([[-7.4, sh - 9], [7.4, sh - 9], [7.4, sh, 1.4], [1.1, sh, .3], [1.1, sh - 2.3, .2], [-1.1, sh - 2.3, .2], [-1.1, sh, .3], [-7.4, sh, 1.4]], 61, O + 1, { ax: 'x', b: .5 }); g.is('park', () => g.lathe([[7, 0], [7, 3.8, .5], [11.6, 3.8, .8], [11.6, 0]], { ax: 'y', y: 64, z: sh - 2, n: g.far ? 6 : 14 })); }));
      s.leafOn = 'cover'; s.coverHinge = [218 - O, 0, 29];
      /* THE BARREL in its block, the catch that lets it out; heavy to the gas block, then lighter */
      g.is('enamel'); g.plate([[-17, -14, 3], [17, -14, 3], [18, 10, 5], [12, 17.6, 4], [-12, 17.6, 4], [-18, 10, 5]], 265, 278.4, { ax: 'x', b: 1.4 });
      /* (cut away on the left ahead of that, where the handle lies down) */
      g.plate([[-17, -14, 3], [17, -14, 3], [18, 10, 5], [12, 17.6, 4], [3.4, 17.6, .6], [3.4, -1.6, .6], [-17.7, -1.6, 1]], 276.6, 301, { ax: 'x', b: 1.2 }); g.near(() => g.is('soot', () => g.open(.3, () => g.plate(slot(9, 17).map((p          ) => [p[0] + 286, p[1] + 5, p[2]]), 17.3, 17.9, { b: 0, lo0: true, nowall: true }))));
      g.is('blued', () => { g.spin([[299, 12], [301, 14.4, 1], [304.6, 14.4, .8], [306, 12.4, .6], [536, 11, 2], [550, 12.6, 1], [552, 12.6]], { n }); g.spin([[576, 9.8], [700, 8.8]], { n }); });
      /* THE GAS BLOCK, reaching down to the tube under the barrel; the regulator, its three settings each a hole to the air */
      g.is('enamel');
      form(g, [[550, -14], [553, -20], [556, -30], [557, -42.6]], [[576, -14], [574, -20], [570, -30], [562, -42.6]], [10, 9.4, 9, 8.4], { p: 3, smooth: 2, c0: 0, c1: 1 });
      g.spin([[551, 9], [551, 14, 1], [576, 14, 1], [576, 9]], { n }); g.plate([[551, 10], [576, 10], [576, 14.6, 1], [551, 14.6, 1]], -5, 5, { b: .8 });
      g.spin([[506, 8], [506, 10.6, .6], [522, 10.6, .4], [522.6, 9.8, .3], [525, 9.8, .3], [526, 10.4, .6], [534, 10.4, .8], [537, 13.4, 1], [551, 13.4, 1.2], [551, 8]], { z: -30.6, n }); g.plate([[539, -40], [551, -40], [551, -50, 1.6], [539, -50, 1.6]], -5, 5, { b: 1 });
      g.near(() => g.is('soot', () => g.both(() => g.open(.3, () => g.plate(slot(4, 9).map((p          ) => [p[0] + 545, p[1] - 33.4, p[2]]), 13.2, 13.5, { b: 0, lo0: true, nowall: true })))));
      for (const sd of [1, -1]) for (const z of [-26.8, -34.4]) { const y = Math.sqrt(10.6 * 10.6 - (z + 30.6) ** 2), c = [511.4, sd * y, z], d = [0, sd * y / 10.6, (z + 30.6) / 10.6]; hole(g, c, d, 1.9); g.outlet('gas', c, [-.2, d[1], d[2] - .25], 1.9, .25, .25, .9); }
      g.is('blued', () => g.spin([[368, 8.8], [478, 8.8]], { z: -30, n: g.far ? 8 : 18 }));
      /* the tube's thick root on the receiver, numbered, a hole through it for a mount's pin */
      g.is('enamel');
      g.plate([[265, -16, 1], [313, -16, 1], [313, -20, 2], [366, -20, 3], [376, -23, 4], [376, -39, 4], [366, -43, 3], [288, -43, 2], [286, -28, 3], [265, -28, 1]], -11.4, 11.4, { b: 2.4 }); g.is('park', () => g.lathe([[-12.6, 5.4], [-12.6, 7.4, .6], [12.6, 7.4, .6], [12.6, 5.4]], { ax: 'y', y: 304, z: -29, n })); g.is('soot', () => g.open(.2, () => g.lathe([[-12.4, 5.3], [-12.4, 5.8], [12.4, 5.8], [12.4, 5.3]], { ax: 'y', y: 304, z: -29, n })));
      text(g, 'АК 0011024', [318, 11.46, -38.6], [0, 1, 0], [0, 0, 1], 3.4);
      /* THE FRONT SIGHT: a tall window, and a hood nearly shut over the post */
      g.spin([[702, 8], [702, 11.4, 1], [733, 11.4, 1], [733, 8]], { n }); g.plate([[703, -13.6, 2], [732, -13.6, 2], [732, 9], [702, 9]], -6, 6, { b: 1.4 }); g.both(() => g.lathe([[8, 0], [8, 6.4, .6], [12.6, 6.4, 1.2], [12.6, 0]], { ax: 'y', y: 719, z: -1, n: g.far ? 7 : 16 }));
      g.plate([[702.6, 8], [708, 24, 6], [714.6, 45, 4], [715, 50, 1], [732.4, 50, 1], [732.4, 8]], -7, 7, { b: 1.3, holes: [[[710.4, 15.6, 2.4], [727.6, 15.6, 2.4], [728.6, 33, 3], [716.6, 34, 3]]] });
      g.both(() => g.with([1, 0, 0, 0, 0, 1, -.16, .16 * 50, 0, 0, 1, 0], () => g.plate([[715, 48], [714.8, sh + 1, 5], [719, sh + 4, 3], [730, sh + 4, 3], [732.8, sh, 4], [732.4, 48]], 4, 7.4, { b: 1 }))); g.near(() => g.is('park', () => pin(g, 724.6, 42.6, -7, 7, 4.4, { out: .3 })));
      g.on('post', () => g.is('oiled', () => g.lathe([[46, 0], [46, 2.7, .3], [sh - 9, 2.7, .3], [sh - 8.4, 1.1, .1], [sh, 1.1, .1], [sh, 0]], { ax: 'z', y: 724, n: g.far ? 6 : 12 })));
      /* THE MUZZLE: a nut, and a cone narrowing forward, five slots along it */
      g.is('park', () => prong(g, e - 94, 94, 3.95, { r0: 10.9, r1: 8.6, neck: 31, n: 5, w: 4.8, len: 46, ring: 11, t: 2.3, turn: .2, collar: (x        , a        , r0        ) => [[x, 7.6], [x, 9.4, .6], [x + 13, 9.4, .6], [x + 16, 11.6, 1], [x + 24, 11.6, 1], [x + 27, r0 - .1, .8], [a, r0]] }));
      /* THE TRIGGER, its guard bent from strip, and the wooden grip */
      g.is('enamel'); g.plate([[-6, -44], [88, -44], [88, -54.6, 1], [60, -54.6, 1], [60, -60.6, 1], [2, -60.6, 1], [-6, -66, 2]], -8, 8, { b: 1 });
      g.on('trigger', () => g.is('oiled', () => g.plate(curve([[19, -58], [17.6, -68], [20, -78], [23.4, -87]], 4).map((p          ) => [p[0], p[1], -1]).concat(curve([[21.6, -88.4], [14.4, -80], [11.4, -69], [11.6, -58]], 4).map((p          ) => [p[0], p[1], -1])), -3.6, 3.6, { b: 1.1 })));
      g.is('enamel', () => { g.wire([[-4, 0, -60], [-2.6, 0, -78], [6, 0, -91], [16, 0, -94.4], [32, 0, -91], [48, 0, -86], [53, 0, -76], [53.4, 0, -54]], rect(-.9, -5.4, .9, 5.4, .5), { r: 8, up: [0, 1, 0] }); g.plate([[53, -73.6, .6], [64, -75, .6], [62, -78, .6], [54, -79, .6]], -5, 5, { b: .5 }); });
      g.near(() => g.is('oiled', () => { g.turn([4, 0, -57], [0, 1, 0], 0, () => g.plate([[0, -60, 3], [8, -60, 3], [22, -57.6, 1], [22, -54.8, 1], [8, -54.6, 3], [0, -54.6, 3]], 8, 10.4, { b: .6 })); pin(g, 4, -57.4, -9, 9, 2.6, { out: 1.6 }); }));
      const GR = [[-62, -46], [-60, -60], [-61.6, -76], [-65, -92], [-69.6, -110], [-74, -128], [-75.4, -137], [-70, -146]], GF = [[-5, -46], [-5.4, -64], [-14, -76], [-24, -85], [-30, -100], [-35, -120], [-37, -138], [-36.4, -150]];
      g.is(wood, () => form(g, GR, GF, [14, 15.4, 15.4, 15, 15.4, 16, 16, 14.4], { p: 2.8, c0: .4, c1: 2.6, smooth: 3 })); g.near(() => g.is('park', () => pin(g, -47, -104, -15.8, 15.8, 3.2, { out: .1, dish: .4 })));
      /* THE STOCK, cut through to save weight, a plate on its end with a rest that turns up over the shoulder */
      const q = (-84 - O - b) / (-84 + 362), X = (x        ) => -84 + (x + 84) * q, k = (P            ) => P.map(([x, z, r]) => [X(x), z, r]);
      const R1 = k([[-353, 19, 5], [-320, 22, 20], [-240, 20.6, 30], [-168, 19.6, 12], [-154, 12, 12], [-142, 5.6, 14], [-120, 4, 9], [-84, 5.6, 1], [-84, -44, 1], [-134, -43, 14], [-154, -47, 14], [-168, -58, 14], [-184, -84, 14], [-194, -102, 9], [-205, -103, 9], [-222, -90, 14], [-240, -80, 16], [-272, -78, 20], [-304, -81, 16], [-322, -92, 14], [-336, -103, 12], [-357, -103, 4]]);
      g.is(wood, () => g.plate(R1, -17, 17, { b: 5.6, holes: [k([[-311, -14, 10], [-297, -2, 10], [-200, -.6, 9], [-187.6, -10, 8], [-188, -20, 6], [-206, -46, 8], [-216, -51.6, 5], [-300, -49.6, 9], [-311, -40, 9]])] }));
      g.is('enamel', () => { g.plate(k([[-362, -99, 3], [-357.6, -103, 2], [-355, -103, 1], [-352, 19, 1], [-360, 19, 4]]), -16.4, 16.4, { b: 1.4 }); g.plate(k([[-360, -77, 2], [-334, -77, 7], [-331, -86, 6], [-336, -92, 6], [-360, -92, 2]]), -17.8, 17.8, { b: 1 });
        g.plate(k([[-363, 18, 3], [-363, 36, 5], [-354, 41, 5], [-346, 38, 5], [-340, 27, 7], [-322, 26, 2], [-322, 21, 2], [-345, 20, 3], [-352, 15, 3]]), -14, 14, { b: 1.8 }); g.is('oiled', () => pin(g, X(-353), 31, -15, 15, 3.6, { out: 1, dish: .4 })); g.near(() => g.both(() => screw(g, [X(-338), 17.8, -84.4], [0, 1, 0], 5.4, 1.2, { slot: true }))); });
      /* THE CARRYING HANDLE, on the barrel: laid over to the left to shoot */
      g.on('handle', () => {
        g.is('enamel', () => { g.plate([[288, 13, 4], [298, 11, 4], [299, 26, 6], [280, 53, 8], [257, 90, 8], [246, 92, 6], [248, 66, 8], [252, 40, 8], [262, 29, 6], [272, 26, 6]], -2.4, 2.4, { b: .8 }); g.spin([[288, 12.8], [288, 15.8, .8], [299, 15.8, .8], [299, 12.8]], { n }); });
        g.near(() => g.is('oiled', () => { for (const [x, z] of [[258, 43.6], [269, 35], [292, 23]]) g.both(() => screw(g, [x, 2.4, z], [0, 1, 0], 4.2, 1.6, { slot: true })); }));
        g.is(wood, () => form(g, [[163.6, 84], [168, 81.4], [200, 77.4], [235, 73.4], [250, 73], [256, 80]], [[164.6, 100], [169, 109], [200, 106.4], [235, 101], [250, 97.6], [256.6, 91]], [9, 12.6, 13, 13, 12.6, 9], { p: 3, c0: 2, c1: 2 }));
        g.near(() => g.is('crack', () => { for (const [x, z] of [[190, 94], [235, 87.6]]) g.both(() => { g.is('oiled', () => g.frame([x, 12.9, z], [0, 1, 0], [0, 0, 1], () => g.spin([[-.4, 5], [.2, 4.8, .2], [.2, 3.4, .2], [-.6, 3], [-.6, 0]], { n: 14 }))); }); }));
      });
      s.handleHinge = [0, 0];
      /* THE LEGS, folded back under the tube from a collar on it: stamped channel, a skid across the end of each */
      g.is('enamel'); g.spin([[478, 8.6], [478, 13, 1], [512, 13, 1], [512, 8.6]], { z: -30, n }); g.plate([[484, -40, 1], [508, -40, 1], [508, -58, 5], [502, -64, 5], [490, -64, 5], [484, -58, 5]], -12, 12, { b: 1.6 });
      legs(g, 496, 17, -56, -1, [[-8, 0], [-8, 3, .6], [270, 3, .6], [270, 0]], { mat: 'enamel', eye: 7, dip: -.05, more: () => {
        const c = [[-7, 7, 2], [7, 7, 2], [7, -5, 1.4], [4.6, -5, .6], [4.6, 4, 1], [-4.6, 4, 1], [-4.6, -5, .6], [-7, -5, 1.4]];
        g.loft([[-11, 1], [60, 1], [262, .86], [276, .8]].map(([x, f]) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: c.map(([u, v, r]) => [u * f, v * f, r, g.far ? 1 : 2]) })), { c0: .6, c1: .6 });
        g.near(() => g.plate(slot(150, 4).map((p          ) => [p[0] + 150, p[1], p[2]]), 5.9, 6.9, { ax: 'z', b: .5, nolo: true }));
        g.plate([[272, -20, 3], [276, -31, 3], [280, -31, 2], [279, -4, 6], [280, 24, 3], [285, 30, 2], [281, 31, 2], [274, 22, 4]], -8, 8, { b: 1 });
      } });
      /* THE BOX, of tin, painted, hung under the receiver on two hooks; the belt out of its right side */
      g.is('enamel'); g.plate([[120, -45], [206, -45], [186, -59, 6], [178, -62, 1], [150, -62, 1], [142, -59, 6]], -12, 12, { b: 1.4 }); g.near(() => g.both(() => { g.wire([[95, 9, -46.6], [116, 9, -46.6], [124, 9, -58]], 1.4, { r: 4 }); g.wire([[227, 9, -46.6], [206, 9, -46.6], [199, 9, -58]], 1.4, { r: 4 }); }));
      g.on('box', () => {
        const bx = s.boxMat || 'od', y0 = -30, y1 = 64; g.is(bx);
        const way = [[120, 20.4, 2], [203, 20.4, 2], [203, 47, 2], [120, 47, 2]]; g.plate([[116, y0 - 1, 2], [207, y0 - 1, 2], [207, y1 + 1, 2], [116, y1 + 1, 2]], -88, -66, { ax: 'z', b: 1.2, holes: [way] }); dark(g, way, -86); g.plate([[y0 + 1, -88], [y1 - 1, -88], [y1 - 1, -160, 5], [y0 + 1, -160, 5]], 118.4, 204.6, { ax: 'x', b: 1.8 });
        g.near(() => { /* pressed ribs down its faces, the lid's hinge and catch */
          for (const [x0, x1, d] of [[204.4, 205.8, 1], [117.2, 118.6, -1]]) { for (const y of [-14, 48]) g.plate([[y - 4, -96, 3], [y + 4, -96, 3], [y + 4, -152, 3], [y - 4, -152, 3]], x0, x1, { ax: 'x', b: .8, ...(d > 0 ? { lo0: true } : { hi0: true }) }); }
          for (const [a, c, d] of [[y1 - 1.2, y1 + .4, 1], [y0 - .4, y0 + 1.2, -1]]) g.plate([[142, -90, 6], [180, -90, 6], [184, -112, 8], [184, -146, 6], [138, -146, 6], [138, -112, 8]], a, c, { b: 1, ...(d > 0 ? { lo0: true } : { hi0: true }) });
          g.is('oiled', () => { g.plate([[156, -84, 1], [167, -84, 1], [167, -118, 5], [156, -118, 5]], y1 + .2, y1 + 3, { b: .6, lo0: true }); g.wire([[161.5, y1 + 2.4, -106], [161.5, y1 + 8, -112], [161.5, y1 + 8, -124], [161.5, y1 + 3, -128]], 1.8, { r: 4 }); }); });
        g.is(bx, () => g.plate([[116.6, 17, 2], [206.4, 17, 2], [206.4, 50.4, 2], [116.6, 50.4, 2]], -68, -58, { ax: 'z', b: .8, holes: [way] }));
      });
      belt(g, s, { round: '7.62x54', link: 'pk', pitch: 18, x: 123, z: 14.6, lip: 41, mouth: [35, -62], sd: 1, tip: 'green', case: 'lacquer', out: [38, 46, -90, 8] });
      g.is('enamel', () => g.both(() => g.plate([[w - 2, 5, .4], [w + 11, 5, 1], [w + 13, .6, 1], [w + 11.4, .4, .6], [w + 9.6, 3.2, .8], [w - 2, 3.2, .4]], 122, 204, { ax: 'x', b: .4 })));
    });
    s.beltRun.x -= O; s.beltOut.x -= O;
  }

  /* ---- THE RPD ------------------------------------------------------------------------------------------------------------
     The Soviet squad's gun before the PK: a hundred rounds in a tin drum hung under it, a barrel that does not come off, no
     hider at all but a ring over the thread. It has the longest legs here, hung right at the muzzle. Scale: 1,037 mm over all. */
  function rpd(g     , s     ) {
    const b = s.held ? s.held.butt * 1000 : -404, end = s.muzzle * 1000, sh = (s.ironH || s.sightH) * 1000, O = -5, n = g.far ? 9 : 24, w = 20;
    g.move(-O, 0, 0, () => {
      const e = end + O, wood = s.wood || 'wood';
      g.is('enamel');
      /* THE RECEIVER, milled from the solid; a long slot on its right for the handle */
      g.plate([[-180, -35, 3], [-57, -37, 1], [-57, -29.6, 1], [12, -31, 1], [60, -28, 1], [96, -27, 1], [96, 23, 3], [66, 24, 1], [54, 23.4, .6], [53.4, 12.8, 1], [-15.4, 12.8, 1], [-16, 20.8, .6], [-22, 20.4, .6], [-172, 20.4, .6], [-180, 12, 4]], -w, w, { b: 1.4 });
      g.plate([[-172, 19.6, .5], [-20, 19.6, .5], [-20, 32, 1], [-126, 32, 1], [-128, 33.6, 1], [-174, 33.6, 2], [-176, 27, 3]], -w + 1, w - 1, { b: 3 });
      g.is('soot', () => g.open(.18, () => g.plate(pad(134, 7, 3, -96, 4.4), w + .02, w + .1, { b: 0, lo0: true, nowall: true }))); g.near(() => { g.is('enamel', () => { g.plate([[-168, 8.6, .4], [-24, 8.6, .4], [-24, 10.4, .4], [-168, 10.4, .4]], w, w + 1.2, { b: .5, lo0: true }); g.plate([[-168, -14, .4], [-60, -14, .4], [-60, -11.8, .4], [-168, -11.8, .4]], w - .1, w + 1.1, { b: .5, lo0: true }); }); g.is('park', () => { for (const [x, z, r] of [[-170, 9.6, 5], [-177, -20.6, 5], [-66, -33, 2]]) pin(g, x, z, -w, w, r, { out: 1.2, dish: .3 }); }); });
      text(g, s.no || 'РД 5512', [-150, -w - .06, 4], [0, -1, 0], [0, 0, 1], 4);
      g.on('charge', () => { g.is('steel', () => { g.box(-52, -28, w - .6, w + 2.6, 1.6, 7.2, .6); const H = [[-39, w + 2, 4.6, 5, 3.6], [-39, w + 9, 5.6, 4.4, 4], [-40, w + 17, 8.4, 4.4, 4.6], [-41.6, w + 24, 11.6, 4.6, 5], [-42.6, w + 27.4, 13, 3.2, 3.6]]; g.loft(H.map(([x, y, z, a, c]) => ({ o: [x, y, z], u: [1, 0, 0], v: [0, -.2, 1], L: oval(-a, a, c, 2.4, g.far ? 8 : 16) })), { c1: 1.2 }); }); });
      /* what is seen of the bolt from below: the port in its floor the cases drop from */
      g.is('soot', () => g.open(.1, () => g.plate(rect(-57, -9.6, 6, 9.6, 1), -31.6, -31.1, { ax: 'z', b: 0, nohi: true }))); g.on('bolt', () => g.is('oiled', () => g.open(.6, () => g.plate(rect(-46, -8, 2, 8, 1), -31.68, -31.5, { ax: 'z', b: 0, nohi: true, nowall: true }))));
      g.outlet('port', [-22, 0, -32], [.1, .05, -1], 11, 1, 1, 1);
      /* THE FEED COVER, small, over the tray alone; the sight stands on it */
      g.on('cover', () => {
        g.is('enamel'); g.plate([[-21, 20.9, 1], [-16, 20.9, .6], [-15.4, 27.2, 1], [53.4, 27.2, 1], [54, 24.2, .6], [66, 24.6, 1], [69, 34, 4], [64, 39, 4], [40, 41, 2], [-16, 39.6, 3], [-21, 35, 3]], -w - .6, w + .6, { b: 2 });
        g.plate([[-17, 38], [-14, 44, 3], [2, 45, 3], [40, 40, 2], [40, 37]], -9, 9, { b: 1 });
        g.is('park', () => { pin(g, 38, 40.6, -9.6, 9.6, 3.4, { out: 1 }); g.both(() => g.plate([[30, 36], [44, 36], [44, 43, 4], [36, 45, 4], [30, 42, 3]], 7.4, 10, { b: .7 })); });
        g.is('enamel', () => { g.plate([[O - 2, sh - 6, .6], [O - 2, sh - 3, .6], [42, 43.4, .6], [42, 40, .6]], -5.4, 5.4, { b: .5 }); g.box(10, 18.4, -8.6, 8.6, sh - 10.4, sh - 3.2, 1.2); g.is('park', () => pin(g, 14, sh - 6.6, -9, 9, 4, { out: 1.2 })); });
        g.near(() => { for (let i = 0; i < 9; i++) g.is('mark', () => g.box(22 + i * 2, 22.4 + i * 2, -4, 4, 46.6 - i * .28, 46.9 - i * .28, 0)); });
      });
      g.on('leaf', () => g.is('enamel', () => { g.plate([[-7.4, sh - 9], [7.4, sh - 9], [7.4, sh, 1.4], [1.1, sh, .3], [1.1, sh - 2.1, .2], [-1.1, sh - 2.1, .2], [-1.1, sh, .3], [-7.4, sh, 1.4]], O - 4, O + 1, { ax: 'x', b: .5 }); g.is('park', () => { g.lathe([[7, 0], [7, 4.4, .5], [12, 4.4, .8], [12, 0]], { ax: 'y', y: O - 1.4, z: sh - 3, n: g.far ? 6 : 14 }); g.mirror(() => g.lathe([[7, 0], [7, 3, .5], [9, 3, .8], [9, 0]], { ax: 'y', y: O - 1.4, z: sh - 3, n: g.far ? 6 : 12 })); }); }));
      s.leafOn = 'cover'; s.coverHinge = [72 - O, 0, 30];
      g.is('enamel', () => { g.plate([[60, 22], [96, 22], [92, 28, 2], [80, 34, 3], [74, 36, 3], [66, 32, 3]], -13, 13, { b: 1.2 }); g.is('park', () => pin(g, 72, 30, -15, 15, 3, { out: 1 })); });
      /* the mouths of the tray: the belt in from the left, its empty links out to the right */
      g.is('park', () => { g.both(() => g.plate([[w - .4, 12.8, .2], [w + 12, 12.8, 1], [w + 14, 8, 1], [w + 12.6, 7.8, .6], [w + 10.6, 11, .8], [w - .4, 11, .2]], 4, 58, { ax: 'x', b: .4 })); });
      /* THE BARREL and the gas tube under it, held together by three brackets; the piston comes back out of the first */
      g.is('blued', () => { g.spin([[90, 11.6], [240, 11, 1], [560, 9.8]], { n }); g.spin([[205, 6.8], [372, 6.8]], { z: -20, n: g.far ? 8 : 18 }); g.spin([[586, 9.8], [614, 9.8]], { n }); });
      g.is('enamel');
      for (const [x0, x1, t] of [[207, 230, 19], [305, 326, 17]]) { g.plate([[-13, -14, 3], [-9.6, -27, 4], [9.6, -27, 4], [13, -14, 3], [13, 4, 6], [9, t - 3, 4], [6, t, 1], [-6, t, 1], [-9, t - 3, 4], [-13, 4, 6]], x0, x1, { ax: 'x', b: 1.6 }); g.near(() => { for (const y of [-3, 3]) screwless(g, [0, 0, 0], .01, .01); }); }
      g.plate([[208, -24, 2], [220, -24, 2], [220, -58, 2], [221, -80, 2], [216, -90, 2], [210, -82, 3], [206, -60, 3]], -5, 5, { b: 1.2 });
      /* THE GAS BLOCK, with the regulator's wheel through it, the hole it opens facing the ground */
      g.plate([[368, 14, 1], [372, 17, 1.6], [381, 17, 1.4], [383, 13.4, 1], [389, 13.4, 1], [391, 17, 1.4], [399, 17, 1.6], [401, 12, 1], [401, -25, 3], [366, -25, 3], [366, -10, 3]], -11.4, 11.4, { b: 2 });
      g.both(() => { g.is('park', () => g.frame([380, 11.4, -17], [0, 1, 0], [0, 0, 1], () => { g.plate(K.pad(1, 1, .1) && knob(8, 9.4, 1.6), -1, 2.6, { ax: 'x', b: .5 }); })); });
      for (const sd of [1, -1]) { hole(g, [392, sd * 11.42, -18.6], [0, sd, 0], 2); g.outlet('gas', [392, sd * 11.5, -18.6], [-.15, sd, -.2], 2, .5, .5, .9); }
      /* THE FRONT SIGHT, a post in a ring on a tall foot */
      g.spin([[590, 8], [590, 12.4, 1], [614, 12.4, 1], [614, 8]], { n }); g.plate([[592, 9], [594, 27, 4], [596, 38, 3], [597, 42, 1], [614, 42, 1], [615.4, 27, 4], [615, 9]], -7, 7, { b: 1.3, holes: [[[598, 21, 3], [610.6, 21, 3], [610.6, 33, 3], [598.6, 33, 3]]] }); g.is('park', () => g.both(() => g.lathe([[6, 0], [6, 4.6, .5], [11, 4.6, .8], [11, 0]], { ax: 'y', y: 607, z: 25.6, n: g.far ? 7 : 16 })));
      g.is('enamel', () => g.spin([[597, 9.2], [597, 11, .6], [614, 11, .6], [614, 9.2], [597.4, 9.2]], { z: sh - 3.4, n: g.far ? 10 : 26, w: [.34, 2 * PI - .34] }));
      g.on('post', () => g.is('oiled', () => g.lathe([[39, 0], [39, 2.6, .3], [sh - 9, 2.6, .3], [sh - 8.4, 1.1, .1], [sh, 1.1, .1], [sh, 0]], { ax: 'z', y: 605, n: g.far ? 6 : 12 })));
      /* THE MUZZLE: nothing on it but the ring that keeps the thread */
      g.is('blued', () => { crown(g, e - 14, e, 8.6, 3.95); g.spin([[e - 14, 9.6], [e - 14, 12.2, .8], [e - 4.6, 12.2, .6], [e - 3, 11, .6], [e - 3, 8.7]], { n }); g.near(() => { for (let i = 0; i < 22; i++) g.round(0, 0, i / 22 * 2 * PI, () => g.is('blued', () => g.box(e - 13, e - 5.4, -.7, .7, 11.8, 12.8, .3, 'z-'))); }); });
      /* THE WOODEN GUARD, waisted for the hand, one half each side, a panel let into it */
      const G0 = [[86, 20], [92, 29], [101, 35], [108, 35], [118, 29], [132, 25], [150, 21.4], [170, 19], [184, 21.4], [194, 29], [203, 34.6], [209, 34], [215, 24], [217, 17]], G1 = [[84, -29], [87, -43], [97, -54], [106, -54], [118, -49], [132, -46], [150, -44.6], [170, -44.4], [184, -47], [194, -54], [202, -58], [208, -57], [213, -44], [215, -30]];
      g.is(wood, () => form(g, G0, G1, [22, 25, 26.6, 26.6, 25, 24, 23.4, 23.4, 24, 25.6, 26.8, 26.6, 25, 22], { p: 2.9, c0: 1, c1: 1, smooth: 2 }));
      g.near(() => g.both(() => { for (const z of [6, -5, -16]) g.is('crack', () => g.wire([102, 112, 122, 134, 146, 158, 170, 182, 188].map((x) => { const t = lerp([[86, 20], [101, 35], [108, 35], [118, 29], [132, 25], [150, 21.4], [170, 19], [184, 21.4], [203, 34.6]], x), u = lerp([[84, -29], [97, -54], [106, -54], [118, -49], [132, -46], [150, -44.6], [170, -44.4], [184, -47], [202, -58]], x), W = lerp([[86, 22], [101, 26.6], [108, 26.6], [118, 25], [150, 23.4], [170, 23.4], [194, 25.6]], x), m = (t + u) / 2, h = (t - u) / 2; return [x, W * Math.pow(1 - Math.pow(Math.abs(z - m) / h, 2.9), 1 / 2.9) - .35, z]; }), .9, { r: 6 })); g.is('park', () => { for (const [x, z] of [[93, -31], [190, -32]]) screw(g, [x, 25.6, z], [0, 1, 0], 4.6, 1, { slot: true }); }); }));
      /* THE TRIGGER, its guard, the wooden grip */
      g.is('enamel'); g.wire([[-134, 0, -34], [-133, 0, -56], [-122, 0, -66], [-100, 0, -67], [-87, 0, -60], [-82, 0, -46], [-76, 0, -36]], rect(-1.3, -6, 1.3, 6, .6), { r: 10, up: [0, 1, 0] });
      g.on('trigger', () => g.is('oiled', () => g.plate(curve([[-114, -34], [-117, -44], [-115, -51], [-108.6, -57.6]], 4).map((p          ) => [p[0], p[1], -1]).concat(curve([[-110.6, -58.8], [-119, -53], [-122.6, -44], [-122, -34]], 4).map((p          ) => [p[0], p[1], -1])), -3.8, 3.8, { b: 1.1 })));
      g.is(wood, () => form(g, [[-170, -32], [-176, -44], [-184, -62], [-192, -80], [-199, -97], [-205, -111], [-203, -118]], [[-138, -32], [-139.6, -52], [-146, -66], [-150, -84], [-153, -102], [-155, -120], [-158, -128]], [13, 14.4, 14.6, 14.6, 15, 15, 13.4], { p: 2.8, c0: .4, c1: 2.4, smooth: 3 })); g.near(() => g.is('park', () => pin(g, -173, -74, -14.8, 14.8, 3.4, { out: .1, dish: .4 })));
      /* THE STOCK: a steel neck, then the wood, dropped deep for the left hand to hold it down from below */
      g.is('enamel'); form(g, [[-240, 2.6], [-222, 4.4], [-206, 8], [-192, 15], [-182, 25], [-175, 32]], [[-240, -36], [-222, -33], [-206, -33], [-192, -34], [-182, -35.4], [-172, -36]], [15.4, 16, 16.4, 17, 18, 18.6], { p: 3.4, c0: 0, smooth: 2 });
      const q = (-233 - O - b) / (-233 + 408), X = (x        ) => -233 + (x + 233) * q;
      g.is(wood, () => form(g, [[-391, -2], [-372, .2], [-345, 1.6], [-320, 2.6], [-300, 3.6], [-280, 4.4], [-258, 5], [-233, 4.6]].map(([x, z]) => [X(x), z]), [[-406, -112], [-384, -121], [-350, -119], [-322, -120], [-300, -108], [-282, -78], [-262, -62], [-233, -46]].map(([x, z]) => [X(x), z]), [18.4, 20, 20.6, 20.6, 20, 19, 18, 17], { p: 2.8, c0: 0, c1: .6, smooth: 3 }));
      g.is('enamel', () => { form(g, [[-393.6, -4], [-392, -1], [-389, -1.4]].map(([x, z]) => [X(x), z]), [[-408, -110], [-406.6, -113.6], [-402, -115]].map(([x, z]) => [X(x), z]), [15, 18.6, 18.6], { p: 3, smooth: 1, c0: .6 }); g.near(() => { g.is('park', () => { g.both(() => screw(g, [X(-379), 18.8, -36], [0, 1, 0], 5, 1.4, { slot: true })); for (const x of [-295, -273]) pin(g, X(x), -29, -19, 19, 3.8, { out: .2, dish: .3 }); }); g.mirror(() => g.wire([[X(-376), 19, -28], [X(-376), 24, -30], [X(-376), 24, -44], [X(-376), 19, -46]], 1.8, { r: 4 })); }); });
      /* THE LEGS, hung at the muzzle and folded back beside the tube, all the way to the bracket's latch */
      g.is('enamel'); g.spin([[556, 9], [556, 14.6, 1.4], [562, 14.6, 1], [563, 13, .6], [584, 13, .6], [585, 14.6, 1], [591, 14.6, 1.4], [591, 9]], { n });
      form(g, [[562, -8], [561, -18], [563, -27], [567, -36]], [[588, -8], [590, -18], [591, -27], [588, -36]], [12.4, 11.6, 10.4, 10.4], { p: 3.4, smooth: 2, c0: 0, c1: 1.6 }); g.near(() => g.is('park', () => { pin(g, 573.6, -13.4, -12, 12, 2.6, { out: .7 }); }));
      legs(g, 578, 16.6, -32, -1, [[-9, 0], [-9, 4, .6], [6, 7.6, 1], [28, 7.6, 1.4], [40, 6.4, .6], [330, 6.8, .6], [330, 0]], { mat: 'blued', eye: 8, dip: -.052, more: () => { g.is('enamel', () => g.plate([[322, -7, 2], [330, -12, 4], [336, -26, 3], [340, -26, 2], [340, 9, 4], [334, 11, 3], [322, 7, 2]], -9, 9, { b: 1.6 })); } });
      /* THE DRUM: tin, a hundred rounds of belt coiled in it, hung on a rail under the receiver; its mouth on the left */
      g.is('enamel'); g.plate([[-14, -28], [60, -28], [60, -52, 2], [-16, -52, 1], [-16, -49, 1], [4, -44, 5], [10, -34, 5]], -13, 13, { b: 1.6 });
      const D = s.drumR || 72, dz = -51 - D, dx0 = -24, dx1 = 42;
      g.on('box', () => {
        g.is('sheet');
        g.lathe([[dx0, 0], [dx0, D - 22, 3], [dx0 - 2.4, D - 18, 2], [dx0 - 2.4, D - 7, 3], [dx0, D, 3], [dx0 + 6, D + .6, 1], [dx0 + 9, D - 1.4, 1.4], [dx0 + 18, D - 1.4, 1.4], [dx0 + 21, D + .6, 1], [dx1 - 21, D + .6, 1], [dx1 - 18, D - 1.4, 1.4], [dx1 - 9, D - 1.4, 1.4], [dx1 - 6, D + .6, 1], [dx1, D, 3], [dx1 + 2.4, D - 7, 3], [dx1 + 2.4, D - 18, 2], [dx1, D - 22, 3], [dx1, 0]], { z: dz, n: g.far ? 14 : 48 });
        g.near(() => { for (const x of [dx1 + .6, dx0 - 1.2]) g.lathe([[x - .8, 0], [x - .8, 22], [x + 1, 20, 1], [x + 1, 12, 1.4], [x + .2, 10], [x + .2, 0]], { z: dz, n: 24 }); g.is('oiled', () => { g.lathe([[dx1, 0], [dx1, 5, .5], [dx1 + 4, 4.4, 1], [dx1 + 4, 0]], { z: dz, n: 14 }); g.plate([[-20, dz - D - .4, 1], [38, dz - D - .4, 1], [38, dz - D - 2.4, 1], [-20, dz - D - 2.4, 1]], -9, 9, { b: .8 }); }); });
        /* the chute it feeds by, up its left side */
        const way = [[-15.4, -43.4, 1.4], [46, -43.4, 1.4], [46, -28, 1.4], [-15.4, -28, 1.4]]; g.is('sheet', () => g.plate([[-18.4, -46.4, 2], [49, -46.4, 2], [49, -25.4, 2], [-18.4, -25.4, 2]], -72, -50, { ax: 'z', b: 1, holes: [way] })); dark(g, way, -64);
      });
      belt(g, s, { round: '7.62x39', link: 'rpd', pitch: 13, x: -13, z: 20, lip: 42, mouth: [35.8, -54], sd: -1, tip: 'green', case: 'lacquer', out: [42, 65, -70, 9] });
    });
    s.beltRun.x -= O; s.beltOut.x -= O;
  }
  /* the height of a line traced from a photograph, at x */
  const lerp = (P            , x        )         => { let i = 1; while (i < P.length - 1 && x > P[i][0]) i++; const a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  /* the outline of a small knob with n flats */
  const knob = (n        , r        , d        )             => { const p             = []; for (let i = 0; i < n; i++) for (const [k, q] of [[.1, 0], [.4, 0], [.6, d], [.9, d]]) { const a = (i + k) / n * 2 * PI; p.push([cos(a) * (r - q), sin(a) * (r - q), 0]); } return p; };

  /* what rattles on each (actions.ts LOOSE), and whether a sight on it stands on its cover and lifts with it */
  const made = (f     , loose        , onCover = false) => (g     , s     ) => { f(g, s); s.loose = loose; s.onCover = onCover && !!s.optic; };
  root.CinderGunBelts = { m249: made(m249, 'm249', true), m240b: made(m240b, 'm240b', true), pkm: made(pkm, 'pkm'), rpd: made(rpd, 'rpd'), beltPath, beltAt };
})(typeof globalThis !== 'undefined' ? globalThis : this);
