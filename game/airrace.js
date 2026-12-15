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

   (Race day) MORE COURSES, EVERYTHING THAT FLIES
     THE COURSES  besides the ring, courses laid gate by gate (AR.courses): the crazy track (a low gate under the wires'
                  height, a slalom, a climb to a high gate, a hairpin, a dive to a low one, a chicane, and round), a low
                  tight course for helicopters, and a big fast one for aeroplanes. Each gate's way through is the line's
                  own: from the gate before it to the gate after it, so the line runs straight through each gate and turns
                  between them; its band of height and its width are its own. The bend the line makes at a gate is read as
                  the largest arc that fits the two legs meeting there (radius R = l / (2 tan(dpsi / 2)), l the shorter leg,
                  dpsi the turn): what decides how fast anything can take it.
     THE FIELD    aeroplanes (the 172, the Spitfire stand-in) and helicopters (the H-60, the Mi-8, the Ka-52, the DAP, the
                  HH-60, the MV-22) together, each the battle's own: an aeroplane on Wings with a man of the battle in its
                  seat (as above), a helicopter an aircraft of parts flown by its forces and its crew's hands (rotors.ts,
                  flight.ts, rotor-pilot.ts). No second model of either.
     THE START    a flying start on the lights: each racer placed abreast of the others behind the start gate as far
                  back as its own start speed carries it in the countdown, so that all of them reach the line as the
                  lights go out (a slower machine nearer the line); every racer's time runs from the lights.
     A HELICOPTER flown round the course by its crew as the aeroplanes are: a point some six seconds ahead on the line
                  through the gates (planes-pilot.ts nearestOn and along: the same L1 law), the height of the gate it is
                  making for (and never lower than what stands ahead with the rotor's clearance), and the speed the bend
                  at that gate allows at its crew's bank (v = sqrt(g tan(phi) R), flight.ts's bank for its type, AR.rotor.dare
                  of it), braking to it no harder than its type slows (v^2 = vc^2 + 2 a d). Given as one point ahead each
                  step (rotorFly's route), so its own forces and its pilot's hands fly it there. An aeroplane's pilot banks
                  as hard as its race pilot dares for its mark (AR.bankOf: the Spitfire's man pulls four g, the 172's two).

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
  /* (Race day) the bank a race pilot dares in each mark: the 172's man two g (60 deg; it is certified to 3.8), the Spitfire's
     four (76 deg: a pilot without a g-suit holds some four g in a sustained turn before his sight greys, EST) */
  AR.bankOf = Object.assign({ c172rg: 60 * DEG, 'spitfire-lf9-fly': 76 * DEG }, AR.bankOf || {});
  /* (Race day) a helicopter's race: its look ahead along the line (m at least, s of its speed), the share of its crew's
     bank it races at, the share of its top speed it is placed at for a flying start, and how much of its type's slowing
     it brakes with */
  AR.rotor = Object.assign({ look: [160, 3.5], dare: 0.9, start: 0.85, brake: 0.9, keep: 25 }, AR.rotor || {});
  /* (Race day) THROUGH THE GUNS: posts of the other side's men by the course, every third gate from the second, this far
     out from the line (m) on the side away from the course's middle; a machine gunner and two riflemen at each, and at
     the posts AR.guns.aa names a man with a heat-seeking launcher (heat.ts: its kind, its rounds). They fire at what they
     see by the battle's own law (rotors.ts rotorGroundFire, manpads.ts); a helicopter's door gunners answer what they see.
     An aeroplane of Wings outside a drop is not yet among the ground's aircraft: the 172 and the Spitfire fly through
     unfired at. */
  AR.guns = Object.assign({ out: 260, aa: { 1: ['old', 2], 3: ['new', 2] } }, AR.guns || {});
  /* (Race day) an aeroplane's race pilot comes off the throttle for a bend his speed will not take at his bank: what he
     reckons he loses with the throttle closed (m/s^2, EST: the drag of a clean light aeroplane or fighter at speed, a
     tenth to a fifth of a g), and how far short of the bend's speed he opens up again (m/s) */
  AR.slow = Object.assign({ a: 1.5, hyst: 3 }, AR.slow || {});
  /* (Race day) on a laid course an aeroplane's race pilot looks along the line this far (m at least, s of his speed) */
  AR.look = AR.look || [150, 3.5];
  /* (Race day) the flying start: the seconds of the countdown, the spacing of racers abreast (m), the start gate's
     least width (m) */
  AR.go = AR.go != null ? AR.go : 12;
  AR.abreast = AR.abreast || 70;
  /* (Race day) the courses: each gate [x, y (m from the window's middle; x east, y south), height of its middle over its
     ground, the band's floor and top over it, its width (m)], the first the start; laps; lead (m) */
  AR.courses = Object.assign({
    crazy: { name: 'The crazy track', laps: 2, lead: 120, gates: [
      [-1000, 1300, 90, 25, 260, 0], [-350, 1300, 30, 8, 60, 70],
      [200, 1000, 80, 30, 170, 80], [700, 1400, 80, 30, 170, 80], [1200, 1000, 80, 30, 170, 80],
      [1900, 250, 220, 160, 330, 110], [1300, -800, 140, 60, 260, 90], [300, -1300, 35, 10, 70, 70],
      [-500, -900, 80, 30, 180, 80], [-1200, -1300, 110, 40, 220, 80], [-2000, -200, 180, 80, 320, 100]] },
    low: { name: 'The low course', laps: 2, lead: 70, gates: [
      [-600, 650, 40, 12, 90, 0], [0, 750, 28, 8, 65, 55], [450, 420, 32, 10, 75, 55], [720, -60, 28, 8, 65, 55],
      [380, -480, 35, 10, 80, 55], [-100, -300, 24, 6, 55, 50], [-520, -680, 30, 10, 70, 55], [-950, -220, 40, 15, 90, 55],
      [-760, 260, 28, 8, 65, 55]] },
    fast: { name: 'The fast course', laps: 2, lead: 250, gates: [
      [-1500, 1700, 120, 60, 350, 0], [800, 2000, 120, 60, 350, 140], [2300, 600, 400, 300, 550, 140],
      [2100, -1500, 150, 80, 350, 140], [0, -2200, 450, 340, 600, 140], [-2200, -1200, 120, 60, 350, 140],
      [-2400, 700, 300, 200, 450, 140]] },
  }, AR.courses || {});
  /* (Race day) the fields: an aeroplane by its mark, a helicopter by its type (rotors.ts) */
  AR.fields = Object.assign({
    everything: ['c172rg', 'spitfire-lf9-fly', 'h60', 'mi8', 'ka52', 'dap', 'v22'],
    rotors: ['h60', 'mi8', 'ka52', 'dap', 'hh60', 'v22'],
    planes: ['c172rg', 'c172rg', 'spitfire-lf9-fly', 'spitfire-lf9-fly'],
  }, AR.fields || {});
  const RTYPES = () => (S.rotorModel && S.rotorModel.types) || {};
  const isRotor = (k        ) => !!RTYPES()[k];
  /* (Race day) the speed to be at each gate: no more than its bend allows (vc), and no more than he can slow from to the
     next gate's over the leg between (v_i^2 <= v_(i+1)^2 + 2 a d), the circuit's backward pass (racing.ts THE PLAN) over the
     gates, twice round so the loop closes */
  function gatePlan(C     , vc          , a        )           {
    const G = C.gates, n = G.length, v = vc.slice();
    for (let k = 0; k < 2 * n; k++) {
      const i = (2 * n - 1 - k) % n, j = (i + 1) % n, d = Math.hypot(G[j].x - G[i].x, G[j].y - G[i].y);
      v[i] = Math.min(vc[i], Math.sqrt(v[j] * v[j] + 2 * a * d));
    }
    return v;
  }

  /* the course: gates on a ring, each across the way round (the ring turned anticlockwise seen from above: the battle's
     x east, y south, so its angle falls), at its height over its own ground */
  function courseOf(sim     , key         , backM         )      {
    if (key && key !== 'ring' && AR.courses[key]) return laidCourse(sim, key, backM);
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

  /* (Race day) a course laid gate by gate: each gate's way the line's own through it (from the gate before to the gate after),
     its pylons across that way, its band over its own ground; and the bend at it, the largest arc the two legs meeting there
     hold. The start gate (the first) as wide as the field abreast needs. back: how far before the start the line begins. */
  function laidCourse(sim     , key        , back         )      {
    const K = AR.courses[key], cx = sim.map.w / 2, cy = sim.map.h / 2, G = K.gates, n = G.length, gates        = [];
    for (let i = 0; i < n; i++) {
      const q = G[i], a = G[(i + n - 1) % n], b = G[(i + 1) % n];
      const x = cx + q[0], y = cy + q[1];
      /* the way through: along the chord from the gate before to the gate after */
      let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      /* the bend: the legs in and out, the turn between them, the arc that fits the shorter */
      const lin = Math.hypot(q[0] - a[0], q[1] - a[1]), lout = Math.hypot(b[0] - q[0], b[1] - q[1]);
      const hin = Math.atan2(q[1] - a[1], q[0] - a[0]), hout = Math.atan2(b[1] - q[1], b[0] - q[0]);
      let dpsi = Math.abs(hout - hin); if (dpsi > PI) dpsi = 2 * PI - dpsi;
      const Rb = dpsi < 1e-3 ? Infinity : Math.min(lin, lout) / (2 * Math.tan(dpsi / 2));
      const w = i === 0 ? Math.max(q[5] || 0, 300) : q[5] || AR.width, g = AIR.groundAt(sim, x, y);
      gates.push({ i, x, y, tx, ty, w, A: { x: x - ty * w / 2, y: y + tx * w / 2 }, B: { x: x + ty * w / 2, y: y - tx * w / 2 },
        g, zc: g + q[2], zlo: g + q[3], zhi: g + q[4], lo: q[3], R: Rb, turn: dpsi });
    }
    const lead = K.lead || AR.lead, laps = K.laps || AR.laps, path        = [], g0 = gates[0], bk = back || AR.back;
    path.push({ x: g0.x - g0.tx * bk, y: g0.y - g0.ty * bk });
    for (let l = 0; l <= laps; l++) for (const g of gates) {
      path.push({ x: g.x - g.tx * lead, y: g.y - g.ty * lead, gate: g.i });
      path.push({ x: g.x, y: g.y, gate: g.i });
      path.push({ x: g.x + g.tx * lead, y: g.y + g.ty * lead, gate: (g.i + 1) % gates.length });
    }
    path.push({ x: g0.x + g0.tx * 800, y: g0.y + g0.ty * 800 });
    /* the race pilots' look along the line on a laid course: some three and a half seconds (the ring's six cut its gates by
       their own width when the straight through each was shorter than the look) */
    return { key, name: K.name, gates, path, laps, R: 0, cx, cy, lead, look: AR.look };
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

  /* (Race day) the field on a course, a flying start on the lights: each racer abreast behind the start gate as far back as
     its start speed carries it in the countdown, all reaching the line as the lights go out */
  function raceField(sim     , spec     )       {
    const list           = Array.isArray(spec.field) ? spec.field : AR.fields[spec.field] || AR.fields.everything;
    const go = sim.time + AR.go, T0 = AR.go;
    const speedOf = (k        ) => isRotor(k) ? RTYPES()[k].max * AR.rotor.start : AR.startSpeed[k] || 60;
    const back = Math.max(...list.map(speedOf)) * T0 + 400;
    const C = courseOf(sim, spec.course || 'crazy', back), Fd = sim.airstrip, g0 = C.gates[0], head = Math.atan2(g0.ty, g0.tx);
    const field = Fd && Fd.active ? { A: Fd.active.A, B: Fd.active.B, z: Fd.active.z, w: Fd.w, side: -1, race: C } : { A: g0, B: g0, z: g0.g, w: 30, side: -1, race: C };
    const racers        = [], n = list.length, used                         = {};
    let ownUsed = false;
    list.forEach((mark        , k        ) => {
      const off = (k - (n - 1) / 2) * AR.abreast, V = speedOf(mark), d = V * T0;
      const x = g0.x - g0.tx * d + g0.ty * off, y = g0.y - g0.ty * d - g0.tx * off;
      used[mark] = (used[mark] || 0) + 1;
      if (isRotor(mark)) {
        const T = RTYPES()[mark], hAgl = g0.zc - g0.g;
        const h = sim.rotorMake(mark, 0, { x, y, h: hAgl, angle: head, speed: V, state: 'ENROUTE', callsign: T.label + (used[mark] > 1 ? ' ' + used[mark] : '') + ' (race)' });
        if (!h) return;
        h.route = [{ x: g0.x, y: g0.y, h: hAgl, v: V }]; h.then = 'hold'; h.hold = { x: C.cx, y: C.cy }; h.task = 'race';
        const RS = root.CinderFlight && root.CinderFlight.ROTOR ? root.CinderFlight.ROTOR[mark] : null, bank = (RS ? RS.bank : 30 * DEG) * AR.rotor.dare;
        /* the speed each gate's bend allows at its crew's bank: v = sqrt(g tan(phi) R), no faster than its type goes */
        const vc = gatePlan(C, C.gates.map((g     ) => Math.min(T.max, Math.sqrt(9.81 * Math.tan(bank) * Math.min(g.R, 1e7)))), (T.decel || 2.6) * AR.rotor.brake);
        racers.push({ id: h.id, kind: 'rotor', mark, name: h.callsign, gate: 0, lap: 0, passed: 0, misses: 0, laps: [], lapStart: null, start: null, finished: null, place: k + 1,
          last: { x: h.x, y: h.y, z: sim.rotorBase(h) }, out: null, leg: 0, vc, bank });
        return;
      }
      const z = AIR.groundAt(sim, x, y) + (g0.zc - g0.g);
      let rec     ;
      if (mark === 'c172rg' && !ownUsed && Fd && Fd.plane) {
        ownUsed = true;
        const old = sim.planes.find((r     ) => r.id === Fd.plane), C0 = sim.airstripCrew, u = C0 && C0.unit != null ? sim.unitById(C0.unit) : null;
        sim.planes.splice(sim.planes.indexOf(old), 1);
        rec = inAir(sim, mark, Fd.plane, x, y, z, head, V);
        if (u) { u.alive = false; u.editorRemoved = true; u.planeSeated = rec.id; u.path = []; u.goal = null; u.intent = 'Racing ' + rec.id; rec.seats[0] = u.id; }
        if (C0) C0.phase = 'seated';
      } else {
        rec = inAir(sim, mark, (mark.indexOf('c172') === 0 ? 'N47' + (21 + k) + 'K' : 'G-RAC' + String.fromCharCode(65 + k)), x, y, z, head, V);
        seatPilot(sim, rec, 'RACE ' + rec.id);
      }
      sim.planeFly(rec, Object.assign({}, field), { unit: rec.seats[0] != null ? rec.seats[0] : -1, phase: 'race' });
      /* the speed each gate's bend allows at the bank its race pilot dares (planes-pilot.ts reads it to come off the throttle) */
      const pbank = AR.bankOf[mark] || AR.bank, pvc = gatePlan(C, C.gates.map((g     ) => Math.sqrt(9.81 * Math.tan(pbank) * Math.min(g.R, 1e7))), AR.slow.a);
      racers.push({ id: rec.id, kind: 'plane', mark, name: rec.id + ' (' + (PL.markOf ? PL.markOf({ mark }).name : mark) + ')', gate: 0, lap: 0, passed: 0, misses: 0, laps: [], lapStart: null, start: null, finished: null, place: k + 1,
        last: { x: rec.p.x, y: rec.p.y, z: rec.p.z }, out: null, vc: pvc, bank: pbank });
    });
    if (spec.threat === 'guns' || spec.threat === 'watch') postsOn(sim, C, spec.threat === 'watch');
    sim.airRace = { course: C, racers, started: sim.time || 0, go, over: false, book: [], scratch: true, threat: spec.threat || null };
    if (sim.log) sim.log('THE RACE', C.name + ': ' + racers.length + ' racers, ' + C.gates.length + ' gates, ' + C.laps + ' laps, a flying start on the lights in ' + T0 + ' s: ' + racers.map((r) => r.name).join(', ') + '.');
  }

  /* (Race day) THROUGH THE GUNS: the other side's posts by the course (AR.guns), men of the battle at each */
  function postsOn(sim     , C     , mobile         )       {
    const posts        = [];
    let k = 0;
    for (const g of C.gates) {
      if (g.i % 3 !== 1) continue;
      let nx = g.x - C.cx, ny = g.y - C.cy; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const px = Math.min(sim.map.w - 20, Math.max(20, g.x + nx * AR.guns.out)), py = Math.min(sim.map.h - 20, Math.max(20, g.y + ny * AR.guns.out));
      const key = 'POST ' + (k + 1);
      if (mobile) {
        const kind = k++ % 2 ? 'rook' : 'bell', D = S.airDefence;
        /* The course marks a patch of country, not a promise of clear ground.
           Walk a fixed grid round the mark and leave a busy one empty. */
        let found = false;
        for (const dx of [0, -12, 12, -24, 24]) {
          for (const dy of [0, -12, 12, -24, 24]) {
            const p = { x: px + dx, y: py + dy, angle: Math.atan2(-ny, -nx) };
            if (D.room(sim, kind, p)) continue;
            const v = D.place(sim, kind, 1, p, 'watch-' + k);
            posts.push({ gate: g.i, x: p.x, y: p.y, vehicle: v.id, men: v.airSection.members, kind });
            found = true;
            break;
          }
          if (found) break;
        }
        if (!found && sim.log) sim.log('THE RACE', key + ' has no clear ground for a vehicle.');
        continue;
      }
      if (sim.squads && !sim.squads.some((q     ) => q.key === key)) sim.squads.push({ key, team: 1, type: 'ASSAULT', initial: 3, index: k, aggression: 0, flankSign: 1, noMerge: true });
      const men           = [], aa = AR.guns.aa[k];
      [['MG', 0], ['RIFLE', -14], ['RIFLE', 14]].forEach(([w, o]     , j        ) => {
        const u = sim.newInfantry ? sim.newInfantry(1, w, key, { x: px - ny * o, y: py + nx * o }) : null;
        if (!u) return;
        u.manual = true; u.order = 'hold'; u.path = []; u.goal = null; u.posture = 'crouch'; u.intent = 'At the post by gate ' + (g.i + 1);
        if (j === 1 && aa && sim.manpadsArm) sim.manpadsArm(u, aa[0], aa[1], { x: g.x, y: g.y });
        men.push(u.id);
      });
      posts.push({ gate: g.i, x: px, y: py, men, aa: aa ? aa[0] : null });
      k++;
    }
    C.posts = posts;
    if (mobile) {
      if (sim.log) sim.log('THE RACE', 'Watch on wheels. ' + posts.length + ' sections arriving by road.');
      return;
    }
    if (sim.log) sim.log('THE RACE', 'Through the guns: ' + posts.length + ' posts of the other side by the course, ' + posts.filter((p) => p.aa).length + ' with heat seekers.');
  }
  /* how wide a racer is across, for keeping clear: a helicopter's disc (the MV-22's two and its wing), an aeroplane's span */
  function spanOf(r     )         {
    if (r.kind !== 'rotor') return 12;
    const RS = root.CinderFlight && root.CinderFlight.ROTOR ? root.CinderFlight.ROTOR[r.mark] : null;
    return RS ? (RS.discs ? 4 * RS.R + 2.6 : 2 * RS.R) : 16;
  }

  /* (Race day) a helicopter flown round the line: a point L1 ahead along it, the height of the gate it makes for over what
     stands ahead, the speed its bend allows braked to from where it is; one point ahead each step, its forces fly it */
  function flyRotor(sim     , R     , r     , h     )       {
    const PP = root.CinderPlanePilot, path = R.course.path, G = R.course.gates, n = G.length, T = h.type;
    if (!PP || !T) return;
    if (!(h.state === 'ENROUTE' || h.state === 'HOLDING' || h.state === 'ORBIT')) return;
    const perLap = 3 * n;
    if (r.finished != null && r.leg >= 1 + perLap * R.course.laps + 3) r.leg -= perLap;
    const q = PP.nearestOn(path, h.x, h.y, r.leg || 0);
    if (!q) return;
    if (q.i > r.leg) r.leg = q.i;
    const V = Math.max(15, h.speed || 0), L1 = Math.max(AR.rotor.look[0], AR.rotor.look[1] * V);
    const ahead = Math.sqrt(Math.max(L1 * L1 - q.d * q.d, 0.05 * L1 * L1)), ref = PP.along(path, q.i, q.t, ahead);
    const nx = path[Math.min(path.length - 1, r.leg + 1)], gi = nx && nx.gate != null ? nx.gate : 0, g = G[gi];
    const RT = S.rotorModel || {}, hx = h.x + Math.cos(h.angle) * 60, hy = h.y + Math.sin(h.angle) * 60;
    let hAgl = Math.max(g.zc - g.g, sim.rotorTopNear ? sim.rotorTopNear(hx, hy, 40) + (RT.clear || 9) : 0);
    /* keeping clear of the others, as a pilot does by what he sees round him in daylight: one near ahead at his height and
       he goes over it, one alongside and he eases away from it, each by its width and his and AR.rotor.keep (two discs had
       raced 11 m apart, and the one beneath went into the ground under the other) */
    let sx = 0, sy = 0;
    { const z0 = sim.rotorBase(h), c0 = Math.cos(h.angle), s0 = Math.sin(h.angle), mine = spanOf(r);
      for (const o of R.racers) {
        if (o === r || o.out) continue;
        const P = placeOf(sim, o); if (!P) continue;
        const sep = (mine + spanOf(o)) / 2 + AR.rotor.keep, dx = P.x - h.x, dy = P.y - h.y, dz = P.z - z0, d = Math.hypot(dx, dy);
        if (d > 3 * sep || Math.abs(dz) > sep) continue;
        const fwd = dx * c0 + dy * s0, lat = -dx * s0 + dy * c0;
        if (fwd > 0.5 * sep) hAgl = Math.max(hAgl, P.z - (z0 - h.h) + sep);
        else if (Math.abs(fwd) <= 0.5 * sep) { const away = lat > 0 ? -1 : 1; sx += -s0 * away * sep; sy += c0 * away * sep; }
      } }
    if (sx || sy) { ref.x += sx; ref.y += sy; }
    const dg = Math.hypot(g.x - h.x, g.y - h.y), a = (T.decel || 2.6) * AR.rotor.brake;
    const want = r.finished != null || r.out ? T.cruise * 0.8 : Math.min(T.max, Math.sqrt(r.vc[gi] * r.vc[gi] + 2 * a * Math.max(0, dg - 40)));
    h.route = [{ x: ref.x, y: ref.y, h: hAgl, v: want }];
    h.then = 'hold';
    if (h.state !== 'ENROUTE') h.state = 'ENROUTE';
  }
  /* where a racer is: an aeroplane's body, a helicopter's place over its ground */
  function placeOf(sim     , r     )      {
    if (r.kind === 'rotor') { const h = sim.rotorById(r.id); return h ? { x: h.x, y: h.y, z: sim.rotorBase(h), h } : null; }
    const rec = sim.planes.find((q     ) => q.id === r.id);
    return rec ? { x: rec.p.x, y: rec.p.y, z: rec.p.z, rec } : null;
  }

  function raceOn(sim     , spec     )       {
    if (spec.course || spec.field) { raceField(sim, spec); return; }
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
    const w = g.w || AR.width, s = ((x - g.A.x) * (g.B.x - g.A.x) + (y - g.A.y) * (g.B.y - g.A.y)) / (w * w);
    return { s, z, off: Math.hypot(x - g.x, y - g.y) };
  }

  function step(sim     )       {
    const R = sim.airRace; if (!R || R.over) return;
    const G = R.course.gates, n = G.length;
    for (const r of R.racers) {
      /* (Race day) a helicopter is flown round the line by its crew, finished or not, until it is out */
      if (r.kind === 'rotor' && !r.out) { const h = sim.rotorById(r.id); if (h) flyRotor(sim, R, r, h); }
      if (r.finished != null || r.out) continue;
      const P0 = placeOf(sim, r), rec = P0 && P0.rec, hh = P0 && P0.h;
      const down = r.kind === 'rotor' ? !hh || hh.state === 'DOWN' || hh.state === 'GONE' || hh.state === 'FALLING' : !rec || rec.crashed;
      if (down) { if (!r.out) { r.out = r.kind === 'rotor' ? (hh ? (hh.why || hh.state.toLowerCase()) : 'gone') : rec && rec.crashed ? rec.crashed : 'gone'; if (sim.log) sim.log('THE RACE', (r.name || r.id) + ' is out: ' + r.out + '.'); } continue; }
      const now = { x: P0.x, y: P0.y, z: P0.z }, g = G[r.gate % n];
      /* (only where he is near the gate: the ring's line through it reaches round the other side too) */
      const c = Math.hypot(now.x - g.x, now.y - g.y) < 1500 ? crossing(g, r.last, now) : null;
      if (c) {
        const inside = c.s >= 0 && c.s <= 1 && c.z >= g.zlo && c.z <= g.zhi;
        if (!inside) { r.misses++; if (sim.log) sim.log('THE RACE', (r.name || r.id) + ' misses gate ' + (g.i + 1) + ' (' + Math.round(c.off) + ' m off its middle, ' + Math.round((c.z - g.g) / FT) + ' ft over its ground): ' + AR.penalty + ' s on his time.'); }
        /* (Race day) on a flying start on the lights, every racer's clock runs from the lights */
        if (r.start == null && r.gate === 0) { r.start = R.scratch ? Math.min(sim.time, R.go) : sim.time; r.lapStart = r.start; }
        r.gate++; r.passed++;
        if (r.gate % n === 0 && r.gate > 0) {
          const t = sim.time - r.lapStart; r.laps.push(t); r.lapStart = sim.time; r.lap++;
          if (sim.log) sim.log('THE RACE', (r.name || r.id) + ' lap ' + r.lap + ' in ' + t.toFixed(1) + ' s.');
          if (r.lap >= R.course.laps) {
            r.finished = sim.time - r.start + r.misses * AR.penalty;
            if (sim.log) sim.log('THE RACE', (r.name || r.id) + ' finishes in ' + r.finished.toFixed(1) + ' s' + (r.misses ? ' (' + r.misses + ' gate' + (r.misses > 1 ? 's' : '') + ' missed)' : '') + '.');
          }
        }
      }
      r.last = now;
    }
    /* the places: finished by time; the rest by gates passed and then by how near the next gate */
    const key = (r     ) => {
      if (r.finished != null) return -1e9 + r.finished;
      if (r.out) return 1e9;
      const P1 = placeOf(sim, r), g = G[r.gate % n];
      return -r.passed * 1e5 + (P1 ? Math.hypot(P1.x - g.x, P1.y - g.y) : 1e5);
    };
    R.racers.slice().sort((a     , b     ) => key(a) - key(b)).forEach((r     , i        ) => { r.place = i + 1; });
    if (R.racers.every((r     ) => r.finished != null || r.out)) {
      R.over = true;
      const order = R.racers.slice().sort((a     , b     ) => a.place - b.place);
      if (sim.log) sim.log('THE RACE', 'Over. ' + order.map((r     ) => r.place + '. ' + (r.name || r.id) + (r.finished != null ? ' ' + r.finished.toFixed(1) + ' s' : ' (' + r.out + ')')).join('; ') + '.');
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
