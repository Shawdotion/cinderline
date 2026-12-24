/* GENERATED from src/gl-range.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gl-range.ts (The range): the range as the page draws it. Drawing only: nothing here is read by the battle.

   Every object of the range (firing-range.ts: o.drawnBy 'range', o.rangeLook) is drawn here as what it is: the earth
   banks of the berms, the range house's concrete and its roof (left off when the eye is above it, so the bays can be
   looked into from the map), its steel trap and baffles, the booths, the benches and tables on their legs, the shed's
   roof on its posts. And every gun and magazine that is a record of its own (guns.ts: it.drawnBy 'range') is drawn as
   its own model, the parts first person draws it with (pov-weapons.ts, gl-world.ts drawGunModel), at its body's pose
   (things.ts): a gun lies on its bench as the rifle it is, its magazine out of its well, its bolt back when it is held
   open. Far off, a gun is a stroke.

   Registered as GL.rangeLook, called once a frame from gl-world.js after the loose things; GL.rangeGunFrame(it) is the
   frame a lying gun's model is drawn at, for the first person's move between a bench and his hands (range-ui.ts). */
(function () {
  'use strict';
  const GL = (window       ).CinderGL;
  if (!GL || !GL.vk) return;
  const K = GL.vk, col = K.col;
  const COL      = {};
  const cc = (h        ) => COL[h] || (COL[h] = col(h));
  const PAL = {
    grass: '#6c7a46', earth: '#7d6b4c', earthDark: '#665739', concrete: '#a3a39b', concreteDark: '#8a8a83', roof: '#6b6e70', roofEdge: '#55585a',
    steel: '#3d4347', steelLit: '#596066', wood: '#8a6a45', woodDark: '#6a4f31', ply: '#b89a6c', post: '#5d4a33', shed: '#7c8068', shedRib: '#6a6e58',
    counter: '#6e5a3e', number: '#e8e2cf',
    /* (The timer) a shot timer's case, its display and its keys */
    timer: '#2f3336', lcd: '#9aa58c', key: '#c9c4b5',
  };
  const Q0 = [0, 0, 0, 1];
  /* a box from its centre (x, y, cz), level */
  const box = (x        , y        , cz        , a        , b        , c        , colour     ) => K.box(x, y, cz - c / 2, a, b, c, Q0, colour);

  /* ---- the objects ------------------------------------------------------------------------------------------------- */
  const LOOK                                                            = {
    berm(o     ) {
      /* an earth bank: stepped in four layers from its foot to a grassed crown */
      const n = 4, z0 = o.z || 0, along = o.w >= o.d;
      for (let k = 0; k < n; k++) {
        const f = 1 - k * 0.22, h = o.h / n;
        const a = along ? o.w : o.w * f, b = along ? o.d * f : o.d;
        box(o.x, o.y, z0 + h * (k + 0.5), a, b, h, cc(k === n - 1 ? PAL.grass : k % 2 ? PAL.earthDark : PAL.earth));
      }
    },
    bench(o     , near         ) {
      const z0 = o.z || 0, P = o.parts;
      /* (Clean edges) its parts as the battle has them (firing-range.ts furnitureParts: what a round meets); far off, its
         top over a block */
      if (!near || !P) { const t = 0.05; box(o.x, o.y, z0 + o.h - t / 2, o.w, o.d, t, cc(PAL.wood)); box(o.x, o.y, z0 + (o.h - t) / 2, o.w * 0.9, o.d * 0.9, o.h - t, cc(PAL.woodDark)); return; }
      const c = o.yaw ? Math.cos(o.yaw) : 1, s = o.yaw ? Math.sin(o.yaw) : 0;
      for (const q of P) box(o.x + q.x * c - q.y * s, o.y + q.x * s + q.y * c, z0 + q.z + q.h / 2, q.w, q.d, q.h, cc(q.name === 'top' ? PAL.wood : PAL.woodDark));
    },
    table(o     , near         , sim     ) { LOOK.bench(o, near, sim); },
    counter(o     ) {
      const z0 = o.z || 0;
      box(o.x, o.y, z0 + o.h - 0.025, o.w + 0.06, o.d + 0.06, 0.05, cc(PAL.wood));
      box(o.x, o.y, z0 + (o.h - 0.05) / 2, o.w, o.d, o.h - 0.05, cc(PAL.counter));
    },
    houseWall(o     ) { box(o.x, o.y, (o.z || 0) + o.h / 2, o.w, o.d, o.h, cc(PAL.concrete)); },
    roof(o     , near         , sim     ) {
      /* seen from above (the map, a free camera over it) the roof is left off: the bays are what is wanted there */
      const P = GL.pov;
      if (!(P && P.on && P.eye && P.eye.z < (o.z || 0) + 1)) return;
      box(o.x, o.y, (o.z || 0) + o.h / 2, o.w, o.d, o.h, cc(PAL.roof));
      /* its beams under it, every four metres across the bays */
      for (let x = o.x - o.w / 2 + 2; x < o.x + o.w / 2; x += 4) box(x, o.y, (o.z || 0) - 0.12, 0.18, o.d - 0.4, 0.24, cc(PAL.roofEdge));
    },
    trap(o     ) {
      /* the trap: steel plates sloping back to the throat, under a dark hood */
      const z0 = o.z || 0;
      box(o.x, o.y, z0 + o.h / 2, o.w, o.d, o.h, cc(PAL.steel));
      box(o.x - o.w / 2 - 0.01, o.y, z0 + o.h * 0.42, 0.02, o.d * 0.98, o.h * 0.84, cc(PAL.steelLit));
    },
    /* (The timer) a shot timer lying on its bench: its case, and near, its display's window and its two keys */
    timer(o     , near         ) {
      const z0 = o.z || 0;
      box(o.x, o.y, z0 + o.h / 2, o.w, o.d, o.h, cc(PAL.timer));
      if (!near) return;
      box(o.x, o.y - o.d * 0.12, z0 + o.h + 0.001, o.w * 0.7, o.d * 0.5, 0.002, cc(PAL.lcd));
      box(o.x - o.w * 0.2, o.y + o.d * 0.3, z0 + o.h + 0.003, 0.014, 0.014, 0.006, cc(PAL.key));
      box(o.x + o.w * 0.2, o.y + o.d * 0.3, z0 + o.h + 0.003, 0.014, 0.014, 0.006, cc(PAL.key));
    },
    baffle(o     ) { box(o.x, o.y, (o.z || 0) + o.h / 2, o.w, o.d, o.h, cc(PAL.steel)); },
    partition(o     ) { box(o.x, o.y, (o.z || 0) + o.h / 2, o.w, o.d, o.h, cc(PAL.ply)); },
    shedRoof(o     ) {
      const P = GL.pov;
      if (!(P && P.on && P.eye && P.eye.z < (o.z || 0) + 1)) return;
      box(o.x, o.y, (o.z || 0) + o.h / 2, o.w, o.d, o.h, cc(PAL.shed));
      for (let y = o.y - o.d / 2 + 0.4; y < o.y + o.d / 2; y += 0.8) box(o.x, y, (o.z || 0) - 0.02, o.w, 0.06, 0.04, cc(PAL.shedRib));
    },
    post(o     ) { box(o.x, o.y, (o.z || 0) + o.h / 2, o.w, o.d, o.h, cc(PAL.post)); },
    /* a concrete block on the frames' ground, its top a little narrower (a jersey barrier's shoulder) */
    block(o     ) {
      const z0 = o.z || 0;
      box(o.x, o.y, z0 + o.h * 0.3, o.w, o.d, o.h * 0.6, cc(PAL.concreteDark));
      box(o.x, o.y, z0 + o.h * 0.8, o.w * 0.45, o.d, o.h * 0.4, cc(PAL.concrete));
    },
  };
  let OBJS               = null, OBJS_FOR      = null, OBJS_N = -1;
  function objectsOf(sim     )        {
    if (OBJS_FOR !== sim || OBJS_N !== sim.objects.length) { OBJS_FOR = sim; OBJS_N = sim.objects.length; OBJS = sim.objects.filter((o     ) => o.drawnBy === 'range' && o.rangeLook); }
    return OBJS ;
  }

  /* ---- the guns and magazines --------------------------------------------------------------------------------------- */
  const V = () => (window       ).CinderViewmodels || null;
  const BOUNDS = new Map             ();
  /* (Openings) a model's piece, end to end along an axis: the box it fills */
  const lo = (q     , i        ) => q.c[i] - (q.s ? q.s[i] / 2 : 0), hi = (q     , i        ) => q.c[i] + (q.s ? q.s[i] / 2 : 0);
  /* and whether it has been made yet: it is made on another thread (gl-guns.ts), and asked for here; till then a gun lying is a
     stroke along it, by its row's own length */
  function madeYet(key        )          {
    const v = V(); if (!v || !v.made) return !!v;
    if (v.made(key)) return true;
    const N = GL.guns; if (!N || !N.ready || !N.ready()) return false;
    if (!N.have(key)) { N.ask(key, false, 4); return false; }
    return true;
  }
  /* a model's extent along its length and the centre of its magazine's parts (model metres) */
  function boundsOf(key        )      {
    let b = BOUNDS.get(key);
    if (b) return b;
    const S = V() ? V().spec(key) : null;
    if (!madeYet(key)) { const m = (S && S.muzzle) || .5, a = S && S.held ? S.held.butt : -.3; return { x0: a, x1: m, cx: (a + m) / 2, bore: -((S && S.sightH) || .068), side: 0, mag: null, magLen: .2, travel: (S && S.travel) || .06 }; }
    const parts = V().parts(key);
    let x0 = 1e9, x1 = -1e9;
    const mag = [0, 0, 0]; let mn = 0, mz0 = 1e9, mz1 = -1e9;
    for (const q of parts || []) {
      if (q.k !== 'mesh') continue;
      if (q.tag !== 'mag') { x0 = Math.min(x0, lo(q, 0)); x1 = Math.max(x1, hi(q, 0)); }
      else { mag[0] += q.c[0]; mag[1] += q.c[1]; mag[2] += q.c[2]; mn++; mz0 = Math.min(mz0, lo(q, 2)); mz1 = Math.max(mz1, hi(q, 2)); }
    }
    if (!(x1 > x0)) { x0 = -0.4; x1 = 0.5; }
    b = { x0, x1, cx: (x0 + x1) / 2, bore: -((S && S.sightH) || 0.068), mag: mn ? [mag[0] / mn, mag[1] / mn, mag[2] / mn] : null, magLen: mn ? mz1 - mz0 : 0.2, travel: (S && S.travel) || 0.06 };
    BOUNDS.set(key, b);
    return b;
  }
  const isPistolId = (id        ) => { const W = (window       ).CinderSim && (window       ).CinderSim.Simulation.weaponProfiles; return !!(W && W[id] && W[id].pistol); };
  /* the model a gun record is drawn as: its own, with its sight (iron sights where it has none) */
  function keyOf(g     )                {
    const v = V(); if (!v) return null;
    const base = v.key(g.weaponId, isPistolId(g.weaponId) ? 'PISTOL' : 'RIFLE');
    return v.fit(base, g.fit && g.fit.optic ? g.fit.optic : 'iron');
  }
  GL.rangeGunKey = keyOf;
  /* where a lying gun's model is: its sight's origin and its axes, from its body (the model's length centred on the body,
     its bore on the body's line) */
  function gunFrame(it     , key         )      {
    const t = it && it.thing, g = it && it.gun;
    if (!g) return null;
    const k = key || keyOf(g); if (!k) return null;
    const B = boundsOf(k);
    let F          , R          , U          , p          ;
    if (t) { const M = t.R; F = [M[0], M[3], M[6]]; R = [M[1], M[4], M[7]]; U = [M[2], M[5], M[8]]; p = [t.px, t.py, t.pz]; }
    else { const a = it.angle || 0; F = [Math.cos(a), Math.sin(a), 0]; R = [0, 0, 1]; U = [Math.sin(a), -Math.cos(a), 0]; p = [it.x, it.y, it.z || 0]; }
    const ox = B.cx, oz = B.bore;
    return { O: [p[0] - F[0] * ox - U[0] * oz, p[1] - F[1] * ox - U[1] * oz, p[2] - F[2] * ox - U[2] * oz], F, R, U, key: k };
  }
  GL.rangeGunFrame = gunFrame;
  /* where a lying magazine's parts are drawn: its gun's model's magazine, its length along the body's own length */
  function magFrame(it     , key        )      {
    const t = it.thing, B = boundsOf(key);
    if (!t || !B.mag) return null;
    const M = t.R, F = [M[2], M[5], M[8]], R = [M[1], M[4], M[7]], U = [-M[0], -M[3], -M[6]], m = B.mag;
    return { O: [t.px - F[0] * m[0] - R[0] * m[1] - U[0] * m[2], t.py - F[1] * m[0] - R[1] * m[1] - U[1] * m[2], t.pz - F[2] * m[0] - R[2] * m[1] - U[2] * m[2]], F, R, U };
  }
  /* ---- sights and kit ------------------------------------------------------------------------------------------------------
     A sight lying on the bench is drawn as its own parts: the ones a gun of its mount draws for it (pov-weapons.ts tags them
     'optic' and 'scope'), lifted off that gun and stood upright on the bench, pointing down the range. The kit (a light, a
     torch, a laser, a fore-grip, a bipod) is models of its own (gun-kit.ts), on the bench and on a gun's fore-end; the plain
     shapes below are for a browser that cannot draw those. */
  const OPTIC_BASE                         = { kobra: 'ak74', p1p63: 'ak74', p1p78: 'ak74', pso1: 'svd', zf424: 'g3', hunter: 'hunting308', mk4lrt: 'm110',
    pmii525: 'sniper338', mk4m3: 'm110' };
  const SIGHT_PARTS = new Map             ();
  function sightParts(id        )      {
    let r = SIGHT_PARTS.get(id);
    if (r !== undefined) return r;
    const v = V(); if (!v) return null;
    const key = v.fit(OPTIC_BASE[id] || 'm4a1', id); if (!madeYet(key)) return null;
    const parts = (v.parts(key) || []).filter((q     ) => q.k === 'mesh' && (q.tag === 'optic' || q.tag === 'scope'));
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9;
    for (const q of parts) { x0 = Math.min(x0, lo(q, 0)); x1 = Math.max(x1, hi(q, 0)); y0 = Math.min(y0, lo(q, 1)); y1 = Math.max(y1, hi(q, 1)); z0 = Math.min(z0, lo(q, 2)); }
    r = parts.length ? { key, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, z0 } : null;
    SIGHT_PARTS.set(id, r);
    return r;
  }
  const KITC = { body: '#1f2224', lens: '#9fb3c0', laser: '#3b4a2f', grip: '#26292b', strap: '#3a3f36', leg: '#2d3033' };
  /* a piece of kit in a frame {O, F, R, U}, at (x, y, z) of that frame (metres along it, to its right, up) */
  function kitPiece(id        , fr     , at          , lying         )       {
    const p = fp(fr, at), sf = K.SEG_ROUND | K.SEG_SHADED, F = fr.F, U = fr.U;
    const along = (a        , b        , r        , c        ) => { const A = fp(fr, [at[0] + a, at[1], at[2]]), B = fp(fr, [at[0] + b, at[1], at[2]]); K.seg(A[0], A[1], A[2], B[0], B[1], B[2], r * 2, 0.5, cc(c), sf); };
    if (id === 'light' || id === 'torch') { along(-0.06, 0.06, id === 'torch' ? 0.014 : 0.012, KITC.body); along(0.06, 0.075, id === 'torch' ? 0.017 : 0.015, KITC.body);
      const L = fp(fr, [at[0] + 0.077, at[1], at[2]]); K.disc(L[0], L[1], L[2], 0.011, 0.4, cc(KITC.lens), 1, 0); return; }
    if (id === 'laser') { const Q = quatAxes(F, fr.R, U); K.box(p[0] - U[0] * 0.015, p[1] - U[1] * 0.015, p[2] - U[2] * 0.015, 0.075, 0.038, 0.03, Q, cc(KITC.laser)); return; }
    if (id === 'grip') {
      if (lying) { along(-0.05, 0.05, 0.017, KITC.grip); return; }
      const A = p, B = [p[0] - U[0] * 0.1 - F[0] * 0.012, p[1] - U[1] * 0.1 - F[1] * 0.012, p[2] - U[2] * 0.1 - F[2] * 0.012];
      K.seg(A[0], A[1], A[2], B[0], B[1], B[2], 0.034, 0.5, cc(KITC.grip), sf); return;
    }
    if (id === 'bipod') {
      /* folded along the fore-end: two legs from its clamp, forward */
      for (const s of [-1, 1]) { const A = fp(fr, [at[0], at[1] + s * 0.018, at[2]]), B = fp(fr, [at[0] + 0.2, at[1] + s * 0.022, at[2] - 0.012]);
        K.seg(A[0], A[1], A[2], B[0], B[1], B[2], 0.012, 0.5, cc(KITC.leg), sf); }
      K.box(p[0] - U[0] * 0.015, p[1] - U[1] * 0.015, p[2] - U[2] * 0.015, 0.04, 0.05, 0.03, quatAxes(F, fr.R, U), cc(KITC.leg));
    }
  }
  /* WHAT HANGS ON A GUN besides its sight. S.seats (pov-weapons.ts) says where each thing's clamp takes hold, and S.tapeKey which
     model is the torch taped to this gun. hands: it is in the player's own hands. down: its legs are out and the gun stands on
     them, so each leg reaches from its pin to the ground (actions.ts place, by how high that is). */
  const HUNG      = { hands: false, near: false, later: true }, LEGS      = { legs: 0, ap: null };
  /* (By their own light 7.422) the middle of each lamp's glass from its clamp (m: ahead, right, up): the rail light's, the laser box's
     floodlight; a taped torch's is by its gun (S.tape). Written to GL.gunLampTo when somebody wants it (gl-world.ts lampSeat) */
  const GLASS      = { light: ['rail', 0.105, 0, 0.018], laser: ['ir', 0.0736, -0.0194, 0.015] };
  const glassAt = (T     , key        , fr     , x        , y        , z        ) => { const q = T[key] || (T[key] = { x: 0, y: 0, z: 0, f: 0 }), O = fr.O, F = fr.F, R = fr.R, U = fr.U; q.x = O[0] + F[0] * x + R[0] * y + U[0] * z; q.y = O[1] + F[1] * x + R[1] * y + U[1] * z; q.z = O[2] + F[2] * x + R[2] * y + U[2] * z; q.f = K.frame; };
  const FIXED                         = { rail: 'kit:rail', band: 'kit:band' }, PIECE                         = { laser: 'kit:laser', light: 'kit:light', torch: 'kit:torch', grip: 'kit:grip', bipod: 'kit:bipod' };
  function hung(fit     , fr     , S     , hands         , down         )       {
    const NG = GL.guns, T = (window       ).CinderGunKit, Q = S.seats; if (!Q) return;
    HUNG.hands = hands; HUNG.near = hands || K.kitPx(fr.O[0], fr.O[1], fr.O[2]) >= NG.close;
    const put = (what        ) => {
      const q = Q[what]; if (!q) return;
      const at = T.seated(fr, q.at, q.roll); if (q.on) NG.put(FIXED[q.on], at, null, null, HUNG);
      const L = what === 'bipod' && down && T.ROWS['kit:bipod'].at && T.ROWS['kit:bipod'].at.legs; if (L) { const p = fp(at, L.o); LEGS.legs = p[2] - K.hAt(p[0], p[1]); }
      NG.put(PIECE[what], at, L ? LEGS : null, L ? T.ROWS['kit:bipod'] : null, HUNG);
      const g = GLASS[what]; if (g && GL.gunLampTo) glassAt(GL.gunLampTo, g[0], at, g[1], g[2], g[3]);
    };
    if (fit.laser) put('laser');
    if (fit.light) { if (Q.light) put('light'); else if (S.tapeKey) { NG.put(S.tapeKey, fr, null, null, HUNG); const a = S.tape && S.tape.axis; if (a && GL.gunLampTo) glassAt(GL.gunLampTo, 'taped', fr, (a[0] + T.TORCH.L + (S.tape.more || 0)) / 1000, a[1] / 1000, a[2] / 1000 - (S.sightH || 0.06)); } }
    if (fit.grip) put('grip');
    if (fit.bipod) put('bipod');
  }
  GL.gunExtras = function (fit     , fr     , S     , hands          , down          )       {
    if (!fit || !fr || !S) return;
    if (GL.guns && GL.guns.ready()) { hung(fit, fr, S, !!hands, !!down); return; }
    const fx = (S.fore || [0.2, 0, -0.1])[0], bz = -(S.sightH || 0.068), M = (window       ).CinderSim && (window       ).CinderSim.Simulation.attachModel;
    const tape = M && M.mounts && M.mounts[fit.gun] && M.mounts[fit.gun].fore === 'tape';
    if (fit.grip) kitPiece('grip', fr, [fx - 0.03, 0, bz - 0.035], false);
    if (fit.light) {
      kitPiece(fit.light, fr, [fx + 0.06, 0.032, bz - 0.005], false);
      if (tape) for (const dx of [0.02, 0.1]) { const A = fp(fr, [fx + dx, 0.032, bz - 0.005]); K.seg(A[0], A[1], A[2], A[0] + fr.F[0] * 0.012, A[1] + fr.F[1] * 0.012, A[2] + fr.F[2] * 0.012, 0.05, 0.5, cc(KITC.strap), K.SEG_ROUND); }
    }
    if (fit.laser) kitPiece('laser', fr, [fx + 0.05, -0.034, bz], false);
    if (fit.bipod) kitPiece('bipod', fr, [fx + 0.1, 0, bz - 0.03], false);
  };
  function drawSight(it     )         {
    const rec = it.sight, z = it.z || 0;
    if (K.inView && !K.inView(it.x, it.y)) return 0;
    const px = K.kitPx(it.x, it.y, z);
    if (px * 0.2 < 2) return 0;
    const a = it.angle || 0, F = [Math.cos(a), Math.sin(a), 0], R = [-Math.sin(a), Math.cos(a), 0], U = [0, 0, 1];
    const SP = (window       ).CinderSim && (window       ).CinderSim.Simulation.attachModel && (window       ).CinderSim.Simulation.attachModel.optics[rec.id] ? sightParts(rec.id) : null;
    if (SP) {
      const fr = { O: [it.x - F[0] * SP.cx - R[0] * SP.cy, it.y - F[1] * SP.cx - R[1] * SP.cy, z - SP.z0 + 0.002], F, R, U };
      if (px > 30 && GL.drawGunModel(SP.key, fr, { only: ['optic', 'scope', 'lens'] })) return 1;
      K.box(it.x, it.y, z, 0.15, 0.04, 0.05, Q0, cc(KITC.body));
      return 1;
    }
    const T = (window       ).CinderGunKit, row = T && T.ROWS[PIECE[rec.id]];
    if (row && GL.guns && GL.guns.ready()) {
      /* on its clamp, or on its side: whichever way it would come to rest */
      const h = row.flat[1] / 1000; HUNG.hands = false; HUNG.near = px >= GL.guns.close;
      GL.guns.put(PIECE[rec.id], T.seated({ O: [it.x, it.y, z], F, R, U }, [0, 0, h], row.flat[0]), null, null, HUNG);
      return 1;
    }
    const fr = { O: [it.x, it.y, z + 0.02], F, R, U };
    kitPiece(rec.id, fr, [0, 0, 0], true);
    return 1;
  }

  const STROKE = '#2a2c27';
  function drawItem(it     , sim     )         {
    if (it.sight) return drawSight(it);
    if (it.held) return 0;
    const t = it.thing, x = t ? t.px : it.x, y = t ? t.py : it.y, z = t ? t.pz : it.z || 0;
    if (K.inView && !K.inView(x, y)) return 0;
    const px = K.kitPx(x, y, z);
    if (it.gun) {
      const g = it.gun, k = keyOf(g);
      const fr = k ? gunFrame(it, k) : null;
      if (k && fr && px > 60 && GL.drawGunModel) return GL.drawGunModel(k, fr, { noMag: !g.mag, back: g.open ? boundsOf(k).travel : 0, fit: g.fit }) ? 1 : 0;
      if (px * 0.9 < 2) return 0;
      /* far: a stroke along it */
      const L = (window       ).CinderSim.Simulation.gunLength ? (window       ).CinderSim.Simulation.gunLength(g.weaponId) : 0.9, F = fr ? fr.F : [Math.cos(it.angle || 0), Math.sin(it.angle || 0), 0];
      K.box(x, y, z - 0.03, L, 0.05, 0.06, t ? [t.qx, t.qy, t.qz, t.qw] : Q0, cc(STROKE));
      return 1;
    }
    if (it.mag) {
      if (px * 0.2 < 2) return 0;
      const v = V(), k = v ? v.key(it.mag.weaponId, isPistolId(it.mag.weaponId) ? 'PISTOL' : 'RIFLE') : null;
      const fr = k && px > 80 ? magFrame(it, k) : null;
      if (k && fr && GL.drawGunModel(k, fr, { only: 'mag' })) return 1;
      if (t) K.box(x, y, z - t.h / 2, t.l, t.w, t.h, [t.qx, t.qy, t.qz, t.qw], cc('#2c2e2a'));
      return 1;
    }
    return 0;
  }

  /* ---- his own hands, in first person, where no gun is in them yet ---------------------------------------------------------
     A gun taken off a bench: before his hands close on it they go out to it, the right to its grip and the left to its
     fore-end, each on his own arm (the elbow from his shoulder: gl-world.ts armIK); laid down, they come back from it. And a
     magazine in his support hand on its way between a bench or a pouch and the well is drawn in that hand. Gloves and
     sleeves as first person draws them on a gun. */
  const HANDC = { glove: '#3d382f', gloveTan: '#7d6c50', sleeve: '#55665c', sleeveRed: '#6f7064', cuff: '#45534b' };
  const lerp3 = (a          , b          , k        ) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const sm = (k        ) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
  const fp = (fr     , p          ) => [fr.O[0] + fr.F[0] * p[0] + fr.R[0] * p[1] + fr.U[0] * p[2], fr.O[1] + fr.F[1] * p[0] + fr.R[1] * p[1] + fr.U[1] * p[2], fr.O[2] + fr.F[2] * p[0] + fr.R[2] * p[1] + fr.U[2] * p[2]];
  function arm(u     , C     , hand          , side        , team        )       {
    if (!GL.armIK) return;
    const ik = GL.armIK(u, C, hand, side), sleeve = cc(team ? HANDC.sleeveRed : HANDC.sleeve), glove = cc(team ? HANDC.gloveTan : HANDC.glove);
    const e = ik.e, sf = K.SEG_ROUND | K.SEG_SHADED;
    K.seg(hand[0], hand[1], hand[2], e[0], e[1], e[2], 0.07, 1, sleeve, sf);
    const d = [hand[0] - e[0], hand[1] - e[1], hand[2] - e[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, w = [hand[0] + d[0] / l * 0.05, hand[1] + d[1] / l * 0.05, hand[2] + d[2] / l * 0.05];
    K.seg(hand[0], hand[1], hand[2], w[0], w[1], w[2], 0.06, 1, glove, sf);
  }
  function ownHands(sim     )         {
    const P = GL.pov, PC = (window       ).CinderPOVControl;
    if (!P || !P.on || !P.control || !PC || !PC.state) return 0;
    const C = PC.state(), u = PC.man ? PC.man() : null;
    if (!C || !u || !C.cam || u.vehicle) return 0;
    let n = 0;
    /* a magazine in his support hand: the gun's own magazine, upright as it goes into the well */
    if (u.gunHand && C.supW && C.wf && C.key) {
      const B = boundsOf(C.key), m = B.mag;
      if (m) { const fr = { O: [C.supW[0] - C.wf.F[0] * m[0] - C.wf.R[0] * m[1] - C.wf.U[0] * m[2], C.supW[1] - C.wf.F[1] * m[0] - C.wf.R[1] * m[1] - C.wf.U[1] * m[2], C.supW[2] - C.wf.F[2] * m[0] - C.wf.R[2] * m[1] - C.wf.U[2] * m[2] + 0.06], F: C.wf.F, R: C.wf.R, U: C.wf.U };
        if (GL.drawGunModel(C.key, fr, { only: 'mag' })) n++; }
    }
    const h = u.hands; if (!h || !h.steps) return n;
    const t = sim.time, st = h.steps.find((x     ) => t >= x.t0 && t < x.t1);
    if (!st) return n;
    let it      = null, k = 0;
    if (h.act === 'gunTake' && (st.ph === 'reach' || st.ph === 'grip')) { it = h.arg && h.arg.item; k = st.ph === 'reach' ? sm((t - st.t0) / Math.max(0.05, st.t1 - st.t0)) : 1; }
    else if (h.act === 'gunPut' && st.ph === 'back') { it = u.gunLaid; k = 1 - sm((t - st.t0) / Math.max(0.05, st.t1 - st.t0)); }
    if (!it || !it.gun) return n;
    const key = keyOf(it.gun), fr = key ? gunFrame(it, key) : null, v = V();
    if (!fr || !v) return n;
    const S = v.spec(key), cam = C.cam, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const rest = (side        ) => [cam.x + cy * 0.22 - sy * 0.2 * side, cam.y + sy * 0.22 + cy * 0.2 * side, cam.z - 0.62];
    const grip = fp(fr, S.grip || [-0.04, 0, -0.12]), fore = fp(fr, S.fore || [0.2, 0, -0.1]);
    arm(u, C, lerp3(rest(1), grip, k), 1, u.team || 0);
    arm(u, C, lerp3(rest(-1), fore, k), -1, u.team || 0);
    return n + 2;
  }

  /* ---- the targets (range-targets.ts) ---------------------------------------------------------------------------------------
     Each drawn where the battle has it: a sheet on its frame of two posts and a batten, a plate on its two chains from a
     crossbar on two posts (tipped by its swing and turned by its twist), a figure on its lifter (folded back on its hinge
     as it goes down), the running man on his trolley, a carrier on its rail under the range house's roof. The holes are on
     the sheet where the rounds went, at their size (a 5.56 is 5.7 mm: through a sight at a hundred metres it is a speck,
     as it is); the lead a round leaves on steel, grey, where it struck. */
  const TPAL = { sheet: '#e9e4d2', buff: '#d6c9a4', fig: '#4f5a3a', grid: '#9aa0a6', bull: '#1d1f22', ring: '#3c4046', frame: '#7d6243',
    steel: '#4a5156', paint: '#d8d2c0', chain: '#3a3d40', hole: '#16181a', lead: '#8c8f8f', lifter: '#5b5f52', trolley: '#585c5f', rail: '#6a6d70' };
  /* a quaternion from three axes (columns of the turn: the box's own x, y and z in the world) */
  function quatAxes(X          , Y          , Z          )           {
    const m00 = X[0], m10 = X[1], m20 = X[2], m01 = Y[0], m11 = Y[1], m21 = Y[2], m02 = Z[0], m12 = Z[1], m22 = Z[2];
    const tr = m00 + m11 + m22;
    let x, y, z, w;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; w = s / 4; x = (m21 - m12) / s; y = (m02 - m20) / s; z = (m10 - m01) / s; }
    else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; w = (m21 - m12) / s; x = s / 4; y = (m01 + m10) / s; z = (m02 + m20) / s; }
    else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; w = (m02 - m20) / s; x = (m01 + m10) / s; y = s / 4; z = (m12 + m21) / s; }
    else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = s / 4; }
    return [x, y, z, w];
  }
  /* a box on a target's face: (fx, fy) on the face from its middle (right, up), dn out from it toward the line, sizes along
     the face's right and up and its thickness */
  function onFace(F     , Q          , fx        , fy        , dn        , w        , h        , t        , colour     )       {
    const x = F.cx + F.r[0] * fx + F.u[0] * fy + F.n[0] * dn, y = F.cy + F.r[1] * fx + F.u[1] * fy + F.n[1] * dn, z = F.cz + F.r[2] * fx + F.u[2] * fy + F.n[2] * dn;
    /* K.box's z is the box's foot: its middle less half its height straight down, whichever way the box is turned (the
       box shader adds h/2 along the world's up; it was taken along the face's, and a swung plate or a folding figure was
       drawn off the face the rounds strike: 8 cm at a 40 degree swing) */
    K.box(x, y, z - h / 2, t, w, h, Q, colour);
  }
  /* the figure on a sheet: a charging man's head, shoulders and body (Figure 11, as range.ts has it), in olive on buff */
  function figure11(F     , Q          , dn        )       {
    const fw = 0.445, fh = 1.145, c = cc(TPAL.fig);
    onFace(F, Q, 0, -fh / 2 + 0.36, dn, fw, 0.72, 0.004, c);
    onFace(F, Q, 0, -fh / 2 + 0.78, dn, fw * 0.82, 0.14, 0.004, c);
    onFace(F, Q, 0, fh / 2 - 0.12, dn, 0.2, 0.24, 0.004, c);
  }
  function faceSheet(T     , F     , Q          , near         )       {
    const f = T.face, colour = cc(f.shape === 'fig11' ? TPAL.buff : TPAL.sheet);
    onFace(F, Q, 0, 0, 0, f.w, f.h, 0.006, colour);
    if (!near) return;
    if (f.shape === 'fig11') figure11(F, Q, 0.004);
    else if (f.shape === 'grid') {
      /* a zeroing card: the grid's lines every `grid` metres and the aiming square in its middle */
      const gl = cc(TPAL.grid), g = f.grid || 0.025, n = Math.floor(f.w / g / 2);
      for (let k = -n; k <= n; k++) { onFace(F, Q, k * g, 0, 0.004, 0.0015, f.h, 0.002, gl); onFace(F, Q, 0, k * g, 0.004, f.w, 0.0015, 0.002, gl); }
      onFace(F, Q, 0, 0, 0.005, f.w * 0.12, f.w * 0.12, 0.002, cc(TPAL.bull));
      onFace(F, Q, 0, 0, 0.006, f.w * 0.08, f.w * 0.08, 0.002, cc(TPAL.sheet));
    } else if (f.shape === 'bull') {
      for (const [r, c] of [[0.2, TPAL.ring], [0.13, TPAL.bull], [0.05, TPAL.sheet], [0.02, TPAL.bull]]       ) onFace(F, Q, 0, 0.05, 0.004 + r * 0.001, r * 2, r * 2, 0.002, cc(c));
    }
    /* the holes, where the rounds went: each its own strike's mark on the face as it stands now */
    const hc = cc(TPAL.hole);
    for (const h of T.holes) if (!strikeOn(F, h)) onFace(F, Q, h.x, h.y, 0.008, 0.0062, 0.0062, 0.002, hc);
  }
  /* (Crisp strikes) a strike's mark (range-targets.ts markOf, strike-marks.ts) laid on the face where it is this frame, by
     the battle's decals (gl-world.ts faceDecal, gl-core.ts DECAL_FS kind 9): crisp, its size the round's, along its line */
  function strikeOn(F     , h     )          {
    const m = h.mk; if (!m || !GL.faceDecal) return false;
    const x = F.cx + F.r[0] * h.x + F.u[0] * h.y, y = F.cy + F.r[1] * h.x + F.u[1] * h.y, z = F.cz + F.r[2] * h.x + F.u[2] * h.y;
    GL.faceDecal(x, y, z, F.r[0] * m.ux + F.u[0] * m.uy, F.r[1] * m.ux + F.u[1] * m.uy, F.r[2] * m.ux + F.u[2] * m.uy, m.su,
      F.n[0], F.n[1], F.n[2], m.sv, m.rgb, 1, 9, m.seed, m.p3, m.p4);
    /* (Clean edges) and its way out on the back, facing away (the decal stands off its face as far behind as the front's
       stands before it) */
    const o = m.out;
    if (o) GL.faceDecal(x, y, z, F.r[0] * o.ux + F.u[0] * o.uy, F.r[1] * o.ux + F.u[1] * o.uy, F.r[2] * o.ux + F.u[2] * o.uy, o.su,
      -F.n[0], -F.n[1], -F.n[2], o.sv, o.rgb, 1, 9, o.seed, o.p3, o.p4);
    return true;
  }
  function drawTarget(T     , sim     )         {
    const RTm = (window       ).CinderRangeTargets;
    if (!RTm) return 0;
    if (K.inView && !K.inView(T.x, T.y)) return 0;
    const px = K.kitPx(T.x, T.y, T.cz);
    if (px * Math.max(T.face.w, T.face.h, 1.2) < 1.5) return 0;
    const F = RTm.faceOf(T), Q = quatAxes([-F.n[0], -F.n[1], -F.n[2]], F.r, F.u), near = px > 6, g0 = (sim.heightAt ? sim.heightAt(T.x0, T.y) : 0);
    const post = (x        , y        , h        , w        , c     ) => box(x, y, g0 + h / 2, w, w, h, c);
    if (T.kind === 'paper') {
      const half = T.face.w / 2 + 0.05, foot = T.cz - T.face.h / 2;
      post(T.x0 + 0.03, T.y - half, foot + T.face.h, 0.06, cc(TPAL.frame)); post(T.x0 + 0.03, T.y + half, foot + T.face.h, 0.06, cc(TPAL.frame));
      box(T.x0 + 0.03, T.y, foot - 0.03, 0.05, half * 2, 0.06, cc(TPAL.frame));
      faceSheet(T, F, Q, near);
    } else if (T.kind === 'steel') {
      const s = T.steel, f = T.face, bar = s.bar, half = Math.max(f.w / 2 + 0.25, 0.4);
      /* the crossbar on its posts, and the two chains down to the plate's top corners as it hangs now */
      post(T.x0, T.y - half, bar + 0.05, 0.07, cc(TPAL.chain)); post(T.x0, T.y + half, bar + 0.05, 0.07, cc(TPAL.chain));
      box(T.x0, T.y, bar, 0.05, half * 2 + 0.07, 0.05, cc(TPAL.chain));
      const top = (sx        ) => [F.cx + F.r[0] * sx * s.d / 2 + F.u[0] * f.h / 2, F.cy + F.r[1] * sx * s.d / 2 + F.u[1] * f.h / 2, F.cz + F.r[2] * sx * s.d / 2 + F.u[2] * f.h / 2];
      for (const sx of [-1, 1]) { const a = top(sx); K.seg(T.x0, T.y + sx * s.d / 2, bar, a[0], a[1], a[2], 0.012, 0.6, cc(TPAL.chain), K.SEG_SHADED); }
      /* the plate (a circle as a turned square's eight-sided stand-in), its face painted, the lead where rounds struck it */
      /* (Crisp strikes) each of the four turned pieces of a round plate laid from its own up, not the plate's (they were
         pushed back along the plate's up, and the octagon came out skewed and short of the plate the rounds strike);
         the steel behind it the same shape */
      if (f.shape === 'circle') { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4, c = Math.cos(a), sn = Math.sin(a);
        const rk = [F.r[0] * c + F.u[0] * sn, F.r[1] * c + F.u[1] * sn, F.r[2] * c + F.u[2] * sn], uk = [F.u[0] * c - F.r[0] * sn, F.u[1] * c - F.r[1] * sn, F.u[2] * c - F.r[2] * sn];
        const Fk = { cx: F.cx, cy: F.cy, cz: F.cz, n: F.n, r: rk, u: uk }, Qk = quatAxes([-F.n[0], -F.n[1], -F.n[2]], rk, uk);
        onFace(Fk, Qk, 0, 0, 0, f.w * 0.414, f.w, 0.01, cc(TPAL.paint));
        onFace(Fk, Qk, 0, 0, -0.006, f.w * 0.406, f.w * 0.98, 0.004, cc(TPAL.steel)); } }
      else { onFace(F, Q, 0, 0, 0, f.w, f.h, 0.01, cc(TPAL.paint)); onFace(F, Q, 0, 0, -0.006, f.w * 0.98, f.h * 0.98, 0.004, cc(TPAL.steel)); }
      if (near) { const lc = cc(TPAL.lead); for (const m of T.marks) if (!strikeOn(F, m)) onFace(F, Q, m.x, m.y, 0.006, m.hole ? 0.013 : 0.03, m.hole ? 0.013 : 0.03, 0.002, m.hole ? cc(TPAL.hole) : lc); }
    } else if (T.kind === 'popup') {
      /* the lifter's box at its foot (behind its mound), the figure on its hinge */
      box(T.x0 + 0.12, T.y, g0 + 0.12, 0.3, 0.55, 0.24, cc(TPAL.lifter));
      faceSheet(T, F, Q, near);
    } else if (T.kind === 'mover') {
      box(T.x0 + 0.3, T.y, g0 + 0.25, 0.45, 0.6, 0.3, cc(TPAL.trolley));
      if (near) box(T.x0 + 0.3, (T.mov.a + T.mov.b) / 2, g0 + 0.06, 0.12, T.mov.b - T.mov.a + 1.2, 0.08, cc(TPAL.rail));
      post(T.x0 + 0.05, T.y, T.cz - T.face.h / 2 + 0.05, 0.04, cc(TPAL.frame));
      faceSheet(T, F, Q, near);
    } else if (T.kind === 'carrier') {
      const R = sim.firingRange, rz = R && R.house ? R.house.rail : 2.55, b = R && R.house ? R.house.bays[T.bay] : null;
      if (b && near) box((b.near + b.far) / 2, T.y, rz + 0.05, b.far - b.near + 1, 0.06, 0.06, cc(TPAL.rail));
      box(T.x0, T.y, rz - 0.05, 0.16, 0.22, 0.12, cc(TPAL.trolley));
      K.seg(T.x0, T.y, rz - 0.1, T.x0, T.y, T.cz + T.face.h / 2, 0.01, 0.6, cc(TPAL.chain), K.SEG_SHADED);
      faceSheet(T, F, Q, near);
    }
    return 1;
  }
  GL.rangeTargetsLook = function (sim     )         {
    let n = 0;
    for (const T of sim.rangeTargets || []) n += drawTarget(T, sim);
    return n;
  };

  /* ---- the frame ----------------------------------------------------------------------------------------------------- */
  let N = 0, MS = 0;
  GL.rangeLook = function (sim     ) {
    const t0 = performance.now(); N = 0;
    for (const o of objectsOf(sim)) {
      if (!(o.hp > 0)) continue;
      const far = Math.max(o.w, o.d) > 40;
      if (!far && K.inView && !K.inView(o.x, o.y)) continue;
      const px = K.kitPx(o.x, o.y, (o.z || 0) + o.h / 2);
      if (!far && px * Math.max(o.w, o.d, o.h) < 2) continue;
      const f = LOOK[o.rangeLook]; if (!f) continue;
      f(o, px > 25, sim); N++;
    }
    for (const it of sim.groundItems || []) if (it.drawnBy === 'range') N += drawItem(it, sim);
    N += ownHands(sim);
    if (GL.rangeTargetsLook) N += GL.rangeTargetsLook(sim) || 0;
    MS += performance.now() - t0;
    return N;
  };
  GL.rangeTime = () => ({ n: N, ms: MS });
})();
