/* GENERATED from src/gun-kit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-kit.ts (Openings): what a man hangs on his gun besides its sight: a laser box, a weapon light, a fore-grip, a torch
   taped on where there is no rail, a bipod. Browser and node; made of gun-shapes.ts like the guns, in millimetres.

   WHERE IT SITS. A thing that clamps to a rail is made in the rail's own frame: nought is the middle of the rail's top where
   its clamp takes hold, x forward, z away from the rail. So one laser box serves the top of an M4 and the side of an M249;
   what differs is the seat, and each gun's builder says where its seats are (`g.seat`), from the numbers its rails were cut
   with, clear of the hand that holds the fore-end.

   A TORCH ON A GUN WITH NO RAIL is held by tape, and tape goes round whatever is there. So the torch is laid against the gun
   (`lay`: slid in from the side until it touches the metal anywhere along its length) and each turn of tape is a thread
   pulled tight round the gun and the torch together: the smallest outline with no hollows in it that holds them both. Both
   are found from the gun's own triangles, once, when the gun is made.

   Sizes are off photographs and the makers' figures: the laser box 117 x 71 x 41 mm (AN/PEQ-15), the light 118 mm and 28.6
   across its glass, the grip 100 mm, the torch 132 mm and 25.4 through the body. EST: where each screw and label is. */
