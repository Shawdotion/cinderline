/* GENERATED from src/stow.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Heave (piece C) — what rides in a vehicle is a thing in it.

   A lorry's load was its weight (lorry.ts aboardOf: "stores stacked on the cargo floor to 0.9 m... the manifest makes a
   load its things; until then it is its weight where it sits"), and a vehicle's spare ammunition was a number in its
   gun's mount. Here both are things of things.ts, in the vehicle's own frame:

     A LOAD        Stores on pallets (a pallet of boxes 1.15 x 0.95 m, its height and mass the load's share), stood on the
                   cargo floor in rows and lashed: two straps over each, at about 4 kN of tension, press it down with
                   three times its own weight again, so it holds to about 1.2 g and stays put through any braking; a crash
                   or a roll tears it loose. Rations and water are carried as they are thrown in: the cartons and the
                   jerrycans loose on top of what is lashed, and they slide, tip and fall about on every hard stop, sharp
                   turn and jolt, as loose loads do. A machine on a deck stays its weight (it is chained down, and the
                   battle has no machine body yet).
     SPARE BELTS   Each mounted gun's spare ammunition (its reserve) is its boxes: a box for each belt or magazine of the
                   mount's own size (a 200-round 7.62 mm belt, a 100-round .50), lashed in a rack on the hull's rear deck.
                   When the gunner's gun is fed a new belt, his hand goes to the rack for the box (hands.js's act, the
                   box's own place), and the box goes into the gun; an empty box from the last belt goes over the side.
     WHAT IT DOES  A load and its rack ride the hull asleep (things.ts) and press on it with their weight and their share
                   of its acceleration, m (g - a); woken, they push where they touch. So the springs carry the load
                   whether it sleeps or slides, and a lorry's weight is where its load really is.

   S.stowModel.on false: loads are their weight and reserves are numbers, as before. EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const TH = S.thingsModel;
  if (!TH) return;

  const ST      = {
    on: true,
    /* a pallet's footprint (m) and the most of a load's stores that go loose on top (things) */
    pallet: { l: 1.15, w: 0.95 },
    loose: 24,
    /* a lashed thing wakes only at this many times the wake of a loose one (things.ts ride: about 1.2 g with mu 0.4) */
    lash: 5,
    /* the boxes of a mount's spare ammunition stowed on the hull, at most */
    rackMax: 6,
    stats: { loads: 0, pallets: 0, loose: 0, racks: 0, boxes: 0, reaches: 0, acts: 0, empties: 0 },
  };
  S.stowModel = ST;
  TH.kinds.pallet = { name: 'Pallet of stores', shape: 'box', l: 1.15, w: 0.95, h: 0.75, m: 600, mat: 'wood', battle: 'wood', hp: 120, carry: 'roll', f: 8, zeta: 0.4 };

  /* ---- a load ------------------------------------------------------------------------------------------------------- */

  /* The cargo floor of a load carrier: its length and breadth inside its sides, and its height (lorry.ts's sheet). */
  function floorOf(sh     )      {
    const B = sh.B, D = B.body || {};
    if (D.kind !== 'cargo' && D.kind !== 'flat' && D.kind !== 'van') return null;
    const x0 = D.kind === 'cargo' ? D.x0 + 0.06 : B.tail + 0.15, x1 = D.kind === 'cargo' ? D.x1 - 0.06 : B.front - 0.2;
    const z = D.kind === 'cargo' ? D.floor + 0.08 : D.z;
    /* inside the troop seats where it has them */
    const half = D.benches ? sh.Bw / 2 - 0.42 : sh.Bw / 2 - 0.06;
    return { x0, x1, y0: -half, y1: half, z, kind: D.kind };
  }
  /* The load as things: pallets in rows, lashed; loose stores on top where the load is of loose things. */
  function loadThings(sim     , v     )       {
    const L = v.load, LM = S.lorryModel, sh = LM && LM.sheetOf ? LM.sheetOf(sim, v) : null;
    if (!L || !(L.kg > 0) || !sh) { if (L) L.things = null; return; }
    const F = floorOf(sh);
    if (!F) { L.things = null; return; }
    /* (Tailgate 7.58) an order of stores in things a man carries (a convoy's crates): stacked on the floor from the
       headboard back, in rows across it, lashed for the road; each knows what it is worth to the side's stores */
    if (L.items) { L.things = itemsAboard(sim, v, F, L); if (v._ch) { v._ch.rideKg = L.things.reduce((a        , t     ) => a + t.m, 0); v._ch._drvCar = null; } ST.stats.loads++; return; }
    const what = String(L.what || '');
    const loose = /ration|water|carton|jerrycan|fuel can/i.test(what);
    const Lx = F.x1 - F.x0, Ly = F.y1 - F.y0, pl = ST.pallet;
    const nx = Math.max(1, Math.floor(Lx / (pl.l + 0.05))), ny = Math.max(1, Math.floor(Ly / (pl.w + 0.05)));
    /* the loose part first (on top), the rest in pallets */
    let looseKg = 0;
    const tops        = [];
    if (loose) {
      for (let i = 0; i < ST.loose; i++) tops.push(i % 3 === 0 ? 'jerrycan' : 'carton');
      for (const k of tops) looseKg += k === 'jerrycan' ? TH.kinds.jerrycan.m + 20 * (/water/i.test(what) ? 1 : 0.84) : TH.kinds.carton.m;
    }
    const palletKg = Math.max(0, L.kg - looseKg);
    const n = Math.min(nx * ny, Math.max(1, Math.round(palletKg / 750)));
    const ph = Math.min(L.h || 0.9, 1.1);
    const placed        = [];
    if (palletKg > 0) for (let k = 0; k < n; k++) {
      const i = k % nx, j = Math.floor(k / nx) % ny;
      const x = F.x1 - 0.03 - (i + 0.5) * (Lx - 0.06) / nx, y = F.y0 + (j + 0.5) * Ly / ny;
      const t = sim.thingAboard('pallet', v, { x, y, z: F.z + ph / 2 + 0.002 }, { l: Math.min(pl.l, (Lx - 0.06) / nx - 0.04), w: Math.min(pl.w, Ly / ny - 0.04), h: ph, m: palletKg / n, label: 'Pallet of ' + (what || 'stores') });
      if (t) { t.lashed = true; placed.push(t); ST.stats.pallets++; }
    }
    /* loose on top, in rows over the pallets */
    let k = 0;
    /* one cell each, of the larger of a carton and a can, standing on what is lashed */
    const cw = 0.37, cl = 0.45, cols = Math.max(1, Math.floor(Ly / cw)), rows = Math.max(1, Math.floor(Lx / cl));
    for (const kind of tops) {
      const K = TH.kinds[kind];
      const i = Math.floor(k / cols) % rows, j = k % cols, layer = Math.floor(k / (cols * rows));
      const x = F.x1 - 0.06 - (i + 0.5) * cl, y = F.y0 + (j + 0.5) * (Ly / cols);
      const z = F.z + (palletKg > 0 ? ph : 0) + layer * 0.49 + K.h / 2 + 0.004;
      const t = sim.thingAboard(kind, v, { x, y, z }, kind === 'jerrycan' ? { fluid: /water/i.test(what) ? 'water' : 'diesel' } : null);
      if (t) { placed.push(t); ST.stats.loose++; }
      k++;
    }
    L.things = placed;
    /* what the driver knows he carries (driver.ts carOf): the load's mass, his picture of the lorry made again */
    if (v._ch) { v._ch.rideKg = placed.reduce((a        , t     ) => a + t.m, 0); v._ch._drvCar = null; }
    ST.stats.loads++;
  }
  ST.loadThings = loadThings;
  /* The items of an order on a cargo floor F: each item's long side across the floor, as many across as fit, rows from
     the headboard (F.x1) back to the tail, a layer over the first when the floor is full. */
  function itemsAboard(sim     , v     , F     , L     )        {
    const out        = [];
    let k = 0;
    for (const it of L.items) {
      const K = TH.kinds[it.kind];
      if (!K) continue;
      const across = Math.max(1, Math.floor((F.y1 - F.y0) / (K.l + 0.04))), along = Math.max(1, Math.floor((F.x1 - F.x0) / (K.w + 0.04)));
      for (let i = 0; i < it.n; i++, k++) {
        const j = k % across, r = Math.floor(k / across) % along, layer = Math.floor(k / (across * along));
        const x = F.x1 - 0.03 - (r + 0.5) * (K.w + 0.04), y = F.y0 + (j + 0.5) * (F.y1 - F.y0) / across;
        const t = sim.thingAboard(it.kind, v, { x, y, z: F.z + layer * (K.h + 0.004) + K.h / 2 + 0.003, yaw: Math.PI / 2 }, it.label ? { label: it.label } : null);
        if (!t) continue;
        t.lashed = true;
        t.cargo = { team: v.team, key: it.key, share: it.share, truck: v.id, done: false };
        out.push(t);
        ST.stats.loose++;
      }
    }
    return out;
  }
  ST.itemsAboard = itemsAboard;

  /* ---- a rack: a mount's spare boxes ------------------------------------------------------------------------------------- */

  function rackOf(sim     , v     )       {
    const mounts = sim.ensureMounts ? sim.ensureMounts(v) : v.mounts;
    if (!mounts || !mounts.length || !v._ch || v.transport || (S.lorryModel && S.lorryModel.sheetOf && S.lorryModel.sheetOf(sim, v))) { v.rack = null; return; }
    /* (Room aboard) on the deck its class has (vehicles.ts deck: the Mule's, behind its cab), from the deck's back edge; a
       hull without one keeps its rack on its roof line. The Mule's rack had been laid on that line, 1.4 m up, a quarter of
       a metre over the deck drawn under it. */
    const b = v._ch, cls = sim.vehicleClass ? sim.vehicleClass(v) : {}, DK = cls && cls.deck, roof = DK ? DK.z : (b.roof || b.H || 2);
    const out        = [];
    let k = 0;
    for (const m of mounts) {
      /* a gun worked from outside (a pintle, a roof mount): a coaxial gun is fed from inside the turret, its belts stowed
         there, out of reach of anything that moves the hull */
      if (!m.exposed) { m._stowReserve = m.reserveRounds; continue; }
      const per = m.magazine || (sim.ensureWeapon && sim.ensureWeapon(m) && sim.ensureWeapon(m).magazine) || 200;
      const boxes = Math.min(ST.rackMax - k, Math.floor((m.reserveRounds || 0) / Math.max(1, per)));
      for (let i = 0; i < boxes; i++, k++) {
        /* on the rear deck, side by side across it */
        const x = DK ? DK.x[0] + 0.15 + Math.floor(k / 4) * 0.2 : -0.47 * b.L + 0.25 + Math.floor(k / 4) * 0.34, y = (-0.36 + (k % 4) * 0.24) * Math.min(1, b.B / 2.4) * 1.6;
        const t = sim.thingAboard('ammo', v, { x, y, z: roof + TH.kinds.ammo.h / 2 + 0.003, yaw: Math.PI / 2 });
        if (!t) continue;
        t.lashed = true; t.rounds = per; t.mount = m.id; t.label = 'Belt box (' + per + ')';
        out.push(t);
        ST.stats.boxes++;
      }
      m._stowReserve = m.reserveRounds;
    }
    v.rack = out;
    ST.stats.racks++;
  }

  /* ---- the gunner's hand to the rack ----------------------------------------------------------------------------------

     A mount fed a new belt (its reserve down by a belt since the rack last looked) has had a box taken: the gunner's hand
     goes to the nearest box in the rack and back (his act, timed by his reach), and the box is gone into the gun; the
     empty from the belt before goes over the side. */
  function feedStep(sim     , v     )       {
    const mounts = sim.ensureMounts ? sim.ensureMounts(v) : v.mounts;
    if (!mounts || !v.rack) return;
    for (const m of mounts) {
      if (m._stowReserve == null) { m._stowReserve = m.reserveRounds; continue; }
      if (!((m.reserveRounds || 0) < m._stowReserve)) { m._stowReserve = m.reserveRounds; continue; }
      m._stowReserve = m.reserveRounds;
      const box = v.rack.find((t     ) => t.mount === m.id && sim.things.indexOf(t) >= 0 && !t.held);
      if (!box) continue;
      const u = gunnerOf(sim, v, m);
      /* his hand to it, if his hands are free; busy, the box goes in all the same (the belt was fed) */
      if (u && sim.handsStart && sim.handsStart(u, 'rackReach', { thing: box, v })) ST.stats.acts++;
      else take(sim, v, box);
    }
  }
  function gunnerOf(sim     , v     , m     )      {
    /* the crewman whose station works the mount (crewmen.ts's soldier of him: held off the field in his seat, able there) */
    for (const c of v.crew || []) { if (c && (c.role === m.station || c.station === m.station) && sim.crewSoldier) { const u = sim.crewSoldier(v, c); if (u && (u.alive || (S.aboardAble && S.aboardAble(sim, u)))) return u; } }
    return null;
  }
  /* The box into the gun; the empty over the side (outward from the hull's middle, at an arm's toss). */
  function take(sim     , v     , box     )       {
    const i = v.rack.indexOf(box);
    if (i >= 0) v.rack.splice(i, 1);
    sim.thingRemove(box);
    ST.stats.reaches++;
    const R = box.R, x = box.px, y = box.py, z = box.pz + 0.15;
    const out = Math.hypot(x - v.x, y - v.y) || 1, ex = (x - v.x) / out, ey = (y - v.y) / out;
    const e = sim.thingAdd('ammo', { x: x + ex * 0.2, y: y + ey * 0.2, z, yaw: DM.atan2(R[3], R[0]), vx: ex * 2.4 + (v._ch ? v._ch.vx : 0), vy: ey * 2.4 + (v._ch ? v._ch.vy : 0), vz: 1.2, wx: 3, wy: 1 }, { m: 2.6, label: 'Empty belt box' });
    if (e) { e.empty = true; ST.stats.empties++; }
  }
  /* The act: the hand from the grips to the box and back with it (hands.js, for a man in his seat). */
  if (S.handlingModel && S.handlingModel.registerAct) S.handlingModel.registerAct('rackReach', function (sim     , u     , m     , arg     , A     ) {
    const t = arg.thing;
    if (!t) return null;
    const item = { kind: 'thing', id: t.id, kg: t.m, n: 1 };
    const g = A.motor2(m, 'grip', 'ground', A.T().ground);
    return [
      A.kstep('reach', g.T, ['grip', 'ground'], ['grip', 'grip'], ['hold', 'hold'], { look: true }),
      A.kstep('grip', S.handlingModel.grasp + g.n * S.handlingModel.correct, ['ground', 'ground'], ['grip', 'grip'], ['hold', 'hold'], { look: true, n: g.n, e: g.e, item }),
      A.kstep('back', A.motor2(m, 'ground', 'grip').T, ['ground', 'grip'], ['grip', 'grip'], ['hold', 'hold'], { item, fx: 'rackTaken' }),
    ];
  }, 'Reaching for a belt box');
  const baseStepEnd = P.kitStepEnd;
  P.kitStepEnd = function (           u     , h     , s     ) {
    if (h.act === 'rackReach') { if (s.fx === 'rackTaken' && h.arg && h.arg.thing && h.arg.v) take(this, h.arg.v, h.arg.thing); return; }
    return baseStepEnd ? baseStepEnd.apply(this, arguments) : undefined;
  };
  const baseAbort = P.kitAbort;
  P.kitAbort = function (           u     , h     ) {
    if (h.act === 'rackReach') { if (h.arg && h.arg.thing && h.arg.v && this.things.indexOf(h.arg.thing) >= 0) take(this, h.arg.v, h.arg.thing); return; }
    return baseAbort ? baseAbort.apply(this, arguments) : undefined;
  };
  const baseDone = P.kitDone;
  P.kitDone = function (           u     , h     ) { if (h.act === 'rackReach') return; return baseDone ? baseDone.apply(this, arguments) : undefined; };

  /* ---- once a step: what is to be stowed is stowed; the racks are watched ---------------------------------------------- */

  function stowStep(sim     )       {
    const hulls = sim.hulls ? sim.hulls() : (sim.vehicles || []);
    for (const v of hulls) {
      if (!v._ch || v.editorRemoved || v.departed) continue;
      if (v.load && v.load.kg > 0 && v.load.things === 'pending') loadThings(sim, v);
      if (v.rack === undefined) rackOf(sim, v);
      if (v.rack) feedStep(sim, v);
    }
  }
  /* (the load is marked to be things as its lorry's body is made: lorry.ts aboardOf) */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'stow',
    reads: ['vehicles', 'vehicles.load', 'vehicles.mounts'], writes: ['things', 'vehicles.load', 'vehicles.rack'],
    phase: 'end', after: ['chassis'], before: ['things'],
    when: (sim     ) => ST.on && TH.on && !!(S.chassisModel && S.chassisModel.on) && !!((sim.vehicles && sim.vehicles.length) || (sim.transports && sim.transports.length)),
    run(sim     ) { stowStep(sim); },
  });
  root.CinderStow = { model: ST, loadThings };
})(typeof globalThis !== 'undefined' ? globalThis : this);
