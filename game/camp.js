/* GENERATED from src/camp.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* camp.ts (The base 7.92) — a base: ground a side lives on, staffed by its own men, that can be attacked and lost.

   A base in the battle was three things in three places, each fenced to its own map: the headquarters' compound and its
   battalion (places.js, src/cantonment.ts, src/battalion.ts: a look, nobody of the other side ever there), Pristan's
   garrison (life.js: the enemy's night, its guard, its sleepers and its alarm) and the evacuation's base (src/evacuate.ts:
   an arc of men on open ground with a park of vehicles behind it). This file makes a base one thing of the battle, laid on
   any ground for any side, and kept in sim.camps (sim.bases was already the sides' home edges: campaign-retreat.js).

   WHAT THE BATTLE ALREADY HAD, and what this file therefore does not make again.
   - Ground: the headquarters' kit (places.js S.placeKit): a piece of furniture is a battle object of its stuff and its size
     (a HESCO bastion is sand, 220 points of it; a generator steel), drawn as what it is by places-fx.js; a building is a
     plan raised by the district generator's own mason (P.raiseBuilding), walls that stop what their stuff stops. Canvas is
     one of the battle's stuffs (materials.ts: a tent, half of it air), so a tent here is a building whose walls are canvas.
   - Light: power.js (a network of nodes, a generator burning fuel, floodlights that light what they light in lux).
   - Vehicles: the battle's own (S.vehicleClasses, makeVehicle), parked empty with the keys in (places.js placeEmpty), as the
     evacuation parks them; roads and hard standing are roads (sim.roads), which the chassis, the sward and the page read.
   - The garrison, its night and its alarm: life.js, lifted to any side and any base (piece 2).
   - The fall: the evacuation (src/evacuate.ts), which reads the camp's park, middle and rear (piece 4).

   THE GROUND (P.layCamp). A forward operating base of a company, as such bases are laid (EST from photographs of them; every
   figure below is EST unless a source is named):
     THE WALL      one tier of Mil-1 HESCO round it (1.37 m high and 1.06 m thick, the maker's figures): a man standing behind it
                   fires over it, a man crouching is under it. In runs of `run` m, each a battle object a blast can take.
     THE GATE      in the wall nearest the road that goes home, wide enough for a lorry to swing through; a gravel track from
                   it to the road (hard standing is a road: the chassis reads its surface).
     THE SANGARS   at its four corners and beside the gate, a ring of sandbags open at the back: the guard's posts.
     THE TENTS     a row across its middle, a section to a tent, ten bed spaces along its two long sides (a roll mat and a kit
                   bag: a man sleeps on the floor, and the battle has no height for a man lying on a cot); a door at each end.
                   Canvas stops nothing: a fragment goes through a tent as if it were not there.
     THE CP        a tent of its own at the front of the row: a map table, the radio, the duty officer's desk.
     THE PARK      along the back wall, inside: the company's vehicles side by side, noses in, empty and keys in.
     THE STORES    the ammunition point in a back corner inside a ring of HESCO (a round into it is not a round into a tent);
                   the generator and its fuel by the park.
     THE LIGHTS    floodlights on masts on the generator's network: over the gate, the park and the corners, thrown outward.
   Ground with trees or houses on it is not chosen; small things in the way (a bush, a crate) are cleared.

   S.campModel.on false: nothing is laid, and the evacuation lays its base as it did (7.88). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const clamp = (x        , a        , b        ) => (x < a ? a : x > b ? b : x);
  const dist = (a     , b     ) => Math.hypot(a.x - b.x, a.y - b.y);

  const CM      = S.campModel = S.campModel || {
    on: true,
    /* the wall: one tier of Mil-1 HESCO (1.37 m, 1.06 m; the maker's sheet), in runs of `run` m (a blast takes a run) */
    wall: { h: 1.37, t: 1.06, run: 6, hp: 220 },
    /* the gate's width (m): a lorry 7.2 m long swinging in from a track at right angles to the wall wants more than its own
       2.45 m (EST) */
    gate: 9,
    /* the ground inside: a tent's width across the row and its length into the camp; the gap between tents (a fire break and
       a way through, EST); the strips at the back (the park), at the front (the CP and the bays) and at each side */
    tent: { w: 6, d: 10, gap: 4, eave: 1.8, ridge: 2.9, hp: 25, wallT: 0.06, beds: 10, door: 1.4 },
    strip: { back: 22, front: 16, side: 8 },
    /* a row of tents no longer than this (m) or the park's run: more men, more rows (EST) */
    rowMax: 60,
    /* a sangar: a ring of sandbags (1.4 m high, 0.6 m thick, EST), `size` m square inside, open at the back */
    sangar: { size: 3, h: 1.4, t: 0.6, hp: 160 },
    /* the floodlights: masts of `mast` m on the generator's network; its fuel in seconds of running (EST: a day's tank) */
    mast: 6, fuel: 86400,
    /* the ammunition point: a ring of HESCO `ring` m square with crates in it */
    ammo: { ring: 7, crates: 6, rounds: 840 },
    /* siting: the camp's middle between these fractions of the map's width in from its side's edge, as the evacuation sites
       its base (src/evacuate.ts EV.site.depth), and no tree, house or deep water in its square */
    site: { depth: [0.12, 0.42], wide: [0.05, 0.6], level: 30 },
    /* the park: a vehicle's own width and this between it and the next (m) */
    park: { gap: 2.2, perLorry: 14, kinds: ['utility', 'saloon', 'saloon', 'van', 'sportbike', 'trailbike', 'sportbike'] },
    /* a base is held until it falls, not for a skirmish's nine minutes of sectors: its battle runs this long (s) at most */
    hold: 7200,
    stats: { laid: 0, tents: 0, beds: 0, pieces: 0, cleared: 0 },
  };

  /* A die of the battle's seed and three numbers, never the battle's own stream: laying the ground moves none of its dice. */
  const mix = (h        ) => { h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); return (h ^ (h >>> 16)) >>> 0; };
  const die = (seed        , a        , b        , c        ) => mix((seed | 0) ^ mix(((a | 0) + 0x9e3779b9) ^ mix(((b | 0) + 0x85ebca6b) ^ mix((c | 0) + 0xc2b2ae35)))) / 4294967296;

  /* ---- the frame ------------------------------------------------------------------------------------------------------

     A camp is laid in its own frame and put on the map square to it: f is metres forward of its middle, toward the enemy's
     edge (fx = +1 when that edge is east), a metres across it (south). A box f0..f1 by a0..a1 is a box on the map. */
  function frameOf(c     , fx        )      {
    return {
      c, fx,
      x: (f        ) => c.x + fx * f,
      y: (a        ) => c.y + a,
      pt: (f        , a        ) => ({ x: c.x + fx * f, y: c.y + a }),
      /* a box of the frame, as the map's middle and size */
      box: (f0        , f1        , a0        , a1        ) => ({ x: c.x + fx * (f0 + f1) / 2, y: c.y + (a0 + a1) / 2, w: Math.abs(f1 - f0), d: Math.abs(a1 - a0) }),
      /* a facing (radians) of the frame: 0 forward */
      yaw: (t        ) => fx > 0 ? t : Math.PI - t,
    };
  }

  /* ---- siting -------------------------------------------------------------------------------------------------------- */

  /* How much of a box is no good for a camp: trees, houses, standing water, a road across it, and how much it rises and falls.
     Infinity when a house or deep water is in it. */
  let roadMargin = 3;
  function badness(sim     , x0        , y0        , x1        , y1        )         {
    if (x0 < 6 || y0 < 6 || x1 > sim.map.w - 6 || y1 > sim.map.h - 6) return Infinity;
    for (const b of sim.buildings || []) {
      if (b.x + (b.w || 0) / 2 + 3 > x0 && b.x - (b.w || 0) / 2 - 3 < x1 && b.y + (b.d || 0) / 2 + 3 > y0 && b.y - (b.d || 0) / 2 - 3 < y1) return Infinity;
    }
    /* (a road through it is somebody's road: a camp is not built across one; its edge within the road's half width and 3 m) */
    for (const r of sim.roads || []) {
      if (r.camp != null) continue;
      const p = r.points || [], m = (r.width || 6) / 2 + roadMargin;
      for (let i = 0; i + 1 < p.length; i++) {
        const ax = p[i][0], ay = p[i][1], bx = p[i + 1][0], by = p[i + 1][1];
        if (Math.max(ax, bx) < x0 - m || Math.min(ax, bx) > x1 + m || Math.max(ay, by) < y0 - m || Math.min(ay, by) > y1 + m) continue;
        /* the segment against the box grown by m: sampled every metre along it */
        const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L));
        for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; if (x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m) return Infinity; }
      }
    }
    let bad = 0, lo = Infinity, hi = -Infinity;
    /* (a tree in it is felled to lay it: a wood is not chosen while open ground will do) */
    for (const t of sim.trees || []) if (!t.felled && t.x > x0 - 2 && t.x < x1 + 2 && t.y > y0 - 2 && t.y < y1 + 2) bad += 25;
    /* (a drain the Lie of the land dug across it, lie.ts: a ditch through the tents is not ground a camp is laid on while
       ground without one will do) */
    for (const dr of (sim.lie && sim.lie.drains) || []) for (const q of dr.pts || []) {
      const qx = q.x != null ? q.x : q[0], qy = q.y != null ? q.y : q[1];
      if (qx > x0 - 1 && qx < x1 + 1 && qy > y0 - 1 && qy < y1 + 1) bad += 12;
    }
    for (let y = y0; y <= y1 + 1e-9; y += 6) for (let x = x0; x <= x1 + 1e-9; x += 6) {
      if (sim.waterDepth && sim.waterDepth(x, y) > 0.3) return Infinity;
      const z = sim.heightAt ? sim.heightAt(x, y) : 0;
      if (z < lo) lo = z; if (z > hi) hi = z;
      if (sim.blocked(Math.round(x), Math.round(y), 1)) bad += 4;
    }
    return bad + (hi - lo) * CM.site.level;
  }
  /* Where the camp stands: its middle between CM.site.depth of the map's width in from its side's edge, where its square is
     clearest and most level and a road home is near. Returns its middle and the way forward. */
  function siteCamp(sim     , team        , D        , Wd        )      {
    const W = sim.map.w, H = sim.map.h, e = sim.homeEdge ? sim.homeEdge(team) : { at: team ? W - 2 : 2 }, fx = e.at < W / 2 ? 1 : -1;
    let best      = null, bs = Infinity;
    /* (where the band has none, a wider band and a wall nearer a road: on a 480 m map a village across the home side left one
       seed in five with nowhere at all) */
    for (const pass of [{ depth: CM.site.depth, margin: 3 }, { depth: CM.site.wide, margin: 1 }]) {
    if (best || !pass.depth) break;
    roadMargin = pass.margin;
    for (let f = pass.depth[0]; f <= pass.depth[1] + 1e-9; f += 0.01) {
      const cx = e.at + fx * W * f;
      for (let cy = Wd / 2 + 10; cy <= H - Wd / 2 - 10 + 1e-9; cy += 4) {
        let s = badness(sim, cx - D / 2, cy - Wd / 2, cx + D / 2, cy + Wd / 2);
        if (!isFinite(s)) continue;
        /* (the nearer the middle of its edge's run the better, and a road within reach of the back wall better still) */
        s += Math.abs(cy - H / 2) * 0.04;
        let rd = Infinity;
        for (const r of sim.roads || []) for (const p of r.points || []) rd = Math.min(rd, Math.hypot(p[0] - (cx - fx * D / 2), p[1] - cy));
        s += Math.min(rd, 200) * 0.05;
        if (s < bs) { bs = s; best = { x: cx, y: cy }; }
      }
    }
    }
    roadMargin = 3;
    return best ? { c: best, fx, score: bs } : null;
  }

  /* ---- laying it ----------------------------------------------------------------------------------------------------- */

  /* A piece of it: a battle object of its stuff, drawn by camp-fx.js with the headquarters' own drawer (places-fx.js) as what
     it is (o.placeProp). */
  function piece(sim     , C     , kind        , x        , y        , w        , d        , h        , material        , hp        , extra      )      {
    const o = sim.object(x, y, w, d, h, material, hp, 0);
    o.fixture = kind; o.placeProp = kind; o.drawnBy = 'camp'; o.camp = C.id; o.team = C.team;
    if (extra) Object.assign(o, extra);
    C.pieces.push(o.id); CM.stats.pieces++;
    return o;
  }
  /* A run of HESCO from (x0, y0) to (x1, y1), square to the map, cut into runs, with the gaps left out. */
  function wallRun(sim     , C     , x0        , y0        , x1        , y1        , gaps       )       {
    const Wl = CM.wall, along = Math.abs(x1 - x0) >= Math.abs(y1 - y0), L = along ? Math.abs(x1 - x0) : Math.abs(y1 - y0);
    const s0 = along ? Math.min(x0, x1) : Math.min(y0, y1), c = along ? y0 : x0;
    const cuts             = [];
    let at = s0;
    const holes = gaps.map((g     ) => [g.at - g.w / 2, g.at + g.w / 2]).sort((a          , b          ) => a[0] - b[0]);
    for (const h of holes) { if (h[0] > at) cuts.push([at, h[0]]); at = Math.max(at, h[1]); }
    if (at < s0 + L) cuts.push([at, s0 + L]);
    for (const [a, b] of cuts) {
      const n = Math.max(1, Math.round((b - a) / Wl.run)), l = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const m = a + (i + 0.5) * l;
        if (along) piece(sim, C, 'hesco', m, c, l, Wl.t, Wl.h, 'sand', Wl.hp, { campPart: 'wall' });
        else piece(sim, C, 'hesco', c, m, Wl.t, l, Wl.h, 'sand', Wl.hp, { campPart: 'wall' });
      }
    }
  }
  /* Three sides of sandbags round (x, y), `G.size` m square inside, open toward `back` (a unit vector into the camp). */
  function bagRing(sim     , C     , x        , y        , back     , G     , part        )       {
    const s = G.size, t = G.t, half = s / 2 + t / 2;
    for (const [nx, ny] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (nx === Math.sign(Math.round(back.x)) && ny === Math.sign(Math.round(back.y))) continue;
      const cx = x + nx * half, cy = y + ny * half, along = ny !== 0;
      piece(sim, C, 'sandbags', cx, cy, along ? s + 2 * t : t, along ? t : s + 2 * t, G.h, 'sand', G.hp, { campPart: part });
    }
  }
  /* A sangar at (x, y), open toward `back`: the guard's post. */
  function sangar(sim     , C     , x        , y        , back     , key        , name        )      {
    bagRing(sim, C, x, y, back, CM.sangar, 'sangar');
    const face = DM.atan2(-back.y, -back.x);
    const post = { key, name, x, y, face, men: 1 };
    C.posts.push(post);
    return post;
  }
  /* A tent: a building whose walls are canvas (raised by the district generator's mason, as every building is), one room, a
     door in each end; its walls thinned to canvas and left to camp-fx.js to draw with its roof. Its bed spaces along both
     long sides, the head to the wall. Returns the building. */
  function tent(sim     , C     , x0        , y0        , x1        , y1        , key        , label        , beds        )      {
    const T = CM.tent, alongX = (x1 - x0) >= (y1 - y0);
    const plan = { outer: { x0, y0, x1, y1 }, rooms: [{ id: 0, x0, y0, x1, y1, kind: 'room', roof: true }], solid: [],
      doors: alongX ? [{ axis: 'v', c: x0, at: (y0 + y1) / 2, w: T.door, rooms: [0, -1], exterior: true }, { axis: 'v', c: x1, at: (y0 + y1) / 2, w: T.door, rooms: [0, -1], exterior: true }]
        : [{ axis: 'h', c: y0, at: (x0 + x1) / 2, w: T.door, rooms: [0, -1], exterior: true }, { axis: 'h', c: y1, at: (x0 + x1) / 2, w: T.door, rooms: [0, -1], exterior: true }],
      windows: [], courtyard: null };
    const furnish = sim.furnish; sim.furnish = function () {};
    let b     ;
    const seed = (sim.operationSeed || sim.seed || 1) >>> 0;
    let k = 0;
    try { b = sim.raiseBuilding({ x0, y0, x1, y1, kind: 'tent', material: 'canvas', rnd: () => die(seed, C.id, 900 + sim.buildings.length, k++), ruin: false }, plan); }
    finally { sim.furnish = furnish; }
    b.camp = C.id; b.label = label; b.campKey = key; b.tent = true; b.ceiling = T.eave; b.top = T.ridge;
    for (const id of b.objects || []) {
      const o = sim.objects[id];
      if (!o) continue;
      /* (the mason's wall is half a metre of brick's thickness and three metres high: canvas is a sheet, and a tent's wall
         stands to its eave; what is over a door is the flap, rolled up) */
      if (o.w > o.d) o.d = T.wallT; else o.w = T.wallT;
      if ((o.z || 0) > 1.5) { o.h = 0.01; o.editorRemoved = true; continue; }
      o.h = T.eave; o.hp = o.maxHp = T.hp; o.drawnBy = 'camp'; o.camp = C.id; o.campPart = 'tent';
    }
    /* the bed spaces: heads to the long walls, a row down each side, the aisle between */
    const bl        = [];
    const n = Math.max(2, beds), per = Math.ceil(n / 2), len = alongX ? x1 - x0 : y1 - y0, wid = alongX ? y1 - y0 : x1 - x0;
    for (let i = 0; i < n; i++) {
      const side = i < per ? -1 : 1, j = i < per ? i : i - per, t = (j + 0.5) / per;
      const along = (alongX ? x0 : y0) + 1.2 + t * (len - 2.4), across = (alongX ? (y0 + y1) / 2 : (x0 + x1) / 2) + side * (wid / 2 - 1.15);
      const bx = alongX ? along : across, by = alongX ? across : along;
      /* lying across the tent, his head at the wall: facing (his feet) toward the aisle */
      const a = alongX ? (side < 0 ? Math.PI / 2 : -Math.PI / 2) : (side < 0 ? 0 : Math.PI);
      bl.push({ x: bx, y: by, a, room: 0, tent: b.id });
    }
    b.beds = bl;
    C.tents.push(b.id); CM.stats.tents++; CM.stats.beds += bl.length;
    return b;
  }

  /* ---- the mortar line (The mortar line 7.93) ----------------------------------------------------------------------------

     The camp's own tubes, dug in, worked by its own men (src/tubes.ts stands them on the ground): two 81 mm tubes (EST: a
     company base's own), or, where the side's package has the mortar section, its three brought in from off the map; each
     in a pit of sandbags open to the camp's back, its ready-use bombs in a box beside it (`ready`, EST), the rest of the
     stock in boxes at the ammunition point (`point`, EST), brought up in a man's arms (`carry`) when a tube runs low (with
     the stock at the pits, one bomb 3 m from a pit set off its forty-six, and those the next pit's and the next: every bomb
     the base had, gone at 102 s), a crew of `crew` to a tube from the sections (EST: a small base's mortarmen are its
     riflemen). The pits stand behind the gaps
     either side of the CP tent, so that no tent's door opens onto one, in the strip between the tents and the park's lane:
     the FDC is the CP, the tubes a few strides from it. Its defensive fire registered (registered-fire.js): the final
     protective fire `fpf` m beyond the front wall, along it, and a DF `df` m off each side wall; each at least the mortar's
     least range from the tubes. */
  const CMM      = CM.mortars = CM.mortars || {
    on: true, tubes: 2, crew: 2,
    ready: { he: 10, illum: 2 }, point: { boxes: 4, he: 24, illum: 4 },
    /* a man brings up this many at a time (EST: two three-bomb packs and a pair of illumination, some 35 kg), going when his
       tube is down to `low` with two at it, or out with him alone; taking them from the box, `take` s */
    carry: { he: 6, illum: 2 }, low: 4, take: [5, 9],
    pit: { size: 2.4, h: 1.0, t: 0.5, hp: 140 },
    tube: { w: 0.4, h: 1.0, hp: 60 },
    store: { w: 0.9, d: 0.5, h: 0.45, hp: 30 },
    fpf: 55, df: 60,
    /* a crewman puts a thermite grenade on his tube in this many seconds (EST: the pin, the grenade on the breech) */
    deny: [4, 7],
  };
  /* where a crewman of a tube stands: behind it, toward the pit's open back */
  function crewSpot(C     , T     , j        )      { return { x: T.x - C.fx * 0.95, y: T.y + (j % 2 ? 0.45 : -0.45) }; }
  function layMortars(sim     , C     , F     , g     )       {
    const s = sim.support && sim.support[C.team], A = S.supportAssets && S.supportAssets.mortar;
    if (!s || !A || !sim.standBattery) return;
    const n = s.available.mortar !== undefined ? A.tubes : CMM.tubes, G = CMM.pit, outer = G.size + 2 * G.t;
    const fm = (g.fLane + g.fRow) / 2;
    if (g.fRow - g.fLane < outer + 2) { sim.log && sim.log('THE BASE', 'No room for the mortar line between the tents and the lane.'); return; }
    const cand           = [];
    for (let k = 1; k < g.nT; k++) cand.push(g.a00 + k * (CM.tent.w + CM.tent.gap) - CM.tent.gap / 2);
    cand.push(g.a00 - 4, g.a00 + g.span + 4);
    cand.sort((p        , q        ) => Math.abs(p - g.aCP) - Math.abs(q - g.aCP) || p - q);
    const tubes        = [], back = { x: -F.fx, y: 0 };
    for (let i = 0; i < n && i < cand.length; i++) {
      const x = F.x(fm), y = F.y(cand[i]);
      bagRing(sim, C, x, y, back, G, 'pit');
      const o = piece(sim, C, 'mortar', x, y, CMM.tube.w, CMM.tube.w, CMM.tube.h, 'steel', CMM.tube.hp, { campPart: 'mortar', tube: i });
      const st = piece(sim, C, 'crate', x - F.fx * 0.35, y + (i % 2 ? -1 : 1) * (G.size / 2 - CMM.store.d / 2 - 0.05), CMM.store.w, CMM.store.d, CMM.store.h, 'wood', CMM.store.hp, { campPart: 'bombs', tube: i });
      tubes.push({ x, y, o: o.id, store: st.id, he: CMM.ready.he, illum: CMM.ready.illum, az: F.yaw(0), name: 'the ' + ['first', 'second', 'third', 'fourth'][i] + ' tube' });
    }
    const B = sim.standBattery(C.team, 'mortar', { tubes, name: 'the mortar line', aim: F.pt(C.D / 2 + 100, 0) });
    if (!B) return;
    C.mortars = { kind: 'mortar', tubes: tubes.length };
    /* the rest of the stock: boxes in the ammunition point's ring, in a row against its HESCO on the gate's side, an aisle
       between them and the crates of rifle rounds; each box's own place to stand at, in the aisle */
    if (g.ammo) for (let k = 0; k < CMM.point.boxes; k++) {
      const bx = g.ammo.x + F.fx * (k - (CMM.point.boxes - 1) / 2) * 1.2, by = g.ammo.y + g.gs * 2.3;
      const o = piece(sim, C, 'crate', bx, by, CMM.store.d, CMM.store.w, CMM.store.h, 'wood', CMM.store.hp, { campPart: 'bombs', he: CMM.point.he, illum: CMM.point.illum, reach: { x: bx, y: by - g.gs * 1.0 } });
      sim.addBombDump(B, o);
    }
    /* its defensive fire, each target at least the least range (and a margin) from the tubes */
    if (sim.registerTargets && !(S.settings && S.settings.registeredFire === 'off')) {
      const fr = C.D / 2, half = C.Wd / 2, far = A.minRange + 10;
      const pts = [{ ...F.pt(fr + CMM.fpf, 0), axis: { x: 0, y: 1 }, name: 'in front of the base' },
        { ...F.pt(fr / 2, -(half + CMM.df)), axis: { x: 1, y: 0 }, name: 'off the left wall' },
        { ...F.pt(fr / 2, half + CMM.df), axis: { x: 1, y: 0 }, name: 'off the right wall' }];
      for (const p of pts) { const d = Math.hypot(p.x - B.cx, p.y - B.cy); if (d < far) { p.x = B.cx + (p.x - B.cx) / d * far; p.y = B.cy + (p.y - B.cy) / d * far; } }
      sim.registerTargets(C.team, pts, 'defensive fire round the base');
    }
    sim.log && sim.log('THE BASE', 'The mortar line: ' + tubes.length + ' tubes dug in behind the CP, ' + tubes.length * CMM.ready.he + ' bombs of HE and ' + tubes.length * CMM.ready.illum +
      ' of illumination at them, ' + (g.ammo ? CMM.point.boxes * CMM.point.he + ' and ' + CMM.point.boxes * CMM.point.illum : 'none') + ' more at the ammunition point.');
  }

  /* P.layCamp(spec): lay a camp for spec.team (0) for spec.men (the side's able men) with spec.vehicles (kinds), at spec.at
     (a middle) or sited by rule; returns the camp. Called once a side's men exist (the setup), before the battle's power is
     built (the first step). */
  P.layCamp = function (           spec     )      {
    const sim = this, team = spec && spec.team != null ? spec.team : 0, men = spec && spec.men != null ? spec.men : 30;
    const T = CM.tent, St = CM.strip;
    /* a tent a section of ten, one for the guard, one the CP; the row as wide as they need, and no narrower than the park */
    const sections = Math.max(1, Math.ceil(men / T.beds)), nT = sections + 1;
    const kinds           = spec && spec.vehicles ? spec.vehicles.slice() : [];
    if (!kinds.length) {
      for (let i = 0; i < Math.max(1, Math.floor(men / CM.park.perLorry)); i++) kinds.push('truck');
      for (const k of CM.park.kinds) if (S.vehicleClasses[k]) kinds.push(k);
    }
    const parkRun = kinds.reduce((s        , k        ) => s + (S.vehicleClasses[k] ? (S.vehicleClasses[k].d || 2) : 2) + CM.park.gap, 0) + CM.gate + 8;
    /* (rows of tents, each no longer than the park's run or `rowMax` m, whichever is longer, a street of twice the gap
       between rows: a hundred men's eleven tents in one row made a base 126 m long and 56 m deep; in two, 91 by 74. A base
       of thirty is one row, as it was) */
    const perRow = Math.max(3, Math.floor((Math.max(parkRun, CM.rowMax || 60) + T.gap) / (T.w + T.gap)));
    const rows = Math.ceil(nT / perRow), inRow0 = Math.min(nT, perRow);
    /* (the park's own length along the back wall, herringbone as it is laid below: each vehicle's step along the wall its and
       its neighbour's half widths and the gap over sin 45 degrees, the first and last their slanted half lengths too; and
       the room the park does not have, from the gate's sangar to the far end's ammunition point and generator. Taken as if
       they stood side by side, a base of thirty had room for 8 of its 9 vehicles, of a hundred for 10 of 13) */
    const pz = (k        ) => S.vehicleClasses[k] || { w: 4, d: 2 }, sq = Math.SQRT1_2;
    let parkLen = 0, ph = 0;
    kinds.forEach((k        , i        ) => { const c = pz(k), hw = (c.w || 4) / 2, hd = (c.d || 2) / 2; parkLen += i ? (ph + hd + CM.park.gap) / sq : (hw + hd) * sq; if (i === kinds.length - 1) parkLen += (hw + hd) * sq; ph = hd; });
    const parkEnds = (CM.wall.t / 2 + CM.sangar.size / 2 + CM.sangar.t + 0.4) + CM.sangar.size / 2 + CM.sangar.t + 1.5 + CM.wall.t / 2 + 1 + CM.ammo.ring + 6.2;
    const Wd = Math.max(inRow0 * (T.w + T.gap) + 2 * St.side, parkRun + 2 * St.side, parkLen + parkEnds + 0.5, 50), D = St.back + rows * T.d + (rows - 1) * 2 * T.gap + St.front + 2 * T.gap;
    const s0 = spec && spec.at ? { c: spec.at, fx: spec.fx || (team ? -1 : 1) } : siteCamp(sim, team, D + 8, Wd + 8);
    if (!s0) return null;
    const F = frameOf(s0.c, s0.fx), id = (sim.camps = sim.camps || []).length;
    const C      = { id, team, name: spec && spec.name || 'the base', c: { x: s0.c.x, y: s0.c.y }, fx: s0.fx, D, Wd, frame: F,
      box: F.box(-D / 2, D / 2, -Wd / 2, Wd / 2), pieces: [], posts: [], tents: [], bays: [], cp: null, gate: null, park: [], parkLine: null,
      genset: null, floods: [], ammo: null, men, sections, state: 'routine', laidAt: sim.time || 0, blasts: [], tally: { rushed: 0, kitted: 0, blasts: 0, drawn: 0, cooked: 0 } };
    sim.camps.push(C);
    /* the ground cleared of the small things in its square (a bush, a crate): what was chosen has no tree or house in it */
    const bx0 = C.box.x - C.box.w / 2 - 2, bx1 = C.box.x + C.box.w / 2 + 2, by0 = C.box.y - C.box.d / 2 - 2, by1 = C.box.y + C.box.d / 2 + 2;
    for (const o of sim.objects) {
      if (o.editorRemoved || o.building != null || o.camp != null || o.hp <= 0) continue;
      if (o.x > bx0 && o.x < bx1 && o.y > by0 && o.y < by1) { o.editorRemoved = true; o.hp = 0; CM.stats.cleared++; }
    }
    /* ...and of the trees and bushes in it, as the sandbox takes a copse away (trees.js): trunk, stump and logs gone, the
       crown with them */
    let felled = 0;
    for (const t of sim.trees || []) {
      if (t.felled || t.x < bx0 || t.x > bx1 || t.y < by0 || t.y > by1) continue;
      for (const oid of [t.trunk, t.stump, ...(t.log || [])]) { const o = oid != null ? sim.objects[oid] : null; if (o) { o.hp = 0; o.editorRemoved = true; } }
      if (t.crown != null && sim.foliage && sim.foliage[t.crown]) sim.foliage[t.crown].gone = true;
      t.felled = true; t.removed = true; felled++;
    }
    for (const f of sim.foliage || []) if (f.bush && !f.gone && f.x > bx0 && f.x < bx1 && f.y > by0 && f.y < by1) { f.gone = true; felled++; }
    if (felled) { sim.foliageLook = (sim.foliageLook || 0) + 1; if (sim.rebuildFoliage) sim.rebuildFoliage(); CM.stats.cleared += felled; }

    /* THE PARK AND ITS GATE. The vehicles stand along the back wall, inside, herringbone: each nosed half into the camp and
       half along the wall toward the gate, which is in the side wall at the end of the lane in front of them. A driver pulls
       forward into the lane and drives along it straight out of the gate: no vehicle turns across another's way, and none
       swings through a gate square to its line (a gate in the back wall asked every lorry for a right angle within five
       metres of the wall, and four of seven were given up, boxed in or backing to make the turn). The gate's side is the one
       nearest the road home. */
    const back = -D / 2, front = D / 2, left = -Wd / 2, right = Wd / 2, s45 = Math.SQRT1_2;
    const cls = (k        ) => S.vehicleClasses[k] || { w: 4, d: 2 };
    let reach = 0;
    for (const k of kinds) { const c = cls(k); reach = Math.max(reach, ((c.w || 4) / 2 + (c.d || 2) / 2) * s45); }
    const fP = back + CM.wall.t / 2 + 1 + reach, fL = fP + reach + 3.5;
    let gs = 1, rd = Infinity, roadPt      = null;
    for (const side of [1, -1]) {
      const out = F.pt(fL, side * (Wd / 2 + 6));
      for (const r of sim.roads || []) {
        if (r.kind === 'bulb' || r.camp != null) continue;
        for (const p of r.points || []) { const d = Math.hypot(p[0] - out.x, p[1] - out.y) + (p[0] - F.c.x) * F.fx * 0.5; if (d < rd) { rd = d; gs = side; roadPt = { x: p[0], y: p[1] }; } }
      }
    }
    if (rd > 220) roadPt = null;
    /* THE WALL, the gate in it */
    const xb = Math.min(F.x(back), F.x(front)), xf = Math.max(F.x(back), F.x(front));
    wallRun(sim, C, F.x(back), F.y(left), F.x(back), F.y(right), []);
    wallRun(sim, C, F.x(front), F.y(left), F.x(front), F.y(right), []);
    wallRun(sim, C, xb, F.y(left), xf, F.y(left), gs < 0 ? [{ at: F.x(fL), w: CM.gate }] : []);
    wallRun(sim, C, xb, F.y(right), xf, F.y(right), gs > 0 ? [{ at: F.x(fL), w: CM.gate }] : []);
    C.gate = { x: F.x(fL), y: F.y(gs * Wd / 2), w: CM.gate, out: { x: 0, y: gs } };
    /* the track: along the lane from its far end, out of the gate and to the road home, gravel (a road: the chassis, the sward,
       the route-finder and the page read it) */
    const laneFar = F.pt(fL, -gs * (Wd / 2 - St.side - 8)), gin = F.pt(fL, gs * (Wd / 2 - 2)), gout = F.pt(fL, gs * (Wd / 2 + 7));
    const trackTo = roadPt ? { x: roadPt.x, y: roadPt.y } : F.pt(fL, gs * (Wd / 2 + 40));
    (sim.roads = sim.roads || []).push({ points: [[laneFar.x, laneFar.y], [gin.x, gin.y], [gout.x, gout.y], [trackTo.x, trackTo.y]], width: 6, surface: 'gravel', apron: true, place: true, camp: id });
    C.track = trackTo; C.lane = { f: fL, a0: -gs * (Wd / 2 - St.side - 8), a1: gs * (Wd / 2 - 2) };

    /* THE SANGARS: the four corners, inside the wall, and one by the gate, forward of it */
    const inset = CM.wall.t / 2 + CM.sangar.size / 2 + CM.sangar.t + 0.4;
    sangar(sim, C, F.x(front - inset), F.y(left + inset), { x: -F.fx, y: 1 }, 'front-left', 'the front left sangar');
    sangar(sim, C, F.x(front - inset), F.y(right - inset), { x: -F.fx, y: -1 }, 'front-right', 'the front right sangar');
    sangar(sim, C, F.x(back + inset), F.y(left + inset), { x: F.fx, y: 1 }, 'back-left', 'the back left sangar');
    sangar(sim, C, F.x(back + inset), F.y(right - inset), { x: F.fx, y: -1 }, 'back-right', 'the back right sangar');
    sangar(sim, C, F.x(fL + CM.gate / 2 + CM.sangar.size / 2 + CM.sangar.t + 0.8), F.y(gs * (Wd / 2 - inset)), { x: 0, y: -gs }, 'gate', 'the gate sangar');
    /* (posts face outward over their corner: each sangar's own face is the way out of its open back) */
    for (const p of C.posts) p.face = { x: p.x + DM.cos(p.face) * 60, y: p.y + DM.sin(p.face) * 60 };

    /* THE TENTS: rows across the middle, the first by the park; the CP at the first row's middle, the guard's tent at its
       gate end */
    const rowF0 = back + St.back + T.gap;
    const span = inRow0 * T.w + (inRow0 - 1) * T.gap, a00 = -span / 2;
    const cpAt = Math.floor(inRow0 / 2), guardAt = gs > 0 ? inRow0 - 1 : 0;
    let sec = 0;
    for (let i = 0; i < nT; i++) {
      const r = Math.floor(i / perRow), k = i % perRow, inRow = r < rows - 1 ? perRow : nT - perRow * (rows - 1);
      const f0 = rowF0 + r * (T.d + 2 * T.gap), sp = inRow * T.w + (inRow - 1) * T.gap;
      const a0 = -sp / 2 + k * (T.w + T.gap), a1 = a0 + T.w, B = F.box(f0, f0 + T.d, a0, a1);
      const x0 = B.x - B.w / 2, x1 = B.x + B.w / 2, y0 = B.y - B.d / 2, y1 = B.y + B.d / 2;
      if (i === cpAt) {
        const b = tent(sim, C, x0, y0, x1, y1, 'cp', 'the CP', 4);
        C.cp = { b: b.id, x: B.x, y: B.y };
        /* the map table, the set and the duty officer's desk (pieces of furniture, drawn as they are) */
        piece(sim, C, 'maptable', B.x, B.y, 1.6, 1.0, 0.9, 'wood', 60, { building: b.id });
        piece(sim, C, 'desk', B.x - F.fx * 3, B.y + 1.6, 1.4, 0.7, 0.76, 'wood', 60, { building: b.id });
        piece(sim, C, 'console', B.x - F.fx * 3, B.y - 1.6, 1.2, 0.6, 1.0, 'steel', 120, { building: b.id });
        C.cp.set = { x: B.x - F.fx * 3, y: B.y - 0.9 };
        continue;
      }
      const isGuard = i === guardAt && nT > 2;
      const key = isGuard ? 'guard' : 'section' + (++sec), label = isGuard ? 'the guard tent' : 'the tent of section ' + sec;
      tent(sim, C, x0, y0, x1, y1, key, label, isGuard ? 12 : T.beds);
    }

    /* THE STORES: the ammunition point in the back corner away from the gate, behind the lane's far end, and the generator
       and its fuel beside it: the park stops short of them */
    /* (clear of the back corner's sangar, forward of it: laid in the corner, a metre off each wall, the sangar stood in the
       ring and two crates in the sangar, 7.92) */
    const R = CM.ammo.ring, ammoA = -gs * (Wd / 2 - CM.wall.t / 2 - 1 - R / 2), af = back + CM.wall.t / 2 + CM.sangar.size + 2 * CM.sangar.t + 1 + R / 2;
    const ab = F.box(af - R / 2, af + R / 2, ammoA - R / 2, ammoA + R / 2);
    for (const [ox, oy, w, d] of [[R / 2, 0, CM.wall.t, R], [0, gs * R / 2, R, CM.wall.t]]) piece(sim, C, 'hesco', ab.x + ox * F.fx, ab.y + oy, w, d, CM.wall.h, 'sand', CM.wall.hp, { campPart: 'ammo' });
    for (let i = 0; i < CM.ammo.crates; i++) piece(sim, C, 'crate', ab.x + F.fx * (((i % 3) - 1) * 1.4 - 0.6), ab.y + (Math.floor(i / 3) - 0.5) * 1.6 - gs * 0.6, 1.0, 0.6, 0.55, 'wood', 40, { campPart: 'ammo', ammo: true, fixture: 'ammo', rounds: CM.ammo.rounds });
    C.ammo = { x: ab.x, y: ab.y };
    const gA = ammoA + gs * (R / 2 + 3.2), gf = back + CM.wall.t / 2 + 2;
    piece(sim, C, 'generator', F.x(gf), F.y(gA), 2.4, 1.2, 1.5, 'steel', 120, { campPart: 'genset' });
    piece(sim, C, 'fueltank', F.x(gf + 3.2), F.y(gA), 2.2, 1.4, 1.6, 'steel', 120, { campPart: 'fuel' });
    C.genset = { x: F.x(gf), y: F.y(gA) };
    const parkEnd = gA + gs * 3;
    /* THE MORTAR LINE: its pits in the strip between the park's lane and the tents, behind the gaps beside the CP */
    if (CMM.on !== false) layMortars(sim, C, F, { fLane: fL + 3, fRow: rowF0, aCP: a00 + cpAt * (T.w + T.gap) + T.w / 2, a00, span, nT: inRow0, ammo: { x: ab.x, y: ab.y }, gs });

    /* THE PARK: from the gate's corner along the back wall, a door's width and more between the vehicles' sides */
    const nose = F.yaw(gs * Math.PI / 4);
    let a = gs * (Wd / 2 - inset - CM.sangar.size / 2 - CM.sangar.t - 1.5);
    C.parkLine = { f: fP, a0: a, dir: -gs, nose };
    let placed = 0, prevHalf = 0;
    for (let i = 0; i < kinds.length; i++) {
      const k = kinds[i], c = cls(k), hw = (c.w || 4) / 2, hd = (c.d || 2) / 2, ext = (hw + hd) * s45;
      /* (between parallel slanted hulls the gap is the step along the wall times sin 45 degrees) */
      const step = i ? (prevHalf + hd + CM.park.gap) / s45 : ext;
      const am = a - gs * step;
      if ((am - gs * ext - parkEnd) * gs < 0) break;
      /* its back corner a metre off the wall */
      const f = back + CM.wall.t / 2 + 1 + ext;
      const v = sim.makeVehicle ? sim.makeVehicle(team, k, { x: F.x(f), y: F.y(am), angle: nose }, 'camp' + id + '-' + k + '-' + i) : null;
      a = am; prevHalf = hd;
      if (!v) continue;
      v.path = [];
      if (sim.placeEmpty) sim.placeEmpty(v);
      v.campPark = id;
      C.park.push(v.id);
      placed++;
    }
    const gateA = gs * Wd / 2;
    /* THE LIGHTS: a mast over the gate (thrown out down the track), over the park, and at each front corner (thrown out) */
    const mast = (f        , aa        , yaw        ) => {
      piece(sim, C, 'floodmast', F.x(f), F.y(aa), 0.5, 0.5, CM.mast, 'steel', 60, { campPart: 'mast', facing: yaw });
      C.floods.push({ x: F.x(f), y: F.y(aa), yaw });
    };
    mast(fL + CM.gate / 2 + 1, gs * (Wd / 2 - 3), F.yaw(gs * Math.PI / 2));
    mast(fL + 4, -gs * Wd / 6, F.yaw(Math.PI));
    mast(front - 3, left + 6, F.yaw(-Math.PI / 4));
    mast(front - 3, right - 6, F.yaw(Math.PI / 4));
    /* THE BAYS: where a man stands to behind the wall, every 4 m along the front wall and the two sides' front halves (the
       way the enemy comes), his back to the camp; the sangars are the guard's */
    const bay = (f        , aa        , face        , wall        ) => C.bays.push({ x: F.x(f), y: F.y(aa), face: F.yaw(face), wall, man: null });
    const bi = CM.wall.t / 2 + 0.7;
    for (let aa = left + 6; aa <= right - 6 + 1e-9; aa += 4) bay(front - bi, aa, 0, 'front');
    for (let ff = front - 8; ff >= 0; ff -= 4) { bay(ff, left + bi, -Math.PI / 2, 'left'); bay(ff, right - bi, Math.PI / 2, 'right'); }

    sim.rebuildSpatial && sim.rebuildSpatial();
    if (SIM.menMoved) SIM.menMoved();
    CM.stats.laid++;
    sim.log && sim.log('THE BASE', 'Laid: ' + Math.round(Wd) + ' by ' + Math.round(D) + ' m of HESCO, ' + C.tents.length + ' tents with ' +
      C.tents.reduce((s        , i        ) => s + (sim.buildings[i].beds || []).length, 0) + ' bed spaces, ' + C.posts.length + ' sangars, ' + placed + ' vehicles in the park, ' + C.floods.length + ' floodlights.');
    return C;
  };

  /* ---- light: the camp's own network, added to whatever the battle's own is (power.js) ---------------------------------- */
  const buildBefore = P.buildPower;
  if (buildBefore) P.buildPower = function (         )      {
    const r = buildBefore.apply(this, arguments);
    if (!CM.on || !this.camps || !this.camps.length) return r;
    const Pw = this.power || (this.emptyPower ? this.emptyPower(0, 'intact') : null);
    if (!Pw) return r;
    const src = S.powerModel && S.powerModel.source || { flood: { I: 8000, z: 5.5, cut: 0.45, half: 0.62, colour: [0.93, 0.96, 1] }, room: { I: 150, z: 2.6, cut: 0.4, colour: [1, 0.86, 0.62] } };
    for (const C of this.camps) {
      const node = (kind        , x        , y        , z        , up        , extra     ) => { const n = { id: Pw.nodes.length, kind, x, y, z, up, hp: 100, dead: false, cut: false, live: false, fuse: false, ...extra }; Pw.nodes.push(n); return n; };
      const gen = node('genset', C.genset.x, C.genset.y, 1, -1, { fuel: CM.fuel, hp: 120, camp: C.id, team: C.team });
      C.genNode = gen.id;
      for (const f of C.floods) {
        const s = src.flood;
        Pw.lights.push({ id: Pw.lights.length, kind: 'flood', x: f.x, y: f.y, z: (this.heightAt ? this.heightAt(f.x, f.y) : 0) + CM.mast - 0.3, node: gen.id, I: s.I, colour: s.colour, cut: s.cut,
          on: true, broken: false, hp: 40, lit: false, patch: null, flicker: 0, team: C.team, yaw: f.yaw, half: s.half || 0.62, camp: C.id });
      }
      /* a bulb in each tent, on while somebody is awake in it after dark (piece 2 switches them) */
      for (const bid of C.tents) {
        const b = this.buildings[bid];
        const svc = node('service', b.x, b.y, 2.5, gen.id, { building: b.id, camp: C.id });
        const s = src.room;
        Pw.lights.push({ id: Pw.lights.length, kind: 'room', x: b.x, y: b.y, z: (this.heightAt ? this.heightAt(b.x, b.y) : 0) + 2.2, node: svc.id, I: s.I, colour: s.colour, cut: s.cut,
          on: b.campKey === 'cp' || b.campKey === 'guard', broken: false, hp: 20, lit: false, patch: null, flicker: 0, team: C.team, building: b.id, camp: C.id,
          rx0: b.x - b.w / 2, ry0: b.y - b.d / 2, rx1: b.x + b.w / 2, ry1: b.y + b.d / 2 });
      }
    }
    Pw.dirty = true;
    return Pw || r;
  };

  /* ---- its men: the garrison and its hours (life.js) --------------------------------------------------------------------

     A camp's men live as Pristan's garrison lives (life.js, lifted for it): the guard in three reliefs on the sangars, the
     corporal of the guard taking each relief round, the posts rung from the guard tent; the duty officer and his signaller
     awake in the CP; the company asleep on its tents' floors at night, each man woken by what reaches him through canvas,
     at his own depth of sleep; the alarm raised by the guard or the duty officer when the picture says the enemy is here,
     the siren, the turn-out. What a camp adds (P.campLife): its record, read off its ground (the sangars its posts, the guard
     tent the guardroom, the section tents its billets, the CP its headquarters); its men raised by life at the side's own
     strength, in place of the men the skirmish made; its standing orders (each section's stretch of the wall); its day.

     The guard: one man a post in three reliefs. A company of under forty mans the gate and the two front sangars, more
     every sangar (EST). What is left after the guard, the CP and the duty NCO and orderly is the company, in sections of
     about eight, one of them the duty section, the quick reaction force. */
  const CL      = CM.life = CM.life || {
    /* the hour of the battle's start, by its time of day (EST: an attack at night comes in the small hours, at dusk before the
       dawn stand-to) */
    hour: { night: 2.5, dusk: 4.75, day: 10 },
    /* the company's sections: about this many men (EST) */
    section: 8,
    /* a man out of his kit puts it on at his bed space in this many seconds (EST: plates, helmet, belt) */
    kitOn: [20, 35],
    /* the rush: woken or caught out with the danger on him, a man goes in this many seconds with what is in his hands (EST:
       boots and rifle); his helmet too if his nerve holds (composure over `helmet`) */
    rush: [6, 14], helmet: 0.55,
    /* the danger that rushes him: a blast within `blast` m of him in the last `since` s, his suppression over `supp`, or the
       enemy seen within `seen` m */
    danger: { blast: 40, since: 20, supp: 0.15, seen: 90 },
    /* by day a man not on duty works or rests about the camp: at a place for this many seconds (EST) */
    stay: [90, 360],
  };

  /* the kit a man takes off and puts on: his plates, soft armour and helmet (factions.js issueKit: u.armour, u.headgear) */
  function kitOff(u     )       {
    if (u.campKit !== undefined) return;
    u.campKit = { armour: u.armour || null, headgear: u.headgear || 'helmet' };
    u.armour = null; u.headgear = 'cap';
  }
  function kitOn(u     , helmetOnly          )       {
    const K = u.campKit;
    if (!K) return;
    if (helmetOnly) { if (K.armour && K.armour.helmet) { u.armour = { helmet: K.armour.helmet }; u.headgear = 'helmet'; K.helmetOn = true; } return; }
    u.armour = K.armour; u.headgear = K.headgear; u.campKit = undefined;
  }
  let taskSeq = 0;
  const newTask = (L     , type        , at     , extra     ) => S._newTask ? S._newTask(type, at, extra) : { id: 'ct' + (L ? ++L.seq : ++taskSeq), type, at: { x: at.x, y: at.y }, ...(extra || {}) };

  P.campLife = function (           C     )      {
    const sim = this, LMo = S.lifeModel;
    if (!LMo || LMo.on !== true || !sim.lifeStart || !sim.lifePeople || sim.life) return null;
    const old = sim.units.filter((u     ) => u.team === C.team && !u.zombie && !u.editorRemoved && !u.vehicle);
    const n = old.filter((u     ) => u.alive && !u.incapacitated && !u.mounted).length;
    if (!n) return null;
    const tod = sim.timeOfDay || (S.settings && S.settings.timeOfDay) || 'day';
    /* the hour: the battle's own clock where it is placed in the world (the atlas: its date, its sun, the hour in the header),
       else the hour the time of day asks for */
    /* (One way 7.247) the battle's own placing (sim.atlas), never the page's: atlas-place.js puts a record of where the
       battle might have been on a battle that is not placed, for its ledger, and atlasOf hands that back, so the camp
       watched had its hour from the page's record and the camp headless from its time of day */
    const A = sim.atlas, W = A && A.when && A.when.hh != null ? A.when : null;
    const hour = W ? (W.hh + (W.mm || 0) / 60 + (sim.time || 0) / 3600) % 24 : tod === 'night' ? CL.hour.night : tod === 'dusk' ? CL.hour.dusk : CL.hour.day;
    const day = hour >= 6.5 && hour < 22;
    const posts = n < 40 ? C.posts.filter((p     ) => p.key === 'gate' || /^front/.test(p.key)) : C.posts;
    const tents = C.tents.map((i        ) => sim.buildings[i]);
    const guard = tents.find((b     ) => b.campKey === 'guard') || tents[0], secs = tents.filter((b     ) => /^section/.test(b.campKey));
    const cp = sim.buildings[C.cp.b];
    const fixed = posts.length * 3 + 2 + 3 + 2, rest = Math.max(4, n - fixed);
    const groups = Math.max(2, Math.round(rest / CL.section)), size = Math.max(3, Math.round(rest / groups)), sections = groups - 1;
    /* the stands: each section a stretch of the bays, the front wall first and then the sides from the front back */
    const order = C.bays.filter((b     ) => b.wall === 'front').concat(C.bays.filter((b     ) => b.wall !== 'front'));
    const stands      = {}, keys           = [];
    for (let s = 0; s < sections; s++) keys.push((s + 1) + ' SECTION');
    const per = Math.max(1, Math.floor(order.length / Math.max(1, sections)));
    keys.forEach((key, i) => {
      const run = order.slice(i * per, i === keys.length - 1 ? order.length : (i + 1) * per), m = run[Math.floor(run.length / 2)] || order[0];
      stands[key] = { x: m.x, y: m.y, face: { x: m.x + DM.cos(m.face) * 60, y: m.y + DM.sin(m.face) * 60 }, name: 'the ' + m.wall + ' wall', bays: run };
    });
    const rec      = { seed: (sim.operationSeed || sim.seed || 1) >>> 0, hour, team: C.team, lang: 'en', camp: C.id, keepsAll: true, unitsAsleep: true, dayAwake: day, keepSky: !!W,
      blackout: false, readiness: 'normal', stands,
      guard: { guardroom: { b: guard.id, x: guard.x, y: guard.y }, posts: posts.map((p     ) => ({ key: p.key, name: p.name, x: p.x, y: p.y, face: p.face, men: 1 })) },
      barracks: { b: (secs[0] || guard).id, billets: secs.map((b     ) => ({ b: b.id, beds: b.beds })), sections, sectionSize: size, musters: {}, armsRoom: null },
      hq: { b: cp.id, x: cp.x, y: cp.y }, siren: { x: cp.x, y: cp.y } };
    /* the men the skirmish made for this side give way to the garrison life raises, as many of them: taken off the field as
       the skirmish takes off the men beyond its force (editorRemoved, in their places in the list: a man's id is his place,
       and the next man made takes the next one) */
    const sq = new Set(old.map((u     ) => u.squad));
    for (const u of old) { u.editorRemoved = true; u.alive = false; u.path = []; }
    C.replaced = old.length;
    sim.squads = sim.squads.filter((q     ) => !(q.team === C.team && sq.has(q.key)));
    if (SIM.menMoved) SIM.menMoved();
    sim.lifeStart(rec);
    const made = sim.lifePeople({ sections, sectionSize: size, dutySection: true, drone: false });
    const L = sim.life;
    /* each section's ammunition bearer and its pioneer (the battle's SUPPLY and ENGINEER, below: the ammunition, alive) */
    for (const key of keys.concat(['DUTY SECTION'])) {
      const ms = L.people.filter((p     ) => p.squad === key && p.role === 'soldier').map((p     ) => sim.unitById(p.u)).filter(Boolean);
      const bearer = ms[3], pioneer = ms.length >= 6 ? ms[4] : null;
      if (bearer) { bearer.weapon = 'SUPPLY'; const sz = sim.magazineSize ? sim.magazineSize(bearer) : 30; bearer.spareMagazines = Array.from({ length: CM.fall.draw }, () => ({ rounds: sz, size: sz })); if (sim.syncReserve) sim.syncReserve(bearer); }
      if (pioneer) pioneer.weapon = 'ENGINEER';
    }
    /* the mortar line's crews: riflemen from the back of each section's list in turn (not its leader, its gunner, bearer,
       pioneer or medic), the company's sections first and then the duty section's, a tube's whole crew before the next tube
       is given a man (two men on one tube drop a bomb every 4 s; one man on each of two, each every 12 s) */
    const MB = C.mortars && sim.standingBattery ? sim.standingBattery(C.team, 'mortar') : null;
    if (MB) {
      const notCrew = new Set(['SUPPLY', 'ENGINEER', 'MG', 'AT', 'MEDIC', 'MARKSMAN', 'SNIPER']);
      const pools = keys.concat(['DUTY SECTION']).map((key) => L.people.filter((p     ) => p.squad === key && p.role === 'soldier').map((p     ) => sim.unitById(p.u)).filter(Boolean).slice(1).filter((u     ) => !notCrew.has(u.weapon)));
      const want = MB.tubes.length * CMM.crew;
      let got = 0;
      for (let pass = 0; got < want && pass < 4; pass++) for (const pool of pools) {
        if (got >= want) break;
        const u = pool[pool.length - 1 - pass];
        if (!u || u.onTube) continue;
        const ti = Math.floor(got / CMM.crew);
        sim.crewTube(MB, ti, u); u.campCrew = { tube: ti, n: got % CMM.crew };
        got++;
      }
      C.mortars.crew = got;
    }
    for (const key of keys) L.tasks[key] = newTask(L, 'DEFEND', sim.standable ? sim.standable(stands[key]) : stands[key], { face: stands[key].face, reason: 'Standing to on ' + stands[key].name });
    C.garrison = L.units.slice();
    C.life = { hour, day, posts: posts.length, sections, size, made };
    /* each soldier's kit at his bed space: the company sleeps out of it, and works out of it by day inside the wire (the
       guard, the CP and the duty section keep theirs on) */
    for (const id of L.units) {
      const u = sim.unitById(id); if (!u || !u.lifeState) continue;
      const p = L.people[u.lifeState.pid];
      u.campId = C.id;
      if (p.bed) u.campBed = { x: p.bed.x, y: p.bed.y, a: p.bed.a || 0, b: p.b };
      if (p.role === 'soldier' && p.squad !== 'DUTY SECTION') kitOff(u);
      if (day && p.role === 'soldier' && u.lifeState.duty === 'awake') { u.lifeState.duty = 'campday'; u.lifeState.until = 0; }
    }
    sim.log && sim.log('THE BASE', 'The garrison at ' + String(Math.floor(hour)).padStart(2, '0') + ':' + String(Math.round((hour % 1) * 60)).padStart(2, '0') + ': ' +
      posts.length + ' sangars manned in three reliefs, ' + sections + ' sections of ' + size + ' and the duty section, the CP; ' +
      (day ? 'the company at work about the camp' : 'the company asleep in its tents') + '.');
    return L;
  };

  /* ---- the day: a man not on duty at work or at rest about the camp -------------------------------------------------- */
  function daySites(C     , sim     , u     )        {
    const out        = [];
    /* a mortarman's day is at his pit, the tube laid on the final protective fire, or resting at his bed space */
    const MB = u.campCrew && sim.standingBattery ? sim.standingBattery(C.team, 'mortar') : null, MT = MB && MB.tubes[u.campCrew.tube];
    if (MT) {
      const sp = crewSpot(C, MT, u.campCrew.n);
      out.push({ x: sp.x, y: sp.y, why: 'At the mortar pit, ' + MT.name + ' laid on the FPF' }, { x: sp.x, y: sp.y, why: 'Cleaning ' + MT.name });
      if (u.campBed) out.push({ x: u.campBed.x, y: u.campBed.y, why: 'Resting at his bed space' });
      return out;
    }
    for (const id of C.park) { const v = sim.vehicles.find((x     ) => x.id === id); if (v && v.hp > 0) out.push({ x: v.x + DM.cos(v.angle || 0) * ((v.w || 4) / 2 + 1), y: v.y + DM.sin(v.angle || 0) * ((v.w || 4) / 2 + 1), why: 'Working on the ' + (sim.vehicleClass ? sim.vehicleClass(v).name : 'vehicle') }); }
    if (C.ammo) out.push({ x: C.ammo.x, y: C.ammo.y + 5, why: 'At the ammunition point' });
    if (C.genset) out.push({ x: C.genset.x, y: C.genset.y + 2.5, why: 'Seeing to the generator' });
    if (u.campBed) out.push({ x: u.campBed.x, y: u.campBed.y, why: 'Resting at his bed space' }, { x: u.campBed.x, y: u.campBed.y, why: 'Cleaning his rifle at his bed space' });
    out.push({ x: C.c.x - C.fx * 4, y: C.c.y + 2, why: 'Off duty, talking' });
    return out;
  }
  function stepDay(sim     , C     )       {
    const L = sim.life, now = sim.time;
    if (!L || L.alarm) return;
    for (const id of C.garrison || []) {
      const u = sim.unitById(id);
      if (!u || !u.alive || !u.lifeState || u.lifeState.duty !== 'campday' || u.lifeState.parked) continue;
      if ((u.path && u.path.length) || now < (u.lifeState.until || 0)) continue;
      const k = Math.floor(now / 60) + id;
      const sites = daySites(C, sim, u), s = sites[Math.floor(die(L.seed, id, 511, k) * sites.length) % sites.length];
      const at = sim.standable ? sim.standable({ x: s.x + (die(L.seed, id, 512, k) - 0.5) * 3, y: s.y + (die(L.seed, id, 513, k) - 0.5) * 3 }) : s;
      u.manual = true; u.posture = 'stand'; u.paceOrder = 'walk'; u.goal = { x: at.x, y: at.y };
      u.path = sim.pathTo ? sim.pathTo(u, at) : []; u.intent = s.why;
      u.lifeState.until = now + CL.stay[0] + die(L.seed, id, 514, k) * (CL.stay[1] - CL.stay[0]);
    }
  }

  /* ---- the rush ---------------------------------------------------------------------------------------------------------

     A man woken, or caught at work, when the alarm goes: with time, he puts his kit on at his bed space and goes to his
     stand; with the danger on him (a blast near him, rounds cracking past, the enemy in sight), he goes as he is, in seconds,
     with his rifle in his hand and, if his nerve holds, his helmet: his plates are left on the floor of the tent. Out of his
     kit, a round or a fragment finds him as it finds a man in a shirt (body-armour.js reads u.armour). */
  function danger(sim     , C     , u     )                {
    const D = CL.danger, now = sim.time;
    for (const b of C.blasts || []) if (now - b.t < D.since && Math.hypot(b.x - u.x, b.y - u.y) < D.blast * Math.max(0.5, b.scale || 1)) return 'a blast ' + Math.round(Math.hypot(b.x - u.x, b.y - u.y)) + ' m from him';
    if ((u.suppression || 0) > D.supp) return 'rounds cracking past';
    for (const id of u.seen || []) { const v = sim.unitById(id); if (v && v.team !== u.team && v.alive && Math.hypot(v.x - u.x, v.y - u.y) < D.seen) return 'the enemy in sight'; }
    return null;
  }
  function stepRush(sim     , C     )       {
    const L = sim.life, now = sim.time;
    if (!L) return;
    for (const id of C.garrison || []) {
      const u = sim.unitById(id);
      if (!u || !u.alive || u.incapacitated || !u.lifeState || u.lifeState.parked) continue;
      const S0 = u.lifeState, p = L.people[S0.pid];
      /* getting up: decided once, as he gets up */
      if (S0.duty === 'dress' && !S0.campDress) {
        const why = danger(sim, C, u);
        if (why && u.campKit) {
          S0.campDress = 'rush'; S0.dressUntil = Math.min(S0.dressUntil, now + CL.rush[0] + die(L.seed, id, 521, 0) * (CL.rush[1] - CL.rush[0]));
          const nerve = (u.person && u.person.traits && u.person.traits.composure) || 0.5;
          if (nerve > CL.helmet) kitOn(u, true);
          u.campRush = { t: now, why, helmet: u.headgear === 'helmet' };
          C.tally.rushed++;
          sim.log && sim.log('THE BASE', p.name + ' (' + (p.squad || '').toLowerCase() + ') is up and out with ' + why + ': his rifle' + (u.headgear === 'helmet' ? ' and his helmet' : '') + ', his plates left on the floor of the tent.');
        } else { S0.campDress = 'kit'; if (u.campKit) { kitOn(u); C.tally.kitted++; } }
      }
      /* caught at work by day when the alarm goes */
      if (S0.duty === 'campday' && L.alarm) {
        const why = danger(sim, C, u);
        u.manual = false; u.paceOrder = 'auto'; u.roe = 'free'; u.roeOrder = null; S0.duty = 'ready';
        /* (a man in his kit already, the duty section's, goes straight to his stand: at a daylight alarm five of them ran to
           their bed spaces to put on what they were wearing) */
        if (!u.campKit) { /* to his stand as he is */ }
        else if (why || !u.campBed) { u.campRush = { t: now, why: why || 'no time', helmet: false }; C.tally.rushed++; }
        else { S0.duty = 'kit'; S0.until = 0; u.manual = true; u.paceOrder = 'run'; u.goal = { x: u.campBed.x, y: u.campBed.y }; u.path = sim.pathTo ? sim.pathTo(u, u.campBed) : []; u.intent = 'Stand to: running for his kit'; }
      }
      /* at his bed space for his kit */
      if (S0.duty === 'kit') {
        const d = Math.hypot(u.x - u.campBed.x, u.y - u.campBed.y), why = danger(sim, C, u);
        if (why && u.campKit) { S0.duty = 'ready'; u.manual = false; u.paceOrder = 'auto'; u.campRush = { t: now, why, helmet: false }; C.tally.rushed++; continue; }
        if (d < 1.6 || !(u.path && u.path.length)) {
          if (!S0.until) { S0.until = now + CL.kitOn[0] + die(L.seed, id, 522, 0) * (CL.kitOn[1] - CL.kitOn[0]); u.path = []; u.posture = 'crouch'; u.intent = 'Stand to: plates and helmet on'; }
          else if (now >= S0.until) { kitOn(u); C.tally.kitted++; S0.duty = 'ready'; u.manual = false; u.paceOrder = 'auto'; u.intent = 'Stand to: to his stand'; }
        }
      }
    }
  }
  /* The company's strength is its garrison's: the men the skirmish made and the camp replaced were never on the field, and
     come off the break-off rule's starting count once, as the Foundry's stood-down sections do (machines-era.js). Counted
     in, a garrison of thirty read as half lost before a shot, and the base was given up at 96 s with every man alive. */
  const breakBefore = P.checkBreakOff;
  if (breakBefore) P.checkBreakOff = function (         )      {
    const had = !!this.startingStrength;
    const out = breakBefore.apply(this, arguments);
    if (!had && this.startingStrength && this.camps) for (const C of this.camps) if (C.replaced) this.startingStrength[C.team] = Math.max(1, this.startingStrength[C.team] - C.replaced);
    return out;
  };
  /* the blasts the camp feels (the battle's own blast, sim.blast), kept a little while */
  const blastBefore = P.blast;
  if (blastBefore) P.blast = function (           p     )      {
    const r = blastBefore.apply(this, arguments);
    if (p && this.camps && this.camps.length) for (const C of this.camps) {
      if (Math.abs(p.x - C.c.x) > C.Wd || Math.abs(p.y - C.c.y) > C.Wd) continue;
      (C.blasts = C.blasts || []).push({ x: p.x, y: p.y, t: this.time, scale: p.blastScale || 1 });
      if (C.blasts.length > 40) C.blasts.shift();
      C.tally.blasts++;
    }
    return r;
  };
  /* the camp's own system on the step frame: its day and the rush, every half second, after life's alarm */
  const ENG = root.CinderEngine;
  if (ENG && ENG.system) ENG.system({
    name: 'camp.life', reads: ['camps', 'life', 'units'], writes: ['units.task', 'units.kit'], every: 0.5, after: ['life.alarm'],
    when: (sim     ) => !!(sim.camps && sim.camps.length && sim.life && sim.life.camp != null),
    run(sim     ) { for (const C of sim.camps) { stepDay(sim, C); stepRush(sim, C); stepAmmo(sim, C); stepMortars(sim, C); stepCook(sim, C); if (C.fall) stepFall(sim, C); } },
  });

  /* P.campGarrison(C): the side's men are its garrison. With life (above) they are raised and live by the hour; without it,
     a section to a tent in the order the sections were made, each man given his bed space (u.campBed) and stood by his
     tent. */
  P.campGarrison = function (           C     )      {
    const sim = this;
    if (CM.life.on !== false && sim.campLife && sim.campLife(C)) return C.garrison.length;
    const men = sim.units.filter((u     ) => u.team === C.team && u.alive && !u.incapacitated && !u.mounted && !u.editorRemoved && !u.zombie);
    const keys           = [];
    for (const u of men) if (!keys.includes(u.squad)) keys.push(u.squad);
    const tents = C.tents.map((i        ) => sim.buildings[i]).filter((b     ) => b && /^section/.test(b.campKey));
    const guard = C.tents.map((i        ) => sim.buildings[i]).find((b     ) => b && b.campKey === 'guard');
    const beds        = [];
    for (const b of tents) for (const bd of b.beds) beds.push({ b, bd, used: false });
    if (guard) for (const bd of guard.beds) beds.push({ b: guard, bd, used: false });
    C.garrison = [];
    let k = 0;
    keys.forEach((key, si) => {
      const B = tents.length ? tents[si % tents.length] : null;
      for (const u of men.filter((m     ) => m.squad === key)) {
        /* his bed space in his section's tent, else the next free one anywhere */
        let slot = beds.find((s) => !s.used && s.b === B) || beds.find((s) => !s.used);
        if (slot) slot.used = true;
        u.campBed = slot ? { x: slot.bd.x, y: slot.bd.y, a: slot.bd.a, b: slot.b.id } : null;
        u.campId = C.id;
        C.garrison.push(u.id);
        /* (by his tent's door, in a loose knot) */
        const at = B ? { x: B.x + (B.w / 2 + 2) * (C.fx > 0 ? 1 : -1) * 0 + ((k % 3) - 1) * 1.6, y: B.y + (B.d / 2 + 2.5) * (k % 2 ? 1 : -1) + (Math.floor(k / 6) % 2) * 1.4 } : { x: C.c.x, y: C.c.y };
        k++;
        const p = sim.standable ? sim.standable(at) : at;
        u.x = p.x; u.y = p.y; u.path = []; u.angle = C.fx > 0 ? 0 : Math.PI;
        if (sim.markPlaced) sim.markPlaced(u);
        u._vx = 0; u._vy = 0; u._lx = u.x; u._ly = u.y;
      }
    });
    if (SIM.menMoved) SIM.menMoved();
    return C.garrison.length;
  };

  /* ---- when it is laid ------------------------------------------------------------------------------------------------

     As the battle's making ends: this file loads after lie.js, so the ground it is sited on and laid on is the map's own, its
     drains dug (a camp laid before them had its HESCO cut where they ran, and a drain through the guard tent). What it lays
     is stood on the ground by the battle's own seal (seat-seal.js), as the Lie of the land stands what it changed. */
  const setupBefore = P.setup;
  P.setup = function (         )      {
    const r = setupBefore.apply(this, arguments);
    this.camps = [];
    if (this._campPending) {
      this._campPending = false;
      /* (where no ground will take a camp, the base is the evacuation's own, as it was: 7.88) */
      if (S.evacuate && S.evacuate.campBase && !S.evacuate.campBase(this) && S.evacuate.layOpenBase) S.evacuate.layOpenBase(this);
      /* (the skirmish's clock decided its sectors at nine minutes, and the evacuation read that defeat as the base lost: at
         540 s, the garrison all standing, everybody ran for the vehicles) */
      if (this.camps.length) this.operationLimit = Math.max(this.operationLimit || 0, CM.hold);
      /* (its one objective is the base, weighing nothing: the skirmish's three sectors were open fields the enemy walked
         through, and holding them six minutes read as "Sector control victory", the base lost at 468 s with its walls
         manned. A base is lost when its commander reads it lost (the evacuation's own rule: what he has left against what
         he has seen, the enemy inside the wire) or his company breaks; the marker shows who holds it) */
      if (this.camps.length) { const C0 = this.camps[0]; this.sectors = [{ name: 'THE BASE', x: C0.c.x, y: C0.c.y, id: 0, control: C0.team === 0 ? 1 : -1, owner: C0.team, weight: 0, contested: false }]; this.sectorScore = [0, 0]; }
      else this.log && this.log('THE BASE', 'There is no open ground for a base on this map (houses, roads or water everywhere it could stand): the company holds the open ground instead.');
      /* the ground indexed again with the camp's track in it: its bed laid as every road's is (battlefield.js road beds), so
         where it crosses a road's ditch to reach the road the ditch is filled under it, as a farm track's mouth is culverted
         (graded as a place's road is, places.js: no ditch or crown of its own); laid before, the lorries met a 0.5 m ditch
         4 m outside the gate */
      if (this.camps.length) { this._reliefIdx = null; if (this.reliefIndex && this.relief && this.relief.length > 24) this.reliefIndex(); }
      if (this.camps.length && this._sealed && typeof this.sealSeats === 'function') {
        this.sealSeats();
        /* (a run on ground that falls is stepped into level panels, the extra panels added at the end of the list with
           everything the run had: they are the camp's too) */
        for (const C of this.camps) C.pieces = this.objects.filter((o     ) => o && o.camp === C.id && o.campPart !== 'tent').map((o     ) => o.id);
      }
    }
    return r;
  };

  /* ---- the ammunition, alive ---------------------------------------------------------------------------------------

     The ammunition point's crates are the battle's own ammunition points (ammunition.js: o.fixture 'ammo', a counted stock
     in o.rounds that a fill takes from round for round): a man who runs dry walks back to them, as he would to any. Each
     section has its ammunition bearer (the battle's SUPPLY: his spare magazines carried forward to whoever is thinnest,
     ammunition.js supplyRun) and its pioneer (the battle's ENGINEER: hasty cover and fighting positions toward the threat,
     engineering.js). A bearer whose spares are gone goes back to the point and draws a box: the stock goes down by what he
     takes, and a point that is empty is empty. */
  function campPoints(sim     , C     )        {
    return C.pieces.map((id        ) => sim.objects[id]).filter((o     ) => o && o.fixture === 'ammo' && o.hp > 0 && (o.rounds || 0) > 0);
  }
  function stepAmmo(sim     , C     )       {
    const L = sim.life, now = sim.time;
    if (!L || !L.alarm) return;
    for (const id of C.garrison || []) {
      const u = sim.unitById(id);
      if (!u || !u.alive || u.incapacitated || u.weapon !== 'SUPPLY' || u.manual || (u.spareMagazines || []).length) continue;
      if (now < (u.campDrawAt || 0)) continue;
      u.campDrawAt = now + 4;
      const pts = campPoints(sim, C);
      if (!pts.length) continue;
      pts.sort((a     , b     ) => dist(u, a) - dist(u, b));
      const p = pts[0];
      if (dist(u, p) > 2.4) {
        const d = dist(u, p) || 1, at = sim.standable ? sim.standable({ x: p.x + (u.x - p.x) / d * 1.6, y: p.y + (u.y - p.y) / d * 1.6 }) : p;
        u.commitUntil = 0;
        if (sim.assignTactical) sim.assignTactical(u, at, 'Back to the ammunition point for a box');
        u.campDrawAt = now + 10;
        continue;
      }
      const size = sim.magazineSize ? sim.magazineSize(u) : 30;
      let want = CM.fall.draw, got = 0;
      for (const q of pts) { while (want > 0 && q.rounds >= size) { q.rounds -= size; want--; got++; } if (!want) break; }
      for (let i = 0; i < got; i++) u.spareMagazines.push({ rounds: size, size });
      if (sim.syncReserve) sim.syncReserve(u);
      C.tally.drawn += got * size;
      sim.log && sim.log('THE BASE', (u.person && u.person.name || 'A bearer') + ' draws a box at the ammunition point: ' + got + ' magazines; ' +
        campPoints(sim, C).reduce((s        , q     ) => s + q.rounds, 0) + ' rounds left in it.');
    }
  }

  /* ---- the mortar line, manned -------------------------------------------------------------------------------------------

     With the alarm, a mortarman up and dressed (or up and out in a rush) goes to his tube, not to his section's stretch of
     wall, and kneels behind it: his duty is the tube's (life.js leaves a duty it does not know to its man). The tubes fire
     what the CP calls (fire-support.js and registered-fire.js, the camp's side running itself); a round leaves a tube only
     with its crew at it (src/tubes.ts). */
  /* the box of the stock nearest him that still has bombs (of a kind, or any) */
  function dumpFor(sim     , MB     , u     , what         )      {
    let best      = null, bd = Infinity;
    for (const id of MB.dumps || []) {
      const o = sim.objects[id];
      if (!o || !(o.hp > 0) || !(what ? (o[what] || 0) > 0 : (o.he || 0) + (o.illum || 0) > 0)) continue;
      const d = Math.hypot(o.x - u.x, o.y - u.y);
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }
  /* An errand kept: a man the battle's other rules have taken off his way (reorganisation.js sends a man whose section is
     thinned to join another: "Joining GAT FIVE" took a bomb carrier 35 m off his way; a drill drops a man's manual) is put
     back on it, once a second at most. A mortarman is of the mortar line, not rejoining a section. */
  function keepGoing(sim     , u     , at     , why        )       {
    u.rejoining = null;
    const end = u.path && u.path.length ? u.path[u.path.length - 1] : null;
    if (u.manual && end && Math.hypot(end.x - at.x, end.y - at.y) < 1.2) return;
    if (sim.time < (u.campGoAt || 0)) return;
    u.campGoAt = sim.time + 1;
    sendTo(sim, u, at, why);
  }
  /* BOMBS UP: to the ammunition point, the bombs taken from the box, carried back and put down by the tube */
  function stepFetch(sim     , C     , MB     , T     , u     , j        )       {
    const K = u.campFetch, now = sim.time, sp = crewSpot(C, T, j);
    if (K.state === 'back') {
      if (Math.hypot(u.x - sp.x, u.y - sp.y) < 1.0) {
        const n = sim.handBombs(MB, T, u);
        u.campFetch = null; C.tally.bombsUp = (C.tally.bombsUp || 0) + n;
        sim.log && sim.log('THE BASE', (u.person && u.person.name || 'A mortarman') + ' brings ' + n + ' bombs up to ' + T.name + ': ' + T.he + ' there now.');
      } else keepGoing(sim, u, sp, 'Bringing ' + ((u.bombs && u.bombs.he + u.bombs.illum) || 0) + ' bombs up to ' + T.name);
      return;
    }
    /* (to a box that has what his tube wants: sent to the nearest box with anything in it, two carriers by day walked to one
       left with only illumination and brought up "0 bombs" eleven times each while 72 HE stood in the next boxes) */
    const want = (T.he || 0) <= CMM.low ? 'he' : 'illum';
    const kept = K.box != null ? sim.objects[K.box] : null, box = kept && kept.hp > 0 && (kept[want] || 0) > 0 ? kept : dumpFor(sim, MB, u, want);
    if (!box) { u.campFetch = null; return; }
    K.box = box.id;
    const at = box.reach || box, d = Math.hypot(u.x - at.x, u.y - at.y);
    if (K.state === 'going') {
      if (d < 0.9) { K.state = 'taking'; K.until = now + CMM.take[0] + die(sim.life ? sim.life.seed : 1, u.id, 641, Math.floor(now)) * (CMM.take[1] - CMM.take[0]); u.path = []; u.posture = 'crouch'; u.intent = 'Bombs up: taking them out of the box for ' + T.name; }
      else keepGoing(sim, u, at, 'Bombs up: to the ammunition point for ' + T.name);
      return;
    }
    if (now >= K.until) {
      const c = sim.drawBombs(MB, u, box, CMM.carry.he, (T.illum || 0) < CMM.ready.illum ? CMM.carry.illum : 0);
      /* (nothing in his arms: another box, or back to his tube with nothing to bring) */
      if (!c || !(c.he + c.illum > 0)) { K.box = null; K.state = 'going'; if (!dumpFor(sim, MB, u, want)) { u.campFetch = null; } return; }
      K.state = 'back';
      sendTo(sim, u, sp, 'Bringing ' + (c.he + c.illum) + ' bombs up to ' + T.name);
    }
  }
  function stepMortars(sim     , C     )       {
    const MB = C.mortars && sim.standingBattery ? sim.standingBattery(C.team, 'mortar') : null, L = sim.life;
    if (!MB || !L || !L.alarm) return;
    const up = (T     ) => !T.denied && sim.objects[T.o] && sim.objects[T.o].hp > 0;
    /* a crew whose tube is gone (a blast, a fire) goes to the nearest tube still standing that is short of its crew */
    for (const T of MB.tubes) {
      if (up(T)) continue;
      for (const id of T.crew.slice()) {
        const u = sim.unitById(id);
        if (!ableU(u) || u.onTube !== T.key || (u.rearguard && u.rearguard.free) || u.campFetch) continue;
        const to = MB.tubes.filter((Q     ) => Q !== T && up(Q) && Q.crew.filter((k        ) => ableU(sim.unitById(k)) && sim.unitById(k).onTube === Q.key).length < CMM.crew)
          .sort((a     , b     ) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
        if (!to) continue;
        sim.crewTube(MB, to.i, u); u.campCrew = { tube: to.i, n: to.crew.indexOf(u.id) };
        sim.log && sim.log('THE BASE', (u.person && u.person.name || 'A mortarman') + "'s tube is gone: he goes to " + to.name + '.');
      }
    }
    for (const T of MB.tubes) {
      /* bombs up: the second man at a tube that is down to `low` (or, in the dark, out of illumination), or the one man at a
         tube that is out, goes for more */
      if (up(T) && !T.crew.some((id        ) => { const m = sim.unitById(id); return ableU(m) && m.onTube === T.key && m.campFetch; })) {
        const at = T.crew.map((id        , j        ) => ({ m: sim.unitById(id), j })).filter((e     ) => ableU(e.m) && e.m.onTube === T.key && e.m.lifeState && e.m.lifeState.duty === 'mortar' &&
          Math.hypot(e.m.x - crewSpot(C, T, e.j).x, e.m.y - crewSpot(C, T, e.j).y) < 0.9);
        const dark = sim.isDark ? sim.isDark() : false;
        const wantHe = T.he <= CMM.low && dumpFor(sim, MB, T, 'he'), wantIl = dark && !(T.illum > 0) && dumpFor(sim, MB, T, 'illum');
        if (at.length >= 2 && (wantHe || wantIl) || at.length === 1 && !(T.he > 0) && wantHe) at[at.length - 1].m.campFetch = { tube: T.i, state: 'going', until: 0, box: null };
      }
      T.crew.forEach((id        , j        ) => {
      const u = sim.unitById(id), S0 = u && u.lifeState;
      if (!ableU(u) || !S0 || u.onTube !== T.key || T.denied || (u.rearguard && u.rearguard.free)) return;
      /* (taken once turned out, armed and mustered, or up and out in a rush: taken at the arms-room door, the orderly's rifle
         sent him back to the muster, and the two pulled him to and fro) */
      if (S0.parked || !(S0.duty === 'ready' || S0.duty === 'fight' || S0.duty === 'mortar')) return;
      if (S0.duty !== 'mortar') { S0.duty = 'mortar'; u.roe = 'free'; u.roeOrder = null; }
      if (u.campFetch) { stepFetch(sim, C, MB, T, u, j); return; }
      const sp = crewSpot(C, T, j);
      if (Math.hypot(u.x - sp.x, u.y - sp.y) < 0.9) {
        u.path = []; u.manual = true; u.posture = 'crouch'; u.angle = T.az; u.rejoining = null;
        u.intent = 'On the mortar: ' + T.name + ', ' + T.he + ' bombs left' + (T.illum ? ' and ' + T.illum + ' illumination' : '');
        return;
      }
      keepGoing(sim, u, sp, 'To the mortar pit: ' + T.name);
      });
    }
  }
  /* the side runs itself where a camp's life runs it: its CP calls the side's fire (fire-support.js supportDirector,
     registered-fire.js stepRegistered), as the AI's side always has */
  P.sideRunsItself = function (           team        )          {
    const L = this.life;
    return !!(L && L.camp != null && L.team === team && this.camps && this.camps.length);
  };

  /* ---- the fall: what is held, destroyed and taken while the camp is got out of (CM.fall, its figures EST) -------------------------------------

     When the camp is given up (the evacuation's call), its commander does what such a commander does (EST, from accounts of
     bases overrun): he leaves a rearguard to buy the others their time, and he denies the enemy what matters.
     THE REARGUARD   the guard (its sangars and its tent) and the section on the stretch of wall nearest the enemy hold where
                     they are (the withdrawal leaves them their tasks: ai-company.js mission.hold) and are given no seats,
                     UNTIL every other vehicle is out of the wall and `rear.clear` s more, or `rear.most` s have gone, or
                     they are broken (half of them down, or the enemy within `rear.close` m of them). Then they run for the
                     vehicle kept for them (the park's biggest by the gate, given nobody till then) or any with room, or go
                     on foot. Its driver's nerve is his own: he may not wait.
     THE CHARGE      the duty NCO (else the orderly) goes to the ammunition point and lays a charge among the crates, its
                     delay set to fire after the rearguard is let go; then he is of the rearguard's lift. It fires as the
                     battle's blast; a crate a blast or a round takes cooks off, its rounds going up in bursts.
     THE SET         the signaller packs the CP's set and takes it with him; if he is down, the duty officer smashes it;
                     if both are down it is left where it stands.
     WHAT IS LEFT    a vehicle given up in the camp ("cannot get out") has a grenade put into it by a man of ours who is near
                     it and has one, thrown as any grenade is (grenades.js). */
  CM.fall = CM.fall || {
    on: true,
    rear: { clear: 20, most: 240, broken: 0.5, close: 25 },
    charge: { lay: [60, 90], after: 60, most: 360, scale: 3.5 },
    set: { pack: [30, 45], smash: 20 },
    cook: { every: [1.5, 6], per: 220, scale: [0.2, 0.5] },
    draw: 10,
  };
  const unitOfP = (sim     , L     , p     ) => (p && p.u != null ? sim.unitById(p.u) : null);
  const ableU = (u     ) => !!(u && u.alive && !u.incapacitated && !u.mounted && !u.pw);
  function sendTo(sim     , u     , at     , why        )       {
    const p = sim.standable ? sim.standable(at) : at;
    u.manual = true; u.posture = 'stand'; u.paceOrder = 'run'; u.goal = { x: p.x, y: p.y };
    u.path = sim.pathTo ? sim.pathTo(u, p) : []; u.intent = why;
  }
  function fallBegins(sim     , C     )       {
    const L = sim.life, now = sim.time, R = CM.fall.rear;
    const pic = (sim.picture ? sim.picture(C.team) : []).filter((p     ) => p && p.x != null && now - p.time < 90);
    const foe = pic.length ? { x: pic.reduce((s        , p     ) => s + p.x, 0) / pic.length, y: pic.reduce((s        , p     ) => s + p.y, 0) / pic.length } : { x: C.c.x + C.fx * 120, y: C.c.y };
    const stands = (L && L.rec && L.rec.stands) || {};
    let near                = null, nd = Infinity;
    for (const k of Object.keys(stands)) { const d = Math.hypot(stands[k].x - foe.x, stands[k].y - foe.y); if (d < nd) { nd = d; near = k; } }
    /* (a rearguard is a part, not most, of what is left: at most a third of the men still able, EST; the sangars nearest the
       enemy first, then the section on the threatened stretch, then the guard tent's men. Taken whole, a garrison down to
       sixteen left thirteen of them holding) */
    const able0 = sim.units.filter((u     ) => ableU(u) && u.team === C.team).length, most = Math.max(2, Math.round(able0 / 3));
    const order           = ((L && L.posts) || []).slice().sort((p     , q     ) => Math.hypot(p.x - foe.x, p.y - foe.y) - Math.hypot(q.x - foe.x, q.y - foe.y)).map((p     ) => 'POST ' + p.key.toUpperCase());
    if (near) order.push(near);
    order.push('GUARD');
    const keys = new Set        ();
    let count = 0;
    for (const k of order) {
      const n = sim.units.filter((u     ) => ableU(u) && u.team === C.team && u.squad === k).length;
      if (!n || (count && count + n > most)) continue;
      keys.add(k); count += n;
      if (count >= most) break;
    }
    const gatePost = C.posts.find((p     ) => p.key === 'gate') || C.posts[0];
    const hold      = {};
    for (const q of sim.squads) {
      if (q.team !== C.team || !keys.has(q.key)) continue;
      const post = L && L.posts.find((p     ) => 'POST ' + p.key.toUpperCase() === q.key), st = stands[q.key];
      const at = post || st || gatePost, face = post ? post.face : st ? st.face : foe;
      hold[q.key] = newTask(L, 'DEFEND', sim.standable ? sim.standable(at) : at, { face, reason: 'The rearguard: holding ' + (post ? post.name : st ? st.name : 'the gate') + ' while the others get out' });
    }
    const men = sim.units.filter((u     ) => ableU(u) && u.team === C.team && keys.has(u.squad));
    for (const u of men) u.rearguard = { free: false, at: now };
    /* the vehicle kept for them: the park's with most seats, nearest the gate */
    let held      = null, hs = -Infinity;
    for (const id of C.park) {
      const v = sim.vehicles.find((x     ) => x.id === id);
      if (!v || !(v.hp > 0) || v.editorRemoved) continue;
      const seats = S.evacuate && S.evacuate.room ? S.evacuate.room(sim, v) : 0;
      const sc = seats * 10 - dist(v, C.gate);
      if (seats > 2 && sc > hs) { hs = sc; held = v; }
    }
    if (held) held.campHeld = true;
    const F      = C.fall = { at: now, foe, rear: { keys: [...keys], hold, men: men.map((u     ) => u.id), n0: men.length, near }, held: held ? held.id : null,
      released: null, clearAt: null, charge: null, set: null, denied: 0 };
    /* the charge: the duty NCO, else the orderly */
    const by = [L && L.dutyNco, L && L.orderly].map((p     ) => unitOfP(sim, L, p)).find(ableU);
    if (by && campPoints(sim, C).length) {
      by.rearguard = { free: false, why: 'the charge', at: now };
      F.charge = { by: by.id, state: 'going', until: null, fuseAt: null };
      sendTo(sim, by, { x: C.ammo.x - C.fx * 4.5, y: C.ammo.y }, 'To the ammunition point with a charge');
    }
    /* the set: the signaller */
    const sig = unitOfP(sim, L, L && L.signaller);
    if (ableU(sig) && C.cp && C.cp.set) {
      sig.rearguard = { free: false, why: 'the set', at: now };
      F.set = { by: sig.id, state: 'going', until: null };
      sendTo(sim, sig, C.cp.set, 'To the set, to pack it');
    }
    /* the mortars: their crews stay on the tubes, the final protective fire called while the others get out, until the
       rearguard goes or the bombs are gone; then a thermite grenade on each tube they are at */
    const MB = C.mortars && sim.standingBattery ? sim.standingBattery(C.team, 'mortar') : null;
    let onTubes = 0;
    if (MB) {
      for (const T of MB.tubes) for (const id of T.crew) { const u = sim.unitById(id); if (ableU(u) && !(u.rearguard && u.rearguard.why === 'the mortars')) { u.rearguard = { free: false, why: 'the mortars', at: now }; onTubes++; } }
      const fpf = ((sim.registered && sim.registered[C.team]) || []).find((t     ) => t.fpf && t.kind === 'mortar');
      F.fpf = fpf && sim.callRegistered ? sim.callRegistered(C.team, fpf) : 'none registered';
    }
    sim.log && sim.log('THE BASE', 'The rearguard: ' + men.length + (men.length === 1 ? ' man (' : ' men (') + [...keys].map((k) => k.toLowerCase()).join(', ') + ') hold while the others get out' +
      (onTubes ? '; ' + onTubes + ' on the mortars' + (F.fpf === null ? ', the final protective fire called' : '') : '') +
      (held ? ', the ' + (sim.vehicleClass ? sim.vehicleClass(held).name : 'lorry') + ' kept for them' : '') + '. ' +
      (F.charge ? 'The duty NCO goes to blow the ammunition point. ' : '') + (F.set ? 'The signaller goes to take the set.' : ''));
  }
  function releaseRear(sim     , C     , why        )       {
    const F = C.fall, now = sim.time;
    if (F.released != null) return;
    F.released = now; F.why = why;
    let n = 0;
    for (const id of F.rear.men) { const u = sim.unitById(id); if (u && u.rearguard && u.rearguard.why == null) { u.rearguard.free = true; if (ableU(u)) n++; } }
    /* the charge's man and the set's are free once their work is done or given up */
    const held = F.held != null ? sim.vehicles.find((x     ) => x.id === F.held) : null;
    if (held) held.campHeld = false;
    if (F.charge && F.charge.state === 'laid') F.charge.fuseAt = Math.min(F.charge.fuseAt, now + CM.fall.charge.after);
    sim.log && sim.log('THE BASE', 'The rearguard goes (' + why + '): ' + n + ' men run for ' + (held ? 'the ' + (sim.vehicleClass ? sim.vehicleClass(held).name : 'lorry') + ' kept for them' : 'whatever has room') + '.');
    if (sim.evac && S.evacuate && S.evacuate.plan) S.evacuate.plan(sim);
  }
  function freeMan(sim     , u     )       {
    if (!u) return;
    if (u.rearguard) { u.rearguard.why = null; u.rearguard.free = true; }
    u.manual = false; u.path = []; u.paceOrder = 'auto';
    if (sim.evac && S.evacuate && S.evacuate.plan) S.evacuate.plan(sim);
  }
  function stepFall(sim     , C     )       {
    const F = C.fall, L = sim.life, now = sim.time, CF = CM.fall;
    /* THE CHARGE */
    const K = F.charge;
    if (K && (K.state === 'going' || K.state === 'laying')) {
      const u = sim.unitById(K.by);
      if (!ableU(u)) { K.state = 'lost'; sim.log && sim.log('THE BASE', 'The man with the charge is ' + (!u ? 'gone' : u.dead ? 'killed' : u.incapacitated ? 'hit' : u.pw ? 'taken' : u.mounted ? 'aboard a vehicle' : 'down') + ' before it is laid: the ammunition point is left as it is.'); }
      else if (K.state === 'going') {
        if (Math.hypot(u.x - C.ammo.x, u.y - C.ammo.y) < 6.5) { K.state = 'laying'; K.until = now + CF.charge.lay[0] + die(L ? L.seed : 1, u.id, 601, 0) * (CF.charge.lay[1] - CF.charge.lay[0]); u.path = []; u.posture = 'crouch'; u.intent = 'Laying a charge among the crates'; }
        else if (!(u.path && u.path.length)) sendTo(sim, u, { x: C.ammo.x - C.fx * 4.5, y: C.ammo.y }, 'To the ammunition point with a charge');
      } else if (now >= K.until) {
        K.state = 'laid'; K.fuseAt = F.released != null ? now + CF.charge.after : F.at + CF.charge.most;
        sim.log && sim.log('THE BASE', 'The charge is laid among the crates, its delay set to fire ' + (F.released != null ? 'a minute after the rearguard has gone' : 'after the rearguard goes') + '.');
        /* (he goes with the rearguard, or for a seat now if it has gone) */
        u.manual = false; u.path = []; u.paceOrder = 'auto'; u.rearguard = { free: F.released != null, at: now, why: null };
        if (F.released == null) F.rear.men.push(u.id); else if (sim.evac && S.evacuate && S.evacuate.plan) S.evacuate.plan(sim);
      }
    }
    if (K && K.state === 'laid' && now >= K.fuseAt) {
      K.state = 'fired';
      sim.blast({ x: C.ammo.x, y: C.ammo.y, blastScale: CF.charge.scale, owner: K.by, team: C.team, charge: true });
      /* (the charge is among the crates: it takes them, whatever its blast reaches) */
      for (const o of campPoints(sim, C)) if (Math.hypot(o.x - C.ammo.x, o.y - C.ammo.y) < CM.ammo.ring) o.hp = 0;
      /* (and the mortar line's boxes of bombs in it: they go up with it, src/tubes.ts) */
      for (const id of C.pieces) { const o = sim.objects[id]; if (o && o.campPart === 'bombs' && o.tube == null && o.hp > 0 && Math.hypot(o.x - C.ammo.x, o.y - C.ammo.y) < CM.ammo.ring) o.hp = 0; }
      sim.log && sim.log('THE BASE', 'The ammunition point goes up.');
    }
    /* THE SET */
    const T = F.set;
    if (T && (T.state === 'going' || T.state === 'packing')) {
      const u = sim.unitById(T.by), set = C.pieces.map((id        ) => sim.objects[id]).find((o     ) => o && o.placeProp === 'console');
      if (!set || !(set.hp > 0)) { T.state = 'gone'; }
      else if (!ableU(u)) {
        /* the duty officer smashes it, if he can */
        const off = unitOfP(sim, L, L && L.officer);
        if (ableU(off) && T.state !== 'smashing') { T.state = 'smashing'; T.by = off.id; T.until = null; off.rearguard = { free: false, why: 'the set', at: now }; sendTo(sim, off, C.cp.set, 'To smash the set'); sim.log && sim.log('THE BASE', 'The signaller is down: the duty officer goes to smash the set.'); }
        else if (T.state !== 'smashing') { T.state = 'left'; sim.log && sim.log('THE BASE', 'Nobody is left to take the set: it stands in the CP as it was.'); }
      } else if (Math.hypot(u.x - C.cp.set.x, u.y - C.cp.set.y) < 2.2) {
        if (T.until == null) { T.state = 'packing'; T.until = now + CF.set.pack[0] + die(L ? L.seed : 1, u.id, 611, 0) * (CF.set.pack[1] - CF.set.pack[0]); u.path = []; u.posture = 'crouch'; u.intent = 'Packing the set to carry'; }
        else if (now >= T.until) {
          set.editorRemoved = true; set.hp = 0; T.state = 'taken'; u.campSet = true; u.intent = 'With the set on his back';
          sim.log && sim.log('THE BASE', (u.person && u.person.name || 'The signaller') + ' has the set packed and on his back.');
          freeMan(sim, u);
        }
      } else if (!(u.path && u.path.length)) sendTo(sim, u, C.cp.set, 'To the set, to pack it');
    }
    if (T && T.state === 'smashing') {
      const u = sim.unitById(T.by), set = C.pieces.map((id        ) => sim.objects[id]).find((o     ) => o && o.placeProp === 'console');
      if (!set || !(set.hp > 0)) T.state = 'gone';
      else if (!ableU(u)) { T.state = 'left'; sim.log && sim.log('THE BASE', 'The duty officer is down: the set stands in the CP as it was.'); }
      else if (Math.hypot(u.x - C.cp.set.x, u.y - C.cp.set.y) < 2.2) {
        if (T.until == null) { T.until = now + CF.set.smash; u.path = []; u.intent = 'Smashing the set'; }
        else if (now >= T.until) { set.hp = 0; T.state = 'smashed'; sim.log && sim.log('THE BASE', 'The set is smashed where it stood.'); freeMan(sim, u); }
      } else if (!(u.path && u.path.length)) sendTo(sim, u, C.cp.set, 'To smash the set');
    }
    /* THE REARGUARD: until every other vehicle is out of the wall, or its time is up, or it is broken */
    if (F.released == null) {
      const R = CF.rear;
      let others = 0, away = 0;
      for (const id of C.park) {
        if (id === F.held) continue;
        const v = sim.vehicles.find((x     ) => x.id === id);
        others++;
        if (!v || !(v.hp > 0) || v.editorRemoved || v.evac === 'out' || v.evac === 'left' || (v.evac === 'going' && !sim.inCamp(v.x, v.y, C))) away++;
      }
      if (others && away >= others) { if (F.clearAt == null) F.clearAt = now; } else F.clearAt = null;
      const rm = F.rear.men.map((id        ) => sim.unitById(id)).filter((u     ) => u && u.rearguard && u.rearguard.why == null);
      const up = rm.filter(ableU);
      const mid = up.length ? { x: up.reduce((s        , u     ) => s + u.x, 0) / up.length, y: up.reduce((s        , u     ) => s + u.y, 0) / up.length } : C.c;
      const close = sim.units.some((v     ) => v.alive && !v.incapacitated && v.team !== C.team && !v.civilian && Math.hypot(v.x - mid.x, v.y - mid.y) < R.close);
      if (F.clearAt != null && now - F.clearAt >= R.clear) releaseRear(sim, C, 'the others are out of the wall');
      else if (now - F.at >= R.most) releaseRear(sim, C, 'its time is up');
      else if (F.rear.n0 && up.length <= F.rear.n0 * (1 - R.broken)) releaseRear(sim, C, 'half of it down');
      else if (close) releaseRear(sim, C, 'the enemy is on it');
    }
    /* THE TUBES: fired until the rearguard goes or their bombs are gone, then a thermite grenade on each by a man of its crew
       at it (grenades.js thermiteGrenade: it burns through what it lies on); a tube with nobody at it is left as it stands */
    const MB = C.mortars && sim.standingBattery ? sim.standingBattery(C.team, 'mortar') : null;
    /* (the FPF called again while the crews hold: "not ready" while a mission is running is no answer for good, and the day
       battle's call at the fall was refused once and never made again) */
    if (MB && F.released == null && F.fpf !== null && now >= (F.fpfAt || 0)) {
      F.fpfAt = now + 6;
      const fpf = ((sim.registered && sim.registered[C.team]) || []).find((t     ) => t.fpf && t.kind === 'mortar');
      if (fpf && sim.callRegistered && MB.tubes.some((T     ) => T.he > 0 && sim.tubeCrewAt(T) > 0)) F.fpf = sim.callRegistered(C.team, fpf);
    }
    if (MB) for (const T of MB.tubes) {
      if (T.denied) {
        if (T.denied.state === 'laying' && now >= T.denied.until) {
          const u = sim.unitById(T.denied.by);
          T.denied.state = 'burning';
          if (sim.thermiteGrenade) sim.thermiteGrenade({ x: T.x, y: T.y, owner: u ? u.id : -1 });
          sim.log && sim.log('THE BASE', (u && u.person && u.person.name || 'A mortarman') + ' puts a thermite grenade on ' + T.name + ': it burns through the barrel.');
          for (const id of T.crew) { const m = sim.unitById(id); if (m && m.rearguard && m.rearguard.why === 'the mortars') freeMan(sim, m); }
        }
        continue;
      }
      const tubeUp = sim.objects[T.o] && sim.objects[T.o].hp > 0;
      if (!tubeUp) { T.denied = { state: 'gone' }; for (const id of T.crew) { const m = sim.unitById(id); if (m && m.rearguard && m.rearguard.why === 'the mortars') freeMan(sim, m); } continue; }
      const dry = !((T.he || 0) > 0) && !dumpFor(sim, MB, T, 'he');
      if (F.released == null && !dry) continue;
      const by = T.crew.map((id        ) => sim.unitById(id)).find((u     ) => ableU(u) && Math.hypot(u.x - T.x, u.y - T.y) < 2.6);
      if (!by) {
        /* (let go with nobody of its crew at it: it is left as it stands, and they go for a seat) */
        if (F.released != null) {
          T.denied = { state: 'left' };
          for (const id of T.crew) { const m = sim.unitById(id); if (m && m.rearguard && m.rearguard.why === 'the mortars') freeMan(sim, m); }
          sim.log && sim.log('THE BASE', 'Nobody of its crew is at ' + T.name + ' when the rearguard goes: it stands in its pit as it was.');
        }
        continue;
      }
      T.denied = { state: 'laying', by: by.id, until: now + CMM.deny[0] + die(L ? L.seed : 1, by.id, 631, T.i) * (CMM.deny[1] - CMM.deny[0]) };
      by.path = []; by.posture = 'crouch'; by.intent = 'A thermite grenade on ' + T.name;
    }
    /* WHAT IS LEFT: a vehicle given up inside the wall gets a grenade from a man of ours near it who has one */
    for (const v of sim.vehicles) {
      if (v.team !== C.team || v.evac !== 'left' || v.campDenied || !(v.hp > 0) || !sim.inCamp(v.x, v.y, C)) continue;
      const u = sim.units.find((m     ) => ableU(m) && m.team === C.team && (m.grenades || 0) > 0 && Math.hypot(m.x - v.x, m.y - v.y) < 8);
      if (!u || !sim.throwGrenade) continue;
      v.campDenied = true; F.denied++;
      sim.throwGrenade(u, { x: v.x, y: v.y });
      sim.log && sim.log('THE BASE', (u.person && u.person.name || 'A man') + ' puts a grenade into the ' + (sim.vehicleClass ? sim.vehicleClass(v).name : 'vehicle') + ' they are leaving.');
    }
  }
  /* A crate a blast or a round has taken cooks off: its rounds go up in bursts, each a small blast of the battle's own. */
  function stepCook(sim     , C     )       {
    const now = sim.time, K = CM.fall.cook, seed = (sim.operationSeed || sim.seed || 1) >>> 0;
    for (const id of C.pieces) {
      const o = sim.objects[id];
      if (!o || o.fixture !== 'ammo' || o.hp > 0 || !((o.rounds || 0) > 0)) continue;
      if (o.cookAt == null) { o.cookAt = now + die(seed, id, 621, 0) * K.every[1]; C.tally.cooked++; sim.log && sim.log('THE BASE', 'A crate of ammunition is burning: it is cooking off.'); continue; }
      if (now < o.cookAt) continue;
      const k = Math.floor(now * 10) + id;
      sim.blast({ x: o.x + (die(seed, id, 622, k) - 0.5) * 2, y: o.y + (die(seed, id, 623, k) - 0.5) * 2, blastScale: K.scale[0] + die(seed, id, 624, k) * (K.scale[1] - K.scale[0]), owner: -1, team: -1, cookOff: true });
      o.rounds = Math.max(0, o.rounds - K.per);
      o.cookAt = now + K.every[0] + die(seed, id, 625, k) * (K.every[1] - K.every[0]);
    }
  }
  /* the call, in a camp: the rearguard and the denial set going before the seats are given (so the rearguard is given none) */
  const callBefore = P.callEvacuation;
  if (callBefore) P.callEvacuation = function (         )      {
    const E = this.evac, C = E && E.phase === 'holding' && E.camp != null && this.camps ? this.camps[E.camp] : null;
    if (C && CM.fall.on !== false && !C.fall) fallBegins(this, C);
    const r = callBefore.apply(this, arguments);
    if (r && r.error && C && C.fall && C.fall.released == null) { for (const u of this.units) if (u.rearguard) u.rearguard = null; C.fall = null; }
    return r;
  };
  /* the withdrawal leaves the rearguard holding (ai-company.js mission.hold) until it is let go */
  (S.missionHooks = S.missionHooks || []).push(function (           team        )      {
    if (!this.camps || !this.retreat || this.aftermath || this.decided) return null;
    for (const C of this.camps) {
      const F = C.fall;
      if (F && F.released == null && team === C.team) return { type: 'WITHDRAW', reason: 'Withdrawal: getting the wounded out and getting clear', hold: F.rear.hold };
    }
    return null;
  });

  /* ---- reading it -------------------------------------------------------------------------------------------------------- */
  /* Whether (x, y) is inside a camp's wall. */
  P.inCamp = function (           x        , y        , C      )      {
    for (const K of C ? [C] : this.camps || []) {
      const B = K.box;
      if (Math.abs(x - B.x) < B.w / 2 && Math.abs(y - B.y) < B.d / 2) return K;
    }
    return null;
  };
  S.camp = { model: CM, frameOf, siteCamp, die };
})(typeof globalThis !== 'undefined' ? globalThis : this);
