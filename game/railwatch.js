/* GENERATED from src/railwatch.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* railwatch.ts (Watch it pass 7.35): a train of the world's, going by in a battle window.

   THE WORLD (7.34) runs every train on the Vir line by one model of a train's motion (trains.ts) a second or two at a
   time. To watch one go by, a window is opened on the line ahead of it (world-ui.ts asks for it): a battle of the
   sandbox's kind (an empty field: nobody fighting) on the ground and in the light of that place and that hour
   (atlas-place.ts shapes it), with the line laid through it and the train in it as the battle's own vehicles:

     THE LINE      the route's own samples, 50 m apart, as metres in the window. It is put on the battle as a road with
                   rail: true, so the road beds (battlefield.js) grade the ground under it to a formation, cut on the high
                   side and banked on the low, and the ground's painter lays it as gravel (the ballast); trees, bushes
                   and buildings on its formation and verges are taken off it. The sleepers, the rails and the telegraph
                   poles are drawing (gl-world.js glRailway), as a circuit's kerbs are.
     THE TRAIN     every locomotive and wagon is a vehicle of the battle (classes registered here beside the battle's
                   own: rail_bison, rail_flat, rail_van...), drawn by gl-world.js glRailCar, with rail: true so the
                   chassis leaves it to the line. What it carries is the battle's own vehicles too: a Basilisk on a flat
                   is a Basilisk, riding (v.riding: the flat; v.floatZ: the deck's height), chained down.
     WHERE IT IS   the world's run of that train (its head's distance along the route every 10 s, and its speed), read
                   at the world's time: the window's clock is the world's from the moment it opens. Between two samples
                   the head moves on the cubic that has both samples' speeds (Hermite), so a train braking for a signal
                   slows as it did in the world. Each car stands on the line where its couplings put it behind the
                   locomotive, heading along it.

   What the window does not do yet (the road): the train does not answer to the window (a blocked line, a hit engine,
   a man who climbs on); it is the world's train going by. Piece 3 (a ride) steps it live by the same model.

     S.railWatch.on           the switch (off: a window asked for with a train gets no line and no train)
     S.railStock              the rolling stock as battle vehicle classes
     sim.railWatch            {label, t0, u0, line, cars, due (s until the head is at the window's middle), passed}  */
