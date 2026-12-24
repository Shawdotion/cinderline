/* GENERATED from src/lamp-shapes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* lamp-shapes.ts (By their own light 7.422): the lamps that are no part of a gun: the old army torch with its head at a right angle, a
   lamp worn on the head, a spotlight turned by hand, a searchlight on its yoke, an aircraft's lamp in its cradle, a carbon arc a
   yard across. Browser and node; made of gun-shapes.ts like the guns, in millimetres, drawn by the same renderer (gl-guns.ts).

   THE MIRROR IS THE BEAM'S OWN. A lamp's beam is worked out from its mirror (beams.ts: the glowing spot's size over how far each
   ring of the mirror stands from it), and the mirror drawn here is that one: the paraboloid x = r2 / 4 f of the same radius R and
   focal length f, handed over with the order (pov-weapons.ts kitRow), its lamp standing where the light comes from. So a deep dish
   and a shallow one differ in the hand as they do on the wall.

   THE FRAME of each: x the way it shines, y to the right, z up. Nought is the middle of its glass; `ROWS.hang` says where it is
   taken hold of (a clip, a strap, a pintle), for whoever hangs it on something.

   Sizes: the angle-head torch 203 mm tall, 41 across its two cells (as published for the American one); the rest EST, off
   photographs. */
