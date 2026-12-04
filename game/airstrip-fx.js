/* GENERATED from src/airstrip-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* airstrip-fx.ts (The field 7.164): the light aircraft field's furniture drawn, from the battle's own records of it
   (airstrip.ts furniture: sim.airstrip.lamps, papi, reil, beacon, socks, signs, lit).

     THE LAMPS      each edge light a lamp on its short stem, a glow when the field's lights are lit (pilot-controlled: the
                    clicks' level, low, medium or high), brighter the darker it is. A split lamp shows its other colour to
                    an eye on that side of it: green out toward an approach, red in toward the runway's end, red over a
                    displaced threshold's stretch to the aeroplanes landing over it. (Towers 7.190) Each glow is as plain
                    as the battle's law of a light seen through the air has it (light-seen.ts): in fog the far lamps go
                    out first, as the pilot loses them. The air is counted once: a glow is the renderer's, which fades it
                    again by its own haze where it stands, so the law's glow is made up for that fade (towers-fx.ts fadeAt,
                    the shader's hazeFade in numbers, as far as a glow's colour goes).
     THE PAPI       each unit's light is white to an eye above its setting and red below, by the angle the eye stands over
                    the unit, with a few minutes of arc of pink between, as the real lens's sharp change looks; seen only
                    from the approach it is aimed along (15 deg either way). On the path a pilot sees one of each, as
                    plainly as the same law has each unit's colour, out to 3 km: a glow past the eye's far cut (2.6 km) is
                    not drawn by the renderer at all, so the pilot's own reading (planes-pilot.ts papiSeen, the law's to
                    tens of kilometres) goes further than the picture (the road: the field's lamps through the towers'
                    own pass for points of light, towers-fx.ts, which stands a far lamp at the cut).
     THE REIL       two white strobes at a threshold's sides, flashing together twice a second toward the approach.
     THE WIND CONE  on its mast, the airbase's own sock (airbase-fx.ts drawSock: its droop from the battle's wind at the
                    mast's top, the FAA's 3 knots to turn and 15 to stand straight out), lit from above after sunset.
     THE BEACON     the airbase's own white and green beacon (drawBeacon), from sunset to sunrise.
     THE SIGNS      each hold-short sign a red board on its legs at the holding bars, the runway's two numbers on it in white.

   Page only: it reads the battle's records and draws, and changes nothing. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const GL = root.CinderGL;
  if (!GL) return;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const RGBA = (r        , g        , b        , a        ) => root.CinderGLCore.rgba(r, g, b, a);
  const LAMP                           = { white: [255, 238, 205], green: [80, 232, 120], red: [255, 70, 52], pink: [255, 160, 160] };
  const FX = { r: 0.28, far: 3000, stem: 0.33, papiFan: 15, pink: 3 / 60, reilHz: 2, reilOn: 0.05, lift: 0.003, liftMost: 8, paintStep: 2, paintFar: 3500 };
  let COL      = null;
  const colours = (A     ) => COL || (COL = { orange: A.col('#d9622b'), white: A.col('#e9e6dc'), hoop: A.col('#4b5257'), mast: A.col('#cfcfc8'), stem: A.col('#7d8386'), box: A.col('#2b2f31'), red: A.col('#b3261e'), letter: A.col('#f4f2ea'), leg: A.col('#8a8e90') });
  const AS0 = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.airstrip;
  const papiWhite = (e        , deg        ) => (AS0 && AS0.papiWhite ? AS0.papiWhite(e, deg) : clamp((e - deg) / FX.pink + 0.5, 0, 1));
  const eyeOf = () => { const P = GL.pov; return P && P.on && P.eye ? P.eye : null; };
  /* a glow far off lifted a little over its lamp: the ground there is drawn from coarser tiles, which can stand a metre or
     more above the runway's own graded bed and would hide a lamp a third of a metre tall. Three millimetres a metre past
     150 m (a tenth of a degree as the eye sees it: nothing). */
  const liftAt = (eye     , x        , y        ) => (eye ? clamp((Math.hypot(x - eye.x, y - eye.y) - 150) * FX.lift, 0, FX.liftMost) : 0);
  /* A lamp seen from afar is a point of light, brighter than a bright star: an edge light's hundred candela 1.5 km off puts
     4e-5 lux on the eye, where a first-magnitude star puts 1e-6. Drawn as its lens's own size it would be a fifth of a
     pixel, which the renderer holds at one, its soft edge leaving a dim smudge. So a lamp's glow is never less than `px`
     pixels across its middle (the eye's own blur of a point), full at its centre. */
  const atLeast = (eye     , x        , y        , r        , px        ) => { if (!eye) return r; const P = GL.pov, f = (P && P.focalPx) || 800; return Math.max(r, Math.hypot(x - eye.x, y - eye.y) * px / f); };
  /* how lit a lamp looks against the day: full in the dark, fading through dusk, a little by day (its lens is bright) */
  function against(sim     )         {
    const lux = typeof sim.ambientLux === 'function' ? sim.ambientLux() : sim.timeOfDay === 'night' ? 0.05 : sim.timeOfDay === 'dusk' ? 11.6 : 2000;
    return clamp((Math.log10(400) - Math.log10(Math.max(0.01, lux))) / Math.log10(400), 0.15, 1);
  }
  /* (Towers 7.190) How plainly a light stands out to the eye, by the battle's own law (light-seen.ts: its candela through
     the air there is, against the eye's threshold): nothing at the threshold, whole two decades over it (EST: a lamp a
     hundred times what the eye needs looks fully lit); 1 where there is no law to ask, as before. The PAPI's units each
     ask it (they are what the pilot reads); the edge lights share one reading of the air a frame, to the runway's middle
     (EST: one air over a field a kilometre long), each by its own distance. */
  const P0 = { x: 0, y: 0, z: 0 }, R0      = {}, D0      = {};
  const lightsOf = () => (AS0 && AS0.model && AS0.model.lights) || null;
  const shareOf = (lit        ) => { const L = lightsOf(); return L && L.stepShare ? L.stepShare[lit] || 0 : 0; };
  function plain(sim     , eye     , x        , y        , z        , I        )         {
    const LS = root.CinderLightSeen;
    if (!LS || !LS.seen || !eye || (LS.model && LS.model.on === false)) return 1;
    P0.x = x; P0.y = y; P0.z = z;
    try { const r = LS.seen(sim, eye, P0, I, R0); return r.below ? 0 : clamp(r.margin / 2, 0, 1); } catch (e) { return 1; }
  }
  /* the field's air for its edge lights this frame: the optical depth a metre toward the runway's middle and the eye's
     threshold, or null (no law: every lamp as before) */
  function fieldAir(sim     , eye     , Fd     , A     )                                   {
    const LS = root.CinderLightSeen;
    if (!LS || !LS.depth || !eye || (LS.model && LS.model.on === false) || !(Fd.cx >= 0)) return null;
    try {
      P0.x = Fd.cx; P0.y = Fd.cy; P0.z = A.hAt(Fd.cx, Fd.cy) + 0.4;
      const d = Math.hypot(P0.x - eye.x, P0.y - eye.y, P0.z - eye.z) || 1;
      return { k: LS.depth(sim, eye, P0, D0).tau / d, ET: LS.threshold(sim, eye) };
    } catch (e) { return null; }
  }
  const lampPlain = (air                                  , eye     , x        , y        , z        , I        )         => {
    if (!air || !eye) return 1;
    const d2 = (x - eye.x) * (x - eye.x) + (y - eye.y) * (y - eye.y) + (z - eye.z) * (z - eye.z), d = Math.sqrt(d2) || 1;
    const E = I * Math.exp(-air.k * d) / Math.max(1e-6, d2);
    return E > 0 ? clamp(Math.log10(E / air.ET) / 2, 0, 1) : 0;
  };
  /* a glow's alpha with the air in it by the law (pl), made up for the renderer's own fade at its place so the air is
     counted once (the shader's glow alpha times hazeFade, gl-core.ts; towers-fx.ts fadeAt works it in numbers) */
  const once = (a        , x        , y        , z        )         => {
    const T = root.CinderTowersFX, f = T && T.fadeAt ? T.fadeAt(x, y, z) : 1;
    return clamp(a / (f > 1e-3 ? f : 1e-3), 0, 1);
  };
  /* (The paint) the field's markings as decal pieces, made once a battle (airstrip.ts paintPieces), each piece's colour
     packed once */
  function paintPieces(A     , D       )        {
    const AS = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.airstrip, cols = new Map                ();
    const P = AS && AS.paintPieces ? AS.paintPieces(D, FX.paintStep) : [];
    for (const q of P) { if (!cols.has(q.c)) cols.set(q.c, A.col(q.c)); q.c = cols.get(q.c); }
    return P;
  }
  function draw()       {
    const sim = root.sim, A = GL.active && GL.api ? GL.api : null, Fd = sim && sim.airstrip;
    if (!A || !Fd || !Fd.lamps) return;
    const C = colours(A), eye = eyeOf(), t = sim.time || 0, lit = Fd.lit ? Fd.lit.level : 0, k = against(sim);
    const near = (x        , y        , r        ) => (eye ? (x - eye.x) * (x - eye.x) + (y - eye.y) * (y - eye.y) < r * r : A.inView(x, y, 4));
    /* (The paint) the field's markings (its records in sim.dressing, airstrip.ts paint) laid as decals on the ground: the
       decal pass lies on the ground by a depth offset, where the dressing's strips, two centimetres up among the
       structures, were lost in the depth buffer's grain past a few tens of metres and never showed. Cut into pieces of
       no more than 2 m, so the runway's fall (0.8 per cent) and its crown keep every piece within 3 cm of the ground. */
    if (A.groundDecal && Array.isArray(sim.dressing)) {
      const Pz = Fd.paintPieces || (Fd.paintPieces = paintPieces(A, sim.dressing));
      for (const q of Pz) if (near(q.x, q.y, FX.paintFar)) A.groundDecal(q.x, q.y, q.su, q.sv, q.a, q.c, 2, 0, 1);
    }
    /* the lamps: the stems where an eye is near enough to see them; the glows while lit */
    const lv = [0, 0.45, 0.7, 1][lit] || 0, air = lv ? fieldAir(sim, eye, Fd, A) : null, Lt = lightsOf(), edgeI = (Lt && Lt.edgeCd || 100) * shareOf(lit);
    for (const l of Fd.lamps) {
      if (!near(l.x, l.y, FX.far)) continue;
      const g = A.hAt(l.x, l.y);
      if (near(l.x, l.y, 350)) A.seg(l.x, l.y, g, l.x, l.y, g + FX.stem, 0.05, 0.6, C.stem, A.SEG_ROUND);
      if (!lv) continue;
      let c = l.c;
      if (l.split && eye) { const dx = eye.x - l.x, dy = eye.y - l.y; if (dx * l.split.to.x + dy * l.split.to.y > 0) c = l.split.c; }
      if (!c) continue;
      const rgb = LAMP[c] || LAMP.white, pl = lampPlain(air, eye, l.x, l.y, g + FX.stem, edgeI);
      if (!(pl > 0)) continue;
      const zg = g + FX.stem + 0.05 + liftAt(eye, l.x, l.y), a0 = clamp(0.35 + 0.65 * lv * k, 0, 1) * pl;
      A.glowParticle(l.x, l.y, zg, atLeast(eye, l.x, l.y, FX.r * (0.7 + 0.6 * lv), 1.6 + 1.2 * lv), RGBA(rgb[0], rgb[1], rgb[2], air ? once(a0, l.x, l.y, zg) : a0), 1);
    }
    /* the PAPI: each unit's housing, and its light by the eye's angle over it, as plainly as the law has it, within the
       glows' own reach (FX.far: the renderer's far cut is 2.6 km) */
    for (const P of Fd.papi || []) for (const u of P.units) {
      if (!near(u.x, u.y, FX.far)) continue;
      const g = A.hAt(u.x, u.y), yaw = Math.atan2(P.to.y, P.to.x);
      if (near(u.x, u.y, 600)) { A.boxI(u.x, u.y, g, 0.7, 0.45, u.h - 0.15, A.quatYaw(yaw), C.box, 1); for (const s of [-1, 1]) A.seg(u.x - P.to.y * s * 0.3, u.y + P.to.x * s * 0.3, g, u.x - P.to.y * s * 0.3, u.y + P.to.x * s * 0.3, g + u.h - 0.15, 0.04, 0.5, C.leg, 0); }
      if (!lit || !eye) continue;
      const dx = eye.x - u.x, dy = eye.y - u.y, d = Math.hypot(dx, dy) || 1;
      /* (aimed along the approach: seen within the fan either side of it) */
      if ((dx * P.to.x + dy * P.to.y) / d < Math.cos(FX.papiFan * Math.PI / 180)) continue;
      const e = Math.atan2(eye.z - (g + u.h), d) * 180 / Math.PI, x = papiWhite(e, u.deg);
      const rgb = [255, Math.round(70 + (238 - 70) * x), Math.round(52 + (205 - 52) * x)];
      /* (Towers 7.190) as plainly as the law has its colour's own candela at the clicks' step (airstrip.ts papiCd) */
      const cd = Lt && Lt.papiCd ? shareOf(lit) * (x * Lt.papiCd[0] + (1 - x) * Lt.papiCd[1]) : 0, pl = cd > 0 ? plain(sim, eye, u.x, u.y, g + u.h, cd) : 1;
      if (!(pl > 0)) continue;
      const zu = g + u.h + liftAt(eye, u.x, u.y), a0 = clamp(0.55 + 0.45 * k, 0, 1) * pl;
      A.glowParticle(u.x, u.y, zu, atLeast(eye, u.x, u.y, 0.45 + 0.4 * lv, 3.2), RGBA(rgb[0], rgb[1], rgb[2], cd > 0 ? once(a0, u.x, u.y, zu) : a0), 1);
    }
    /* REIL: together, twice a second, toward the approach */
    if (lit && eye && (t * FX.reilHz) % 1 < FX.reilOn * FX.reilHz) for (const R of Fd.reil || []) {
      const dx = eye.x - R.x, dy = eye.y - R.y, d = Math.hypot(dx, dy) || 1;
      if ((dx * R.to.x + dy * R.to.y) / d < Math.cos(20 * Math.PI / 180)) continue;
      const g = A.hAt(R.x, R.y);
      const zl = g + 0.6 + liftAt(eye, R.x, R.y);
      A.glowParticle(R.x, R.y, zl, atLeast(eye, R.x, R.y, 0.6, 4), RGBA(255, 255, 255, 1), 1);
      A.glowParticle(R.x, R.y, zl, 3.5, RGBA(230, 240, 255, 0.35 * k + 0.1), 1);
    }
    /* the wind cone: its mast, the airbase's own sock on it, a lamp over it after sunset */
    const AF = root.CinderAirbaseFX;
    (Fd.socks || []).forEach((s     , i        ) => {
      if (!near(s.x, s.y, 2600)) return;
      const g = A.hAt(s.x, s.y);
      A.seg(s.x, s.y, g, s.x, s.y, g + s.h + 0.2, 0.08, 0.6, C.mast, A.SEG_ROUND);
      if (AF && AF.drawSock) try { AF.drawSock(A, C, s, 40 + i, t); } catch (e) { }
      if (Fd.dusk) A.glowParticle(s.x, s.y, g + s.h + 0.45, 0.22, RGBA(255, 236, 200, 0.9), 1);
    });
    /* the beacon on its mast */
    const B = Fd.beacon;
    if (B && near(B.x, B.y, 3000)) {
      const g = A.hAt(B.x, B.y);
      A.seg(B.x, B.y, g, B.x, B.y, g + B.z, 0.14, 0.6, C.mast, A.SEG_ROUND);
      if (Fd.dusk && AF && AF.drawBeacon && AF.BEACON) try { AF.drawBeacon(A, { x: B.x, y: B.y, z: B.z - AF.BEACON.up + 0.3 }, t, eye); } catch (e) { }
    }
    /* the signs */
    const CK = root.CinderC172Cockpit;
    for (const S of Fd.signs || []) {
      if (!near(S.x, S.y, 500)) continue;
      const g = A.hAt(S.x, S.y), W = 1.6, H = 0.55, up = 0.3, fx = Math.cos(S.yaw), fy = Math.sin(S.yaw), sx = -fy, sy = fx;
      A.boxI(S.x, S.y, g + up, 0.12, W, H, A.quatYaw(S.yaw), C.red, 1);
      for (const s of [-1, 1]) A.seg(S.x + sx * s * 0.6, S.y + sy * s * 0.6, g, S.x + sx * s * 0.6, S.y + sy * s * 0.6, g + up, 0.05, 0.5, C.leg, 0);
      if (CK && CK.strokes && near(S.x, S.y, 220)) {
        /* the legend on its face (the face toward the taxiway: along the sign's yaw), read left to right as its pilot faces it */
        const o = [S.x + fx * 0.065, S.y + fy * 0.065, g + up + H / 2], along = [-sx, -sy, 0], upv = [0, 0, 1];
        for (const [a, b] of CK.strokes(S.text, o, along, upv, 0.30, 'c')) A.seg(a[0], a[1], a[2], b[0], b[1], b[2], 0.045, 0.6, C.letter, 0);
      }
    }
  }
  if (typeof root.appendTacticalEntries === 'function') {
    const before = root.appendTacticalEntries;
    root.appendTacticalEntries = function (entries     ) {
      before(entries);
      const sim = root.sim;
      if (sim && sim.airstrip && sim.airstrip.lamps) entries.push({ depth: 1e9, draw });
    };
  }
  /* the PAPI's law is the battle's (airstrip.ts papiWhite) */
  root.CinderAirstripFX = { FX, draw, papiWhite, liftAt };
})(typeof globalThis !== 'undefined' ? globalThis : this);