(function (root     ) {
  'use strict';
  const Sim = root.CinderSim; if (!Sim) return;
  const S = Sim.Simulation, P = S.prototype;
  const RW = S.railWatch || (S.railWatch = { on: true });
  const E = root.CinderEngine;

  /* ---- the rolling stock, as the battle's vehicle classes ------------------------------------------------------ */
  /* w the length over the buffers, d the width, h the height over the rail (m); deck: a flat's floor over the rail.
     Thin steel plate (a wagon's sides are 4-6 mm, a locomotive's hood a little more): proof against nothing much. */
  const STEEL = { front: 0.008, side: 0.005, rear: 0.005, top: 0.004, turret: 0.004, running: 0.01, exposed: 0.004 };
  const base = (o     ) => ({ navRadius: Math.max(o.d, 2) / 2, speed: 0, guns: [], mounts: [], stations: [], armor: STEEL, traverse: 0, muzzleZ: 2,
    turretZ: o.h, turretW: 0.1, turretD: 0.1, turretH: 0.01, barrel: 0, barrelWidth: 0, unarmed: true, rail: true, ...o });
  const STOCK                      = {
    rail_bison: base({ key: 'rail_bison', name: 'Bison', role: 'six-axle diesel-electric locomotive', w: 18.2, d: 3.1, h: 4.6, mass: 138, kind: 'loco', axles: 6,
      stations: ['Driver', 'Second man'], hullColor: '#3b4a3e', turretColor: '#b9a24a', label: 'BISON' }),
    rail_marten: base({ key: 'rail_marten', name: 'Marten', role: 'four-axle diesel-electric locomotive', w: 15.4, d: 3.1, h: 4.3, mass: 88, kind: 'loco', axles: 4,
      stations: ['Driver', 'Second man'], hullColor: '#4a3f36', turretColor: '#b9a24a', label: 'MARTEN' }),
    rail_flat: base({ key: 'rail_flat', name: 'bogie flat', role: 'flat wagon for armour', w: 14.6, d: 3.15, h: 1.3, deck: 1.3, mass: 22, kind: 'flat', axles: 4, hullColor: '#3a3632', label: 'FLAT' }),
    rail_van: base({ key: 'rail_van', name: 'covered van', role: 'covered goods wagon', w: 15.4, d: 3.2, h: 4.7, mass: 24, kind: 'van', axles: 4, hullColor: '#5b3a2c', label: 'VAN' }),
    rail_tank: base({ key: 'rail_tank', name: 'tank wagon', role: 'tank wagon for fuel', w: 12.0, d: 3.0, h: 4.4, mass: 24.5, kind: 'tank', axles: 4, hullColor: '#1f2120', label: 'TANK WAGON' }),
    rail_hopper: base({ key: 'rail_hopper', name: 'open hopper', role: 'hopper for coal', w: 13.9, d: 3.2, h: 3.6, mass: 23, kind: 'hopper', axles: 4, hullColor: '#2c2a28', label: 'HOPPER' }),
    rail_coach: base({ key: 'rail_coach', name: 'coach', role: 'coach for men', w: 24.5, d: 3.1, h: 4.3, mass: 52, kind: 'coach', axles: 4, hullColor: '#3f4d3b', label: 'COACH' })
  };
  const CL = S.vehicleClasses;
  if (CL) for (const k in STOCK) if (!CL[k]) CL[k] = STOCK[k];
  S.railStock = STOCK;
  /* the rail's top over the formation (ballast, sleeper and rail: EST 0.35 m on a laid main line) */
  const RAIL_TOP = 0.35;
  RW.railTop = RAIL_TOP;

  /* ---- the line in the window ---------------------------------------------------------------------------------- */
  function lineOf(L            )      {
    const n = L.length, s = new Float64Array(n);
    for (let i = 1; i < n; i++) s[i] = s[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
    return { pts: L, s, len: s[n - 1] };
  }
  /* where s metres along the window's line is, and which way the line runs there */
  function along(Ln     , s        )      {
    const P2 = Ln.pts, S2 = Ln.s, n = P2.length;
    let i = 0; while (i < n - 2 && S2[i + 1] < s) i++;
    const seg = S2[i + 1] - S2[i] || 1, t = (s - S2[i]) / seg;
    const x = P2[i][0] + (P2[i + 1][0] - P2[i][0]) * t, y = P2[i][1] + (P2[i + 1][1] - P2[i][1]) * t;
    return { x, y, a: Math.atan2(P2[i + 1][1] - P2[i][1], P2[i + 1][0] - P2[i][0]) };
  }
  RW.along = along;

  /* ---- the world's run, read at a time ------------------------------------------------------------------------- */
  /* run: [t, u, v, ...] with t in seconds from the window's opening. The head's distance at t: the cubic through the
     two samples either side with their speeds as its slopes (Hermite), so it brakes and gathers way as it did. */
  function headAt(run          , t        )                           {
    const n = run.length / 3;
    if (n === 0) return { u: 0, v: 0 };
    if (t <= run[0]) return { u: run[1], v: run[2] };
    if (t >= run[(n - 1) * 3]) return { u: run[(n - 1) * 3 + 1], v: run[(n - 1) * 3 + 2] };
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (run[m * 3] <= t) lo = m; else hi = m; }
    const t0 = run[lo * 3], t1 = run[hi * 3], h = t1 - t0 || 1, f = (t - t0) / h;
    const u0 = run[lo * 3 + 1], u1 = run[hi * 3 + 1], v0 = run[lo * 3 + 2], v1 = run[hi * 3 + 2];
    const f2 = f * f, f3 = f2 * f;
    let u = (2 * f3 - 3 * f2 + 1) * u0 + (f3 - 2 * f2 + f) * h * v0 + (-2 * f3 + 3 * f2) * u1 + (f3 - f2) * h * v1;
    /* (never back along the line, and never past the next sample: a cubic through a stop can overshoot by a hair) */
    u = Math.max(u0, Math.min(u1, u));
    const v = v0 + (v1 - v0) * f;
    return { u, v };
  }
  RW.headAt = headAt;

  /* ---- the window's setup: the line, then the train -------------------------------------------------------------- */
  const setup = P.setup;
  P.setup = function (         ) {
    const r = setup.apply(this, arguments       );
    const st = S.settings || {}, W = st.railWatch;
    this.railWatch = null;
    if (!RW.on || !W || !W.line || W.line.length < 2) return r;
    /* the line was drawn for a square window; a battle's map is as tall as its style makes it: centred on the map's middle */
    const dy = (this.map.h - (W.size || 480)) / 2;
    if (dy) W.line = W.line.map((p          ) => [p[0], p[1] + dy]);
    const Ln = lineOf(W.line), hw = (W.width || 7.5) / 2, clear = hw + 6;
    /* the formation, as a road the beds grade and the painter lays as gravel; kept off by everything a road keeps off */
    this.roads = this.roads || [];
    this.roads.push({ points: W.line.map((p          ) => [p[0], p[1]]), width: W.width || 7.5, surface: 'ballast', rail: true, tracks: W.tracks || 1 });
    this._roadIx = null;
    /* what grew or was built on it before it was laid: trees, bushes, buildings and the things on the ground */
    const near = (x        , y        , pad        ) => {
      for (let i = 0; i < W.line.length - 1; i++) {
        const a = W.line[i], b = W.line[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
        if (Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) < pad) return true;
      }
      return false;
    };
    let gone = 0;
    if (this.trees) { const n0 = this.trees.length; this.trees = this.trees.filter((q     ) => !near(q.x, q.y, clear + (q.r || 0))); gone += n0 - this.trees.length; }
    if (this.foliage) { const n0 = this.foliage.length; this.foliage = this.foliage.filter((q     ) => !near(q.x, q.y, clear + (q.r || 0))); gone += n0 - this.foliage.length; }
    if (this.buildings) { const n0 = this.buildings.length; this.buildings = this.buildings.filter((b     ) => !near(b.x, b.y, clear + Math.max(b.w || 0, b.d || 0) / 2)); gone += n0 - this.buildings.length; }
    if (this.objects) { const n0 = this.objects.length; this.objects = this.objects.filter((o     ) => !near(o.x, o.y, clear + Math.max(o.w || 1, o.d || 1, (o.r || 0) * 2) / 2)); gone += n0 - this.objects.length; }
    if (this.rebuildSpatial) this.rebuildSpatial();
    /* the train: its cars front to back, each a vehicle of the battle, and its loads on its flats */
    const team = 0, cars        = [];
    let off = 0;
    for (const [k, c] of (W.cars || []).entries()) {
      const cls = STOCK[c.cls]; if (!cls) continue;
      const v = this.makeVehicle(team, c.cls, { x: -500, y: -500, angle: 0 }, 'rail-' + W.no + '-' + k);
      v.rail = true; v.railOff = off + cls.w / 2; v.railCar = k; v.railKind = cls.kind; v.paintSide = W.side;
      v.occupants = []; v.seatsEmptied = true;
      /* (Riding 7.36) a wagon is empty on purpose, as a vehicle stood on a park is (armor.js, the airbase 7.23): without it the
         armour's rule for a crew that will not come round knocked every wagon out 25 s into a window, at 0 hp */
      if (cls.kind !== 'loco') v.parked = true;
      off += cls.w;
      cars.push(v);
      for (const [q, ld] of (c.loads || []).entries()) {
        const lc = S.vehicleClasses[ld.cls]; if (!lc) continue;
        const lv = this.makeVehicle(team, ld.cls, { x: -500, y: -500, angle: 0 }, 'rail-' + W.no + '-' + k + '-' + q);
        /* chained down: where on the deck (two to a flat end to end), carried by the flat, no crew aboard */
        lv.riding = v.id; lv.rideOff = (c.loads.length === 1 ? 0 : (q === 0 ? 1 : -1) * cls.w / 4); lv.floatZ = RAIL_TOP + (cls.deck || 1.3);
        lv.cargo = true; lv.parked = true; lv.papers = ld.id; lv.occupants = []; lv.seatsEmptied = true;
        (v.loads || (v.loads = [])).push(lv);
      }
    }
    this.railWatch = { label: W.label || '', no: W.no, t0: W.t0, u0: W.u0, line: Ln, run: W.run, cars, len: off, due: null, passed: false, gone, mid: W.mid != null ? W.mid : Ln.len / 2,
      you: null, aboard: null, board: null, alight: false, shift: false, say: null };
    placeTrain(this, this.railWatch, 0);
    /* (Riding 7.36) you: a man of the train's army on the ground beside the line, or, carried from the last window, aboard
       the car you were riding (the same man: his name, his wounds, what is in his magazines) */
    if (W.you) placeYou(this, this.railWatch, W.you, dy);
    return r;
  };

  /* ---- (Riding 7.36) you, and the ride --------------------------------------------------------------------------- */
  /* Doors of the rolling stock, as the battle's boarding has them for every vehicle (boarding.js S.boardingModel): in
     the car's own frame, x forward and y to the left as fractions of its half-length and half-width. A flat is climbed
     over its side from the ballast, onto a deck 1.65 m up; a van by its sliding door, a coach by the doors at its ends,
     a hopper or a tank wagon by its ladder, a locomotive by its cab door. Seconds for a fit man, EST: a step and a deck
     at a man's chest are slower than a lorry's tailgate. */
  const BM = S.boardingModel;
  if (BM && BM.kinds) Object.assign(BM.kinds, {
    rail_flat: { label: 'over the side', doors: [{ x: -0.55, y: 1 }, { x: 0.55, y: 1 }, { x: -0.55, y: -1 }, { x: 0.55, y: -1 }], in: [3.2, 4.6], out: [1.6, 2.4] },
    rail_van: { label: 'the sliding door', doors: [{ x: 0, y: 1 }, { x: 0, y: -1 }], in: [3.4, 4.8], out: [1.6, 2.4] },
    rail_coach: { label: 'the end doors', doors: [{ x: 0.9, y: 1 }, { x: -0.9, y: 1 }, { x: 0.9, y: -1 }, { x: -0.9, y: -1 }], in: [2.4, 3.4], out: [1.6, 2.2] },
    rail_hopper: { label: 'the ladder', doors: [{ x: 1, y: 0.6 }, { x: -1, y: -0.6 }], in: [4.4, 6], out: [3, 4] },
    rail_tank: { label: 'the ladder', doors: [{ x: 0, y: 1 }, { x: 0, y: -1 }], in: [4.4, 6], out: [3, 4] },
    rail_bison: { label: 'the cab door', doors: [{ x: 0.78, y: 1 }, { x: 0.78, y: -1 }], in: [3, 4.2], out: [2, 2.8] },
    rail_marten: { label: 'the cab door', doors: [{ x: 0.75, y: 1 }, { x: 0.75, y: -1 }], in: [3, 4.2], out: [2, 2.8] }
  });
  function placeYou(sim     , K     , Y     , dy        )       {
    if (!sim.newInfantry) return;
    const key = 'RIDER';
    if (sim.squads && !sim.squads.some((s     ) => s.key === key)) sim.squads.push({ key, team: 0, type: 'ASSAULT', initial: 1, index: 0, aggression: 0.3, flankSign: 1 });
    const x = Math.max(3, Math.min(sim.map.w - 3, Y.x != null ? Y.x : sim.map.w / 2)), y = Math.max(3, Math.min(sim.map.h - 3, (Y.y != null ? Y.y + dy : sim.map.h / 2)));
    const u = sim.newInfantry(0, 'RIFLE', key, { x, y });
    if (!u) return;
    const per = sim.ensurePerson ? sim.ensurePerson(u) : null;
    if (per && Y.name) per.name = Y.name;
    if (per && Y.portraitKey) per.portraitKey = Y.portraitKey;
    u.you = true; u.manual = true; u.roe = 'hold'; u.path = []; u.goal = null;
    u.posture = 'stand'; u.stanceOrder = 'stand'; u.pace = 'walk'; u.angle = u.facing = u.head = Number.isFinite(Y.face) ? Y.face : 0;
    if (Y.carry && S.carryPut) S.carryPut(sim, u, Y.carry, { sameClock: false });
    u.intent = 'You';
    K.you = u.id;
    const car = Y.aboard != null ? K.cars[Y.aboard] : null;
    if (car && sim.putAboard) { sim.putAboard(u, car); K.aboard = Y.aboard; u.intent = 'Riding the ' + ((STOCK[car.vehicleClass] || {}).name || 'train'); }
  }
  /* the door of a car nearest a man, and whether he is by it */
  function nearestCar(sim     , K     , u     )      {
    let best      = null;
    for (const v of K.cars) {
      if (v.railHidden || !sim.boardingDoors) continue;
      for (const d of sim.boardingDoors(v)) { const r = Math.hypot(d.x - u.x, d.y - u.y); if (!best || r < best.r) best = { car: v, k: K.cars.indexOf(v), door: d, r }; }
    }
    return best;
  }
  RW.nearestCar = (sim     ) => { const K = sim && sim.railWatch, u = K && K.you != null ? sim.unitById(K.you) : null; return K && u && !u.mounted ? nearestCar(sim, K, u) : null; };
  /* Each step: a man asked to climb aboard goes to the nearest door and through it as the battle's boarding takes any man
     into any vehicle (extraction.js boardTeamMan: his turn at the door, the seconds it takes), only while the train
     stands; aboard, he is with his car; asked to get down while it stands, he comes out of its door crouched (letOff);
     and near the end of the window's line, the next window is asked for (the page raises it ahead, with him aboard). */
  function ride(sim     , K     , dt        )       {
    const u = sim.unitById ? sim.unitById(K.you) : null; if (!u) return;
    if (K.board != null && !u.mounted) {
      const car = K.cars[K.board];
      if (!car || car.railHidden) { K.board = null; K.say = 'There is no wagon there.'; }
      else if (K.v > 0.4) { K.board = null; K.say = 'Not while it is moving.'; }
      else if (sim.boardTeamMan && sim.boardTeamMan(car, u, dt, false)) { K.aboard = K.board; K.board = null; u.intent = 'Riding the ' + ((STOCK[car.vehicleClass] || {}).name || 'train'); K.say = 'Aboard.'; }
    }
    if (u.mounted && K.aboard != null) {
      const car = K.cars[K.aboard]; u.x = car.x; u.y = car.y;
      if (K.alight) {
        K.alight = false;
        if (K.v > 0.2) K.say = 'Not while it is moving.';
        else {
          const d = sim.boardingDoorFor ? sim.boardingDoorFor(car, u) : { x: car.x, y: car.y };
          sim.letOff(u, car); u.x = d.x; u.y = d.y; u.posture = 'crouch'; u.manual = true; u.intent = 'You';
          K.aboard = null; K.say = 'Down on the ballast.';
        }
      }
      /* how far along this window's line the car is, and whether its line runs out within 160 m */
      const s = (K.u - K.u0) - car.railOff;
      if (s > K.line.len - 160) K.shift = true;
    }
  }
  RW.ride = ride;

  /* every car (and what rides it) where the run has its head at the window's clock time t */
  function placeTrain(sim     , K     , t        )       {
    const h = headAt(K.run, t), Ln = K.line;
    K.u = h.u; K.v = h.v;
    /* the head's distance into the window's line; the head reaches its middle at 'mid' */
    const sHead = h.u - K.u0;
    K.due = h.v > 0.3 ? (K.mid - sHead) / h.v : null; K.passed = sHead - K.len > K.mid;
    for (const v of K.cars) {
      const s = sHead - v.railOff;
      const inside = s > -v.w && s < Ln.len + v.w;
      if (!inside) { hide(v); continue; }
      const p = along(Ln, Math.max(0, Math.min(Ln.len, s)));
      v.x = p.x; v.y = p.y; v.angle = p.a; v.turretAngle = p.a; v.speedNow = h.v; v.railHidden = false;
      for (const lv of v.loads || []) { lv.x = p.x + Math.cos(p.a) * lv.rideOff; lv.y = p.y + Math.sin(p.a) * lv.rideOff; lv.angle = p.a; lv.turretAngle = p.a; lv.speedNow = h.v; lv.railHidden = false; }
    }
  }
  function hide(v     )       {
    v.x = -500; v.y = -500; v.railHidden = true; v.speedNow = 0;
    for (const lv of v.loads || []) { lv.x = -500; lv.y = -500; lv.railHidden = true; }
  }
  RW.placeTrain = placeTrain;

  /* A window on a train is not a fight: the battle's rule that a side which has lost most of itself breaks off read the
     empty field as a side lost entire and ended the window at 97 s, as it had the circuit's race at 96 s (racing.ts).
     So, as there: no breaking off, no culmination and no aftermath while a train is being watched. */
  for (const k of ['checkBreakOff', 'checkCulmination', 'aftermathApplies']) {
    const b0 = P[k];
    if (b0) P[k] = function (         ) { if (this.railWatch && RW.on) return k === 'aftermathApplies' ? false : undefined; return b0.apply(this, arguments       ); };
  }

  /* each step, on the engine (no wrap of step): the train where the world has it at the window's time */
  if (E && E.system) E.system({
    name: 'rail.watch', reads: ['rail.run', 'sim.time'], writes: ['vehicles.rail'],
    when: (sim     ) => !!(RW.on && sim.railWatch),
    run(sim     ) { placeTrain(sim, sim.railWatch, sim.time || 0); }
  });
  /* (Riding 7.36) and you on it, after the train has been placed */
  if (E && E.system) E.system({
    name: 'rail.ride', reads: ['rail.run', 'vehicles.rail', 'units.you'], writes: ['units.you', 'rail.shift'], after: ['rail.watch'],
    when: (sim     ) => !!(RW.on && sim.railWatch && sim.railWatch.you != null),
    run(sim     , dt        ) { ride(sim, sim.railWatch, dt); }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
