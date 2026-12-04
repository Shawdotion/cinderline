/* GENERATED from src/planes-lights.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-lights.ts (The field 7.164): an aeroplane's own lights, each on its switch (planes.ts hands: land, taxi, nav,
   beacon, strobe) and its bus (the master on, the volts up).

     THE BEAMS      the landing and taxi lights in the 172's nose bowl (c172-model.ts: the two lenses at 0.925 m ahead of the
                    firewall, 0.25 m under the propeller's axis) light the ground ahead as the battle's own beams do
                    (gl-world.ts pushBeam, its one law for a lamp with a reflector: the battle's men's weapon lights and the
                    traffic's dipped beams are the same): the landing light 110,000 cd a few degrees down the aeroplane's
                    axis (EST: a 100 W PAR-36 sealed beam's peak), the taxi light 40,000 cd more steeply down (EST).
     THE POINTS     the navigation lights at the wing tips (red to port, green to starboard, each seen from ahead to 110 deg
                    round its side) and white on the tail (seen within 70 deg of dead astern); the red anti-collision
                    beacon on the fin's top (EST 45 flashes a minute); the white strobes at the wing tips (a double flash,
                    EST 50 a minute); and each beam's own lens, bright to an eye in its beam.
   From the seat (the cabin drawn in its own frame, c172-cockpit.ts) the aeroplane's own points are drawn in that frame,
   so the wing tips' lights are where the pilot sees them out of his windows.

   Page only: it reads the battle's hands and draws, and changes nothing. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const GL = root.CinderGL;
  if (!GL) return;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const DEG = Math.PI / 180;
  const RGBA = (r        , g        , b        , a        ) => root.CinderGLCore.rgba(r, g, b, a);
  const PG = () => root.CinderPlanesPage;
  /* where each light is on the 172 (m, the drawing's frame: forward of the firewall, up from the propeller's axis, to
     starboard), and what each is */
  const L172      = {
    land: { at: [0.925, -0.25, -0.11], down: 3 * DEG, I: 110000, reach: 450 },
    taxi: { at: [0.925, -0.25, 0.11], down: 10 * DEG, I: 40000, reach: 220 },
    tail: [-6.46, 0.27, 0], beacon: [-6.33, 1.74, 0], tips: null       ,
    beaconFpm: 45, strobeFpm: 50,
  };
  /* the wing tips, from the drawing itself (its model's own `wingtips`, starboard first), once */
  function tips()             {
    if (L172.tips) return L172.tips;
    try { const M = root.CinderAirModels && root.CinderAirModels.MODELS.c172 ? root.CinderAirModels.MODELS.c172() : null; if (M && M.wingtips) L172.tips = M.wingtips; } catch (e) { }
    if (!L172.tips) L172.tips = [[-0.45, 0.84, 5.46], [-0.45, 0.84, -5.46]];
    return L172.tips;
  }
  const powered = (rec     ) => !!(rec.hands && rec.hands.master && (!rec.ins || !(rec.ins.volts < 18)));
  const c172 = (rec     ) => String(rec.mark || '').indexOf('c172') === 0;
  /* a point of the drawing into the world, from the aeroplane's drawn pose (planes-page.ts drawn, axesOf) */
  function inWorld(Q     , A          , v          )           {
    const f = v[0], s = v[2], u = v[1];
    return [Q.x + A[0] * f + A[3] * s + A[6] * u, Q.y + A[1] * f + A[4] * s + A[7] * u, Q.z + A[2] * f + A[5] * s + A[8] * u];
  }
  /* the beams, handed to the battle's light (gl-world.ts lights: GL.lightAdders) */
  function beams(pushLight     , pushBeam     , sim     )       {
    const P = PG(); if (!P || !sim || !sim.planes) return;
    for (const rec of sim.planes) {
      if (rec.gone || !c172(rec) || !powered(rec)) continue;
      const h = rec.hands; if (!h.land && !h.taxi) continue;
      const Q = P.drawn(sim, rec), A = P.axesOf(Q);
      for (const k of ['land', 'taxi']) {
        if (!h[k]) continue;
        const B = L172[k], o = inWorld(Q, A, B.at), d = inWorld({ x: 0, y: 0, z: 0 }, A, [Math.cos(B.down), -Math.sin(B.down), 0]);
        pushBeam(o[0], o[1], o[2], B.I, 1, 0.95, 0.86, d[0], d[1], d[2], B.reach);
      }
    }
  }
  (GL.lightAdders || (GL.lightAdders = [])).push(beams);

  /* the points: what an eye at e sees of each, by the light's own sector, flash and lens */
  function points(rec     , Q     , A          , eye     , t        , put                                          )       {
    const h = rec.hands; if (!powered(rec)) return;
    const T = tips(), sees = (p          , ax          , cosMax        ) => { if (!eye) return 1; const dx = eye.x - p[0], dy = eye.y - p[1], dz = eye.z - p[2], d = Math.hypot(dx, dy, dz) || 1; return (dx * ax[0] + dy * ax[1] + dz * ax[2]) / d >= cosMax ? 1 : 0; };
    const fwd = [A[0], A[1], A[2]], stbd = [A[3], A[4], A[5]];
    if (h.nav) {
      /* (each wing's light seen from dead ahead round its own side to 110 deg; the tail's within 70 deg of dead astern) */
      const sideSees = (p          , s        ) => { if (!eye) return 1; const dx = eye.x - p[0], dy = eye.y - p[1], dz = eye.z - p[2]; const a = Math.atan2(s * (dx * stbd[0] + dy * stbd[1] + dz * stbd[2]), dx * fwd[0] + dy * fwd[1] + dz * fwd[2]); return a >= -2 * DEG && a <= 110 * DEG ? 1 : 0; };
      const pS = inWorld(Q, A, T[0]), pP = inWorld(Q, A, T[1]), pT = inWorld(Q, A, L172.tail);
      if (sideSees(pS, 1)) put(pS, 0.16, RGBA(90, 255, 120, 1));
      if (sideSees(pP, -1)) put(pP, 0.16, RGBA(255, 60, 50, 1));
      if (sees(pT, [-fwd[0], -fwd[1], -fwd[2]], Math.cos(70 * DEG))) put(pT, 0.13, RGBA(255, 250, 235, 1));
    }
    if (h.beacon) {
      const ph = (t * L172.beaconFpm / 60) % 1;
      if (ph < 0.12) { const p = inWorld(Q, A, L172.beacon), k = 1 - ph / 0.12; put(p, 0.18 + 0.5 * k, RGBA(255, 40, 30, clamp(0.4 + k, 0, 1))); }
    }
    if (h.strobe) {
      const ph = (t * L172.strobeFpm / 60) % 1;
      if (ph < 0.03 || (ph > 0.09 && ph < 0.12)) for (const tp of T) { const p = inWorld(Q, A, [tp[0] - 0.05, tp[1], tp[2]]); put(p, 0.9, RGBA(255, 255, 255, 1)); }
    }
    for (const k of ['land', 'taxi']) {
      if (!h[k]) continue;
      const B = L172[k], p = inWorld(Q, A, B.at), d = inWorld({ x: 0, y: 0, z: 0 }, A, [Math.cos(B.down), -Math.sin(B.down), 0]);
      let c = 1;
      if (eye) { const dx = eye.x - p[0], dy = eye.y - p[1], dz = eye.z - p[2], dd = Math.hypot(dx, dy, dz) || 1; c = clamp(((dx * d[0] + dy * d[1] + dz * d[2]) / dd - 0.8) / 0.2, 0, 1); }
      put(p, 0.08 + 0.5 * c, RGBA(255, 244, 220, clamp(0.25 + 0.75 * c, 0, 1)));
    }
  }
  /* in the world: every aeroplane but the one whose seat the eye is in */
  function drawWorld()       {
    const sim = root.sim, A = GL.active && GL.api ? GL.api : null, P = PG();
    if (!A || !sim || !sim.planes || !P) return;
    const eye = GL.pov && GL.pov.on ? GL.pov.eye : null, seat = P.seatOf ? P.seatOf() : null, t = sim.time || 0;
    for (const rec of sim.planes) {
      if (rec.gone || !c172(rec) || rec === seat) continue;
      const Q = P.drawn(sim, rec);
      if (eye && Math.hypot(Q.x - eye.x, Q.y - eye.y) > 6000) continue;
      /* (a lamp far off is a point of light: never less than two pixels across, as the field's are, airstrip-fx.ts) */
      const f = (GL.pov && GL.pov.focalPx) || 800;
      points(rec, Q, P.axesOf(Q), eye, t, (p, r, c) => A.glowParticle(p[0], p[1], p[2], eye ? Math.max(r, Math.hypot(p[0] - eye.x, p[1] - eye.y, p[2] - eye.z) * 2 / f) : r, c, 1));
    }
  }
  if (typeof root.appendTacticalEntries === 'function') {
    const before = root.appendTacticalEntries;
    root.appendTacticalEntries = function (entries     ) {
      before(entries);
      const sim = root.sim;
      if (sim && sim.planes && sim.planes.length) entries.push({ depth: 1e9, draw: drawWorld });
    };
  }
  /* from the seat: its own aeroplane's points in the cabin's frame (c172-cockpit.ts CRAFT.submit; the frame's axes forward,
     starboard, up, its origin the drawing's) */
  {
    const CK = root.CinderC172Cockpit;
    if (CK && CK.CRAFT && !CK.CRAFT.lightsDrawn) {
      const sub = CK.CRAFT.submit;
      CK.CRAFT.submit = function (           api     , c     ) {
        sub.call(this, api, c);
        try {
          const P = PG(), rec = P && P.seatOf ? P.seatOf() : null; if (!rec || !api.glowParticle) return;
          const I = [1, 0, 0, 0, 1, 0, 0, 0, 1], O = { x: 0, y: 0, z: 0 }, E = { x: c.eye[0], y: c.eye[1], z: c.eye[2] };
          points(rec, O, I, E, (root.sim && root.sim.time) || 0, (p, r, col) => api.glowParticle(p[0], p[1], p[2], r, col, 1));
        } catch (e) { }
      };
      CK.CRAFT.lightsDrawn = true;
    }
  }
  /* The panel's light by night: the flood light in the overhead console, forward over the pilots (the 172's handbook,
     section 7: flood lighting on the PANEL LT dimmer), a lamp of the cabin's own light (c172-cockpit.ts cabinLight: its
     lamps in the cabin's frame, candela by colour), at the dimmer's share of its EST 12 cd, warm red-white. It lights the
     panel to some 30 lux at full, enough to read by and dim enough to see out. */
  const FLOOD = { at: [-0.55, 0, 0.62], cd: 12, col: [1, 0.42, 0.30], reach: 3 };
  {
    const CK = root.CinderC172Cockpit;
    if (CK && CK.CRAFT && !CK.CRAFT.floodLit) {
      const fr = CK.CRAFT.frame;
      CK.CRAFT.frame = function (         ) {
        const k = fr.apply(this, arguments       );
        try {
          const P = PG(), rec = P && P.seatOf ? P.seatOf() : null, L = k && k.light;
          if (rec && L && L.pos && L.col) {
            const h = rec.hands, dim = powered(rec) ? clamp(h.panelLt || 0, 0, 1) : 0;
            /* (once a picture: the frame is asked for more than once, by the ear among others) */
            if (dim > 0.01 && !L.flood && (L.n | 0) < 16) {
              L.flood = true;
              const i = (L.n | 0) * 4, I = FLOOD.cd * dim;
              L.pos[i] = FLOOD.at[0]; L.pos[i + 1] = FLOOD.at[1]; L.pos[i + 2] = FLOOD.at[2]; L.pos[i + 3] = FLOOD.reach;
              L.col[i] = I * FLOOD.col[0]; L.col[i + 1] = I * FLOOD.col[1]; L.col[i + 2] = I * FLOOD.col[2]; L.col[i + 3] = 0;
              L.n = (L.n | 0) + 1;
            }
          }
        } catch (e) { }
        return k;
      };
      CK.CRAFT.floodLit = true;
    }
  }
  root.CinderPlanesLights = { L172, beams, points, tips, FLOOD };
})(typeof globalThis !== 'undefined' ? globalThis : this);
