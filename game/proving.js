/* GENERATED from src/proving.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The proving ground (the haul, piece two) — the battle's lorries at work on every kind of road, to be watched.

   A lorry shows what it is on the road it has to use: a laden 3-tonner on a highway at 80 km/h, in a town's square
   corners on setts, over a crest on a country road, crawling up a gravel pass in its hairpins and down the other side,
   on a rutted track through a hollow. Nothing here drives it. The road is the battle's own (racing.ts lays it, in
   sections: each its width, surface, speed limit and the side a driver keeps to, sim.roads and the road beds that
   grade it into the hills), the lorry is its body (chassis.ts, its mass and centre from its parts and load: lorry.ts),
   and its driver is the battle's driver (driver.ts route), the one every convoy in a fight has: he is handed the road
   ahead, as the convoy escort hands it (mode-escort.js), as far as where he must stop, and keeps to it.

     THE COURSE    One loop of 7.8 km on a field of 3.1 by 1.6 km (S.circuits.proving): the highway (a one-way
                   carriageway of two lanes, 80 km/h, past a hill), the slip road, the town (square corners on setts,
                   30 km/h), the country road (rolling, S-bends, 60 km/h), the pass (gravel, 40 km/h, over a ridge 51 m up in
                   switchbacks, hairpins of 14 m widened to 9 m, and down the other side, grades to 9 per cent) and the track (dirt, not
                   graded: its hummocks and hollows and a dip, 25 km/h). Laid by the circuit's own machinery
                   (racing.ts layout): straights and arcs, two of the straights left free and found so the loop closes.
     THE DRIVER    Each lorry's own, from untrained to elite (crew.driving, the battle's figure driver.ts reads: how
                   late he acts, how much of the grip and of what keeps the lorry on its wheels he dares in a bend).
                   Handed the lane ahead from 6 m on to the scan's end (170 m) or to the lorry ahead less the gap he
                   keeps (its length and his, 12 m and a second and a half at his speed), so he follows and stops short
                   as he would for a stopped convoy; and the speed: the limit where he is and each limit ahead, slowed
                   for in time at 1.2 m/s^2. The bends' speeds, the grade and the ground ahead are his own reading.
     THE BOOK      sim.proving: each lorry's place round the loop, its rounds, its time in each section and its best
                   speed there; what happened (a round done, stuck, off the road, over on its side).

   Deterministic: no dice. Figures EST unless said. Off (S.provingModel.on false) or without the chassis: nothing. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  const PG      = {
    on: true,
    lead: 6,          // m: the road handed to the driver begins this far ahead of him (a lorry a little off its lane rejoins it ahead)
    scan: 170,        // m of road ahead he is handed
    step: 2,          // m between its points
    gap: 12,          // m he stands behind the lorry ahead, bumper to bumper
    headway: 1.5,     // s more of gap at his speed
    slow: 1.2,        // m/s^2 he slows at for a lower limit ahead (a gentle stop, an eighth of a g)
    stuck: 30,        // s without progress: he is stuck (said in the book)
    tipped: 50,       // degrees of roll: on its side
    stats: { steps: 0 },
  };
  S.provingModel = PG;
  const live = () => !!(PG.on && S.chassisModel && S.chassisModel.on && S.circuit);

  /* ---- the course (racing.ts lays it: sections, relief, rough beds) ------------------------------------------------ */

  const COURSE = {
    key: 'proving', name: 'The proving ground', margin: 200, free: ['A', 'B'], sf: 0,
    sections: {
      highway: { name: 'the highway', w: 7.5, lanes: 2, keep: 'left', surf: 'asphalt', lim: 80, verge: 6 },
      slip: { name: 'the slip road', w: 6.5, keep: 'left', surf: 'asphalt', lim: 50, verge: 3 },
      town: { name: 'the town', w: 8, keep: 'left', surf: 'setts', lim: 30, verge: 0 },
      country: { name: 'the country road', w: 6.2, keep: 'left', surf: 'asphalt', lim: 60, verge: 2 },
      pass: { name: 'the pass', w: 5.5, keep: 'left', surf: 'gravel', lim: 40, verge: 0 },
      track: { name: 'the track', w: 4.5, keep: 'left', surf: 'dirt', lim: 25, verge: 0, track: true },
    },
    parts: [
      { sec: 'highway', segs: [['S', 850], ['A', 900, -12], ['S', 350], ['A', 900, 12], ['S', 650]] },
      { sec: 'slip', segs: [['A', 160, -90], ['S', 80]] },
      { sec: 'town', segs: [['A', 14, -90], ['S', 100], ['A', 14, 90], ['S', 'B'], ['A', 14, 90], ['S', 90], ['A', 14, -90], ['S', 100]] },
      { sec: 'country', segs: [['A', 150, -90], ['S', 250], ['A', 120, 35], ['S', 160], ['A', 120, -70], ['S', 160], ['A', 120, 35], ['S', 'A']] },
      /* up the east face in switchbacks, legs 35 degrees off the face's level so they climb at 7-9 per cent, over the col
         between the two hills (segment 10) and down the west face the same way */
      /* (its hairpins widened to 9 m and the bends at the col to 7 m: a mountain road is, for the lorries) */
      { sec: 'pass', segs: [['S', 120], ['A', 40, 55, { w: 7 }], ['S', 190], ['A', 14, -110, { w: 9 }], ['S', 190], ['A', 14, 110, { w: 9 }], ['S', 190], ['A', 14, -110, { w: 9 }], ['S', 190], ['A', 40, 55, { w: 7 }], ['S', 80],
        ['A', 40, -55, { w: 7 }], ['S', 190], ['A', 14, 110, { w: 9 }], ['S', 190], ['A', 14, -110, { w: 9 }], ['S', 190], ['A', 40, 55, { w: 7 }], ['S', 100]] },
      { sec: 'track', segs: [['A', 40, -90], ['S', 350], ['A', 120, 20], ['S', 150], ['A', 120, -20], ['S', 200], ['A', 40, -90], ['S', 250]] },
    ],
    relief: [
      /* (two hills either side of the col; 42 m each, so the face's slope is about a tenth and a hairpin, which climbs two
         thirds of the face it turns on, about 7 per cent: at 55 m the hairpins graded to 16-22 per cent across a 10 degree
         tilt, and the 21 t low-loader stood in one with its wheels spinning while the lorries queued behind it) */
      { sec: 'pass', at: 10, off: 330, r: 700, h: 42 },
      { sec: 'pass', at: 10, off: -330, r: 700, h: 42 },
      { sec: 'highway', u: 0.5, off: -260, r: 480, h: 10 },
      { sec: 'country', u: 0.35, off: -150, r: 300, h: 9 },
      { sec: 'country', u: 0.7, off: 170, r: 250, h: -4 },
      { sec: 'track', u: 0.3, off: 0, r: 30, h: -2.2 },
      { rough: 'track', every: 14, off: 1.4, r: [2.5, 5.5], h: [-0.45, 0.35] },
    ],
  };
  PG.course = COURSE;
  /* registered with the circuits once racing.js has run (it loads first: index.html) */
  if (S.circuits && !S.circuits.proving) S.circuits.proving = COURSE;

  /* ---- the fleet ---------------------------------------------------------------------------------------------------- */

  /* Who drives what, carrying what: skill 0 untrained to 1 elite (racing.ts's bands); `load` kg in the body (lorry.ts
     aboardOf), `fill` the share of a tanker's or a tender's tanks. Spaced evenly round the loop in this order. */
  PG.fleets = {
    mixed: [
      { cls: 'lorry', skill: 0.75, load: { kg: 3000, what: 'three tonnes of ammunition boxes' } },
      { cls: 'truck', skill: 0.4, load: { kg: 1800, what: 'stores, 1.8 t' } },
      { cls: 'bowser', skill: 0.9, fill: 1 },
      { cls: 'lorry', skill: 0.1, load: null },
      { cls: 'lowloader', skill: 0.7, load: { kg: 11000, what: 'an 11 t excavator', h: 2.6, len: 5.5 } },
      { cls: 'tender', skill: 0.6, fill: 1 },
      { cls: 'truck', skill: 0.2, load: null },
      { cls: 'lorry', skill: 0.4, load: { kg: 1500, what: 'rations and water, 1.5 t' } },
    ],
    laden: [
      { cls: 'lorry', skill: 0.4, load: { kg: 3000, what: 'three tonnes of ammunition boxes' } },
      { cls: 'lorry', skill: 0.4, load: { kg: 3000, what: 'three tonnes of ammunition boxes' } },
      { cls: 'lorry', skill: 0.4, load: { kg: 3000, what: 'three tonnes of ammunition boxes' } },
      { cls: 'truck', skill: 0.4, load: { kg: 2500, what: 'stores, 2.5 t' } },
      { cls: 'bowser', skill: 0.4, fill: 1 },
      { cls: 'lowloader', skill: 0.4, load: { kg: 14000, what: 'a 14 t dozer', h: 2.8, len: 5 } },
    ],
    drivers: [
      { cls: 'lorry', skill: 0, load: { kg: 3000, what: 'three tonnes, untrained' } },
      { cls: 'lorry', skill: 0.4, load: { kg: 3000, what: 'three tonnes, trained' } },
      { cls: 'lorry', skill: 0.7, load: { kg: 3000, what: 'three tonnes, skilled' } },
      { cls: 'lorry', skill: 1, load: { kg: 3000, what: 'three tonnes, elite' } },
    ],
    /* (articulated) tractor units drawing their semi-trailers (`trailer`: its class; the load and fill are the trailer's) */
    artics: [
      { cls: 'tractor', trailer: 'semiflat', skill: 0.7, load: { kg: 20000, what: '20 t of steel beams', h: 1.0 } },
      { cls: 'tractor', trailer: 'semivan', skill: 0.5, load: { kg: 14000, what: '14 t of stores on pallets', h: 2.2 } },
      { cls: 'tractor', trailer: 'semitank', skill: 0.85, fill: 1 },
      { cls: 'tractor', trailer: 'semilow', skill: 0.7, load: { kg: 14000, what: 'a 14 t dozer', h: 2.8, len: 5 } },
      { cls: 'tractor', trailer: 'semiflat', skill: 0.3, load: null },
    ],
    /* a road at work: rigid lorries and artics together */
    road: [
      { cls: 'tractor', trailer: 'semivan', skill: 0.6, load: { kg: 16000, what: '16 t of stores on pallets', h: 2.2 } },
      { cls: 'lorry', skill: 0.75, load: { kg: 3000, what: 'three tonnes of ammunition boxes' } },
      { cls: 'tractor', trailer: 'semitank', skill: 0.8, fill: 1 },
      { cls: 'truck', skill: 0.4, load: { kg: 1800, what: 'stores, 1.8 t' } },
      { cls: 'tractor', trailer: 'semilow', skill: 0.7, load: { kg: 11000, what: 'an 11 t excavator', h: 2.6, len: 5.5 } },
      { cls: 'bowser', skill: 0.9, fill: 1 },
      { cls: 'tractor', trailer: 'semiflat', skill: 0.5, load: { kg: 18000, what: '18 t of steel beams', h: 0.9 } },
    ],
  };
  const LEVEL = (s        ) => (s < 0.2 ? 'untrained' : s < 0.55 ? 'trained' : s < 0.85 ? 'skilled' : 'elite');
  /* each lorry's colour on the board and its doors' number */
  const COLOURS = ['#2a4fa3', '#b3302a', '#2f7d43', '#c98a1c', '#7a3fa0', '#1f8a8a', '#d0661f', '#5a5f66', '#c2407a', '#6f8f1f'];

  /* ---- the course's lane: a point a driver keeps to, at a station of the loop ---------------------------------------- */

  /* The line a lorry driver keeps: his lane, eased across over 30 m where the road widens or narrows (a widened
     hairpin). Nothing more: the battle's driver steers his rear axle along the line he is handed (driver.ts, pure pursuit
     from the rear axle), so a long lorry's front swings out round a bend by itself, by about L^2 / 2R (0.6 m for the
     3-tonner's 4 m in a 14 m hairpin). Pushing the line itself out to the road's edge in hairpins, as tried first, put
     the fronts over the pass's outer edge: a full bowser went down the embankment and over on its side. */
  const OUT = { spread: 30 };
  function haulLane(T     )               {
    if (T._haulLane) return T._haulLane;
    const N = T.N, out = new Float64Array(N), w = Math.max(1, Math.round(OUT.spread / T.ds));
    for (let i = 0; i < N; i++) { let sum = 0; for (let o = -w; o <= w; o++) sum += T.lane[((i + o) % N + N) % N]; out[i] = sum / (2 * w + 1); }
    return (T._haulLane = out);
  }
  /* (the hill round) His own lane, by his lorry's width: on a narrow road a driver keeps his outer wheels a margin inside
     the edge, whatever the quarter-line says. Before, every lorry kept a quarter of the road's width off its middle, and
     on the pass's 5.5 m that left the low-loader's outer wheels 0.35 m from the edge; his line strays about that much,
     an outer front wheel went off onto the embankment 34 m before a hairpin, the front axle danced (3 to 54 kN), its
     brakes locked it and he could not turn (design-work/haul/lowprobe.cjs). The room: half the narrowest road within the
     lane's own 30 m either way, less his half width and the margin, eased over the same 30 m so a narrowing never makes
     his line jump. */
  const EDGE = 0.45;    // m his outer wheels keep inside the road's edge (EST: a driver's nearside on a narrow road)
  function haulLaneFor(T     , half        )               {
    const key = Math.round(half * 20), C = T._haulLanes || (T._haulLanes = {});
    if (C[key]) return C[key];
    const N = T.N, base = haulLane(T), w = Math.max(1, Math.round(OUT.spread / T.ds)), room = new Float64Array(N), out = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      let m = Infinity;
      for (let o = -w; o <= w; o++) m = Math.min(m, T.W[((i + o) % N + N) % N]);
      room[i] = Math.max(0, m / 2 - key / 20 - EDGE);
    }
    for (let i = 0; i < N; i++) {
      let sum = 0;
      for (let o = -w; o <= w; o++) sum += room[((i + o) % N + N) % N];
      out[i] = Math.sign(base[i]) * Math.min(Math.abs(base[i]), sum / (2 * w + 1));
    }
    return (C[key] = out);
  }
  /* his half width over the tyres' outer walls, from the body (each wheel's place plus half its contact patch) */
  function halfOf(v     )         {
    const b = v && v._ch;
    if (!b || !b.wheels || !b.wheels.length) return v && v.h ? v.h / 2 : 1.25;
    let h = 0;
    for (const W of b.wheels) h = Math.max(h, Math.abs(W.y) + (W.bw || 0.3) / 2);
    return h;
  }
  function laneXY(T     , s        , out          , half         )           {
    const N = T.N, f = ((s / T.ds) % N + N) % N, i = Math.floor(f), j = (i + 1) % N, u = f - i;
    const x = T.x[i] + (T.x[j] - T.x[i]) * u, y = T.y[i] + (T.y[j] - T.y[i]) * u;
    let da = T.a[j] - T.a[i]; da = DM.atan2(DM.sin(da), DM.cos(da));
    const HL = half != null ? haulLaneFor(T, half) : haulLane(T), a = T.a[i] + da * u, o = HL[i] + (HL[j] - HL[i]) * u;
    out[0] = x - DM.sin(a) * o; out[1] = y + DM.cos(a) * o;
    return out;
  }
  const P2 = [0, 0];
  /* (articulated) how far behind its tractor's middle a coupled trailer's tail reaches: the tractor's middle to its fifth
     wheel, and the kingpin to the trailer's tail (13.1 m for a 13.6 m trailer) */
  function rearOf(sim     , v     , tr     )         {
    const api = S.chassisModel && S.chassisModel.api, ct = sim.vehicleClass ? sim.vehicleClass(v) : null, cl = sim.vehicleClass ? sim.vehicleClass(tr) : null;
    const rt = api && api.runOf && ct ? api.runOf(ct) : null, rl = api && api.runOf && cl ? api.runOf(cl) : null;
    if (!rt || !rt.fifth || !rl || !rl.king) return (tr.w || 13.6) + 1;
    return -rt.fifth.x + rl.king.x + ((cl && cl.w) || tr.w || 13.6) / 2;
  }

  /* ---- the scene ----------------------------------------------------------------------------------------------------- */

  P.provingSetup = function (           opts     ) {
    opts = opts || {};
    const T = S.circuit.layout('proving');
    this.map = { w: T.map.w, h: T.map.h };
    this.objects = []; this.buildings = []; this.zones = [];
    this.relief = T.relief.map((f     ) => ({ x: f.x, y: f.y, r: f.r, h: f.h, circuit: true })); this._reliefIdx = null; this._reliefMax = null;
    this.roads = T.roads.map((r     ) => ({ ...r, points: r.points.map((p          ) => [p[0], p[1]]) })); this._roadIx = null;
    this.grounds = T.ground.map((g     ) => ({ ...g, poly: g.poly ? g.poly.map((p          ) => [p[0], p[1]]) : undefined, line: g.line ? g.line.map((p          ) => [p[0], p[1]]) : undefined }));
    this._sward = null;
    this.vehicles = [];
    this.mapStyle = 'THE PROVING GROUND';
    if (this.rebuildSpatial) this.rebuildSpatial();
    const list        = Array.isArray(opts.fleet) ? opts.fleet : PG.fleets[opts.fleet || 'mixed'] || PG.fleets.mixed;
    const n = list.length, lorries        = [];
    list.forEach((f     , k        ) => {
      /* evenly round the loop, the first a little past the start, each on its lane facing along it */
      const s = ((T.L * k) / n + 30) % T.L;
      laneXY(T, s, P2);
      const i = Math.round(s / T.ds) % T.N;
      const v = this.makeVehicle(0, f.cls, { x: P2[0], y: P2[1], angle: T.a[i] }, 'haul-' + (k + 1));
      v.path = []; v.haulNo = k + 1;
      /* (articulated) its trailer, loaded, coupled square behind it (chassis.ts hitchTrailer): the load and the fill are
         the trailer's; it is the battle's vehicle too, and nobody drives it */
      let tr      = null;
      if (f.trailer) {
        tr = this.makeVehicle(0, f.trailer, { x: P2[0], y: P2[1], angle: T.a[i] }, 'haul-' + (k + 1) + '-trailer');
        tr.path = []; tr.haulNo = k + 1;
        if (f.load) tr.load = { ...f.load };
        if (f.fill != null) tr.fill = f.fill;
        if (!this.hitchTrailer || !this.hitchTrailer(v, tr)) { this.vehicles.splice(this.vehicles.indexOf(tr), 1); tr = null; }
      } else {
        if (f.load) v.load = { ...f.load };
        if (f.fill != null) v.fill = f.fill;
      }
      v.ctl = { throttle: 0, brake: 1, steer: 0, dir: 1, handbrake: false };
      const skill = clamp(f.skill != null ? f.skill : 0.5, 0, 1);
      const crew = this.vehicleDriver ? this.vehicleDriver(v) : null;
      if (crew) crew.driving = skill;
      const cls = this.vehicleClass ? this.vehicleClass(v) : {};
      lorries.push({
        no: k + 1, vid: v.id, cls: f.cls, name: (crew && crew.name) || 'Driver ' + (k + 1), skill, level: LEVEL(skill), colour: COLOURS[k % COLOURS.length],
        what: f.load ? f.load.what : f.fill != null ? (f.fill >= 1 ? 'full' : Math.round(100 * f.fill) + ' per cent') : 'empty', len: v.w || cls.w || 6,
        /* (articulated) how far it reaches ahead of and behind where it is reckoned (its tractor's middle): a trailer's tail
           is 13 m back */
        tid: tr ? tr.id : null, trailer: f.trailer || null, front: (v.w || cls.w || 6) / 2, rear: tr ? rearOf(this, v, tr) : (v.w || cls.w || 6) / 2,
        s, i, prog: 0, speed: 0, top: 0, rounds: 0, roundT0: this.time, last: null                 , best: null                 ,
        sec: T.sec[i], secT0: this.time, secWhole: false, secTimes: {}                            , secTop: {}                          ,
        mode: 'start', lastProg: 0, lastProgT: this.time, stuck: false, off: 0, tipped: false, events: 0,
      });
    });
    this.proving = { course: 'proving', name: T.name, L: T.L, t0: this.time, lorries, events: []          };
    for (const L of lorries) { const v = this.vehicles.find((u     ) => u.id === L.vid); if (v) locate(T, L, v, true, 0); }
    note(this, this.proving, T.name + ': ' + n + ' lorries on ' + (T.L / 1000).toFixed(1) + ' km of ' + T.sections.map((q     ) => q.name).join(', '));
    return this.proving;
  };
  /* the scene from the settings (proving-ui.js launches the sandbox's barren field with settings.proving) */
  const baseSetup = P.setup;
  P.setup = function (         ) {
    const r = baseSetup.apply(this, arguments);
    const st = S.settings || {};
    this.proving = null;
    if (live() && st.proving) {
      this.provingScene = true;
      if (this.mode === 'sandbox') { this.autoplay = true; this.operationLimit = Infinity; }
      this.weather = st.weather && st.weather !== 'seeded' ? st.weather : 'CLEAR';
      this.provingSetup(typeof st.proving === 'object' ? st.proving : {});
    }
    return r;
  };

  /* ---- where a lorry is on the loop ---------------------------------------------------------------------------------- */

  /* its station: the nearest of the lane's samples about the last (the whole loop the first time or when far from it);
     its progress round the loop credited at most what its speed carries it (a lorry put somewhere else is not a round) */
  function locate(T     , L     , v     , first         , dt        )       {
    const N = T.N;
    let best = L.i, bd = Infinity;
    const HL = haulLane(T);
    const near = (i0        , w        ) => {
      for (let o = -w; o <= w; o++) {
        const i = ((i0 + o) % N + N) % N, a = T.a[i], lo = HL[i], x = T.x[i] - DM.sin(a) * lo, y = T.y[i] + DM.cos(a) * lo;
        const dx = v.x - x, dy = v.y - y, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = i; }
      }
    };
    near(L.i, 60);
    if (first || bd > 40 * 40) { bd = Infinity; near(0, N >> 1); }
    const i = best, ca = DM.cos(T.a[i]), sa = DM.sin(T.a[i]);
    const s = ((i * T.ds + (v.x - T.x[i]) * ca + (v.y - T.y[i]) * sa) % T.L + T.L) % T.L;
    if (first) { L.i = i; L.s = s; L.off = 0; return; }
    let d = s - L.s;
    if (d > T.L / 2) d -= T.L; else if (d < -T.L / 2) d += T.L;
    const b = v._ch, sp = b ? Math.sqrt(b.vx * b.vx + b.vy * b.vy) : 0;
    L.prog += clamp(d, -sp * dt * 1.1 - 0.05, sp * dt * 1.1 + 0.05);
    L.i = i; L.s = s; L.d2 = bd;
  }
  /* how far ahead of L the lorry Q is round the loop, (0, L] */
  const aheadOf = (T     , L     , Q     ) => { const d = ((Q.s - L.s) % T.L + T.L) % T.L; return d <= 0 ? T.L : d; };

  /* ---- the driving ------------------------------------------------------------------------------------------------- */

  /* The speed he may go: the limit where he is, and each one ahead slowed for in time at PG.slow. */
  function limitAhead(T     , s        , u        )         {
    let top = Infinity;
    const reach = Math.min(250, 20 + u * u / (2 * PG.slow));
    for (let m = 0; m <= reach; m += 4) {
      const i = Math.round(((s + m) % T.L + T.L) % T.L / T.ds) % T.N, lim = T.lim[i];
      if (!isFinite(lim)) continue;
      top = Math.min(top, Math.sqrt(lim * lim + 2 * PG.slow * m));
    }
    return top;
  }
  const ROUTE                                  = [];
  function drive(sim     , T     , R     , L     , v     , dt        )       {
    const b = v._ch, u = b ? Math.sqrt(b.vx * b.vx + b.vy * b.vy) : 0;
    /* the lorry ahead of him round the loop, and how much road he has before he must stand behind it */
    let room = PG.scan;
    for (const Q of R.lorries) {
      if (Q === L || Q.gone) continue;
      const d = aheadOf(T, L, Q) - (Q.rear != null ? Q.rear : Q.len / 2) - (L.front != null ? L.front : L.len / 2) - PG.gap - PG.headway * u;
      if (d < room) room = d;
    }
    if (room < PG.lead + 1) { sim.chassisDrive(v, [], {}, dt); L.mode = 'waiting'; return; }
    /* the road he is handed: his lane from PG.lead ahead to the end of that room, a point every PG.step */
    ROUTE.length = 0;
    if (L.half == null && b) L.half = halfOf(v);
    const half = L.half != null ? L.half : undefined;
    for (let m = PG.lead; m < room; m += PG.step) { laneXY(T, L.s + m, P2, half); ROUTE.push({ x: P2[0], y: P2[1] }); }
    laneXY(T, L.s + room, P2, half); ROUTE.push({ x: P2[0], y: P2[1] });
    const top = limitAhead(T, L.s, u);
    const r = sim.chassisDrive(v, ROUTE, { top: isFinite(top) ? top : 30 }, dt);
    L.mode = r && r.state === 'stuck' ? 'stuck' : 'driving';
  }

  /* ---- the book ------------------------------------------------------------------------------------------------------ */

  function clock(t               )         {
    if (t == null || !isFinite(t)) return '-';
    const m = Math.floor(t / 60), s = t - 60 * m;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
  }
  function note(sim     , R     , text        )       {
    R.events.unshift({ t: sim.time, text });
    if (R.events.length > 60) R.events.length = 60;
    if (sim.log) sim.log('PROVING', text);
  }
  const clsName = (k        ) => (((S.vehicleClasses || {})[k] || {}).name || k);
  function book(sim     , R     , dt        )       {
    const T = S.circuit.tracks[R.course];
    if (!T) return;
    for (const L of R.lorries) {
      const v = sim.vehicles.find((u     ) => u.id === L.vid);
      if (!v) { L.gone = true; continue; }
      const p0 = L.prog;
      locate(T, L, v, false, dt);
      const b = v._ch, sp = b ? Math.sqrt(b.vx * b.vx + b.vy * b.vy) : 0;
      L.speed = sp; if (sp > L.top) L.top = sp;
      const sec = T.sec[L.i], Q = T.sections[sec];
      if (sp > (L.secTop[Q.key] || 0)) L.secTop[Q.key] = sp;
      /* a section entered: the time it took through the last, if he drove all of it (not the one he started in) */
      if (sec !== L.sec) {
        const was = T.sections[L.sec];
        if (L.secWhole && was) (L.secTimes[was.key] || (L.secTimes[was.key] = [])).push(sim.time - L.secT0);
        L.sec = sec; L.secT0 = sim.time; L.secWhole = true;
      }
      /* a round: a whole loop driven from where he started (each lorry starts at its own place on it) */
      if (Math.floor(L.prog / T.L) > L.rounds && L.prog > p0) {
        L.rounds++;
        const t = sim.time - L.roundT0;
        L.last = t; if (L.best == null || t < L.best) L.best = t;
        L.roundT0 = sim.time;
        note(sim, R, '#' + L.no + ' ' + clsName(L.cls) + ' (' + L.name + ', ' + L.level + ', ' + L.what + '): round ' + L.rounds + ' in ' + clock(t));
      }
      /* stuck: no progress for PG.stuck s while he means to go */
      if (L.prog > L.lastProg + 3) { L.lastProg = L.prog; L.lastProgT = sim.time; if (L.stuck) { L.stuck = false; note(sim, R, '#' + L.no + ' going again on ' + Q.name); } }
      else if (!L.stuck && L.mode !== 'waiting' && sim.time - L.lastProgT > PG.stuck) { L.stuck = true; note(sim, R, '#' + L.no + ' ' + clsName(L.cls) + ' is stuck on ' + Q.name); }
      /* off the road (its middle more than the road's half and a metre from its lane's road), over on its side */
      const offRoad = sim.onRoad ? !sim.onRoad(v.x, v.y) : false;
      L.off = offRoad ? L.off + dt : 0;
      if (L.off > 3 && !L.offSaid) { L.offSaid = true; note(sim, R, '#' + L.no + ' ' + clsName(L.cls) + ' has run off ' + Q.name); }
      if (!offRoad) L.offSaid = false;
      if (b && b.R && !L.tipped && b.R[8] < DM.cos(PG.tipped * Math.PI / 180)) { L.tipped = true; note(sim, R, '#' + L.no + ' ' + clsName(L.cls) + ' is over on its side on ' + Q.name + ' (' + L.what + ')'); }
      /* (articulated) and its trailer, which can go over by itself (a tall tanker before its tractor) */
      if (L.tid != null && !L.tipped) {
        const tv = sim.vehicles.find((u     ) => u.id === L.tid), tb = tv && tv._ch;
        if (tb && tb.R && tb.R[8] < DM.cos(PG.tipped * Math.PI / 180)) { L.tipped = true; note(sim, R, '#' + L.no + ' ' + clsName(L.trailer) + ' is over on its side on ' + Q.name + ' (' + L.what + ')'); }
      }
      const what = L.tipped ? 'Over on its side' : L.stuck ? 'Stuck on ' + Q.name : L.mode === 'waiting' ? 'Waiting behind the lorry ahead' :
        'On ' + Q.name + (isFinite(Q.lim) ? ', limit ' + Math.round(Q.lim * 3.6) + ' km/h' : '');
      if (v.intent !== what) v.intent = what;
    }
  }

  /* ---- the systems ---------------------------------------------------------------------------------------------------- */

  P.provingDrive = function (           dt        )       {
    const R = this.proving;
    if (!R || !live()) return;
    const T = S.circuit.tracks[R.course];
    if (!T) return;
    PG.stats.steps++;
    for (const L of R.lorries) {
      const v = this.vehicles.find((u     ) => u.id === L.vid);
      if (!v || L.gone || v.handDriven) continue;
      drive(this, T, R, L, v, dt);
    }
  };
  P.provingBook = function (           dt        )       { if (this.proving && live()) book(this, this.proving, dt); };
  /* A lorry on the proving ground is its driver's: the battle's vehicle orders and its route mover leave it alone (as a
     race car is: racing.ts), and a player at its wheel drives it with the battle's hands. */
  const hauled = (sim     , v     ) => !!(v && v.haulNo && sim.proving && live());
  const baseOrders = P.vehicleOrders, baseDrive = P.driveVehicle;
  if (baseOrders) P.vehicleOrders = function (           v     ) { if (hauled(this, v)) { if (this.ensureVehicle) this.ensureVehicle(v); return; } return baseOrders.apply(this, arguments); };
  if (baseDrive) P.driveVehicle = function (           v     , dt        ) {
    if (!hauled(this, v)) return baseDrive.apply(this, arguments);
    v._driven = true;
    if (v.handDriven && v.hand && this.handDrive) this.handDrive(v, dt);
  };
  /* The proving ground goes on until it is closed: not the battle's rule that a side which has lost most of itself breaks
     off (there are no men), nor the aftermath (as the circuit: racing.ts). */
  for (const k of ['checkBreakOff', 'checkCulmination', 'aftermathApplies']) {
    const b0 = P[k];
    if (b0) P[k] = function (         ) { if (this.provingScene && this.proving && live()) return k === 'aftermathApplies' ? false : undefined; return b0.apply(this, arguments); };
  }
  if (root.CinderEngine) {
    /* the drivers just before the chassis, the book just after it (named to sort with the circuit's, racing.ts) */
    root.CinderEngine.system({
      name: 'car.haulers', reads: ['proving', 'vehicles.pose'], writes: ['vehicles.controls', 'proving.drivers'],
      phase: 'end', before: ['chassis'],
      when: (sim     ) => !!sim.proving && live(),
      run(sim     , dt        ) { sim.provingDrive(dt); },
    });
    root.CinderEngine.system({
      name: 'proving.book', reads: ['proving', 'vehicles.pose'], writes: ['proving'],
      phase: 'end', after: ['chassis'],
      when: (sim     ) => !!sim.proving && live(),
      run(sim     , dt        ) { sim.provingBook(dt); },
    });
  }

  S.proving = { course: COURSE, laneXY, limitAhead, clock, levelName: LEVEL };
  root.CinderProving = { model: PG, proving: S.proving };
  if (typeof module !== 'undefined') module.exports = root.CinderProving;
})(typeof globalThis !== 'undefined' ? globalThis : this);
