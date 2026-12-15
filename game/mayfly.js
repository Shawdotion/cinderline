/* GENERATED from src/mayfly.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* mayfly.ts (The mayfly 7.348, piece two): the hover vehicle in the battle.

   thrusters.ts makes a thing fly on rocket thrusters. This is that thing as one of the battle's aircraft: what the men
   hear and call, what its jets do to the ground, the air and a man in their way, what it does when it is told to go
   somewhere, when its tanks run low and when it comes down hard.

   One world, and what of the battle each part is:
     ITS BODY       a loose thing (things.ts) with jets (thrusters.ts): it stands on the ground on its feet, meets walls,
                    sills, hulls and men as any thing does, and lying still it is a steel box a round can break.
     ITS RECORD     a drone of the battle's (drones.ts, kind 'mayfly', flown by this file as the halter is by its own):
                    the men's ears and calls (air-guard.ts), the map's mark, the page's list. Its place, attitude and
                    each thruster's level are written on the record every step, plain numbers, for the page to draw and
                    hear it from (mayfly-fx.ts, mayfly-audio.ts): a battle fought in a worker hands the page its records.
     ITS JETS       The gas a thruster throws down meets the ground and runs out along it as a rotor's wash does: the same
                    wall jet (downwash.ts, Poreh's law, U_m = c / r^1.1 with c from the momentum it brings down, which
                    for a rocket is its thrust), so the dust it lifts is the ground's own (White's flux over Bagnold's
                    threshold, by what the ground there has to give), the smoke field carries it, what stands in its way
                    shelters what is behind, and the wind every reader of the air is given has it in it. Under the nozzle
                    the gas is hot: it scorches the ground, lights what burns, and burns and pushes a man who is in it.
     ITS NOISE      A rocket turns about half a percent of its jet's power into sound: 700 N at 2,270 m/s is 800 kW of
                    jet and 4 kW of noise, 145 dB at a metre. The battle's sound (sound-level.ts) is told once a second,
                    as any report is; a man of the other side hears it as he hears a drone, from much further.
     LOW TANKS      It knows what it has left (the rocket equation on its own mass) and comes down while it still can.
     A HARD LANDING Over a few metres a second onto anything breaks it. Its propellants light on touching each other: what
                    is left aboard burns where it lies, and bursts if there is much of it.

   Tasks (what it is told): hold a place; fly a list of places, each held for a time; land. The laboratory's hover test
   (laboratory.ts) and the run through a house (mayfly-run.ts) are lists made by them. S.mayflyModel.on false: none can
   be made. Figures EST. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const TH = S.thingsModel, TR = S.thrusterModel, DR = S.droneModel, FM = S.droneFlightModel;
  if (!TH || !TR || !DR || !DR.kinds) return;
  const DM = root.CinderDMath || Math, E = root.CinderEngine;
  const sqrt = Math.sqrt, abs = Math.abs;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const G0 = 9.80665;

  const MF      = S.mayflyModel = {
    on: true,
    /* a jet in the air: how fast it widens (its radius a metre along it, m); its gas at the nozzle over the air (K), how
       fast that falls along it (the hot core's law, dT = Te k d_eff / x, d_eff the nozzle's diameter by the root of the
       gas's density against the air's) and the excess a man is burnt above (K); the gas speed he is pushed above (m/s);
       how far under a nozzle the ground is scorched (nozzle radii); a man's area in it (m^2); how readily the ground
       under the nozzle lights (0 to 1) */
    jet: { spread: 0.12, Te: 1400, k: 5, dens: 0.41, burnAt: 60, pushAt: 8, scorch: 30, manArea: 0.5, light: 0.5, reach: 6 },
    /* the share of a jet's power that is sound, how often the battle is told (s), how far a man hears it at full thrust (m) */
    sound: { eff: 0.005, every: 1, hear: 2500 },
    /* its flame as a light: the share of a jet's power that is light, and the lumens a watt of that (EST: a clean flame
       is a poor lamp; 6,000 cd under the 950 N engine, a strong work lamp's) */
    lum: { share: 0.0005, lmW: 200, reach: 60 },
    /* coming down: its speed over the last metre (m/s), feet down for this long before the valves shut (s) */
    land: { v: 0.6, slow: 1.5, down: 0.25 },
    /* tanks: the seconds of hover it keeps in hand, and comes down when it has only that */
    reserve: 7,
    /* a hard landing: the speed it breaks at (m/s); what is left aboard burns (and bursts, by the kilogram) */
    crash: { v: 5, burst: 0.02, fire: true },
    /* other vehicles: it keeps this far from the next one's skin (m), pushed off at this rate (1/s) */
    apart: { gap: 0.7, k: 1.6, reach: 6 },
    stats: { made: 0, flights: 0, landed: 0, low: 0, crashed: 0, burnt: 0, pushed: 0, scorched: 0, lit: 0, washes: 0, heard: 0, orders: 0 },
  };
  /* The candela of its flames now, from its record (the page has only that): I = share (F v_e / 2) lm/W / 4 pi. */
  function candela(d     )         {
    if (!d || d.dead || !(d.thrust > 1)) return 0;
    const D0 = TR.sized(d.design || 'ring', d.scale || 1);
    if (!D0) return 0;
    return MF.lum.share * 0.5 * d.thrust * (D0.main >= 0 ? D0.isp[D0.main] : 225) * G0 * MF.lum.lmW / (4 * Math.PI);
  }

  /* ---- the kind, as a drone of the battle's -------------------------------------------------------------------------- */

  DR.kinds.mayfly = {
    label: 'Mayfly hover vehicle', short: 'MAYFLY', own: true, speed: 4, alt: [3, 3], stay: [36000, 36000],
    hear: MF.sound.hear, noise: 145, see: 0, spot: [0, 0, 0], jam: 0, hit: {}, engage: 0, size: 0.9,
    /* how far a man hears it now: by the square root of the noise it is making (its power falls as the square of the
       distance), none with its valves shut */
    range: (d     ) => d.heard || 0,
  };
  if (DR.shootRange) DR.shootRange.mayfly = 0;
  if (FM && FM.FLY) FM.FLY.mayfly = { acc: 3, yaw: 3, tilt: 0.45, cruise: 0.5, climb: 3,
    cam: { fov: 1.0, gimbal: false, slew: 0, look: (sim     , d     ) => ({ x: d.x + DM.cos(d.heading || 0) * 12, y: d.y + DM.sin(d.heading || 0) * 12 }) } };

  /* the body of a record (the battle's side only: the page has the record alone) */
  const BODY = new WeakMap          ();
  S.mayflyBody = (d     ) => (d ? BODY.get(d) || null : null);
  const ground = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map ? sim.map.w : 1e9), clamp(y, 0, sim.map ? sim.map.h : 1e9)) : 0);

  /* ---- made, armed, told ---------------------------------------------------------------------------------------------- */

  /* A Mayfly put into the battle, standing on the ground (or whatever is under it) at a place, its tanks full.
     at: { x, y, yaw?, z? (its centre's height, to make it in the air) }; opts: { design ('ring'), scale (1), prop (kg) }. */
  P.mayflyAdd = function (           team        , at     , opts      )      {
    if (!MF.on || !TR.on || !this.drones || !this.thrustersAdd || !at) return null;
    const o = opts || {}, D0 = TR.sized(o.design || 'ring', o.scale || 1);
    if (!D0) return null;
    const t = this.thrustersAdd(D0, at, { prop: o.prop, seed: o.seed });
    if (!t) return null;
    const d = this.launchDrone(team ? 1 : 0, 'mayfly');
    d.home = { x: t.px, y: t.py }; d.state = 'STAND'; d.quiet = true; d.heard = 0; d.loud = 0; d.thermal = false; d.fiber = false;
    d.watch = null; d.speed = 0; d.alt = 0;
    /* what the page draws and hears it from */
    d.design = D0.base; d.scale = D0.scale; d.thing = t.id;
    d.q = [t.qw, t.qx, t.qy, t.qz]; d.lev = new Array(D0.n).fill(0); d.bits = new Array(D0.n).fill(0); d.nsub = 1;
    d.vx = 0; d.vy = 0; d.vz = 0; d.pitch = 0; d.roll = 0;
    d.armed = false; d.prop = 1; d.pT = TR.feed.reg; d.pB = TR.feed.bottle; d.thrust = 0; d.agl = 0; d.task = null; d.note = '';
    d.dead = false; d.onGround = true; d.L1 = 0; d.pM = TR.feed.reg; d.mass = Math.round(t.m * 10) / 10; d.run = '';
    /* what its instruments have, for the page to draw (mayfly-run.ts): the ring's clearances round from its nose (m; -1
       nothing in reach), and the opening its eye has fixed: its middle x, y, z in the world, the way through it nx, ny,
       its width and height, 1 with a sill, and how many looks have agreed (0: no fix) */
    d.ring = []; d.fix = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    this.drones.mayflies = (this.drones.mayflies || 0) + 1;
    if (this.drones.mayfliesLit == null) this.drones.mayfliesLit = 0;
    t.fly = {
      d, serial: this.drones.mayflies, task: null, i: 0, holdT: 0, downT: 0, air: false, sp: 0, low: false,
      soundAt: 0, jetAt: 0, scorchAt: 0, wash: null       ,
      /* its instruments (mayfly-run.ts): when each next reads, the floor under it, the ring's clearances and the speed
         they add, whether anything stands near enough to be worth a ray; and its part in a run through a house */
      sense: { at: -1, floor: NaN, seed: 0, ring: null       , ringAt: -1, kx: 0, ky: 0, eyeAt: -1, near: false, nearAt: -1 },
      run: null       ,
    };
    BODY.set(d, t);
    mirror(this, d, t);
    MF.stats.made++;
    return d;
  };
  /* Taken out of the battle: its body and its record. */
  P.mayflyRemove = function (           d     )       {
    const t = BODY.get(d);
    if (t) { if (t.jets) this.thrustersCut(t); this.thingRemove(t); BODY.delete(d); }
    d.state = 'GONE';
  };
  /* Every Mayfly of the battle: [record, body] pairs. */
  P.mayflies = function (         )        {
    const out        = [], D = this.drones;
    if (!D || !D.mayflies) return out;
    for (const d of D.list) { if (d.kind !== 'mayfly') continue; const t = BODY.get(d); if (t) out.push([d, t]); }
    return out;
  };

  /* Told what to do. task:
       { kind: 'hold', x, y, z, heading?, v? }          go there and stay (z: its centre's height in the world)
       { kind: 'route', pts: [{ x, y, z, heading?, v?, hold? (s), tol? (m) }...], then: 'hold' | 'land' }
       { kind: 'land' }                                 down where it is, valves shut when its feet are on something
       { kind: 'cut' }                                  valves shut now
     It is armed if it has to fly. */
  P.mayflyTask = function (           d     , task     )          {
    const t = BODY.get(d);
    if (!t || !t.jets || d.dead || !task) return false;
    const F = t.fly, J = t.jets;
    if (task.kind === 'cut') { this.thrustersCut(t); F.task = null; d.task = null; d.note = 'Valves shut'; return true; }
    if (task.kind !== 'land' && !(J.prop > 0)) { d.note = 'Tanks empty'; return false; }
    F.task = task; F.i = 0; F.holdT = 0; F.downT = 0; d.task = task.kind;
    if (!J.armed) {
      if (task.kind === 'land') { F.task = null; d.task = null; return true; }
      /* lit: from where it stands, its nose as it is */
      this.thrustersArm(t);
      d.note = '';
      J.gx = J.nx = t.px; J.gy = J.ny = t.py; J.gz = t.pz; J.iz = 0; J.tix = J.tiy = J.tiz = 0;
      MF.stats.flights++;
      if (E) E.emit(this, 'mayfly.lit', { drone: d.id, x: t.px, y: t.py });
    }
    d.state = task.kind === 'land' ? 'LAND' : 'FLY';
    return true;
  };

  /* ---- each step: its task, its tanks, a hard landing ---------------------------------------------------------------- */

  function taskStep(sim     , d     , t     , dt        )       {
    const F = t.fly, J = t.jets, C = J.D.ctl;
    let task = F.task;
    /* tanks low: down, whatever it was doing (its own judgement: the rocket equation on what it weighs) */
    if (J.armed && !F.low && task && task.kind !== 'land') {
      const D0 = J.D, left = D0.main >= 0 ? D0.isp[D0.main] * G0 / TH.g * Math.log(t.m / J.dry) : 0;
      const need = MF.reserve + Math.max(0, J.agl) / 1.2;
      if (left < need) {
        F.low = true; MF.stats.low++;
        d.note = 'Tanks low: coming down';
        if (E) E.emit(sim, 'mayfly.low', { drone: d.id, left });
        task = F.task = { kind: 'land', why: 'low' }; d.task = 'land'; d.state = 'LAND';
      }
    }
    if (!task || !J.armed) return;
    if (task.kind === 'hold') {
      sim.thrustersGoal(t, task.x, task.y, task.z, task.heading, task.v != null ? task.v : C.vmax);
    } else if (task.kind === 'route') {
      const p = task.pts[F.i];
      if (!p) { finish(sim, d, t, task); return; }
      sim.thrustersGoal(t, p.x, p.y, p.z, p.heading, p.v != null ? p.v : C.vmax);
      if (p.vz != null) { J.vup = p.vz; J.vdn = p.vz; } else { J.vup = C.vup; J.vdn = C.vdn; }
      const ex = p.x - J.nx, ey = p.y - J.ny, ez = p.z - J.nz, tol = p.tol != null ? p.tol : 0.15;
      const there = ex * ex + ey * ey + ez * ez < tol * tol && (p.pass || J.nvx * J.nvx + J.nvy * J.nvy + J.nvz * J.nvz < 0.09);
      if (there) { F.holdT += dt; if (F.holdT >= (p.hold || 0)) { F.i++; F.holdT = 0; if (p.say) d.note = p.say; } }
      else if (!p.pass) F.holdT = 0;
    } else if (task.kind === 'land') {
      /* down where it is: at its rate while it is high, slowly over the last of it, onto whatever is under it */
      const L = MF.land;
      J.gx = task.x != null ? task.x : J.gx; J.gy = task.y != null ? task.y : J.gy;
      J.vdn = J.agl > L.slow ? C.vdn : L.v;
      J.gz = t.pz - Math.max(0.3, J.agl) - 0.25;
      if (t.nc >= 3 || (t.nc >= 1 && J.agl < 0.03)) F.downT += dt; else F.downT = 0;
      if (F.downT >= L.down) {
        sim.thrustersCut(t);
        J.vdn = C.vdn; F.task = null; d.task = null; d.state = 'STAND'; d.note = task.why === 'low' ? 'Down: tanks low' : 'Down';
        MF.stats.landed++;
        if (E) E.emit(sim, 'mayfly.down', { drone: d.id, x: t.px, y: t.py, prop: J.prop });
      }
    }
  }
  function finish(sim     , d     , t     , task     )       {
    const F = t.fly, J = t.jets;
    if (task.then === 'land') { F.task = { kind: 'land' }; d.task = 'land'; d.state = 'LAND'; F.downT = 0; }
    else { F.task = { kind: 'hold', x: J.gx, y: J.gy, z: J.gz }; d.task = 'hold'; }
    if (E) E.emit(sim, 'mayfly.done', { drone: d.id, task: task.name || task.kind });
  }

  /* Broken: by a hard landing (its speed as it met what it met), or by the battle (its box, lying). What is left in its
     tanks lights: a fire where it lies, and a burst if there is much. */
  function wreck(sim     , d     , t     , why        )       {
    const J = t.jets, F = t.fly;
    if (d.dead) return;
    d.dead = true; d.state = 'DEAD'; d.quiet = true; d.heard = 0; d.task = null; F.task = null;
    d.note = why;
    if (J) { sim.thrustersCut(t); for (let k = 0; k < J.n; k++) sim.thrustersFail(t, k, 'shut'); }
    if (!t.broken) { t.broken = true; t.label = 'Broken ' + String(t.label || 'mayfly').toLowerCase(); }
    MF.stats.crashed++;
    const prop = J ? J.prop : 0;
    if (E) E.emit(sim, 'mayfly.wreck', { drone: d.id, x: t.px, y: t.py, why, prop });
    if (sim.log) sim.log('LAB', 'A Mayfly is down: ' + why + (prop > 0.5 ? ', ' + prop.toFixed(1) + ' kg of propellant aboard.' : '.'));
    if (prop > 0.2 && MF.crash.fire) {
      if (J) J.prop = 0;
      if (sim.startFire) sim.startFire(t.px, t.py, null, 'mayfly');
      if (sim.blast && prop > 1) sim.blast({ x: t.px, y: t.py, z: t.pz, blastScale: clamp(MF.crash.burst * prop, 0.15, 0.6), fragments: 0, owner: null, team: d.team, kind: 'grenade', supportKind: 'accident' });
    }
  }

  /* ---- its record, for the page ---------------------------------------------------------------------------------------- */

  function mirror(sim     , d     , t     )       {
    const J = t.jets, R = t.R;
    d.x = t.px; d.y = t.py; d.z = t.pz; d.vx = t.vx; d.vy = t.vy; d.vz = t.vz;
    d.heading = DM.atan2(R[3], R[0]); d.speed = sqrt(t.vx * t.vx + t.vy * t.vy);
    d.pitch = -DM.atan2(R[6], sqrt(R[0] * R[0] + R[3] * R[3])); d.roll = DM.atan2(R[7], R[8]);
    const q = d.q; q[0] = t.qw; q[1] = t.qx; q[2] = t.qy; q[3] = t.qz;
    if (!J) return;
    const lev = d.lev, bits = d.bits;
    let any = false;
    /* each thruster's chamber over the step (to a sixteenth: the record is compared whole each step), and its valve's
       history a substep a bit */
    for (let k = 0; k < J.n; k++) { const v = Math.round(J.out[k] * J.feed * 16) / 16; lev[k] = v; bits[k] = J.bitsOut[k]; if (v > 0) any = true; }
    d.nsub = J.nsub; d.armed = J.armed; d.prop = Math.round(J.prop / J.D.prop * 1000) / 1000;
    d.pT = Math.round(J.pTank / 1e4) * 1e4; d.pB = Math.round(J.pBottle / 1e5) * 1e5; d.pM = Math.round(J.pMan / 1e4) * 1e4;
    d.thrust = Math.round(J.thrust); d.agl = Math.round(J.agl * 100) / 100; d.mass = Math.round(t.m * 10) / 10;
    d.onGround = t.nc >= 2;
    /* what a man hears of it: by the root of its thrust against its hover's */
    const full = J.D.dry * TH.g;
    d.loud = any ? clamp(sqrt(J.thrust / full), 0, 1.6) : 0;
    d.quiet = !any; d.heard = MF.sound.hear * d.loud * sqrt(J.D.scale * J.D.scale * J.D.scale);
    if (t.asleep && !t.aloft && d.state === 'FLY') d.state = 'STAND';
  }

  /* ---- its jets on the world -------------------------------------------------------------------------------------------

     Each thruster's gas leaves along -d (its push's way turned round) from its nozzle, as fast as its specific impulse
     says (v_e = Isp g0, 2.2 km/s), and what it carries is its thrust: the momentum a second. In the air it widens (its
     radius b = b_e + spread x at x along it) and slows as it takes air in, keeping that momentum: over its width its
     speed is u = sqrt(F / (rho pi b^2)). A metre under a 700 N jet that is 80 m/s over a hand's breadth; four metres
     under, 16 m/s over a metre. */
  const JW = { x: 0, y: 0, z: 0, ex: 0, ey: 0, ez: 0, F: 0, b: 0 };
  function jetOf(t     , J     , k        )          {
    const D0 = J.D, R = t.R, j = 3 * k, f = D0.F[k] * J.out[k] * J.feed;
    if (!(f > 0.5)) return false;
    const rx = D0.r[j], ry = D0.r[j + 1], rz = D0.r[j + 2], dx = -D0.d[j], dy = -D0.d[j + 1], dz = -D0.d[j + 2];
    JW.x = t.px + R[0] * rx + R[1] * ry + R[2] * rz; JW.y = t.py + R[3] * rx + R[4] * ry + R[5] * rz; JW.z = t.pz + R[6] * rx + R[7] * ry + R[8] * rz;
    JW.ex = R[0] * dx + R[1] * dy + R[2] * dz; JW.ey = R[3] * dx + R[4] * dy + R[5] * dz; JW.ez = R[6] * dx + R[7] * dy + R[8] * dz;
    JW.F = f; JW.b = D0.exit[k];
    return true;
  }
  const speedAt = (F        , b        ) => sqrt(F / (TH.rho * Math.PI * b * b));

  /* What it brings down on the ground, as one wash (downwash.ts): the momentum of every jet that points down, where the
     strongest of them meets the ground, as wide as it is there. Kept on the body for the wash list to take. */
  function washOf(sim     , t     )       {
    const J = t.jets, F = t.fly, DW = root.CinderDownwash;
    F.wash = null;
    if (!DW || !DW.jetWash || !J) return;
    let M = 0, best = 0, bx = 0, by = 0, bH = 0, bb = 0;
    for (let k = 0; k < J.n; k++) {
      if (!jetOf(t, J, k) || !(JW.ez < -0.3)) continue;
      const down = JW.F * -JW.ez;
      M += down;
      if (down > best) {
        const g = J.floor > J.ground ? J.floor : J.ground, H = Math.max(0.05, JW.z - g), s = H / -JW.ez;
        best = down; bx = JW.x + JW.ex * s; by = JW.y + JW.ey * s; bH = H; bb = JW.b + MF.jet.spread * s;
      }
    }
    if (!(M > 1)) return;
    /* how much of it reaches the ground as a jet: all of it from low; from where it would have slowed to 5 m/s, none */
    const far = sqrt(M / (TH.rho * Math.PI * 25)) / MF.jet.spread, share = clamp((far - bH) / (0.5 * far), 0, 1);
    if (!(share > 0)) return;
    F.wash = DW.jetWash('mf' + F.serial, bx, by, bH, bb, M * share, speedAt(M, bb), TH.rho);
    if (F.wash) MF.stats.washes++;
  }
  /* The hot gas under and beside it: the ground scorched and lit, a man in a jet burnt and pushed. A few times a second. */
  const MEN           = [];
  function jetsOn(sim     , d     , t     , dt        )       {
    const J = t.jets, Q = MF.jet, F = t.fly;
    for (let k = 0; k < J.n; k++) {
      if (!jetOf(t, J, k)) continue;
      const f = JW.F, x0 = JW.x, y0 = JW.y, z0 = JW.z, ex = JW.ex, ey = JW.ey, ez = JW.ez, b0 = JW.b;
      /* how far along it the gas is still fast enough to matter */
      const reach = Math.min(Q.reach * sqrt(J.D.scale) + 2, (sqrt(f / (TH.rho * Math.PI * Q.pushAt * Q.pushAt)) - b0) / Q.spread);
      if (!(reach > 0.2)) continue;
      /* the ground under a jet that points down */
      if (ez < -0.5) {
        const g = J.floor > J.ground ? J.floor : J.ground, s = (z0 - g) / -ez;
        if (s < Q.scorch * b0 * 4 && sim.time >= F.scorchAt) {
          const gx = x0 + ex * s, gy = y0 + ey * s, bs = b0 + Q.spread * s;
          F.scorchAt = sim.time + 0.5;
          if (S.addScorch && !(J.floor > J.ground)) { S.addScorch(sim, gx, gy, Math.max(0.25, bs * 2.2)); MF.stats.scorched++; }
          /* (what burns within the flame's own width where it meets the ground, a hand more: not the battle's 3.2 m of a
             shell's burst) */
          if (sim.ignite && s < Q.scorch * b0) { if (sim.ignite(gx, gy, Q.light * clamp(1 - s / (Q.scorch * b0), 0, 1), 'mayfly', null, bs + 0.1)) MF.stats.lit++; }
        }
      }
      /* the men in it */
      const mx = x0 + ex * reach * 0.5, my = y0 + ey * reach * 0.5, r = reach * 0.5 + 1;
      const ids = sim.menNear ? sim.menNear(mx, my, r, MEN) : null;
      if (!ids || !ids.length) continue;
      for (let q = 0; q < ids.length; q++) {
        const u = sim.units[ids[q]];
        if (!u || !u.alive || u.vehicle || u.mounted || u.boarded) continue;
        /* his body as a line from his feet to his head: the nearest point of the jet's axis to its middle */
        const gz = ground(sim, u.x, u.y), hh = u.posture === 'prone' ? 0.3 : u.posture === 'crouch' ? 1.0 : 1.7;
        const px = u.x - x0, py = u.y - y0, pz = gz + hh * 0.55 - z0;
        const s = px * ex + py * ey + pz * ez;
        if (s < 0.05 || s > reach) continue;
        const ox = px - ex * s, oy = py - ey * s, oz = pz - ez * s, off = sqrt(ox * ox + oy * oy + oz * oz), bs = b0 + Q.spread * s;
        /* (his body stands across it: half his height counts where the jet runs level, his breadth where it comes down) */
        const half = abs(ez) > 0.7 ? 0.25 : hh * 0.5;
        if (off > bs + half) continue;
        const uj = speedAt(f, bs), cover = clamp((bs + half - off) / (2 * bs), 0, 1);
        if (uj > Q.pushAt && sim.manForce) {
          /* the push: the share of the jet's momentum his body stops (never more than the jet has: its thrust) */
          const push = f * cover * Math.min(1, Q.manArea / (Math.PI * bs * bs)), hl = sqrt(ex * ex + ey * ey);
          if (hl > 0.05 && push > 2) { sim.manForce(u, { x: push * ex, y: push * ey }, 'a rocket jet'); MF.stats.pushed++; }
        }
        /* the heat: the gas's excess over the air where he is, and a burn that deepens by the second he stays in it */
        const hot = Q.Te * Math.min(1, Q.k * 2 * b0 * Q.dens / s);
        if (hot > Q.burnAt && sim.addBurn) {
          const sev = clamp((hot - Q.burnAt) / 400, 0, 1.2) * cover * dt;
          if (sev > 0) {
            sim.addBurn(u, abs(ez) < 0.7 && z0 + ez * s - gz < 0.9 ? 'legs' : 'chest', sev, null);
            if (sim.startle) sim.startle(u, { x: x0, y: y0 }, 'burn');
            MF.stats.burnt++;
          }
        }
      }
    }
  }
  /* The battle told of its noise, once a second: the level a metre from it, L = 10 log10(eff F v_e / 2 / 1e-12) - 11. */
  function soundOf(sim     , d     , t     )       {
    const J = t.jets, D0 = J.D;
    let W = 0;
    for (let k = 0; k < J.n; k++) { const f = D0.F[k] * J.out[k] * J.feed; if (f > 0.5) W += 0.5 * f * D0.isp[k] * G0; }
    if (!(W > 1)) return;
    const L1 = 10 * DM.log10(MF.sound.eff * W / 1e-12) - 11;
    d.L1 = Math.round(L1);
    if (sim.soundEvent) { sim.soundEvent('jet', t.px, t.py, { L1, indoor: sim.indoors ? !!sim.indoors({ x: t.px, y: t.py }) : false, by: null }); MF.stats.heard++; }
  }

  /* Each other's room: it knows how far the others near it are and which way (they call to each other: a ranging radio,
     as swarms carry), and gives way from the nearest as a speed added to what it was going to do. */
  function apart(sim     , L       )       {
    const A = MF.apart;
    for (let i = 0; i < L.length; i++) {
      const t = L[i][1], J = t.jets;
      if (!J || !J.armed) continue;
      let px = 0, py = 0, pz = 0;
      for (let k = 0; k < L.length; k++) {
        if (k === i) continue;
        const u = L[k][1];
        const dx = t.px - u.px, dy = t.py - u.py, dz = t.pz - u.pz;
        if (abs(dx) > A.reach || abs(dy) > A.reach || abs(dz) > A.reach) continue;
        const dd = sqrt(dx * dx + dy * dy + dz * dz), gap = dd - t.rad - u.rad;
        if (gap >= A.gap || dd < 1e-6) continue;
        /* (one standing on the ground gives no way: the one in the air goes round it) */
        const w = A.k * (A.gap - gap) / dd * (u.jets && u.jets.armed ? 1 : 2);
        px += dx * w; py += dy * w; pz += dz * w * 0.5;
      }
      J.gvx = px; J.gvy = py; J.gvz = pz;
    }
  }

  /* ---- on the step ------------------------------------------------------------------------------------------------------ */

  function step(sim     , dt        )       {
    const L = sim.mayflies();
    if (!L.length) return;
    let lit = 0;
    for (let i = 0; i < L.length; i++) {
      const d = L[i][0], t = L[i][1], J = t.jets, F = t.fly;
      if (d.state === 'RTB') { d.state = 'LAND'; if (J && J.armed) { F.task = { kind: 'land' }; d.task = 'land'; } }
      if (!d.dead) {
        /* broken by the battle where it lay, or by what it met: its speed the step before against anything but a landing */
        if (t.broken) wreck(sim, d, t, 'broken');
        else if (F.air && t.nc >= 1 && F.sp > MF.crash.v) wreck(sim, d, t, 'struck at ' + F.sp.toFixed(1) + ' m/s');
        else if (J && J.armed && !(J.prop > 0) && d.note !== 'Tanks empty') { d.note = 'Tanks empty'; if (E) E.emit(sim, 'mayfly.dry', { drone: d.id, agl: J.agl }); }
      }
      F.air = t.nc < 1; F.sp = sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz);
      if (!d.dead && J) {
        taskStep(sim, d, t, dt);
        if (J.thrust > 0 || J.armed) {
          washOf(sim, t);
          if (sim.time >= F.jetAt) { F.jetAt = sim.time + 0.25; jetsOn(sim, d, t, 0.25); }
          if (sim.time >= F.soundAt) { F.soundAt = sim.time + MF.sound.every; soundOf(sim, d, t); }
        } else F.wash = null;
      } else if (F) F.wash = null;
      mirror(sim, d, t);
      if (d.thrust > 1 && !d.dead) lit++;
    }
    sim.drones.mayfliesLit = lit;
    /* (always: with one alone it clears what the step before left, which its instruments add to after) */
    apart(sim, L);
  }
  S.mayflyStep = step;

  /* Its flame is a light the men see by (power.ts luxAt: the sky, the lamps, flares, fires, torches): each lit one's
     candela over the square of how far it is. Not blocked by walls, as a fire's is not: it lights the dust it raises. */
  const luxBefore = P.luxAt, localBefore = P.hasLocalLight;
  if (luxBefore) P.luxAt = function (           p     , skipFlares     )         {
    let E = luxBefore.call(this, p, skipFlares);
    const D = this.drones;
    if (!D || !D.mayfliesLit) return E;
    const far2 = MF.lum.reach * MF.lum.reach;
    for (const d of D.list) {
      if (d.kind !== 'mayfly' || !(d.thrust > 1)) continue;
      const dx = p.x - d.x, dy = p.y - d.y, h = d.agl > 1 ? d.agl - 1 : 0, d2 = dx * dx + dy * dy + h * h + 1;
      if (d2 > far2) continue;
      E += candela(d) / d2;
    }
    return E;
  };
  if (localBefore) P.hasLocalLight = function (         )          { return localBefore.call(this) || !!(this.drones && this.drones.mayfliesLit); };

  /* ---- by hand ------------------------------------------------------------------------------------------------------------

     The page's buttons and the sandbox's tools come in here, with plain numbers and words, so a battle fought on
     another thread takes them as it takes an order (ghost-relay.ts GH.orders). id: the record's. op:
       'task'    arg: a task (mayflyTask)
       'lift'    arg: { h }                 up to h over what is under it, and hold there
       'go'      arg: { x, y, h? }          there at the height it has (or h over the ground there), and hold
       'land' | 'cut'
       'fail'    arg: { k, how }            a thruster's valve stuck 'shut' or 'open', or null: mended
       'shove'   arg: { x, y, z }           a blow on its middle (N s): a hand's, a test's
       'fill'                               its tanks and bottle filled where it stands, valves shut
       'remove' */
  P.mayflyOrder = function (           id     , op        , arg      )      {
    const D = this.drones;
    if (!D || !D.mayflies) return false;
    let d      = null;
    for (const q of D.list) if (q.kind === 'mayfly' && q.id === id) { d = q; break; }
    const t = d ? BODY.get(d) : null;
    if (!d || !t) return false;                       // (the copy of a battle fought elsewhere has no body: the order goes on)
    const J = t.jets, a = arg || {};
    MF.stats.orders++;
    if (op === 'task') return this.mayflyTask(d, a);
    if (op === 'land' || op === 'cut') return this.mayflyTask(d, { kind: op });
    if (op === 'lift') {
      const base = t.pz - Math.max(0, J.agl);
      return this.mayflyTask(d, { kind: 'hold', x: J.armed ? J.gx : t.px, y: J.armed ? J.gy : t.py, z: base + clamp(+a.h || 3, 0.4, 60), heading: d.heading });
    }
    if (op === 'go') {
      if (!Number.isFinite(+a.x) || !Number.isFinite(+a.y)) return false;
      const z = a.h != null ? ground(this, +a.x, +a.y) + J.D.cgz + clamp(+a.h, 0.4, 60) : J.armed ? J.gz : t.pz + 2.5;
      return this.mayflyTask(d, { kind: 'hold', x: +a.x, y: +a.y, z, heading: a.heading != null ? +a.heading : DM.atan2(+a.y - t.py, +a.x - t.px) });
    }
    if (op === 'fail') { if (!(a.k >= 0 && a.k < J.n)) return false; this.thrustersFail(t, a.k | 0, a.how === 'open' ? 'open' : a.how === 'shut' ? 'shut' : null); return true; }
    if (op === 'shove') {
      const k = 1 / t.m;
      t.vx += clamp(+a.x || 0, -400, 400) * k; t.vy += clamp(+a.y || 0, -400, 400) * k; t.vz += clamp(+a.z || 0, -400, 400) * k;
      if (this.thingWake) this.thingWake(t);
      return true;
    }
    if (op === 'fill') {
      if (J.armed || d.dead) return false;
      this.thrustersFit(t, J.D, { seed: J.seed });
      t.fly.low = false; d.note = 'Tanks filled';
      mirror(this, d, t);
      return true;
    }
    if (op === 'remove') { this.mayflyRemove(d); return true; }
    return false;
  };

  /* In the sandbox (sandbox.ts): a Mayfly where the tool is put, five or ten in a row across the way it faces. Told to
     advance, it lifts to three metres when the experiment runs and holds there; told to hold or as a static figure, it
     stands where it was put until it is given an order. */
  const SIZES      = { 'mayfly': ['ring', 1], 'mayfly:small': ['ring', 0.5], 'mayfly:large': ['ring', 1.6], 'mayfly:poster': ['poster', 1] };
  if (Array.isArray(S.sandboxKinds) && P.sandboxApply) {
    for (const k in SIZES) S.sandboxKinds.push(k);
    const applyBefore = P.sandboxApply;
    P.sandboxApply = function (           input     , record = true)      {
      const kind = input && input.kind, sz = typeof kind === 'string' ? SIZES[kind] : null;
      if (!sz) return applyBefore.call(this, input, record);
      if (this.mode !== 'sandbox') return 'Open Sandbox mode first.';
      const a = { weaponId: null, kind, x: Number(input.x), y: Number(input.y), team: Number(input.team) || 0, count: Number(input.count) || 1,
        stance: input.stance || 'auto', behavior: input.behavior || 'advance', rotation: Number(input.rotation) || 0 };
      if (![a.x, a.y, a.rotation].every(Number.isFinite) || ![1, 5, 10].includes(a.count) || a.x < 3 || a.y < 3 || a.x > this.map.w - 3 || a.y > this.map.h - 3) return 'Invalid placement or outside map.';
      if (!MF.on || !TR.on || !this.mayflyAdd) return 'Thrusters are off in this battle.';
      if ((this.drones.mayflies || 0) + a.count > 400) return 'Limit: 400 Mayflies.';
      const yaw = a.rotation * Math.PI / 180, gap = 1.9 * sz[1];
      for (let i = 0; i < a.count; i++) {
        const o = (i - (a.count - 1) / 2) * gap, x = a.x - DM.sin(yaw) * o, y = a.y + DM.cos(yaw) * o;
        const d = this.mayflyAdd(a.team, { x, y, yaw }, { design: sz[0], scale: sz[1] });
        if (!d) return 'No room for it there.';
        if (a.behavior === 'advance') this.mayflyOrder(d.id, 'lift', { h: 3 * Math.max(0.6, sz[1]) });
      }
      this.editorSerial++;
      if (record) this.sandboxActions.push(a);
      return null;
    };
  }

  /* its washes, for the battle's wash list */
  const DWN = root.CinderDownwash;
  if (DWN && DWN.WASH && DWN.WASH.others) DWN.WASH.others.push({
    when: (sim     ) => !!(sim.drones && sim.drones.mayflies),
    add(sim     , list       ) {
      const D = sim.drones;
      if (!D || !D.mayflies) return;
      for (const d of D.list) { if (d.kind !== 'mayfly') continue; const t = BODY.get(d); if (t && t.fly && t.fly.wash) list.push(t.fly.wash); }
    },
  });

  if (E) E.system({
    name: 'mayfly',
    reads: ['things', 'drones', 'ground', 'units'], writes: ['drones', 'things', 'units', 'air.wash', 'fires', 'sound'],
    phase: 'end', after: ['things'],
    when: (sim     ) => MF.on === true && !!(sim.drones && sim.drones.mayflies),
    run(sim     , dt        ) { step(sim, dt); },
  });

  if (Array.isArray(S.battleShape)) S.battleShape.push('mayflyRun');
  /* Its flame among the scene's lights, for whoever draws the battle (beeps.ts alarmLamps): each lit vehicle's candela at
     its nozzle, flickering a little with its valves (by the battle's clock, so two pictures of one moment agree). */
  const BEEP = S.beepModel;
  if (BEEP && BEEP.lights) BEEP.lights.push((sim     , now        , out       ) => {
    const Dr = sim.drones;
    if (!MF.on || !Dr || !Dr.mayflies) return;
    for (const d of Dr.list) {
      if (d.kind !== 'mayfly' || d.dead || !(d.thrust > 1)) continue;
      const cd = candela(d);
      if (!(cd > 0)) continue;
      const fl = DM.sin(now * 173.1 + d.x * 7.3) * 43758.5453, f = fl - Math.floor(fl);
      out.push({ x: d.x, y: d.y, z: d.z - 0.28 * (d.scale || 1), cd: cd * (0.85 + 0.3 * f), rgb: [1, 0.74, 0.46], size: 0, kind: 'jet' });
    }
  });
  root.CinderMayfly = { model: MF, body: S.mayflyBody, jetOf, JW, speedAt, candela };
  if (typeof module !== 'undefined') module.exports = root.CinderMayfly;
})(typeof globalThis !== 'undefined' ? globalThis : this);
