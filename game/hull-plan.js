/* GENERATED from src/hull-plan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* As it stands (7.97) — where a round meets a hull, and what it breaks there.

   A round met a vehicle as one box, and what it broke was drawn by the dice from a table of weights by the face it came
   in by and the height it came in at (armor.js HITS): a round into the side of a Basilisk at hull height was the
   ammunition two and a half times in eleven and the fuel twice, wherever along the side it struck. This lays the hull
   out as the battle already has it and lets the round's own line decide.

     THE PLAN      S.hullPlan(sim, v): a hull on the chassis (chassis.ts: v._ch) in its own frame, f forward of its
                   middle, r to its right, z up from its datum (the bottom of its box; armor.js vehicleLocal's frame).
                   Its SOLIDS, what a round can meet: on tracks, the two runs where the chassis has them (each track's
                   centre half and pad, from the idler's far edge to the sprocket's, up to the higher of their tops),
                   the hull's tub between them from its belly (the run's clearance), and the hull over them to its roof
                   (the chassis's roof, makeBody); on wheels, each wheel where the chassis has its hub, and the body over
                   them from its clearance, open at each wheel's arch; the turret where the boarding hatches and the
                   chassis put it (round the hull's middle, turned by its bearing), its mantlet and gun, and two sights
                   on its roof. Its BAYS, what lies inside: each station under its hatch or on its seat (boarding.js
                   hatchAt, seatAt), the engine and the gearbox and final drives, the fuel, the ammunition stowage, the
                   turret's ring and drive, the passengers' seats by their side and row (occupants.js). Where each
                   class keeps its engine, fuel and rounds is LAY, after the hulls its classes are drawn from (EST):
                   the Basilisk's powerpack at the rear over its sprockets with its fuel in the sponsons either side,
                   its rounds in the turret's bustle and the hull's front left beside its driver; the Kestrel's and the
                   Merlin's engines at the front beside the driver over their front sprockets; any other tracked hull
                   with its engine at its sprocket end, a wheeled one under its bonnet.
     THE STRIKE    P.hullHit(a, b, v): the segment a to b against the hull's box turned with its heading and raised to
                   the plan's top (the broad test), then against each solid in the hull's frame (a turret's in its own):
                   the nearest entry, the face it came in by (its outward normal in the world: nx, ny; z for a roof or
                   a belly) and where on the hull it was. A segment that crosses the box and meets no solid passes on,
                   over the deck beside the turret, between the runs under the belly, through a wheel arch.
     WHAT BREAKS   P.hullStrike(v, p, hit): the part where it struck. A track, a road wheel (the run's side within a
                   wheel's disc), a wheel, the gun or a sight is struck outside the armour and is what it breaks. Into
                   the hull or the turret, the round's path goes on in a straight line from where it struck and the
                   first bay it enters is the part: a round into the Basilisk's left side 2.2 m behind its middle at
                   1.4 m is in the fuel, the same round 1.9 m ahead of its middle in the ammunition, between them in
                   the turret's basket and its crew. No bay on the line: the empty hull. Nothing here is drawn by the
                   dice; whether it perforates (the logistic of penetration over the plate seen), ricochets, spalls or
                   catches fire is armor.js's as before.

   S.hullPlanModel.on false: the box and the table of chances, as before (ballistics.js, armor.js). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath, segmentBox = SIM.segmentBox;
  const HM      = S.hullPlanModel || (S.hullPlanModel = { on: true });

                                                                                                                                                                                                                                     
                                                                                                                                                                                          

  /* Where a class keeps its engine (the end it is at, +1 the front; its length, m; its breadth as a share of the hull's;
     the side it is on, 0 across the middle), its gearbox and final drives (their end and length), its fuel and its
     rounds (named places, below). EST, after the hulls these are drawn from: a Leopard 2's powerpack and gearbox at its
     rear sprockets, its fuel either side of the engine, 15 rounds in the turret's bustle and 27 in the hull beside the
     driver; an M113's engine at the front beside its driver, its fuel cell at the left rear of the troop space; a CVR(T)'s
     engine at the front beside its driver, its fuel at the rear; an M4's engine at the rear and its gearbox at the front
     under the drivers, its rounds in the sponsons. The Kestrel's and the Merlin's drivers sit on the left (boarding.js
     hatchAt), so their engines are on the right, as an M113's, a Warrior's and a CVR(T)'s are (Real sides 7.239: they had
     sat on the right, the engines on the left, the mirror of all three). */
  const LAY      = {
    tank: { engine: { end: -1, len: 2.0, w: 0.62, side: 0 }, gear: { end: -1, len: 0.55 }, fuel: ['sponsons'], ammo: ['bustle', 'hullLeft'] },
    carrier: { engine: { end: 1, len: 1.3, w: 0.42, side: 1 }, gear: { end: 1, len: 0.45 }, fuel: ['rearLeft'], ammo: ['basket', 'sides'] },
    recce: { engine: { end: 1, len: 1.2, w: 0.42, side: 1 }, gear: { end: 1, len: 0.4 }, fuel: ['rear'], ammo: ['basket'] },
    saker: { engine: { end: -1, len: 1.6, w: 0.6, side: 0 }, gear: { end: 1, len: 0.6 }, fuel: ['sponsons'], ammo: ['hullSides'] },
  };
  HM.layouts = LAY;
  /* The stations' bays: a man at his post, 0.8 m along and 0.7 across, from his seat to his hatch (EST). */
  const MAN = { f: 0.4, r: 0.35 };
  const STATION_PART      = { Driver: 'driver', Commander: 'commander', Gunner: 'gunner', Loader: 'loader' };
  /* (Head out 7.277) THE SIGHTS ON A TURRET'S ROOF, as the battle has them and the drawing draws them (gl-vehicles.ts
     sights: one place for both): the gunner's, then the commander's, each [x forward, y right, from the turret's middle;
     its foot over the roof; its housing's length, breadth and height; the post it stands on (m); whether it turns to its
     man's watch]. A commander's sight stands out of his arm room, 0.69 to 0.91 m from his hatch's middle and ahead of it on
     his side, as a CV90's and a Warrior's do. Where he has a gun on his hatch's ring (the Kestrel's 7.62: gunlay.ts
     pivotOf, its bore 0.3 m over his rim, 2.51 m) it sits on the roof, under where the gun goes as he lays it: laid up,
     the receiver's back comes down behind the pivot (at 60 degrees its grips are 4 cm over the roof), and laid down the
     barrel comes down ahead of it; 0.91 m out with its top at 2.29 m, the gun is over it from 20 degrees down to 75 up.
     They had stood 0.30 to 0.41 m from his hatch's middle on posts, in the sweep of his arms as they followed his gun round
     its ring: his forearm was 10 cm into the Kestrel's, and its receiver went through it laid that way. The classes not
     here keep the Kestrel's old places as shares of their turret (EST). */
  const SIGHTS      = {
    carrier: [[0.85, -0.55, -0.02, 0.38, 0.3, 0.26, 0, false], [0.45, 0.48, 0, 0.28, 0.24, 0.22, 0, true]],
    recce: [[0.7, -0.45, -0.02, 0.32, 0.26, 0.22, 0, false], [0.3, 0.42, 0, 0.26, 0.22, 0.2, 0.18, true]],
    otter: [[0.7, -0.55, -0.02, 0.34, 0.28, 0.24, 0, false], [0.4, 0.5, 0, 0.27, 0.23, 0.21, 0.22, true]],
    caiman: [[-0.1, -0.4, 0, 0.26, 0.22, 0.2, 0, false]],
  };
  HM.sights = SIGHTS;
  S.turretSights = function (cls     )               { return (cls && SIGHTS[cls.key]) || null; };

  const PLANS = new WeakMap           ();
  const STATS = new WeakMap          ();
  function statsOf(sim     )      {
    let t = STATS.get(sim);
    if (!t) { t = { strikes: 0, passed: 0, solids: {}, parts: {}, faces: {} }; STATS.set(sim, t); }
    return t;
  }
  HM.statsOf = statsOf;

  function bx(key        , part        , f0        , f1        , r0        , r1        , z0        , z1        , o      )      {
    return { key, part, f0: Math.min(f0, f1), f1: Math.max(f0, f1), r0: Math.min(r0, r1), r1: Math.max(r0, r1), z0: Math.min(z0, z1), z1: Math.max(z0, z1),
      plate: o && o.plate || 'face', band: o && o.band || 'hull', side: o && o.side || 0, turret: !!(o && o.turret), ext: !!(o && o.ext), station: o && o.station || null, seat: o && o.seat != null ? o.seat : -1 };
  }

  /* ---- the plan ---------------------------------------------------------------------------------------------------- */

  function makePlan(sim     , v     , b     )       {
    const cls = b.cls || (sim.vehicleClass ? sim.vehicleClass(v) : {}) || {}, L = b.L, B = b.B, H = b.H, run = b.run || {};
    const CH = S.chassisModel, BD = S.boardingModel;
    const clear = run.clear != null ? run.clear : 0.35, roof = b.roof != null ? b.roof : H;
    const T = run.tracks || null, tracked = !!(T && b.tracks);
    const turreted = !!(CH && CH.turreted && CH.turreted(cls));
    const guns = (cls.guns || []).length > 0;
    const solids        = [], bays        = [], wheelsF           = [], arches             = [];
    let inner = B / 2, runTop = clear, rw = 0;
    if (tracked) {
      /* the runs: each track's band round its road wheels, its sprocket and its idler (chassis.ts RUN) */
      inner = Math.max(0.2, T.half - T.pad / 2);
      const outer = Math.min(B / 2, T.half + T.pad / 2), sp = T.sprocket, id = T.idler;
      runTop = Math.min(roof - 0.2, Math.max(sp[1] + sp[2], id[1] + id[2], 2 * T.rw));
      const fF = Math.min(L / 2, Math.max(sp[0] + sp[2], id[0] + id[2])), fR = Math.max(-L / 2, Math.min(sp[0] - sp[2], id[0] - id[2]));
      for (const sd of [-1, 1]) solids.push(bx('track', 'track', fR, fF, sd * inner, sd * outer, 0, runTop, { plate: 'running', band: 'running', side: sd, ext: true }));
      rw = T.rw;
      for (let i = 0; i < T.n; i++) wheelsF.push(T.len / 2 - i * T.len / Math.max(1, T.n - 1));
      /* the hull: its tub between the runs from the belly, and over the runs to the roof */
      solids.push(bx('hull', 'hull', fR, fF, -inner, inner, clear, runTop, { band: 'hull' }));
      solids.push(bx('hull', 'hull', -L / 2, L / 2, -B / 2, B / 2, runTop, roof, { band: 'hull' }));
    } else {
      /* each wheel where the chassis has its hub, and the body over them, open at each arch */
      for (const W of b.wheels || []) {
        if (!(W.axle >= 0)) continue;
        const sd = W.side || (W.y < 0 ? -1 : 1), bw = W.bw || 0.25;
        solids.push(bx('wheel', 'track', W.x - W.r, W.x + W.r, W.y - bw / 2, Math.max(-B / 2, Math.min(B / 2, W.y + bw / 2)), 0, 2 * W.r, { plate: 'running', band: 'running', side: sd, ext: true }));
        arches.push([W.x, W.r, sd]);
      }
      solids.push(bx('hull', 'hull', -L / 2, L / 2, -B / 2, B / 2, clear, roof, { band: 'hull' }));
      runTop = clear;
    }
    /* the turret round the hull's middle (boarding.js hatchPoint; chassis.ts makeBody's turret roof), its mantlet and gun
       at its front, its sights on its roof (where the Kestrel's are drawn, gl-vehicles.js: EST for the rest) */
    let tw = 0, td = 0, tz = roof, z1 = roof;
    if (turreted) {
      tw = cls.turretW; td = cls.turretD; tz = cls.turretZ ?? Math.max(roof, H * 0.8); z1 = tz + (cls.turretH || 0.4);
      /* (its base on the roof: the Kestrel's turret is given 7 cm over it, a slot no round could pass through) */
      solids.push(bx('turret', 'hull', -tw / 2, tw / 2, -td / 2, td / 2, Math.min(tz, roof), z1, { plate: 'turret', band: 'turret', turret: true }));
      if (guns) {
        const mz = Math.max(tz + 0.1, Math.min(z1 - 0.1, cls.muzzleZ ?? (tz + z1) / 2)), mr = Math.min(0.5, td * 0.2);
        solids.push(bx('mantlet', 'gun', tw / 2 - 0.25, tw / 2 + 0.12, -mr, mr, Math.max(tz, mz - 0.3), Math.min(z1, mz + 0.3), { plate: 'turret', band: 'turret', turret: true, ext: true }));
        solids.push(bx('barrel', 'gun', tw / 2 + 0.12, tw / 2 + (cls.barrel || 2), -0.09, 0.09, mz - 0.09, mz + 0.09, { plate: 'turret', band: 'turret', turret: true, ext: true }));
        /* (Head out 7.277) each housing where it is drawn (SIGHTS), unturned (EST: near square), and its post under it */
        const SG = SIGHTS[cls.key], SO = { plate: 'exposed', band: 'turret', turret: true, ext: true };
        if (SG) for (const [x, y, zb, sw, sd, sh, post] of SG) {
          const z0 = z1 + zb + post;
          solids.push(bx('sight', 'optics', x - sw / 2, x + sw / 2, y - sd / 2, y + sd / 2, z0, z0 + sh, SO));
          if (post > 0) solids.push(bx('sight', 'optics', x - 0.06, x + 0.06, y - 0.06, y + 0.06, z1 + zb, z0, SO));
        }
        else for (const [fx, fy] of [[0.34, -0.31], [-0.06, 0.33]]) solids.push(bx('sight', 'optics', fx * tw - 0.19, fx * tw + 0.19, fy * td - 0.15, fy * td + 0.15, z1, z1 + 0.26, SO));
      }
    }
    /* the stations, under their hatches or on their seats */
    const hatch = BD && BD.hatchAt ? BD.hatchAt : {};
    for (const st of cls.stations || []) {
      const part = STATION_PART[st];
      if (!part) continue;
      if (cls.wheeled) {
        if (st === 'Gunner' && turreted) { bays.push(bx('station', part, -0.32 - MAN.f, -0.32 + MAN.f, -MAN.r, MAN.r, clear, z1, { turret: true, station: st })); continue; }
        const sa = BD && BD.seatAt ? BD.seatAt(cls, st, L, B) : [L * 0.5 - 1.15, (st === 'Commander' ? -1 : 1) * B * 0.22];
        bays.push(bx('station', part, sa[0] - MAN.f, sa[0] + MAN.f, sa[1] - MAN.r, sa[1] + MAN.r, clear, roof - 0.1, { station: st }));
        continue;
      }
      const Hh = (BD && BD.hatchOf ? BD.hatchOf(cls, st) : hatch[st]) || hatch.Commander || { turret: 0, x: 0, y: 0 };
      if (Hh.turret && turreted && guns) {
        const x = Hh.x * tw, y = Hh.y * td;
        bays.push(bx('station', part, x - MAN.f, x + MAN.f, y - MAN.r, y + MAN.r, Math.max(clear, tz - 0.95), z1 - 0.05, { turret: true, station: st }));
      } else {
        const x = Hh.x * L, y = Hh.y * B;
        bays.push(bx('station', part, x - MAN.f - 0.1, x + MAN.f + 0.1, y - MAN.r - 0.05, y + MAN.r + 0.05, clear, roof, { station: st }));
      }
    }
    /* the engine, the gearbox and the final drives */
    const lay = LAY[cls.key] || {};
    const spEnd = tracked ? (T.sprocket[0] > 0 ? 1 : -1) : 1;
    const eng = lay.engine || (tracked ? { end: spEnd, len: 0.25 * L, w: 0.6, side: 0 } : { end: 1, len: Math.min(1.4, 0.22 * L), w: 0.62, side: 0 });
    const gear = lay.gear || (tracked ? { end: spEnd, len: 0.45 } : null);
    const endF = (end        , from        , len        )           => end > 0 ? [L / 2 - from - len, L / 2 - from] : [-L / 2 + from, -L / 2 + from + len];
    const eFrom = gear && gear.end === eng.end ? gear.len + 0.05 : 0.08, ef = endF(eng.end, eFrom, eng.len);
    const er = eng.side ? (eng.side < 0 ? [-B / 2 + 0.12, -0.05] : [0.05, B / 2 - 0.12]) : [-eng.w * B / 2, eng.w * B / 2];
    bays.push(bx('engine', 'engine', ef[0], ef[1], er[0], er[1], clear + 0.05, roof - 0.05));
    if (gear) { const gf = endF(gear.end, 0.05, gear.len), gr = tracked ? inner : 0.38 * B / 2; bays.push(bx('gear', 'transmission', gf[0], gf[1], -gr, gr, clear, clear + 0.7)); }
    else { const gf = endF(eng.end, eFrom + eng.len, 0.45); bays.push(bx('gear', 'transmission', gf[0], gf[1], -0.25, 0.25, clear, clear + 0.45)); }
    /* the fuel */
    for (const kind of lay.fuel || (tracked ? ['sponsons'] : ['underRear'])) {
      if (kind === 'sponsons') for (const sd of [-1, 1]) bays.push(bx('fuel', 'fuel', ef[0], ef[1], sd * (Math.min(inner, B / 2 - 0.3) + 0.05), sd * (B / 2 - 0.05), runTop, roof - 0.05));
      else if (kind === 'rearLeft') bays.push(bx('fuel', 'fuel', -L / 2 + 0.15, -L / 2 + 1.15, -B / 2 + 0.15, -B / 2 + 0.8, clear + 0.05, clear + 1.05));
      else if (kind === 'rear') bays.push(bx('fuel', 'fuel', -L / 2 + 0.15, -L / 2 + 0.85, -0.3 * B, 0.3 * B, clear + 0.05, roof - 0.3));
      else bays.push(bx('fuel', 'fuel', -L / 2 + 0.35, -L / 2 + 1.05, -0.25 * B, 0.25 * B, clear, clear + 0.35));
    }
    /* the rounds: for a gun, where its class stows them; for a ring mount, its cans beside the gunner */
    const armed = guns || (cls.mounts || []).some((m     ) => m.station === 'Gunner');
    if (armed) for (const kind of lay.ammo || (guns && turreted ? (tw > 3.5 ? ['bustle', 'basket'] : ['basket']) : ['ring'])) {
      if (kind === 'bustle' && turreted) bays.push(bx('ammo', 'ammunition', -tw / 2 + 0.05, -tw / 2 + 0.9, -td * 0.38, td * 0.38, tz + 0.08, z1 - 0.08, { turret: true }));
      else if (kind === 'hullLeft') bays.push(bx('ammo', 'ammunition', L / 2 - 2.2, L / 2 - 0.8, -B / 2 + 0.45, -0.25, clear + 0.05, roof - 0.05));
      else if (kind === 'basket' && turreted) bays.push(bx('ammo', 'ammunition', -0.35, 0.35, -0.3, 0.3, clear + 0.05, Math.max(clear + 0.3, tz - 0.95), { turret: true }));
      else if (kind === 'sides') for (const sd of [-1, 1]) bays.push(bx('ammo', 'ammunition', -L / 2 + 1.3, -0.4, sd * (B / 2 - 0.5), sd * (B / 2 - 0.1), runTop, roof - 0.1));
      else if (kind === 'hullSides') for (const sd of [-1, 1]) bays.push(bx('ammo', 'ammunition', -0.8, 0.8, sd * (Math.min(inner, B / 2 - 0.3) + 0.05), sd * (B / 2 - 0.05), runTop, roof - 0.05));
      else if (kind === 'ring') bays.push(bx('ammo', 'ammunition', -0.25, 0.2, 0.4, 0.7, clear + 0.2, clear + 0.55));
    }
    /* the turret's ring and its drive: a band round its base, 0.8 of its lesser side across (EST) */
    if (turreted && guns) {
      const q = Math.min(tw, td) * 0.4, k = 0.12, za = tz - 0.12, zb = tz + 0.1;
      bays.push(bx('ring', 'turretDrive', -q, q, q - k, q, za, zb, { turret: true }), bx('ring', 'turretDrive', -q, q, -q, -q + k, za, zb, { turret: true }),
        bx('ring', 'turretDrive', q - k, q, -q, q, za, zb, { turret: true }), bx('ring', 'turretDrive', -q, -q + k, -q, q, za, zb, { turret: true }));
    }
    /* the passengers' seats (occupants.js: side -1 the left, row from the front): behind the front seats on wheels, on
       the benches down either side of the troop space on tracks (EST) */
    const nSeats = cls.seats || 0;
    if (nSeats > 0) {
      const f0 = cls.wheeled ? (BD && BD.seatAt ? BD.seatAt(cls, 'Driver', L, B)[0] : L * 0.5 - 1.15) - 0.9 : -0.5;
      for (let i = 0; i < nSeats; i++) {
        const sd = i % 2 ? 1 : -1, row = Math.floor(i / 2), f = f0 - (cls.wheeled ? 0.9 : 0.7) * row, r = cls.wheeled ? sd * B * 0.23 : sd * (B / 2 - 0.45);
        bays.push(bx('seat', 'seat:' + i, f - 0.35, f + 0.35, r - 0.3, r + 0.3, clear + 0.05, Math.min(roof, clear + 1.05), { seat: i }));
      }
    }
    let top = 0;
    for (const o of solids) top = Math.max(top, o.z1);
    return { L, B, H, top, tracked, solids, bays, wheelsF, rw, arches, tw, td };
  }
  function planOf(sim     , v     )              {
    const b = v && v._ch;
    if (!b) return null;
    let pl = PLANS.get(b);
    if (pl === undefined || pl.L !== b.L || pl.B !== b.B || pl.H !== b.H) { pl = makePlan(sim, v, b); PLANS.set(b, pl); }
    return pl;
  }
  S.hullPlan = function (sim     , v     )              { return planOf(sim, v); };

  /* ---- the strike ---------------------------------------------------------------------------------------------------- */

  /* The slab test on a box in its own frame for the line p + t d, t from 0 to tmax: the entry (0 when it starts inside)
     and the axis it came in by, into SL; false if it misses. */
  const SL = { t: 0, axis: 0, e: 0, hi: 0 };
  function slab(o     , pf        , pr        , pz        , df        , dr        , dz        , tmax        )          {
    let lo = 0, hi = tmax, ax = -1, e = 0, t1 = 0, t2 = 0, sw = 0;
    if (Math.abs(df) < 1e-12) { if (pf < o.f0 || pf > o.f1) return false; }
    else { t1 = (o.f0 - pf) / df; t2 = (o.f1 - pf) / df; if (t1 > t2) { sw = t1; t1 = t2; t2 = sw; } if (t1 > lo) { lo = t1; ax = 0; e = df > 0 ? -1 : 1; } if (t2 < hi) hi = t2; if (lo > hi) return false; }
    if (Math.abs(dr) < 1e-12) { if (pr < o.r0 || pr > o.r1) return false; }
    else { t1 = (o.r0 - pr) / dr; t2 = (o.r1 - pr) / dr; if (t1 > t2) { sw = t1; t1 = t2; t2 = sw; } if (t1 > lo) { lo = t1; ax = 1; e = dr > 0 ? -1 : 1; } if (t2 < hi) hi = t2; if (lo > hi) return false; }
    if (Math.abs(dz) < 1e-12) { if (pz < o.z0 || pz > o.z1) return false; }
    else { t1 = (o.z0 - pz) / dz; t2 = (o.z1 - pz) / dz; if (t1 > t2) { sw = t1; t1 = t2; t2 = sw; } if (t1 > lo) { lo = t1; ax = 2; e = dz > 0 ? -1 : 1; } if (t2 < hi) hi = t2; if (lo > hi) return false; }
    SL.t = lo; SL.axis = ax; SL.e = e; SL.hi = hi;
    return true;
  }
  const BB      = { x: 0, y: 0, z: 0, w: 0, d: 0, h: 0, yaw: 0, yc: 1, ys: 0 };
  /* The segment a to b against the hull as it stands: the nearest solid it enters, or null. `all`: no broad test (a line
     cast through the plan, below). */
  P.hullHit = function (a     , b     , v     , all          )      {
    const box = this.worldBox ? this.worldBox(v) : v, pl = planOf(this, v);
    if (pl === null) return segmentBox(a, b, box);
    const ang = v.angle || 0, c = DM.cos(ang), s = DM.sin(ang), z0 = box.z || 0;
    if (!all) {
      BB.x = v.x; BB.y = v.y; BB.z = z0; BB.w = pl.L; BB.d = pl.B; BB.h = Math.max(box.h, pl.top - 0); BB.yaw = ang; BB.yc = c; BB.ys = s;
      if (!segmentBox(a, b, BB)) return null;
    }
    const ax = a.x - v.x, ay = a.y - v.y, bxx = b.x - v.x, byy = b.y - v.y;
    const af = ax * c + ay * s, ar = -ax * s + ay * c, az = a.z - z0;
    const df = bxx * c + byy * s - af, dr = -bxx * s + byy * c - ar, dz = b.z - z0 - az;
    const ta = v.turretAngle ?? ang, rel = ta - ang, rc = DM.cos(rel), rs = DM.sin(rel);
    const tf = af * rc + ar * rs, tr = -af * rs + ar * rc, tdf = df * rc + dr * rs, tdr = -df * rs + dr * rc;
    let best             = null, bt = Infinity, bax = -1, be = 0;
    const seg = Math.hypot(df, dr, dz);
    for (const o of pl.solids) {
      const tu = o.turret, ok = tu ? slab(o, tf, tr, az, tdf, tdr, dz, 1) : slab(o, af, ar, az, df, dr, dz, 1);
      if (!ok) continue;
      if (SL.axis < 0) {
        /* It starts on the solid or in it: a fragment of a burst against its face. Going out of it within 2 cm, it is
           leaving that face and does not strike it; going in, it strikes the face it is on, the nearest to where it
           starts. (A box met every fragment of a burst on its face, whichever way it flew.) */
        if (SL.hi * seg < 0.02) continue;
        const pf = tu ? tf : af, pr = tu ? tr : ar, d = [pf - o.f0, o.f1 - pf, pr - o.r0, o.r1 - pr, az - o.z0, o.z1 - az];
        let k = 0; for (let j = 1; j < 6; j++) if (d[j] < d[k]) k = j;
        SL.axis = k >> 1; SL.e = k & 1 ? 1 : -1;
      }
      if (SL.t < bt - 1e-9 || (Math.abs(SL.t - bt) <= 1e-9 && o.ext && best && !best.ext)) { best = o; bt = SL.t; bax = SL.axis; be = SL.e; }
    }
    if (best === null) { if (!all) statsOf(this).passed++; return null; }
    const out      = { t: bt, axis: bax === 0 ? 'x' : bax === 1 ? 'y' : 'z', solid: best, lf: af + df * bt, lr: ar + dr * bt, lz: az + dz * bt };
    if (bax === 2) out.nz = be;
    else {
      /* the face's outward normal in the world: the solid's own axis (the hull's, or the turret's turned by its bearing) */
      const fc = best.turret ? DM.cos(ta) : c, fs = best.turret ? DM.sin(ta) : s;
      if (bax === 0) { out.nx = fc * be; out.ny = fs * be; } else { out.nx = -fs * be; out.ny = fc * be; }
    }
    return out;
  };

  /* ---- what it breaks -------------------------------------------------------------------------------------------- */

  const LOCAL = { f: 0, r: 0, z: 0 };
  /* Where the round's line, from (f, r, z) along (df, dr, dz) in the hull's frame, first enters a bay the vehicle has
     now: the bays in order of entry, into out ({bay, t}), the nearest first. */
  function along(sim     , v     , pl      , f        , r        , z        , df        , dr        , dz        , out       )        {
    out.length = 0;
    const ang = v.angle || 0, rel = (v.turretAngle ?? ang) - ang, rc = DM.cos(rel), rs = DM.sin(rel);
    const tf = f * rc + r * rs, tr = -f * rs + r * rc, tdf = df * rc + dr * rs, tdr = -df * rs + dr * rc;
    const reach = pl.L + pl.B + pl.top;
    for (const o of pl.bays) {
      if (o.station && !(sim.crewIndex && sim.crewIndex(v, o.station) >= 0)) continue;
      if (o.seat >= 0 && !(v.occupants || []).some((q     ) => q.seat === o.seat && !q.dismounted)) continue;
      const ok = o.turret ? slab(o, tf, tr, z, tdf, tdr, dz, reach) : slab(o, f, r, z, df, dr, dz, reach);
      if (ok) out.push({ bay: o, t: SL.t });
    }
    out.sort((p     , q     ) => p.t - q.t);
    return out;
  }
  const ALONG        = [];
  const r2 = (x        )         => Math.round(x * 100) / 100;
  /* The place a round struck and what it breaks there: { hit, location, band, plate, side, top, path, reach }, or null
     when the hull has no plan (not on the chassis), when the switch is off, or when its line meets no solid. */
  P.hullStrike = function (v     , p     , hit     )      {
    if (!HM.on || !v || !v._ch) return null;
    const pl = planOf(this, v);
    if (pl === null) return null;
    let h = hit && hit.solid ? hit : null;
    if (h === null) {
      /* a strike handed in without its solid (a test's, or a caller's own box): the round's line cast through the plan */
      const sp = Math.hypot(p.vx || 0, p.vy || 0, p.vz || 0) || 1, k = (pl.L + pl.B + pl.top) / sp;
      h = this.hullHit({ x: p.x - (p.vx || 0) * k, y: p.y - (p.vy || 0) * k, z: p.z - (p.vz || 0) * k }, { x: p.x + (p.vx || 0) * k, y: p.y + (p.vy || 0) * k, z: p.z + (p.vz || 0) * k }, v, true);
      if (!h || !h.solid) return null;
    }
    const o      = h.solid, st = statsOf(this);
    st.strikes++; st.solids[o.key] = (st.solids[o.key] || 0) + 1;
    const ang = v.angle || 0, c = DM.cos(ang), s = DM.sin(ang), sp = Math.hypot(p.vx || 0, p.vy || 0, p.vz || 0) || 1;
    const df = ((p.vx || 0) * c + (p.vy || 0) * s) / sp, dr = (-(p.vx || 0) * s + (p.vy || 0) * c) / sp, dz = (p.vz || 0) / sp;
    LOCAL.f = h.lf; LOCAL.r = h.lr; LOCAL.z = h.lz;
    const top = h.axis === 'z';
    let location = 'hull', band = o.band, plate = o.plate, side = o.side || (h.lr < 0 ? -1 : 1), path                  = null, reach      = null;
    if (o.ext) {
      location = o.part;
      /* a track's side within a road wheel's disc is the wheel and its arm */
      if (o.key === 'track' && h.axis === 'y' && pl.rw > 0 && h.lz < 2 * pl.rw * 0.92 && pl.wheelsF.some((x) => Math.abs(h.lf - x) < pl.rw * 0.8)) location = 'suspension';
    } else if (o.key === 'hull' && h.axis === 'y' && pl.arches.some((w) => w[2] === side && Math.abs(h.lf - w[0]) < w[1] && h.lz < 2 * w[1] + 0.05)) {
      /* the body's side at a wheel arch: the wheel */
      location = 'track'; band = 'running'; plate = 'running';
    } else {
      const seen = along(this, v, pl, h.lf, h.lr, h.lz, df, dr, dz, ALONG);
      if (seen.length) {
        location = seen[0].bay.part;
        path = seen.slice(0, 3).map((q     ) => q.bay.part);
        const t = seen[0].t;
        reach = { f: r2(h.lf + df * t), r: r2(h.lr + dr * t), z: r2(h.lz + dz * t) };
      }
      if (top) band = 'top';
      plate = o.key === 'turret' ? (top ? 'top' : 'turret') : 'face';
    }
    st.parts[location] = (st.parts[location] || 0) + 1;
    return { hit: h, location, band, plate, side, top, path, reach };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