(function (root     ) {
  'use strict';
  const K = root.CinderGunShapes, G = root.CinderGunParts, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const { rect, circle } = K, { screw, text } = G;

  /* A MIRROR with its lamp at the focus, its rim at x, looking along x. o: hole (mm, the radius of the hole in its bottom), lamp
     ('bulb', 'led', 'arc'), red (a red glass let down over it) */
  function dish(g     , x        , R        , f        , o      = {})         {
    const n = g.far ? 12 : 40, m = g.far ? 3 : 10, hole = o.hole || R * .14, at = (r        ) => r * r / (4 * f), D = at(R), P             = [];
    for (let i = 0; i <= m; i++) { const r = R - (R - hole) * i / m; P.push([x - D + at(r), r]); }
    g.is('nickel', () => g.spin(P, { n, in: .5 }));
    g.is('soot', () => g.spin([[x - D + at(hole), hole], [x - D + at(hole) - 1.5, 0]], { n: g.far ? 6 : 16, in: 0 }));
    const F = x - D + f;
    if (o.lamp === 'led') g.is('yellow', () => g.box(F - .6, F, -1.6, 1.6, -1.6, 1.6, .2));
    else if (o.lamp === 'arc') {
      /* two sticks of carbon end to end along the mirror's line, a finger's breadth apart, the front one's holder on its three arms */
      g.is('soot', () => { g.rod(F + 9, x - 12, 8); g.rod(x - D + 4, F - 5, 11); });
      g.is('steel', () => { g.lathe([[x - 26, 8], [x - 26, 24, 3], [x - 8, 24, 3], [x - 8, 0]], { n: 16 }); for (let i = 0; i < 3; i++) g.round(0, 0, i * 2 * PI / 3 + PI, () => g.box(x - 20, x - 14, -4, 4, 20, R, 1)); });
    } else {
      const b = Math.max(1.6, Math.min(9, f * .3));
      g.is('white', () => g.lathe([[F - b * 1.5, 0], [F - b * 1.5, b * .7, .2], [F - b * .6, b, b * .4], [F + b * .7, b * .8, b * .5], [F + b * 1.1, 0]], { n: g.far ? 6 : 14, in: .7 }));
      g.is('brass', () => g.lathe([[x - D - 1, 0], [x - D - 1, b * .75], [F - b * 1.4, b * .75], [F - b * 1.4, 0]], { n: g.far ? 6 : 12, in: .5 }));
    }
    if (o.red) g.is('red', () => g.spin([[x - 1.6, R], [x - 1, 0]], { n, in: 0 }));
    return D;
  }
  /* a ring of ribs for the fingers, round x from x0 to x1 at radius r */
  const ribs = (g     , x0        , x1        , r        , k        , w        , h = 1) => g.near(() => { for (let i = 0; i < k; i++) g.round(0, 0, i / k * 2 * PI, () => g.box(x0, x1, -w / 2, w / 2, r - .6, r + h, .3, 'z-')); });
  /* round z, for an upright body */
  const stand = (g     , L       , x        , n        , o      = {}) => g.lathe(L, { ax: 'z', y: x, z: 0, n, ...o });

  /* ---- THE ANGLE-HEAD TORCH ------------------------------------------------------------------------------------------------
     Two fat cells one on the other in a plastic body, and the head on top looks out sideways: so it stands on a table, or hangs by
     its clip from a man's webbing, and lights what is in front of him with nobody holding it. The ring unscrews, and under it, or
     in the spare place in the tail, go the filters: the red one leaves him his eyes. */
  function angle(g     , s     ) {
    const n = g.far ? 10 : 34, X = -42, R = s.R || 21, f = s.f || 6, body = s.tan ? 'tan' : 'od';
    g.is(body);
    /* the body, its tail cap screwed on below, a seam between */
    stand(g, [[-172, 0], [-172, 15, 3], [-169, 20.4, 3], [-151, 20.4, .6], [-150.4, 19.4, .2], [-149, 19.4, .2], [-148.4, 20.6, .4], [-34, 20.6, .5], [-20, 20.2, 6], [-12, 18], [-12, 0]], X, n);
    /* the tail's grip, and flats down the sides that keep it from rolling */
    g.near(() => { for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI; g.turn([X, 0, 0], [0, 0, 1], a, () => g.box(X + 19.6, X + 21.4, -1.1, 1.1, -166, -153, .3, 'x-')); }
      for (const a of [PI / 2, -PI / 2]) g.turn([X, 0, 0], [0, 0, 1], a, () => { g.box(X + 18, X + 21.6, -6.5, 6.5, -138, -92, 1.4, 'x-'); }); });
    /* the head: a barrel across the top of the body, rounded behind, the ring in front */
    g.lathe([[X - 23, 0], [X - 23, 13, 5], [X - 17, 22, 6], [X - 6, 24.6, 4], [-22, 24.8, .5], [-21.4, 23.8, .2], [-20, 23.8, .2]], { n });
    g.spin([[-20, 24], [-19.6, 27.4, .8], [-2, 27.4, 1.2], [1.6, 25.6, .8], [1.6, R + 1.6, .4], [-1.4, R + .6]], { n });
    ribs(g, -18, -4, 27.3, 30, 2.6, .8);
    dish(g, -1.4, R, f, { hole: s.in, red: s.red });
    /* the switch on his thumb's side: a slide between two walls, so that it is not knocked on in a pack; a button before it for the
       light in dots and dashes */
    const side = (z        , h        , w        , d0        , d1        , b        ) => g.box(X - w / 2, X + w / 2, -d1, -d0, z, z + h, b, 'y+');
    side(-66, 40, 16, 17, 22, 1.4);
    g.near(() => { for (const e of [-6.6, 6.6]) g.move(e, 0, 0, () => side(-66, 40, 2.6, 20, 25.4, .8)); });
    g.is('odDark', () => { side(-50, 12, 8.4, 20, 26, 1); g.near(() => { for (let i = 0; i < 4; i++) g.move(0, 0, i * 2.6, () => side(-49, 1.1, 8, 25.6, 26.6, .3)); }); });
    g.is('red', () => g.frame([X, -22, -33], [0, -1, 0], [0, 0, 1], () => g.lathe([[0, 0], [0, 3.6], [2.6, 3.4, .8], [2.6, 0]], { n: g.far ? 6 : 14 })));
    /* its clip behind: a tongue of sprung steel, bent in at the foot */
    g.is('park', () => { g.box(X - 24.6, X - 20, -8, 8, -44, -26, .6, 'x+'); g.box(X - 26, X - 24.4, -7.5, 7.5, -112, -26, .5); g.box(X - 25, X - 21.4, -7.5, 7.5, -114, -110, .8); });
    g.near(() => {
      g.is('steel', () => { for (const z of [-31, -39]) screw(g, [X - 26, 0, z], [-1, 0, 0], 2.4, .7, { slot: true }); });
      /* the ring in its tail to hang it by */
      g.is('steel', () => g.wire(Array.from({ length: 13 }, (_, i) => [X + 9 * sin(i / 12 * 2 * PI), 0, -180 - 9 * cos(i / 12 * 2 * PI) + 1]), circle(0, 0, 1), { r: 0 }));
      /* what is moulded into it */
      text(g, 'US', [X + 20.7, 0, -88], [1, 0, 0], [0, 0, 1], 9, { al: .5, mat: 'odDark' });
      text(g, 'MX-991/U', [X + 20.7, 0, -96], [1, 0, 0], [0, 0, 1], 3.2, { al: .5, mat: 'odDark' });
    });
  }

  /* ---- THE HEADLAMP --------------------------------------------------------------------------------------------------------
     A lamp and its cells on an elastic strap: it looks where he looks and leaves him both hands. A second, red lamp beside the white
     one for the map and the wound. Nought is its glass; its back is `hang` behind that. */
  function head(g     , s     ) {
    const R = s.R || 10, f = s.f || 4;
    /* the plate its strap goes through, curved to his brow, and the hinge that lets the lamp look down */
    g.is('smooth', () => { g.plate(rect(-34, -17, 34, 15, 6), -33, -29, { ax: 'x', b: 1 }); g.near(() => g.both(() => g.box(-33.6, -27, 25, 32, -13, 11, 1))); g.both(() => g.box(-30, -20, 14, 19, -20, -12, 1.4)); });
    g.is('park', () => g.near(() => g.frame([-24, 0, -17], [0, 1, 0], [0, 0, 1], () => g.lathe([[-19.6, 0], [-19.6, 2.4, .4], [19.6, 2.4, .4], [19.6, 0]], { n: 10 }))));
    /* the lamp's box, its front face let in round the two glasses */
    const box = rect(-29, -16.5, 29, 16.5, 10), eye = -8, H = g.far ? [] : [circle(eye, 0, R + .8), circle(17, 0, 5)];
    const D = R * R / (4 * f);
    g.is(s.tan ? 'fdePoly' : 'smooth', () => { g.plate(box, -26, -D - 3, { ax: 'x', b: 2.4 }); g.plate(box, -D - 3, -2, { ax: 'x', b: 1.2, holes: H }); });
    g.is('smooth', () => g.plate(rect(-26.4, -14, 26.4, 14, 8), -2.4, 0, { ax: 'x', b: .8, holes: H }));
    if (g.far) g.is(s.red ? 'red' : 'nickel', () => g.spin([[.4, R], [.4, 0]], { y: eye, n: 8, in: 0 }));
    else g.move(0, eye, 0, () => dish(g, -.6, R, f, { hole: 2.6, lamp: 'led', red: s.red }));
    g.near(() => {
      g.move(0, 17, 0, () => { g.is('red', () => g.spin([[-.8, 4.8], [-2.4, 0]], { n: 16, in: 0 })); });
      /* fins that shed the lamp's heat, and the button on top, big enough for a glove */
      g.is('alu', () => { for (let i = 0; i < 5; i++) g.box(-23 + i * 3.6, -21.4 + i * 3.6, -20, 20, 15.8, 17.6, .2); });
      g.is('rubber', () => g.frame([-13, 14, 16.4], [0, 0, 1], [1, 0, 0], () => g.lathe([[0, 0], [0, 6.4], [2.4, 5.8, 1.2], [2.4, 0]], { n: 20 })));
    });
  }

  /* ---- THE YOKE a lamp is turned in: two arms from its trunnions to a foot below. w: how far out its arms stand, h: down to the foot */
  function yoke(g     , x        , w        , h        , t        , o      = {}) {
    g.is(o.mat || 'park', () => {
      g.both(() => { g.box(x - t * 1.6, x + t * 1.6, w, w + t, -h + t * 1.2, t * 2, t * .35); g.frame([x, w - t * .8, 0], [0, 1, 0], [0, 0, 1], () => g.lathe([[0, 0], [0, t * 1.5, .4], [t * 2.6, t * 1.5, .5], [t * 2.6, 0]], { n: g.far ? 7 : 18 })); });
      g.box(x - t * 1.6, x + t * 1.6, -w - t, w + t, -h, -h + t * 1.3, t * .35);
      stand(g, [[-h - t * (o.foot || 3), 0], [-h - t * (o.foot || 3), t * 2.2, .6], [-h, t * 2.2, .4], [-h, 0]], x, g.far ? 8 : 22);
    });
    /* the wing nuts that hold it where it is put */
    g.near(() => g.is('steel', () => g.both(() => g.frame([x, w + t * 1.8, 0], [0, 1, 0], [0, 0, 1], () => { g.lathe([[0, 0], [0, t * .9, .3], [t, t * .9, .3], [t, 0]], { n: 12 }); g.box(t * .3, t * .9, -t * 2, t * 2, -t * .35, t * .35, t * .2); }))));
  }

  /* ---- THE SPOTLIGHT ------------------------------------------------------------------------------------------------------
     On a pintle by the gunner's hatch or a car's windscreen pillar, a handle behind it with the switch under his finger. */
  function spot(g     , s     ) {
    const R = s.R || 75, f = s.f || 26, D = R * R / (4 * f), n = g.far ? 12 : 40, back = -D - 34;
    g.is('enamel');
    g.spin([[back, 0], [back, 22, 4], [back + 12, 34, 8], [-D * .45, R * .86, 14], [-16, R + 3.4, 5], [-10, R + 5, .6], [0, R + 5, 1.4], [2.4, R + 2.6, .8], [2.4, R + .6, .4], [-3, R + .2]], { n });
    g.near(() => { g.is('steel', () => g.spin([[-10.6, R + 5.2], [-10, R + 6.4, .5], [-7.4, R + 6.4, .5], [-6.8, R + 5.2]], { n })); g.is('steel', () => { for (let i = 0; i < 4; i++) g.round(0, 0, i * PI / 2 + PI / 4, () => screw(g, [-3, 0, R + 5], [0, 0, 1], 2.6, 1)); }); });
    dish(g, -3, R, f, { hole: s.in });
    /* the handle: down behind it, a trigger before it, its lead out of the heel */
    g.is('rubber', () => g.turn([back + 14, 0, -24], [0, 1, 0], -.22, () => { g.plate([[back + 2, -30, 4], [back + 32, -30, 4], [back + 27, -118, 8], [back + 3, -118, 8]], -14, 14, { b: 5 }); g.near(() => { for (let i = 0; i < 7; i++) g.box(back + 1.4, back + 4, -10, 10, -52 - i * 8, -49 - i * 8, .6); }); }));
    g.is('red', () => g.box(back + 32, back + 38, -5, 5, -52, -36, 1.6));
    g.near(() => g.is('rubber', () => g.wire([[back + 14, 0, -116], [back + 2, 0, -136], [back + 10, 10, -165], [back + 40, 30, -178]], circle(0, 0, 3.4), { r: 12 })));
    yoke(g, -D * .5, R + 9, R + 34, 7, { foot: 5 });
  }

  /* ---- THE SPOTLIGHT ON A CAR'S PILLAR --------------------------------------------------------------------------------------
     The same lamp in a plated bowl on the end of a shaft, which goes in through the pillar to a handle by the driver's hand: he
     turns it and tips it with the window shut. */
  function pillar(g     , s     ) {
    const R = s.R || 75, f = s.f || 26, D = R * R / (4 * f), n = g.far ? 12 : 40, back = -D - 44;
    g.is('nickel');
    g.spin([[back, 0], [back + 2, 15, 8], [back + 20, 42, 22], [-D * .6, R * .88, 26], [-15, R + 2.6, 8], [-9, R + 4.4, .6], [0, R + 4.4, 1.6], [2.2, R + 2.2, .8], [2.2, R + .6, .4], [-3, R + .2]], { n });
    g.near(() => { g.is('steel', () => g.frame([-5, 0, R + 4], [0, 0, 1], [1, 0, 0], () => g.lathe([[0, 0], [0, 3.4, .4], [2.4, 3.4, .5], [2.4, 0]], { n: 12 }))); });
    dish(g, -3, R, f, { hole: s.in });
    /* the collar it tips in, and the neck of its shaft */
    g.is('park', () => stand(g, [[-R - 36, 0], [-R - 36, 11, 1.6], [-R - 12, 11, 1.4], [-R - 8, 17, 2], [-R + 12, 17, 2], [-R + 12, 0]], -D * .5, g.far ? 8 : 20));
  }

  /* ---- THE SEARCHLIGHT ----------------------------------------------------------------------------------------------------
     A drum with its mirror at the back of it and glass before it, a hood on top to let its heat out and the rain not in; on a yoke,
     turned from below or by a man behind it. s.R the glass's radius; s.deep the drum's depth, in radii. */
  function search(g     , s     ) {
    const R = s.R || 150, f = s.f || 60, u = R / 150, D = R * R / (4 * f), n = g.far ? 14 : 44, L = Math.max(D + 34 * u, R * (s.deep || 1.15)), m = s.grey ? 'alu' : 'enamel', t = 9 * Math.sqrt(u);
    g.is(m);
    g.spin([[-L - 20 * u, 0], [-L - 20 * u, R * .42, 8 * u], [-L, R * .8, 22 * u], [-L + 22 * u, R + 4 * u, 14 * u], [-12 * u, R + 4 * u, .8], [-11 * u, R + 11 * u, .8], [6 * u, R + 11 * u, 1.6], [6 * u, R + 1.5 * u, .8], [-6 * u, R]], { n });
    dish(g, -6 * u, R, f, { hole: s.in, lamp: s.arc ? 'arc' : 'bulb' });
    /* bands pressed into the drum, the clamps round its rim, the hood */
    g.near(() => { for (const x of [-L * .72, -L * .4]) g.spin([[x - 6 * u, R + 3.4 * u], [x - 3 * u, R + 7 * u, 1.6], [x + 3 * u, R + 7 * u, 1.6], [x + 6 * u, R + 3.4 * u]], { n });
      g.is('steel', () => { for (let i = 0; i < 6; i++) g.round(0, 0, (i + .5) * PI / 3, () => { g.box(-16 * u, 8 * u, -7 * u, 7 * u, R + 9 * u, R + 15 * u, 1.4); screw(g, [-4 * u, 0, R + 15 * u], [0, 0, 1], 4 * u, 2 * u); }); }); });
    g.box(-L * .78, -L * .3, -R * .42, R * .42, R * .82, R + 24 * u, 3 * u); g.box(-L * .84, -L * .24, -R * .52, R * .52, R + 31 * u, R + 36 * u, 2 * u); g.near(() => { g.is('soot', () => { for (const y of [-1, 1]) for (let i = 0; i < 4; i++) g.box(-L * .74 + i * L * .115, -L * .74 + i * L * .115 + L * .07, y * R * .42 - 1, y * R * .42 + 1, R + 6 * u, R + 18 * u, .4); }); for (const x of [-L * .74, -L * .34]) g.both(() => g.box(x - 3 * u, x + 3 * u, R * .3, R * .36, R + 20 * u, R + 33 * u, .6)); });
    /* the bar behind that a man leans on to turn it */
    if (!s.nobar) { g.is('steel', () => { g.both(() => g.wire([[-L * .6, R * .9, -R * .2], [-L - 60 * u, R * .8, -R * .3], [-L - 110 * u, R * .55, -R * .3]], circle(0, 0, 8 * u), { r: 24 * u })); }); g.is('rubber', () => g.frame([-L - 110 * u, -R * .55, -R * .3], [0, 1, 0], [0, 0, 1], () => g.lathe([[0, 0], [0, 11 * u, 2], [R * 1.1, 11 * u, 2], [R * 1.1, 0]], { n: g.far ? 7 : 16 }))); }
    yoke(g, -L * .5, R + 16 * u, R + 46 * u, t, { mat: m, foot: s.foot || 4 });
  }

  /* ---- AN AIRCRAFT'S SEARCHLIGHT ------------------------------------------------------------------------------------------
     A long drum with a fan behind it, in a cradle that hangs below a hull and turns it both ways. Nought is its glass; `hang` is up at
     the hull's skin. */
  function nose(g     , s     ) {
    const R = s.R || 140, f = s.f || 40, D = R * R / (4 * f), L = D + 170, n = g.far ? 14 : 44;
    g.is('enamel');
    g.spin([[-L, 0], [-L, R * .5, 6], [-L + 30, R * .72, 16], [-D - 20, R * .82, 20], [-D * .4, R + 5, 26], [-8, R + 6, .8], [-7, R + 11, 1], [5, R + 11, 1.6], [5, R + 1.5, .8], [-5, R]], { n });
    dish(g, -5, R, f, { hole: s.in });
    g.near(() => { g.is('soot', () => { for (let i = 0; i < 12; i++) g.round(0, 0, i * PI / 6, () => g.box(-L + 38, -D - 44, -5, 5, R * .76, R * .8, .4)); g.spin([[-L - .4, R * .4], [-L - .4, 0]], { n: 24, in: 0 }); }); g.is('steel', () => { for (let i = 0; i < 3; i++) g.round(0, 0, i * PI / 3, () => g.box(-L - 2, -L, -R * .42, R * .42, -2, 2, .4)); }); });
    /* the cradle: a hoop each side to a head above, and the round base it all turns on */
    g.is('alu', () => { g.both(() => { g.box(-L * .56 - 18, -L * .56 + 18, R + 14, R + 24, -20, R + 66, 3); }); g.box(-L * .56 - 26, -L * .56 + 26, -R - 24, R + 24, R + 58, R + 74, 4); stand(g, [[R + 74, 0], [R + 74, 58, 2], [R + 104, 58, 2], [R + 104, 92, 2], [R + 118, 92, 2], [R + 118, 0]], -L * .56, g.far ? 10 : 32); });
  }

  /* The rows, for pov-weapons.ts (order, mesh) and the thread that makes them. `lamp`: whose mirror it has (beams.ts LAMPS: its R, f
     and `in` go with the order); `hang`: where it is held or fixed, mm from the middle of its glass; `size`: its longest side, mm;
     `flat`: how it lies on the ground (turned about its own line, and how high that is), as gun-kit.ts's rows say it */
  const ROWS      = {
    'kit:angle': { make: 'angle', sightH: 0, lamp: 'angle', hang: [-67, 0, -34], size: 203, flat: [0, 27] },
    'kit:angle:red': { make: 'angle', sightH: 0, lamp: 'angle', red: 1, hang: [-67, 0, -34], size: 203, flat: [0, 27] },
    'kit:head': { make: 'head', sightH: 0, lamp: 'head', hang: [-33, 0, 0], size: 68, flat: [0, 17] },
    'kit:head:red': { make: 'head', sightH: 0, lamp: 'head', red: 1, hang: [-33, 0, 0], size: 68, flat: [0, 17] },
    'kit:spot': { make: 'spot', sightH: 0, lamp: 'spot', hang: [-27, 0, -144], size: 260, flat: [0, 144] },
    'kit:pillar': { make: 'pillar', sightH: 0, lamp: 'spot', hang: [-27, 0, -111], size: 200, flat: [0, 80] },
    'kit:post': { make: 'search', sightH: 0, lamp: 'post', deep: 1.5, nobar: 1, grey: 1, foot: 6, hang: [-56, 0, -137], size: 240, flat: [0, 137] },
    'kit:boat': { make: 'search', sightH: 0, lamp: 'boat', deep: 1.15, foot: 6, hang: [-86, 0, -250], size: 420, flat: [0, 250] },
    'kit:heli': { make: 'nose', sightH: 0, lamp: 'heli', hang: [-165, 0, 258], size: 420, flat: [0, 151] },
    'kit:arc': { make: 'search', sightH: 0, lamp: 'arc', deep: 1.05, arc: 1, foot: 3, hang: [-231, 0, -630], size: 1250, flat: [0, 630] },
  };

  root.CinderLampShapes = { angle, head, spot, pillar, search, nose, dish, ROWS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
