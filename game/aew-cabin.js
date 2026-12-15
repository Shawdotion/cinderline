/* GENERATED from src/aew-cabin.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* aew-cabin.ts (Aboard the Stork, 7.104): inside the radar aircraft on station, among its crew at work, on your own feet.

   ABOARD on the airborne radar's scope (F9, aew-scope.ts) takes you into the aircraft whose picture the scope shows, as
   its rider: an officer of the battle's own side flying with the crew to see their picture for himself (aew-crew.ts makes
   him as it makes them: a soldier of the battle kept off the field, and a person). You stand in its cabin.

     W A S D          walk, SHIFT a little quicker: the cabin's own floor, its walls, consoles, chairs and racks in the way
     the mouse        look about (click the cabin to hold the pointer, or drag)
     E                use what you face within reach: lean in over a console (its pictures as its man sees them, and what
                      he last said); plug your headset into its jack, or pull it out (the intercom in your ears, each man
                      in his own voice, and its words under the picture); look out of a window; go up the steps to look in
                      at the flight deck. E again, or a step away, and you are back
     ESC              back from a screen, a window or the steps; else out of the aircraft

   THE FRAME. The aircraft flies a hundred and fifty kilometres behind its side, where the world's 32-bit numbers step by
   15.6 mm, so the cabin is not drawn in the world's coordinates but in its own (gl-world.js GL.craft, craftPass): metres
   forward (X), to starboard (Y) and up (Z) from the middle of its floor, every number small and exact. Its place and
   attitude in the world are the aircraft's as drawn between the battle's steps (O, A: w = O + A c); the world's camera is
   the same eye carried out of the frame, so the sky through a window is the world's own, tilted as the wings bank.

   THE CABIN. The Stork's hold as the mission cabin: lined with its blankets between the frames, its light strips, the
   consoles down the port side (the mission crew's) and two to starboard (the communications operator's and the radar
   technician's), racks forward, steps up to the flight deck, a galley and two rest seats aft, a few small windows. The
   aircraft's own skin, wings, engines and dome are the battle's model of it (battle-air.js), drawn in the same frame with
   the hold cut out of its skin, so what is seen through a window is the aircraft itself.

   THE CREW. The battle's own soldiers (aew-crew.ts: each crewman a unit of the battle, with his person), drawn by the
   battle's soldier drawing (GL.api skeleton and dressOf) in their flight overalls and headsets (aew-crew.ts dressAircrew),
   sat at their consoles in the battle's own pose for a man at a set with the headphones on (places-fx.js routinePose
   'type', laid in this frame): heads where their work is (an operator's on the part of his sector he is looking at, his
   glance), a hand on the trackball and both on the keys while he hooks and reads a track, a nod as a man speaks. Each
   screen is his own picture, drawn from the battle as it is: a surveillance operator's sector of the scope with his hooked
   track ringed, the whole for the officers, the friendlies for the controllers, the track table, the loop, the radar.

   Page only. It reads the battle and writes nothing to it. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const GL = root.CinderGL;
  if (!GL || !GL.pov || !GL.internal || !GL.api) return;
  const POV = GL.pov, F = POV.free, I = GL.internal, PI = Math.PI;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const wrapA = (a        ) => Math.atan2(Math.sin(a), Math.cos(a));
  const simNow = ()      => root.sim || null;

  /* ---- the cabin's plan, in its own frame ------------------------------------------------------------------------------
     X forward, Y to starboard, Z up, from the middle of the hold's floor. The model (air-models.js, its transport) has x
     forward, y up and z to starboard, as it is built and (Which side 7.238) as battle-air.js now draws it (its copy turned
     over, overSide; it had been drawn as its mirror image, its z to port): so X = x, Y = z, Z = y - FLOOR, the floor at the
     model's y = -1.25 (its fuselage 4.4 m deep about y = 0.35). */
  const FLOOR = -1.25, X0 = -4.6, X1 = 9.4;
  /* the hold's lining across (Y, Z): its floor 3.1 m wide, its walls up to the ceiling at 2.55 m (a C-130's hold is 3.12 m
     wide on its floor and 2.74 m high) */
  const SECTION             = [[-1.55, 0], [-1.72, .7], [-1.72, 1.55], [-1.45, 2.2], [-.85, 2.55], [.85, 2.55], [1.45, 2.2], [1.72, 1.55], [1.72, .7], [1.55, 0]];
  /* the flight deck, up its steps from the hold (as a C-130's: about 1.6 m over the cargo floor), to the windscreen */
  const DECK = { x0: 9.5, x1: 13.7, z: 1.6 };
  const SIDE                         = { port: -1, stbd: 1, fore: 0 };
  const CHAIR_Y = .62, DESK_Y = 1.0, SCREEN_Y = 1.39, SCREEN_Z = 1.2;
  /* the windows: at the height of a standing man's eye, between the consoles (X, side) */
  const WINDOWS             = [[-3.45, -1], [-2.0, 1], [.75, 1], [6.95, 1]];
  const WIN = { w: .3, h: .32, z: 1.22 };
  /* the aircraft's own skin cut out round the hold (the model's frame, its x, y, z: min, then max) */
  const CUT = [X0 - .06, FLOOR - .3, -2.6, X1 + .08, FLOOR + 2.72, 2.6];
  const Q0 = [0, 0, 0, 1];

  let PLAN      = null;
  function planOf()      {
    if (PLAN) return PLAN;
    const A = GL.api, col = A.col, boxes        = [], tris        = [], blocks             = [], uses        = [], screens        = [], leds        = [];
    const box = (x        , y        , z        , w        , d        , h        , c        , lit         , q           ) => boxes.push([x, y, z, w, d, h, q || Q0, col(c), lit == null ? 1 : lit]);
    const block = (xa        , xb        , ya        , yb        ) => blocks.push([Math.min(xa, xb), Math.max(xa, xb), Math.min(ya, yb), Math.max(ya, yb)]);
    const rotX = (a        ) => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
    const blanket = ['#7f887e', '#78817a', '#838b80'], frameC = '#6b7369', floorC = '#2a2e2f';
    /* THE LINING: the hold's section swept from aft to forward in strips the frames' pitch apart, facing in; at each window
       the strip of wall it is in is made round its hole */
    const PITCH = .5, nx = Math.round((X1 - X0) / PITCH);
    const hole = (x        , s        ) => WINDOWS.find((W) => W[1] === s && Math.abs(W[0] - x) < PITCH / 2 - 1e-6);
    for (let i = 0; i + 1 < SECTION.length; i++) {
      const [y0, z0] = SECTION[i], [y1, z1] = SECTION[i + 1];
      /* the inward normal: the segment turned a quarter toward the cabin's middle */
      let ny = -(z1 - z0), nz = y1 - y0; const l = Math.hypot(ny, nz) || 1; ny /= l; nz /= l;
      if (ny * (y0 + y1) > 0 || (Math.abs(y0 + y1) < 1e-6 && nz > 0)) { ny = -ny; nz = -nz; }
      const n = [0, ny, nz];
      for (let k = 0; k < nx; k++) {
        const xa = X0 + k * PITCH, xb = xa + PITCH, c = col(blanket[(k + i) % 3]);
        const wall = Math.abs(y0 - y1) < 1e-6 && z0 < WIN.z && z1 > WIN.z, s = y0 < 0 ? -1 : 1, W = wall ? hole(xa + PITCH / 2, s) : null;
        const quad = (x0        , x1        , za        , zb        ) => {
          const t = (z        ) => (z - z0) / (z1 - z0), ya = y0 + (y1 - y0) * t(za), yb = y0 + (y1 - y0) * t(zb);
          tris.push([[x0, ya, za], [x1, ya, za], [x1, yb, zb], c, n], [[x0, ya, za], [x1, yb, zb], [x0, yb, zb], c, n]);
        };
        if (!W) { quad(xa, xb, z0, z1); continue; }
        const wa = W[0] - WIN.w / 2, wb = W[0] + WIN.w / 2, za = WIN.z - WIN.h / 2, zb = WIN.z + WIN.h / 2;
        quad(xa, xb, z0, za); quad(xa, xb, zb, z1); quad(xa, wa, za, zb); quad(wb, xb, za, zb);
      }
    }
    /* the frames: ribs round the lining at its pitch, standing a little proud of it */
    for (let k = 0; k <= nx; k++) {
      const x = X0 + k * PITCH;
      for (let i = 0; i + 1 < SECTION.length; i++) {
        const [y0, z0] = SECTION[i], [y1, z1] = SECTION[i + 1], L = Math.hypot(y1 - y0, z1 - z0), a = Math.atan2(z1 - z0, y1 - y0);
        const cy = (y0 + y1) / 2 * .985, cz = (z0 + z1) / 2 * .985 + .01;
        box(x, cy, cz - .02, .04, L, .04, frameC, 1, rotX(a));
      }
    }
    /* the windows' frames: a dark rim round each hole */
    for (const [x, s] of WINDOWS) {
      const y = s * 1.7;
      box(x, y, WIN.z + WIN.h / 2, WIN.w + .06, .05, .03, '#2d3231'); box(x, y, WIN.z - WIN.h / 2 - .03, WIN.w + .06, .05, .03, '#2d3231');
      box(x - WIN.w / 2 - .015, y, WIN.z - WIN.h / 2, .03, .05, WIN.h, '#2d3231'); box(x + WIN.w / 2 + .015, y, WIN.z - WIN.h / 2, .03, .05, WIN.h, '#2d3231');
      uses.push({ kind: 'window', at: [x, s * 1.55, WIN.z], n: [0, -s, 0], x, s, name: 'the window' });
    }
    /* the floor, its tie-down tracks, the deck over its steps */
    box((X0 + X1) / 2, 0, -.06, X1 - X0, 3.12, .06, floorC);
    for (const y of [-1.1, -.35, .35, 1.1]) box((X0 + X1) / 2, y, -.002, X1 - X0, .05, .004, '#3a3f40');
    /* the light strips, two along the ceiling, lit (their own light is the lamps in lightOf) */
    for (const y of [-.55, .55]) box((X0 + X1) / 2 - .3, y, 2.47, X1 - X0 - 1.4, .09, .03, '#f2efe6', 0);
    /* aft: the bulkhead over the ramp, the galley to port, two rest seats to starboard */
    box(X0 - .03, 0, 0, .06, 3.4, 2.6, '#4a5250');
    box(-4.25, -1.25, 0, .65, .62, .95, '#596163'); box(-4.25, -1.25, .95, .66, .64, .03, '#2f3436');
    box(-4.22, -1.32, .98, .18, .18, .32, '#8d9396'); box(-4.22, -1.06, .98, .14, .14, .2, '#c94b3c');
    block(-4.6, -3.88, -1.6, -.9);
    for (const y of [.55, 1.15]) {
      box(-3.7, y, .25, .5, .5, .2, '#33414d'); box(-3.93, y, .45, .08, .5, .72, '#33414d'); box(-3.7, y, 0, .06, .06, .25, '#555c60');
    }
    block(-4.0, -3.42, .28, 1.45);
    /* forward: the racks either side of the way to the steps, their lights */
    for (const s of [-1, 1]) {
      for (const xc of [7.8, 8.75]) {
        box(xc, s * 1.22, 0, .9, .7, 2.15, '#3c4345');
        for (let r = 0; r < 4; r++) box(xc, s * .865, .35 + r * .48, .82, .02, .36, '#2c3133');
        for (let k = 0; k < 8; k++) leds.push([xc - .3 + (k % 4) * .2, s * .85, .5 + Math.floor(k / 4) * .96, (k * 7 + (xc > 8 ? 3 : 0) + (s > 0 ? 5 : 0)) % 5 === 0]);
      }
      block(7.3, 9.25, s * .86, s * 1.65);
    }
    /* the steps up to the flight deck and the bulkhead with its opening */
    for (let k = 0; k < 4; k++) box(8.85 + k * .17, 0, 0, .2, .8, .4 + k * .4, '#3b4143');
    block(8.72, 9.6, -.45, .45);
    box(9.44, -1.03, 0, .06, 1.16, 2.55, '#4a5250'); box(9.44, 1.03, 0, .06, 1.16, 2.55, '#4a5250'); box(9.44, 0, 2.3, .06, .92, .26, '#4a5250');
    uses.push({ kind: 'deck', at: [8.9, 0, 1.5], n: [-1, 0, 0], name: 'the steps up to the flight deck' });
    /* the flight deck: its floor, the instrument panel and its glow, the glareshield, the overhead, the engineer's panel */
    const dz = DECK.z;
    box((DECK.x0 + DECK.x1) / 2, 0, dz - .05, DECK.x1 - DECK.x0, 2.6, .05, floorC);
    box(13.25, 0, dz + .62, .35, 2.1, .62, '#24292b'); box(13.15, 0, dz + 1.24, .5, 2.1, .05, '#1d2022');
    for (let k = 0; k < 14; k++) leds.push([13.06, -.9 + (k % 7) * .3, dz + .78 + Math.floor(k / 7) * .25, false, true]);
    box(13.0, 0, dz + .1, .4, .45, .55, '#2b3032');
    box(12.15, 0, dz + 2.02, 1.0, .55, .06, '#2a2f31');
    box(11.2, 1.3, dz + .55, 1.1, .2, .85, '#2a2f31');
    for (let k = 0; k < 8; k++) leds.push([10.8 + (k % 4) * .26, 1.19, dz + .85 + Math.floor(k / 4) * .3, k % 3 === 0, true]);
    /* the crew's seats on the flight deck */
    for (const [x, y] of [[12.4, -.6], [12.4, .6]]) { box(x - .02, y, dz + .3, .5, .5, .12, '#2f3437'); box(x - .27, y, dz + .3, .08, .5, .75, '#2f3437'); box(x, y, dz, .1, .1, .3, '#555c60'); }
    box(11.2, .2, dz + .3, .5, .5, .1, '#2f3437'); box(11.2, -.05, dz + .3, .5, .08, .7, '#2f3437');
    /* THE CONSOLES (aew-crew.ts STATIONS): a desk, its cabinet, the upright with two screens, a keyboard and a trackball,
       the headset's jack, a chair; each screen a canvas */
    const C = root.CinderAEWCrew;
    for (const st of (C ? C.STATIONS : [])) {
      if (st.desk === 'flight') continue;
      /* (his right hand, sat facing his console: +X facing port, -X facing starboard; povMatrix: right = (-sin yaw, cos yaw)) */
      const s = SIDE[st.face] || -1, x = st.seat[0], right = s < 0 ? 1 : -1;
      box(x, s * 1.29, 0, 1.04, .58, .72, '#394043');
      box(x, s * 1.23, .72, 1.1, .7, .035, '#2b3134');
      box(x, s * 1.52, .755, 1.1, .2, 1.0, '#252a2d');
      box(x - .04 * right, s * 1.07, .755, .44, .16, .02, '#16191b');
      box(x + .3 * right, s * 1.07, .755, .11, .11, .025, '#1d2123');
      box(x + .3 * right, s * 1.07, .78, .045, .045, .035, '#a7afb3');
      box(x - .45 * right, s * .99, .5, .1, .03, .07, '#1b1e20');
      leds.push([x - .45 * right, s * .97, .6, true]);
      /* (At the consoles 7.106) the panel of switches by his left hand (the nets he listens to and talks on: headset.ts
         'panel', CONSOLE below), its buttons */
      box(x - .4 * right, s * 1.12, .755, .16, .12, .035, '#22272a');
      for (let b = 0; b < 4; b++) box(x - .4 * right + (b - 1.5) * .035 * right, s * 1.1, .79, .018, .018, .008, b === 1 ? '#5f8f74' : '#8a9296');
      /* the chair: its seat, its back to the aisle, its post and feet */
      box(x, s * CHAIR_Y, .42, .48, .48, .07, '#30363a'); box(x, s * .36, .49, .46, .06, .55, '#30363a');
      box(x, s * CHAIR_Y, .06, .07, .07, .36, '#555c60'); box(x, s * CHAIR_Y, .02, .5, .06, .04, '#4b5256'); box(x, s * CHAIR_Y, .02, .06, .5, .04, '#4b5256');
      block(x - .56, x + .56, s * .97, s * 1.62); block(x - .27, x + .27, s * .33, s * .9);
      /* his two screens, side by side on the upright, leaned back a little; the canvas's left to his left: facing -Y
         (port) his right hand is +X, facing +Y (starboard) it is -X (povMatrix: right = (-sin yaw, cos yaw)) */
      const lean = .17;
      for (const k of [-1, 1]) {
        const cx = x + k * .275 * right, hw = .245, hh = .175;
        const nrm = [0, -s * Math.cos(lean), Math.sin(lean)], up = [0, s * Math.sin(lean), Math.cos(lean)];
        const at = (a        , b        ) => [cx + a * right, s * SCREEN_Y + up[1] * b, SCREEN_Z + up[2] * b];
        screens.push({ st, key: st.key, kind: k < 0 ? 'main' : 'side', corners: [at(-hw, -hh), at(hw, -hh), at(hw, hh), at(-hw, hh)], c: at(0, 0), n: nrm, canvas: null, tex: null, at: -1e9, dirty: false });
      }
      uses.push({ kind: 'screen', at: [x, s * SCREEN_Y, SCREEN_Z], n: [0, -s, 0], st, name: st.call + "'s console" });
      uses.push({ kind: 'jack', at: [x - .45 * right, s * .99, .55], n: [0, -s, 0], st, name: 'the headset jack at ' + st.call + "'s console" });
    }
    /* the walls themselves, where a man's shoulder meets them, and the ends */
    block(X0 - 1, X1 + 1, 1.42, 3); block(X0 - 1, X1 + 1, -3, -1.42); block(X0 - 1, X0 + .05, -3, 3); block(9.38, X1 + 5, -3, 3);
    /* a fire extinguisher and the oxygen panel, to starboard forward */
    box(6.55, 1.5, .3, .14, .14, .5, '#b23a2e'); box(5.6, 1.62, 1.15, .5, .06, .4, '#d9d2b8');
    PLAN = { boxes, tris, blocks, uses, screens, leds };
    return PLAN;
  }

  /* ---- the aircraft as drawn: its last two steps, and where it is between them ----------------------------------------- */
  const SNAP = new Map             ();
  /* (the roll kept as the frame wants it, the body's turned over: battle-air.js draws the aircraft so, and the cabin and
     the eye in it must bank with what is seen from outside) */
  function snapOf(w     , t        )           { const p = w.p; return [p.x, p.y, p.z, p.angle || 0, p.pitch || 0, -(p.roll || 0), p.dome || 0, t]; }
  function drawnPose(sim     , w     )      {
    const t = sim.time;
    let r = SNAP.get(w.id);
    if (!r || r.sim !== sim) { r = { sim, p: snapOf(w, t), c: snapOf(w, t) }; SNAP.set(w.id, r); }
    else if (r.c[7] !== t) { r.p = r.c; r.c = snapOf(w, t); }
    const TW = root.CinderTween, td = TW && TW.valid ? TW.time : t, span = r.c[7] - r.p[7];
    const a = span > 1e-6 ? clamp((td - r.p[7]) / span, 0, 1) : 1, P = r.p, C = r.c;
    const L = (i        ) => P[i] + (C[i] - P[i]) * a, LA = (i        ) => P[i] + wrapA(C[i] - P[i]) * a;
    return { x: L(0), y: L(1), z: L(2), angle: LA(3), pitch: L(4), roll: L(5), dome: LA(6) };
  }
  /* its axes in the world, as battle-air.js frame() draws it: forward f, starboard s (the frame's -r), up u */
  function axes(P     )           {
    const cy = Math.cos(P.angle), sy = Math.sin(P.angle), cp = Math.cos(P.pitch), sp = Math.sin(P.pitch);
    const f = [cy * cp, sy * cp, sp], r0 = [sy, -cy, 0];
    const u0 = [r0[1] * f[2] - r0[2] * f[1], r0[2] * f[0] - r0[0] * f[2], r0[0] * f[1] - r0[1] * f[0]];
    const cr = Math.cos(P.roll || 0), sr = Math.sin(P.roll || 0);
    const r = [r0[0] * cr - u0[0] * sr, r0[1] * cr - u0[1] * sr, r0[2] * cr - u0[2] * sr];
    const u = [u0[0] * cr + r0[0] * sr, u0[1] * cr + r0[1] * sr, u0[2] * cr + r0[2] * sr];
    return [f[0], f[1], f[2], -r[0], -r[1], -r[2], u[0], u[1], u[2]];
  }
  const inWorld = (A          , v          ) => [A[0] * v[0] + A[3] * v[1] + A[6] * v[2], A[1] * v[0] + A[4] * v[1] + A[7] * v[2], A[2] * v[0] + A[5] * v[1] + A[8] * v[2]];
  /* a look in the frame (yaw from forward toward starboard, pitch up) as the world's camera has it: its line and its
     right-hand axis carried out by A, yaw and pitch read off the line, and the roll the angle the carried right-hand axis
     makes with that line's own unrolled one (povMatrix: R = R0 cos(roll) - U0 sin(roll)) */
  function worldLook(A          , yaw        , pitch        )      {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const Fw = inWorld(A, [cy * cp, sy * cp, sp]), Rw = inWorld(A, [-sy, cy, 0]);
    const Y = Math.atan2(Fw[1], Fw[0]), Pp = Math.asin(clamp(Fw[2], -1, 1)), cY = Math.cos(Y), sY = Math.sin(Y), cP = Math.cos(Pp), sP = Math.sin(Pp);
    const rc = -Rw[0] * sY + Rw[1] * cY, ru = -Rw[0] * sP * cY - Rw[1] * sP * sY + Rw[2] * cP;
    return { yaw: Y, pitch: Pp, roll: Math.atan2(-ru, rc) };
  }

  /* ---- aboard ------------------------------------------------------------------------------------------------------------ */
  let on = false, w      = null, simAt      = null, prevStep      = null, mine      = null, last = 0, K      = null, giving = false;
  const keys = new Set        ();
  /* (Sounders aboard, the air) jack: the key of the console whose jack his headset is in (its alerts are in his headset:
     soundscape.js crewEar) */
  const me      = { x: -1.4, y: .15, yaw: 0, pitch: -.04, vx: 0, vy: 0, step: 0, use: null, k: 0, plugged: false, jack: null };
  const say = (t        , ms         ) => { mount(); hint.textContent = t; hintUntil = performance.now() + (ms || 4000); };
  function craftOf(sim     )      {
    const S = root.CinderAEWScope, set = S && S.setOf ? S.setOf(sim) : null;
    return set && (sim.aew || []).find((q     ) => q.set === set) || (sim.aew || []).find((q     ) => q.team === 0) || (sim.aew || [])[0] || null;
  }
  function open()          {
    const sim = simNow(); if (on) return true;
    const t = sim && craftOf(sim);
    if (!t) { say('No radar aircraft is on station.'); return false; }
    if (t.unmanned) { say('Nobody flies in ' + t.id + ': it is the Foundry\'s, and the works keeps no crews. Its set alone makes the picture.', 6000); return false; }
    if (!t.crew || !t.crew.length) { say(t.id + ' has no crew aboard yet.'); return false; }
    const FC = root.CinderFreeCam; if (!FC) return false;
    if (FC.active()) FC.exit();
    F.held = true; FC.enter();
    if (!FC.active()) { F.held = false; say('Going aboard needs the 3D view.'); return false; }
    w = t; simAt = sim; on = true; last = 0; K = null;
    Object.assign(me, { x: -1.4, y: .15, yaw: .12, pitch: -.05, vx: 0, vy: 0, step: 0, use: null, k: 0 });
    keys.clear();
    prevStep = F.step;
    mine = function (           tm        ) { if (prevStep) prevStep.call(this, tm); try { place(); } catch (e) { console.warn('Cinderline: aboard', e); } };
    F.step = mine; F.fovY = 1.12;
    GL.craft = CRAFT;
    guardFreeCam();
    if (root.CinderAEWScope && root.CinderAEWScope.shut) root.CinderAEWScope.shut();
    mount(); if (box) box.style.display = 'block';
    say('Aboard ' + w.id + ' as its rider. W A S D to walk, the mouse to look (click to hold the pointer), E to use what you face, ESC to step out.', 7000);
    return true;
  }
  function close(why         )       {
    if (!on) return;
    on = false; giving = true;
    if (GL.craft === CRAFT) GL.craft = null;
    if (F.step === mine) F.step = prevStep;
    prevStep = null; mine = null; F.held = false; F.roll = 0; F.inside = false;
    const FC = root.CinderFreeCam; if (FC && FC.active()) FC.exit();
    if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) { }
    keys.clear(); lean(null); giving = false;
    if (box) box.style.display = 'none';
    if (why) say(why, 3000);
  }
  /* anything else taking the free camera (its own button, the cockpit, a place's camera) puts us ashore first */
  function guardFreeCam()       {
    const FC = root.CinderFreeCam; if (!FC || FC.exit.aboard) return;
    const ex = FC.exit; FC.exit = function (         ) { if (on && !giving) close(); return ex.apply(this, arguments); }; FC.exit.aboard = true;
  }

  /* ---- walking, and the eye ---------------------------------------------------------------------------------------------- */
  const has = (...c          ) => c.some((k) => keys.has(k));
  const R_BODY = .22, WALK = 1.15, EYE = 1.62;
  function walk(dt        )       {
    if (me.use) { me.vx = me.vy = 0; return; }
    const f = (has('KeyW', 'ArrowUp') ? 1 : 0) - (has('KeyS', 'ArrowDown') ? 1 : 0), r = (has('KeyD', 'ArrowRight') ? 1 : 0) - (has('KeyA', 'ArrowLeft') ? 1 : 0);
    const cy = Math.cos(me.yaw), sy = Math.sin(me.yaw), v = WALK * (has('ShiftLeft', 'ShiftRight') ? 1.5 : 1);
    let wx = cy * f - sy * r, wy = sy * f + cy * r; const l = Math.hypot(wx, wy); if (l > 1) { wx /= l; wy /= l; }
    const a = 1 - Math.exp(-dt * 8);
    me.vx += (wx * v - me.vx) * a; me.vy += (wy * v - me.vy) * a;
    const q = collide(me.x + me.vx * dt, me.y + me.vy * dt);
    me.step += Math.hypot(q[0] - me.x, q[1] - me.y); me.x = q[0]; me.y = q[1];
  }
  /* the cabin's plan in the way of a body: pushed out of each block it is within a body's half-width of, twice round */
  function collide(x        , y        )           {
    const B = planOf().blocks;
    for (let it = 0; it < 2; it++) for (const b of B) {
      const qx = clamp(x, b[0], b[1]), qy = clamp(y, b[2], b[3]), dx = x - qx, dy = y - qy, d = Math.hypot(dx, dy);
      if (d >= R_BODY) continue;
      if (d > 1e-6) { x = qx + dx / d * R_BODY; y = qy + dy / d * R_BODY; }
      else { const o = [[x - b[0], -1, 0], [b[1] - x, 1, 0], [y - b[2], 0, -1], [b[3] - y, 0, 1]].sort((p, q) => p[0] - q[0])[0]; x += o[1] * (o[0] + R_BODY); y += o[2] * (o[0] + R_BODY); }
    }
    return [x, y];
  }
  /* a body walked from (x, y) toward (tx, ty) at a walking pace, a hundredth of a second at a time: where the cabin lets
     it get to (the tests' walk) */
  function walkTo(x        , y        , tx        , ty        , secs         )           {
    for (let t = 0; t < (secs || 20); t += .01) {
      const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy); if (d < .005) break;
      const s = Math.min(d, WALK * .01), q = collide(x + dx / d * s, y + dy / d * s);
      if (Math.hypot(q[0] - x, q[1] - y) < 1e-5) break;
      x = q[0]; y = q[1];
    }
    return [x, y];
  }
  /* the eye in the frame, and where it looks: standing in the aisle (a step's sway), or brought to what he uses */
  function eyeOf(dt        )      {
    const sp = Math.hypot(me.vx, me.vy), bob = Math.sin(me.step / .7 * PI * 2) * .012 * clamp(sp / WALK, 0, 1);
    let e = [me.x, me.y, EYE + bob], yaw = me.yaw, pitch = me.pitch;
    const U = me.use, k = me.k = clamp(me.k + (U ? dt : -dt) / .45, 0, 1), s = k * k * (3 - 2 * k);
    if (U && s > 0) {
      const T = U.eye, L = U.look;
      e = [e[0] + (T[0] - e[0]) * s, e[1] + (T[1] - e[1]) * s, e[2] + (T[2] - e[2]) * s];
      yaw = yaw + wrapA(L.yaw + (me.lookYaw || 0) - yaw) * s; pitch = pitch + (L.pitch + (me.lookPitch || 0) - pitch) * s;
    }
    return { e, yaw, pitch };
  }
  function place()       {
    const sim = simNow();
    if (!on) return;
    if (!w || !sim || sim !== simAt || !(sim.aew || []).includes(w) || w.gone) { close('Ashore: the aircraft is gone from the battle.'); return; }
    const now = performance.now(), dt = last ? clamp((now - last) / 1000, 0, .1) : 0; last = now;
    const P = drawnPose(sim, w), A = axes(P), O = [P.x + A[6] * FLOOR, P.y + A[7] * FLOOR, P.z + A[8] * FLOOR];
    walk(dt);
    const E = eyeOf(dt), L = worldLook(A, E.yaw, E.pitch), ew = inWorld(A, E.e);
    F.x = O[0] + ew[0]; F.y = O[1] + ew[1]; F.z = O[2] + ew[2]; F.vx = F.vy = F.vz = 0;
    F.yaw = L.yaw; F.pitch = L.pitch; F.roll = L.roll; F.inside = true;
    K = { O, A, eye: E.e, yaw: E.yaw, pitch: E.pitch, roll: 0, near: .03, far: 140, light: lightOf(), P };
    EAR = { at: { x: F.x, y: F.y, z: F.z }, right: { x: -Math.sin(F.yaw), y: Math.cos(F.yaw) }, hull: hullNow() };
    pick();
    hud(sim);
  }

  /* ---- (The drone 7.105) the sound aboard ---------------------------------------------------------------------------------
     The ear is the eye (GL.craft's ear: soundscape.js takes it as the listener while we are aboard), shut in the hull. What
     the hull is and what makes a noise round it, from the aircraft itself:
       its four propellers, each where the drawing has it (air-models.js, the transport's prop pivots, in this frame), each
       turning as its engine does in the Wings body (wings.ts: the propeller's state, the engine's shaft in rad/s, geared
       down by its gear), so its blade pass is B x the propeller's rpm / 60 (four blades at 1,020 rpm, 68 Hz), and its
       share of the noise its turboprop's shaft power over its gearbox's rating (a feathered or failed engine falls silent,
       one pulling harder is louder);
       its broadband rush (the air on the skin and the engines), by its airspeed.
     Figures (EST, in the band published for turboprop transports' holds, which run near 100 dB at the blade pass):
       the hull takes 30 dB off a sound from outside (a lined, pressurised fuselage); one propeller at its rated power gives
       104 dB at its blade pass 4 m away inside, its harmonics 6, 10, 14 and 18 dB under; the rush 86 dB at 150 m/s, from
       200 to 2,000 Hz. The laws that turn these into what is heard (distance, A-weighting, the headset's cups, the noise
       floor everything else must stand over) are the soundscape's. */
  const HULL_FIG = { loss: 30, tones: [104, 98, 94, 90, 86], r0: 4, rush: { db: 86, lo: 200, hi: 2000, v0: 150 } };
  let EAR      = null;
  let PROPS               = null;
  /* the propellers of the Wings body, each with its turboprop's power, matched to the drawing's pivots by side and span */
  function propsOf(b     )        {
    if (PROPS && PROPS.length && PROPS[0].b === b) return PROPS;
    const AM = root.CinderAirModels, M = AM && AM.MODELS && AM.MODELS.aew ? AM.MODELS.aew() : null;
    const piv             = M ? M.parts.filter((p     ) => /^prop/.test(p.name)).map((p     ) => [p.pivot[0], p.pivot[2], p.pivot[1] - FLOOR]) : [];
    const L        = [];
    for (const P of (b && b.af ? b.af.parts : [])) {
      let pr      = null, tp      = null;
      for (const e of P.fx) { if (e.def.name === 'propeller') pr = e; else if (e.def.name === 'turboprop') tp = e; }
      if (!pr) continue;
      const span = P.at[1], at = piv.length ? piv.reduce((a, q) => (Math.abs(q[1] - span) < Math.abs(a[1] - span) ? q : a)) : [6.15, span, 3.5];
      L.push({ b, pr, tp, rec: { at, bpf: 0, bpf0: pr.fig.B * pr.fig.rpm * pr.fig.gear / 60, share: 0 } });
    }
    return (PROPS = L);
  }
  function hullNow()      {
    const b = w && w.b; if (!b) return null;
    const H = w._hull || (w._hull = { id: w.id, loss: HULL_FIG.loss, tones: HULL_FIG.tones, r0: HULL_FIG.r0, props: [], rush: Object.assign({ v: HULL_FIG.rush.v0 }, HULL_FIG.rush) });
    H.props = propsOf(b).map((q     ) => {
      const f = q.pr.fig, ws = b.s[q.pr.off], P = q.tp ? b.s[q.tp.off + 2] : 0, Pr = q.tp ? q.tp.fig.Pgb : 1;
      /* (the shaft's speed, rad/s, to the propeller's turns a minute and its blades a second; -1 until it has settled,
         then at its governed speed) */
      const rpm = (ws > 0 ? ws * 30 / PI : f.rpm) * f.gear;
      q.rec.bpf = f.B * rpm / 60; q.rec.share = P > 0 ? P / Pr : 0;
      return q.rec;
    });
    H.rush.v = b.tas > 1 ? b.tas : (w.V || HULL_FIG.rush.v0);
    H.eye = K ? K.eye : [me.x, me.y, EYE]; H.yaw = K ? K.yaw : me.yaw; H.headset = !!me.plugged;
    return H;
  }

  /* ---- the light inside ---------------------------------------------------------------------------------------------------
     Its lamps, as the battle's lights (candela, falling as 1/d^2; gl-core.js pointLux): the five light strips over the
     aisle (EST 16 cd each, the cabin's few tens of lux), each console's screens (3 cd of their own green), the flight deck's
     panel. And the daylight inside, as far as an eye adapted to the cabin sees it (EST: a third of the sky's light without
     the sun's beam; the cabin's few windows let in far less, and the eye makes up most of the difference): the world's own
     light where the battle's light is on. */
  const LPOS = new Float32Array(64), LCOL = new Float32Array(64), KIN = .34;
  function lightOf()      {
    let n = 0;
    const put = (x        , y        , z        , reach        , I0        , r        , g        , b        ) => {
      if (n >= 16) return; const i = n * 4; LPOS[i] = x; LPOS[i + 1] = y; LPOS[i + 2] = z; LPOS[i + 3] = reach; LCOL[i] = I0 * r; LCOL[i + 1] = I0 * g; LCOL[i + 2] = I0 * b; LCOL[i + 3] = 0; n++;
    };
    for (const x of [-3.0, .0, 3.0, 6.0]) put(x, 0, 2.42, 7, 19, 1, .96, .88);
    const C = root.CinderAEWCrew;
    for (const st of (C ? C.STATIONS : [])) if (st.desk !== 'flight') { const s = SIDE[st.face] || -1; put(st.seat[0], s * 1.25, SCREEN_Z, 2.4, 3, .45, .9, .72); }
    /* the flight deck under its windscreen: the day through it, the sky's own colour (EST: as bright to the adapted eye as
       a lamp of 90 cd at the glass) */
    const LK0 = I.look || {}, sky = LK0.zen || [.55, .68, .85], sl = Math.max(sky[0], sky[1], sky[2], 1e-3);
    put(13.2, 0, DECK.z + 1.35, 6, LK0.on === false ? 4 : 90, sky[0] / sl, sky[1] / sl, sky[2] / sl);
    const LK = I.look || {}, up = LK.up ? [LK.up[0] * KIN, LK.up[1] * KIN, LK.up[2] * KIN] : null, down = LK.down ? [LK.down[0] * KIN, LK.down[1] * KIN, LK.down[2] * KIN] : null;
    return { n, pos: LPOS, col: LCOL, up, down };
  }

  /* ---- what is drawn inside: the cabin, and its crew -------------------------------------------------------------------- */
  const POSES = new Map                      (), RTN = new Map             ();
  const noPose = () => 0;
  function submit(api     , c     )       {
    const sim = simNow(); if (!sim || !w) return;
    const P = planOf(), t = sim.time;
    for (const b of P.boxes) api.boxI(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8]);
    for (const q of P.tris) api.tri(q[0], q[1], q[2], q[3], 0, q[4], q[4], q[4]);
    /* the racks' and the panels' lamps: green, an amber now and then, a few blinking */
    const LED = [api.col('#3ee07a'), api.col('#f0a63a'), api.col('#7ee6c0')];
    P.leds.forEach((L          , i        ) => {
      const blink = L[3] && Math.sin(t * (2.1 + (i % 5) * .7) + i) > .2;
      api.boxI(L[0], L[1], L[2], .018, .012, .018, Q0, L[4] ? LED[2] : blink ? LED[1] : LED[0], 0);
    });
    crew(api, sim, t);
  }
  /* each crewman at his place, as the battle seats a man at a set with the headphones on */
  function crew(api     , sim     , t        )       {
    if (!GL.routinePose) return;
    for (const m of w.crew) {
      const u = sim.unitById ? sim.unitById(m.unit) : null; if (!u) continue;
      const st = m.st, s = SIDE[st.face] || 0, flight = st.desk === 'flight';
      const face = flight ? (st.face === 'stbd' ? PI / 2 : 0) : (s > 0 ? PI / 2 : -PI / 2);
      const x = st.seat[0], y = flight ? st.seat[1] : s * CHAIR_Y, g = flight ? DECK.z : 0;
      /* his head on his work: across his sector to the part he is looking at (aew-crew.ts: his glance, its bin of bearing
         and its band of range), down to the keys and back while he hooks and reads a track; a nod as he speaks */
      let head = face, el = -.03;
      const look = m.look;
      if (st.watch && look && look.cell != null) { head = face + ((look.cell % 3) - 1) * .15; el = -.06 + Math.floor(look.cell / 3) * .05; }
      if (m.task === 'hook') el = Math.sin(t * 2.3 + x) > .3 ? -.42 : -.05;
      else if (m.task === 'read') { head = face - .3; el = -.02; }
      if (m.talking) el += .035 * Math.sin(t * 8.5 + x);
      let R = RTN.get(m.key); if (!R) { R = { pose: 'type', at: true, face, glance: 0, last: -1e9 }; RTN.set(m.key, R); }
      /* someone at his shoulder: a man not busy with a track looks round at whoever stands right behind him or leans in
         over him (as men at their posts do), a second and a half, not again for half a minute; then back to his work */
      if (!flight && K) {
        const ex = K.eye[0] - x, ey = K.eye[1] - y, near = Math.hypot(ex, ey) < 1.05 && (me.use ? me.use.st === st : true);
        const free = m.task !== 'hook' && m.task !== 'read' && !m.talking;
        if (near && free && t - R.last > 30) { R.glance = t; R.last = t; }
        /* (his head turns as far as a neck does, the pose's own 1.1 rad either way; his eyes do the rest) */
        if (t - R.glance < 1.5) { const g0 = Math.atan2(ey, ex), k2 = Math.sin(clamp((t - R.glance) / 1.5, 0, 1) * PI); head = face + clamp(wrapA(g0 - face), -1.1, 1.1) * k2; el = el + (Math.atan2(K.eye[2] - 1.2, Math.hypot(ex, ey)) - el) * k2; }
      }
      R.face = face; R.pose = 'type';
      let made = POSES.get(m.key); if (!made) { made = new Float32Array(api.JOINTS * 3); POSES.set(m.key, made); }
      const Pz = made;
      GL.routinePose(u, Pz, noPose, { x, y, g, R, head });
      /* (At the consoles 7.106) his body as the aircraft's motion moves it (aboard.ts, the ride of a man in his seat); then
         his hands where the battle has them (hands.js: the strokes of his act, headset.ts), his arms to them */
      const HP = handsNow(sim, u, t);
      if (HP && HP.look) { el = -.42; }
      const rd = ride(api, m, Pz, face);
      hands(api, sim, m, u, Pz, face, head, s, x, flight, HP, t);
      api.skeleton(Pz, u.team, false, { dress: api.dressOf(u, false), facing: face, headYaw: head, headEl: el - (rd ? rd[0] + rd[2] : 0), legYaw: face });
    }
  }

  /* ---- (At the consoles 7.106) his body in his seat, and his hands -------------------------------------------------------
     THE RIDE. aboard.ts steps a man in a seat as a body (his trunk a pendulum on his hips held up by his muscles, his
     head another on his neck, his bounce on the seat), driven by what his seat feels of the aircraft's motion (wings.ts
     feltAt: the accelerometer's reading there). Drawn here: every joint above his hips turned about them by his trunk's
     lean forward (th) and to his right (ph) and lifted by his bounce (s); his head's own nod on the neck (al) is the
     head's pitch.
     THE FRAME. The cabin's axes run forward, to starboard and up, a left-handed set (sat facing port, -Y, the nose is on
     his right, +X: his right is (-sin face, cos face)). Each of his arms is found by which shoulder is on which side, not
     by its name, which holds whichever way a pose is laid (since Right-handed 7.234 routinePose lays his left on his left:
     places-fx.ts). */
  const SSim = () => (root.CinderSim && root.CinderSim.Simulation) || null;
  function handsNow(sim     , u     , t        )      {
    const S2 = SSim(); if (!u || !u.hands || !S2 || !S2.handsPoseAt) return null;
    const HS = S2.headsetModel; if (!HS || !HS.acts || !HS.acts[u.hands.act]) return null;
    const TW = root.CinderTween, td = TW && TW.valid ? TW.time : t;
    return S2.handsPoseAt(sim, u, td);
  }
  const RIDE = [0, 0, 0, 0, 0];
  function ride(api     , m     , Pz              , face        )                  {
    const S2 = SSim(), AB = S2 && S2.aboardModel; if (!AB || !AB.drawn || !m.ride) return null;
    const TW = root.CinderTween, k = TW && TW.valid && TW.alpha != null ? TW.alpha : 1;
    const D = AB.drawn(m, k, RIDE); if (!D) return null;
    const J = api.J, th = D[0], ph = D[1], bz = D[4];
    const cf = Math.cos(face), sf = Math.sin(face), rx = -sf, ry = cf;
    const px = Pz[J.pelvis * 3], py = Pz[J.pelvis * 3 + 1], pz = Pz[J.pelvis * 3 + 2];
    const ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph);
    for (const j of [J.chest, J.head, J.lSh, J.lEl, J.lHa, J.rSh, J.rEl, J.rHa]) {
      const dx = Pz[j * 3] - px, dy = Pz[j * 3 + 1] - py, dz = Pz[j * 3 + 2] - pz;
      let vf = dx * cf + dy * sf, vr = dx * rx + dy * ry, vu = dz;
      /* forward about his hips, then to his right */
      const f1 = vf * ct + vu * st, u1 = -vf * st + vu * ct; vf = f1; vu = u1;
      const r2 = vr * cp + vu * sp, u2 = -vr * sp + vu * cp; vr = r2; vu = u2 + bz;
      Pz[j * 3] = px + vf * cf + vr * rx; Pz[j * 3 + 1] = py + vf * sf + vr * ry; Pz[j * 3 + 2] = pz + vu;
    }
    return D;
  }
  /* The console's things where they are in the cabin (planOf's boxes), and his own body's sites on his drawn figure
     (hands.js's table: [joint, forward, left, up] from one of his joints; his head's turn for the headset's). A missed
     reach (hands.js offsetName: the site's table entry moved by the miss) is put where it is off its nearest site. */
  const CONSOLE = ['ball', 'keysL', 'keysR', 'panel', 'deskL', 'deskR'];
  const JN                         = { chest: 'chest', head: 'head', pelvis: 'pelvis' };
  function consoleAt(n        , x        , s        , out          )                  {
    const right = s < 0 ? 1 : -1;
    const at = (X        , Y        , Z        ) => { out[0] = X; out[1] = Y; out[2] = Z; return out; };
    switch (n) {
      case 'ball': return at(x + .3 * right, s * 1.07, .83);
      case 'keysL': return at(x - .15 * right, s * 1.05, .8);
      case 'keysR': return at(x + .06 * right, s * 1.05, .8);
      case 'panel': return at(x - .4 * right, s * 1.1, .81);
      case 'deskL': return at(x - .2 * right, s * .97, .79);
      case 'deskR': return at(x + .2 * right, s * .97, .79);
    }
    return null;
  }
  const SITE_OUT = [0, 0, 0];
  function siteResolver(api     , Pz              , face        , hy        , s        , x        , flight         )                              {
    const J = api.J, cf = Math.cos(face), sf = Math.sin(face), rx = -sf, ry = cf, hf = Math.cos(hy), hs = Math.sin(hy), hrx = -hs, hry = hf;
    const S2 = SSim(), HM = S2 && S2.handlingModel, table = HM ? HM.sites : {};
    /* a point off one of his joints: forward, left (his left is minus his right) and up, the head's by its own turn */
    const off = (j        , f        , l        , u        , head         ) => {
      const Fx = head ? hf : cf, Fy = head ? hs : sf, Rx = head ? hrx : rx, Ry = head ? hry : ry;
      SITE_OUT[0] = Pz[j * 3] + Fx * f - Rx * l; SITE_OUT[1] = Pz[j * 3 + 1] + Fy * f - Ry * l; SITE_OUT[2] = Pz[j * 3 + 2] + u; return SITE_OUT;
    };
    const jointOf = (name        )         => (name === 'head' ? J.head : name === 'pelvis' ? J.pelvis : name === 'shR' ? (rightArm(api, Pz, face).sh) : J.chest);
    return (n     ) => {
      if (typeof n === 'string') {
        if (!flight && CONSOLE.includes(n)) return consoleAt(n, x, s, SITE_OUT);
        const e = table[n]; if (!e) return null;
        const j = jointOf(e[0]); return off(j, e[1], e[2], e[3], e[0] === 'head');
      }
      if (Array.isArray(n) && typeof n[0] === 'string') {
        /* a miss: off the nearest console site by the difference, else off his joint */
        let best                = null, bd = .12;
        for (const k of CONSOLE) { const e = table[k]; if (!e || e[0] !== n[0]) continue; const d = Math.hypot(n[1] - e[1], n[2] - e[2], n[3] - e[3]); if (d < bd) { bd = d; best = k; } }
        if (best && !flight) { const e = table[best], p = consoleAt(best, x, s, SITE_OUT); if (!p) return null; const df = n[1] - e[1], dl = n[2] - e[2], du = n[3] - e[3]; p[0] += cf * df - rx * dl; p[1] += sf * df - ry * dl; p[2] += du; return p; }
        if (JN[n[0]] || n[0] === 'shR') return off(jointOf(n[0]), n[1], n[2], n[3], n[0] === 'head');
      }
      return null;
    };
  }
  /* which of the pose's arms is on his right: the one whose shoulder lies further along his right */
  const ARMS = { sh: 0, el: 0, ha: 0, lsh: 0, lel: 0, lha: 0 };
  function rightArm(api     , Pz              , face        )      {
    const J = api.J, rx = -Math.sin(face), ry = Math.cos(face);
    const a = Pz[J.lSh * 3] * rx + Pz[J.lSh * 3 + 1] * ry, b = Pz[J.rSh * 3] * rx + Pz[J.rSh * 3 + 1] * ry;
    if (a > b) { ARMS.sh = J.lSh; ARMS.el = J.lEl; ARMS.ha = J.lHa; ARMS.lsh = J.rSh; ARMS.lel = J.rEl; ARMS.lha = J.rHa; }
    else { ARMS.sh = J.rSh; ARMS.el = J.rEl; ARMS.ha = J.rHa; ARMS.lsh = J.lSh; ARMS.lel = J.lEl; ARMS.lha = J.lHa; }
    return ARMS;
  }
  /* An arm to a hand's place: the elbow where an upper arm of L1 and a forearm of L2 meet, bent down and out (two-bone:
     a = (L1^2 - L2^2 + d^2) / 2d along the line from the shoulder, the bend's radius sqrt(L1^2 - a^2) toward the pole). A
     place out of reach is reached toward. */
  function arm(Pz              , sh        , el        , ha        , T          , L1        , L2        , ox        , oy        )       {
    const sx = Pz[sh * 3], sy = Pz[sh * 3 + 1], sz = Pz[sh * 3 + 2];
    const dx = T[0] - sx, dy = T[1] - sy, dz = T[2] - sz, d = Math.hypot(dx, dy, dz) || 1e-6;
    const dc = clamp(d, Math.abs(L1 - L2) + .02, (L1 + L2) * .995), ux = dx / d, uy = dy / d, uz = dz / d;
    const a = (L1 * L1 - L2 * L2 + dc * dc) / (2 * dc), r = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    let px = ox * .55, py = oy * .55, pz = -1; const pu = px * ux + py * uy + pz * uz; px -= pu * ux; py -= pu * uy; pz -= pu * uz;
    const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
    Pz[el * 3] = sx + ux * a + px * r; Pz[el * 3 + 1] = sy + uy * a + py * r; Pz[el * 3 + 2] = sz + uz * a + pz * r;
    Pz[ha * 3] = sx + ux * dc; Pz[ha * 3 + 1] = sy + uy * dc; Pz[ha * 3 + 2] = sz + uz * dc;
  }
  const HR = [0, 0, 0], HL = [0, 0, 0];
  function hands(api     , sim     , m     , u     , Pz              , face        , hy        , s        , x        , flight         , HP     , t        )       {
    if (flight) return;
    const S2 = SSim(); if (!S2) return;
    const res = siteResolver(api, Pz, face, hy, s, x, flight), A = rightArm(api, Pz, face);
    const rest = m.rest || { R: 'deskR', L: 'deskL' };
    let r = null, l = null;
    if (HP && HP.mo && S2.handsTrackAt) { r = S2.handsTrackAt(HP.mo, 'R', HP.t, res, HR); l = S2.handsTrackAt(HP.mo, 'L', HP.t, res, HL); }
    if (!r) { const p = res(rest.R); if (!p) return; HR[0] = p[0]; HR[1] = p[1]; HR[2] = p[2]; r = HR; }
    if (!l) { const p = res(rest.L); if (!p) return; HL[0] = p[0]; HL[1] = p[1]; HL[2] = p[2]; l = HL; }
    /* the small motions of the work: the ball rolled under his fingers, the keys, the cup pressed, a switch pushed */
    const ph = HP ? HP.ph : null, cf = Math.cos(face), sf = Math.sin(face), rx = -sf, ry = cf;
    if (ph === 'roll') { const a = t * 7.3 + x, b2 = t * 5.1; r[0] += (cf * Math.cos(a) + rx * Math.sin(b2)) * .01; r[1] += (sf * Math.cos(a) + ry * Math.sin(b2)) * .01; }
    else if (ph === 'type') { r[2] += .007 * Math.max(0, Math.sin(t * 13 + x)); l[2] += .007 * Math.max(0, Math.sin(t * 13 + x + 2.1)); }
    else if (ph === 'settle') { l[2] += .012 * Math.sin(t * 6); }
    else if (ph === 'press' || ph === 'key' || ph === 'click') { const k = Math.sin(clamp(HP.k, 0, 1) * PI) * .008; (ph === 'click' ? r : l)[2] -= k; }
    const hs0 = (sim.bodyOf && sim.bodyOf(u) && sim.bodyOf(u).stature) || 1.75, L1 = .3 * hs0 / 1.75, L2 = .3 * hs0 / 1.75;
    arm(Pz, A.sh, A.el, A.ha, r, L1, L2, rx, ry);
    arm(Pz, A.lsh, A.lel, A.lha, l, L1, L2, -rx, -ry);
  }

  /* ---- passes of its own: the aircraft's skin, and the screens ---------------------------------------------------------- */
  function scene(api     , c     )       {
    const BA = root.CinderBattleAir;
    if (BA && BA.drawIn && c.P) {
      c.out = true;
      try {
        BA.drawIn('aew', 0, 0, -FLOOR, 0, 0, 0, { gearUp: true, dome: c.P.dome || 0, noPilot: true, cut: CUT, scale: 1, alpha: 1 });
        /* (Through the blades 7.193) its propellers' smear, as seen from the cabin's windows (rotor-look.ts) */
        BA.drawIn('aew', 0, 0, -FLOOR, 0, 0, 0, { side: 'veil', scale: 1, alpha: 1 });
      }
      finally { c.out = false; }
    }
    screensDraw(c);
  }
  /* A screen gives its own light: its picture drawn as it is (as the tower's are, tower-cab.ts), a dark plate behind it */
  const SVS = `#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aUV;
uniform mat4 uMVP;out vec2 vUV;
void main(){vUV=aUV;gl_Position=uMVP*vec4(aP,1.);}`;
  const SFS = `#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uScreen;out vec4 outColor;
void main(){outColor=vec4(texture(uScreen,vUV,-.5).rgb,1.);}`;
  let sprog      = null, svao      = null, svb      = null, sfail = false, plate      = null;
  function screensDraw(c     )       {
    if (sfail) return;
    const gl                         = I.gl, core = I.core, P = planOf(), L = P.screens;
    if (!L.length) return;
    if (!sprog) { try { sprog = core.program(gl, SVS, SFS, 'aew-cabin'); } catch (e) { sfail = true; console.warn('Cinderline: the cabin screens', e); return; } }
    if (!svao) {
      const v           = [];
      const quad = (p            , uv            ) => { for (const i of [0, 1, 2, 0, 2, 3]) v.push(p[i][0], p[i][1], p[i][2], uv[i][0], uv[i][1]); };
      for (const S of L) {
        const back = S.n.map((q        ) => -q * .012), lip = .02, cn = S.corners, ctr = S.c;
        quad(cn.map((p          ) => [ctr[0] + (p[0] - ctr[0]) * (1 + lip * 4) + back[0], ctr[1] + (p[1] - ctr[1]) * (1 + lip * 4) + back[1], ctr[2] + (p[2] - ctr[2]) * (1 + lip * 4) + back[2]]), [[.5, .5], [.5, .5], [.5, .5], [.5, .5]]);
      }
      for (const S of L) quad(S.corners.map((p          ) => [p[0] + S.n[0] * .004, p[1] + S.n[1] * .004, p[2] + S.n[2] * .004]), [[0, 1], [1, 1], [1, 0], [0, 0]]);
      svao = gl.createVertexArray(); svb = gl.createBuffer();
      gl.bindVertexArray(svao); gl.bindBuffer(gl.ARRAY_BUFFER, svb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      gl.bindVertexArray(null);
    }
    paintDue(c);
    gl.activeTexture(gl.TEXTURE7);
    gl.useProgram(sprog.p); gl.uniformMatrix4fv(sprog.u.uMVP, false, I.MVP); gl.uniform1i(sprog.u.uScreen, 7);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (!plate) {
      plate = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, plate);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 12, 13, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    }
    gl.bindVertexArray(svao);
    gl.bindTexture(gl.TEXTURE_2D, plate); gl.drawArrays(gl.TRIANGLES, 0, L.length * 6);
    L.forEach((S     , i        ) => {
      if (!S.canvas) return;
      if (!S.tex) {
        S.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, S.tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const ext = gl.getExtension('EXT_texture_filter_anisotropic');
        if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1));
        S.dirty = true;
      }
      gl.bindTexture(gl.TEXTURE_2D, S.tex);
      if (S.dirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, S.canvas); gl.generateMipmap(gl.TEXTURE_2D); S.dirty = false; }
      gl.drawArrays(gl.TRIANGLES, (L.length + i) * 6, 6);
    });
    gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
  }
  /* each screen's picture made again while it can be seen: four times a second within a few metres of the eye, once a
     second farther off, not at all behind it */
  function paintDue(c     )       {
    const sim = simNow(); if (!sim || !w) return;
    const now = performance.now(), e = c.eye, X = sim.aewCrew ? sim.aewCrew(w.id) : null; if (!X) return;
    for (const S of planOf().screens) {
      const dx = S.c[0] - e[0], dy = S.c[1] - e[1], dz = S.c[2] - e[2], d = Math.hypot(dx, dy, dz);
      if (d > 9 || dx * S.n[0] + dy * S.n[1] + dz * S.n[2] > 0) continue;
      const period = d < 4 ? 250 : 1000;
      if (now - S.at < period) continue;
      if (!S.canvas) { S.canvas = document.createElement('canvas'); S.canvas.width = 512; S.canvas.height = 368; }
      const x = S.canvas.getContext('2d'); if (!x) continue;
      paint(x, S.canvas.width, S.canvas.height, sim, S.st, S.kind, X);
      S.at = now; S.dirty = true;
    }
  }

  /* ---- each screen's picture (also the lean-in's, bigger) --------------------------------------------------------------
     (At the consoles 7.106) each console as its man sets it for his work: aew-consoles.ts, which reads the battle as it
     is. Every mission console here had been drawn with one selection, the whole picture from the aircraft and the same
     track list beside it. */
  function paint(x                          , W        , H        , sim     , st     , kind        , X     )       {
    const CON = root.CinderAEWConsoles;
    if (CON && CON.paint) { CON.paint(x, W, H, sim, st, kind, X, w); return; }
    x.fillStyle = '#071210'; x.fillRect(0, 0, W, H);
  }

  /* ---- E: what he faces, within reach -------------------------------------------------------------------------------------- */
  let faced      = null;
  function pick()       {
    faced = null; if (!K || me.use) return;
    const e = K.eye, cy = Math.cos(K.yaw), sy = Math.sin(K.yaw), cp = Math.cos(K.pitch), sp = Math.sin(K.pitch), Fd = [cy * cp, sy * cp, sp];
    let best = 0;
    for (const U of planOf().uses) {
      const v = [U.at[0] - e[0], U.at[1] - e[1], U.at[2] - e[2]], d = Math.hypot(v[0], v[1], v[2]);
      if (d > (U.kind === 'deck' ? 2.2 : 1.75) || d < 1e-3) continue;
      const c = (v[0] * Fd[0] + v[1] * Fd[1] + v[2] * Fd[2]) / d;
      if (c < .86) continue;
      const score = c / (.6 + d);
      if (score > best) { best = score; faced = U; }
    }
  }
  function use()       {
    if (me.use) { lean(null); return; }
    const U = faced; if (!U) { say('Nothing within reach to use.', 1500); return; }
    if (U.kind === 'jack') {
      const S = root.CinderAEWScope; if (!S || !S.headset) return;
      me.plugged = S.headset(!me.plugged);
      me.jack = me.plugged ? U.st.key : null;
      say(me.plugged ? 'Plugged in at ' + U.st.call + "'s console: the intercom in your headset." : 'Unplugged: the drone of the engines, and nothing of the crew.', 3000);
      return;
    }
    lean(U);
  }
  /* brought to what he uses: over a console's shoulder, to a window, up the steps */
  function lean(U     )       {
    if (!U) { me.use = null; if (leanBox) leanBox.style.display = 'none'; return; }
    /* (Lean in at once 7.107.1) his use is marked first: the card's first picture asks whether its console is the one in
       use, and when it was marked only after the card was shown that first picture was skipped, so the console leaned over
       before stayed on the card until its timer came round (a quarter second in play, far longer in a headless take) */
    me.use = U; me.lookYaw = 0; me.lookPitch = 0;
    if (U.kind === 'screen') {
      /* over his right shoulder, stooped a little, looking at his main screen */
      const s = SIDE[U.st.face] || -1, x = U.st.seat[0], right = s < 0 ? 1 : -1, e = [x + .24 * right, s * .4, 1.5];
      const sc = [x - .275 * right, s * SCREEN_Y, SCREEN_Z], dx = sc[0] - e[0], dy = sc[1] - e[1], dz = sc[2] - e[2];
      U.eye = e; U.look = { yaw: Math.atan2(dy, dx), pitch: Math.atan2(dz, Math.hypot(dx, dy)) };
      showLean(U);
    } else if (U.kind === 'window') {
      U.eye = [U.x, U.s * 1.52, WIN.z + .02]; U.look = { yaw: U.s > 0 ? PI / 2 : -PI / 2, pitch: -.1 };
    } else if (U.kind === 'deck') {
      /* up the steps, his head through the opening and onto the flight deck */
      U.eye = [9.62, 0, DECK.z + 1.5]; U.look = { yaw: 0, pitch: -.18 };
    }
  }

  /* ---- the screen leaned in to: its pictures big, as its man sees them, and what he last said --------------------------- */
  let leanBox                     = null, leanTimer      = 0;
  function showLean(U     )       {
    mount();
    if (!leanBox) {
      leanBox = document.createElement('div'); leanBox.id = 'aewLean';
      /* to the right of the picture, so the man at his work stays in it, his screen beside him as he sees it */
      leanBox.style.cssText = 'position:fixed;right:14px;top:64px;z-index:60;display:none;background:#070c0bdd;border:1px solid #2e4a3c;border-radius:6px;padding:8px;box-shadow:0 8px 30px #0008;font:12px ui-monospace,Consolas,monospace;color:#9fe0b8;width:min(470px,44vw);max-height:calc(100vh - 150px);overflow:hidden';
      leanBox.innerHTML = '<div class="h" style="color:#e4f4ea;margin-bottom:5px"></div><canvas class="a" width="768" height="552" style="width:100%;background:#000;display:block"></canvas><canvas class="b" width="512" height="368" style="width:62%;background:#000;display:block;margin-top:6px"></canvas><div class="s" style="margin-top:5px;color:#cfe9d9;min-height:16px"></div><div style="margin-top:3px;color:#6c8f7b">E or ESC: step back</div>';
      document.body.appendChild(leanBox);
    }
    leanBox.style.display = 'block';
    const sim = simNow(), X = sim && sim.aewCrew ? sim.aewCrew(w.id) : null, m = X && X.crew.find((q     ) => q.key === U.st.key);
    (leanBox.querySelector('.h')               ).textContent = (m ? m.name + ', ' : '') + U.st.role + ' (' + U.st.call + ')';
    const draw = () => {
      if (!leanBox || leanBox.style.display === 'none' || !me.use || me.use !== U) { clearInterval(leanTimer); leanTimer = 0; return; }
      const s2 = simNow(), X2 = s2 && s2.aewCrew ? s2.aewCrew(w.id) : null; if (!X2) return;
      const a = leanBox.querySelector('.a')                     , b = leanBox.querySelector('.b')                     ;
      const xa = a.getContext('2d'), xb = b.getContext('2d');
      if (xa) paint(xa, a.width, a.height, s2, U.st, 'main', X2);
      if (xb) paint(xb, b.width, b.height, s2, U.st, 'side', X2);
      const mine2 = X2.log.filter((r     ) => r.fromKey === U.st.key && r.time <= s2.time).slice(-1)[0];
      (leanBox.querySelector('.s')               ).textContent = mine2 ? Math.round(s2.time - mine2.time) + ' s ago, on the loop: "' + mine2.text + '"' : 'He has said nothing on the loop yet.';
    };
    clearInterval(leanTimer); draw(); leanTimer = setInterval(draw, 250);
  }

  /* ---- the HUD: where you are, what E does here, and the loop in your ears -------------------------------------------- */
  let box                     = null, hint              = null       , info              = null       , cap              = null       , hintUntil = 0;
  function mount()       {
    if (box && box.isConnected) return;
    box = document.createElement('div'); box.id = 'aewAboard';
    box.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:55;display:none;font:13px system-ui,Segoe UI,Arial;color:#e8efe9';
    box.innerHTML = '<div class="i" style="position:absolute;left:14px;top:62px;background:#0b1210cc;padding:6px 10px;border-radius:5px;font:12px ui-monospace,Consolas,monospace;color:#b9d9c6"></div>' +
      '<div class="x" style="position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#e8efe999"></div>' +
      '<div class="c" style="position:absolute;left:50%;bottom:92px;transform:translateX(-50%);max-width:70vw;text-align:center;background:#0b1210cc;padding:5px 12px;border-radius:5px;display:none"></div>' +
      '<div class="h" style="position:absolute;left:50%;bottom:58px;transform:translateX(-50%);max-width:80vw;text-align:center;background:#0b1210cc;padding:5px 12px;border-radius:5px;color:#cfe9d9"></div>';
    document.body.appendChild(box);
    info = box.querySelector('.i')               ; hint = box.querySelector('.h')               ; cap = box.querySelector('.c')               ;
  }
  function hud(sim     )       {
    if (!box) return;
    /* the heading as a compass has it: the battle's angle is from east toward south (x east, y south) */
    const p = w.p, hdg = Math.round((((p.angle || 0) * 180 / PI) + 90 + 720) % 360);
    info.textContent = w.id + '   ' + String(hdg).padStart(3, '0') + ' DEG   ' + Math.round(p.z) + ' M   ' + (Math.abs(p.roll || 0) > .05 ? 'TURNING' : 'STRAIGHT') + '   ' + (me.plugged ? 'HEADSET IN' : 'HEADSET OUT');
    const now = performance.now();
    if (now > hintUntil) hint.textContent = me.use ? 'E or ESC: back' + (me.use.kind === 'window' ? ' (the mouse looks out)' : '') : faced ? 'E: ' + (faced.kind === 'screen' ? 'lean in over ' + faced.name : faced.kind === 'jack' ? (me.plugged ? 'unplug from ' : 'plug into ') + faced.name : faced.kind === 'window' ? 'look out of ' + faced.name : 'go up ' + faced.name) : 'W A S D walk, the mouse looks, E uses what you face, ESC steps out';
    /* the loop in your ears: the line being said, while you are plugged in */
    const X = me.plugged && sim.aewCrew ? sim.aewCrew(w.id) : null, r = X ? X.log.filter((q     ) => q.time <= sim.time && sim.time - q.time < q.seconds + 1.2).slice(-1)[0] : null;
    if (r) { cap.style.display = 'block'; cap.textContent = String(r.fromCall || '') + ' to ' + String(r.toCall || 'crew') + ': ' + r.text; } else cap.style.display = 'none';
  }

  /* ---- the keys and the mouse while aboard ------------------------------------------------------------------------------ */
  const MOVE = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
  const surface = ()      => document.querySelector('#battlefield');
  root.addEventListener('keydown', (e               ) => {
    if (!on) return;
    const tg = e.target       ; if (tg && tg.matches && tg.matches('input,select,textarea')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.code === 'Escape') { eat(); if (me.use) lean(null); else close('Ashore again.'); return; }
    if (e.code === 'KeyE') { eat(); if (!e.repeat) use(); return; }
    if (MOVE.has(e.code)) { eat(); keys.add(e.code); if (me.use && me.use.kind !== 'screen' && /Key[WASD]|Arrow/.test(e.code)) lean(null); return; }
  }, true);
  root.addEventListener('keyup', (e               ) => { keys.delete(e.code); }, true);
  root.addEventListener('blur', () => keys.clear());
  let drag      = null;
  const turn = (dx        , dy        ) => {
    const k = .0024;
    if (me.use) { me.lookYaw = clamp((me.lookYaw || 0) + dx * k, -.9, .9); me.lookPitch = clamp((me.lookPitch || 0) - dy * k, -.6, .6); return; }
    me.yaw = wrapA(me.yaw + dx * k); me.pitch = clamp(me.pitch - dy * k, -1.35, 1.35);
  };
  root.addEventListener('pointerdown', (e              ) => {
    if (!on || e.target !== surface()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!document.pointerLockElement) { try { (e.target       ).requestPointerLock(); } catch (er) { } drag = { x: e.clientX, y: e.clientY }; }
  }, true);
  root.addEventListener('pointermove', (e              ) => {
    if (!on) return;
    if (document.pointerLockElement === surface()) { turn(e.movementX || 0, e.movementY || 0); e.stopImmediatePropagation(); return; }
    if (drag) { turn(e.clientX - drag.x, e.clientY - drag.y); drag = { x: e.clientX, y: e.clientY }; e.stopImmediatePropagation(); }
  }, true);
  root.addEventListener('pointerup', () => { drag = null; }, true);
  root.addEventListener('wheel', (e            ) => { if (on && e.target === surface()) { e.preventDefault(); e.stopImmediatePropagation(); } }, { capture: true, passive: false }       );

  /* (The drone 7.105) ear: where the rider's ear is, for the soundscape (the eye in the world, its right on the ground, the hull) */
  const CRAFT = { frame: () => (on && K ? K : null), submit, scene, hides: (rec     ) => on && rec === w, ear: () => (on && EAR ? EAR : null) };
  root.CinderAEWCabin = {
    open, close, get on() { return on; }, get craft() { return w; }, get me() { return me; }, get faced() { return faced; }, use, lean,
    plan: planOf, axes, worldLook, drawnPose, collide, walkTo, FLOOR, CUT, SECTION, R_BODY,
    /* (The drone 7.105) the hull as the soundscape hears it, for a given aircraft (the tests, the gallery) */
    hullOf: (rec     ) => { const was = w; w = rec; try { return hullNow(); } finally { w = was; } }, HULL_FIG,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
