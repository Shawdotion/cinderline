/* GENERATED from src/airrace.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* airrace.ts (The race, 7.152, piece 7): an air race over the field's country. The 172 against the battle's own aircraft,
   each on its own model and its own physics, each flown by a man of the battle with the same hands and the same laws.

     THE COURSE   gates round the field (AR.gates of them on a ring AR.radius from the window's middle), each two pylons
                  AR.width apart across the way through it, a band of height to fly it in (AR.lo to AR.hi over its ground);
                  the gates' heights alternating low and high, so the course climbs and dives. AR.laps laps.
     THE RACERS   the field's own 172 and its pilot, and the rivals (AR.rivals: marks of the battle's aeroplanes: another
                  172, the Spitfire IX stand-in), each with a civilian pilot of the battle in its seat. A flying start: in
                  a line astern of the first gate, AR.gap apart, at each machine's own cruising speed, its engine running,
                  its gear up.
     THE FLYING   each pilot flies the race by planes-pilot.ts's own laws (phase 'race'): the L1 guidance toward a point
                  ahead on the line through the gates, as hard a bank as a race pilot dares (AR.bank), the height of the
                  gate he is making for, the throttle wide open. Nothing tells a machine how fast to go: it goes as fast as
                  its wing, its engine and its propeller take it, and turns as tightly as its speed lets it.
     A GATE       passed when the racer's path crosses the line between its pylons inside its band of height; crossed
                  anywhere else on that line, missed: AR.penalty seconds on his time, and on to the next.
     THE BOOK     each racer's gates and laps, his lap times, his misses; his place by gates passed and then by how near
                  the next gate he is; a line in the log at the start, as each racer finishes a lap, at each miss, and at
                  each finish; the race over when every racer still flying has finished. After race.ts's RACE THE RING.

   Battle code: system 'planes.race' after 'planes.fly'. Deterministic: no dice; the rivals in the order AR.rivals lists
   them. Figures EST. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype;
  const W = root.CinderWings, AIR = root.CinderAir, PL = root.CinderPlanes;
  if (!W || !AIR || !PL) return;
  const PI = Math.PI, DEG = PI / 180, KT = 0.514444, FT = 0.3048;

  const AR = S.airRaceModel || (S.airRaceModel = {});
  if (AR.on === undefined) AR.on = true;
  Object.assign(AR, Object.assign({
    /* the course: six gates on a ring of 2.2 km round the window's middle, pylons 80 m apart, a band 60 to 350 m over the
       ground; low and high gates at 120 and 300 m; two laps; ten seconds for a gate missed */
    gates: 6, radius: 2200, width: 80, lo: 60, hi: 350, low: 120, high: 300, laps: 2, penalty: 10, lead: 200,
    /* the rivals' marks; the start: astern of the first gate's approach, 250 m apart, from 1.2 km out */
    rivals: ['c172rg', 'spitfire-lf9-fly'], gap: 250, back: 1200,
    /* the race pilot's bank limit (EST: a racing pilot in a light aeroplane pulls some 2 g, 60 deg) */
    bank: 60 * DEG,
    /* the throttle a racer sets once home, going round while the others finish (EST: a cruise's, some two thirds) */
    cool: 0.65,
  }, AR));

  /* each mark's cruising speed for the start (m/s TAS; EST: the 172RG's 140 kt, the Spitfire's 300) */
  AR.startSpeed = Object.assign({ c172rg: 120 * KT, 'spitfire-lf9-fly': 280 * KT }, AR.startSpeed || {});

  /* the course: gates on a ring, each across the way round (the ring turned anticlockwise seen from above: the battle's
     x east, y south, so its angle falls), at its height over its own ground */
  function courseOf(sim     )      {
    const cx = sim.map.w / 2, cy = sim.map.h / 2, n = AR.gates, R = Math.min(AR.radius, Math.min(sim.map.w, sim.map.h) / 2 - 300), gates        = [];
    for (let i = 0; i < n; i++) {
      const a = -i / n * 2 * PI, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      /* the way through it: the ring's tangent, going round with falling angle */
      const tx = Math.sin(a), ty = -Math.cos(a), g = AIR.groundAt(sim, x, y), h = i % 2 ? AR.high : AR.low;
      gates.push({ i, x, y, tx, ty, A: { x: x - ty * AR.width / 2, y: y + tx * AR.width / 2 }, B: { x: x + ty * AR.width / 2, y: y - tx * AR.width / 2 },
        g, zc: g + h, zlo: g + AR.lo, zhi: g + AR.hi });
    }
    /* the line the pilots fly: through every gate's middle, round once more than the laps, from the start's approach */
    const path        = [];
    const g0 = gates[0], back = { x: g0.x - g0.tx * AR.back, y: g0.y - g0.ty * AR.back };
    path.push(back);
    /* (each gate flown straight through: the line runs AR.lead before it and after it along its own way, as a pilot lines
       up for a gate before he reaches it; the turns are between the gates) */
    for (let l = 0; l <= AR.laps; l++) for (const g of gates) {
      path.push({ x: g.x - g.tx * AR.lead, y: g.y - g.ty * AR.lead, gate: g.i });
      path.push({ x: g.x, y: g.y, gate: g.i });
      path.push({ x: g.x + g.tx * AR.lead, y: g.y + g.ty * AR.lead, gate: (g.i + 1) % gates.length });
    }
    path.push({ x: g0.x + g0.tx * 800, y: g0.y + g0.ty * 800 });
    return { gates, path, laps: AR.laps, R, cx, cy };
  }

  /* an aeroplane in the air: parked as any, then its body made again where it flies, its engine running, its gear up */
  function inAir(sim     , mark        , id        , x        , y        , z        , angle        , V        )      {
    const rec = sim.planePark({ x, y, angle, mark, id, team: 0, load: { front: 0 }, gal: 40 });
    const b = W.body(mark, { x, y, z, angle, pitch: 0, roll: 0, speed: V });
    if (root.CinderC172 && mark.indexOf('c172') === 0) root.CinderC172.loadout(b, { front: 80, gal: 40 });
    b.ctl[W.CH.gear] = b.cmd[W.CH.gear] = 0; b.ctl[W.CH.valve] = b.cmd[W.CH.valve] = 1;
    for (const Pt of b.af.parts) for (const e of Pt.fx) if (e.def.name === 'propeller') b.s[e.off] = -1;
    rec.b = b; rec.hard = root.CinderWingsFly ? root.CinderWingsFly.hardPoints(b.af) : rec.hard;
    Object.assign(rec.hands, { gear: 0, brake: 0, throttle: 0.9, key: 3, mags: 1, master: 1, mix: 1, prop: 1, carb: 0, fuel: 3, avionics: 1, beacon: 1 });
    /* the throttle's channel where the running engine holds it (its charge for these hands, planes-engine.ts), so that the
       propeller settles on its first step with that power on its shaft: a body is made with every channel at rest, and a
       channel moves at its own rate (made at rest, both 172s settled at no power and stopped dead in a page's race) */
    const c0 = PL.commandsOf ? PL.commandsOf(rec, sim, 0) : null;
    if (c0 && c0.throttle != null) b.ctl[W.CH.throttle] = b.cmd[W.CH.throttle] = c0.throttle;
    W.write(b, rec.p); PL.fieldsOf(sim, rec);
    rec.state = 'flying';
    return rec;
  }
  /* a man of the battle in its left seat (a civilian, his own person, as the field's own pilot is) */
  function seatPilot(sim     , rec     , key        )      {
    if (sim.squads && !sim.squads.some((s     ) => s.key === key)) sim.squads.push({ key, team: 0, type: 'ASSAULT', initial: 1, index: 0, aggression: 0, flankSign: 1, vehicleCrew: true, aircrewOf: rec.id, noMerge: true });
    const AC = root.CinderAircrew, u = sim.newInfantry ? sim.newInfantry(0, 'RIFLE', key, { x: rec.p.x, y: rec.p.y }) : null;
    if (!u) return null;
    if (AC && AC.make) u.person = AC.make(sim, 0, rec.id + ':pilot');
    u.civilian = true; u.kitRole = 'aircrew'; u.intent = 'Racing ' + rec.id; u.roe = 'hold'; u.roeOrder = 'hold'; u.planePilotOf = rec.id;
    u.alive = false; u.editorRemoved = true; u.planeSeated = rec.id; u.manual = true;
    rec.seats[0] = u.id;
    return u;
  }

  function raceOn(sim     , spec     )       {
    const C = courseOf(sim), Fd = sim.airstrip, g0 = C.gates[0];
    const field = Fd && Fd.active ? { A: Fd.active.A, B: Fd.active.B, z: Fd.active.z, w: Fd.w, side: -1, race: C } : { A: g0, B: g0, z: g0.g, w: 30, side: -1, race: C };
    const racers        = [];
    const head = Math.atan2(g0.ty, g0.tx);
    const marks = ['c172rg'].concat(spec.rivals || AR.rivals);
    marks.forEach((mark        , k        ) => {
      const d = AR.back + k * AR.gap, x = g0.x - g0.tx * d + (k % 2 ? 1 : -1) * g0.ty * 20, y = g0.y - g0.ty * d - (k % 2 ? 1 : -1) * g0.tx * 20;
      const V = AR.startSpeed[mark] || 60, z = AIR.groundAt(sim, x, y) + AR.low;
      let rec     ;
      if (k === 0 && Fd && Fd.plane) {
        /* the field's own 172 and its pilot, already in its seat for the race */
        const old = sim.planes.find((r     ) => r.id === Fd.plane), C0 = sim.airstripCrew, u = C0 && C0.unit != null ? sim.unitById(C0.unit) : null;
        sim.planes.splice(sim.planes.indexOf(old), 1);
        rec = inAir(sim, mark, Fd.plane, x, y, z, head, V);
        if (u) { u.alive = false; u.editorRemoved = true; u.planeSeated = rec.id; u.path = []; u.goal = null; u.intent = 'Racing ' + rec.id; rec.seats[0] = u.id; }
        if (C0) C0.phase = 'seated';
      } else {
        rec = inAir(sim, mark, (mark.indexOf('c172') === 0 ? 'N4721K' : 'G-RACE') + (k > 2 ? '-' + k : ''), x, y, z, head, V);
        seatPilot(sim, rec, 'RACE ' + rec.id);
      }
      sim.planeFly(rec, Object.assign({}, field), { unit: rec.seats[0] != null ? rec.seats[0] : -1, phase: 'race' });
      racers.push({ id: rec.id, mark, gate: 0, lap: 0, passed: 0, misses: 0, laps: [], lapStart: null, start: null, finished: null, place: k + 1, last: { x: rec.p.x, y: rec.p.y, z: rec.p.z }, out: null });
    });
    sim.airRace = { course: C, racers, started: sim.time || 0, over: false, book: [] };
    if (sim.log) sim.log('THE RACE', racers.length + ' aeroplanes, ' + C.gates.length + ' gates, ' + C.laps + ' laps: ' + racers.map((r) => r.id + ' (' + (PL.markOf ? PL.markOf({ mark: r.mark }).name : r.mark) + ')').join(', ') + '.');
  }

  /* where a segment p0-p1 crosses a gate's line, its share along A-B and its height there (null if it does not cross it) */
  function crossing(g     , p0     , p1     )      {
    const sd = (p     ) => (p.x - g.x) * g.tx + (p.y - g.y) * g.ty;
    const a = sd(p0), b = sd(p1);
    if (!(a < 0 && b >= 0)) return null;
    const t = a / (a - b), x = p0.x + (p1.x - p0.x) * t, y = p0.y + (p1.y - p0.y) * t, z = p0.z + (p1.z - p0.z) * t;
    const s = ((x - g.A.x) * (g.B.x - g.A.x) + (y - g.A.y) * (g.B.y - g.A.y)) / (AR.width * AR.width);
    return { s, z, off: Math.hypot(x - g.x, y - g.y) };
  }

  function step(sim     )       {
    const R = sim.airRace; if (!R || R.over) return;
    const G = R.course.gates, n = G.length;
    for (const r of R.racers) {
      if (r.finished != null || r.out) continue;
      const rec = sim.planes.find((q     ) => q.id === r.id);
      if (!rec || rec.crashed) { if (!r.out) { r.out = rec && rec.crashed ? rec.crashed : 'gone'; if (sim.log) sim.log('THE RACE', r.id + ' is out: ' + r.out + '.'); } continue; }
      const now = { x: rec.p.x, y: rec.p.y, z: rec.p.z }, g = G[r.gate % n];
      /* (only where he is near the gate: the ring's line through it reaches round the other side too) */
      const c = Math.hypot(now.x - g.x, now.y - g.y) < 1500 ? crossing(g, r.last, now) : null;
      if (c) {
        const inside = c.s >= 0 && c.s <= 1 && c.z >= g.zlo && c.z <= g.zhi;
        if (!inside) { r.misses++; if (sim.log) sim.log('THE RACE', r.id + ' misses gate ' + (g.i + 1) + ' (' + Math.round(c.off) + ' m off its middle, ' + Math.round((c.z - g.g) / FT) + ' ft over its ground): ' + AR.penalty + ' s on his time.'); }
        if (r.start == null && r.gate === 0) { r.start = sim.time; r.lapStart = sim.time; }
        r.gate++; r.passed++;
        if (r.gate % n === 0 && r.gate > 0) {
          const t = sim.time - r.lapStart; r.laps.push(t); r.lapStart = sim.time; r.lap++;
          if (sim.log) sim.log('THE RACE', r.id + ' lap ' + r.lap + ' in ' + t.toFixed(1) + ' s.');
          if (r.lap >= R.course.laps) {
            r.finished = sim.time - r.start + r.misses * AR.penalty;
            if (sim.log) sim.log('THE RACE', r.id + ' finishes in ' + r.finished.toFixed(1) + ' s' + (r.misses ? ' (' + r.misses + ' gate' + (r.misses > 1 ? 's' : '') + ' missed)' : '') + '.');
          }
        }
      }
      r.last = now;
    }
    /* the places: finished by time; the rest by gates passed and then by how near the next gate */
    const key = (r     ) => {
      if (r.finished != null) return -1e9 + r.finished;
      if (r.out) return 1e9;
      const rec = sim.planes.find((q     ) => q.id === r.id), g = G[r.gate % n];
      return -r.passed * 1e5 + (rec ? Math.hypot(rec.p.x - g.x, rec.p.y - g.y) : 1e5);
    };
    R.racers.slice().sort((a     , b     ) => key(a) - key(b)).forEach((r     , i        ) => { r.place = i + 1; });
    if (R.racers.every((r     ) => r.finished != null || r.out)) {
      R.over = true;
      const order = R.racers.slice().sort((a     , b     ) => a.place - b.place);
      if (sim.log) sim.log('THE RACE', 'Over. ' + order.map((r     ) => r.place + '. ' + r.id + (r.finished != null ? ' ' + r.finished.toFixed(1) + ' s' : ' (' + r.out + ')')).join('; ') + '.');
    }
  }

  const setupBefore = P.setup;
  P.setup = function (         )      {
    const r = setupBefore.apply(this, arguments);
    this.airRace = null;
    const spec = AR.on === true && S.settings && S.settings.c172 && S.settings.c172.race;
    if (spec && this.airstrip && this.planePark) raceOn(this, typeof spec === 'object' ? spec : {});
    return r;
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'planes.race', reads: ['planes'], writes: ['race'], phase: 'end', after: ['planes.fly'],
    when: (sim     ) => !!sim.airRace && !sim.airRace.over,
    run(sim     ) { step(sim); },
  });
  /* FLY THE RACE's settings: the field's, with the race */
  S.airRaceSettings = function (spec      )      {
    const o = S.c172Settings ? S.c172Settings({}) : {};
    o.mapSize = 6000; o.c172 = Object.assign(o.c172 || {}, { race: Object.assign({}, spec || {}) });
    return o;
  };
  root.CinderAirRace = { model: AR, courseOf, crossing, step };
  if (typeof module !== 'undefined') module.exports = root.CinderAirRace;
})(typeof globalThis !== 'undefined' ? globalThis : this);
