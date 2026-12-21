/* GENERATED from src/parked.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Parked cars on their springs (Over the top 7.394).

   A town's parked car (town-raise.ts: its body, fixture 'car', and the engine block inside its front) is a box to the
   battle: cover, a thing to go round or over. A man who goes over one puts his weight on it, and a car stands on springs:
   its bonnet goes down where his hands press and comes back up, a little past, when he lets go. Here a parked car that
   is loaded becomes what a car is to the battle, a body on its own springs in the chassis (chassis.ts), the family car of
   the traffic (traffic.ts CLASSES.saloon: its running gear, 1.25 Hz on its springs and damped 0.35, its 1.4 t), with
   its handbrake on (nobody at its controls) and its engine off. Its own boxes are not walls to it (it stands in them:
   chassis-ground.ts CH.contacts passes it by), and other hulls meet its box as before (sim.hulls() does not list it).

   What loads it: the men going over it (flesh-men.ts crossLoad: on each hand and foot on it, the share of his weight
   and of his own speeding up and slowing down that it bears). What it does: its pose moves the solid shape his body
   meets (flesh-men.ts carSolids) and his hands on it ride it down; the page draws it as it stands (gl-world.ts).

   sim.parkedOf(o)        the body of the car whose body object is o (made at its first asking), or null
   PK.moved(v,x,y,z,out)  how far the car's point that stood at (x, y, z) when it was put on its springs has gone (m)
   v.kerbside             the car's body object (v.parked is another file's: a vehicle stood on a park, places.ts)
   v.loads, v.loadTick    what bears on it, [{x, y, z, fx, fy, fz}] (world, N), and the battle's tick it was said at; felt
                          on the step after, and not after that unless said again
   v.rest                 its pose as first seated: x, y, z (its datum, the ground under its middle), q (chassis.ts chq)
   sim.parkedSprung       for the page, each step: the cars off where they were put, [{id, t, d, d0, c}], each its body
                          object's id, the battle's time, what it has moved by since it was seated at this step's end (d:
                          its datum's move dx dy dz, then its turn as a quaternion qx qy qz qw about its datum as it was)
                          and at the step's before (d0), and that datum (c: x y z); null when there are none. A car comes
                          off the list once it is back within PK.rest of where it was put. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype;
  const PK      = S.parkedModel = {
    on: true,
    cls: 'saloon',    // the class a parked car's body is (traffic.ts)
    rest: 0.005,      // m: a car moved less than this from where it was seated is drawn where it was put (sim.parkedSprung):
                      // one let go is put to sleep by the chassis a few millimetres short of where it stood (its sleep
                      // takes it under 4 cm/s for 0.8 s; 2 mm low, measured), and less than a pixel at two metres
    stats: { made: 0, loaded: 0, steps: 0 },
  };
  const CS = () => root.CinderCarShape;

  P.parkedOf = function (           o     )      {
    if (!o) return null;
    if (o._pk) return o._pk;
    const CH = S.chassisModel, C = S.vehicleClasses;
    if (!PK.on || !CH || !CH.on || !C || !C[PK.cls] || !(o.fixture === 'car' && o.carBody) || !(o.hp > 0) || !CS()) return null;
    /* its nose the way its front is (car-shape.ts: the engine's end), its length and width its own */
    const K = CS().of(o), along = o.w >= o.d, yaw = o.yaw || 0, cs = Math.cos(yaw), sn = Math.sin(yaw), f = K.f;
    const qx = (along ? cs : -sn) * f, qy = (along ? sn : cs) * f;
    const v      = { id: 'parked:' + o.id, kerbside: o, vehicleClass: PK.cls, x: o.x, y: o.y, angle: Math.atan2(qy, qx), w: K.L, d: K.W, h: K.H,
      hp: 0, crew: null, loads: [], loadTick: -9, rest: null, had: false, sp: null };
    o._pk = v;
    (this._parked || (this._parked = [])).push(v);
    PK.stats.made++;
    return v;
  };

  /* its pose as it was seated, once the chassis has written it (its first step) */
  function restOf(v     )      {
    if (v.rest) return v.rest;
    if (!v._ch || !(v.z === v.z) || !v.chq) return null;
    v.rest = { x: v.x, y: v.y, z: v.z, q: v.chq.slice() };
    return v.rest;
  }
  /* q a times q b's inverse (x, y, z, w), the turn from b's pose to a's */
  const QR = [0, 0, 0, 1];
  function relQ(a          , b          )           {
    const bx = -b[0], by = -b[1], bz = -b[2], bw = b[3];
    QR[0] = a[3] * bx + a[0] * bw + a[1] * bz - a[2] * by;
    QR[1] = a[3] * by - a[0] * bz + a[1] * bw + a[2] * bx;
    QR[2] = a[3] * bz + a[0] * by - a[1] * bx + a[2] * bw;
    QR[3] = a[3] * bw - a[0] * bx - a[1] * by - a[2] * bz;
    return QR;
  }
  /* (x, y, z) turned by quaternion q, into o */
  function turn(q          , x        , y        , z        , o          )           {
    const qx = q[0], qy = q[1], qz = q[2], qw = q[3];
    const tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
    o[0] = x + qw * tx + (qy * tz - qz * ty); o[1] = y + qw * ty + (qz * tx - qx * tz); o[2] = z + qw * tz + (qx * ty - qy * tx);
    return o;
  }
  const TW = [0, 0, 0];
  /* how far its point that stood at (x, y, z) at rest has gone, into out (zeros where it has no pose yet) */
  PK.moved = function (v     , x        , y        , z        , out          )           {
    const R = v && restOf(v);
    if (!R) { out[0] = out[1] = out[2] = 0; return out; }
    const q = relQ(v.chq, R.q);
    turn(q, x - R.x, y - R.y, z - R.z, TW);
    out[0] = v.x + TW[0] - x; out[1] = v.y + TW[1] - y; out[2] = v.z + TW[2] - z;
    return out;
  };
  /* a plane (nx, ny, nz, d: n.p = d) of its shape at rest, as it is now, into out */
  PK.plane = function (v     , nx        , ny        , nz        , d        , out          )           {
    const R = v && restOf(v);
    if (!R) { out[0] = nx; out[1] = ny; out[2] = nz; out[3] = d; return out; }
    const q = relQ(v.chq, R.q);
    turn(q, nx, ny, nz, TW);
    out[0] = TW[0]; out[1] = TW[1]; out[2] = TW[2];
    out[3] = d - (nx * R.x + ny * R.y + nz * R.z) + (TW[0] * v.x + TW[1] * v.y + TW[2] * v.z);
    return out;
  };
  /* Said by whatever bears on it (flesh-men.ts crossLoad), each step it bears: woken for it, and woken again when it is
     let go, so it comes back up on its own springs. */
  PK.load = function (sim     , v     , list       )       {
    v.loads = list; v.loadTick = sim.tick;
    const b = v._ch;
    if (list.length) { v.had = true; PK.stats.loaded++; }
    if (b && b.asleep && (list.length || v.had)) { b.asleep = false; b.still = 0; }
    if (!list.length) v.had = false;
  };

  const CH = S.chassisModel;
  if (CH && CH.force) CH.force('parked.load', function (sim     , b     , v     )       {
    if (!v.kerbside || !v.loads.length || sim.tick - v.loadTick > 1) return;
    const A = CH.api;
    for (const L of v.loads) A.addAt(b, L.x, L.y, L.z, L.fx, L.fy, L.fz);
  });
  /* What each has moved by, for the page, at the end of every step (the engine's end of step: after the chassis has written
     its pose). A car let go is stepped until it is still, then asleep: its record stays as it was last made (the same
     record, so nothing new is sent), or it comes off the list back where it was put. */
  if (S.onStepEnd) S.onStepEnd('parked', function (         ) {
    const L = this._parked;
    if (!L || !L.length) return;
    let changed = false;
    const list        = [];
    for (const v of L) {
      const o = v.kerbside, b = v._ch, R = b ? restOf(v) : null;
      if (R && !b.asleep) {
        PK.stats.steps++;
        const q = relQ(v.chq, R.q), dx = v.x - R.x, dy = v.y - R.y, dz = v.z - R.z;
        const ang = 2 * Math.acos(Math.min(1, Math.abs(q[3])));
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) + ang * 2.5 < PK.rest) { if (v.sp) changed = true; v.sp = null; }
        else {
          const d = [dx, dy, dz, q[0], q[1], q[2], q[3]];
          v.sp = { id: o.id, t: this.time, d, d0: v.sp ? v.sp.d : d, c: [R.x, R.y, R.z] };
          changed = true;
        }
      }
      if (v.sp) list.push(v.sp);
    }
    const was = this.parkedSprung;
    if (changed || (was ? was.length : 0) !== list.length) this.parkedSprung = list.length ? list : null;
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