(function (root     ) {
  'use strict';
  const K = root.CinderGunShapes, G = root.CinderGunParts, S = root.CinderGunSights, PI = Math.PI, sin = Math.sin, cos = Math.cos, hypot = Math.hypot, max = Math.max, min = Math.min;
  const { rect, circle, slot } = K, { screw, text, knurled, harris, rail } = G;

  /* ---- the clamp ---- */
  /* It hooks under both edges of a rail (gun-parts.ts rail: 21.2 mm across, its flanks at 45 degrees) with a quarter of a
     millimetre to spare, from x0 to x1; one jaw is drawn in by a bolt with a knob on it, on the side `sd` */
  function grab(g     , x0        , x1        , o      = {}) {
    const top = o.top || 4.4, w = o.w || 14, x = (x0 + x1) / 2;
    g.both(() => g.plate([[4, .3], [8.1, .3], [10.95, -2.6], [10.95, -3.2], [8.2, -6], [9.4, -7.2, .8], [w - 1.4, -7.2, 1.4], [w, -5, 1.2], [w, top, 1.2], [4, top]], x0, x1, { ax: 'x', b: .6 }));
    g.box(x0, x1, -5, 5, .3, top, 0, 'y-y+');
    const s = o.sd || -1, k = o.knob || 7.4;
    g.with([1, 0, 0, 0, 0, s, 0, 0, 0, 0, 1, 0], () => g.is('park', () => g.move(x, 0, -1.6, () => {
      g.lathe([[w - .4, 0], [w - .4, 4.4], [w + 1, 4.4, .3], [w + 1, 0]], { ax: 'y', n: g.far ? 6 : 14 });
      if (g.far) g.lathe([[w + 1, 0], [w + 1, k], [w + 7, k], [w + 7, 0]], { ax: 'y', n: 7 });
      else { g.plate(knurled(k, 16, .8), w + 1, w + 7.4, { b: .7 }); g.is('soot', () => g.box(-k * .6, k * .6, w + 7.36, w + 7.44, -.6, .6, 0, 'y-')); }
    })));
  }

  /* ---- THE LASER BOX (AN/PEQ-15) ---------------------------------------------------------------------------------------
     A visible laser and an infra-red one side by side in the oval boss on its right, an infra-red floodlight behind the fluted
     ring on its left, its battery in the same barrel behind that. The two brass-collared screws ahead of the button move the
     lasers; the knob at the back chooses what comes on. */
  function peq(g     ) {
    const n = g.far ? 8 : 26, z = 15, B = K.outline([[-26, 3.4, 6], [26, 3.4, 6], [33, 9, 6], [33, 20, 8], [23.6, 27.4, 9], [-23.6, 27.4, 9], [-33, 20, 8], [-33, 9, 6]], g.tol, 0);
    const at = (x        , d        ) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: d ? K.inset(B, d) : B });
    g.is('khaki'); grab(g, -14, 14, { knob: 8 });
    g.is('scopeTan');
    /* the body, cast, in two halves with a seam where the front is screwed on */
    g.loft([at(-9, 2.4), at(-7.4, .7), at(-5.6, 0), at(43.4, 0), at(43.8, .5)], { c0: .5, c1: 0 });
    g.loft([at(44.5, .5), at(44.9, 0), at(56, 0), at(63, .9), at(67, 2.8), at(69, 5.4)], { c0: 0, c1: .5 });
    g.is('crack', () => g.loft([at(43.6, .9), at(44.7, .9)]));
    /* the left barrel: battery cap behind, floodlight in front */
    g.lathe([[-10, 0], [-10, 12.6, .4], [-7, 13.4, 1], [2, 13.4], [2, 0]], { y: -19.4, z, n });
    g.is('red', () => g.spin([[-11, 10.8], [-11, 12.2, .3], [-9.6, 12.2, .3]], { y: -19.4, z, n }));
    g.is('poly', () => { const c = [[-20, 0], [-20, 9.6, .6], [-19.4, 11.4, 1], [-18.4, 12, .4], [-11.4, 12, .4], [-11.4, 0]]; g.lathe(c, { y: -19.4, z, n }); g.near(() => { for (let i = 0; i < 30; i++) g.round(-19.4, z, i / 30 * 2 * PI, () => g.box(-18.2, -11.8, -20, -18.8, z + 11.7, z + 12.7, .3, 'z-')); g.is('soot', () => g.box(-20.06, -19.9, -26, -13, z - 1.1, z + 1.1, 0, 'x+')); }); });
    g.spin([[64, 13.2], [71, 13.2, .8], [71.6, 11.6, .4], [73.6, 11.6]], { y: -19.4, z, n });
    g.move(0, -19.4, z, () => {
      if (g.far) g.lathe([[73, 0], [73, 13.4], [95, 13.4], [97, 12], [97, 0]], { n: 8 });
      else { g.plate(knurled(13.6, 13, 1), 73.4, 92, { ax: 'x', b: 1, nohi: true }); g.spin([[91.6, 12.4], [94, 12.4, 1.4], [97, 11.2, .6], [97, 9.4, .4], [90, 8.8]], { n }); }
      g.is('glass', () => g.spin([[89.6, 9.2], [91, 5], [91.5, 0]], { n: g.far ? 7 : 18, in: 0 }));
      g.near(() => g.is('soot', () => g.spin([[94, 9.3], [89.4, 9]], { n, in: 0 })));
    });
    /* the right boss, with the two lasers' windows in it, one a little above the other */
    const boss = rect(4.6, 4.6, 31.4, 25.6, 10), H = [[12, 17.6], [23.6, 12.4]];
    g.plate(boss, 64, 79, { ax: 'x', b: 1.6, holes: g.far ? [] : H.map(([y, h]) => circle(y, h, 3.3)) });
    for (const [y, h] of H) { g.near(() => g.spin([[78.9, 4.6], [79.8, 4.5, .3], [79.8, 3.5, .3], [78.4, 3.3]], { y, z: h, n: 16 })); g.is('glass', () => g.spin([[g.far ? 79.1 : 74, 3.3], [g.far ? 79.1 : 74, 0]], { y, z: h, n: g.far ? 6 : 14, in: 0 })); }

    /* on its back: the button, the two adjusters, the third on its left, the knob and its blue stop, the labels */
    g.near(() => {
      g.lathe([[26.6, 0], [26.6, 11.4], [28.5, 11.2, .6], [28.5, 9.4, .4], [27.8, 9], [27.8, 0]].map((p) => p), { ax: 'z', y: 20, z: 0, n: 30 });
      g.is('tanDark', () => g.lathe([[27.6, 0], [27.6, 8.9], [28.7, 7.8, .9], [28.2, 5, 1], [28.2, 0]], { ax: 'z', y: 20, z: 0, n: 26 }));
      for (const y of [19, -19]) { g.is('straw', () => g.spin([[26.4, 6.4], [28.2, 6.2, .5], [28.2, 4.2, .3], [27.2, 4]], { ax: 'z', y: 37, z: y, n: 22 })); g.is('poly', () => screw(g, [37, y, 27], [0, 0, 1], 3.9, 1.1, { slot: true })); }
      g.is('straw', () => g.spin([[-32.6, 6], [-34, 5.8, .4], [-34, 4, .3], [-33.2, 3.8]], { ax: 'y', y: 37, z: 12, n: 20 })); g.is('poly', () => screw(g, [37, -32.8, 12], [0, -1, 0], 3.7, 1.1, { slot: true }));
      g.lathe([[26, 0], [26, 9.8], [28.1, 9.6, .5], [28.1, 8.6, .3], [27.2, 8.4], [27.2, 0]], { ax: 'z', y: 1, z: 13, n: 24 });
      g.lathe([[27, 0], [27, 7.4], [33, 6.6, 1.2], [33, 0]], { ax: 'z', y: 1, z: 13, n: 22 });
      g.turn([1, 13, 0], [0, 0, 1], .7, () => { g.plate(rect(-6.8, 10.6, 9.6, 15.4, 1.6), 29, 34.2, { ax: 'z', b: .8 }); g.is('white', () => g.box(6.4, 9, 12.6, 13.4, 34.18, 34.26, 0, 'z-')); });
      g.is('blue', () => screw(g, [13.4, 20.6, 26.4], [0, 0, 1], 2.6, 1.6));
      g.is('soot', () => g.box(44.9, 55, -10, 10, 27.3, 27.52, .1, 'z-')); text(g, 'DANGER', [46.4, 0, 27.54], [0, 0, 1], [1, 0, 0], 3, { al: .5, mat: 'yellow' }); text(g, 'LASER', [51, 0, 27.54], [0, 0, 1], [1, 0, 0], 2.4, { al: .5, mat: 'yellow' });
      g.is('gold', () => g.box(-4, 9, -24, -7, 27.3, 27.5, .1, 'z-')); for (const [q, t] of [[6.2, 'MFR 08107'], [2.8, 'P/N 100'], [-.6, 'S/N 151']]         ) text(g, t, [q, -23, 27.52], [0, 0, 1], [1, 0, 0], 1.7, { mat: 'soot' });
      /* a cap for the lasers' windows, on its strap, pushed back along the side */
      g.is('tanDark', () => {
        g.frame([57, 33.2, 13], [0, 1, 0], [0, 0, 1], () => g.lathe([[0, 0], [0, 10.6, .8], [3.6, 10.6, 1], [3.6, 7.6, .4], [2.6, 7, .4], [2.6, 0]], { n: 24, in: 0 }));
        g.wire([[57, 34.6, 20], [55, 34, 25.6], [53, 27.4, 28.6], [50, 21, 28.2]], rect(-.6, -3, .6, 3, .4), { r: 5, up: [1, 0, 0] });
        g.lathe([[27.2, 0], [27.2, 4.6, .4], [29.4, 4.4, .8], [29.4, 0]], { ax: 'z', y: 50, z: 20, n: 16 });
      });
    });
  }

  /* ---- THE WEAPON LIGHT -------------------------------------------------------------------------------------------------
     An aluminium tube, its bezel wide enough for the reflector and fluted to shed the lamp's heat, a rubber button in the end
     cap where the fingertips are. It stands on a foot off the rail. */
  function scout(g     ) {
    const n = g.far ? 8 : 32, z = 18, a = -13;
    g.is('anod'); grab(g, -12, 12, { w: 13.4, knob: 6.6, sd: 1 });
    g.plate([[-8, 4], [8, 4], [6.4, 9, 2], [6.4, 13], [-6.4, 13], [-6.4, 9, 2]], -11, 12, { ax: 'x', b: .8 }); g.near(() => g.is('park', () => { for (const x of [-5, 6]) g.both(() => screw(g, [x, 6.4, 10.6], [0, 1, 0], 1.7, .5)); }));
    g.move(0, 0, z, () => {
      g.is('rubber', () => g.lathe([[a, 0], [a, 5.4, 1.4], [a + 2.4, 7.4, .6], [a + 4, 7.4], [a + 4, 0]], { n: g.far ? 7 : 20 }));
      g.spin([[a + 2, 7.2], [a + 1.4, 8, .3], [a + 1.4, 10.2, .8], [a + 3.6, 11, .3], [a + 21, 11, .3], [a + 21.6, 10.3, .2], [a + 22.6, 10.3, .2], [a + 23.2, 11, .3], [a + 62, 11, .3], [a + 63, 10, .4], [a + 64.4, 10, .4], [a + 65.2, 11.4, .4], [a + 67, 11.4, .4], [a + 67.8, 10, .4], [a + 69.2, 10, .4], [a + 70, 11.8, .4],
        [a + 72, 12, .4], [a + 72.8, 10.4, .4], [a + 74.2, 10.4, .4], [a + 75, 12.4, .4], [a + 84, 14.3, 3], [a + 116, 14.3, .6], [a + 118, 13.7, .4], [a + 118, 12.2, .3], [a + 114, 11.8]], { n });
      /* the end cap's grip and the flats that stop it rolling */
      S.grips(g, a + 4.6, a + 19, 10.9, 0, 24, .7); g.near(() => { for (let i = 0; i < 8; i++) g.round(0, 0, i * PI / 4, () => { g.box(a + 28, a + 58, -2.6, 2.6, 10.4, 11.7, .5, 'z-'); }); for (let i = 0; i < 6; i++) g.round(0, 0, i * PI / 3 + .5, () => g.box(a + 92, a + 108, -4, 4, 13.6, 14.8, .5, 'z-')); });
      /* the reflector, the lamp in the bottom of it, and the glass over them */
      g.is('nickel', () => g.spin([[a + 113, 11.8], [a + 108, 10], [a + 102, 6.4], [a + 100, 3]], { n: g.far ? 8 : 26, in: .55 })); g.is('yellow', () => g.spin([[a + 100.4, 3.1], [a + 100.4, 0]], { n: 10, in: 0 }));
      g.near(() => { text(g, 'SCOUT', [a + 27, -11.04, 1.4], [0, -1, 0], [0, 0, 1], 3); });
    });
  }

  /* ---- THE FORE-GRIP -----------------------------------------------------------------------------------------------------
     Moulded, a clenched hand round, ringed so that a wet glove holds; a spare battery goes in the bottom of it. */
  function foregrip(g     ) {
    const n = g.far ? 8 : 30, P        = [[7, 0], [7, 14.4, 2], [14, 15.2, 1.6]];
    g.is('poly'); grab(g, -13, 13, { w: 13.2, knob: 6.4, sd: 1 }); g.plate(rect(-13.4, -11.4, 13.4, 11.4, 4), 4, 9, { ax: 'z', b: .8 });
    if (!g.far) for (let i = 0; i < 11; i++) { const z = 17 + i * 6.1, r = 15.4 + .5 * sin(i / 10 * PI); P.push([z, r, .3], [z + .7, r - 1.1, .4], [z + 2, r - 1.1, .4], [z + 2.7, r, .5]); }
    P.push([85, 15.4, .4], [86, 14.6, .3], [87.4, 14.6, .3], [88.4, 16.4, .5], [97, 16.4, 1.6], [98.6, 14.4, .8], [98.6, 0]);
    g.lathe(P, { ax: 'z', y: 0, z: 0, n });
    g.near(() => { g.is('smooth', () => { for (let i = 0; i < 24; i++) g.turn([0, 0, 0], [0, 0, 1], i / 24 * 2 * PI, () => g.box(15.9, 16.9, -.7, .7, 89.6, 95.6, .3, 'x-')); }); g.is('soot', () => g.box(-8, 8, -1.2, 1.2, 98.5, 98.66, 0, 'z-')); });
  }

  /* ---- a short length of rail to clamp to where the gun has none, and a band round the barrel with one on it ---- */
  function railbit(g     ) {
    g.is('anod', () => { rail(g, -23, 23, 0, { low: -6 }); g.plate(rect(-23, -9.4, 23, 9.4, 2), -7.6, -4.6, { ax: 'z', b: .5 }); });
    g.near(() => g.is('soot', () => { for (const x of [-15, 15]) g.spin([[.02, 3], [-2.4, 2.8], [-2.4, 0]], { ax: 'z', y: x, z: 0, n: 14, in: 0 }); }));
  }
  function band(g     , s     ) {
    const R = s.R || 8.65, z = -(s.D || 18);
    g.is('park', () => { g.spin([[-11, R + .1], [-11, R + 4.6, .7], [11, R + 4.6, .7], [11, R + .1]], { z, n: g.far ? 10 : 30 }); rail(g, -13, 13, 0, { low: z + R + 1 }); for (const x of [-6, 6]) { g.both(() => g.box(x - 3.4, x + 3.4, R + 2, R + 8.4, z - 4, z + 4, .8, 'y-')); g.near(() => g.both(() => screw(g, [x, R + 5.6, z + 4], [0, 0, 1], 2, .7))); } });
  }

  /* ---- THE TORCH ---------------------------------------------------------------------------------------------------------
     A policeman's aluminium one: knurled, a wider head. Its axis lies along x with its tail at nought. */
  const TORCH = { L: 132, r: 12.7, head: 15.9, from: 100 };
  function lamp(g     , more = 0) {
    const n = g.far ? 8 : 32, m = more;
    g.is('rubber', () => g.lathe([[0, 0], [0, 5, 1.2], [2, 6.8, .5], [4, 6.8], [4, 0]], { n: g.far ? 6 : 18 }));
    g.is('anod', () => {
      g.spin([[2, 6.6], [1, 8, .4], [1, 11.6, 1], [3, 12.6, .3], [27, 12.6, .3], [27.6, 11.7, .2], [28.8, 11.7, .2], [29.4, 12.7, .3], [m + 92, 12.7, .3], [m + 93, 12, .3], [m + 95, 12, .3], [m + 100, 15.9, 3], [m + 129, 15.9, .8], [m + 132, 14.8, .6], [m + 132, 13.4, .3], [m + 127, 13]], { n });
      S.grips(g, 5, 25, 12.4, 0, 28, .8); g.near(() => { for (let k = 0; k < 22 + m / 2.3; k++) for (const w of [1, -1]) g.move(36 + k * 2.3, 0, 0, () => g.round(0, 0, k * .37 * w, () => { for (let i = 0; i < 6; i++) g.round(0, 0, i * PI / 3, () => g.box(0, 1.1, -2.4, 2.4, 12.3, 12.95, .2, 'z-')); })); });
    });
    g.is('nickel', () => g.spin([[m + 126.4, 13], [m + 120, 10.6], [m + 113, 6], [m + 111, 2.6]], { n: g.far ? 8 : 26, in: .55 })); g.is('yellow', () => g.spin([[m + 111.4, 2.7], [m + 111.4, 0]], { n: 8, in: 0 }));
  }
  /* the torch by itself, and the torch taped to a gun, made in that gun's own frame. s.tape: what `lay` found (axis: where the
     torch's tail is; bands: each turn's place and outline) */
  function torch(g     ) { lamp(g); }
  function taped(g     , s     ) {
    const T = s.tape; g.move(T.axis[0], T.axis[1], T.axis[2], () => lamp(g, T.more));
    /* several turns, none quite over the last, the end torn off square and pressed down */
    T.bands.forEach((b     , k        ) => g.is('tape', () => {
      const R = b.ring, wide = b.w / 2, lay = (d        , x0        , x1        ) => { const L = K.inset(K.outline(R.map((p          ) => [p[0], p[1], -1]), g.tol, K.BREAK[g.far]), -d); g.skin({ ...L, ends: undefined }, x0, x1, .5, [], { b0: .1, b1: .1, c: .1 }); };
      lay(.55, b.x - wide, b.x + wide); g.near(() => { lay(.85, b.x - wide + 2.2, b.x + wide - 1.1); lay(1.15, b.x - wide + (k & 1 ? .8 : 4.4), b.x + wide - (k & 1 ? 4.8 : 1.6)); });
    }));
  }

  /* LAID AGAINST THE GUN. m: the gun's own coarse model (gun-mesh.ts finish: metres, z up from the sight line). t: x, where the
     torch's tail goes; a, which side it is brought in from (0 the top, to the right); bands, where the tape goes, and w, how wide
     (clear of the cocking handle's whole travel, or it could not be cocked); more, a longer torch where those are far apart. At stations
     along the torch the gun is cut across, which leaves a line for each triangle; a circle of the torch's radius r slid in along
     its side touches a point s to one side of its path and w along it when its middle is at

         c = w + sqrt(r2 - s2)

     and the largest c anywhere is where it stops. */
  function lay(m     , t     , sightH        )      {
    const F = new Float32Array(m.buf), I = m.idx, h = sightH * 1000, still = (tag        ) => !tag || tag === 'post' || tag === 'leaf', d = [sin(t.a), cos(t.a)], e = [cos(t.a), -sin(t.a)];
    const cut = (x        , f                                    ) => {
      for (const q of m.parts) if (q.n && still(q.tag) && q.lo[0] * 1000 < x && q.hi[0] * 1000 > x) for (let i = q.from; i < q.from + q.n; i += 3) {
        const P             = []; for (let k = 0; k < 3; k++) {
          const a = I[i + k] * 5, b = I[i + (k + 1) % 3] * 5, xa = F[a] * 1000 - x, xb = F[b] * 1000 - x; if ((xa > 0) === (xb > 0)) continue;
          const u = xa / (xa - xb); P.push([(F[a + 1] + (F[b + 1] - F[a + 1]) * u) * 1000, (F[a + 2] + (F[b + 2] - F[a + 2]) * u) * 1000 + h]);
        }
        if (P.length === 2) f(P[0], P[1]);
      }
    };
    /* its path starts from the middle of what it is laid against: the bore's line, or beside it */
    const o = t.o || [0, 0]; let c = -1e9;
    const more = t.more || 0;
    for (let x = 2; x < TORCH.L + more; x += 5) { const r = (x > TORCH.from + more - 6 ? TORCH.head : TORCH.r) + .15; cut(t.x + x, (p, q) => {
      for (let k = 0; k <= 4; k++) { const y = p[0] + (q[0] - p[0]) * k / 4 - o[0], z = p[1] + (q[1] - p[1]) * k / 4 - o[1], s = y * e[0] + z * e[1]; if (Math.abs(s) < r) c = max(c, y * d[0] + z * d[1] + Math.sqrt(r * r - s * s)); }
    }); }
    if (c < 0) return null;
    const axis = [t.x, o[0] + d[0] * c, o[1] + d[1] * c];
    const bands = t.bands.map((x        ) => {
      const P             = [], w = t.w || 24; for (const dx of [-w / 2, 0, w / 2]) cut(x + dx, (p, q) => { P.push(p, q); });
      const r = TORCH.r, C             = []; for (let i = 0; i < 28; i++) C.push([axis[1] + r * sin(i / 28 * 2 * PI), axis[2] + r * cos(i / 28 * 2 * PI)]);
      const near = (Q            ) => hull(Q.map((p) => [Math.round(p[0] * 50) / 50, Math.round(p[1] * 50) / 50]));
      return { x, w, ring: t.press == null ? near(P.concat(C)) : both(near(P), near(P.filter((p) => p[1] > t.press).concat(C)), [o[0], (t.press + P.reduce((a, p) => max(a, p[1]), -1e9)) / 2]) };
    });
    return { axis, bands, more };
  }
  /* WHERE HIS FINGERS LIE OVER IT (tapeAt.press: how high up the side they reach, mm) the tape cannot hang across from the torch to
     the bottom of the guard: they press it in. So it is two threads in one: round the gun alone, and round the torch and what of
     the gun is above his fingers; whichever stands further out, looked at from a point inside both */
  function both(A            , B            , o          )             {
    const out = (L            , c        , s        ) => { let far = 0; for (let i = 0; i < L.length; i++) {
      const p = L[i], q = L[(i + 1) % L.length], a = (p[0] - o[0]) * c + (p[1] - o[1]) * s, b = (q[0] - o[0]) * c + (q[1] - o[1]) * s, e = (p[1] - o[1]) * c - (p[0] - o[0]) * s, h = (q[1] - o[1]) * c - (q[0] - o[0]) * s;
      if ((e > 0) !== (h > 0)) far = max(far, a + (b - a) * e / (e - h)); } return far; };
    const W           = []; for (const L of [A, B]) for (const p of L) W.push(Math.atan2(p[1] - o[1], p[0] - o[0])); for (let i = 0; i < 120; i++) W.push((i / 60 - 1) * PI); W.sort((a, b) => a - b);
    const P             = []; for (const w of W) { const c = cos(w), s = sin(w), r = max(out(A, c, s), out(B, c, s)), p = [o[0] + r * c, o[1] + r * s], q = P[P.length - 1]; if (!q || hypot(p[0] - q[0], p[1] - q[1]) > .8) P.push(p); }
    /* a point on the straight between its neighbours is dropped */
    return P.filter((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / (hypot(b[0] - a[0], b[1] - a[1]) || 1) > .02; });
  }
  /* the thread pulled tight: the points in order from the left, the lower side and then the upper, each point dropped that a
     straight line past it would leave inside */
  function hull(P            )             {
    P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o          , a          , b          ) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const side = (Q            ) => { const L             = []; for (const p of Q) { while (L.length > 1 && cr(L[L.length - 2], L[L.length - 1], p) <= 1e-6) L.pop(); L.push(p); } L.pop(); return L; };
    const L = side(P).concat(side(P.slice().reverse()));
    /* corners closer than a millimetre are one */
    return L.filter((p, i) => { const q = L[(i + L.length - 1) % L.length]; return hypot(p[0] - q[0], p[1] - q[1]) > .8; });
  }

  /* ---- THE BIPOD of a rifle that was sold without one: it hangs on the sling's stud ---- */
  function podded(g     ) { harris(g, 0, 0); g.is('park', () => g.lathe([[-16, 0], [-16, 3], [4, 3], [4, 0]], { ax: 'z', y: 0, z: 0, n: g.far ? 6 : 12 })); }

  /* the rows, for pov-weapons.ts (order, mesh) and the thread that makes them. One taped to a gun has a row for each gun:
     `kit:torch@ak74`. `flat`: how it lies on a bench, turned about its own length so that it rests on its side (rad), and how
     high that is (mm) */
  const ROWS      = {
    'kit:laser': { make: 'peq', sightH: 0, flat: [0, 7.4] }, 'kit:light': { make: 'scout', sightH: 0, flat: [0, 7.4] }, 'kit:grip': { make: 'foregrip', sightH: 0, flat: [PI / 2, 16.6] },
    'kit:torch': { make: 'torch', sightH: 0, flat: [0, 16] }, 'kit:bipod': { make: 'podded', sightH: 0, flat: [PI / 2, 35.4] },
    'kit:rail': { make: 'railbit', sightH: 0 }, 'kit:band': { make: 'band', sightH: 0, R: 8.65, D: 18 },
  };
  /* a seat's frame (metres), from the gun's: rolled about the bore by `roll`, 0 the top and on to the right */
  const SEAT = { O: [0, 0, 0], F: [0, 0, 0], R: [0, 0, 0], U: [0, 0, 0] };
  function seated(fr     , at          , roll        , out      = SEAT)      {
    const c = cos(roll), s = sin(roll);
    for (let i = 0; i < 3; i++) { out.O[i] = fr.O[i] + fr.F[i] * at[0] + fr.R[i] * at[1] + fr.U[i] * at[2]; out.F[i] = fr.F[i]; out.U[i] = fr.U[i] * c + fr.R[i] * s; out.R[i] = fr.R[i] * c - fr.U[i] * s; }
    return out;
  }

  root.CinderGunKit = { peq, scout, foregrip, railbit, band, torch, taped, podded, lay, hull, seated, ROWS, TORCH, slot };
})(typeof globalThis !== 'undefined' ? globalThis : this);
