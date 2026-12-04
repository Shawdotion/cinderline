/* GENERATED from src/ride.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ride.ts (The open road, piece 4: the ride) — one click to the road: the motorway's window with no war on it, the player's
   own machine in the middle lane where the carriageway comes into the window, the rider's eye, his hands on the bars; the
   setup's time of day, weather and traffic as they are.

     THE ROAD       settings.ride (the class to ride: a sportbike, a trail bike, a saloon) lays the 2 km window on the
                    motorway as WHERE's motorway does. Once it is laid the armies are taken off it, their men, squads and
                    vehicles (a ride is a road, not a fight), and no side wins or loses it (resolveObjectives stands aside).
     THE MACHINE    the battle's own vehicle of that class (makeVehicle), stood in the middle lane of the carriageway that
                    runs along the motorway's line, 40 m in from where every lane of it is inside the window, facing along
                    it, and rolling at 25 m/s once the chassis has its body (it comes in as the traffic does). Its rider a
                    civilian, nobody's enemy and nobody's to order.
   The page (battlefield-ui.js, RIDE THE MOTORWAY) takes the rider's eye and his hands. S.rideModel.on false: settings.ride
   is ignored and a battle is laid as before. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const RD      = S.rideModel = S.rideModel || {
    on: true,
    /* the classes that can be ridden or driven from the setup */
    kinds: ['sportbike', 'trailbike', 'saloon'],
    /* how far in from the window's edge (m), the lane (0 the slow one), the speed it comes in at (m/s) */
    inset: 40, lane: 1, speed: 25,
    /* what a ride does not log: the companies' orders, set as an operation is launched after its battle is laid (a ride
       has no companies), and their aid posts and drones */
    quiet: /^(STANCE|OBSERVER MODE|PLAYER COMMAND|AID POST|DRONES)\b/,
    stats: { rides: 0 },
  };

  /* the first station, along the carriageway running with the line, at which every lane is inside the window */
  function entryOf(sim     , ring          )      {
    const M = sim.motorway, X = S.traffic;
    if (!M || !X || !M.stretches || !M.stretches.length) return null;
    /* (The ring 7.89) on the ring: its loop, from its first station (a loop is all inside the window) */
    if (ring) { const lp = M.stretches.find((s     ) => s.loop); return lp ? { st: lp, s: lp.ss[0] } : null; }
    const st = M.stretches[0], ss = st.ss, W = sim.map ? sim.map.w : 2000, H = sim.map ? sim.map.h : 2000, pad = 6, n = M.lanes || 3;
    for (let q = ss[0]; q <= ss[ss.length - 1]; q += 2) {
      let inside = true;
      for (let lane = 0; lane < n && inside; lane++) { const p = X.at(st, q, X.laneOff(M, 1, lane)); inside = p.x > pad && p.y > pad && p.x < W - pad && p.y < H - pad; }
      if (inside) return { st, s: q };
    }
    return null;
  }

  /* the ride laid on a battle just set up */
  function rideOn(sim     , kind        )       {
    const cls = S.vehicleClasses && S.vehicleClasses[kind];
    /* (The ring 7.89) a ride asked for on the ring rides its loop */
    const ring = !!(S.settings && S.settings.groundPlace === 'ring');
    const E = cls ? entryOf(sim, ring) : null;
    if (!E) return;
    /* the armies off the road, and what was said of them as they were laid (their stances, their drones, their strength:
       a side counting the men it began with found none left, and said so) */
    sim.units.length = 0;
    if (sim.squads) sim.squads.length = 0;
    sim.vehicles.length = 0;
    if (sim.transports) sim.transports.length = 0;
    sim.startingStrength = null;
    if (Array.isArray(sim.events)) sim.events.length = 0;
    /* the machine, in its lane of the carriageway along the line, where every lane of it is in the window */
    sim.ride = ring ? { kind, v: null, start: RD.speed, ux: 1, uy: 0, ring: true } : { kind, v: null, start: RD.speed, ux: 1, uy: 0 };
    const X = S.traffic, T = X.stateOf ? X.stateOf(sim) : null;
    let L      = null;
    if (T) for (const l of T.lanes) if (l.st === E.st && l.dir === 1 && l.lane === RD.lane) L = l;
    const q = (L && !L.loop ? L.sIn : E.s) + RD.inset, p = X.at(E.st, q, X.laneOff(sim.motorway, 1, RD.lane));
    const v = sim.makeVehicle(0, kind, { x: p.x, y: p.y, angle: DM.atan2(p.uy, p.ux), civilian: true }, 'RIDE');
    if (!v) { sim.ride = null; return; }
    v.path = []; v.placeHeld = true; v.civilian = true;
    for (const c of v.crew || []) c.civilian = true;
    Object.assign(sim.ride, { v, ux: p.ux, uy: p.uy });
    /* its rider rides it in the traffic, by the traffic's law, until the player takes the bars (traffic.ts) */
    if (L && X.adopt) { const c = X.adopt(sim, T, v, L, q, RD.speed, kind); c.ride = true; sim.ride.start = null; }
    RD.stats.rides++;
    const where = ring ? 'on the ring, ' + (E.st.loop / 1000).toFixed(1) + ' km round' : 'on the motorway';
    if (sim.log) sim.log('THE RIDE', 'A ' + ((S.vehicleClasses[kind] && S.vehicleClasses[kind].name) || kind).toLowerCase() + ' ' + where + ', its rider ' + ((v.crew && v.crew[0] && v.crew[0].name) || 'a civilian') + '. F to take the ' + (kind === 'saloon' ? 'wheel' : 'bars') + ', F again to give them back, R to ride again.');
  }

  const setupBefore = P.setup;
  P.setup = function (         )      {
    const r = setupBefore.apply(this, arguments);
    this.ride = null;
    const k = RD.on && S.settings && S.settings.ride;
    if (k && RD.kinds.includes(k) && this.motorway) rideOn(this, k);
    return r;
  };
  const logBefore = P.log;
  if (logBefore) P.log = function (           title     )      { if (this.ride && RD.quiet && RD.quiet.test(String(title))) return; return logBefore.apply(this, arguments); };
  /* nobody wins a ride */
  const resolveBefore = P.resolveObjectives;
  if (resolveBefore) P.resolveObjectives = function (         )      { if (this.ride) return; return resolveBefore.apply(this, arguments); };
  /* (The ring 7.89) nor does a company break off from one: with its armies taken off the road, the break-off read "blue has
     lost 100 per cent of its strength", sent the other side's relief forward and ended every ride as a defeat at 191.5 s
     (on the motorway since 7.86, after its rider had stopped at the window's edge; on the ring, in the middle of a lap) */
  const breakBefore = P.checkBreakOff;
  if (breakBefore) P.checkBreakOff = function (         )      { if (this.ride) return; return breakBefore.apply(this, arguments); };
  /* rolling as it comes in, once the chassis has made its body */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'ride.start',
    reads: ['vehicles.pose'], writes: ['vehicles.pose'],
    phase: 'end', after: ['chassis'],
    when: (sim     ) => !!(sim.ride && sim.ride.start != null),
    run(sim     ) {
      const R = sim.ride, b = R.v && R.v._ch;
      if (!b) return;
      b.vx = R.start * R.ux; b.vy = R.start * R.uy; for (const W of b.wheels) W.w = R.start / W.r;
      b.asleep = false; b.still = 0; b.bal = null; R.start = null;
    },
  });
  S.ride = { model: RD, entryOf };
})(typeof globalThis !== 'undefined' ? globalThis : this);
