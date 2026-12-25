/* GENERATED from src/muzzles.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Muzzles 7.30 — a man's round leaves the muzzle of the weapon in his hands.

   Before this the battle started a man's round 0.45 m ahead of the middle of him at a height for his posture (1.6 m
   standing, 1.1 crouching, 0.5 prone, times his stature), and the page drew his rifle where his body's pose put it: the
   butt in his shoulder pocket, the bore along his aim, the muzzle the weapon's length on. Measured shot by shot in a
   live battle, the two were 0.45 to 1.1 m apart (an M249 gunner crouching: 1.5 m), the battle's start inside his
   forearm. The page hid it by drawing the first stretch of tracer from the drawn muzzle; the battle's line of fire, the
   one that meets the window frame or the top of the wall, did not.

   Now there is one man and one rifle. The pose the page draws him in (ragdoll.js livingPose: his skeleton, its seventeen
   joints the man and his weapon) is pure arithmetic, so the battle asks it too: the man, at his place, facing what he
   fires at, in his posture, aiming, built as his body record has him (physique.js, poseBuild below, which the page reads
   as well), with the weapon in his hands. Its muzzle joint is where the round leaves:

       muzzle = butt + len * bore      butt: his shoulder pocket; bore: his line of aim (unit); len: the weapon's length

   and an RPG's round from the warhead on the front of it, 0.2 m on (MZ.out). What the pose adds for the eye only (the
   sway on his sights, the recoil of the last round, the drawing's tween between steps) is left out: the round leaves
   before the recoil of its own shot, and a sway of a centimetre or two is the error the gunner already has.

   A rifle cannot be fired through the wall it is held against: when the line from his chest to the muzzle meets a solid,
   the round leaves just short of it (5 cm), into the wall, which is where it would go.

   A man leaning round a corner or holding his rifle up over a wall fires from where corners.js says (its gunPoint comes
   first), and a vehicle and its machine guns from gunlay.ts. Switched off (S.manMuzzleModel.on = false), rounds leave
   as they did. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, RD = root.CinderRagdoll;
  if (!SIM || !SIM.Simulation || !RD) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath, J = RD.J;
  const MZ      = S.manMuzzleModel = { on: true, out: { rpg7: 0.2 }       , wall: 0.05 };

  /* His build for his pose, from his body record: his stature over the standard man's, his breadth, his legs for his
     height, and his arms, shoulder to elbow and elbow to grip (0.4 of the hand from the wrist, EST). The standard man,
     or with the body model off, none: the pose's own standard man. A fresh object a call (the page keeps its own). */
  P.poseBuild = function (           u     )      {
    const B = S.bodySizeModel;
    if (!B || !B.on || !this.bodyOf) return null;
    const b = this.bodyOf(u);
    if (!b || b.std) return null;
    return { h: b.k, w: b.box.w, leg: b.seg.legRatio / B.seg.hipH, arm: [b.seg.upperArm, b.seg.forearm + .4 * b.seg.hand] };
  };

  /* Who has a muzzle of his own to fire from: a man on his feet with a weapon in his hands, not in a vehicle's seat, not
     carrying or being carried. */
  function holds(u     )          {
    return !!u && !u.vehicle && !u.mount && !u.mounted && !u.noFirearm && !u.carrying && !u.carriedBy && !u.thrown && u.alive !== false;
  }

  const POSE = new Float32Array(RD.JOINTS * 3), BENT      = { back: 0, side: 0, sink: 0 }, ARGS      = { aiming: true, moving: false, phase: 0, brace: null };
  const BUILDS = new WeakMap(), HELD = new WeakMap();
  const buildOf = (sim     , u     ) => { let b = BUILDS.get(u); if (b === undefined) { b = sim.poseBuild(u); BUILDS.set(u, b); } return b; };
  /* (Quarters) Where his muzzle would be in a posture he may not be in, his gun up and his legs straight: metres ahead of
     him, to his left and over the ground. The same pose, kept on him by the weapon (come-up.ts asks it, to know whether
     his gun would clear what he is behind before he gets up). */
  P.muzzleHeld = function (           u     , posture        )      {
    let H = HELD.get(u);
    if (!H || H.id !== u.weaponId) HELD.set(u, H = { id: u.weaponId, prone: null, crouch: null, stand: null });
    if (H[posture]) return H[posture];
    ARGS.x = ARGS.y = ARGS.g = ARGS.facing = 0; ARGS.posture = posture; ARGS.weapon = u.weapon; ARGS.weaponId = u.weaponId; ARGS.build = buildOf(this, u); ARGS.brace = null;
    RD.livingPose(POSE, ARGS);
    const m = J.muzzle * 3;
    return H[posture] = { out: POSE[m], left: POSE[m + 1], up: POSE[m + 2] };
  };
  /* Where his muzzle is, aiming along `facing` (rad), and the bore: kept on the man for the tick and the bearing it was
     asked for, as gunPoint, shoot and the line-of-fire check each ask in the same step. */
  P.manMuzzle = function (           u     , facing        )      {
    if (!MZ.on || !holds(u)) return null;
    const K = u._muzzle || (u._muzzle = { at: -1, f: 0, posture: '', x: 0, y: 0, z: 0, ax: 1, ay: 0, az: 0, low: 0 });
    const low = u.posture === 'stand' && u.stoop > 0 ? u.stoop : 0;   // (Quarters) kept down on bent knees behind something (come-up.ts)
    if (K.at === this.time && K.f === facing && K.posture === u.posture && K.ux === u.x && K.uy === u.y && K.low === low) return K;
    const build = buildOf(this, u);
    const g = this.heightAt ? this.heightAt(u.x, u.y) : 0;
    ARGS.x = u.x; ARGS.y = u.y; ARGS.g = g; ARGS.facing = facing; ARGS.posture = u.posture || 'stand';
    ARGS.weapon = u.weapon; ARGS.weaponId = u.weaponId; ARGS.build = build;
    BENT.sink = low; ARGS.brace = low ? BENT : null;
    RD.livingPose(POSE, ARGS);
    const b = J.butt * 3, m = J.muzzle * 3, c = J.chest * 3;
    let ax = POSE[m] - POSE[b], ay = POSE[m + 1] - POSE[b + 1], az = POSE[m + 2] - POSE[b + 2];
    const l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
    const out = MZ.out[u.weaponId] || 0.02;
    let x = POSE[m] + ax * out, y = POSE[m + 1] + ay * out, z = POSE[m + 2] + az * out;
    if (!(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z))) return null;
    /* not through the wall he holds it against */
    if (this.ray) {
      const A = { x: POSE[c], y: POSE[c + 1], z: POSE[c + 2] }, hit = this.ray(A, { x, y, z });
      if (hit && hit.o !== u) {
        const dx = x - A.x, dy = y - A.y, dz = z - A.z, d = Math.hypot(dx, dy, dz) || 1, t = Math.max(0, hit.t - MZ.wall / d);
        x = A.x + dx * t; y = A.y + dy * t; z = A.z + dz * t;
      }
    }
    K.at = this.time; K.f = facing; K.posture = u.posture; K.ux = u.x; K.uy = u.y; K.low = low;
    K.x = x; K.y = y; K.z = z; K.ax = ax; K.ay = ay; K.az = az;
    return K;
  };

  /* The way he faces to fire: at what he fires at (where he aims on it, sim.js's _aimX), else the way he faces. */
  function facingFor(u     , t     )         {
    if (t) {
      const tx = u._aimX != null ? u._aimX : t.x, ty = u._aimY != null ? u._aimY : t.y;
      return DM.atan2(ty - u.y, tx - u.x);
    }
    return u.aimAngle != null ? u.aimAngle : u.angle || 0;
  }

  /* Where a man's round leaves from (sim.js shoot lays it from here; operations.js muzzleAt looks from here): a corner's
     or a vehicle's answer first, then his own muzzle. */
  const point0 = P.gunPoint;
  P.gunPoint = function (           u     )      {
    const r = point0 ? point0.call(this, u) : null;
    if (r || !MZ.on || !holds(u)) return r;
    const K = this.manMuzzle(u, facingFor(u, u._mzAt));
    return K ? { x: K.x, y: K.y, z: K.z } : null;
  };

  /* The shot: laid from his muzzle (gunPoint), and the round and its flash put there, where sim.js would have started
     them 0.45 m further on. */
  const shoot0 = P.shoot;
  P.shoot = function (           u     , target     )      {
    if (!MZ.on || !target || !holds(u) || (point0 && point0.call(this, u))) return shoot0.call(this, u, target);
    u._mzAt = target;
    const n = this.projectiles.length, ne = this.effects ? this.effects.length : 0;
    let r;
    try { r = shoot0.call(this, u, target); } finally { u._mzAt = null; }
    if (this.projectiles.length <= n) return r;
    const K = this.manMuzzle(u, facingFor(u, target));
    if (!K) return r;
    for (let i = n; i < this.projectiles.length; i++) {
      const p = this.projectiles[i];
      if (p.owner === u.id) { p.x = p.px = K.x; p.y = p.py = K.y; p.z = p.pz = K.z; }
    }
    if (this.effects) for (let i = ne; i < this.effects.length; i++) {
      const e = this.effects[i];
      if (e.type === 'muzzle' && e.owner === u.id) { e.x = K.x; e.y = K.y; e.z = K.z; }
    }
    return r;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
