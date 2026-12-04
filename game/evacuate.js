/* GENERATED from src/evacuate.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* evacuate.ts (The evacuation 7.87) — a position that is lost, got out of in its vehicles. The company commander's call
   to evacuate; every man to the nearest vehicle with a seat for him, the first to reach an empty one at its wheel; each
   vehicle away by the roads to the company's own edge as soon as it is full or the enemy is on it, through the fire; off
   the field with everybody aboard; the men with no seat on foot with the withdrawal.

   Built on what the battle already does: the withdrawal (campaign-retreat.js orderWithdrawal: its call, its sections going
   back by drill, its men off at their own edge, the enemy noticing and pursuing, the result held while it runs, its
   reckoning) and embarking (embark.js mountUp: to the door, in through it one man at a time, pinned and on again). What it
   adds is what the withdrawal left out, the vehicles: it drove every vehicle off empty.

     THE BASE      settings.evacuation on a skirmish: side 0 holds its ground with a park of vehicles behind it, on its own
                   side, its lorries, a utility, cars, a van and motorcycles by its numbers, parked empty and nose out
                   (EV.park); side 1 is told to take the base, side 0 to hold it, until the call.
     THE CALL      side 0's commander calls it when he reads the base as lost (EV.call): half his men or more down and the
                   enemy his side has seen in the last minute twice what he has left, or the enemy seen inside the base in
                   strength; or when the player calls it (P.callEvacuation).
     THE SEATS     each man able to go, nearest pair first, to the nearest vehicle within reach with room; an empty
                   vehicle's wheel is room, and the first man given it is its driver (EV.reach). The driver runs for the
                   driver's door (places.js placeDoor) and takes the wheel (placeMount) after the seconds getting in takes;
                   the rest board as men board (mountUp: at the door one at a time). Everybody runs flat out.
     AWAY          a vehicle with a driver goes when it is full, when everybody given to it is aboard or down, when the
                   enemy is seen within EV.away.enemy of it, or EV.away.wait after the call; by the roads to the company's
                   own edge where a road reaches it, else over the ground; and it does not stop for the fire. A man its
                   vehicle left without him is given another with room, else he goes on foot; so is a man whose vehicle is
                   knocked out before he reaches it. A vehicle that cannot get out puts its men down to go on foot.
     OFF           at the edge a vehicle leaves the field with everybody in it, counted out with the withdrawal's own men.
   The withdrawal is not over while a vehicle with men in it is still on the field. S.evacModel.on false: nothing is laid,
   and nobody calls an evacuation. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const clamp = (x        , a        , b        ) => (x < a ? a : x > b ? b : x);
  const dist = (a     , b     ) => Math.hypot(a.x - b.x, a.y - b.y);
  const EV      = S.evacModel = S.evacModel || {
    on: true,
    /* the park: behind the base by `back` (m), no nearer its edge than `edge`, each vehicle its width and `gap` from the next;
       a lorry for every `perLorry` men of the garrison (at least one), then these */
    park: { back: 42, gap: 3, perLorry: 14, kinds: ['utility', 'saloon', 'saloon', 'van', 'sportbike', 'trailbike', 'sportbike'] },
    /* the base's ground: the park's middle between these fractions of the map's width in from the company's edge, scored
       by how much of it is shut (walls, houses, trees) and how level it is (`level` a metre of rise), the vehicles' noses
       `verge` (m) off the road's edge; the garrison on an arc
       `ring` (m) in front of the base, `arc` (rad) wide */
    site: { depth: [0.2, 0.32], verge: 2, ring: 16, arc: 2.2, level: 40 },
    /* a vehicle's own place in it: no more than `flat` (m) between the ground under its middle and under its corners (a
       motorcycle stood at a field drain's lip rolled in on its own and lay on its side before anybody reached it) */
    flat: 0.12,
    /* the call: down to `lost` of his men and the enemy seen at `odds` to one (in the last `seen` s), or `inside` of them seen
       within `radius` (m) of the base in the last `now` s */
    call: { lost: 0.5, odds: 2, seen: 60, inside: 3, radius: 40, now: 15 },
    /* a vehicle within reach (m); at the driver's door (m); getting in at the wheel (s, EST) */
    reach: 260, door: 2.4, getIn: [1.6, 3.0],
    /* a rider keeps this far (m) to his side of a road's middle (EST: a quarter of a 4.5 m road) */
    keep: 1.1,
    /* a vehicle getting away goes as fast as its road lets it, up to this (m/s, EST: 70 km/h on a minor road) */
    flatOut: 20,
    /* away: a driver alone, with nobody given to his vehicle, goes after `alone` (s) */
    away: { alone: 8 },
    /* (7.88) when a driver goes is his own nerve. His stress in his cab is built as the battle builds any man's (people.js:
       the fire he is under, a second at a time, the more for a man less composed; eased by his training and discipline),
       the fire on his vehicle his own, and an enemy he sees near it adding to it (EST: up to `seen.k` a second, by how far
       within `seen.r` m); he goes when it passes the point at which a man seeks cover (people.js: 0.62, more for his
       composure, less for his caution), held a little longer by mates almost at his door (up to `pull` more, each by how
       near within `mates` m); he waits `wait` s (by his discipline), and with mates near his door up to twice that, no more */
    nerve: { seen: { r: 80, k: 0.05 }, pull: 0.15, mates: 40, wait: [20, 50] },
    /* (7.88) on its way, a vehicle with room stops for a man of ours on foot within `reach` (m) and not behind it, if its
       driver has `spare` of his nerve left; it waits `wait` s for him at most */
    pick: { reach: 25, spare: 0.15, wait: 12 },
    /* (7.88) the wounded: a man carrying a casualty takes him to the nearest vehicle waiting within `reach` (m) with room
       (not a motorcycle), and he is lifted in at its door in a casualty's seconds (boarding.js); he takes a seat, laid
       across it or on the floor (EST: one). Who goes back for a casualty is the withdrawal's own rule (campaign-retreat.js
       retreatFetch: the nearest man free, within its 70 m); in an overrun base with a dozen casualties that can be most of
       the men still standing, and it is theirs to do */
    wounded: { reach: 150, door: 4.5 },
    /* stuck: no further than `moved` (m) in `every` (s) while going, `tries` new routes, then everybody out */
    stuck: { moved: 1.5, every: 6, tries: 3 },
    stats: { bases: 0, calls: 0, drivers: 0, away: 0, out: 0, menOut: 0, stuck: 0, nerve: 0, takeovers: 0, picked: 0, wounded: 0 },
  };

  const able = (sim     , t        ) => sim.units.filter((u     ) => u.alive && u.team === t && !u.incapacitated && !u.mounted && !u.editorRemoved && !u.zombie);
  const centre = (L       ) => { const c = { x: 0, y: 0 }; for (const u of L) { c.x += u.x / L.length; c.y += u.y / L.length; } return c; };
  const unit = (sim     , id     ) => (sim.unitById ? sim.unitById(id) : sim.units.find((u     ) => u.id === id));
  const vehicle = (sim     , id     ) => (sim.vehicles || []).find((v     ) => v.id === id);
  const nameOf = (sim     , v     ) => sim.vehicleClass(v).name;

  /* ---- the base ----------------------------------------------------------------------------------------------------- */

  /* Where the base stands. A generated skirmish puts each side on its own edge, and a base there has no behind to keep its
     vehicles in and nowhere to drive them. Its vehicles are kept by its road: the park is laid beside a road that runs
     toward the company's own edge and has a way along the roads to it, between EV.site.depth of the map in from that edge,
     where the ground beside the road is most open and level; the vehicles side by side along it with their noses EV.site.verge
     off its edge, so each pulls straight out onto it and turns for home. (Over the fields a saloon bogs in the loam and a
     drain turns a lorry back: in the first runs of this, all but the lorry nearest the road were given up as stuck.) Where
     no road will do, the most open level ground there, noses toward the edge. The base in front of the park, toward the
     enemy. Returns the park's middle P on the road (or the field), the way along its line, the way its noses point, the
     road's half width (0 for the field). */
  function siteBase(sim     )      {
    const W = sim.map.w, H = sim.map.h, e = sim.homeEdge ? sim.homeEdge(0) : { at: 2 }, side = e.at < W / 2 ? 1 : -1, C = EV.site;
    const score = (cx        , cy        , ax        , ay        , bx        , by        , A        , B        )         => {
      let shut = 0, lo = Infinity, hi = -Infinity;
      for (let a = -A; a <= A + 1e-9; a += 4) for (let b = -B; b <= B + 1e-9; b += B > 0 ? B : 1) {
        const qx = cx + ax * a + bx * b, qy = cy + ay * a + by * b;
        if (sim.blocked(Math.round(qx), Math.round(qy), 1.5, true)) shut++;
        const z = sim.heightAt ? sim.heightAt(qx, qy) : 0;
        if (z < lo) lo = z; if (z > hi) hi = z;
        if (B <= 0) break;
      }
      /* (level: the ground's rise and fall over it, a metre of it as bad as ten shut places) */
      return shut * 4 + (hi - lo) * C.level + Math.abs(cy - H / 2) * 0.05;
    };
    /* beside a road */
    const cands        = [];
    for (const r of sim.roads || []) {
      if (r.kind === 'bulb') continue;
      const pts = r.points || [], half = (r.width || 4) / 2;
      for (let i = 0; i + 1 < pts.length; i++) {
        const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = Math.hypot(dx, dy);
        if (L < 1 || Math.abs(dx / L) < 0.7) continue;   // (it runs toward the edge, or away)
        const tx = dx / L, ty = dy / L;
        for (let s = 0; s < L; s += 4) {
          const px = ax + tx * s, py = ay + ty * s, f = Math.abs(px - e.at) / W;
          if (f < C.depth[0] || f > C.depth[1] || py < H * 0.2 || py > H * 0.8) continue;
          for (const sg of [1, -1]) {
            const nx = -ty * sg, ny = tx * sg, off = half + C.verge + 3.5;
            cands.push({ s: score(px + nx * off, py + ny * off, tx, ty, nx, ny, 22, 3), px, py, tx, ty, nx, ny, half });
          }
        }
      }
    }
    cands.sort((a, b) => a.s - b.s);
    for (const c of cands.slice(0, 12)) {
      const P = { x: c.px, y: c.py }, to = exitFor(sim, P);
      if (!sim.carRoadRoute || !sim.carRoadRoute(P, to)) continue;
      return { P, along: { x: c.tx, y: c.ty }, nose: { x: -c.nx, y: -c.ny }, half: c.half, base: { x: P.x + side * EV.park.back, y: P.y }, side, road: true };
    }
    /* in the open */
    let best      = null, bs = Infinity;
    for (let f = C.depth[0]; f <= C.depth[1] + 1e-9; f += 0.025) {
      const px = e.at + side * W * f;
      for (let py = H * 0.25; py <= H * 0.75 + 1e-9; py += 8) {
        const sc = score(px, py, 0, 1, 1, 0, 22, 10);
        if (sc < bs) { bs = sc; best = { x: px, y: py }; }
      }
    }
    return { P: best, along: { x: 0, y: 1 }, nose: { x: -side, y: 0 }, half: 0, base: { x: best.x + side * EV.park.back, y: best.y }, side, road: false };
  }
  /* the garrison round its base: each section a stretch of an arc facing the enemy's edge, its men a couple of metres apart */
  function garrison(sim     , base     , side        )       {
    const keys = [...new Set(able(sim, 0).map((u     ) => u.squad))], n = keys.length, W = sim.map.w, H = sim.map.h;
    keys.forEach((key, k) => {
      const a = (n > 1 ? (k / (n - 1) - 0.5) : 0) * EV.site.arc, men = able(sim, 0).filter((u     ) => u.squad === key);
      const cx = base.x + side * DM.cos(a) * EV.site.ring, cy = base.y + DM.sin(a) * EV.site.ring * 1.6;
      men.forEach((u     , i        ) => {
        let p = { x: clamp(cx + ((i % 3) - 1) * 2.2, 3, W - 3), y: clamp(cy + (Math.floor(i / 3) - 1) * 2.2, 3, H - 3) };
        for (let t = 0; sim.blocked(p.x, p.y, 0.35) && t < 60; t++) p = { x: clamp(cx + (sim.random() - 0.5) * (4 + t), 3, W - 3), y: clamp(cy + (sim.random() - 0.5) * (4 + t), 3, H - 3) };
        u.x = p.x; u.y = p.y; u.path = []; u.angle = side > 0 ? 0 : Math.PI;
        if (sim.markPlaced) sim.markPlaced(u);
        u._vx = 0; u._vy = 0; u._lx = u.x; u._ly = u.y;
      });
    });
    if (SIM.menMoved) SIM.menMoved();
  }
  /* (The base 7.92) the base is a camp (src/camp.ts): a wall round it, its sangars, its tents, its park inside along the back
     wall; its men the garrison. The evacuation reads its park, its middle and the way home as it read its own. */
  function layCampBase(sim     )          {
    const CMod = S.campModel;
    if (!CMod || !CMod.on || !sim.layCamp) return false;
    const A = able(sim, 0);
    const C = sim.layCamp({ team: 0, men: A.length, name: 'the base' });
    if (!C) return false;
    if (sim.campGarrison) sim.campGarrison(C);
    const pull = new Map             ();
    for (const id of C.park) { const v = vehicle(sim, id); if (v) pull.set(id, (v.w || 4) + 3); }
    sim.evac = { phase: 'holding', base: { x: C.c.x, y: C.c.y }, rear: { x: -C.fx, y: 0 }, park: C.park.slice(), pull, n0: A.length, calledAt: null, why: null, nextAt: 0, planAt: 0, again: 0,
      men: new Map(), going: new Map(), moved: new Set(), lifts: [], bound: new Map(), out: { vehicles: 0, men: 0, wounded: 0 }, stuck: 0, camp: C.id };
    for (const id of C.park) { const v = vehicle(sim, id); if (v) v.evac = 'park'; }
    EV.stats.bases++;
    sim.log && sim.log('THE BASE', 'Hold the base. ' + C.park.length + ' vehicles in the park inside the wall, empty, keys in.');
    return true;
  }
  function layBase(sim     , open          )       {
    if (!able(sim, 0).length || !able(sim, 1).length || !sim.blocked) return;
    /* (a camp is laid on the ground as the battle's making leaves it, after the Lie of the land has dug its drains and stood
       everything on the ground again: camp.ts lays it from its own setup, which runs after lie.js's) */
    if (!open && S.campModel && S.campModel.on && sim.layCamp) { sim._campPending = true; return; }
    const W = sim.map.w, H = sim.map.h, E = EV.park, at = siteBase(sim), base = at.base;
    garrison(sim, base, at.side);
    const A = able(sim, 0);
    /* Its line along the road (or across the way out), its middle P. By a road its vehicles stand herringbone, nosed half
       toward the road and half along it toward home (rx, ry), so each pulls forward onto it and has only half a turn to
       make (EST, a yard's way: nosed square to the road, a lorry pulling out met the road at a right angle and backed and
       filled to make the turn); in the open, noses toward the edge. */
    const line = { x: at.along.x, y: at.along.y }, toRoad = { x: at.nose.x, y: at.nose.y }, px = at.P.x, py = at.P.y;
    const homeWay = line.x * -at.side > 0 ? 1 : -1;
    let rx = toRoad.x, ry = toRoad.y;
    if (at.road) { const hx = toRoad.x + line.x * homeWay, hy = toRoad.y + line.y * homeWay, hl = Math.hypot(hx, hy) || 1; rx = hx / hl; ry = hy / hl; }
    const across = { x: -ry, y: rx }, face = DM.atan2(ry, rx), slant = at.road ? Math.SQRT1_2 : 1;
    /* (each set back from the road's middle by its half width, the verge and what of its own hull lies toward the road:
       noses in a line; in the open, its half length) */
    const cls = (k        ) => S.vehicleClasses[k];
    const back0 = (k        ) => at.road ? at.half + EV.site.verge + Math.SQRT1_2 * ((cls(k).w || 4) + (cls(k).d || 2)) / 2 : (cls(k).w || 4) / 2;
    const kinds           = [];
    for (let i = 0; i < Math.max(1, Math.floor(A.length / E.perLorry)); i++) kinds.push('truck');
    for (const k of E.kinds) if (cls(k)) kinds.push(k);
    /* side by side along the line, a door's width between (more along the line, slanted) */
    const span = kinds.map((k) => ((cls(k).d || 2) + E.gap) / slant), total = span.reduce((a, b) => a + b, 0);
    const park        = [], pull = new Map             ();
    let o = -total / 2;
    /* its hard standing: gravel, laid as a road is (the chassis reads its surface, the sward paints it, the page draws it),
       from the road's verge back past the longest hull, the length of the line and some; the winter's wet loam beside a road
       bogged a Mule pulling out of its place */
    {
      const far = Math.max(...kinds.map((k) => back0(k) + (at.road ? Math.SQRT1_2 * ((cls(k).w || 4) + (cls(k).d || 2)) / 2 : (cls(k).w || 4) / 2))) + 1;
      const near = at.road ? at.half : -2, deep = far - near, mid = (far + near) / 2;
      const ox = px - toRoad.x * mid, oy = py - toRoad.y * mid, L = total / 2 + 4;
      (sim.roads = sim.roads || []).push({ points: [[ox - line.x * L, oy - line.y * L], [ox + line.x * L, oy + line.y * L]], width: deep, surface: 'gravel', apron: true });
    }
    /* a spot with room for its hull and a clear run out ahead of its nose, for a length and some (the parked hulls count:
       sim.blocked reads them) */
    const placed        = [];
    const room0 = (k        , x        , y        )          => {
      const c = S.vehicleClasses[k], r = Math.max(c.w || 4, c.d || 2) / 2 + 0.6;
      if (x < 12 || y < 12 || x > W - 12 || y > H - 12 || sim.blocked(Math.round(x), Math.round(y), r, true)) return false;
      /* (nor on another of the park: sim.blocked does not read hulls; side by side with a door's width between, nose to tail
         with a metre) */
      for (const p of placed) {
        const al = Math.abs((x - p.x) * rx + (y - p.y) * ry), ac = Math.abs((x - p.x) * across.x + (y - p.y) * across.y);
        if (al < ((c.w || 4) + p.w) / 2 + 1 && ac < ((c.d || 2) + p.d) / 2 + E.gap) return false;
      }
      if (sim.heightAt) {
        const z0 = sim.heightAt(x, y), hw = (c.w || 4) / 2, hd = (c.d || 2) / 2;
        for (const [fx, fy] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0]]) {
          const qx = x + rx * hw * fx + across.x * hd * fy, qy = y + ry * hw * fx + across.y * hd * fy;
          if (Math.abs(sim.heightAt(qx, qy) - z0) > EV.flat) return false;
        }
      }
      for (let s = 2; s <= (c.w || 4) + 6; s += 2) if (sim.blocked(Math.round(x + rx * s), Math.round(y + ry * s), (c.d || 2) / 2 + 0.4, true)) return false;
      return true;
    };
    kinds.forEach((k, i) => {
      const pos = o + span[i] / 2; o += span[i];
      const b0 = back0(k);
      let x = px + line.x * pos - toRoad.x * b0, y = py + line.y * pos - toRoad.y * b0, b1 = b0;
      /* (where its place in the line is shut, the nearest along the line that is not, then a little further back) */
      search: for (const back of [0, 2, 4]) for (let s = 0; s <= 30; s += 2) for (const sg of s ? [1, -1] : [1]) {
        const qx = px + line.x * (pos + sg * s) - toRoad.x * (b0 + back), qy = py + line.y * (pos + sg * s) - toRoad.y * (b0 + back);
        if (room0(k, qx, qy)) { x = qx; y = qy; b1 = b0 + back; break search; }
      }
      x = clamp(x, 12, W - 12); y = clamp(y, 12, H - 12);
      const v = sim.makeVehicle(0, k, { x, y, angle: face }, 'park-' + k + '-' + i);
      if (v) placed.push({ x: v.x, y: v.y, w: v.w || 4, d: v.d || 2 });
      if (!v) return;
      v.path = [];
      if (sim.placeEmpty) sim.placeEmpty(v);
      v.evac = 'park';
      park.push(v.id);
      /* (how far it drives straight out: onto the road's middle, slanted; in the open, its length and some) */
      pull.set(v.id, at.road ? b1 / slant : (v.w || 4) + 4);
    });
    sim.evac = { phase: 'holding', base, rear: { x: -at.side, y: 0 }, park, pull, n0: A.length, calledAt: null, why: null, nextAt: 0, planAt: 0, again: 0,
      men: new Map(), going: new Map(), moved: new Set(), lifts: [], bound: new Map(), out: { vehicles: 0, men: 0, wounded: 0 }, stuck: 0 };
    EV.stats.bases++;
    sim.log && sim.log('THE BASE', 'Hold the base. ' + park.length + ' vehicles in the park behind it, empty, keys in.');
  }
  const setupBefore = P.setup;
  P.setup = function (         )      {
    const r = setupBefore.apply(this, arguments);
    this.evac = null;
    if (EV.on && S.settings && S.settings.evacuation && !this.ride) layBase(this);
    return r;
  };
  /* Until the call the base is held, and taken. (Later files are asked first: this before the withdrawal's own, which gives
     side 0 its orders after the call and side 1 its pursuit when it pursues.) */
  (S.missionHooks = S.missionHooks || []).push(function (           team        )      {
    const E = this.evac;
    if (!E || E.phase === 'done' || this.aftermath || this.decided) return null;
    if (team === 1) return this.retreat && this.retreat.pursuing ? null :
      { type: 'SEIZE', press: { attackRatio: 0.55 }, objectives: [{ id: 0, x: E.base.x, y: E.base.y, r: 20, weight: 2, owner: 0, name: 'the base' }] };
    if (E.phase !== 'holding') return null;
    /* (The base 7.92) a camp's garrison holds by its own standing orders and its duty officer's plan (life.js, camp.ts) */
    if (this.life && this.life.camp != null) return null;
    const q = (this.squads || []).filter((s     ) => s.team === 0 && !s.destroyed).length, n = clamp(q, 1, 4), f = { x: -E.rear.x, y: -E.rear.y }, a = { x: -f.y, y: f.x };
    const positions        = [];
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 14;
      positions.push({ id: 'base' + i, x: clamp(E.base.x + f.x * 12 + a.x * o, 4, this.map.w - 4), y: clamp(E.base.y + f.y * 12 + a.y * o, 4, this.map.h - 4),
        face: { x: E.base.x + f.x * 80, y: E.base.y + f.y * 80 }, weight: 1, name: 'the base' });
    }
    return { type: 'DEFEND', reserve: false, positions };
  });

  /* ---- the call ------------------------------------------------------------------------------------------------------ */

  /* Whether the base is lost, as side 0's commander reads it: what he has left against what his side has seen. */
  function lost(sim     )                {
    const E = sim.evac, C = EV.call, A = able(sim, 0), now = sim.time;
    const seen = new Set     (), inside = new Set     ();
    for (const p of sim.picture ? sim.picture(0) : []) {
      if (p.id == null || p.vehicle || now - p.time > C.seen) continue;
      seen.add(p.id);
      if (now - p.time < C.now && dist(p, E.base) < C.radius) inside.add(p.id);
    }
    if (A.length <= E.n0 * C.lost && seen.size >= C.odds * A.length) return A.length + ' of ' + E.n0 + ' left, against ' + seen.size + ' of theirs seen';
    if (inside.size >= C.inside) return inside.size + ' of theirs inside the base';
    return null;
  }
  P.callEvacuation = function (           why        )      {
    const E = this.evac;
    if (!E || E.phase !== 'holding') return { error: 'There is nothing to evacuate.' };
    const W = this.orderWithdrawal ? this.orderWithdrawal(0) : null;
    if (W && W.error) return W;
    E.phase = 'going'; E.calledAt = this.time; E.why = why || 'called';
    EV.stats.calls++;
    /* the withdrawal sent every vehicle off at once, empty: these wait for their men */
    for (const v of this.vehicles || []) if (v.team === 0 && !v.civilian && carries(this, v)) {
      v.path = []; v.playerOrderedUntil = this.time + 1e6; v.evac = 'waiting'; v.intent = 'Waiting for its men';
    }
    this.log && this.log('EVACUATE', 'The base is lost (' + E.why + '). Every man to the vehicles; whoever has no seat goes on foot.');
    this.commandEvent && this.commandEvent(0, 'ORDER', 'ALL CALLSIGNS, EVACUATE, EVACUATE. MOUNT UP AND GO, ANY VEHICLE, OUT');
    plan(this);
    return { said: 'Evacuate.', men: E.men.size };
  };

  /* The company giving up a base it cannot hold: on this ground that is the call to get out in its vehicles. The battle's
     own rules decide it (reorganisation.js checkBreakOff: so much of it lost and beaten so long; the objectives' resolver),
     and every result is caught in one place (aftermath.js beginAftermath), where side 0's defeat, while it still has men
     standing, becomes the call. */
  function defeatIsTheCall(sim     )       {
    const E = sim.evac;
    if (!E || E.phase !== 'holding' || sim.result !== 'DEFEAT' || sim.decided || sim.aftermath || !able(sim, 0).length) return;
    const why = String(sim.endReason || 'the company is breaking off').replace(/^Blue has lost/, 'the company has lost').replace(/ and is breaking off$/, '');
    sim.result = null; sim.endReason = null;
    sim.callEvacuation(why);
  }
  /* And while it runs, it is the evacuation that ends the battle (the withdrawal's own end, below, or its time): not the
     operation's clock, nor "force eliminated" when the last of the company are in the vehicles getting it away. (The
     withdrawal meant the same: campaign-retreat.js clears the resolver's result while it runs; but the aftermath has caught
     it by then, and a lorry with nine men in it was on its way out when the operation was called a draw on time.) */
  function holdForTheVehicles(sim     )       {
    const E = sim.evac;
    if (!E || E.phase !== 'going' || !sim.result || sim.decided || sim.aftermath) return;
    sim.result = null; sim.endReason = null;
  }
  const afterBefore = P.beginAftermath;
  if (afterBefore) P.beginAftermath = function (         )      { defeatIsTheCall(this); holdForTheVehicles(this); return afterBefore.apply(this, arguments); };

  /* ---- the seats ----------------------------------------------------------------------------------------------------- */

  const driverOf = (v     ) => (v.crew || []).find((c     ) => c.station === 'Driver' && !c.passenger);
  /* an empty vehicle's wheel, nobody at it (places.js placeEmpty) */
  const wheelFree = (v     ) => { const d = driverOf(v); return !!v.placeEmpty && !!d && (d.dismounted || d.unitId == null); };
  /* somebody able at its wheel */
  function driven(sim     , v     )          {
    const d = driverOf(v);
    if (!d || d.dismounted || v.placeEmpty) return false;
    return sim.crewAble ? !!sim.crewAble(d) : d.condition !== 'Dead' && d.condition !== 'Unconscious';
  }
  /* a vehicle that can take men away: whole, not gone, with a seat or a wheel */
  function carries(sim     , v     )          {
    if (!v || v.hp <= 0 || v.knockedOut || v.destroyed || v.departed || v.editorRemoved) return false;
    return (sim.vehicleClass(v).seats || 0) > 0 || wheelFree(v);
  }
  const driverComing = (E     , v     ) => { for (const m of E.men.values()) if (m.v === v.id && m.driver && !m.at) return true; return false; };
  /* full: every seat taken by a man in it, and its wheel (not only promised: a motorcycle went without the man running to
     its pillion) */
  const full = (sim     , v     ) => !wheelFree(v) && (v.occupants || []).filter((o     ) => !o.dismounted && o.unitId != null).length >= (sim.vehicleClass(v).seats || 0);
  /* room: its free seats (embark.js: less those aboard and those on their way), and its wheel if nobody is at it or going */
  function room(sim     , v     )         {
    return (wheelFree(v) && !driverComing(sim.evac, v) ? 1 : 0) + (sim.freeSeats ? Math.max(0, sim.freeSeats(v) - promised(sim.evac, v)) : 0);
  }
  /* seats promised to the wounded: those carried to it and those being lifted in */
  function promised(E     , v     )         {
    if (!E) return 0;
    let n = 0;
    for (const b of E.bound.values()) if (b.v === v.id) n++;
    for (const L of E.lifts) if (L.v === v.id) n++;
    return n;
  }
  /* each man able to go who has no vehicle, nearest pair first, to a vehicle with room that has not gone */
  function plan(sim     )       {
    const E = sim.evac;
    E.planAt = sim.time;
    /* (The base 7.92) a vehicle kept for a rearguard is given nobody until the rearguard is let go (camp.ts) */
    const V = (sim.vehicles || []).filter((v     ) => v.team === 0 && !v.civilian && carries(sim, v) && (v.evac === 'waiting' || v.evac === 'park') && !v.campHeld);
    const cap = new Map             ();
    for (const v of V) cap.set(v.id, room(sim, v));
    /* (and a man of a rearguard holding, or busy with what has to be destroyed or taken, is given no seat till he is free) */
    const men = able(sim, 0).filter((u     ) => { const m = E.men.get(u.id); return (!m || m.foot) && u.fetching == null && u.dragging == null && u.carryingFor == null && !lifting(E, u) && !(u.rearguard && !u.rearguard.free); });
    const pairs        = [];
    for (const u of men) for (const v of V) { const d = dist(u, v); if (d <= EV.reach && cap.get(v.id)  > 0) pairs.push({ u, v, d }); }
    pairs.sort((a, b) => a.d - b.d || (a.u.id < b.u.id ? -1 : a.u.id > b.u.id ? 1 : 0));
    const given = new Set     (), byV = new Map            ();
    for (const p of pairs) {
      if (given.has(p.u.id) || !(cap.get(p.v.id)  > 0)) continue;
      given.add(p.u.id); cap.set(p.v.id, cap.get(p.v.id)  - 1);
      const L = byV.get(p.v.id) || []; L.push(p.u); byV.set(p.v.id, L);
    }
    for (const v of V) {
      const L = byV.get(v.id);
      if (!L || !L.length) continue;
      let rest = L;
      /* the wheel to the first of them, if nobody has it nor is going for it */
      if (wheelFree(v) && !driverComing(E, v)) { const d = L[0]; E.men.set(d.id, { v: v.id, driver: true, at: null, inAt: null, routeAt: 0 }); rest = L.slice(1); toWheel(sim, d, v); }
      for (const u of rest) E.men.set(u.id, { v: v.id, driver: false });
      if (rest.length && sim.mountUp) {
        const r = sim.mountUp(rest.map((u     ) => u.id), v.id, { by: 'player', noOverflow: true });
        if (r && r.error) for (const u of rest) E.men.set(u.id, { v: null, foot: true });
      }
    }
    for (const u of men) if (!given.has(u.id) && !E.men.has(u.id)) E.men.set(u.id, { v: null, foot: true });
  }
  function toWheel(sim     , u     , v     )       {
    u.mountTarget = null; u.goal = null; u.commitUntil = 0; u.path = []; u.fetching = null;
    u.intent = 'Running for the wheel of the ' + nameOf(sim, v);
  }
  /* A man running for a wheel. In place of his own thinking while he goes: flat out for the driver's door, down when he is
     pinned and on again when he is not, and in at the wheel in the seconds it takes (embark.js embarkThink, a seat's way). */
  function driverThink(sim     , u     , m     )          {
    const v = vehicle(sim, m.v);
    if (!v || !carries(sim, v) || !wheelFree(v)) { sim.evac.men.delete(u.id); return false; }
    if (sim.perceive) sim.perceive(u);
    if (u.suppression > 0.65) { u.path = []; u.posture = 'prone'; m.inAt = null; u.intent = 'Pinned on the way to the ' + nameOf(sim, v); return true; }
    const door = sim.placeDoor ? sim.placeDoor(v, 'driver') : v;
    if (m.inAt != null || dist(u, door) <= EV.door) {
      u.path = []; u.posture = 'crouch';
      if (m.inAt == null) { m.inAt = sim.time + EV.getIn[0] + sim.random() * (EV.getIn[1] - EV.getIn[0]); u.intent = 'Getting in at the wheel'; }
      return true;
    }
    if (!u.path.length || sim.time >= (m.routeAt || 0)) {
      m.routeAt = sim.time + 1.2;
      if (!u.path.length || dist(u.path[u.path.length - 1], door) > 2) u.path = sim.pathTo(u, { x: door.x, y: door.y });
    }
    u.posture = u.suppression > 0.35 ? 'crouch' : 'stand';
    u.pace = u.suppression > 0.35 ? 'run' : 'sprint';
    u.intent = 'Running for the wheel of the ' + nameOf(sim, v);
    return true;
  }
  const thinkBefore = P.thinkUnit;
  P.thinkUnit = function (           u     )      {
    const E = this.evac;
    if (!E || E.phase !== 'going' || !u || !u.alive || u.team !== 0) return thinkBefore.apply(this, arguments);
    const m = E.men.get(u.id);
    /* (7.88) the withdrawal sends the nearest man back for a casualty (campaign-retreat.js retreatFetch): that, not his seat */
    /* (he keeps his vehicle: it waits for him and the man he is bringing, within its driver's nerve and patience) */
    if ((u.fetching != null || u.dragging != null) && u.mountTarget && m && !m.driver) { u.mountTarget = null; u.embusUntil = null; E.men.set(u.id, { v: m.v, driver: false, fetch: true }); }
    /* (and a man lifting a casualty in at a door stays at it till he is in) */
    const L = lifting(E, u);
    if (L) { u.path = []; u.posture = 'crouch'; u.intent = 'Lifting a casualty into the ' + (vehicle(this, L.v) ? nameOf(this, vehicle(this, L.v)) : 'vehicle'); return; }
    if (m && m.driver && !m.at && !u.incapacitated && driverThink(this, u, m)) return;
    const r = thinkBefore.apply(this, arguments);
    /* (a man going for a seat runs for his life, not at a soldier's run, unless he is under fire enough to keep low) */
    if (m && !m.driver && u.mountTarget === m.v && u.pace === 'run') u.pace = 'sprint';
    return r;
  };

  /* A vehicle waiting for its men or going is on the evacuation's orders, not the battle's vehicle planner's (as a vehicle
     on a lift is: embark.js), save the second in which a rocket is in the air. (Its planner would also read a car's or a
     motorcycle's missing commander's seat as a commander down and send it back blind to its edge every twelve seconds:
     crew.js.) */
  const ordersBefore = P.vehicleOrders;
  P.vehicleOrders = function (           v     )      {
    if (v && (v.evac === 'waiting' || v.evac === 'going') && !(this.incomingRocket && this.incomingRocket(v))) return;
    return ordersBefore.apply(this, arguments);
  };

  /* His pace is the battle's law (combat-options.js choosePace: a soldier's run going back, a sprint only under heavy fire,
     slow where he sees the enemy; exhausted, or hit in the legs, or crouched, less). Going for a seat or a wheel, it is
     asked with a sprint ordered: he runs for his life, and the law's own limits still hold him to what he can do. (Embarking's
     own "run" was overwritten by it every step: men given a seat walked to it at 1.2 m/s under fire.) */
  const paceBefore = P.choosePace;
  if (paceBefore) P.choosePace = function (           u     )      {
    const E = this.evac, m = E && E.phase === 'going' && u && u.team === 0 ? E.men.get(u.id) : null;
    if (!m || m.v == null || m.at || (!m.driver && u.mountTarget !== m.v)) return paceBefore.apply(this, arguments);
    const was = u.paceOrder;
    u.paceOrder = 'sprint';
    try { return paceBefore.apply(this, arguments); } finally { u.paceOrder = was; }
  };

  /* ---- away and off ------------------------------------------------------------------------------------------------- */

  /* where a vehicle leaves: a road's end at the company's own edge, the nearest along the edge to it; else straight back */
  function exitFor(sim     , v     )      {
    const e = sim.homeEdge ? sim.homeEdge(0) : { at: 0 };
    let best      = null, bd = Infinity;
    for (const r of sim.roads || []) {
      if (r.kind === 'bulb') continue;
      for (const p of r.points || []) {
        if (Math.abs(p[0] - e.at) > 30) continue;
        const d = Math.abs(p[1] - v.y);
        if (d < bd) { bd = d; best = { x: p[0], y: p[1] }; }
      }
    }
    /* (a road's end further along the edge than the way across is long is no way out for it) */
    if (best && bd > Math.abs(v.x - e.at)) best = null;
    return best || (sim.exitPointFor ? sim.exitPointFor(v, 0) : { x: e.at, y: v.y });
  }
  function routeOut(sim     , v     , pull         )      {
    const to = exitFor(sim, v), a = v.angle || 0, len = (sim.evac && sim.evac.pull && sim.evac.pull.get(v.id)) || (v.w || 4) + 4;
    /* out of the line first, straight on ahead of its nose for its length and some, where that is clear: a driver pulls out
       of a park before he turns; he does not turn among the parked hulls (a lorry asked for its route's first point beside
       it backed and turned among them for a minute and a half and was given up) */
    let from      = v;
    const lead        = [];
    if (pull) {
      const ox = v.x + DM.cos(a) * len, oy = v.y + DM.sin(a) * len;
      if (!sim.blocked(Math.round(ox), Math.round(oy), (v.d || 2) / 2 + 0.4, true)) {
        for (let s = 2; s < len; s += 2) lead.push({ x: v.x + DM.cos(a) * s, y: v.y + DM.sin(a) * s });
        lead.push({ x: ox, y: oy });
        from = { x: ox, y: oy, id: v.id, team: v.team, vehicle: true, navRadius: v.navRadius, w: v.w, d: v.d, angle: a, vehicleClass: v.vehicleClass };
      }
    }
    /* by the road where it begins ahead of him; where the road nearest him is behind (a lorry in the middle of the park,
       its nearest road behind the line, backed and filled among its fellows for a minute and a half; a motorcycle cannot
       back at all), over the ground to where the road leaves the field */
    let route      = null;
    const road = sim.carRoadRoute ? sim.carRoadRoute(from, to) : null;
    if (road && road.length) {
      const p0 = road[0], ahead = (p0.x - from.x) * DM.cos(a) + (p0.y - from.y) * DM.sin(a);
      if (ahead > -3 || dist(p0, from) < 6) route = road;
    }
    if (!route) route = sim.routeNear ? sim.routeNear(from, to) : sim.pathTo(from, to, true);
    /* (a motorcycle keeps to his side of the road, off its crown: on a crowned road's ridge its one track is pushed one way
       and the other, and a rider at a crawl there weaved over in 8 rides of 18; a car's two straddle it) */
    if (route === road && sim.vehicleClass(v).bike) route = route.map((p     , i        ) => {
      const q = route[Math.min(route.length - 1, i + 1)], o = route[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, l = Math.hypot(dx, dy) || 1;
      return sim.onRoad && sim.onRoad(p.x, p.y) ? { x: p.x - dy / l * EV.keep, y: p.y + dx / l * EV.keep } : p;
    });
    v.path = lead.concat(route && route.length ? route.map((p     ) => ({ x: p.x, y: p.y })) : []);
    if (v.path.length && dist(v.path[v.path.length - 1], to) > 3) v.path.push({ x: to.x, y: to.y });
    v.playerOrderedUntil = sim.time + 1e6; v.lift = null; v.parked = false;
    return to;
  }
  /* the men in it: its crew and whoever is in its seats, the battle's men */
  const aboard = (v     ) => (v.crew || []).filter((c     ) => c.unitId != null && !c.dismounted && c.condition !== 'Dead').length;
  function go(sim     , v     , why        )       {
    const E = sim.evac;
    /* (out of its place in the park ahead the first time; going on again after a stop, from where it is) */
    const to = routeOut(sim, v, !E.moved.has(v.id));
    E.moved.add(v.id);
    v.evac = 'going'; v.flatOut = EV.flatOut;
    E.going.set(v.id, { v, to, at: sim.time, x: v.x, y: v.y, check: sim.time + EV.stuck.every, tries: 0 });
    EV.stats.away++;
    const n = aboard(v);
    v.intent = 'Evacuating, ' + n + ' aboard';
    sim.log && sim.log('EVACUATE', 'The ' + nameOf(sim, v) + ' is away with ' + n + ' aboard (' + why + ').');
    release(sim, v);
  }
  /* anybody given to a vehicle that has gone or is lost: another with room, else on foot */
  function release(sim     , v     )       {
    const E = sim.evac;
    let any = false;
    for (const [id, m] of E.men) {
      if (m.v !== v.id) continue;
      const u = unit(sim, id);
      if (u && u.alive && !u.mounted) {
        E.men.set(id, { v: null, foot: true });
        if (u.mountTarget === v.id) { u.mountTarget = null; u.embusUntil = null; }
        u.manual = false; u.path = []; u.intent = 'Left behind by the ' + nameOf(sim, v) + ': on foot';
        any = true;
      }
    }
    if (any) plan(sim);
  }
  /* ---- the wounded (7.88) ------------------------------------------------------------------------------------------ */

  /* A casualty carried in the evacuation goes to the nearest vehicle still waiting with room, to the door nearest him, in
     place of the company's edge (campaign-retreat.js: the withdrawal's own answer, where no vehicle will take him). */
  const lifting = (E     , u     ) => (E && u ? E.lifts.find((L     ) => L.by.indexOf(u.id) >= 0) : null);
  function stretcherFor(sim     , patient     )      {
    let best      = null, bd = EV.wounded.reach;
    for (const v of sim.vehicles || []) {
      if (v.team !== 0 || v.civilian || (v.evac !== 'waiting' && v.evac !== 'park') || !carries(sim, v) || sim.vehicleClass(v).bike) continue;
      const b = sim.evac.bound.get(patient.id);
      if (room(sim, v) + (b && b.v === v.id ? 1 : 0) <= 0) continue;
      const d = dist(v, patient);
      if (d < bd) { bd = d; best = v; }
    }
    return best;
  }
  function liftDoor(sim     , v     , near     )      {
    const D = sim.boardingDoors ? sim.boardingDoors(v) : null;
    if (D && D.length) return D.slice().sort((a     , b     ) => dist(a, near) - dist(b, near))[0];
    return sim.placeDoor ? sim.placeDoor(v, 'tail') : v;
  }
  const dragBefore = P.dragDestination;
  if (dragBefore) P.dragDestination = function (           u     , patient     )      {
    const E = this.evac;
    if (E && E.phase === 'going' && u && u.team === 0 && patient) {
      const v = stretcherFor(this, patient);
      if (v) {
        const door = liftDoor(this, v, patient);
        E.bound.set(patient.id, { v: v.id, by: u.id });
        return { x: door.x, y: door.y, rear: true, override: true, evac: v.id };
      }
      E.bound.delete(patient.id);
    }
    return dragBefore.apply(this, arguments);
  };
  /* A casualty put down by the door of the vehicle he was carried to is lifted in, by the man who brought him and his mate,
     in the seconds a casualty takes through a door; then he has a seat, and they are given seats of their own. */
  function stepWounded(sim     , now        )       {
    const E = sim.evac;
    for (const [cid, b] of E.bound) {
      const c = unit(sim, cid), v = vehicle(sim, b.v);
      if (!c || c.dead || !c.incapacitated || c.mounted) { E.bound.delete(cid); continue; }
      if (!v || !carries(sim, v) || (v.evac !== 'waiting' && v.evac !== 'park')) {
        E.bound.delete(cid);
        /* (still on a man's shoulders, for a vehicle that has gone: another, or the way out) */
        const u = c.draggedBy != null ? unit(sim, c.draggedBy) : null;
        if (u && u.dragTo && u.dragTo.evac === b.v && sim.dragDestination) { u.dragTo = sim.dragDestination(u, c); u.path = sim.pathTo(u, u.dragTo); }
        continue;
      }
      if (c.draggedBy != null) continue;
      const door = liftDoor(sim, v, c);
      if (dist(c, door) > EV.wounded.door) { E.bound.delete(cid); continue; }
      const by        = [];
      for (const id of [b.by]) { const w = unit(sim, id); if (w && w.alive && !w.incapacitated && !w.mounted && dist(w, door) < 6) by.push(w.id); }
      for (const w of able(sim, 0)) if (by.length < 2 && w.carryingFor == null && by.indexOf(w.id) < 0 && dist(w, door) < 3 && !lifting(E, w) && !w.mountTarget) by.push(w.id);
      if (!by.length) continue;
      E.bound.delete(cid);
      c.x = door.x; c.y = door.y; if (SIM.menMoved) SIM.menMoved();
      const t = sim.boardingTime ? sim.boardingTime(v, 'in', null, 'casualty') : 5;
      E.lifts.push({ c: cid, v: v.id, by, until: now + t });
    }
    for (let i = E.lifts.length - 1; i >= 0; i--) {
      const L = E.lifts[i];
      if (now < L.until) continue;
      E.lifts.splice(i, 1);
      const c = unit(sim, L.c), v = vehicle(sim, L.v);
      for (const id of L.by) { const w = unit(sim, id); if (w && w.alive && !w.mounted) { E.men.set(id, { v: null, foot: true }); w.fetching = null; } }
      if (!c || c.dead || c.mounted || !v || !carries(sim, v) || !sim.takeSeat) continue;
      if (!sim.takeSeat(v, c)) continue;
      const o = (v.occupants || []).find((x     ) => x.unitId === c.id && !x.dismounted);
      if (o) { o.condition = 'Wounded'; o.injury = 0; o.stretcher = true; }
      c.intent = 'Carried into the ' + nameOf(sim, v);
      EV.stats.wounded++;
      sim.log && sim.log('EVACUATE', ((c.person && c.person.name) || 'A casualty') + ' is lifted into the ' + nameOf(sim, v) + '.');
    }
  }

  /* ---- the driver's nerve (7.88) ---------------------------------------------------------------------------------- */

  const personOf = (sim     , u     ) => (u ? u.person || (sim.ensurePerson ? sim.ensurePerson(u) : null) : null);
  /* the point past which a man seeks cover (people.js: his own threshold) */
  const breakAt = (p     ) => { const T = (p && p.traits) || {}; return 0.62 + ((T.composure ?? 0.5) - 0.5) * 0.2 - ((T.caution ?? 0.5) - 0.5) * 0.15; };
  /* the battle's soldier at a vehicle's wheel */
  const wheelMan = (sim     , v     ) => { const d = driverOf(v); return d && d.unitId != null && !d.dismounted ? unit(sim, d.unitId) : null; };
  /* his stress, a step: people.js's law, the fire on his vehicle for his own, and the enemy he sees near it */
  function strain(sim     , v     , dt        )       {
    const p = personOf(sim, wheelMan(sim, v));
    if (!p || !(dt > 0)) return;
    const T = p.traits || {}, N = EV.nerve;
    let near = 0;
    for (const id of v.seen || []) { const e = unit(sim, id); if (e && e.team !== v.team && e.alive) near = Math.max(near, 1 - dist(e, v) / N.seen.r); }
    const sup = v.suppression || 0, threat = (v.seen && v.seen.length > 0) || sup > 0.1;
    const incoming = sup * (0.04 + (1 - (T.composure ?? 0.5)) * 0.05) + near * N.seen.k;
    const recover = (threat ? 0.008 : 0.035) * (0.6 + (p.training ?? 0.5) * 0.5 + (T.discipline ?? 0.5) * 0.4);
    p.stress = clamp((p.stress || 0) + dt * (incoming - recover), 0, 1);
  }
  /* whether his stress is past his point (less `spare`, for a stop he could do without) */
  const nerveGone = (sim     , v     , spare        , pull        ) => {
    const p = personOf(sim, wheelMan(sim, v));
    return !!p && (p.stress || 0) > breakAt(p) - spare + EV.nerve.pull * Math.min(1, pull);
  };
  /* (7.88) A vehicle whose driver is down, killed or senseless at his wheel. The one who was at it is put out beside its
     driver's door, dead, or as a casualty; the wheel is free again (places.js placeEmpty's state), so the nearest man takes
     it as any man takes a wheel (driverThink): a man of its own, out of his seat first (embark.js dismountCrew: the man who
     got in, with the seconds getting out takes), where it has one; else whoever is given it. It waits meanwhile. */
  function wheelDown(sim     , v     )          {
    const E = sim.evac, d = driverOf(v);
    if (!d || !sim.placeDoor) return false;
    const was = d.unitId != null ? unit(sim, d.unitId) : null, door = sim.placeDoor(v, 'driver'), dead = d.condition === 'Dead' || !!(was && was.dead);
    d.unitId = null; d.dismounted = true; d.personRef = null; d.condition = 'Able'; v.wheel = null; v.placeEmpty = true;
    if (was && was.mounted === v.id) {
      was.mounted = null; was.embarkedUnit = false; was.editorRemoved = false; was.seat = null; was.path = [];
      was.x = door.x; was.y = door.y; was._vx = 0; was._vy = 0; was._lx = was.x; was._ly = was.y;
      if (dead) { was.dead = true; was.alive = false; was.hp = 0; }
      else { was.alive = true; if (sim.markPlaced) sim.markPlaced(was); if (sim.incapacitate) sim.incapacitate(was, false, 'Pulled from the wheel of the ' + nameOf(sim, v)); }
      if (SIM.menMoved) SIM.menMoved();
    }
    if (E.going.has(v.id)) E.going.delete(v.id);
    v.evac = 'waiting'; v.path = []; v.lift = null;
    const P0 = (v.occupants || []).filter((o     ) => !o.dismounted && o.unitId != null && !o.stretcher && (o.condition === 'Able' || o.condition === 'Wounded'))
      .sort((a     , b     ) => (a.row || 0) - (b.row || 0) || (a.seat || 0) - (b.seat || 0));
    const u = P0.length && sim.dismountCrew ? sim.dismountCrew(v, P0[0], 'To the wheel of the ' + nameOf(sim, v)) : null;
    const who = (was && was.person && was.person.name) || 'its driver';
    if (u && u.alive) {
      E.men.set(u.id, { v: v.id, driver: true, at: null, inAt: null, routeAt: 0 });
      toWheel(sim, u, v);
      EV.stats.takeovers++;
      sim.log && sim.log('EVACUATE', who + ' is ' + (dead ? 'dead' : 'down') + ' at the wheel of the ' + nameOf(sim, v) + '; ' + ((u.person && u.person.name) || 'a man') + ' climbs out to take it.');
    } else sim.log && sim.log('EVACUATE', who + ' is ' + (dead ? 'dead' : 'down') + ' at the wheel of the ' + nameOf(sim, v) + '; its wheel is free for whoever reaches it.');
    v.intent = 'Its driver is down';
    return true;
  }
  /* everybody out of a vehicle that will not get them away, on foot with the withdrawal: its seats (embark.js, each the man
     who got in) and its driver at his door (places.js) */
  function abandon(sim     , v     , why        )       {
    const E = sim.evac;
    E.going.delete(v.id); E.stuck++; EV.stats.stuck++;
    v.evac = 'left';
    const d = driverOf(v), du = d && d.unitId != null ? unit(sim, d.unitId) : null;
    const men = sim.dismountOccupants ? sim.dismountOccupants(v, 'The ' + nameOf(sim, v) + ' cannot get out: on foot') : [];
    /* (a driver killed or senseless at his wheel stays in it) */
    if (du && du.mounted === v.id && sim.placeDismount && (d.condition === 'Able' || d.condition === 'Wounded')) sim.placeDismount(du, v);
    /* (7.88) each of them on foot, those still in their seats waiting their turn at the door too: a man aboard is held off
       the field (not alive to it) until he is out, and one left on this vehicle's list was told to get back into it the
       moment he was out (seed 11: a pillion off a bogged trail bike, two men off a van stuck behind a lorry) */
    for (const u of men.concat(du ? [du] : [])) if (u && !u.dead) { u.retreating = true; E.men.set(u.id, { v: null, foot: true }); }
    sim.log && sim.log('EVACUATE', 'The ' + nameOf(sim, v) + ' cannot get out (' + why + '); its men are going on foot.');
  }
  function stepEvac(sim     , dt        )       {
    const E = sim.evac;
    if (!E) return;
    const now = sim.time;
    if (E.phase === 'holding') {
      if (E.nextAt > now) return;
      E.nextAt = now + 1;
      const forced = S.settings && S.settings.evacuateAt != null && now >= +S.settings.evacuateAt ? 'ordered at ' + Math.round(now) + ' s' : null;
      const why = forced || lost(sim);
      if (why) sim.callEvacuation(why);
      return;
    }
    if (E.phase !== 'going') return;
    /* at the wheel: a driver at the door when his seconds getting in are up */
    for (const [id, m] of E.men) {
      if (!m.driver || m.at) continue;
      const u = unit(sim, id), v = vehicle(sim, m.v);
      if (!u || !u.alive || u.incapacitated || !v || !carries(sim, v) || !wheelFree(v)) { E.men.set(id, { v: null, foot: true }); if (v) release(sim, v); continue; }
      if (m.inAt == null || now < m.inAt) continue;
      const door = sim.placeDoor ? sim.placeDoor(v, 'driver') : v;
      if (dist(u, door) > EV.door + 1) { m.inAt = null; continue; }
      if (sim.placeMount && sim.placeMount(u, v, true)) {
        m.at = now; EV.stats.drivers++;
        v.placeEmpty = false; v.wheel = u.id;
        sim.log && sim.log('EVACUATE', (u.person && u.person.name || 'A man') + ' at the wheel of the ' + nameOf(sim, v) + '.');
      }
    }
    /* a man given a seat whose order to get in lapsed (embark.js: a lift waits its time and no longer) is told again, while
       his vehicle waits; a man whose vehicle is lost, another with room */
    if (now >= (E.again || 0)) {
      E.again = now + 2;
      for (const [id, m] of E.men) {
        if (m.driver || m.v == null) continue;
        const u = unit(sim, id);
        if (!u || !u.alive || u.incapacitated || u.mounted) continue;
        /* (not while he is fetching or carrying a casualty, or lifting one in: after, he is told again) */
        if (u.fetching != null || u.dragging != null || u.carryingFor != null || lifting(E, u)) continue;
        /* (7.88) his vehicle only while it waits, or while it has stopped on its way for him: one gone, given up or out is
           lost to him, running to it or not (a man was getting back into a lorry given up as stuck a moment before) */
        const v = vehicle(sim, m.v), g = v ? E.going.get(v.id) : null;
        const forHim = !!(g && g.pick === id && u.mountTarget === m.v);
        if (!v || !carries(sim, v) || (v.evac !== 'waiting' && !forHim)) {
          if (u.mountTarget === m.v) { u.mountTarget = null; u.embusUntil = null; }
          E.men.set(id, { v: null, foot: true }); continue;
        }
        if (u.mountTarget === m.v) continue;
        const r = sim.mountUp ? sim.mountUp([id], v.id, { by: 'player', noOverflow: true }) : { error: 'no' };
        if (r && r.error) E.men.set(id, { v: null, foot: true });
      }
      /* the men on foot: a vehicle with room for them, while any waits */
      if (now - E.planAt >= 3) plan(sim);
    }
    stepWounded(sim, now);
    /* a wheel whose man went down at it */
    for (const v of sim.vehicles || []) {
      if (v.team !== 0 || v.evac !== 'waiting' || !carries(sim, v) || driven(sim, v) || v.placeEmpty) continue;
      const d = driverOf(v);
      if (d && d.unitId != null && !d.dismounted) wheelDown(sim, v);
    }
    /* the men at the wheels: their stress, as the battle steps any man's */
    for (const v of sim.vehicles || []) if (v.team === 0 && (v.evac === 'waiting' || v.evac === 'going') && driven(sim, v)) strain(sim, v, dt);
    /* away: with somebody at the wheel, when full, when nobody else is coming, when his nerve goes, when he has waited as
       long as he will with nobody near */
    for (const v of sim.vehicles || []) {
      if (v.team !== 0 || v.evac !== 'waiting' || !carries(sim, v) || !driven(sim, v)) continue;
      /* (who he is waiting for: men given his vehicle and on their way to it, not pinned; the wounded being carried to it; men
         lifting one in at its door. A man pinned 30 m off is not coming, and a driver who waited on him waited for good) */
      let coming = 0, pull = 0;
      for (const [id, m] of E.men) {
        if (m.v !== v.id || m.driver) continue;
        const u = unit(sim, id);
        if (u && u.alive && !u.mounted && !u.incapacitated) { coming++; if (!(u.posture === 'prone' && (u.suppression || 0) > 0.65)) pull += Math.max(0, 1 - dist(u, v) / EV.nerve.mates); }
      }
      for (const [cid, b] of E.bound) if (b.v === v.id) { const c = unit(sim, cid); if (c && c.draggedBy != null) { coming++; pull += Math.max(0, 1 - dist(c, v) / EV.nerve.mates); } }
      for (const L of E.lifts) if (L.v === v.id) { coming++; pull += 1; }
      const n = aboard(v), since = now - E.calledAt, dm = wheelMan(sim, v), md = dm ? E.men.get(dm.id) : null, p = personOf(sim, dm);
      const wait = EV.nerve.wait[0] + (EV.nerve.wait[1] - EV.nerve.wait[0]) * ((p && p.traits && p.traits.discipline) ?? 0.5);
      const atWheel = md && md.at != null ? md.at : E.calledAt;
      const why = full(sim, v) ? 'full' :
        !coming && (n > 1 || since > EV.away.alone) ? (n > 1 ? 'everybody in' : 'nobody else coming') :
        nerveGone(sim, v, 0, pull) ? 'his nerve went, ' + coming + ' still coming' :
        now - atWheel > wait * (1 + Math.min(1, pull)) ? 'waited as long as he would, ' + coming + ' still coming' : null;
      if (why && n > 0) { if (/nerve/.test(why)) EV.stats.nerve++; go(sim, v, why); }
    }
    /* going: off the field at the edge, with everybody in it; a vehicle that has stopped getting anywhere a new way out, and
       after a few its men down to go on foot */
    for (const [vid, g] of E.going) {
      const v = g.v;
      if (v.hp <= 0 || v.destroyed || v.knockedOut) {
        E.going.delete(vid);
        sim.log && sim.log('EVACUATE', 'The ' + nameOf(sim, v) + ' was knocked out getting away.');
        continue;
      }
      if (v.departed || (sim.offTheField && sim.offTheField(v, 0))) {
        E.going.delete(vid);
        v.departed = true; v.editorRemoved = true; v.withdrawnOff = true; v.evac = 'out';
        const n = aboard(v);
        E.out.vehicles++; E.out.men += n; EV.stats.out++; EV.stats.menOut += n;
        E.out.wounded += (v.occupants || []).filter((o     ) => o.stretcher && !o.dismounted && o.unitId != null && o.condition !== 'Dead').length;
        for (const c of v.crew || []) if (c.unitId != null && !c.dismounted) { const u = unit(sim, c.unitId); if (u) u.withdrawnOff = true; }
        const r = sim.retreat;
        if (r) { r.off += n; r.lastLeftAt = now; }
        if (sim.withdrawn) sim.withdrawn[0] = (sim.withdrawn[0] || 0) + n;
        sim.log && sim.log('EVACUATE', 'The ' + nameOf(sim, v) + ' is out with ' + n + ' aboard.');
        continue;
      }
      /* (a rocket's dodge is the battle's, and takes its route for the moment: once it has passed, its way out again) */
      /* (not while it is stopped for a man: the lift holds it, embark.js) */
      if (g.pick == null && !v.lift && now >= (g.re || 0) && !(sim.incomingRocket && sim.incomingRocket(v)) && (!v.path.length || dist(v.path[v.path.length - 1], g.to) > 6)) { g.re = now + 2; g.to = routeOut(sim, v, false); }
      /* disabled under them: everybody out at once, on foot with the withdrawal; its driver down: another to the wheel */
      const mob = sim.vehicleMobility ? sim.vehicleMobility(v) : 1;
      if (mob <= 0) { abandon(sim, v, 'it is disabled'); continue; }
      if (!driven(sim, v)) { if (!wheelDown(sim, v)) abandon(sim, v, 'its driver is down'); continue; }
      /* (7.88) a man of ours on foot near its way: it stops for him, if it has room and its driver the nerve to spare; it goes
         on when he is in, or down, or it has waited its time, or its driver's nerve is gone */
      if (g.pick != null) {
        const w = unit(sim, g.pick);
        const done = !w || !w.alive || w.incapacitated || w.mounted === v.id || w.mountTarget !== v.id || now > g.pickUntil || nerveGone(sim, v, 0, 0);
        if (!done) continue;
        if (w && w.mounted === v.id) { EV.stats.picked++; sim.log && sim.log('EVACUATE', ((w.person && w.person.name) || 'A man') + ' is picked up by the ' + nameOf(sim, v) + '.'); }
        else if (w && w.alive && !w.mounted) { if (w.mountTarget === v.id) { w.mountTarget = null; w.embusUntil = null; } E.men.set(w.id, { v: null, foot: true }); }
        g.pick = null; v.lift = null; g.to = routeOut(sim, v, false); g.check = now + EV.stuck.every; g.x = v.x; g.y = v.y;
        continue;
      }
      if (now >= (g.pickAt || 0)) {
        g.pickAt = now + 1;
        if (room(sim, v) > 0 && !nerveGone(sim, v, EV.pick.spare, 0)) {
          const a = v.angle || 0, fx = DM.cos(a), fy = DM.sin(a);
          let best      = null, bd = EV.pick.reach;
          for (const w of able(sim, 0)) {
            const m = E.men.get(w.id);
            if ((m && !m.foot) || w.dragging != null || w.carryingFor != null || w.fetching != null || w.mountTarget || (w.rearguard && !w.rearguard.free)) continue;
            const dx = w.x - v.x, dy = w.y - v.y, dd = Math.hypot(dx, dy);
            if (dd < bd && dx * fx + dy * fy > -4) { bd = dd; best = w; }
          }
          if (best && sim.mountUp) {
            const r = sim.mountUp([best.id], v.id, { by: 'player', noOverflow: true });
            if (r && !r.error) {
              g.pick = best.id; g.pickUntil = now + EV.pick.wait; E.men.set(best.id, { v: v.id, driver: false });
              v.intent = 'Stopping for ' + ((best.person && best.person.name) || 'a man');
              continue;
            }
          }
        }
      }
      if (now < g.check) continue;
      g.check = now + EV.stuck.every;
      const moved = Math.hypot(v.x - g.x, v.y - g.y);
      g.x = v.x; g.y = v.y;
      if (moved >= EV.stuck.moved) continue;
      if (++g.tries <= EV.stuck.tries) { g.to = routeOut(sim, v, false); continue; }
      /* it cannot get through: the same */
      abandon(sim, v, String(v.intent || '').toLowerCase() || 'its way is shut');
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'evacuate',
    reads: ['units', 'vehicles'], writes: ['units', 'vehicles'],
    phase: 'end', after: ['chassis'],
    when: (sim     ) => EV.on && !!sim.evac && sim.evac.phase !== 'done' && !sim.result,
    run(sim     , dt        ) { stepEvac(sim, dt); },
  });

  /* ---- the withdrawal waits for the vehicles, and says what happened ---------------------------------------------- */

  const endBefore = P.retreatEnd;
  if (endBefore) P.retreatEnd = function (         )      {
    const E = this.evac;
    if (E && E.phase === 'going') {
      /* a vehicle with men in it still on the field, loading or going: not over */
      const waiting = (this.vehicles || []).some((v     ) => v.team === 0 && (v.evac === 'waiting' || v.evac === 'going') && carries(this, v) && aboard(v) > 0);
      if (waiting && this.time - this.retreat.since < (S.retreatModel ? S.retreatModel.maxSeconds : 420)) { this.retreat.lastLeftAt = this.time; return false; }
    }
    const done = endBefore.apply(this, arguments);
    if (done && E && E.phase === 'going') {
      E.phase = 'done';
      const r = this.retreat;
      /* (men still aboard a vehicle on the field when it is over are left with it) */
      let still = 0;
      for (const v of this.vehicles || []) if (v.team === 0 && (v.evac === 'waiting' || v.evac === 'going') && !v.departed) still += aboard(v);
      r.left += still;
      const foot = Math.max(0, r.off - E.out.men);
      const reason = 'We evacuated the base: ' + (E.out.men + foot) + ' of ' + E.n0 + ' got out, ' + E.out.men + ' in ' + E.out.vehicles + ' vehicle' + (E.out.vehicles === 1 ? '' : 's') + (E.out.wounded ? ' (' + E.out.wounded + ' of them wounded, carried in)' : '') +
        ' and ' + foot + ' on foot' + (r.left ? '; ' + r.left + ' left behind' : '') + (r.pursuing ? '. They came after us' : r.pursuing === false ? '. They let us go' : '');
      if (this.decided) this.decided.reason = reason;
      this.endReason = reason;
      this.log && this.log('EVACUATION OVER', reason + '.');
    }
    return done;
  };

  /* For the chair (evacuate-ui.js): where it stands. */
  P.evacStatus = function (         )      {
    const E = this.evac;
    if (!E) return null;
    let wheel = 0, foot = 0, coming = 0;
    for (const [id, m] of E.men) {
      const u = unit(this, id);
      if (m.driver && m.at) wheel++;
      else if (m.foot && u && u.alive && !u.withdrawnOff) foot++;
      else if (!m.driver && m.v != null && u && u.alive && !u.mounted) coming++;
    }
    const ready = (this.vehicles || []).filter((v     ) => v.team === 0 && (v.evac === 'park' || v.evac === 'waiting') && carries(this, v)).length;
    return { phase: E.phase, why: E.why, calledAt: E.calledAt, vehicles: ready, wheel, coming, away: E.going.size, out: E.out.vehicles, menOut: E.out.men, foot, n0: E.n0 };
  };

  S.evacuate = { model: EV, lost, plan, exitFor, room, strain, nerveGone, breakAt, wheelDown, go, stretcherFor, campBase: layCampBase, layOpenBase: (sim     ) => layBase(sim, true) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
