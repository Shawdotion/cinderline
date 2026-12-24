/* GENERATED from src/gunnery.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gunnery.ts (Big guns): a warship's guns, laid by her own men on a deck that moves, firing shells the battle flies.

   The naval road's fourth piece (showcase/reading/naval-road.md). What the battle already had, and this file builds on:
   the shell (shells.ts NATURE: its mass, calibre and drag by Mach number; flight.ts stepRound: drag through the battle's
   one air, thinner as it climbs, and its wind where it is), her hull and its motion (hull.ts, chassis.ts: a body on the
   sea waves.ts raises), her men (crewmen.ts: each station a soldier of the battle, his skills experience.js's).

     THE MOUNTS   each warship's turrets (hull.ts FORM.guns): where each stands in her, the arc it can train through, how
                  fast it trains and elevates, how long its guns take to load. Its guns are laid relative to her deck:
                  train round the turret's roller path, elevation in the trunnions, both in her own frame.
     THE LAY      the order is a direction in the world (a bearing, and an elevation over the horizon). Her deck rolls and
                  pitches under it, so the train and elevation that point the guns there change from moment to moment.
                  The mount knows her tilt as an instrument would (it is the battle's own attitude of her body), and its
                  trainer and layer drive the guns after it at the mount's rates. Where she moves faster than the mount
                  can follow, the guns swing through the order and back.
     THE FIRING   the man who fires (her director layer for the whole battery, or each turret's own layer when the
                  director is out) sets the order through his own sight to within his hand (a seeded share of his
                  marksmanship, as shells.ts's layer), and the gun goes when it comes on: steady on it, or swinging
                  through it, when his finger is late or early by his own spread (his acquisition).
     THE ROUND    leaves along where the gun truly points at that instant (her attitude times its train and elevation),
                  from its muzzle, at its muzzle velocity (the gun's own wear, the round's own propellant) plus her own
                  velocity there (her way and her rolling). The battle flies it through its air step by step, as it flies
                  a bomb (flight.ts stepRound), until it meets the sea, the ground or a hull.
     THE KICK     each round pushes back on her through its mount: the shell's momentum and its gases' (m + 1.5 c) v,
                  spread over the recoil's stroke, at the trunnions, so a broadside heels her as it would a real ship.
     THE SPLASH   a shell that meets the sea throws up a column of water; how high from its energy (the quarter power,
                  as a crater in the gravity regime; EST constant), and it stands for the spotter to see.

   Game level throughout (the road's choice): guns, rounds, armour and fire control at the level of the battle's own
   artillery, every figure an estimate (EST) of this world's ships, no real system's specification. S.gunneryModel.on
   is the switch: off, a warship carries her guns unfired. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype;
  const DM = root.CinderDMath, FL = root.CinderFlight, SH = root.CinderShells, E = root.CinderEngine;
  const HU = S.hullModel, CH = S.chassisModel;
  if (!DM || !FL || !SH || !HU || !CH) return;
  const clamp                                              = CS.clamp;
  const DEG = Math.PI / 180, MIL = 0.001;
  const G      = S.gunneryModel || (S.gunneryModel = { on: true });
  if (G.on === undefined) G.on = true;
  const on = () => G.on === true;
  G.stats = { fired: 0, salvos: 0, splashes: 0, hits: 0 };

  /* ---- the rounds and the mounts ---------------------------------------------------------------------------------- */

  /* Two guns of this world (EST, game level). `heavy`: a battleship's big gun, 40 cm, its armour-piercing shell 1,090 kg
     (a big gun's shell weighs some 17 g for each cubic centimetre of its calibre cubed), leaving at 790 m/s from a barrel
     of 45 calibres (18 m), on a charge of 340 kg, bursting with 22 kg (2 %) after it is in. `dp`: a destroyer's gun, 12.7
     cm, 25 kg at 790 m/s, its round in one piece with its case (a charge of 7 kg), 3.3 kg of high explosive. Their drag:
     the shape of the 122 mm shell's curve by Mach number (shells.ts), from their own Cd at rest (EST). */
  const NAT = SH.NATURE;
  NAT.heavy = NAT.heavy || { mass: 1090, cal: 0.40, cd0: 0.14, cd: NAT.gun.cd, mv: [790], high: false, back: 0, space: 0, wear: 0.004,
    calib: 0.002, lot: 0.0015, settle: 0, settleN: 1, cant: 0, charge: 340, burst: 22, len: 18, sep: 2.8 };
  NAT.dp = NAT.dp || { mass: 25, cal: 0.127, cd0: 0.16, cd: NAT.gun.cd, mv: [790], high: false, back: 0, space: 0, wear: 0.005,
    calib: 0.002, lot: 0.0025, settle: 0, settleN: 1, cant: 0, charge: 7, burst: 3.3, len: 4.8, sep: 1.6 };
  /* A mount by its gun (EST): how fast it trains and elevates (rad/s), its elevation's stops, the seconds a gun takes to
     load (the turret's loading numbers, drill and all), how far either side of its own end it can train; (Broadside) the
     mass of its recoiling parts, barrel and breech and slide (kg), and their stroke in the cradle (m). Big guns 7.45 gave
     the recoil a time (0.25 s for the heavy gun) and nothing moved: from the mass and stroke the battle's own recoil model
     (gunlay.ts kickOf, the tank gun's) gives 125 t sent back at 10.1 m/s and stopped in 1.2 m in 0.24 s. */
  const MOUNT      = G.MOUNT = {
    heavy: { train: 4 * DEG, elev: 8 * DEG, elMin: -2 * DEG, elMax: 45 * DEG, cycle: 30, arc: 150 * DEG, mr: 125000, recoil: 1.2 },
    dp: { train: 12 * DEG, elev: 15 * DEG, elMin: -10 * DEG, elMax: 85 * DEG, cycle: 4, arc: 150 * DEG, mr: 3500, recoil: 0.5 }
  };
  /* the gases' share of the recoil (the after-effect: J = (m + beta c) v; beta EST 1.5) */
  const BETA = 1.5;
  /* how near the order a gun must be for its lamp at the director to light (EST, rad), and the dead band a layer holds
     a steady gun to before he fires (EST, rad) */
  const LAMP = 1.5 * MIL, BAND = 0.15 * MIL;

  /* one seeded normal draw from a stream of its own (a variation of a real thing: a man's hand, a gun's wear) */
  function gauss(T     )         {
    let u = 0, v = 0;
    while (u <= 1e-9) u = FL.rand(T); v = FL.rand(T);
    return Math.sqrt(-2 * DM.ln(u)) * DM.cos(2 * Math.PI * v);
  }
  const wrap = (a        )         => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const st = (c     )         => c.station || c.role || c.name;
  /* the k-th man of a station aboard her (a ship's stations repeat: each turret has its layer) */
  function man(v     , s        , k        )      {
    let n = 0;
    for (const c of v.crew || []) if (st(c) === s) { if (n === k) return c; n++; }
    return null;
  }
  const able = (sim     , c     )          => !!c && (!sim.crewAble || sim.crewAble(c));
  /* a man's skill (experience.js's, 0 to 1; a man with no person record is middling) */
  function skill(sim     , c     , k        )         {
    const CM = S.crewMenModel, u = c && CM && CM.soldierOf ? CM.soldierOf(sim, c) : null;
    const p = u && sim.ensurePerson ? sim.ensurePerson(u) : null;
    const s = p && p.skills ? p.skills[k] : null;
    return clamp(s != null ? s : 0.5, 0, 1);
  }
  /* his hand on a sight (rad): a quarter of a mil for the best, a mil for the worst (shells.ts's layer's), by his
     marksmanship; his finger's spread on a key or a trigger (s) by his acquisition: 30 ms to 150 ms (EST) */
  const hand = (sim     , c     )         => (0.25 + 0.75 * (1 - skill(sim, c, 'marksmanship'))) * MIL;
  const finger = (sim     , c     )         => 0.03 + 0.12 * (1 - skill(sim, c, 'acquisition'));

  /* ---- her battery ------------------------------------------------------------------------------------------------ */

  /* Made the first time she is stepped: each mount where its turret stands in her (her hull's frame: x along her from
     midships, y across, z up from her keel), its guns each with their own wear (a seeded share about the book), all
     loaded. */
  function batteryOf(sim     , v     )      {
    if (v.battery) return v.battery;
    const F = HU.FORM[v.shipClass], R0 = HU.drawRings ? HU.drawRings(v.shipClass) : null;
    if (!F || !F.guns || !R0 || v.battery === false) return null;
    const mounts        = [];
    F.guns.forEach(([ti, nat, n]       , j        ) => {
      const t = F.top[ti], xm = (t[0] + t[1]) / 2 * R0.L, T      = { rng: FL.seedOf(sim, 'mount:' + v.id + ':' + j) }, N = NAT[nat];
      const guns        = [];
      for (let g = 0; g < n; g++) guns.push({ g, wear: gauss(T) * N.wear, ready: sim.time, fired: 0, K: null        });
      const home = xm >= 0 ? 0 : Math.PI;
      mounts.push({ j, nat, n, x: xm, y: (t[5] || 0) * R0.B, z: R0.deckAt(xm) + t[3] * 0.5, top: ti, home, train: home, elev: 0,
        guns, out: false, T, err: 0, errA: 0, errP: NaN, rate: 0, lit: false, on: false, swung: false, primed: false, inArc: false,
        wantT: home, wantE: 0, aimE: 0, aimA: 0, az: 0, fired: 0 });
    });
    const D = F.director || [0, 0, R0.D, 4];
    v.battery = { mounts, kicks: []         , order: null       , aim: { e: 0, a: 0, by: null        }, call: null       , salvo: 0,
      director: { x: D[0] * R0.L, y: D[1] * R0.B, z: R0.deckAt(D[0] * R0.L) + D[2], base: D[3] }, T: { rng: FL.seedOf(sim, 'battery:' + v.id) },
      control: 'director', hold: false, seen: false, why: null       , falls: {}       , solveAt: 0, solvedN: 0, fired: []         , plot: null       , spot: null       , target: null       , log: []         ,
      power: null       , shore: null        };
    hands(sim, v, v.battery);
    return v.battery;
  }

  /* ---- where a gun truly points ----------------------------------------------------------------------------------- */

  const W = [0, 0], TW = [0, 0, 0, 0, 0];
  /* the train and elevation in her frame that point along a bearing and an elevation in the world, as she lies now
     (her attitude b.R, world = R body: the order taken back into her axes by R's transpose) */
  function wantOf(b     , az        , el        , out          )       {
    const ce = DM.cos(el), wx = ce * DM.cos(az), wy = ce * DM.sin(az), wz = DM.sin(el), R = b.R;
    const bx = R[0] * wx + R[3] * wy + R[6] * wz, by = R[1] * wx + R[4] * wy + R[7] * wz, bz = R[2] * wx + R[5] * wy + R[8] * wz;
    out[0] = DM.atan2(by, bx); out[1] = DM.atan2(bz, Math.hypot(bx, by));
  }
  /* the bearing and elevation in the world a gun at train tr and elevation el in her frame points along now, and the
     direction itself */
  function trueOf(b     , tr        , el        , out          )       {
    const ce = DM.cos(el), bx = ce * DM.cos(tr), by = ce * DM.sin(tr), bz = DM.sin(el), R = b.R;
    const wx = R[0] * bx + R[1] * by + R[2] * bz, wy = R[3] * bx + R[4] * by + R[5] * bz, wz = R[6] * bx + R[7] * by + R[8] * bz;
    out[0] = DM.atan2(wy, wx); out[1] = DM.atan2(wz, Math.hypot(wx, wy)); out[2] = wx; out[3] = wy; out[4] = wz;
  }
  /* a point of her hull's frame in the world (b: her body; its centre of gravity is (cgx, cgy, cgz) in that frame) */
  function hullToWorld(b     , x        , y        , z        , out          )       {
    const R = b.R, rx = x - b.cgx, ry = y - b.cgy, rz = z - b.cgz;
    out[0] = b.px + R[0] * rx + R[1] * ry + R[2] * rz; out[1] = b.py + R[3] * rx + R[4] * ry + R[5] * rz; out[2] = b.pz + R[6] * rx + R[7] * ry + R[8] * rz;
  }
  G.wantOf = wantOf; G.trueOf = trueOf; G.hullToWorld = hullToWorld;

  /* ---- the lay ---------------------------------------------------------------------------------------------------- */

  /* Each mount driven after the order, as she lies this step, by its trainer and its layer at its rates, inside its arc
     and its stops: the order plus the firer's own hand (the battery's aim, drawn afresh each salvo). Then where the guns
     truly point, and how far that is off what was wanted: the elevation's error (and its rate, to tell a gun swinging
     through), and the bearing's along the arc it makes. */
  function layStep(sim     , v     , b     , B     , m     , dt        )       {
    const O = B.order; m.lit = false;
    if (m.out || !O) { m.errP = NaN; m.primed = false; return; }
    const M = MOUNT[m.nat], local = B.control === 'local';
    const ea = local ? m.aimA || 0 : B.aim.a, ee = local ? m.aimE || 0 : B.aim.e;
    /* each turret trains on the point itself (her guns stand 120 m apart: at 20 km that is 6 mils of convergence) */
    let az = O.az;
    if (O.x != null) { hullToWorld(b, m.x, m.y, m.z, MW); az += wrap(DM.atan2(O.y - MW[1], O.x - MW[0]) - DM.atan2(O.y - O.fy, O.x - O.fx)); }
    m.az = az;
    wantOf(b, az + ea / Math.max(0.2, DM.cos(O.el)), O.el + ee, W);
    const rel = wrap(W[0] - m.home);
    m.inArc = Math.abs(rel) <= M.arc;
    m.wantT = clamp(rel, -M.arc, M.arc); m.wantE = clamp(W[1], M.elMin, M.elMax);
    if (able(sim, man(v, 'Trainer', m.j))) {
      const cur = wrap(m.train - m.home), d = m.wantT - cur;
      m.train = m.home + cur + clamp(d, -M.train * dt, M.train * dt);
    }
    if (able(sim, man(v, 'Layer', m.j))) m.elev += clamp(m.wantE - m.elev, -M.elev * dt, M.elev * dt);
    trueOf(b, m.train, m.elev, TW);
    const e = TW[1] - (O.el + ee), had = isFinite(m.errP) || m.primed;
    m.rate = had ? (e - m.err) / dt : 0;
    m.errP = had ? m.err : NaN; m.err = e; m.primed = true;
    m.errA = wrap(TW[0] - az) * DM.cos(O.el) - ea;
    /* swung through what he wants since the last step; on and steady; the director's lamp for it (on within LAMP) */
    m.swung = isFinite(m.errP) && (m.errP > 0) !== (e > 0);
    m.on = m.inArc && Math.abs(m.errA) < LAMP && (Math.abs(e) < BAND || m.swung);
    m.lit = m.inArc && Math.abs(m.errA) < LAMP && (Math.abs(e) < LAMP || m.swung);
  }

  /* ---- a gun fired ------------------------------------------------------------------------------------------------ */

  const MW = [0, 0, 0];
  /* One gun of a mount fired: along where it truly points at the instant the key closes, from its muzzle, at its muzzle
     velocity plus her velocity there. `late`: how far the instant is from this step's (s; the firer's finger, early or
     late), over which the gun goes on swinging at its rate; a turret's own layer firing a gun that swung through what he
     wanted fires it at the instant it came on, late or early by his finger. Pushed on her as its kick; flown by the
     battle from here. */
  function fireGun(sim     , v     , b     , B     , m     , gun     , late        )      {
    const N = NAT[m.nat], M = MOUNT[m.nat], O = B.order;
    trueOf(b, m.train, m.elev, TW);
    const az = TW[0];
    let el = TW[1] + m.rate * late;
    if (B.control === 'local' && m.swung) el = O.el + (m.aimE || 0) + m.rate * late;
    const ce = DM.cos(el), dx = ce * DM.cos(az), dy = ce * DM.sin(az), dz = DM.sin(el);
    /* the muzzle: the trunnions, across to this gun's place in the turret, along the barrel */
    const off = (gun.g - (m.n - 1) / 2) * N.sep, ct = DM.cos(m.train), sn = DM.sin(m.train);
    hullToWorld(b, m.x - sn * off, m.y + ct * off, m.z, MW);
    const mx = MW[0] + dx * N.len, my = MW[1] + dy * N.len, mz = MW[2] + dz * N.len;
    /* her velocity at the muzzle: her centre's, and her turning about it (w x r, her rates in her own axes) */
    const R = b.R, rx = mx - b.px, ry = my - b.py, rz = mz - b.pz;
    const lx = R[0] * rx + R[3] * ry + R[6] * rz, ly = R[1] * rx + R[4] * ry + R[7] * rz, lz = R[2] * rx + R[5] * ry + R[8] * rz;
    const cx = b.wy * lz - b.wz * ly, cy = b.wz * lx - b.wx * lz, cz = b.wx * ly - b.wy * lx;
    const ux = b.vx + R[0] * cx + R[1] * cy + R[2] * cz, uy = b.vy + R[3] * cx + R[4] * cy + R[5] * cz, uz = b.vz + R[6] * cx + R[7] * cy + R[8] * cz;
    const v0 = N.mv[0] * (1 + gun.wear + gauss(B.T) * N.lot);
    const o      = { x: mx, y: my, z: mz, vx: v0 * dx + ux, vy: v0 * dy + uy, vz: v0 * dz + uz, drag: SH.kOf(N), t: 0, air: true, cd: N.cd,
      nat: m.nat, from: v.id, team: v.team, salvo: B.salvo, mount: m.j, gun: gun.g, born: sim.time, el, az, v0, range: O.range || 0, done: false,
      x0: mx, y0: my, z0: mz, hit: false, glanced: 0, fall: 0, strike: 0 };
    (sim._seaShells || (sim._seaShells = [])).push(o);
    /* the kick: the round's momentum and its gases', J = (m + beta c) v, back along the bore at the trunnions, for as long
       as the recoiling parts take to stop in their stroke: the battle's one recoil model (gunlay.ts kickOf, the tank
       gun's), the parts sent back at v_r = J / m_r and stopped in T = 2 s / v_r; then run out on the recuperator, which
       the drawing shows (GL.strokeAt, from gun.K) */
    const J = (N.mass + BETA * N.charge) * v0, GLk = S.gunLayModel, vr0 = J / M.mr;
    const K = gun.K = GLk && GLk.kickOf ? GLk.kickOf({ mr: M.mr, stroke: M.recoil }, J, [M.elMin, M.elMax], sim.time)
      : { t: sim.time, vr: vr0, T: 2 * M.recoil / Math.max(0.5, vr0), s: M.recoil, w: 3, mr: M.mr };
    const f = J / K.T;
    B.kicks.push({ fx: -dx * f, fy: -dy * f, fz: -dz * f, x: m.x, y: m.y, z: m.z, left: K.T });
    /* (Broadside) the salvo's power, for whoever reads it (AT SEA's gunnery line): each shell's energy at the muzzle,
       E = m v^2 / 2, and each gun's kick */
    const E = 0.5 * N.mass * v0 * v0, PW = B.power || (B.power = { salvo: -1, n: 0, E: 0, J: 0, e1: 0, j1: 0, vr: 0, T: 0, s: 0, w: 0, reach: 0, nat: '' });
    if (PW.salvo !== B.salvo) { PW.salvo = B.salvo; PW.n = 0; PW.E = 0; PW.J = 0; }
    PW.n++; PW.E += E; PW.J += J; PW.e1 = E; PW.j1 = J; PW.vr = K.vr; PW.T = K.T; PW.s = K.s; PW.w = K.w; PW.nat = m.nat;
    /* its smoke into the battle's air, as a tank gun's (gunlay.ts blastOf), laid along the jet as far as the charge's blast
       reaches by the cube root (a big gun's 340 kg sends it some 38 m) */
    const GLm = S.gunLayModel, BL = GLm && GLm.blast, SF = S.smokeFieldModel;
    /* (Broadside) the blast on the water under her muzzle, where it still reaches it (for the drawing: the sea thrown up as
       spray out to R = sqrt(r_L^2 - H^2), r_L the blast's reach by the cube root of the charge, H the muzzle over the sea) */
    if (BL) {
      const rL = BL.reach * Math.cbrt(N.charge / BL.ref), top = seaTop(sim, mx, my), H = mz - (top > -1e9 ? top : 0);
      PW.reach = rL;
      if (top > -1e9 && H < rL) (sim._seaBlasts || (sim._seaBlasts = [])).push({ x: mx, y: my, z: top, R: Math.sqrt(rL * rL - H * H), t: sim.time, dx, dy });
    }
    if (BL && BL.on && SF && SF.on === true && sim.smokeAdd) {
      const k = Math.cbrt(N.charge / BL.ref), hl = Math.hypot(dx, dy) || 1;
      for (const [d, share, r] of BL.smokeAt) sim.smokeAdd('gunSmoke', mx + dx / hl * d * k, my + dy / hl * d * k, { scale: N.charge * share, radius: r * k });
    }
    gun.ready = sim.time + M.cycle; gun.fired++; m.fired++;
    G.stats.fired++;
    return o;
  }
  G.fireGun = fireGun;

  /* The kicks on her, each substep while its stroke lasts (CH.force: a force at a point of her, in the world) */
  const KP = [0, 0, 0];
  CH.force('gunnery.kick', (sim     , b     , v     , h        ) => {
    const B = v && v.battery;
    if (!B || !B.kicks.length) return;
    for (let i = B.kicks.length - 1; i >= 0; i--) {
      const k = B.kicks[i], s = Math.min(h, k.left) / h;
      hullToWorld(b, k.x, k.y, k.z, KP);
      CH.api.addAt(b, KP[0], KP[1], KP[2], k.fx * s, k.fy * s, k.fz * s);
      k.left -= h;
      if (k.left <= 1e-9) B.kicks.splice(i, 1);
    }
  });

  /* ---- the firing -------------------------------------------------------------------------------------------------- */

  /* A salvo called (B.call: {at, guns: how many from each mount}): under the director, its layer closes the key when the
     guns are on: every mount with a loaded gun whose lamp is lit fires that gun, all at once, and a mount not on misses
     this salvo; he waits for at least half the mounts that could fire, or after four seconds (EST) fires what is on.
     Under local control (her director's men out of it) each turret's layer fires his own gun when it comes on. */
  function fireStep(sim     , v     , b     , B     )       {
    const C = B.call;
    if (!C || !B.order) return;
    const local = B.control === 'local', dl = man(v, 'Director layer', 0);
    if (!local && !able(sim, dl)) return;
    const loaded = (m     ) => m.guns.find((g     ) => g.ready <= sim.time);
    const could = B.mounts.filter((m     ) => !m.out && m.inArc && !!loaded(m) && able(sim, man(v, 'Layer', m.j)) && !(C.done && C.done.includes(m.j)));
    if (!could.length) { if (C.done && C.done.length) finish(sim, v, B, C); return; }
    if (!local) {
      const lit = could.filter((m     ) => m.lit);
      if (!lit.length || (lit.length * 2 < could.length && sim.time - C.at < 4)) return;
      /* one closing of the key: one instant for the whole salvo, his finger's */
      const late = gauss(B.T) * finger(sim, dl);
      for (const m of lit) fireGun(sim, v, b, B, m, loaded(m), late);
      C.done = lit.map((m     ) => m.j);
      finish(sim, v, B, C);
      return;
    }
    const on = could.filter((m     ) => m.on);
    for (const m of on) { fireGun(sim, v, b, B, m, loaded(m), gauss(m.T) * finger(sim, man(v, 'Layer', m.j))); (C.done || (C.done = [])).push(m.j); }
    if (could.length > on.length && sim.time - C.at < 8) return;
    finish(sim, v, B, C);
  }
  /* a salvo done: kept for the spotter (what was ordered, with what hand), and the next salvo's hands drawn: the firer
     sets the order through his sight again, as each turret's layer and trainer do for their own */
  function finish(sim     , v     , B     , C     )       {
    if (C.done && C.done.length) {
      B.fired.push({ salvo: B.salvo, t: sim.time, order: { ...B.order }, aim: { e: B.aim.e, a: B.aim.a }, guns: C.done.length, control: B.control, spot: B.spot ? B.spot.off : 0 });
      if (B.fired.length > 24) B.fired.shift();
      B.salvo++; G.stats.salvos++;
    }
    B.call = null;
    hands(sim, v, B);
  }
  function hands(sim     , v     , B     )       {
    const dl = man(v, 'Director layer', 0);
    B.aim.e = gauss(B.T) * hand(sim, dl); B.aim.a = gauss(B.T) * hand(sim, dl);
    for (const m of B.mounts) { m.aimE = gauss(m.T) * hand(sim, man(v, 'Layer', m.j)); m.aimA = gauss(m.T) * hand(sim, man(v, 'Trainer', m.j)); }
  }

  /* ---- the shells in flight --------------------------------------------------------------------------------------- */

  const SURF      = {};
  /* The sea's top over a point: its waves where it has them, its still level where it has none (in a calm there are no
     waves to ask, and a shell went on through the water to the bed, 60 m down, and burst there unseen), -Infinity where
     no water stands (the battle's ground under water is the bed) */
  function seaTop(sim     , x        , y        )         {
    const s = sim.seaSurfaceAt ? sim.seaSurfaceAt(x, y, SURF) : null;
    if (s) return s.z;
    if (!sim.waterDepth || !sim.map) return -Infinity;
    const d = sim.waterDepth(x < 0 ? 0 : x > sim.map.w ? sim.map.w : x, y < 0 ? 0 : y > sim.map.h ? sim.map.h : y) || 0;
    return d > 0 ? FL.ground(sim, x, y) + d : -Infinity;
  }
  /* how high a shell's splash stands (m), from its energy as it meets the water: a column of the quarter power of it, as
     a crater in the gravity regime (EST constant: a big gun's shell at 500 m/s throws 65 m) */
  const columnOf = (N     , sp        )         => 0.6 * Math.pow(0.5 * N.mass * sp * sp, 0.25);
  /* Each shell flown on through this step (substeps of 0.02 s at most, shells.ts's), meeting what is there at the end of
     each: a hull (shellMeets, below), the sea, the ground. */
  function shellsStep(sim     , dt        )       {
    /* (Broadside) the blasts on the water, kept for their drawing two seconds */
    const SBl = sim._seaBlasts; if (SBl) while (SBl.length && sim.time - SBl[0].t > 2) SBl.shift();
    const L = sim._seaShells;
    if (!L || !L.length) return;
    const n = Math.max(1, Math.ceil(dt / 0.02 - 1e-9)), h = dt / n;
    for (let i = L.length - 1; i >= 0; i--) {
      const o = L[i];
      for (let k = 0; k < n && !o.done; k++) {
        const px = o.x, py = o.y, pz = o.z;
        /* (flight.ts asks the wind at sim.time + t0 + t, for a round flown ahead of the battle; this one is flown with
           it, so the wind is the battle's now) */
        o.t0 = -o.t;
        FL.stepRound(sim, o, h);
        if (G.meets && G.meets(sim, o, px, py, pz)) break;
        /* (Ship to shore) over the map and low, the battle's solids are in its way as they are in any round's (sim.ray:
           walls, pillboxes, buildings; not her own hull, and a ship's hull is G.meets's): it bursts on the first face it
           meets. (Without it a flat shell laid on a pillbox's face went through it and burst in the sand behind.) */
        if (sim.ray && sim.map && o.z < 80 && Math.max(px, o.x) > -10 && Math.min(px, o.x) < sim.map.w + 10 && Math.max(py, o.y) > -10 && Math.min(py, o.y) < sim.map.h + 10) {
          const firer = sim._ships ? sim._ships.find((q     ) => q.id === o.from) : null;
          const hit = sim.ray({ x: px, y: py, z: pz }, { x: o.x, y: o.y, z: o.z }, firer);
          if (hit && hit.o && !hit.o.ship) {
            const f = Math.max(0, Math.min(1, hit.t));
            o.x = px + (o.x - px) * f; o.y = py + (o.y - py) * f; o.z = pz + (o.z - pz) * f; o.t -= h * (1 - f); o.struck = hit.o.id != null ? hit.o.id : true;
            landed(sim, o, false);
            break;
          }
        }
        const zs = seaTop(sim, o.x, o.y), zg = FL.ground(sim, o.x, o.y), top = Math.max(zs, zg);
        if (o.z > top) continue;
        /* back along the step to where it met it */
        const t0 = Math.max(seaTop(sim, px, py), FL.ground(sim, px, py));
        const a = pz - t0, c = o.z - top, f = a - c > 1e-9 ? a / (a - c) : 1;
        o.x = px + (o.x - px) * f; o.y = py + (o.y - py) * f; o.z = pz + (o.z - pz) * f; o.t -= h * (1 - f);
        landed(sim, o, zs >= zg);
      }
      if (o.done || o.t > 200) L.splice(i, 1);
    }
  }
  /* where a shell came down: in the sea a column of water, standing for the spotter; on the ground its burst, the
     battle's (blast: its charge by the cube root, from the 122 mm's 2.4 for its 3.8 kg) */
  function landed(sim     , o     , sea         )       {
    o.done = true;
    const N = NAT[o.nat], sp = Math.hypot(o.vx, o.vy, o.vz);
    o.fall = DM.atan2(-o.vz, Math.hypot(o.vx, o.vy)); o.strike = sp;
    if (sea) {
      const H = columnOf(N, sp);
      (sim._splashes || (sim._splashes = [])).push({ x: o.x, y: o.y, z: o.z, t: sim.time, H, from: o.from, salvo: o.salvo, nat: o.nat, fall: o.fall, seen: null        });
      G.stats.splashes++;
      const K = sim._splashes; while (K.length && sim.time - K[0].t > 40) K.shift();
    } else if (sim.blast) {
      sim.blast({ x: o.x, y: o.y, z: o.z + 0.4, blastScale: clamp(2.4 * Math.cbrt(N.burst / 3.8), 0.15, 6), owner: null, team: o.team, supportKind: 'artillery' });
    }
    if (G.spotting !== false && G.spotFall) G.spotFall(sim, o);
    /* (Holed) a shell that bursts under the water close by her: the near miss */
    if (sea && G.nearMiss) G.nearMiss(sim, o);
    if (G.onLanded) G.onLanded(sim, o, sea);
  }
  G.columnOf = columnOf;

  /* ---- the plot: what her director sees of the enemy, and where she will be ------------------------------------------

     THE EYE       her director's glass, so many metres over the sea; it sees a ship whose top (her tallest structure)
                   stands over the horizon between them (each one's distance to the horizon, sqrt(2 R h), the earth's
                   radius taken at 4/3 of its own for the air's bending: the standard refraction) and inside the day's
                   visibility: the same figures as the battle's air for an aircraft against the sky (battle-air.js: 25 km
                   clear, 5 in rain, 3 in snow, 2.5 in a storm, 200 m in fog), by the battle's own light at night.
     THE READING   the rangetaker brings the two images in his rangefinder together each RANGE seconds. The angle he works
                   with is the base over the range, so an error of angle d0 in his eye is an error of range R^2 d0 / b:
                   it grows as the square of the range and falls with the base (15 m on a battleship's tower, 4 m on a
                   destroyer's; EST). d0 by his observation: 3 microradians for the best, 9 for the worst (EST: a third to
                   a whole of a per cent of the range at 20 km on a 15 m base). The bearing is the director layer's,
                   within his hand.
     THE PLOT      her own track is known (her log and her gyro: the battle's own); each reading set off from it is a
                   point of the enemy's. A straight line through the last PLOTN points against time (least squares) is
                   her course and speed as plotted; one point says where she is and nothing of where she goes.
     THE SOLUTION  where she will be when the shells arrive (the plot run on by their time of flight, twice over), and the
                   elevation that puts a shell there from her guns: from her range table (each elevation flown once
                   through still air), then flown again through what her gunnery officer believes of the air (shells.ts
                   metOf: the met message's winds by height) with her own way under the shell, and corrected by the
                   table's slope, twice; the bearing by the miss across the line. Plus the spotter's correction (below).
     THE SALVOS    while ranging, the next salvo waits on the spot of the last (or 50 s); once she is straddled, every
                   salvo the guns are loaded for. */
  const RANGE = 6, PLOTN = 10, SOLVE = 2, RE = 6.371e6 * 4 / 3;
  const VIS                         = { CLEAR: 25000, RAIN: 5000, SNOWFALL: 3000, STORM: 2500, FOG: 200 };
  function visibility(sim     )         {
    /* (As dark as it is 7.421) by night a ship is made out as far as an eye makes out a thing her size, some forty times a man's
       breadth, by the light there is (eyesight.ts): 9 km by a full moon, 2.5 by starlight, 1 under cloud */
    const EY = root.CinderEyesight, S0 = root.CinderSim && root.CinderSim.Simulation;
    if (EY && S0 && S0.nightLit && S0.nightLit() && sim.ambientLux && sim.isDark && sim.isDark()) return EY.both(EY.reach(sim.ambientLux()) * EY.SIZE.ship, VIS[sim.weather] || VIS.CLEAR);
    const light = sim.ambientLight ? clamp(sim.ambientLight(), 0.12, 1) : 1;
    return (VIS[sim.weather] || VIS.CLEAR) * light;
  }
  /* her tallest structure over her keel (m), from her form */
  function topOf(v     )         {
    const F = HU.FORM[v.shipClass], R0 = HU.drawRings(v.shipClass);
    let h = R0 ? R0.D : 10;
    if (F && R0) for (const t of F.top || []) h = Math.max(h, R0.deckAt((t[0] + t[1]) / 2 * R0.L) + t[3] * (t[4] === 'tower' ? 1.65 : 1));
    return h;
  }
  const DW = [0, 0, 0];
  /* can an eye at (x, y, z) see her? her top over the horizon between them, inside the day's visibility */
  function sees(sim     , x        , y        , z        , t     )          {
    const tb = t._ch; if (!tb) return false;
    const d = Math.hypot(t.x - x, t.y - y), keel = tb.pz - tb.cgz, top = keel + topOf(t);
    if (d > visibility(sim)) return false;
    return d < Math.sqrt(2 * RE * Math.max(0.5, z)) + Math.sqrt(2 * RE * Math.max(0.5, top));
  }
  G.sees = sees; G.visibility = visibility;

  /* her range table, by gun: each half degree of elevation flown once from 15 m over the sea down to it, in still air */
  const TABLE                      = {};
  function tableOf(sim     , nat        )      {
    if (TABLE[nat]) return TABLE[nat];
    const N = NAT[nat], M = MOUNT[nat], k = SH.kOf(N), rows        = [];
    for (let e = 0.5 * DEG; e <= M.elMax + 1e-9 && e < 50 * DEG; e += 0.5 * DEG) {
      const I = flyTo(sim, [0, 0, 15], [N.mv[0] * DM.cos(e), 0, N.mv[0] * DM.sin(e)], k, N.cd, { x: 0, y: 0, z: 0 }, 0, 0.05);
      rows.push({ e, r: I.x, t: I.t, fall: DM.atan2(-I.vz, Math.hypot(I.vx, I.vy)), v: Math.hypot(I.vx, I.vy, I.vz) });
    }
    return (TABLE[nat] = rows);
  }
  /* a shell flown to the height z0 (the sea), through `air`, every `dt`. (Ship to shore) one that never rises over z0 (a
     point ashore higher than its path reaches at this elevation) is stopped at the top of its path, short of it: the step
     was put back to where it "crossed" a height it never reached, thousands of steps behind it, and a pit 10 m up a bluff
     gave elevations of -246 to -2690 mils */
  function flyTo(sim     , from          , vel          , k        , cd     , air     , z0        , dt        )      {
    let pz = from[2], over = from[2] > z0;
    const stop = (o     ) => {
      if (o.z > z0) over = true;
      if (o.z > z0 || o.vz > 0) { pz = o.z; return false; }
      o.stopK = over ? (pz - z0) / Math.max(1e-9, pz - o.z) : 0;
      return true;
    };
    return FL.flight(sim, from, vel, k, null, dt, 160, stop, true, air, cd);
  }
  /* the elevation the table gives for a range (and its slope there, m a radian), or null past its reach */
  function fromTable(T       , r        )      {
    for (let i = 1; i < T.length; i++) if (T[i].r >= r) {
      const a = T[i - 1], b = T[i], f = (r - a.r) / Math.max(1e-6, b.r - a.r);
      return { e: a.e + f * (b.e - a.e), t: a.t + f * (b.t - a.t), slope: (b.r - a.r) / (b.e - a.e), fall: a.fall + f * (b.fall - a.fall) };
    }
    return null;
  }
  G.tableOf = tableOf; G.fromTable = fromTable; G.flyTo = flyTo;

  /* The elevation and bearing that bring a shell from (x, y, z) down on a point at sea, her own velocity u under it,
     through the air her gunnery believes */
  function solve(sim     , v     , nat        , from          , u          , aim     , met     )      {
    const N = NAT[nat], T = tableOf(sim, nat), k = SH.kOf(N);
    const D = Math.hypot(aim.x - from[0], aim.y - from[1]);
    const g = fromTable(T, D);
    if (!g) return null;
    let e = g.e, az = DM.atan2(aim.y - from[1], aim.x - from[0]), I      = null;
    /* (Ship to shore) until her shell comes down within a metre of the point, up to eight flights: three fixed corrections
       left a shell laid on a pit 11 m up a bluff short of it (its first flight stopped at the top of a path under the pit) */
    let pe = NaN, pa = NaN, miss = 0;
    for (let pass = 0; pass < 8; pass++) {
      const ce = DM.cos(e), V = N.mv[0];
      I = flyTo(sim, from, [V * ce * DM.cos(az) + u[0], V * ce * DM.sin(az) + u[1], V * DM.sin(e) + u[2]], k, N.cd, met, aim.z || 0, 0.04);
      const ux = DM.cos(az), uy = DM.sin(az), along = (I.x - from[0]) * ux + (I.y - from[1]) * uy, cross = -(I.x - aim.x) * uy + (I.y - aim.y) * ux;
      miss = D - along;
      if (pass >= 2 && Math.abs(D - along) < 1 && Math.abs(cross) < 1) break;
      /* the slope of her fall's distance on her elevation: the range table's for the first correction, then her own last
         two flights' (the secant), the true one at any height of the point: near the top of her path, up a bluff, a little
         more elevation moves the fall much further than the table (flown down to the sea) says */
      const g2 = fromTable(T, Math.max(T[0].r, along)) || g, sec = (along - pa) / (e - pe), slope = isFinite(sec) && sec > 1 ? sec : g2.slope;
      pe = e; pa = along;
      e += (D - along) / Math.max(1, slope);
      az -= cross / Math.max(1, D);
      if (e > MOUNT[nat].elMax) return null;
    }
    return { e, az, t: I.t, D, miss };
  }

  G.solve = solve;
  /* (Ship to shore) the angle a gun's shell comes down at over a range (rad), from her range table: what her officer
     reckons where her shorts will burst by */
  G.fallOf = (sim     , nat        , r        )                => { const g = fromTable(tableOf(sim, nat), r); return g ? g.fall : null; };

  /* ---- the fall of shot: the spotter ---------------------------------------------------------------------------------

     Her gunnery officer (under local control, the turret's officer) watches each salvo come down about the enemy, as a
     rifleman watches his strike (fall-of-shot.js: his hold moved by what he saw). He can judge a splash only if he can
     see the enemy and it is in line with her (within her own half-length and 100 m of the line to her, EST): beyond her,
     or hidden behind her, it is OVER; between, SHORT; a salvo with both is a STRADDLE. Out of line it is doubtful and
     counts for nothing. The splashes' mean bearing off her he reads in his glass, and moves the aim across by it, all of
     it for the best spotter and two thirds for the worst (his observation; EST).

     THE BRACKET  the range is found as the artillery's computer finds an elevation (shells.ts: by halving): each salvo is
                  fired with the correction of its moment, so a salvo all over sets the top of the bracket at its own
                  correction and one all short the bottom; the next goes in the middle, or a step (400 m for the big
                  guns, 200 m for a destroyer's; EST) beyond the one side found. A straddle ends the ranging: fire for
                  effect, every salvo the guns are loaded for, until two in a row fall all one side (the plot has
                  drifted, or she has turned), and the bracket is opened again about the last correction. */
  const STEP                         = { heavy: 400, dp: 200 };
  function spotFall(sim     , o     )       {
    const v = (sim._ships || []).find((q     ) => q.id === o.from), B = v && v.battery;
    if (!B || !B.spot) return;
    const rec = B.fired.find((f     ) => f.salvo === o.salvo);
    const F = B.falls || (B.falls = {});
    const L = F[o.salvo] || (F[o.salvo] = []);
    L.push({ x: o.x, y: o.y, hit: !!o.hit });
    if (!rec || L.length < rec.guns) return;
    delete F[o.salvo];
    judge(sim, v, B, rec, L);
  }
  const EW = [0, 0, 0];
  function judge(sim     , v     , B     , rec     , L       )       {
    if (rec.order && rec.order.target === 'shore') { judgeShore(sim, v, B, rec, L); return; }
    const t = sim.vehicles.find((q     ) => q.id === B.target), Sp = B.spot, b = v._ch;
    if (!t || !b || rec.order.target !== t.id) return;
    const local = B.control === 'local', eyeM = local ? B.mounts.find((m     ) => !m.out && able(sim, man(v, 'Turret officer', m.j))) : null;
    const who = local ? (eyeM ? man(v, 'Turret officer', eyeM.j) : null) : man(v, 'Gunnery officer', 0);
    if (!able(sim, who)) return;
    const E0 = local ? { x: eyeM.x, y: eyeM.y, z: eyeM.z + 2 } : B.director;
    hullToWorld(b, E0.x, E0.y, E0.z, EW);
    if (!sees(sim, EW[0], EW[1], EW[2], t)) return;
    const R0 = HU.drawRings(t.shipClass), half = R0 ? R0.L / 2 : 60;
    const lx = t.x - EW[0], ly = t.y - EW[1], Rt = Math.hypot(lx, ly), ux = lx / Rt, uy = ly / Rt;
    let over = 0, short = 0, hits = 0, cross = 0, nc = 0;
    for (const f of L) {
      const along = (f.x - t.x) * ux + (f.y - t.y) * uy, across = -(f.x - t.x) * uy + (f.y - t.y) * ux;
      cross += across / Rt; nc++;
      if (f.hit) { hits++; continue; }
      if (Math.abs(across) > half + 100) continue;
      if (along > 0) over++; else short++;
    }
    bracket(sim, B, rec, who, over, short, hits, cross, nc);
  }
  /* (Ship to shore) his call on a salvo, and the bracket from it: shared by a ship and a point ashore */
  function bracket(sim     , B     , rec     , who     , over        , short        , hits        , cross        , nc        )       {
    const Sp = B.spot;
    const call = hits || (over && short) ? 'STRADDLE' : over ? 'OVER' : short ? 'SHORT' : 'DOUBTFUL';
    Sp.last = rec.salvo; Sp.call = call; Sp.callAt = sim.time;
    /* the deflection: his reading of the splashes' mean bearing off her, taken off the next salvo's bearing */
    if (nc) Sp.def -= (cross / nc) * (0.67 + 0.33 * skill(sim, who, 'observation'));
    /* each side's bound is the newest salvo that fell that side, and lapses after 75 s (EST): the plot under it moves */
    const S0 = STEP[B.mounts[0].nat] || 400, o = rec.spot || 0, now = sim.time;
    if (Sp.loT == null || now - Sp.loT > 75) Sp.lo = null;
    if (Sp.hiT == null || now - Sp.hiT > 75) Sp.hi = null;
    if (call === 'STRADDLE') { Sp.state = 'effect'; Sp.off = o; Sp.lo = null; Sp.hi = null; Sp.oneSide = 0; Sp.split = true; }
    else if (call === 'OVER' || call === 'SHORT') {
      if (Sp.state === 'effect') { Sp.oneSide = (Sp.oneSide || 0) + 1; if (Sp.oneSide < 2) { B.log.push({ t: now, salvo: rec.salvo, call, off: Sp.off, over, short, hits }); return; } Sp.state = 'ranging'; }
      /* (Ship to shore) a bound that a salvo fell on the wrong side of, within an eighth of a step of it, is no longer
         believed: the bracket is opened again. (Kept while it was not passed, a short's bound under eight overs in a row
         each a hair above it halved the bracket onto it, and the salvos went on falling over at it for half a minute.) */
      if (call === 'OVER') { Sp.hi = o; Sp.hiT = now; if (Sp.lo != null && Sp.lo >= o - S0 / 8) Sp.lo = null; }
      else { Sp.lo = o; Sp.loT = now; if (Sp.hi != null && Sp.hi <= o + S0 / 8) Sp.hi = null; }
      if (Sp.lo != null && Sp.hi != null) Sp.split = true;
      const step = Sp.split ? S0 / 2 : S0;
      Sp.off = Sp.lo != null && Sp.hi != null ? (Sp.lo + Sp.hi) / 2 : Sp.lo != null ? Sp.lo + step : Sp.hi - step;
    }
    B.log.push({ t: sim.time, salvo: rec.salvo, call, off: Sp.off, over, short, hits });
    if (B.log.length > 30) B.log.shift();
  }
  /* (Ship to shore) a salvo's bursts about a point ashore, spotted as the land artillery's observer spots them
     (fire-support.js): her gunnery officer reads where the salvo came down about the point, along the line from her and
     across it, by eye through his glass (EST: to a mil for the best, three for the worst, at that range), and while she is
     adjusting moves the aim back onto the point by 0.85 of the miss he saw; within half the mission's spread, or after
     three adjustments, fire for effect. Nothing of it if the shore there is past the day's visibility. (The naval bracket,
     made for big salvos at a moving ship, chased a destroyer's two-gun salvos' own scatter: off by 100 m either way.) */
  function judgeShore(sim     , v     , B     , rec     , L       )       {
    const T0 = B.shore, b = v._ch, Sp = B.spot;
    if (!T0 || !b || !Sp || rec.order.mission !== T0.id || !L.length) return;
    const who = man(v, 'Gunnery officer', 0);
    if (!able(sim, who)) return;
    hullToWorld(b, B.director.x, B.director.y, B.director.z, EW);
    const lx = T0.x - EW[0], ly = T0.y - EW[1], Rt = Math.hypot(lx, ly);
    if (Rt > visibility(sim)) return;
    const ux = lx / Rt, uy = ly / Rt;
    let ma = 0, mc = 0, qa = 0, qc = 0;
    for (const f of L) {
      const a = (f.x - T0.x) * ux + (f.y - T0.y) * uy, c = -(f.x - T0.x) * uy + (f.y - T0.y) * ux;
      ma += a / L.length; mc += c / L.length; qa += a * a / L.length; qc += c * c / L.length;
    }
    const err = (1 + 2 * (1 - skill(sim, who, 'observation'))) * 1e-3 * Rt, oa = ma + gauss(B.T) * err, oc = mc + gauss(B.T) * err;
    Sp.last = rec.salvo; Sp.callAt = sim.time;
    Sp.call = (oa > 0 ? 'OVER ' : 'SHORT ') + Math.round(Math.abs(oa)) + ', ' + (oc > 0 ? 'RIGHT ' : 'LEFT ') + Math.round(Math.abs(oc));
    /* (her reckoning of her own spread, for her danger to our men: each burst's miss about the point, squared, while she
       fires for effect; landing.js) */
    const effect = Sp.state === 'effect';
    if (Sp.state !== 'effect') {
      Sp.off -= 0.85 * oa; Sp.def -= 0.85 * oc / Rt; Sp.adj = (Sp.adj || 0) + 1;
      if (Math.hypot(oa, oc) < (T0.spread || 60) / 2 || Sp.adj >= 3) Sp.state = 'effect';
    }
    B.log.push({ t: sim.time, salvo: rec.salvo, call: Sp.call, off: Sp.off, over: oa > 0 ? 1 : 0, short: oa > 0 ? 0 : 1, hits: 0, miss: Math.round(Math.hypot(ma, mc)), ma: oa, mc: oc, qa, qc, effect, mission: T0.id });
    if (B.log.length > 30) B.log.shift();
  }
  G.spotFall = spotFall; G.judge = judge; G.judgeShore = judgeShore;

  /* ---- a shell meets a hull ---------------------------------------------------------------------------------------

     WHAT IT MEETS  her hull from her own lines (the same sections that float her: hull.ts, each station's half-breadth by
                    height, up from her keel to her deck), and what stands on her deck (her form's tops: turrets, tower,
                    funnel, bridge), each a box in her frame. Each step of the shell's flight is taken into her frame
                    (her attitude, as she lies that instant) and walked in half-metre steps; the first point inside her,
                    found to a few centimetres by halving, is where it struck, and the face it crossed is the plate:
                    her side or her deck, a turret's face, roof or side, the tower's wall.
     THE PLATE      her armour where her form puts it (hull.ts FORM.armour: the belt between the citadel's ends from 1.5 m
                    under her waterline to 3 m over it, the deck over the citadel, the turrets, the tower), elsewhere her
                    plating. Met at an angle, a plate is as thick as the shell's path through it: t / cos(theta).
     PENETRATION    De Marre's law (1886): a plate of thickness e is just perforated at a striking velocity that goes as
                    d^0.75 e^0.7 / m^0.5, so the plate a shell can get through goes as m^0.714 v^1.43 / d^1.07 (m its
                    mass, v its speed, d its calibre). The constant is the battle's own: its 7.62 mm round (12 g) through
                    10 mm of plate at 800 m/s (armor.js, the point its curve passes through), so a ship's armour and a
                    rifle's strike on a hull are the same steel. The big gun's shell gets through 491 mm at its muzzle,
                    330 mm at about 600 m/s. Past 70 degrees off the plate's normal (EST) a shell that cannot get
                    through glances off.
     THROUGH        what is left of its speed (the energy left over the plate's limit: v_r^2 = v^2 - v_limit^2), and an
                    armour-piercing shell bursts after its fuze's delay (0.03 s, EST) wherever that has taken it; one that
                    did not get through breaks up on the plate and bursts there. A destroyer's high explosive bursts on
                    whatever it first touches.
     THE BURST      the battle's (blast: its charge by the cube root, the 122 mm's 2.4 for its 3.8 kg) for what is
                    round it in the battle, and on her own men where each stands (hull.ts crewOutside): the battle's law,
                    125 k (1 - d / 5k) of a man's 100, a quarter of it through a deck between, nothing through armour that
                    held. A turret a shell bursts inside is out of action. The hole is kept on her (v.holes: where, how
                    big, under her waterline or not) for her flooding (the road's next piece). */
  const PLATING = 0.012, THIN = 0.008, DELAY = 0.03, GLANCE = DM.cos(70 * DEG);
  const REF = { m: 0.012, v: 800, d: 0.00762, e: 0.010 };
  /* the plate a shell can get through at a speed (m of the battle's steel) */
  const penOf = (N     , sp        )         => REF.e * Math.pow(N.mass / REF.m, 0.7143) * Math.pow(sp / REF.v, 1.4286) * Math.pow(N.cal / REF.d, -1.0714);
  G.penOf = penOf;
  /* a station's half-breadth at a height over her keel (-1 out of it), as hull.ts builds its ring */
  function hbAt(s     , T        , z        )         {
    if (z < s.zk || z > s.zd + 0.05) return -1;
    if (z <= T) { const Tl = Math.max(0.01, T - s.zk); return s.yw * (1 - Math.pow(clamp((T - z) / Tl, 0, 1), s.q)); }
    return s.yw + (s.ydk - s.yw) * (z - T) / Math.max(0.01, s.zd - T);
  }
  function halfBreadth(H     , x        , z        )         {
    const S = H.st; if (x < S[0].x || x > S[S.length - 1].x) return -1;
    let i = 0; while (i < S.length - 2 && S[i + 1].x < x) i++;
    const a = S[i], c = S[i + 1], f = clamp((x - a.x) / Math.max(1e-6, c.x - a.x), 0, 1);
    const ha = hbAt(a, H.T, z), hc = hbAt(c, H.T, z);
    if (ha < 0 && hc < 0) return -1;
    return (1 - f) * Math.max(0, ha) + f * Math.max(0, hc);
  }
  /* what of her a point of her frame is in: a top's box (its index), her hull (-1), or nothing (null) */
  function partAt(H     , F     , R0     , x        , y        , z        )                {
    const L = R0.L, B = R0.B;
    for (let i = 0; i < (F.top || []).length; i++) {
      const t = F.top[i], xm = (t[0] + t[1]) / 2 * L, z0 = R0.deckAt(xm), hh = t[3] * (t[4] === 'tower' ? 1.3 : 1), yc = (t[5] || 0) * B;
      /* (Recovery: an angled deck's sponson is a plate at her flight deck's height, open under it) */
      const lo = t[4] === 'angled' ? z0 + hh - 0.9 : z0 - 0.05;
      if (x >= t[0] * L && x <= t[1] * L && Math.abs(y - yc) <= t[2] * B && z >= lo && z <= z0 + hh) return i;
    }
    const hb = halfBreadth(H, x, z);
    return hb >= 0 && Math.abs(y) <= hb && z <= R0.deckAt(x) ? -1 : null;
  }
  /* a world point into her frame (the inverse of hullToWorld) */
  function toHull(b     , x        , y        , z        , out          )       {
    const R = b.R, rx = x - b.px, ry = y - b.py, rz = z - b.pz;
    out[0] = R[0] * rx + R[3] * ry + R[6] * rz + b.cgx; out[1] = R[1] * rx + R[4] * ry + R[7] * rz + b.cgy; out[2] = R[2] * rx + R[5] * ry + R[8] * rz + b.cgz;
  }
  const H0 = [0, 0, 0], H1 = [0, 0, 0];
  G.meets = function (sim     , o     , px        , py        , pz        )          {
    const Ls = sim._ships;
    if (!Ls || (o.z > 80 && pz > 80)) return false;
    for (const q of Ls) {
      if (q.editorRemoved || !q._ch || (q.id === o.from && o.t < 1.5)) continue;
      const b = q._ch, R0 = HU.drawRings(q.shipClass), F = HU.FORM[q.shipClass], H = HU.linesOf(q.shipClass);
      if (!R0 || !F || !H) continue;
      const reach = R0.L / 2 + 30, dx = o.x - b.px, dy = o.y - b.py;
      if (dx * dx + dy * dy > reach * reach) continue;
      toHull(b, px, py, pz, H0); toHull(b, o.x, o.y, o.z, H1);
      const len = Math.hypot(H1[0] - H0[0], H1[1] - H0[1], H1[2] - H0[2]), n = Math.max(1, Math.ceil(len / 0.5));
      let f0 = 0, hitF = -1, part                = null;
      for (let k = 1; k <= n; k++) {
        const f = k / n, p = partAt(H, F, R0, H0[0] + (H1[0] - H0[0]) * f, H0[1] + (H1[1] - H0[1]) * f, H0[2] + (H1[2] - H0[2]) * f);
        if (p !== null) { hitF = f; part = p; break; }
        f0 = f;
      }
      if (hitF < 0 || part === null) continue;
      /* to a few centimetres by halving */
      let a = f0, c = hitF;
      for (let i = 0; i < 8; i++) { const m = (a + c) / 2; if (partAt(H, F, R0, H0[0] + (H1[0] - H0[0]) * m, H0[1] + (H1[1] - H0[1]) * m, H0[2] + (H1[2] - H0[2]) * m) !== null) c = m; else a = m; }
      strike(sim, o, q, b, R0, F, H, part, a, c, px, py, pz);
      return o.done;
    }
    return false;
  };
  const SV = [0, 0, 0];
  function strike(sim     , o     , q     , b     , R0     , F     , H     , part        , a        , c        , px        , py        , pz        )       {
    const N = NAT[o.nat], hx = H0[0] + (H1[0] - H0[0]) * c, hy = H0[1] + (H1[1] - H0[1]) * c, hz = H0[2] + (H1[2] - H0[2]) * c;
    const ox = H0[0] + (H1[0] - H0[0]) * a, oy = H0[1] + (H1[1] - H0[1]) * a, oz = H0[2] + (H1[2] - H0[2]) * a;
    /* the face it came in by, and its outward normal in her frame */
    let nx = 0, ny = 0, nz = 0, face = 'side', t = PLATING, kind = 'hull';
    const A = F.armour || {}, L = R0.L, T = R0.T;
    if (part === -1) {
      if (oz > R0.deckAt(ox) - 0.02) { nz = 1; face = 'deck'; const d = A.deck; t = d && hx >= d[1] * L && hx <= d[2] * L ? d[0] : THIN; }
      else { ny = hy >= 0 ? 1 : -1; const bt = A.belt; t = bt && hx >= bt[1] * L && hx <= bt[2] * L && hz - T >= bt[3] && hz - T <= bt[4] ? bt[0] : PLATING; face = t > PLATING ? 'belt' : 'side'; }
    } else {
      const tp = F.top[part], xm = (tp[0] + tp[1]) / 2 * L, z1 = R0.deckAt(xm) + tp[3] * (tp[4] === 'tower' ? 1.3 : 1), yc = (tp[5] || 0) * R0.B;
      kind = tp[4];
      if (oz >= z1 - 0.02) { nz = 1; face = 'roof'; }
      else if (ox > tp[1] * L || ox < tp[0] * L) { nx = ox > xm ? 1 : -1; face = (nx > 0) === (xm >= 0) ? 'face' : 'back'; }
      else { ny = oy > yc ? 1 : -1; face = 'side'; }
      if (kind === 'turret') { const tt = A.turret || [PLATING, THIN, THIN]; t = face === 'roof' ? tt[1] : face === 'face' ? tt[0] : tt[2]; }
      else if (kind === 'tower') t = A.tower || PLATING;
      else t = THIN;
    }
    /* the shell's velocity against her, in her frame */
    const R = b.R, rvx = o.vx - b.vx, rvy = o.vy - b.vy, rvz = o.vz - b.vz;
    const vx = R[0] * rvx + R[3] * rvy + R[6] * rvz, vy = R[1] * rvx + R[4] * rvy + R[7] * rvz, vz = R[2] * rvx + R[5] * rvy + R[8] * rvz;
    const sp = Math.hypot(vx, vy, vz) || 1, cos = Math.abs(vx * nx + vy * ny + vz * nz) / sp;
    const te = t / Math.max(0.05, cos), pen = penOf(N, sp), ap = o.nat === 'heavy';
    const rec      = { t: sim.time, ship: q.id, by: o.from, part: kind, face, plate: t, path: te, pen, speed: sp, angle: DM.atan2(Math.sqrt(Math.max(0, 1 - cos * cos)), cos), x: hx, y: hy, z: hz };
    o.hit = true;
    /* a glance: too oblique to get through, it skids off the face and flies on (its speed along the face kept, its
       speed into the plate turned back by a fifth, EST) */
    if (ap && cos < GLANCE && pen < te) {
      const vn = vx * nx + vy * ny + vz * nz, gx = vx - 1.2 * vn * nx, gy = vy - 1.2 * vn * ny, gz = vz - 1.2 * vn * nz;
      o.vx = b.vx + R[0] * gx + R[1] * gy + R[2] * gz; o.vy = b.vy + R[3] * gx + R[4] * gy + R[5] * gz; o.vz = b.vz + R[6] * gx + R[7] * gy + R[8] * gz;
      hullToWorld(b, ox, oy, oz, SV); o.x = SV[0]; o.y = SV[1]; o.z = SV[2];
      rec.outcome = 'glanced'; q.holes.push(rec); o.hit = false; o.glanced = (o.glanced || 0) + 1;
      if (o.glanced > 1) o.done = true;
      return;
    }
    G.stats.hits++;
    let bx = hx, by = hy, bz = hz, inside = false;
    if (ap && pen >= te) {
      /* through: on for its fuze's delay with what is left of its speed */
      const vr = sp * Math.sqrt(Math.max(0, 1 - Math.pow(te / pen, 2 / 1.4286))), k = vr * DELAY / sp;
      bx = hx + vx * k; by = hy + vy * k; bz = hz + vz * k; inside = true; rec.outcome = 'through';
    } else if (!ap && pen >= te && t <= PLATING) { rec.outcome = 'burst on it'; }
    else rec.outcome = ap ? 'held' : 'burst on it';
    q.holes.push(rec);
    if (q.holes.length > 200) q.holes.shift();
    o.done = true; o.x = px + (o.x - px) * c; o.y = py + (o.y - py) * c; o.z = pz + (o.z - pz) * c;
    burst(sim, o, q, b, R0, F, N, bx, by, bz, inside, part, rec);
    /* (Holed) a hole in her hull for the water: where it went in, and where it burst */
    if (G.onHole) G.onHole(sim, q, rec, N, part, inside, bx, by, bz);
    if (G.spotting !== false) spotFall(sim, o);
    if (G.onLanded) G.onLanded(sim, o, false);
  }
  const BW = [0, 0, 0];
  function burst(sim     , o     , q     , b     , R0     , F     , N     , x        , y        , z        , inside         , part        , rec     )       {
    const k = clamp(2.4 * Math.cbrt(N.burst / 3.8), 0.15, 6), r = 5 * k, deck = R0.deckAt(x);
    hullToWorld(b, x, y, z, BW);
    if (sim.blast) sim.blast({ x: BW[0], y: BW[1], z: BW[2], blastScale: k, owner: null, team: o.team, supportKind: 'artillery', ship: q.id });
    /* a turret it burst inside is out */
    const B = q.battery;
    if (B && part >= 0 && inside) { const m = B.mounts.find((mm     ) => mm.top === part); if (m && !m.out) { m.out = true; rec.out = 'turret ' + (m.j + 1); } }
    /* her men where each stands */
    const men = sim.crewOutside ? sim.crewOutside(q, []) : [];
    for (const m of men) {
      const c = m.c, i = (q.crew || []).indexOf(c);
      if (i < 0 || c.condition === 'Dead') continue;
      const mz = m.f + 1.0, d = Math.hypot(m.x - x, m.y - y, mz - z);
      if (d >= r) continue;
      /* what is between: armour that held keeps everything out of what it encloses; a deck, three quarters of it */
      const box = partAt(HU.linesOf(q.shipClass), F, R0, m.x, m.y, m.f + 0.5);
      const armoured = box !== null && box >= 0 && (F.top[box][4] === 'turret' || F.top[box][4] === 'tower');
      if (armoured && !(inside && box === part)) continue;
      const through = inside && z < deck - 0.3 && mz > deck ? 0.25 : 1;
      const sev = (1 - d / r) * 1.25 * k * through;
      if (sev > 0.01 && sim.injureCrew) sim.injureCrew(q, i, sev, 'a shell burst ' + Math.round(d) + ' m from him', null);
    }
  }
  G.partAt = partAt; G.toHull = toHull; G.halfBreadth = halfBreadth;
  /* (Ship to shore) a point ashore: the director's work for it. The point is on her chart and her own place she knows,
     so no readings and no plot: the solution to the point and her spotter's correction (along the line from her battery
     to it, and across), worked anew every SOLVE seconds and run on at its rates between; ranging, each salvo waits on the
     spot of the last (or 30 s), and for effect she fires at the mission's rate (every, s) or as fast as her guns load. */
  function shoreDirect(sim     , v     , b     , B     , dt        )       {
    const T0 = B.shore, gun = B.mounts.find((m     ) => !m.out) || B.mounts[0];
    if (T0.until != null && sim.time >= T0.until) { B.shore = null; B.order = null; return; }
    const go = man(v, 'Gunnery officer', 0);
    const mid = B.mounts.reduce((a        , m     ) => a + m.x, 0) / B.mounts.length;
    hullToWorld(b, mid, 0, gun.z, DW);
    const from = [DW[0], DW[1], DW[2]], u = [b.vx, b.vy, 0];
    const Sp = B.spot || (B.spot = { off: 0, def: 0, lo: null, hi: null, step: 0, state: 'ranging', last: null });
    const O0 = B.order;
    if (O0 && O0.target === 'shore' && O0.mission === T0.id && sim.time < B.solveAt && Sp.off === O0.off && Sp.def === O0.def) {
      O0.az += O0.azRate * dt; O0.el += O0.elRate * dt; O0.fx = from[0]; O0.fy = from[1];
    } else {
      const met = SH.metOf ? SH.metOf(sim, { kind: 'gun' }, { x: v.x, y: v.y }) : { x: 0, y: 0, z: 0 };
      const br = DM.atan2(T0.y - from[1], T0.x - from[0]), R = Math.hypot(T0.x - from[0], T0.y - from[1]) + Sp.off, b2 = br + Sp.def;
      const aim = { x: from[0] + R * DM.cos(b2), y: from[1] + R * DM.sin(b2), z: T0.z || 0 };
      const sol = solve(sim, v, gun.nat, from, u, aim, met);
      if (!sol) { B.order = null; B.why = 'out of range'; return; }
      const prev = O0 && O0.target === 'shore' && O0.mission === T0.id ? O0 : null, span = prev ? sim.time - prev.at : 0, ok = prev && span > 0.5 && span < 3 * SOLVE;
      B.order = { az: sol.az, el: sol.e, range: sol.D, tof: sol.t, x: aim.x, y: aim.y, fx: from[0], fy: from[1], by: 'director', target: 'shore', mission: T0.id,
        at: sim.time, az0: sol.az, el0: sol.e, azRate: ok ? wrap(sol.az - prev.az0) / span : 0, elRate: ok ? (sol.e - prev.el0) / span : 0, off: Sp.off, def: Sp.def };
      B.solveAt = sim.time + SOLVE;
    }
    B.why = null; B.seen = true;
    if (!B.call && !B.hold && able(sim, go)) {
      const last = B.fired.length ? B.fired[B.fired.length - 1] : null;
      const spotted = !last || Sp.last === last.salvo || sim.time - last.t > 30;
      const gap = Sp.state === 'effect' ? (T0.every || 3) : 3;
      if ((Sp.state === 'effect' || spotted) && (!last || sim.time - last.t > gap)) B.call = { at: sim.time };
    }
  }
  let shoreN = 0;
  /* Give her battery a point ashore to fire on (or none): x, y, z (m), every (s, for effect), until (the battle's time),
     spread (m, how far either side of the line her spotter will judge a burst), name. A new point starts a new bracket. */
  P.shoreMission = function (           v     , o     )      {
    const B = v && (v.battery || batteryOf(this, v)); if (!B) return null;
    if (!o) { B.shore = null; B.order = null; return null; }
    B.shore = { id: ++shoreN, x: o.x, y: o.y, z: o.z != null ? o.z : (this.heightAt ? this.heightAt(o.x, o.y) : 0), every: o.every || 0, until: o.until != null ? o.until : null, spread: o.spread || 60, name: o.name || 'the target' };
    B.spot = { off: 0, def: 0, lo: null, hi: null, step: 0, state: o.effect ? 'effect' : 'ranging', last: null }; B.order = null; B.solveAt = 0; B.hold = false;
    return B.shore;
  };
  G.shoreDirect = shoreDirect;

  /* the director's work each step: the target, the readings, the plot, the solution, the salvos */
  G.direct = function (sim     , v     , b     , B     , dt        )       {
    /* (an order laid by hand stands until it is let go: P.layBattery(v, null)) */
    if (B.order && B.order.by === 'hand') return;
    /* (Ship to shore) a point ashore she was given comes before any ship she might see */
    if (B.shore) { shoreDirect(sim, v, b, B, dt); return; }
    const gun = B.mounts.find((m     ) => !m.out) || B.mounts[0];
    const dl = man(v, 'Director layer', 0), rt = man(v, 'Rangetaker', 0), go = man(v, 'Gunnery officer', 0);
    B.control = able(sim, dl) && able(sim, rt) ? 'director' : 'local';
    /* the eye: the director's glass, or (under local control) the first turret still in action, its officer's */
    const local = B.control === 'local', eyeM = local ? B.mounts.find((m     ) => !m.out && able(sim, man(v, 'Turret officer', m.j))) : null;
    if (local && !eyeM) { B.order = null; return; }
    const E0 = local ? { x: eyeM.x, y: eyeM.y, z: eyeM.z + 2, base: MOUNT[eyeM.nat] === MOUNT.heavy ? 8 : 2 } : B.director;
    hullToWorld(b, E0.x, E0.y, E0.z, DW);
    const ex = DW[0], ey = DW[1], ez = DW[2];
    /* the target: the one she was given, or the nearest enemy ship she can see */
    let t = B.target != null ? sim.vehicles.find((q     ) => q.id === B.target) : null;
    if (t && (t.editorRemoved || !t.ship)) t = null;
    if (!t) {
      let best = Infinity;
      for (const q of sim._ships) if (q !== v && q.team !== v.team && !q.editorRemoved && q._ch && sees(sim, ex, ey, ez, q)) {
        const d = Math.hypot(q.x - v.x, q.y - v.y); if (d < best) { best = d; t = q; }
      }
      if (t && B.target !== t.id) { B.target = t.id; B.plot = { pts: [], next: sim.time }; B.spot = { off: 0, def: 0, lo: null, hi: null, step: 0, state: 'ranging', last: null }; }
    }
    if (!t) { B.order = null; return; }
    const seen = sees(sim, ex, ey, ez, t);
    B.seen = seen;
    /* a reading */
    const Pl = B.plot || (B.plot = { pts: [], next: sim.time });
    const reader = local ? man(v, 'Turret officer', eyeM.j) : rt;
    if (seen && sim.time >= Pl.next && able(sim, reader)) {
      Pl.next = sim.time + RANGE;
      const R = Math.hypot(t.x - ex, t.y - ey), d0 = (3 + 6 * (1 - skill(sim, reader, 'observation'))) * 1e-6;
      const Rm = R + gauss(B.T) * R * R * d0 / E0.base, bm = DM.atan2(t.y - ey, t.x - ex) + gauss(B.T) * hand(sim, local ? man(v, 'Trainer', eyeM.j) : dl);
      Pl.pts.push({ t: sim.time, x: ex + Rm * DM.cos(bm), y: ey + Rm * DM.sin(bm), R: Rm });
      if (Pl.pts.length > PLOTN) Pl.pts.shift();
      Pl.R = Rm; Pl.sd = R * R * d0 / E0.base;
    }
    if (!Pl.pts.length) { B.order = null; return; }
    /* the plot: a straight line through the points against time (least squares), or where she was with one */
    const P0 = Pl.pts, n = P0.length;
    let tm = 0, xm = 0, ym = 0; for (const p of P0) { tm += p.t / n; xm += p.x / n; ym += p.y / n; }
    let stt = 0, stx = 0, sty = 0; for (const p of P0) { stt += (p.t - tm) * (p.t - tm); stx += (p.t - tm) * (p.x - xm); sty += (p.t - tm) * (p.y - ym); }
    const vx = n >= 3 && stt > 1 ? stx / stt : 0, vy = n >= 3 && stt > 1 ? sty / stt : 0;
    Pl.vx = vx; Pl.vy = vy; Pl.course = DM.atan2(vy, vx); Pl.speed = Math.hypot(vx, vy);
    /* the solution: from her battery's middle, her way under it, run on by the time of flight twice */
    const mid = B.mounts.reduce((a        , m     ) => a + m.x, 0) / B.mounts.length;
    hullToWorld(b, mid, 0, gun.z, DW);
    const from = [DW[0], DW[1], DW[2]], u = [b.vx, b.vy, 0];
    const Sp = B.spot || (B.spot = { off: 0, def: 0, lo: null, hi: null, step: 0, state: 'ranging', last: null });
    /* worked anew every SOLVE seconds, a new reading or the spotter's correction; between, the computer runs the last
       solution on at the rates the last two gave (the order moves smoothly, as a fire-control computer's does) */
    const O0 = B.order;
    if (O0 && O0.by === 'director' && O0.target === t.id && sim.time < B.solveAt && Pl.pts.length === B.solvedN && Sp.off === O0.off && Sp.def === O0.def) {
      O0.az += O0.azRate * dt; O0.el += O0.elRate * dt; O0.x += vx * dt; O0.y += vy * dt; O0.fx = from[0]; O0.fy = from[1];
    } else {
      const met = SH.metOf ? SH.metOf(sim, { kind: 'gun' }, { x: v.x, y: v.y }) : { x: 0, y: 0, z: 0 };
      let tof = 0, sol      = null, aim      = null;
      for (let i = 0; i < 2; i++) {
        const at = sim.time + tof - tm;
        const px = xm + vx * at, py = ym + vy * at, br = DM.atan2(py - from[1], px - from[0]);
        /* the spotter's correction: along the line of fire and across it */
        const R = Math.hypot(px - from[0], py - from[1]) + Sp.off, b2 = br + Sp.def;
        aim = { x: from[0] + R * DM.cos(b2), y: from[1] + R * DM.sin(b2), z: 0 };
        sol = solve(sim, v, gun.nat, from, u, aim, met);
        if (!sol) break;
        tof = sol.t;
      }
      if (!sol) { B.order = null; B.why = 'out of range'; return; }
      const prev = O0 && O0.by === 'director' && O0.target === t.id ? O0 : null, span = prev ? sim.time - prev.at : 0, ok = prev && span > 0.5 && span < 3 * SOLVE;
      B.order = { az: sol.az, el: sol.e, range: sol.D, tof: sol.t, x: aim.x, y: aim.y, fx: from[0], fy: from[1], by: 'director', target: t.id,
        at: sim.time, az0: sol.az, el0: sol.e, azRate: ok ? wrap(sol.az - prev.az0) / span : 0, elRate: ok ? (sol.e - prev.el0) / span : 0, off: Sp.off, def: Sp.def };
      B.solveAt = sim.time + SOLVE; B.solvedN = Pl.pts.length;
    }
    B.why = null;
    /* the salvos: ranging waits on the spot of the last; once straddled, as fast as the guns load */
    if (!B.call && !B.hold && seen && able(sim, go)) {
      const last = B.fired.length ? B.fired[B.fired.length - 1] : null;
      const spotted = !last || Sp.last === last.salvo || sim.time - last.t > 50;
      const waitOK = Sp.state === 'effect' ? true : spotted;
      if (waitOK && (!last || sim.time - last.t > 3)) B.call = { at: sim.time };
    }
  };

  /* ---- under fire: her captain chases the salvos -------------------------------------------------------------------

     A ship that holds her course is a straight line for the enemy's plot, and his straight line through it is then
     perfect. Her captain (or whoever has the bridge: the officer of the watch) does what captains did: when a salvo
     comes down close (within 500 m of her, EST), he turns toward where it fell, 30 degrees off her course (EST), since
     the enemy's next salvo, corrected from it, will fall somewhere else; after a minute without another (EST) he comes
     back to the course he was on. He alters no more than once in 40 s (EST: a ship takes that to answer her helm). */
  function underFire(sim     , v     )       {
    const H0 = v.helm, b = v._ch;
    if (!H0 || !b) return;
    const cap = man(v, 'Captain', 0) || man(v, 'Master', 0), oow = man(v, 'Officer of the watch', 0);
    if (!able(sim, cap) && !able(sim, oow)) return;
    const K = sim._splashes;
    let near      = null;
    for (let i = K ? K.length - 1 : -1; i >= 0; i--) {
      const s = K[i];
      if (sim.time - s.t > 1.5) break;
      const from = sim.vehicles.find((q     ) => q.id === s.from);
      if (!from || from.team === v.team || s.seen === v.id) continue;
      if (Math.hypot(s.x - v.x, s.y - v.y) < 500) { near = s; s.seen = v.id; break; }
    }
    const W0 = H0.dodge || (H0.dodge = { base: null       , at: -1e9, last: -1e9 });
    if (near) {
      W0.last = sim.time;
      if (sim.time - W0.at > 40) {
        if (W0.base == null) W0.base = H0.course;
        const side = wrap(DM.atan2(near.y - v.y, near.x - v.x) - (v.angle || 0)) > 0 ? 1 : -1;
        H0.course = W0.base + side * 30 * DEG; W0.at = sim.time; H0.why = 'turning for the fall of shot';
      }
    } else if (W0.base != null && sim.time - W0.last > 60 && sim.time - W0.at > 40) {
      H0.course = W0.base; W0.base = null; W0.at = sim.time; H0.why = 'back on her course';
    }
  }
  G.underFire = underFire;

  if (E && E.system) {
    E.system({
      name: 'gunnery.helm', reads: ['water.splashes', 'vehicles.ships', 'units.crew'], writes: ['vehicles.helm'],
      when: (sim     ) => on() && !!(sim._splashes && sim._splashes.length && sim._ships),
      run(sim     ) { for (const v of sim._ships) if (!v.editorRemoved && v.helm) underFire(sim, v); }
    });
    E.system({
      name: 'gunnery.lay', reads: ['vehicles.ships', 'chassis.bodies', 'units.crew'], writes: ['vehicles.battery', 'rounds.sea'],
      when: (sim     ) => on() && !!(sim._ships && sim._ships.length),
      run(sim     , dt        ) {
        for (const v of sim._ships) {
          if (v.editorRemoved || !v._ch || !HU.FORM[v.shipClass] || !HU.FORM[v.shipClass].guns) continue;
          const B = batteryOf(sim, v), b = v._ch;
          if (!B) continue;
          if (G.direct) G.direct(sim, v, b, B, dt);
          for (const m of B.mounts) layStep(sim, v, b, B, m, dt);
          fireStep(sim, v, b, B);
        }
      }
    });
    E.system({
      name: 'gunnery.shells', reads: ['rounds.sea', 'water.waves', 'weather.wind'], writes: ['rounds.sea', 'water.splashes'],
      when: (sim     ) => on() && !!(sim._seaShells && sim._seaShells.length),
      run(sim     , dt        ) { shellsStep(sim, dt); }
    });
  }

  /* ---- by hand (and the director's own orders, below) ------------------------------------------------------------ */

  /* lay her battery on a bearing and an elevation in the world (rad), and call a salvo */
  P.layBattery = function (           v     , az               , el         , range         )      {
    const B = batteryOf(this, v); if (!B) return null;
    B.order = az == null ? null : { az, el: el || 0, range: range || 0, by: 'hand' };
    return B;
  };
  P.callSalvo = function (           v     )      {
    const B = batteryOf(this, v); if (!B || B.call) return null;
    B.call = { at: this.time };
    return B.call;
  };
  G.batteryOf = batteryOf; G.layStep = layStep; G.fireStep = fireStep; G.shellsStep = shellsStep; G.man = man; G.skill = skill;
  G.gauss = gauss; G.able = able; G.NAT = NAT; G.wrap = wrap;
  root.CinderGunnery = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
