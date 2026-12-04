/* GENERATED from src/race.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* race.ts (The race 7.91: the road network, piece 3) — racing other cars and motorcycles round the ring, through its
   traffic.

   RACE THE RING (battlefield-ui.js; settings.race { laps, rivals }): the ride on the ring (ride.ts) with rivals on a grid
   round the rider, racing round the ring through its traffic.
     THE RACERS   battle vehicles of their classes (RC.mix: motorcycles and cars), each with a driver of the battle's own (a
                  civilian, his skill his own), driven by the traffic's own law (traffic.ts: the following, the lane
                  changes) with a racer's figures in a motorist's place: the speed his machine can do, as much of it as
                  his skill dares (RC.top by class); a short time gap; a stand's gap of 2 m; his machine's pull; brakes
                  as hard as he dares; no politeness to anyone and no keeping to the right; a lane change for the least
                  gain, and a cut-in as hard as the man behind him can brake (c.mob). A bend holds him only as the grip
                  he dares does (driver.ts).
     THE GRID     rows of three across the carriageway, RC.row apart, the rider in the front row's middle, in room
                  cleared of the ring's stream (RC.room); rolling at the stream's own speed, held to it till the start,
                  RC.start s after the ride is laid (a rolling start: the traffic is never stopped for them).
     THE BUBBLE   the traffic is kept round every racer, not only round the rider (traffic.ts centresOf).
     THE BOOK     each racer's distance along the ring since the start (his stations' steps, the short way round), his
                  laps, his place by distance, his gap to the leader where the leader passed the same point (the clock
                  then and now, every 100 m), his laps' times; a line in the log as the leader starts each lap, at each
                  finish and at each crash; the race over when every racer still running has finished.
   Deterministic: the rivals' kinds and figures from the battle's seed and their own names, no dice of the battle's. Figures
   EST. S.raceRingModel.on false: settings.race is ignored and a ride is a ride. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const clamp = (x        , a        , b        ) => (x < a ? a : x > b ? b : x);

  const RC      = S.raceRingModel = S.raceRingModel || {
    on: true,
    /* the rivals, the laps, the rows' spacing (m), the seconds to the start */
    rivals: 5, laps: 3, row: 14, start: 5,
    /* the grid's room, clear of the stream: ahead of the front row, behind the last (m) */
    room: [40, 30],
    /* what the rivals ride and drive, by share */
    mix: [['sportbike', 0.45], ['saloon', 0.35], ['trailbike', 0.2]],
    /* untrained to elite (a + (b - a) skill, EST): the speed he takes his machine to (km/h); its pull (m/s^2); his time gap
       (s); how hard he likes to brake (m/s^2) */
    top: { sportbike: [235, 290], saloon: [175, 205], trailbike: [140, 170], van: [140, 160] },
    pull: { sportbike: [3.5, 6], saloon: [2.2, 3.2], trailbike: [2.5, 4], van: [1.6, 2.2] },
    T: [0.9, 0.45], s0: 2, b: [4, 6.5],
    /* his lane changes (traffic.ts MOBIL): no keeping right, the least gain worth a change (m/s^2), the hardest the man he
       cuts in front of may have to brake (m/s^2) */
    mob: { keep: 0, thr: 0.05, bSafe: 6 },
    stats: { races: 0 },
  };

  /* a text's number in [0, 1): FNV-1a, then murmur3's finish (FNV alone left the high bits of 'seed:racer:0' to ':4' so
     alike that every rival of a battle rode the same machine) */
  function hash(text        )         {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  const band = (ab          , s        ) => ab[0] + (ab[1] - ab[0]) * s;
  const nameOf = (v     ) => (v && v.crew && v.crew[0] && v.crew[0].name) || (v ? 'car ' + v.id : '?');

  /* the race laid on a ride on the ring just set up */
  function lay(sim     , want     )       {
    const X = S.traffic, rv = sim.ride.v, rc = rv.traffic, M = sim.motorway;
    /* the ring's stream laid first, so that the grid's room is cleared of it (laid after, at the first step, its cars came
       down behind the grid at the stream's 120 km/h, and two ran into the back row held at 90) */
    const T = X && X.layLoop ? X.layLoop(sim) : X && X.stateOf ? X.stateOf(sim) : null;
    if (!T || !rc || !rc.st || !rc.st.loop) return;
    /* rolling at the stream's own speed till the start, so that it neither closes on the grid from behind nor is run into
       ahead (25 m/s when the ring has no stream) */
    const hold = T.steady && T.steady.v > 0 ? T.steady.v : 25;
    const st = rc.st, dir = rc.dir, n = clamp(Math.round(want.rivals != null ? want.rivals : RC.rivals), 0, 11), laps = clamp(Math.round(want.laps || RC.laps), 1, 20);
    /* the grid: the front row beside the rider, then rows of three behind */
    const slots             = [[0, 0], [0, 2]];
    for (let r = 1; slots.length < n; r++) for (const l of [1, 0, 2]) slots.push([r, l]);
    /* its room: what of the stream stands where the grid goes, from RC.room[0] ahead of the front row to RC.room[1] behind
       the last, is let go (the stream is laid by its density, and a rival put down on a car of it was in it at once: in
       moderate traffic a sportbike was thrown at 107 km/h at 1.4 s, a saloon ran into him, and the two wrecks and their men
       held the ring's traffic for the rest of the race) */
    const back = (slots.length ? slots[slots.length - 1][0] : 0) * RC.row + RC.room[1];
    for (let i = T.cars.length - 1; i >= 0; i--) {
      const k = T.cars[i];
      if (k === rc || k.st !== st || k.dir !== dir) continue;
      const d = X.along(st, rc.s, k.s) * dir;
      if (d > -back && d < RC.room[0]) X.gone(sim, T, i);
    }
    const racers        = [{ c: rc, v: rv, kind: sim.ride.kind, rider: true }];
    for (let i = 0; i < n; i++) {
      const [row, lane] = slots[i], u = hash((sim.seed || 1) + ':racer:' + i);
      let kind = RC.mix[0][0], acc = 0;
      for (const [k, w] of RC.mix) { acc += w; if (u < acc) { kind = k; break; } }
      let L      = null;
      for (const l of T.lanes) if (l.st === st && l.dir === dir && l.lane === lane) L = l;
      if (!L) continue;
      const q = rc.s - dir * row * RC.row, p = X.at(st, q, X.laneOff(M, dir, lane));
      const v = sim.makeVehicle(0, kind, { x: p.x, y: p.y, angle: DM.atan2(p.uy * dir, p.ux * dir), civilian: true }, 'RACER ' + (i + 1));
      if (!v) continue;
      v.path = []; v.placeHeld = true; v.civilian = true;
      for (const cr of v.crew || []) cr.civilian = true;
      const c = X.adopt(sim, T, v, L, q, hold, kind);
      c.loop = true;
      racers.push({ c, v, kind, rider: false });
    }
    for (const R of racers) {
      R.c.racer = true; R.name = nameOf(R.v); R.dist = 0; R.last = R.c.s; R.lap = 0; R.lapAt = null; R.laps = []; R.marks = []; R.finished = null; R.out = null;
      /* held at the stream's speed till the start, in his own lane: the rider brought to it as the rivals are, and nobody
         changing lanes in the grid (the rider came at the ride's 90 km/h and the row behind ran up on him at 124) */
      R.c.v0 = hold; R.c.weigh = sim.time + RC.start;
      if (R.rider) R.c.start = hold;
    }
    sim.ringRace = { laps, startAt: sim.time + RC.start, started: false, over: false, racers, loop: st.loop, st, order: [], lead: null, leadLap: 0, finishers: [], hold };
    RC.stats.races++;
    if (sim.log) sim.log('THE RACE', laps + ' laps of the ring, ' + (laps * st.loop / 1000).toFixed(1) + ' km, ' + racers.length + ' starting: ' +
      racers.map((R) => R.name + ' (' + (((S.vehicleClasses[R.kind] && S.vehicleClasses[R.kind].name) || R.kind) + (R.rider ? ', the rider' : '')) + ')').join(', ') + '. A rolling start in ' + RC.start + ' s.');
  }

  /* the racer's figures, in place of a motorist's, at the start */
  function unleash(sim     , R     )       {
    const c = R.c, D = root.CinderDriver, sk = D && D.driverOf ? D.driverOf(sim, R.v).s : 0.5, kind = R.kind;
    const temper = hash(R.name + ':race');
    c.v0 = band(RC.top[kind] || RC.top.saloon, clamp(0.5 * sk + 0.5 * temper, 0, 1)) / 3.6;
    c.a = band(RC.pull[kind] || RC.pull.saloon, sk);
    c.T = band(RC.T, sk); c.s0 = RC.s0; c.b = band(RC.b, sk); c.p = 0;
    c.mob = { thr: RC.mob.thr, bSafe: RC.mob.bSafe, keep: RC.mob.keep };
  }

  /* the book, each step: the start, the distances, the laps, the places, the gaps, the finish */
  function book(sim     , dt        )       {
    const G = sim.ringRace, X = S.traffic;
    if (!G || G.over) return;
    if (!G.started) {
      if (sim.time < G.startAt) return;
      G.started = true; G.t0 = sim.time;
      for (const R of G.racers) { unleash(sim, R); R.last = R.c.s; R.lapAt = sim.time; }
      if (sim.log) sim.log('THE RACE', 'Away! ' + G.racers.length + ' racing ' + G.laps + ' laps of the ring.');
      return;
    }
    const L = G.loop * G.laps;
    for (const R of G.racers) {
      if (R.finished != null || R.out) continue;
      const c = R.c;
      if (!c || !R.v.traffic || R.v.editorRemoved) { R.out = 'gone'; continue; }
      if (c.crashed) { R.out = 'crashed'; if (sim.log) sim.log('THE RACE', R.name + ' is out: crashed on lap ' + (R.lap + 1) + '.'); continue; }
      if (R.v.riderOff) { R.out = 'came off'; if (sim.log) sim.log('THE RACE', R.name + ' is out: came off on lap ' + (R.lap + 1) + '.'); continue; }
      const d = X.along(c.st, R.last, c.s) * c.dir;
      R.last = c.s;
      R.dist += d;
      /* the clock at each 100 m he has raced: where the leader passed the same mark is where a gap is read */
      while (R.dist >= (R.marks.length + 1) * 100) R.marks.push(sim.time);
      const lap = Math.floor(Math.max(0, R.dist) / G.loop);
      if (lap > R.lap) {
        R.laps.push(sim.time - R.lapAt); R.lapAt = sim.time; R.lap = lap;
        if (R.dist >= L) {
          R.finished = sim.time - G.t0; G.finishers.push(R);
          if (sim.log) sim.log('THE RACE', R.name + ' finishes ' + ord(G.finishers.length) + ' in ' + clock(R.finished) + (G.finishers.length > 1 ? ', ' + (R.finished - G.finishers[0].finished).toFixed(1) + ' s behind' : ', the winner') + '.');
        }
      }
    }
    /* the places: the finished in their order, then by distance; the gap where the leader passed the same mark */
    const running = G.racers.filter((R     ) => R.finished == null && !R.out).sort((a     , b     ) => b.dist - a.dist);
    G.order = G.finishers.concat(running, G.racers.filter((R     ) => R.out));
    const lead = G.order[0];
    for (const R of running) { const k = R.marks.length; R.gap = R === lead || !lead || k === 0 || !lead.marks[k - 1] ? 0 : R.marks[k - 1] - lead.marks[k - 1]; }
    if (lead && lead.finished == null && lead.lap > G.leadLap) {
      G.leadLap = lead.lap;
      if (sim.log && lead.lap < G.laps) sim.log('THE RACE', 'Lap ' + (lead.lap + 1) + ' of ' + G.laps + ': ' + G.order.filter((R     ) => !R.out).slice(0, 6).map((R     , i        ) => (i + 1) + '. ' + R.name + (i && R.gap ? ' +' + R.gap.toFixed(1) + ' s' : '')).join(', ') + '.');
    }
    if (!running.length) {
      G.over = true;
      if (sim.log) sim.log('THE RACE', 'Over: ' + G.order.map((R     , i        ) => (i + 1) + '. ' + R.name + (R.finished != null ? ' ' + clock(R.finished) : ' (' + R.out + ')')).join(', ') + '.');
    }
    void dt;
  }
  function ord(n        )         { return n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'); }
  function clock(t        )         { const m = Math.floor(t / 60), s = t - 60 * m; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }

  const setupBefore = P.setup;
  P.setup = function (         )      {
    const r = setupBefore.apply(this, arguments);
    this.ringRace = null;
    const want = RC.on && S.settings && S.settings.race;
    if (want && this.ride && this.ride.ring && this.ride.v && this.ride.v.traffic) lay(this, typeof want === 'object' ? want : {});
    return r;
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'race.ring',
    reads: ['vehicles', 'vehicles.pose'], writes: ['vehicles.controls'],
    phase: 'end', after: ['traffic'],
    when: (sim     ) => !!sim.ringRace,
    run(sim     , dt        ) { book(sim, dt); },
  });
  S.raceRing = { model: RC, clock };
})(typeof globalThis !== 'undefined' ? globalThis : this);
