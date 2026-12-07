/* GENERATED from src/chase-boom.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* chase-boom.ts (7.311): the camera on a boom round a vehicle, a car, a rig, a train or a ship.

   The view from behind a vehicle (gl-world.ts povVehicleEye, the 'chase' mode) had been a point 11 m behind the hull and
   4.6 m up, and looking about turned the camera's head where it hung: a quarter turn of the drag looked away from the
   vehicle into the field beside it, and the vehicle was in the picture over less than a quarter of a full turn (the half
   width of the picture, 0.77 rad at a 1 rad high view on a 16:9 screen, either side of dead ahead: 1.54 / 2 pi = 24 %).
   A camera that follows a thing is held on a boom from a point on the thing, and looking about swings the boom round that
   point: the camera goes round the vehicle and keeps it in the middle of the picture from every side.

   THE PIVOT     A point over the vehicle's middle, a little over its roof: its datum as drawn (the body's, carried by its
                 attitude), raised by its height and a part of its size, so the vehicle sits a little low in the picture
                 and its roof and what is over it are seen.
   THE BOOM      As long as the vehicle needs to be framed: 3 m and 2.4 times its bounding radius r = 1/2 sqrt(w^2 + d^2
                 + h^2). A saloon (4.6 x 1.8 x 1.45 m) 9.2 m, a Basilisk (7.6 x 3.6 x 2.45 m) 13.5 m, a rig of a
                 tractor and a 13.6 m trailer 27 m; each had 11.2 m. The wheel makes it shorter or longer (a third of
                 it to twice it).
   THE SWING     The boom points along the heading it follows (the hull's, trailing it: below) turned by the player's
                 drag, and pitched by the drag over its own droop; the camera is at E = P - D F, F the unit line from it
                 to the pivot, and looks along F, through P.
   THE TRAIL     The heading followed trails the hull's by a first-order lag, psi += (psi_hull - psi)(1 - e^(-dt/tau))
                 with tau 0.35 s, so a turn is seen as a turn (a car turning at 0.5 rad/s is seen 0.18 rad, 10 deg, off
                 its stern) rather than the field swinging round a vehicle fixed in the picture. The pivot's height
                 follows the body's by a shorter lag (0.12 s), which takes the shake of the body over rough ground out
                 of the camera and keeps the hills.
   THE WORLD     The boom is a line from the pivot to the camera, and what is in the way of it is what is in the way of a
                 line of sight in the battle (sim.ray: the buildings, walls, trees and things in the collision cells and
                 the ground under them, solid, so a pane stops it too). The camera stands 0.35 m short of the first
                 thing on the line, never nearer the pivot than 1.5 m; it comes in at once (a camera a frame inside a
                 wall shows the inside of the wall) and goes out again on a 0.45 s lag, so it does not jump out as a
                 corner goes past. Over the ground where it ends it is kept 0.4 m up.

   Only the camera: nothing in the battle reads it. Off (S.chaseBoomModel.on = false), the view from behind is the fixed
   point it was. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const wrap = (a        ) => Math.atan2(Math.sin(a), Math.cos(a));

  const CB      = S.chaseBoomModel = S.chaseBoomModel || {
    on: true,
    base: 3,          // m: the boom's length past what the vehicle's size asks
    perR: 2.4,        // the boom's length per metre of the vehicle's bounding radius
    lift: 0.12,       // the pivot's height over the roof, per metre of bounding radius ...
    liftAdd: 0.3,     // ... and this much more (m)
    droop: -0.2,      // rad: the boom's pitch at rest, the camera over the pivot looking down 11.5 deg
    pitchLo: -1.35,   // rad: as far over the vehicle as the drag takes it (77 deg down) ...
    pitchHi: 0.3,     // ... and as low (looking up 17 deg; the ground takes it in before then)
    zoomLo: 0.5,      // the wheel: the boom twice its length ...
    zoomHi: 3,        // ... to a third of it
    tauYaw: 0.35,     // s: the lag of the heading followed behind the hull's
    tauZ: 0.12,       // s: the lag of the pivot's height behind the body's
    tauOut: 0.45,     // s: the lag of the boom going back out once nothing is in the way
    margin: 0.35,     // m: the camera stands this far short of what is in the way
    least: 1.5,       // m: and never nearer the pivot than this
    clear: 0.4,       // m: the camera's least height over the ground under it
    ray: true,        // the world stops the boom (false: the boom goes through everything, for comparing)
    stats: { placed: 0, stopped: 0 }
  };

  /* The pivot's height over the datum and the boom's length at rest, from a vehicle's length w, breadth d and height h (m). */
  CB.size = function (w        , d        , h        , out      ) {
    const o = out || {};
    o.r = 0.5 * Math.sqrt(w * w + d * d + h * h);
    o.reach = CB.base + CB.perR * o.r;
    o.up = h + CB.lift * o.r + CB.liftAdd;
    return o;
  };

  /* One frame of the camera. st is the camera's own memory from frame to frame (the heading it follows, the pivot's height,
     the boom's length as it is); a new st, or snap, puts it where it is wanted at once. q: the pivot (x, y, z: where it is
     wanted this frame, before its lag), head (the heading to follow, rad), yaw (the player's swing off it, rad), pitch (the
     boom's pitch, rad: the droop and the player's), reach (the boom's length at rest, m), zoom (the wheel's), dt (s),
     ignore (the vehicle itself, which the boom starts in or over), ground(x, y) (the drawn ground's height). The camera
     goes into out: its place (x, y, z), its yaw and pitch (looking through the pivot), the boom's length used (d), the
     length the swing wanted (want), and whether something stopped it (stopped). */
  CB.place = function (sim     , st     , q     , out     ) {
    /* each lag is 1 - e^(-dt/tau) of the way, right for any frame's length: a page drawing 4 frames a second, held to
       0.1 s a frame, trailed a 0.4 rad/s turn by 0.35 rad where its 0.35 s asks 0.14; half a second is only a stall's cap
       (gl-world.ts starts the boom afresh after one) */
    const dt = clamp(q.dt || 0, 0, 0.5);
    if (q.snap || st.psi == null) { st.psi = q.head; st.pz = q.z; st.d = null; }
    else {
      st.psi = wrap(st.psi + wrap(q.head - st.psi) * (1 - Math.exp(-dt / CB.tauYaw)));
      st.pz += (q.z - st.pz) * (1 - Math.exp(-dt / CB.tauZ));
    }
    const px = q.x, py = q.y, pz = st.pz;
    const psi = st.psi + (q.yaw || 0), th = clamp(q.pitch, CB.pitchLo, CB.pitchHi);
    const cp = Math.cos(th), fx = cp * Math.cos(psi), fy = cp * Math.sin(psi), fz = Math.sin(th);
    const want = q.reach / clamp(q.zoom || 1, CB.zoomLo, CB.zoomHi);
    /* the boom's line, pivot to camera, as the battle's line of sight: the first thing on it stops the camera short of it */
    let can = want, stopped = false;
    if (CB.ray && sim && typeof sim.ray === 'function') {
      const A = { x: px, y: py, z: pz }, B = { x: px - fx * want, y: py - fy * want, z: pz - fz * want };
      let hit      = null;
      try { hit = sim.ray(A, B, q.ignore || null, true); } catch (_) { hit = null; }
      if (hit && hit.t >= 0 && hit.t < 1) { can = Math.max(CB.least, hit.t * want - CB.margin); stopped = can < want - 1e-6; }
    }
    if (st.d == null || can < st.d) st.d = can;
    else st.d += (can - st.d) * (1 - Math.exp(-dt / CB.tauOut));
    const D = st.d;
    out.x = px - fx * D; out.y = py - fy * D; out.z = pz - fz * D;
    /* over the ground where it ends (a boom pitched up into a slope behind is taken in by the ray; this is its last 0.4 m) */
    if (q.ground) { const g = q.ground(out.x, out.y); if (out.z < g + CB.clear) out.z = g + CB.clear; }
    const hx = px - out.x, hy = py - out.y, hz = pz - out.z, hd = Math.hypot(hx, hy) || 1e-6;
    out.yaw = Math.atan2(hy, hx); out.pitch = Math.atan2(hz, hd);
    out.d = D; out.want = want; out.stopped = stopped; out.pz = pz; out.th = th;
    CB.stats.placed++; if (stopped) CB.stats.stopped++;
    return out;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = CB;
})(typeof globalThis !== 'undefined' ? globalThis : this);
