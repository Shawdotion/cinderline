/* GENERATED from src/unload.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* unload.ts (Tailgate 7.58) — a convoy's stores come off its lorry by hand.

   A bought load of construction supplies or ammunition came by truck, and at its drop the side's stores grew by the
   whole order a second after it stopped (reinforcements.js deliver). The truck carried nothing: its order was a number.
   Here the order is things on its bed, and the stores are the side's as each thing is taken off and set down at the
   truck's dump:

     THE LOAD     the order in what men carry (loadOf): 50 construction supplies as ten crates of engineer stores, 5 to a
                  crate (things.ts stores, 25 kg); 300 rounds as two boxes of 150 (the ammunition box). stow.ts stacks
                  them on the cargo floor from the headboard back and lashes them for the road; the truck is laden by
                  them, its springs and its driver's picture of it too.
     THE DUMP     a place on clear ground behind the truck's tail and to one side, where what comes off is set down.
     DELIVERED    a thing of the order at rest on the ground (no hands on it, on nothing that moves) within the dump's
                  reach is the side's: its share goes to the stores (supplies for construction stores, the ammunition
                  count for rounds). One destroyed is lost with what it held.
     THE TRUCK    waits at its drop while any of its order is aboard (byHand), its straps off; the last thing at the dump,
                  it goes.

   S.unloadModel.on false: the order is a number again, delivered at once. EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const TH = S.thingsModel;
  if (!TH) return;
  const dist = SIM.dist;

  const UL      = {
    on: true,
    /* the dump: behind the tail (m) and to the side, and how near it a thing set down counts as at it */
    /* reach: as far as its farthest place and a crate's size (each job's own, J.reach; at a flat 4 m a crate dropped at
       the tail counted as stores, at 2 m one set in the last row and nudged 5 cm by its neighbour did not) */
    dump: { back: 3.2, aside: 1.6, reach: 2 },
    stats: { loads: 0, things: 0, delivered: 0, lost: 0, shares: 0, done: 0 },
  };
  S.unloadModel = UL;

  /* An order in things: what each thing is, how many, and what each is worth to the stores */
  UL.loadOf = function (key        )      {
    if (!UL.on || !TH.on || !(S.stowModel && S.stowModel.on)) return null;
    if (key === 'materials') return { kg: 250, what: 'construction stores', items: [{ kind: 'stores', n: 10, share: 5, key }] };
    if (key === 'ammo') return { kg: 18, what: 'ammunition', items: [{ kind: 'ammo', n: 2, share: 150, key, label: 'Ammunition box (150 rounds)' }] };
    return null;
  };

  /* the truck's tail and its axes on the ground: its heading's unit vector and the one to its left */
  function axesOf(t     )      {
    const a = t.angle || 0, c = DM.cos(a), s = DM.sin(a);
    return { fx: c, fy: s, lx: -s, ly: c };
  }
  /* Its dump: behind the tail and to one side, on clear ground (turned about the tail till clear) */
  function dumpOf(sim     , t     )      {
    const A = axesOf(t), LM = S.lorryModel, sh = LM && LM.sheetOf ? LM.sheetOf(sim, t) : null;
    const tail = sh && sh.B ? sh.B.tail : -(t.w || 5.5) / 2;
    const D = UL.dump;
    for (const side of [1, -1]) for (const back of [D.back, D.back + 1.5, D.back + 3]) {
      const x = t.x + A.fx * (tail - back) + A.lx * D.aside * side, y = t.y + A.fy * (tail - back) + A.ly * D.aside * side;
      if (!sim.blocked || !sim.blocked(x, y, 0.6)) return { x, y };
    }
    return { x: t.x + A.fx * (tail - D.back), y: t.y + A.fy * (tail - D.back) };
  }
  UL.dumpOf = dumpOf;

  /* The truck at its drop: true while any of its order is still to come off by hand */
  UL.byHand = function (sim     , t     )          {
    const L = t.load;
    if (!UL.on || !L || !Array.isArray(L.things) || !L.things.length) return false;
    if (!t.unload) {
      t.unload = { since: sim.time, dump: dumpOf(sim, t), party: []         , recruitAt: 0, clocks: {}       , driver: null, bed: null,
        climbing: null, climbAt: 0, pathAt: {}       , floor: null, pass: null, slots: null, downAt: 0, done: false,
        tailAt: sim.time + PT.tail, reach: 0 };
      for (const x of L.things) x.lashed = false;                // the straps off
      UL.stats.loads++;
      if (sim.log) sim.log('CONVOY', 'Unloading ' + L.what + ' by hand: ' + L.things.length + ' to come off');
    }
    const left = L.things.filter((x     ) => x.cargo && !x.cargo.done);
    if (left.length) return true;
    finish(sim, t, t.unload); t.unload.done = true;
    t.cargoKey = null;
    UL.stats.done++;
    if (sim.log) sim.log('CONVOY', 'Unloaded: ' + L.what + ' at the dump');
    return false;
  };

  /* What a thing of an order is worth to its side, once at the dump */
  function deliver(sim     , x     )       {
    const C = x.cargo;
    C.done = true;
    if (C.key === 'materials' && sim.supplies) sim.supplies[C.team] += C.share;
    else if (C.key === 'ammo' && sim.modeState && sim.modeState.ammo) sim.modeState.ammo[C.team] += C.share;
    UL.stats.delivered++; UL.stats.shares += C.share;
  }
  function unloadStep(sim     )       {
    for (const x of sim.things) {
      const C = x.cargo;
      if (!C || C.done) continue;
      if (x.broken) { C.done = true; UL.stats.lost++; continue; }
      if (x.held || x.host || !x.asleep) continue;
      const T = (sim.transports || []).find((v     ) => v.id === C.truck);
      const at = T && T.unload ? T.unload.dump : null;
      if (at && dist({ x: x.px, y: x.py }, at) <= (T.unload.reach || UL.dump.reach)) deliver(sim, x);
    }
  }
  UL.unloadStep = unloadStep;

  /* ---- the men who unload ----------------------------------------------------------------------------------------------

     THE PARTY    men of the side within 50 m of the drop, from sections settled and quiet for 45 s (the work party's own
                  rule, sandbags.ts PARTY.settledLong and PARTY.spare), up to four; and the truck's driver, who gets
                  down at once and works alone if nobody comes.
     IN THE BACK  one of them climbs up at the tail (2 s) and works in the bed, stooped under the tilt: to the deepest
                  crate, lifts it, carries it back and sets it down at one of the two places at the tail; again, till none
                  is left deeper than a man on the ground reaches (his hands and feet are his own: hands.js's lift and
                  put, his feet on the bed's floor). Then he climbs down.
     ON THE GROUND the others take what they reach from behind the tail (the last row and the places at the tail) and
                  carry each to a free place at the dump (handle.ts's haul), each place claimed by the man carrying to
                  it. Alone, the driver does both, in turns: up to fill the places at the tail, down to carry them off.
     STOPPED      contact (the section's, or an enemy in sight within 60 m) and they go back to their posts, the man in
                  the back jumping down; what is at the dump stays the side's. */
  const PT      = UL.party = { max: 4, reach: 50, every: 2, climb: 2.0, shuffle: 0.6, reach0: 0.85, tail: 6 };
  const HB = () => S.handleModel;
  const SBP = () => S.sandbagModel && S.sandbagModel.party;
  /* where a point of the truck's own frame (its sheet's: x forward, y to its left, z up from its ground) is in the world */
  function worldOf(sim     , t     , lx        , ly        , lz        )           {
    const H = TH.api.hullOf(sim, t, sim._dt || 1 / 30);
    TH.api.hullAt(H, 1);
    const R = H.R, o = H.o;
    return [o[0] + R[0] * lx + R[1] * ly + R[2] * lz, o[1] + R[3] * lx + R[4] * ly + R[5] * lz, o[2] + R[6] * lx + R[7] * ly + R[8] * lz];
  }
  /* the world heading of a heading in the truck's frame (by its rotation, as its points are) */
  function headingOf(sim     , t     , a        )         {
    const H = TH.api.hullOf(sim, t, sim._dt || 1 / 30);
    TH.api.hullAt(H, 1);
    const R = H.R, c = DM.cos(a), s = DM.sin(a);
    return DM.atan2(R[3] * c + R[4] * s, R[0] * c + R[1] * s);
  }
  /* and a world point in the truck's frame (its rotation's transpose) */
  function localOf(sim     , t     , x        , y        , z        )           {
    const H = TH.api.hullOf(sim, t, sim._dt || 1 / 30);
    TH.api.hullAt(H, 1);
    const R = H.R, o = H.o, dx = x - o[0], dy = y - o[1], dz = z - o[2];
    return [R[0] * dx + R[3] * dy + R[6] * dz, R[1] * dx + R[4] * dy + R[7] * dz, R[2] * dx + R[5] * dy + R[8] * dz];
  }
  /* its cargo floor (stow.ts's), kept on the job */
  function floorOf(sim     , J     , t     )      {
    if (J.floor) return J.floor;
    const LM = S.lorryModel, sh = LM && LM.sheetOf ? LM.sheetOf(sim, t) : null, D = sh && sh.B && sh.B.body;
    if (!D) return null;
    const half = D.benches ? sh.Bw / 2 - 0.42 : sh.Bw / 2 - 0.06;
    return (J.floor = { x0: D.x0 + 0.06, x1: D.x1 - 0.06, y0: -half, y1: half, z: D.floor + 0.08, tail: D.x0 });
  }
  /* the job's places: four at the tail on the bed (where the man in the back sets what he passes), rows at the dump */
  function placesOf(sim     , J     , t     )       {
    const F = floorOf(sim, J, t);
    if (!F || J.pass) return;
    /* where the rear row stood: half a crate's depth in from the tail, so a crate set there is clear of the next row (at
       0.3 m in, 4 cm of it lay on the row behind, and every crate passed slid up onto its neighbour and stood there) */
    const d0 = ((t.load.things[0] || {}).w || 0.4) / 2 + 0.02;
    J.pass = [[F.x0 + d0, 0.33], [F.x0 + d0, -0.33]].map(([x, y]) => ({ x, y, claimed: null }));
    const A = axesOf(t), n = t.load.things.length, across = 3;
    J.slots = [];
    for (let k = 0; k < n; k++) {
      const i = k % across, r = Math.floor(k / across);
      J.slots.push(slotAt(J, A, t, k));
    }
    J.reach = Math.max(...J.slots.map((s     ) => dist(s, J.dump))) + 0.45;
  }
  /* the k-th place at the dump: three across, rows going back from the truck */
  function slotAt(J     , A     , t     , k        )      {
    const i = k % 3, r = Math.floor(k / 3);
    return { x: J.dump.x + A.lx * (i - 1) * 0.72 - A.fx * r * 0.52, y: J.dump.y + A.ly * (i - 1) * 0.72 - A.fy * r * 0.52, yaw: (t.angle || 0) + Math.PI / 2, claimed: null, used: false };
  }
  const aboardOf = (t     , x     ) => x.host === t && x.cargo && !x.cargo.done && !x.held;
  /* the order things come off in: nearest the tail first, and one lying on another before it (the one underneath is held
     down by it): along the bed less twice its height over the floor */
  const orderKey = (sim     , J     , t     , x     ) => { const L = localOf(sim, t, x.px, x.py, x.pz); return L[0] - 2 * (L[2] - (J.floor ? J.floor.z : 1.28) - x.h / 2); };
  /* a crate of the load at rest off the truck's bed (fallen, or set down short of the dump): not over the bed's floor */
  function offBed(sim     , J     , t     , x     )          {
    const F = J.floor;
    if (!F || !x.asleep) return false;
    const L = localOf(sim, t, x.px, x.py, x.pz);
    return L[0] < F.tail - 0.1 || L[0] > F.x1 + 0.1 || Math.abs(L[1]) > F.y1 + 0.5 || L[2] < F.z - 0.4;
  }
  /* what a man on the ground reaches from behind the tail: standing his body's breadth clear of it (0.27 m), as far in
     as the haul's reach and the thing's own size take his hands (handle.ts: HB.reach + its radius), less 0.2 m for where his
     feet stop short of where he was sent (at 0.05 a crate 1.09 m off was his on paper and never in his hands) */
  const reachable = (sim     , J     , t     , x     ) => { const F = J.floor, L = localOf(sim, t, x.px, x.py, x.pz); return !!F && L[0] <= F.tail - 0.27 + HB().reach + x.rad - 0.2; };

  /* the driver, down from his cab to work alone if need be: a man of the battle (the motor squad's) where his door is */
  function driverOf(sim     , t     , J     )      {
    if (J.driver != null) return sim.unitById ? sim.unitById(J.driver) : null;
    if (!sim.newInfantry) return null;
    if (!sim.squads.some((s     ) => s.key === t.squad)) sim.squads.push({ key: t.squad, team: t.team, type: 'SUPPORT', initial: 1, index: sim.squads.filter((s     ) => s.team === t.team).length, aggression: 0, flankSign: 1 });
    const p = worldOf(sim, t, 0.6, 1.3, 0), at = (!sim.blocked || !sim.blocked(p[0], p[1], 0.3)) ? { x: p[0], y: p[1] } : J.dump;
    const u = sim.newInfantry(t.team, 'RIFLE', t.squad, at);
    if (!u) return null;
    u.intent = 'Down from his cab to unload';
    u.driverOf = t.id;
    J.driver = u.id;
    return u;
  }

  function join(sim     , J     , v     , why        )       {
    v.workParty = J; v.partyFill = null; v.path = []; v.goal = null; v.intent = why;
    J.party.push(v.id);
    UL.stats.helpers = (UL.stats.helpers || 0) + 1;
  }
  function recruitFor(sim     , t     , J     )       {
    if (sim.time < J.recruitAt) return;
    J.recruitAt = sim.time + PT.every;
    J.party = J.party.filter((id     ) => { const v = sim.unitById ? sim.unitById(id) : null; return v && (v.alive || v.inBed) && v.workParty === J; });
    const d = driverOf(sim, t, J);
    if (d && d.alive && !d.workParty && !J.party.includes(d.id)) join(sim, J, d, 'Unloading his truck');
    const P0 = SBP();
    if (!P0 || J.party.length >= PT.max) return;
    const near = sim.units.filter((v     ) => v && v.alive && v.team === t.team && v.squad !== t.squad && dist(v, J.dump) < PT.reach);
    const ok = new Map();
    const cand = near.filter((v     ) => {
      if (!ok.has(v.squad)) ok.set(v.squad, P0.settledLong(sim, v.squad, J.clocks[v.squad] || (J.clocks[v.squad] = { settledAt: null })));
      const node = sim.commandNet && sim.commandNet.squads ? sim.commandNet.squads[v.squad] : null;
      return ok.get(v.squad) && P0.spare(sim, v, t.team, node, null) && P0.holdingNear(v, J.dump, PT.reach + 5);
    }).sort((a     , b     ) => dist(a, J.dump) - dist(b, J.dump));
    for (const v of cand) { if (J.party.length >= PT.max) break; join(sim, J, v, 'Unloading the stores lorry'); }
  }
  function leave(sim     , J     , v     , why               )       {
    if (v.inBed) down(sim, J, v, true);
    if (v.haul && sim.haulStop) sim.haulStop(v, null);
    for (const q of (J.slots || []).concat(J.pass || [])) if (q.claimed === v.id) q.claimed = null;
    v.workParty = null;
    J.party = J.party.filter((id     ) => id !== v.id);
    if (why) v.intent = why;
  }

  /* up into the bed: aboard as a man in a hull is (off the field, his record on its crew), standing in it */
  function up(sim     , t     , J     , u     )       {
    const F = J.floor;
    if (!t.crew) t.crew = [];
    const c = { unitId: u.id, station: 'Bed', bed: { x: F.x0 + 0.5, y: 0, face: 0 }, condition: 'Fit', dismounted: false, ride: null };
    t.crew.push(c);
    u.alive = false; u.editorRemoved = true; u.mounted = t.id; u.embarkedUnit = true;
    u.inBed = { t, c, x: c.bed.x, y: c.bed.y, footZ: null, phase: 'next', target: null, since: sim.time, holding: null };
    J.bed = u.id;
    placeInBed(sim, t, u);
    UL.stats.ups = (UL.stats.ups || 0) + 1;
  }
  /* down at the tail onto the ground (jumping, if he must) */
  function down(sim     , J     , u     , now         )       {
    const B = u.inBed;
    if (!B) return;
    const t = B.t;
    if (u.hands && sim.handsFinish) sim.handsFinish(u);              // what his hands were doing, done at once
    for (const x of (t.load && t.load.things) || []) if (x.claimed === u.id && x.held !== u) x.claimed = null;
    if (u.carry && u.carry.t && HB().letGo) HB().letGo(sim, u, u.carry.t, null);
    if (t.crew) t.crew = t.crew.filter((c     ) => c !== B.c);
    const p = worldOf(sim, t, J.floor.tail - 0.55, 0, 0);
    u.x = p[0]; u.y = p[1];
    u.alive = true; u.editorRemoved = false; u.mounted = null; u.embarkedUnit = false;
    u.inBed = null; u.path = []; u.posture = 'crouch';
    if (J.bed === u.id) J.bed = null;
    J.downAt = sim.time;
  }
  /* where he is in the bed, in the world: his place, his facing, the floor under him */
  function placeInBed(sim     , t     , u     )       {
    const B = u.inBed, F = B.t && (B.t.unload || {}).floor;
    const p = worldOf(sim, t, B.x, B.y, F ? F.z : 1.28);
    u.x = p[0]; u.y = p[1]; B.footZ = p[2];
    u.angle = headingOf(sim, t, B.c.bed.face); u.posture = 'crouch'; u._ph = 0.8;
    B.c.bed.x = B.x; B.c.bed.y = B.y;
  }
  /* The man in the back, a step */
  function bedStep(sim     , t     , J     , u     , dt        )       {
    const B = u.inBed, F = J.floor;
    if (u.hands) { placeInBed(sim, t, u); return; }                       // an act under way
    /* the crate he had set down (or could not lift) is anybody's again */
    if (B.holding && !u.carry) { if (B.holding.claimed === u.id) B.holding.claimed = null; B.holding = null; }
    const deep = t.load.things.filter((x     ) => aboardOf(t, x) && !reachable(sim, J, t, x) && x.claimed == null);
    if (u.carry && u.carry.t) {
      /* to a free place at the tail, and down with it there */
      let q = J.pass.find((p     ) => p.claimed === u.id);
      if (!q) { q = J.pass.find((p     ) => p.claimed == null && !t.load.things.some((x     ) => aboardOf(t, x) && x !== u.carry.t && Math.hypot(localOf(sim, t, x.px, x.py, x.pz)[0] - p.x, localOf(sim, t, x.px, x.py, x.pz)[1] - p.y) < 0.3)); if (q) q.claimed = u.id; }
      if (!q) { placeInBed(sim, t, u); u.intent = 'Waiting for room at the tail'; return; }
      if (moveTo(B, q.x + 0.55, q.y, dt)) {
        B.c.bed.face = Math.PI;
        const w = worldOf(sim, t, q.x, q.y, F.z + u.carry.t.h / 2 + 0.01);
        /* where it goes, for the put and for his hands' way there (handle.ts holdTarget reads the carry's to) */
        const at = { x: w[0], y: w[1], z: w[2], yaw: headingOf(sim, t, Math.PI / 2), then: null };
        u.carry.to = at;
        if (sim.handsStart(u, 'put', { at })) { u.intent = 'Passing it to the tail'; q.claimed = null; } else u.carry.to = null;
      }
      placeInBed(sim, t, u);
      return;
    }
    if (!deep.length) { down(sim, J, u, false); u.intent = 'Down from the back'; return; }
    /* alone, he goes down to carry off what is at the tail once its places are full */
    if (J.party.length === 1 && J.pass.every((p     ) => t.load.things.some((x     ) => aboardOf(t, x) && Math.hypot(localOf(sim, t, x.px, x.py, x.pz)[0] - p.x, localOf(sim, t, x.px, x.py, x.pz)[1] - p.y) < 0.3))) { down(sim, J, u, false); return; }
    /* the nearest to the tail first: what lies behind a crate is in its way out (stacked tight, a crate pulled back meets
       the one behind it and stays) */
    const x = deep.sort((a     , b     ) => orderKey(sim, J, t, a) - orderKey(sim, J, t, b))[0];
    const L = localOf(sim, t, x.px, x.py, x.pz);
    /* beside it on the tail side, in the bed */
    if (moveTo(B, Math.max(F.x0 + 0.35, L[0] - 0.5), Math.max(F.y0 + 0.25, Math.min(F.y1 - 0.25, L[1])), dt)) {
      B.c.bed.face = 0;
      if (sim.handsStart(u, 'lift', { thing: x })) { x.claimed = u.id; B.holding = x; u.intent = 'In the back: lifting a crate'; }
    } else u.intent = 'In the back of the lorry';
    placeInBed(sim, t, u);
  }
  /* a stooped shuffle along the bed: true once there */
  function moveTo(B     , x        , y        , dt        )          {
    const dx = x - B.x, dy = y - B.y, d = Math.hypot(dx, dy);
    if (d < 0.05) return true;
    const s = Math.min(d, PT.shuffle * dt);
    B.x += dx / d * s; B.y += dy / d * s;
    B.c.bed.face = Math.atan2(dy, dx);
    return false;
  }
  /* A man on the ground, a step */
  function groundStep(sim     , t     , J     , v     , dt        )       {
    /* going for a crate that has settled back into the bed out of his reach (it was sliding when he chose it): left */
    if (v.haul && v.haul.phase === 'go' && v.haul.t && v.haul.t.host === t && !reachable(sim, J, t, v.haul.t)) sim.haulStop(v, null);
    if (v.haul) { HB().haulStep(sim, v); return; }
    /* a place at the dump he was carrying to, his haul ended short of it (the crate slipped back or he let it go): anybody's again */
    for (const s of J.slots) if (s.claimed === v.id) s.claimed = null;
    if (v.carry || v.hands) return;
    if (!t.tailDown) { v.intent = 'Waiting for the tailgate'; return; }
    if (J.climbing === v.id) {
      /* climbing up at the tail */
      if (sim.time - J.climbAt >= PT.climb) { J.climbing = null; up(sim, t, J, v); }
      return;
    }
    const tail = worldOf(sim, t, J.floor.tail - 0.45, 0, 0), tailP = { x: tail[0], y: tail[1] };
    /* what he can take from here, the nearest place at the dump free for it */
    /* the rearmost first, as for the man in the back */
    const x = t.load.things.filter((x     ) => aboardOf(t, x) && x.claimed == null && reachable(sim, J, t, x))
      .sort((a     , b     ) => orderKey(sim, J, t, a) - orderKey(sim, J, t, b))
      .concat(sim.things.filter((x     ) => x.cargo && x.cargo.truck === t.id && !x.cargo.done && !x.host && !x.held && x.claimed == null && offBed(sim, J, t, x) && dist({ x: x.px, y: x.py }, J.dump) > (J.reach || UL.dump.reach)))[0];
    /* the nearest free man takes it: one further off by more than a couple of paces leaves it to him */
    const free = (w     ) => w && w !== v && w.alive && !w.inBed && !w.haul && !w.carry && !w.hands && J.climbing !== w.id;
    const nearer = x && J.party.some((id     ) => { const w = sim.unitById ? sim.unitById(id) : null; return free(w) && dist(w, tailP) + 2 < dist(v, tailP); });
    let q = x && !nearer ? J.slots.find((s     ) => s.claimed == null && !s.used) : null;
    /* every place used and still one to set down (one slid out of the dump's reach): a new place at the end of the rows */
    if (x && !nearer && !q) { q = slotAt(J, axesOf(t), t, J.slots.length); J.slots.push(q); J.reach = Math.max(J.reach, dist(q, J.dump) + 0.45); }
    if (x && q) {
      q.claimed = v.id;
      const then = (sm     , uu     , th     ) => { q.claimed = null; q.used = true; th.claimed = null; };
      if (sim.haulStart(v, x, { x: q.x, y: q.y, yaw: q.yaw, reach: 0.85, then }, 'Unloading: a crate to the dump')) return;
      q.claimed = null;
    }
    /* none in his reach: one goes up into the back if there is more deeper in and nobody is there */
    const deep = t.load.things.some((x     ) => aboardOf(t, x) && !reachable(sim, J, t, x));
    if (deep && J.bed == null && J.climbing == null && (J.party.length > 1 || !t.load.things.some((x     ) => aboardOf(t, x) && reachable(sim, J, t, x)))) {
      if (dist(v, tailP) < 0.7) { J.climbing = v.id; J.climbAt = sim.time; v.posture = 'crouch'; v.path = []; v.intent = 'Climbing up into the back'; return; }
      if (!v.path || !v.path.length || sim.time - (J.pathAt[v.id] || -1e9) > 3) { v.path = HB().routeTo(sim, v, tailP); J.pathAt[v.id] = sim.time; }
      v.posture = 'stand';
      return;
    }
    /* else he stands by at the tail */
    const k = J.party.indexOf(v.id), A = axesOf(t), by = { x: tailP.x - A.fx * 1.2 + A.lx * (k % 2 ? 1 : -1) * (0.8 + 0.4 * Math.floor(k / 2)), y: tailP.y - A.fy * 1.2 + A.ly * (k % 2 ? 1 : -1) * (0.8 + 0.4 * Math.floor(k / 2)) };
    if (dist(v, by) > 0.6 && (!v.path || !v.path.length)) v.path = HB().routeTo(sim, v, by);
    v.intent = 'Waiting at the tail';
  }
  const enemyNear = (sim     , u     , r        ) => (u.seen || []).some((id     ) => { const e = sim.entity ? sim.entity(id) : null; return e && e.alive && dist(e, u) < r; });
  function partyStep(sim     , t     , J     , dt        )       {
    placesOf(sim, J, t);
    if (!J.floor || !J.pass) return;
    /* the driver down from his cab lets the tailgate down: nothing comes off over a tailgate that is up */
    if (!t.tailDown && sim.time >= J.tailAt) t.tailDown = true;
    recruitFor(sim, t, J);
    /* a claim on a crate stands while its man is hauling it, holding it or lifting it in the back; else it is anybody's */
    for (const x of t.load.things) {
      if (x.claimed == null) continue;
      const v = sim.unitById ? sim.unitById(x.claimed) : null;
      if (!v || !((v.haul && v.haul.t === x) || x.held === v || (v.inBed && v.inBed.holding === x))) x.claimed = null;
    }
    const sec = (key     ) => sim.sectionAI ? sim.sectionAI[key] : null;
    for (const id of [...J.party]) {
      const v = sim.unitById ? sim.unitById(id) : null;
      if (!v || v.workParty !== J) { J.party = J.party.filter((x     ) => x !== id); continue; }
      if (v.inBed) { bedStep(sim, t, J, v, dt); continue; }
      if (!v.alive || v.incapacitated) { leave(sim, J, v, null); continue; }
      const s = sec(v.squad);
      if ((v.suppression || 0) > 0.35 || enemyNear(sim, v, 60) || (s && s.lastContactAt != null && sim.time - s.lastContactAt < 45)) { leave(sim, J, v, 'Contact: back to his post'); continue; }
      groundStep(sim, t, J, v, dt);
    }
  }
  /* the job done: the party back to their posts, the driver back in his cab (off the field again) */
  function finish(sim     , t     , J     )       {
    t.tailDown = false;                                             // up again for the road
    for (const id of [...J.party]) { const v = sim.unitById ? sim.unitById(id) : null; if (v) leave(sim, J, v, 'Stores unloaded'); }
    const d = J.driver != null && sim.unitById ? sim.unitById(J.driver) : null;
    if (d && d.alive) { d.alive = false; d.editorRemoved = true; d.intent = 'Back in his cab'; }
  }
  UL.finish = finish;
  /* a man of the party does not think as other men do while he works (sandbags.ts's party's rule: thinkUnit only looks) */

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'unload',
    reads: ['transports', 'things', 'units'], writes: ['things', 'supplies', 'transports', 'units'],
    phase: 'end', after: ['stow'],
    when: (sim     ) => UL.on && TH.on && !!(sim.transports && sim.transports.some((v     ) => v.unload)),
    run(sim     , dt        ) {
      for (const t of sim.transports) if (t.unload && !t.unload.done && t.load && Array.isArray(t.load.things)) partyStep(sim, t, t.unload, dt);
      unloadStep(sim);
    },
  });
  root.CinderUnload = { model: UL };
})(typeof globalThis !== 'undefined' ? globalThis : this);
