/* GENERATED from src/laboratory-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The mayfly 7.348 — the Laboratory, drawn. It draws, and never writes the battle.

   The hall's walls, floor and roof are the base's own (places-fx.js draws every building of a place). What this file
   brings is what stands in the test bay, as the pieces of the place's one mesh (GL.placePropKinds, GL.placeDecorKinds:
   made once a place, drawn with the furniture):
     labcage     a panel of the cage: square posts, three rails, and the mesh as its wires, both ways on the diagonal
                 (drawn at a 0.28 m diamond: a real 50 mm mesh at a thirtieth the wires, so it reads as mesh and the
                 vehicle is seen through it)
     labnet      the cable net over it: cables both ways, sagging a hand's breadth to the middle, on an edge frame
     labpad      the steel pad in the middle of a floor grating, over the pit the flame goes down into
     labcamera   the film camera on its tripod outside the mesh
     labcart     the propellant cart: two tanks on a trolley, its hose reel
     labbottles  the rack of gas bottles
     lablamp     the red lamp by the bay's door; lit (a glow here; its light in the scene is the battle's to say,
                 laboratory.ts) from the count until the bay is safe (sim.place.lab.lamp) */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const GL = root.CinderGL;
  if (!GL) return;
  GL.placePropKinds = GL.placePropKinds || {}; GL.placeDecorKinds = GL.placeDecorKinds || {};
  const SH = () => GL.placeShapes || {};
  const STEEL = '#8d9396', POST = '#5d6366', WIRE = '#a3a9ab', CABLE = '#b9ad90', DARK = '#2a2c2d', YEL = '#c9a227';

  /* A panel of the cage. o: the battle's box (its middle, its sides, its height); z: the floor. */
  GL.placePropKinds.labcage = function (M     , o     , z        )       {
    const alongX = o.w >= o.d, L = alongX ? o.w : o.d, Hh = o.h, t = Math.min(o.w, o.d);
    const at = (s        , h        ) => (alongX ? [o.x - L / 2 + s, o.y, z + h] : [o.x, o.y - L / 2 + s, z + h]);
    /* posts at the ends and the thirds, rails at the foot, the middle and the top */
    for (let k = 0; k <= 3; k++) M.rod(at(L * k / 3, 0), at(L * k / 3, Hh), t, POST);
    for (const h of [0.06, Hh / 2, Hh - 0.04]) M.rod(at(0, h), at(L, h), 0.06, POST);
    /* the mesh: wires up to the right and up to the left, a diamond of 0.28 m */
    const p = 0.28 * Math.SQRT2, w = 0.011;
    for (let c = -Hh; c < L; c += p) {
      /* up to the right: s - h = c, from where it enters the panel to where it leaves */
      const s0 = Math.max(0, c), h0 = s0 - c, s1 = Math.min(L, c + Hh), h1 = s1 - c;
      if (s1 - s0 > 0.05) M.rod(at(s0, h0), at(s1, h1), w, WIRE);
      /* up to the left: (L - s) - h = c */
      if (s1 - s0 > 0.05) M.rod(at(L - s0, h0), at(L - s1, h1), w, WIRE);
    }
  };
  /* The net: the box's own top is where a body meets it; the cables hang a little under. */
  GL.placePropKinds.labnet = function (M     , o     , z        )       {
    const x0 = o.x - o.w / 2, y0 = o.y - o.d / 2, n = 20, sag = 0.14, zt = z + o.h * 0.5;
    const dip = (u        , v        ) => zt - sag * (1 - (2 * u - 1) * (2 * u - 1)) * (1 - (2 * v - 1) * (2 * v - 1));
    for (let i = 0; i <= n; i++) {
      const u = i / n, edge = i === 0 || i === n, tk = edge ? 0.05 : 0.02, col = edge ? POST : CABLE;
      for (let k = 0; k < 4; k++) {
        const v0 = k / 4, v1 = (k + 1) / 4;
        M.rod([x0 + o.w * u, y0 + o.d * v0, dip(u, v0)], [x0 + o.w * u, y0 + o.d * v1, dip(u, v1)], tk, col);
        M.rod([x0 + o.w * v0, y0 + o.d * u, dip(v0, u)], [x0 + o.w * v1, y0 + o.d * u, dip(v1, u)], tk, col);
      }
    }
  };
  /* The pad: a pit, the grating over it, the plate in its middle with its corners marked. */
  GL.placeDecorKinds.labpad = function (M     , d     , z        )       {
    const R = 1.7, zp = z + 0.018;
    M.quad([d.x - R, d.y - R, zp], [d.x + R, d.y - R, zp], [d.x + R, d.y + R, zp], [d.x - R, d.y + R, zp], [0, 0, 1], '#161717');
    for (let i = -14; i <= 14; i++) { const s = i * R / 14; M.box(d.x + s, d.y, zp, 0.035, 2 * R, 0.014, 0, '#6d7275'); }
    for (const s of [-R, -R / 2, 0, R / 2, R]) M.box(d.x, d.y + s, zp, 2 * R, 0.05, 0.016, 0, '#5f6467');
    M.box(d.x, d.y, zp, 1.3, 1.3, 0.022, 0, '#7b8083', '#8a8f92');
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) M.box(d.x + sx * 0.55, d.y + sy * 0.55, zp + 0.022, 0.16, 0.16, 0.003, 0, YEL);
  };
  /* The camera: a tripod, its head, the camera with its lens toward the cage. */
  GL.placeDecorKinds.labcamera = function (M     , d     , z        )       {
    const f = d.face || 0, c = Math.cos(f), s = Math.sin(f), top = [d.x, d.y, z + 1.38];
    for (let k = 0; k < 3; k++) { const a = f + Math.PI + (k - 1) * 2.1; M.rod([d.x + Math.cos(a) * 0.5, d.y + Math.sin(a) * 0.5, z], top, 0.035, DARK); }
    M.box(d.x, d.y, z + 1.38, 0.12, 0.12, 0.08, f, '#3c3f41');
    M.box(d.x + c * 0.04, d.y + s * 0.04, z + 1.46, 0.34, 0.16, 0.19, f, '#2f3234', '#3a3d3f');
    M.rod([d.x + c * 0.2, d.y + s * 0.2, z + 1.555], [d.x + c * 0.36, d.y + s * 0.36, z + 1.555], 0.09, '#1b1c1d');
    M.box(d.x - c * 0.16, d.y - s * 0.16, z + 1.5, 0.06, 0.2, 0.1, f, '#444749');
  };
  /* The propellant cart: a trolley on four wheels, two tanks stood on it, a reel of hose at one end. */
  GL.placePropKinds.labcart = function (M     , o     , z        )       {
    const lathe = SH().lathe, alongY = o.d >= o.w, L = alongY ? o.d : o.w, Wd = alongY ? o.w : o.d;
    const P = (a        , b        , h        ) => (alongY ? [o.x + b, o.y + a, z + h] : [o.x + a, o.y + b, z + h]);
    const yaw = alongY ? Math.PI / 2 : 0;
    M.box(o.x, o.y, z + 0.22, alongY ? Wd : L, alongY ? L : Wd, 0.08, 0, '#5b6063');
    for (const a of [-L / 2 + 0.2, L / 2 - 0.2]) for (const b of [-Wd / 2 + 0.06, Wd / 2 - 0.06]) { const q = P(a, b, 0); M.box(q[0], q[1], z, alongY ? 0.07 : 0.22, alongY ? 0.22 : 0.07, 0.22, 0, '#1d1e1f'); }
    if (lathe) {
      for (const [a, col] of [[-0.32, '#b6582e'], [0.3, '#7d8f6e']]       ) {
        const q = P(a, 0, 0.3);
        lathe(M, q, [0, 0, 1], [[0, 0.05], [0.04, 0.24], [0.62, 0.24], [0.72, 0.16], [0.76, 0.05]], 14, col);
        lathe(M, [q[0], q[1], q[2] + 0.76], [0, 0, 1], [[0, 0.03], [0.07, 0.03], [0.07, 0.05], [0.1, 0.05], [0.1, 0]], 8, '#9a9d9f');
      }
      const r = P(L / 2 - 0.28, 0, 0.52);
      lathe(M, [r[0] - (alongY ? 0.2 : 0), r[1] - (alongY ? 0 : 0.2), r[2]], alongY ? [1, 0, 0] : [0, 1, 0], [[0, 0], [0, 0.2], [0.03, 0.2], [0.03, 0.12], [0.37, 0.12], [0.37, 0.2], [0.4, 0.2], [0.4, 0]], 12, '#3b3d3e');
    } else M.box(o.x, o.y, z + 0.3, o.w * 0.8, o.d * 0.8, 0.75, 0, '#8a6a4a');
    /* its handle */
    const h0 = P(-L / 2 + 0.03, -Wd / 2 + 0.08, 0.3), h1 = P(-L / 2 + 0.03, Wd / 2 - 0.08, 0.3);
    M.rod(h0, [h0[0], h0[1], z + 1.05], 0.03, POST); M.rod(h1, [h1[0], h1[1], z + 1.05], 0.03, POST);
    M.rod([h0[0], h0[1], z + 1.05], [h1[0], h1[1], z + 1.05], 0.03, POST);
    void yaw;
  };
  /* The bottle rack: gas bottles stood in a frame, a chain across them. */
  GL.placePropKinds.labbottles = function (M     , o     , z        )       {
    const lathe = SH().lathe, alongY = o.d >= o.w, L = alongY ? o.d : o.w, n = Math.max(2, Math.floor(L / 0.3));
    const P = (a        , b        , h        ) => (alongY ? [o.x + b, o.y + a, z + h] : [o.x + a, o.y + b, z + h]);
    for (let i = 0; i < n; i++) {
      const a = -L / 2 + 0.16 + i * (L - 0.32) / Math.max(1, n - 1), q = P(a, 0, 0);
      if (lathe) lathe(M, q, [0, 0, 1], [[0, 0], [0, 0.115], [1.32, 0.115], [1.45, 0.05], [1.52, 0.03], [1.56, 0.045], [1.6, 0]], 10, i % 3 === 2 ? '#3f5f8a' : '#4a4d4f');
      else M.box(q[0], q[1], z, 0.22, 0.22, 1.5, 0, '#4a4d4f');
    }
    for (const b of [-0.16, 0.16]) for (const a of [-L / 2, L / 2]) M.rod(P(a, b, 0), P(a, b, 1.1), 0.04, POST);
    for (const h of [0.35, 1.05]) for (const b of [-0.16, 0.16]) M.rod(P(-L / 2, b, h), P(L / 2, b, h), 0.03, b > 0 && h > 1 ? YEL : POST);
  };
  /* The lamp's housing (its light is below). */
  GL.placeDecorKinds.lablamp = function (M     , d     , z        )       {
    M.box(d.x, d.y, z + (d.z || 2.4) - 0.06, 0.16, 0.16, 0.06, 0, '#3a3c3d');
    M.box(d.x, d.y, z + (d.z || 2.4), 0.12, 0.12, 0.13, 0, '#8e2a22');
  };
  if (GL.placeRebuild) GL.placeRebuild();

  /* ---- the lamp, lit ------------------------------------------------------------------------------------------------------ */
  const lampOf = (s     ) => {
    const PL = s && s.place, LB = PL && PL.lab;
    if (!LB || !LB.lamp) return null;
    const d = (PL.decor || []).find((q     ) => q.kind === 'lablamp');
    return d ? { x: d.x, y: d.y, z: (s.heightAt ? s.heightAt(d.x, d.y) : 0) + (d.z || 2.4) + 0.07 } : null;
  };
  /* it turns: bright a third of each turn (the battle's clock, as its light is: laboratory.ts) */
  const lit = () => ((sim.time * 1.4) % 1) < 0.38;
  const prevEffects = typeof effects === 'function' ? effects : null;
  if (prevEffects) effects = function () {
    prevEffects();
    if (typeof sim === 'undefined' || !sim || !GL.active || !GL.api) return;
    const L = lampOf(sim);
    if (!L) return;
    const A = GL.api, on = lit(), C = root.CinderGLCore;
    if (!C || !A.glowParticle) return;
    A.glowParticle(L.x, L.y, L.z, on ? 0.34 : 0.12, C.packColour('#ff3a24', on ? 0.85 : 0.3), 1);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
