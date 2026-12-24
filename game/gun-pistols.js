/* GENERATED from src/gun-pistols.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-pistols.ts: the sidearms.

   A pistol is mostly one moving part. Its slide is a trough turned upside down: it carries the breech face and the port, and
   under it the barrel lies loose, held by a lug. In the hand that is what is watched: the slide goes back, the port opens over
   the magazine, the barrel's rear end drops, and the bare muzzle stands out in front. So the slide here is a trough, with the
   port cut through its wall, no floor, a block behind with the breech face on it, and a nose with a hole for the barrel and
   one for the spring's rod; the frame's front is a channel the slide's nose runs back into; and what is seen down the open
   port is what is there: the magazine's lips and the next round between them.

   The gas of a pistol goes two ways, muzzle and port. A revolver has a third, the gap between its cylinder and its barrel
   (about a tenth of a millimetre), which throws a flat sheet of fire out to both sides.

   MILLIMETRES, x forward from the rear sight's notch, y to the right, z up from the bore (gun-shapes.ts). Side views measured
   off square-on photographs of each gun, to the length its maker gives; widths from the makers' figures or EST. Some lie a
   little off the catalogue's sight radius (pistols.ts), which stays what the shooting is worked out from. */
(function (root     ) {
  'use strict';
  const K = root.CinderGunShapes, G = root.CinderGunParts, PI = Math.PI, cos = Math.cos, sin = Math.sin, min = Math.min, max = Math.max, abs = Math.abs, hypot = Math.hypot;
  const { rect, pad, curve } = K, { pin, screw, text, form, seam, blade, crown, bore, cartridge, bake, lerp, hole } = G;

  /* ---- what they share ---------------------------------------------------------------------------------------------- */
  /* an outline given down its right half only, from the bottom up */
  const both = (H            ) => H.concat(H.slice().reverse().map((p) => [-p[0], p[1], p[2], p[3]]));
  /* a round top: from a flat side at half width w, its curve starting at zc and reaching top; a level strip `flat` wide on it */
  const dome = (w        , bot        , zc        , top        , flat = 2, n = 6) => { const H             = [[w, bot, .4, 1], [w, zc, 0]]; for (let i = 1; i <= n; i++) { const a = i / n * PI / 2; H.push([flat / 2 + (w - flat / 2) * cos(a), zc + (top - zc) * sin(a), i < n ? -1 : 0]); } return both(H); };
  /* how far round an outline it is from the place nearest (y0, z0) to the place nearest (y1, z1) */
  const round = (g     , R            , a          , b          ) => { const L = g.line(R), n = L.n; let s = 0, da = 1e9, db = 1e9, sa = 0, sb = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, du = L.u[j] - L.u[i], dv = L.v[j] - L.v[i], l = hypot(du, dv); for (const q of [a, b]) { const f = max(0, min(1, ((q[0] - L.u[i]) * du + (q[1] - L.v[i]) * dv) / (l * l || 1))), d = hypot(L.u[i] + du * f - q[0], L.v[i] + dv * f - q[1]); if (q === a && d < da - 1e-6) { da = d; sa = s + l * f; } if (q === b && d < db - 1e-6) { db = d; sb = s + l * f; } } s += l; } return sb - sa; };
  /* A CUT across a flat side at y, from p to q ([x, z]) and w wide: the two slopes of the groove, and its floor if it has one
     (`flat`: how much of it), lie in the surface but look the way the real ones do, so that light picks out one of them */
  function cut(g     , p          , q          , y        , w        , flat = 0) {
    if (g.far) return;
    const s = Math.sign(y), l = hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l, h = w / 2, f = h * flat, Y = y + s * .03;
    const strip = (a        , b        , lean        , op        ) => { const v = (c          , k        ) => g.vert(c[0] - dz * k, Y, c[1] + dx * k, -dz * lean * .78, s * (lean ? .62 : 1), dx * lean * .78, 0, op); g.quad(v(p, a), v(q, a), v(q, b), v(p, b)); };
    strip(-h, -f, 1, .34); if (flat) strip(-f, f, 0, .5); strip(f, h, -1, .34);
  }
  /* A FIELD ON A GRIP: a patch lying on a form (the same A, B, W and p), from t0 to t1 down it and from u0 to u1 across
     (-1 its back edge, 1 its front) */
  function field(g     , A            , B            , W     , p        , t0        , t1        , u0        , u1        , o      = {}) {
    const a = curve(A, 3), b = curve(B, 3), n = a.length, m = A.length - 1, nt = o.nt || 10, nu = o.nu || 7, lift = o.lift || .16;
    const at = (P            , t        ) => { const h = t * (n - 1), i = min(n - 2, Math.floor(h)), f = h - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
    g.both(() => {
      const id             = [];
      for (let i = 0; i <= nt; i++) { id.push([]); const t = t0 + (t1 - t0) * i / nt, P = at(a, t), Q = at(b, t), l = hypot(Q[0] - P[0], Q[1] - P[1]) || 1, h = t * m, j = min(m - 1, Math.floor(h)), w = typeof W === 'number' ? W : W[j] + (W[j + 1] - W[j]) * (h - j), e = o.ends ? o.ends(i / nt) : 0;
        for (let k = 0; k <= nu; k++) {
          const u = u0 + e + (u1 - u0 - 2 * e) * k / nu, y = Math.pow(max(0, 1 - Math.pow(abs(u), p)), 1 / p), ny = Math.pow(y, p - 1) / w, nx = Math.sign(u) * Math.pow(abs(u), p - 1) / (l / 2), L = hypot(nx, ny) || 1, rim = i === 0 || i === nt || k === 0 || k === nu ? -.03 : lift, f = (u + 1) / 2;
          id[i].push(g.vert(P[0] + (Q[0] - P[0]) * f + rim * nx / L * (Q[0] - P[0]) / l, w * y + rim * ny / L, P[1] + (Q[1] - P[1]) * f + rim * nx / L * (Q[1] - P[1]) / l, nx / L * (Q[0] - P[0]) / l, ny / L, nx / L * (Q[1] - P[1]) / l, 0, 1));
        } }
      for (let i = 0; i < nt; i++) for (let k = 0; k < nu; k++) g.quad(id[i][k], id[i + 1][k], id[i + 1][k + 1], id[i][k + 1]);
    });
  }

  /* half the width of a form (A, B, W, p) at (x, z): where a pin through it comes out */
  function wide(A            , B            , W     , p        , x        , z        )         {
    const a = curve(A, 3), b = curve(B, 3), n = a.length, m = A.length - 1; let best = 1e9, y = 0;
    for (let i = 0; i < n; i++) { const P = a[i], Q = b[i], l = hypot(Q[0] - P[0], Q[1] - P[1]) || 1, u = ((x - P[0]) * (Q[0] - P[0]) + (z - P[1]) * (Q[1] - P[1])) / l / l, d = abs((x - P[0]) * (Q[1] - P[1]) - (z - P[1]) * (Q[0] - P[0])) / l; if (d < best && u > 0 && u < 1) { const h = i / (n - 1) * m, j = min(m - 1, Math.floor(h)), w = typeof W === 'number' ? W : W[j] + (W[j + 1] - W[j]) * (h - j); best = d; y = w * Math.pow(max(0, 1 - Math.pow(abs(2 * u - 1), p)), 1 / p); } }
    return y;
  }
  /* what joins the guard to a hollow frame: a floor under the channel (P, its first two corners the top edge) and a cheek on
     each side of it that stands up to z = up, over the channel's rounded foot */
  function root2(g     , P            , up        , w        , t        ) { g.plate(P, -w + t, w - t, { b: 0 }); g.both(() => g.plate(P.map((p, i) => i < 2 ? [p[0], up] : p), w - t - .1, w, { b: .5, lo0: true })); }

  /* THE SLIDE. o: x0, x1 its back and its nose; R(k) its outline (y, z), the same corners each time; w, top, bot; t its wall;
     br the barrel's radius, rod [z, r] the hole for the spring's rod; port [x0, x1, z of its lower edge on the right, y it
     reaches to over the top]; breech where the breech face stands; lean: how much its back slopes forward for each mm up;
     nose: [[how far back from the nose, how much narrower, lower at the top, higher at the foot]…] */
  function slide(g     , o     ) {
    const { x0, x1, w, top, bot, t, br, breech } = o, R = bake(o.R, g.far), st = (x        , L            , k = 0) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [k, 0, 1], L }), xr = x0 + max(2, (o.lean || 0) * (top - bot) * .6 + 2), nose = o.nose || [[2.4, 0, 0, 0]], xf = x1 - nose[0][0];
    /* a slide that ends half way down its barrel is open below there: its nose is an arch over the barrel, not a wall with a hole */
    const e = br + .4, arch = bot > -e, th = arch ? Math.asin(bot / e) : 0, na = g.far ? 6 : 18, over = arch ? Array.from({ length: na + 1 }, (_, i) => { const a = PI - th + (2 * th - PI) * i / na; return [e * cos(a), e * sin(a), i && i < na ? -1 : 0]; }) : [];
    const shrunk = (d          ) => R.map((p          ) => [Math.sign(p[0]) * max(0, abs(p[0]) - d[1] * (p[1] > bot + .1 || d[1] > 0 ? 1 : 0)), p[1] > 0 ? p[1] - d[2] * p[1] / top : p[1] + d[3] * p[1] / bot, p[2]]).concat(over), xw = arch ? xf - .05 : x1 - 9;
    g.on('slide', () => {
      g.is(o.mat);
      g.loft([st(x0, R, o.lean || 0), st(xr, R)], { c0: .7 });
      const wins        = [{ y: 0, z: bot, x: (xr + 6 + xw) / 2, at: K.rect(-(w - t - .4), -(xw - (xr + 6)) / 2, w - t - .4, (xw - (xr + 6)) / 2, 1), o: .4 }];
      if (o.port) { const [a, b, zl, yl] = o.port, d = round(g, R, [w, zl], [yl, top]), h = (b - a) / 2, r = o.pr || 1.6; wins.push({ y: w, z: zl, x: (a + b) / 2, at: [[0, h, r], [d, h, r], [d, -h, r], [0, -h, r]], o: .5 }); }
      g.skin(R, xr - .1, xf, t, wins, { no0: true, no1: true, in: .16 });
      if (nose.length > 1) g.loft(nose.map((d          ) => st(x1 - d[0], shrunk(d))), {});
      const last = nose.length > 1 ? nose[nose.length - 1] : nose[0], F = nose.length > 1 ? shrunk(last) : R, holes = arch ? [] : [g.circle(0, 0, e)]; if (o.rod && o.rod[0] - o.rod[1] - 1 > bot) holes.push(g.circle(0, o.rod[0], o.rod[1] + .35));
      g.nose = x1; g.plate(F, nose.length > 1 ? x1 - last[0] - 2 : xf - .1, nose.length > 1 ? x1 - last[0] : x1, { ax: 'x', lo0: true, b: nose.length > 1 ? 0 : .8, holes: g.far ? holes.slice(0, 1) : holes });
      /* the lug under its nose that the spring pushes against, running in the frame's channel */
      if (o.rod && o.rod[0] - o.rod[1] - 1 <= bot) { const z = o.rod[0], r = o.lug || 7.4, q = br + .5, n = g.far ? 4 : 10;
        /* on a gun whose slide ends half way down its barrel, hollowed for the barrel that passes over it */
        const T = bot + 2 <= -q ? [[-r, bot + 2], [r, bot + 2]] : Array.from({ length: n + 1 }, (_, i) => { const y = -r + 2 * r * i / n; return [y, -Math.sqrt(max(0, q * q - y * y)), i && i < n ? -1 : 0]; });
        g.plate([...T, [r, z + 1, 1], [r * .72, z - o.rod[1] - 2.6, 3], [-r * .72, z - o.rod[1] - 2.6, 3], [-r, z + 1, 1]], x1 - (o.lugL || 5) - (o.lugIn || .4), x1 - (o.lugIn || .4), { ax: 'x', b: .6, holes: g.far ? [] : [g.circle(0, z, o.rod[1] + .35)] }); }
      /* the breech block, and the face the case is thrust back against */
      const bw = w - t + .15, bz = o.block != null ? o.block : -5.2; g.is(o.inner || 'oiled'); g.plate([[-bw, bz, .4], [bw, bz, .4], [bw, min(top - t, lerp(o.shoulder || [[0, top - t], [bw, top - t]], bw)), .6], [bw * .72, top - t + .15, .6], [-bw * .72, top - t + .15, .6], [-bw, min(top - t, lerp(o.shoulder || [[0, top - t], [bw, top - t]], bw)), .6]], xr - 1, breech, { ax: 'x', b: .3, lo0: true });
      g.near(() => { g.is('soot', () => g.frame([breech, 0, 0], [1, 0, 0], [0, 0, 1], () => { g.spin([[.03, 5.2], [.03, 4.9]], { n: 16 }); g.spin([[.03, 1.1], [.03, 0]], { n: 8 }); })); });
    });
  }
  /* THE BARREL: a square block at its breech that fills the port and locks into it, then a plain tube to the muzzle */
  function barrel(g     , o     ) {
    const n = g.far ? 9 : 24, { breech: b, hood: h, br, rb, end } = o;
    g.tilts = true;
    g.on('barrel', () => {
      g.is(o.steel || 'steel');
      if (h) g.plate([[-h[1], -h[3], 2], [h[1], -h[3], 2], [h[1], h[2] - (h[4] || 1.6), .6], [h[1] - (h[4] || 1.6), h[2], .8], [-h[1] + (h[4] || 1.6), h[2], .8], [-h[1], h[2] - (h[4] || 1.6), .6]], b + .15, b + h[0], { ax: 'x', b: .35, holes: g.far ? [] : [g.circle(0, 0, rb + .45)], deep: .2 });
      g.is(o.tube || o.steel || 'steel'); g.spin([[b + (h ? h[0] - .5 : 0), br], [end - 4, br]], { n }); crown(g, end - 4, end, br, rb, { round: o.crown || .8 });
    });
  }
  /* THE SIGHTS. Rear: its side view (closed under the slide), half its width, half the notch, how deep, the line of sight. */
  function rear(g     , S            , hw        , nw        , d        , Z        , o      = {}) {
    g.is(o.mat || 'sheet'); g.both(() => g.plate(S, nw, hw, { b: .3 })); g.plate(S.map((p) => [p[0], min(p[1], Z - d), p[2]]), -nw - .1, nw + .1, { b: 0 });
    const x = S[0][0]; g.near(() => { if (o.dots) g.both(() => g.is(o.dots, () => g.frame([x - .02, (nw + hw) / 2 * .86 + .4, Z - d * .62], [-1, 0, 0], [0, 0, 1], () => g.rod(0, .05, 1, { n: 12 })))); if (o.u) g.is('white', () => { g.both(() => g.box(x - .05, x, nw + .1, nw + .9, Z - d - .8, Z - .3, 0, 'x+')); g.box(x - .05, x, -nw - .9, nw + .9, Z - d - .8, Z - d, 0, 'x+'); }); });
  }
  /* The front one is a part of its own (`post`), for the code that lines things up on it; it goes with what it stands on, the
     slide, a barrel or a frame (`postOn`: actions.ts place). */
  function front(g     , S            , hw        , Z        , dot         ) { g.postOn = g.making() || null; g.on('post', () => frontBlade(g, S, hw, Z, dot)); }
  function frontBlade(g     , S            , hw        , Z        , dot         ) {
    g.is('sheet'); g.plate(S, -hw, hw, { b: .2 }); if (dot) g.near(() => g.is(dot, () => { let x = 1e9; for (const p of S) if (p[1] > Z - 2.2) x = min(x, p[0]); g.frame([x - .25, 0, Z - 1.9], [-1, 0, 0], [0, 0, 1], () => g.rod(0, .1, 1, { n: 12 })); }));
  }
  /* THE FRAME'S FRONT: a channel, open above, that the slide's nose runs back into; its foot follows `low` ([x, z] going forward) */
  function channel(g     , x0        , x1        , w        , top        , low        , t        , o      = {}) {
    const c = o.c || 2, r = o.r || 2, a = t * .414, q = max(.5, r - t * .5), S = [[w, top, .3], [w, low + c, r], [w - c, low, r]], N = [[w - c - a, low + t, q], [w - t, low + c + a, q], [w - t, top, .3]], m = (L            ) => L.slice().reverse().map((p) => [-p[0], p[1], p[2]]);
    g.plate(S.concat(m(S), m(N), N), x0, x1, { ax: 'x', b: .5 });
  }
  /* THE RAILS the slide runs on, inside it: seen only as the dark in the joint between slide and frame. o as the slide's */
  const rails = (g     , o     , x0        , x1        , top         ) => g.is(o.mat === 'fde' ? 'sheet' : o.mat, () => g.both(() => g.plate([[x0, o.bot - .9], [x1, o.bot - .9], [x1, top != null ? top : o.bot + 1.6], [x0, top != null ? top : o.bot + 1.6]], o.w - o.t - 1.7, o.w - o.t - .5, { b: .1 })));
  /* THE MAGAZINE, whole, for when it drops: its lips and the round between them, the tube down through the grip, its floor.
     It lies along the front of the grip. xf: where its front edge is at z = -60; a: its rake; l, w its section; z its top;
     base: its floor's side view, bw half its width; b: the breech face. The next round lies at nz, its base a little ahead of
     the back wall, and the slide has to go back behind that to pick it up: so how far it travels comes from here (or t: 55 mm is
     the 1911's, measured; the rest EST, and none less than its magazine asks). */
  function clip(g     , s     , o     ) {
    const c = cos(o.a), k = sin(o.a), l = o.l || 33, w = o.w || 10.6, ax = (z        ) => o.xf - l / 2 / c + (z + 60) * k / c, zb = max(...o.base.map((p          ) => p[1])), nz = o.nz;
    o.x = ax(o.z); o.L = (o.z - zb) / c + 1; o.nx = o.back != null ? o.back : ax(nz) - l / 2 / c + 1.6;
    s.travel = (o.t || o.b - o.nx + 3.5) / 1000; s.magDir = [-k, 0, -c];
    /* the well it goes up into, dark, seen from below and from above when it is out */
    g.near(() => { const x0 = ax(zb) - l / 2 / c, x1 = ax(zb) + l / 2 / c; G.mouth(g, rect(x0, -w * .92, x1, w * .92, 2.4), zb + (o.lip != null ? o.lip : .6)); if (o.top != null) g.is('soot', () => g.open(.08, () => g.plate(rect(ax(o.top) - l / 2 / c, -w * .86, ax(o.top) + l / 2 / c, w * .86, 2), o.top - .3, o.top + .07, { ax: 'z', b: 0, nolo: true, nowall: true }))); });
    g.on('mag', () => {
      g.is(o.mat || 'sheet'); const sec = [[-l / 2, -w, 3], [l / 2, -w * .8, 4], [l / 2, w * .8, 4], [-l / 2, w, 3]], P = (d        ) => ({ o: [o.x - k * d, 0, o.z - c * d], u: [c, 0, -k], v: [0, 1, 0], L: sec });
      g.loft([P(3), P(o.L - 12), { o: [ax(zb - .3), 0, zb - .3], u: [1 / c, 0, 0], v: [0, 1, 0], L: sec }], { c0: .3 });
      g.both(() => g.frame([o.x, 0, o.z], [c, 0, -k], [k, 0, c], () => g.plate([[-l / 2 + 1, -4], [-l / 2 + 1, 1.4, 1], [2, 1.4, 2], [6, -4]], w * .5, w * .5 + 1.2, { b: .3 })));
      if (o.base) { g.is(o.baseMat || o.mat || 'sheet'); g.plate(o.base, -(o.bw || w), o.bw || w, { b: .8 }); }
      g.near(() => { for (let d = 30; d < o.L - 14; d += 16) g.both(() => hole(g, [o.x - k * d - 2, w * .91, o.z - c * d], [0, 1, 0], 1.4)); });
    });
    g.on('next', () => cartridge(g, o.round, o.nx, 0, o.nz));
  }
  /* a trigger guard and the opening in it, narrower than the frame it hangs under */
  const guard = (g     , out            , inn            , w        , b = 1.4) => { const q = (P            ) => curve(P.concat([P[0]]), g.far ? 1 : 3).slice(0, -1).map((p          ) => [p[0], p[1], -1]); g.plate(out.map((p) => [p[0], p[1], p[2] != null ? p[2] : 3]), -w, w, { b, round: 2, bh: b, holes: [q(inn)], deep: .7 }); };
  /* the two halves of a grip, screwed on: an outline standing out from y0 to y1, rounded over at its edge */
  const panels = (g     , P            , y0        , y1        , b        , h        , mat        ) => g.is(mat, () => g.both(() => g.plate(P, y0, y1, { b, bh: h, round: 4, lo0: true, nolo: true })));
  const flat = (g     , P            , y        , mat        ) => g.near(() => g.is(mat, () => g.both(() => g.plate(P, y - .4, y + .12, { b: .12, nolo: true }))));
  /* a hammer: its side view when it is down, half its thickness, and the pin it turns on */
  const hammer = (g     , s     , P            , w        , x        , z        , o      = {}) => { s.hammerPivot = [x / 1000, 0, z / 1000 - s.sightH]; g.on('hammer', () => { g.is(o.mat || 'sheet'); g.plate(P, -w, w, { b: .6, holes: o.holes && !g.far ? o.holes : [] }); }); };
  const rows = (n        , f                     ) => { for (let i = 0; i < n; i++) f(i); };

  /* ==== PISTOLS WITH A MOULDED FRAME ======================================================================================
     A block of steel on a handle of plastic: Glock, SIG P320 and P365, Smith and Wesson's M&P, Taurus. */
  function glock(g     , s     ) {
    const R = s.radius * 1000, e = R - 165, d = -e * .92, forty = s.cat === 'g22', Z = 14.6, n = g.far ? 8 : 20, end = 175.4 + e, br = 6.8, b = end - 114 - (e ? -.2 * 60 : 0), rb = forty ? 5.08 : 4.52, x1 = 174.6 + e, up = (z        ) => z + d;
    const O      = { x0: -10.4, x1, w: 12.75, top: 10.2, bot: -10.8, t: 3.2, R: both([[12.75, -10.8, .3, 1], [12.75, 8.2, .8, 2], [10.7, 10.2, .8, 2]]), br, rod: [-16.4, 3.1], lugL: 6, breech: b, port: [b - .6, b + 33, .6, -8.4], pr: 1.4, mat: 'sheet', nose: [[5, 0, 0, 0], [1.4, .1, .1, .1], [.5, .5, .5, .4], [0, 1.2, 1.2, 1]] }; slide(g, O); rails(g, O, 0, 110);
    barrel(g, { breech: b, hood: [31.6, 9.3, 10.1, 8.4], br, rb, end, steel: 'sheet' });
    g.on('slide', () => {
      g.near(() => { for (const y of [12.75, -12.75]) rows(7, (i) => cut(g, [1.2 + i * 5, 7.6], [1.2 + i * 5, -10.6], y, 2.7, .52)); g.is('smooth', () => g.frame([-10.4, 0, 0], [-1, 0, 0], [0, 0, 1], () => g.plate([[-9.6, -7.4, .6], [9.6, -7.4, .6], [9.6, 6.8, .6], [-9.6, 6.8, .6]], -.05, .25, { ax: 'x', b: .2 }))); g.is('oiled', () => g.plate([[b - 17, -.2, .4], [b - .8, -.2, .3], [b - .8, 3.8, .3], [b - 15, 3.8, .8]], 12.6, 13.05, { b: .25 })); cut(g, [41, -10.7], [46, -10.7], -12.75, 3, .7); text(g, forty ? '22' : e ? '19' : '17', [86 + e * .5, -12.78, -4], [0, -1, 0], [0, 0, 1], 4.4); text(g, forty ? '.40' : '9X19', [130 + e, -12.78, -3.2], [0, -1, 0], [0, 0, 1], 3); text(g, 'PATENT PEND.', [70, 12.78, -8], [0, 1, 0], [0, 0, 1], 2); });
      rear(g, [[0, 9], [0, Z, .3], [2.4, Z, .4], [5, 13.2, 1], [9, 9]], 9.6, 1.8, 3.4, Z, { u: true, mat: 'smooth' }); front(g, [[R - 3, 9], [R - 1.4, Z, .3], [R + 1.6, Z - .3, .6], [R + 4, 9]], 1.65, Z, 'white');
    });
    g.outlet('port', [b + 16, 8, 8], [-.18, .72, .67], 9, 1, 1, 1);
    /* THE FRAME: plastic, with a rail under its nose and a grip moulded to the fingers */
    const mat = 'poly'; g.is(mat); channel(g, 104 + e, 174 + e, 12.9, -11, -24.6, 2.2, { c: 3, r: 2 });
    g.plate([[2, -11], [108 + e, -11], [108 + e, -26.6, 1], [106 + e, -28.2], [104, -28.6], [90, -27.4], [72, -29.6], [58, -31], [40, -36], [10, -34]], -13, 13, { b: .9 });
    root2(g, [[106 + e, -23], [121 + e, -23], [121 + e, -25.6, 1], [112 + e, -26.8], [106 + e, -28]], -20.8, 13, 2.2);
    g.near(() => { g.plate([[121 + e, -21.6], [172 + e, -21.6], [173.4 + e, -23.6, 2], [168 + e, -25.6, 1], [150.4 + e, -26.2, .3], [150 + e, -23.8, .3], [147.2 + e, -23.8, .3], [146.8 + e, -26.3, .3], [121 + e, -26.6]], -10.8, 10.8, { b: .4 }); for (const y of [12.9, -12.9]) cut(g, [122 + e, -19.4], [172 + e, -19.4], y, 2.2, .5); });
    const A = [[-10.6, -11.2], [-11.4, -14.8], [-9.6, -18.4], [-3.6, -20.4], [1.6, -24.4], [4.8, -29.4], [5.6, -35.4], [4.6, -42], [2, -50 + d * .1], [-1.4, up(-58)], [-6.4, up(-69)], [-12, up(-80)], [-18, up(-91)], [-21.6, up(-99)], [-23.4, up(-107)], [-22.4, up(-112)], [-19, up(-115.2)]], B = [[44, -11.2], [47, -14.8], [50, -18.4], [53, -22.6], [56, -27.6], [57.6, -33.4], [57.8, -40], [56.6, -47], [50.4, -54 + d * .1], [45.4, up(-62)], [46.6, up(-71)], [41.6, up(-78)], [40.4, up(-88.6)], [35.4, up(-93.6)], [32.6, up(-101)], [32.8, up(-109)], [30.8, up(-115.2)]], W = [13, 13.1, 13.2, 13.2, 13.2, 13.2, 13.3, 13.8, 14.4, 14.8, 15, 15, 15, 15, 14.9, 14.8, 14.4];
    form(g, A, B, W, { p: 3, smooth: 3, c0: 0, c1: .6 }); g.near(() => g.is('checkerPoly', () => field(g, A, B, W, 3, .5, .9, -.5, .62)));
    guard(g, [[114, -25], [106.4, -28.6], [104.2, -32.4], [103.6, -39, 8], [105.2, -53.6, .8], [104.6, -55.6, .8], [88, -55.8], [70, -56], [61, -55, 4], [54, -52.6, 6], [48, -55.6, 5], [44, -62], [42, -40], [52, -24], [100, -22]], [[60, -33.4], [64, -31], [74, -29.4], [90, -27.6], [95.4, -29], [98.4, -34], [98.6, -42], [97, -47.4], [92, -51.6], [84, -52], [69, -51.8], [62.4, -48.6], [59, -42], [58.8, -37]], 6.4);
    g.on('trig', () => g.is('smooth', () => { blade(g, [[68.4, -28.6], [65.4, -35], [65, -41.4], [66.6, -46.4], [69.6, -49.8]], [[68, -50.4], [63.4, -47], [60.4, -41], [59.6, -34], [61, -28.6]], 3.2, 1.2); g.near(() => blade(g, [[68.4, -33], [66.2, -37], [66, -41.6], [67.4, -45.8]], [[65.6, -46], [63.6, -41], [64, -36], [65.6, -32.6]], 1.1, .3)); }));
    g.on('stop', () => g.is('sheet', () => { g.plate([[36, -10.4, .6], [47, -10.4, .6], [47, -15.6, 1], [44, -16.6, 1], [37, -16.4, 1]], -14.7, -12.9, { b: .4 }); rows(4, (i) => cut(g, [37.4, -12 - i * 1.1], [46.2, -12 - i * 1.1], -14.7, .7)); }));
    g.near(() => {
      g.is(mat, () => { g.plate([[33.6, -17.4, 1], [50.4, -17.4, 1], [50, -21, 1.4], [34, -21, 1.4]], -14.2, -12.6, { b: .5 }); g.plate([[37.4, -38.2, 1.2], [49.6, -42.4, 1.2], [47, -51.2, 1.2], [35.4, -47.2, 1.2]], -15.8, -12, { b: .6 }); }); rows(7, (i) => cut(g, [39 + i * 1.5, -39.4 - i * .5], [36.8 + i * 1.5, -47 - i * .5], -15.8, .8));
      for (const [x, z, r] of [[68.6, -13.9, 1.5], [70, -21.4, 2], [11, -38, 2]]) { const y = x < 40 ? wide(A, B, W, 3, x, z) + .1 : 13.1; pin(g, x, z, -y, y, r, { out: .1, dish: .3 }); } g.both(() => { hole(g, [87, -18, 0].map((v, i) => i === 2 ? -18.4 : i === 1 ? 13 : v), [0, 1, 0], 3.4, { open: .3 }); g.is('sheet', () => g.box(85.8, 88.2, 12.4, 13.5, -21.6, -15.2, .4)); });
    });
    g.is('sheet', () => (() => g.lathe([[80, 0], [80, 3], [x1 - .6, 3, .8], [x1 - .6, 0]], { z: -16.4, n: g.far ? 6 : 14 }))());
    clip(g, s, { xf: 43.1, t: 45, z: -8.6, a: .384, l: 33, w: 10.6, bw: 14, round: forty ? '.40' : '9', b, top: -11, nz: -10.4, mat: 'smooth', base: [[-16.8, up(-116)], [26.4, up(-116)], [28, up(-117.4), .6], [26.6, up(-122.4), 1.6], [20, up(-123.6), 2], [-13, up(-123.4), 2], [-17.4, up(-121.6), 1.4]] });
  }

  /* SIG's P320, and the Army's two of it in brown: the M17, and the M18 with its slide 18 mm shorter */
  function sig(g     , s     ) {
    const R = s.radius * 1000, e = R - 150, army = s.cat !== 'p320', Z = 17, x1 = 161.4 + e, end = x1 + 1, br = 6.8, b = 67.4, S = army ? 'fde' : 'sheet', F = army ? 'fdePoly' : 'poly', T = 'sheet';
    const O      = { x0: -5.8, x1, w: 12.75, top: 11, bot: -8.6, t: 3, lean: .24, R: both([[12.75, -8.6, .3, 1], [12.75, 4.2, 1.4, 2], [8.5, 11, 1, 2]]), br, rod: [-15.4, 3.2], lugL: 6, breech: b, block: -5.2, shoulder: [[0, 8], [8, 7.6], [9.8, 3.4]], port: [b - .5, b + 29.6, .8, -6.4], pr: 1.6, mat: S, nose: [[6, 0, 0, 0], [1.6, .3, .3, .2], [.5, .8, .8, .7], [0, 1.4, 1.4, 1.4]] }; slide(g, O); rails(g, O, 2, 104, -8.3);
    barrel(g, { breech: b, hood: [28.6, 8.9, 10.8, 8, 3.4], br, rb: 4.52, end, steel: 'sheet' });
    g.on('slide', () => {
      g.near(() => {
        for (const y of [12.75, -12.75]) { rows(9, (i) => cut(g, [12 + i * 4.35, 3.4], [2.4 + i * 4.2, -8.4], y, 1.5)); rows(8, (i) => cut(g, [120 + e + i * 4.3, 2.4], [111.4 + e + i * 4.2, -8.4], y, 1.5)); }
        g.is('oiled', () => g.plate([[b - 18, .4, .4], [b - .8, .4, .3], [b - .8, 3.8, .3], [b - 16, 3.8, .8]], 12.5, 13.1, { b: .25 })); if (army) { text(g, e > 5 ? 'M17' : 'M18', [84, -12.78, -3.4], [0, -1, 0], [0, 0, 1], 4.6, { mat: 'crack' }); } text(g, 'P320', [106 + e * .6, -12.78, -3.4], [0, -1, 0], [0, 0, 1], 4.6, { mat: army ? 'crack' : 'mark' });
        g.is(T, () => g.plate([[-7.6, 11, 1], [7.6, 11, 1], [7.4, 12, .5], [-7.4, 12, .5]], 19, 58, { ax: 'x', b: .3 })); screw(g, [30, 0, 12], [0, 0, 1], 2.4, .3); screw(g, [48, 0, 12], [0, 0, 1], 2.4, .3);
      });
      rear(g, [[0, 9.6], [0, Z, .3], [15, Z, .8], [18.4, 14.4, 1], [18.6, 9.6]], 9.8, 1.65, 3.2, Z, { dots: 'tritium', mat: T }); front(g, [[R - 3, 10], [R - 1.4, Z, .3], [R + 1.6, Z - .3, .6], [R + 7, 14.4, 1], [R + 8.6, 10]], 1.5, Z, 'tritium');
    });
    g.outlet('port', [b + 15, 8, 8], [-.18, .72, .67], 9, 1, 1, 1);
    g.is(F); channel(g, 98 + e, x1 - .6, 12.9, -8.8, -27.4, 2.2, { c: 4, r: 2 }); root2(g, [[96, -25], [112 + e, -25], [112 + e, -30, 1], [104, -32.4], [96, -31.8]], -22.4, 13, 2.3); g.plate([[0, -8.9], [100 + e, -8.9], [100 + e, -31.4, 1], [90, -31.4], [60, -31.6], [46, -36], [10, -34]], -13, 13, { b: .9 });
    const nz             = [[110 + e, -25], [159.8 + e, -25], [159.4 + e, -32.2, .8], [152.6 + e, -32.2, .3], [152.2 + e, -29, .3], [149 + e, -29, .3], [148.6 + e, -32, .3], [143 + e, -32, .3], [142.6 + e, -29, .3], [139.4 + e, -29, .3], [139 + e, -31.8, .3], [132.6 + e, -31.8, .3], [132.2 + e, -29, .3], [129 + e, -29, .3], [128.6 + e, -31.6, .3], [110 + e, -31.6]]; g.plate(g.far ? [nz[0], nz[1], nz[2], nz[15]] : nz, -10.6, 10.6, { b: .4 });
    const A = [[-6.4, -9.2], [-10.6, -14.4], [-16.6, -20.4], [-21.8, -23.6], [-19.6, -27], [-11, -29.2], [-5, -33.4], [-2.2, -40], [-2, -48], [-4.6, -58], [-9.4, -71], [-15, -85], [-20, -98], [-22.6, -108], [-21.6, -114]], B = [[44, -9.2], [46, -14.4], [47, -20.4], [48, -24.6], [49.6, -29], [50, -34], [50, -40], [49.4, -47], [48, -54], [45, -63.6], [42.2, -76], [38.4, -89], [34.4, -101], [31.4, -110], [30.8, -114]], W = [13, 13.1, 13, 12, 12.6, 13.2, 13.4, 13.8, 14.4, 15.2, 15.8, 16, 16, 15.8, 15.2];
    form(g, A, B, W, { p: 3, smooth: 3, c0: 0, c1: .6 }); g.near(() => g.is(F, () => field(g, A, B, W, 3, .62, .95, -.46, .5, { lift: .3 })));
    guard(g, [[116, -29], [106, -32.4], [103, -37, 4], [101.6, -46], [101.8, -52, 3], [103.4, -57.4, 1.4], [102.4, -59.8, 1.2], [90, -60.6], [76, -61.2], [62, -60.4], [55, -59.2, 4], [48, -60.6, 6], [42, -68], [40, -44], [50, -26], [100, -26]], [[51, -37], [55.4, -33], [63, -31.8], [78, -31.6], [91, -31.8], [96, -34], [98.8, -38.4], [98.6, -46], [97.6, -52.6], [93.6, -56.4], [84, -57.2], [70, -57.4], [58.6, -54.2], [51, -48], [49.6, -42]], 6.4);
    g.on('trig', () => g.is(T, () => blade(g, [[67.4, -31], [65.8, -38], [66.4, -46], [69.6, -52], [74, -55.6]], [[70, -56.4], [64.4, -51], [61.8, -43], [61.4, -36], [62.4, -31]], 3.4, 1.4)));
    g.on('stop', () => g.is(T, () => g.plate([[27, -8.9, .6], [38, -8.9, .6], [39, -11.6, 1], [37, -13.8, 1], [28, -13.8, 1]], -15, -12.9, { b: .5 })));
    g.near(() => {
      g.is(T, () => { if (army) for (const y of [1, -1]) g.plate([[4, -9.4, .8], [18, -9.4, 2], [23.2, -12.2, 1.4], [23, -14.6, 1.2], [16, -15.8, 3], [11, -19.8, 3], [6, -20.6, 1.4], [4, -18, 1]], y > 0 ? 12.9 : -15.4, y > 0 ? 15.4 : -12.9, { b: .7 }); g.plate([[67, -10, .8], [94.6, -10, 1], [95.2, -12.4, 1.4], [89.4, -22, 3], [84, -22.4, 3], [79.6, -18, 3], [67, -17.4, .8]], -15.6, -12.9, { b: .7 }); rows(5, (i) => cut(g, [68, -11.4 - i * 1.3], [80 + (i < 3 ? 4 : 0), -11.4 - i * 1.3], -15.6, .7)); g.both(() => g.plate([[37, -56, 1.6], [38.6, -49.6, 2], [41.8, -48, 1.6], [47.2, -53.6, 1.6], [45.4, -57.4, 1.6], [39, -57.8, 1.6]], 12, 16.4, { b: .9 })); });
      for (const y of [12.9, -12.9]) cut(g, [106 + e, -24.4], [159 + e, -24.4], y, 2.4, .5); pin(g, 18, -17, -13.1, 13.1, 1.6, { out: .1, dish: .3 });
    });
    g.is('sheet'); g.lathe([[80, 0], [80, 3], [x1 - .8, 3, .8], [x1 - .8, 0]], { z: -15.4, n: g.far ? 6 : 14 });
    clip(g, s, { xf: 40.2, z: -8.4, a: .32, l: 33, w: 10.6, bw: 14.4, round: '9', b, top: -8.9, nz: -10.4, mat: 'smooth', base: [[-18, -114.6], [28, -114.6], [30, -116, .8], [28.6, -121.4, 2], [-16, -121.4, 2], [-19.4, -118, 2]] });
  }

  /* Smith and Wesson's M&P: scalloped sides, a hinged trigger, a swell in the palm */
  function mp(g     , s     ) {
    const R = s.radius * 1000, e = R - 163, Z = 15.2, x1 = 179.8 + e, end = x1 + .8, br = 6.9, b = end - 108;
    const O      = { x0: -4.2, x1, w: 12.75, top: 10.6, bot: -12.5, t: 3, lean: .09, R: both([[12.75, -12.5, .3, 1], [12.75, 2.6, 2.4, 2], [8.6, 10.6, 1.4, 2]]), br, rod: [-17.8, 3], lugL: 6, breech: b, block: -5.4, shoulder: [[0, 7.6], [8, 7.2], [9.8, 2.4]], port: [b - .5, b + 29, .4, -6.6], pr: 1.6, mat: 'sheet', nose: [[9, 0, 0, 0], [3, .8, .2, .3], [.6, 1.6, .8, .9], [0, 2.2, 1.6, 1.6]] }; slide(g, O); rails(g, O, 2, 112);
    barrel(g, { breech: b, hood: [28, 8.9, 10.4, 8, 3.6], br, rb: 4.52, end, steel: 'oiled' });
    g.on('slide', () => {
      const wave = (x        , y        , z0        ) => { let p = [x, z0]; for (const [dx, dz] of [[-2.3, -3.4], [1.1, -3.6], [-2.3, -3.6], [1.1, -3.4]]) { const q = [p[0] + dx, p[1] + dz]; cut(g, p, q, y, 1.7); p = q; } };
      g.near(() => { for (const y of [12.75, -12.75]) { rows(7, (i) => wave(9 + i * 4.8, y, 2.2)); rows(6, (i) => wave(150 + e + i * 4.6, y, 2.2)); seam(g, [[52, -7.6], [146 + e, -7.6]], y, .5, 'mark'); } g.is('oiled', () => g.plate([[b - 18, -.6, .4], [b - .8, -.6, .3], [b - .8, 3, .3], [b - 16, 3, .8]], 12.5, 13.1, { b: .25 })); text(g, 'M P 9', [134 + e, -12.78, -4.4], [0, -1, 0], [0, 0, 1], 5); text(g, '9MM', [b + 34, 12.78, -5], [0, 1, 0], [0, 0, 1], 3.4); });
      rear(g, [[0, 9.4], [0, Z, .4], [3.4, Z, 2], [12, 9.4]], 9.6, 1.65, 3.2, Z, { dots: 'white' }); front(g, [[R - 3, 9.4], [R - 1.4, Z, .3], [R + 1.4, Z - .4, .8], [R + 5, 9.4]], 1.5, Z, 'white');
    });
    g.outlet('port', [b + 15, 8, 7.6], [-.18, .72, .67], 9, 1, 1, 1);
    const F = 'poly'; g.is(F); channel(g, 112 + e, x1 - 1.4, 12.9, -12.7, -28.6, 2.2, { c: 4, r: 2 }); root2(g, [[112, -27], [126 + e, -27], [126 + e, -29.8, 1], [118, -32.6], [112, -32]], -23.6, 13, 2.3); g.plate([[0, -12.8], [115 + e, -12.8], [115 + e, -32, 1], [104, -31.6], [76, -31.4], [58, -36], [10, -36]], -13, 13, { b: .9 });
    const nz = [[122 + e, -26], [174 + e, -26], [172.6 + e, -31, .8], [164.4 + e, -31, .3], [164 + e, -28, .3], [160.4 + e, -28, .3], [160 + e, -31, .3], [153.6 + e, -31, .3], [153.2 + e, -28, .3], [149.4 + e, -28, .3], [149 + e, -31, .3], [142.4 + e, -31, .3], [142 + e, -28, .3], [138.4 + e, -28, .3], [138 + e, -31, .3], [122 + e, -30.8]]; g.plate(g.far ? [nz[0], nz[1], nz[2], nz[15]] : nz, -10.6, 10.6, { b: .4 });
    const A = [[-5.6, -9], [-7.6, -13], [-8.8, -17], [-7.2, -20.8], [-1, -22.4], [4.4, -26], [7.6, -31.6], [8.4, -38], [6, -47], [.6, -58], [-4.8, -70], [-9, -83], [-12, -95], [-13.6, -103], [-12.6, -108.6]], B = [[50, -9], [54, -13], [58, -17], [61.6, -21.4], [64.4, -26.6], [65.6, -32], [64.4, -39], [63.4, -46], [61.4, -54.6], [56.6, -63.6], [52.6, -76], [48.6, -88], [44.8, -99], [42.4, -106.6], [41.4, -110.6]], W = [12.8, 13, 13, 13, 13.2, 13.3, 13.4, 13.6, 14.4, 15.4, 16, 16, 15.6, 15.2, 14.8];
    form(g, A, B, W, { p: 2.7, smooth: 3, c0: 0, c1: .6 }); g.near(() => g.is('checkerPoly', () => { field(g, A, B, W, 2.7, .54, .95, -.8, .06, { ends: (t        ) => .5 * Math.pow(2 * t - 1, 4) }); field(g, A, B, W, 2.7, .52, .95, .22, .66); }));
    guard(g, [[126, -29], [119.6, -33], [116, -43, 10], [112.6, -54, 6], [107, -61, 5], [100, -63, 4], [82, -63.2], [72, -61.8], [64, -60, 4], [57.6, -61.6, 6], [52, -72], [48, -44], [60, -28], [112, -28]], [[66.6, -35], [71, -32.8], [84, -32], [104, -32.2], [109, -34], [111, -38.4], [110, -47], [106.6, -55], [100, -58.8], [88, -59.2], [73, -57.6], [66.6, -53], [63.8, -46], [64.4, -39]], 6.4);
    g.on('trig', () => g.is('smooth', () => { blade(g, [[88, -31], [85.2, -39], [85.4, -47], [88.8, -56]], [[86.6, -57], [81, -50], [77.4, -42], [76.4, -34], [78.4, -31]], 3.4, 1.4); g.near(() => seam(g, [[78, -42], [85.4, -43.4]], 3.42, .6)); }));
    g.on('stop', () => g.is('sheet', () => { g.plate([[51, -13.6, .8], [63, -13.6, .8], [63.6, -17.4, .8], [74, -17.6, 1], [74, -21, 1], [60, -21.2, 1], [51, -19.8, 1]], -15, -12.9, { b: .5 }); rows(5, (i) => cut(g, [51.8, -14.8 - i * 1], [62, -14.8 - i * 1], -15, .6)); }));
    g.near(() => {
      g.is('sheet', () => { g.plate([[81, -13.8, .8], [100, -13.8, 1.4], [105, -16, 3], [104, -20.6, 3], [92, -22.2, 1], [80.4, -22.2, 1]], -15.2, -12.9, { b: .7 }); rows(6, (i) => cut(g, [82, -15 - i * 1.2], [92, -15 - i * 1.2], -15.2, .7)); g.both(() => g.plate(pad(11, 7.6, 3.4, 59, -55), 11.6, 15.8, { b: .9 })); });
      for (const y of [12.9, -12.9]) cut(g, [126 + e, -24.2], [172 + e, -24.2], y, 2.4, .5); for (const [x, z, r] of [[106, -24.6, 1.9], [4, -17.4, 1.9], [80, -26, 1.6]]) { const y = x < 40 ? wide(A, B, W, 2.7, x, z) + .1 : 13.1; pin(g, x, z, -y, y, r, { out: .1, dish: .3 }); }
    });
    g.is('sheet'); g.lathe([[90, 0], [90, 2.8], [x1 - .8, 2.8, .8], [x1 - .8, 0]], { z: -17.8, n: g.far ? 6 : 14 });
    clip(g, s, { xf: 54.8, t: 45, z: -9.4, a: .322, l: 33, w: 10.6, bw: 14, round: '9', b, top: -12.8, lip: 1.4, nz: -10.8, mat: 'oiled', baseMat: 'smooth', base: [[-11.6, -109.4], [40.4, -111.2], [42, -112.6, .8], [40.8, -117.6, 2], [-8, -117.4, 2], [-13, -113, 2]] });
  }

  /* SIG's P365: ten rounds in a gun as long as a hand */
  function p365(g     , s     ) {
    const R = s.radius * 1000, e = R - 120, Z = 13.8, x1 = 133.8 + e, end = x1 + .8, br = 6.4, b = end - 79;
    const O      = { x0: -8.8, x1, w: 11.3, top: 9.6, bot: -7.5, t: 2.6, lean: .5, R: both([[11.3, -7.5, .3, 1], [11.3, 5.2, .9, 2], [8.4, 9.6, .9, 2]]), br, rod: [-13.4, 2.8], lug: 6.4, lugL: 5, breech: b, block: -5, shoulder: [[0, 7], [7.6, 6.6], [8.8, 4]], port: [b - .4, b + 27, -.2, -5.8], pr: 1.4, mat: 'sheet', nose: [[5, 0, 0, 0], [1.2, .3, .3, .2], [.4, .8, .9, .6], [0, 1.4, 1.6, 1.2]] }; slide(g, O); rails(g, O, 0, 84, -7.7);
    barrel(g, { breech: b, hood: [26, 8, 9.4, 7.4, 2.6], br, rb: 4.52, end, steel: 'sheet' });
    g.on('slide', () => {
      g.near(() => { for (const y of [11.3, -11.3]) { rows(8, (i) => cut(g, [6 + i * 3.4, 4.6], [2.6 + i * 3.3, -7.3], y, 1.4)); rows(6, (i) => cut(g, [97 + e + i * 3.9, 4.4], [94 + e + i * 3.9, -7.3], y, 1.4)); } g.is('oiled', () => g.plate([[b - 15, -.2, .4], [b - .7, -.2, .3], [b - .7, 3, .3], [b - 14, 3, .8]], 11.1, 11.65, { b: .25 })); text(g, 'P365', [50, -11.33, -3.4], [0, -1, 0], [0, 0, 1], 5); });
      rear(g, [[.4, 8.6], [.4, Z, .4], [8.6, Z - .4, 1], [11.4, 8.6]], 8.8, 1.65, 3, Z, { dots: 'tritium' }); front(g, [[R - 3, 8.6], [R - 1.4, Z, .3], [R + 1.8, Z - .4, .8], [R + 6, 8.6]], 1.5, Z, 'tritium');
    });
    g.outlet('port', [b + 13, 7, 7], [-.18, .72, .67], 8, 1, 1, 1);
    const F = 'poly'; g.is(F); channel(g, 78, x1 - .6, 11.6, -7.8, -24.6, 2, { c: 4, r: 3, b1: 1.2 }); root2(g, [[80, -22.4], [108, -22.4], [108, -25.4, 1], [100, -27.6], [86, -23]], -19.6, 11.7, 2.1); g.plate([[0, -7.9], [82, -7.9], [82, -22.7], [56, -22.4], [44, -28], [10, -28]], -11.7, 11.7, { b: .9 });
    const A = [[-9.4, -8], [-11.8, -12.4], [-12, -16.6], [-9, -20.6], [-3, -22.6], [2.6, -24.6], [6.6, -28.6], [8.2, -34], [6.4, -42], [1.8, -52], [-3.4, -62], [-7.4, -71], [-10, -80], [-10.4, -86]], B = [[42, -8], [44, -12.4], [46, -16.6], [48, -21], [49.4, -25.4], [49.8, -30], [49.6, -35], [49.2, -40], [47, -45.4], [41.6, -51], [36.4, -61], [34.2, -71], [31.4, -81], [29.4, -88]], W = [11.6, 11.7, 11.7, 11.7, 11.8, 12, 12.2, 12.5, 12.9, 13.3, 13.4, 13.4, 13.2, 13];
    form(g, A, B, W, { p: 2.9, smooth: 3, c0: 0, c1: .5 }); g.near(() => g.is(F, () => field(g, A, B, W, 2.9, .56, .97, -.72, .62, { lift: .28 })));
    guard(g, [[110, -25], [102.6, -28.4], [100, -34, 6], [98, -42, 5], [94, -47, 4], [88, -49.4, 4], [74, -51], [60, -50], [49, -46.4, 6], [40, -49], [38, -36], [48, -20], [94, -20]], [[50, -28], [55.6, -22.8], [68, -22.2], [84, -22.4], [90.4, -24.4], [94.8, -29], [95.6, -35], [93.2, -41.8], [87.6, -45.8], [74, -47.4], [60.6, -46], [52.4, -42.4], [48.8, -35]], 5.8);
    g.on('trig', () => g.is('sheet', () => blade(g, [[71, -22], [71.4, -30], [75, -37.4], [79.4, -42.6]], [[76, -44], [69, -40], [64.6, -33], [63, -25], [63.4, -22]], 3.2, 1.4)));
    g.on('stop', () => g.is('sheet', () => g.plate([[42, -8.2, .8], [54.4, -8.2, .8], [55, -11, 1], [54, -13.8, 1.2], [42.6, -13.8, 1.2]], -13.8, -11.6, { b: .7 })));
    g.near(() => { g.is('sheet', () => { g.plate([[56, -8.6, 1], [75, -8.2, 1], [76.6, -9.4, .8], [75, -14, 1.2], [70, -14.4, 1.2], [56, -13, 1]], -13.8, -11.6, { b: .8 }); g.both(() => g.plate([[37.8, -42.8, 2], [42, -35.4, 2.4], [44.4, -35.4, 2], [47.6, -41.8, 2.2], [45, -43.6, 2]], 10.4, 13.6, { b: .9 })); }); for (const y of [11.6, -11.6]) cut(g, [87, -15.4], [131 + e, -15.4], y, 4.4, .6); { const y = wide(A, B, W, 2.9, -4, -12) + .1; pin(g, -4, -12, -y, y, 1.8, { out: .1, dish: .3 }); } });
    g.is('sheet'); g.lathe([[66, 0], [66, 2.6], [x1 - .8, 2.6, .8], [x1 - .8, 0]], { z: -13.4, n: g.far ? 6 : 14 });
    clip(g, s, { xf: 36.5, t: 40, z: -8, a: .3, l: 32, w: 9.6, bw: 12.6, round: '9', b, top: -7.9, lip: 1, nz: -10.2, base: [[-10.4, -86.8], [28.6, -89], [33, -92.4, 2], [31, -97, 2], [-6, -94.6, 2], [-11.4, -91, 1.6]], baseMat: 'smooth' });
  }

  /* Taurus's G2C: a short thick slide with its bright barrel in a square port */
  function taurus(g     , s     ) {
    const R = s.radius * 1000, e = R - 135, Z = 14.2, x1 = 147.4 + e, end = x1 + .6, br = 6.7, b = end - 81;
    const O      = { x0: -8.2, x1, w: 12.5, top: 9.8, bot: -10.8, t: 3, lean: .07, R: both([[12.5, -10.8, .3, 1], [12.5, 1.6, 1.4, 2], [10, 9.8, 1.4, 2]]), br, rod: [-16.4, 3], lugL: 6, breech: b, port: [b - .4, b + 28, -2.6, -7.4], pr: 1.2, mat: 'sheet', nose: [[5, 0, 0, 0], [1.2, .3, .3, .2], [.4, .8, .9, .6], [0, 1.4, 1.6, 1.2]] }; slide(g, O); rails(g, O, 0, 92);
    barrel(g, { breech: b, hood: [27, 9.2, 9.6, 8, 2.4], br, rb: 4.52, end, steel: 'nickel' });
    g.on('slide', () => {
      g.near(() => { for (const y of [12.5, -12.5]) { rows(7, (i) => cut(g, [12.6 + i * 4.7, 1], [9 + i * 4.7, -8], y, 2.6, .4)); } g.is('oiled', () => g.plate([[b - 32, -2.8, 1.8], [b - .7, -2.8, .3], [b - .7, 1.2, .3], [b - 32, 1.2, 1.8]], 12.3, 12.9, { b: .3 })); text(g, 'G2C', [104 + e, 12.53, -8], [0, 1, 0], [0, 0, 1], 9, { w: .9 }); text(g, '9MM', [127 + e, 12.53, -8], [0, 1, 0], [0, 0, 1], 3); });
      rear(g, [[-.6, 8.6], [-.6, Z, .4], [13, Z - 1.4, 1], [19, 11.4, 1], [20, 8.6]], 9.4, 1.65, 3, Z, { dots: 'white' }); front(g, [[R - 3, 8.6], [R - 1.4, Z, .3], [R + 4, Z - .6, 1], [R + 7, 8.6]], 1.5, Z, 'white');
    });
    g.outlet('port', [b + 14, 9, 7], [-.18, .78, .6], 9, 1, 1, 1);
    const F = 'poly'; g.is(F); channel(g, 88, x1 - .8, 12.7, -11, -28.4, 2.2, { c: 5, r: 2 }); root2(g, [[90, -26.6], [114, -26.6], [114, -29.6, 1], [106, -31.6], [90, -32.2]], -22.4, 12.8, 2.3); g.plate([[0, -11.1], [93, -11.1], [93, -32.2], [62, -32.4], [50, -38], [10, -36]], -12.9, 12.9, { b: .9 });
    const A = [[-8.6, -11.2], [-12, -15.4], [-12.6, -19], [-9.6, -22], [-3, -23.8], [2.4, -27.8], [5.4, -33.4], [6, -40], [3.2, -48], [-1, -56], [-5, -68], [-9, -80], [-12, -92], [-13.2, -101]], B = [[46, -11.2], [48, -15.4], [50, -19], [51.6, -23.6], [53, -28.4], [53.6, -34], [53.4, -40], [53.4, -47], [54, -55], [49.6, -63], [46, -74], [42.6, -86], [40, -97], [39.2, -102.4]], W = [12.8, 13, 13, 13, 13, 13.1, 13.2, 13.4, 14, 14.6, 15, 15, 15, 14.6];
    form(g, A, B, W, { p: 2.9, smooth: 3, c0: 0, c1: .5 }); g.near(() => g.is(F, () => { field(g, A, B, W, 2.9, .62, .96, -.66, -.06, { lift: .34, ends: (t        ) => .16 * t + .1 * Math.pow(2 * t - 1, 4) }); field(g, A, B, W, 2.9, .6, .88, .14, .66, { lift: .34, ends: (t        ) => .2 * t }); }));
    guard(g, [[114, -29], [105.6, -33.4], [102.8, -41, 6], [102.4, -54, 2], [100.6, -57, 1.6], [86, -61, 8], [72, -61.8, 6], [60, -59.6, 6], [51, -60.6, 6], [46, -68], [44, -46], [54, -30], [100, -29]], [[57, -37.6], [62.4, -33.6], [76, -32.8], [92, -33], [96.6, -35.2], [98.6, -40], [98.4, -49], [95, -54.6], [84, -57.4], [72, -57.6], [60.4, -54.6], [54.4, -48], [53.8, -42]], 6);
    g.on('trig', () => g.is('smooth', () => blade(g, [[72.4, -32], [70.4, -40], [72, -47], [75, -53]], [[73.4, -55.8], [68, -51.6], [65.8, -44], [62, -38], [61, -32]], 3.2, 1.4)));
    g.on('stop', () => g.is('sheet', () => g.plate([[44, -11.2, .8], [60, -11.2, .8], [60, -14.6, 1], [44, -15.4, 1]], -14.6, -12.8, { b: .5 })));
    g.near(() => { g.both(() => { g.is('sheet', () => g.plate(pad(8.8, 6, 2.4, 44.4, -51.6), 11.6, 14.6, { b: .7 })); hole(g, [81.6, 12.9, -18.2], [0, 1, 0], 3.2, { open: .3 }); g.is('sheet', () => g.box(80, 83, 12.3, 13.6, -21, -14.4, .5)); }); g.is('sheet', () => g.plate([[4, -11.2, .8], [18, -11.6, 1.2], [18, -14.4, 1.2], [8, -16.4, 2], [3.4, -15, 1.2]], -15.2, -12.8, { b: .6 })); for (const [x, z, r] of [[87.6, -25, 1.8], [-3.6, -16.4, 1.5], [12.6, -25.2, 1.4]]) { const y = x < 40 ? wide(A, B, W, 2.9, x, z) + .1 : 13.1; pin(g, x, z, -y, y, r, { out: .1, dish: .3 }); } for (const y of [12.7, -12.7]) cut(g, [117, -22], [145 + e, -22], y, 3, .5); });
    g.is('sheet'); g.lathe([[80, 0], [80, 2.8], [x1 - .8, 2.8, .8], [x1 - .8, 0]], { z: -16.4, n: g.far ? 6 : 14 });
    clip(g, s, { xf: 45.6, z: -8.6, a: .28, l: 33, w: 10.4, bw: 13.8, round: '9', b, top: -11.1, lip: .9, nz: -10.4, base: [[-12, -102], [38.8, -103.2], [40.6, -105, .8], [39.6, -109.4, 2], [-6, -109, 2], [-13, -106, 1.6]], baseMat: 'smooth' });
  }

  /* Ruger's LCP: a pocket gun, with next to no sights */
  function lcp(g     , s     ) {
    const R = s.radius * 1000, Z = 10.6, x1 = 103.8, end = 104.4, br = 5.8, b = end - 70;
    const O      = { x0: -19.4, x1, w: 9.4, top: 8.8, bot: -1.8, t: 2.2, lean: 1.02, R: both([[9.4, -1.8, .3, 1], [9.4, 5, 1.2, 2], [6.8, 8.8, 1.2, 2]]), br, rod: [-10.2, 2.2], lug: 5, lugL: 5, breech: b, block: -4.4, shoulder: [[0, 6.4], [6.4, 6], [7.4, 4]], port: [b - .4, b + 22, .4, -4.6], pr: 1.2, mat: 'sheet', nose: [[6, 0, 0, 0], [2, .3, .3, 0], [.6, 1, 1.2, 0], [0, 1.6, 2, 0]] }; slide(g, O); rails(g, { ...O, t: O.t + .2 }, -12, 66, -1.9);
    barrel(g, { breech: b, hood: [21, 6.6, 8.6, 5.6, 2.2], br, rb: 4.52, end, steel: 'sheet' });
    g.on('slide', () => {
      g.near(() => { for (const y of [9.4, -9.4]) rows(6, (i) => cut(g, [-1.6 + i * 4.3, 5], [-5 + i * 4.3, -1.6], y, 2.4, .5)); g.is('oiled', () => g.plate([[b - 12, .4, .4], [b - .7, .4, .3], [b - .7, 2.8, .3], [b - 11, 2.8, .8]], 9.2, 9.7, { b: .2 })); text(g, 'LCP', [78, -9.43, .8], [0, -1, 0], [0, 0, 1], 4.4, { mat: 'crack' }); });
      g.is('sheet'); g.both(() => g.plate([[-3, 7.8], [-2, Z, .8], [3, Z - .2, .8], [5, 7.8]], 1.9, 4.6, { b: .3 })); front(g, [[R - 3, 7.8], [R - 1, Z, .4], [R + 2, Z - .4, .8], [R + 5, 7.8]], 1.2, Z);
    });
    g.outlet('port', [b + 11, 6, 6], [-.18, .72, .67], 7, 1, 1, 1);
    const F = 'poly'; g.is(F); channel(g, 60, 103.2, 9.7, -2, -15.4, 1.6, { c: 4, r: 3.4, b1: 1.6 }); root2(g, [[62, -14.4], [94, -14.4], [92, -16.8, 2], [82, -20.6], [62, -17.2]], -10.8, 9.8, 1.7); g.plate([[-14, -2], [64, -2], [64, -17.2], [44, -17.6], [32, -26], [0, -26]], -9.9, 9.9, { b: 1.2 });
    const A = [[-20, -2.2], [-24.4, -7.4], [-26.2, -12], [-24.6, -17], [-18.4, -21.6], [-13.6, -27.4], [-11.4, -34], [-12.4, -41.6], [-16.6, -51.6], [-20.8, -62], [-23.8, -71], [-24.8, -75]], B = [[30, -2.2], [32, -7.4], [34, -12], [35, -17], [35.4, -22], [34.4, -28], [34.4, -35], [35, -42], [30.8, -50], [28.8, -59], [27.2, -69], [26.2, -75]], W = [9.8, 9.9, 9.9, 9.9, 10, 10, 10.1, 10.3, 10.4, 10.4, 10.4, 10.2];
    form(g, A, B, W, { p: 3, smooth: 3, c0: 0, c1: .5 }); g.near(() => g.is('checkerPoly', () => field(g, A, B, W, 3, .6, .98, -.72, .7)));
    guard(g, [[90, -16], [83, -20.6], [80, -27, 6], [79, -34, 5], [75, -41, 5], [66, -45, 5], [52, -47], [41, -44.6, 6], [33, -49], [30, -36], [38, -16], [76, -13]], [[38.4, -22.4], [44.6, -18], [56, -17], [66, -17.4], [73, -21], [76, -28], [75.6, -35], [71.6, -40], [62, -43.4], [50, -43.4], [40.4, -40.4], [35, -35], [34.6, -28]], 5);
    g.on('trig', () => g.is('smooth', () => blade(g, [[54.6, -17], [52.6, -25], [55, -32], [60.2, -37.4]], [[58, -39], [52, -36], [48.6, -30], [46.2, -23], [45, -17]], 3, 1.2)));
    g.near(() => { g.is('sheet', () => { g.plate([[.4, -2.4, .8], [7.8, -2.4, .8], [7.8, -6.4, 1.4], [1, -6.4, 1.4]], -11.6, -9.6, { b: .5 }); g.plate(pad(5, 6.6, 1.6, 30, -37.4), -11.6, -8, { b: .7 }); pin(g, 43, -2.8, -10.6, 9.6, 3, { out: .3, dish: .5 }); }); for (const [x, z, r] of [[60, -12, 2], [-18, -13, 1.9], [-6, -23, 1.5]]) { const y = x < 40 ? wide(A, B, W, 3, x, z) + .1 : 9.9; pin(g, x, z, -y, y, r, { out: .15, dish: .3 }); } });
    g.is('sheet'); g.lathe([[52, 0], [52, 2], [x1 - 1, 2, .6], [x1 - 1, 0]], { z: -10.2, n: g.far ? 6 : 12 });
    clip(g, s, { xf: 26, t: 33, z: -7, a: .23, l: 27.4, w: 7.6, bw: 10, round: '9x18', b, top: -2.4, nz: -9.6, base: [[-25, -75.6], [26.6, -75.6], [30, -78, 2], [27.6, -81, 1.6], [-20, -81, 2], [-25.4, -78.6, 1.4]], baseMat: 'smooth' });
  }

  /* ==== PISTOLS OF STEEL ==================================================================================================
     A forging with panels screwed to it, and a hammer behind. */
  /* Colt's of 1911, as altered in 1926 */
  function colt(g     , s     ) {
    const army = s.cat === 'm1911a1', M = army ? 'parkGreen' : 'blued', R = s.radius * 1000, Z = 15, x1 = 174.4, end = 177.8, br = 7.35, b = end - 127, n = g.far ? 10 : 26, mz = -14.8;
    const O      = { x0: -17, x1, w: 11.7, top: 11.2, bot: mz, t: 2.6, lean: .24, R: dome(11.7, mz, 1, 11.2, 4), br: 8.6, breech: b, block: -6, shoulder: [[0, 8.4], [7, 7.6], [9.3, 3]], port: [b - .6, b + 33, 3, -4.6], pr: 1.6, mat: M }; slide(g, O); rails(g, O, -10, 80);
    g.on('slide', () => {
      g.is(M); g.plate([[-8.8, mz + 1], [8.8, mz + 1], [8.8, -18.4, 3], [6.6, -22.8, 4], [2.4, -25, 3], [-2.4, -25, 3], [-6.6, -22.8, 4], [-8.8, -18.4, 3]], 132.6, x1, { ax: 'x', b: .7, holes: g.far ? [] : [g.circle(0, -17.6, 5.2)] });
      g.near(() => { for (const y of [11.7, -11.7]) { rows(15, (i) => cut(g, [-.4 + i * 2.24, 1], [-.4 + i * 2.24, mz + .3], y, 1.4)); seam(g, [[134, -9], [147, -7.8], [x1 - 1, -7.6]], y, .6); } text(g, army ? 'M1911A1 U.S. ARMY' : 'GOVERNMENT MODEL .45', [36, 11.73, -10], [0, 1, 0], [0, 0, 1], 3); text(g, 'NO. 1784020', [98, 11.73, -10], [0, 1, 0], [0, 0, 1], 2.8); g.is('oiled', () => g.frame([-14.6, 0, 1.4], [-1, 0, .24], [0, 0, 1], () => g.rod(0, 1.4, 2.2, { n: 12 }))); });
      /* the barrel's bushing and the plug that holds the spring in */
      g.spin([[x1 - 3, 8.9], [x1 + 2.6, 8.9, .8], [x1 + 2.6, br + .3], [x1 - 2, br + .3]], { n }); g.plate([[-3.4, -9], [3.4, -9], [3.4, -13, 1], [-3.4, -13, 1]], x1, x1 + 2, { ax: 'x', b: .4 }); g.lathe([[x1 - 2, 0], [x1 - 2, 5], [x1 + 1.6, 5, .8], [x1 + 1.6, 3.2, .4], [x1 + 1, 3], [x1 + 1, 0]], { z: -17.6, n: g.far ? 8 : 20 });
      rear(g, [[-3, 9.6], [-1.6, 12, .8], [0, Z, .4], [2.6, Z, .6], [4.6, 11.8, .8], [5.6, 9.6]], 8.4, army ? .95 : 1.65, 2.8, Z, army ? {} : { dots: 'white' }); front(g, [[R - 4, 10], [R - 1.6, Z, .6], [R + 1.4, Z, 1], [R + 6, 10]], army ? .9 : 1.5, Z, army ? undefined : 'white');
    });
    barrel(g, { breech: b, hood: [32, 7.9, 10.6, 8.4, 4.4], br, rb: 5.72, end, steel: army ? 'oiled' : 'steel' });
    g.outlet('port', [b + 16, 7.4, 8], [-.18, .72, .67], 9, 1, 1, 1);
    /* THE FRAME */
    g.is(M); channel(g, 74, 132, 11.4, mz - .2, -27.4, 1.9, { c: 4, r: 4 }); root2(g, [[74, -25.7], [93, -25.7], [90, -27.2, 2], [84, -28.8], [74, -31]], -22.4, 11.5, 2); g.plate([[-18, mz - .2], [77, mz - .2], [77, -31], [50, -31], [36, -36], [30, -42], [-10, -42], [-15.6, -30]], -11.4, 11.4, { b: .8 });
    g.plate([[-15, -24], [34, -26], [44, -40], [42, -56.6, 4], [36, -59.6, 6], [31.6, -65, 6], [27, -79], [21, -99], [15, -119.4], [14, -122.8, 1], [-39, -118.4, 2], [-41.6, -113, 3], [-39, -100, 20], [-33.6, -88, 20], [-26.6, -75, 20], [-21, -62, 14], [-16, -44, 14]], -9, 9, { b: 2.4, round: 3, bh: 2.4 });
    /* the grip safety under the web of the hand, its long tail over it; the spring's housing under that, grooved */
    g.plate([[-41, -31.6, 1], [-40.4, -27.6, 2], [-35, -24, 5], [-29, -22.8, 6], [-23, -18.6, 5], [-17, -16.4, 2], [-10, -24], [-13, -40], [-18, -56], [-22, -66.4], [-24.8, -66.8, 1], [-21.4, -58, 14], [-18.4, -48, 10], [-19.4, -40, 8], [-24, -34.6, 6], [-31, -32.2, 5]], -8.6, 8.6, { b: 2.4, round: 3, bh: 3 });
    g.near(() => { for (let i = 0; i < 14; i++) { const t = i / 13, x = lerp([[0, -25.4], [.4, -33.4], [.75, -39], [1, -41.4]], t), z = -70 - t * 41; g.frame([x + .1, 0, z], [-.93, 0, .36], [0, 1, 0], () => g.box(-.3, .3, -.5, .5, -5.4, 5.4, .2)); } g.wire([[-36, 0, -117], [-39, 0, -124], [-35, 0, -127], [-30, 0, -123], [-31, 0, -118]], 1.2, { r: 2.4, n: 7 }); });
    const P = [[-1.6, -20.4, 2], [8, -18.4, 4], [31.4, -24.6, 2], [30, -33, 6], [18.6, -71, 20], [6, -116.6, 1.4], [-3, -117, 3], [-30.6, -112.4, 2], [-32.4, -107, 4], [-22, -80, 20], [-10.4, -50, 20], [-3, -30, 10]]; panels(g, P, 8.6, 15.8, 4.6, 5.4, army ? 'checkerBrown' : 'checker');
    g.near(() => g.both(() => { for (const [x, z] of [[13.4, -32], [-13.6, -106.6]]) g.is(M, () => screw(g, [x, 15.3, z], [0, 1, 0], 4, .9, { slot: true })); }));
    guard(g, [[96, -25], [86, -28.4], [81, -34, 5], [80, -43, 8], [77.6, -50.6, 6], [72, -55.8, 6], [65, -57.4, 5], [50, -57.4], [40, -57.2, 5], [32, -61], [30, -44], [40, -27], [80, -25]], [[52, -31.6], [60, -30.6], [70, -30.8], [75.2, -33.6], [77.4, -39], [77.2, -46], [74, -51.6], [67.4, -54.2], [54, -54.4], [46, -51], [43, -43], [45, -35]], 4.6, 1);
    g.on('trig', () => g.is(army ? 'park' : 'steel', () => blade(g, [[51.4, -30.6], [48.8, -37], [48, -44], [49.6, -50], [52.8, -53.4]], [[46, -52.6], [43, -44], [43.6, -36], [46, -30.6]], 4, .8)));
    g.on('stop', () => g.is(M, () => { g.plate([[33, -15.8, .8], [47.4, -16, .8], [48, -18.4, .8], [60, -16.4, 2], [67, -17.8, 3], [68, -21, 3], [66, -24.6, 3], [58, -24.8, 2], [47.4, -23, 1], [33.6, -21.6, 1]], -14.1, -11.8, { b: .6 }); g.near(() => rows(6, (i) => cut(g, [34, -16.8 - i * .8], [46.6, -16.8 - i * .9], -14.1, .6))); }));
    g.near(() => {
      g.is(M, () => { g.plate([[-17.4, -23.6, 1], [-12, -19, 3], [-2, -15.6, 2], [.6, -17.6, 1.4], [-2, -21.4, 2], [-11, -25, 3], [-16, -26, 1]], -14.6, -11.3, { b: .7 }); g.bar([0, -12.4, -19.4], [32.6, -12.4, -19.2], 1.7, { n: 9 }); g.lathe([[-13.2, 0], [-13.2, 3.4, .5], [-11, 3.4], [-11, 0]], { ax: 'y', y: 33.6, z: -49, n: 18 }); g.lathe([[11, 0], [11, 3], [12, 3, .5], [12, 0]], { ax: 'y', y: 33.6, z: -49, n: 14 }); });
      pin(g, 62, -20.6, 0, 11.4, 2.6, { out: .5, dish: .4 }); pin(g, -12, -20, 0, 11.4, 1.9, { out: .2, dish: .3 }); text(g, army ? 'U.S. PROPERTY' : '70 G 22816', [28, 11.43, -21.4], [0, 1, 0], [0, 0, 1], 2.4);
    });
    hammer(g, s, [[-31, 5, .8], [-29.6, 7, 1], [-23, 5, 3], [-18, 2.4, 3], [-15.6, 7.4, 2], [-13.4, 7, 1], [-11, -3, 4], [-9, -14, 2], [-14, -15, 2], [-17.6, -6, 5], [-22, .6, 4], [-28.4, 3.2, 2]], 3.6, -12, -13, { mat: M });
    clip(g, s, { xf: 29, t: 55, z: -9.6, a: .29, l: 34.4, w: 6.8, bw: 7.6, round: '.45', b, top: -15, lip: 2.2, nz: -11.4, mat: army ? 'park' : 'nickel', base: [[-37, -118.8], [14, -123], [18.6, -123.6, .6], [18, -125.2, .4], [-37, -121, .6]] });
  }

  /* Browning's last, the High Power: a wide grip for thirteen, a slim nose */
  function hipower(g     , s     ) {
    const M = 'enamel', R = s.radius * 1000, Z = 15.8, x1 = 171.4, end = 171.9, br = 6.7, b = end - 118, mz = -9.8, n = g.far ? 10 : 24;
    const O      = { x0: -17.4, x1: 129, w: 12.3, top: 11.6, bot: mz, t: 2.8, lean: .2, R: dome(12.3, mz, 3, 11.6, 4), br: 7.6, breech: b, block: -5.4, shoulder: [[0, 8.8], [7, 8], [9.6, 4]], port: [b - .8, b + 27, -.6, -4.4], pr: 5, mat: M }; slide(g, O); rails(g, O, -10, 80);
    g.on('slide', () => {
      g.is(M); const N = dome(10.6, -4.6, 0, 11.4, 3), st = (x        , k        ) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: bake(N.map((p) => [p[0] * k, p[1] * (p[1] > 0 ? k : 1), p[2], p[3]]), g.far) });
      g.loft([{ o: [126.4, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: bake(N.map((p) => [p[0] * 1.15, p[1], p[2], p[3]]), g.far) }, st(131, 1), st(x1 - 2, 1), st(x1 - .6, .96)], {}); g.plate(bake(N.map((p) => [p[0] * .96, p[1] * (p[1] > 0 ? .96 : 1), p[2], p[3]]), g.far), x1 - 3, x1, { ax: 'x', lo0: true, b: .7, holes: [g.circle(0, 0, br + .4)] });
      g.plate([[-9, -3], [9, -3], [9, -14, 3], [7, -18.4, 4], [2.6, -20.6, 3], [-2.6, -20.6, 3], [-7, -18.4, 4], [-9, -14, 3]], 127.2, x1 - 1, { ax: 'x', b: .8, holes: g.far ? [] : [g.circle(0, -13, 4.6)] });
      g.near(() => { for (const y of [12.3, -12.3]) rows(16, (i) => cut(g, [7 + i * 2.14, 3], [6 + i * 2.14, mz + .3], y, 1.2)); g.is('oiled', () => g.plate([[b - 31, 1.8, 1], [b - 1, 1.8, .3], [b - 1, 4.8, .3], [b - 31, 4.8, 1]], 12.1, 12.8, { b: .3 })); text(g, '9MM', [86, 12.33, -4], [0, 1, 0], [0, 0, 1], 3); text(g, 'NO. 245 PV 60412', [116, -12.33, -5], [0, -1, 0], [0, 0, 1], 3); });
      g.is('sheet'); g.lathe([[x1 - 4, 0], [x1 - 4, 4.4], [x1 - 1.4, 4.4, .6], [x1 - 1.4, 0]], { z: -13, n: g.far ? 7 : 16 });
      rear(g, [[-5, 10], [-2, Z, .5], [1.6, Z, .5], [5, 10]], 8, .9, 2.6, Z); front(g, [[R - 3, 10.4], [R - 1.4, Z, .4], [R + 4, Z, .8], [R + 7, 12, 1], [R + 7.4, 10.4]], .95, Z);
    });
    barrel(g, { breech: b, hood: [26, 8.4, 11, 7.6, 5], br, rb: 4.52, end, steel: 'nickel', tube: 'steel' });
    g.outlet('port', [b + 13, 9, 7], [-.18, .78, .6], 9, 1, 1, 1);
    g.is(M); channel(g, 74, 126.8, 11.4, mz - .2, -24, 2.2, { c: 4, r: 4 }); root2(g, [[74, -22.4], [94, -22.4], [92, -25.6, 2], [84, -28], [74, -27.2]], -19, 11.5, 2.3); g.plate([[-18.4, mz - .2], [77, mz - .2], [77, -27.4], [66, -26.6], [50, -27.6], [36, -36], [30, -42], [-6, -40], [-14, -28]], -11.4, 11.4, { b: .8 });
    g.plate([[-25.4, -19.6, .8], [-19.6, -15.8, 4], [-16, -13], [30, -14], [44, -36], [44, -53, 4], [36, -58, 8], [31, -65, 8], [28, -76], [25, -90], [21.6, -106], [20.6, -113.6, 1.4], [-28, -113.6, 1.6], [-30, -110, 2], [-28, -101, 20], [-22, -80, 20], [-16, -64, 20], [-10, -50, 14], [-8, -40, 10], [-10, -31, 8], [-16.6, -24, 6]], -10, 10, { b: 2.4, round: 3, bh: 2.4 });
    const P = [[-1, -19, 2], [31.6, -19, 1.6], [28.6, -34, 6], [20, -71, 20], [12, -111, 1.6], [-27, -111.6, 2], [-26, -103, 8], [-20.6, -84, 20], [-13.4, -64, 14], [-7, -49, 10], [-4.6, -38, 8], [-3.4, -26, 6]]; panels(g, P, 9.6, 16.8, 4, 5, 'smooth');
    flat(g, [[4, -25, 1.4], [23, -25, 1.4], [24, -28, 1.4], [20.6, -46], [14.6, -76], [8, -104, 1.6], [-20, -105, 1.6], [-20.6, -101, 1.6], [-15.6, -83], [-8.6, -64], [-2, -47], [1, -32]], 16.8, 'checkerPoly');
    g.near(() => { g.both(() => g.is(M, () => screw(g, [-6.4, 15.8, -65], [0, 1, 0], 3.6, 1.2, { slot: true }))); });
    guard(g, [[98, -24], [88, -29], [84.4, -36, 6], [83.6, -43, 6], [80, -49.6, 6], [74, -53, 5], [66, -53.8], [44, -53.6, 5], [34, -58], [32, -42], [42, -25], [84, -23]], [[44.4, -31.6], [50, -28], [60, -26.6], [70, -26.8], [77, -28.8], [81.2, -33.6], [82, -40], [79.6, -46.4], [74.4, -50.4], [66, -51.4], [53, -51.4], [45.6, -48], [41.6, -42], [41.4, -36.4]], 4.4, 1);
    g.on('trig', () => g.is(M, () => blade(g, [[62, -26], [57.2, -31], [55.4, -37], [57.4, -43], [63.4, -49.6]], [[61, -50], [54, -44], [50.4, -36], [46.4, -31.6], [46, -26]], 3.6, 1)));
    g.on('stop', () => g.is(M, () => g.plate([[27, -10.2, 1], [40, -10.2, 1], [58, -11, 3], [71, -9.8, 3], [72, -14, 3], [58, -15.6, 3], [40, -14, 2], [28, -15, 1.4]], -14.7, -12.5, { b: .6 })));
    g.near(() => { for (const y of [1, -1]) g.is(M, () => { g.plate([[-16, -11.8, 3], [-9, -11.6, 3], [-1, -14, 6], [10.6, -11.4, 1.4], [12, -14.4, 1.4], [4, -18, 4], [-6, -19.6, 4], [-14, -19.4, 3]], y > 0 ? 11.3 : -14.2, y > 0 ? 14.2 : -11.3, { b: .7 }); }); pin(g, 70, -12, 0, 11.4, 2.5, { out: 1, dish: .4 }); pin(g, 56.6, -21, -11.4, 11.4, 1.6, { out: .2, dish: .3 }); g.lathe([[-14.4, 0], [-14.4, 4, .6], [-11, 4], [-11, 0]], { ax: 'y', y: 35, z: -44, n: 18 }); screw(g, [35, 10.2, -44], [0, 1, 0], 3.6, .8, { slot: true }); });
    hammer(g, s, [[-30, 5.4, .8], [-29, 7.6, 1], [-21, 5.6, 4], [-15.4, 9.6, 2], [-12.6, 9.2, 1], [-11, -2, 4], [-9.6, -11, 2], [-15, -12, 2], [-17.8, -3, 5], [-21.4, 2, 4], [-28, 3.8, 2]], 3.8, -12.4, -10.4, { mat: M });
    clip(g, s, { xf: 27.4, z: -8.2, a: .27, l: 33, w: 8.8, bw: 11, round: '9', b, top: -10, nz: -10.2, mat: 'blued', base: [[-19, -114.2], [21, -114.8], [22.6, -115.6, .6], [22, -117.6, .6], [-18, -117, .8]] });
  }

  /* The Tokarev of 1933: a Colt with everything left out that could be */
  function tokarev(g     , s     ) {
    const M = 'blued', R = s.radius * 1000, Z = 15.4, x1 = 165.4, end = 169.4, br = 6.9, b = end - 116, mz = -9.8, n = g.far ? 10 : 26;
    const O      = { x0: -13, x1, w: 11.7, top: 11, bot: mz, t: 2.6, R: dome(11.7, mz, 2, 11, 3), br: 8.2, breech: b, block: -5.2, shoulder: [[0, 8.2], [7, 7.4], [9.2, 3]], port: [b - .8, b + 33, 2.4, -3.6], pr: 1.4, mat: M }; slide(g, O); rails(g, O, -18, 70);
    g.on('slide', () => {
      g.is(M); const Q = bake(dome(11.7, mz, 2, 11, 3), g.far); g.loft([G.capped(-24.8, Q, -5.4), G.capped(-23.6, Q, -.6), G.capped(-20.6, Q, 4.2), G.capped(-16.4, Q, 8), G.capped(-12.9, Q, 10)], { c0: .7 });
      g.plate([[-8.8, mz + 1], [8.8, mz + 1], [8.8, -15, 3], [6.6, -19.4, 4], [2.4, -21.6, 3], [-2.4, -21.6, 3], [-6.6, -19.4, 4], [-8.8, -15, 3]], 119.4, x1, { ax: 'x', b: .7, holes: g.far ? [] : [g.circle(0, -14.6, 5)] });
      g.near(() => { for (const y of [11.7, -11.7]) { rows(7, (i) => { cut(g, [-15.6 + i * 6.2, 2], [-15.6 + i * 6.2, mz + .3], y, 3.4, .3); cut(g, [-12.4 + i * 6.2, 2], [-12.4 + i * 6.2, mz + .3], y, 1.1); }); seam(g, [[119, -9.4], [121, -5.6], [126, -3.6], [x1 - 1, -3.4]], y, .6); } });
      g.spin([[x1 - 3, 8.6], [x1 + 2.6, 8.6, .8], [x1 + 2.6, br + .3], [x1 - 2, br + .3]], { n }); g.lathe([[x1 - 2, 0], [x1 - 2, 4.8], [x1 + 1.4, 4.8, .8], [x1 + 1.4, 0]], { z: -14.6, n: g.far ? 8 : 20 });
      rear(g, [[-.4, 9.6], [.2, Z, .4], [1.8, Z, .5], [4.6, 12.6, .8], [4.8, 9.6]], 7, .9, 2.6, Z); front(g, [[R - 3, 9.6], [R - 1.4, Z, .5], [R + 4.6, Z - .6, 1], [R + 6, 9.6]], .9, Z);
    });
    barrel(g, { breech: b, hood: [32, 7.9, 10.4, 7.6, 4.4], br, rb: 3.94, end, steel: 'oiled', tube: 'steel' });
    g.outlet('port', [b + 16, 7.4, 8], [-.18, .72, .67], 8, 1, 1, 1);
    g.is(M); channel(g, 64, 118.4, 11.2, mz - .2, -23.8, 1.9, { c: 4, r: 3 }); root2(g, [[64, -22.2], [92, -22.2], [90, -23.8, 2], [82, -26], [64, -25]], -18.8, 11.3, 2); g.plate([[-24.8, mz - .2], [65.6, mz - .2], [65.6, -25], [60, -24.6], [48, -25], [38, -32], [30, -44], [-6, -40], [-14, -28], [-20, -22.6], [-24, -18, 4]], -11.2, 11.2, { b: .8 });
    g.plate([[-14, -16], [30, -16], [42, -38], [42, -52.4, 4], [35.6, -54.8, 5], [32, -60, 6], [28.6, -70], [24.6, -86], [21.6, -101], [20.8, -105, 1], [-23.4, -104.4, 1.4], [-24.2, -101, 2], [-21.6, -92, 20], [-17, -76, 20], [-13, -60, 20], [-11, -47, 14], [-10.8, -36, 10], [-13, -29, 8]], -9.4, 9.4, { b: 2.2, round: 3, bh: 2.2 });
    const P = [[-1.6, -24, 5], [3, -20.8, 3], [23, -20.8, 4], [29.4, -26, 5], [29, -36, 8], [23.6, -61, 20], [17.6, -88, 20], [13.4, -103, 1.6], [-8.6, -103, 1.6], [-19.6, -86, 2], [-14.4, -66, 20], [-9, -45, 20], [-4.4, -31, 10]]; panels(g, P, 9, 14.6, 3.4, 4, 'smooth');
    g.near(() => { for (const y of [14.6, -14.6]) rows(12, (i) => { const u = (i + .7) / 12.4, xa = -1 + u * 27, k = i < 4 ? .4 + i * .16 : 1; cut(g, [xa, -24.6], [xa - 24 * .75 * k, -24.6 - 74 * k], y, 1.7); }); g.is('smooth', () => g.both(() => { g.lathe([[13, 0], [13, 10.4, .4], [15.3, 10.4, .6], [15.3, 9.2, .4], [14.9, 9], [14.9, 0]], { ax: 'y', y: 5.6, z: -61.6, n: 30 }); const q             = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, r = i % 2 ? 3.3 : 8.4; q.push([5.6 + r * sin(a), -61.6 + r * cos(a), .2]); } g.plate(q, 14.6, 15.7, { b: .5 }); })); });
    guard(g, [[96, -23], [87, -26.6], [82.4, -32.6, 6], [79.6, -41, 6], [76.6, -47.6, 6], [71, -51.4, 6], [63, -53.2, 5], [46, -52.4, 4], [36, -56], [32, -40], [42, -22], [84, -20]], [[41.6, -34], [44.6, -27.6], [51, -24.8], [62, -24.6], [71.6, -25.4], [76, -29.4], [77, -36], [75, -43.6], [69.6, -49], [61, -50.6], [47, -49.6], [41.6, -44]], 4.6, 1);
    g.on('trig', () => g.is(M, () => blade(g, [[53, -24], [55.8, -28], [53.6, -34], [53.6, -41], [57, -46.6], [59.6, -49.6]], [[52, -49.8], [45, -47.4], [42, -41], [42.4, -33], [47, -24]], 4.2, .8)));
    g.on('stop', () => g.is(M, () => g.plate([[28.6, -9.6, 1], [33, -9.8, 1], [36, -12, 2], [58, -11.6, 4], [64, -14.2, 3], [63.4, -18, 3], [57, -19.6, 3], [46, -17.4, 4], [33, -15.8, 2], [29.6, -13.6, 1.4]], -13.6, -11.1, { b: .6 })));
    g.near(() => { g.is(M, () => g.lathe([[-13.4, 0], [-13.4, 2.6, 1.4], [-11, 3.2, .4], [-11, 0]], { ax: 'y', y: 33, z: -43.6, n: 16 })); g.is(M, () => g.plate([[56, -14.6, .6], [66, -14.6, .6], [66, -12.4, .6], [56, -12.4, .6]], 11.1, 12.6, { b: .3 })); text(g, 'CB 1174', [-2, -11.23, -15.4], [0, -1, 0], [0, 0, 1], 3); });
    { const q             = [], m = g.far ? 7 : 22; for (let i = 0; i <= m; i++) { const a = -1.7 + i / m * 3.3, r = i % 2 && !g.far ? 5 : 5.8; q.push([-9.4 + r * sin(a), 9.2 + r * cos(a), .1]); } hammer(g, s, q.concat([[-6, 0, 2], [-7, -9, 2], [-12, -9, 2], [-13.4, 2, 3]]), 3.4, -9.4, -8, { mat: M }); }
    clip(g, s, { xf: 28.4, z: -8.4, a: .24, l: 37, w: 7, bw: 9, round: '7.62x25', b, top: -10, lip: 1.4, nz: -10.6, mat: 'blued', base: [[-20, -105.4], [20, -106.4], [22, -106.6, .6], [21.6, -109.6, .6], [-20, -108.4, .8]] });
  }

  /* The Makarov: the spring round a fixed barrel, and one wrapped grip */
  function makarov(g     , s     ) {
    const M = 'blued', R = s.radius * 1000, Z = 13.4, x1 = 139.4, end = 138, br = 6.2, b = end - 93.5, mz = -12.6, w = 10.9;
    const D = (k        , lo        , top        ) => bake(dome(w * k, lo, 1.6, top, 3), g.far), st = (x        , L     ) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L });
    const O      = { x0: -5, x1: 107, w, top: 10.4, bot: mz, t: 2.4, R: dome(w, mz, 1.6, 10.4, 3), br: 8.4, breech: b, block: -5.2, shoulder: [[0, 7.8], [6, 7.2], [8.6, 3]], port: [b + .4, b + 25, 4.6, -2.6], pr: 3, mat: M }; slide(g, O); rails(g, O, -14, 72);
    g.on('slide', () => {
      g.is(M); const Q = D(1, mz, 10.4); g.loft([G.capped(-21, Q, -9), G.capped(-19.4, Q, -6), G.capped(-14, Q, 0), G.capped(-8, Q, 6.6), G.capped(-4.9, Q, 9.8)], { c0: .6 });
      /* its nose, a ring round barrel and spring, drawn in towards the muzzle */
      const N = (k        , lo        , top        )             => { const q             = [], m = g.far ? 12 : 30; for (let i = 0; i < m; i++) { const a = i / m * 2 * PI, y = sin(a), z = cos(a); q.push([w * k * Math.sign(y) * Math.pow(abs(y), .86), (z > 0 ? top : -lo) * Math.sign(z) * Math.pow(abs(z), .8), -1]); } return q; };
      g.loft([st(104, N(.98, mz - .6, 10.3)), st(112, N(.98, -13.4, 10.3)), st(122, N(.96, -14.6, 10.1)), st(131, N(.94, -14.6, 9.8)), st(135, N(.9, -14, 9.2)), st(138, N(.8, -12, 7.8)), st(x1, N(.7, -9.6, 6.8))], { c0: .3 }); g.plate(N(.7, -9.6, 6.8), x1 - 2, x1, { ax: 'x', b: 0, lo0: true, holes: [g.circle(0, 0, br + .4)] });
      g.near(() => { for (const y of [w, -w]) { rows(19, (i) => cut(g, [3.6 + i * 2.35, 1.6], [-2 + i * 2.35, mz + .3], y, 1.2)); } g.is(M, () => { g.plate([[-1, -4.4, 1.4], [2, 2, 2.6], [7, 3.6, 2.6], [13.6, 1.6, 1.2], [14, -1, 1.2], [7, -2.6, 2.6], [3, -5.4, 2]], -13.4, -10.7, { b: .7 }); g.plate([[b - 14, 7, .8], [b + .2, 6.4, .3], [b + .2, 9, .3], [b - 14, 9.2, .8]], 6.6, 8.6, { b: .3 }); }); });
      rear(g, [[-2, 9.4], [-.4, 11, .6], [.2, Z, .3], [2, Z, .4], [3, 11, .6], [4.6, 9.4]], 7, .85, 2.2, Z); front(g, [[R - 3, 9], [R - 1.6, Z, .5], [R + 1.6, Z - .2, .8], [R + 4, 9]], .9, Z);
    });
    g.on('barrel', () => { g.is('steel'); g.lathe([[b, 4.7], [b, 7.6, .5], [b + 24, 7.6, .8], [b + 25, br], [end - 4, br]].concat([[end - 4, 4.7]]), { n: g.far ? 8 : 22, in: .2 }); crown(g, end - 4, end, br, 4.62, { round: .6 }); });
    g.outlet('port', [b + 12, 5, 8.6], [-.18, .6, .78], 8, 1, 1, 1);
    g.is(M); g.both(() => g.plate([[63, mz - .3], [98, mz - .3, 1], [103, -16], [103, -21], [63, -21]], 8.2, 10.9, { b: .8 })); g.plate([[63, -15.4], [108, -15.4], [114, -15.6, 2], [115.4, -17, 2], [112.6, -19.8, 3], [98, -21, 4], [84, -23], [63, -24]], -8.4, 8.4, { b: .8 });
    g.plate([[-22, mz - .3], [66.4, mz - .3], [66.4, -23.6], [70, -23.4], [56, -26], [46, -36], [38, -40], [-4, -36], [-10, -30, 6], [-18, -27, 5], [-22.4, -23, 3]], -10.9, 10.9, { b: 1 });
    g.plate([[20, -30], [44, -30], [50, -45], [50, -52.4, 3], [42, -55.4, 6], [37.4, -61, 6], [35.4, -73], [34, -88], [32.8, -106, 1.4], [18, -106.4]], -8.6, 8.6, { b: 1.6, round: 2, bh: 1.6 });
    const A = [[-9.6, -29.6], [-7.6, -33.6], [-6.8, -39], [-9.4, -48], [-14, -60], [-18, -72], [-21.4, -85], [-23.4, -97], [-23.8, -106]], B = [[38, -26.6], [40.4, -33], [38.4, -42], [33.4, -50], [31.4, -61], [30, -73], [29, -85], [28, -97], [27.4, -106]], W = [13.4, 14.4, 14.9, 15.1, 15.2, 15.2, 15.2, 15.1, 14.8]; g.is('bakeliteDark'); form(g, [[4, -26.4]].concat(A), [[30, -23.4]].concat(B), [11.4].concat(W), { p: 2.8, smooth: 3, c0: .5, c1: .8 });
    g.near(() => { field(g, A, B, W, 2.8, .32, .96, -.66, .7, { lift: .1 }); g.both(() => { g.lathe([[14.4, 0], [14.4, 8.4, .4], [15.8, 8.4, .6], [15.8, 7.2, .4], [15.3, 7], [15.3, 0]], { ax: 'y', y: 4.4, z: -78, n: 28 }); const q             = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, r = i % 2 ? 2.5 : 6.4; q.push([4.4 + r * sin(a), -78 + r * cos(a), .2]); } g.plate(q, 15.2, 16.1, { b: .4 }); }); g.is(M, () => screw(g, [-19.4, 0, -78], [-1, 0, .3], 3.4, .8, { slot: true })); });
    g.is(M); guard(g, [[104, -18], [96.6, -23, 3], [96.6, -31, 6], [94.6, -41, 6], [90, -48.6, 6], [84, -52, 5], [70, -55, 6], [56, -54.4, 5], [46, -55, 4], [44, -30], [54, -20]], [[48.6, -34], [52.4, -28.6], [59, -25.4], [70, -24.4], [82, -25.4], [89, -29], [92.6, -35], [91.6, -42], [87.4, -47.4], [81.4, -49.6], [66, -52.2], [54.6, -50.8], [50, -46.4], [48.4, -40]], 4.8, 1);
    g.on('trig', () => blade(g, [[68, -23.4], [68.6, -30], [72, -36.6], [78, -41], [84.4, -42]], [[84.4, -43.6], [76, -43], [69, -39], [65.8, -31.6], [60, -28.6], [57, -25]], 3.2, 1));
    g.on('stop', () => g.plate([[38, -13, 1], [58, -13.4, 1.4], [59, -16, 1.4], [50, -17, 2], [38.4, -16.6, 1.4]], -12.9, -10.8, { b: .5 }));
    { const q             = [], m = g.far ? 8 : 26; for (let i = 0; i < m; i++) { const a = -2.3 + i / m * 5, r = i % 2 && !g.far ? 4.7 : 5.4; q.push([-15.6 + r * sin(a), 1.4 + r * cos(a), .1]); } hammer(g, s, q.concat([[-9, -6, 3], [-9, -13, 2], [-14, -13, 2], [-15, -5, 3]]), 3.4, -11.4, -11.4, { mat: M }); }
    clip(g, s, { xf: 33.4, t: 36, z: -8, a: .2, l: 28.6, w: 7, bw: 10.6, round: '9x18', b, top: -12.9, lip: .8, nz: -10.2, mat: 'blued', base: [[-22, -107], [33, -107], [37, -108, .8], [36.6, -110.6, .8], [-22, -110.4, 1]] }); g.near(() => g.is(M, () => g.plate([[-26, -100, 1], [-22, -98, 1], [-20.6, -107, .6], [-20.6, -110, .6], [-25, -110, 1]], -6, 6, { b: .5 })));
  }

  /* The Beretta 92: the top of its slide cut away, so that most of the barrel is bare */
  function beretta(g     , s     ) {
    const M = 'sheet', F = 'anod', R = s.radius * 1000, Z = 13.6, end = 176.6, br = 7, b = end - 125, n = g.far ? 9 : 26, st = (x        , L     ) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L });
    g.on('slide', () => {
      g.is(M); const H = bake(both([[14, -11.6, .3, 1], [14, .2, 1, 2], [10.4, 1.4, 1.2, 1], [9.8, 6, 3, 2], [6, 9.9, 3.4, 2]]), g.far);
      g.loft([G.capped(-24.6, H, -8.4), G.capped(-23, H, -4), G.capped(-18.6, H, .2), G.capped(-11, H, 3), G.capped(-6.6, H, 7.6), G.capped(-3, H, 9.4), G.capped(3, H), G.capped(14, H)], { c0: .8 });
      /* behind: solid over the breech block; in front: two rails and the ring that joins them */
      g.skin(H, 13.9, b + 4, 3.4, [{ y: 0, z: -11.6, x: (b + 18) / 2, at: rect(-9, -(b - 16) / 2, 9, (b - 16) / 2, 1), o: .4 }], { no0: true, in: .16, b1: .4 }); g.is('oiled', () => g.plate([[-10.4, -5, .4], [10.4, -5, .4], [10.4, .2], [7, 1], [6, 6.6, 1], [-6, 6.6, 1], [-7, 1], [-10.4, .2]], 12, b, { ax: 'x', b: .3, lo0: true }));
      g.is(M); g.both(() => g.plate([[-11.6, 0, .3], [1.2, 0, .8], [1.2, 0], [-11.6, 0]].map((p, i) => [[b + 3, -11.6], [b + 3, 1.2, .3], [154, 1.2], [154, -11.6]][i]), 9.9, 14, { b: .5 }));
      const N = both([[14, -11.6, 1, 1], [14, -1, 5, 3], [10, 6, 5, 3], [4, 8.8, 3, 2]]); g.plate(N, 153, 169.8, { ax: 'x', b: .9, holes: [g.circle(0, 0, br + .4)] });
      g.plate([[-8.8, -11], [8.8, -11], [8.8, -19, 3], [6.6, -24, 4], [2.4, -26, 3], [-2.4, -26, 3], [-6.6, -24, 4], [-8.8, -19, 3]], 156, 169.6, { ax: 'x', b: .8, holes: g.far ? [] : [g.circle(0, -18.4, 4)] });
      g.near(() => {
        for (const y of [14, -14]) rows(15, (i) => cut(g, [15.6 + i * 2.66, 0], [12.6 + i * 2.66, -11.3], y, 1.4)); g.is('oiled', () => g.plate([[b - 34, .4, 1], [b + 3.4, .4, .3], [b + 3.4, 4, .3], [b - 34, 4, 1]], 9.4, 10.9, { b: .3 }));
        text(g, s.cat === 'm9' ? 'U.S. 9MM M9' : 'MOD. 92 FS  9 PARA', [74, 14.03, -7], [0, 1, 0], [0, 0, 1], 3); text(g, '1048217', [118, -14.03, -7], [0, -1, 0], [0, 0, 1], 3);
        for (const y of [1, -1]) g.is(M, () => { g.lathe(y > 0 ? [[9, 0], [9, 5], [14.4, 5, 1], [14.4, 0]] : [[-14.4, 0], [-14.4, 5, 1], [-9, 5], [-9, 0]], { ax: 'y', y: -3, z: 3.2, n: 20 }); g.plate([[-4, -1.6, 2], [-3, 6, 3], [2, 6.4, 3], [11, 4.6, 1.4], [12.4, 1.8, 1.4], [8, -.6, 2]], y > 0 ? 13.2 : -16, y > 0 ? 16 : -13.2, { b: .8 }); }); g.is('red', () => g.frame([-1.4, -14, -6.6], [0, -1, 0], [0, 0, 1], () => g.rod(0, .05, 1.4, { n: 12 })));
      });
      rear(g, [[-1, 8.6], [1, Z, .4], [4, Z, .6], [6.6, 8.6]], 8.4, 1.65, 3, Z, { dots: 'white' }); front(g, [[R - 2.4, 7.6], [R - 1.4, Z, .4], [R + 1.6, Z, .8], [R + 7, 10, 1], [R + 9, 7.6]], 1.55, Z, 'white');
    });
    g.on('barrel', () => { g.is(M); g.plate([[-9.3, -7.4, 1], [9.3, -7.4, 1], [9.3, 4, 1], [6.4, 7.8, 2], [-6.4, 7.8, 2], [-9.3, 4, 1]], b + .2, b + 26, { ax: 'x', b: .6, holes: g.far ? [] : [g.circle(0, 0, 5)], deep: .2 }); g.spin([[b + 25, br], [end - 4, br]], { n }); crown(g, end - 4, end, br, 4.52, { round: .9 }); });
    /* the rod its spring is on: it stays with the frame, so it stands out through the slide's nose when the slide is back */
    g.lathe([[97, 0], [97, 3.5], [169.8, 3.5, .8], [169.8, 0]], { z: -18.4, n: g.far ? 7 : 16 });
    s.caseOut = { at: [(b + 14) / 1000, .003, .008 - s.sightH], dir: [-.15, .55, .82] }; g.outlet('port', [b + 10, 2, 9], [-.15, .35, .92], 9, 1, 1, 1);
    g.is(F); channel(g, 98, 154.6, 12.2, -11.8, -28.6, 2.2, { c: 5, r: 4 }); root2(g, [[98, -26.8], [115, -26.8], [112, -28.8, 2], [104, -29.6], [98, -32]], -22.6, 12.3, 2.3); g.is(M, () => g.both(() => g.plate([[-8, -12.6], [98, -12.6], [98, -9.6], [-8, -9.6]], 8.7, 9.9, { b: .1 }))); g.plate([[-26, -12], [101, -11.8], [101, -31], [96, -33], [84, -31.6], [50, -31.4], [38, -36], [30, -44], [-10, -44], [-20, -34]], -12.2, 12.2, { b: .9 });
    g.plate([[-40.6, -25, 2], [-37, -21.8, 3], [-31.6, -21.4, 4], [-27.4, -18, 4], [-25.6, -12], [20, -13], [36, -40], [36, -60.6, 4], [30, -62.4, 6], [26, -68, 6], [21, -84], [17.4, -98], [15, -113], [13.6, -120, 2], [-40.6, -120, 2.4], [-43.6, -115, 3], [-43.2, -107, 20], [-41, -96, 20], [-36.6, -83, 20], [-30.6, -71, 20], [-24, -58, 14], [-19.6, -47, 10], [-20, -39, 8], [-25, -32.4, 6], [-33, -29, 5], [-39, -27.8, 1.6]], -10.6, 10.6, { b: 2.6, round: 3, bh: 2.6 });
    const P = [[-24.6, -12.8, 1], [34, -12.8, 1], [35.4, -15, 1.4], [30.4, -30, 10], [25, -44, 6], [19.6, -50, 4], [17.4, -58, 8], [10.6, -84, 20], [3, -116, 1.6], [-36, -116, 2], [-38.4, -111, 3], [-35, -95, 20], [-28, -78, 20], [-21, -62, 14], [-17.6, -48, 10], [-19, -36, 10], [-23, -23, 8]]; panels(g, P, 10.2, 17.4, 4.6, 5.6, 'smooth');
    flat(g, [[-1, -27, 2], [22.6, -27, 2], [24, -30, 1.4], [20, -41, 4], [13.4, -50, 6], [11, -60], [4, -88], [-1.6, -110, 1.6], [-32.6, -110, 1.6], [-33.6, -106, 2], [-29, -90], [-21, -71], [-12.6, -52, 8], [-9.6, -38, 6]], 17.4, 'checkerPoly');
    g.near(() => g.both(() => { for (const [x, z] of [[5, -39], [-14, -102]]) g.is(M, () => screw(g, [x, 16.6, z], [0, 1, 0], 4, 1.2, { slot: true })); g.is('smooth', () => g.lathe([[16.6, 0], [16.6, 7.2, .3], [18, 7.2, .5], [18, 5.8, .3], [17.6, 5.6], [17.6, 0]], { ax: 'y', y: -7, z: -76, n: 26 })); }));
    guard(g, [[108, -27], [98, -33, 5], [92, -42, 8], [88, -58, 1.6], [82, -61.6, 4], [73, -65, 6], [60, -67, 6], [48, -66, 5], [38, -63.4, 6], [30, -63], [24, -70], [24, -46], [34, -28], [96, -26]], [[36, -36.6], [42, -32.8], [52, -31.4], [74, -31.6], [80, -34.8], [83.8, -41], [84, -47.4], [81, -54], [73.6, -59], [60, -62], [48, -61], [40, -57.6], [34, -52], [31.8, -46], [33, -40.4]], 5.6, 1.2);
    g.is(M); g.on('trig', () => blade(g, [[54.6, -31], [53.8, -38], [56, -46], [60.6, -52.4], [66.4, -57.4]], [[66, -59], [58.6, -55.4], [53, -48.6], [49.4, -40], [47, -34], [47.4, -31]], 3.8, 1.2));
    g.on('stop', () => g.plate([[20, -12.6, 1], [34, -12.6, 1], [40, -14.4, 3], [66, -13.6, 2], [67, -17, 2], [46, -18, 3], [33, -18.4, 3], [21, -17.4, 1.4]], -16.3, -14.1, { b: .6 }));
    g.near(() => {
      g.plate([[33, -20, 1.4], [43, -14.6, 4], [58, -14.4, 3], [61.4, -17.4, 2.4], [61, -21, 2.4], [55, -22.8, 3], [40, -23.4, 4], [33.4, -22.8, 1]], 12, 13.6, { b: .5 }); pin(g, 79.4, -17.6, 0, 12.2, 4.2, { out: 1.2, dish: .5 }); g.plate(pad(10, 5.4, 2.4, 85, -25.8), 12, 13.2, { b: .5 }); g.plate([[74, -14, 1], [88, -14, 1], [90, -18, 2], [84, -21.6, 3], [76, -21, 2]], -14.4, -12, { b: .6 }); pin(g, 53.4, -27.4, -12.2, 12.2, 1.7, { out: .2, dish: .3 });
      g.both(() => g.lathe([[9, 0], [9, 5.2], [14.6, 5.2, 1], [14.6, 0]], { ax: 'y', y: 22.4, z: -54, n: 20 })); g.wire([[-34, 0, -119], [-39, 0, -126], [-35, 0, -130], [-28, 0, -126], [-28, 0, -119]], 1.3, { r: 2.4, n: 7 });
    });
    hammer(g, s, [[-25, 6.6, 3], [-22, 9, 3], [-15.6, 7.4, 3], [-11, .6, 5], [-9, -9, 3], [-14, -13, 3], [-19, -8, 4], [-22.6, .6, 4]], 4, -13.6, -10.6, { mat: M, holes: [g.circle(-20.6, 4.6, 2.2)] });
    clip(g, s, { xf: 26.4, t: 50, z: -8.8, a: .3, l: 33.6, w: 9.6, bw: 12, round: '9', b, top: -12, nz: -10.6, mat: 'park', base: [[-40, -120.6], [12, -120.6], [15.4, -121.6, .8], [15, -124.6, 1], [-38, -124.4, 1.4]] });
  }

  /* The Walther P38: a long bare barrel, the sight on its end */
  function walther(g     , s     ) {
    const M = 'blued', R = s.radius * 1000, Z = 13.4, end = R + 12, br = 6.4, b = end - 125, n = g.far ? 9 : 26;
    g.on('slide', () => {
      g.is(M); const H = bake(both([[13, -18.6, .4, 1], [13, -2.6, 1, 2], [10.8, -1, 1, 1], [10.4, 4.6, 5, 3], [5, 9.8, 5, 3]]), g.far), e = b;
      g.loft([G.capped(-13.6, H, -4), G.capped(-12.6, H, 1.6), G.capped(-10, H, 6.6), G.capped(-7, H, 9), G.capped(-3, H), G.capped(12, H)], { c0: .8 });
      g.skin(H, 11.9, e + 3, 3.2, [{ y: 0, z: -18.6, x: (e + 16) / 2, at: rect(-9, -(e - 14) / 2, 9, (e - 14) / 2, 1), o: .4 }], { no0: true, in: .16, b1: .4 }); g.is('oiled', () => g.plate([[-9.4, -5, .4], [9.4, -5, .4], [9.4, -2], [7, 3], [4, 6.8, 1], [-4, 6.8, 1], [-7, 3], [-9.4, -2]], 10, e, { ax: 'x', b: .3, lo0: true }));
      g.is(M); g.both(() => g.plate([[e + 2, -18.6], [e + 2, -1.6, .4], [119, -1.6], [119, -18.6]], 9, 13, { b: .6 }));
      const N = both([[13, -18.6, 1, 1], [13, -3, 5, 3], [10, 6, 6, 3], [4, 9.6, 4, 2]]); g.plate(N, 116, 126.8, { ax: 'x', b: 1, holes: [g.circle(0, 0, 8.4)] }); g.plate([[-13, -9.6], [13, -9.6], [13, -18.6, 1], [-13, -18.6, 1]], 116.4, 126.4, { ax: 'x', b: .8 });
      g.near(() => {
        g.is('sheet'); for (const y of [13, -13]) rows(11, (i) => { const x0 = 3.4 - i * 2.2, k = max(0, (-8 - x0) / 13); if (k < .8) cut(g, [x0 + 13 * k, -2.8 - 15.4 * k], [x0 + 13, -18.2], y, 1.2); });
        g.is(M, () => { g.lathe([[-14.8, 0], [-14.8, 5.4, 1], [-10, 5.4], [-10, 0]], { ax: 'y', y: 15, z: -1, n: 22 }); g.plate([[8, -2, 3], [14, 4, 5], [20, 1.4, 4], [24, -3, 3], [33, -2.6, 1.4], [34, -5.4, 1.4], [24, -6.4, 3], [14, -6.4, 4]], -15.4, -12.4, { b: .7 }); }); rows(4, (i) => cut(g, [26 + i * 2, -2.8], [26 + i * 2, -5.8], -15.4, .8));
        text(g, 'P.38', [110, -13.03, -12], [0, -1, 0], [0, 0, 1], 5, { mat: 'white' }); text(g, '5085', [48, -13.03, -11], [0, -1, 0], [0, 0, 1], 3.6); seam(g, [[52, 3.8], [66, 3.8]], 10.5, .7); seam(g, [[52, 3.8], [66, 3.8]], -10.5, .7);
      });
      rear(g, [[-.6, 5], [-.6, Z, .4], [4.6, Z, .8], [7, 9.6, 1], [7, 5]], 6.6, .9, 2.6, Z);
    });
    g.on('barrel', () => { g.is(M); g.plate([[-8.6, -9, 1], [8.6, -9, 1], [8.6, 3.6, 2], [5, 7.4, 3], [-5, 7.4, 3], [-8.6, 3.6, 2]], b + .2, b + 24, { ax: 'x', b: .6, holes: g.far ? [] : [g.circle(0, 0, 5)], deep: .2 }); g.spin([[b + 23, 7.4], [118, 7.6], [127.6, 8, .6], [129, 7.8, .4], [130.4, 7.4, .6], [170.6, 6.5, .4], [171.4, 7.1, .5], [end - 4, 7.1]], { n }); crown(g, end - 4, end, 7.1, 4.52, { round: 1 }); front(g, [[R - 4.6, 5.6], [R - 1.4, Z, .5], [R + 1, Z, .6], [R + 6.6, 7.6, 1], [R + 7.4, 5.6]], .95, Z); });
    s.caseOut = { at: [(b + 14) / 1000, -.003, .008 - s.sightH], dir: [-.1, -.7, .7] }; g.outlet('port', [b + 12, -2, 9], [-.1, -.45, .89], 9, 1, 1, 1);
    g.is(M); g.plate([[-13.4, -18.8], [126, -18.8], [125, -20.6, 1], [119.6, -22.6, 4], [113, -28.6, 5], [104, -31.8, 4], [92, -32.6], [62, -32], [50, -36], [40, -46], [-2, -42], [-10, -36.6, 5], [-20, -31.4, 5], [-24.4, -28.4, 2], [-23.6, -25.6, 2], [-18, -22, 5]], -11.6, 11.6, { b: 1.2 });
    g.plate([[24, -34], [44, -34], [52, -52], [50, -59, 3], [44.6, -61.6, 4], [42, -68, 4], [38.6, -86], [34.6, -106], [33.6, -118, 1.6], [16, -118]], -8.8, 8.8, { b: 1.6, round: 2, bh: 1.6 });
    const A = [[-9.6, -20.6], [-8.8, -28], [-4.6, -36], [-2, -43.6], [-2.8, -52], [-7, -62], [-12.6, -75.6], [-16.8, -90], [-19, -104], [-19.4, -115]], B = [[37.6, -20.6], [38, -27], [44, -34.6], [43.6, -43.6], [41, -56], [38.6, -68], [35.6, -82], [32.6, -96], [30, -109], [29.4, -118]], W = [12.6, 14, 15.4, 16.2, 16.6, 16.8, 17, 17, 16.8, 16.4], rb = ribs(.27, .985, 23, .55, .3); g.is('plumDark'); form(g, A, B, W, { p: 2.7, smooth: 3, c0: .6, c1: 1, ...(g.far ? {} : rb) });
    g.near(() => { g.both(() => g.is(M, () => screw(g, [3.6, 15.4, -64.4], [0, 1, 0], 4, 1.2, { slot: true }))); g.is(M, () => g.wire([[-8, -14.6, -104], [-6, -17.6, -106], [4, -17.6, -112], [6, -14.6, -113]], 1.4, { r: 2, n: 7 })); });
    g.is(M); guard(g, [[108, -30], [99.6, -34], [96, -41, 6], [92, -51.4, 8], [85, -58.4, 8], [75, -62, 6], [64, -61.8, 6], [52, -59.4, 5], [44, -62], [42, -42], [54, -29], [96, -29]], [[48.6, -43], [50.8, -36.6], [56.6, -33], [66, -32], [84, -32.4], [90, -34], [93.4, -38], [92.8, -44], [89.4, -51], [82.6, -56.4], [73, -59], [62, -58.4], [52.4, -55], [48.6, -49.4]], 4.8, 1);
    g.on('trig', () => blade(g, [[70, -31.6], [69, -40], [72, -48.6], [78.6, -53.6], [84.8, -54.4]], [[84.8, -56], [77, -56.2], [70, -52.4], [66, -44.4], [65.4, -37], [60.6, -34.6], [60.4, -31.6]], 3.4, 1));
    g.on('stop', () => { g.plate([[40, -24.6, 1], [55, -25, 1], [55.4, -28.6, 1], [40, -28.8, 1]], -13.8, -11.4, { b: .5 }); });
    g.near(() => { g.plate([[95, -19, 1], [104, -18.9], [117.4, -19, 1.4], [113, -24.8, 1.4], [103, -25, 1], [95, -22.6, 1]], -13.8, -11.4, { b: .6 }); g.plate([[42, -20, 2], [56, -19.4, 3], [69, -24, 3], [72, -28.6, 3], [68, -30.4, 2], [56, -23.4, 4], [44, -23.4, 2]], -12.4, -11.4, { b: .4 }); pin(g, 68.6, -28, -11.6, 11.6, 1.6, { out: .3, dish: .3 }); });
    hammer(g, s, [[-22, 4.4, .8], [-21, 6.6, 1], [-17, 7, 3], [-12.6, 3.6, 3], [-10.4, 5, 1], [-8.4, -4, 3], [-7.4, -14.6, 2], [-13, -15.6, 2], [-14.4, -5, 4], [-17.6, 1.6, 4]], 3.6, -9.6, -14, { mat: M });
    g.both(() => g.plate([[-6, -19.6], [118, -19.6], [118, -17], [-6, -17]], 8.2, 9.4, { b: .1 }));
    clip(g, s, { xf: 38.6, z: -9, a: .27, l: 32.4, w: 7, bw: 9.6, round: '9', b, top: -18.8, lip: 1, nz: -10.8, mat: 'blued', base: [[-18, -118.6], [30, -119], [35, -119.6, .8], [35, -122.4, 1], [-17, -122, 1.2]] });
  }

  /* ==== THE LUGER =========================================================================================================
     No slide: the barrel and a fork behind it run back a little way together, and a knee joint, straight and locked at the
     shot, is tripped upwards by the frame's ears and folds, drawing the breech block back. */
  function luger(g     , s     ) {
    const M = 'blued', R = s.radius * 1000, Z = 15.4, e = R - 203.5, end = 211.8 + e, b = end - 102, n = g.far ? 9 : 26, T = { p0: -3, k: 32, b: 75, z: 5.6 };
    s.toggle = { a: 1.44, p0: T.p0 / 1000, k: T.k / 1000, b: T.b / 1000, z: T.z / 1000 - s.sightH };
    g.on('barrel', () => {
      g.is(M); g.spin([[b - 2, 10], [132, 10, .8], [134, 9.4, .6], [137, 8.6, 1], [150, 7.8, -1], [170, 7.1, -1], [193, 6.6, .5], [195.4, 7.5, .6], [end - 4, 7.6]].map((p) => [p[0] + (p[0] > 140 ? e : 0), p[1], p[2]]), { n }); crown(g, end - 4, end, 7.6, 4.52, { round: 1.4 });
      front(g, [[R - 6, 6], [R - 4, 11, 1], [R - 1, Z, .6], [R + 1.4, Z - .4, .8], [R + 7, 9.4, 1.4], [R + 8, 6]], .9, Z);
      g.plate(both([[8.4, -10.4, 1, 1], [10.8, -8, 1, 1], [10.8, 5, 4, 3], [6, 11, 4, 3]]), 109.6, 132, { ax: 'x', b: .8, holes: g.far ? [] : [g.circle(0, 0, 5.2)], deep: .2 });
      g.both(() => g.plate([[-6, 9.6, 4], [27, 6, 6], [44, 9.2, 4], [110.4, 9], [110.4, -6], [-6, -6]], 8.8, 10.9, { b: .5 }));
    });
    const L = (P            , w        , t        ) => g.on(t, () => g.is(M, () => g.plate(P, -w, w, { b: .9 })));
    g.on('tglB', () => { g.is(M); g.plate([[66, -5, 1], [66, 0, 1], [b, 0], [b, -5, .6]], -8.4, 8.4, { b: .6 }); g.both(() => g.plate([[66, -.6], [66, 6, 3], [70, 10.6, 3], [76, 13, 3], [83, 13.6, 2], [84, -.6]], 6, 8.4, { b: .5 })); g.plate([[82, -.6], [82, 14, 1], [86, 13.4, 1.4], [90, 11, 2], [b, 10, .6], [b, -.6]], -8.4, 8.4, { b: .9 }); g.near(() => { g.is('soot', () => g.frame([b, 0, 0], [1, 0, 0], [0, 0, 1], () => g.spin([[.03, 5.2], [.03, 4.9]], { n: 16 }))); g.is('oiled', () => g.plate([[78, 13.4, 1], [88.6, 10.8, .6], [104, 9.8, .4], [104, 11.4, .4], [88, 14, 1.4], [80, 15, 1]], -2.4, 2.4, { b: .4 })); }); });
    L([[27.4, 4.6, 5], [30, 9.6, 4], [38, 12.4, 3], [60, 12.4, 4], [74, 10.4, 4], [79.4, 5.6, 5], [75, 1, 4], [54, .6], [32, .6, 4]], 5.8, 'tglF');
    g.on('tglR', () => { g.is(M); g.plate([[-7, 5.6, 5], [-5, 11, 4], [1, 13.6, 2], [20, 13.4, 3], [24, 11, 2], [24, .4], [2, -.6, 4], [-5, 1, 4]], -7.6, 7.6, { b: .9 }); g.both(() => g.plate([[22, 12.2, 1], [31, 11.4, 5], [37, 6.4, 5], [34, .8, 4], [22, .4]], 6.1, 7.6, { b: .4 })); rear(g, [[-1.6, 12], [-.4, Z, .3], [1.6, Z, .5], [3.6, 12]], 4.4, .8, 2, Z); });
    g.on('tglK', () => { g.is(M); for (const y of [1, -1]) { g.lathe((y > 0 ? [[10.9, 3.6], [10.9, 8.6, .6], [13, 9.6, .6], [18.6, 9.6, .8], [18.6, 4.2, .4], [17.6, 3.6]] : [[-18.6, 4.2, .4], [-18.6, 9.6, .8], [-13, 9.6, .6], [-10.9, 8.6, .6], [-10.9, 3.6], [-17.6, 3.6]]), { ax: 'y', y: T.k, z: T.z + 1, n: g.far ? 9 : 26, in: .3 }); g.lathe(y > 0 ? [[10, 0], [10, 4], [16.4, 4, .8], [16.4, 0]] : [[-16.4, 0], [-16.4, 4, .8], [-10, 4], [-10, 0]], { ax: 'y', y: T.k, z: T.z + 1, n: g.far ? 6 : 16 }); g.near(() => { for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI; g.frame([T.k + 9.5 * sin(a), y * 15.8, T.z + 1 + 9.5 * cos(a)], [sin(a), 0, cos(a)], [0, 1, 0], () => g.box(-.3, .35, -.5, .5, -2.4, 2.4, .2)); } }); } });
    s.caseOut = { at: [(b - 14) / 1000, 0, .012 - s.sightH], dir: [-.15, .1, 1] }; g.outlet('port', [b - 8, 0, 10], [-.12, .1, .98], 9, 1, 1, 1);
    /* THE FRAME: the ears behind that trip the knee, a flat body, a guard round as a ring, a grip raked well back */
    g.is(M); g.both(() => g.plate([[-9, -8], [-9.4, 3, 6], [-6.6, 10.4, 6], [0, 13.6, 6], [8, 13.6, 7], [15.4, 9.6, 8], [21, 1.4, 8], [27, -4.4, 6], [32, -6.2, 3], [40, -7], [40, -10]], 7.8, 11.2, { b: .8 }));
    g.plate([[-9, -6.4], [109, -6.4], [109, -10.6], [131, -10.8, 1], [131, -20, 3], [127.6, -25.4, 5], [121, -27.2, 4], [112, -28], [92, -26], [84, -24], [60, -28], [24, -34], [15.6, -31.6, 8], [9, -26, 8], [1, -22.4, 8], [-6, -19, 6], [-8.8, -13, 4]], -11, 11, { b: .9 });
    g.plate([[14, -26], [86, -22], [86, -44], [80, -47.6, 4], [73, -49.6, 6], [66, -57, 8], [56, -72], [46, -87], [37, -102, 20], [32, -114, 10], [30, -121, 1.6], [-6, -117, 1.6], [-13.6, -111.6, 3], [-15.6, -105, 5], [-14.6, -97, 6], [-12, -91, 3], [-2, -83, 12], [6, -71, 20], [14, -57.6, 20], [18.6, -48, 10], [18.4, -38, 8]], -9.4, 9.4, { b: 2, round: 3, bh: 2 });
    const P = [[27, -21.4, 1], [88, -21.4, 1], [85.6, -27, 5], [81, -36, 6], [74, -43.6, 6], [67, -52, 14], [56, -69, 20], [44, -87, 20], [35, -104, 14], [30.6, -117.6, 1.6], [15, -115.6, 2], [9.4, -109, 5], [1, -111, 3], [-10.4, -110, 2], [-11.6, -101, 5], [-8, -91.6, 6], [1, -80, 14], [10, -66, 20], [18, -51.4, 12], [20.6, -41, 10], [20, -31, 8]]; panels(g, P, 9, 16, 4.4, 5, 'checker');
    g.near(() => { g.both(() => g.is(M, () => screw(g, [6.6, 13.6, -106], [0, 1, 0], 4.6, 1.2, { slot: true }))); });
    guard(g, [[124, -24], [118.4, -28.6, 4], [118, -37, 10], [114, -45.4, 10], [106.6, -51, 10], [99, -52.8, 10], [90.6, -51, 8], [82, -48], [76, -48], [78, -24], [100, -20]], [[91.6, -26.4], [98, -24.8], [105.6, -24.8], [112, -28], [115.6, -34], [115.2, -41], [110.6, -47], [103, -50.2], [95, -49], [88.4, -44.6], [84, -37.6], [85, -30]], 4.8, 1);
    g.on('trig', () => g.is('straw', () => blade(g, [[95.6, -24], [92, -30], [91.8, -37], [94.2, -43], [99.4, -47.4]], [[98, -49], [90, -45], [86.6, -38], [86, -30], [89, -24]], 3.4, .9)));
    g.near(() => {
      g.plate([[79.6, 4.4, .8], [107.6, 4.4, .8], [107.6, -22, 1], [79.8, -20, 1]], -12.6, -10.8, { b: .6 }); text(g, '88', [96, -12.63, -9], [0, -1, 0], [0, 0, 1], 3.6); g.plate(pad(22, 6.8, 3, 119.6, -18.4), -12.8, -10.9, { b: .6 }); g.is('straw', () => { g.lathe([[-15, 0], [-15, 4.4, .6], [-11, 4.4], [-11, 0]], { ax: 'y', y: 113.6, z: -17.6, n: 18 }); g.lathe([[-14, 0], [-14, 5, .6], [-9, 5], [-9, 0]], { ax: 'y', y: 76.4, z: -41, n: 20 }); });
      g.frame([14.4, -11, -16.4], [.82, 0, -.57], [0, -1, 0], () => g.plate([[-14.6, 0, 1], [-14.6, 3.2, 1.4], [-6, 3.2, 1.4], [-4, 1.6, 1], [14, 1.6, 1.4], [14, 0]], -3.2, 3.2, { b: .6 })); g.is('white', () => text(g, 'GESICHERT', [23, -11.24, -4], [0, -1, 0], [-.6, 0, .8], 1.7)); pin(g, 7.6, .4, -11.2, 11.2, 1.7, { out: .3, dish: .3 });
      g.wire([[-7, 0, -16], [-12, 0, -18.6], [-10, 0, -22], [-4, 0, -20]], 1.3, { r: 2, n: 7 });
    });
    clip(g, s, { xf: 62.6, t: 47, z: -9, a: .561, l: 31.4, w: 7, bw: 9, round: '9', b, back: b - 44, top: -10.6, lip: 2.6, nz: -11.4, mat: 'steel', base: [[-6, -118], [26, -121.6], [24.6, -126, 1], [-6, -122.6, 1]] }); g.on('mag', () => g.is('alu', () => g.both(() => g.lathe([[7.6, 0], [7.6, 5], [11, 5, .8], [11, 0]], { ax: 'y', y: 8.6, z: -123.6, n: g.far ? 7 : 18 }))));
  }

  /* ==== THE .22 (Ruger Mark IV 22/45 Lite) ================================================================================
     A tube with a round bolt in the back of it. In front the tube is only a light sleeve with holes through it, and the steel
     barrel can be seen inside. */
  function ruger(g     , s     ) {
    const M = 'anod', F = 'poly', R = s.radius * 1000, Z = 23.4, n = g.far ? 9 : 26, end = 177.6, C = g.circle(0, .4, 12.6, g.far ? 12 : 36), tri = (up        ) => [[-6.4 * up, -4.6, 2.4], [6 * up, -1.6, 2.2], [6 * up, 1.6, 2.2], [-6.4 * up, 4.6, 2.4]];
    g.is(M); const W        = []; for (const y of [1, -1]) { rows(5, (i) => W.push({ y: y * 12.6, z: .4, x: 108.4 + i * 12.2, at: tri(i % 2 ? -1 : 1), o: .6 })); } W.push({ y: 11.8, z: 4.8, x: 59, at: pad(8.6, 19, 1.4), o: .4 });
    g.skin(C, -17, end - 2, 2.2, g.far ? [] : W, { in: .3, b0: .4, no1: true }); g.plate(C, end - 3, end - 1, { ax: 'x', lo0: true, b: .8, holes: [g.circle(0, 0, 8.4)] });
    g.is('steel'); g.spin([[70, 7.6], [end - 6, 7.6]], { n }); g.lathe([[68, 0], [68, 10.2], [76, 10.2], [76, 0]], { n }); g.is('sheet'); crown(g, end - 7, end, 8, 2.8, { round: 1 });
    g.outlet('port', [59, 12, 5], [-.1, .92, .37], 6, 1, 1, 1); s.caseOut = { at: [.054, .0125, .005 - s.sightH], dir: [-.1, .9, .35] };
    g.on('bolt', () => { g.is('steel'); g.lathe([[-16, 0], [-16, 9.8], [66, 9.8, .4], [66, 0]], { n }); g.is('sheet'); g.lathe([[-24.6, 0], [-24.6, 6, 1], [-22, 7, .6], [-17.4, 7, .6], [-17.4, 0]], { n: g.far ? 8 : 22 }); g.both(() => g.plate([[-24, -5.4, 1.4], [-24, 5.4, 1.4], [-17.6, 6.2, 1], [-17.6, -6.2, 1]], 5, 14.4, { b: 1 })); g.near(() => { for (const y of [14.4, -14.4]) rows(4, (i) => cut(g, [-22.8 + i * 1.5, 4.8], [-22.8 + i * 1.5, -4.8], y, .9)); }); });
    g.near(() => { text(g, 'MARK IV', [12, 12.7, -3.4], [0, 1, 0], [0, 0, 1], 4.4); text(g, '.22 LONG RIFLE', [84, -12.8, -1], [0, -1, 0], [0, 0, 1], 3); });
    g.is('sheet'); g.plate([[2, 11.6], [2, 14, 1], [12, 15.4, 1], [14, 18.4, 1], [27, 18, 1.4], [29, 14, 1], [26, 11.6]], -7, 7, { b: .6 }); g.near(() => screw(g, [20, 7, 15.4], [0, 1, 0], 2.4, 1, { slot: true }));
    rear(g, [[-3.6, 16, .6], [-3, Z, .3], [-.4, Z, .4], [6, Z - 1.6, 1], [13, 17.6], [2, 15]], 8, 1.5, 3, Z); g.is('sheet'); g.plate([[R - 24, 11.8], [R - 23, 15, 1], [R - 8, 17, 1], [R + 7, 16, 1], [R + 7.4, 11.8]], -3.6, 3.6, { b: .5 }); front(g, [[R - 3.4, 15], [R - 1.6, Z, .4], [R + 3, Z - .4, 1], [R + 5.6, 15]], 1.6, Z);
    /* THE FRAME */
    g.is(F); g.plate([[-18, -7.4, 1], [90, -8.2], [104, -11.4, 3], [111, -12.4, 1], [111, -20, 3], [106, -26, 6], [98, -29], [86, -27.4], [66, -29.4], [52, -36], [10, -36], [-6, -24], [-14.6, -21.4, 5], [-17.6, -16, 4]], -11.4, 11.4, { b: 1.2 });
    const A = [[-17.4, -8.6], [-17.2, -14], [-14.4, -20.6], [-6, -23.4], [.6, -27], [4.4, -33], [5.4, -41], [3, -52], [-1, -65], [-6, -80], [-11, -95], [-14.6, -107], [-15.8, -113]], B = [[46, -8.6], [48, -14], [50, -20], [52, -26], [54, -32], [55.6, -38], [56.4, -46], [54, -56], [47.6, -67], [43.4, -80], [39, -94], [35, -107], [33.4, -114]], Wd = [11.4, 11.5, 11.6, 11.8, 12, 12, 12, 12, 11.8, 11.6, 11.6, 11.6, 11.4]; form(g, A, B, Wd, { p: 3, smooth: 3, c0: 0, c1: .6 });
    const P = [[19, -17.6, 5], [30, -15.4, 6], [37.6, -18, 4], [43, -26.4, 3], [39.6, -44], [30.6, -80, 20], [22, -111.6, 1.6], [-10.6, -111.6, 1.6], [-3.6, -88, 20], [6, -56, 20], [13.6, -30, 5]]; panels(g, P, 11, 15.4, 3.6, 4.2, 'smooth'); flat(g, [[21, -27, 1], [35, -29, 1], [36.4, -42], [28, -76], [20, -106, 1], [-6, -106, 1], [.6, -84], [9, -56]], 15.4, 'checkerPoly');
    g.near(() => { g.both(() => { for (const [x, z] of [[27, -29.6], [5.4, -104]]) g.is('sheet', () => screw(g, [x, 15, z], [0, 1, 0], 3.2, .8)); }); for (let i = 0; i < 16; i++) { const z = -69 - i * 2.6, x = lerp([[-114, 33.4], [-80, 43.4], [-67, 47.6]], z); g.frame([x, 0, z], [.95, 0, -.3], [0, 1, 0], () => g.box(-.4, .3, -.45, .45, -6, 6, .2)); } });
    guard(g, [[108, -22], [103.6, -32, 6], [101, -42, 10], [97, -51, 8], [90, -57.4, 8], [80, -59.8, 8], [70, -58.6, 8], [60, -55.4, 6], [52, -60], [48, -44], [58, -26], [98, -22]], [[63.6, -35.6], [68.6, -30], [78, -27.8], [86, -28.2], [92.6, -31.6], [95.6, -38], [95, -46], [89.6, -52.6], [81.6, -56], [72, -55.4], [62.6, -50.6], [58.4, -44], [59, -38.4]], 5.6, 1.2);
    g.on('trig', () => g.is('sheet', () => blade(g, [[77, -27], [72.2, -33], [70.8, -41], [73.8, -48], [79.4, -52.6]], [[78, -54], [70, -50.4], [66, -42], [65, -34], [62, -27]], 3.6, 1.2)));
    g.near(() => { g.is('sheet', () => { g.plate([[38, -13.4, 1], [52, -12.6, 1.4], [53, -16, 1.4], [49.6, -22, 2], [41, -24, 2], [38, -20, 2]], -14.6, -11.2, { b: .9 }); g.plate([[1.6, -11, 1.4], [15, -10.6, 2], [24.6, -14.6, 1.4], [24, -18, 1.4], [17, -22, 2], [3.6, -21.4, 2]], -14, -11.2, { b: .9 }); g.lathe([[-15, 0], [-15, 3.8, .7], [-11, 3.8], [-11, 0]], { ax: 'y', y: 44, z: -50, n: 18 }); g.lathe([[11, 0], [11, 3.6], [12.6, 3.6, .6], [12.6, 0]], { ax: 'y', y: 44, z: -50, n: 18 }); }); for (const [x, z, r] of [[95.4, -9.6, 2.8], [75, -21, 2], [-9.8, -18.8, 1.6]]) { const y = x < 0 ? wide(A, B, Wd, 3, x, z) + .1 : 11.5; pin(g, x, z, -y, y, r, { out: .2, dish: .4 }); } });
    clip(g, s, { xf: 44, z: -9, a: .33, l: 27, w: 6, bw: 10, round: '.22', b: 68, top: -8, lip: 1.2, nz: -9.4, mat: 'steel', base: [[-14.6, -113.6], [32, -114.6], [34, -116, .8], [33, -120.6, 1.6], [-13, -120, 1.6]], baseMat: 'smooth' });
  }

  /* ==== REVOLVERS =========================================================================================================
     The cylinder has six chambers bored right through it and turns on a pin of its own, below the bore, so that the uppermost
     one lies behind the barrel. c0, c1 its two ends; r its radius; q how far the chambers lie from its middle; rb the bore. */
  function cylinder(g     , s     , o     ) {
    const { c0, c1, r, q, rc } = o, zc = -q, n = g.far ? 18 : 60, six = (rad        ) => Array.from({ length: 6 }, (_, i) => g.circle(q * sin(i * PI / 3), zc + q * cos(i * PI / 3), rad, g.far ? 6 : 16));
    const F = (d        , rr        , half = 1) => { const L             = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, u = (((a / (PI / 3)) % 1) + 1) % 1 - .5, w = o.fw / r * half, x = abs(u * PI / 3) / w, c = x < 1 ? d * (1 - x * x) : 0; L.push([(rr - c) * sin(a), zc + (rr - c) * cos(a), -1]); } return L; }, st = (x        , d        , rr = r, h = 1) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: F(d, rr, h) }), f = o.fd || 3, l = c1 - c0;
    s.cyl = { x0: c0 / 1000, x1: c1 / 1000, r: r / 1000, chamber: q / 1000, z: zc / 1000 - s.sightH, crane: o.crane.map((v        , i        ) => v / 1000 - (i ? s.sightH : 0)), hinge: (o.hinge || [0, 0]).map((v        , i        ) => v / 1000 - (i ? s.sightH : 0)) };
    g.on('cyl', () => {
      g.is(o.mat); g.loft([st(c0 + .6, 0), st(c0 + l * .34, 0), st(c0 + l * .36, f * .3, r, .42), st(c0 + l * .42, f * .72, r, .72), st(c0 + l * .52, f, r, .96), st(c1 - .8, f)], {});
      g.plate(F(0, r - .6), c0, c0 + 1, { ax: 'x', b: 0, holes: g.far ? [] : six(rc + .5), deep: .12 }); g.loft([st(c0, 0, r - .6), st(c0 + .6, 0)], {}); g.plate(F(f, r - .7), c1 - 1, c1, { ax: 'x', b: 0, holes: g.far ? [] : six(rc), deep: .12 }); g.loft([st(c1 - .8, f), st(c1, f, r - .7)], {});
      g.near(() => { g.is('soot', () => { for (let i = 0; i < 6; i++) { const y = q * sin(i * PI / 3), z = zc + q * cos(i * PI / 3); g.lathe([[c1 - .9, rc], [c1 - 9, rc], [c1 - 9, 0]], { y, z, n: 12, ends: true, in: .2 }); } }); for (let i = 0; i < 6; i++) g.round(0, zc, (i + (o.notch || .5)) * PI / 3 + .12, () => g.is('crack', () => g.box(c0 + l * .17, c0 + l * .27, -1.9, 1.9, zc + r - .05, zc + r + .03, 0, 'z-'))); });
      g.is(o.mat); g.lathe([[c1 - .4, 0], [c1 - .4, 4.2], [c1 + (o.pin || .4), 4.2, .4], [c1 + (o.pin || .4), 0]], { z: zc, n: g.far ? 6 : 16 });
      for (let i = 0; i < 6; i++) g.near(() => g.is(o.lead || 'copper', () => { const y = q * sin(i * PI / 3), z = zc + q * cos(i * PI / 3); g.on('nose' + i, () => g.lathe([[c1 - 10, rc - .4], [c1 - 7.4, rc - .8, -1], [c1 - 5.4, rc * .7, -1], [c1 - 4.4, rc * .3, -1], [c1 - 4.2, 0]], { y, z, n: 12, ends: true })); }));
    });
    /* the base of each round, against the frame behind */
    for (let i = 0; i < 6; i++) g.on('rim' + i, () => g.is('brass', () => { const y = q * sin(i * PI / 3), z = zc + q * cos(i * PI / 3); g.lathe([[c0 - 1.3, 0], [c0 - 1.3, o.rim, .3], [c0 - .05, o.rim, .2], [c0 - .05, 0]], { y, z, n: g.far ? 6 : 14 }); g.near(() => g.is('copper', () => g.lathe([[c0 - 1.36, 0], [c0 - 1.36, 2.2, .2], [c0 - 1.2, 2.2], [c0 - 1.2, 0]], { y, z, n: 10 }))); }));
    /* THE GAP: a sheet of gas out to each side between the cylinder's face and the barrel's end */
    g.outlet('gap', [c1 + .1, 5.4, 0], [.06, 1, .05], .8, .5, .5, .7); g.outlet('gap', [c1 + .1, -5.4, 0], [.06, -1, .05], .8, .5, .5, .7);
  }

  /* Smith and Wesson's two: the Model 10 that policemen carried, blued, in walnut; and the 686, a magnum in stainless with a rubber grip */
  function smith(g     , s     ) {
    const L = s.cat === 'sw686', M = L ? 'stainless' : 'blued', R = s.radius * 1000, n = g.far ? 9 : 26, Z = s.sightH * 1000, end = L ? 161.4 : 141.8;
    const c = L ? { c0: 10.4, c1: 54.4, r: 19.8, q: 12.6 } : { c0: 1.6, c1: 40, r: 18.3, q: 11.6 }, zc = -c.q, bot = zc - c.r;
    cylinder(g, s, { ...c, rc: 4.56, rim: 5.5, fw: 5.6, fd: 2.8, mat: M, crane: [-5, bot - 5], pin: 3 });
    /* THE FRAME: a window the cylinder fills, a strap over it, and behind it the shield the rounds are held against */
    g.is(M); const hw = L ? 8 : 7.4, x0 = c.c0, x1 = c.c1, t = L ? 13.6 : 12.4, fx = L ? 72.6 : 58;
    if (L) { g.plate([[-47.6, -20, 3], [-41, -17.4, 3], [-24, -13.6, 14], [-12, -3.6, 10], [-6, 7, 6], [-2.6, 12.8, 2], [0, t, 1], [fx, t], [fx, 8], [57, 8], [57, 7.4, .6], [9, 7.4, .6], [9, bot - .8, .6], [57, bot - .8, .6], [57, -8], [fx, -8], [70.6, -24, 8], [68, -31, 4], [67.4, -47, 1.4], [56, -47.6, 6], [48, -52, 6], [40, -48], [2, -52], [-6, -56], [-26, -48], [-32, -36], [-30, -24], [-46, -26]], -hw, hw, { b: 1.1 }); }
    else { g.plate([[-43, -13, 3], [-38, -10.4, 4], [-22, -4, 14], [-10, 4.6, 10], [-4, 10.8, 4], [0, t, 1.4], [50, t, 2], [55, 9, 3], [fx, 8], [42, 8], [42, 7.6, .6], [.2, 7.6, .6], [.2, bot - .8, .6], [42, bot - .8, .6], [42, -6], [fx, -6], [fx, -17, 4], [54, -26, 4], [52, -32, 2], [40, -32.6, 6], [31, -36, 6], [24, -42], [-14, -40], [-22, -40], [-30, -38], [-32, -24], [-40, -20]], -hw, hw, { b: 1.1 }); }
    /* the shield: rounded cheeks that stand out as wide as the cylinder */
    g.is(M); const sh = (x        , k        ) => { const q             = [], m = g.far ? 10 : 24; for (let i = 0; i < m; i++) { const a = i / m * 2 * PI; q.push([(c.r - 1.4) * k * sin(a), zc + (c.r - 1.2) * (.5 + .5 * k) * cos(a), -1]); } return { o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: q }; }; g.loft([sh(x0 - 15, .5), sh(x0 - 9, .74), sh(x0 - 4.4, .96), sh(x0 - 1.7, 1)], { c0: 1, c1: .3 });
    /* THE CRANE it swings out on, and the rod that throws the cases out */
    g.on('crane', () => { g.is(M); g.plate(L ? [[57.4, bot + 1, 1], [68, bot + 2, 2], [70.4, -23, 5], [72.2, -9, 1], [57.4, -9, 1]] : [[42.4, bot + 1, 1], [52, bot + 1, 2], [54, -25.6, 3], [57.6, -16.6, 4], [57.6, -7, 1], [42.4, -7, 1]], -hw - .9, hw * .4, { b: 1 }); if (!L) { g.is('blued'); g.lathe([[56, 0], [56, 2.3], [87, 2.3], [87, 3.1, .4], [95, 3.1, .5], [95, 0]], { z: zc + 1, n: g.far ? 6 : 14 }); g.near(() => { for (let i = 0; i < 12; i++) g.round(0, zc + 1, i / 12 * 2 * PI, () => g.box(87.6, 94.4, -.35, .35, zc + 1 + 2.9, zc + 1 + 3.35, .1, 'z-')); }); } });
    /* THE BARREL */
    g.is(M);
    if (L) {
      const S = (k        ) => both([[3 * k, -18 * k, 5, 3], [7.6 * k, -13 * k, 4, 3], [7.8 * k, -8.4 * k, 1.4, 2], [9.6 * k, -3, 5, 3], [9.4 * k, 4, 5, 3], [5.6 * k, 10.6, 1.4, 2], [5.4 * k, 14, .6, 2]]), st = (x        , k        ) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: S(k) }); g.loft([st(55.4, .8), st(72, .84), st(72.8, 1), st(end - 2, 1), st(end - .8, .97)], { c0: .3 }); g.plate(S(.97), end - 3, end - .4, { ax: 'x', lo0: true, b: 1.1, holes: [g.circle(0, 0, 5.4)] }); bore(g, end - 1.2, 4.56); g.spin([[end - .5, 5.5], [end - 1.3, 4.56]], { n: 18 }); g.outlet('muzzle', [end, 0, 0], [1, 0, 0], 4.56, 1, 1, 1);
      g.near(() => { text(g, '.357 MAGNUM', [102, 9.62, -1.4], [0, 1, 0], [0, 0, 1], 3); text(g, 'MODEL 686', [138, -9.62, -1.4], [0, -1, 0], [0, 0, 1], 3); for (let i = 0; i < 9; i++) g.is('crack', () => g.box(76 + i * 4, 76.4 + i * 4, -4.6, 4.6, 14, 14.04, 0, 'z-')); });
      g.is('sheet'); g.plate([[-1.4, 11.4], [-1.4, Z, .3], [-.2, Z, .3], [.2, 17.4, .6], [12, 17.4, 1], [15, 15.4, 2], [62, 14.4, .4], [62, 13]], -4.4, 4.4, { b: .4 }); g.is('sheet'); rear(g, [[-1.6, 12.6], [-1.6, Z, .2], [0, Z, .2], [0, 12.6]], 7.6, 1.6, 3, Z); g.near(() => screw(g, [3, 4.4, 14.8], [0, 1, 0], 2.2, 1.6, { slot: true }));
      g.is(M); g.plate([[R - 38, 13.4], [R - 23, 16.4, 4], [R - 12, 17.4, 4], [R - 8, 18], [R + 5, 18, 2], [R + 7, 13.4]], -1.9, 1.9, { b: .3 }); front(g, [[R - 14, 17], [R - 2, Z - .2, .4], [R + 1.6, Z, .6], [R + 5, 18, 2], [R + 5, 16]], 1.6, Z); g.near(() => g.is('red', () => g.frame([R - 8, 0, 19.55], [-.93, 0, .36], [.36, 0, .93], () => g.box(-.3, .06, -1.5, 1.5, -3.8, 3.8, 0, 'x-'))));
    } else {
      g.spin([[42, 9], [57.6, 9, .5], [59, 8.4, .6], [62, 7.7, .8], [end - 4, 7.3]], { n }); crown(g, end - 4, end, 7.3, 4.52, { round: 1.6 }); g.plate([[94.6, -5], [94.6, -15, 1.4], [108, -13.8, 3], [111, -9.8, 3], [117, -6, 2], [117, -4]], -3.8, 3.8, { b: .9 }); g.plate([[42, 8], [42, t - .4], [50, t - .4, 2], [58, 9.6, 4], [66, 7]], -4.6, 4.6, { b: .8 });
      g.postOn = null; g.on('post', () => g.plate([[R - 14, 5.8], [R - 10.6, 9.4, 3], [R - 2, Z - .4, 3], [R + 2, Z, 1], [R + 6, 9.6, 5], [R + 8, 5.8]], -1.6, 1.6, { b: .3 })); g.near(() => { for (let i = 0; i < 7; i++) { const u = i / 7; g.frame([R - 9.6 + u * 9, 0, 9.9 + u * (Z - 10.4)], [-.38, 0, .92], [0, 1, 0], () => g.box(-.1, .16, -.3, .3, -1.6, 1.6, 0, 'x-')); } text(g, '.38 S+W SPECIAL', [64, 7.5, 1.6], [0, .98, .2], [0, -.2, .98], 2.6); });
      g.near(() => g.is('crack', () => g.box(0, 41, -1.7, 1.7, t - .02, t + .03, 0, 'z-'))); g.is(M, () => g.both(() => g.box(-1, 3, 1.7, 5, t - .4, Z, .3)));
    }
    /* GUARD, TRIGGER, HAMMER, and the thumb's latch on the left */
    g.is(M);
    if (L) guard(g, [[52, -46], [48.6, -54, 5], [46.4, -62, 8], [41, -71.6, 10], [31, -79.4, 10], [18, -82.4, 10], [6, -79.6, 10], [-1.6, -71.6, 8], [-3.6, -60, 6], [-4, -46]], [[3.4, -54.4], [8.6, -50.4], [18, -48.2], [34, -48.2], [41.6, -51.6], [44.4, -58.4], [40.4, -69], [31, -76.4], [18, -79.2], [7.4, -76.4], [1.4, -69], [0, -60]], 4.6, 1.2);
    else guard(g, [[32, -33], [28, -39, 5], [27.2, -50, 8], [21, -60.6, 10], [8, -66.4, 12], [-4.6, -65.4, 10], [-13, -57.6, 10], [-17, -45, 8], [-18, -34]], [[24, -41], [24, -50], [18.4, -59], [6.6, -63.4], [-4.6, -61.8], [-11.6, -54.4], [-14.4, -45], [-13.6, -38.6], [-8.6, -34.4], [4, -33], [17, -34.4]], 4.4, 1.2);
    g.on('trig', () => { g.is(L ? 'steel' : 'straw'); if (L) blade(g, [[25.4, -47], [19.8, -55], [19.2, -62], [23, -68.6], [30.2, -73]], [[29.4, -74.8], [21, -71.6], [16, -64], [15, -56], [9, -51], [8.6, -47]], 3.8, 1.2); else blade(g, [[9.6, -33], [5.8, -41], [5.2, -50], [8.2, -57], [13.4, -60.6]], [[10.6, -61.4], [3.8, -56], [1, -47], [-1, -40.4], [-4.6, -36.6], [-4, -33]], 3.6, 1.1); });
    hammer(g, s, L ? [[-34, .4, .8], [-32.4, 2.6, 1], [-26, .6, 4], [-20.6, -4, 4], [-16, -1, 4], [-10.4, 9.4, 2], [-5.4, 9.4, 1.4], [-3.4, 5, 3], [-6, -10, 6], [-14, -18, 4], [-25, -17], [-22, -10, 5], [-24.6, -4.4, 4], [-31, -1.6, 2]] : [[-29.4, 4.6, .8], [-27.6, 6, 1], [-22, 2.6, 4], [-17.4, 1.6, 4], [-12, 6.6, 3], [-7.6, 8.4, 1.4], [-3.4, 3, 3], [-5, -9, 5], [-12, -13, 3], [-18, -8], [-20, -2.6, 4], [-26, 1.4, 3]], 3.4, L ? -12 : -9, L ? -22 : -16, { mat: L ? 'steel' : 'straw' });
    g.near(() => { g.is(M); g.plate(L ? [[-22, -7, 2], [-10, -6, 2], [-8, -11, 2], [-14, -17, 3], [-22, -14, 3]] : [[-27, -7, 3], [-16, -4, 3], [-9, -8, 2], [-12, -13, 3], [-24, -14, 4]], -hw - 4, -hw + .4, { b: 1 }); for (const [x, z] of L ? [[34, -39.6], [-2, -51.6], [48, -26]] : [[-3.4, -24, 0], [36, -33.6], [-26, -30]]) screw(g, [x, hw, z], [0, 1, 0], 2.3, .5, { slot: true }); pin(g, L ? 26 : 10, L ? -44 : -29, -hw, hw, 1.5, { out: .1, dish: .3 }); });
    /* THE GRIP */
    if (L) {
      const A = [[-47.6, -20.4], [-46.4, -30], [-48.6, -41], [-55, -52], [-63, -63], [-70.6, -76], [-77.4, -91], [-82.6, -107], [-86, -120], [-86.4, -128]], B = [[-26, -20.4], [-27.6, -30], [-20, -44], [-4.6, -53], [-3.4, -71], [-26, -80], [-26, -94], [-31, -104], [-27.4, -114], [-34, -127]], W = [9.4, 11, 13, 14.6, 15.6, 16, 16.4, 16.6, 16.8, 16.4]; g.is('rubber'); form(g, A, B, W, { p: 2.5, smooth: 3, c0: .8, c1: 3 }); g.near(() => field(g, A, B, W, 2.5, .4, .94, -.62, .5, { lift: .3 }));
    } else {
      g.is(M); g.plate([[-43, -13], [-51, -24, 14], [-61.4, -41, 20], [-75, -60, 20], [-88.4, -79, 20], [-94, -87.6, 2], [-52.6, -94, 2], [-49, -80, 20], [-43, -62, 20], [-36, -48, 14], [-28, -40, 8], [-20, -36], [-26, -20]], -5.4, 5.4, { b: 1.4 });
      const P = [[-42.6, -12.6, 5], [-36, -13.4, 6], [-31, -21, 8], [-30.6, -31, 8], [-35.6, -43.6, 14], [-43, -61, 20], [-49.6, -80, 20], [-52.8, -92.6, 1.6], [-92.6, -86.6, 1.6], [-87.6, -78, 14], [-74, -59, 20], [-60.6, -40.4, 20], [-50.4, -23.4, 14]]; panels(g, P, 4.6, 15.6, 5.4, 8, 'walnut'); flat(g, [[-57.6, -36.6, 1], [-49, -42.6, 2], [-54.6, -58], [-60.6, -76, 2], [-64, -78.6, 2], [-86, -75, 1.6], [-72.6, -56.4]], 15.6, 'checker');
      g.near(() => g.both(() => { g.is('brass', () => g.lathe([[14.4, 0], [14.4, 4], [15.9, 4, .5], [15.9, 0]], { ax: 'y', y: -46.6, z: -31, n: 20 })); g.is('steel', () => screw(g, [-70, 15.2, -60.6], [0, 1, 0], 2.8, .7, { slot: true })); }));
    }
  }

  /* The Webley Mark VI, and the lighter Enfield after it: hinged in front of the cylinder, a stirrup behind holds the two halves
     shut. Barrel, strap and cylinder go down together, and six cases come up at once. */
  function webley(g     , s     ) {
    const E = s.cat === 'enfield2', M = 'blued', f = E ? .9 : 1, R = s.radius * 1000, Z = 18.4 * f, end = E ? 166 : 200.4, n = g.far ? 9 : 26, X = (P            ) => P.map((p) => [p[0] * f, p[1] * f, p[2] != null ? p[2] * f : p[2]]), W = (v        ) => v * (E ? .92 : 1), rb = E ? 4.56 : 5.77;
    cylinder(g, s, { c0: 6.6 * f, c1: 46 * f, r: E ? 18.6 : 21.5, q: E ? 12.4 : 15, rc: rb, rim: E ? 5.4 : 6.6, fw: E ? 5.4 : 6.6, fd: 3, mat: M, lead: 'steel', crane: [0, 0], hinge: [57 * f, -33 * f] });
    g.on('brk', () => {
      g.is(M);
      /* the barrel, faceted, a rib along the top of it, and the step down to the hinge */
      const S = (k        , d = 0) => both([[4.6 * k, -9 * k - d, 1.2, 2], [8.4 * k, -5.4 * k - d * .6, 1, 2], [8.8 * k, 2.6 * k, 1, 2], [5, 5.8 * k, 1.4, 2], [3.6, 7.6 * k, 1, 1], [3.4, 11 * k, .7, 2]]), st = (x        , k        , d = 0) => ({ o: [x, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: S(k, d) }); g.loft([st(47.4 * f, f * 1.04), st(70 * f, f * 1.04), st(100 * f, f), st(end - 1.4, f * .98), st(end - .4, f * .95)], { c0: .4 }); g.plate(S(f * .95), end - 3, end, { ax: 'x', lo0: true, b: .8, holes: [g.circle(0, 0, rb + .8)] }); bore(g, end - .6, rb); g.spin([[end - .1, rb + .9], [end - .7, rb]], { n: 18 }); g.outlet('muzzle', [end, 0, 0], [1, 0, 0], rb, 1, 1, 1);
      g.plate(X([[104, -7], [98, -10.6, 6], [93, -19.6, 5], [84, -20.8, 5], [77, -23, 5], [72.4, -21, 5], [64, -18.6, 6], [54, -18.8, 4], [49, -20.6, 1.4], [48, -4]]), -W(6.8), W(6.8), { b: 1.2 });
      g.plate(X([[80, -16], [79, -24, 6], [70, -33, 6], [64, -41, 7], [57, -43.6, 8], [49.6, -40.6, 7], [46.8, -33, 6], [49, -24, 6], [50, -16]]), -W(3.7), W(3.7), { b: .8 });
      g.plate(X([[1.6, 7.6, 1], [1.6, 14.6, 1], [58, 14.8, 4], [64, 11, 6], [64, 6], [47.4, 6], [47, 7.6, .6]]), -W(7.4), W(7.4), { b: 1.4 });
      g.plate([[R - 24, 9.4 * f], [R - 17, 14 * f, 3], [R - 15, 16 * f, 1], [R + 4, 16 * f, 1], [R + 12, 9.4 * f]], -3.2, 3.2, { b: .5 }); front(g, [[R - 14, 15 * f], [R - 12, Z - 1.2, 1], [R - 1.4, Z, .4], [R + 2, Z, .6], [R + 3.4, 15 * f]], 1, Z); g.near(() => { screw(g, [R - 5, 3.2, 13.4 * f], [0, 1, 0], 1.6, .4, { slot: true }); text(g, E ? 'NO. 2 MK I  1938' : 'MARK VI  1917', [66 * f, W(9.2), -3.4 * f], [0, 1, 0], [0, 0, 1], 3); text(g, E ? '.38' : '.455', [150 * f, -W(8.9), -3.4 * f], [0, -1, 0], [0, 0, 1], 3.4); });
      g.is(M); g.lathe([[-W(9.4), 0], [-W(9.4), 4.6 * f, .8], [W(9.4), 4.6 * f, .8], [W(9.4), 0]], { ax: 'y', y: 57 * f, z: -33 * f, n: g.far ? 8 : 22 }); g.near(() => { screw(g, [57 * f, W(9.4), -33 * f], [0, 1, 0], 4.4 * f, .8, { slot: true }); g.lathe([[46.6 * f, 0], [46.6 * f, 2.6], [67 * f, 2.6, .4], [67 * f, 0]], { y: W(7.2), z: -13.6 * f, n: 12 }); });
    });
    /* the stirrup, with the notch he aims through cut in its top, and the lever under the left thumb that throws it */
    g.mark('latch', [-1.4 * f, 0, -3 * f]);
    g.on('latch', () => { g.is(M); g.both(() => g.plate(X([[-5, 12, 2], [3.6, 12, 1], [3.6, 7.4, 1], [.2, 5, 2], [-.6, -3, 14], [-4, -14, 14], [-11, -24, 8], [-18, -28.6, 2], [-19, -26, 2], [-13, -19, 8], [-8.4, -9, 14], [-6, 2, 10]]), W(8.2), W(11), { b: .9 })); rear(g, X([[-5, 11], [-4.6, 18.4, 1.4], [3.4, 18.4, 1], [3.8, 14.9, .4], [1.2, 14.9], [1.2, 11]]), W(10.4), .9, 2.6, Z, { mat: M }); g.near(() => { screw(g, [-1.4 * f, W(11), -3 * f], [0, 1, 0], 2.6, .5, { slot: true }); g.is(M, () => g.plate(X([[-22, -30, 2], [-13, -23, 3], [-11, -27, 2], [-19, -34, 2]]), -W(15), -W(10.6), { b: 1 })); }); });
    g.is(M); g.plate(X([[-30, -30], [-21, -28.6, 5], [-14, -24.6, 6], [-7, -14, 8], [-3, 0, 6], [-2, 7.2, 1.4], [4.6, 7.2, 1], [5.4, 4], [5.4, -37.6, .8], [47, -37.6, .8], [48.4, -40.4, 1], [52, -43, 1], [55, -44.2, .5], [55, -45.4, .6], [50, -49.4, 1.6], [40, -50.6, 6], [22, -51.6], [8, -53, 8], [-2, -58.6, 8], [-10, -62.4, 6], [-20, -64.4, 1.6], [-24, -50]]), -W(8), W(8), { b: 1.2 });
    /* the two ears it is hinged between */
    g.both(() => g.plate(X([[38, -38.2], [47, -37.6, .8], [48.4, -29, 4], [54, -22.6, 5], [61, -22.6, 5], [67.4, -29, 6], [67.4, -37, 6], [62, -43, 4], [55, -45.4, 3], [50, -49.4, 1.6], [38, -50.4]]), W(4.1), W(8), { b: .9 }));
    { const zc = -(E ? 12.4 : 15), r = E ? 18.6 : 21.5, sh = (x        , k        ) => { const q             = [], m = g.far ? 10 : 24; for (let i = 0; i < m; i++) { const a = i / m * 2 * PI; q.push([(r - 1.6) * k * sin(a), zc + (r - 1.4) * (.5 + .5 * k) * cos(a), -1]); } return { o: [x * f, 0, 0], u: [0, 1, 0], v: [0, 0, 1], L: q }; }; g.loft([sh(.7, .92), sh(1.9, .99), sh(4.4, 1)], { c0: .5, c1: .3 }); }
    guard(g, X([[46, -47], [42.6, -54, 5], [42, -62, 8], [38, -73, 10], [29, -82, 12], [16, -85.4, 12], [3, -82, 12], [-5, -73, 10], [-9, -63, 6], [-12, -52]]), X([[3.4, -58.4], [10, -54], [22, -52.2], [33, -53], [38.2, -58.6], [37.4, -68], [30, -77.6], [17, -81.8], [6, -78.8], [-1, -71], [-2.8, -64]]), W(4.6), 1.2);
    g.on('trig', () => blade(g, X([[24, -50], [16.2, -57], [13.8, -65], [16.2, -74], [23.4, -79.4]]), X([[22, -80.6], [13, -75.4], [10, -66], [11.6, -58], [5, -53], [6, -50]]), W(3.8), 1.1));
    hammer(g, s, X(E ? [[-15, 9, 2], [-11.4, 11.6, 1.4], [-9, 11.6, 1], [-7.6, 2, 6], [-6, -14, 6], [-10, -22, 3], [-17, -20, 3], [-15, -8, 8]] : [[-35.4, 1.2, .8], [-34.6, -1.4, 1], [-27, -5.6, 5], [-18.4, -7.4, 4], [-16.4, -12, 4], [-14, -20, 3], [-8, -21, 3], [-6.4, -10, 6], [-8, 2, 8], [-9.4, 12, 1], [-12.4, 12, 1.4], [-13.4, 4, 5], [-16, -2.6, 4], [-23, -2.8, 6], [-30, .4, 4]]), W(3.8), -10 * f, -20 * f, { mat: M });
    g.near(() => { for (const [x, z] of [[17, -43], [-14.4, -34], [48, -43.4]]) screw(g, [x * f, W(8), z * f], [0, 1, 0], 2.8 * f, .5, { slot: true }); });
    /* the grip, two slabs of chequered walnut (black, moulded, on the Enfield), and the ring for his lanyard */
    const A = X([[-50, -29.6], [-53, -39], [-61, -55], [-70, -72.6], [-78, -92], [-84, -108.6], [-86, -117], [-84.6, -122]]), B = X([[-26.6, -28.6], [-21.6, -41], [-19.6, -57], [-29, -66.6], [-35.6, -81], [-37.4, -97], [-38, -113], [-38, -122]]), Wd = [12.4, 14.6, 15.6, 16.4, 17.2, 17.8, 18, 17.6].map((v) => W(v)); g.is(E ? 'smooth' : 'walnut'); form(g, A, B, Wd, { p: 2.7, smooth: 3, c0: 1, c1: 1.4 }); g.near(() => { g.is(E ? 'checkerPoly' : 'checker', () => field(g, A, B, Wd, 2.7, .14, .93, -.62, .52)); g.both(() => g.is(E ? 'brass' : 'steel', () => g.lathe([[W(15.4), 0], [W(15.4), 4], [W(18.1), 4, .5], [W(18.1), 2.8, .3], [W(17.5), 2.6], [W(17.5), 0]], { ax: 'y', y: -57 * f, z: -77.6 * f, n: 20 }))); g.is(M, () => { g.lathe([[-130 * f, 0], [-130 * f, 3.4, .8], [-126 * f, 3.4, .8], [-121 * f, 2.2], [-121 * f, 0]], { ax: 'z', y: -62 * f, n: 14 }); const q             = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * 2 * PI; q.push([(-62 + 8.6 * sin(a)) * f, 0, (-136 + 8.6 * cos(a)) * f]); } g.wire(q, 1.4, { n: 7 }); }); });
    void n;
  }

  const ribs = G.ribs;
  /* WHAT SHADES WHAT in a pistol (gun-mesh.ts LOOSE): the slide comes back off the barrel and the round under it, so neither lies
     in the slide's shade, or they would be uncovered as black as the inside of the slide; and a revolver's cartridges are seen
     with the cylinder swung out. Everything else is shaded as the pistol lies shut. */
  const SHADE = { all: 33, slide: [32, 49], barrel: [16, 17], next: [4, 21], rim: [64, 64] };
  /* HOW ITS BARREL UNLOCKS. A Browning's (all but the few below) goes back 3 mm with the slide, is stopped by the lug under it, and
     its breech drops a degree and a half out of the slide, tipping where the slide's nose holds it (EST from its lugs' depth).
     brec: how far back it goes, m; tilt, rad; s1: where the slide's nose is. slides: the trigger runs straight back in the frame. */
  const made = (f     , o      = {}) => (g     , s     ) => {
    g.loose = SHADE; f(g, s);
    s.brec = o.brec != null ? o.brec : g.tilts ? .003 : 0; s.tilt = g.tilts ? .026 : 0; s.postOn = g.postOn; s.s1 = (g.nose || 0) / 1000; s.slides = !!o.slides;
  };
  root.CinderGunPistols = {
    glock: made(glock), sig: made(sig), mp: made(mp), p365: made(p365), taurus: made(taurus), lcp: made(lcp), colt: made(colt, { slides: true }), hipower: made(hipower), tokarev: made(tokarev, { slides: true }),
    /* a Makarov's is pinned in the frame; a Beretta's and a P38's go straight back, locked by a block under them; a Luger's, with its toggle */
    makarov: made(makarov), beretta: made(beretta, { brec: .008 }), walther: made(walther, { brec: .0064 }), luger: made(luger, { brec: .013 }), ruger: made(ruger), smith: made(smith), webley: made(webley), cut, field, cylinder,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
