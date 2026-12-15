/* GENERATED from src/airbase.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The airbase 7.23 — the airfield the headquarters stands beside, and its life.

   The base (places.js) was 160 by 120 metres inside a wall, and the wall was the edge of the world: the jets on the
   command room's air wall came from nowhere, the lorries on the park never went anywhere, and nothing landed. A
   headquarters of this kind does not stand alone: it stands on, or beside, the field its aircraft fly from (war-air.js
   has said so since 4.1: "each side has an airfield behind its headquarters — a runway, its taxiways, the shelters, a
   tower, the fuel and the bombs"). This is that field, as ground in the battle, with the battle's own things on it:

     THE GROUND    a runway of 1,800 m (the War's own figure for the field: war-air.js `len`), a parallel taxiway and five
                   links, an apron of six flow-through stands between blast walls, four helicopter pads, the casualty
                   pad by the medical block, the squadron's building, the tower, the fire section, a hangar, the fuel,
                   the bomb dump, the flight line's own mess and lines. Each stands where a rule puts it (SITING below),
                   not where it looked well.
     THE AIRCRAFT  the battle's: a jet is a record in sim.aircraft flown by flight.ts, a helicopter one in sim.rotors
                   flown by rotors.ts. What they lacked for a field is added to THEM, where every battle can use it: a
                   jet's wheels (flight.ts wingRoll: the ground run, the brakes, the steering), a helicopter's cold
                   start and shut-down (rotors.ts: PARKED, STARTING, STOPPING).
     THE TOWER     the runway is one thing that one aircraft may hold at a time. Who holds it is decided by the
                   controller in the cab, over the tower's net (sim.transmit, on the air for as long as the words take),
                   from where the aircraft actually are: a departure is held for one on final, a landing is sent round
                   again when the runway is still taken.
     THE PEOPLE    battle soldiers with a day (places.js), of new kinds: aircrew, ground crew, controllers, the fire
                   section, refuellers, armourers, the field's guard. A duty that follows an aircraft rather than the
                   clock (a sortie, a turn-round, a casualty off the pad) is a list of steps the man walks through.

   The base is a look, not a fight: aircraft leave the map on their sorties and come back from them; what they did out
   there is not played. Every figure is EST unless it names its source. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const { Simulation: S, clamp } = SIM, P = S.prototype;
  const DM = root.CinderDMath;
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const N = -Math.PI / 2, SO = Math.PI / 2, E = 0, W = Math.PI;
  function hash(s     )         { let n = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }
  function rng(seed        ) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

  /* ==== THE FIELD ================================================================================================== */

  /* The plan, in the map's own metres (x east, y south). The runway lies east to west: 09 is flown heading east from its
     west end, 27 heading west from its east end. */
  const AB      = {
    on: true,
    runway: { x0: 300, x1: 2100, y: 330, w: 45 },
    /* SITING, the rules the plan is drawn to (figures as recalled from ICAO Annex 14 for a code 4 non-instrument runway,
       and NATO AASTP-1 for explosives; EST where rounded):
         strip        75 m each side of the centre line is graded and kept clear: nothing stands on it.
         slope        beyond the strip nothing may be taller than a 1 in 7 slope from the strip's edge allows (the
                      transitional surface): a 17 m tower must stand 75 + 17 x 7 = 194 m from the centre line or more.
         taxiway      its centre line 105 m from the runway's (101 m the least for the code).
         hold         an aircraft waiting to enter holds at the strip's edge, 75 m from the centre line.
         explosives   an inhabited building stands 22.2 x Q^(1/3) m or more from a store of Q kg net explosive (the
                      inhabited building distance); a taxiway or road in use two thirds of that. */
    strip: 75, slope: 7, hold: 75,
    taxiway: { y: 435, w: 18 },
    links: [['A', 300], ['B', 800], ['C', 1250], ['D', 1700], ['E', 2100]],
    apron: { x0: 970, x1: 1310, y0: 444, y1: 600, standY: 520, backY: 578, laneW: 985, laneE: 1295 },
    stands: { n: 6, x0: 1030, pitch: 44, wallY0: 500, wallY1: 545, wallH: 3.2 },
    pads: [[700, 520], [770, 520], [840, 520], [910, 520]], padSize: 26,
    /* the casualty pad: beside the compound's east gate, a stretcher's carry from the medical block */
    medPad: { x: 968, y: 950 },
    road: { y: 645, x0: 560, x1: 1880, northX: 1010, w: 6 },
    tower: { x0: 1140, y0: 614, x1: 1156, y1: 626, cab: { x: 1153, y: 617.5, z: 13.6, s: 7, h: 3.4 } },
    fuel: { x0: 580, y0: 566, x1: 640, y1: 622, tanks: [[598, 594], [622, 594]], r: 7, h: 6, kg: 38000 },
    /* the bomb dump: four bays behind earth, each kept to `bayQ` kg net explosive, so that the nearest inhabited
       building (the hangar, 450 m off) is well beyond 22.2 x bayQ^(1/3) = 280 m */
    dump: { bays: [[1720, 668], [1762, 668], [1804, 668], [1846, 668]], bayQ: 2000, w: 22, d: 18 },
    /* the arresting cables: a pendant across the runway `in` metres from each threshold (an approach-end and a
       departure-end cable whichever way the runway is used), its two sheaves `half` metres either side of the centre
       line (7.5 m outside the runway's edges); each tape's reel and brake are in a pit beside its sheave, under a
       lid a hand high that a wheel can run over (nothing stands on the strip) */
    cables: { in: 450, half: 30 },
    /* the precincts the people walk about in (places.js placeNav), and the ways that join them */
    precincts: [
      { key: 'compound', x0: 740, y0: 860, x1: 1040, y1: 1020 },
      { key: 'flightline', x0: 560, y0: 420, x1: 1330, y1: 692 },
      { key: 'dump', x0: 1680, y0: 630, x1: 1880, y1: 700 },
    ],
    linksOnFoot: [
      /* (Wide ground 7.359) on the gate road north, a pace and a half in from its east edge (`walkIn`): laid from the
         road where the field is laid (airbaseLay), these points are what it comes to. It ran 4 m east of the road's
         edge, through snow nobody clears. */
      { a: 'compound', b: 'flightline', gateRoad: true, points: [{ x: 1011.5, y: 912 }, { x: 1011.5, y: 688 }] },
      { a: 'flightline', b: 'dump', points: [{ x: 1326, y: 651 }, { x: 1684, y: 651 }] },
    ],
  };
  S.airbaseModel = AB;

  const standX = (k        ) => AB.stands.x0 + k * AB.stands.pitch;
  /* (Wide ground 7.359) Where two men wait for the casualty helicopter: the point of made ground nearest the pad's
     middle with room for both side by side across the way to it (`bearerSide` m either side, both on made ground),
     not on the pad's own standing and `bearerClear` m or more off its edge (clear of a disc set down on the pad and of
     the worst of its downwash: EST). Made ground is a road as the battle has it (drive.ts onRoad: within half its width
     of its line). Returns the point, the way across (px, py) and the face toward the pad. */
  function bearerWait(sim     , M     , half        ) {
    const near = (ax        , ay        , bx        , by        , x        , y        ) => {
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1);
      return Math.hypot(ax + dx * t - x, ay + dy * t - y);
    };
    const runs        = [], pad        = [];
    for (const r of sim.roads || []) {
      if (!r || r.track || !r.points) continue;
      for (let i = 0; i + 1 < r.points.length; i++) {
        const s = { a: r.points[i], b: r.points[i + 1], hw: (r.width || 6) / 2 };
        (near(s.a[0], s.a[1], s.b[0], s.b[1], M.x, M.y) <= s.hw ? pad : runs).push(s);
      }
    }
    const on = (L       , x        , y        ) => L.some((s) => near(s.a[0], s.a[1], s.b[0], s.b[1], x, y) <= s.hw);
    let best      = null;
    for (let y = M.y - 45; y <= M.y + 45; y += .5) for (let x = M.x - 45; x <= M.x + 45; x += .5) {
      const r = Math.hypot(x - M.x, y - M.y);
      if (best && r >= best.r) continue;
      const off = Math.max(Math.abs(x - M.x), Math.abs(y - M.y)) - half;
      if (off < AB.bearerClear || on(pad, x, y)) continue;
      const px = -(M.y - y) / r, py = (M.x - x) / r, sd = AB.bearerSide;
      if (!on(runs, x + px * sd, y + py * sd) || !on(runs, x - px * sd, y - py * sd) || on(pad, x + px * sd, y + py * sd) || on(pad, x - px * sd, y - py * sd)) continue;
      best = { x, y, r, px, py, face: Math.atan2(M.y - y, M.x - x) };
    }
    /* (no made ground near the pad: beside its edge on the side the gate road is, as it was typed) */
    return best || { x: M.x - half - 6, y: M.y - 24, px: 0, py: 1, face: Math.atan2(24, half + 6) };
  }
  AB.bearerClear = 6; AB.bearerSide = 1.1;
  /* how far in from a cleared road's edge a man keeps walking along it: clear of the foot of the plough's bank (EST) */
  AB.walkIn = 1.5;

  /* The tallest thing the slope allows at a distance from the runway's centre line (m). */
  function heightAllowed(y        )         { return Math.max(0, (Math.abs(y - AB.runway.y) - AB.strip) / AB.slope); }
  /* The inhabited building distance for Q kg net explosive (m). */
  function inhabitedDistance(Q        )         { return 22.2 * Math.cbrt(Q); }
  AB.heightAllowed = heightAllowed; AB.inhabitedDistance = inhabitedDistance; AB.standX = standX;

  /* The look of the tall sheds (box-geom.js reads b.look; the battle reads none of it): the hangar as the river field's
     are (airfield.js LOOK.hangar), sheet on a frame with a barrel roof. */
  const hangarLook = (w        , open        ) => ({
    finish: 'sheet', colour: ['#8d9396', '#7f8a86', '#8a8f88'], storeys: 2, groundH: 8, storeyH: 4, windows: 'ribbon', win: { w: 1.2, h: 1.1, sill: 1.4 },
    bay: 4, phase: 2, ground: 'loading', glass: 'clear', wear: .3, lit: 0,
    signs: [0, 1, 2].map((i) => ({ side: 'n', at: w / 2, z: 9.05 + i * .95, w: open + .4, h: .9, bg: ['#7a8582', '#6f7a77', '#768180'][i], text: i === 1 ? '1' : undefined, colour: '#e2e0d6' })),
    roof: { kind: 'barrel', material: 'sheet', colour: '#5f7d5c', eaves: .2, parapet: 0, clutter: 'none' },
  });

  /* Lay the field. Called from the base's own plan (places.js buildBase) with the kit's origin at the map's corner. */
  S.airbaseLay = function (sim     , PL     , a     , spec     ) {
    const K = S.placeKit;
    if (!K || !AB.on) return;
    const { raise, area, prop, station, decor, road, desk } = K;
    const rnd = rng(hash('airbase:' + (spec.seed || 1)));
    const R = AB.runway, T = AB.taxiway, A = AB.apron;
    const F      = PL.field = { runway: R, taxiway: T, apron: A, stands: [], pads: [], slots: {}, lamps: [], socks: [] };
    if (!Array.isArray(sim.dressing)) sim.dressing = [];
    const D = (r     ) => { sim.dressing.push(r); return r; };
    const hard = (x0        , y0        , x1        , y1        , surface         , extra      ) => {
      /* hard standing is a road as wide as it is deep (as the compound's vehicle park is) */
      const wide = Math.abs(y1 - y0), ym = (y0 + y1) / 2;
      return road(sim, x0, ym, x1, ym, wide, { surface: surface || 'airfield', field: true, kerb: false, marks: false, drains: false, manholes: false, ...(extra || {}) });
    };

    /* ---- the runway, the taxiway and its links ---- */
    road(sim, R.x0, R.y, R.x1, R.y, R.w, { surface: 'airfield', field: true, runway: true, kerb: false, marks: false, drains: false, manholes: false });
    road(sim, R.x0, T.y, R.x1, T.y, T.w, { surface: 'airfield', field: true, kerb: false, marks: false, drains: false, manholes: false });
    for (const [, x] of AB.links) road(sim, x, R.y, x, T.y, T.w, { surface: 'airfield', field: true, kerb: false, marks: false, drains: false, manholes: false });
    area(PL, 'runway', 'The runway', R.x0, R.y - R.w / 2, R.x1, R.y + R.w / 2, 'runway');
    /* the paint: the centre line's dashes, the edge lines, the threshold bars and the numbers' blocks; the taxiway's
       yellow line, the links', the holding bars at the strip's edge */
    const white = '#e2e1d8', yellow = '#c9a83a';
    for (let x = R.x0 + 60; x < R.x1 - 60; x += 50) D({ k: 'marking', x, y: R.y, x2: x + 30, y2: R.y, wd: 1.2, c: white });
    for (const y of [R.y - R.w / 2 + 1.05, R.y + R.w / 2 - 1.05]) D({ k: 'marking', x: R.x0, y, x2: R.x1, y2: y, wd: .9, c: white });
    for (const e of [R.x0 + 6, R.x1 - 36]) for (let k = 0; k < 8; k++) { const yy = R.y - R.w / 2 + 3 + k * (R.w - 6) / 8 + 1.2; D({ k: 'marking', x: e, y: yy, x2: e + 30, y2: yy, wd: 2.4, c: white }); }
    D({ k: 'marking', x: R.x0, y: T.y, x2: R.x1, y2: T.y, wd: .5, c: yellow });
    for (const [, x] of AB.links) {
      D({ k: 'marking', x, y: R.y + R.w / 2, x2: x, y2: T.y, wd: .5, c: yellow });
      for (const dy of [0, .9]) D({ k: 'marking', x: x - T.w / 2, y: R.y + AB.hold + dy, x2: x + T.w / 2, y2: R.y + AB.hold + dy, wd: .3, c: yellow });
    }
    /* the lights: white along the runway's edges every 60 m, green across each threshold, blue along the taxiway */
    for (let x = R.x0; x <= R.x1 + 1e-6; x += 60) for (const y of [R.y - R.w / 2 - 1.5, R.y + R.w / 2 + 1.5]) F.lamps.push({ x, y, c: 'white' });
    for (const x of [R.x0 - 3, R.x1 + 3]) for (let k = 0; k < 8; k++) F.lamps.push({ x, y: R.y - R.w / 2 + 3 + k * (R.w - 6) / 7, c: 'green' });
    for (let x = R.x0; x <= R.x1 + 1e-6; x += 50) for (const y of [T.y - T.w / 2 - 1, T.y + T.w / 2 + 1]) {
      if (y > T.y && x > A.x0 - 10 && x < A.x1 + 10) continue;                 // the apron's own edge
      if (y < T.y && AB.links.some(([, lx]     ) => Math.abs(lx - x) < T.w / 2 + 2)) continue;
      F.lamps.push({ x, y, c: 'blue' });
    }
    /* the approach lights: bars of five along the centre line for 300 m beyond each end */
    for (const [x0, dir] of [[R.x0, -1], [R.x1, 1]]) for (let k = 1; k <= 5; k++) for (let j = -2; j <= 2; j++) F.lamps.push({ x: x0 + dir * k * 60, y: R.y + j * 3, c: 'white', tall: 1 + k * .25 });
    decor(PL, 'fieldlamps', R.x0, R.y, { lamps: F.lamps });
    /* a windsock south of each threshold at the strip's edge, and one by the tower */
    for (const [x, y] of [[R.x0 + 90, R.y + AB.strip + 6], [R.x1 - 90, R.y + AB.strip + 6], [1132, 606]]) { F.socks.push({ x, y, h: 6.4 }); decor(PL, 'sockmast', x, y, { h: 6.4 }); }

    /* ---- the apron: six stands between blast walls, each entered from the lane behind and left by the front ---- */
    hard(A.x0, A.y0, A.x1, A.y1);
    area(PL, 'apron', 'The apron', A.x0, A.y0, A.x1, A.y1, 'apron');
    const St = AB.stands;
    for (let k = 0; k < St.n; k++) {
      const x = standX(k);
      F.stands.push({ id: 'S' + (k + 1), k, x, y: A.standY, heading: N, user: null });
      /* the lead-in from the lane behind and the lead-out to the taxiway, the stand's number and its stop bar */
      D({ k: 'marking', x, y: A.backY, x2: x, y2: T.y, wd: .4, c: yellow });
      D({ k: 'marking', x: x - 4, y: A.standY - 7, x2: x + 4, y2: A.standY - 7, wd: .4, c: yellow });
      /* where the crew chief stands to see her out and in, and the points of the walk-round */
      station(PL, 'apron', 'marshal', x - 9, A.standY - 16, SO, 'stand', { stand: k });
      station(PL, 'apron', 'chock', x - 3.2, A.standY + 1, E, 'kneel', { stand: k });
    }
    for (let k = 0; k <= St.n; k++) {
      const x = St.x0 - St.pitch / 2 + k * St.pitch;
      const o = prop(sim, PL, 'hesco', x, (St.wallY0 + St.wallY1) / 2, 2, St.wallY1 - St.wallY0, St.wallH, { material: 'sand', hp: 2400 });
      o.blastWall = true;
    }
    D({ k: 'marking', x: A.laneW, y: T.y, x2: A.laneW, y2: A.backY, wd: .4, c: yellow });
    D({ k: 'marking', x: A.laneE, y: T.y, x2: A.laneE, y2: A.backY, wd: .4, c: yellow });
    D({ k: 'marking', x: A.laneW, y: A.backY, x2: A.laneE, y2: A.backY, wd: .4, c: yellow });
    /* the apron's floods: four masts along its back edge */
    F.floods = [1010, 1100, 1190, 1280].map((x) => ({ x, y: A.y1 + 3, yaw: N, field: true }));
    for (const f of F.floods) { prop(sim, PL, 'floodmast', f.x, f.y, .5, .5, 14, { material: 'steel', hp: 300 }); }

    /* ---- the helicopter pads, and the casualty pad by the compound ---- */
    const half = AB.padSize / 2;
    AB.pads.forEach(([x, y]          , i        ) => {
      hard(x - half, y - half, x + half, y + half, 'concrete');
      F.pads.push({ id: 'H' + (i + 1), i, x, y, user: null });
      decor(PL, 'padmark', x, y, { s: AB.padSize });
      station(PL, 'pads', 'marshal', x + half + 4, y + half + 2, W, 'stand', { pad: i });
    });
    area(PL, 'pads', 'The helicopter pads', AB.pads[0][0] - half - 6, AB.pads[0][1] - half - 6, AB.pads[AB.pads.length - 1][0] + half + 6, AB.pads[0][1] + half + 6, 'pads');
    {
      const M = AB.medPad;
      hard(M.x - half, M.y - half, M.x + half, M.y + half, 'concrete');
      F.medPad = { id: 'MED', x: M.x, y: M.y, user: null };
      decor(PL, 'padmark', M.x, M.y, { s: AB.padSize, cross: true });
      area(PL, 'medpad', 'The casualty pad', M.x - half - 4, M.y - half - 4, M.x + half + 4, M.y + half + 4, 'pads');
      F.socks.push({ x: M.x + half + 8, y: M.y - half - 2, h: 5 }); decor(PL, 'sockmast', M.x + half + 8, M.y - half - 2, { h: 5 });
    }

    /* ---- the roads: out of the compound's east gate and north to the flight line; the service road behind the
       technical site, from the fuel to the bomb dump; the main supply route south from the main gate ---- */
    const O = PL.origin || { x: 0, y: 0 }, Rd = AB.road;
    const lane = { surface: 'asphalt', kerb: false, marks: false, drains: false, manholes: false };
    road(sim, O.x + 157, O.y + 32, Rd.northX, O.y + 32, Rd.w, lane);
    road(sim, Rd.northX, O.y + 32, Rd.northX, A.y1 - 6, Rd.w, lane);
    road(sim, Rd.x0, Rd.y, Rd.x1, Rd.y, 6, lane);
    /* where a vehicle goes on the field (driveTo, below): a service lane along the apron's back edge, clear of the
       lane the aircraft taxi in by, with a spur into each stand beside where the aircraft stands; a track to the
       pads and a lane along their south side. A vehicle never uses the runway or the taxiway. */
    const svc = { surface: 'airfield', field: true, drive: true, kerb: false, marks: false, drains: false, manholes: false };
    road(sim, A.laneW, A.y1 - 6, A.laneE + 6, A.y1 - 6, 4, svc);
    for (let k = 0; k < AB.stands.n; k++) road(sim, standX(k) + 13, A.y1 - 6, standX(k) + 13, A.standY + 6, 3.5, svc);
    for (const y of [A.y1 - 8, A.y1 - 4]) D({ k: 'marking', x: A.laneW, y, x2: A.laneE + 6, y2: y, wd: .15, c: white });
    road(sim, 870, Rd.y, 870, 548, 4, lane);
    road(sim, AB.pads[0][0] - 12, 548, AB.pads[AB.pads.length - 1][0] + 22, 548, 4, lane);
    road(sim, O.x + 80, O.y + 119, O.x + 80, sim.map.h, 7, { ...lane, marks: true });
    /* the way to the casualty pad off the gate road */
    road(sim, AB.medPad.x, O.y + 32, AB.medPad.x, AB.medPad.y - half, 4, lane);
    F.gateRoad = { x: Rd.northX, y0: A.y1, y1: O.y + 32 };
    /* where the stretcher party waits for the helicopter: two men side by side on made ground (the ground the field
       keeps cleared, in winter as in summer), off the pad's own standing and `bearerClear` metres or more from its
       edge, as near the pad as that allows. Found from the roads as laid, not typed in: (Wide ground 7.359) the point
       typed in before stood 11 m off the gate road in the snow. */
    {
      const w = bearerWait(sim, AB.medPad, half);
      for (const s of [-1, 1]) station(PL, 'medpad', 'bearer', w.x + s * AB.bearerSide * w.px, w.y + s * AB.bearerSide * w.py, w.face, 'stand');
    }

    /* ---- the squadron's building: the crew room, the briefing room, operations ---- */
    raise(sim, PL, {
      key: 'sqnops', label: 'Squadron operations', x0: 1080, y0: 614, x1: 1124, y1: 636, kind: 'office', material: 'brick',
      rooms: [['aircrew', 'Aircrew room', 1080, 614, 1098, 636], ['airbrief', 'Flying briefing room', 1098, 614, 1112, 636], ['airops', 'Squadron operations', 1112, 614, 1124, 636]],
      doors: [['h', 614, 1089, 1.4], ['v', 1098, 625], ['v', 1112, 625], ['h', 636, 1118], ['h', 614, 1118]],
    }, rnd);
    prop(sim, PL, 'table', 1089, 626, 2.4, 1, .76, { room: 'aircrew' });
    for (const [x, y, f] of [[1081.2, 618, E], [1081.2, 621, E], [1081.2, 630, E], [1081.2, 633, E], [1096.8, 618, W], [1096.8, 621, W], [1096.8, 630, W], [1096.8, 633, W], [1088, 624.8, SO], [1090, 624.8, SO], [1088, 627.2, N], [1090, 627.2, N]]) {
      decor(PL, 'chair', x, y, { face: f }); station(PL, 'aircrew', 'crewchair', x, y, f, 'sit');
    }
    decor(PL, 'board', 1105, 614.3, { face: SO, w: 4 }); prop(sim, PL, 'lectern', 1105, 616, .6, .5, 1.15, { room: 'airbrief' });
    station(PL, 'airbrief', 'briefer', 1106.2, 616, SO, 'stand');
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = 1101 + k * 2.7, y = 620 + r * 2.2; decor(PL, 'chair', x, y, { face: N }); station(PL, 'airbrief', 'briefchair', x, y, N, 'sit'); }
    desk(sim, PL, 'airops', 1116, 634.85, SO); desk(sim, PL, 'airops', 1120.5, 634.85, SO);
    decor(PL, 'board', 1123.7, 622, { face: W, w: 5 }); station(PL, 'airops', 'flyboard', 1122.6, 622, E, 'stand');

    /* ---- the tower: the approach room at its foot, and the cab on its shaft. The battle has one storey: a controller
       in the cab stands at a station with a height (station.z), over the stair's own room, reached by the stair in
       the time it takes to climb it (places.js placeArrive). The cab's floor is 13.6 m up, its roof 17 m: the slope
       allows 30 m here. ---- */
    {
      const Tw = AB.tower, C = Tw.cab;
      raise(sim, PL, {
        key: 'tower', label: 'Control tower', x0: Tw.x0, y0: Tw.y0, x1: Tw.x1, y1: Tw.y1, kind: 'office', material: 'concrete',
        rooms: [['approach', 'Approach room', Tw.x0, Tw.y0, Tw.x0 + 10, Tw.y1], ['towerstair', 'Tower stair', Tw.x0 + 10, Tw.y0, Tw.x1, Tw.y1]],
        doors: [['h', Tw.y1, Tw.x0 + 5], ['v', Tw.x0 + 10, Tw.y1 - 3]], blind: ['towerstair'],
      }, rnd);
      const shaft = prop(sim, PL, 'shaft', C.x, C.y, 3.6, 3.6, C.z - 3.3, { material: 'concrete', hp: 1500, z: 3.3 });
      shaft.towerShaft = true;
      const cab = prop(sim, PL, 'towercab', C.x, C.y, C.s, C.s, C.h, { material: 'steel', hp: 300, z: C.z });
      cab.towerCab = true;
      F.tower = { x: C.x, y: C.y, z: C.z + 1.25, cab: C };
      /* the cab's three positions, looking north over the apron to the runway: local, ground, and the assistant's */
      for (const [i, dx] of [[0, -1.6], [1, 0], [2, 1.6]]) station(PL, 'towerstair', 'towerpos', C.x + dx, C.y - 1.9, N, 'stand', { z: C.z, approach: { x: C.x, y: Tw.y1 - 2.2 }, pos: ['local', 'ground', 'assistant'][i], at: { x: C.x + dx, y: C.y - 1.7 } });
      /* (the cab 7.25) ...and behind each, where the man who relieves him stands for the hand-over. The watches
         overlap a quarter of an hour so that the cab is never empty, and a position holds one man: in 7.23 the
         relief took whichever position was free, which was the assistant's, and stood there for his whole watch
         (the second man of the watch found none and stood at the stair's foot). With the assistant's position
         manned there was none free at all, and the afternoon's cab was empty: nothing was cleared to land. */
      for (const [i, dx] of [[0, -1.6], [1, 0], [2, 1.6]]) station(PL, 'towerstair', 'towerrelief', C.x + dx - .55, C.y - .95, N, 'stand', { z: C.z, approach: { x: C.x, y: Tw.y1 - 2.2 }, pos: ['local', 'ground', 'assistant'][i], at: { x: C.x + dx, y: C.y - 1.7 } });
      /* the approach room: two radar positions and the met man's desk */
      for (const x of [Tw.x0 + 2.5, Tw.x0 + 6]) { prop(sim, PL, 'console', x, Tw.y0 + 1.1, 3, .7, .76, { room: 'approach', face: N }); decor(PL, 'chair', x, Tw.y0 + 2.25, { face: N }); station(PL, 'approach', 'console', x, Tw.y0 + 2.25, N, 'type', { at: { x, y: Tw.y0 + 1.1 } }); }
      desk(sim, PL, 'approach', Tw.x0 + 3, Tw.y1 - 1.15, SO);
    }

    /* ---- the fire section: its room, and the two crash tenders stood outside it facing the apron ---- */
    raise(sim, PL, { key: 'firesection', label: 'Fire section', x0: 1170, y0: 614, x1: 1182, y1: 626, kind: 'house', material: 'brick', rooms: [['firecrew', 'Fire section', 1170, 614, 1182, 626]], doors: [['h', 614, 1176, 1.4]] }, rnd);
    prop(sim, PL, 'table', 1176, 621, 2.4, 1, .76, { room: 'firecrew' });
    for (const [dx, dy, f] of [[-1, -.95, SO], [0, -.95, SO], [1, -.95, SO], [-1, .95, N], [0, .95, N], [1, .95, N]]) { decor(PL, 'stool', 1176 + dx, 621 + dy, {}); station(PL, 'firecrew', 'mess', 1176 + dx, 621 + dy, f, 'sit', { at: { x: 1176 + dx, y: 621 } }); }
    /* (7.24: four and a half metres east of where 7.23 stood them. One of the apron's flood masts is at 1190, 603,
       dead ahead of the first tender's bay as it was: nobody had driven a tender until now.) */
    F.slots.tender = [{ x: 1193.5, y: 620, angle: N }, { x: 1199.5, y: 620, angle: N }];
    /* (7.24) the tug stands with them: it is the crash line's as much as the flight line's */
    F.slots.tug = [{ x: 1205.5, y: 620, angle: N }];
    hard(1184, 606, 1209, 630, 'concrete');

    /* ---- the arresting cables (7.24): the pendant is the battle's (flight.ts arrestMake, made in airbaseSetup); here
       only where it lies and the lids of its two reel housings, which are ground and not things that stand ---- */
    F.cables = [R.x0 + AB.cables.in, R.x1 - AB.cables.in].map((x        , i        ) => ({ id: i ? 'E' : 'W', x, y: R.y, half: AB.cables.half }));
    for (const c of F.cables) for (const s of [-1, 1]) decor(PL, 'absorber', c.x, c.y + s * c.half, { face: s > 0 ? N : SO });

    /* ---- the hangar: 40 m square and 12 high (the slope allows 29 m here), its door to the apron ---- */
    if (S.riverShell) {
      const x0 = 1212, y0 = 612, x1 = 1252, y1 = 652, open = 26;
      const b = S.riverShell(sim, x0, y0, x1, y1, { material: 'steel', t: .12, h: 12, hp: 160 }, {
        kind: 'hangar', label: 'the hangar', ceiling: 10, doors: [{ side: 'n', at: (x0 + x1) / 2, w: open, head: 9 }, { side: 's', at: x0 + 6, w: 1.5 }], look: hangarLook(x1 - x0, open),
      });
      b.place = 'hangar'; b.roofed = true;
      const q = b.rooms[0]; q.key = 'hangar'; q.label = 'Hangar';
      PL.rooms.hangar = { key: 'hangar', label: 'Hangar', x0, y0, x1, y1, cx: q.cx, cy: q.cy, building: b.id, roomId: 0, kind: 'hall', inside: true };
      F.hangar = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, door: { x: (x0 + x1) / 2, y: y0 } };
      for (const y of [622, 630, 638]) { prop(sim, PL, 'bench', x1 - 1.2, y, .8, 3, .9, { room: 'hangar', face: E }); station(PL, 'hangar', 'bench', x1 - 2.2, y, E, 'work', { at: { x: x1 - 1.2, y } }); }
      for (const [x, y] of [[x0 + 3, 646], [x0 + 6.5, 646], [x0 + 10, 646]]) prop(sim, PL, 'crate', x, y, 1.6, 1.2, 1.1, { room: 'hangar' });
      for (const [x, y, f] of [[1226, 627, E], [1238, 627, W], [1232, 638, N]]) station(PL, 'hangar', 'airframe', x, y, f, 'work', { at: { x: 1232, y: 630 } });
    }

    /* ---- the flight line's own mess and lines: nobody walks 300 m to the compound for his dinner ---- */
    raise(sim, PL, {
      key: 'airmess', label: 'Flight line mess', x0: 1080, y0: 654, x1: 1112, y1: 672, kind: 'office', material: 'brick',
      rooms: [['airkitchen', 'Flight line kitchen', 1080, 654, 1088, 672], ['airdining', 'Flight line mess', 1088, 654, 1112, 672, 'hall']],
      doors: [['h', 654, 1084], ['h', 654, 1100, 1.6], ['v', 1088, 663]],
    }, rnd);
    for (const y of [658, 662, 668]) { prop(sim, PL, 'range', 1081.2, y, .8, 1.8, .92, { room: 'airkitchen', face: W }); station(PL, 'airkitchen', 'range', 1082.25, y, W, 'work'); }
    for (const x of [1093, 1099, 1105]) for (const y of [659, 667]) {
      prop(sim, PL, 'table', x, y, 2.4, .9, .75, { room: 'airdining' });
      for (const dx of [-.6, .6]) for (const [dy, f] of [[-.85, SO], [.85, N]]) { decor(PL, 'stool', x + dx, y + dy, {}); station(PL, 'airdining', 'dine', x + dx, y + dy, f, 'eat', { at: { x: x + dx, y } }); }
    }
    raise(sim, PL, {
      key: 'airlines', label: 'The flight line\'s lines', x0: 1120, y0: 654, x1: 1204, y1: 672, kind: 'apartment', material: 'brick',
      rooms: [['airdorm1', 'Airmen\'s room', 1120, 654, 1162, 672, 'hall'], ['airdorm2', 'Aircrew room (sleeping)', 1162, 654, 1204, 672, 'hall']],
      doors: [['h', 654, 1141], ['h', 654, 1183], ['v', 1162, 663]],
    }, rnd);
    for (const [room, x0, door] of [['airdorm1', 1122, 1141], ['airdorm2', 1164, 1183]]         ) {
      for (let k = 0; k < 18; k++) {
        const x = x0 + k * 2.2;
        if (Math.abs(x - door) > 1.4) { prop(sim, PL, 'cot', x, 656.4, .8, 1.9, .45, { room, face: SO }); station(PL, room, 'cot', x, 656.4, N, 'lie', { at: { x, y: 656.4 } }); }
        prop(sim, PL, 'cot', x, 669.6, .8, 1.9, .45, { room, face: N }); station(PL, room, 'cot', x, 669.6, SO, 'lie', { at: { x, y: 669.6 } });
      }
      const tx = x0 + 19; prop(sim, PL, 'table', tx, 663, 3, 1, .76, { room });
      for (const dx of [-1, 0, 1]) for (const [dy, f] of [[-.95, SO], [.95, N]]) { decor(PL, 'stool', tx + dx, 663 + dy, {}); station(PL, room, 'mess', tx + dx, 663 + dy, f, 'sit', { at: { x: tx + dx, y: 663 } }); }
    }

    /* ---- the rotary flight's hut by the pads ---- */
    raise(sim, PL, { key: 'rotaryhut', label: 'Rotary flight', x0: 792, y0: 560, x1: 816, y1: 572, kind: 'house', material: 'wood', rooms: [['helocrew', 'Rotary flight', 792, 560, 816, 572]], doors: [['h', 560, 804, 1.4], ['h', 572, 798]] }, rnd);
    prop(sim, PL, 'table', 804, 567, 3, 1, .76, { room: 'helocrew' });
    for (const dx of [-1, 0, 1]) for (const [dy, f] of [[-.95, SO], [.95, N]]) { decor(PL, 'stool', 804 + dx, 567 + dy, {}); station(PL, 'helocrew', 'crewchair', 804 + dx, 567 + dy, f, 'sit', { at: { x: 804 + dx, y: 567 } }); }
    for (const [x, f] of [[793.2, E], [814.8, W]]) for (const y of [563, 566, 569]) { decor(PL, 'chair', x, y, { face: f }); station(PL, 'helocrew', 'crewchair', x, y, f, 'sit'); }
    desk(sim, PL, 'helocrew', 810, 571.15, SO);

    /* ---- the fuel: two tanks in an earth bund, well away from everything; the bowsers stand at its gate. Four of
       them: a turn-round is a drive, four minutes at the pump and a drive back, and with two the field could not keep
       ten aircraft turned round to its own programme (four sorties a day were scrubbed for want of fuel) ---- */
    {
      const Fu = AB.fuel;
      for (const [x, y] of Fu.tanks) { const t = prop(sim, PL, 'fueltank', x, y, Fu.r * 2, Fu.r * 2, Fu.h, { material: 'steel', hp: 700 }); t.fuelKg = Fu.kg; }
      const berm = (x        , y        , w        , d        ) => { const o = prop(sim, PL, 'bund', x, y, w, d, 1.6, { material: 'sand', hp: 2000 }); o.bund = true; };
      const mx = (Fu.x0 + Fu.x1) / 2, my = (Fu.y0 + Fu.y1) / 2, gate = Fu.x1 - 14;
      berm(mx, Fu.y0, Fu.x1 - Fu.x0, 2.2); berm(Fu.x0, my, 2.2, Fu.y1 - Fu.y0); berm(Fu.x1, my, 2.2, Fu.y1 - Fu.y0);
      berm((Fu.x0 + gate - 4) / 2, Fu.y1, gate - 4 - Fu.x0, 2.2); berm((gate + 4 + Fu.x1) / 2, Fu.y1, Fu.x1 - gate - 4, 2.2);
      area(PL, 'fuel', 'The fuel', Fu.x0, Fu.y0, Fu.x1 + 72, Rd.y + 4, 'fuel');
      hard(Fu.x1 + 6, 626, Fu.x1 + 72, 642, 'concrete');
      F.slots.bowser = [14, 30, 46, 62].map((dx) => ({ x: Fu.x1 + dx, y: 634, angle: E }));
      for (const dx of [0, -2.5, 2.5, -5]) station(PL, 'fuel', 'pump', gate + dx, Fu.y1 + 3.5, N, 'work');
      F.fuel = { x: gate, y: Fu.y1 + 6 };
    }

    /* ---- the bomb dump: four bays, each a U of earth open to the road, two crews' work between them ---- */
    {
      const Du = AB.dump;
      area(PL, 'dump', 'The bomb dump', Du.bays[0][0] - Du.w, Rd.y + 3, Du.bays[Du.bays.length - 1][0] + Du.w, Du.bays[0][1] + Du.d, 'dump');
      F.bays = [];
      for (const [i, [x, y]] of Du.bays.entries()) {
        const berm = (bx        , by        , w        , d        ) => { const o = prop(sim, PL, 'bund', bx, by, w, d, 2.6, { material: 'sand', hp: 3000 }); o.bund = true; };
        berm(x - Du.w / 2, y, 3, Du.d); berm(x + Du.w / 2, y, 3, Du.d); berm(x, y + Du.d / 2, Du.w + 3, 3);
        for (const dx of [-5, 0, 5]) prop(sim, PL, 'bombrack', x + dx, y + 2, 3.4, 5.5, .9, { material: 'steel', hp: 400 });
        station(PL, 'dump', 'bay', x - 2.5, y - 4.4, SO, 'work', { bay: i }); station(PL, 'dump', 'bay', x + 2.5, y - 4.4, SO, 'work', { bay: i });
        F.bays.push({ i, x, y, door: { x, y: y - Du.d / 2 - 2 } });
        road(sim, x, Rd.y, x, y - Du.d / 2, 5, lane);
      }
      F.slots.trolley = [{ x: Du.bays[0][0] - 18, y: Rd.y + 8, angle: E }];
    }

    /* ---- the field's wire, its two guard posts, and the trees kept off the strip and the approaches ---- */
    decor(PL, 'wire', 0, 0, { path: [[240, 250], [2160, 250], [2160, 700], [1900, 700], [1900, 706], [540, 706], [540, 700], [240, 700], [240, 250]] });
    area(PL, 'fieldgate', 'The flight line gate', 1000, 694, 1024, 710, 'gate');
    prop(sim, PL, 'sandbags', 1003.5, 700, 1.4, 2.2, 1.1, {}); station(PL, 'fieldgate', 'post', 1005.4, 700, SO, 'sentry');
    area(PL, 'dumpgate', 'The bomb dump\'s gate', 1688, 636, 1700, 650, 'gate');
    prop(sim, PL, 'sandbags', 1692, 640.5, 2.2, 1.4, 1.1, {}); station(PL, 'dumpgate', 'post', 1692, 642.4, W, 'sentry');
    PL.routes.flightline = [{ x: 990, y: 606 }, { x: 1300, y: 606 }, { x: 1300, y: 648 }, { x: 990, y: 648 }];
    {
      /* groves in the country round the field, none on anything built, and none nearer the runway than the slope
         allows a tree of twenty-two metres to stand (75 + 22 x 7 = 229 m from the centre line: the first plan kept
         them 150 m off, by eye, and the edition's own test found a 17 m tree where the rule allows 11) */
      const built = (x        , y        , r        ) => x > 480 - r && x < 1920 + r && y > 400 - r && y < 720 + r || x > O.x - 40 - r && x < O.x + 300 + r && y > O.y - 40 - r && y < O.y + 160 + r || Math.abs(x - (O.x + 80)) < 14 + r && y > O.y;
      let n = 0;
      for (let tries = 0; tries < 400 && n < 34; tries++) {
        const r = 7 + rnd() * 16, x = 30 + rnd() * (sim.map.w - 60), y = 30 + rnd() * (sim.map.h - 60);
        if (Math.abs(y - R.y) < AB.strip + 22 * AB.slope + r || built(x, y, r)) continue;
        sim.zones.push({ type: 'grove', x: Math.round(x), y: Math.round(y), r: Math.round(r * 10) / 10 }); n++;
      }
    }

    /* ---- (On the scope) the radars' tower and shelter, where the field's radars stand (radar.ts RM.fieldWorks): steel
       the battle has, laid with the rest of the field so its men's ways and its sight lines know them from the start ---- */
    if (S.radarModel && S.radarModel.fieldWorks) F.radarWorks = S.radarModel.fieldWorks(sim).map((o     ) => o.id);

    /* ---- every hard surface of the base, the compound's too, as a record the page draws crisp (airbase-ui.js): the
       ground's one picture is over a metre a texel on a map this size ---- */
    for (const rd of sim.roads) if (rd.place) decor(PL, 'hardstand', rd.points[0][0], rd.points[0][1], { pts: rd.points.map((q          ) => [q[0], q[1]]), w: rd.width, surface: rd.surface || 'asphalt' });

    /* ---- where its people walk, sleep and work ---- */
    PL.precincts = AB.precincts.map((p     ) => ({ ...p }));
    PL.links = AB.linksOnFoot.map((l     ) => ({ a: l.a, b: l.b, points: l.points.map((q     ) => ({ ...q })) }));
    /* the way to the flight line on foot: up the gate road from where it turns north, on the road */
    for (const l of AB.linksOnFoot) if (l.gateRoad) {
      const L = PL.links[AB.linksOnFoot.indexOf(l)], x = Rd.northX + Rd.w / 2 - AB.walkIn;
      L.points = [{ x, y: O.y + 32 }, { x, y: l.points[l.points.length - 1].y }];
    }
    Object.assign(PL.sleep, { pilot: 'airdorm2', helopilot: 'airdorm2', crewman: 'airdorm2', groundcrew: 'airdorm1', armourer: 'airdorm1', refueller: 'airdorm1', atc: 'airdorm2', firecrew: 'airdorm1', airguard: 'airdorm1', aircook: 'airdorm1', metman: 'airdorm2', towerhand: 'airdorm2' });
    PL.power.floods.push(...F.floods);
    PL.field = F;
  };

  /* ==== THE FLEET ================================================================================================== */

  /* What stands on the field: two flights of fighter-bombers, a pair of attack jets, a pair of gunships, a lift
     helicopter and the casualty helicopter, by the War's own types and names (war-air.js TYPES: its `fighter`, `attack`,
     `helo` and `lift`), as the airframes the battle already flies (flight.ts WING, rotors.ts TYPES). Zarechye flies its
     own; everybody else the Compact's. */
  const FLEETS      = {
    west: { jets: [['viper', 'VIPER', 1], ['viper', 'VIPER', 1], ['viper', 'LANCER', 2], ['viper', 'LANCER', 2], ['hog', 'TUSK', 3], ['hog', 'TUSK', 3]],
      helos: [['dap', 'REAPER', 4, 'gun'], ['dap', 'REAPER', 4, 'gun'], ['h60', 'HAWK', 5, 'lift'], ['h60', 'DUSTOFF', 6, 'medevac']] },
    east: { jets: [['flanker', 'TALON', 1], ['flanker', 'TALON', 1], ['flanker', 'KESTREL', 2], ['flanker', 'KESTREL', 2], ['rook', 'ROOK', 3], ['rook', 'ROOK', 3]],
      helos: [['ka52', 'MAMBA', 4, 'gun'], ['ka52', 'MAMBA', 4, 'gun'], ['mi8', 'HIP', 5, 'lift'], ['mi8', 'HALO', 6, 'medevac']] },
  };
  const NUM = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINER'];
  const spell = (n                 ) => String(n).split('').map((d) => NUM[+d] || d).join(' ');
  const LINKS                         = { A: 'ALFA', B: 'BRAVO', C: 'CHARLIE', D: 'DELTA', E: 'ECHO' };

  /* The flying programme of a day: which flight goes when, and for how long (hours of the place's clock); each start
     is moved a few minutes either way by the day. The fighters fly round the clock, the attack jets by day only
     (war-air.js: an attack jet does not fly at night). A pair of jets is asked for two or three sorties a day, eight
     hours apart, which is a squadron's real rate when it is working hard and what the field can turn round at the
     clock its day is written for (to fly, land, taxi in, be fuelled and armed, crew out, start and taxi out is
     about twenty-three minutes of the battle's time, seven and a half hours of that clock): the first programme
     asked the fighters for five, and three sorties a day were scrubbed because their aircraft were still being
     fuelled and armed when the next came due. */
  const PROGRAMME        = [
    ['F1', 6.6, 1.5], ['A1', 7.4, 1.7], ['F2', 8.4, 1.5], ['G1', 9.1, 1.2], ['L1', 9.7, .8],
    ['F1', 14.2, 1.5], ['G1', 14.3, 1.2], ['L1', 15.0, .6, 'drill'], ['A1', 15.6, 1.7], ['F2', 16.6, 1.5],
    ['G1', 19.5, 1.1], ['F1', 21.8, 1.4],
  ];
  const FLIGHTS      = { F1: { jets: [0, 1], what: 'close support' }, F2: { jets: [2, 3], what: 'a strike' }, A1: { jets: [4, 5], what: 'close support', day: true },
    G1: { helos: [0, 1], what: 'armed escort' }, L1: { helos: [2], what: 'a lift forward' }, D1: { helos: [3], what: 'a casualty' } };
  /* When the casualty helicopter is called out, a day (hours), each moved by the day as the programme is. */
  const CASEVAC = [8.9, 13.2, 18.4, 1.8];

  const AIRM      = AB.air = {
    /* seconds: a jet's engine start (the starter, the light-up and the checks: EST 40 s; a real one, with its alignment,
       is several minutes), the time a crew chief takes to pull the chocks and wave her out */
    jetStart: 40, chocks: 6,
    taxi: { v: 9, vApron: 5, vBend: 3.4, a: .9, gap: 42, look: [8, 18] },
    /* the approach: its slope, where an arrival comes onto the tower's frequency (m from the threshold), where the
       wheels are aimed (m in from it), where a pilot without a clearance goes round, the height the flare begins at */
    slope: 3 * DEG, spawn: 7400, aim: 150, decide: 1300, flare: 9, trail: [3600, 7400],
    /* (7.24) one bound for the approach-end cable aims short, on the numbers: she wants her wheels down 150 m (500 ft)
       or more before the pendant, her nose coming down and her hook on the runway when she reaches it */
    aimCable: 30,
    /* separation: seconds a departure is held for one on final (a departure takes about a minute from its clearance at
       the hold to being off the far end, so at 100 an arrival on the frequency holds whoever is at the hold); the
       reduced runway separation between two of a flight landing by day (m down the runway, and the leader slower than
       rrsV m/s or already turning off: the military's 3,000 ft for similar fighters, as recalled). When six landings
       in ten went round again it was not this gap (70 or 100 s made no difference): the leader had rolled past his
       exit still holding the runway, and the pair rule refused a leader above 45 m/s. See the rollout's exit. */
    finalGap: 100, rrs: 950, rrsV: 70,
    /* the controller: seconds he takes over a decision, by his skill; seconds before a call unanswered is made again */
    think: [1.2, 4.5], recall: 22,
    /* a tail wind on the runway in use before it is changed (m/s), and for how long (s) */
    tailwind: 2.6, tailFor: 60,
    crewWalk: 70, turnround: .6,
    net: 'TOWER',
    /* (Keyed 7.116) how long a call or a switch waits for the controller's hands before it is done without them (s); where
       his hands rest at his position (stood at the console under the glass: at his sides, hands.js's sites); what his hands
       did */
    keyMax: 5, rest: { R: 'side', L: 'sideL' },
    handStats: { keyed: 0, thumb: 0, pressed: 0, without: 0, waitS: 0 },
  };

  /* ==== THE TAXI GRAPH ============================================================================================== */

  /* The ways an aircraft may taxi: nodes on the runway (R), at each link's holding point (H) and on the taxiway (T) for
     the five links; on the taxiway (TS), on the stand (S) and on the lane behind it (B) for each stand; the two side
     lanes' ends (LW, LE on the taxiway; BW, BE on the back lane). A stand is entered from behind and left by its
     front, so those two edges are one way. Every node's name is its own: `node` refuses a second of the same. */
  function buildGraph() {
    const R = AB.runway, T = AB.taxiway, A = AB.apron, nodes      = {}, adj      = {};
    const node = (id        , x        , y        ) => { if (nodes[id]) throw new Error('airbase: two taxi nodes named ' + id); nodes[id] = { id, x, y }; adj[id] = adj[id] || []; return id; };
    const edge = (a        , b        , one          ) => {
      const len = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
      adj[a].push({ to: b, len }); if (!one) adj[b].push({ to: a, len });
    };
    const chain = (ids          ) => { ids.sort((p, q) => nodes[p].x - nodes[q].x); for (let i = 0; i + 1 < ids.length; i++) edge(ids[i], ids[i + 1]); };
    const onT           = [], onR           = [], onB           = [];
    for (const [L, x] of AB.links) { onR.push(node('R' + L, x, R.y)); node('H' + L, x, R.y + AB.hold); onT.push(node('T' + L, x, T.y)); edge('R' + L, 'H' + L); edge('H' + L, 'T' + L); }
    for (let k = 0; k < AB.stands.n; k++) {
      const x = standX(k);
      onT.push(node('TS' + k, x, T.y)); node('S' + k, x, A.standY); onB.push(node('B' + k, x, A.backY));
      edge('S' + k, 'TS' + k, true); edge('B' + k, 'S' + k, true);
    }
    /* (the two side lanes' taxiway ends are LW and LE. In 7.23 they were TW and TE, and TE was already the taxiway's
       node at link E: the second of the name replaced the first, so the east holding point hung off the east lane by an
       edge of "30 m" that was 800 m long. No departure is sent to that holding point; who used the bad edge was every
       jet home that turned off at the fourth or the last link: the graph told her the short way to her stand was on
       down the runway to its east end, and she came back from there on a shallow diagonal across the grass. Found
       when a crash tender, sent home by the shortest way, drove to the far end of the runway.) */
    onT.push(node('LW', A.laneW, T.y)); onB.push(node('BW', A.laneW, A.backY)); edge('LW', 'BW');
    onT.push(node('LE', A.laneE, T.y)); onB.push(node('BE', A.laneE, A.backY)); edge('LE', 'BE');
    chain(onT); chain(onR); chain(onB);
    return { nodes, adj };
  }
  /* The shortest way from one node to another (Dijkstra over forty nodes). */
  function routeOf(G     , from        , to        , shut                                    )           {
    const dist      = { [from]: 0 }, prev      = {}, done      = {};
    for (;;) {
      let u                = null;
      for (const k in dist) if (!done[k] && (u == null || dist[k] < dist[u])) u = k;
      if (u == null || u === to) break;
      done[u] = true;
      for (const e of G.adj[u]) { if (shut && shut(u, e.to)) continue; const d = dist[u] + e.len; if (dist[e.to] == null || d < dist[e.to]) { dist[e.to] = d; prev[e.to] = u; } }
    }
    if (dist[to] == null) return [];
    const out = [to]; while (out[0] !== from) out.unshift(prev[out[0]]);
    return out;
  }
  /* A way as points with their distances along it, for a pilot to follow. */
  function wayOf(pts       ) {
    const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return { pts, s, len: s[s.length - 1], at: 0, seg: 0 };
  }
  function wayPoint(Wy     , d        ) {
    const s = Wy.s, n = s.length; d = clamp(d, 0, Wy.len);
    let i = 0; while (i < n - 2 && s[i + 1] < d) i++;
    const L = s[i + 1] - s[i] || 1, t = (d - s[i]) / L, a = Wy.pts[i], b = Wy.pts[i + 1];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, seg: i };
  }
  /* How far along its way she is: the nearest point of the legs at and just after the one she was on. */
  function wayProgress(Wy     , p     ) {
    let best = Wy.at, bd = Infinity;
    for (let i = Wy.seg; i < Math.min(Wy.pts.length - 1, Wy.seg + 3); i++) {
      const a = Wy.pts[i], b = Wy.pts[i + 1], L2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1;
      const t = clamp(((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / L2, 0, 1);
      const d = Math.hypot(p.x - (a.x + (b.x - a.x) * t), p.y - (a.y + (b.y - a.y) * t)), at = Wy.s[i] + Math.sqrt(L2) * t;
      if (d < bd - 1e-6 && at >= Wy.at - 1) { bd = d; best = at; Wy.segN = i; }
    }
    if (best > Wy.at) Wy.at = best;
    if (Wy.segN != null && Wy.segN > Wy.seg && Wy.at >= Wy.s[Wy.segN]) Wy.seg = Wy.segN;
    return Wy.at;
  }
  /* The next bend of more than 25 degrees ahead of a distance along the way: where it is. */
  function nextBend(Wy     , d        )         {
    for (let i = 1; i < Wy.pts.length - 1; i++) {
      if (Wy.s[i] <= d + .5) continue;
      const a = Wy.pts[i - 1], b = Wy.pts[i], c = Wy.pts[i + 1];
      let t = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x);
      while (t > Math.PI) t -= TAU; while (t < -Math.PI) t += TAU;
      if (Math.abs(t) > 25 * DEG) return Wy.s[i];
    }
    return Infinity;
  }

  /* ==== THE NET ===================================================================================================== */

  /* Everything said goes out on the tower's net by the battle's own transmit (comms.js): on the air for as long as its
     words take, one voice at a time, a flash breaking in. What a call leads to happens when it has been said. */
  function say(sim     , AIR     , from     , text        , opts      ) {
    AIR.talk.push({ from, text, type: opts && opts.type || 'AIR', priority: opts && opts.priority || 'routine', then: opts && opts.then || null, at: sim.time + (opts && opts.after || 0), to: opts && opts.to || null, n: AIR.said++ });
  }
  function talkStep(sim     , AIR     ) {
    if (AIR.onAir) {
      if (sim.time < AIR.onAir.until) return;
      const m = AIR.onAir; AIR.onAir = null;
      if (m.then) m.then();
    }
    let pick      = null;
    for (const m of AIR.talk) if (m.at <= sim.time && (!pick || (m.priority === 'flash' ? 0 : 1) < (pick.priority === 'flash' ? 0 : 1))) pick = m;
    if (!pick) return;
    /* (Keyed 7.116) the controller's hand on his press-to-talk first; a pilot's thumb on his stick's switch */
    const K = keyFor(sim, AIR, pick);
    if (K == null) return;
    const r = sim.transmit({ from: pick.from, to: null, net: AIRM.net, type: pick.type, priority: pick.priority, text: pick.text, channel: 'aviation', quality: .9 });
    if (!r) return;
    keyed(sim, AIR, r, K);
    if (pick.to) r.toCall = pick.to;
    AIR.talk.splice(AIR.talk.indexOf(pick), 1);
    AIR.onAir = { then: pick.then, until: r.time + r.seconds };
    AIR.stats.calls++;
  }
  /* ---- (Keyed 7.116) BY HAND ---------------------------------------------------------------------------------------
     The tower's words are its controller's, and they go out when his hand has the press-to-talk down (headset.ts ptt: his
     hand from the desk to the switch, the press, the words, back); a pilot's switch is under his thumb on the stick or the
     control wheel, the press alone. The record is made at once and its words start when the switch is down, as a man's
     handset does on the ground (hands.js radioKeyFor), so the net's slot moves with it. His panel is his hands' too: the
     crash bell and the runway in use are switches on it (headset.ts select), and what they do happens when they are down.
     A man whose hands are at one thing does the next when they are free; one that cannot be done in AIRM.keyMax is done
     without him, as before (counted). With nobody of the battle's at the local position (the tower in a man's hands, or
     a field with no controllers) nothing waits. */
  const HSM = () => { const H = S.headsetModel, Q = S.atSetsModel; return H && H.on === true && Q && Q.on === true ? H : null; };
  function keyer(sim     , AIR     )      {
    if (!HSM() || AIR.tower.hands || AIR.towerless) return null;
    const c = controllerOn(sim, AIR), u = c && c.unit;
    return u && u.alive && !u.possessed && !u.incapacitated ? u : null;
  }
  /* his hands: free, or at a headset or a boom he puts down at once; an act long past its end holds nothing */
  function handsFree(sim     , u     )          {
    const h = u.hands; if (!h) return true;
    if (h.act === 'headset' || h.act === 'mic' || h.T1 < sim.time - 2) { if (sim.handsAbort) sim.handsAbort(u); return !u.hands; }
    return false;
  }
  const callSecs = (text        ) => clamp(text.trim().split(/\s+/).length * .38 + .55, .8, 9);
  /* when the words of `pick` can start: {at, u}; null while the controller's hands are busy (not past AIRM.keyMax) */
  function keyFor(sim     , AIR     , pick     )      {
    const H = HSM(), t = sim.time; if (!H) return { at: t, u: null };
    if (pick.from !== AIR.tower.station) { AIRM.handStats.thumb++; return { at: t + H.key, u: null }; }
    const u = keyer(sim, AIR); if (!u) return { at: t, u: null };
    if (pick.wait == null) pick.wait = t;
    if (!handsFree(sim, u)) { if (t - pick.wait < AIRM.keyMax) return null; AIRM.handStats.without++; return { at: t, u: null }; }
    if (sim.handsStart(u, 'ptt', { talk: callSecs(pick.text), rest: AIRM.rest }) > 0) { const k = S.keyedAt ? S.keyedAt(u) : null; if (k != null) { AIRM.handStats.keyed++; return { at: k, u }; } }
    AIRM.handStats.without++;
    return { at: t, u: null };
  }
  /* the record's words from when the switch is down, the net's slot with them; his switch held through them */
  function keyed(sim     , AIR     , r     , K     ) {
    if (K.at > r.time) {
      const nb = sim.netBusy && sim.netBusy[AIRM.net];
      if (nb && Math.abs(nb.until - (r.time + r.seconds)) < 1e-6) nb.until = K.at + r.seconds;
      AIRM.handStats.waitS += K.at - r.time; r.time = K.at;
    }
    if (K.u && S.keyHold) S.keyHold(K.u, r.time + r.seconds);
  }
  /* A switch on his panel, and what it does when it is down: started now if his hands are free, else when they are;
     done at once with nobody of the battle's at the position, or when it has waited AIRM.keyMax. */
  function panel(sim     , AIR     , what        , then            ) {
    const L = AIR.panel || (AIR.panel = []);
    if (L.some((x     ) => x.what === what)) return;
    L.push({ what, then, made: sim.time, at: null, u: null });
    panelStep(sim, AIR);
  }
  function panelStep(sim     , AIR     ) {
    const L = AIR.panel; if (!L || !L.length) return;
    const t = sim.time;
    for (let i = 0; i < L.length; i++) {
      const x = L[i];
      if (x.at == null) {
        const u = keyer(sim, AIR);
        if (!u || t - x.made > AIRM.keyMax) { L.splice(i--, 1); if (u) AIRM.handStats.without++; x.then(); continue; }
        if (!handsFree(sim, u) || sim.handsStart(u, 'select', { rest: AIRM.rest }) <= 0) continue;
        x.at = S.pressedAt ? S.pressedAt(u) : t; x.u = u; AIRM.handStats.pressed++;
      }
      if (t + 1e-9 >= x.at) { L.splice(i--, 1); x.then(); }
    }
  }
  const stationOf = (id        , callsign        , x        , y        ) => ({ station: true, id, callsign, team: 0, alive: true, x, y });

  /* The wind as the tower gives it: where it blows from (degrees, to the nearest ten) and its speed (knots); and the
     share of it along a runway flown toward `dir` (+1 east, -1 west), positive on the nose (m/s). */
  function windOf(sim     ) {
    const w = sim.wind || { x: 0, y: 0 }, sp = Math.hypot(w.x || 0, w.y || 0);
    let from = Math.atan2(-(w.x || 0), (w.y || 0)) / DEG; from = ((Math.round(from / 10) * 10) % 360 + 360) % 360;
    return { from: from || 360, kt: Math.round(sp * 1.944), x: w.x || 0, y: w.y || 0 };
  }
  const headwind = (sim     , dir        ) => -(sim.wind ? sim.wind.x || 0 : 0) * dir;
  const windText = (sim     ) => { const w = windOf(sim); return w.kt < 2 ? 'WIND CALM' : 'WIND ' + spell(String(w.from).padStart(3, '0')) + ' DEGREES ' + spell(w.kt) + ' KNOTS'; };

  /* The field's wind through its days. A battle's wind is rolled once and stands (environment.js), which is right for
     an hour's fight and wrong for a place whose clock runs for days: the windsocks would never move and the runway in
     use never change. So the base's wind is the day's: a mean speed and a direction for each day (by the place's seed
     and the day), the direction mostly along the runway (a runway is built along the wind its country has: here from
     the west), blowing harder through the afternoon as the ground warms and dropping at night, and backing or veering
     through the day by the day's own amount. sim.wind is still the one wind: the grass, the smoke and the socks read
     it as they always did (sward.js windAt). m/s; the vector is the way the air moves. */
  function dayWind(seed        , day        ) {
    const u = (k        ) => (hash(seed + ':wind:' + day + ':' + k) % 10000) / 10000;
    const speed = 1.2 + 6.3 * u(1) * u(1) + 1.2 * u(2);
    /* two days in three the air comes from the west side; the rest from the east */
    const dir = (u(3) < .68 ? 0 : Math.PI) + (u(4) - .5) * 2.1;
    return { speed, dir, swing: (.15 + 1.2 * u(5) * u(5)) * (u(6) < .5 ? -1 : 1) };
  }
  P.placeWindAt = function (           clock        ) {
    const AIR = this.airbase; if (!AIR) return null;
    const day = Math.floor(clock / 24), h = clock - day * 24;
    const a = dayWind(AIR.seed, day), b = dayWind(AIR.seed, day + 1), k = h < 21 ? 0 : (h - 21) / 3, mix = k * k * (3 - 2 * k);
    let dd = b.dir - a.dir; while (dd > Math.PI) dd -= TAU; while (dd < -Math.PI) dd += TAU;
    const warm = .45 + .8 * Math.max(0, Math.sin(Math.PI * (h - 6.5) / 13));
    const speed = (a.speed + (b.speed - a.speed) * mix) * warm;
    const dir = a.dir + dd * mix + a.swing * (1 - mix) * Math.sin(TAU * (h - 9) / 24);
    return { dir, speed, x: Math.cos(dir) * speed, y: Math.sin(dir) * speed, gust: (this.wind && this.wind.gust) || 1.3 };
  };

  /* The runway in use, as geometry: the end it is flown from, its heading, its name. */
  function rwOf(dir        ) {
    const R = AB.runway;
    return { dir, name: dir > 0 ? '09' : '27', thr: dir > 0 ? R.x0 : R.x1, end: dir > 0 ? R.x1 : R.x0, hdg: dir > 0 ? 0 : Math.PI, y: R.y, len: R.x1 - R.x0 };
  }
  const alongOf = (rw     , x        ) => (x - rw.thr) * rw.dir;

  /* ==== SETTING IT UP =============================================================================================== */

  P.airbaseSetup = function (         ) {
    const PL = this.place, F = PL && PL.field, FLT = root.CinderFlight;
    if (!F || !FLT || !AB.on) return null;
    const spec = PL.spec || {}, air = spec.air || {};
    const seed = hash('airbase:' + (spec.seed || 1));
    const fleet = FLEETS[air.fleet || (spec.own === 'federation' ? 'east' : 'west')];
    const name = String(air.tower || (spec.name || 'HOME')).toUpperCase().split(/\s+/)[0] + ' TOWER';
    const AIR      = this.airbase = {
      craft: [], jets: [], helos: [], graph: buildGraph(),
      runway: { dir: headwind(this, 1) >= 0 ? 1 : -1, on: [], tailSince: null, changes: 0, closed: null, closedAt: 0 },
      /* (7.24) the arresting cables, the emergency in hand if there is one, and the tug (made with the vehicles) */
      cables: FLT.arrestMake ? (F.cables || []).map((c     ) => FLT.arrestMake({ id: c.id, x: c.x, y: c.y, ax: 1, ay: 0, half: c.half })) : [],
      crash: null, tug: null, practiceNext: false,
      tower: { name, station: stationOf('tower:air', name, F.tower.x, F.tower.y), busyUntil: 0, reqs: [], manned: true, hands: null },
      talk: [], said: 0, onAir: null, events: [], sorties: [], day: -1, seed, windAt: -1,
      /* (a marked test bed: with no aircrew or controllers among the place's people, crews board after a walk's time
         and the tower answers; a base raised from a campaign has both, and neither is used) */
      crewless: !(PL.people || []).some((q     ) => q.kind === 'pilot'), towerless: !(PL.people || []).some((q     ) => q.kind === 'atc'),
      stock: { fuel: AB.fuel.kg * AB.fuel.tanks.length, airmun: 24 },
      stats: { departures: 0, arrivals: 0, goArounds: 0, holds: 0, heldFor: 0, calls: 0, lifts: 0, padLandings: 0, runs: [], landings: [], taxiHolds: 0 },
    };
    this.aircraft = this.aircraft || [];
    this.wind = this.placeWindAt(PL.clock) || this.wind;
    AIR.runway.dir = headwind(this, 1) >= 0 ? 1 : -1;
    const r = rng(seed);
    /* the jets, each cold on its stand, nose to the taxiway */
    fleet.jets.forEach(([model, call, flight]       , i        ) => {
      const st = F.stands[i], n = fleet.jets.slice(0, i).filter((q       ) => q[2] === flight).length + 1;
      const callsign = call + ' ' + flight + '-' + n;
      const p      = { id: 'based:' + i, kind: 'based', based: true, team: 0, model, callsign, skill: .55 + r() * .4, massK: 1, gone: false, empty: true, len: FLT.GEAR[model].len, span: FLT.GEAR[model].span,
        base: { i, kind: 'jet', flight: 'F' + flight, spoken: call + ' ' + spell(flight) + ' ' + spell(n), stand: st.id, standK: i, phase: 'cold', since: 0, req: null, clr: null, sortie: null, crew: [], aboard: 0, fuel: 1, armed: true, ready: true, fault: null } };
      p.base.station = stationOf('air:' + p.id, callsign, st.x, st.y);
      /* (On her rails 7.269) cold on her stand she is armed (armed: true), a round on each of her rails */
      for (let k = 0; k < (FLT.GEAR[model].rails || []).length; k++) railOn(p, k);
      FLT.wingPark(this, p, st.x, st.y, st.heading);
      st.user = p.id;
      this.aircraft.push(p); AIR.craft.push(p); AIR.jets.push(p);
    });
    /* the helicopters, each cold on its pad, nose to the west (the way they go out) */
    if (this.rotorMake) fleet.helos.forEach(([kind, call, flight, role]       , i        ) => {
      const pad = F.pads[i]; if (!pad) return;
      const n = fleet.helos.slice(0, i).filter((q       ) => q[2] === flight).length + 1;
      const callsign = call + ' ' + flight + '-' + n;
      const h = this.rotorMake(kind, 0, { x: pad.x, y: pad.y, h: 0, speed: 0, angle: W, state: 'PARKED', callsign, skill: .6 + r() * .35 });
      h.based = true; h.spin = 0;
      for (const c of h.crew || []) c.out = true;
      h.base = { i, kind: 'helo', role, flight: (role === 'gun' ? 'G' : role === 'lift' ? 'L' : 'D') + '1', spoken: call + ' ' + spell(flight) + ' ' + spell(n), pad: pad.id, padK: i, phase: 'cold', since: 0, req: null, clr: null, sortie: null, crew: [], aboard: 0, fuel: 1, ready: true, fault: null };
      h.base.station = stationOf('air:' + h.id, callsign, pad.x, pad.y);
      pad.user = h.id;
      AIR.craft.push(h); AIR.helos.push(h);
    });
    muster(this, AIR);
    programme(this, AIR, true);
    return AIR;
  };

  /* The day's sorties, from the programme; made again at each midnight. At the first, whatever the hour is, a flight
     whose time out covers it is already away. */
  function programme(sim     , AIR     , first          ) {
    const PL = sim.place, day = Math.floor(PL.clock / 24), hour = sim.placeHour();
    if (AIR.day === day) return;
    AIR.day = day;
    const jit = (k        , i        ) => ((hash(AIR.seed + ':' + day + ':' + k + ':' + i) % 1000) / 1000 - .5);
    const list        = [];
    PROGRAMME.forEach(([flight, at, dur, extra]       , i        ) => list.push({ id: day + ':' + i, flight, at: at + jit(1, i) * .3, dur: dur * (1 + jit(2, i) * .2), state: 'due',
      drill: extra === 'drill', what: extra === 'drill' ? 'the drill of the reaction force' : FLIGHTS[flight].what }));
    CASEVAC.forEach((at        , i        ) => list.push({ id: day + ':c' + i, flight: 'D1', at: at + jit(3, i) * .8, dur: .45 + jit(4, i) * .15, state: 'due', what: 'a casualty', casevac: true }));
    /* yesterday's still out or still to come home stay on the list */
    AIR.sorties = AIR.sorties.filter((s     ) => s.state === 'out' || s.state === 'forming' || s.state === 'back').concat(list.sort((a, b) => a.at - b.at));
    if (first) for (const s of list) {
      if (s.casevac) { if (s.at < hour) s.state = 'flown'; continue; }
      if (s.at + s.dur <= hour + .05) s.state = 'flown';
      else if (s.at <= hour - .12 && membersOf(AIR, s).every((p     ) => p.base.phase === 'cold' && !p.base.sortie)) startAway(sim, AIR, s);
    }
  }
  const membersOf = (AIR     , s     ) => { const Fl = FLIGHTS[s.flight]; return Fl.jets ? Fl.jets.map((i        ) => AIR.jets[i]).filter(Boolean) : (Fl.helos || []).map((i        ) => AIR.helos[i]).filter(Boolean); };
  /* A flight that was already out when the look began: its stands empty, and home at its time. */
  function startAway(sim     , AIR     , s     ) {
    s.state = 'out'; s.outAt = s.at; s.homeAt = s.at + s.dur;
    for (const p of membersOf(AIR, s)) {
      const B = p.base; B.sortie = s.id; B.phase = 'away'; B.since = sim.time; B.aboard = AIR.crewless ? 1 : 0; p.empty = false;
      if (B.kind === 'jet') { sim.aircraft = sim.aircraft.filter((q     ) => q !== p); freeStand(sim, p); }
      else { p.state = 'WAITING'; }
    }
  }
  function freeStand(sim     , p     ) { const F = sim.place.field; for (const st of F.stands) if (st.user === p.id) st.user = null; }

  /* ==== THE TOWER =================================================================================================== */

  /* Is there a controller in the cab? The man at the local position, there and awake; with nobody there the tower does
     not answer, and every aircraft waits where it is. */
  function controllerOn(sim     , AIR     ) {
    if (AIR.tower.hands) return AIR.tower.hands;
    if (AIR.towerless) return { skill: .8, stand: true };
    const PL = sim.place;
    let best      = null;
    for (const q of PL.people) {
      if (q.kind !== 'atc' || q.state !== 'there' || !q.station || q.station.kind !== 'towerpos' && q.station.kind !== 'towerrelief') continue;
      const u = sim.unitById(q.unit); if (!u || !u.alive) continue;
      if (!best || q.station.pos === 'local') best = { skill: u.skill ?? .7, unit: u, person: q };
    }
    return best;
  }
  const request = (sim     , AIR     , p     , kind        ) => { const B = p.base; B.req = kind; B.reqAt = sim.time; B.asked = sim.time; if (!AIR.tower.reqs.includes(p)) AIR.tower.reqs.push(p); };
  const event = (sim     , AIR     , kind        , text        , p      ) => {
    AIR.events.push({ t: sim.time, clock: sim.placeClockText(), kind, text, craft: p ? p.id : null, x: p ? p.x : null, y: p ? p.y : null });
    if (AIR.events.length > 80) AIR.events.shift();
  };
  /* Who is on final, nearest first: how far from the threshold, and how long till it. */
  function finals(sim     , AIR     ) {
    const out        = [];
    for (const p of AIR.jets) {
      const B = p.base; if (B.phase !== 'inbound' && B.phase !== 'final') continue;
      const d = -alongOf(B.rw, p.x); out.push({ p, d, eta: d / Math.max(30, p.speed || 70) });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  const onRunway = (AIR     ) => AIR.runway.on;
  const holdRunway = (AIR     , p     ) => { if (!AIR.runway.on.includes(p)) AIR.runway.on.push(p); };
  const leaveRunway = (AIR     , p     ) => { const i = AIR.runway.on.indexOf(p); if (i >= 0) AIR.runway.on.splice(i, 1); };

  function towerStep(sim     , AIR     ) {
    const Tw = AIR.tower, RWY = AIR.runway;
    const ctl = controllerOn(sim, AIR);
    Tw.manned = !!ctl;
    /* (Keyed 7.116) what his hands have pressed on his panel */
    panelStep(sim, AIR);
    /* an aircraft that asked and heard nothing asks again */
    for (const p of Tw.reqs) { const B = p.base; if (B.req && !B.clr && sim.time - B.asked > AIRM.recall && !AIR.talk.some((m     ) => m.from === B.station)) { B.asked = sim.time; say(sim, AIR, B.station, Tw.name + ', ' + B.spoken + ', ' + (B.recallText || 'HOW DO YOU READ') + '.', { to: Tw.name }); } }
    if (!ctl) return;
    /* the runway in use follows the wind: changed when the wind has been on the tail a minute and nobody is committed to it */
    const tail = -headwind(sim, RWY.dir);
    if (tail > AIRM.tailwind) { if (RWY.tailSince == null) RWY.tailSince = sim.time; } else RWY.tailSince = null;
    if (RWY.tailSince != null && sim.time - RWY.tailSince > AIRM.tailFor && !RWY.on.length && !RWY.closed && !AIR.crash
      && !AIR.jets.some((p     ) => ['inbound', 'final', 'goaround', 'lineup', 'hold', 'taxiout'].includes(p.base.phase))) {
      /* (Keyed 7.116) the runway in use is a switch on his panel (its lights, its sign on the tower's displays): changed when
         his hand has it down, then said */
      RWY.tailSince = null;
      panel(sim, AIR, 'runway', () => {
        RWY.dir = -RWY.dir; RWY.changes++;
        say(sim, AIR, Tw.station, 'ALL STATIONS, ' + Tw.name + ', RUNWAY ' + spell(rwOf(RWY.dir).name) + ' NOW IN USE, ' + windText(sim) + '.', { priority: 'priority' });
        event(sim, AIR, 'runway', 'The wind has gone round: runway ' + rwOf(RWY.dir).name + ' in use.');
      });
    }
    if (Tw.hands) return;                                                 /* a man's hands are on it: he decides (airbaseClear) */
    if (sim.time < Tw.busyUntil || AIR.talk.some((m     ) => m.from === Tw.station)) return;
    const skill = clamp(ctl.skill ?? .7, 0, 1), think = AIRM.think[1] - (AIRM.think[1] - AIRM.think[0]) * skill;
    /* first, anything that cannot wait: one on short final with the runway still taken */
    for (const f of finals(sim, AIR)) {
      const B = f.p.base;
      if (f.d > AIRM.decide + 500 || B.phase === 'goaround' || f.p.z - root.CinderFlight.GEAR[f.p.model].h < 12) continue;
      const clear = landingClear(sim, AIR, f.p);
      if (clear && B.clr !== 'land') { clearToLand(sim, AIR, f.p, true); Tw.busyUntil = sim.time + think; return; }
      /* cleared or not: with the runway still taken at a mile, she is sent round */
      if (!clear && f.d < AIRM.decide + 200 && !B.told) { B.told = true; goAround(sim, AIR, f.p, true); Tw.busyUntil = sim.time + think; return; }
    }
    /* then what has been asked, landings before departures before taxi */
    const rank = (p     ) => (({ land: 0, pad: 1, takeoff: 2, lift: 3, taxi: 4, vacated: 5 }       )[p.base.req] ?? 9) - (p.base.scramble ? 10 : 0);
    const reqs = Tw.reqs.filter((p     ) => p.base.req && sim.time >= (p.base.heardAt || 0)).sort((a     , b     ) => rank(a) - rank(b) || a.base.reqAt - b.base.reqAt);
    for (const p of reqs) {
      if (decide(sim, AIR, p)) { Tw.busyUntil = sim.time + think; break; }
    }
    Tw.reqs = Tw.reqs.filter((p     ) => p.base.req);
  }
  /* May this arrival land? The runway empty; or, by day, only one of its own flight on it, well down it and slowing. */
  function landingClear(sim     , AIR     , p     ) {
    const on = onRunway(AIR).filter((q     ) => q !== p);
    /* (7.24) a closed runway is nobody's; and one who will stop in the cable must have it wholly to herself */
    if (AIR.runway.closed) return false;
    /* (and the crash crew must be free to turn out for her: while they are still with another, at a cable's reels or
       on their way home from it, she is kept in the air until they are done and are called for her. The runway given
       back while the tender drove home, the wingman with no brakes landed into the cable with nobody turned out for
       him, and lay there two minutes before the bell went for him: Off the strip 7.356) */
    if (cableBound(p) && AIR.crash && AIR.crash.p !== p) return false;
    if (cableBound(p)) return !on.length;
    if (!on.length) return true;
    if (sim.isDark && sim.isDark()) return false;
    return on.every((q     ) => (q.base.phase === 'rollout' || q.base.phase === 'taxiin') && q.base.flight === p.base.flight && alongOf(p.base.rw, q.x) > AIRM.rrs && (q.speed || 0) < AIRM.rrsV
      || q.base.phase === 'climb');
  }
  function clearToLand(sim     , AIR     , p     , late          ) {
    const B = p.base, Tw = AIR.tower;
    B.clr = 'land'; B.req = null;
    say(sim, AIR, Tw.station, B.spoken + ', RUNWAY ' + spell(B.rw.name) + ', ' + (late ? '' : windText(sim) + ', ') + 'CLEARED TO LAND.', { to: p.callsign,
      then: () => say(sim, AIR, B.station, 'CLEARED TO LAND, ' + B.spoken + '.', { to: Tw.name }) });
  }
  function goAround(sim     , AIR     , p     , byTower          ) {
    const B = p.base, Tw = AIR.tower;
    if (B.phase === 'goaround') return;
    B.phase = 'goaround'; B.since = sim.time; B.clr = null; B.req = null; B.leg = 0; B.told = false; leaveRunway(AIR, p);
    AIR.stats.goArounds++;
    event(sim, AIR, 'goaround', p.callsign + ' goes round again: the runway was not hers.', p);
    if (byTower) say(sim, AIR, Tw.station, B.spoken + ', GO AROUND, I SAY AGAIN GO AROUND, RUNWAY ' + (AIR.runway.closed ? 'CLOSED' : 'OCCUPIED') + '.', { priority: 'flash', to: p.callsign, then: () => say(sim, AIR, B.station, 'GOING AROUND, ' + B.spoken + '.', { to: Tw.name }) });
    else say(sim, AIR, B.station, B.spoken + ', GOING AROUND.', { priority: 'flash', to: Tw.name });
  }
  /* One request, answered if it can be now. True when the controller spoke. `force`: the answer a man with his hands
     on the tower gives ('yes' or 'no'), whatever the controller would have said. */
  function decide(sim     , AIR     , p     , force         )          {
    const B = p.base, Tw = AIR.tower, RWY = AIR.runway, tell = (text        , then             ) => say(sim, AIR, Tw.station, B.spoken + ', ' + text, { to: p.callsign, then });
    const back = (text        , then             ) => () => say(sim, AIR, B.station, text + ', ' + B.spoken + '.', { to: Tw.name, then });
    switch (B.req) {
      case 'land': {
        if (force === 'no') { goAround(sim, AIR, p, true); return true; }
        if (force === 'yes' || landingClear(sim, AIR, p)) { clearToLand(sim, AIR, p); return true; }
        if (B.clr !== 'continue') { B.clr = 'continue'; const n = finals(sim, AIR).findIndex((f     ) => f.p === p) + 1; tell('CONTINUE APPROACH, ' + (n > 1 ? 'NUMBER ' + spell(n) : 'ONE ON THE RUNWAY') + '.', back('CONTINUE')); return true; }
        return false;
      }
      case 'takeoff': {
        const on = onRunway(AIR).filter((q     ) => q !== p), fin = finals(sim, AIR)[0];
        /* a departure goes ahead of one on final only if it will be off the ground before the other is at a mile */
        /* (7.24) and nobody goes while the runway is closed, or from the moment an emergency is declared until it is over */
        const due = AIR.jets.find((q     ) => q !== p && cableDue(q));
        /* (not one already lined up and waiting behind his leader: he is on the runway she needs empty, and held
           there he kept her going round and she kept him held, for good. He goes by the old rule, and is out of her way.) */
        const shut = RWY.closed ? 'RUNWAY CLOSED' : B.clr === 'lineup' ? null : due ? (due.base.practice ? 'PRACTICE ENGAGEMENT IN PROGRESS' : 'EMERGENCY IN PROGRESS') : null;
        const landing = !!shut || fin && fin.eta < AIRM.finalGap;
        const ahead = on.length && on.every((q     ) => q.base.phase === 'roll' || q.base.phase === 'climb' || q.base.phase === 'lineup' && q.base.clr === 'takeoff');
        if (force === 'yes' || !force && (!on.length && !landing || on.length && on.every((q     ) => q.base.phase === 'climb') && !landing)) {
          B.clr = 'takeoff'; B.req = null; B.unable = false; holdRunway(AIR, p);
          if (B.heldSince != null) { AIR.stats.heldFor += sim.time - B.heldSince; B.heldSince = null; }
          tell('RUNWAY ' + spell(B.rw.name) + ', ' + windText(sim) + ', CLEARED FOR TAKE-OFF.', back('CLEARED FOR TAKE-OFF'));
          return true;
        }
        if (!force && ahead && !landing && B.clr !== 'lineup') { B.clr = 'lineup'; holdRunway(AIR, p); tell('BEHIND THE DEPARTING, LINE UP AND WAIT.', back('LINE UP AND WAIT')); return true; }
        if (B.clr !== 'holdshort' && B.clr !== 'lineup') {
          B.clr = 'holdshort'; B.heldSince = sim.time; AIR.stats.holds++;
          if (force) B.asked = sim.time + 1e6;
          event(sim, AIR, 'hold', p.callsign + ' is held short: ' + (shut ? (RWY.closed ? 'the runway is closed.' : due && due.base.practice ? 'one is coming in to take the cable for practice.' : 'an emergency is coming in.') : landing ? 'one on final.' : 'the runway is taken.'), p);
          tell('HOLD SHORT, ' + (shut ? shut + '.' : landing ? 'TRAFFIC ' + spell(Math.max(1, Math.round(fin.d / 1852))) + ' MILE' + (fin.d > 2700 ? 'S' : '') + ' FINAL.' : 'RUNWAY OCCUPIED.'), back('HOLDING SHORT'));
          return true;
        }
        return false;
      }
      case 'taxi': {
        /* (7.24) nobody is sent taxiing while a jet is being drawn along the taxiway on a bar */
        const towing = !!AIR.tug && (AIR.tug.state === 'tow' || AIR.tug.state === 'hitched') && force !== 'yes';
        const want = B.taxiTo, R = force === 'no' || towing ? null : taxiRoute(sim, AIR, p, want) || (force === 'yes' ? { ids: routeOf(AIR.graph, B.node, want.hold), legs: [] } : null);
        if (!R) { if (B.clr !== 'holdpos') { B.clr = 'holdpos'; AIR.stats.taxiHolds++; tell('HOLD POSITION, ' + (towing ? 'AIRCRAFT UNDER TOW.' : 'TRAFFIC ON THE TAXIWAY.'), back('HOLDING POSITION')); return true; } return false; }
        B.clr = 'taxi'; B.req = null; B.route = R;
        const L = want.hold ? want.hold.slice(1) : null;
        tell(L ? 'TAXI HOLDING POINT ' + LINKS[L] + ', RUNWAY ' + spell(B.rw.name) + '.' : 'TAXI STAND ' + spell(want.stand + 1) + '.', back(L ? 'HOLDING POINT ' + LINKS[L] + ', RUNWAY ' + spell(B.rw.name) : 'STAND ' + spell(want.stand + 1)));
        return true;
      }
      case 'lift': {
        const busy = AIR.helos.some((h     ) => h !== p && ['lifting', 'padfinal'].includes(h.base.phase) && Math.hypot(h.x - p.x, h.y - p.y) < 160);
        if (force === 'no') { if (B.clr !== 'holdpad') { B.clr = 'holdpad'; tell('HOLD ON THE PAD.', back('HOLDING')); return true; } return false; }
        if (busy && !force) return false;
        B.clr = 'lift'; B.req = null;
        tell('LIFT APPROVED, ' + windText(sim) + '.', back('LIFTING'));
        return true;
      }
      case 'pad': {
        B.clr = 'pad'; B.req = null;
        tell('CLEARED TO ' + (B.toPad === 'MED' ? 'THE CASUALTY PAD' : 'PAD ' + spell(B.toPad.slice(1))) + ', ' + windText(sim) + '.', back('CLEARED TO THE PAD'));
        return true;
      }
    }
    return false;
  }

  /* A taxi route for her, if nobody is coming the other way along any leg of it: the nodes, and the way through them. */
  function taxiRoute(sim     , AIR     , p     , want     ) {
    const G = AIR.graph, B = p.base, from = B.node, to = want.hold || 'S' + want.stand;
    let ids          ;
    if (want.stand != null) {
      /* home: off the taxiway by the nearer side lane, along the lane behind the stands, and in from behind */
      const lane = Math.abs(G.nodes[from].x - AB.apron.laneW) <= Math.abs(G.nodes[from].x - AB.apron.laneE) ? ['LW', 'BW'] : ['LE', 'BE'];
      ids = routeOf(G, from, lane[0]).concat(routeOf(G, lane[0], lane[1]).slice(1), routeOf(G, lane[1], 'B' + want.stand).slice(1), ['S' + want.stand]);
    } else ids = routeOf(G, from, to);
    if (ids.length < 2) return null;
    const legs           = []; for (let i = 0; i + 1 < ids.length; i++) legs.push(ids[i] + '>' + ids[i + 1]);
    for (const q of AIR.jets) {
      if (q === p || !q.base.legs) continue;
      for (const l of q.base.legs) { const [a, b] = l.split('>'); if (legs.includes(b + '>' + a)) return null; }
    }
    return { ids, legs };
  }

  /* ==== A JET, PHASE BY PHASE ======================================================================================= */

  /* What a pilot of her skill thinks the type's lift-off speed is, and where she will rotate. */
  const vRotate = (FLT     , p     ) => 1.03 * FLT.wingStall(p, 1) * (1.02 + (1 - (p.skill ?? .8)) * .06);

  /* Follow a way on her wheels: steer for a point ahead on it, as fast as the bends, the stop and whoever is in front allow. */
  function taxiAlong(sim     , AIR     , p     , dt        , stopAt        )          {
    const FLT = root.CinderFlight, B = p.base, Wy = B.way, Tx = AIRM.taxi, F = p.fm, v = F.v || 0;
    const at = wayProgress(Wy, p), look = clamp(Tx.look[0] + v * 1.1, Tx.look[0], Tx.look[1]);
    const tgt = wayPoint(Wy, Math.min(Wy.len, at + look));
    const left = stopAt - at, bend = nextBend(Wy, at) - at;
    const onApron = p.y > AB.taxiway.y + AB.taxiway.w / 2 + 2;
    let V = onApron ? Tx.vApron : Tx.v;
    if (bend < Infinity) V = Math.min(V, Math.sqrt(Tx.vBend * Tx.vBend + 2 * Tx.a * Math.max(0, bend - 7)));
    V = Math.min(V, Math.sqrt(2 * Tx.a * Math.max(0, left - 1.5)));
    /* whoever is in front of her on the ground: she does not close on it */
    const c = Math.cos(p.angle), s = Math.sin(p.angle);
    for (const q of AIR.jets) {
      if (q === p || !q.fm || !q.fm.gnd || q.base.phase === 'away') continue;
      const dx = q.x - p.x, dy = q.y - p.y, f = dx * c + dy * s, l = Math.abs(-dx * s + dy * c);
      if (f > 4 && f < Tx.gap + v * 2 && l < 14) V = Math.min(V, Math.max(0, (f - Tx.gap * .6) * .3));
    }
    /* ...nor on a vehicle on the pavement in front of her (7.24: the tender and the tug use her taxiways). Close in
       front and inside her wing tips; one standing off to a side of the taxiway she passes. */
    /* (Ahead along her WAY, the point she is steering for, and across that: along her nose she braked in a corner
       for bowsers standing 20 m off the lane she was turning out of.) One that stands there and does not move is
       not hers to move: after twenty seconds she says so, once, to the tower and in the field's own account. */
    { const wx = tgt.x - p.x, wy = tgt.y - p.y, wn = Math.hypot(wx, wy) || 1, cw = wn > 1 ? wx / wn : c, sw = wn > 1 ? wy / wn : s;
      let stop      = null;
      for (const o of sim.vehicles) {
        if (o.editorRemoved || o.departed) continue;
        const dx = o.x - p.x, dy = o.y - p.y; if (Math.abs(dx) + Math.abs(dy) > 90) continue;
        const f = dx * cw + dy * sw, l = Math.abs(-dx * sw + dy * cw);
        if (f > 4 && f < Tx.gap + v * 2 && l < p.span / 2 + 1.5) { const Vo = Math.max(0, (f - Tx.gap * .6) * .3); if (Vo < V) { V = Vo; if (Vo < .2 && !(o.path && o.path.length) && (o.speedNow || 0) < .2) stop = o; } }
      }
      if (stop && v < .3) {
        if (B.vehAt == null) B.vehAt = sim.time;
        if (sim.time - B.vehAt > 20 && !B.vehSaid) {
          B.vehSaid = true;
          const what = sim.vehicleClass && stop.vehicleClass ? sim.vehicleClass(stop).name : 'vehicle';
          event(sim, AIR, 'hold', p.callsign + ' is stopped while taxiing: a ' + what + ' stands in her way, with nobody in it to move it.', p);
          say(sim, AIR, B.station, AIR.tower.name + ', ' + B.spoken + ', UNABLE TO TAXI, A VEHICLE ON THE TAXIWAY AHEAD.', { to: AIR.tower.name, priority: 'priority' });
        }
      } else if (v > 1) { B.vehAt = null; B.vehSaid = false; } }
    const done = left < 2.2;
    FLT.wingRoll(sim, p, { V: done ? 0 : V, heading: Math.atan2(tgt.y - p.y, tgt.x - p.x) }, dt);
    /* the legs behind her are free again */
    if (B.legs && B.routeIds) while (B.legs.length > 1 && at > B.legS[1] + 12) { B.legs.shift(); B.legS.shift(); B.routeIds.shift(); B.node = B.routeIds[0]; }
    return done && (p.fm.v || 0) < .3;
  }
  /* Give her the way through a list of nodes (with extra points after them). */
  function setWay(AIR     , p     , ids          , legs                 , extra        ) {
    const G = AIR.graph, B = p.base;
    const pts = [{ x: p.x, y: p.y }].concat(ids.slice(1).map((id) => ({ x: G.nodes[id].x, y: G.nodes[id].y })), extra || []);
    B.way = wayOf(pts); B.routeIds = ids.slice(); B.legs = legs ? legs.slice() : null;
    B.legS = legs ? ids.map((_, i) => B.way.s[i]) : null;
  }

  function jetStep(sim     , AIR     , p     , dt        ) {
    const FLT = root.CinderFlight, B = p.base, F = p.fm, K = FLT.GEAR[p.model], Tw = AIR.tower, PL = sim.place;
    B.station.x = p.x; B.station.y = p.y;
    switch (B.phase) {
      case 'cold': case 'turn': case 'away': return;
      /* her crew are walking out to her, going round her, climbing in */
      case 'crew': {
        if (!crewAboard(sim, AIR, p)) return;
        p.empty = false; B.phase = 'start'; B.since = sim.time;
        event(sim, AIR, 'start', p.callsign + ' starts her engine on stand ' + (B.standK + 1) + '.', p);
        return;
      }
      case 'start': {
        F.eng = 1; F.wb = 1;
        FLT.wingRoll(sim, p, { V: 0, brake: 1 }, dt);
        if (sim.time - B.since < (B.scramble ? AIRM.jetStart * .55 : AIRM.jetStart)) return;
        B.rw = rwOf(AIR.runway.dir);
        B.taxiTo = { hold: holdFor(sim, AIR, p) };
        B.node = 'S' + B.standK; B.phase = 'waittaxi'; B.since = sim.time;
        B.recallText = 'STAND ' + spell(B.standK + 1) + ', REQUEST TAXI';
        say(sim, AIR, B.station, Tw.name + ', ' + B.spoken + ', STAND ' + spell(B.standK + 1) + ', REQUEST TAXI.', { to: Tw.name, then: () => request(sim, AIR, p, 'taxi') });
        return;
      }
      case 'waittaxi': {
        FLT.wingRoll(sim, p, { V: 0, brake: 1 }, dt);
        if (B.clr !== 'taxi' || !chocksOut(sim, AIR, p)) return;
        setWay(AIR, p, B.route.ids, B.route.legs);
        freeStand(sim, p);
        B.phase = B.taxiTo.hold ? 'taxiout' : 'taxiin'; B.since = sim.time; B.clr = null;
        event(sim, AIR, 'taxi', p.callsign + ' taxies for runway ' + B.rw.name + '.', p);
        return;
      }
      case 'taxiout': {
        if (!taxiAlong(sim, AIR, p, dt, B.way.len)) return;
        B.node = B.taxiTo.hold; B.legs = null; B.phase = 'hold'; B.since = sim.time;
        const L = B.taxiTo.hold.slice(1);
        B.recallText = 'HOLDING POINT ' + LINKS[L] + ', READY FOR DEPARTURE';
        say(sim, AIR, B.station, B.spoken + ', HOLDING POINT ' + LINKS[L] + ', READY FOR DEPARTURE.', { to: Tw.name, then: () => request(sim, AIR, p, 'takeoff') });
        return;
      }
      case 'hold': {
        FLT.wingRoll(sim, p, { V: 0, brake: 1 }, dt);
        if (B.clr !== 'takeoff' && B.clr !== 'lineup') return;
        /* he looks up the approach before he goes onto the runway: with one on short final he says so and stays */
        { const fin = finals(sim, AIR)[0];
          if (fin && fin.d < 2300 && fin.p.z - root.CinderFlight.GEAR[fin.p.model].h > 3) {
            if (!B.unable) { B.unable = true; AIR.stats.unable = (AIR.stats.unable || 0) + 1; say(sim, AIR, B.station, B.spoken + ', UNABLE, TRAFFIC ON SHORT FINAL, HOLDING.', { to: Tw.name, priority: 'priority' }); }
            return;
          }
          B.unable = false; }
        /* onto the runway: up the link to the centre line and round onto its heading */
        const G = AIR.graph, H = G.nodes[B.node], rw = B.rw, r = 22;
        setWay(AIR, p, [B.node], null, [{ x: H.x, y: rw.y + r }, { x: H.x + rw.dir * r * .3, y: rw.y + r * .3 }, { x: H.x + rw.dir * r, y: rw.y }, { x: H.x + rw.dir * (r + 70), y: rw.y }]);
        B.phase = 'lineup'; B.since = sim.time;
        return;
      }
      case 'lineup': {
        const lined = taxiAlong(sim, AIR, p, dt, B.way.len - 35) || Math.abs(p.y - B.rw.y) < 1.2 && Math.abs(Math.sin(p.angle - B.rw.hdg)) < .05 && (F.v || 0) < 1;
        if (!lined) return;
        if (B.clr === 'lineup') {
          /* waiting on the runway for the one ahead to be off it: the tower says when */
          if (!B.req) { B.req = 'takeoff'; B.reqAt = sim.time; B.asked = sim.time + 1e6; if (!Tw.reqs.includes(p)) Tw.reqs.push(p); }
          return;
        }
        if (B.clr !== 'takeoff') return;
        B.phase = 'roll'; B.since = sim.time; B.rollX = p.x; B.vr = vRotate(FLT, p); B.clr = null;
        event(sim, AIR, 'roll', p.callsign + ' rolls on runway ' + B.rw.name + '.', p);
        return;
      }
      case 'roll': {
        const rw = B.rw, v = F.v || 0;
        FLT.wingRoll(sim, p, { thr: 1, heading: Math.atan2(rw.y - p.y, rw.dir * 160), rotate: v >= B.vr }, dt);
        if (FLT.wingLift(sim, p)) {
          const run = Math.abs(p.x - B.rollX), took = sim.time - B.since;
          B.phase = 'climb'; B.since = sim.time;
          AIR.stats.departures++; AIR.stats.runs.push({ id: p.id, model: p.model, run, v: p.speed, t: took });
          event(sim, AIR, 'airborne', p.callsign + ' is airborne after ' + Math.round(run) + ' m, at ' + Math.round(p.speed * 1.944) + ' knots.', p);
          say(sim, AIR, B.station, B.spoken + ', AIRBORNE.', { to: Tw.name, after: 4, then: () => say(sim, AIR, Tw.station, B.spoken + ', FREQUENCY CHANGE APPROVED.', { to: p.callsign }) });
        }
        return;
      }
      case 'climb': {
        const rw = B.rw, agl = p.z - K.h - (sim.heightAt ? sim.heightAt(clamp(p.x, 0, sim.map.w), clamp(p.y, 0, sim.map.h)) : 0);
        const g = 9 * DEG, out = agl > 220 ? B.outHdg ?? rw.hdg : rw.hdg, ca = Math.cos(out), sa = Math.sin(out);
        FLT.wingStep(sim, p, { dir: [ca * Math.cos(g), sa * Math.cos(g), Math.sin(g)], V: 165, land: (F.flap || 0) > 0 }, dt);
        if (agl > 12) p.gear = Math.max(0, (p.gear ?? 1) - dt / 5);
        if (agl > 80) F.flap = Math.max(0, (F.flap ?? 1) - dt / 4);
        if (alongOf(rw, p.x) > rw.len || agl > 90) leaveRunway(AIR, p);
        if (p.x < -1800 || p.x > sim.map.w + 1800 || p.y < -1800 || p.y > sim.map.h + 1800 || agl > 900) {
          B.phase = 'away'; B.since = sim.time; leaveRunway(AIR, p);
          sim.aircraft = sim.aircraft.filter((q     ) => q !== p);
        }
        return;
      }
      /* coming home: down the slope to the runway in use */
      case 'inbound': case 'final': {
        const rw = B.rw, d = -alongOf(rw, p.x), hw = p.z - K.h;
        if (B.phase === 'inbound' && d < 4200) B.phase = 'final';
        /* (7.24) for the cable, her hook comes down as she turns onto final */
        if (B.phase === 'final' && cableBound(p) && !p.hook && K.hook) p.hook = 1;
        /* the runway is hers from a mile out, once she has it */
        if (B.clr === 'land' && d < 1900) holdRunway(AIR, p);
        /* without a clearance at the decision point, a pilot goes round of his own accord; but one with no brakes, who
           has said so and heard nothing (nobody in the cab), lands on a runway she can see is clear, and says so */
        if (B.clr !== 'land' && d < AIRM.decide && hw > 12) {
          if (B.fault === 'hydraulics' && landingClear(sim, AIR, p)) { B.clr = 'land'; B.req = null; say(sim, AIR, B.station, B.spoken + ', NO REPLY HEARD, LANDING RUNWAY ' + spell(rw.name) + ' FOR THE CABLE.', { priority: 'flash', to: Tw.name }); }
          else { goAround(sim, AIR, p, false); return; }
        }
        /* and cleared or not, one who sees the runway still taken as he comes over the fence goes round */
        if (d < 650 && d > 0 && hw > 8 && !landingClear(sim, AIR, p)) { goAround(sim, AIR, p, false); return; }
        approachStep(sim, AIR, p, dt);
        const sink = FLT.wingTouch(sim, p);
        if (sink != null) {
          B.phase = 'rollout'; B.since = sim.time; B.touch = { x: p.x, along: alongOf(rw, p.x), v: p.speed, sink };
          holdRunway(AIR, p);
          event(sim, AIR, 'touchdown', p.callsign + ' is down ' + Math.round(B.touch.along) + ' m in, at ' + Math.round(p.speed * 1.944) + ' knots, sinking ' + sink.toFixed(1) + ' m/s.', p);
        }
        return;
      }
      case 'goaround': { circuitStep(sim, AIR, p, dt); return; }
      case 'rollout': {
        const rw = B.rw, v = F.v || 0, noBrakes = B.fault === 'hydraulics', wet = FLT.WET[sim.weather] || 1;
        /* The link she will leave by: the first one ahead that she can be slow enough for at an easy braking, chosen at
           touchdown and kept; given up for the next only when she could not make it even braking hard. (Chosen once
           and never given up, a fighter held nose-high, which slows her far less than her brakes will, came to her
           link still at 50 m/s, went past it, and taxied off the end of the runway and off the map with the runway
           still hers: everyone behind her was sent round again.) */
        const at = alongOf(rw, p.x), vB = AIRM.taxi.vBend, vOff = vB + 2;
        const links = AB.links.map(([L, x]       ) => ({ L, x, a: alongOf(rw, x) })).sort((p1     , p2     ) => p1.a - p2.a);
        const within = (q     , decel        ) => q.a - at - 12 >= (v * v - vOff * vOff) / (2 * decel * wet);
        /* Her nose held high slows her without heating her brakes, but slowly (about 1 m/s2 against the brakes' 3). He
           keeps it up only while the runway left would still stop her at an easy braking with 150 m in hand, and puts
           it down and brakes when it would not. (Held up to a fixed speed whatever was left, a fighter home without
           her flaps, 8 m/s faster over the fence, was still at 50 m/s at the end of the runway and ran 1,200 m beyond
           it, off the map.) Beyond the last of the concrete the ground is soft, and that is what stops her. */
        const end = links[links.length - 1].a, room = end - at - 150 >= (v * v - vOff * vOff) / (2 * 2.2 * wet);
        if (!room) B.noseDown = true;                        /* once down it stays down: he does not pump her */
        const nose = K.aero && v > K.aero && !B.noseDown ? K.aLand : undefined, soft = at > end + 10 || at < -10;
        /* (7.24) For the cable. No brakes and no nose wheel to steer by: she is kept straight on her rudder, her nose
           started down at once (it comes down at three degrees a second, and with a late flare it is still some
           degrees up when she reaches the pendant), and she rolls into the first pendant that will take her
           (the approach-end one; the departure-end one if she was still in the air over the first). The gear's pull
           is the battle's (flight.ts arrestPull) and goes into her run with the other forces. */
        if (cableBound(p)) {
          let g = B.cable;
          if (!g && p.hook) for (const c of AIR.cables) if (FLT.arrestTake(sim, c, p)) { g = B.cable = c; taken(sim, AIR, p, c); break; }
          const pull = g && g.state === 'engaged' ? FLT.arrestPull(sim, g, p, dt) : 0;
          FLT.wingRoll(sim, p, { thr: 0, brake: 0, heading: Math.atan2(rw.y - p.y, rw.dir * 140), air: true, soft, pull }, dt);
          if (g && g.state !== 'engaged' || !g && (F.v || 0) < .3) held(sim, AIR, p, g);
          return;
        }
        if (!B.exit || B.exit.a < at - 1 || !within(B.exit, noBrakes ? 1.1 : 3.4))
          B.exit = links.find((q     ) => q.a > at + 6 && within(q, noBrakes ? .9 : 2.2)) || links[links.length - 1];
        const toExit = B.exit.a - at;
        const Vx = Math.sqrt(AIRM.taxi.vBend * AIRM.taxi.vBend + 2 * 1.6 * Math.max(0, toExit - 14));
        const slowing = v > Vx + 1.5 || v > 22;
        if (slowing) FLT.wingRoll(sim, p, { thr: 0, brake: nose != null || noBrakes ? 0 : 1, heading: Math.atan2(rw.y - p.y, rw.dir * 140), nose, air: true, soft }, dt);
        else FLT.wingRoll(sim, p, { V: Math.min(AIRM.taxi.v + 3, Vx), heading: Math.atan2(rw.y - p.y, rw.dir * 80), soft }, dt);
        if (!B.vacateTold && v < 30) {
          B.vacateTold = true;
          const st = standFor(sim, AIR, p);
          B.homeStand = st;
          /* (Wide ground 7.359) the link as the tower named it: the read-back is spoken when the net is free, and by
             then she may be off the runway and her exit cleared (it read a null exit in the reaction force's drill) */
          const vacate = LINKS[B.exit.L];
          say(sim, AIR, Tw.station, B.spoken + ', VACATE ' + vacate + ', TAXI STAND ' + spell(st + 1) + '.', { to: p.callsign, then: () => say(sim, AIR, B.station, 'VACATE ' + vacate + ', STAND ' + spell(st + 1) + ', ' + B.spoken + '.', { to: Tw.name }) });
        }
        /* off at her link; or, stopped beyond the last one, round on the runway and back to it */
        if (toExit < 16 && v < AIRM.taxi.vBend + 2.5 || toExit < 0 && v < 1.5) {
          const run = Math.abs(p.x - B.touch.x);
          AIR.stats.arrivals++; AIR.stats.landings.push({ id: p.id, model: p.model, run, v: B.touch.v, sink: B.touch.sink, along: B.touch.along, fault: B.fault });
          B.node = 'R' + B.exit.L; B.taxiTo = { stand: B.homeStand ?? standFor(sim, AIR, p) };
          const R = taxiRoute(sim, AIR, p, B.taxiTo) || { ids: routeOf(AIR.graph, B.node, 'S' + B.taxiTo.stand), legs: [] };
          setWay(AIR, p, R.ids, R.legs);
          B.phase = 'taxiin'; B.since = sim.time; B.exit = null; B.vacateTold = false; B.vacated = false; B.clr = null;
        }
        return;
      }
      /* (7.24) stopped on the runway in the cable (or, missed by both, wherever she ran out): she cannot move herself.
         Her engine is shut down when she has stood a few seconds (a practice engagement keeps hers, and her brakes);
         the crash crew and the tug do the rest (crashStep, tugStep). */
      case 'stuck': {
        /* (while her hook has the pendant it is the cable that holds her, by its reels' standing pressure: her engine
           at idle would roll her forward with no brakes to stop it, and did, into the tender's way, before this) */
        FLT.wingRoll(sim, p, { thr: 0, brake: B.practice ? 1 : 0, heading: p.angle, pull: B.cable && B.cable.by === p.id ? FLT.arrestPull(sim, B.cable, p, dt) : 0 }, dt);
        if (!B.practice && F.eng && sim.time - B.since > 10) { F.eng = 0; F.thr = 0; }
        if (AIR.crewless && sim.time - B.since > 90) unmanned(sim, AIR, p);
        return;
      }
      /* drawn by the tug on its bar (towbar.ts moves her): she gives the runway back as she leaves the strip */
      case 'towed': {
        if (!B.vacated && Math.abs(p.y - AB.runway.y) > AB.hold - 4) { B.vacated = true; leaveRunway(AIR, p); }
        return;
      }
      case 'taxiin': {
        const done = taxiAlong(sim, AIR, p, dt, B.way.len);
        if (!B.vacated && Math.abs(p.y - AB.runway.y) > AB.hold - 4) {
          B.vacated = true; leaveRunway(AIR, p);
          say(sim, AIR, B.station, B.spoken + ', RUNWAY VACATED.', { to: Tw.name });
        }
        if (!done) return;
        const st = PL.field.stands[B.taxiTo.stand]; st.user = p.id; B.standK = st.k; B.stand = st.id;
        B.phase = 'shutdown'; B.since = sim.time; B.legs = null; B.node = 'S' + st.k; leaveRunway(AIR, p);
        event(sim, AIR, 'in', p.callsign + ' is on stand ' + (st.k + 1) + ' and shuts down.', p);
        return;
      }
      case 'shutdown': {
        FLT.wingRoll(sim, p, { V: 0, brake: 1 }, dt);
        if (sim.time - B.since < 8) return;
        F.eng = 0; F.thr = 0; F.flap = 1; p.massK = 1;
        if (!crewOut(sim, AIR, p)) return;
        p.empty = true;
        B.phase = 'turn'; B.since = sim.time; B.ready = false; B.fuel = .25; B.armed = false; B.turnAt = sim.placeHour(); railsOff(p);
        B.fuelled = false; B.armedDone = false; B.checked = false; B.fuelBy = null; B.armBy = null;
        const s = AIR.sorties.find((q     ) => q.id === B.sortie); B.sortie = null;
        if (s && !membersOf(AIR, s).some((q     ) => q.base.sortie === s.id)) s.state = 'flown';
        return;
      }
    }
  }
  /* Which holding point she will be sent to: the nearest one from which the runway left is enough for her (1.6 times
     the run her type makes by v^2 / 2a at full thrust, and 300 m: EST), else the far end. */
  function holdFor(sim     , AIR     , p     )         {
    const FLT = root.CinderFlight, rw = rwOf(AIR.runway.dir), S = FLT.WING[p.model], vl = vRotate(FLT, p) * 1.08;
    const need = 1.6 * vl * vl / (2 * .82 * S.thrust / (S.mass * (p.massK ?? 1))) + 300;
    const sx = standX(p.base.standK);
    const ok = AB.links.map(([L, x]       ) => ({ L, x, left: rw.len - alongOf(rw, x) })).filter((q     ) => q.left >= need && alongOf(rw, q.x) <= alongOf(rw, sx) + 1)
      .sort((a     , b     ) => Math.abs(a.x - sx) - Math.abs(b.x - sx))[0];
    return 'H' + (ok ? ok.L : rw.dir > 0 ? 'A' : 'E');
  }
  /* The stand she goes home to: her own if it is free, else the nearest free one. */
  function standFor(sim     , AIR     , p     )         {
    const St = sim.place.field.stands, own = p.base.i;
    if (!St[own].user || St[own].user === p.id) { St[own].user = p.id; return own; }
    const free = St.filter((s     ) => !s.user).sort((a     , b     ) => Math.abs(a.k - own) - Math.abs(b.k - own))[0];
    const k = free ? free.k : own; St[k].user = p.id; return k;
  }
  /* Flown down the slope: steer for a point ahead on it; over the runway, the flare; her hands by her skill. */
  function approachStep(sim     , AIR     , p     , dt        ) {
    const FLT = root.CinderFlight, B = p.base, K = FLT.GEAR[p.model], rw = B.rw, F = p.fm;
    const hw = p.z - K.h, toAim = (rw.thr + rw.dir * (cableBound(p) ? AIRM.aimCable : AIRM.aim) - p.x) * rw.dir, tan = Math.tan(AIRM.slope);
    /* (her flaps will not come down: she is flown down faster, on the clean wing) */
    const fl = B.fault === 'flaps' ? 0 : 1, va = B.va || (B.va = 1.25 * FLT.wingStall(p, fl));
    /* where the flare begins is the pilot's own judgement of his height: a few metres out, either way, for the unpractised */
    const flareH = B.flareH || (B.flareH = AIRM.flare * (1 + (1 - (p.skill ?? .8)) * (((hash(p.id + ':' + B.since) % 1000) / 500) - 1) * .9));
    let dir          , V = va, idle = false;
    if (hw < flareH) { const g = -Math.max(.5, 3 * hw / flareH) * DEG; dir = [rw.dir * 300, rw.y - p.y, Math.tan(g) * 300]; V = va * .9; idle = hw < flareH * .45; }
    else { const ahead = 300, pathZ = Math.max(0, toAim - ahead) * tan + K.h; dir = [rw.dir * ahead, rw.y - p.y, pathZ - p.z]; }
    const n = Math.hypot(dir[0], dir[1], dir[2]);
    F.flap = fl; p.gear = 1;
    FLT.wingStep(sim, p, { dir: [dir[0] / n, dir[1] / n, dir[2] / n], V, land: true, precise: true, idle }, dt);
  }
  /* Round again: up along the runway, a left-hand circuit on the far side from the buildings, and back onto the slope. */
  function circuitStep(sim     , AIR     , p     , dt        ) {
    const FLT = root.CinderFlight, B = p.base, K = FLT.GEAR[p.model], F = p.fm;
    const rw = B.rw = B.leg >= 2 ? rwOf(AIR.runway.dir) : B.rw, side = -1;           /* north of the field: y less */
    const H = 320 + K.h, off = 2400;
    const legs = [
      { x: rw.end + rw.dir * 1500, y: rw.y }, { x: rw.end + rw.dir * 1500, y: rw.y + side * off },
      { x: rw.thr - rw.dir * 5600, y: rw.y + side * off }, { x: rw.thr - rw.dir * 5600, y: rw.y },
    ];
    const tgt = legs[B.leg];
    const dz = clamp((H - p.z) / 400, -.12, .16), dx = tgt.x - p.x, dy = tgt.y - p.y, d = Math.hypot(dx, dy) || 1;
    F.flap = B.leg === 0 && p.z - K.h < 60 ? 1 : .5; p.gear = B.leg >= 2 || B.fault === 'hydraulics' ? 1 : Math.max(0, (p.gear ?? 1) - dt / 5);   /* (7.24: what works her brakes works her wheels; once down they stay down) */
    FLT.wingStep(sim, p, { dir: [dx / d, dy / d, dz], V: 105, land: true }, dt);
    if (d < 420) {
      B.leg++;
      if (B.leg >= legs.length) {
        B.phase = 'inbound'; B.since = sim.time; B.va = null; B.flareH = null; B.told = false;
        B.recallText = 'FINAL, GEAR DOWN';
        say(sim, AIR, B.station, AIR.tower.name + ', ' + B.spoken + ', THREE MILES, GEAR DOWN.', { to: AIR.tower.name, then: () => request(sim, AIR, p, 'land') });
      }
    }
  }
  /* Bring her onto the frequency at the top of the approach. */
  function jetInbound(sim     , AIR     , p     , k        ) {
    const FLT = root.CinderFlight, B = p.base, K = FLT.GEAR[p.model], rw = B.rw = rwOf(AIR.runway.dir);
    const dark = sim.isDark && sim.isDark(), d0 = AIRM.spawn + k * (dark ? AIRM.trail[1] : AIRM.trail[0]);
    p.massK = .8; p.fm = null; B.va = null; B.flareH = null; B.exit = null; B.noseDown = false; B.vacateTold = false; B.told = false; B.clr = null; B.req = null;
    const va = 1.25 * FLT.wingStall(p, 1), v = va + 8, g = AIRM.slope;
    p.x = rw.thr - rw.dir * d0; p.y = rw.y + (((hash(p.id + ':' + sim.time) % 100) / 100) - .5) * 60; p.z = (d0 + (cableBound(p) ? AIRM.aimCable : AIRM.aim)) * Math.tan(g) + K.h;
    p.angle = rw.hdg; p.speed = v; p.gear = 1; p.empty = false; p.gone = false;
    const F = FLT.wingState(sim, p); F.flap = 1; F.vx = Math.cos(rw.hdg) * v * Math.cos(g); F.vy = 0; F.vz = -v * Math.sin(g); F.thr = .45; F.eng = 1;
    if (!sim.aircraft.includes(p)) sim.aircraft.push(p);
    B.phase = 'inbound'; B.since = sim.time;
    B.recallText = spell(Math.round(d0 / 1852)) + ' MILES, GEAR DOWN';
    p.hook = 0; B.cable = null; B.freed = false; B.stuck = null; B.declared = false;
    if (cableBound(p)) {
      /* She says what is wrong and what she wants as she comes onto the frequency; the field's emergency begins when
         the words are out (a practice engagement is asked for in the same breath, without the urgency). */
      const kind = B.practice ? 'practice' : 'cable';
      const words = B.practice ? 'REQUEST PRACTICE APPROACH END ENGAGEMENT' : 'PAN PAN, PAN PAN, PAN PAN, HYDRAULIC FAILURE, NO BRAKES, REQUEST THE APPROACH END CABLE';
      say(sim, AIR, B.station, AIR.tower.name + ', ' + B.spoken + ', ' + spell(Math.round(d0 / 1852)) + ' MILES, GEAR DOWN, ' + words + '.',
        { to: AIR.tower.name, priority: B.practice ? 'routine' : 'flash', then: () => { B.declared = true; request(sim, AIR, p, 'land'); declare(sim, AIR, p, kind); } });
    } else say(sim, AIR, B.station, AIR.tower.name + ', ' + B.spoken + ', ' + spell(Math.round(d0 / 1852)) + ' MILES, GEAR DOWN.', { to: AIR.tower.name, then: () => request(sim, AIR, p, 'land') });
    event(sim, AIR, 'inbound', p.callsign + ' is inbound, ' + Math.round(d0 / 1000) + ' km for runway ' + rw.name + '.', p);
  }

  /* ==== A HELICOPTER, PHASE BY PHASE ================================================================================ */

  /* The ways in and out: west of the field and south of the runway, clear of the approaches and never over the compound;
     the casualty pad from the south-east. */
  function heloWay(sim     , h     , out         , med          ) {
    const T = h.type, low = T.low;
    if (med) return out ? [{ x: 1040, y: 1090, h: low }, { x: 1500, y: 1500, h: low + 20 }] : [{ x: 1500, y: 1500, h: low + 20 }, { x: 1060, y: 1090, h: low }];
    return out ? [{ x: 520, y: 700, h: low }, { x: -700, y: 900, h: low + 20 }] : [{ x: -700, y: 900, h: low + 20 }, { x: 500, y: 720, h: low }];
  }
  function heloStep(sim     , AIR     , h     , dt        ) {
    const B = h.base, Tw = AIR.tower, F = sim.place.field;
    B.station.x = h.x; B.station.y = h.y;
    switch (B.phase) {
      case 'cold': case 'turn': return;
      case 'crew': {
        if (!crewAboard(sim, AIR, h)) return;
        for (const c of h.crew || []) c.out = false;
        sim.rotorStart(h); B.phase = 'start'; B.since = sim.time;
        event(sim, AIR, 'start', h.callsign + ' starts up on pad ' + (B.padK + 1) + '.', h);
        return;
      }
      case 'start': {
        if (h.state !== 'LANDED') return;
        B.phase = 'waitlift'; B.since = sim.time;
        B.recallText = 'PAD ' + spell(B.padK + 1) + ', REQUEST LIFT';
        say(sim, AIR, B.station, Tw.name + ', ' + B.spoken + ', PAD ' + spell(B.padK + 1) + ', REQUEST LIFT, DEPARTING WEST.', { to: Tw.name, then: () => request(sim, AIR, h, 'lift') });
        return;
      }
      case 'waitlift': {
        if (B.clr !== 'lift' || B.loading) return;
        if (AIR.drill && AIR.drill.heli === h && AIR.drill.state === 'flight') {
          const pad = F.pads[B.padK];
          B.clr = null; B.toPad = pad.id; B.lz = { x: pad.x, y: pad.y }; B.called = false;
          sim.rotorLift(h, DRILL.way.map(([x, y]          ) => ({ x, y, h: DRILL.h })), 'land', { lz: B.lz });
          B.phase = 'padin'; B.since = sim.time; AIR.stats.lifts++;
          event(sim, AIR, 'lift', h.callsign + ' lifts with the reaction force aboard, once round the field.', h);
          return;
        }
        B.clr = null; B.phase = 'lifting'; B.since = sim.time;
        const s = AIR.sorties.find((q     ) => q.id === B.sortie);
        sim.rotorLift(h, heloWay(sim, h, true, false), 'out');
        for (const pad of F.pads) if (pad.user === h.id) pad.user = null;
        AIR.stats.lifts++;
        event(sim, AIR, 'lift', h.callsign + ' lifts from pad ' + (B.padK + 1) + (s ? ' for ' + s.what : '') + '.', h);
        return;
      }
      case 'lifting': {
        if (h.state === 'GONE' || h.x < -400 || h.y > sim.map.h + 400 || h.x > sim.map.w + 400) { h.state = 'WAITING'; B.phase = 'away'; B.since = sim.time; }
        return;
      }
      case 'away': return;
      case 'padin': {
        const lz = B.lz, d = Math.hypot(h.x - lz.x, h.y - lz.y);
        if (!B.called && d < 2600) {
          B.called = true;
          const name = B.toPad === 'MED' ? 'THE CASUALTY PAD' : 'PAD ' + spell(B.toPad.slice(1));
          B.recallText = 'INBOUND, REQUEST ' + name;
          say(sim, AIR, B.station, Tw.name + ', ' + B.spoken + ', ' + (B.toPad === 'MED' ? 'ONE MILE SOUTH-EAST WITH A CASUALTY' : 'ONE MILE WEST') + ', REQUEST ' + name + '.', { to: Tw.name, priority: B.toPad === 'MED' ? 'priority' : 'routine', then: () => request(sim, AIR, h, 'pad') });
        }
        if (h.state === 'LANDED' || h.state === 'UNLOADING') {
          B.phase = 'padded'; B.since = sim.time; B.clr = null; B.req = null; AIR.stats.padLandings++;
          event(sim, AIR, 'padded', h.callsign + ' is down on ' + (B.toPad === 'MED' ? 'the casualty pad.' : 'pad ' + B.toPad.slice(1) + '.'), h);
        }
        return;
      }
      case 'padded': {
        if (B.toPad === 'MED') {
          /* the casualty is taken off (the bearers' duty, when there are men); then the hop home to her own pad */
          if (!casualtyOff(sim, AIR, h)) return;
          const pad = F.pads[B.padK];
          B.toPad = pad.id; B.lz = { x: pad.x, y: pad.y }; B.called = false; B.clr = null;
          sim.rotorLift(h, [{ x: 1010, y: 800, h: h.type.low }, { x: pad.x + 60, y: pad.y + 90, h: h.type.low }], 'land', { lz: B.lz });
          F.medPad.user = null; pad.user = h.id;
          B.phase = 'padin'; B.since = sim.time;
          event(sim, AIR, 'lift', h.callsign + ' lifts from the casualty pad for her own.', h);
          return;
        }
        /* whoever she carried is put out first, door by door (the battle's own unloading) */
        if (h.men.length) { h.unload = true; return; }
        if (h.state !== 'LANDED') return;
        sim.rotorShut(h); B.phase = 'shutdown'; B.since = sim.time;
        return;
      }
      case 'shutdown': {
        if (h.state !== 'PARKED') return;
        if (!crewOut(sim, AIR, h)) return;
        for (const c of h.crew || []) c.out = true;
        B.aboard = 0; B.phase = 'turn'; B.since = sim.time; B.ready = false; B.fuel = .3; B.turnAt = sim.placeHour();
        B.fuelled = false; B.checked = false; B.fuelBy = null;
        const s = AIR.sorties.find((q     ) => q.id === B.sortie); B.sortie = null;
        if (s && !membersOf(AIR, s).some((q     ) => q.base.sortie === s.id)) s.state = 'flown';
        event(sim, AIR, 'in', h.callsign + ' is shut down on pad ' + (B.padK + 1) + '.', h);
        return;
      }
    }
  }
  function heloInbound(sim     , AIR     , h     , s     ) {
    const B = h.base, F = sim.place.field, med = !!(s && s.casevac) && (AIR.crewless || casualtyAboard(sim, AIR, h, s));
    const pad = med ? F.medPad : F.pads[B.padK], way = heloWay(sim, h, false, med);
    h.x = way[0].x; h.y = way[0].y; h.h = way[0].h; h.speed = h.type.cruise; h.angle = Math.atan2(way[1].y - way[0].y, way[1].x - way[0].x); h.vz = 0; h.pitch = 0; h.roll = 0; h.fm = null;
    B.toPad = pad.id; B.lz = { x: pad.x, y: pad.y }; B.called = false; B.clr = null; B.req = null;
    pad.user = h.id;
    sim.rotorFly(h, way.slice(1), 'land', { lz: B.lz });
    B.phase = 'padin'; B.since = sim.time;
    event(sim, AIR, 'inbound', h.callsign + ' is inbound' + (med ? ' with a casualty.' : '.'), h);
  }

  /* ==== THE CREWS (the seam to the people: filled in below, PEOPLE) ================================================ */

  /* Are her crew in their seats? Have the chocks been pulled? Are they out again? Is the casualty off? With the place's
     own people (PL.people has aircrew) these are answered by where the men are; without, by a walk's time. */
  function crewAboard(sim     , AIR     , p     )          {
    const B = p.base;
    if (AIR.crewless) return sim.time - B.since >= AIRM.crewWalk * .5;
    return B.crew.length > 0 && B.aboard >= B.crew.length;
  }
  function chocksOut(sim     , AIR     , p     )          {
    const B = p.base;
    if (!AIR.crewless) return !!B.chocksOut;
    if (B.chocksAt == null) B.chocksAt = sim.time;
    return sim.time - B.chocksAt >= AIRM.chocks;
  }
  function crewOut(sim     , AIR     , p     )          {
    const B = p.base;
    if (AIR.crewless) return sim.time - B.since >= 12;
    return B.aboard <= 0;
  }
  function casualtyOff(sim     , AIR     , h     )          {
    const B = h.base;
    if (AIR.crewless || !B.casualty) return sim.time - B.since >= 25;
    if (B.casualty.off === true && B.casualty.offAt == null) B.casualty.offAt = sim.time;
    return B.casualty.off === true && sim.time - B.casualty.offAt >= 22;
  }

  /* ==== THE DAY'S FLYING ============================================================================================ */

  /* Each sortie in its turn: the crews called out when its time comes and its aircraft are turned round; home when its
     time out is up. */
  function flyingStep(sim     , AIR     ) {
    const hour = sim.placeHour(), clock = sim.place.clock, dark = sim.isDark && sim.isDark();
    programme(sim, AIR);
    for (const s of AIR.sorties) {
      if (s.state === 'due') {
        const late = hour - s.at;
        if (late < -.33) continue;                                  /* twenty minutes before its time, the crews go out */
        /* A sortie whose aircraft are not ready at its time goes late, when they are; it is scrubbed only when the
           flight's next sortie has come due behind it. (Scrubbed for being later than its own length, as it first was,
           a third of the day's flying was lost at the base's usual clock, where an hour of the programme is three
           minutes and a turn-round is still a turn-round; and a bowser a minute behind cost a wounded man his flight.)
           A casualty is never scrubbed. */
        if (!s.casevac && AIR.sorties.some((q     ) => q !== s && q.state === 'due' && q.flight === s.flight && q.at > s.at && hour >= q.at - .33)) {
          s.state = 'scrubbed'; event(sim, AIR, 'scrub', 'The ' + s.flight + ' sortie of ' + String(Math.floor(s.at)).padStart(2, '0') + ':' + String(Math.round((s.at % 1) * 60)).padStart(2, '0') + ' is scrubbed: its aircraft were not turned round before the next was due.'); continue;
        }
        const Fl = FLIGHTS[s.flight], M = membersOf(AIR, s);
        if (Fl.day && dark) { s.state = 'scrubbed'; event(sim, AIR, 'scrub', s.flight + ' is scrubbed: the attack jets do not fly in the dark.'); continue; }
        if (!M.length || M.some((p     ) => p.base.phase !== 'cold' || !p.base.ready || p.base.sortie)) continue;
        s.state = 'forming'; s.calledAt = clock;
        for (const p of M) { const B = p.base; B.sortie = s.id; B.phase = 'crew'; B.since = sim.time; B.chocksAt = null; B.clr = null; B.req = null; B.scramble = !!s.scramble; crewCall(sim, AIR, p, s); }
        event(sim, AIR, 'crew', 'The crews of ' + M.map((p     ) => p.callsign).join(' and ') + ' walk out: ' + s.what + '.', M[0]);
      } else if (s.state === 'forming') {
        const M = membersOf(AIR, s).filter((p     ) => p.base.sortie === s.id);
        if (M.length && M.every((p     ) => p.base.phase === 'away')) { s.state = 'out'; s.outAt = clock; s.homeAt = clock + s.dur; }
      } else if (s.state === 'out') {
        if (clock < s.homeAt) continue;
        const M = membersOf(AIR, s).filter((p     ) => p.base.sortie === s.id && p.base.phase === 'away');
        /* nobody comes home into a runway change or onto a tail of traffic: the next when the last is on the ground */
        if (M.some((p     ) => p.base.kind === 'jet') && AIR.jets.some((p     ) => ['inbound', 'final', 'goaround'].includes(p.base.phase))) continue;
        /* ...and with one at the hold that has waited a minute and a half for the runway, the flight coming home is kept
           out at the initial point until it has gone (measured without this: one flight home on the heels of another
           kept a departure at the hold for eight minutes) */
        if (M.some((p     ) => p.base.kind === 'jet') && AIR.jets.some((p     ) => (p.base.phase === 'hold' || p.base.phase === 'lineup') && p.base.heldSince != null && sim.time - p.base.heldSince > 90)) continue;
        /* ...and nobody is brought home to a runway that is closed, or on top of an emergency (the rule take-offs are
           held by: from her call until she is off the runway, not until the tender is parked): they hold off the field */
        if (M.some((p     ) => p.base.kind === 'jet') && (AIR.runway.closed || AIR.jets.some(cableDue))) continue;
        s.state = 'back';
        M.forEach((p     ) => fault(sim, AIR, p, s));
        /* a practice engagement that was asked for: the last of this flight that carries a hook and has nothing wrong.
           Not in a flight that has a real one in it: the cable takes one aircraft, and the second would circle against
           the closed runway and land into it with nobody left to come for her. It waits for the next flight. */
        if (AIR.practiceNext && !M.some(cableBound)) {
          const q = M.filter((p     ) => p.base.kind === 'jet' && !p.base.fault && root.CinderFlight.GEAR[p.model].hook).pop();
          if (q) { q.base.practice = true; AIR.practiceNext = false; }
        }
        /* One who will take the cable lands last: her engagement closes the runway behind her, and the others of her
           flight must be down before it does. */
        const order = M.slice().sort((a     , c     ) => (cableBound(a) ? 1 : 0) - (cableBound(c) ? 1 : 0));
        /* ...and well behind them: she must have the runway wholly to herself, so she is brought in an interval and a
           half further back than a wingman flies (at a wingman's interval her leader was still rolling when she came
           over the fence, and she went round again with no brakes to land with the second time either) */
        order.forEach((p     , k        ) => { if (p.base.kind === 'jet') jetInbound(sim, AIR, p, k + (k > 0 && cableBound(p) ? 1.5 : 0)); else heloInbound(sim, AIR, p, s); });
      }
    }
    /* an aircraft turned round is ready again (the ground crews' work, when there are men: TURN-ROUND below) */
    for (const p of AIR.craft) { const B = p.base; if (B.phase === 'turn' && turned(sim, AIR, p)) { B.phase = 'cold'; B.ready = true; B.fuel = 1; B.armed = true; B.since = sim.time; } }
  }
  function crewCall(sim     , AIR     , p     , s     ) { if (sim.airbaseCrewCall) sim.airbaseCrewCall(p, s); }
  function turned(sim     , AIR     , p     )          {
    const B = p.base;
    if (sim.airbaseTurned) return sim.airbaseTurned(p);
    return ((sim.placeHour() - B.turnAt) % 24 + 24) % 24 >= AIRM.turnround;
  }
  /* What she comes home with. Nothing, nearly always; now and then a fault of her own (by her own stream, as a weapon's
     stoppage is: a failure is a chance, what follows from it is not). */
  function fault(sim     , AIR     , p     , s     ) {
    const B = p.base; B.fault = null; B.practice = false; B.freed = false;
    if (B.kind !== 'jet') return;
    /* (for a test or the gallery: the fault a named aircraft is to come home with next) */
    if (AIR.trialFault && p.id in AIR.trialFault) { const f = AIR.trialFault[p.id]; delete AIR.trialFault[p.id]; if (f === 'practice') B.practice = true; else B.fault = f; return; }
    const k = (hash(AIR.seed + ':fault:' + s.id + ':' + p.id) % 1000) / 1000, rate = (AB.faults ?? .06);
    /* (7.24) For a type that carries a hook, half of them are the hydraulics that work her wheel brakes and her nose
       wheel: she cannot stop herself and takes the cable. A type without a hook is not given that fault: what it
       would do (a brake parachute, a net across the overrun) the field has not got. */
    const hook = !!root.CinderFlight.GEAR[p.model].hook && AIR.cables.length > 0;
    if (k < rate) B.fault = hook && k < rate / 2 ? 'hydraulics' : 'flaps';
  }
  /* Does any fighter based here carry a hook? (The federation's do not: its field has the cables, as a diversion
     field for others has, and nobody of its own to take them.) */
  const hooked = (AIR     ) => AIR.jets.some((p     ) => !!root.CinderFlight.GEAR[p.model].hook);
  /* Is she coming home to take the cable: with no brakes, or to practise it? */
  const cableBound = (p     ) => !!p.base && (p.base.fault === 'hydraulics' || !!p.base.practice) && !p.base.freed;
  /* ...and has she said so, and is still to come or still on the runway? From her call until she is off it nobody is
     cleared to take off and no flight is brought home (the tower's rule, and the same one for both). */
  const cableDue = (p     ) => cableBound(p) && !!p.base.declared && ['inbound', 'final', 'goaround', 'rollout', 'stuck'].includes(p.base.phase);

  /* ==== THE STEP ==================================================================================================== */

  P.airbaseStep = function (           dt        ) {
    const AIR = this.airbase; if (!AIR) return;
    for (const p of AIR.jets) jetStep(this, AIR, p, dt);
    for (const h of AIR.helos) heloStep(this, AIR, h, dt);
    homeStep(this);
    /* a jet with its engine running is heard, as one over a battle is (the battle's own engine sound, from where she
       is): at her loudest on the run and climbing away, a quarter of that taxiing at idle */
    if (this.sound && this.tick % 10 === 0) for (const p of AIR.jets) {
      const F = p.fm; if (!F || !F.eng || p.base.phase === 'away' || p.base.phase === 'cold' || p.base.phase === 'turn') continue;
      this.sound('support-aircraft', { id: p.id, x: clamp(p.x, 1, this.map.w - 1), y: clamp(p.y, 1, this.map.h - 1), z: p.z, volume: F.gnd ? .25 + .75 * clamp(F.thr, 0, 1) : .6 + .4 * clamp(F.thr, 0, 1), angle: p.angle, speed: p.speed || 0, thr: F.thr, ab: F.ab });
    }
  };
  P.airbaseTick = function (         ) {
    const AIR = this.airbase; if (!AIR) return;
    /* the day's wind, a minute of the place's clock at a time */
    const minute = Math.floor(this.place.clock * 60);
    if (minute !== AIR.windAt) { AIR.windAt = minute; const w = this.placeWindAt(this.place.clock); if (w) this.wind = w; }
    flyingStep(this, AIR); towerStep(this, AIR); talkStep(this, AIR); peopleStep(this, AIR);
    lightsStep(this, AIR); if (!AIR.crewless) looksStep(this, AIR);
  };
  /* The battle's own pass machinery (fire-support.js, passes.ts) flies every aircraft it finds as a strike: an aircraft
     of the base is not one, and is kept out of its hands. */
  const baseUpdateAircraft = P.updateAircraft;
  if (baseUpdateAircraft) P.updateAircraft = function (         ) {
    const A = this.aircraft;
    if (!A || !A.length || !A.some((p     ) => p.based)) return baseUpdateAircraft.apply(this, arguments       );
    const mine = A.filter((p     ) => p.based);
    this.aircraft = A.filter((p     ) => !p.based);
    try { return baseUpdateAircraft.apply(this, arguments       ); }
    finally { this.aircraft = mine.concat(this.aircraft || []); }
  };
  /* What a walker goes round (places.js placeNav): a jet standing on its stand. (A helicopter is not here: the place takes
     her body from the battle itself, rotors.ts bodyBoxes, the parts that stop a man's steps. Her box here, 0.42 of her
     length and 3 m wide, was laid before her stabilator was a part (7.229) and stopped 1.2 m short of it.) */
  P.placeHulls = function (         ) {
    const AIR = this.airbase, out             = [];
    if (!AIR) return out;
    for (const p of AIR.jets) {
      if (p.base.phase === 'away' || !p.fm || !p.fm.gnd || (p.fm.v || 0) > .5) continue;
      const c = Math.abs(Math.cos(p.angle)), s = Math.abs(Math.sin(p.angle)), hl = p.len / 2, hw = p.span / 2;
      out.push([p.x, p.y, c * hl + s * 1.3, s * hl + c * 1.3]);                                  /* the fuselage */
      out.push([p.x - Math.cos(p.angle) * 1.2, p.y - Math.sin(p.angle) * 1.2, c * 2.2 + s * hw, s * 2.2 + c * hw]);   /* the wing */
    }
    return out;
  };
  if (root.CinderEngine) {
    root.CinderEngine.system({
      name: 'airbase.fly', reads: ['aircraft', 'rotors', 'place'], writes: ['aircraft', 'rotors'], phase: 'end', before: ['rotors.fly'],
      when: (sim     ) => !!sim.airbase,
      run(sim     , dt        ) { sim.airbaseStep(dt); },
    });
    root.CinderEngine.system({
      name: 'airbase.tower', reads: ['aircraft', 'rotors', 'place', 'units'], writes: ['aircraft', 'rotors', 'radio', 'net.messages'], phase: 'end', every: .25, after: ['airbase.fly'],
      when: (sim     ) => !!sim.airbase,
      run(sim     ) { sim.airbaseTick(); },
    });
  }
  /* For measuring: one aircraft brought onto the approach by a pilot of a given skill (design-work, the gallery). */
  AB.trial = { fault: (sim     , p     , sortie        ) => { fault(sim, sim.airbase, p, { id: sortie }); const f = p.base.fault; p.base.fault = null; return f; },
    inbound: (sim     , p     , skill        , fault         ) => { p.skill = skill; p.base.sortie = null; p.base.fault = fault && fault !== 'practice' ? fault : null; p.base.practice = fault === 'practice'; p.base.freed = false; freeStand(sim, p); jetInbound(sim, sim.airbase, p, 0); },
    /* (Keyed 7.116) a call from the tower, and a switch on its panel with what it does (the tests) */
    say: (sim     , text        ) => say(sim, sim.airbase, sim.airbase.tower.station, text),
    panel: (sim     , what        , then            ) => panel(sim, sim.airbase, what, then),
    keyer: (sim     ) => keyer(sim, sim.airbase),
    /* the crash tender's way to a reel from where it stands, and where its crew walk from (the tests) */
    reelWay: (sim     , v     , reel     ) => { const C      = {}; const way = reelWay(sim, sim.airbase, v, reel, C); return { way, walk: C.walk }; },
    landingClear: (sim     , p     ) => landingClear(sim, sim.airbase, p) };
  /* What the screens and the tests read. */
  P.airbaseReport = function (         ) {
    const AIR = this.airbase; if (!AIR) return null;
    const rw = rwOf(AIR.runway.dir);
    return {
      tower: AIR.tower.name, manned: AIR.tower.manned, runway: rw.name, held: AIR.runway.on.map((p     ) => p.callsign), wind: windOf(this), headwind: headwind(this, rw.dir),
      craft: AIR.craft.map((p     ) => ({ id: p.id, callsign: p.callsign, kind: p.base.kind, model: p.model || p.kind, phase: p.base.phase, req: p.base.req, clr: p.base.clr, x: p.x, y: p.y,
        agl: p.base.kind === 'jet' ? (p.fm && !p.fm.gnd ? p.z - root.CinderFlight.GEAR[p.model].h : 0) : p.h || 0, speed: p.speed || 0, sortie: p.base.sortie, fault: p.base.fault, ready: p.base.ready, blocked: !!p.base.vehSaid })),
      sorties: AIR.sorties.map((s     ) => ({ id: s.id, flight: s.flight, at: s.at, dur: s.dur, state: s.state, what: s.what })),
      events: AIR.events.slice(-12), stats: AIR.stats, stock: AIR.stock, lit: AIR.lit || null, standby: AIR.standby || null,
      hands: !!AIR.tower.hands, asking: AIR.tower.reqs.filter((p     ) => p.base.req).map((p     ) => ({ id: p.id, callsign: p.callsign, req: p.base.req, clr: p.base.clr, since: p.base.reqAt })),
      drill: AIR.drill ? AIR.drill.state : null, casevac: AIR.casevac ? AIR.casevac.state : null, run: AIR.run ? AIR.run.state : null,
      /* (7.24) the runway closed and why; the emergency in hand; the cables; the tug; a practice engagement asked for */
      closed: AIR.runway.closed || null, closedFor: AIR.runway.closed ? this.time - AIR.runway.closedAt : 0,
      crash: AIR.crash ? { id: AIR.crash.p.id, callsign: AIR.crash.p.callsign, kind: AIR.crash.kind, state: AIR.crash.state, men: AIR.crash.men.length } : null,
      cables: AIR.cables.map((g     ) => ({ id: g.id, x: g.x, y: g.y, state: g.state, out: g.out || 0, by: g.by })),
      tug: AIR.tug ? AIR.tug.state : null, practice: !!AIR.practiceNext, hooked: hooked(AIR),
    };
  };
  /* ==== THE PEOPLE ================================================================================================== */

  /* The field's roll: fifty, each a battle soldier with a day (places.js), named as the base's drivers are. (The two
     tower assistants of 7.25 are at its end, so that every man before them is who he was.) */
  const ROLL        = [
    ['pilot', 6, 'Pilot', 'a pilot of the fighter flights'], ['helopilot', 8, 'Pilot', 'a helicopter pilot'], ['crewman', 2, 'Crewman', 'a helicopter crewman'],
    ['groundcrew', 8, 'Fitter', 'a crew chief on the line'], ['armourer', 4, 'Armourer', 'an armourer'], ['refueller', 4, 'Refueller', 'a refueller, with his bowser'],
    ['atc', 5, 'Controller', 'an air traffic controller'], ['firecrew', 4, 'Fireman', 'of the fire section'], ['airguard', 6, 'Guard', 'of the field\'s guard'],
    ['aircook', 2, 'Cook', 'a cook of the flight line mess'], ['metman', 1, 'Met', 'the met man'],
    ['towerhand', 2, 'Assistant', 'a tower assistant'],
  ];
  S.airbasePeople = function (c     , named                              ) {
    const out        = [];
    for (const [kind, n, label, task] of ROLL) for (let i = 0; i < n; i++) out.push({ pid: 'a:' + kind + ':' + i, name: named(label + ' ' + (i + 1)), kind, index: i, task });
    return out;
  };
  /* Fuel a type holds (kg, published internal figures, rounded; the helicopters' EST), a bowser's load, and how fast
     its pump moves it (kg/s: about 1,500 litres a minute, EST). */
  const TANK      = { viper: 3200, hornet: 4900, flanker: 9400, hog: 4850, rook: 3000, h60: 1100, dap: 1100, mi8: 2000, ka52: 1500 };
  const BOWSER = { load: 9000, flow: 20, refill: 40 };
  /* The field's day (hours), in two sittings so the mess's twenty-four places serve fifty (some are always on watch). */
  const FDAY = { breakfast: [5.5, 6.05], lunch: [12, 12.6], dinner: [18.6, 19.2], second: .55, night: [22.25, 5.25] };
  const inSpan = (h        , s          , off         ) => h >= s[0] + (off || 0) && h < s[1] + (off || 0);
  const isNight = (h        ) => h >= FDAY.night[0] || h < FDAY.night[1];

  if (S.vehicleClasses && S.vehicleClasses.lorry && !S.vehicleClasses.bowser) {
    /* (Real sides 7.239) each driven from its left, as an airfield's vehicles are where the traffic keeps to the right
       (boarding.js driveSide), not the 3-tonner's right they are copied from */
    const L = { ...S.vehicleClasses.lorry, drive: -1 };
    /* A bowser and a crash tender: lorries by their running gear (the battle's own driving), a tank and a pump in place
       of the bed, a monitor on the tender's roof. Dimensions EST from the types in service. */
    S.vehicleClasses.bowser = { ...L, key: 'bowser', name: 'bowser', role: 'Aircraft refueller', w: 8.6, d: 2.5, h: 2.9, mass: 14, speed: 4.6, seats: 0, stations: ['Driver'], tanker: true, hullColor: '#7b7a4f', turretColor: '#77765a', label: '▭ BOWSER' };
    S.vehicleClasses.tender = { ...L, key: 'tender', name: 'crash tender', role: 'Airfield crash tender', w: 9.2, d: 2.6, h: 3.2, mass: 18, speed: 6.5, seats: 3, stations: ['Driver'], tender: true, hullColor: '#b53a2e', turretColor: '#a8372c', label: '▭ TENDER' };
    /* (7.24) An aircraft tug: a low tractor of twelve tonnes, heavy for its size because its weight is its grip. It
       draws a jet by a bar (towbar.ts) at a fast walk; on its own it goes as a lorry does on the base. EST. */
    S.vehicleClasses.tug = { ...L, key: 'tug', name: 'tug', role: 'Aircraft tug', w: 4.6, d: 2.2, h: 1.5, mass: 12, speed: 6, seats: 0, stations: ['Driver'], tug: true, hullColor: '#c9a227', turretColor: '#b8941f', label: '▭ TUG' };
  }

  /* The points round an aircraft a man goes to: the walk-round (nose, a wing, the tail, the other wing), the ladder or
     the door, each with the way he faces there; beside her for the chocks; where a bowser stands and where its hose
     is held; under each wing for the armourers. In her own frame: forward along her nose, left across her. */
  function round(p     , f        , l        , face         ) {
    const c = Math.cos(p.angle), s = Math.sin(p.angle);
    return { x: p.x + c * f + s * l, y: p.y + s * f - c * l, face: face != null ? face : Math.atan2(-(s * f - c * l), -(c * f + s * l)) };
  }
  /* (On her rails 7.269) a round on her rail i (flight.ts GEAR rails): her base record's `rails`, which her drawing shows
     (battle-air.ts), and `stores`, how many are on */
  function railOn(p     , i        ) {
    const B = p.base, K = root.CinderFlight.GEAR[p.model], n = K && K.rails ? K.rails.length : 0;
    if (!B.rails || B.rails.length !== n) B.rails = new Array(n).fill(false);
    if (i < n) B.rails[i] = true;
    B.stores = B.rails.filter(Boolean).length;
  }
  /* (On her rails 7.269) home from a sortie her rails are empty, the load the dump replaces a turn (armStep) spent */
  function railsOff(p     ) {
    const B = p.base;
    if (B.rails) B.rails = B.rails.map(() => false);
    B.stores = 0;
  }
  function crewPoints(p     , seat        ) {
    const B = p.base;
    if (B.kind === 'jet') { const L = p.len / 2, Wg = p.span / 2; return [round(p, L + 2.2, 0), round(p, -1, -(Wg + 1.6)), round(p, -(L + 2), 0), round(p, -1, Wg + 1.6), round(p, 3.2, 2.1)]; }
    const L = (p.type.len || 15) / 2, side = seat === 0 ? 2.4 : -2.4;
    /* (The Ka-52, rebuilt 7.257) a type with only a cockpit (rotors.ts cockpits: the Ka-52's): each pilot climbs in at his own
       door beside his own seat, on his seat's side, a pace out from it, facing it; he had climbed in 4.4 m ahead of the mast
       and 2.4 m out, beside the radar's nose */
    const K = seat < 2 && S.rotorModel && S.rotorModel.cockpits ? S.rotorModel.cockpits[p.kind] : null;
    if (K) {
      const e = seat === 0 ? K.crewEye.commander : K.crewEye.pilot, l = (e[1] < 0 ? 1 : -1) * (Math.abs(e[1]) + 1.35);
      return [round(p, L * .9 + 2, side * .4), round(p, -L * .9, side), round(p, e[0], l, p.angle + (l > 0 ? Math.PI / 2 : -Math.PI / 2))];
    }
    return seat < 2 ? [round(p, L * .9 + 2, side * .4), round(p, -L * .9, side), round(p, 4.4, side)] : [round(p, -L * .9, -2.6), round(p, 1.4, -2.6)];
  }
  const servicePoint = (sim     , p     ) => p.base.kind === 'jet' ? { x: standX(p.base.standK) + 13, y: AB.apron.standY + 8, angle: N } : { x: p.x, y: 548, angle: E };
  /* (a helicopter's in her own frame: 2.6 m aft and 6 m out on her left, where her refuelling point is (EST), facing her
     side. It was a fixed 2.6 east and 6 south of her middle, right for her as she stands at the start of the day, nose
     west; home from a sortie she sits on her pad the way she landed, and facing -113 degrees that point was under her
     tail boom, where the refueller stood re-asking his way to a spot his feet could not reach) */
  const hosePoint = (p     ) => p.base.kind === 'jet' ? { x: p.x + 5.5, y: p.y + 4.5, face: W } : { ...round(p, -2.6, 6), face: p.angle + Math.PI / 2 };

  /* Who is who: the men of each kind by their number, each aircraft's crew and its chief, the vehicles. */
  function muster(sim     , AIR     ) {
    const PL = sim.place, F = PL.field, men      = AIR.men = {};
    for (const q of PL.people) { (men[q.kind] = men[q.kind] || [])[q.index] = q; }
    AIR.jets.forEach((p     , i        ) => { p.base.crew = [men.pilot && men.pilot[i]].filter(Boolean); p.base.chief = men.groundcrew && men.groundcrew[i] || null; });
    AIR.helos.forEach((h     , i        ) => {
      h.base.crew = [men.helopilot && men.helopilot[i * 2], men.helopilot && men.helopilot[i * 2 + 1], i >= 2 && men.crewman ? men.crewman[i - 2] : null].filter(Boolean);
      h.base.chief = men.groundcrew && men.groundcrew[6 + (i >> 1)] || null;
    });
    AIR.bowsers = []; AIR.tenders = [];
    if (!sim.makeVehicle || AIR.crewless) return;
    F.slots.bowser.forEach((s     , i        ) => {
      const v = sim.makeVehicle(0, 'bowser', { x: s.x, y: s.y, angle: s.angle }, 'bowser-' + i); if (!v) return;
      v.placeHeld = true; v.placeSlot = s; sim.placeEmpty(v);
      AIR.bowsers.push({ i, v, q: men.refueller && men.refueller[i] || null, state: 'idle', job: null, load: BOWSER.load, since: 0 });
    });
    F.slots.tender.forEach((s     , i        ) => {
      const v = sim.makeVehicle(0, 'tender', { x: s.x, y: s.y, angle: s.angle }, 'tender-' + i); if (!v) return;
      v.placeHeld = true; v.placeSlot = s; sim.placeEmpty(v); AIR.tenders.push({ i, v, state: 'idle' });
    });
    for (const s of F.slots.tug || []) {
      const v = sim.makeVehicle(0, 'tug', { x: s.x, y: s.y, angle: s.angle }, 'tug-0'); if (!v) continue;
      v.placeHeld = true; v.placeSlot = s; sim.placeEmpty(v); AIR.tug = { v, q: null, p: null, state: 'idle', since: 0 };
      if (sim.towCarry) sim.towCarry(v, { bar: 4.2, back: (v.w || 4.6) / 2 + .2 });        /* its bar, on its hitch (CRASH.bar) */
    }
    AIR.armTeams = [0, 1].map((k) => ({ k, men: [men.armourer && men.armourer[k * 2], men.armourer && men.armourer[k * 2 + 1]].filter(Boolean), job: null, state: 'idle', since: 0 }));
  }
  /* A flight that was out when the look began has its crews aboard it. */
  P.airbaseAfterSetup = function (         ) {
    const AIR = this.airbase; if (!AIR || AIR.crewless) return;
    for (const p of AIR.craft) if (p.base.phase === 'away') for (const q of p.base.crew) board(this, AIR, p, q, true);
  };

  /* ---- by the roads ---- */

  /* A vehicle's way to a point by the base's roads (the battle's own road routes, police-cars.js carRoadRoute, over the
     roads a vehicle may use: not the runway, nor the taxiway), then straight to the point. */
  function driveTo(sim     , v     , to     ) {
    v.homeLine = null;
    const n = routeTo(sim, v, to);
    v.driveTo = { x: to.x, y: to.y, since: sim.time };
    return n;
  }
  function routeTo(sim     , v     , to     ) {
    const F = sim.place.field, all = sim.roads, keep = sim._carRoadGraph;
    F.driveRoads = F.driveRoads || all.filter((r     ) => !r.field || r.drive);
    let way               = null;
    sim.roads = F.driveRoads; sim._carRoadGraph = F.driveGraph || null;
    try { way = sim.carRoadRoute ? sim.carRoadRoute({ x: v.x, y: v.y }, to) : null; }
    finally { F.driveGraph = sim._carRoadGraph; sim.roads = all; sim._carRoadGraph = keep; }
    v.path = (way && way.length ? way : []).concat([{ x: to.x, y: to.y }]);
    v.resumeTo = null; v.reverseUntil = 0;
    return v.path.length;
  }
  /* Home to a slot between others. The battle's driving steers for a point and will not swing a hull through its
     neighbour's: a lorry sent straight at its slot from the road stopped a length short and askew across the next
     bay, and at its next call could not get out of where it had left itself. A driver lines her up first: to the head
     of the slot's own line, well back from it (three lengths, where there is the ground), by whatever way the battle's
     driving finds; then straight down that line and in, from whichever end of the bay is open. The line is given to
     the battle's driving as points two metres apart, which it follows as it follows any route: with her length
     straight before her nose is between her neighbours, the 0.9 m either side of her is enough. (Two legs, not one
     route: blocked for a moment, the battle's driving plans afresh to the last point of its route, and the line
     was gone.) */
  function driveHome(sim     , v     ) {
    const sl = v.placeSlot;
    if (!sl || sl.angle == null) return driveTo(sim, v, sl || v);
    const c = Math.cos(sl.angle), s = Math.sin(sl.angle), r = v.navRadius || 1.6;
    for (const back of [24, 18, 12]) for (const side of [-1, 1]) {
      const line        = [];
      for (let d = back; d > .5; d -= 2) line.push({ x: sl.x + side * c * d, y: sl.y + side * s * d });
      if (line.some((p     , i        ) => i < line.length - 3 && sim.blocked(p.x, p.y, r, true))) continue;
      driveTo(sim, v, line[0]);
      v.driveTo = { x: sl.x, y: sl.y, since: sim.time };
      v.homeLine = { head: line[0], line: line.slice(1).concat([{ x: sl.x, y: sl.y }]), leg: 1, tries: 0, since: sim.time };
      return v.path.length;
    }
    return driveTo(sim, v, sl);
  }
  /* The two legs, a step at a time. She turns down her line when she is near its head, not on it: a wheeled vehicle
     come up beside a single point cannot turn tightly enough to touch it, and the first lorry sent to the head of its
     line drove round it for ten minutes. Stopped short of the head (a hull or a wall in her way) she is sent to it
     again, three times; after that she is left where she stands, which `parked` accepts as it did. */
  function homeStep(sim     ) {
    for (const v of sim.vehicles) {
      const H = v.homeLine; if (!H) continue;
      if (H.leg === 1 && Math.hypot(v.x - H.head.x, v.y - H.head.y) < 7) { v.path = H.line.map((p     ) => ({ x: p.x, y: p.y })); H.leg = 2; continue; }
      if (v.path && v.path.length) continue;
      if (H.leg === 2) { v.homeLine = null; continue; }
      if (sim.time - H.since < 4) continue;
      if (++H.tries > 3) { v.homeLine = null; continue; }
      routeTo(sim, v, H.head); H.since = sim.time;
    }
  }
  P.placeDriveHome = function (           v     ) { return driveHome(this, v); };
  const arrived = (v     , r         ) => !!v.driveTo && Math.hypot(v.x - v.driveTo.x, v.y - v.driveTo.y) < (r || 4.5);
  /* Home on the park: at its slot, or stopped as near to it as the battle's driving would take it (it will not put a
     hull against its neighbour's: a lorry come home between two others stands a length short, as a driver leaves it). */
  const parked = (sim     , v     , r        ) => !v.homeLine && (v.speedNow || 0) < .2 && (!v.path || !v.path.length) && arrived(v, r) || !v.homeLine && !!v.driveTo && (!v.path || !v.path.length) && (v.speedNow || 0) < .2
    && Math.hypot(v.x - v.driveTo.x, v.y - v.driveTo.y) < 14 && sim.time - v.driveTo.since > 15;
  P.placeDriveTo = function (           v     , to     ) { return driveTo(this, v, to); };

  /* ---- aboard and out ---- */

  function board(sim     , AIR     , p     , q     , quiet          ) {
    const u = sim.unitById(q.unit), B = p.base; if (!u) return;
    if (q.station && q.station.busy === q.pid) q.station.busy = null;
    q.station = null;
    sim.putAboard(u, p); u.embarkedUnit = false;
    u.x = clamp(p.x, 1, sim.map.w - 1); u.y = clamp(p.y, 1, sim.map.h - 1);
    q.air = { duty: 'fly', craft: p, step: 'aboard', k: 0 }; q.state = 'aboard';
    B.aboard++;
    if (!quiet) u.intent = 'Aboard ' + p.callsign;
  }
  function alight(sim     , AIR     , p     , q     ) {
    const u = sim.unitById(q.unit), B = p.base; if (!u) return;
    const pts = crewPoints(p, B.crew.indexOf(q)), d = pts[pts.length - 1];
    sim.letOff(u, p);
    u.x = d.x; u.y = d.y; u.posture = 'stand'; u.stanceOrder = 'stand'; u.alive = true; u.angle = u.facing = u.head = d.face;
    if (sim.markPlaced) sim.markPlaced(u);
    q.air = { duty: 'fly', craft: p, step: 'debrief', until: sim.place.clock + .25 }; q.state = 'new'; q.wantKey = ''; q.nextThink = 0;
    B.aboard = Math.max(0, B.aboard - 1);
  }

  /* ---- what a man of the field wants to be doing ---- */

  P.airbaseWant = function (           q     , h        ) {
    const AIR = this.airbase; if (!AIR || AIR.crewless) return null;
    const PL = this.place, A = q.air;
    const asleep = () => ({ key: 'sleep', room: PL.sleep[q.kind] || 'airdorm1', kind: 'cot', pose: 'lie', doing: 'asleep' });
    const second = (q.index & 1) ? FDAY.second : 0;
    const meal = () => inSpan(h, FDAY.breakfast, second) ? 'breakfast' : inSpan(h, FDAY.lunch, second) ? 'dinner' : inSpan(h, FDAY.dinner, second) ? 'tea' : null;
    const atMeal = (m        ) => ({ key: 'meal:' + m, room: 'airdining', kind: 'dine', pose: 'eat', doing: 'at ' + m + ' in the flight line mess' });
    /* a duty the field has given him comes before his day */
    if (A && A.duty === 'fly') {
      const p = A.craft, pts = crewPoints(p, p.base.crew.indexOf(q));
      if (A.step === 'out') { const k = A.scramble ? pts.length - 1 : Math.min(A.k, pts.length - 1), last = k === pts.length - 1; return { key: 'fly:' + p.id + ':' + p.base.sortie + ':' + k, at: pts[k], face: pts[k].face, pose: 'stand', plain: true, run: !!A.scramble, doing: last ? 'climbing into ' + p.callsign : A.k ? 'walking round ' + p.callsign : 'walking out to ' + p.callsign }; }
      if (A.step === 'debrief') return p.base.kind === 'jet' ? { key: 'debrief', room: 'airops', kind: 'flyboard', pose: 'stand', doing: 'debriefing at the operations desk' } : { key: 'debrief', room: 'helocrew', kind: 'desk', pose: 'stand', doing: 'debriefing' };
      return null;
    }
    if (A && A.duty === 'crash') { const w = crashWant(this, AIR, q, A); if (w) return w; }
    if (A && A.duty === 'tug') { const w = tugWant(this, AIR, q); if (w) return w; }
    if (A && A.duty === 'bear') { const w = bearWant(this, AIR, q, A); if (w) return w; }
    if (A && A.duty === 'run') { const w = runWant(this, AIR, q); if (w) return w; }
    if (A && A.duty === 'drill') { const w = drillWant(this, AIR, q, A); if (w) return w; }
    if (A && A.duty === 'fod') {
      const mine = q.index < 6 ? [AIR.jets[q.index]] : [AIR.helos[(q.index - 6) * 2], AIR.helos[(q.index - 6) * 2 + 1]];
      const w = chiefWant(this, AIR, q, mine.filter(Boolean), h);
      if (w) { q.air = null; return w; }
      return { key: 'fod:' + A.lane + ':' + A.step, at: { x: A.step ? FOD.x1 : FOD.x0, y: FOD.lanes[A.lane] }, face: 0, pose: 'stand', plain: true, doing: 'walking the apron for anything an engine could swallow' };
    }
    if (A && A.duty === 'fuel') { const w = fuelWant(this, AIR, q, A); if (w) return w; }
    if (A && A.duty === 'arm') { const w = armWant(this, AIR, q, A); if (w) return w; }
    switch (q.kind) {
      case 'pilot': case 'helopilot': case 'crewman': {
        const p = q.kind === 'pilot' ? AIR.jets[q.index] : q.kind === 'helopilot' ? AIR.helos[q.index >> 1] : AIR.helos[2 + q.index];
        const room = q.kind === 'pilot' ? 'aircrew' : 'helocrew';
        /* the next sortie of his flight: half an hour before it, the briefing */
        const next = p ? AIR.sorties.find((s     ) => s.state === 'due' && s.flight === p.base.flight && s.at - h > 0 && s.at - h < .85) : null;
        if (next && next.at - h < .62) return q.kind === 'pilot' ? { key: 'brief:' + next.id, room: 'airbrief', kind: 'briefchair', pose: 'sit', doing: 'at the briefing for ' + next.what } : { key: 'brief:' + next.id, room: 'helocrew', kind: 'crewchair', pose: 'sit', doing: 'briefing for ' + next.what };
        if (isNight(h) && !next) return asleep();
        const m = meal(); if (m) return atMeal(m);
        return { key: 'crewroom', room, kind: 'crewchair', pose: 'sit', doing: ['in the crew room, at readiness', 'reading the weather', 'going over the maps', 'in the crew room'][hash(q.pid + Math.floor(h)) % 4] };
      }
      case 'groundcrew': {
        const mine = q.index < 6 ? [AIR.jets[q.index]] : [AIR.helos[(q.index - 6) * 2], AIR.helos[(q.index - 6) * 2 + 1]];
        const w = chiefWant(this, AIR, q, mine.filter(Boolean), h); if (w) return w;
        if (isNight(h)) return asleep();
        const m = meal(); if (m) return atMeal(m);
        const p = mine.find(Boolean);
        if (p && p.base.phase === 'cold' && h >= 6.3 && h < 21.5 && (hash(q.pid + Math.floor(h * 2)) % 3)) return standWork(p, q, 'at ' + p.callsign + ', seeing to her');
        return { key: 'hangar', room: 'hangar', kind: hash(q.pid + Math.floor(h)) % 2 ? 'bench' : 'airframe', pose: 'work', rounds: true, doing: 'in the hangar' };
      }
      case 'armourer': {
        if (isNight(h)) return asleep();
        const m = meal(); if (m) return atMeal(m);
        return { key: 'armoury', room: 'hangar', kind: 'bench', pose: 'work', rounds: true, doing: 'fusing and belting in the hangar' };
      }
      case 'refueller': {
        if (isNight(h)) return asleep();
        const m = meal(); if (m) return atMeal(m);
        return { key: 'fuel', room: 'fuel', kind: 'pump', pose: 'work', doing: 'at the fuel, dipping the tanks' };
      }
      case 'atc': {
        /* three watches in the cab: two controllers by day in two shifts, one through the night; each a quarter of an
           hour over the next, so the cab is never empty while one climbs the stair */
        const watch = q.index < 2 ? [6, 14.25] : q.index < 4 ? [14, 22.25] : [22, 30.25];
        const on = h >= watch[0] && h < watch[1] || h + 24 >= watch[0] && h + 24 < watch[1];
        if (on) return towerWatch(PL, q, q.index === 4 ? 'local' : q.index % 2 ? 'ground' : 'local', 'tower:' + q.index, q.index === 4 ? 'on watch in the tower through the night' : q.index % 2 ? 'ground controller, in the tower' : 'local controller, in the tower');
        const sleepAt = q.index < 2 ? [21.5, 5.2] : q.index < 4 ? [23, 7.5] : [7, 14.5];
        if (sleepAt[0] > sleepAt[1] ? h >= sleepAt[0] || h < sleepAt[1] : h >= sleepAt[0] && h < sleepAt[1]) return asleep();
        const mealAt = q.index < 2 ? [[5.3, 5.9], [14.4, 15], [18.6, 19.2]] : q.index < 4 ? [[7.7, 8.3], [12.8, 13.6], [22.4, 22.9]] : [[6.4, 7], [15, 15.6], [20.8, 21.5]];
        if (mealAt.some((s) => inSpan(h, s))) return atMeal('his meal');
        return { key: 'approach', room: 'approach', kind: 'console', pose: 'type', doing: 'in the approach room' };
      }
      case 'firecrew': {
        const day = q.index < 2, on = day ? h >= 5.5 && h < 18.5 : h >= 18.25 || h < 5.75;
        /* (7.24: at its doors only while it stands on its bay. With the tender out on an emergency the men of the
           watch who are not its crew followed it on foot, across the taxiway and down the runway, to stand by it.) */
        if (on && AIR.standby && !AIR.crash) { const tv = AIR.tenders[0]; if (tv) { const d = this.placeDoor(tv.v, q.index & 1 ? 'tail' : 'driver'); return { key: 'standby', at: d, face: N, pose: 'stand', plain: true, doing: 'at standby by the crash tender: ' + AIR.standby }; } }
        if (on) { const m = meal(); if (m && !day) return atMeal(m); return { key: 'firewatch', room: 'firecrew', kind: 'mess', pose: 'sit', doing: 'on watch in the fire section' }; }
        if (day ? isNight(h) : h >= 7.5 && h < 15) return asleep();
        const m = meal(); if (m) return atMeal(m);
        return { key: 'off', room: PL.sleep.firecrew, kind: 'mess', pose: 'sit', doing: 'off watch' };
      }
      case 'airguard': {
        /* three reliefs of two, two hours on and four off: one on the flight line gate, one walking the line */
        const relief = q.index % 3, post = Math.floor(q.index / 3), on = (Math.floor(h / 2) + relief) % 3 === 0;
        if (on) return post === 0 ? { key: 'fg:gate', room: 'fieldgate', kind: 'post', pose: 'sentry', doing: 'on the flight line gate', armed: true } : { key: 'fg:line', route: 'flightline', pose: 'walk', doing: 'walking the flight line', armed: true, loop: true };
        const m = meal(); if (m) return atMeal(m);
        if (isNight(h)) return { ...asleep(), doing: 'off: asleep between his turns on guard' };
        return { key: 'off', room: PL.sleep.airguard, kind: 'mess', pose: 'sit', doing: 'off: between his turns on guard' };
      }
      case 'aircook': {
        if (h < 4.6 || h >= 20.2) return asleep();
        return { key: 'cooking', room: 'airkitchen', kind: 'range', pose: 'work', rounds: true, doing: meal() ? 'serving' : 'cooking for the flight line' };
      }
      case 'towerhand': {
        /* (the cab 7.25) The tower's assistant, one to each of the day's two watches, at the console's third
           position: he keeps the flight progress strips and the log, and has the crash line. By night the one
           controller has the cab to himself. His watch, his sleep and his meals are his watch's controllers'. */
        const early = q.index === 0, watch = early ? [6, 14.25] : [14, 22.25];
        if (h >= watch[0] && h < watch[1]) return towerWatch(PL, q, 'assistant', 'tower:hand:' + q.index, 'the tower assistant: the strips, the log and the crash line');
        if (early ? h >= 21.5 || h < 5.2 : h >= 23 || h < 7.5) return asleep();
        if ((early ? [[5.3, 5.9], [14.4, 15], [18.6, 19.2]] : [[7.7, 8.3], [12.8, 13.6], [22.4, 22.9]]).some((s) => inSpan(h, s))) return atMeal('his meal');
        return { key: 'off', room: PL.sleep.towerhand, kind: 'mess', pose: 'sit', doing: 'off watch' };
      }
      case 'metman': {
        if (isNight(h)) return asleep();
        const m = meal(); if (m) return atMeal(m);
        return { key: 'met', room: 'approach', kind: 'desk', pose: 'sit', doing: 'the met man: plotting the day\'s wind and cloud' };
      }
    }
    return null;
  };
  const towerPos = (PL     , pos        ) => PL.stations.find((s     ) => s.kind === 'towerpos' && s.pos === pos) || null;
  /* (the cab 7.25) A man's watch at a position of the cab. The position is another man's until he has left it: the
     relief climbs the stair and stands behind him for the hand-over, and steps up when the position is free (his
     want's key changes with it, so that he is sent again: places.js placeThink). */
  function towerWatch(PL     , q     , pos        , key        , doing        ) {
    const st = towerPos(PL, pos), behind = PL.stations.find((s     ) => s.kind === 'towerrelief' && s.pos === pos);
    if (st && st.busy && st.busy !== q.pid && behind) return { key: key + ':relief', room: 'towerstair', kind: 'towerrelief', pose: 'stand', station: behind, doing: 'taking over the watch: ' + doing, work: false };
    return { key, room: 'towerstair', kind: 'towerpos', pose: 'stand', station: st, doing, work: false };
  }
  function standWork(p     , q     , doing        ) {
    const k = hash(q.pid + ':' + p.id + ':' + Math.floor(p.base.since / 60)) % 2;
    const at = p.base.kind === 'jet' ? round(p, k ? -2.5 : 3.5, k ? -3.4 : 2.4) : round(p, k ? -3 : 3, 2.8);
    return { key: 'stand:' + p.id + ':' + k, at, face: at.face, pose: k ? 'kneel' : 'work', plain: true, doing };
  }
  /* A crew chief's part in his aircraft's going and coming: beside her as she is crewed and started, at her wheel for
     the chocks when she is cleared, out in front to see her go; out in front again to bring her in, chocks, and then
     round her while she is turned round. Null when she needs nothing of him. */
  function chiefWant(sim     , AIR     , q     , mine       , h        ) {
    const F = sim.place.field;
    for (const p of mine) {
      const B = p.base, jet = B.kind === 'jet';
      const front = jet ? { x: standX(B.standK) - 9, y: AB.apron.standY - 17, face: SO } : { x: p.x - 14, y: p.y + 9, face: Math.atan2(-9, 14) };
      if (B.phase === 'crew' || B.phase === 'start') return { key: 'chief:' + p.id + ':see', at: jet ? round(p, 1, 4.5) : round(p, 3, 5), pose: 'stand', plain: true, doing: 'seeing ' + p.callsign + '\'s crew in' };
      if (B.phase === 'waittaxi' && !B.chocksOut) return { key: 'chief:' + p.id + ':chock', at: round(p, -1.2, 2.6), pose: 'kneel', plain: true, doing: 'pulling ' + p.callsign + '\'s chocks' };
      if (B.phase === 'waittaxi' || B.phase === 'waitlift' || (B.phase === 'taxiout' || B.phase === 'lifting') && sim.time - B.since < 14) return { key: 'chief:' + p.id + ':wave', at: front, face: front.face, pose: 'stand', plain: true, doing: 'waving ' + p.callsign + ' out' };
      if (jet && B.phase === 'taxiin' || !jet && B.phase === 'padin' && B.toPad !== 'MED') { const st = jet ? F.stands[B.taxiTo.stand] : F.pads[B.padK]; const at = jet ? { x: st.x - 9, y: st.y - 17, face: SO } : { x: st.x - 14, y: st.y + 9, face: Math.atan2(-9, 14) }; return { key: 'chief:' + p.id + ':in', at, face: at.face, pose: 'stand', plain: true, doing: 'out to bring ' + p.callsign + ' in' }; }
      if (B.phase === 'shutdown' || B.phase === 'padded' && B.toPad !== 'MED') return { key: 'chief:' + p.id + ':chockin', at: round(p, -1.2, 2.6), pose: 'kneel', plain: true, doing: 'chocking ' + p.callsign };
      if (B.phase === 'turn' && !B.checked) return { key: 'chief:' + p.id + ':check', at: round(p, jet ? 2.5 : 3, jet ? 2.4 : 2.8), pose: 'work', plain: true, doing: 'going over ' + p.callsign + ' after her flight' };
      if (B.phase === 'turn') return standWork(p, q, 'turning ' + p.callsign + ' round');
    }
    return null;
  }
  /* A refueller on a job: to his cab, to the hose, back to his cab. */
  function fuelWant(sim     , AIR     , q     , A     ) {
    const b = A.bowser, p = b.job;
    if (b.state === 'toCab' || b.state === 'toCab2') { const d = sim.placeDoor(b.v, 'driver'); return { key: 'fuel:cab:' + b.state + ':' + Math.round(b.v.x) + ':' + Math.round(b.v.y), at: d, face: d.face, pose: 'stand', plain: true, doing: b.state === 'toCab' ? 'to his bowser: ' + (p ? p.callsign + ' wants fuel' : 'back to the fuel') : 'back to his cab' }; }
    if (b.state === 'pump' && p) { const hp = hosePoint(p); return { key: 'fuel:pump:' + p.id + ':' + p.base.since, at: hp, face: hp.face, pose: 'work', plain: true, doing: 'refuelling ' + p.callsign }; }
    if (b.state === 'refill') { const F = sim.place.field.fuel; return { key: 'fuel:refill', at: { x: F.x, y: F.y - 2.5 }, face: N, pose: 'work', plain: true, doing: 'filling his bowser from the tanks' }; }
    return null;
  }
  /* (Loading the line 7.220) the armourers loading by hand. (Armed by hand 7.254) On: the place leaves a man's feet to his
     carry (its own 'carry' state), and the carry was never pinned once it was the team's (grasp.ts); what failed it was its
     weight, an 85 kg Sidewinder for two men, 43 kg each, past their best (The struggle 7.236: they could not get it up). A
     missile put up by hand is a three-man lift (EST: the services' load crews of three), so the pair take the hands by her
     that it wants (armHands). Off: the 45 s at the wing, as before.
     (On her rails 7.269) Each round goes to her own rail, where her drawing hangs it (flight.ts GEAR rails), and is on her
     from then: her base record's `rails` says which have one (her drawing shows those: battle-air.ts). `ahead`: how far
     ahead of its rail along her a round is laid out (m; the 4.4 m of 7.254). `reach`: the highest a man puts a load up by
     hand, his grip reach over his head as a share of his stature (EST, from anthropometric tables: overhead fingertip
     reach about 1.33 of stature, the grip a hand's length lower). A rail above the shortest of the hands' reach (the
     Su-27's tips, 2.25 m) is the lift truck's, the old 45 s. */
  const LOADS = (S       ).armLoadModel = { on: true, near: 60, ahead: 4.4, reach: 1.24 };
  /* (Armed by hand 7.254) the hands by her besides the pair, for a load too heavy for two: the other armourers when they
     have nothing on, and her crew chief, any within `near` metres of her who is free (not the player's, nothing in his hands,
     no carry of his own) */
  function armHands(sim     , AIR     , T     , p     )        {
    const out        = [];
    const free = (q     ) => {
      const u = q && sim.unitById ? sim.unitById(q.unit) : null;
      return !!(u && u.alive && !u.possessed && !u.carry && !u.teamJob && !u.haul && !u.hands && !u.pairJob && q.state !== 'carry' && Math.hypot(u.x - p.x, u.y - p.y) < LOADS.near);
    };
    for (const T2 of AIR.armTeams || []) if (T2 !== T && T2.state === 'idle') for (const q of T2.men) if (free(q)) out.push(q);
    const c = p.base.chief;
    if (c && free(c)) out.push(c);
    return out;
  }
  /* (Loading the line 7.220) the battle's pair jobs (handle.ts) */
  /* (Make way 7.227) the two men's carry is a team of two now (grasp.ts): its jobs are the teams' */
  const HBJ = (sim     ) => (S.graspModel && S.graspModel.jobsOf ? S.graspModel.jobsOf(sim) : S.handleModel && S.handleModel.jobsOf ? S.handleModel.jobsOf(sim) : []);
  function armWant(sim     , AIR     , q     , A     ) {
    const T = A.team, p = T.job; if (!p || T.state === 'idle') return null;
    /* (Loading the line 7.220) carrying a missile with his mate: where he is (the carry moves him: handle.ts pairCarryTo) */
    const uq = sim.unitById ? sim.unitById(q.unit) : null;
    if (uq && (uq.pairJob || uq.teamJob)) return { key: 'arm:' + p.id + ':' + p.base.since, at: { x: uq.x, y: uq.y, face: uq.angle || 0 }, face: uq.angle || 0, pose: 'stand', plain: true, doing: 'carrying a missile to ' + p.callsign };
    const side = T.men.indexOf(q) ? -1 : 1, at = round(p, -1.4, side * (p.span / 2 - 1.2));
    return { key: 'arm:' + p.id + ':' + p.base.since, at, face: at.face, pose: 'kneel', plain: true, doing: 'arming ' + p.callsign };
  }

  /* ---- the men's part of the flying, four times a second ---- */

  const there = (q     , key        ) => q.state === 'there' && q.wantKey === key;
  const prod = (q     ) => { q.nextThink = 0; };
  function peopleStep(sim     , AIR     ) {
    if (AIR.crewless) return;
    const PL = sim.place;
    /* crews: round her, into her; out of her when she is shut down */
    for (const p of AIR.craft) {
      const B = p.base;
      for (const q of B.crew) {
        const A = q.air; if (!A || A.duty !== 'fly' || A.craft !== p) continue;
        const u = sim.unitById(q.unit);
        if (A.step === 'out') {
          const pts = crewPoints(p, B.crew.indexOf(q)), k = A.scramble ? pts.length - 1 : Math.min(A.k, pts.length - 1);
          if (B.phase !== 'crew') { q.air = null; prod(q); continue; }               /* the sortie went without him, or was scrubbed */
          if (!there(q, 'fly:' + p.id + ':' + B.sortie + ':' + k)) continue;
          if (sim.time - (q.arrived || 0) < (A.scramble ? 1.5 : k === pts.length - 1 ? 3 : 4.5)) continue;
          if (k < pts.length - 1) { A.k = k + 1; prod(q); } else board(sim, AIR, p, q);
        } else if (A.step === 'aboard') {
          if (u) { u.x = clamp(p.x, 1, sim.map.w - 1); u.y = clamp(p.y, 1, sim.map.h - 1); }
          const down = B.kind === 'jet' ? B.phase === 'shutdown' && sim.time - B.since > 9 : B.phase === 'shutdown' && p.state === 'PARKED';
          if (down) alight(sim, AIR, p, q);
          /* (7.24) stopped in the cable with no brakes: he gets out when the crash crew is beside her, and is theirs
             to bring home (crashWant) */
          else if (B.phase === 'stuck' && !B.practice && AIR.crash && AIR.crash.p === p && AIR.crash.state === 'attend' && sim.time - AIR.crash.since > 14) {
            alight(sim, AIR, p, q); q.air = { duty: 'crash', role: 'pilot', craft: p }; AIR.crash.pilot = q; p.empty = true; prod(q);
          }
        } else if (A.step === 'debrief') {
          if (sim.place.clock >= A.until) { q.air = null; prod(q); }
        }
      }
      /* the chief: the chocks out when she is cleared to taxi and he has had his six seconds at the wheel; his look
         over her after she is back */
      const c = B.chief;
      if (c) {
        if (B.phase === 'waittaxi' && !B.chocksOut && there(c, 'chief:' + p.id + ':chock') && sim.time - (c.arrived || 0) >= AIRM.chocks) { B.chocksOut = true; prod(c); }
        if (B.phase === 'turn' && !B.checked && there(c, 'chief:' + p.id + ':check') && sim.time - (c.arrived || 0) >= 40) { B.checked = true; prod(c); }
      }
    }
    bowserStep(sim, AIR);
    armStep(sim, AIR);
    drillStep(sim, AIR);
    fodStep(sim, AIR);
    casevacStep(sim, AIR);
    runStep(sim, AIR);
    crashStep(sim, AIR);
    tugStep(sim, AIR);
    /* the fire section stands by its tender while a jet is coming in */
    const coming = AIR.jets.find((p     ) => ['final', 'goaround', 'rollout'].includes(p.base.phase) || p.base.phase === 'inbound' && p.base.fault);
    const was = AIR.standby;
    AIR.standby = coming ? coming.callsign + (coming.base.fault ? ' has a fault' : ' is landing') : null;
    if (!!was !== !!AIR.standby) for (const q of AIR.men.firecrew || []) if (q) prod(q);
  }
  /* The dawn walk: before the first engine of the day every hand of the line walks the apron abreast, eyes down, for
     whatever the night left on it that an engine could swallow (a bolt, a stone, a strip of locking wire). Each man has
     his lane across the apron's width; he walks it from end to end and is done. A crew chief whose aircraft is wanted
     leaves the line for her. */
  const FOD = { lanes: [454, 466, 478, 490, 556, 566, 586, 596], x0: 978, x1: 1302, from: 5.25, till: 6.5 };
  function fodStep(sim     , AIR     ) {
    const h = sim.placeHour(), day = Math.floor(sim.place.clock / 24);
    if (AIR.fodDay !== day && h >= FOD.from && h < FOD.till) {
      AIR.fodDay = day; let n = 0;
      for (const q of AIR.men.groundcrew || []) { const u = q && sim.unitById(q.unit); if (!u || !u.alive || u.possessed || q.air) continue; q.air = { duty: 'fod', lane: n % FOD.lanes.length, step: 0 }; n++; prod(q); }
      if (n) event(sim, AIR, 'fod', 'The line walks the apron abreast for anything an engine could swallow: ' + n + ' men.');
    }
    for (const q of AIR.men.groundcrew || []) {
      const A = q && q.air; if (!A || A.duty !== 'fod') continue;
      if (there(q, 'fod:' + A.lane + ':' + A.step)) { if (A.step === 0) { A.step = 1; prod(q); } else { q.air = null; prod(q); } }
    }
  }
  /* Which aircraft a bowser goes to next: the one whose flight is next on the programme (or already late), and among
     those with nothing due in three hours the one that has waited longest. (Taken in the order of the list, a jet
     always came before a helicopter: with the fighters cycling all day the lift helicopter stood four hours without
     fuel, and the reaction force's drill found her dry.) */
  function fuelNext(sim     , AIR     ) {
    const h = sim.placeHour();
    const due = (p     ) => { let t = Infinity; for (const s of AIR.sorties) if (s.state === 'due' && s.flight === p.base.flight && s.at - h < 3 && s.at < t) t = s.at; return t; };
    const list = AIR.craft.filter((p     ) => p.base.phase === 'turn' && !p.base.fuelled && !p.base.fuelBy).map((p     ) => ({ p, t: due(p) }));
    list.sort((a     , c     ) => (a.t === c.t ? 0 : a.t - c.t) || a.p.base.since - c.p.base.since);
    return list.length ? list[0].p : null;
  }
  /* The bowsers: each with its man. A job is an aircraft being turned round that has not been fuelled. */
  function bowserStep(sim     , AIR     ) {
    for (const b of AIR.bowsers) {
      const q = b.q; if (!q) continue;
      const u = sim.unitById(q.unit), v = b.v, h = sim.placeHour();
      const start = (state        ) => { b.state = state; b.since = sim.time; prod(q); };
      switch (b.state) {
        case 'idle': {
          if (u && u.possessed) break;
          const job = fuelNext(sim, AIR);
          if (!job) break;
          /* by night he is fetched from his bed only for one that flies again before morning (or is already late) */
          if (isNight(h) && !AIR.sorties.some((s     ) => s.state === 'due' && s.flight === job.base.flight && s.at - h < 3)) break;
          b.job = job; job.base.fuelBy = b; q.air = { duty: 'fuel', bowser: b }; start('toCab');
          break;
        }
        case 'toCab': case 'toCab2': {
          if (!q.wantKey || !q.wantKey.startsWith('fuel:cab:') || q.state !== 'there') break;
          if (!sim.placeMount(u, v, true)) break;
          q.state = 'aboard';
          if (b.state === 'toCab' && b.job) { driveTo(sim, v, servicePoint(sim, b.job)); start('drive'); }
          else { const next = b.load > 1500 ? fuelNext(sim, AIR) : null;
            if (next) { b.job = next; next.base.fuelBy = b; driveTo(sim, v, servicePoint(sim, next)); start('drive'); }
            else { driveTo(sim, v, v.placeSlot); start('home'); } }
          break;
        }
        case 'drive': case 'home': {
          const stuck = sim.time - b.since > 25 && !v.homeLine && (!v.path || !v.path.length) && !arrived(v, 7) && !(b.state === 'home' && parked(sim, v, 4));
          if (stuck) { driveTo(sim, v, v.driveTo); b.since = sim.time; break; }
          if (!arrived(v, b.state === 'home' ? 3.5 : 5) && v.path && v.path.length) break;
          if (!(b.state === 'home' ? parked(sim, v, 9) : arrived(v, 9))) break;
          v.path = [];
          if (b.state === 'drive') { sim.placeDismount(u, v); q.state = 'new'; q.wantKey = ''; start('pump'); }
          else if (b.load < BOWSER.load * .5) { sim.placeDismount(u, v); q.state = 'new'; q.wantKey = ''; start('refill'); }
          else { sim.placeDismount(u, v); q.state = 'new'; q.wantKey = ''; q.air = null; b.job = null; start('idle'); }
          break;
        }
        case 'pump': {
          const p = b.job, B = p && p.base;
          if (!p || B.phase !== 'turn') { if (B) B.fuelBy = null; b.job = null; start('toCab2'); break; }
          if (!there(q, 'fuel:pump:' + p.id + ':' + B.since)) break;
          const cap = TANK[p.model || p.kind] || 3000, dKg = Math.min(BOWSER.flow * .25, (1 - B.fuel) * cap, b.load);
          B.fuel = Math.min(1, B.fuel + dKg / cap); b.load -= dKg; AIR.stats.fuelKg = (AIR.stats.fuelKg || 0) + dKg;
          if (B.fuel >= .999 || b.load <= 0) { B.fuelled = B.fuel >= .999; B.fuelBy = null; b.job = null; start('toCab2'); }
          break;
        }
        case 'refill': {
          if (!there(q, 'fuel:refill')) break;
          if (sim.time - (q.arrived || 0) < BOWSER.refill) break;
          const take = Math.min(BOWSER.load - b.load, AIR.stock.fuel); b.load += take; AIR.stock.fuel -= take;
          q.air = null; b.job = null; start('idle');
          break;
        }
      }
    }
  }
  /* The armourers, in pairs: a jet being turned round is armed again from the dump's stock, a load a jet. */
  function armStep(sim     , AIR     ) {
    for (const T of AIR.armTeams || []) {
      if (T.men.length < 2) continue;
      if (T.state === 'idle') {
        const h = sim.placeHour();
        const job = AIR.jets.filter((p     ) => p.base.phase === 'turn' && !p.base.armedDone && !p.base.armBy).sort((a     , c     ) => a.base.since - c.base.since)[0];
        if (!job || AIR.stock.airmun <= 0) continue;
        if (isNight(h) && !AIR.sorties.some((s     ) => s.state === 'due' && s.flight === job.base.flight && s.at - h < 3)) continue;
        if (T.men.some((q     ) => { const u = sim.unitById(q.unit); return !u || u.possessed; })) continue;
        T.job = job; job.base.armBy = T; T.state = 'work'; T.since = sim.time;
        for (const q of T.men) { q.air = { duty: 'arm', team: T }; prod(q); }
      } else {
        const p = T.job, B = p.base, key = 'arm:' + p.id + ':' + B.since;
        if (B.phase !== 'turn') { B.armBy = null; T.job = null; T.state = 'idle'; for (const q of T.men) { q.air = null; prod(q); } continue; }
        /* (Loading the line 7.220) while the pair carries a missile their feet are the carry's (the place's own 'carry', as the
           two-man casualty carry's are); when it is over, back to what the place has them do (under her wing again) */
        if (T.carry) {
          if (HBJ(sim).indexOf(T.carry) >= 0) continue;
          const J = T.carry;
          T.carry = null;
          for (const q of T.men) if (q.state === 'carry') { q.state = 'new'; prod(q); }
          /* (Armed by hand 7.254) the hands lent back to what they were doing */
          for (const q of T.lent || []) { if (q.air && q.air.lent) q.air = null; if (q.state === 'carry') q.state = 'new'; prod(q); }
          T.lent = null;
          /* a carry given up (they could not get it up, or could not get it there): the rest by the lift truck, the old 45 s,
             not the same lift tried again at once (it was, four times in a tenth of a second) */
          if (J.why && T.rails && T.loaded < T.rails.length) { T.manual = true; T.both = sim.time; }
          continue;
        }
        if (!T.men.every((q     ) => there(q, key))) { T.both = null; continue; }
        if (T.both == null) T.both = sim.time;
        /* (Loading the line 7.220) the load carried and put on by hand: two Sidewinders brought out beside her on the
           trolley, each carried by the pair to the rail under a wing (1.35 m up) and put on it, one after the other. Where
           the things are off (or a carry cannot start), the old 45 s. */
        const ua = sim.unitById ? sim.unitById(T.men[0].unit) : null, ub = sim.unitById ? sim.unitById(T.men[1].unit) : null;
        const TH = S.thingsModel;
        if (LOADS.on && TH && TH.on && sim.pairCarryTo && sim.thingAdd && ua && ub && !T.manual) {
          if (!T.loads) {
            const K = root.CinderFlight.GEAR[p.model], g0 = sim.heightAt ? sim.heightAt(p.x, p.y) : 0;
            /* (Armed by hand 7.254) each laid on the apron ahead of its own rail, pointing along her: the carry to it a straight
               walk aft, lengthwise, with nothing to turn about and its twin on her other side. (Laid 0.8 m apart along her nose
               outside her wingtip, two 3 m missiles lay one upon the other and the crew heaved at the one pinned under its twin;
               side by side, the crew turning one end-on to its way swung a man across the other, and his hold was torn.)
               (On her rails 7.269) her own rails that are empty, where her drawing hangs a round (flight.ts GEAR rails: forward,
               left, up from her datum, which stands K.h over the ground); until now two points 0.6 of her half-span out and
               1.35 m up, under the F-16's wing a metre inboard of her tip rails, where the round put up was taken away */
            const empty = (K && K.rails || []).map((r          , i        ) => ({ r, i })).filter((q     ) => !(B.rails && B.rails[q.i]));
            T.rails = empty.map((q     ) => { const w = round(p, q.r[0], q.r[1]); return { i: q.i, x: w.x, y: w.y, z: g0 + K.h + q.r[2], up: K.h + q.r[2] }; });
            T.loads = empty.map((q     ) => { const w = round(p, q.r[0] + LOADS.ahead, q.r[1]); return sim.thingAdd('aim9', { x: w.x, y: w.y, yaw: p.angle }); }).filter(Boolean);
            T.loaded = 0;
            /* a type with no rail for a Sidewinder (the Su-25) is armed as before, by the lift truck */
            if (!T.rails.length) { T.manual = true; continue; }
          }
          const t = T.loads.find((x     ) => sim.things.indexOf(x) >= 0);
          if (t && T.loaded < T.rails.length) {
            const rail = T.rails[T.loaded];
            /* (Armed by hand 7.254) as many of the hands by her as it wants: the planner takes the fewest who each bear no more
               than they carry without straining (grasp.ts carryPlan), the pair first among equals */
            const lend = armHands(sim, AIR, T, p), men = [ua, ub].concat(lend.map((q     ) => sim.unitById(q.unit))).filter(Boolean);
            /* (On her rails 7.269) a rail over the head of the shortest of them, past his grip reach, is the lift truck's */
            const reach = Math.min(...men.map((u     ) => { const b = sim.bodyOf ? sim.bodyOf(u) : null; return LOADS.reach * (b && b.stature ? b.stature : 1.75); }));
            if (rail.up > reach) { T.manual = true; T.both = sim.time; continue; }
            const pl = S.carryPlan ? S.carryPlan(sim, t, men) : null;
            /* (On her rails 7.269) put up, the round is on her rail: taken off the apron's things into her own record, which her
               drawing shows (a carried thing that ends on something is part of it from then, as a stowed load is) */
            T.carry = pl && pl.n >= 2 && sim.teamCarryTo ? sim.teamCarryTo(men, t, { x: rail.x, y: rail.y, z: rail.z, within: 0.3, why: 'to ' + p.callsign,
              then: (sm     , th     ) => { if (sm.things.indexOf(th) >= 0) sm.thingRemove(th); T.loaded++; railOn(p, rail.i); } }, pl) : null;
            if (!T.carry) T.manual = true;
            else {
              const on = new Set(T.carry.men.map((m     ) => m.u));
              for (const q of T.men) if (on.has(sim.unitById(q.unit))) q.state = 'carry';
              T.lent = lend.filter((q     ) => on.has(sim.unitById(q.unit)));
              for (const q of T.lent) { q.state = 'carry'; if (!q.air) q.air = { duty: 'arm', team: T, lent: true }; }
              /* out of the place's routine and into the carry: on his feet, not drawn kneeling at the station he left (the place does
                 the same for a man it lets go of: places.ts held) */
              for (const u of on) { const uu      = u; if (uu.routine) { uu.routine.pose = 'walk'; uu.routine.station = null; uu.routine.at = null; uu.routine.z = 0; } }
            }
            continue;
          }
          if (t) continue;
        } else if (sim.time - T.both < 45) continue;
        B.armedDone = true; B.armBy = null; AIR.stock.airmun -= 1; T.job = null; T.state = 'idle'; T.both = null;
        /* (On her rails 7.269) what the lift truck put up is on her rails as well */
        const KR = root.CinderFlight.GEAR[p.model];
        for (let i = 0; i < (KR && KR.rails ? KR.rails.length : 0); i++) railOn(p, i);
        /* (Armed by hand 7.254) what the lift truck put up is not left lying beside her */
        for (const x of T.loads || []) if (sim.things && sim.things.indexOf(x) >= 0 && sim.thingRemove) sim.thingRemove(x);
        T.loads = null; T.rails = null; T.carry = null; T.manual = false;
        for (const q of T.men) { q.air = null; prod(q); }
      }
    }
  }
  /* Is she turned round? Fuelled by a bowser, armed by the armourers (a jet), looked over by her chief. */
  P.airbaseTurned = function (           p     ) {
    const AIR = this.airbase, B = p.base;
    if (AIR.crewless) return ((this.placeHour() - B.turnAt) % 24 + 24) % 24 >= AIRM.turnround;
    /* (7.24) and one drawn in with her hydraulics gone is in the fitters' hands until they are mended */
    if (B.mendUntil != null) { if (this.place.clock < B.mendUntil) return false; B.mendUntil = null; }
    return !!B.fuelled && (B.kind !== 'jet' || !!B.armedDone) && !!B.checked;
  };
  /* The crews of a sortie are called out. */
  P.airbaseCrewCall = function (           p     , s     ) {
    const AIR = this.airbase, B = p.base;
    B.chocksOut = false; B.aboard = 0;
    if (AIR.crewless) return;
    for (const q of B.crew) { const u = this.unitById(q.unit); if (!u || !u.alive && !u.mounted) continue; q.air = { duty: 'fly', craft: p, step: 'out', k: 0, scramble: !!s.scramble }; prod(q); }
  };
  /* ==== THE REACTION FORCE'S DRILL ================================================================================== */

  /* Once a day the headquarters' reaction force (the guard's relief that is neither on nor next on, and whoever is
     waiting to be posted) practises going out by air. Every step of it is the battle's own: the men climb over a
     lorry's tailboard into its seats (embark.js takeSeat), a driver of the base takes its wheel and drives it out of
     the east gate to the pads by the roads, they get down and kneel in a chalk clear of the disc, double in under it
     when the rotor is at speed and take the cabin's seats (rotors.ts rotorBoard), are flown once round the field,
     are put out door by door (rotorUnloadStep), and go home the way they came. */
  const DRILL = {
    way: [[700, 640], [540, 820], [640, 1130], [1240, 1190], [1480, 960], [1380, 780], [980, 750], [880, 640]], h: 32,
    stop: { x: 856, y: 548 }, lead: .75, late: 1.5, wait: 150, least: 3,
  };
  const guardOnSoon = (q     , h        ) => { const r = q.index % 3, k = Math.floor(h / 2); return (k + r) % 3 === 0 || (k + 1 + r) % 3 === 0; };
  function chalkPoint(pad     , i        ) { return { x: pad.x + 13.5 + (i % 2) * 1.3, y: pad.y + 12 + Math.floor(i / 2) * 1.3, face: Math.atan2(-12, -13.5) }; }
  function drillWant(sim     , AIR     , q     , A     ) {
    const D = AIR.drill; if (!D) return null;
    const v = D.v, c = Math.cos(v.angle || 0), s = Math.sin(v.angle || 0);
    if (A.role === 'driver') {
      if (D.state !== 'muster') { const d = sim.placeDoor(v, 'driver'); return { key: 'drill:bycab:' + Math.round(v.x) + ':' + Math.round(v.y), at: d, face: d.face, pose: 'stand', plain: true, doing: 'by his cab' }; }
      const d = sim.placeDoor(v, 'driver');
      return { key: 'drill:cab', at: d, face: d.face, pose: 'stand', plain: true, doing: 'to his lorry: the reaction force is for the pads' };
    }
    const i = D.men.indexOf(q); if (i < 0) return null;
    if (D.state === 'muster' || D.state === 'remount') {
      const d = sim.placeDoor(v, 'tail'), back = .9 * Math.floor(i / 2), side = (i % 2 ? .55 : -.55);
      return { key: 'drill:tail:' + D.state + ':' + Math.round(v.x) + ':' + Math.round(v.y), at: { x: d.x - c * back + s * side, y: d.y - s * back - c * side }, face: v.angle || 0, pose: 'stand', plain: true, armed: true,
        doing: D.state === 'muster' ? 'falling in on the lorry: the reaction force\'s drill' : 'back onto the lorry' };
    }
    const pad = sim.place.field.pads[D.heli.base.padK];
    if (D.state === 'chalk' || D.state === 'flight') { const at = chalkPoint(pad, i); return { key: 'drill:chalk', at, face: at.face, pose: 'kneel', plain: true, armed: true, doing: 'in the chalk by pad ' + (pad.i + 1) + ', clear of the disc, waiting for the word' }; }
    if (D.state === 'emplane') { const d = round(D.heli, 1.4, -3 - .7 * (i % 3)); return { key: 'drill:door', at: d, face: d.face, pose: 'stand', plain: true, armed: true, run: true, doing: 'doubling in under the disc' }; }
    return null;
  }
  function drillStep(sim     , AIR     ) {
    const PL = sim.place, hour = sim.placeHour();
    let D = AIR.drill;
    if (!D) {
      const s = AIR.sorties.find((q     ) => q.drill && (q.state === 'due' || q.state === 'forming') && hour >= q.at - DRILL.lead);
      if (!s) return;
      const heli = membersOf(AIR, s)[0];
      const driver = (AIR.men.driver || []).find((q     ) => { const u = q && sim.unitById(q.unit); return u && u.alive && !u.possessed && !q.air && sim.vehicles.some((x     ) => x.id === 'lorry-' + q.index && x.hp > 0); });
      const lorry = driver && sim.vehicles.find((x     ) => x.id === 'lorry-' + driver.index);
      const seats = Math.min(heli ? heli.type.seats || 11 : 0, lorry ? sim.vehicleClass(lorry).seats || 12 : 0);
      const men = PL.people.filter((q     ) => { const u = sim.unitById(q.unit); return u && u.alive && !u.possessed && !q.air && (q.kind === 'replacement' || q.kind === 'hqguard' && !guardOnSoon(q, hour)); }).slice(0, seats);
      /* Not yet: the helicopter is still being turned round, or there is no lorry or not men enough. The force waits
         for her an hour and a half past its time; then, or once she has started without them, the drill is off for
         the day and she flies an ordinary lift. (Called off at the first look, as it was, a bowser a minute late cost
         the day its drill.) */
      const phase = heli ? heli.base.phase : '', ready = phase === 'cold' || phase === 'crew';
      if (!ready || !lorry || men.length < DRILL.least) {
        if (!heli || hour >= s.at + DRILL.late || s.state === 'forming' && !ready) {
          s.drill = false; s.what = 'a lift forward';
          event(sim, AIR, 'drill', 'The drill of the reaction force is off for today: ' + (!ready ? 'its helicopter was not turned round in time.' : !lorry ? 'no lorry and driver were free.' : 'there were not the men for it.'));
        }
        return;
      }
      D = AIR.drill = { s, heli, v: lorry, driver, men, state: 'muster', since: sim.time };
      driver.air = { duty: 'drill', role: 'driver' }; prod(driver);
      for (const q of men) { q.air = { duty: 'drill', role: 'troop' }; prod(q); }
      heli.base.loading = true;
      event(sim, AIR, 'drill', 'The reaction force falls in on a lorry for the pads: ' + men.length + ' men and their driver.', lorry);
    }
    const v = D.v, h = D.heli, B = h.base;
    const unitOf = (q     ) => sim.unitById(q.unit);
    const go = (state        ) => { D.state = state; D.since = sim.time; for (const q of D.men) prod(q); };
    const drop = (q     ) => { q.air = null; prod(q); D.men = D.men.filter((m     ) => m !== q); };
    const mounted = (q     ) => { const u = unitOf(q); return !!u && u.mounted === v.id; };
    switch (D.state) {
      case 'muster': case 'remount': {
        if (D.state === 'muster' && !mounted(D.driver) && there(D.driver, 'drill:cab')) { if (sim.placeMount(unitOf(D.driver), v, true)) D.driver.state = 'aboard'; }
        for (const q of D.men) if (!mounted(q) && q.state === 'there' && q.wantKey && q.wantKey.startsWith('drill:tail:' + D.state)) { if (sim.placeMount(unitOf(q), v, false)) q.state = 'aboard'; }
        const late = sim.time - D.since > DRILL.wait;
        if (!mounted(D.driver) && !late) break;
        if (!D.men.every(mounted) && !late) break;
        for (const q of D.men.slice()) if (!mounted(q)) drop(q);
        if (!mounted(D.driver) || D.state === 'muster' && D.men.length < DRILL.least) { drillEnd(sim, AIR, 'the drill is stood down'); break; }
        if (D.state === 'muster') driveTo(sim, v, DRILL.stop); else driveHome(sim, v);
        go(D.state === 'muster' ? 'drive' : 'home');
        break;
      }
      case 'drive': case 'home': {
        if (sim.time - D.since > 30 && !v.homeLine && (!v.path || !v.path.length) && !arrived(v, 8) && !(D.state === 'home' && parked(sim, v, 4))) { driveTo(sim, v, v.driveTo); D.since = sim.time; break; }
        if (!(D.state === 'home' ? parked(sim, v, 4) : arrived(v, 6))) break;
        v.path = [];
        const c = Math.cos(v.angle || 0), s = Math.sin(v.angle || 0), d = sim.placeDoor(v, 'tail');
        D.men.forEach((q     , i        ) => { const u = unitOf(q); if (sim.placeDismount(u, v, { x: d.x - c * .8 * Math.floor(i / 2) + s * (i % 2 ? .6 : -.6), y: d.y - s * .8 * Math.floor(i / 2) - c * (i % 2 ? .6 : -.6) })) { q.state = 'new'; q.wantKey = ''; } });
        if (D.state === 'home') { drillEnd(sim, AIR, null); break; }
        event(sim, AIR, 'drill', 'The reaction force gets down by the pads and kneels in its chalk.', v);
        go('chalk');
        break;
      }
      case 'chalk': {
        const ready = B.phase === 'waitlift' && h.state === 'LANDED';
        if (!ready) { if (sim.time - D.since > 600) { B.loading = false; go('remount'); } break; }
        if (D.ready == null) D.ready = sim.time;
        if (!D.men.every((q     ) => there(q, 'drill:chalk')) && sim.time - D.ready < 60) break;
        event(sim, AIR, 'drill', 'The chalk doubles in under ' + h.callsign + '\'s disc.', h);
        go('emplane');
        break;
      }
      case 'emplane': {
        for (const q of D.men) if (q.state === 'there' && q.wantKey === 'drill:door') { const u = unitOf(q); if (sim.rotorBoard(h, u)) { q.state = 'aboard'; if (q.station && q.station.busy === q.pid) q.station.busy = null; q.station = null; } }
        const aboard = (q     ) => { const u = unitOf(q); return !!u && h.men.includes(u.id); };
        if (!D.men.every(aboard) && sim.time - D.since < 90) break;
        for (const q of D.men.slice()) if (!aboard(q)) drop(q);
        B.loading = false; D.flown = false;
        go('flight');
        break;
      }
      case 'flight': {
        if (B.phase === 'padin' && h.h > 8) D.flown = true;
        if (!D.flown || B.phase !== 'padded' && B.phase !== 'shutdown' && B.phase !== 'turn') break;
        /* out of her, door by door (the battle's own): each man is his own again as he reaches the ground */
        for (const q of D.men) { const u = unitOf(q); if (u && q.state === 'aboard' && u.alive && !u.mounted && !h.men.includes(u.id)) { q.state = 'new'; q.wantKey = ''; u.stanceOrder = 'stand'; u.posture = 'stand'; } }
        if (h.men.some((id        ) => D.men.some((q     ) => q.unit === id))) break;
        event(sim, AIR, 'drill', 'The reaction force is out of ' + h.callsign + ' and goes back to its lorry.', h);
        go('remount');
        break;
      }
    }
  }
  function drillEnd(sim     , AIR     , why               ) {
    const D = AIR.drill; if (!D) return;
    const u = sim.unitById(D.driver.unit);
    if (u && u.mounted === D.v.id) { sim.placeDismount(u, D.v); D.driver.state = 'new'; D.driver.wantKey = ''; }
    for (const q of D.men.concat([D.driver])) { q.air = null; prod(q); }
    D.heli.base.loading = false;
    event(sim, AIR, 'drill', why || 'The reaction force is back in the compound: the drill is over.', D.v);
    AIR.stats.drills = (AIR.stats.drills || 0) + (why ? 0 : 1);
    AIR.drill = null;
  }
  /* ==== A CASUALTY BY AIR =========================================================================================== */

  /* The casualty helicopter comes back, three times in four, with a man aboard: a battle soldier with the battle's own
     wound (addWound: his legs, and the shock and the bleeding that come with it; dressed forward by a medic's care,
     so a limb bleeds no more and a wound that can only be packed bleeds a fifth of what it did) and unable to walk. Two of the medical section are waiting clear of the pad when she lands; they go in
     under the disc, take him between them (medical.js's two-man carry: the man behind follows the man in front, the
     casualty rides between them, and they walk at a carry's pace) through the east gate to a bed on the ward, where
     he becomes one of the ward's patients. The helicopter does not leave the pad until he is off her. */
  const WOUNDS        = [['legs', .8, 'a shell splinter in the thigh'], ['legs', .7, 'a mine'], ['arms', .75, 'a rifle round through the arm'], ['abdomen', .55, 'a splinter in the belly'], ['chest', .5, 'a round through the chest']];
  function casualtyAboard(sim     , AIR     , h     , s     ) {
    const B = h.base; B.casualty = null;
    if (AIR.crewless || !sim.newInfantry || (hash(AIR.seed + ':cas:' + s.id) % 4) === 0) return false;
    const mine = sim.units.filter((v     ) => v.team === 0 && !v.editorRemoved && v.squad != null);
    if (!mine.length) return false;
    const u = sim.newInfantry(0, 'RIFLE', mine[mine.length - 1].squad, { x: clamp(h.x, 2, sim.map.w - 2), y: clamp(h.y, 2, sim.map.h - 2) });
    if (!u) return false;
    const per = sim.ensurePerson ? sim.ensurePerson(u) : null, W0 = WOUNDS[hash(AIR.seed + ':wound:' + s.id) % WOUNDS.length];
    u.manual = true; u.roe = 'hold'; u.routine = { pose: 'lie', unarmed: true, dress: 'ward', face: 0 };
    sim.addWound(u, W0[0], W0[1], W0[2]);
    /* (The tourniquet 7.362) dressed forward by the battle's own care (medical.ts treatedForward): a tourniquet on a
       limb, the wound packed anywhere else. The line this replaces set his bleeding to nought once, and medical.ts
       works his bleeding out afresh every step from his wounds, each of them undressed: so one casualty in ten or so,
       his artery open, bled out about a minute after he was put aboard. */
    if (sim.treatedForward) sim.treatedForward(u);
    if (!u.dead && !u.incapacitated) sim.incapacitate(u, false, 'a stretcher case');
    if (u.dead) return false;
    sim.putAboard(u, h); u.embarkedUnit = false;
    B.casualty = { unit: u.id, name: per ? per.name : 'the casualty', wound: W0[2], off: false };
    return true;
  }
  function bearWant(sim     , AIR     , q     , A     ) {
    const C = AIR.casevac; if (!C) return null;
    const i = C.bearers.indexOf(q), F = sim.place.field, M = F.medPad, half = AB.padSize / 2;
    /* (Wide ground 7.359) the stretcher party's two stations, found from the made ground when the field was laid */
    const st = sim.place.stations.filter((s     ) => s.kind === 'bearer')[i ? 1 : 0];
    if (C.state === 'wait') return { key: 'bear:wait', at: st ? { x: st.x, y: st.y } : { x: M.x - half - 6, y: M.y - 24 + (i ? 1.1 : -1.1) }, face: st ? st.face : Math.atan2(24, half + 6), pose: 'stand', plain: true, run: true, doing: 'to the casualty pad: ' + C.h.callsign + ' is bringing a man in' };
    if (C.state === 'door') { const d = round(C.h, 1.4, -3 - i * .9); return { key: 'bear:door', at: d, face: d.face, pose: 'stand', plain: true, run: true, doing: 'in under the disc for the casualty' }; }
    if (C.state === 'carry' && i === 0 && sim.time >= C.liftUntil) return { key: 'bear:bed', at: C.bedAt, pose: 'stand', plain: true, doing: 'carrying ' + C.name + ' to the ward' };
    if (C.state === 'carry' && i === 0) { const d = round(C.h, 1.4, -3); return { key: 'bear:door', at: d, face: d.face, pose: 'kneel', plain: true, doing: 'getting ' + C.name + ' up between them' }; }
    return null;
  }
  function casevacStep(sim     , AIR     ) {
    const PL = sim.place;
    let C = AIR.casevac;
    if (!C) {
      const h = AIR.helos.find((x     ) => x.base.casualty && !x.base.casualty.off && x.base.toPad === 'MED' && (x.base.phase === 'padin' || x.base.phase === 'padded'));
      if (!h) return;
      const fit = (q     ) => { const u = sim.unitById(q.unit); return u && u.alive && !u.possessed && !q.air; };
      const pool = PL.people.filter((q     ) => q.kind === 'staff' && q.cell === 'medical' && fit(q))
        .concat(PL.people.filter((q     ) => q.kind === 'hqguard' && fit(q) && !guardOnSoon(q, sim.placeHour())), PL.people.filter((q     ) => q.kind === 'replacement' && fit(q)));
      if (pool.length < 2) { if (h.base.phase === 'padded' && sim.time - h.base.since > 240) h.base.casualty.off = true; return; }
      /* a bed for him: the first free one on the ward */
      const bed = PL.stations.find((s     ) => s.room === 'ward' && s.kind === 'bed' && !s.busy) || null;
      const ward = PL.rooms.ward, bedAt = bed ? bed.approach || { x: bed.x + .85, y: bed.y } : { x: ward.cx, y: ward.cy };
      if (bed) bed.busy = 'cas:' + h.base.casualty.unit;
      C = AIR.casevac = { h, cas: h.base.casualty, name: h.base.casualty.name, bearers: pool.slice(0, 2), state: 'wait', since: sim.time, bed, bedAt, liftUntil: 0 };
      for (const q of C.bearers) { q.air = { duty: 'bear' }; prod(q); }
      event(sim, AIR, 'casevac', 'Two of the medical section run for the casualty pad: ' + h.callsign + ' has ' + C.name + ' aboard, ' + C.cas.wound + '.', h);
    }
    const h = C.h, B = h.base, lead = C.bearers[0], mate = C.bearers[1], uL = sim.unitById(lead.unit), uM = sim.unitById(mate.unit), cu = sim.unitById(C.cas.unit);
    const done = (text        ) => {
      for (const q of C.bearers) { q.air = null; if (q.state === 'carry') { q.state = 'new'; q.wantKey = ''; } prod(q); }
      if (uL && uL.dragging != null) sim.dropCasualty(uL, null);
      C.cas.off = true; event(sim, AIR, 'casevac', text, h); AIR.casevac = null;
    };
    /* (Wide ground 7.359) one who dies of his wound before he is off is counted, as one taken off is */
    if (cu && cu.dead) AIR.stats.lostAboard = (AIR.stats.lostAboard || 0) + 1;
    if (!uL || !uM || !cu || cu.dead) { done(C.name + ' did not live to reach the ward.'); return; }
    switch (C.state) {
      case 'wait': { if (B.phase === 'padded' && (h.state === 'LANDED' || h.state === 'UNLOADING')) { C.state = 'door'; C.since = sim.time; for (const q of C.bearers) prod(q); } break; }
      case 'door': {
        if (!(there(lead, 'bear:door') && (there(mate, 'bear:door') || sim.time - C.since > 40))) { if (sim.time - C.since > 180) done('The bearers could not get to ' + h.callsign + '.'); break; }
        /* off the aircraft and up between them */
        const d = round(h, 1.4, -2.6);
        sim.letOff(cu, h); cu.x = d.x; cu.y = d.y; cu.posture = 'prone'; cu.alive = false;
        uL.dragging = cu.id; cu.draggedBy = uL.id; uL.carryMethod = 'pair'; uL.carryPartner = uM.id; uM.carryingFor = uL.id; uL.dragTo = C.bedAt; uL.carryTrail = null;
        C.liftUntil = sim.time + 6; C.cas.off = true; C.state = 'carry'; C.since = sim.time;
        mate.state = 'carry'; uM.path = [];
        AIR.stats.casualties = (AIR.stats.casualties || 0) + 1;
        event(sim, AIR, 'casevac', C.name + ' is off ' + h.callsign + ' and between two bearers for the ward.', h);
        prod(lead);
        break;
      }
      case 'carry': {
        if (uL.dragging == null || uL.carryPartner == null) { /* the carry was broken: taken up again where he lies */ uL.dragging = cu.id; cu.draggedBy = uL.id; uL.carryMethod = 'pair'; uL.carryPartner = uM.id; uM.carryingFor = uL.id; }
        if (!there(lead, 'bear:bed')) { if (sim.time - C.since > 900) done(C.name + ' was set down short of the ward.'); break; }
        sim.dropCasualty(uL, null); uM.carryingFor = null;
        /* onto his bed: one of the ward's patients now */
        cu.incapacitated = false; cu.alive = true; cu.editorRemoved = false; cu.carried = null; cu.draggedBy = null;
        cu.placePid = 'cas:' + cu.id; cu.manual = true; cu.roe = 'hold'; cu.path = []; cu.goal = null;
        cu.routine = { pose: 'lie', unarmed: true, dress: 'ward', face: 0 };
        const want = { key: 'bed', room: 'ward', kind: 'bed', pose: 'lie', doing: 'brought in by air: ' + C.cas.wound, bed: true };
        const rec      = { pid: cu.placePid, name: C.name, campaignId: null, kind: 'patient', task: want.doing, unit: cu.id, state: 'there', station: C.bed, goal: null, want, wantKey: 'bed', nextThink: 0, tries: 0, route: null, ri: 0, pathRef: null, errand: null, seed: hash(cu.placePid), nightDuty: false, index: PL.people.filter((q     ) => q.kind === 'patient').length };
        PL.people.push(rec);
        if (C.bed) { C.bed.busy = rec.pid; sim.placeArrive(rec, { x: C.bed.x, y: C.bed.y, station: C.bed }, want); } else { cu.x = C.bedAt.x; cu.y = C.bedAt.y; }
        done(C.name + ' is on the ward.');
        break;
      }
    }
  }
  /* ==== THE FIELD'S LIGHTS ========================================================================================== */

  /* A field within reach of the enemy's guns shows no light it does not need. The runway's lights are the tower's to
     switch: on when an aircraft is moving on it or coming to it in the dark, and for three quarters of a minute after
     the last has gone; the apron's floods on while there is work on the apron. By day both are off. AIR.lit is read by
     the base's power (places.js placeLightRooms: the floods) and by the page (the lamps). */
  function lightsStep(sim     , AIR     ) {
    const dark = !!(sim.isDark && sim.isDark());
    const moving = !!AIR.crash || !!AIR.runway.closed || AIR.jets.some((p     ) => ['waittaxi', 'taxiout', 'hold', 'lineup', 'roll', 'climb', 'inbound', 'final', 'goaround', 'rollout', 'taxiin', 'stuck', 'towed'].includes(p.base.phase));
    const work = !!AIR.drill || !!AIR.casevac || AIR.craft.some((p     ) => ['crew', 'start', 'waittaxi', 'taxiin', 'shutdown', 'waitlift', 'padded', 'lifting', 'padin'].includes(p.base.phase) || p.base.phase === 'turn' && !sim.airbaseTurned(p));
    if (moving) AIR.runwayLitTill = sim.time + 45;
    if (work || moving) AIR.apronLitTill = sim.time + 60;
    const runway = dark && sim.time < (AIR.runwayLitTill || 0), apron = dark && sim.time < (AIR.apronLitTill || 0);
    if (!AIR.lit || runway !== AIR.lit.runway || apron !== AIR.lit.apron) {
      const was = AIR.lit;
      AIR.lit = { runway, apron, n: ((was && was.n) || 0) + 1 };
      if (sim.placeLightRooms) sim.placeLightRooms(true);
      if (was && runway && !was.runway) event(sim, AIR, 'lights', 'The runway lights come on.');
      if (was && !runway && was.runway) event(sim, AIR, 'lights', 'The runway lights go out: the field is dark again.');
    }
  }

  /* ==== WHAT THE MEN LOOK AT ======================================================================================== */

  /* A controller's eyes are on the aircraft he is working: whoever holds the runway, else whoever is nearest on final,
     else whoever is taxiing. A man out of doors and awake looks up at the aircraft making the most noise near him: one
     running at full power on the runway, one just off it, a helicopter lifting or coming down. (places.js turns his
     head to q.look, as far as a neck goes.) */
  function looksStep(sim     , AIR     ) {
    const PL = sim.place;
    const fin = finals(sim, AIR)[0];
    const traffic = AIR.runway.on[0] || (fin && fin.p) || AIR.jets.find((p     ) => ['taxiout', 'taxiin', 'lineup'].includes(p.base.phase)) || AIR.helos.find((h     ) => ['lifting', 'padin'].includes(h.base.phase)) || null;
    let loud      = null;
    for (const p of AIR.jets) if (p.base.phase === 'roll' || p.base.phase === 'climb' && p.z < 260 || p.base.phase === 'rollout' && (p.speed || 0) > 30) { loud = p; break; }
    if (!loud) loud = AIR.helos.find((h     ) => (h.base.phase === 'lifting' || h.base.phase === 'padin') && (h.h || 0) < 60 && h.state !== 'WAITING') || null;
    AIR.loud = loud;
    for (const q of PL.people) {
      if (q.kind === 'atc' || q.kind === 'towerhand') {
        q.look = traffic && q.station && q.station.kind === 'towerpos' ? { x: traffic.x, y: traffic.y } : null;
        continue;
      }
      if (!loud || q.state !== 'there' || q.want && q.want.pose === 'lie') { q.look = null; continue; }
      const u = sim.unitById(q.unit); if (!u || !u.alive) { q.look = null; continue; }
      /* out of doors, within a kilometre; two men in three look, one goes on with what he was at */
      const indoors = q.want && q.want.room && PL.rooms[q.want.room] && PL.rooms[q.want.room].inside;
      q.look = !indoors && Math.hypot(loud.x - u.x, loud.y - u.y) < 1000 && (hash(q.pid + ':' + loud.id + ':' + Math.floor(loud.base.since)) % 3) ? { x: loud.x, y: loud.y } : null;
    }
  }

  /* ==== A SCRAMBLE ================================================================================================== */

  /* The first flight of fighters that is on the ground and turned round is sent off at once: its pilots run to their
     aircraft and go straight up the ladder, the start is the cocked aircraft's short one, and the tower puts them
     first. Asked by the command room when its battle calls for air (ops-room.ts), or by anyone (sim.airbaseScramble). */
  P.airbaseScramble = function (           what         ) {
    const AIR = this.airbase; if (!AIR) return null;
    for (const fl of ['F1', 'F2']) {
      const M = membersOf(AIR, { flight: fl });
      if (!M.length || !M.every((p     ) => p.base.phase === 'cold' && p.base.ready && !p.base.sortie)) continue;
      const s = { id: 'scramble:' + Math.round(this.time * 10), flight: fl, at: this.placeHour() - .34, dur: .8, state: 'due', what: what || 'a scramble: troops in contact', scramble: true };
      AIR.sorties.unshift(s);
      say(this, AIR, AIR.tower.station, 'ALL STATIONS, ' + AIR.tower.name + ', SCRAMBLE, SCRAMBLE. ' + M[0].base.spoken.split(' ').slice(0, 2).join(' ') + ' FLIGHT, RUNWAY ' + spell(rwOf(AIR.runway.dir).name) + '.', { priority: 'flash' });
      event(this, AIR, 'scramble', 'SCRAMBLE: the pilots of ' + M.map((p     ) => p.callsign).join(' and ') + ' run for their aircraft.', M[0]);
      AIR.stats.scrambles = (AIR.stats.scrambles || 0) + 1;
      return s;
    }
    return null;
  };

  /* ==== THE TOWER IN YOUR HANDS ===================================================================================== */

  /* Take the local controller's seat: from then on the tower decides nothing for itself. Every request waits for you
     (airbaseReport().asking), and what you say goes out on the net in the tower's words. You may clear what the
     controller would not have: the pilots' own eyes are the last safeguard (one on short final who sees the runway
     taken goes round; one at the hold who sees another on short final says he is unable), so a bad clearance costs
     go-arounds and minutes, which the tower's figures count. */
  P.airbaseTower = function (           on         ) {
    const AIR = this.airbase; if (!AIR) return false;
    AIR.tower.hands = on ? { skill: 1, player: true } : null;
    event(this, AIR, 'tower', on ? 'You have the tower.' : 'The tower is the controller\'s again.');
    return true;
  };
  P.airbaseClear = function (           id        , yes         ) {
    const AIR = this.airbase; if (!AIR || !AIR.tower.hands) return false;
    const p = AIR.craft.find((q     ) => q.id === id); if (!p || !p.base.req) return false;
    return decide(this, AIR, p, yes ? 'yes' : 'no');
  };

  /* ==== THE FORCES ON HER (for the page's whiteboard, and for anyone who asks) ====================================== */

  /* What acts on an aircraft at this instant, in newtons: her weight, the lift, the thrust, the air's drag, what her
     wheels carry and what they and the brakes hold back with; and the few numbers that explain them. */
  P.airbaseForces = function (           id        ) {
    const AIR = this.airbase, FLT = root.CinderFlight; if (!AIR || !FLT) return null;
    const p = AIR.craft.find((q     ) => q.id === id); if (!p) return null;
    if (p.base.kind === 'helo') {
      const mass = ({ h60: 8200, dap: 9000, mi8: 11100, ka52: 10400 }       )[p.kind] || 9000, Wt = mass * 9.81, spin = this.rotorSpin ? this.rotorSpin(p) : 1;
      const flying = (p.h || 0) > .3;
      return { id, callsign: p.callsign, kind: 'helo', x: p.x, y: p.y, z: this.rotorBase ? this.rotorBase(p) : 0, heading: p.angle, W: Wt, L: flying ? Wt : Wt * Math.min(.6, spin * spin * .6), T: 0, D: 0, N: flying ? 0 : Wt * (1 - Math.min(.6, spin * spin * .6)), F: 0, v: p.speed || 0, agl: p.h || 0, gnd: !flying, spin, phase: p.base.phase };
    }
    const F = p.fm, S = FLT.WING[p.model]; if (!F || !S) return null;
    const m = S.mass * (p.massK ?? 1), Wt = m * 9.81, wet = 1;
    const N = F.gnd ? Math.max(0, F.N ?? Wt) : 0, hold = F.gnd ? (FLT.MU.roll + FLT.MU.brake * wet * (F.wb || 0)) * N : 0;
    /* (7.24) The cable's pull, while her hook has the pendant. Standing, her tyres hold what they can of what her
       engine pushes with and the cable the rest: what the reels' brakes could hold beyond that is not a force on her. */
    const still = !!F.gnd && (F.v || 0) < .05, net = Math.abs((F.T || 0) - (F.D || 0)), tyres = Math.min(hold, still ? net : hold);
    const hooked = !!F.gnd && !!p.base.cable && p.base.cable.by === p.id;
    const pull = !hooked ? 0 : still ? Math.min(F.pull || 0, Math.max(0, net - tyres)) : F.pull || 0;
    return { id, callsign: p.callsign, kind: 'jet', model: p.model, x: p.x, y: p.y, z: p.z, heading: p.angle, pitch: p.pitch || 0, W: Wt, L: F.L || 0, T: F.T || 0, D: F.D || 0, N, F: tyres,
      v: p.speed || 0, agl: F.gnd ? 0 : p.z - FLT.GEAR[p.model].h, gnd: !!F.gnd, thr: F.thr || 0, brake: F.wb || 0, alpha: F.alpha || 0, mass: m, phase: p.base.phase, vStall: FLT.wingStall(p, F.flap ?? 1),
      pull };
  };
  /* ==== AIRCRAFT ARE HULLS TO A DRIVER (7.24) ====================================================================== */

  /* The battle's driving stops for a hull in its way, waits for it, and goes round it (vehicle-drive.js), and "an
     aircraft is not on the ground". On an airfield she is, most of her life; and with a tender and a tug on her
     taxiways a driver met her, and drove through. So an aircraft standing or rolling on her wheels here is a hull to
     every driver, by the battle's own rule and its own list (P.hulls asks). Her box is her length and her whole
     span (a driver goes round her wing tips, not under them, and not across her nose: with only her fuselage boxed a
     bowser cut 5 m inside a taxiing attack jet's wing tip, and the tug's corner went through a parked fighter's):
       standing       from her tail to her nose, her span and half a metre each side;
       stopped in the cable
                      to a metre ahead of her nose wheel only: a tug has to be backed up to her nose;
       under way      her span and six metres each side, and twelve ahead of her nose: nobody passes a taxiing
                      aircraft at a wing tip's breadth or cuts across her bows (a tender did, 0.8 m off the tip, on
                      the one battle seed in five where it met a jet taxiing out);
       on a bar       boxed only to behind her nose wheel, so that her own tug, turning, is never stopped by her. */
  /* (Armed by hand 7.254) A JET'S SHAPE, FOR THINGS. Standing on her stand she is met as what she is, not as a box her length
     by her span two metres high: her fuselage, 0.12 of her span across from 0.75 m to 2.3 m; her wings, a thin plate at
     1.6 to 1.75 m, the inner panels from 0.14 of her length behind her datum to 0.19 ahead and the outer, swept, to 0.04
     ahead; her tailplane and fin; her three legs (EST, shares of the gear table's length, span and wheelbase). So the
     apron under her wings is open, as it is: a missile carried under the wing to the rail that hangs beneath it, where
     her old box filled the space to the wingtips from the ground up, and a missile laid ahead of the rail was pressed
     into the concrete. Moving, she is still the box she sweeps. */
  const JET_BODY                        = {};
  function jetBody(model        , K     , mid        )        {
    const key = model + ':' + mid.toFixed(3);
    if (JET_BODY[key]) return JET_BODY[key];
    const L = K.len, Sp = K.span, aft = L * .38, nose = L - aft, fw = .06 * Sp, x = (v        ) => v - mid;
    return JET_BODY[key] = [
      [x(-aft), x(nose), -fw, fw, .75, 2.3, 'steel', 'fuselage'],
      [x(-.14 * L), x(.19 * L), -.25 * Sp, .25 * Sp, 1.6, 1.75, 'steel', 'wing'],
      [x(-.14 * L), x(.04 * L), .25 * Sp, .5 * Sp, 1.6, 1.75, 'steel', 'wing'],
      [x(-.14 * L), x(.04 * L), -.5 * Sp, -.25 * Sp, 1.6, 1.75, 'steel', 'wing'],
      [x(-aft), x(-aft + .15 * L), -.33 * Sp, .33 * Sp, 1.5, 1.65, 'steel', 'tail'],
      [x(-aft), x(-aft + .2 * L), -.04 * Sp, .04 * Sp, 2.3, 5.0, 'steel', 'fin'],
      [x(-.15), x(.15), fw * 1.3 - .15, fw * 1.3 + .15, .08, .8, 'steel', 'leg'],
      [x(-.15), x(.15), -fw * 1.3 - .15, -fw * 1.3 + .15, .08, .8, 'steel', 'leg'],
      [x(K.base - .15), x(K.base + .15), -.15, .15, .08, .8, 'steel', 'leg'],
    ];
  }
  P.airbaseHulls = function (           out       ) {
    const AIR = this.airbase; if (!AIR) return;
    if (AIR.hullsAt !== this.time) {
      const H        = AIR.hulls = [], FLT = root.CinderFlight;
      AIR.hullsAt = this.time;
      for (const p of AIR.jets) {
        if (p.base.phase === 'away' || !p.fm || !p.fm.gnd) continue;
        const K = FLT.GEAR[p.model], aft = K.len * .38, v = Math.abs(p.speed || 0);
        const onStand = ['cold', 'crew', 'start', 'waittaxi', 'shutdown', 'turn'].includes(p.base.phase), going = !onStand && p.towedBy == null && v > .5;
        const nose = K.len - aft, fore = p.towedBy != null ? K.base - 1.5 : p.base.phase === 'stuck' ? K.base + 1 : nose + (going ? 12 : 0), mid = (fore - aft) / 2;
        H.push({ id: 'aircraft:' + p.id, aircraft: true, x: p.x + Math.cos(p.angle) * mid, y: p.y + Math.sin(p.angle) * mid, angle: p.angle, w: fore + aft,
          d: K.span + (going ? 12 : 1), speedNow: v, hp: 1, thingBody: onStand ? jetBody(p.model, K, mid) : undefined });
      }
      for (const h of AIR.helos) {
        if (h.base.phase === 'away' || (h.h || 0) > .3) continue;
        H.push({ id: 'aircraft:' + h.id, aircraft: true, x: h.x, y: h.y, angle: h.angle || 0, w: (h.type && h.type.len || 15) * .8, d: 4, speedNow: 0, hp: 1 });
      }
    }
    for (const o of AIR.hulls) out.push(o);
  };

  /* ==== THE EMERGENCY (7.24) ======================================================================================== */

  /* A jet home with no brakes, from her first call to the runway given back:
       she says so as she comes onto the frequency, and the crash crew on watch run for their tender and drive to
       stand by at a holding point beyond the approach-end cable; from that moment nobody else is cleared onto the
       runway, and no flight is brought home;
       she lands last of her flight, hook down, and stops in the cable: the runway is closed;
       the tender goes to her; her pilot shuts down and gets out; the tug, driven by a crew chief, comes round in
       front of her and is backed up to her nose; a fireman lifts her hook off the pendant; the tug draws her off by
       the next link and along the taxiway to her stand;
       the crash crew drive to the cable's reels and wind the tape in, and go home with the pilot;
       when nothing is left on the strip and the cable lies rigged again, the runway is open.
     Every man walks there and every vehicle is driven, and a job done by hand takes its time from the man being at
     it: the bar is clamped on and let go by the tug's man at her nose wheel, her hook is lifted by a man under her
     tail, each reel is wound by the man standing at it. (What is still a clock: her hydraulics are mended in
     CRASH.mend hours with no fitter sent to her; and the long stop CRASH.lost.) A practice engagement is the same
     to the stop; then her hook is lifted off and she taxies in herself. */
  const CRASH = {
    bar: 4.2,                /* the towbar (m, EST: a fighter's is 3 to 5 m) */
    side: 13,                /* how far off her the tender stops, on the taxiway's side (m) */
    lane: 11,                /* how far off the centre line the tug comes up, on the other side, before it turns across
                                her bows (m): the width of its own turning circle */
    lead: 12,                /* how far past its place the tug runs before it is backed up to her (m) */
    hitch: 25, unhook: 12,   /* seconds a man is at it to make the bar fast, and to lift her hook off the pendant */
    cast: 12,                /* ...and to let the bar go from her nose wheel on her stand */
    lost: 300,               /* a man who has not got to a job on foot in this long is taken to have done it (a long
                                stop against a way that cannot be walked; counted in stats.shortcuts) */
    by: 16,                  /* where the tender stands by: this far to the side of the link's centre line, on the
                                grass at the strip's edge, so that the holding point is left to aircraft (m) */
    aside: 25,               /* where it waits on the taxiway while its crew wind a cable in, when aircraft are held
                                on the link by the reels: this far along from the link's centre line, past the 22 m a
                                driver keeps off an aircraft's line (fieldPath), so that it stands clear of one at the
                                link's mouth and drives away without passing her (m) */
    late: 45,                /* seconds the tender waits for its second man */
    clear: 40,               /* how far she must have gone from where she stopped before the reels are wound (m) */
    mend: 1.2,               /* hours of the clock her hydraulics take to put right, besides her turn-round (EST) */
  };
  AB.crashModel = CRASH;

  /* The link beyond a point of the runway, the way it is in use, `margin` metres on or more (the last one if none). */
  function linkAhead(rw     , x        , margin        )         {
    const at = alongOf(rw, x), L = AB.links.map(([id, lx]       ) => ({ id, a: alongOf(rw, lx) })).sort((p1     , p2     ) => p1.a - p2.a);
    return (L.find((q     ) => q.a > at + margin) || L[L.length - 1]).id;
  }
  const approachCable = (AIR     , rw     ) => AIR.cables.slice().sort((a     , c     ) => alongOf(rw, a.x) - alongOf(rw, c.x))[0] || null;
  /* The node of the taxi graph nearest a point (not a stand's own: a vehicle does not drive through a stand). */
  function nearNode(AIR     , q     )         {
    const G = AIR.graph; let b = '', bd = Infinity;
    for (const id in G.nodes) { if (id[0] === 'S') continue; const n = G.nodes[id], dd = Math.hypot(n.x - q.x, n.y - q.y); if (dd < bd) { bd = dd; b = id; } }
    return b;
  }
  /* Where a vehicle that is anywhere joins the taxi graph for one of its nodes: not the nearest node, which may be
     behind it, but the one that makes the whole way shortest. */
  function joinNode(AIR     , from     , to        )         {
    const G = AIR.graph; let best = '', bd = Infinity;
    for (const id in G.nodes) {
      if (id[0] === 'S' || id[0] === 'R') continue;
      const n = G.nodes[id], d0 = Math.hypot(n.x - from.x, n.y - from.y); if (d0 > 400) continue;
      const ids = id === to ? [id] : routeOf(G, id, to); if (!ids.length) continue;
      let len = d0; for (let i = 1; i < ids.length; i++) len += Math.hypot(G.nodes[ids[i]].x - G.nodes[ids[i - 1]].x, G.nodes[ids[i]].y - G.nodes[ids[i - 1]].y);
      if (len < bd) { bd = len; best = id; }
    }
    return best || nearNode(AIR, from);
  }
  /* Aircraft on their wheels about the movement area and off their stands, other than `but` (the one a driver is
     going to). */
  const afield = (AIR     , but      ) => AIR.jets.filter((x     ) => x !== but && ['taxiout', 'hold', 'lineup', 'taxiin', 'rollout', 'stuck', 'towed'].includes(x.base.phase));
  const offLine = (q     , a     , b     ) => { const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1, t = clamp(((q.x - a.x) * dx + (q.y - a.y) * dy) / L2, 0, 1); return Math.hypot(q.x - a.x - dx * t, q.y - a.y - dy * t); };
  /* The radius a field's way takes its corners at (m): the tow's own (towWay), which a junction of the movement area
     holds with room: at a right angle the arc's middle is 4.1 m inside the corner of the centre lines, and the grass
     begins 12.7 m in where two 18 m strips meet. A driver reads it as the bend it is and takes it at the speed his
     grip and his nerve allow (on dry concrete about 6 to 8 m/s; the tug's 6 is its own top speed). */
  const ROUND = 10;
  /* A vehicle's way about the movement area: the aircraft's own taxi graph (the links, the taxiway, the apron's lanes),
     from the node nearest it to `via` (or to the node nearest where it is going), and then straight there. A driver
     looks before he goes: he does not take a stretch an aircraft is standing or rolling on (within 22 m of its line:
     her half span and his own width and room to pass), if there is another way; if there is none he takes it, and
     the battle's driving stops him short of her and takes him round (she is a hull to it: airbaseHulls). */
  function fieldPath(AIR     , from     , to     , via         , but      )        {
    const G = AIR.graph, crowd = afield(AIR, but);
    /* (The runway's own stretches, link to link, are his too: he is only ever on it when it is closed or his to
       cross. But not a stretch an aircraft is stopped or being drawn along, nor one her tapes lie on, from the
       pendant's line to where her hook is: he joins the runway beyond that by a link, so that he comes to her from
       ahead and not up her tapes and through her.) */
    const lain             = [], tapes             = [];
    for (const g of AIR.cables) if (g.state !== 'ready') { const hx = g.hook ? g.hook.x : g.x; lain.push([Math.min(g.x, hx) - 10, Math.max(g.x, hx) + 20]); tapes.push(lain[lain.length - 1]); }
    for (const x of AIR.jets) if (['rollout', 'stuck', 'towed'].includes(x.base.phase) && Math.abs(x.y - AB.runway.y) < 30) lain.push([x.x - 25, x.x + 25]);
    /* (And never through a stand: the graph lets an aircraft in at a stand's back and out at its front, and the
       shortest way from the tenders' line to the middle of the taxiway was through stand 6, whoever was parked on it.) */
    const strip = (u        , w        ) => { if (u[0] === 'S' || w[0] === 'S') return true; if (u[0] !== 'R' || w[0] !== 'R') return false; const x0 = Math.min(G.nodes[u].x, G.nodes[w].x), x1 = Math.max(G.nodes[u].x, G.nodes[w].x); return lain.some(([l0, l1]) => l0 < x1 && l1 > x0); };
    const taken = (a     , c     ) => crowd.some((x     ) => offLine(x, a, c) < 22);
    const shut = (u        , w        ) => strip(u, w) || taken(G.nodes[u], G.nodes[w]);
    const b = via || nearNode(AIR, to);
    /* Where he joins it. He is on, or beside, some stretch of it, and goes to whichever end of that stretch makes the
       whole way shorter: not to the nearest node whatever is on it (the tender, coming home from the reels, made for
       the holding point 55 m off, where two jets were being held for the runway it was itself keeping closed). */
    let near = '', nd = Infinity, eu = '', ew = '', ed = Infinity;
    for (const id in G.nodes) {
      if (id[0] === 'S') continue;
      const n = G.nodes[id], dd = Math.hypot(n.x - from.x, n.y - from.y); if (dd < nd) { nd = dd; near = id; }
      for (const e of G.adj[id]) { if (e.to[0] === 'S') continue; const d2 = offLine(from, n, G.nodes[e.to]); if (d2 < ed) { ed = d2; eu = id; ew = e.to; } }
    }
    const cands = [near, eu, ew].filter((id, i, L) => id && L.indexOf(id) === i);
    /* (nor does he join it up her tapes: from beside a stretch of the runway they lie on, along it to its far end. The
       crash tender beside her, sent to the reels by link DELTA, made for the runway's node there, 373 m on along the
       runway over the tape, the nearer way to the link by the taxiway being longer.) */
    const onRwy = (q     ) => Math.abs(q.y - AB.runway.y) < AB.runway.w / 2 + 2;
    const upTapes = (p     , n     ) => onRwy(p) && onRwy(n) && tapes.some(([x0, x1]) => Math.min(x1, Math.max(p.x, n.x)) - Math.max(x0, Math.min(p.x, n.x)) > 10);
    let ids           = [];
    for (const rule of [shut, strip]) {
      let best = Infinity;
      for (const a of cands) {
        if (rule === shut && taken(from, G.nodes[a]) || upTapes(from, G.nodes[a])) continue;
        const r = a === b ? [a] : routeOf(G, a, b, rule); if (!r.length) continue;
        let len = Math.hypot(G.nodes[a].x - from.x, G.nodes[a].y - from.y);
        for (let i = 1; i < r.length; i++) len += Math.hypot(G.nodes[r[i]].x - G.nodes[r[i - 1]].x, G.nodes[r[i]].y - G.nodes[r[i - 1]].y);
        if (len < best) { best = len; ids = r; }
      }
      if (ids.length) break;
    }
    /* (no way at all, with her lying across the only one: to the node asked for, and the driving finds what it can) */
    if (!ids.length) ids = [b];
    const pts = ids.map((id        ) => ({ x: G.nodes[id].x, y: G.nodes[id].y })).concat([{ x: to.x, y: to.y }]);
    /* Its corners rounded to the field's turn (ROUND), from where he starts, as the tow's way is (towWay): given as the
       graph's bare nodes, 45 m apart at a junction, a corner is read by the battle's driving across the nodes either
       side of it (driver.ts, the bends), and a right angle read so is a 32 m bend that wants no slowing at all. The
       tug came to the corner where its lane meets the taxiway at 5.3 m/s, crossed the taxiway's 18 m and went on
       into the grass, came round over it to link C facing the wrong way, and in turning there ran off the link's
       edge into the ground it had rutted, where it bogged with two wheels half a metre down (cable 7.24's long
       check, both days). (A point given twice, two nodes in one place where a link meets the taxiway, is one.) */
    if (!(S.towModel && S.towModel.way)) return pts;
    const way = S.towModel.way([{ x: from.x, y: from.y }].concat(pts), ROUND).pts;
    way.shift();
    return way;
  }
  const drivePath = (sim     , v     , pts       ) => { const to = pts[pts.length - 1]; v.homeLine = null; v.path = pts; v.resumeTo = null; v.reverseUntil = 0; v.driveTo = { x: to.x, y: to.y, since: sim.time }; };
  /* Home to its slot by the movement area, lined up on the slot from its open end (driveHome's two legs, homeStep). */
  function fieldHome(sim     , AIR     , v     , first      ) {
    const sl = v.placeSlot, c = Math.cos(sl.angle), s = Math.sin(sl.angle), r = v.navRadius || 1.6;
    /* From the runway's strip it goes off the strip first, straight across the grass to the taxiway (a crash tender
       is built for grass): while it is on the strip the runway is closed, and the way home by the next link along
       the runway kept it closed a minute longer. Not across a link, where aircraft wait. */
    if (!first && Math.abs(v.y - AB.runway.y) < AB.hold) {
      const off = { x: v.x, y: AB.taxiway.y };
      /* (and only across grass that bears it, bears: under the winter's snow it is home by the paving) */
      if (!afield(AIR).some((x     ) => offLine(x, v, off) < 22) && !AB.links.some(([, lx]       ) => Math.abs(lx - v.x) < 14) && bears(sim, v, v, off)) first = off;
    }
    let head      = null, line        = [];
    for (const back of [24, 18, 12]) {
      for (const side of [1, -1]) {
        const L        = []; for (let dd = back; dd > .5; dd -= 2) L.push({ x: sl.x + side * c * dd, y: sl.y + side * s * dd });
        if (L.some((q     , i        ) => i < L.length - 3 && sim.blocked(q.x, q.y, r, true))) continue;
        head = L[0]; line = L.slice(1).concat([{ x: sl.x, y: sl.y }]); break;
      }
      if (head) break;
    }
    drivePath(sim, v, (first ? [{ x: first.x, y: first.y }] : []).concat(fieldPath(AIR, first || v, head || sl, undefined, AIR.crash ? AIR.crash.p : undefined)));
    v.driveTo = { x: sl.x, y: sl.y, since: sim.time };
    if (head) v.homeLine = { head, line, leg: 1, tries: 0, since: sim.time };
  }

  /* She has said it: the emergency begins. (Or she is found already stopped with nobody beside her, the second of two
     in one flight: then it is said as it is, and nobody is told to continue an approach she has finished.) */
  function declare(sim     , AIR     , p     , kind        ) {
    if (AIR.crash || !AIR.cables.length) return;
    const Tw = AIR.tower, B = p.base, stopped = B.phase === 'stuck';
    /* (the cable is the engagement's, not the record's: a record made after she has taken it is given it. Left out,
       a second jet's record had none, her hook was "lifted" with nobody at it, and her cable was never wound in.) */
    AIR.crash = { p, kind, state: 'call', since: sim.time, declared: sim.time, men: [], tender: null, cable: B.cable || AIR.cables.find((g     ) => g.by === p.id) || null,
      pilot: null, freeing: false, hookAt: null, freed: false, next: null, asked: sim.time, dir: 1, tries: 0 };
    if (kind !== 'practice') AIR.stats.emergencies = (AIR.stats.emergencies || 0) + 1;
    event(sim, AIR, 'crash', stopped ? p.callsign + ' is stopped on the runway with nobody beside her: the crash crew is called out.'
      : kind === 'practice' ? p.callsign + ' will take the cable for practice: the crash crew is called out.' : p.callsign + ' is coming home with no brakes and will take the cable: the crash crew is called out.', p);
    if (!stopped && Tw.manned && !Tw.hands) say(sim, AIR, Tw.station, B.spoken + ', ' + (kind === 'practice' ? 'PRACTICE ENGAGEMENT APPROVED' : 'ROGER YOUR PAN') + ', THE CABLE IS RIGGED, CRASH CREW ROLLING, CONTINUE APPROACH.', { to: p.callsign, priority: kind === 'practice' ? 'routine' : 'flash' });
    /* (Keyed 7.116) the bell is a button on the local controller's panel: it rings when his hand has it down */
    panel(sim, AIR, 'bell', () => crashCall(sim, AIR));
  }
  /* The crash bell: the two of the fire section who are on watch, if they are their own men; and with nobody of the
     watch to be had (dead, or in the player's hands), whoever of the section is, from his bed if need be. */
  function crashCall(sim     , AIR     ) {
    const C = AIR.crash, h = sim.placeHour(), T = AIR.tenders[0];
    if (!C || !T || AIR.crewless) return;
    const mine = (q     ) => { const u = q && sim.unitById(q.unit); return !!u && u.alive && !u.possessed && !u.mounted && !q.air; };
    const onWatch = (q     ) => q.index < 2 ? h >= 5.5 && h < 18.5 : h >= 18.25 || h < 5.75;
    const all = (AIR.men.firecrew || []).filter(mine), watch = all.filter(onWatch), men = (watch.length ? watch : all).slice(0, 2);
    if (!men.length) return;
    C.tender = T; C.men = men; C.state = 'call'; C.since = sim.time;
    men.forEach((q     , i        ) => { q.air = { duty: 'crash', role: i ? 'hand' : 'driver' }; prod(q); });
  }
  /* Her hook has the pendant. */
  function taken(sim     , AIR     , p     , g     ) {
    const B = p.base, C = AIR.crash, rw = B.rw;
    /* (how far back she touched down, and how far her nose still was above where it stands, for whoever measures) */
    B.took = { v: p.speed, at: alongOf(rw, p.x), before: B.touch ? Math.abs(p.x - B.touch.x) : 0, nose: p.fm ? (p.fm.th - root.CinderFlight.GEAR[p.model].a0) / DEG : 0 };
    if (C && C.p === p) C.cable = g;
    AIR.runway.closed = p.callsign + ' is in the cable'; AIR.runway.closedAt = sim.time;
    event(sim, AIR, 'crash', p.callsign + ' takes the ' + (alongOf(rw, g.x) < rw.len / 2 ? 'approach-end' : 'departure-end') + ' cable at ' + Math.round(p.speed * 1.944) + ' knots.', p);
    say(sim, AIR, B.station, B.spoken + ', IN THE CABLE.', { priority: 'flash', to: AIR.tower.name });
  }
  /* She has stopped: in the cable, or (missed by both) where her run ended. She cannot move herself. */
  function held(sim     , AIR     , p     , g     ) {
    const B = p.base, Tw = AIR.tower, rw = B.rw, FLT = root.CinderFlight, m = FLT.WING[p.model].mass * (p.massK ?? 1);
    B.phase = 'stuck'; B.since = sim.time; B.stuck = { x: p.x, y: p.y };
    if (!AIR.runway.closed) { AIR.runway.closed = p.callsign + ' is stopped on the runway'; AIR.runway.closedAt = sim.time; }
    (AIR.stats.engaged = AIR.stats.engaged || []).push({ id: p.id, model: p.model, practice: !!B.practice, cable: g ? g.id : null, v: B.took ? B.took.v : 0, before: B.took ? B.took.before : 0, nose: B.took ? B.took.nose : 0, runout: g ? g.out : 0,
      past: g ? Math.abs(alongOf(rw, p.x) - alongOf(rw, g.x)) : 0, peakG: g ? g.peak / (m * 9.81) : 0, E: g ? g.E : 0 });
    if (!B.practice) { AIR.stats.arrivals++; AIR.stats.landings.push({ id: p.id, model: p.model, run: Math.abs(p.x - B.touch.x), v: B.touch.v, sink: B.touch.sink, along: B.touch.along, fault: B.fault, cable: g ? g.id : null }); }
    event(sim, AIR, 'crash', g ? p.callsign + ' is stopped in the cable, ' + Math.round(g.out) + ' m of tape out each side: the runway is closed.' : p.callsign + ' has stopped with no brakes and no cable: the runway is closed.', p);
    if (Tw.manned) say(sim, AIR, Tw.station, 'ALL STATIONS, ' + Tw.name + ', RUNWAY ' + spell(rw.name) + ' IS CLOSED, AIRCRAFT ' + (g ? 'IN THE CABLE.' : 'STOPPED ON THE RUNWAY.'), { priority: 'priority' });
    if (!B.practice) tugCall(sim, AIR, p);
  }
  /* On her stand after a tow (or stood there by nobody, on the test bed): what a shut-down does, and her fault to mend. */
  function stood(sim     , AIR     , p     , st     ) {
    const B = p.base;
    st.user = p.id; B.standK = st.k; B.stand = st.id; B.node = 'S' + st.k; B.legs = null; leaveRunway(AIR, p);
    /* (drawn in before the crash crew had reached her, her pilot rode in his seat: he gets down here, and debriefs) */
    for (const q of B.crew || []) if (q.air && q.air.duty === 'fly' && q.air.craft === p && q.air.step === 'aboard') alight(sim, AIR, p, q);
    p.empty = true; p.massK = 1; p.hook = 0;
    B.phase = 'turn'; B.since = sim.time; B.ready = false; B.fuel = .25; B.armed = false; B.turnAt = sim.placeHour(); railsOff(p);
    B.fuelled = false; B.armedDone = false; B.checked = false; B.fuelBy = null; B.armBy = null;
    if (B.fault === 'hydraulics') B.mendUntil = sim.place.clock + CRASH.mend;
    B.fault = null; B.practice = false; B.cable = null; B.stuck = null; B.freed = false; B.declared = false;
    const s = AIR.sorties.find((q     ) => q.id === B.sortie); B.sortie = null;
    if (s && !membersOf(AIR, s).some((q     ) => q.base.sortie === s.id)) s.state = 'flown';
  }
  /* (The marked test bed: a field raised with no people. Nobody can come for her, so after a minute and a half the
     cable lets her go, she is stood on her stand, the cable lies rigged and the runway is open. No player sees it.) */
  function unmanned(sim     , AIR     , p     ) {
    const B = p.base, FLT = root.CinderFlight, g = B.cable;
    if (g) { FLT.arrestFree(g); for (let i = 0; i < 2000 && !FLT.arrestRewind(g, 1); i++) { /* wound in */ } }
    p.hook = 0;
    if (AIR.crash && AIR.crash.p === p) AIR.crash = null;
    AIR.runway.closed = null;
    if (B.practice) { B.freed = true; B.cable = null; B.phase = 'rollout'; B.exit = null; B.noseDown = true; return; }
    const k = standFor(sim, AIR, p), st = sim.place.field.stands[k];
    FLT.wingPark(sim, p, st.x, st.y, N);
    stood(sim, AIR, p, st);
  }
  /* Out of its bay by the bay's open end before anything else. A vehicle stands on its slot facing out, with another
     on the slot beside it; a way that began across the next bay (the tug's, whenever the link it wanted lay to the
     west) had it backing off for the tender beside it, and it never left. */
  function bayOut(sim     , v     )      {
    const sl = v.placeSlot; if (!sl || Math.hypot(v.x - sl.x, v.y - sl.y) > 6) return null;
    /* (the open end is the way the slot is laid to face; if that is shut, the other. Not the way the vehicle happens
       to be turned: the tug is left facing either way after a job) */
    for (const k of [1, -1]) { const o = { x: sl.x + k * Math.cos(sl.angle) * 16, y: sl.y + k * Math.sin(sl.angle) * 16 }; if (!sim.blocked(o.x, o.y, v.navRadius || 1.6, true)) return o; }
    return null;
  }
  const fromBay = (sim     , AIR     , v     , to     , via         , but      ) => { const o = bayOut(sim, v); return (o ? [o] : []).concat(fieldPath(AIR, o || v, to, via, but)); };
  /* Whether the ground from a to b will bear this vehicle: read every 5 m as one of its own wheels would meet it (the
     battle's ground, chassis-ground soilFor, at the wheel's load and patch). Soft where its driver would feel it so,
     the soil's own resistance a tenth of the weight or more (driver.ts reads soft ground so), or where the wheel sinks
     more than a fifth of its radius: the lip of its own rut then rises 37 degrees before it (cos t = 1 - z/r), ground
     it ploughs rather than rolls on, and a wheel that slows and spins there digs itself in. On the base's winter
     day 25 cm of snow lies on the grass: a wheel of the crash tender (r 0.62 m) sinks 0.175 m into it, and the tug and
     the tender sent onto it at a crawl dug down to the loam, sank half a metre and stood, the tender beside the runway
     it was keeping closed. The paving is packed snow, which a wheel does not sink into. */
  function bears(sim     , v     , a     , b     )          {
    const GM = S.chassisGround, W = v._ch && v._ch.wheels && v._ch.wheels[0];
    if (!GM || !GM.soilFor || !W) return true;
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 5));
    for (let i = 0; i <= n; i++) {
      const g = GM.soilFor(sim, a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, W.N0 || W.N || 1e4, W.bw, W.bl, { wheel: W });
      if (g && (g.rr > .08 || g.sink > .2 * (W.r || .5))) return false;
    }
    return true;
  }
  /* The crash tender's way to a cable's reel, in its pit on the strip's grass beside the sheave (`reel`): out beyond
     the sheave on the taxiway's side, clear of the tape that lies across the runway, and along the strip to the reel,
     where the grass bears it. Where it does not, by the paving to the link nearest the reel and up the link to the
     reel's own line, stopping at the link's edge; the crew walk the rest (C.walk). On the reel's line no tape lies:
     the sheave stands between it and the runway. */
  /* But not up a link aircraft are held on. Their holding point is the link's, and behind them the link is the
     tender's only way off the strip: up DELTA past two jets held there for the runway, it stood 36 m off the centre
     line with them at its back, and when the cable was wound in the runway was given back only after its crew had
     walked back to it and it had driven 440 m along the runway to the next link, 165 to 172 s each time, while the
     jets that shut it in waited for that runway (cable 7.24's long check, both days). With the link taken it waits
     on the taxiway beside the link's mouth (CRASH.aside along, on the reel's side if that is clear), off the strip,
     and its crew walk the rest: 75 m to the near reel and 140 m to the far one, across the closed runway. */
  function reelWay(sim     , AIR     , v     , reel     , C     )        {
    const turn = { x: v.x, y: reel.y };
    C.walk = null;
    if (bears(sim, v, v, turn) && bears(sim, v, turn, reel)) return [turn, reel];
    const [L, lx] = AB.links.slice().sort((a     , c     ) => Math.abs(a[1] - reel.x) - Math.abs(c[1] - reel.x))[0];
    const side = Math.sign(reel.x - lx) || 1, edge = { x: lx + side * (AB.taxiway.w / 2 - 3), y: reel.y };
    const G = AIR.graph, crowd = afield(AIR), mouth = G.nodes['T' + L];
    if (crowd.some((x     ) => offLine(x, mouth, edge) < 22)) {
      for (const s of [side, -side]) {
        const at = { x: lx + s * CRASH.aside, y: AB.taxiway.y };
        if (crowd.some((x     ) => Math.hypot(x.x - at.x, x.y - at.y) < 22)) continue;
        /* (come to it from that side: by the taxiway's next node beyond it, not by the link's mouth, which is hers) */
        let via = '', vd = Infinity;
        for (const id in G.nodes) { const n = G.nodes[id]; if (Math.abs(n.y - AB.taxiway.y) > 1 || s * (n.x - at.x) <= 0) continue; const dd = Math.abs(n.x - at.x); if (dd < vd) { vd = dd; via = id; } }
        if (!via) continue;
        C.walk = { L, x: at.x, y: at.y, aside: true };
        return fromBay(sim, AIR, v, at, via);
      }
    }
    C.walk = { L, x: edge.x, y: edge.y };
    return fromBay(sim, AIR, v, edge, 'H' + L);
  }

  /* What a man of the crash crew, or the pilot they are bringing home, is going to. */
  function crashWant(sim     , AIR     , q     , A     ) {
    const C = AIR.crash; if (!C || !C.tender) return null;
    const v = C.tender.v, p = C.p, at = (s        ) => s + ':' + Math.round(v.x) + ':' + Math.round(v.y);
    if (A.role === 'pilot') { const d = sim.placeDoor(v, 'tail'); return { key: at('crash:ride'), at: d, face: d.face, pose: 'stand', plain: true, doing: 'out of ' + p.callsign + ', to the crash tender' }; }
    const i = C.men.indexOf(q); if (i < 0) return null;
    if (C.state === 'call' || C.state === 'board') {
      const d = sim.placeDoor(v, i ? 'tail' : 'driver');
      return { key: at('crash:cab:' + C.state), at: d, face: d.face, pose: 'stand', plain: true, run: C.state === 'call', armed: false,
        doing: C.state === 'call' ? 'running for the crash tender: ' + p.callsign + (p.base.phase === 'stuck' ? ' is stopped on the runway' : C.kind === 'practice' ? ' is taking the cable' : ' is coming in with no brakes') : 'back aboard the tender' };
    }
    if (C.state === 'attend') {
      /* the hand goes under her tail to lift the hook off when it is time; else each stands off a wing with the hose */
      const hk = C.cable && C.cable.by === p.id && C.cable.hook;
      if (C.freeing && !C.freed && i === C.men.length - 1 && hk) return { key: 'crash:hook', at: { x: hk.x, y: hk.y + 1.1 }, face: N, pose: 'kneel', plain: true, doing: 'lifting her hook off the pendant' };
      const w = round(p, i ? -2 : 4, i ? -8 : 8);
      return { key: 'crash:attend:' + i, at: w, face: w.face, pose: 'stand', plain: true, doing: 'standing by ' + p.callsign + ' with the hose run out' };
    }
    if (C.state === 'rewind' && C.cable) {
      const g = C.cable, s = i ? -1 : 1;
      return { key: 'crash:reel:' + i, at: { x: g.x - C.dir * 2, y: g.y + s * (g.half + 2.6) }, face: s > 0 ? N : SO, pose: 'work', plain: true, doing: 'winding the tape in at the ' + (s > 0 ? 'south' : 'north') + ' reel' };
    }
    return null;
  }
  function crashStep(sim     , AIR     ) {
    const RWY = AIR.runway, FLT = root.CinderFlight, Tw = AIR.tower;
    /* The runway is given back when nothing of it is left on the strip (no jet stopped or under tow, no vehicle) and
       both cables lie rigged. */
    if (RWY.closed) {
      const onStrip = (o     ) => !!o && Math.abs(o.y - AB.runway.y) < AB.hold - 4 && o.x > AB.runway.x0 - 80 && o.x < AB.runway.x1 + 80;
      /* (a jet stopped on the strip's width keeps it closed however far beyond the runway's end she ran: one that
         missed both cables stops 80 m and more off the end, and the runway was "open again: closed 0 minutes") */
      const jet = AIR.jets.some((x     ) => (x.base.phase === 'stuck' || x.base.phase === 'towed' || x.base.phase === 'rollout' && cableBound(x)) && Math.abs(x.y - AB.runway.y) < AB.hold - 4);
      const veh = [AIR.tug && AIR.tug.v].concat(AIR.tenders.map((t     ) => t.v)).some(onStrip);
      /* (nor any of the crash crew on foot, or the pilot they are bringing in: when the tender waits off the strip,
         the man from the far reel walks back to it across the runway after the cable lies rigged) */
      const C0 = AIR.crash, foot = !!C0 && C0.men.concat(C0.pilot ? [C0.pilot] : []).some((q     ) => { const u = sim.unitById(q.unit); return !!u && u.alive && !u.mounted && onStrip(u); });
      if (!jet && !veh && !foot && AIR.cables.every((g     ) => g.state === 'ready')) {
        AIR.stats.closures = (AIR.stats.closures || 0) + 1; AIR.stats.closedFor = (AIR.stats.closedFor || 0) + sim.time - RWY.closedAt;
        event(sim, AIR, 'crash', 'The runway is open again: it was closed ' + (Math.round((sim.time - RWY.closedAt) / 6) / 10) + ' minutes.');
        RWY.closed = null;
        if (Tw.manned) say(sim, AIR, Tw.station, 'ALL STATIONS, ' + Tw.name + ', RUNWAY ' + spell(rwOf(RWY.dir).name) + ' IS OPEN.', { priority: 'priority' });
      }
    }
    /* one coming for the cable, or stopped on the runway, that nobody has turned out for (a second in one flight, or
       one who stopped with no cable): the bell goes for her when the first is done with. One who has not yet said so
       is not one of them: nobody acts on words that are not out (jetInbound). */
    if (!AIR.crash) {
      const q = AIR.jets.find((x     ) => x.base.phase === 'stuck') || AIR.jets.find((x     ) => cableDue(x));
      if (q) declare(sim, AIR, q, q.base.practice ? 'practice' : 'cable');
    }
    const C = AIR.crash; if (!C) return;
    let p = C.p, B = p.base;
    /* The record follows the jet that is on the runway. Two of one flight can both be for the cable, and the one who
       called first can be sent round (somebody still on the runway when she called): if the other has stopped while
       this one is still in the air, the crew's business is with the one who is down, and this one is declared again
       when that one has been put away. (Left with the first, the crew sat at their standby for a jet in the air, and
       the one in the cable was never wound in.) */
    if ((C.state === 'call' || C.state === 'standby') && ['inbound', 'final', 'goaround'].includes(B.phase)) {
      const down = AIR.jets.find((x     ) => x !== p && x.base.phase === 'stuck');
      if (down) {
        C.p = p = down; B = p.base; C.kind = B.practice ? 'practice' : 'cable'; C.cable = B.cable || null; C.freeing = false; C.freed = false; C.hookAt = null;
        event(sim, AIR, 'crash', p.callsign + ' is down first: the crash crew is hers.', p);
        for (const q of C.men) prod(q);
      }
    }
    if (!C.cable && B.cable) C.cable = B.cable;
    const rw = B.rw || rwOf(RWY.dir), d = rw.dir;
    C.dir = d;
    /* over: the tender is home and she is off the runway. (Not "and the runway is open": another may have closed it
       since, the second of one flight, and nobody is called out for her until this one is put away.) */
    if (C.state === 'done') {
      if (!['inbound', 'final', 'goaround', 'stuck', 'towed'].includes(B.phase) && !(B.phase === 'rollout' && cableBound(p))) AIR.crash = null;
      return;
    }
    /* nobody was to be had when she called (or the crew are lost): the bell goes again every ten seconds */
    if (!C.men.length) { if (sim.time - C.asked > 10) { C.asked = sim.time; panel(sim, AIR, 'bell', () => crashCall(sim, AIR)); } return; }
    const v = C.tender.v;
    const unitOf = (q     ) => sim.unitById(q.unit), mounted = (q     ) => { const u = unitOf(q); return !!u && u.mounted === v.id; };
    const go = (state        ) => { C.state = state; C.since = sim.time; for (const q of C.men) prod(q); if (C.pilot) prod(C.pilot); };
    const getDown = () => { for (const q of C.men) { const u = unitOf(q); if (u && u.mounted === v.id && sim.placeDismount(u, v)) { q.state = 'new'; q.wantKey = ''; } } };
    const climbIn = (tag        ) => {
      for (const q of C.men) if (!mounted(q) && q.state === 'there' && q.wantKey && q.wantKey.startsWith('crash:cab:' + tag)) { if (sim.placeMount(unitOf(q), v, q === C.men[0])) q.state = 'aboard'; }
      const P2 = C.pilot; if (P2 && !mounted(P2) && P2.state === 'there' && P2.wantKey && P2.wantKey.startsWith('crash:ride')) { if (sim.placeMount(unitOf(P2), v, false)) P2.state = 'aboard'; }
    };
    const short = (r        ) => sim.time - C.since > 40 && (!v.path || !v.path.length) && !arrived(v, r);
    /* a cable that somebody has to wind in: off its aircraft and not yet lying rigged. Hers first; and any other,
       so that no crew goes home leaving one out */
    const loose = () => { const k = (g     ) => !!g && (g.state === 'slack' || g.state === 'rewinding'); return k(C.cable) ? C.cable : AIR.cables.find(k) || null; };
    /* A man of the crew who is no longer his own while he is on foot (dead, or the player has taken him) is off it:
       a dead man's place in the day stays "there", and two dead men wound a cable in. If he was to drive, the others
       get down and take their places again, the first of them at the wheel; the rest take the places their numbers
       give them (the last of them has the hook). With nobody left the bell goes again (above). */
    if (C.state === 'call' || C.state === 'board' || C.state === 'attend' || C.state === 'rewind') {
      const lost = C.men.filter((q     ) => { const u = unitOf(q); return !u || u.possessed || !u.alive && u.mounted !== v.id; });
      if (lost.length) {
        const wheel = lost.includes(C.men[0]), boarding = C.state === 'call' || C.state === 'board';
        for (const q of lost) { q.air = null; prod(q); }
        C.men = C.men.filter((q     ) => !lost.includes(q));
        if (wheel && boarding) getDown();
        C.men.forEach((q     , i        ) => { q.air = { duty: 'crash', role: i ? 'hand' : 'driver' }; if (!mounted(q)) { q.state = 'new'; q.wantKey = ''; } prod(q); });
        C.asked = sim.time; C.hookAt = null; if (boarding) C.since = sim.time;
        if (!C.men.length) { event(sim, AIR, 'crash', 'The crash crew are lost to the tender: the bell goes again.', v); return; }
      }
    }
    switch (C.state) {
      case 'call': {
        climbIn('call');
        if (!mounted(C.men[0])) break;
        if (!C.men.every(mounted) && sim.time - C.since < CRASH.late) break;
        for (const q of C.men.slice()) if (!mounted(q)) { q.air = null; prod(q); C.men = C.men.filter((x     ) => x !== q); }
        /* She is still to come: to stand by at the first link well beyond the approach-end cable. She will stop short
           of it, and from there the tender comes back up the runway to her without crossing her tapes. Beside the
           link and not on it, `by` metres toward her end of the runway, on the grass at the strip's edge: the holding
           point itself is where departures are held for her, and the tender stood among them. (She is down already,
           or gone: there is nothing to stand by for, and what is to be done is seen from where the tender is.) */
        if (['inbound', 'final', 'goaround', 'rollout'].includes(B.phase)) {
          const g = approachCable(AIR, rw), L = linkAhead(rw, g ? g.x + d * 150 : rw.thr + d * 600, 0), H = AIR.graph.nodes['H' + L];
          const by = { x: H.x - d * CRASH.by, y: H.y + 4 };
          C.link = L;
          drivePath(sim, v, fromBay(sim, AIR, v, { x: by.x, y: AB.taxiway.y - AB.taxiway.w / 2 - 6 }, 'T' + L, p).concat([by]));
          event(sim, AIR, 'crash', 'The crash tender is away to stand by beside holding point ' + LINKS[L] + '.', v);
        } else if (B.phase === 'stuck') event(sim, AIR, 'crash', 'The crash tender is away to ' + p.callsign + '.', v);
        go('standby');
        break;
      }
      case 'standby': {
        /* she was drawn off before they got away (the tug's man lifted her hook himself): only her cable is left */
        if (!['inbound', 'final', 'goaround', 'rollout', 'stuck'].includes(B.phase)) { C.freed = true; go('board'); break; }
        if (B.phase !== 'stuck') break;
        /* to her, from the link beyond her, on the taxiway's side of the runway */
        /* (any link that is not behind her tail will do: the tapes lie from her hook back to the sheaves) */
        /* (one who has run off the runway's end is come to from the runway, short of her, and on the map) */
        const beyond = alongOf(rw, p.x) > rw.len + 5;
        const L = linkAhead(rw, p.x, -8), to = { x: clamp(p.x + d * (beyond ? -14 : 6), 10, sim.map.w - 10), y: p.y + CRASH.side }, far = !beyond && Math.abs(AIR.graph.nodes['R' + L].x - p.x) > 70;
        const pts = fromBay(sim, AIR, v, far ? { x: p.x + d * 45, y: p.y + CRASH.side } : to, 'R' + L, p); if (far) pts.push(to);
        drivePath(sim, v, pts); C.tries = 0;
        go('toher');
        break;
      }
      case 'toher': {
        /* (sent three times and still short of her: it can get no nearer, and its crew go to her on foot from there) */
        const stopped = short(7);
        if (stopped && (C.tries = (C.tries || 0) + 1) <= 3) { drivePath(sim, v, [{ x: v.driveTo.x, y: v.driveTo.y }]); C.since = sim.time; break; }
        if (!stopped && !arrived(v, 7) || (v.speedNow || 0) > .3) break;
        v.path = []; getDown();
        event(sim, AIR, 'crash', stopped ? 'The crash tender can get no nearer ' + p.callsign + ': its crew go to her on foot.' : 'The crash tender is beside ' + p.callsign + ': its crew run out a hose and stand by her.', v);
        go('attend');
        break;
      }
      case 'attend': {
        /* her hook is lifted off when she is held by something else: the tug's bar; or, a practice engagement, her own
           brakes, after a look round her */
        const G = AIR.tug, g = C.cable, on = !!g && g.by === p.id;            /* (`on`: a gear has her hook) */
        const ready = C.kind === 'practice' ? sim.time - C.since > 25 : !!G && G.p === p && G.state === 'hitched';
        if (ready && !C.freeing) { C.freeing = true; C.hookAt = null; for (const q of C.men) prod(q); }
        if (C.freeing && !C.freed) {
          const hand = C.men[C.men.length - 1];
          /* (no gear has her: there is nothing to lift, or somebody has lifted it. Not said as if it were done here.) */
          if (!on) C.freed = true;
          else {
            /* the twelve seconds are of a man being under her tail, counted while he is there */
            if (there(hand, 'crash:hook')) { if (C.hookAt == null) C.hookAt = sim.time; } else C.hookAt = null;
            if (C.hookAt != null && sim.time - C.hookAt >= CRASH.unhook) {
              FLT.arrestFree(g);
              p.hook = 0; C.freed = true;
              event(sim, AIR, 'crash', 'Her hook is lifted off the pendant: ' + p.callsign + ' is free of the cable.', p);
              if (C.kind === 'practice') { B.freed = true; B.cable = null; B.phase = 'rollout'; B.since = sim.time; B.exit = null; B.noseDown = true; B.vacateTold = false; }
              for (const q of C.men) prod(q);
            }
          }
        }
        /* and when she has been drawn (or has taxied) clear, the crew go to wind the cable in */
        if (C.freed && B.stuck && Math.hypot(p.x - B.stuck.x, p.y - B.stuck.y) > CRASH.clear || C.freed && !B.stuck) go('board');
        break;
      }
      case 'board': {
        climbIn('board');
        if (!mounted(C.men[0])) break;
        /* The others are waited for 70 s, and longer while they are still coming: the man from the far reel walks
           back across the runway, 80 m to the tender on the link and 140 m to the taxiway. Waited for a flat 70 s, it
           drove off with him 2 m from its door and he walked home alone. One who has come no nearer in 20 s is not
           coming, nor is anyone after CRASH.lost. */
        if (!C.near || C.near.since !== C.since) C.near = { since: C.since };
        const coming = (q     ) => {
          const u = q && unitOf(q); if (!u || !u.alive || mounted(q)) return false;
          const d = Math.hypot(u.x - v.x, u.y - v.y), w = C.near[q.unit];
          if (!w || d < w.d - 1) { C.near[q.unit] = { d, t: sim.time }; return true; }
          return sim.time - w.t < 20;
        };
        const still = C.men.concat(C.pilot ? [C.pilot] : []).filter(coming).length > 0;
        if (!(C.men.every(mounted) && (!C.pilot || mounted(C.pilot))) && (sim.time - C.since < 70 || still && sim.time - C.since < CRASH.lost)) break;
        for (const q of C.men.slice()) if (!mounted(q)) { q.air = null; prod(q); C.men = C.men.filter((x     ) => x !== q); }
        /* to a cable that is out, if there is one (hers, or any other left so); else home */
        const g = loose();
        if (g) {
          /* out beyond the sheave on the taxiway's side, clear of the tape that lies across the runway, and along to
             the reel */
          C.cable = g;
          const reel = { x: g.x - d * 8, y: g.y + g.half + 6 };
          C.reel = reel;
          drivePath(sim, v, reelWay(sim, AIR, v, reel, C)); C.tries = 0;
          go('toreel');
        } else { fieldHome(sim, AIR, v); C.tries = 0; go('home'); }
        break;
      }
      case 'toreel': {
        /* (sent three times and still short of the reels, something standing on its place: the crew get down where
           they are and walk to them) */
        /* (sent again by its way from where it stands, not straight at the reel across whatever lies between) */
        const stopped = short(8);
        if (stopped && (C.tries = (C.tries || 0) + 1) <= 3) { drivePath(sim, v, C.reel ? reelWay(sim, AIR, v, C.reel, C) : [{ x: v.driveTo.x, y: v.driveTo.y }]); C.since = sim.time; break; }
        if (!stopped && !arrived(v, 8) || (v.speedNow || 0) > .3) break;
        v.path = []; getDown();
        event(sim, AIR, 'crash', stopped ? 'The crash tender can get no nearer the reels: its crew walk to them.' : C.walk && C.walk.aside ? 'The grass will not bear the crash tender and aircraft are held on ' + LINKS[C.walk.L] + ': it waits on the taxiway beside it, off the strip, and its crew walk to the reels.'
          : C.walk ? 'The grass will not bear the crash tender: it stops on ' + LINKS[C.walk.L] + ' and its crew walk to the reels.' : 'The crash crew are at the cable\'s reels to wind it in.', v);
        go('rewind');
        break;
      }
      case 'rewind': {
        const g = C.cable;
        if (!g || g.state === 'ready') { go('board'); break; }
        /* each man winds his own reel: with one of them there the tape comes in at half the rate */
        const n = C.men.filter((q     , i        ) => there(q, 'crash:reel:' + i)).length;
        if (!n) break;
        if (FLT.arrestRewind(g, .25 * (n >= 2 ? 1 : .5))) { event(sim, AIR, 'crash', 'The cable is wound in and lies rigged across the runway again.'); go('board'); }
        break;
      }
      case 'home': {
        /* (stopped somewhere that is not home: sent again. Still rolling to a stop on its slot is not that. After
           four goes it is left where it stands and its crew walk: a bay it cannot get into, with a vehicle left in
           it, must not hold the emergency open for ever) */
        /* (Astray by where it STANDS, whatever way it still holds: a driver stopped by a hull he cannot get round
           keeps his way and his intent for ever, and "no way left" never comes. Forty seconds within three metres
           is a stop.) */
        if (!C.homeAt || C.homeAt.s !== C.state || Math.hypot(v.x - C.homeAt.x, v.y - C.homeAt.y) > 3) C.homeAt = { x: v.x, y: v.y, t: sim.time, s: C.state };
        const astray = sim.time - C.since > 40 && (v.speedNow || 0) < .1 && !arrived(v, 6) && (sim.time - C.homeAt.t > 40 || !v.homeLine && (!v.path || !v.path.length));
        if (astray && (C.tries || 0) < 4) { fieldHome(sim, AIR, v); C.since = sim.time; C.tries = (C.tries || 0) + 1; break; }
        /* (...but never on the runway's strip, where it would keep the runway closed: it is driven off to the grass
           at the strip's edge first) */
        if (astray && !C.aside && Math.abs(v.y - AB.runway.y) < AB.hold + 2) { C.aside = true; drivePath(sim, v, [{ x: v.x - d * 14, y: AB.runway.y + AB.hold + 9 }]); C.since = sim.time; break; }
        if (C.aside && sim.time - C.since < 60 && Math.abs(v.y - AB.runway.y) < AB.hold) break;
        if (!astray && !C.aside && !parked(sim, v, 6)) break;
        v.path = [];
        for (const q of C.men) { const u = unitOf(q); if (u && u.mounted === v.id) sim.placeDismount(u, v); q.state = 'new'; q.wantKey = ''; q.air = null; prod(q); }
        if (C.pilot) { const q = C.pilot, u = unitOf(q); if (u && u.mounted === v.id) sim.placeDismount(u, v); q.state = 'new'; q.wantKey = ''; q.air = { duty: 'fly', craft: p, step: 'debrief', until: sim.place.clock + .25 }; prod(q); }
        C.men = []; C.pilot = null;
        event(sim, AIR, 'crash', !C.aside && arrived(v, 6) ? 'The crash tender is home.' : 'The crash tender cannot get home and is left where it stands.', v);
        if (C.aside || !arrived(v, 6)) AIR.stats.shortcuts = (AIR.stats.shortcuts || 0) + 1;
        C.state = 'done';
        break;
      }
    }
  }

  /* ---- the tug ---- */

  /* A crew chief is called for the tug: for a jet (`p`), or, with none, to fetch home a tug left standing somewhere. */
  function tugCall(sim     , AIR     , p     )          {
    const G = AIR.tug; if (!G || G.state !== 'idle' || !sim.towHitch || AIR.crewless) return false;
    const chiefs = AIR.men.groundcrew || [];
    const mine = (c     ) => { const u = c && sim.unitById(c.unit); return !!u && u.alive && !u.possessed && !u.mounted && !c.air; };
    const q = (p ? [chiefs[p.base.i]] : []).concat(chiefs).find(mine);
    if (!q) return false;
    G.q = q; G.p = p || null; G.state = 'cab'; G.since = sim.time; G.at = null; G.self = false; G.tries = 0; G.said = false; G.flip = false; if (p) G.noFetch = false; q.air = { duty: 'tug' }; prod(q);
    event(sim, AIR, 'crash', !p ? 'A crew chief goes to fetch the tug home.' : 'A crew chief runs for the tug: ' + p.callsign + (p.base.phase === 'towed' ? ' is standing on its bar.' : ' is to be drawn off the runway.'), G.v);
    return true;
  }
  /* Where the tug's man is going on foot: its cab; her nose wheel, to clamp the bar's head onto it and, on her stand,
     to let it go; her hook, if there is nobody else to lift it off. */
  function tugWant(sim     , AIR     , q     ) {
    const G = AIR.tug; if (!G || G.q !== q) return null;
    const v = G.v, p = G.p;
    const cab = (doing        ) => { const d = sim.placeDoor(v, 'driver'); return { key: 'tug:cab:' + G.state + ':' + Math.round(v.x) + ':' + Math.round(v.y), at: d, face: d.face, pose: 'stand', plain: true, run: G.state === 'cab' && !!p, doing }; };
    if (!p) return G.state === 'cab' || G.state === 'aboard' ? cab(G.state === 'cab' ? 'to the tug, to take it home' : 'back to his seat, to take the tug home') : null;
    const K = root.CinderFlight.GEAR[p.model];
    switch (G.state) {
      case 'cab': return cab('to the tug: ' + p.callsign + (p.base.phase === 'towed' ? ' is standing on its bar' : ' is in the cable'));
      case 'tobar': case 'hitch': case 'tocast': {
        const w = round(p, K.base + .2, 1);
        return { key: 'tug:nose:' + p.id, at: w, face: w.face, pose: 'kneel', plain: true, doing: G.state === 'tocast' ? 'letting the bar go from her nose wheel' : 'clamping the bar to her nose wheel' };
      }
      case 'hitched': {
        const g = p.base.cable, hk = g && g.by === p.id ? g.hook : null;
        if (hk && G.self) return { key: 'tug:hook', at: { x: hk.x, y: hk.y + 1.1 }, face: N, pose: 'kneel', plain: true, doing: 'lifting her hook off the pendant himself' };
        return cab('back to his seat, to draw ' + p.callsign + ' off');
      }
    }
    return null;
  }
  function tugStep(sim     , AIR     ) {
    const G = AIR.tug, FLT = root.CinderFlight; if (!G) return;
    const v = G.v;
    if (G.state === 'idle') {
      /* one stopped on the runway that nobody has come for yet (no chief was free when she stopped), or one left
         standing on the bar (the man who was drawing her is dead, or the player has taken him); or the tug itself,
         left somewhere that is not its bay with nothing on its bar (its man lost after he had let her go: it stood
         in front of her stand, and her pilot's walk round her stopped at it) */
      const left = G.p && ['stuck', 'towed'].includes(G.p.base.phase) ? G.p : null;
      if (!left) G.p = null;
      const p = left || AIR.jets.find((x     ) => x.base.phase === 'stuck' && !x.base.practice);
      if (p) { if (sim.time - (G.asked || 0) > 5) { G.asked = sim.time; tugCall(sim, AIR, p); } }
      else if (!G.noFetch && v.placeSlot && Math.hypot(v.x - v.placeSlot.x, v.y - v.placeSlot.y) > 8 && sim.time - (G.asked || 0) > 20) { G.asked = sim.time; tugCall(sim, AIR, null); }
      return;
    }
    const p = G.p, q = G.q, u = sim.unitById(q.unit);
    /* his man is gone: the tug stands where it is, with whatever is on its bar, until another comes for it */
    /* (a man at a wheel is not "alive" as a man on foot: places.js placeMount) */
    if (!u || u.possessed || !u.alive && u.mounted !== v.id) { q.air = null; prod(q); G.q = null; G.state = 'idle'; G.since = sim.time; G.asked = sim.time; G.at = null; G.self = false; return; }
    const go = (state        ) => { G.state = state; G.since = sim.time; G.at = null; prod(q); };
    const aboard = () => u.mounted === v.id;
    const getDown = () => { if (aboard() && sim.placeDismount(u, v)) { q.state = 'new'; q.wantKey = ''; } prod(q); };
    const climbIn = () => aboard() || there(q, 'tug:cab:' + G.state + ':' + Math.round(v.x) + ':' + Math.round(v.y)) && !!sim.placeMount(u, v, true) && (q.state = 'aboard', true);
    const stoodDown = () => { if (aboard()) sim.placeDismount(u, v); q.state = 'new'; q.wantKey = ''; q.air = null; prod(q); G.q = null; G.p = null; G.tries = 0; G.self = false; G.short = false; G.way = null; G.aside = false; G.said = false; G.state = 'idle'; G.since = sim.time; G.at = null; };
    /* with nothing to draw (she is on her stand and let go, or the tug was fetched from where it was left): into its
       seat, and home */
    if (!p && G.state !== 'home') {
      if (!climbIn()) { if (sim.time - G.since > CRASH.lost) { AIR.stats.shortcuts = (AIR.stats.shortcuts || 0) + 1; G.asked = sim.time; stoodDown(); } return; }
      /* (from her stand it goes on out of the stand's front: the stand it has just drawn her onto, or, fetched by
         another man, whichever stand it was left in front of. Without that the fetched tug's way home began back
         through the jet it stood nose to nose with, and it was left there after four goes.) */
      let k = G.state === 'aboard' && G.st != null ? G.st : null;
      if (k == null) { let near = 30; for (const st of sim.place.field.stands) { const dd = Math.hypot(st.x - v.x, st.y - v.y); if (dd < near) { near = dd; k = st.k; } } }
      fieldHome(sim, AIR, v, k != null ? AIR.graph.nodes['TS' + k] : undefined); G.st = null; G.tries = 0;
      go('home');
      return;
    }
    const B = p ? p.base : null, K = p ? FLT.GEAR[p.model] : null;
    /* A job done on foot takes its time from his being at it: seconds he has been there (less than nought while he
       is on his way). The long stop is for a man who cannot get there at all (CRASH.lost): it is counted, and the
       edition's test holds the count at nought. */
    const worked = (key        ) => {
      if (there(q, key)) { if (G.at == null) G.at = sim.time; return sim.time - G.at; }
      G.at = null;
      if (sim.time - G.since > CRASH.lost) { AIR.stats.shortcuts = (AIR.stats.shortcuts || 0) + 1; return 1e9; }
      return -1;
    };
    const c = p ? Math.cos(p.angle) : 1, s = p ? Math.sin(p.angle) : 0;
    /* with the bar on, the tug's centre is this far ahead of her main wheels: her wheelbase, the bar, and from the
       tug's hitch to its middle */
    const back = (v.w || 4.6) / 2 + .2, ahead = (K ? K.base : 0) + CRASH.bar + back;
    /* The tow's way to her stand from a node of the taxi graph: along the graph, and on through her stand until her
       main wheels are on its mark; its corners rounded to ten metres (towbar.ts TOW.way), since the battle's driving
       turns a tug in three or four and at that her nose wheel is hard over on its stops (the least for this bar on a
       viper is 8.3 m). */
    const towWay = (from        ) => {
      const nodes = AIR.graph.nodes, pts = routeOf(AIR.graph, from, 'S' + B.homeStand).map((id        ) => ({ x: nodes[id].x, y: nodes[id].y }));
      const a = pts[pts.length - 2] || v, b = pts[pts.length - 1], len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      pts.push({ x: b.x + (b.x - a.x) / len * ahead, y: b.y + (b.y - a.y) / len * ahead });
      /* (and its first corner from the way the tug faces, rounded as the rest: a point on along its heading as far as
         that arc wants, twice the tangent, at most a right angle's. Given only where it stood, the tow's first leg ran
         63 m down the runway with the tug backed up to her nose 70 degrees askew, and the battle's driving, steering for
         that leg's far end, came round on a 33 m arc: it drew her 23 m across the runway and over its edge into the
         loam, bogged there with her on the bar, and she was let go 344 m short of her stand.) */
      const ha = v.angle || 0, hx = Math.cos(ha), hy = Math.sin(ha), q0 = pts[0] || b, qx = q0.x - v.x, qy = q0.y - v.y, ql = Math.hypot(qx, qy);
      const turn = ql > 1 ? Math.abs(Math.atan2(hx * qy - hy * qx, hx * qx + hy * qy)) : 0, L = Math.min(2 * 10 * Math.tan(Math.min(turn, Math.PI / 2) / 2), ql / 2);
      const lead = turn > .1 ? [{ x: v.x + hx * L, y: v.y + hy * L }] : [];
      const way = S.towModel && S.towModel.way ? S.towModel.way([{ x: v.x, y: v.y }].concat(lead, pts), 10) : { pts, least: 0 };
      drivePath(sim, v, way.pts); G.way = v.path; G.swapAt = null; G.least = way.least;
    };
    /* Round in front of her, and backed up to her nose. She lies in the cable with her tapes in a V behind her, so
       the tug comes from the link beyond her, up the runway toward her on the far side from the tender, turns
       across her bows in a half circle of its own turning circle, runs `lead` metres past its place, and backs to
       it: a tug is always backed up to a bar. (`G.flip`: by the other side, when the first has something on it.) */
    const approach = () => {
      const L = linkAhead(B.rw, p.x, 70), T0 = { x: p.x + c * ahead, y: p.y + s * ahead }, r = CRASH.lane / 2;
      const nx = -s, ny = c, side = (ny > 0 ? -1 : 1) * (G.flip ? -1 : 1);       /* (nx, ny) is across her; `side` picks the far side from the taxiway */
      const O = { x: T0.x + c * CRASH.lead + nx * side * r, y: T0.y + s * CRASH.lead + ny * side * r };
      const lane = (f        ) => ({ x: T0.x + c * f + nx * side * CRASH.lane, y: T0.y + s * f + ny * side * CRASH.lane });
      const pts = fromBay(sim, AIR, v, lane(60), 'R' + L, p);
      pts.push(lane(CRASH.lead));
      for (let k = 1; k <= 5; k++) { const t = Math.PI * k / 6; pts.push({ x: O.x + r * (Math.cos(t) * nx * side - Math.sin(t) * c), y: O.y + r * (Math.cos(t) * ny * side - Math.sin(t) * s) }); }
      pts.push({ x: T0.x + c * CRASH.lead, y: T0.y + s * CRASH.lead }, T0);
      drivePath(sim, v, pts); G.T0 = T0;
    };
    switch (G.state) {
      case 'cab': {
        if (!climbIn()) { if (sim.time - G.since > 300) { q.air = null; prod(q); G.q = null; G.asked = sim.time; go('idle'); } break; }
        /* (another man, come for a tug left standing with her on its bar: he goes on from there) */
        if (sim.towOf && sim.towOf(p)) { go('hitched'); break; }
        approach(); G.tries = 0;
        go('go');
        break;
      }
      case 'go': {
        const T0 = G.T0, off = Math.hypot(v.x - T0.x, v.y - T0.y);
        if (sim.time - G.since > 45 && (!v.path || !v.path.length) && off > 2.5) {
          /* Stopped short of its place: sent again, straight. Six goes and it is not getting there: something stands
             where it has to be. That is said (once) and counted, the tug is NOT taken to have arrived, and it tries
             by her other side; and so on, turn about, for as long as she lies there. */
          G.tries = (G.tries || 0) + 1; G.since = sim.time;
          if (G.tries % 6) drivePath(sim, v, [{ x: T0.x + c * 7, y: T0.y + s * 7 }, { x: T0.x, y: T0.y }]);
          else {
            if (!G.said) { G.said = true; AIR.stats.shortcuts = (AIR.stats.shortcuts || 0) + 1; event(sim, AIR, 'crash', 'The tug cannot get to ' + p.callsign + '\'s nose: something stands in its way. It tries by her other side.', v); }
            G.flip = !G.flip; approach();
          }
          break;
        }
        if (v.path && v.path.length || (v.speedNow || 0) > .2 || off > 2.5) break;
        /* stopped in front of her, the bar lying behind the tug toward her nose: he gets down to put it on */
        v.path = []; getDown();
        event(sim, AIR, 'crash', 'The tug is backed up to ' + p.callsign + ': its man gets down to put the bar on.', v);
        go('tobar');
        break;
      }
      case 'tobar': {
        /* at her nose wheel he swings the bar's head across onto its axle: from now she is on the bar. (A bar that
           will not reach is not put on: towbar.ts refuses it, and the tug is brought up again.) */
        if (worked('tug:nose:' + p.id) < 0) break;
        if (!sim.towHitch(v, p, { bar: CRASH.bar, nose: K.base, back }) && !(sim.towOf && sim.towOf(p))) { approach(); G.tries = 0; go('go'); break; }
        event(sim, AIR, 'crash', 'The bar goes on ' + p.callsign + '\'s nose wheel.', p);
        G.state = 'hitch'; G.since = sim.time;                 /* (he stays where he is: the clamping is his next half minute) */
        break;
      }
      case 'hitch': { if (worked('tug:nose:' + p.id) >= CRASH.hitch) { G.self = false; go('hitched'); } break; }
      case 'hitched': {
        /* Held on the bar: now her hook can come off. The crash crew's hand lifts it (crashStep, 'attend') while the
           tug's man goes back to his seat; with no crew beside her, or none of them at it after two and a half
           minutes, he goes under her tail and lifts it himself. */
        const g = B.cable, C = AIR.crash;
        if (g && g.by === p.id) {
          const crew = !!C && C.p === p && C.state === 'attend' && C.men.length > 0;
          if (!G.self && (!crew || sim.time - G.since > 150)) { G.self = true; G.since = sim.time; G.at = null; getDown(); }
          if (G.self && worked('tug:hook') >= CRASH.unhook) {
            FLT.arrestFree(g); p.hook = 0; if (C && C.p === p) C.freed = true;
            event(sim, AIR, 'crash', 'Her hook is lifted off the pendant by the tug\'s man: ' + p.callsign + ' is free of the cable.', p);
            G.since = sim.time; G.at = null; prod(q);
          }
          break;
        }
        if (!climbIn()) break;
        const k = B.homeStand != null && B.phase === 'towed' ? B.homeStand : standFor(sim, AIR, p);
        B.homeStand = k;
        /* off by the next link ahead of her; or, taken up again part of the way home, from where they are */
        const from = B.phase === 'towed' ? joinNode(AIR, v, 'S' + k) : 'R' + linkAhead(B.rw, p.x, 30);
        towWay(from);
        if (B.phase !== 'towed') event(sim, AIR, 'crash', 'The tug draws ' + p.callsign + ' off the runway by ' + LINKS[from.slice(1)] + ', for stand ' + (k + 1) + '.', v);
        B.phase = 'towed'; B.since = sim.time; B.vacated = false; G.tries = 0;
        go('tow');
        break;
      }
      case 'tow': {
        const st = sim.place.field.stands[B.homeStand], off = Math.hypot(p.x - st.x, p.y - st.y), has = !!(v.path && v.path.length);
        if (off > 1.2) {
          /* The battle's driving has put a way of its own in place of the tow's (it met a hull, and is going round it
             or backing off): its ways turn in three or four metres and make straight for the last point. When it
             has got eight metres on, or has stood three quarters of a minute getting nowhere, the tug is given the
             taxi graph's way again from where it is: a go. */
          let spent = false;
          if (has && v.path !== G.way) {
            if (!G.swapAt) { G.swapAt = { x: v.x, y: v.y, t: sim.time }; break; }
            const on = Math.hypot(v.x - G.swapAt.x, v.y - G.swapAt.y) > 8, late = sim.time - G.swapAt.t > 45;
            if (!on && !late) break;
            if ((G.tries || 0) < 5) { G.tries = (G.tries || 0) + 1; towWay(joinNode(AIR, v, 'S' + B.homeStand)); G.since = sim.time; break; }
            spent = true;
          }
          if (!spent) {
            if (has || (v.speedNow || 0) > .1) break;
            /* stopped short of her mark with no way left: again from where they are */
            if (sim.time - G.since < 6) break;
            if ((G.tries || 0) < 5) { G.tries = (G.tries || 0) + 1; towWay(joinNode(AIR, v, 'S' + B.homeStand)); G.since = sim.time; break; }
          }
          /* five goes: she is let go where she stands, and it is said and counted. (A tow that stood for ever kept
             every taxi request answered "aircraft under tow".) */
          if (!G.short) { G.short = true; AIR.stats.shortcuts = (AIR.stats.shortcuts || 0) + 1; event(sim, AIR, 'crash', 'The tug cannot get ' + p.callsign + ' onto her mark: she is let go ' + Math.round(off) + ' m short of it.', p); }
        }
        v.path = [];
        if ((v.speedNow || 0) > .15) break;
        /* on her mark: he gets down to let her go */
        getDown();
        go('tocast');
        break;
      }
      case 'tocast': {
        if (worked('tug:nose:' + p.id) < CRASH.cast) break;
        const st = sim.place.field.stands[B.homeStand];
        sim.towCast(v, true);                                  /* her nose wheel is let go; the bar stays on the tug */
        FLT.wingPark(sim, p, p.x, p.y, p.angle);
        stood(sim, AIR, p, st);
        event(sim, AIR, 'crash', G.short ? p.callsign + ' is let go where she stands: her hydraulics are for the fitters.' : p.callsign + ' is on stand ' + (st.k + 1) + ': her hydraulics are for the fitters.', p);
        /* (his business with her is done: from here the tug has nothing to draw) */
        G.st = G.short ? null : st.k; G.p = null;
        go('aboard');
        break;
      }
      case 'home': {
        /* (stopped somewhere that is not home: sent again; and after four goes, left where it is and walked from) */
        if (!G.homeAt || G.homeAt.q !== G.q || Math.hypot(v.x - G.homeAt.x, v.y - G.homeAt.y) > 3) G.homeAt = { x: v.x, y: v.y, t: sim.time, q: G.q };
        const astray = sim.time - G.since > 40 && (v.speedNow || 0) < .1 && !arrived(v, 6) && (sim.time - G.homeAt.t > 40 || !v.homeLine && (!v.path || !v.path.length));
        if (astray && (G.tries || 0) < 4) { fieldHome(sim, AIR, v); G.since = sim.time; G.tries = (G.tries || 0) + 1; break; }
        if (astray && !G.aside && Math.abs(v.y - AB.runway.y) < AB.hold + 2) { G.aside = true; drivePath(sim, v, [{ x: v.x, y: AB.runway.y + AB.hold + 9 }]); G.since = sim.time; break; }
        if (G.aside && sim.time - G.since < 60 && Math.abs(v.y - AB.runway.y) < AB.hold) break;
        if (!astray && !G.aside && !parked(sim, v, 6)) break;
        /* (left more than a bay's width from its slot: said and counted, and nobody is sent for it again today) */
        if (G.aside || astray && Math.hypot(v.x - v.placeSlot.x, v.y - v.placeSlot.y) > 8) { AIR.stats.shortcuts = (AIR.stats.shortcuts || 0) + 1; event(sim, AIR, 'crash', 'The tug cannot get home and is left where it stands.', v); G.noFetch = true; }
        v.path = [];
        stoodDown();
        break;
      }
    }
  }
  /* A practice engagement, asked for from the board: the next flight home with a hook among it sends its last jet into
     the cable with nothing wrong with her. Asked again, it is cancelled. */
  P.airbasePractice = function (         ) {
    const AIR = this.airbase; if (!AIR || !AIR.cables.length || !hooked(AIR)) return false;
    AIR.practiceNext = !AIR.practiceNext;
    return AIR.practiceNext;
  };

  /* ==== THE RUN ===================================================================================================== */

  /* What the field burns and drops has to come up the road. Twice a day one of the base's drivers takes his lorry out
     of the main gate and down the supply route off the map (to the railhead, where the campaign's tonnage comes in),
     is gone the best part of an hour, and comes back with bombs for the dump and drummed fuel: he drives it round to
     the dump, it is unloaded, and he takes it home to the park. The dump's stock is what the armourers arm from and the
     tanks' what the bowsers fill from (above), so a run that does not happen (no driver free, his lorry in the
     reaction force's hands) is, a day or two on, jets standing on their stands unarmed. */
  const RUN = { at: [7.6, 13.6], away: .9, unload: 50, bring: { airmun: 8, fuel: 6000 }, most: { airmun: 40 } };
  function runWant(sim     , AIR     , q     ) {
    const R = AIR.run; if (!R || R.driver !== q || R.state !== 'cab') return null;
    const d = sim.placeDoor(R.v, 'driver');
    return { key: 'run:cab', at: d, face: d.face, pose: 'stand', plain: true, doing: 'to his lorry: the run to the railhead for the field\'s bombs and fuel' };
  }
  function runStep(sim     , AIR     ) {
    const PL = sim.place, hour = sim.placeHour(), clock = PL.clock, day = Math.floor(clock / 24), O = PL.origin || { x: 0, y: 0 };
    const exit = { x: O.x + 80, y: sim.map.h - 6 };
    let R = AIR.run;
    if (!R) {
      const k = RUN.at.findIndex((t        , i        ) => hour >= t && hour < t + .5 && AIR.runDone !== day + ':' + i);
      if (k < 0) return;
      AIR.runDone = day + ':' + k;
      const driver = (AIR.men.driver || []).slice(1).find((q     ) => { const u = q && sim.unitById(q.unit); return u && u.alive && !u.possessed && !q.air && sim.vehicles.some((x     ) => x.id === 'lorry-' + q.index && x.hp > 0 && !x.editorRemoved); });
      if (!driver) { event(sim, AIR, 'run', 'No driver is free for the run to the railhead: the dump is not filled today.'); return; }
      R = AIR.run = { driver, v: sim.vehicles.find((x     ) => x.id === 'lorry-' + driver.index), state: 'cab', since: sim.time };
      driver.air = { duty: 'run' }; prod(driver);
      event(sim, AIR, 'run', 'A lorry is going down the road to the railhead for the field\'s bombs and fuel.', R.v);
    }
    const v = R.v, q = R.driver, u = sim.unitById(q.unit), go = (state        ) => { R.state = state; R.since = sim.time; };
    switch (R.state) {
      case 'cab': {
        if (there(q, 'run:cab') && sim.placeMount(u, v, true)) { q.state = 'aboard'; driveTo(sim, v, exit); go('out'); }
        else if (sim.time - R.since > 300) { q.air = null; prod(q); AIR.run = null; }
        break;
      }
      case 'out': case 'in': case 'home': {
        if (sim.time - R.since > 30 && !v.homeLine && (!v.path || !v.path.length) && !arrived(v, 9) && !(R.state === 'home' && parked(sim, v, 4))) { driveTo(sim, v, v.driveTo); R.since = sim.time; break; }
        if (!(R.state === 'home' ? parked(sim, v, 4) : arrived(v, 7))) break;
        v.path = [];
        if (R.state === 'out') { v.editorRemoved = true; R.backAt = clock + RUN.away; go('away'); }
        else if (R.state === 'in') go('unload');
        else {
          sim.placeDismount(u, v); q.state = 'new'; q.wantKey = ''; q.air = null; prod(q); AIR.run = null;
          event(sim, AIR, 'run', 'The lorry from the railhead is back on the park.', v);
        }
        break;
      }
      case 'away': {
        if (clock < R.backAt) break;
        v.editorRemoved = false; v.x = exit.x; v.y = exit.y; v.angle = N; v.speedNow = 0;
        const bay = PL.field.bays[0];
        driveTo(sim, v, { x: bay.x, y: AB.road.y }); go('in');
        event(sim, AIR, 'run', 'The lorry from the railhead comes in at the main gate\'s road, for the bomb dump.', v);
        break;
      }
      case 'unload': {
        if (sim.time - R.since < RUN.unload) break;
        AIR.stock.airmun = Math.min(RUN.most.airmun, AIR.stock.airmun + RUN.bring.airmun);
        AIR.stock.fuel = Math.min(AB.fuel.kg * AB.fuel.tanks.length, AIR.stock.fuel + RUN.bring.fuel);
        AIR.stats.runs2 = (AIR.stats.runs2 || 0) + 1;
        driveHome(sim, v); go('home');
        event(sim, AIR, 'run', 'Unloaded at the dump: ' + AIR.stock.airmun + ' loads of bombs and ' + Math.round(AIR.stock.fuel / 1000) + ' t of fuel on the field.', v);
        break;
      }
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
