/* GENERATED from src/windage.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Windage — a shooter allows for the wind as well as he can read it.

   Since this edition every round with drag flies through the battle's wind (ballistics.js, flight.ts dragThrough), so a
   crosswind carries it sideways by the lag rule

       D = W (t - d / v0)       W the crosswind (m/s), t the time of flight (s), d the range (m), v0 the muzzle speed (m/s)

   (an M4 at 600 m in a 4.7 m/s crosswind: 1.7 m). A shooter who knows his trade aims off upwind by what he reckons that
   is; one who does not, does not. He reads the wind (what he feels on his face, the grass, the smoke, the flags), the
   share of it across his line, and holds off by

       hold = r D,   r = m + e,   e drawn either side, as wide as (1 - m) x 0.6 (EST)

   his marksmanship m (experience.js skill, 0 to 1): a trained man reads most of it and errs a little either way, a raw one
   barely allows for it and errs more. A vehicle's main gun with a fire computer (every class here but the 1944 ones)
   reads its crosswind sensor and allows for all of it; a 1944 gun and a vehicle's machine guns are laid by their gunner's
   eye like a man's (a mount's gunner as a man of middling skill, 0.5: EST).

   (7.33) He reads it ALONG THE LINE, not only where he lies, weighted toward himself as marksmen are taught, because near
   wind matters most. That weighting is the round's own: a wind w(x) met at x along a range d moves the round at the mark by

       dD = (k / v0) w(x) (d - x) e^(k x) dx         k the drag (per metre), v(x) = v0 e^(-k x) the round's speed there

   (the round leaving x has the rest of the flight to carry what that wind gave it, and it was there for dx / v of it); its
   sum over a steady wind is the lag rule above. So he reads the wind at a few points along the round's path, at the height
   it flies there (its arc included), and weighs each by (d - x) e^(k x). In a steady wind it is the wind he always read.
   Across a valley the round flies forty metres over the floor, in a wind a man lying on the near lip does not feel.

   (7.33) He allows for a HEAD OR TAIL WIND on the drop too, by the same read r. A head wind is more air for the round to
   push through: it slows sooner, flies longer and drops more; a tail wind, less. With wr the share of the wind along the
   line (m/s, + with the round), the drag rule dv/dt = -k |v - w| (v - w) gives u = v - wr = u0 / (1 + a t), a = k u0, so
   the range flown is x(t) = wr t + ln(1 + a t) / k (solved for the flight time T to the range d), and the climb that
   brings the round to a height dz there (its vertical speed dragged by the same share, ballistics.js) is

       vz0 = [dz + g / (2a) (T + a T^2 / 2 - L / a)] a / L,     L = ln(1 + a T)

   He adds r times the difference the wind makes to it. An M4 at 600 m in a 4.7 m/s head wind: a few centimetres, which
   is why the range wind is the one a rifleman may forget.

   (7.33) A ROCKET is held off the other way. Under thrust its fins turn it into the wind and it drifts upwind while it
   burns, then downwind once it is out (flight.ts thrustThrough); a launcher's gunner reckons what that comes to (the
   rocket flown forward by the battle's own rule in the wind he reads, CinderFlight.flight) and holds off by r of it. For
   the RPG-7 it comes to upwind, so he aims downwind, as its gunners are taught.

   Switched off (S.windageModel.on = false), nobody allows for the wind. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  /* along: read along the line (off: at his muzzle, as in 7.32); points: how many places along it; range: allow for a
     head or tail wind on the drop; rocket: hold a rocket off */
  const WA      = S.windageModel = { on: true, spread: 0.6, mount: 0.5, along: true, points: 5, range: true, rocket: true,
    stats: { held: 0, rockets: 0 } };
  const Q = { x: 0, y: 0, z: 0 }, G = 9.81;

  /* How much of the drift he allows for, this shot: 1 is all of it. */
  function readOf(sim     , u     )         {
    if (u.vehicle) {
      const c = sim.vehicleClass ? sim.vehicleClass(u) : null;
      return c && c.era === '1944' ? WA.mount : 1;
    }
    const m = u.mount ? WA.mount : (sim.skill ? sim.skill(u, 'marksmanship') : 0.5);
    return m + (sim.random() - 0.5) * WA.spread * (1 - m);
  }

  /* The wind he reads for this shot (m/s): along the line, each place weighed by what a wind there does to the round at
     the mark, (d - x) e^(k x); at his muzzle with `along` off. tz: his mark's height; T: the flight time; arc: lift the
     places by the round's arc over its line (a dragged round's: not a rocket's, whose motor flattens it). */
  function readWind(sim     , A     , c     , k        , tz        , T        , arc         )                           {
    if (!WA.along) { A.wind(sim, c.ox, c.oy, c.z, sim.time, Q); return { x: Q.x, y: Q.y }; }
    const n = Math.max(1, WA.points | 0), d = c.d, v0 = c.speed;
    let sx = 0, sy = 0, sw = 0;
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, x = f * d, e = DM.exp(k * x), tx = (e - 1) / (k * v0);
      const z = c.z + (tz - c.z) * f + (arc ? 0.5 * G * tx * Math.max(0, T - tx) : 0);
      A.wind(sim, c.ox + (c.tx - c.ox) * f, c.oy + (c.ty - c.oy) * f, z, sim.time, Q);
      const w = (d - x) * e;
      sx += Q.x * w; sy += Q.y * w; sw += w;
    }
    return { x: sx / sw, y: sy / sw };
  }

  /* The climb (m/s) that brings a dragged round to dz (m) over a range d (m) in a range wind wr (m/s, + with the round):
     the drag rule solved along the line (above), the flight time by Newton's method from the still air's. k per metre. */
  function climbFor(k        , v0        , d        , wr        , dz        )         {
    const u0 = v0 - wr, a = k * u0;
    let t = (DM.exp(k * d) - 1) / (k * v0);
    for (let i = 0; i < 4; i++) { const q = 1 + a * t; t -= (wr * t + DM.ln(q) / k - d) / (wr + u0 / q); }
    const L = DM.ln(1 + a * t);
    return (dz + G / (2 * a) * (t + a * t * t / 2 - L / a)) * a / L;
  }

  /* A rocket's drift across its line at the range (m, + to his left), flown by the battle's rule (CinderFlight.flight) in
     a wind along the line `al` and across it `cr` (m/s): its motor turning it into the wind, its drag after. */
  function rocketDrift(m     , c     , vz        , al        , cr        )         {
    const FL = root.CinderFlight;
    if (!FL || !FL.flight) return 0;
    const motor = { to: m.to, burn: m.burn, startAt: m.delay || 0, spent: 0, fin: m.fin, lead: m.delay || 0 };
    let px = 0;
    const end = FL.flight(null, [0, 0, 0], [c.speed, 0, vz], c.spec.drag || 0, motor, 1 / 30, 8,
      (o     ) => { if (o.x >= c.d) { o.stopK = (c.d - px) / ((o.x - px) || 1); return true; } px = o.x; return false; },
      true, { x: al, y: cr, z: 0 });
    return end.x >= c.d - 1e-6 ? end.y : 0;
  }

  const lay0 = P.laySolution;
  P.laySolution = function (           u     , target     , c     )      {
    const r = lay0.call(this, u, target, c);
    const A = root.CinderAir, spec = c.spec;
    if (!WA.on || !A || !A.wind || !this.wind || !(this.wind.x || this.wind.y) || !spec || !spec.drag || !(c.d > 1)) return r;
    const ORD = S.ordnanceModel, motor = c.isRocket && ORD && ORD.motors ? ORD.motors[u.weaponId] : null;
    if (c.isRocket && !(motor && WA.rocket)) return r;
    const k = spec.drag, a = r.angle, ca = DM.cos(a), sa = DM.sin(a);
    const tz = (this.heightAt ? this.heightAt(c.tx, c.ty) || 0 : 0) + (target && target.vehicle ? 1.4 : 1.2);
    const T = (DM.exp(k * c.d) - 1) / (k * c.speed);
    const w = readWind(this, A, c, k, tz, T, !c.isRocket);
    /* the share across his line, to his left (+) or right, and along it, with the round (+) or against it */
    const cross = -w.x * sa + w.y * ca, along = w.x * ca + w.y * sa, read = readOf(this, u);
    if (motor) {
      /* aimed off by the drift he reckons, whichever way it goes: a rocket that drifts upwind is aimed downwind */
      r.angle = a - read * rocketDrift(motor, c, r.vz, along, cross) / c.d;
      WA.stats.rockets++;
      return r;
    }
    /* aimed off upwind: the angle that moves the round's line by the drift he reckons at the range */
    r.angle = a - read * cross * (T - c.d / c.speed) / c.d;
    /* and up for a head wind, down for a tail wind, by what it does to the drop */
    if (WA.range && along) r.vz += read * (climbFor(k, c.speed, c.d, along, tz - c.z) - climbFor(k, c.speed, c.d, 0, tz - c.z));
    WA.stats.held++;
    return r;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
