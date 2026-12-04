/* GENERATED from src/planes-instructor.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-instructor.ts (The instructor): an instructor's plan of failures for an aeroplane, each set by the road's own
   failures (planes-failures.ts, CinderPlaneFailures) at a moment read off the aeroplane, as an instructor in the right
   seat waits for it: now; after so many seconds; at the run-up (the engine held at the run-up's 1,800 rpm,
   planes-checklist.ts); on the take-off run (on the runway past 30 KIAS); on the climb-out (in the air, past 200 ft over
   the field, in the first minute); on the downwind (its list before landing, level, the way opposite the runway's); below
   500 ft on final (its landing list, under 500 ft). The plan is the battle's, kept on the record (rec.failPlan) and
   stepped with it, so a failure comes at the same moment of the same flight every time the lesson is flown again, and the
   failures' own module books each one (rec.book 'failure'). Nothing here breaks anything itself: what fails, and how,
   is the part's own model.

   (The proving air 7.197) The plan takes the air and a hand too: a gust put into the battle's air where the aeroplane
   will meet it a second and a half on (ahead on its path, under either wing, or round it), a front of the codes' kind, a
   ball or a box of moving air, of a strength, a size and a way; and a push on one of its parts (a wing tip, either half
   of the tailplane, the fin, the nose), of so many newtons along a way for a time. The gust is air (air-events.ts) that
   each part meets where it is, the push a force on the body at the part (wings.ts load): what the aeroplane does then
   is its own physics.

   Battle code: system 'planes.instructor' every quarter second, after the checklists it reads. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation;
  const IN = S.planeInstructorModel || (S.planeInstructorModel = {});
  if (IN.on === undefined) IN.on = true;
  const FT = 0.3048, KT = 0.514444;
  /* the moments, each read off the aeroplane (its checklist's reading of it, its own height, speed and place) */
  const WHEN                                                                                   = {
    now: { label: 'now', test: () => true },
    after: { label: 'after a time', test: (sim     , rec     , e     ) => (sim.time || 0) >= e.t0 + (e.after || 0) },
    runup: { label: 'at the run-up', test: (sim     , rec     ) => !!(rec.check && rec.check.m && rec.check.m.runupAt != null && rec.p.onGround) },
    takeoff: { label: 'on the take-off run', test: (sim     , rec     ) => !!(rec.p.onGround && rec.check && rec.check.list === 'takeoff' && rec.p.ias > 30 * KT) },
    climbout: { label: 'on the climb-out', test: (sim     , rec     ) => !!(!rec.p.onGround && rec.check && rec.check.m && rec.check.m.liftAt > -1e8 && (sim.time || 0) - rec.check.m.liftAt < 60 && rec.p.agl > 200 * FT) },
    downwind: { label: 'on the downwind', test: (sim     , rec     ) => !!(!rec.p.onGround && rec.check && rec.check.list === 'beforeLanding' && rec.hands.gear < 0.5) },
    final500: { label: 'below 500 ft on final', test: (sim     , rec     ) => !!(!rec.p.onGround && rec.check && rec.check.list === 'landing' && rec.p.agl < 500 * FT) },
  };
  IN.when = WHEN;
  /* the instructor puts a failure in the plan: its id and ways (the failures' own opts), and when */
  function plan(sim     , rec     , id        , opts     , when        , after         )      {
    const F = root.CinderPlaneFailures;
    if (!F || !F.byId[id] || !WHEN[when]) return null;
    const e = { id, opts: Object.assign({}, opts || {}), when, after: after || 0, t0: sim.time || 0, set: null        };
    (rec.failPlan || (rec.failPlan = [])).push(e);
    rec.book.push({ t: sim.time || 0, what: 'failure planned', failure: id, when, after: e.after });
    if (when === 'now') step(sim);
    return e;
  }
  function cancel(sim     , rec     , e     )       {
    const P = rec.failPlan || [], i = P.indexOf(e);
    if (i >= 0 && !e.set) { P.splice(i, 1); rec.book.push({ t: sim.time || 0, what: e.kind ? e.kind + ' plan cancelled' : 'failure plan cancelled', failure: e.id }); }
  }

  /* ---- (The proving air 7.197) the air and a hand: a gust put into the battle's air where the aeroplane will meet it, and a
     push on one of its parts, each at the plan's moment like a failure. Nothing here moves the aeroplane: the gust is air
     (air-events.ts), and its parts meet it where each is; the push is a force on its body (wings.ts load), at the part. */
  const GUSTS                         = { front: 'a front (the codes\' 1 - cos gust)', ball: 'a ball of air', box: 'a box of air (an area)' };
  const WAYS = ['up', 'down', 'from the left', 'from the right', 'head on', 'from behind'];
  const WHERE = ['ahead', 'under the left wing', 'under the right wing', 'round it'];
  const PARTS = ['left wing tip', 'right wing tip', 'left tailplane', 'right tailplane', 'fin', 'nose'];
  const PUSHES = ['down', 'up', 'to the left', 'to the right', 'back', 'forward'];
  /* the aeroplane's axes in the battle's frame (x east, y south, z up): forward along its heading, right, up */
  function axesOf(rec     )                                            {
    const W = root.CinderWings, b = rec.b, C = new Float64Array(9);
    W.dcm(b, C);
    /* (the body's x, y, z in north-east-down, into the battle's: x = east, y = -north, z = -down) */
    const col = (k        ) => [C[3 + k], -C[k], -C[6 + k]];
    return { F: col(0), R: col(1), U: col(2).map((v) => -v) };
  }
  /* a part of the airframe by what it is (its kind and its side), in its own axes (forward, right, down from its datum) */
  function partAt(rec     , what        )                  {
    const ps = rec.b.af.parts;
    const pick = (f                     , by                    ) => { let best      = null; for (const p of ps) if (f(p) && (!best || by(p) > by(best))) best = p; return best ? best.at.slice() : null; };
    if (what === 'left wing tip') return pick((p) => p.kind === 'wing', (p) => -p.at[1]);
    if (what === 'right wing tip') return pick((p) => p.kind === 'wing', (p) => p.at[1]);
    if (what === 'left tailplane') return pick((p) => p.kind === 'tailplane' && p.at[1] < 0, (p) => -p.at[1]);
    if (what === 'right tailplane') return pick((p) => p.kind === 'tailplane' && p.at[1] > 0, (p) => p.at[1]);
    if (what === 'fin') return pick((p) => p.kind === 'fin', (p) => -p.at[2]);
    if (what === 'nose') return pick(() => true, (p) => p.at[0]);
    return null;
  }
  /* a way in the battle's frame, from the aeroplane's axes now */
  function wayOf(rec     , way        )           {
    const A = axesOf(rec), n = (v          , k        ) => v.map((x) => x * k);
    switch (way) {
      case 'up': return [0, 0, 1];
      case 'down': return [0, 0, -1];
      case 'from the left': case 'to the right': return A.R;
      case 'from the right': case 'to the left': return n(A.R, -1);
      case 'head on': case 'back': return n(A.F, -1);
      case 'from behind': case 'forward': return A.F;
    }
    return [0, 0, 1];
  }
  /* put the gust where the aeroplane will meet it a second and a half on (or round it now) */
  function gustNow(sim     , rec     , o     )      {
    const p = rec.p, sp = Math.hypot(p.vx, p.vy, p.vz) || 1, lead = 1.5, size = Math.max(2, o.size || 20);
    const v = [p.vx / sp, p.vy / sp, p.vz / sp], A = axesOf(rec), d = wayOf(rec, o.way || 'up');
    let x = p.x, y = p.y, z = p.z;
    if (o.where !== 'round it') { x += p.vx * lead; y += p.vy * lead; z += p.vz * lead; }
    if (o.where === 'under the left wing' || o.where === 'under the right wing') {
      const tip = partAt(rec, o.where === 'under the left wing' ? 'left wing tip' : 'right wing tip'), half = tip ? Math.abs(tip[1]) * 0.75 : 3;
      const k = o.where === 'under the left wing' ? -half : half;
      x += A.R[0] * k; y += A.R[1] * k; z += A.R[2] * k;
    }
    const spec      = { x, y, z, U: o.U || 10, dir: d, note: o.note || ('the instructor\'s ' + (o.kind || 'front')), carry: undefined };
    if (o.kind === 'ball') Object.assign(spec, { kind: 'puff', R: size / 2, rise: 0, hold: o.hold != null ? o.hold : 10, fall: 1 });
    else if (o.kind === 'box') Object.assign(spec, { kind: 'puff', box: [size / 2, size / 2, size / 2], edge: Math.min(4, size / 6), rise: o.rise != null ? o.rise : 0.5, hold: o.hold != null ? o.hold : 10, fall: 1 });
    else {
      /* a front: the way through it the aeroplane's own path, its length the size (2 H), across it three times the span */
      const span = (() => { const a = partAt(rec, 'left wing tip'), b = partAt(rec, 'right wing tip'); return a && b ? b[1] - a[1] : 11; })();
      Object.assign(spec, { kind: 'front', way: v, H: size / 2, width: Math.max(20, span * 3), edge: span / 2, life: 4 * size / sp + 20 });
      /* (its way in a little before where he will be at the lead, so the whole of it is still ahead) */
      spec.x -= v[0] * size * 0.1; spec.y -= v[1] * size * 0.1; spec.z -= v[2] * size * 0.1;
    }
    return sim.airGust ? sim.airGust(spec) : null;
  }
  /* press on a part of it: o.N newtons along o.way, for o.secs */
  function pushNow(sim     , rec     , o     )      {
    const W = root.CinderWings, at = partAt(rec, o.part || 'left tailplane');
    if (!W || !W.load || !at) return null;
    const d = wayOf(rec, o.way || 'down'), N = o.N || 1000;
    return W.load(rec.b, at, [d[0] * N, d[1] * N, d[2] * N], sim.time || 0, o.secs != null ? o.secs : 0.5, true);
  }
  /* the instructor puts a gust or a push in the plan: o its figures, when its moment */
  function planAir(sim     , rec     , kind                 , o     , when        , after         )      {
    if (!WHEN[when]) return null;
    const e = { id: kind + '-' + ((rec.failPlan || []).length + 1), kind, opts: Object.assign({}, o || {}), when, after: after || 0, t0: sim.time || 0, set: null       , made: null        };
    (rec.failPlan || (rec.failPlan = [])).push(e);
    rec.book.push({ t: sim.time || 0, what: kind + ' planned', when, after: e.after, opts: e.opts });
    if (when === 'now') step(sim);
    return e;
  }

  function step(sim     )       {
    const F = root.CinderPlaneFailures;
    for (const rec of sim.planes || []) {
      if (rec.gone || !rec.failPlan || !rec.failPlan.length) continue;
      for (const e of rec.failPlan) {
        if (e.set || rec.crashed) continue;
        let go = false;
        try { go = WHEN[e.when].test(sim, rec, e); } catch (err) { go = false; }
        if (!go) continue;
        if (e.kind === 'gust') e.made = gustNow(sim, rec, e.opts);
        else if (e.kind === 'push') e.made = pushNow(sim, rec, e.opts);
        else if (F) F.set(rec, e.id, e.opts);
        else continue;
        e.set = sim.time || 0;
        if (e.kind) rec.book.push({ t: e.set, what: e.kind, opts: e.opts });
      }
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'planes.instructor', reads: ['planes', 'planes.checklist'], writes: ['planes.fail'], phase: 'end', every: 0.25, after: ['planes.checklist'],
    when: (sim     ) => IN.on === true && !!(sim.planes && sim.planes.some((r     ) => r.failPlan && r.failPlan.length)),
    run(sim     ) { step(sim); },
  });
  /* what the station shows: the plan's waiting and set entries, the failures active now with their parts' own state */
  function view(sim     , rec     )      {
    const F = root.CinderPlaneFailures;
    return { waiting: (rec.failPlan || []).filter((e     ) => !e.set), set: (rec.failPlan || []).filter((e     ) => e.set != null), active: F && F.active ? F.active(rec) : [] };
  }
  root.CinderPlaneInstructor = { model: IN, WHEN, plan, cancel, step, view, planAir, gustNow, pushNow, partAt, axesOf, GUSTS, WAYS, WHERE, PARTS, PUSHES };
})(typeof globalThis !== 'undefined' ? globalThis : this);
