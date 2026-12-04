/* GENERATED from src/aew.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* aew.ts (On station, 7.96): the airborne early warning aircraft over the battle, a Wings aircraft flown in the battle's
   own air by the forces on it, its crew flying their orbit, and its radar turned by its dome.

   One world: the aircraft is the Stork AEW.3 of Wings (wings-lift.ts), a body of parts stepped by wings.ts in the
   battle's air (air.ts: its wind at every height, its temperature), burning the fuel in its own tanks; its radar is
   radar.ts's set of kind 'aew', placed on it as its mount, so what the radar sees is worked from where the aircraft truly
   is, how fast it truly flies and how it is banked; and other radars see it, a transport with a dome over it. It is the
   first Wings aircraft flown inside a battle rather than in the air viewer (the One World road's seam, for this one
   aircraft).

     THE STATION   a racetrack: two legs `legs` metres long either side of its middle, joined by half circles flown at a
                   bank the crew hold to (EST 20 degrees: a radar aircraft turns gently, because a bank tilts its dome and
                   blinds its low side to the horizon), clockwise, at `h` metres over the sea (EST 7,600 m, 25,000 ft, a
                   turboprop's working height) and at its loiter speed: 1.4 times its stall there (EST: the slowest speed a
                   crew loiters at with a margin for its turns and gusts, near the speed of least fuel a second, which for
                   this aircraft is at its slowest; the radar's coverage is the same at any speed). The legs lie along
                   `axis` (a bearing, clockwise from north), usually square to the line it watches over.
     THE CREW      fly it with its controls, never by moving it: the elevator on the pitch that holds the height (the
                   tanker crew's law, hose.ts, with the extra lift a bank needs fed forward), the throttles on the speed,
                   the ailerons on the bank that follows the racetrack, the rudder keeping the turn balanced. The bank
                   comes from the nonlinear guidance law of Park, Deyst and How (2004): a point L1 metres ahead along the
                   racetrack, and an acceleration toward it of 2 V^2 sin(eta) / L1 (eta the angle between the way the
                   aircraft is going over the ground and the line to that point), the bank tan^-1(a / g) that gives it,
                   never more than their limit. On a leg it closes on the leg's line; in a turn it holds the circle, and in
                   a wind it banks harder downwind and less upwind, as a crew flying a track over the ground must.
     ITS FUEL      the turboprops burn it from its tanks as they work (the mission system's generators take their share
                   of the shafts). Below `home` kilograms (EST: the way home and a reserve) the crew leave the station on
                   its axis's reciprocal, the radar still turning until they are gone from the battle.

   Every figure EST. Nothing here draws the battle's dice; a battle with no aircraft on station runs nothing here. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const W = root.CinderWings, L = root.CinderWingsLift, AIR = root.CinderAir, DM = root.CinderDMath;
  if (!W || !L || !AIR || !DM) return;
  const PI = Math.PI, DEG = PI / 180, TAU = 2 * PI;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const wrapPi = (a        ) => ((a + PI) % TAU + TAU) % TAU - PI;
  const wrap2 = (a        ) => ((a % TAU) + TAU) % TAU;
  /* a bearing (clockwise from north; the battle's x east, y south) and the way it points */
  const bearing = (dx        , dy        ) => wrap2(DM.atan2(dx, -dy));
  const dirOf = (b        )                   => [DM.sin(b), -DM.cos(b)];

  const AM = Sim.aewModel || (Sim.aewModel = {});
  if (AM.on === undefined) AM.on = true;
  AM.station = Object.assign({ h: 7600, legs: 60000, bank: 20 * DEG, L1: 3000, speed: 1.4, fuel: 16000, home: 3500 }, AM.station || {});
  /* the crew's gains (EST): the tanker crew's for the pitch and the throttles, the bank's and the rudder's their own */
  AM.crew = Object.assign({ kh: 0.004, kvz: 0.03, kth: 2.0, kie: 0.6, kq: 0.6, kv: 0.06, kiv: 0.01, kphi: 2.0, kp: 1.0, kr: 0.8, kb: 1.5, kib: 0.8, thMax: 4 * DEG }, AM.crew || {});

  /* ---- the racetrack ------------------------------------------------------------------------------------------------- */

  /* Its middle (cx, cy), its legs' bearing th, their length Lg, its turns' radius r: flown clockwise, out along th on the
     left of its middle and back on the right. Arc length s round it from the start of the outbound leg. */
  function trackOf(cx        , cy        , th        , Lg        , r        )      {
    const a = dirOf(th), n = dirOf(th + PI / 2);
    const E1 = [cx + a[0] * Lg / 2, cy + a[1] * Lg / 2], E2 = [cx - a[0] * Lg / 2, cy - a[1] * Lg / 2];
    return { cx, cy, th, Lg, r, a, n, E1, E2, S0: [E2[0] - n[0] * r, E2[1] - n[1] * r], len: 2 * Lg + 2 * PI * r };
  }
  /* the point s along it and the bearing it runs at there */
  function pathAt(T     , s0        )                                       {
    const s = ((s0 % T.len) + T.len) % T.len, Lg = T.Lg, r = T.r, arc = PI * r;
    if (s < Lg) return { x: T.S0[0] + T.a[0] * s, y: T.S0[1] + T.a[1] * s, hd: T.th };
    if (s < Lg + arc) { const f = (s - Lg) / r, rb = T.th - PI / 2 + f, d = dirOf(rb); return { x: T.E1[0] + d[0] * r, y: T.E1[1] + d[1] * r, hd: wrap2(T.th + f) }; }
    if (s < 2 * Lg + arc) { const u = s - Lg - arc, x0 = T.E1[0] + T.n[0] * r, y0 = T.E1[1] + T.n[1] * r; return { x: x0 - T.a[0] * u, y: y0 - T.a[1] * u, hd: wrap2(T.th + PI) }; }
    const f = (s - 2 * Lg - arc) / r, rb = T.th + PI / 2 + f, d = dirOf(rb);
    return { x: T.E2[0] + d[0] * r, y: T.E2[1] + d[1] * r, hd: wrap2(T.th + PI + f) };
  }
  /* the nearest point of it to (x, y): its arc length and how far off it is */
  function nearest(T     , x        , y        )                           {
    const Lg = T.Lg, r = T.r, arc = PI * r;
    let best = { s: 0, d: Infinity };
    const seg = (ox        , oy        , ux        , uy        , s0        ) => {
      const t = clamp((x - ox) * ux + (y - oy) * uy, 0, Lg), px = ox + ux * t, py = oy + uy * t, dd = Math.hypot(x - px, y - py);
      if (dd < best.d) best = { s: s0 + t, d: dd };
    };
    const arcAt = (E          , rb0        , s0        ) => {
      const dx = x - E[0], dy = y - E[1], f = wrap2(bearing(dx, dy) - rb0);
      if (f <= PI) { const dd = Math.abs(Math.hypot(dx, dy) - r); if (dd < best.d) best = { s: s0 + f * r, d: dd }; }
    };
    seg(T.S0[0], T.S0[1], T.a[0], T.a[1], 0);
    arcAt(T.E1, T.th - PI / 2, Lg);
    seg(T.E1[0] + T.n[0] * r, T.E1[1] + T.n[1] * r, -T.a[0], -T.a[1], Lg + arc);
    arcAt(T.E2, T.th + PI / 2, 2 * Lg + arc);
    return best;
  }

  /* ---- the aircraft on station ------------------------------------------------------------------------------------------ */

  /* An aircraft put on station over a battle (o.x, o.y: the racetrack's middle in the battle's metres, off the map as
     well as on it; o.axis its legs' bearing; o.legs; o.h its height over the sea; o.team; o.fuel; o.mark; o.at where on
     the racetrack it is, a share of the way round; o.id). Trimmed for level flight there by the model's own balance
     (wings-lift.ts level), its radar on it (radar.ts radarPlace with the aircraft as its mount). */
  P.aewStation = function (           o0      )      {
    const sim = this, o = Object.assign({}, AM.station, o0 || {}), mark = o.mark || 'stork-aew3';
    const F = L.figures(mark), fuel = Math.min(F.fuelCap, o.fuel), m = F.empty + fuel;
    const datum = typeof sim.datumASL === 'number' && Number.isFinite(sim.datumASL) ? sim.datumASL : 0;
    const z0 = o.h - datum, t = sim.time || 0;
    const A = AIR.airOf(sim, z0, undefined, t), dT = A.T - AIR.at(o.h, 0).T;
    const Vs = L.stall(mark, { mass: m, h: o.h, dT }).Vs, V = o.V != null ? o.V : o.speed * Vs;
    const lv = L.level(mark, { mass: m, h: o.h, dT, V });
    const cx = o.x != null ? o.x : (sim.map ? sim.map.w / 2 : 0), cy = o.y != null ? o.y : (sim.map ? sim.map.h / 2 : 0);
    const th = o.axis != null ? o.axis : 0;
    /* (its turns' radius: the bank its crew hold to at the most it might go over the ground, its speed and the wind at
       its height together, a margin of a tenth: so its guidance never asks for more than that bank) */
    const w0 = AIR.wind(sim, cx, cy, z0, t), gs = V + Math.hypot(w0.x || 0, w0.y || 0);
    const r = 1.1 * gs * gs / (AIR.G0 * DM.tan(o.bank));
    const T = trackOf(cx, cy, th, o.legs, r), at = pathAt(T, (o.at || 0) * T.len);
    const psi = at.hd, w = AIR.wind(sim, at.x, at.y, z0, t);
    const vn = V * DM.cos(psi) - (w.y || 0), ve = V * DM.sin(psi) + (w.x || 0);
    const b = L.body(mark, { fuel, payload: 0, n: -at.y, e: at.x, d: -z0, psi, theta: lv.alpha || 0, phi: 0, vn, ve, vd: 0 });
    const ctl = { throttle: lv.throttle || 0.6, elevator: lv.de || 0, aileron: 0, rudder: 0, flap: 0, gear: 0 };
    b.ctl[W.CH.elevator] = b.cmd[W.CH.elevator] = ctl.elevator; b.ctl[W.CH.throttle] = b.cmd[W.CH.throttle] = ctl.throttle;
    const list = sim.aew || (sim.aew = []);
    const id = o.id || 'aew' + (list.length + 1);
    const rec      = { id, mark, b, team: o.team ?? 0, V, z0, th0: lv.alpha || 0, de0: lv.de || 0, thr0: lv.throttle || 0.6, ctl, ie: 0, iv: 0, ib: 0,
      T, bank: o.bank, L1: o.L1, home: o.home, state: 'station', made: t, p: {}, world: { sim, controls: ctl }, log: { maxBank: 0, hErr: 0, vErr: 0, xErr: 0, n: 0 } };
    W.write(b, rec.p);
    list.push(rec);
    rec.set = sim.radarPlace ? sim.radarPlace('aew', rec.p.x, rec.p.y, { id: o.setId || id + ':radar', team: rec.team, mount: rec, own: 'w:' + id, label: 'the airborne radar of ' + id }) : null;
    return rec;
  };

  /* The crew at the controls for dt: the bank the guidance asks for, the pitch that holds the height, the throttles on the
     speed, the rudder on the balance. */
  function crewFly(sim     , w     , dt        )       {
    const K = AM.crew, b = w.b, E = W.eulerOf(b), c = w.ctl, p = w.p;
    const h = -b.d, vz = -b.vd, tas = b.tas > 1 ? b.tas : w.V;
    /* the bank: toward a point L1 ahead on the racetrack (or straight on the way home) */
    const gx = p.vx || 0, gy = p.vy || 0, Vg = Math.max(1, Math.hypot(gx, gy));
    let phC = 0, xe = 0;
    if (w.state === 'station') {
      const T = w.T, nr = nearest(T, p.x, p.y), L1 = w.L1;
      xe = nr.d;
      const ahead = Math.sqrt(Math.max(L1 * L1 - nr.d * nr.d, 0.04 * L1 * L1)), ref = pathAt(T, nr.s + ahead);
      const eta = wrapPi(bearing(ref.x - p.x, ref.y - p.y) - bearing(gx, gy));
      const dist = Math.max(L1, Math.hypot(ref.x - p.x, ref.y - p.y));
      phC = clamp(DM.atan(2 * Vg * Vg * DM.sin(eta) / dist / AIR.G0), -w.bank, w.bank);
    } else {
      /* (going home: onto the axis's reciprocal, a bank of 1.5 times the heading still to turn, within their limit) */
      phC = clamp(1.5 * wrapPi(wrap2(w.T.th + PI) - bearing(gx, gy)), -w.bank, w.bank);
    }
    c.aileron = clamp(K.kphi * (phC - E.phi) - K.kp * b.p, -20 * DEG, 20 * DEG);
    /* the pitch on the height, with the extra lift the bank wants fed forward (the wing's angle from its lift's zero,
       some 2 degrees under the fuselage's, times 1 / cos(bank) - 1) */
    const cphi = Math.max(.5, DM.cos(E.phi)), ff = (w.th0 + 2 * DEG) * (1 / cphi - 1);
    const thC = w.th0 + ff + clamp(K.kh * (w.z0 - h) - K.kvz * vz, -K.thMax, K.thMax), eth = thC - E.theta;
    w.ie = clamp(w.ie + eth * dt, -0.2, 0.2);
    c.elevator = clamp(w.de0 + K.kth * eth + K.kie * w.ie - K.kq * b.q, -15 * DEG, 25 * DEG);
    w.iv = clamp(w.iv + (w.V - tas) * dt, -40, 40);
    c.throttle = clamp(w.thr0 + K.kv * (w.V - tas) + K.kiv * w.iv, 0.05, 1);
    /* the rudder keeps the turn balanced: the yaw a balanced turn has (g sin(bank) / V) let be, the rest damped, the slip
       held at nothing */
    const beta = b.beta || 0;
    w.ib = clamp(w.ib + beta * dt, -0.3, 0.3);
    c.rudder = clamp(-K.kr * (b.r - AIR.G0 * DM.sin(E.phi) / tas) + K.kb * beta + K.kib * w.ib, -30 * DEG, 30 * DEG);
    /* the record: how well they hold it */
    const lg = w.log; lg.n++; lg.maxBank = Math.max(lg.maxBank, Math.abs(E.phi)); lg.hErr = Math.max(lg.hErr, Math.abs(w.z0 - h)); lg.vErr = Math.max(lg.vErr, Math.abs(w.V - tas));
    if (w.state === 'station' && sim.time - w.made > 120) lg.xErr = Math.max(lg.xErr, xe);
  }

  /* One step of every aircraft on station: the crew's hands, the forces over the step, the battle's fields written. */
  function fly(sim     , dt        )       {
    for (const w of sim.aew) {
      if (w.gone || !(dt > 0)) continue;
      crewFly(sim, w, dt);
      w.world.t = (sim.time || 0) - dt;
      W.step(w.b, w.world, dt);
      W.write(w.b, w.p);
      const set = w.set;
      w.p.dome = set && set.K ? wrap2(set.az0 + ((sim.time || 0) - set.made) * TAU / set.K.period) : 0;
      w.p.fuel = L.fuelOf(w.b);
      if (w.state === 'station' && w.p.fuel < w.home) { w.state = 'home'; w.left = sim.time; }
      if (w.state === 'home' && sim.time - w.left > 1800) { w.gone = true; if (set && sim.radar) sim.radar.sets = sim.radar.sets.filter((s     ) => s !== set); }
    }
  }

  /* ---- a battle's own (the setup's AIRBORNE RADAR) ------------------------------------------------------------------ */

  /* The setup's choice (settings.aew): 'ours', an aircraft on station for the first side; 'both', one for each side. Each
     is put `back` metres behind its side (EST 150 km: well behind its own lines, as such aircraft are kept), along the
     line from the map's middle through where its men stand when the battle starts, its legs square to that line, so
     the battle lies off one side of its racetrack. Placed at the battle's first step, once its men are on the ground. */
  AM.back = AM.back || 150000;
  function placeOwn(sim     )       {
    sim.aewPlaced = true;
    const want = (Sim.settings && Sim.settings.aew) || 'none';
    if (want !== 'ours' && want !== 'both') return;
    const mx = sim.map ? sim.map.w / 2 : 0, my = sim.map ? sim.map.h / 2 : 0;
    for (const team of want === 'both' ? [0, 1] : [0]) {
      let sx = 0, sy = 0, n = 0;
      for (const u of sim.soldiers || []) if (u && u.team === team && Number.isFinite(u.x)) { sx += u.x; sy += u.y; n++; }
      let ux = n ? sx / n - mx : 0, uy = n ? sy / n - my : (team === 0 ? 1 : -1);
      const l = Math.hypot(ux, uy);
      if (!(l > 1)) { ux = 0; uy = team === 0 ? 1 : -1; } else { ux /= l; uy /= l; }
      const back = bearing(ux, uy);
      sim.aewStation({ x: mx + ux * AM.back, y: my + uy * AM.back, axis: wrap2(back + PI / 2), team, id: team === 0 ? 'aew-blue' : 'aew-red', at: team === 0 ? 0.15 : 0.6 });
    }
  }

  if (root.CinderEngine) {
    root.CinderEngine.system({
      name: 'aew.place', reads: ['soldiers', 'settings'], writes: ['aew', 'radar'], phase: 'end',
      when: (sim     ) => AM.on === true && !sim.aewPlaced && ((Sim.settings && Sim.settings.aew) || 'none') !== 'none',
      run(sim     ) { placeOwn(sim); },
    });
    root.CinderEngine.system({
      name: 'aew.fly', reads: ['aew', 'weather.wind'], writes: ['aew'], phase: 'end', after: ['aew.place'],
      when: (sim     ) => AM.on === true && !!(sim.aew && sim.aew.length),
      run(sim     , dt        ) { fly(sim, dt); },
    });
  }

  root.CinderAEW = { model: AM, trackOf, pathAt, nearest, crewFly, fly, placeOwn };
  if (typeof module !== 'undefined') module.exports = root.CinderAEW;
})(typeof globalThis !== 'undefined' ? globalThis : this);
