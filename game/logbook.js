/* GENERATED from src/logbook.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The logbook (7.95) — a vehicle's card, read from the vehicle the battle has, in that vehicle's own terms.

   The Field Inspector had one card for every vehicle, written for a tank: the armour model's ten systems by their keys
   (tracksLeft, mainGun, turretDrive...) and one drawing of a tank seen from above, so a family saloon on the motorway was
   shown with two tracks, a main gun and a turret drive, and "None · 0 loaded". The battle already knows each vehicle in
   full; this reads it.

     THE SHEET     S.vehicleSheet(sim, o): a plain description of a vehicle (sim.vehicles) or a convoy lorry
                   (sim.transports), no page needed, so a test reads it as the card does. What it is (its class's name
                   and role, civilian or whose); what it is doing now (the chassis's readout: speed along its nose, gear,
                   engine speed; the ground under its wheels; stopped, parked, crashed, burning); how it is built (its
                   box and mass, its running gear as the chassis has it: wheels on their axles, which steer and which
                   are driven, or tracks with their road wheels and sprocket; its engine and gearbox; its plate); who is
                   aboard (its crew at their stations, men riding it, passengers in its seats); its arms if it has any;
                   its parts by what it has (a car's left wheels where a tank has its left track; no main gun, turret
                   drive, sights or magazine where there is none); and its hits, each where it struck in the hull's own
                   frame (armor.js vehicleLocal, kept on the record since this edition).
     THE PLAN      the hull from above to its own scale: its box, each wheel or road wheel where the chassis has it
                   (shaded by the weight on it now against its share at rest, so a car braking hard shows its nose
                   down on its front tyres), its tracks, its turret and gun as they bear, its hits where they struck.
     TOP SPEED     on the flat, the lesser of where the power its engine puts on the ground meets the air's drag and the
                   rolling loss, P eta = 1/2 rho CdA v^3 + Crr m g v, and the engine's governed speed in top gear,
                   v = w_max r / (i_top i_final). Its own figures: the chassis's (chassis.ts RUN, ENG, the class's own
                   running and engine), the engine's share left after damage (b.pow), the battle's air (1.2 kg/m^3).

   Reads only: nothing here writes to a vehicle, a man or the battle. S.logbookModel.on false: the old card. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation;
  const LB      = S.logbookModel = { on: true, rho: 1.2, g: 9.81 };

  const RPM = Math.PI / 30;
  const r1 = (x        )         => Math.round(x * 10) / 10;
  const r2 = (x        )         => Math.round(x * 100) / 100;
  const n0 = (x        )         => Math.round(x).toLocaleString('en-GB');
  const clamp = (v        , a        , b        )         => Math.max(a, Math.min(b, v));
  const ORD = (g        )         => g === 'R' ? 'reverse' : g === 'N' ? 'neutral' : g === '1' ? '1st' : g === '2' ? '2nd' : g === '3' ? '3rd' : g + 'th';

  /* ---- what it has --------------------------------------------------------------------------------------------- */

  function bodyOf(sim     , o     )      { return o && o._ch ? o._ch : null; }
  function classOf(sim     , o     )      {
    if (o.transport) return sim.truckClass ? sim.truckClass(o) : { name: 'Lorry', w: o.w || 5.5, d: o.d || 2.5, h: o.h || 2.6 };
    return (sim.vehicleClass && sim.vehicleClass(o)) || {};
  }
  function hasGun(cls     )          { return !!(cls.guns && cls.guns.length); }
  function hasTurret(cls     )          { return hasGun(cls) && !cls.noTurret && (cls.turretW || 0) > 0.3; }
  function mountsOf(o     , cls     )        { return (o.mounts && o.mounts.length ? o.mounts : cls.mounts) || []; }

  /* The parts the battle keeps a state of, in this vehicle's words. A vehicle of the armour model (armor.js SYSTEMS)
     keeps all ten whatever it is; only those it has are shown, each named as it is on this vehicle. A convoy lorry
     (trucks.js) keeps its own: engine, radiator, steering, fuel, load and each tyre. */
  function partsOf(sim     , o     , cls     , tracked         )        {
    const out        = [];
    const add = (key        , label        , v     ) => { if (typeof v === 'number') out.push({ key, label, v: r2(clamp(v, 0, 1)) }); };
    if (o.transport) {
      const s = o.systems || {};
      add('engine', 'Engine', s.engine); add('radiator', 'Radiator', s.radiator); add('steering', 'Steering', s.steering);
      add('fuel', 'Fuel tank', s.fuel); add('cargo', 'Load', s.cargo);
      const ty = o.tyres || [];
      if (ty.length) add('tyres', 'Tyres (' + ty.filter((t        ) => t > 0.2).length + ' of ' + ty.length + ' up)', ty.reduce((a        , b        ) => a + b, 0) / ty.length);
      add('body', 'Body', o.maxHp ? o.hp / o.maxHp : null);
      return out;
    }
    const s = o.systems || {}, armed = hasGun(cls) || mountsOf(o, cls).length > 0;
    add('tracksLeft', tracked ? 'Left track' : 'Left wheels', s.tracksLeft);
    add('tracksRight', tracked ? 'Right track' : 'Right wheels', s.tracksRight);
    add('suspension', 'Suspension', s.suspension);
    add('engine', 'Engine', s.engine);
    add('transmission', tracked ? 'Final drives' : 'Gearbox and axles', s.transmission);
    if (hasGun(cls)) add('mainGun', 'Main gun', s.mainGun);
    if (hasTurret(cls)) add('turretDrive', 'Turret drive', s.turretDrive);
    if (armed) add('optics', 'Sights', s.optics);
    if (armed) add('ammunition', 'Ammunition stowage', s.ammunition);
    add('fuel', 'Fuel tank', s.fuel);
    add('structure', cls.civilCar ? 'Body' : 'Hull', o.structure);
    return out;
  }

  /* ---- how it is built ------------------------------------------------------------------------------------------ */

  /* Its running gear as the chassis built it: each wheel's hub (x forward, y right, m), its radius and tyre's width, whether
     it steers and whether it is driven; for a tracked hull each track's line and its road wheels. Without a body (the
     chassis off, a rail car), from the class's box: two axles a third of its length either side. */
  function runningOf(sim     , o     , cls     , b     )      {
    const L = cls.w || o.w || 5, B = cls.d || o.d || 2.2;
    if (b && b.wheels && b.wheels.length) {
      const E = b.eng, driven = new Set(E ? E.driven : []);
      if (b.tracks) {
        /* (chassis.ts tracksOf: each track's road wheels first, then its sprocket and its idler) */
        const run = b.run && b.run.tracks, sp = run && run.sprocket ? run.sprocket[0] : null, n = run ? run.n : 0;
        const tracks = b.tracks.map((T     , i        ) => ({
          side: i ? 'right' : 'left', part: i ? 'tracksRight' : 'tracksLeft', y: r2(i ? T.half : -T.half), front: r2(T.front), rear: r2(T.rear),
          pad: r2(b.wheels[T.idx[0]].bw || 0.5), ok: T.ok !== false,
          wheels: (n ? T.idx.slice(0, n) : T.idx).map((k        ) => wheelOf(b.wheels[k], false)),
        }));
        return { kind: 'tracks', L: r2(b.L || L), B: r2(b.B || B), tracks, roadWheels: run ? run.n : null, sprocket: sp == null ? null : sp > 0 ? 'front' : 'rear', wheels: [] };
      }
      const wheels = b.wheels.filter((W     ) => W.axle >= 0).map((W     ) => wheelOf(W, driven.has(b.wheels.indexOf(W))));
      return { kind: 'wheels', L: r2(b.L || L), B: r2(b.B || B), wheels, axles: new Set(wheels.map((w     ) => w.axle)).size, tracks: [] };
    }
    if (o.transport) {
      const ax = cls.axles || [0.33, -0.33], half = B * 0.4, wheels        = [];
      ax.forEach((f        , i        ) => { for (const sd of [-1, 1]) wheels.push({ x: r2(f * L), y: r2(sd * half), r: 0.5, w: 0.3, steer: i === 0, driven: i > 0, axle: i, side: sd, load: null, on: true, ground: null }); });
      return { kind: 'wheels', L, B, wheels, axles: ax.length, tracks: [] };
    }
    if (!cls.wheeled) {
      const half = B / 2 - 0.3, len = L * 0.9;
      const tr = (sd        ) => ({ side: sd < 0 ? 'left' : 'right', part: sd < 0 ? 'tracksLeft' : 'tracksRight', y: r2(sd * half), front: r2(len / 2), rear: r2(-len / 2), pad: 0.5, ok: true, wheels: [] });
      return { kind: 'tracks', L, B, tracks: [tr(-1), tr(1)], roadWheels: null, sprocket: null, wheels: [] };
    }
    const wheels        = [];
    [0.33, -0.33].forEach((f, i) => { for (const sd of [-1, 1]) wheels.push({ x: r2(f * L), y: r2(sd * B * 0.4), r: 0.4, w: 0.3, steer: i === 0, driven: true, axle: i, side: sd, load: null, on: true, ground: null }); });
    return { kind: 'wheels', L, B, wheels, axles: 2, tracks: [] };
  }
  function wheelOf(W     , driven         )      {
    return { x: r2(W.x), y: r2(W.y), r: r2(W.r), w: r2(W.bw || 0.25), steer: (W.steer || 0) > 0, turn: r2(W.d || 0), driven, axle: W.axle, side: W.side || (W.y < 0 ? -1 : 1),
      load: W.N0 > 0 ? r2(W.N / W.N0) : null, on: !!W.on, ground: W.on && W.g ? W.g.name : null };
  }

  /* Its engine and gearbox, and the speed it can make on the flat. */
  function engineOf(sim     , o     , b     )      {
    const E = b && b.eng, P = E && E.P;
    if (!P) return null;
    const m = b.m, run = b.run || {}, tracked = !!b.tracks;
    const rr = tracked ? (run.tracks && run.tracks.rr) || 0.035 : (run.tyre && run.tyre.rr) || 0.012;
    const r = tracked ? b.tracks[0].r : (b.wheels[0] && b.wheels[0].r) || 0.4;
    const pow = clamp(b.pow == null ? 1 : b.pow, 0, 1), Pw = P.P * (P.eff || 0.85) * pow, CdA = b.CdA || 1, k = 0.5 * LB.rho * CdA, f = rr * m * LB.g;
    /* where the power on the ground meets drag and rolling: k v^3 + f v = Pw, by Newton's method from above */
    let v = Math.cbrt(Pw / k) + 1;
    for (let i = 0; i < 30; i++) { const F = k * v * v * v + f * v - Pw, d = 3 * k * v * v + f; v -= F / d; }
    const gTop = P.gears[P.gears.length - 1], vGov = P.max * RPM * r / (gTop * P.final);
    const byPower = Pw > 0 ? v : 0, top = Math.min(byPower, vGov);
    const drive = P.drive || null;
    return {
      kW: Math.round(P.P / 1000), Nm: Math.round(P.T), rpmMax: P.max, idle: P.idle, gears: P.gears.length,
      box: P.box === 'manual' ? 'manual' : P.tr > 1 ? 'automatic' : 'manual', kWt: r1(P.P / 1000 / (m / 1000)),
      steer: tracked ? (P.steer === 'diff' ? 'controlled differential' : 'steering unit') : null,
      drive, pow: r2(pow),
      top: { kmh: Math.round(top * 3.6), by: byPower <= vGov ? 'drag' : 'governor', powerKmh: Math.round(byPower * 3.6), govKmh: Math.round(vGov * 3.6),
        Pw: Math.round(Pw / 1000), CdA: r2(CdA), rr, m: Math.round(m), r: r2(r), gTop, final: P.final },
    };
  }

  /* ---- who is aboard -------------------------------------------------------------------------------------------- */

  const CONDITION = (c     )         => c.dismounted ? 'Got out' : c.condition === 'Dead' ? 'Killed' : c.condition || 'Able';
  function aboardOf(sim     , o     , cls     )      {
    const rows        = [], ids = new Set     ();
    for (const c of o.crew || []) {
      if (c.passenger) continue;
      rows.push({ seat: c.station || 'Crew', name: c.name || '', state: CONDITION(c), unit: c.unitId ?? null, civilian: !!c.civilian });
      if (c.unitId != null) ids.add(c.unitId);
    }
    for (const u of sim.units || []) {
      if (u.mounted !== o.id || ids.has(u.id) || u.editorRemoved) continue;
      const p = u.person || (sim.ensurePerson ? sim.ensurePerson(u) : null);
      rows.push({ seat: 'Riding', name: (p && p.name) || u.squad || 'A man', state: u.dead ? 'Killed' : u.incapacitated ? 'Wounded' : 'Able', unit: u.id, civilian: !!u.civilian });
      ids.add(u.id);
    }
    for (const c of o.occupants || []) {
      if (c.dismounted) continue;
      rows.push({ seat: c.station || 'Seat', name: c.name || '', state: CONDITION(c), unit: c.unitId ?? null, civilian: !!c.civilian });
    }
    if (o.transport) {
      if (o.driver) rows.unshift({ seat: 'Driver', name: '', state: o.driver.able === false ? 'Down' : 'Able', unit: null, civilian: false });
      const n = (o.roles || []).length;
      if (n) rows.push({ seat: 'In the back', name: n + ' aboard', state: '', unit: null, civilian: false });
    }
    const seats = (cls.stations ? cls.stations.length : 0) + (cls.seats || 0);
    return { rows, seats, taken: rows.filter((r) => r.state !== 'Got out' && r.seat !== 'In the back').length };
  }

  /* ---- what it is doing ------------------------------------------------------------------------------------------- */

  function doingOf(sim     , o     , b     , status        , aboard     )      {
    const D = o.chd, kmh = D ? D.kmh : (o.speedSigned || 0) * 3.6;
    const live      = { kmh: r1(kmh), gear: D ? D.gear : null, rpm: D ? Math.round(D.rpm) : null, throttle: D ? r2(D.throttle || 0) : null,
      brake: b ? r2(b.bp || 0) : null, engine: b && b.eng ? !!b.eng.on : null, ground: []             };
    if (b && b.wheels) { const g = new Set        (); for (const W of b.wheels) if (W.on && W.g && W.g.name) g.add(W.g.name); live.ground = [...g]; }
    const driver = aboard.rows.find((r     ) => r.seat === 'Driver');
    let line = '';
    if (/DESTROYED|KNOCKED OUT|BURNING|RUNAWAY|ROLLING/.test(status)) line = status.charAt(0) + status.slice(1).toLowerCase();
    else if (o.crashed || (o.traffic && o.traffic.crashed)) line = 'Crashed, its hazards on';
    else if (Math.abs(kmh) >= 1) line = (kmh < 0 ? 'Reversing at ' : 'Moving at ') + Math.round(Math.abs(kmh)) + ' km/h' + (live.gear ? ' in ' + ORD(live.gear) : '');
    else if (live.engine) line = 'Stopped, its engine running';
    else line = o.parked || !driver ? 'Parked' : 'Stopped, its engine off';
    if (driver && driver.name && !/DESTROYED|KNOCKED/.test(status)) line += (Math.abs(kmh) >= 1 ? ', ' : ' · ') + (driver.state === 'Able' ? (driver.civilian ? 'a civilian at the wheel' : driver.name + ' driving') : 'its driver ' + driver.state.toLowerCase());
    return { line, live };
  }

  /* ---- its hits ------------------------------------------------------------------------------------------------- */

  function hitsOf(sim     , o     , L        , B        )        {
    const list = o.transport ? (o.impactHistory || []) : (o.hits || []);
    return list.map((h     ) => {
      let at = h.at || null, placed = 'struck';
      if (!at) {
        /* a record from before this edition: by its face */
        placed = 'face';
        const sd = h.lateralSign || 0;
        at = h.face === 'front' ? { f: L / 2, r: 0, z: 1 } : h.face === 'rear' ? { f: -L / 2, r: 0, z: 1 } : h.face === 'side' ? { f: 0, r: sd * B / 2, z: 1 } : { f: 0, r: 0, z: 2 };
      }
      const what = h.label || h.region || h.location || 'surface';
      /* A record from 7.95, when a round met a vehicle's box square to the map: on a hull at an angle it may have met that
         box in the air beside the hull. Drawn on the hull's outline where it is nearest, and said so. A near burst is
         drawn where it burst. (As it stands 7.97: a hull's box turns with it, and every strike is on the hull.) */
      const outside = h.kind !== 'blast' && (Math.abs(at.f) > L / 2 + 0.05 || Math.abs(at.r) > B / 2 + 0.05);
      const shown = h.kind === 'blast' ? at : { f: clamp(at.f, -L / 2, L / 2), r: clamp(at.r, -B / 2, B / 2), z: at.z };
      return { time: r1(h.time || 0), kind: h.kind || 'round', face: h.face || null, band: h.band || null, what, outcome: h.outcome || (h.effects && h.effects.length ? 'damage' : 'hit'),
        effects: h.effects || [], energy: Math.round(h.energy || 0), plate: h.plate ? Math.round(h.plate * 1000) : null, effective: h.effective ? Math.round(h.effective * 1000) : null,
        pen: h.penetration ? Math.round(h.penetration * 1000) : null, angle: h.cos != null ? Math.round(Math.acos(clamp(h.cos, 0, 1)) * 180 / Math.PI) : null, at: { f: r2(at.f), r: r2(at.r), z: r2(at.z) },
        shown: { f: r2(shown.f), r: r2(shown.r) }, outside, placed,
        /* (As it stands 7.97) what it met first and where on its line it reached the part it broke (hull-plan.ts) */
        struck: h.struck || null, location: h.location || null, path: h.path ? h.path.map(labelOf) : null, reach: h.reach ? { f: r2(h.reach.f), r: r2(h.reach.r) } : null };
    });
  }

  /* ---- what lies inside (As it stands 7.97) -------------------------------------------------------------------- */

  const labelOf = (k        )         => { const L = S.armorModel && S.armorModel.locations && S.armorModel.locations[k]; return L ? L.label : k; };
  /* Each bay of the hull's plan (hull-plan.ts), in plan: its place in the hull's frame (or the turret's, turned with it),
     what it is and what of the vehicle it is (a crewman's post, the engine and drive, the fuel, the rounds). */
  function baysOf(sim     , o     )        {
    const pl = S.hullPlan && o.vehicle ? S.hullPlan(sim, o) : null;
    if (!pl) return [];
    const kind = (p        )         => /^(driver|commander|gunner|loader|seat:)/.test(p) ? 'crew' : p === 'fuel' ? 'fuel' : p === 'ammunition' ? 'ammo' : p === 'turretDrive' ? 'ring' : 'works';
    return pl.bays.map((b     ) => ({ part: b.part, label: labelOf(b.part), kind: kind(b.part), turret: b.turret, f0: r2(b.f0), f1: r2(b.f1), r0: r2(b.r0), r1: r2(b.r1) }));
  }

  /* ---- the sheet ----------------------------------------------------------------------------------------------- */

  S.vehicleSheet = function (sim     , o     )      {
    if (!sim || !o || !(o.vehicle || o.transport)) return null;
    const cls = classOf(sim, o), b = bodyOf(sim, o);
    if (o.vehicle && sim.ensureVehicle) sim.ensureVehicle(o);
    if (o.transport && sim.ensureTruck) sim.ensureTruck(o);
    const run = runningOf(sim, o, cls, b), tracked = run.kind === 'tracks';
    /* a convoy lorry keeps each tyre (trucks.js truckTyre: two to an axle, the right one second) */
    if (o.transport && o.tyres) for (const w of run.wheels) { const t = o.tyres[w.axle * 2 + (w.side > 0 ? 1 : 0)]; if (typeof t === 'number') w.tyre = r2(t); }
    const status = o.transport ? (o.hp <= 0 ? 'DESTROYED' : o.fire > 0 ? 'BURNING' : String(o.state || 'OPERATIONAL').toUpperCase()) : sim.vehicleStatus ? sim.vehicleStatus(o) : 'OPERATIONAL';
    const aboard = aboardOf(sim, o, cls);
    const civilian = !!(o.civilian || cls.civilCar);
    const armor = o.armor || cls.armor || null;
    const plate = armor && !o.transport ? { front: r1(armor.front * 1000), side: r1(armor.side * 1000), rear: r1(armor.rear * 1000), top: r1(armor.top * 1000) } : null;
    const arms        = [];
    if (hasGun(cls) && sim.weaponSpec) {
      const w = sim.weaponSpec(o);
      arms.push({ what: (w && w.name) || cls.guns[0], where: hasTurret(cls) ? 'turret' : 'hull', rounds: o.rounds || 0, stowed: sim.vehicleAmmo ? Math.max(0, sim.vehicleAmmo(o) - (o.rounds || 0)) : null });
    }
    for (const m of mountsOf(o, cls)) arms.push({ what: m.label || m.gun, where: m.kind || 'mount', rounds: m.rounds ?? null, stowed: null, station: m.station || null });
    const eng = engineOf(sim, o, b);
    const mass = b ? b.m / 1000 : (cls.mass || null);
    let driveWords                = null;
    if (!tracked && run.wheels.length) {
      const n = run.wheels.length, d = run.wheels.filter((w     ) => w.driven).length, st = new Set(run.wheels.filter((w     ) => w.steer).map((w     ) => w.axle)).size;
      const front = run.wheels.filter((w     ) => w.driven).every((w     ) => w.x > 0), rear = run.wheels.filter((w     ) => w.driven).every((w     ) => w.x < 0);
      driveWords = n + ' × ' + (d || n) + (d && d < n ? (front ? ', front-wheel drive' : rear ? ', rear-wheel drive' : '') : ', all wheels driven') + (st > 1 ? ', ' + st + ' axles steering' : '');
    }
    const turret = hasTurret(cls) ? { w: r2(cls.turretW), d: r2(cls.turretD), bearing: r2(((o.turretAngle ?? o.angle ?? 0) - (o.angle || 0))), barrel: r2(cls.barrel || 0) } : null;
    const L = run.L, B = run.B;
    return {
      id: o.id, kind: o.transport ? 'lorry' : tracked ? 'tracked' : 'wheeled', name: cls.name || (o.transport ? 'Lorry' : 'A vehicle'), role: cls.role || (o.transport ? 'A convoy lorry' : ''),
      team: o.team, civilian, status, doing: doingOf(sim, o, b, status, aboard),
      size: { L: r2(L), B: r2(B), H: r2(cls.h || o.h || 2), t: mass == null ? null : r1(mass) },
      running: run, drive: driveWords, engine: eng, plate, arms, aboard,
      parts: partsOf(sim, o, cls, tracked), turret, hits: hitsOf(sim, o, L, B), bays: baysOf(sim, o),
      fuel: o.transport && o.fuelLoad != null ? Math.round(o.fuelLoad) : null,
    };
  };

  /* ---- the card ------------------------------------------------------------------------------------------------- */

  const esc = (s     )         => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }       )[c]);
  const tone = (v        )         => v >= 0.8 ? 'ok' : v >= 0.4 ? 'worn' : v > 0 ? 'bad' : 'gone';

  /* The plan: the hull to its own scale, its nose up. A point (f forward, r right) of the hull is at
     (cx + r s, cy - f s) on the drawing, s pixels a metre, fitted to the box with room round it for a near burst. */
  function planSVG(sh     , sel        )         {
    const W = 300, H = 210, run = sh.running, L = run.L, B = run.B;
    const s = Math.min((H - 30) / (L + 1.2), (W * 0.62) / (B + 1.2)), cx = W * 0.36, cy = H / 2;
    const X = (r        ) => r2(cx + r * s), Y = (f        ) => r2(cy - f * s);
    const parts      = {}; for (const p of sh.parts) parts[p.key] = p.v;
    /* (the hull, its gear and its hits drawn inside the plan's own part of the box, clear of the key) */
    const out           = [`<clipPath id="lb-clip"><rect x="0" y="0" width="${r2(W * 0.72)}" height="${H}"/></clipPath><g clip-path="url(#lb-clip)">`];
    out.push(`<rect class="lb-hull" x="${X(-B / 2)}" y="${Y(L / 2)}" width="${r2(B * s)}" height="${r2(L * s)}" rx="${r2(Math.min(B, L) * s * 0.12)}"/>`);
    /* the nose */
    out.push(`<path class="lb-nose" d="M${X(-0.18)} ${Y(L / 2) + 7} L${X(0)} ${Y(L / 2) + 2} L${X(0.18)} ${Y(L / 2) + 7}"/>`);
    for (const T of run.tracks) {
      const v = parts[T.part] ?? 1, x0 = X(T.y - T.pad / 2);
      out.push(`<rect class="lb-track lb-${tone(v)}${T.ok ? '' : ' lb-broken'}" x="${x0}" y="${Y(T.front)}" width="${r2(T.pad * s)}" height="${r2((T.front - T.rear) * s)}" rx="${r2(T.pad * s * 0.4)}"><title>${esc((T.side === 'left' ? 'Left' : 'Right') + ' track ' + Math.round(v * 100) + '%')}</title></rect>`);
      for (const w of T.wheels) out.push(`<circle class="lb-road" cx="${X(T.y)}" cy="${Y(w.x)}" r="${r2(Math.max(1.5, w.r * s * 0.55))}" style="opacity:${w.load == null ? 0.6 : r2(clamp(0.25 + 0.5 * w.load, 0.25, 1))}"/>`);
    }
    for (const w of run.wheels) {
      /* (a steer to the right is + in the body's axes, and clockwise on a plan with its nose up) */
      const v = w.tyre ?? parts[w.side < 0 ? 'tracksLeft' : 'tracksRight'] ?? 1;
      const ww = Math.max(3, w.w * s), wl = Math.max(5, 2 * w.r * s), a = (w.turn || 0) * 180 / Math.PI;
      const load = w.load == null ? 1 : clamp(w.load, 0, 2);
      out.push(`<g transform="translate(${X(w.y)} ${Y(w.x)}) rotate(${r2(a)})"><rect class="lb-wheel lb-${tone(v)}${w.on ? '' : ' lb-off'}" x="${r2(-ww / 2)}" y="${r2(-wl / 2)}" width="${r2(ww)}" height="${r2(wl)}" rx="1.5" style="fill-opacity:${r2(0.2 + 0.4 * load)}"><title>${esc((w.side < 0 ? 'Left' : 'Right') + (w.x > 0 ? ' front' : ' rear') + ' wheel' + (w.steer ? ', steers' : '') + (w.driven ? ', driven' : '') + (w.load != null ? ' · ' + Math.round(w.load * 100) + '% of its weight at rest' : '') + (w.ground ? ' · on ' + w.ground : w.on ? '' : ' · off the ground'))}</title></rect>${w.driven ? `<line class="lb-drive" x1="0" y1="${r2(-wl / 2 + 1.5)}" x2="0" y2="${r2(wl / 2 - 1.5)}"/>` : ''}</g>`);
    }
    /* (As it stands 7.97) what lies inside the hull, faint; the bay the chosen hit's line reached, bright */
    const hs = sel != null && sel >= 0 ? sh.hits[sel] : null;
    const bayRect = (b     , xf                       , yf                       )         => {
      const on = hs && hs.location === b.part;
      return `<rect class="lb-bay lb-${b.kind}${on ? ' lb-reached' : ''}" x="${r2(xf(b.r0))}" y="${r2(yf(b.f1))}" width="${r2((b.r1 - b.r0) * s)}" height="${r2((b.f1 - b.f0) * s)}"><title>${esc(b.label)}</title></rect>`;
    };
    for (const b of sh.bays || []) if (!b.turret) out.push(bayRect(b, X, Y));
    if (sh.turret) {
      const t = sh.turret, a = -t.bearing * 180 / Math.PI, tw = t.d * s, tl = t.w * s;
      const inT = (sh.bays || []).filter((b     ) => b.turret).map((b     ) => bayRect(b, (r        ) => r * s, (fv        ) => -fv * s)).join('');
      out.push(`<g transform="translate(${X(0)} ${Y(0)}) rotate(${r2(-a)})"><rect class="lb-turret lb-${tone(parts.turretDrive ?? 1)}" x="${r2(-tw / 2)}" y="${r2(-tl / 2)}" width="${r2(tw)}" height="${r2(tl)}" rx="${r2(tw * 0.3)}"/>${inT}<line class="lb-barrel lb-${tone(parts.mainGun ?? 1)}" x1="0" y1="${r2(-tl * 0.35)}" x2="0" y2="${r2(-tl * 0.35 - Math.max(6, t.barrel * s))}"/></g>`);
    }
    /* the chosen hit's line inside, from where it struck to where it reached the part it broke */
    if (hs && hs.reach) out.push(`<line class="lb-path" x1="${X(hs.shown.r)}" y1="${Y(hs.shown.f)}" x2="${X(hs.reach.r)}" y2="${Y(hs.reach.f)}"/><circle class="lb-reach" cx="${X(hs.reach.r)}" cy="${Y(hs.reach.f)}" r="2.2"/>`);
    sh.hits.forEach((h     , i        ) => {
      const x = clamp(X(h.shown.r), 4, W * 0.72 - 4), y = clamp(Y(h.shown.f), 4, H - 4), on = i === sel;
      out.push(`<circle class="lb-hit${on ? ' lb-sel' : ''}${h.placed === 'face' ? ' lb-face' : ''}" cx="${r2(x)}" cy="${r2(y)}" r="${on ? 5 : 2.6}" data-hit="${i}"><title>${esc(h.time + ' s · ' + h.what + ' · ' + h.outcome)}</title></circle>`);
    });
    out.push('</g>');
    /* the scale and the key */
    const bar = Math.max(1, Math.round(L / 3)), kx = W * 0.735;
    out.push(`<line class="lb-scale" x1="${kx}" y1="${H - 14}" x2="${r2(kx + bar * s)}" y2="${H - 14}"/><text class="lb-k" x="${kx}" y="${H - 18}">${bar} m</text>`);
    out.push(`<text class="lb-k" x="${kx}" y="16">FRONT ↑</text>`);
    out.push(`<text class="lb-k" x="${kx}" y="34">brighter wheel:</text>`);
    out.push(`<text class="lb-k" x="${kx}" y="46">more weight on it</text>`);
    out.push(`<text class="lb-k" x="${kx}" y="62">— driven</text>`);
    out.push(`<circle class="lb-hit" cx="${kx + 3}" cy="76" r="2.6"/><text class="lb-k" x="${kx + 10}" y="79">hit, where</text><text class="lb-k" x="${kx + 10}" y="90">it struck</text>`);
    if ((sh.bays || []).length) {
      /* what lies inside */
      const keys = [['crew', 'crew'], ['works', 'engine, drive'], ['fuel', 'fuel'], ['ammo', 'rounds']];
      keys.forEach(([c, w], j) => out.push(`<rect class="lb-bay lb-${c}" x="${kx}" y="${104 + j * 13}" width="7" height="7"/><text class="lb-k" x="${kx + 10}" y="${111 + j * 13}">${w}</text>`));
      out.push(`<line class="lb-path" x1="${kx}" y1="${160}" x2="${kx + 8}" y2="${160}"/><text class="lb-k" x="${kx + 10}" y="163">its line in</text>`);
    }
    return `<svg class="lb-plan" viewBox="0 0 ${W} ${H}" role="img" aria-label="Plan of the ${esc(sh.name)} from above, to scale, with its wheels and hits">${out.join('')}</svg>`;
  }

  S.logbookHTML = function (sh     , opt      )         {
    if (!sh) return '';
    const o = opt || {}, sel = o.sel ?? sh.hits.length - 1;
    const side = sh.civilian ? 'Civilian' : (o.side || (sh.team === 0 ? 'Blue' : sh.team === 1 ? 'Red' : 'Neutral'));
    const st = sh.status, stWords = st === 'OPERATIONAL' ? (sh.civilian ? 'Sound' : 'Operational') : st.charAt(0) + st.slice(1).toLowerCase();
    const stTone = /DESTROYED|KNOCKED|BURNING/.test(st) ? 'bad' : /KILL|DEGRADED|INCAPACITATED|RUNAWAY|ROLLING/.test(st) ? 'worn' : 'ok';
    const h           = [];
    h.push(`<div class="lb"><div class="lb-head"><b>${esc(sh.name)}</b><span class="lb-chip">${esc(side)}</span><span class="lb-chip lb-${stTone}">${esc(stWords)}</span></div>`);
    h.push(`<div class="lb-role">${esc(sh.role)}</div>`);
    /* now */
    const lv = sh.doing.live;
    h.push(`<div class="lb-now">${esc(sh.doing.line)}</div>`);
    if (sh.engine && lv.rpm != null) {
      const f = clamp(lv.rpm / sh.engine.rpmMax, 0, 1);
      h.push(`<div class="lb-gauge" title="Engine speed against its governed ${n0(sh.engine.rpmMax)} rpm"><span>${n0(lv.rpm)} rpm of ${n0(sh.engine.rpmMax)} · throttle ${Math.round((lv.throttle || 0) * 100)}%${lv.brake > 0.02 ? ' · brakes ' + Math.round(lv.brake * 100) + '%' : ''}</span><b><i style="width:${Math.round(f * 100)}%"></i></b></div>`);
    }
    if (lv.ground && lv.ground.length) h.push(`<div class="lb-sub">On ${esc(lv.ground.join(', '))}</div>`);
    h.push(planSVG(sh, sel));
    /* how it is built */
    const sz = sh.size, eng = sh.engine, run = sh.running;
    h.push('<div class="lb-sec">Built</div><dl class="lb-dl">');
    h.push(`<dt>Size</dt><dd>${sz.L} × ${sz.B} × ${sz.H} m${sz.t != null ? ' · ' + sz.t + ' t' : ''}</dd>`);
    if (run.kind === 'tracks') h.push(`<dt>Runs on</dt><dd>Tracks${run.roadWheels ? ', ' + run.roadWheels + ' road wheels a side' : ''}${run.sprocket ? ', driven from the ' + run.sprocket : ''}${eng && eng.steer ? ', ' + eng.steer : ''}</dd>`);
    else if (run.wheels.length) h.push(`<dt>Runs on</dt><dd>${run.wheels.length} wheels on ${run.axles} axles${sh.drive ? ' (' + esc(sh.drive) + ')' : ''}</dd>`);
    if (eng) {
      h.push(`<dt>Engine</dt><dd>${eng.kW} kW, ${n0(eng.Nm)} N·m · ${eng.gears}-speed ${eng.box} · ${eng.kWt} kW/t${eng.pow < 1 ? ' · ' + Math.round(eng.pow * 100) + '% left' : ''}</dd>`);
      h.push(`<dt>Top speed</dt><dd title="On the flat: the lesser of where ${eng.top.Pw} kW at the ground meets drag (${eng.top.CdA} m² of it) and rolling loss, ${eng.top.powerKmh} km/h, and the engine's ${n0(eng.rpmMax)} rpm in top gear, ${eng.top.govKmh} km/h">about ${eng.top.kmh} km/h, ${eng.top.by === 'drag' ? 'where its power meets the drag' : 'governed'}</dd>`);
    }
    if (sh.plate) h.push(`<dt>Plate</dt><dd>${sh.plate.front} mm front, ${sh.plate.side} sides, ${sh.plate.rear} rear, ${sh.plate.top} roof <span class="lb-q">steel equivalent</span></dd>`);
    if (sh.fuel != null) h.push(`<dt>Fuel</dt><dd>${sh.fuel} litres</dd>`);
    h.push('</dl>');
    /* aboard */
    const ab = sh.aboard;
    h.push(`<div class="lb-sec">Aboard${ab.seats ? ' · ' + ab.taken + ' of ' + ab.seats : ''}</div>`);
    if (!ab.rows.length) h.push('<div class="lb-sub">Nobody aboard.</div>');
    for (const r of ab.rows) {
      const btn = r.unit != null && o.inspect ? o.inspect(r.unit) : '';
      h.push(`<div class="lb-row"><span class="lb-seat">${esc(r.seat)}</span><span class="lb-name">${esc(r.name || '—')}</span><span class="lb-st lb-${r.state === 'Able' ? 'ok' : r.state === 'Killed' || r.state === 'Down' ? 'bad' : 'worn'}">${esc(r.state)}</span>${btn}</div>`);
    }
    /* arms */
    if (sh.arms.length) {
      h.push('<div class="lb-sec">Arms</div>');
      for (const a of sh.arms) h.push(`<div class="lb-row"><span class="lb-name">${esc(a.what)}</span><span class="lb-sub">${esc(a.where)}${a.rounds != null ? ' · ' + a.rounds + ' loaded' : ''}${a.stowed != null ? ', ' + n0(a.stowed) + ' stowed' : ''}</span></div>`);
    }
    /* condition */
    h.push('<div class="lb-sec">Condition</div><div class="lb-parts">');
    for (const p of sh.parts) h.push(`<div class="lb-part" title="${esc(p.label)} ${Math.round(p.v * 100)}%"><span>${esc(p.label)}</span><i class="lb-${tone(p.v)}" style="width:${Math.round(p.v * 100)}%"></i></div>`);
    h.push('</div>');
    /* hits */
    h.push(`<div class="lb-sec">Hits · ${sh.hits.length}</div>`);
    if (!sh.hits.length) h.push('<div class="lb-sub">Not hit.</div>');
    const hs = sh.hits.map((x     , i        ) => [x, i]).slice(-8).reverse();
    for (const [x, i] of hs) {
      h.push(`<div class="lb-hitrow${i === sel ? ' lb-on' : ''}" data-hit="${i}"><b>${x.time} s</b> ${esc(x.what)}${x.face ? ' · ' + esc(x.face) : ''} · <i>${esc(x.outcome)}</i>${i === sel ? `<div class="lb-sub">${x.pen != null ? x.pen + ' mm of penetration against ' + x.effective + ' mm' + (x.angle ? ' (a ' + x.plate + ' mm plate met ' + x.angle + '° off square)' : ' of plate, met square') + ' · ' : ''}${x.energy ? n0(x.energy) + ' J · ' : ''}${x.placed === 'face' ? 'placed by its face' : r1(Math.abs(x.at.f)) + ' m ' + (x.at.f >= 0 ? 'fore' : 'aft') + ', ' + r1(Math.abs(x.at.r)) + ' m ' + (x.at.r >= 0 ? 'right' : 'left') + ', ' + r1(x.at.z) + ' m up' + (x.outside ? ' (on its box square to the map, beside the hull)' : '')}${x.path && x.path.length ? '<br>its line in: ' + esc(x.path.join(' › ')) : x.struck && x.location === 'hull' ? '<br>its line in met nothing: the empty hull' : ''}${x.effects.length ? '<br>' + esc(x.effects.join(' · ')) : ''}</div>` : ''}</div>`);
    }
    h.push('</div>');
    return h.join('');
  };

  /* The card's look, from the interface's own tokens (ui.css), so the night pass (night.js) dresses it with the rest. */
  if (typeof document !== 'undefined' && document.head && !document.getElementById('logbookCSS')) {
    const css = document.createElement('style'); css.id = 'logbookCSS';
    css.textContent = `
.lb{font-size:12px;line-height:1.45}
.lb-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.lb-head b{font-size:14px;margin-right:auto}
.lb-chip{font-size:10px;letter-spacing:.06em;padding:1px 6px;border-radius:3px;border:1px solid var(--ui-line,#c3cfc8);color:var(--ui-ink-2,#4d626b)}
.lb-chip.lb-ok{background:var(--ui-accent-soft,#dbe6d4)}.lb-chip.lb-worn{background:#f3e3c4}.lb-chip.lb-bad{background:var(--ui-red-soft,#f0ded4);color:var(--ui-red,#a85f45)}
.lb-role{color:var(--ui-ink-3,#71858d);margin:1px 0 5px}
.lb-now{font-weight:600}.lb-sub{color:var(--ui-ink-3,#71858d);font-size:11px}
.lb-gauge{margin:3px 0 1px;font-size:10px;color:var(--ui-ink-2,#4d626b)}
.lb-gauge b{display:block;height:4px;margin-top:2px;border-radius:2px;background:var(--ui-sunk,#e7ece7);overflow:hidden}
.lb-gauge b i{display:block;height:100%;background:var(--ui-blue,#3c7fa0)}
/* (the plan keeps the inspector's own dark diagram, as the man's body regions are drawn: .tactical-panel svg) */
.lb .lb-plan{display:block;width:100%;height:auto;margin:6px 0 2px;background:#20333e;border-radius:5px}
.lb-plan .lb-hull{fill:#2f4a56;stroke:#93a7aa;stroke-width:1.2}
.lb-plan .lb-nose{fill:none;stroke:#d1e5de;stroke-width:1.4}
.lb-plan .lb-wheel,.lb-plan .lb-track,.lb-plan .lb-road{fill:#d1e5de;stroke-width:1}
.lb-plan .lb-track{fill-opacity:.3}
.lb-plan .lb-ok{stroke:#93a7aa}.lb-plan .lb-worn{stroke:#e0a84a;fill:#e0a84a}.lb-plan .lb-bad,.lb-plan .lb-gone{stroke:#f18d73;fill:#f18d73}
.lb-plan .lb-broken{stroke-dasharray:3 2}.lb-plan .lb-off{stroke-dasharray:2 2}
.lb-plan .lb-drive{stroke:#20333e;stroke-width:1.2}
.lb-plan .lb-turret{fill:#6f8790;fill-opacity:.8;stroke-width:1}.lb-plan .lb-barrel{stroke-width:3;stroke-linecap:round}
.lb-plan .lb-hit{fill:#f18d73;stroke:#ffefbf;stroke-width:.5;cursor:pointer}.lb-plan .lb-hit.lb-sel{fill:#ffe090;stroke:#ffefbf;stroke-width:1.6}.lb-plan .lb-hit.lb-face{fill-opacity:.55}
.lb-plan .lb-scale{stroke:#a7bcbf;stroke-width:2}.lb-plan .lb-k{font-size:9px;fill:#a7bcbf}
.lb-plan .lb-bay{stroke-width:.6;fill-opacity:.22;stroke-opacity:.55}.lb-plan .lb-crew{fill:#9fc3d6;stroke:#9fc3d6}.lb-plan .lb-works{fill:#c9b38a;stroke:#c9b38a}
.lb-plan .lb-fuel{fill:#e0a84a;stroke:#e0a84a}.lb-plan .lb-ammo{fill:#f18d73;stroke:#f18d73}.lb-plan .lb-ring{fill:none;stroke:#a7bcbf}
.lb-plan .lb-bay.lb-reached{fill-opacity:.7;stroke-opacity:1;stroke-width:1.2}
.lb-plan .lb-path{stroke:#ffe090;stroke-width:1.3;stroke-dasharray:3 2}.lb-plan .lb-reach{fill:#ffe090}
.lb-sec{margin:8px 0 3px;padding-top:5px;border-top:1px solid var(--ui-line-soft,#d8e0da);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--ui-ink-3,#71858d)}
.lb-dl{display:grid;grid-template-columns:auto 1fr;gap:1px 8px;margin:0}.lb-dl dt{color:var(--ui-ink-3,#71858d)}.lb-dl dd{margin:0}
.lb-q{color:var(--ui-ink-4,#9aa9ae);font-size:10px}
.lb-row{display:flex;align-items:center;gap:6px;padding:1px 0}.lb-seat{min-width:72px;color:var(--ui-ink-3,#71858d)}.lb-name{flex:1}
.lb-st{font-size:10px}.lb-st.lb-ok{color:var(--ui-accent,#5c7d52)}.lb-st.lb-worn{color:#a8761f}.lb-st.lb-bad{color:var(--ui-red,#a85f45)}
.lb-row .cin-inspect{font-size:9px;padding:1px 5px}
.lb-parts{display:grid;grid-template-columns:1fr 1fr;gap:3px 10px}
.lb-part{position:relative;font-size:10.5px;padding-bottom:3px}.lb-part i{position:absolute;left:0;bottom:0;height:2px;border-radius:1px;background:var(--ui-accent,#5c7d52)}
.lb-part i.lb-worn{background:#c08a2c}.lb-part i.lb-bad,.lb-part i.lb-gone{background:var(--ui-red,#a85f45)}
.lb-hitrow{padding:2px 4px;border-radius:3px;cursor:pointer;font-size:11px}.lb-hitrow:hover{background:var(--ui-sunk,#e7ece7)}.lb-hitrow.lb-on{background:var(--ui-blue-soft,#d6e7ee)}
`;
    document.head.append(css);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
