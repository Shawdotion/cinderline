/* GENERATED from src/firing-range.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* firing-range.ts (The range): a range to shoot on, as a place of its own.

   The base has a range (range.ts: men in details through practices at a gallery of Figure 11s), and a man of the battle
   can be taken in first person (possess.ts, pov-control.ts). What nobody could do was walk up to a bench, take a rifle
   off it, look it over, put a magazine in it, try another sight, and shoot at things that ring, fall, run and walk. Here
   is the ground for that, laid from the battle's own pieces.

   WHAT IS LAID
     THE SHED       an open-sided roof over the tables: two benches of long guns, each lying on its side as a range lays
                    them, unloaded, muzzle down the range, its magazines filled beside it; a bench of pistols; the optics
                    bench (sights in their boxes, guns.ts and attach.ts fit them); and the ammunition point, a counter
                    with its NCO behind it and the ammunition boxes stacked at his back.
     THE RANGE HOUSE   a roofed building of six 25 m bays: a bench at each bay's firing point, a booth's partitions
                    between bays, a target on a carrier that runs on an overhead rail from 3 m to 25 m, steel baffles
                    under the roof and a steel trap at the end, lit by its own lamps.
     THE LINE       ten lanes outdoors, a bench at each firing point, side berms and a stop butt of earth at 660 m: paper
                    for zeroing and grouping at 25 m and 100 m, steel at 100 to 600 m, pop-ups, a moving target on its
                    rail at 150 m behind a mantlet, and the frames' ground between 180 and 380 m (range-targets.ts lays
                    the targets, the frames come from machines.ts).
     THE MEN        a shooter at the tables with nothing in his hands (the bases' own u.routine.unarmed) and his pouches
                    empty, and the ammunition NCO behind his counter. Everyone else the skirmish made is let go.

   WHAT IT IS MADE OF: objects (sim.object: what rounds and men meet), ground items with bodies (guns.ts gunLay, things.ts),
   the men the battle made. Every object of the range is drawn by gl-range.ts (o.drawnBy 'range', o.rangeLook).

   THE CONTRACT
     S.firingRangeModel                   the layout's figures
     S.firingRangeSettings(spec) -> settings for launchOperation (a skirmish with `firingRange`)
     sim.firingRange                      { spec, line, lanes: [{i, y, bench, kinds}], house: {x0, x1, y0, y1, line, bays: [...]},
                                            tables: [{key, label, obj, items}], counter, shooter, nco, start }
     sim.rangeSpot(u, L) -> {x, y, z, yaw, roll, on}   where a gun he lays down at what he looks at (P.lookHit's) will lie
     sim.rangeItemLookedAt(u, eye, dir) -> item       the gun or magazine his look falls on within his reach
     S.gunLength(id)                      a gun's length over all (m)
   Determinism: nothing is drawn from the battle's stream. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath || Math;
  const W = S.weaponProfiles;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  const FR      = S.firingRangeModel = {
    on: true,
    map: 900,
    /* the shed and its tables (world metres; x down the range, y across it) */
    shed: { x0: 97.4, x1: 106.6, y0: 330.8, y1: 346.2, roof: 2.75 },
    tables: [
      { key: 'longA', label: 'Rifles', x: 100.0, y: 333.5, l: 1.5, w: 2.6, h: 0.9, guns: ['m4a1', 'ak74', 'akm', 'g3', 'mp5'] },
      { key: 'longB', label: 'Rifles', x: 100.0, y: 337.5, l: 1.5, w: 2.6, h: 0.9, guns: ['m110', 'dmr762', 'svd', 'sniper338', 'hunting308'] },
      { key: 'pistols', label: 'Pistols', x: 100.0, y: 341.0, l: 1.0, w: 1.6, h: 0.9, guns: ['m17', 'g17', 'beretta92', 'm1911a1', 'makarov'] },
      { key: 'optics', label: 'Optics', x: 100.0, y: 344.6, l: 1.0, w: 2.4, h: 0.9, guns: [] },
      /* (Sparks) the plasma carbine, on a table of its own by the counter, where a man coming off his mark walks up to it */
      { key: 'plasma', label: 'Plasma', x: 104.6, y: 337.4, l: 1.0, w: 1.1, h: 0.9, guns: ['torus1'] },
    ],
    /* the ammunition point: its counter, the NCO behind it, his boxes */
    counter: { x: 104.6, y: 333.6, l: 0.7, w: 2.0, h: 1.05 },
    start: { x: 98.85, y: 335.5, face: 0 },
    /* the range house: six bays, their firing points at `line`, targets from 3 to 25 m, the trap, the baffles */
    house: { x0: 84, x1: 126, y0: 298, y1: 314, wall: 0.3, h: 3.4, line: 95.9, bays: 6, bay: 2.5, by0: 298.5, door: { x: 88.5, w: 1.4 },
      near: 3, far: 25, trap: { x0: 122.4, x1: 125.75, h: 3.2 }, baffles: [103, 110, 117], rail: 2.55,
      /* its lamps (candela, EST: an indoor range's battens; the bake gives some 800 lux at the bench and 200 to 550 down
         the lanes): one over each third of every lane, a row over the firing points 1.5 m behind the line, and a row
         further back in the hall */
      lamps: { lane: 1500, line: 1200, hall: 1200, back: 0.4 } },
    /* the outdoor line: ten lanes, the benches' front edge at `line` */
    line: 119.0,
    lanes: { n: 10, y0: 370, dy: 4.5 },
    bench: { l: 0.65, w: 1.2, h: 0.95 },
    /* a bench's and a table's parts (m): its top's thickness, its legs' side and how far in from its edges, the shelf low
       between them (its height, thickness, inset): as the look always drew them */
    furniture: { top: 0.05, leg: 0.06, inset: 0.05, shelf: { z: 0.265, t: 0.03, inset: 0.04 } },
    berm: { north: 363.5, south: 416.5, t: 5, side: 3.6, butt: { x0: 772, x1: 792, h: 10 }, x0: 121 },
    stats: { built: 0 },
  };

  /* a gun's length over all (m; the makers' figures as recalled, a stock extended), for laying it on a bench */
  const LEN                         = { m4a1: 0.84, ar15p: 0.84, ak74: 0.94, akm: 0.88, ak103: 0.94, g3: 1.03, mp5: 0.68, m110: 1.03,
    dmr762: 1.0, svd: 1.22, sniper338: 1.25, hunting308: 1.1, m14: 1.12, torus1: 0.78 };
  S.gunLength = (id        ) => LEN[id] || (W[id] && W[id].pistol ? 0.2 : 1.0);

  /* The settings a page launches the range with: a skirmish made small and bare (no district, no vehicles, no guns off
     the map, no atlas: a range is its own place), a summer's day, its ground laid in setup below. */
  S.firingRangeSettings = function (spec      )      {
    spec = Object.assign({ start: 'tables' }, spec || {});
    return { mode: 'skirmish', scenario: 'firingRange', firingRange: spec, compactLayout: '', country: 'off', mapSize: FR.map, squads: 2,
      factionBlue: 'baseline', factionRed: 'baseline', timeOfDay: spec.time || 'day', weather: 'CLEAR', armour: 'none', transport: 'none',
      fireSupport: 'none', drones: 0, aew: 'none', traffic: 'none', evacuation: false, obstacles: 'none', loopSame: false, atlas: null, biome: 'summer' };
  };

  /* ---- the ground ------------------------------------------------------------------------------------------------- */
  function obj(sim     , look        , x        , y        , w        , d        , h        , mat        , hp        , z         )      {
    const o = sim.object(x, y, w, d, h, mat, hp, z || 0);
    o.drawnBy = 'range'; o.rangeLook = look;
    if (look === 'bench' || look === 'table') o.parts = furnitureParts(o);
    return o;
  }
  /* (Clean edges) a bench or a table is its top, its four legs and a shelf low between them, not a block of wood: a round
     fired under its top passes between its legs (sim.ts segmentParts), a mark lies on the part it struck, and the look
     draws these parts (gl-range.ts bench) */
  function furnitureParts(o     )        {
    const t = FR.furniture.top, leg = FR.furniture.leg, inset = FR.furniture.inset, s = FR.furniture.shelf;
    const parts        = [{ name: 'top', x: 0, y: 0, z: o.h - t, w: o.w, d: o.d, h: t }];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) parts.push({ name: 'leg', x: sx * (o.w / 2 - inset), y: sy * (o.d / 2 - inset), z: 0, w: leg, d: leg, h: o.h - t });
    parts.push({ name: 'shelf', x: 0, y: 0, z: s.z, w: o.w - 2 * s.inset, d: o.d - 2 * s.inset, h: s.t });
    return parts;
  }
  /* a wall from (x0, y0) to (x1, y1) along one axis, with gaps [centre, width] along it */
  function wall(sim     , x0        , y0        , x1        , y1        , t        , h        , look        , gaps             )        {
    const L = Math.hypot(x1 - x0, y1 - y0), along = Math.abs(y1 - y0) < 1e-6, out        = [];
    const runs             = []; let cur = 0;
    for (const [c, w] of (gaps || []).slice().sort((a, b) => a[0] - b[0])) { if (c - w / 2 > cur) runs.push([cur, c - w / 2]); cur = Math.max(cur, c + w / 2); }
    if (cur < L) runs.push([cur, L]);
    for (const [a, b] of runs) {
      if (b - a < 0.05) continue;
      const m = (a + b) / 2, len = b - a;
      const cx = along ? Math.min(x0, x1) + m : x0, cy = along ? y0 : Math.min(y0, y1) + m;
      out.push(obj(sim, look, cx, cy, along ? len : t, along ? t : len, h, 'concrete', 9000));
    }
    return out;
  }

  P.firingRangeBuild = function (           spec     ) {
    const sim = this;
    this.scenario = 'firingRange';
    this.map = { w: FR.map, h: FR.map };
    /* nothing of the skirmish's own ground: its buildings, cover, trees, roads, hollows and hills */
    this.objects = []; this.buildings = []; this.zones = []; this.relief = []; this.roads = []; this.dressing = [];
    this.trees = []; this.foliage = []; this.standDiscs = [];
    this.vehicles = []; this.transports = []; this.sites = []; this.facilityProjects = []; this.ammoCaches = []; this.smokes = [];
    if (this.smokeField) this.smokeField = null;
    this.tank = null; this.groundItems = []; this.things = [];
    /* (The timer) and the timers that lay on the old ground's benches */
    this.shotTimers = []; this._timersOn = 0;
    const R      = this.firingRange = { spec, line: FR.line, lanes: [], house: null, tables: [], counter: null, shooter: null, nco: null, start: FR.start, made: this.time || 0 };

    /* the berms: earth banks either side of the outdoor lanes and the stop butt at their end */
    const B = FR.berm, bx = (B.x0 + B.butt.x0) / 2, blen = B.butt.x0 - B.x0;
    const bank = (x        , y        , w        , d        , h        ) => { const o = obj(sim, 'berm', x, y, w, d, h, 'sand', 60000); o.fixture = 'berm'; o.fabric = 'bank'; return o; };
    bank(bx, B.north, blen, B.t, B.side); bank(bx, B.south, blen, B.t, B.side);
    bank((B.butt.x0 + B.butt.x1) / 2, (B.north + B.south) / 2, B.butt.x1 - B.butt.x0, B.south - B.north + B.t, B.butt.h);

    /* the outdoor line: a bench at each lane's firing point */
    for (let i = 0; i < FR.lanes.n; i++) {
      const y = FR.lanes.y0 + i * FR.lanes.dy, b = FR.bench;
      const o = obj(sim, 'bench', FR.line - b.l / 2, y, b.l, b.w, b.h, 'wood', 900);
      o.label = 'Bench, lane ' + (i + 1); o.rangeLane = i;
      R.lanes.push({ i, y, bench: o, kinds: [] });
      /* (The timer) a shot timer on the bench, at its near right corner, by the shooter's hand (shot-timer.ts) */
      if (sim.shotTimerLay) sim.shotTimerLay(FR.line - b.l + 0.12, y + b.w / 2 - 0.2, b.h, { label: 'Shot timer, lane ' + (i + 1) });
      /* (Ear kit 7.284) the range's ear defenders at its near left corner, the band up, for whoever shoots from it (ear-kit.ts) */
      if (S.earPairLay) S.earPairLay(sim, 'muffs', { x: FR.line - b.l + 0.15, y: y - b.w / 2 + 0.2, z: b.h, yaw: Math.PI / 2 }, { whose: 'range' });
    }

    /* the range house */
    const H = FR.house, hy = (H.y0 + H.y1) / 2;
    const hw = wall(sim, H.x0, H.y0, H.x1, H.y0, H.wall, H.h, 'houseWall')
      .concat(wall(sim, H.x0, H.y1, H.x1, H.y1, H.wall, H.h, 'houseWall', [[H.door.x - H.x0, H.door.w]]))
      .concat(wall(sim, H.x0, H.y0, H.x0, H.y1, H.wall, H.h, 'houseWall'))
      .concat(wall(sim, H.x1, H.y0, H.x1, H.y1, H.wall, H.h, 'houseWall'));
    const roof = obj(sim, 'roof', (H.x0 + H.x1) / 2, hy, H.x1 - H.x0 + 0.6, H.y1 - H.y0 + 0.6, 0.22, 'concrete', 9000, H.h);
    const trap = obj(sim, 'trap', (H.trap.x0 + H.trap.x1) / 2, hy, H.trap.x1 - H.trap.x0, H.y1 - H.y0 - 2 * H.wall, H.trap.h, 'steel', 50000);
    trap.label = 'Bullet trap';
    const baffles = H.baffles.map((x        ) => obj(sim, 'baffle', x, hy, 0.28, H.y1 - H.y0 - 2 * H.wall, 0.55, 'steel', 50000, H.h - 0.6));
    const bays        = [];
    for (let k = 0; k < H.bays; k++) {
      const y = H.by0 + (k + 0.5) * H.bay;
      const bench = obj(sim, 'bench', H.line - 0.3, y, 0.6, 1.4, 0.95, 'wood', 900);
      bench.label = 'Bench, bay ' + (k + 1);
      if (k > 0) { const p = obj(sim, 'partition', H.line - 0.4, H.by0 + k * H.bay, 1.6, 0.06, 2.1, 'wood', 600); p.label = 'Booth'; }
      bays.push({ k, y, bench, near: H.line + H.near, far: H.line + H.far });
      if (sim.shotTimerLay) sim.shotTimerLay(H.line - 0.6 + 0.12, y + 0.5, 0.95, { label: 'Shot timer, bay ' + (k + 1) });
    }
    /* Lit inside (interior-light.ts): what of the day comes in at its door, and its own lamps, on by day and by night as
       an indoor range's are. (The range 7.203 had it roofless and lit as bright as the day: the page drew a building's
       inside light only on a map of about 510 m square, and a 600 m range is not one.) */
    /* (Lined 7.253) lined as indoor ranges are (sound-level.js roomAcoustics): its walls and ceiling with sound-absorbing
       panels, mineral wool behind perforated steel, and the baffles faced with them on the side the line sees; the
       floor bare concrete, the trap steel. Bare, a box of concrete this size would ring for some six seconds. */
    const bld      = { id: this.buildings.length, x: (H.x0 + H.x1) / 2, y: hy, w: H.x1 - H.x0, d: H.y1 - H.y0, kind: 'rangeHouse', ceiling: H.h,
      lampCd: H.lamps.lane, rangeHouse: true, rooms: []         , doors: []         , windows: []         ,
      lining: { walls: 'absorber', ceiling: 'absorber', floor: 'concrete' }, wallT: H.wall };
    for (const o of baffles) o.lining = 'absorber';
    this.buildings.push(bld);
    /* its rooms, for the battle's sense of inside (cqc.ts's rooms and doors): the hall behind the line, and each bay's lane
       cut in three along its length */
    const room = (id        , x0        , y0        , x1        , y1        , kind        ) => ({ id, x0, y0, x1, y1, kind, roof: true, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, area: Math.max(1, (x1 - x0) * (y1 - y0)) });
    bld.rooms.push(room(0, H.x0 + H.wall, H.y0 + H.wall, H.line, H.y1 - H.wall, 'hall'));
    let rid = 1;
    const cuts = [H.line, H.line + 8.6, H.line + 17.6, H.x1 - H.wall];   // the last third to the end wall, the trap in it
    for (let k = 0; k < H.bays; k++) {
      const y0 = H.by0 + k * H.bay, y1 = y0 + H.bay;
      let prev = 0;
      for (let c = 0; c < 3; c++) {
        const r = room(rid, cuts[c], y0, cuts[c + 1], y1, 'lane');
        bld.rooms.push(r);
        bld.doors.push({ x: cuts[c], y: (y0 + y1) / 2, axis: 'v', w: H.bay * 0.9, rooms: [prev, rid], exterior: false });
        prev = rid; rid++;
      }
    }
    bld.doors.push({ x: H.door.x, y: H.y1, axis: 'h', w: H.door.w, rooms: [0], exterior: true });
    /* the hall's lamps: a row over the firing points and a row behind; every room's on (sim.interiorLamps) */
    bld.rooms[0].lamps = bays.map((b     ) => ({ x: H.line - 1.5, y: b.y, cd: H.lamps.line }))
      .concat([0.2, 0.5, 0.8].map((f        ) => ({ x: H.x0 + (H.line - H.x0) * H.lamps.back, y: H.y0 + (H.y1 - H.y0) * f, cd: H.lamps.hall })));
    const lit = this.interiorLamps || (this.interiorLamps = new Set());
    for (const r of bld.rooms) lit.add(bld.id + ':' + r.id);
    for (const o of hw.concat([roof, trap], baffles)) o.building = bld.id;
    R.house = { x0: H.x0, x1: H.x1, y0: H.y0, y1: H.y1, line: H.line, bays, building: bld.id, roof, trap, baffles, rail: H.rail };

    /* the shed: its roof on posts, its tables, the ammunition point */
    const Sh = FR.shed;
    const sroof = obj(sim, 'shedRoof', (Sh.x0 + Sh.x1) / 2, (Sh.y0 + Sh.y1) / 2, Sh.x1 - Sh.x0, Sh.y1 - Sh.y0, 0.12, 'wood', 600, Sh.roof);
    sroof.label = 'Shed roof';
    for (const x of [Sh.x0 + 0.15, Sh.x1 - 0.15]) for (let y = Sh.y0 + 0.15; y <= Sh.y1 - 0.1; y += (Sh.y1 - Sh.y0 - 0.3) / 4)
      obj(sim, 'post', x, y, 0.12, 0.12, Sh.roof, 'wood', 400);
    for (const T of FR.tables) {
      const o = obj(sim, 'table', T.x, T.y, T.l, T.w, T.h, 'wood', 900);
      o.label = T.label + ' table';
      R.tables.push({ key: T.key, label: T.label, obj: o, items: []         , x: T.x, y: T.y, l: T.l, w: T.w, h: T.h });
    }
    const C = FR.counter;
    R.counter = obj(sim, 'counter', C.x, C.y, C.l, C.w, C.h, 'wood', 900);
    R.counter.label = 'Ammunition point';
    /* (Ear kit 7.284) and at the ammunition point the range's spare ear defenders and foam plugs, at the counter's far end from
       the magazines (ear-kit.ts) */
    if (S.earPairLay) {
      for (let k = 0; k < 3; k++) S.earPairLay(sim, 'muffs', { x: C.x + C.l / 2 - 0.17, y: C.y + 0.25 + k * 0.24, z: C.h, yaw: Math.PI / 2 }, { whose: 'range' });
      for (let k = 0; k < 2; k++) S.earPairLay(sim, 'foam', { x: C.x + C.l / 2 - 0.4, y: C.y + 0.35 + k * 0.12, z: C.h, yaw: 0 }, { whose: 'range' });
    }
    /* the ammunition boxes stacked behind the NCO (things: steel cans, as every ammunition box in the battle) */
    this.objects.forEach((o     , i        ) => { o.id = i; });
    if (this.rebuildSpatial) this.rebuildSpatial();
    R.cans = [];
    if (this.thingAdd) for (let k = 0; k < 6; k++) {
      const t = this.thingAdd('ammo', { x: C.x + 1.45 + (k % 2) * 0.34, y: C.y - 0.6 + Math.floor(k / 2) * 0.4, yaw: Math.PI / 2 });
      if (t) R.cans.push(t);
    }

    /* the guns, laid out unloaded on their sides, muzzles down the range, their magazines filled beside them */
    for (const T of R.tables) layTable(this, R, T);

    /* the targets (range-targets.ts): paper, steel, pop-ups, the mover, the house's carriers */
    if (this.rangeTargetsLay) this.rangeTargetsLay(R);
    /* the frames' ground: concrete blocks between 260 and 300 m to walk among */
    for (const [bx, by] of FR.frames.blocks) { const o = obj(this, 'block', bx, by, 1.2, 2.2, 1.15, 'concrete', 9000); o.label = 'Block'; }
    /* the men: the shooter and the NCO; nobody else */
    men(this, R);
    /* and the first frames out of the shed, the range sending the next as each is carried off */
    R.framesAuto = spec.frames !== 0;
    for (let k = 0; k < (spec.frames != null ? spec.frames : 2); k++) this.rangeFrameSend();
    this.sectors = [{ name: 'RANGE', x: FR.line, y: FR.lanes.y0 + FR.lanes.dy * 4.5, id: 0, control: 0, owner: -1, weight: 1, contested: false }];
    this.bases = [FR.start.x, FR.berm.butt.x0];
    this.objects.forEach((o     , i        ) => { o.id = i; });
    if (this.rebuildSpatial) this.rebuildSpatial();
    this.operationLimit = 1e9;
    FR.stats.built++;
    if (this.log) this.log('THE RANGE', 'The range is open: the shed and its tables, the range house of six bays, ten lanes outdoors to 600 m.');
    return R;
  };

  /* A gun lying on its left side (its right, with an AR's port, up: a range lays them so the officer sees each is open),
     muzzle down the range, its butt a hand's breadth in from the bench's near edge; its magazines beside its butt. */
  /* the optics bench: three rows of sights in the catalogue's order (attach.ts), and the kit a rail takes */
  FR.sights = [['compm4', 'exps3', 'kobra', 'p1p63', 'ta31', 'm150'], ['specter', 'p1p78', 'pso1', 'zf424', 'hunter', 'mk4lrt'], ['pmii525', 'mk4m3', 'g33', 'light', 'torch', 'laser', 'grip', 'bipod']];
  function layTable(sim     , R     , T     )       {
    const M = FR.tables.find((q     ) => q.key === T.key), top = T.h;
    if (T.key === 'optics' && sim.sightMake) {
      const AT = S.attachModel || {}, rows = FR.sights;
      rows.forEach((row          , r        ) => {
        const x = T.x - T.l / 2 + 0.2 + r * (T.l - 0.4) / Math.max(1, rows.length - 1), dy = (T.w - 0.3) / Math.max(1, row.length - 1);
        row.forEach((id        , k        ) => {
          if (!(AT.optics && AT.optics[id]) && !(AT.items && AT.items[id])) return;
          const it = sim.sightLay(sim.sightMake(id), { x, y: T.y - (T.w - 0.3) / 2 + k * dy, z: top, yaw: 0 });
          if (it) { it.table = T.key; T.items.push(it); }
        });
      });
      return;
    }
    const ids           = (M && M.guns || []).filter((id        ) => W[id] && S.gunAction && S.gunAction(id));
    const n = ids.length; if (!n) return;
    const span = T.w - 0.3, dy = n > 1 ? span / (n - 1) : 0, x0 = T.x - T.l / 2;
    ids.forEach((id        , i        ) => {
      const y = T.y - span / 2 + i * dy, pistol = !!(W[id] && W[id].pistol), len = S.gunLength(id);
      const g = sim.gunMake(id, { zeroed: true });
      if (!g) return;
      const gx = x0 + (pistol ? 0.3 : 0.12) + len / 2;
      const it = sim.gunLay(g, { x: gx, y, z: top + 0.07, yaw: 0, roll: Math.PI / 2 });
      if (it) { it.table = T.key; T.items.push(it); }
      /* its magazines, filled, lying flat at the near edge beside it */
      const nm = 2;
      for (let k = 0; k < nm; k++) {
        const m = sim.magMake(id);
        const mi = sim.magLay(m, { x: x0 + (pistol ? 0.1 : 0.1), y: y + (pistol ? 0.06 + k * 0.045 : 0.1 + k * 0.05), z: top + 0.05, yaw: Math.PI / 2, roll: Math.PI / 2 });
        if (mi) { mi.table = T.key; T.items.push(mi); }
      }
    });
  }

  function men(sim     , R     )       {
    const all = sim.units.filter((u     ) => u.team === 0 && !u.zombie && !u.vehicle);
    const shooter = all[0], nco = all[1];
    const keep = [shooter, nco].filter(Boolean);
    for (const u of keep) {
      Object.assign(u, { manual: true, roe: 'hold', stanceOrder: 'stand', posture: 'stand', path: [], goal: null, radio: false, slot: null, errand: null });
      u.magazines = []; u.spareMagazines = []; u.rounds = 0; u.reserveRounds = 0;
      u.noGrenades = true; u.grenadeLoad = {}; u.grenades = 0; u.smokeCharges = 0;
      u.routine = { unarmed: true }; u._handsHeld = { long: 'none', pistol: 'none' };
      u.primaryWeapon = null; u.sidearm = null; u.activeSlot = 'primary'; u.rangeRole = 'RIFLE';
      u.think = 1e9; u.reportAt = 1e12;
    }
    if (shooter) {
      shooter.x = FR.start.x; shooter.y = FR.start.y; shooter.angle = FR.start.face; shooter.facing = FR.start.face; shooter.rangeShooter = true;
      R.shooter = shooter;
    }
    if (nco) {
      const C = FR.counter;
      nco.x = C.x + C.l / 2 + 0.55; nco.y = C.y; nco.angle = Math.PI; nco.facing = Math.PI; nco.rangeNco = true;
      R.nco = nco;
    }
    /* the rest of what the skirmish made goes: nobody else on the range */
    sim.units = keep;
    sim.units.forEach((u     , i        ) => { u.id = i; });
    if (sim.squads) for (const q of sim.squads) q.initial = sim.units.filter((u     ) => u.squad === q.key).length;
    if (SIM.menMoved) SIM.menMoved();
  }

  /* ---- the frames ---------------------------------------------------------------------------------------------------------
     The range's moving men are the Foundry's own treaty frames: S3s, the series built to men's pattern because the treaty
     said a frame must use men's rifles, doors and trucks, from before the works was closed and kept the line clear of
     everybody (machines.ts). These never went back over the water: their guns are off, their orders are the range's (a
     course to walk, a pause at each end), and nothing in them fights. Each is the battle's one frame (S.makeFrame: its plates,
     its body, its legs), so a round does to it what it does to any S3: a 5.56 ball sparks off its chest plate (3,600 J at
     the face) and its armoured skull (2,600 J), goes through a joint's housing and stops a knee (it limps, or crawls on its
     arms), takes out an optic; a 7.62 or an AP core through the skull ends it. A frame that is down is carried off after a
     while and the next comes out of the shed, if the range is sending them. */
  const COURSES                      = {
    cross: { label: 'Across at 200 m', legs: [[319, 397.5], [319, 414.5]], pause: 2.5 },
    advance: { label: 'Toward the line from 350 m', legs: [[469, 405.5], [349, 405.5]], pause: 3 },
    weave: { label: 'Through the blocks, 260 to 300 m', legs: [[379, 399], [401, 406], [389, 413], [413, 401], [383, 409]], pause: 1.5 },
  };
  FR.frames = { courses: COURSES, most: 4, off: 12, next: 4, blocks: [[392, 403.5], [404, 410], [386, 412.5], [408, 400]] };
  function walk(u     , to          )       {
    const d = Math.hypot(to[0] - u.x, to[1] - u.y), n = Math.max(1, Math.ceil(d / 2)), path        = [];
    for (let k = 1; k <= n; k++) path.push({ x: u.x + (to[0] - u.x) * k / n, y: u.y + (to[1] - u.y) * k / n });
    u.path = path; u.goal = { x: to[0], y: to[1] }; u.paceOrder = 'walk'; u.pace = 'walk'; u.slotPace = 'walk';
  }
  P.rangeFrameSend = function (           course         )      {
    const R = this.firingRange; if (!R || !S.makeFrame || !this.newInfantry) return null;
    const live = this.units.filter((u     ) => u.rangeFrame && u.alive && !u.editorRemoved).length;
    if (live >= FR.frames.most) return null;
    const key = course && COURSES[course] ? course : Object.keys(COURSES)[(R.framesSent || 0) % 3];
    const C = COURSES[key], at = C.legs[0];
    if (!this.squads.some((q     ) => q.key === 'FRAMES')) this.squads.push({ key: 'FRAMES', team: 1, type: 'ASSAULT', initial: 0, index: 0, aggression: 0, flankSign: 1, campaignName: 'Range frames', staff: true });
    const u = this.newInfantry(1, 'RIFLE', 'FRAMES', { x: at[0], y: at[1] });
    if (!u) return null;
    S.makeFrame(this, u, 3, 'frame');
    /* its record: a series and a number, as the works' own frames are known (machines.ts), not a man's name */
    const pr = this.ensurePerson ? this.ensurePerson(u) : null;
    if (pr) { pr.name = 'Treaty frame S3-' + (1041 + (R.framesSent || 0) * 7); pr.machine = true; pr.series = 3; pr.form = 'frame'; pr.experience = 'Series 3, a range target'; }
    /* its guns taken off: nothing in its hands, nothing to fire, nothing to throw */
    u.noFirearm = true; u.meleeArm = null; u.rounds = 0; u.magazines = []; u.spareMagazines = []; u.reserveRounds = 0;
    u.noGrenades = true; u.grenadeLoad = {}; u.grenades = 0; u.smokeCharges = 0; u.radio = false;
    Object.assign(u, { manual: true, roe: 'hold', think: 1e9, reportAt: 1e12, stanceOrder: 'stand', posture: 'stand', path: [], goal: null, angle: Math.PI, facing: Math.PI,
      rangeFrame: { course: key, leg: 0, wait: 0, downAt: null, sent: this.time } });
    R.framesSent = (R.framesSent || 0) + 1;
    const q = this.squads.find((s     ) => s.key === 'FRAMES'); if (q) q.initial = (q.initial || 0) + 1;
    if (SIM.menMoved) SIM.menMoved();
    if (this.log) this.log('THE RANGE', 'A treaty frame out of the shed: ' + C.label.toLowerCase() + '.');
    return u;
  };
  /* all frames off the range (carried back to the shed) */
  P.rangeFramesClear = function (         ) {
    for (const u of this.units) if (u.rangeFrame) { u.alive = false; u.editorRemoved = true; u.path = []; u.x = 5; u.y = 5; }
    if (this.firingRange) this.firingRange.framesAuto = false;
    if (SIM.menMoved) SIM.menMoved();
  };
  /* each step: a frame on its course walks it, waits its pause at each end, and goes on; one down is carried off after a
     while, and the next sent while the range is sending them */
  function keepFrames(sim     )       {
    const R = sim.firingRange; if (!R) return;
    for (const u of sim.units) {
      const F = u.rangeFrame; if (!F || u.editorRemoved) continue;
      if (!u.alive || u.incapacitated || u.dead) {
        if (F.downAt == null) { F.downAt = sim.time; R.framesDown = (R.framesDown || 0) + 1; }
        if (sim.time - F.downAt > FR.frames.off) {
          u.editorRemoved = true; u.alive = false; u.x = 5; u.y = 5; u.path = [];
          if (R.framesAuto) R.frameDue = sim.time + FR.frames.next;
        }
        continue;
      }
      u.think = 1e9; u.roe = 'hold'; u.manual = true;
      const C = COURSES[F.course]; if (!C) continue;
      if (u.path && u.path.length) continue;
      if (F.wait > 0) { F.wait -= sim._dt || 1 / 30; continue; }
      const to = C.legs[F.leg % C.legs.length], d = Math.hypot(to[0] - u.x, to[1] - u.y);
      if (d < 0.6) { F.leg++; F.wait = C.pause; continue; }
      walk(u, to);
    }
    if (R.framesAuto && R.frameDue != null && sim.time >= R.frameDue) { R.frameDue = null; sim.rangeFrameSend(); }
  }
  if ((root       ).CinderEngine) (root       ).CinderEngine.system({
    name: 'range.frames', reads: ['units'], writes: ['units'], phase: 'end',
    when: (sim     ) => FR.on && !!sim.firingRange,
    run(sim     ) { keepFrames(sim); keepIssue(sim); },
  });
  /* nothing in a range's frame fights: it strikes nobody (a man close enough may still put a butt into it) */
  const melee = P.meleeAttack;
  if (melee) P.meleeAttack = function (           a     ) { if (a && a.rangeFrame) return null; return melee.apply(this, arguments); };

  /* ---- the ammunition point ------------------------------------------------------------------------------------------------
     Asked at the counter (E), the NCO fills magazines for the gun in your hands (or the one you last laid down): two of
     them, by his own thumbs at the ammunition point's own rate (armoury.ts: a round through a charger 0.4 s where the
     calibre comes on chargers, 1.1 s loose, 1.3 into a pistol's magazine), by his hands (handlingFactor), with the
     empties fetched and the box opened first; then he lays them on the counter on your side. While he fills, nothing else
     is asked of him. */
  FR.issue = { n: 2, fetch: 6 };
  P.rangeAsk = function (           u     , g     )      {
    const R = this.firingRange, nco = R && R.nco;
    if (!R || !nco || !nco.alive) return { ok: false, words: 'Nobody at the ammunition point' };
    if (R.issue && this.time < R.issue.done) return { ok: false, words: 'The NCO is still filling: about ' + Math.ceil(R.issue.done - this.time) + ' s more' };
    const id = g ? g.weaponId : u && u.gunLaid && u.gunLaid.gun ? u.gunLaid.gun.weaponId : null;
    if (!id || !W[id]) return { ok: false, words: '"For what?" Take a gun up first' };
    const w = W[id], A = S.armouryModel, pistol = !!w.pistol, pack = A && A.pack ? A.pack[w.caliber] || 'loose' : 'loose';
    const per = A && A.round ? (pistol ? A.round.pistol : A.round[pack] || A.round.loose) : 1.1, hand = this.handlingFactor ? this.handlingFactor(nco) : 1;
    const n = FR.issue.n, T = FR.issue.fetch + n * (w.magazine || 30) * per * hand;
    R.issue = { by: u ? u.id : null, id, n, t0: this.time, done: this.time + T, per, pack: pistol ? 'pistol' : pack };
    nco.intent = 'Filling ' + n + ' magazines for the ' + w.name;
    return { ok: true, words: '"Two magazines for the ' + w.name + '." He fills them ' + (pistol ? 'round by round' : pack === 'charger' ? 'from chargers' : 'loose, round by round') + ': about ' + Math.round(T) + ' s' };
  };
  function keepIssue(sim     )       {
    const R = sim.firingRange, I = R && R.issue;
    if (!I || I.laid || sim.time < I.done) return;
    I.laid = true;
    const C = FR.counter, top = C.h;
    for (let k = 0; k < I.n; k++) {
      const m = sim.magMake(I.id);
      sim.magLay(m, { x: C.x - C.l / 2 + 0.12, y: C.y - 0.3 + k * 0.12, z: top + 0.05, yaw: Math.PI / 2, roll: Math.PI / 2 });
    }
    if (R.nco) R.nco.intent = 'At the ammunition point';
    if (sim.log) sim.log('THE RANGE', 'Two filled magazines on the counter.');
  }

  /* ---- the range kept going ---------------------------------------------------------------------------------------- */
  const setup = P.setup;
  P.setup = function (         ) {
    const r = setup.apply(this, arguments);
    const st = S.settings || {};
    if (FR.on && st.firingRange && st.scenario === 'firingRange' && this.mode === 'skirmish') this.firingRangeBuild(st.firingRange);
    return r;
  };
  /* A range has no sides to win or lose: no sector, no time limit, no break-off (the frames are not an enemy in the field). */
  const resolve = P.resolveObjectives;
  if (resolve) P.resolveObjectives = function (           dt        ) { if (this.firingRange) return; return resolve.apply(this, arguments); };
  const breakOff = P.checkBreakOff;
  if (breakOff) P.checkBreakOff = function (         ) { if (this.firingRange) return; return breakOff.apply(this, arguments); };
  /* nobody's company plans on a range, nor sets up an aid post for it (as range.ts keeps its figures' side out of both) */
  const plan = P.companyPlan, site = P.aidSiteFor;
  if (plan) P.companyPlan = function (         ) { if (this.firingRange) return; return plan.apply(this, arguments); };
  if (site) P.aidSiteFor = function (         ) { if (this.firingRange) return null; return site.apply(this, arguments); };
  /* the range's men are its own: they stand where they are put and do as they are told (and the NCO never leaves his
     counter: an ammunition point is not left) */
  const think = P.aiThink;
  if (think) P.aiThink = function (           u     ) { if (this.firingRange && u && (u.rangeNco || u.rangeShooter) && !u.possessed) return; return think.apply(this, arguments); };

  /* ---- where his hands would lay a thing down, and what his look falls on ------------------------------------------------- */
  /* On a bench or a table's top where he looks (P.lookHit's: a hit on a top, looking down, within his reach): the gun on its
     side, muzzle down the range unless the bench says otherwise, a little clear of the top to settle. Elsewhere: nowhere (a
     range keeps its guns off the ground). */
  P.rangeSpot = function (           u     , L     , kind         )      {
    if (!u || !L || !L.o || L.axis !== 'z' || !L.down) return null;
    const o = L.o;
    if (!(o.rangeLook === 'bench' || o.rangeLook === 'table' || o.rangeLook === 'counter')) return null;
    const reach = 1.15;
    if (Math.hypot(L.x - u.x, L.y - u.y) > reach) return null;
    const top = (o.z || 0) + o.h;
    /* kept on the top: its half length in from the ends along its own length */
    const len = kind === 'mag' ? 0.2 : kind === 'pistol' ? 0.22 : u.gun ? S.gunLength(u.gun.weaponId) : 0.9;
    const yaw = 0, hx = o.w / 2, hy = o.d / 2;
    const x = clamp(L.x, o.x - hx + Math.min(hx, len / 2 + 0.03), o.x + hx - Math.min(hx, len / 2 + 0.03)), y = clamp(L.y, o.y - hy + 0.08, o.y + hy - 0.08);
    return { x, y, z: top + (kind === 'mag' ? 0.04 : 0.07), yaw, roll: Math.PI / 2, on: (o.label || 'the bench').toLowerCase() };
  };
  /* The gun or magazine his look falls on: of the ones lying within his reach, the one whose length passes nearest his eye's
     line (the battle's own ray stops at the bench's top: a gun on it is too small to be one of its boxes, kit.ts) */
  P.rangeItemLookedAt = function (           u     , eye     , dir     )      {
    if (!u || !eye || !dir || !this.gunItemsNear) return null;
    let best      = null, bd = 0.075;
    for (const it of this.gunItemsNear(u.x, u.y, 1.6)) {
      const t = it.thing, half = it.gun ? (S.gunLength(it.weaponId) / 2) : it.sight ? 0.08 : 0.09;
      const cx = t ? t.px : it.x, cy = t ? t.py : it.y, cz = t ? t.pz : (it.z || 0) + (it.sight ? 0.04 : 0);
      const ax = t ? t.R[0] : DM.cos(it.angle || 0), ay = t ? t.R[3] : DM.sin(it.angle || 0), az = t ? t.R[6] : 0;
      /* the nearest approach of the eye's line to the item's length (two segments' closest points) */
      const d = segDist(eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, 2.2, cx - ax * half, cy - ay * half, cz - az * half, ax, ay, az, 2 * half);
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  };
  function segDist(px        , py        , pz        , ux        , uy        , uz        , ul        , qx        , qy        , qz        , vx        , vy        , vz        , vl        )         {
    const wx = px - qx, wy = py - qy, wz = pz - qz;
    const a = ux * ux + uy * uy + uz * uz, b = ux * vx + uy * vy + uz * vz, c = vx * vx + vy * vy + vz * vz, d = ux * wx + uy * wy + uz * wz, e = vx * wx + vy * wy + vz * wz;
    const D = a * c - b * b;
    let s = D > 1e-9 ? (b * e - c * d) / D : 0, t = D > 1e-9 ? (a * e - b * d) / D : e / c;
    s = clamp(s, 0, ul); t = clamp(t, 0, vl);
    const dx = wx + ux * s - vx * t, dy = wy + uy * s - vy * t, dz = wz + uz * s - vz * t;
    return Math.hypot(dx, dy, dz);
  }

  root.CinderFiringRange = { model: FR, settings: S.firingRangeSettings };
})(typeof globalThis !== 'undefined' ? globalThis : this);
