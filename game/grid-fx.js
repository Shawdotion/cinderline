/* GENERATED from src/grid-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* grid-fx.ts (The grid 7.303, piece B): the power network drawn as it is built, from the battle's own records of it
   (power.ts and power-grid.ts: the poles with their roles, stays and transformers, the spans' conductors where the battle
   hangs them, the services to the houses).

     THE POLE        wood, weathered, tapering from its butt (d0) at the ground to its top (d1): a cylinder of eight sides
                     near the eye, a tapered piece further off. One that has come down lies along the ground.
     THE PRIMARY     a galvanised cross-arm square to the line (the battle's armX, armY), its two pin insulators at the arm's
                     ends and the third on the pole's top; at a strain pole the arm doubled and each conductor held by a
                     strain insulator out along its span (the battle's gridWires ends are on them).
     THE SECONDARY   the bundle's clamp on the road side of the pole.
     A TRANSFORMER   its tank where the battle hangs it (p.tank): round to 50 kVA, a box with cooling fins above; its three
                     bushings on the lid, its brackets to the pole, the cable down from it to the secondary; its three
                     drop-out fuses on their arm under the cross-arm, each barrel hanging open where the battle has blown
                     the fuse (t.fuse), as a lineman finds it. A big one on a steel deck between its two poles (p.twin).
     STAYS           each a steel strand from under the arm to its anchor (the battle's), with its stay insulator; a strut is
                     a second pole leaning on the first.
     A RISER         where a span runs in the ground: the cable up the pole in its guard.
     CONDUCTORS      each as the battle hangs it (sim.gridWireAt: the sag L^2 / 8C and the wind's swing), in pieces enough
                     for its curve; the wind is the battle's, gusting as it travels across the town, so the lines sway in a
                     wave that passes down the street. One that is cut hangs from its ends.
     SERVICES        from the pole to each house's wall, near the eye.
     LESS THAN A PIXEL  as the towers (towers-fx.ts): a part narrower than a pixel is drawn a pixel wide and as transparent
                     as it is narrow, and nothing under FX.cover of one. Over the map a conductor is drawn at least
                     FX.mapLine of its colour, so the lines read as a map's lines do.

   Page only: it reads the battle's records and draws, and changes nothing in the battle. gl-world.ts glPower draws the
   lamps, their light, the lit rooms and the generators as before, and on this network leaves the poles and lines to this
   file.

     CinderGridFX.draw()   the frame's network (the renderer's hook calls it, through each eye in turn)
     CinderGridFX.FX       distances and sizes
     CinderGridFX.stats    the last frame's count and cost (us) */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const GL = root.CinderGL, GC = root.CinderGLCore;
  if (!GL || !GC) return;
  const TAU = 2 * Math.PI;
  const FX      = {
    near: 70, mid: 420, far: 1500, svcNear: 160,   // m: every part within near; insulators, stays and fuses within mid
    cover: 0.035, minPx: 1, mapLine: 0.3,          // under this share of a pixel, nothing; over the map a line at least this
    gustLen: 90, gustK: 0.6                         // m: how long a gust is as it crosses the town; how far it lifts the wind
  };
  const RGB                           = {
    pole: [112, 98, 82], poleOld: [92, 84, 74], steel: [152, 156, 154], ins: [124, 74, 52], poly: [118, 124, 128],
    wire: [158, 160, 156], abc: [30, 30, 32], tank: [126, 136, 132], tankDead: [46, 44, 40], fin: [110, 120, 116],
    lid: [138, 146, 142], barrel: [52, 50, 46], stay: [146, 150, 148], deck: [96, 100, 98], guard: [118, 122, 120], cable: [26, 26, 28]
  };
  const PK = new Map                ();
  const solid = (k        )         => { const v = PK.get(k); if (v != null) return v; const c = RGB[k], u         = GC.rgba(c[0], c[1], c[2], 1); PK.set(k, u); return u; };
  const ST      = { poles: 0, spans: 0, pieces: 0, tanks: 0, us: 0, usMax: 0, frames: 0 };
  /* the battle's hardware and model numbers (power-grid.ts S.gridHardware, S.gridModel), read at each frame */
  let HW      = null, G      = null;

  /* the eye's numbers for the frame: where it is, px a metre at a metre, and the picture's sides */
  const V      = { e: null, kpx: 1, F: null, tanH: 0 };
  const P3 = [0, 0, 0], Q3 = [0, 0, 0];
  function distTo(x        , y        , z        )         { const e = V.e; return e ? Math.hypot(x - e.x, y - e.y, z - e.z) + 0.05 : 1; }
  function seen(x        , y        , z        , r        , A     )          {
    const e = V.e;
    if (!e) return A.inView(x, y, r + 4);
    const dx = x - e.x, dy = y - e.y, dz = z - e.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d > FX.far + r) return false;
    if (V.F) { const F = V.F, f = dx * F[0] + dy * F[1] + dz * F[2]; if (f < -r) return false; if (f > 0 && Math.sqrt(Math.max(0, d * d - f * f)) > f * V.tanH + r * 1.5) return false; }
    return true;
  }
  /* a piece as wide as it is, or a pixel and as transparent as it is narrow */
  function piece(A     , ax        , ay        , az        , bx        , by        , bz        , w        , k        , flags        , w1         , floor         )       {
    let c = w * V.kpx / distTo((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    if (floor && c < floor) c = floor;
    if (c < FX.cover) return;
    const rgb = RGB[k];
    A.seg(ax, ay, az, bx, by, bz, w, FX.minPx, c < 1 ? GC.rgba(rgb[0], rgb[1], rgb[2], c) : solid(k), w1 != null && A.taperF ? A.taperF(flags, w, w1) : flags);
    ST.pieces++;
  }
  /* a cylinder along the vertical, its sides lit smooth (towers-fx.ts's, standing up) */
  function column(A     , x        , y        , z        , len        , ra        , rb        , sides        , k        )       {
    const V3 = A.vert, colour = solid(k), sl = (ra - rb) / Math.max(1e-3, len), nl = 1 / Math.sqrt(1 + sl * sl);
    for (let i = 0; i < sides; i++) {
      const t0 = TAU * i / sides, t1 = TAU * (i + 1) / sides, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
      V3(x + c0 * ra, y + s0 * ra, z, c0 * nl, s0 * nl, sl * nl, colour, 0, 0, 0); V3(x + c1 * ra, y + s1 * ra, z, c1 * nl, s1 * nl, sl * nl, colour, 0, 0, 0); V3(x + c1 * rb, y + s1 * rb, z + len, c1 * nl, s1 * nl, sl * nl, colour, 0, 0, 0);
      V3(x + c0 * ra, y + s0 * ra, z, c0 * nl, s0 * nl, sl * nl, colour, 0, 0, 0); V3(x + c1 * rb, y + s1 * rb, z + len, c1 * nl, s1 * nl, sl * nl, colour, 0, 0, 0); V3(x + c0 * rb, y + s0 * rb, z + len, c0 * nl, s0 * nl, sl * nl, colour, 0, 0, 0);
      V3(x, y, z + len, 0, 0, 1, colour, 0, 0, 0); V3(x + c0 * rb, y + s0 * rb, z + len, 0, 0, 1, colour, 0, 0, 0); V3(x + c1 * rb, y + s1 * rb, z + len, 0, 0, 1, colour, 0, 0, 0);
    }
  }

  /* ---- a pole and what stands on it ------------------------------------------------------------------------------ */
  function drawPole(A     , sim     , p     , x        , y        , top        , d        , twin         )       {
    const g = A.hAt(x, y);
    if (p.fallen && !twin) {
      const a = (p.id * 2.399) % 6.2832;
      piece(A, x, y, g + 0.14, x + Math.cos(a) * top, y + Math.sin(a) * top, g + 0.14, p.d0, 'poleOld', A.SEG_SHADED, p.d1);
      return;
    }
    if (V.e && d < FX.near) column(A, x, y, g - 0.05, top + 0.05, p.d0 / 2, p.d1 / 2, 8, 'pole');
    else piece(A, x, y, g, x, y, g + top, p.d0, 'pole', A.SEG_SHADED, p.d1);
    if (twin || d > FX.mid && V.e) return;
    const ax = p.armX || 0, ay = p.armY || 0;
    if (p.mv) {
      const z = g + G.mvZ, L = HW.armHalf + 0.25;
      piece(A, x - ax * L, y - ay * L, z, x + ax * L, y + ay * L, z, 0.09, 'steel', A.SEG_SHADED);
      if (p.strain) { const ox = (p.ux || 0) * 0.16, oy = (p.uy || 0) * 0.16; piece(A, x - ax * L + ox, y - ay * L + oy, z, x + ax * L + ox, y + ay * L + oy, z, 0.09, 'steel', A.SEG_SHADED); }
      else {
        /* the pin insulators: two at the arm's ends, one on the pole's top */
        for (const s of [-1, 1]) piece(A, x + ax * HW.armHalf * s, y + ay * HW.armHalf * s, z + 0.03, x + ax * HW.armHalf * s, y + ay * HW.armHalf * s, z + HW.insH, 0.1, 'ins', A.SEG_SHADED, 0.07);
        piece(A, x, y, g + G.mvZ + HW.pinUp, x, y, g + G.mvZ + HW.pinUp + HW.insH, 0.1, 'ins', A.SEG_SHADED, 0.07);
      }
      /* the arm's two braces down to the pole */
      if (d < FX.near) for (const s of [-1, 1]) piece(A, x + ax * 0.6 * s, y + ay * 0.6 * s, z - 0.03, x, y, z - 0.55, 0.035, 'steel', 0);
    }
    if (p.lv) {
      const cx = x - (p.nx || 0) * HW.lvOut, cy = y - (p.ny || 0) * HW.lvOut, z = g + (p.lvZ ?? G.lvZ);
      piece(A, x, y, z + 0.05, cx, cy, z, 0.05, 'steel', A.SEG_SHADED);
    }
    for (const st of p.stays || []) {
      const zt = g + st.z, gs = A.hAt(st.x, st.y);
      if (st.kind === 'strut') { piece(A, st.x, st.y, gs, x, y, zt, p.d1 * 0.9, 'pole', A.SEG_SHADED, p.d1 * 0.8); continue; }
      piece(A, x, y, zt, st.x, st.y, gs + 0.1, 0.012, 'stay', 0);
      if (d < FX.near) { const t = 0.62; piece(A, x + (st.x - x) * (t - 0.04), y + (st.y - y) * (t - 0.04), zt + (gs - zt) * (t - 0.04), x + (st.x - x) * t, y + (st.y - y) * t, zt + (gs - zt) * t, 0.07, 'ins', A.SEG_SHADED); }
    }
    if (p.riser) {
      const rx = x + (p.nx || 0) * (p.d0 / 2 + 0.05), ry = y + (p.ny || 0) * (p.d0 / 2 + 0.05), zr = g + (p.mv ? G.mvZ - 0.3 : (p.lvZ ?? G.lvZ));
      piece(A, rx, ry, g, rx, ry, g + 2.6, 0.11, 'guard', A.SEG_SHADED);
      piece(A, rx, ry, g + 2.6, rx, ry, zr, 0.055, 'cable', A.SEG_SHADED);
    }
  }
  /* a transformer: its tank, fins, lid, bushings, brackets, fuses and cable */
  function drawTank(A     , sim     , p     , t     , d        )       {
    const T = p.tank, g = A.hAt(p.x, p.y);
    const dead = !!p.xfmrDead, z0 = g + T.z - T.h / 2, q = A.quatYaw(T.yaw), body = dead ? 'tankDead' : 'tank';
    const cy = Math.cos(T.yaw), sy = Math.sin(T.yaw);   // the tank's face runs along (cy, sy); its depth along (-sy, cy)
    if (p.twin) {
      /* the deck between the two poles, on its two beams */
      const tw = p.twin, mx = (p.x + tw[0]) / 2, my = (p.y + tw[1]) / 2, len = Math.hypot(tw[0] - p.x, tw[1] - p.y) + 0.5;
      A.boxI(mx, my, g + HW.platformZ - 0.12, len, 1.3, 0.12, q, solid('deck'), 1);
      for (const s of [-1, 1]) piece(A, mx - cy * len / 2 - sy * 0.55 * s, my - sy * len / 2 + cy * 0.55 * s, g + HW.platformZ - 0.18, mx + cy * len / 2 - sy * 0.55 * s, my + sy * len / 2 + cy * 0.55 * s, g + HW.platformZ - 0.18, 0.12, 'steel', A.SEG_SHADED);
    }
    if (T.round && V.e && d < FX.near) column(A, T.x, T.y, z0, T.h, T.w / 2, T.w / 2, 10, body);
    else A.boxI(T.x, T.y, z0, T.w, T.d, T.h, q, solid(body), 1);
    ST.tanks++;
    if (V.e && d > FX.mid) return;
    /* the lid, a little proud of the tank */
    A.boxI(T.x, T.y, z0 + T.h, T.w + 0.06, T.d + 0.06, 0.05, q, solid(dead ? 'tankDead' : 'lid'), 1);
    /* cooling fins on its two faces, a box tank's */
    if (!T.round && (!V.e || d < FX.near)) {
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        const u = (i - 2.5) / 6 * T.w * 0.8, fx = T.x + cy * u - sy * (T.d / 2 + 0.09) * s, fy = T.y + sy * u + cy * (T.d / 2 + 0.09) * s;
        A.boxI(fx, fy, z0 + 0.12, 0.02, 0.18, T.h - 0.3, q, solid(dead ? 'tankDead' : 'fin'), 1);
      }
    }
    /* three bushings on the lid, and the leads from them up to the fuses */
    const zl = z0 + T.h + 0.05, zc = g + G.mvZ - HW.cutDown;
    const ax = p.armX || 0, ay = p.armY || 0;
    for (let k = -1; k <= 1; k++) {
      const bx = T.x + cy * k * T.w * 0.28, by = T.y + sy * k * T.w * 0.28;
      piece(A, bx, by, zl, bx, by, zl + 0.3, 0.075, 'ins', A.SEG_SHADED, 0.05);
      const fx = p.x + ax * k * 0.45 + (p.nx || 0) * 0.3, fy = p.y + ay * k * 0.45 + (p.ny || 0) * 0.3;
      if (d < FX.near || !V.e) piece(A, bx, by, zl + 0.3, fx, fy, zc - 0.2, 0.01, 'wire', 0);
    }
    /* the brackets to the pole (a pole-hung tank) */
    if (!p.twin) for (const dz of [0.2, T.h - 0.25]) piece(A, p.x, p.y, z0 + dz, T.x, T.y, z0 + dz, 0.06, 'steel', A.SEG_SHADED);
    /* the fuses' arm under the cross-arm, and the three drop-out fuses on it: open and hanging where the fuse has blown */
    piece(A, p.x - ax * 0.75 + (p.nx || 0) * 0.3, p.y - ay * 0.75 + (p.ny || 0) * 0.3, zc, p.x + ax * 0.75 + (p.nx || 0) * 0.3, p.y + ay * 0.75 + (p.ny || 0) * 0.3, zc, 0.07, 'steel', A.SEG_SHADED);
    for (let k = -1; k <= 1; k++) {
      const fx = p.x + ax * k * 0.45 + (p.nx || 0) * 0.3, fy = p.y + ay * k * 0.45 + (p.ny || 0) * 0.3;
      const lean = 0.34, ox = (p.nx || 0) * Math.sin(lean), oy = (p.ny || 0) * Math.sin(lean);
      /* its insulator, and the barrel on its hinge at the insulator's foot: closed up along it, or swung down */
      piece(A, fx, fy, zc, fx + ox * 0.3, fy + oy * 0.3, zc + 0.3 * Math.cos(lean), 0.07, 'ins', A.SEG_SHADED, 0.05);
      const hx = fx - ox * 0.08, hy = fy - oy * 0.08, hz = zc - 0.08;
      if (t.fuse) piece(A, hx, hy, hz, hx + ox * 0.12, hy + oy * 0.12, hz - 0.36, 0.045, 'barrel', A.SEG_SHADED);
      else piece(A, hx, hy, hz, hx + ox * 0.45, hy + oy * 0.45, hz + 0.42, 0.045, 'barrel', A.SEG_SHADED);
    }
    /* the secondary's cable from the tank down (or up) to the bundle's clamp */
    const lz = g + (p.lvZ ?? G.lvZ), lx = p.x - (p.nx || 0) * HW.lvOut, ly = p.y - (p.ny || 0) * HW.lvOut;
    piece(A, T.x, T.y, z0 + 0.25, lx, ly, lz, 0.04, 'cable', A.SEG_SHADED);
  }

  /* ---- the lines -------------------------------------------------------------------------------------------------- */
  /* the wind on a span this frame: the battle's mean, lifted by a gust travelling with it across the town */
  const WND = { x: 0, y: 0 };
  function windOn(sim     , mx        , my        , t        )      {
    const w = sim.wind; if (!w) return null;
    const sp = Math.hypot(w.x || 0, w.y || 0); if (!(sp > 0.05)) { WND.x = 0; WND.y = 0; return WND; }
    const along = (mx * w.x + my * w.y) / sp, ph = (along - sp * t) / FX.gustLen;
    const n = 0.5 * Math.sin(TAU * ph) + 0.3 * Math.sin(TAU * ph * 2.37 + 1.3) + 0.2 * Math.sin(TAU * ph * 0.41 + 4.1);
    const k = 1 + ((w.gust || 1.3) - 1) * FX.gustK * n;
    WND.x = w.x * k; WND.y = w.y * k;
    return WND;
  }
  function drawSpan(A     , sim     , s     , t        )       {
    const N = sim.power.nodes, a = N[s.a], b = N[s.b];
    if (!a || !b || s.underground) return;
    const W = sim.gridWires(s); if (!W) return;
    const E = W.ends, mx = (E[0] + E[3]) / 2, my = (E[1] + E[4]) / 2, mz = (E[2] + E[5]) / 2;
    if (!seen(mx, my, mz, W.L / 2 + 2, A)) return;
    const d = distTo(mx, my, mz), lv = W.c === 'lv', k = lv ? 'abc' : 'wire', wd = lv ? 0.045 : 0.0144;
    const cut = lv ? b.lvCut : b.cut, aDown = !!a.fallen, bDown = !!b.fallen;
    const floor = V.e ? 0 : FX.mapLine;
    ST.spans++;
    /* (piece C) a span down is drawn from its pieces (power-grid.ts gridLineDown): each hangs from its insulator, leaving
       it steeply and meeting the ground flat, z = g + (z0 - g)(1 - u)^2, and lies on along the line's way; a short one
       dangles */
    const F = sim.power.fallen;
    if (s.down && F) {
      for (const id of s.down) {
        const r = F[id]; if (!r) continue;
        /* (Live wires 7.305) a hanging piece as the wind swings it (power-grid.ts hang) */
        if (r.dangle) { piece(A, r.sx, r.sy, r.sz, r.bx ?? r.sx, r.by ?? r.sy, r.ez, wd, k, 0, undefined, floor); continue; }
        const gt = A.hAt(r.tx, r.ty) + 0.03, n = d < FX.near ? 5 : 3;
        let px = r.sx, py = r.sy, pz = r.sz;
        for (let i = 1; i <= n; i++) {
          const u = i / n, x = r.sx + (r.tx - r.sx) * u, y = r.sy + (r.ty - r.sy) * u, z = gt + (r.sz - gt) * (1 - u) * (1 - u);
          piece(A, px, py, pz, x, y, z, wd, k, 0, undefined, floor); px = x; py = y; pz = z;
        }
        if (r.lie > 0.05) {
          const mxl = (r.tx + r.fx) / 2, myl = (r.ty + r.fy) / 2, gm = A.hAt(mxl, myl) + 0.03, gf = A.hAt(r.fx, r.fy) + 0.03;
          piece(A, r.tx, r.ty, gt, mxl, myl, gm, wd, k, 0, undefined, floor);
          piece(A, mxl, myl, gm, r.fx, r.fy, gf, wd, k, 0, undefined, floor);
        }
        /* an arc burning at its root: a small white core and the orange of the ground it heats, flickering as the current
           restrikes each half cycle (a frame is many cycles, so each is a fresh draw of how hard it is burning) */
        if (r.live && r.arcAt != null && sim.time - r.arcAt < r.arcDur) {
          const fade = 1 - (sim.time - r.arcAt) / r.arcDur, ga = A.hAt(r.arcX, r.arcY);
          const fl = 0.55 + 0.45 * Math.abs(Math.sin((sim.time * 60 | 0) * 12.9898 + r.id * 78.233) * 43758.5453 % 1);
          const rad = (0.16 + 0.3 * Math.sqrt(Math.min(1, r.I / 10))) * fl;
          A.glowParticle(r.arcX, r.arcY, ga + 0.1, rad * 2.2, GC.rgba(255, 150, 70, 0.55 * fade * fl), 1);
          A.glowParticle(r.arcX, r.arcY, ga + 0.06, rad, GC.rgba(255, 228, 190, 0.9 * fade), 1);
          A.glowParticle(r.arcX, r.arcY, ga + 0.05, 0.05 + 0.04 * fl, GC.rgba(236, 232, 255, fade), 1);
        }
      }
      return;
    }
    const phi = sim.gridSwing(s, windOn(sim, mx, my, t));
    for (let c = 0; c < W.n; c++) {
      const o = c * 6;
      /* (Live wires 7.305) a bundle pulled down whole with its pole lies from its clamp on the pole still standing to the
         foot of the one that fell, and along the ground where both are down */
      if (lv && !cut && (aDown || bDown)) {
        const ga = A.hAt(E[o], E[o + 1]) + 0.04, gb = A.hAt(E[o + 3], E[o + 4]) + 0.04, za = aDown ? ga : E[o + 2], zb = bDown ? gb : E[o + 5], n = 4;
        let px = E[o], py = E[o + 1], pz = za;
        for (let i = 1; i <= n; i++) {
          const u = i / n, x = E[o] + (E[o + 3] - E[o]) * u, y = E[o + 1] + (E[o + 4] - E[o + 1]) * u, g = A.hAt(x, y) + 0.04;
          const z = aDown && bDown ? g : aDown ? g + (zb - g) * u * u : g + (za - g) * (1 - u) * (1 - u);
          piece(A, px, py, pz, x, y, z, wd, k, 0, undefined, floor); px = x; py = y; pz = z;
        }
        continue;
      }
      if (cut || aDown || bDown || b.dead && !lv) {
        /* cut: each end hangs from where it was held towards the ground */
        for (const [e0, e1, down] of [[0, 3, aDown], [3, 0, bDown]]         ) {
          if (down) continue;
          const x0 = E[o + e0], y0 = E[o + e0 + 1], z0 = E[o + e0 + 2], x1 = x0 + (E[o + e1] - x0) * 0.16, y1 = y0 + (E[o + e1 + 1] - y0) * 0.16;
          piece(A, x0, y0, z0, x1, y1, A.hAt(x1, y1) + 0.3, wd, k, 0, undefined, floor);
        }
        continue;
      }
      const n = !V.e ? 3 : d < FX.near ? 8 : d < FX.mid ? 5 : 3;
      sim.gridWireAt(s, c, 0, P3, phi);
      for (let i = 1; i <= n; i++) {
        sim.gridWireAt(s, c, i / n, Q3, phi);
        piece(A, P3[0], P3[1], P3[2], Q3[0], Q3[1], Q3[2], wd, k, 0, undefined, floor);
        P3[0] = Q3[0]; P3[1] = Q3[1]; P3[2] = Q3[2];
      }
      /* the strain insulators at a strain pole's end of the span */
      if (!lv && d < FX.mid) {
        for (const [end, p] of [[0, a], [3, b]]         ) {
          if (!p.strain || p.kind !== 'pole') continue;
          const ex = E[o + end], ey = E[o + end + 1], ez = E[o + end + 2], ux = (E[o + 3 - end] - ex), uy = (E[o + 4 - end] - ey), ul = Math.hypot(ux, uy) || 1;
          piece(A, ex - ux / ul * HW.strain, ey - uy / ul * HW.strain, ez, ex, ey, ez, 0.06, 'poly', A.SEG_SHADED);
        }
      }
    }
  }
  function drawServices(A     , sim     )       {
    const e = V.e, N = sim.power.nodes;
    for (const n of N) {
      if (n.kind !== 'service' || n.wx == null || n.up < 0) continue;
      if (e && Math.hypot(n.wx - e.x, n.wy - e.y) > FX.svcNear) continue;
      const p = N[n.up]; if (!p || p.fallen || p.lvCut) continue;
      if (!seen(n.wx, n.wy, 4, 30, A)) continue;
      const gp = A.hAt(p.x, p.y), gb = A.hAt(n.wx, n.wy);
      const x0 = p.x - (p.nx || 0) * HW.lvOut, y0 = p.y - (p.ny || 0) * HW.lvOut, z0 = gp + (p.lvZ ?? G.lvZ) - 0.12, x1 = n.wx, y1 = n.wy, z1 = gb + n.wz;
      const L = Math.hypot(x1 - x0, y1 - y0), sag = L * L / (8 * HW.wire.svc.C);
      let px = x0, py = y0, pz = z0;
      for (let i = 1; i <= 3; i++) {
        const u = i / 3, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u - 4 * sag * u * (1 - u);
        piece(A, px, py, pz, x, y, z, 0.016, 'abc', 0);
        px = x; py = y; pz = z;
      }
    }
  }

  /* ---- the frame -------------------------------------------------------------------------------------------------- */
  function draw()       {
    const t0 = performance.now();
    ST.poles = ST.spans = ST.pieces = ST.tanks = 0;
    const sim = root.sim, A = GL.active && GL.api ? GL.api : null, Pw = sim && sim.power;
    if (!A || !Pw || !Pw.mvOrder || !sim.gridWires) return;
    const SS = root.CinderSim && root.CinderSim.Simulation; HW = SS && SS.gridHardware; G = SS && SS.gridModel;
    if (!HW || !G) return;
    if (root.CinderDisplay && !root.CinderDisplay.on('power')) return;
    const P = GL.pov, e = P && P.on && P.eye ? P.eye : null, I = GL.internal, dpr = (I && I.dpr) || 1;
    V.e = e; V.kpx = e ? (P.focalPx || 800) / dpr : Math.max(0.01, (A.view && A.view.k) || 1);
    V.F = e && P.F ? P.F : null; V.tanH = V.F ? Math.tan((P.fovY || 1) / 2) * Math.max(1, (P.cam && P.cam.aspect) || 1.8) + 0.2 : 0;
    const t = A.dT ? A.dT() : sim.time || 0;
    try {
      for (const p of Pw.nodes) {
        if (p.kind !== 'pole') continue;
        const g = A.hAt(p.x, p.y), top = p.top || 9;
        if (!seen(p.x, p.y, g + top / 2, top / 2 + 3, A)) continue;
        const d = distTo(p.x, p.y, g + top / 2);
        ST.poles++;
        drawPole(A, sim, p, p.x, p.y, top, d, false);
        if (p.twin && !p.fallen) drawPole(A, sim, p, p.twin[0], p.twin[1], top - 1, d, true);
        if (p.tank && p.tx != null && !p.fallen) drawTank(A, sim, p, Pw.tx[p.tx], d);
      }
      for (const s of Pw.spans) drawSpan(A, sim, s, t);
      drawServices(A, sim);
    } catch (err) { if (!ST.warned) { ST.warned = true; console.warn('Cinderline: the power network is not drawn (grid-fx.js).', err); } }
    const us = (performance.now() - t0) * 1000;
    ST.us = us; ST.usMax = Math.max(ST.usMax, us); ST.frames++;
  }
  if (typeof root.appendTacticalEntries === 'function') {
    const before = root.appendTacticalEntries;
    root.appendTacticalEntries = function (entries     ) {
      before(entries);
      const sim = root.sim;
      if (sim && sim.power && sim.power.mvOrder) entries.push({ depth: 1e9, draw });
    };
  }
  root.CinderGridFX = { FX, draw, stats: ST };
})(typeof globalThis !== 'undefined' ? globalThis : this);
