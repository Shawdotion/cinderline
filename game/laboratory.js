/* GENERATED from src/laboratory.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The mayfly 7.348 — the Laboratory: a hover test bay at the base, and the test run in it.

   WHAT IT IS. A hover vehicle that has never flown is first flown where it cannot get away: on a pad inside a cage, a
   net over it, nobody in the bay, the people who run it behind glass. That is what the film of the 2008 hover test
   shows (a ring of tanks on one flame inside a mesh cage, the bay filling with haze), and it is what stands here: a
   concrete hall at the south of the base's compound, between the guardroom and the corner trees, with
       the test bay        a 7 m cage of steel mesh, 5.6 m high, a cable net over it, a steel pad in its middle over a
                           grating; a camera on a tripod outside the mesh; the propellant cart and the bottle rack
       the control room    behind an inside wall with a window five metres wide: two consoles under the glass
       the workshop        benches, a lathe, the racks
   and three people who work in it. The vehicle on the pad is the battle's own Mayfly (mayfly.ts): the same body, the
   same valves and tanks as one made in the sandbox, so what the test shows is what it does anywhere.

   ONE WORLD. Nothing here is a second model. The hall is a building raised by the base's own kit (places.ts raise:
   the district generator's walls, doors and panes), so its walls stop the vehicle, sound and sight as any wall does.
   The cage's panels and its net are standing boxes of the battle (sim.object): the vehicle's body meets them by the
   contact every loose thing has (things.ts), a man cannot walk through them, an eye sees through them (`clear`, as
   through a pane) and the air goes through them (`solidity`: smoke.ts, so the jet's wash and its dust pass the
   mesh, slowed, as they would). The staff are the place's people with a want of their own (S.placeWants).

   THE TEST. Told to start (labOrder 'start', a profile) the test is CALLED: the staff go to their places, and the count
   does not begin until the conductor is at his console and nobody at all is in the bay (a man in the bay holds it;
   one who walks in while the vehicle is lit brings it down). Then T minus six, and at zero the vehicle is given the
   profile as a route task (mayfly.ts): from then on it is the vehicle's own flying. The Laboratory only watches and keeps the record a test is run for:
   how long, how high, how far it wandered from the pad's centre line, the most it tilted, what it burnt, how low the
   manifold pressure fell, where it came down. Told to abort it lands; told to cut, its valves shut where it is, and
   what the net and the floor do with it is theirs.

     S.laboratoryModel = LAB        the plan's figures, the profiles, the count, on/off
     sim.place.lab                  { cage, pad, id (the vehicle's record), state ('ready' | 'call' | 'count' | 'run' |
                                    'safe' | 'wreck'), T, profile, note, hold, now, last, log, runs, lamp }
     sim.labOrder(op, arg)          'start' { profile } · 'abort' · 'cut' · 'fill' · 'reset' · 'shove' { x, y, z } · 'fail' { k, how }
     engine system 'laboratory'     the count, the watch, the record */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim || (typeof require === 'function' ? require('./sim.js') : null);
  const S = SIM && SIM.Simulation;
  if (!S || !S.placeKit || !S.mayflyModel) return;
  const P = S.prototype, K = S.placeKit, MF = S.mayflyModel, TR = S.thrusterModel;
  const E = root.CinderEngine, DM = root.CinderDMath || Math;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  const LAB      = S.laboratoryModel = {
    on: true,
    /* the plan, from the compound's own corner (m) */
    hall: { x0: 100, y0: 102, x1: 140, y1: 113 },
    cage: { x: 110.5, y: 107.5, half: 3.5, top: 5.6, t: 0.1 },
    /* how much of a panel is in the air's way: 3 mm wire at a 50 mm diamond is an eighth of its face (the loss through
       it a little more: EST); a cable net of 10 mm at 100 mm a fifth */
    mesh: 0.15, net: 0.22,
    design: 'ring', scale: 1, seed: 7348,
    count: 6,                 // s, from the order to the valves
    onPad: 1.2,               // m from the pad's centre it may come down and the run still be a good one (the grating is 1.7)
    safe: 8,                  // s after it is down before the bay is the staff's again (the lines vent)
    burn: 0.34,               // kg/s at the hover, for "is there enough aboard" (measured: thrusters.ts, 0.32)
    /* what the bay's floor gives a jet as dust: sealed concrete swept before a test, a grating over the flame pit under
       the pad; a quarter of a made road's (EST) */
    floorDust: 0.03,
    /* The profiles: points over the pad (m: east, south, height of its feet over the floor), the seconds held at each. */
    profiles: {
      hover: { label: 'Hover', say: 'Up to three metres, twelve seconds, down.', pts: [[0, 0, 3, 12]] },
      translate: { label: 'Side to side', say: 'Up, a metre and a half east, the same west, back, down.',
        pts: [[0, 0, 2.6, 3], [1.5, 0, 2.6, 2.5], [-1.5, 0, 2.6, 2.5], [0, 1.3, 2.6, 2], [0, 0, 2.6, 2]] },
      steps: { label: 'Steps', say: 'One and a half metres, four, two: a height held at each.',
        pts: [[0, 0, 1.5, 4], [0, 0, 4, 4], [0, 0, 2, 4]] },
    },
    stats: { runs: 0, aborts: 0, wrecks: 0 },
  };

  /* ---- the plan --------------------------------------------------------------------------------------------------------- */

  function lay(sim     , PL     , a     , spec     , key        )       {
    if (key !== 'base' || !LAB.on || !PL.origin) return;
    const rnd = K.rng(K.hash('laboratory:' + (spec.seed || 1)));
    const { N, SO, E: EA, W } = K, H = LAB.hall, C = LAB.cage;
    K.originAt(PL.origin.x, PL.origin.y);
    try {
      K.raise(sim, PL, {
        key: 'lab', label: 'Laboratory', x0: H.x0, y0: H.y0, x1: H.x1, y1: H.y1, kind: 'warehouse', material: 'concrete',
        rooms: [['testbay', 'Hover test bay', 100, 102, 123, 113, 'hall'], ['labctl', 'Test control room', 123, 102, 132, 113],
          ['labshop', 'Propulsion workshop', 132, 102, 140, 113]],
        doors: [['h', 102, 104, 4], ['v', 123, 111], ['h', 102, 127, 1.3], ['v', 132, 107], ['h', 102, 136, 1.6]],
        blind: ['testbay'],
        /* the control room's window into the bay: five metres of glass from a metre up */
        glazing: [['v', 123, 107.5, 5, 1.0, 2.3]],
      }, rnd);
      /* The cage: four panels of mesh on posts and a net over them. Solid to a body, clear to an eye, mostly open to air. */
      const h2 = C.half, mesh = (x        , y        , w        , d        ) => {
        const o = K.prop(sim, PL, 'labcage', x, y, w, d, C.top, { material: 'steel', room: 'testbay', hp: 500 });
        o.clear = true; o.solidity = LAB.mesh; o.noCover = true;
        return o;
      };
      mesh(C.x, C.y - h2, 2 * h2 + C.t, C.t); mesh(C.x, C.y + h2, 2 * h2 + C.t, C.t);
      mesh(C.x - h2, C.y, C.t, 2 * h2 - C.t); mesh(C.x + h2, C.y, C.t, 2 * h2 - C.t);
      const net = K.prop(sim, PL, 'labnet', C.x, C.y, 2 * h2 + C.t, 2 * h2 + C.t, 0.08, { material: 'steel', room: 'testbay', hp: 300, z: C.top });
      net.clear = true; net.solidity = LAB.net; net.noCover = true;
      /* The pad and its grating (drawn; the floor is the floor), the film camera, the lamps on the cage's posts. */
      K.decor(PL, 'labpad', C.x, C.y, { r: 0.9, room: 'testbay' });
      K.decor(PL, 'labcamera', C.x + h2 + 2.2, C.y + 1.4, { face: W, room: 'testbay' });
      K.decor(PL, 'sign', 123.2 - 0.37, 104.2, { text: 'HOVER TEST BAY — NO ENTRY WHEN THE LAMP IS LIT', face: W });
      K.decor(PL, 'lablamp', 122.75, 111, { z: 2.5, room: 'testbay' });
      /* What a test needs beside it: the propellant cart, the bottle rack, a bench. */
      K.prop(sim, PL, 'labcart', 103.2, 109.6, 1.1, 1.9, 1.15, { material: 'steel', room: 'testbay', face: N });
      K.prop(sim, PL, 'labbottles', 101.0, 106.2, 0.7, 2.2, 1.6, { material: 'steel', room: 'testbay', face: EA });
      K.prop(sim, PL, 'bench', 116.5, 112.3, 3, 0.8, 0.9, { room: 'testbay', face: SO });
      K.station(PL, 'testbay', 'labbay', 118.6, 109.6, W, 'stand');
      K.station(PL, 'testbay', 'labbay', 116.5, 111.3, SO, 'work', { at: { x: 116.5, y: 112.3 } });
      /* The control room: two consoles under the glass, the conductor's and the engineer's; a place to stand and watch. */
      for (const y of [106, 109]) {
        K.prop(sim, PL, 'console', 123.75, y, 0.7, 2.6, 0.76, { room: 'labctl', face: W });
        K.decor(PL, 'chair', 124.85, y, { face: W });
        K.station(PL, 'labctl', 'labconsole', 124.85, y, W, 'type', { at: { x: 123.75, y } });
      }
      K.station(PL, 'labctl', 'labwatch', 124.6, 107.5, W, 'stand');
      K.station(PL, 'labctl', 'labwatch', 124.6, 104.4, W, 'stand');
      K.decor(PL, 'board', 131.7, 107, { face: W, w: 3.2 });
      K.desk(sim, PL, 'labctl', 129, 112.15, SO);
      for (const y of [103.6, 104.8]) K.prop(sim, PL, 'cabinet', 131.3, y, 0.6, 1, 1.5, { room: 'labctl' });
      /* The workshop. */
      for (const x of [134, 137.2]) { K.prop(sim, PL, 'bench', x, 112.3, 2.6, 0.8, 0.9, { room: 'labshop', face: SO }); K.station(PL, 'labshop', 'bench', x, 111.3, SO, 'work', { at: { x, y: 112.3 } }); }
      K.prop(sim, PL, 'lathe', 138.9, 107.6, 0.8, 1.8, 1.3, { room: 'labshop' }); K.station(PL, 'labshop', 'bench', 137.8, 107.6, EA, 'work');
      K.prop(sim, PL, 'rack', 138.5, 103.05, 2.4, 0.9, 2.2, { room: 'labshop' });
      K.decor(PL, 'sign', 127, 101.6, { text: 'LABORATORY', face: N });
      /* the hard standing in front of its doors, from the park's edge */
      K.road(sim, 120, 100.2, 120, 101.6, 40);
      const A = K.at(C.x, C.y), B0 = K.at(100.3, 102.3), B1 = K.at(122.8, 112.8);
      /* the bay's floor, laid over the ground (chassis-ground.ts sim.floors: hard to a boot and a wheel; gunlay.ts: what
         it gives a blast or a wash) */
      (sim.floors || (sim.floors = [])).push({ x0: B0.x, y0: B0.y, x1: B1.x, y1: B1.y, kind: 'road', label: 'test bay floor', dust: LAB.floorDust });
      PL.lab = {
        cage: { x: A.x, y: A.y, half: C.half, top: C.top }, pad: { x: A.x, y: A.y },
        door: K.at(127, 100.6), watch: K.at(124.6, 107.5),
        id: null, state: 'ready', T: 0, t0: 0, profile: 'hover', note: 'Ready', hold: '', now: null, last: null, log: [], runs: 0, lamp: false,
        lampAt: K.at(122.75, 111, { z: 2.57 }),
      };
      PL.lab.lampAt.z += sim.heightAt ? sim.heightAt(PL.lab.lampAt.x, PL.lab.lampAt.y) : 0;
      if (PL.errands) { PL.errands.quarter = (PL.errands.quarter || []).slice(); }
    } finally { K.originAt(0, 0); }
  }
  (S.placeLays || (S.placeLays = [])).push(lay);

  /* ---- its people ------------------------------------------------------------------------------------------------------- */

  const ROLL = [['Conductor', 'the Laboratory\'s test conductor'], ['Engineer', 'a propulsion engineer of the Laboratory'], ['Technician', 'a technician of the Laboratory']];
  (S.placePeopleMore || (S.placePeopleMore = [])).push(function (c     , named                       , key        )        {
    if (key !== 'base' || !LAB.on) return [];
    return ROLL.map(([label, task], i) => ({ pid: 'lab:' + i, name: named(label), kind: 'labstaff', index: i, task }));
  });
  /* Where each of them should be: asleep at night and at meals with the rest; by day the conductor and the engineer at
     their consoles, the technician at his bench, or out in the bay beside the cage, and behind the glass with the
     others from the moment a test is called until the bay is safe. */
  function labWant(           p     , h        )      {
    if (p.kind !== 'labstaff') return null;
    const PL = this.place, LB = PL && PL.lab;
    if (!LB) return null;
    const live = LB.state === 'call' || LB.state === 'count' || LB.state === 'run' || LB.state === 'safe';
    if (!live) {
      const Dy = root.CinderCampaign && root.CinderCampaign.placeModel ? root.CinderCampaign.placeModel.day : null;
      const span = (s     ) => s && h >= s[0] && h < s[1];
      if (h < 6.5 || h >= 22) return { key: 'sleep', room: PL.sleep.staff || 'dorm1', kind: 'cot', pose: 'lie', doing: 'asleep' };
      if (Dy) for (const [m, label] of [['breakfast', 'breakfast'], ['lunch', 'dinner'], ['dinner', 'tea']])
        if (span(Dy[m])) return { key: 'meal:' + label, room: 'dining', kind: 'dine', pose: 'eat', doing: 'at ' + label + ' in the cookhouse' };
    }
    if (p.index === 0) return { key: 'lab:c0', room: 'labctl', kind: 'labconsole', pose: 'type',
      doing: LB.state === 'call' ? 'test conductor: to his console, a test is called' : LB.state === 'count' ? 'test conductor: counting down' : LB.state === 'run' ? 'test conductor: running the hover test' : LB.state === 'safe' ? 'test conductor: making the bay safe' : 'test conductor, at his console' };
    if (p.index === 1) return { key: 'lab:c1', room: 'labctl', kind: 'labconsole', pose: 'type',
      doing: live ? 'engineer: watching the chamber and manifold pressures' : 'engineer: reading the last run\'s traces' };
    if (live) return { key: 'lab:watch', room: 'labctl', kind: 'labwatch', pose: 'stand', doing: 'technician: behind the glass while the vehicle is lit' };
    /* the technician's day: an hour at the bench, an hour in the bay by the cage */
    return Math.floor(h) % 2 ? { key: 'lab:bay', room: 'testbay', kind: 'labbay', pose: 'work', doing: 'technician: checking the vehicle\'s lines through the mesh' }
      : { key: 'lab:bench', room: 'labshop', kind: 'bench', pose: 'work', doing: 'technician: a thruster valve on the bench' };
  }
  (S.placeWants || (S.placeWants = [])).unshift(labWant);

  /* ---- the vehicle on the pad ------------------------------------------------------------------------------------------- */

  function vehicleOf(sim     )      {
    const LB = sim.place && sim.place.lab;
    if (!LB || LB.id == null || !sim.drones) return null;
    return sim.drones.list.find((d     ) => d.id === LB.id) || null;
  }
  function stand(sim     )      {
    const LB = sim.place.lab;
    if (!sim.mayflyAdd) return null;
    const d = sim.mayflyAdd(0, { x: LB.pad.x, y: LB.pad.y, yaw: 0 }, { design: LAB.design, scale: LAB.scale, seed: LAB.seed + LB.runs });
    if (d) { LB.id = d.id; d.lab = true; }
    return d;
  }
  const baseSetup = P.placeSetup;
  P.placeSetup = function (         )      {
    const r = baseSetup.apply(this, arguments       );
    if (this.place && this.place.lab && LAB.on) stand(this);
    return r;
  };

  /* ---- the test ----------------------------------------------------------------------------------------------------------- */

  /* A profile as the vehicle's route: each point its centre's place in the world, held for its seconds. */
  function routeOf(sim     , d     , prof     )      {
    const LB = sim.place.lab, t = S.mayflyBody(d), D = TR.sized(d.design, d.scale);
    const floor = sim.heightAt(LB.pad.x, LB.pad.y), up = (t ? t.pz - floor : (D.cgz || 0.3));     // its centre over the floor as it stands
    return {
      kind: 'route', name: 'lab:' + LB.profile, then: 'land',
      pts: prof.pts.map(([dx, dy, h, hold]          ) => ({ x: LB.pad.x + dx, y: LB.pad.y + dy, z: floor + up + h, hold, v: 0.9, tol: 0.2 })),
    };
  }
  /* What a profile burns, as a share of full tanks: its holds, the way between them at a metre a second, the climb and
     the way down, and a third over. */
  function needOf(prof     , D     )         {
    let s = 0, lx = 0, ly = 0, lh = 0;
    for (const [dx, dy, h, hold] of prof.pts) { s += hold + Math.hypot(dx - lx, dy - ly, h - lh) / 0.8 + 1; lx = dx; ly = dy; lh = h; }
    s += lh / 0.6 + 3;
    return LAB.burn * D.scale * D.scale * D.scale * s * 1.33 / D.prop;
  }
  function say(sim     , text        )       { const LB = sim.place.lab; LB.note = text; if (sim.log) sim.log('LAB', text); }

  P.labOrder = function (           op        , arg      )      {
    const LB = this.place && this.place.lab;
    if (!LB || !LAB.on) return false;
    const d = vehicleOf(this), t = d ? S.mayflyBody(d) : null;
    /* (on a page whose battle is fought elsewhere this runs on the picture first, where there is no body: nothing to do) */
    if (op !== 'reset' && (!d || !t)) return false;
    const a = arg || {};
    switch (op) {
      case 'start': {
        if (LB.state !== 'ready' || d.dead) return false;
        const key = LAB.profiles[a.profile] ? a.profile : LB.profile, prof = LAB.profiles[key], D = TR.sized(d.design, d.scale);
        if (d.prop < needOf(prof, D)) { say(this, 'Not enough aboard for "' + prof.label + '": ' + Math.round(d.prop * 100) + '% in the tanks. Refuel first.'); return false; }
        LB.profile = key; LB.state = 'call'; LB.T = -LAB.count; LB.lamp = true; LB.hold = '';
        LB.now = null;
        say(this, 'Test called: ' + prof.label + '. ' + prof.say);
        if (E) E.emit(this, 'lab.call', { profile: key });
        return true;
      }
      case 'abort': {
        if (LB.state === 'count' || LB.state === 'call') { LB.state = 'ready'; LB.lamp = false; LB.T = 0; say(this, 'Test stood down. Ready.'); LAB.stats.aborts++; return true; }
        if (LB.state !== 'run') return false;
        this.mayflyOrder(d.id, 'land');
        if (LB.now) LB.now.abort = true;
        say(this, 'Abort: coming down.'); LAB.stats.aborts++;
        return true;
      }
      case 'cut': {
        if (LB.state !== 'run' && !d.armed) return false;
        this.mayflyOrder(d.id, 'cut');
        if (LB.now) LB.now.cut = true;
        say(this, 'Valves shut.');
        return true;
      }
      case 'fill': {
        if (LB.state !== 'ready' || d.armed || d.dead) return false;
        const ok = this.mayflyOrder(d.id, 'fill');
        if (ok) say(this, 'Tanks filled, bottle charged.');
        return ok;
      }
      case 'reset': {
        /* a fresh vehicle on the pad: the old one, whatever is left of it, taken away */
        if (LB.state === 'call' || LB.state === 'count' || LB.state === 'run') return false;
        /* (the picture of a battle fought elsewhere makes nothing: the order goes on to the battle itself) */
        const GH = S.ghostModel, L = GH && GH.thread;
        if (!this.mayflyAdd || (d && !t) || (L && L.ghostOf && L.ghostOf(this))) return false;
        if (d) this.mayflyRemove(d);
        LB.runs++; LB.state = 'ready'; LB.lamp = false; LB.T = 0; LB.now = null;
        const nd = stand(this);
        say(this, nd ? 'A fresh vehicle is on the pad.' : 'No vehicle.');
        return !!nd;
      }
      case 'shove': return LB.state === 'run' ? this.mayflyOrder(d.id, 'shove', a) : false;
      case 'fail': return this.mayflyOrder(d.id, 'fail', a);
    }
    return false;
  };

  /* Who is in the bay (the first found, by name), and whether the conductor is at his console. */
  function inBay(sim     )         {
    const PL = sim.place, r = PL.rooms && PL.rooms.testbay;
    if (!r) return '';
    for (const u of sim.units) {
      if (!u.alive || u.editorRemoved || u.x < r.x0 || u.x > r.x1 || u.y < r.y0 || u.y > r.y1) continue;
      const per = u.person;
      return (per && per.name) || 'a man';
    }
    return '';
  }
  function conductorReady(sim     )          {
    const PL = sim.place, p = (PL.people || []).find((q     ) => q.kind === 'labstaff' && q.index === 0);
    if (!p) return true;                      // (a Laboratory with no staff on its roll runs its test from the order)
    const u = sim.unitById ? sim.unitById(p.unit) : null;
    if (!u || !u.alive) return true;
    for (const st of PL.stations) if (st.kind === 'labconsole' && Math.hypot(st.x - u.x, st.y - u.y) < 1.3) return true;
    return false;
  }
  function step(sim     , dt        )       {
    const LB = sim.place.lab, d = vehicleOf(sim);
    if (!d) return;
    const t = S.mayflyBody(d);
    if (!t) return;
    if (LB.state === 'call') {
      if (d.dead) { LB.state = 'wreck'; LB.lamp = false; return; }
      const who = inBay(sim), hold = who ? who + ' is in the bay' : !conductorReady(sim) ? 'the conductor is not at his console' : '';
      if (hold) { if (hold !== LB.hold) { LB.hold = hold; say(sim, 'Hold: ' + hold + '.'); } return; }
      LB.hold = ''; LB.state = 'count'; LB.t0 = sim.time + LAB.count; LB.T = -LAB.count;
      say(sim, 'Bay clear. T minus ' + LAB.count + '.');
      if (E) E.emit(sim, 'lab.count', { profile: LB.profile, at: LB.t0 });
      return;
    }
    if (LB.state === 'count') {
      LB.T = sim.time - LB.t0;
      if (d.dead) { LB.state = 'wreck'; LB.lamp = false; return; }
      const who = inBay(sim);
      if (who) { LB.state = 'call'; LB.hold = ''; LB.T = -LAB.count; return; }
      if (sim.time >= LB.t0) {
        const prof = LAB.profiles[LB.profile];
        if (!sim.mayflyTask(d, routeOf(sim, d, prof))) { LB.state = 'ready'; LB.lamp = false; say(sim, 'It did not light: ' + (d.note || 'no reason given') + '.'); return; }
        LB.state = 'run'; LB.runs++; LAB.stats.runs++;
        LB.now = { profile: LB.profile, t0: sim.time, secs: 0, top: 0, off: 0, tilt: 0, prop0: d.prop, burnt: 0, pMin: d.pM, pM0: d.pM, thrust: 0, abort: false, cut: false, down: null, ok: false, why: '' };
        say(sim, 'Lit.');
        if (E) E.emit(sim, 'lab.lit', { profile: LB.profile });
      }
      return;
    }
    if (LB.state === 'run') {
      const R = LB.now, J = t.jets, D = J.D;
      LB.T = sim.time - R.t0; R.secs = LB.T;
      const off = Math.hypot(t.px - LB.pad.x, t.py - LB.pad.y), tilt = Math.acos(clamp(t.R[8], -1, 1)) * 57.2958;
      if (J.agl > R.top) R.top = J.agl;
      if (off > R.off) R.off = off;
      if (tilt > R.tilt) R.tilt = tilt;
      if (d.pM < R.pMin) R.pMin = d.pM;
      if (d.thrust > R.thrust) R.thrust = d.thrust;
      R.burnt = (R.prop0 - d.prop) * D.prop;
      /* a man in the bay while it is lit: down, now */
      if (!R.abort && !R.cut && J.armed) { const who = inBay(sim); if (who) { sim.mayflyOrder(d.id, 'land'); R.abort = true; say(sim, 'Abort: ' + who + ' is in the bay. Coming down.'); LAB.stats.aborts++; } }
      /* (its valves shut by hand while it was up: not over until it is down, on its feet or broken) */
      if (d.dead || (!J.armed && LB.T > 0.5 && !(t.fly && t.fly.air))) {
        /* over: down on its feet with its valves shut, or broken */
        R.down = { x: t.px - LB.pad.x, y: t.py - LB.pad.y };
        /* good: down on its feet on the grating, well clear of the mesh, never far over (it flies on its own reckoning,
           which wanders: where it came down is in the record either way) */
        R.ok = !d.dead && !R.abort && !R.cut && off < LAB.onPad && R.tilt < 20;
        R.why = d.dead ? 'lost: ' + (d.note || 'broken') : R.cut ? 'valves shut by hand' : R.abort ? 'aborted' : off >= LAB.onPad ? 'came down ' + off.toFixed(2) + ' m off the pad\'s centre' : R.tilt >= 20 ? 'tilted ' + R.tilt.toFixed(0) + ' degrees' : '';
        LB.last = R; LB.now = null; LB.log.unshift(R); if (LB.log.length > 6) LB.log.length = 6;
        if (d.dead) { LB.state = 'wreck'; LB.lamp = false; LAB.stats.wrecks++; say(sim, 'Vehicle lost: ' + (d.note || 'broken') + '. The bay stays shut.'); }
        else { LB.state = 'safe'; LB.t0 = sim.time + LAB.safe; say(sim, (R.ok ? 'Down, ' + off.toFixed(2) + ' m from the pad\'s centre. ' : 'Down: ' + R.why + '. ') + R.secs.toFixed(1) + ' s, ' + R.top.toFixed(1) + ' m, ' + R.burnt.toFixed(1) + ' kg burnt. Venting the lines.'); }
        if (E) E.emit(sim, 'lab.over', { ok: R.ok, secs: R.secs, top: R.top });
      }
      return;
    }
    if (LB.state === 'safe') {
      LB.T = sim.time - LB.t0;
      if (d.dead) { LB.state = 'wreck'; LB.lamp = false; LAB.stats.wrecks++; say(sim, 'Vehicle lost: ' + (d.note || 'broken') + '. The bay stays shut.'); return; }
      if (sim.time >= LB.t0) { LB.state = 'ready'; LB.lamp = false; LB.T = 0; say(sim, 'Bay safe. Ready.'); }
      return;
    }
    /* (broken where it stood, by something other than a test) */
    if (LB.state === 'ready' && d.dead) { LB.state = 'wreck'; LB.lamp = false; LAB.stats.wrecks++; say(sim, 'Vehicle lost: ' + (d.note || 'broken') + '. The bay stays shut.'); }
  }
  S.laboratoryStep = step;
  if (E) E.system({
    name: 'laboratory',
    reads: ['drones', 'things', 'place'], writes: ['place', 'drones'],
    phase: 'end', after: ['mayfly'],
    when: (sim     ) => LAB.on === true && !!(sim.place && sim.place.lab),
    run(sim     , dt        ) { step(sim, dt); },
  });
  /* The bay's warning lamp among the scene's lights (beeps.ts alarmLamps): a red beacon, bright a third of each turn. */
  const BEEP = S.beepModel;
  if (BEEP && BEEP.lights) BEEP.lights.push((sim     , now        , out       ) => {
    const PL = sim.place, LB = PL && PL.lab;
    if (!LB || !LB.lamp || !LB.lampAt || ((now * 1.4) % 1) >= 0.38) return;
    out.push({ x: LB.lampAt.x, y: LB.lampAt.y, z: LB.lampAt.z, cd: 60, rgb: [1, 0.16, 0.1], size: 0, kind: 'beacon' });
  });
  root.CinderLaboratory = { model: LAB, vehicleOf, needOf, routeOf };
  if (typeof module !== 'undefined') module.exports = root.CinderLaboratory;
})(typeof globalThis !== 'undefined' ? globalThis : this);
