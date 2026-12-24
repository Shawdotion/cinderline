/* GENERATED from src/airmen.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* airmen.ts (Wings 7.18, the silk): men leaving a lost aircraft, falling, under their canopies, and on the ground.

   A man aboard an aircraft that is lost, and still alive to know it, gets out if he has the height; then he is a body of
   his own, moved by the forces on him, and on the ground a man of his own, until he is taken, reaches his own side, or the
   fight ends. Every figure is EST unless it says otherwise.

   GETTING OUT
     WHEN       A fighter's pilot, his aircraft burning, broken, rammed, its elevator or ailerons cut, or its engine
                seized with height to spare: he decides (the best at once, the untrained after some seconds of trying
                to save it) and gets out, if he is still over 120 m when he is free of his harness; a pilot struck by a
                round is out of it. A ship's crew go when she burns, at her captain's word, while she is over 60 m. A
                fighter in the player's hands goes when he says.
     HOW        The Spitfire's way out: the hood slid back, the harness and the leads undone, over the side. It takes him
                `exit` seconds (the best 4, the untrained 10), and he cannot move while more than 3 g holds him in his
                seat. The seasoned and the best roll her on her back and drop out; the rest climb out the right way up.
                Out of the cockpit he keeps the aircraft's velocity and is at once slowed by the air while it is not, so
                he is swept aft: his path past the tail is flown against the aircraft's own strike volumes (wings.ts),
                and a man who meets the tailplane or the fin is hurt by it, and knocked senseless at more than 15 m/s.
                Out of an upright aircraft he falls through the tail's path; out of an inverted one, away from it.
   FALLING AND THE CANOPY
                A man falling is a point mass under his weight and his drag, (rho / 2) C_d A V^2, his C_d A 0.45 m^2
                tumbling and 0.75 spread out (the seasoned spread out): about 55 m/s at the bottom of his fall at sea
                level. He pulls his ripcord three seconds out, at once if he is low, and, if he is seasoned and high,
                falls free to 1,000 m first (out of the fight, and into air he can breathe); a static line opens a ship
                man's canopy as it pays out. A canopy fills over a set length of the air passing it, about eight of its
                diameters (Knacke's for a flat circular canopy), its drag area growing as the square of the length passed
                over that: the faster he falls the sooner it fills, and the shock of the opening is the physics' own. Full, a 24 ft (7.32 m)
                seat-type canopy has a C_d of 0.78 on its 42 m^2, and brings a man down at about 6.5 m/s at sea level.
   LANDING      Over about 7 m/s he is hurt: a sprain, over 9 a broken leg, over 12 both; over 25 he is killed. In a wood
                (7.19) his canopy catches in the crowns and he climbs down.
   ON THE GROUND
                He gets free of his harness (the best in 20 s, the untrained in 40; half as long again hurt). Men who
                watched his canopy come down know where he landed, as well as they saw it reach the ground. He makes for
                his own side, walking (a hurt man slower), his way bent round the enemy he knows of; near them he crawls;
                seeing men coming he runs or goes to ground (four minutes of running in him, back at a third of the rate
                walking: theirs the same). The two enemies nearest go to where he was last known to be, search 60 m round
                it for two minutes from the first one's getting there, and give up; reaching him, they take him, though a
                man caught by one alone may fight him off and run (one in ten untrained, one in two of the best). His own
                side's two nearest go out to bring him in in the same way; a man within 30 m of his own side is safe.
   FIELDCRAFT (7.19)
                Over a fight's country (airground.ts) and under its sky, men see one another by the battle's own eye (the
                light, the eye and the ground, below), and he knows the enemy only by what he has seen and heard of them.
                By his skill he keeps to cover and out of their sight in choosing his way, creeps where they could see
                him, lies up by day in a wood or a standing crop away from where they saw him land and goes on in the
                dark, and bolts on seeing men coming more or less often (the untrained mostly, the best hardly ever).
                Hedges are crossed at their gates or forced (20 s).
   Nothing here flies an aircraft but its leaving pilot's hands. Determinism: each man's own seeded sequence. */
(function (root     ) {
  'use strict';

  const W = root.CinderWings, AR = root.CinderAirRounds, AIR = root.CinderAir, DM = root.CinderDMath;
  if (!W || !AIR || !DM) return;
  const PI = Math.PI, DEG = PI / 180, DT = 1 / 60;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  /* the canopies: a fighter pilot's seat type (24 ft), and the static-line canopy of the ships' crews (the Guardian
     Angel's kind, 30 ft) */
  const KIT                      = {
    seat: { D: 7.32, Cd0: 0.78, nf: 8, m: 9, line: 0 },
    angel: { D: 9.1, Cd0: 0.75, nf: 8, m: 14, line: 1 },
  };
  const MAN = { m: 80, CdA: 0.45, CdAspread: 0.75 };
  const SK = {
    decide: [4, 2.5, 1.5, 1], exit: [10, 7, 5, 4], free: [40, 32, 25, 20], spread: [0, 0, 1, 1], invert: [0, 0, 1, 1], holdHigh: [0, 0, 1, 1],
    fight: [0.1, 0.2, 0.35, 0.5],
    /* fieldcraft (7.19): how closely he looks; how much he weighs cover and being seen in choosing his way; whether he lies
       up for the dark by day; the chance he bolts on seeing men coming (EST) */
    obs: [0.75, 0.9, 1.05, 1.2], cover: [0, 0.6, 1.2, 1.6], lieUp: [0, 0, 1, 1], bolt: [0.7, 0.4, 0.15, 0.05],
  };
  const sk = (k                 , s        ) => SK[k][clamp(Math.round(s), 0, 3)];
  /* sight on the ground (m), by what he is doing; the time an enemy in range takes to see him (s); the search */
  const SEE                         = { run: 400, walk: 300, crawl: 120, still: 40, canopy: 800 };
  const SEEK = { tau: 3, alarm: 250, closeStill: 150, safe: 30, take: 5, radius: 60, give: 120, pace: 1.6, run: 2.6, crawl: 0.4 };
  function rng(seed        ) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const CB = new Float64Array(9);
  function toBody(b     , n        , e        , d        )           { const C = W.dcm(b, CB); return [C[0] * n + C[3] * e + C[6] * d, C[1] * n + C[4] * e + C[7] * d, C[2] * n + C[5] * e + C[8] * d]; }
  function toNED(b     , x        , y        , z        )           { const C = W.dcm(b, CB); return [C[0] * x + C[1] * y + C[2] * z, C[3] * x + C[4] * y + C[5] * z, C[6] * x + C[7] * y + C[8] * z]; }
  function pointOf(b     , x        , y        , z        )           { const v = toNED(b, x - b.cgx, y - b.cgy, z - b.cgz); return [b.n + v[0], b.e + v[1], b.d + v[2]]; }
  const say = (f     , who        , what        ) => f.log.push({ t: +f.t.toFixed(2), who, what });

  /* ---- getting out ------------------------------------------------------------------------------------------------- */
  /* has her pilot been struck? (his vital's own count of strikes: b.out is written by a collision too) */
  function pilotHit(b     )          {
    for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'vital' && e.fig.kind === W.VITAL.pilot && b.s[e.off] > 0) return true;
    return false;
  }
  /* Is this aircraft lost to the man flying it, and is he alive to know it? */
  function lost(u     , agl        )                {
    const b = u.F.b;
    if (u.kind === 'plane') {
      if (pilotHit(b)) return null;                                 /* (hit himself: out of it) */
      if (b.burning != null) return 'on fire';
      if (b.broken != null) return 'breaking up';
      if (u.collided) return 'rammed';
      if (b.cut && (b.cut[0] || b.cut[1])) return 'her controls cut';
      if (u.engine && W.engineHealth(b, u.engine) < 0 && agl > 300) return 'her engine seized';
      return null;
    }
    if (u.alight && Object.keys(u.alight).length > 0) return 'burning';
    return null;
  }
  /* a ship's control-car crew still standing: eight, less one for each strike that got into the car */
  function carCrew(b     )         {
    for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'vital' && e.fig.kind === W.VITAL.crew && P.id === 'car') return Math.max(0, 8 - b.s[e.off]);
    return 8;
  }
  /* Each step, before the crews decide. True while a pilot is getting out (his hands are on the harness, so the fight's
     AI leaves the aircraft alone). */
  function aboard(f     , u     )          {
    const b = u.F.b, t = f.t, agl = -b.d - f.ground(b.e, b.n);
    if (u.abandoned) return false;
    if (u.F.crashed) {
      if (u.leave) {
        u.abandoned = true;
        const n = u.kind === 'plane' ? 1 : u.leave.list ? u.leave.list.length : carCrew(b) + ((u.man && u.man.guns) || []).filter((g     ) => b.s[g.off + 6] > 0).length;
        if (n) say(f, u.id, u.kind === 'plane' ? 'her pilot went down with her' : n + ' of her crew went down with her');
      }
      return false;
    }
    /* (a fighter in the player's hands goes when he says, B in the page, and not before) */
    if (u.script && !u.bail) return false;
    if (!u.leave) {
      const why = u.bail ? (u.kind === 'plane' && pilotHit(b) ? null : lost(u, agl) || 'by his own choice') : lost(u, agl);
      if (!why) return false;
      const s = u.man ? u.man.skill : 1;
      u.leave = { why, at: t + (u.bail ? 0 : sk('decide', s)), exit: sk('exit', s), done: 0, invert: !!sk('invert', s), s, seed: 31337 + f.units.indexOf(u) * 101 };
      return false;
    }
    const L = u.leave;
    /* (a pilot struck while he decides or climbs out is out of it, and stays with her) */
    if (u.kind === 'plane' && pilotHit(b)) { u.abandoned = true; return false; }
    if (t < L.at) return false;                                     /* (still trying to save her) */
    const h = u.F.hands;
    h.fire = 0; h.throttle = 0;
    if (u.kind === 'plane') {
      /* (the best roll her on her back, the stick a touch forward; the rest hold her wings level) */
      const E = W.eulerOf(b), qd = 0.5 * (b.rho > 0 ? b.rho : 1.225) * b.tas * b.tas, arm = qd > 4200 ? 4200 / qd : 1;
      const err = L.invert ? (PI - Math.abs(E.phi)) * (E.phi >= 0 ? 1 : -1) : -E.phi;
      h.roll = clamp(2 * err - 0.5 * b.p, -arm, arm); h.pitch = L.invert ? -0.15 : 0; h.yaw = 0;
      if (b.nz < 3 && b.nz > -2.5) L.done += DT;                    /* (held in his seat while the g is over 3) */
      const over = !L.invert || Math.abs(E.phi) > 120 * DEG || L.done > L.exit + 3;
      if (L.done >= L.exit && over && agl < 120) { u.abandoned = true; h.roll = 0; h.pitch = 0; say(f, u.id + '\'s pilot', 'is out of his harness but too low to go: he stays with her'); return false; }
      if (L.done >= L.exit && over) {
        out(f, u, 'pilot', u.id + '\'s pilot', [-0.55, L.invert ? 0 : 0.6, -0.9], L.invert ? [0, 0, -1.2] : [0, 1.5, -1.5], 'seat', L.s, L.seed);
        u.abandoned = true; h.roll = 0; h.pitch = 0; b.out = b.out || 'abandoned'; if (!u.dead) u.dead = 'abandoned';
        return false;
      }
      return true;
    }
    /* a ship: her car crew go one by one from the car's doors, her gunners from their guns (the top gunner by the
       ladder down through the hull, 25 s) */
    if (!L.list) {
      L.list = [];
      const crew = carCrew(b);
      for (let k = 0; k < crew; k++) { const sd = k % 2 ? 1 : -1; L.list.push({ who: u.id + '\'s crewman ' + (k + 1), at: [21 - 1.5 * (k >> 1), 1.4 * sd, 13.4], push: [0, 1.2 * sd, 0.3], at0: 0 }); }
      for (const g of (u.man && u.man.guns) || []) if (b.s[g.off + 6] > 0) {
        const top = g.at[2] < 0;
        L.list.push({ who: u.id + '\'s gunner (' + g.id + ')', at: top ? [19, -1.4, 13.4] : [g.at[0] - 0.5, 1.0, g.at[2] + 0.6], push: top ? [0, -1.2, 0.3] : [0, 1.2, 0.3], at0: top ? t + 25 : 0 });
      }
      L.next = t;
    }
    if (t >= L.next && agl < 60 && L.list.length) { say(f, u.id, L.list.length + ' of her crew too low to go: they stay with her'); L.list.length = 0; }
    if (t >= L.next) {
      const k = L.list.findIndex((c     ) => t >= c.at0);
      if (k >= 0) { const c = L.list.splice(k, 1)[0]; out(f, u, 'crew', c.who, c.at, c.push, 'angel', 1, L.seed + 7 * L.list.length + 1); L.next = t + 1.6; }
    }
    if (!L.list.length) u.abandoned = true;
    return false;
  }
  /* A man out of his aircraft at a point of its reference axes, pushed off at `push` (m/s, body axes): his path past the
     tail flown for the next 1.5 s against the aircraft's volumes, the aircraft taken to go on as it is. */
  function out(f     , u     , role        , who        , at          , push          , kit        , s        , seed        )       {
    const b = u.F.b, p = pointOf(b, at[0], at[1], at[2]), v = toNED(b, push[0], push[1], push[2]);
    const a      = { id: who, side: u.side, from: u.id, role, kit, skill: s, n: p[0], e: p[1], d: p[2], vn: b.vn + v[0], ve: b.ve + v[1], vd: b.vd + v[2],
      state: 'falling', t0: f.t, pullAt: 0, fill0: 0, tf: 0, V0: 0, fill: 0, peakG: 0, struck: null, hurt: null, r: rng(seed), freeAt: 0,
      known: null, friendKnown: null, hunters: [], helpers: [], move: 'still', speed: 0 };
    say(f, who, 'gets out (' + (u.leave ? u.leave.why : 'lost') + ')');
    if (u.kind === 'plane') {
      const q = { n: a.n, e: a.e, d: a.d, vn: a.vn, ve: a.ve, vd: a.vd }, r0 = toBody(b, q.n - b.n, q.e - b.e, q.d - b.d);
      let prev = [r0[0] + b.cgx, r0[1] + b.cgy, r0[2] + b.cgz];
      for (let k = 1; k <= 90 && !a.struck; k++) {
        fall(q, MAN.CdA, KIT[kit].m, DT, f);
        const tt = k * DT, r = toBody(b, q.n - (b.n + b.vn * tt), q.e - (b.e + b.ve * tt), q.d - (b.d + b.vd * tt)), cur = [r[0] + b.cgx, r[1] + b.cgy, r[2] + b.cgz];
        for (const S of W.shapesOf(b.af)) {
          if (!/^tail|^fin/.test(S.name) || !AR || !AR.cross(S, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2]) || AR.XO.t1 < 0 || AR.XO.t1 > 1) continue;
          const sp = Math.hypot(q.vn - b.vn, q.ve - b.ve, q.vd - b.vd);
          a.struck = { by: S.name, speed: sp, senseless: sp > 15 };
          a.hurt = sp > 15 ? 'struck by the tail' : 'bruised by the tail';
          say(f, who, 'strikes the ' + (S.name === 'fin' ? 'fin' : 'tailplane') + ' going out, at ' + sp.toFixed(0) + ' m/s' + (sp > 15 ? ': senseless' : ''));
          break;
        }
        prev = cur;
      }
    }
    const K = KIT[kit], agl = -a.d - f.ground(a.e, a.n);
    /* the ripcord: a static line as it pays out; a senseless man never; a low man at once; the seasoned and high fall free
       to 1,000 m; the rest count three */
    if (K.line) a.pullAt = f.t + 0.6;
    else if (a.struck && a.struck.senseless) a.pullAt = Infinity;
    else if (agl < 400) a.pullAt = f.t + 0.8;
    else if (sk('holdHigh', s) && agl > 1800) a.pullAt = -1;
    else a.pullAt = f.t + 3;
    (f.airmen || (f.airmen = [])).push(a);
  }

  const TREES = { down: 90, twist: 0.2 };
  /* ---- the fall --------------------------------------------------------------------------------------------------------- */
  const AT      = {};
  /* one step (h s) of a man of drag area CdA (m^2) carrying kit of mass mk (kg): his weight and his drag in the air moving
     with the wind, the fight's own air (its place's, one air: airfight.ts f.air) or the standard day's; returns the
     drag's pull in g (what he feels) */
  function fall(q     , CdA        , mk        , h        , f     )         {
    const hASL = -q.d + (f.datum || 0), A = f.air ? f.air(hASL, f.t, AT) : AIR.at(hASL, 0, AT), m = MAN.m + mk;
    const un = q.vn - (f.wind ? f.wind[0] : 0), ue = q.ve - (f.wind ? f.wind[1] : 0), ud = q.vd;
    const V = Math.sqrt(un * un + ue * ue + ud * ud), k = 0.5 * A.rho * CdA * V / m;
    q.vn -= k * un * h; q.ve -= k * ue * h; q.vd += (AIR.G0 - k * ud) * h;
    q.n += q.vn * h; q.e += q.ve * h; q.d += q.vd * h;
    return k * V / AIR.G0;
  }
  function inAir(f     , a     , h        )       {
    const t = f.t, K = KIT[a.kit], CdA0 = K.Cd0 * PI * K.D * K.D / 4, agl = -a.d - f.ground(a.e, a.n);
    if (a.state === 'falling') {
      if (a.pullAt === -1 && agl < 1000) a.pullAt = t;
      if (a.pullAt >= 0 && t >= a.pullAt) {
        a.state = 'opening'; a.fill0 = t; a.V0 = Math.max(5, Math.hypot(a.vn, a.ve, a.vd)); a.sf = 0;
        if (!K.line) say(f, a.id, 'pulls his ripcord at ' + Math.round(agl) + ' m, falling at ' + a.V0.toFixed(0) + ' m/s');
      } else fall(a, sk('spread', a.skill) && t - a.t0 > 2 ? MAN.CdAspread : MAN.CdA, K.m, h, f);
    }
    if (a.state === 'opening' || a.state === 'canopy') {
      /* (filled by the length of air that has passed it, not by the clock: a man slowing as it fills fills it slower) */
      if (a.state === 'opening') { a.sf += Math.hypot(a.vn - (f.wind ? f.wind[0] : 0), a.ve - (f.wind ? f.wind[1] : 0), a.vd) * h; a.fill = Math.min(1, a.sf / (K.nf * K.D)); }
      else a.fill = 1;
      const gs = fall(a, MAN.CdA + CdA0 * a.fill * a.fill, K.m, h, f);
      if (gs > a.peakG) a.peakG = gs;
      if (a.state === 'opening' && a.fill >= 1) { a.state = 'canopy'; say(f, a.id, 'his canopy is open (' + (t - a.fill0).toFixed(1) + ' s, ' + a.peakG.toFixed(1) + ' g)'); }
    }
    const g = f.ground(a.e, a.n);
    if (-a.d > g) return;
    const v = Math.hypot(a.vn, a.ve, a.vd);
    { const hv = Math.hypot(a.vn, a.ve) || 1; a.land = { n: a.n, e: a.e, dn: a.vn / hv, de: a.ve / hv }; }
    a.d = -g; a.vn = a.ve = a.vd = 0; a.landV = v; a.landT = t;
    if (v > 25) { a.state = 'dead'; say(f, a.id, 'is killed, falling at ' + v.toFixed(0) + ' m/s'); return; }
    /* (in a wood his canopy catches in the crowns and leaves him hanging: he gets free and climbs down, about a minute and a
       half, and a man who drops the last few metres turns his ankle one time in five, EST) */
    const inTrees = !!(f.country && f.country.coverAt(a.e, a.n).wood);
    /* (into the trees the branches break his fall unless he comes fast; the drop at the end is its own hazard) */
    let hurt = v > 12 ? 'both legs broken' : v > 9 ? 'a broken leg' : !inTrees && v > 6.5 + 1.5 * a.r() ? 'a sprained ankle' : null;
    if (hurt) a.hurt = a.hurt ? a.hurt + ' and ' + hurt : hurt;
    a.state = 'down'; a.freeAt = t + sk('free', a.skill) * (a.hurt ? 1.5 : 1) + (inTrees ? TREES.down : 0);
    if (inTrees) { a.treeUntil = a.freeAt; a.treeTwist = a.r() < TREES.twist; }
    say(f, a.id, (inTrees ? 'comes down in the trees, his canopy caught in the crowns' : 'lands') + ' at ' + v.toFixed(1) + ' m/s' + (hurt ? ': ' + hurt : a.hurt ? '' : ', unhurt') + (a.struck && a.struck.senseless ? ', senseless' : ''));
  }

  /* ---- the light ------------------------------------------------------------------------------------------------------ */
  /* The sky's light on open level ground (lux), from the sun's height: log10 lux at each height and a straight line between
     (EST, after the US Naval Observatory's tables, Bond and Henderson 1963: about 500 lux as the sun sets, 3.4 as civil
     twilight ends at -6 degrees, 0.008 as nautical twilight ends at -12, starlight and the night sky's own glow about
     0.0007). The moon's: 0.27 lux full and overhead, by the sine of its height, dimmed through the air (0.2 magnitudes for
     each air mass) and by its phase, its brightness falling with the phase angle psi by Allen's 0.026 psi + 4e-9 psi^4
     magnitudes (a half moon gives about a tenth of a full one). Cloud takes up to three quarters of it (EST). Then the
     battle's own light level (power.js: 0.28 at 0.05 lux and below, 1 at 2,000 and above, even in the logarithm between)
     and its dark rate, how fast a shape is made out as a share of daylight (flares.js). */
  const SUNLUX = [[-18, -3.15], [-12, -2.1], [-9, -0.85], [-6, 0.53], [-3, 1.7], [0, 2.7], [3, 3.4], [6, 3.8], [10, 4.1], [20, 4.5], [30, 4.7], [45, 4.9], [60, 5.0], [90, 5.05]];
  const LN10 = DM.ln(10), LUX = { night: 0.05, day: 2000 };
  function sunLux(el        )         {
    let y = SUNLUX[SUNLUX.length - 1][1];
    if (el <= SUNLUX[0][0]) y = SUNLUX[0][1];
    else for (let k = 1; k < SUNLUX.length; k++) if (el <= SUNLUX[k][0]) { const p = SUNLUX[k - 1], q = SUNLUX[k]; y = p[1] + (q[1] - p[1]) * (el - p[0]) / (q[0] - p[0]); break; }
    return DM.exp(y * LN10);
  }
  function moonLux(el        , illum        )         {
    if (el <= 0 || illum <= 0) return 0;
    const s = DM.sin(el * DEG), X = Math.min(40, 1 / s), psi = DM.acos(clamp(2 * illum - 1, -1, 1)) / DEG;
    const mag = 0.026 * psi + 4e-9 * psi * psi * psi * psi + 0.2 * (X - 1);
    return 0.27 * s * DM.exp(-0.4 * mag * LN10);
  }
  const levelOf = (E        ) => 0.28 + 0.72 * clamp(DM.ln(Math.max(E, 1e-6) / LUX.night) / DM.ln(LUX.day / LUX.night), 0, 1);
  const darkOf = (L        ) => (L >= 0.9 ? 1 : clamp(DM.exp(1.6 * DM.ln(L / 0.9)), 0.12, 1));
  const DAYLIGHT = { lux: 1e5, level: 1, dark: 1, sun: 60, moon: -90, illum: 0, at: Infinity };
  /* the light of the fight's sky at its place and hour (f.sky = {lat, lon, t0 world seconds at the fight's start, cloud}),
     worked out once a second; without a sky, or the atlas's clock, it is day */
  function light(f     )      {
    const T = root.CinderAtlasTime, S = f.sky;
    if (!S || !T) return DAYLIGHT;
    /* (by the whole second of the fight, so a page that asks every frame and a test that asks every step see the same light) */
    const k = Math.floor(f.t);
    if (f.light && f.light.k === k) return f.light;
    /* (the cloud over the fight the sky's own at its place and minute where the sky is loaded, the cloud its men see
       through and the air viewer draws (clouds.ts, cloud-look.js), unless the fight gives a figure of its own (a test's
       clear evening): written as clear, the Down fight stood lit by a clear evening sun under the sky's 78 % nimbostratus,
       the fixer's measure, round two, and now gives none) */
    const own = typeof S.cloud === 'number', K = root.CinderSky, cs = !own && K && K.clouds ? K.clouds(S.lat, S.lon, Math.floor((S.t0 + k) / 60) * 60) : null, cloud = cs ? cs.cover : (S.cloud || 0);
    /* (As dark as it is 7.421) a sky that says itself what share of its light its weather lets down (night-light.ts: a battle
       with no place, under its own rain or fog) is taken at its word */
    const tt = S.t0 + k, sun = T.sun(S.lat, S.lon, tt), mo = T.moon(S.lat, S.lon, tt), cl = typeof S.pass === 'number' ? S.pass : Math.min(S.under ?? 1, 1 - 0.75 * clamp(cloud, 0, 1));
    /* (Stars 7.326) What stands beyond the air changes the light under it, by the same figures the picture's sky is drawn
       with (stars.ts, aurora.ts): the moon across the sun takes the sun's light and the twilight's by the share of the
       disc it covers (asked only at a new moon, the sun above the end of twilight); the Earth's shadow takes the full
       moon's (asked only at a full one); the moon is brighter near than far, by the square of its distance against its
       mean (0.88 to 1.14); the night's own light is the sky's mean that night (the airglow goes with the sun's cycle,
       the Milky Way with the hour), a share of the 0.0007 lux the table ends in; and an aurora overhead lights the
       ground. Each is rounded where the battle reads it, so the last figures of a sine do not reach the light. */
    const ST = root.CinderStars, AU = root.CinderAurora, qz = (v        , n        )         => Math.round(v * n) / n;
    let dim = 1, shade = 1, gain = 1, floor = 1, aur = 0;
    if (ST && ST.model && ST.model.on !== false) {
      try {
        if (mo.illum < 0.001 && sun.elev > -18) dim = qz(ST.eclipse(S.lat, S.lon, tt).light, 1e5);
        if (mo.illum > 0.999 && mo.elev > 0) shade = qz(ST.moonAt(S.lat, S.lon, tt, 0).shade, 1e4);
        /* (the clock's distance is in metres: taken as kilometres, this gain came to nothing and every moonlit night
           stood as dark as a moonless one) */
        if (mo.dist > 0) gain = qz((384.4e6 / mo.dist) * (384.4e6 / mo.dist), 1e3);
        if (sun.elev < -9) floor = qz(ST.floorAt(S.lat, S.lon, tt).share, 100);
      } catch (err) { dim = 1; shade = 1; gain = 1; floor = 1; }
    }
    if (AU && AU.light && AU.model.on !== false && sun.elev < -9) { try { aur = AU.light(S.lat, S.lon, tt).lux; } catch (err) { aur = 0; } }
    /* the lamps' glow in the air and on the cloud over a battle (sky-glow.ts ground, handed in by battleLight): light
       from under the cloud, so the cloud's share is already in it */
    const gw = f.glow && f.glow.lux > 0 ? qz(+f.glow.lux, 1e5) : 0;
    const sl = sunLux(sun.elev), fl0 = sunLux(-90);
    const ml = moonLux(mo.elev, mo.illum) * gain * shade * cl, lux = (Math.max(0, sl - fl0) * dim + fl0 * floor + aur) * cl + ml + gw, level = levelOf(lux);
    return (f.light = { lux, level, dark: darkOf(level), sun: sun.elev, sunAz: sun.az, moon: mo.elev, moonLux: ml, illum: mo.illum, cloud, rain: cs ? cs.precip.mmh : 0, at: k, k,
      eclipse: dim, shade, aurora: aur, glow: gw });
  }
  /* (Towers 7.190) The light of a battle's own sky, its atlas place and clock, worked as a fight's is (light, above, its
     sky record kept on the battle): the one reading for whatever in a placed battle asks what the sky gives (the towers'
     photocells, the eye's threshold for a light seen through the air, light-seen.ts), so that a lamp is never in its
     night by one and seen against a day by the other. Null for a battle with no place or no clock: its sky is its own
     ambientLux. */
  const SIMC = root.CinderSim && root.CinderSim.Simulation;
  if (SIMC && Array.isArray(SIMC.battleShape) && !SIMC.battleShape.includes('_skyLight')) SIMC.battleShape.push('_skyLight');
  function battleLight(sim     )      {
    const A = sim && sim.atlas, w = A && A.where, wh = A && A.when;
    if (!w || typeof w.lat !== 'number' || !Number.isFinite(w.lat) || typeof w.lon !== 'number' || !wh || typeof wh.t !== 'number' || !root.CinderAtlasTime) return null;
    let f = sim._skyLight;
    if (!f || f.sky.lat !== w.lat || f.sky.lon !== w.lon || f.sky.t0 !== wh.t) f = sim._skyLight = { sky: { lat: w.lat, lon: w.lon, t0: wh.t, under: 1 }, t: 0, light: null };
    f.t = sim.time || 0;
    /* (As dark as it is 7.421) after the day, a battle fought in rain, snow or fog lies under that weather's own deck, whatever cloud
       the sky has there at that minute: rain can be asked for on a clear evening, and was fought in a clear evening's light */
    const NK = root.CinderNightLight, pw = NK && NK.model.on && (sim.timeOfDay || 'day') !== 'day' ? NK.model.pass[sim.weather] : null;
    f.sky.under = typeof pw === 'number' ? pw : 1;
    const SG = root.CinderSkyGlow;
    try { f.glow = SG && SG.ground && SG.model.on !== false ? SG.ground(sim) : null; } catch (err) { f.glow = null; }
    return light(f);
  }

  /* ---- the eye ---------------------------------------------------------------------------------------------------------- */
  /* The battle's own eye (weapons.js perceive, its conspicuity, flares.js's dark rate), so that a man is seen in the air
     fights' country as he would be in a battle. Every half second each man looks: if any of the man he looks at shows
     (airground.ts: the share of his height above everything between them, and what leaves let through) and he is within
     500 m times the light level times his apparent size (the square root of the share of a standing man's height that
     shows: half a metre of a man lying down is seen at the battle's 0.55 of the range; in the dark size counts for more),
     the looker's certainty that a man is there grows by
         obs * consp * dark / (0.45 + d / 150)   a second,
     obs how closely he looks (by his skill; a man at his post, his eyes on his front and the sky, at 0.6 of it, EST),
     consp how much the man gives himself away (running 1.6 EST, walking 1.3, at a creep 0.7, crawling 0.45, lying still
     0.22, kneeling still 0.5, firing 2.6: the battle's), dark the dark rate and d the distance; otherwise it falls by 0.8 a
     second. At 0.9 he has seen him. A man moving is heard within 20 m (the battle's footsteps carry twenty-odd metres),
     creeping within 10, crawling within 5, and a man lying still is found only by coming within 3 m of him. */
  const EYE = { range: 500, every: 0.5, decay: 0.8, sure: 0.9, std: 1.75, post: 0.6,
    hear: { run: 20, walk: 20, through: 20, creep: 10, crawl: 5, still: 3 }                          ,
    ht: { stand: 1.75, crouch: 1.1, prone: 0.5 }, eye: { stand: 1.6, crouch: 1.0, prone: 0.4 },
    consp: { run: 1.6, walk: 1.3, through: 1.3, creep: 0.7, crawl: 0.45, firing: 2.6, still: 0.22, kneel: 0.5 }                           };
  const ALL = { vis: 1, trans: 1 };
  /* one look, el seconds since the last, from an eye at (e0, n0, z0) of attention obs, at a man ht tall at (e, n) whose
     conspicuity is consp: the looker's certainty c after it */
  function look(f     , c        , obs        , e0        , n0        , z0        , e        , n        , ht        , consp        , el        , base = 0)         {
    const L = light(f), d = Math.hypot(e - e0, n - n0), reach = EYE.range * L.level;
    if (d > reach) return Math.max(0, c - EYE.decay * el);
    /* (a man off the ground, base metres up, ht of him: the share of him that shows is what shows of a column from the
       ground to his head, less the column below him, which is never more than all of him) */
    const S = f.country ? f.country.sight(e0, n0, z0, e, n, base + ht) : ALL, share = base > 0 ? Math.min(1, S.vis * (base + ht) / ht) : S.vis;
    let size = Math.sqrt(share * ht / EYE.std);
    if (L.level < 0.9 && size > 0 && size < 1) size = DM.exp((2 - L.dark) * DM.ln(size));
    if (share <= 0 || d >= reach * size * S.trans) return Math.max(0, c - EYE.decay * el);
    return Math.min(1, c + S.trans * obs * consp * L.dark / (0.45 + d / 150) * el);
  }
  /* what a man out of an aircraft shows, by what he is doing: [his height, his conspicuity, his eye's height] */
  function airmanBody(a     , t        )           {
    const m = a.move;
    if (a.state === 'down' && a.treeUntil > t) return [EYE.ht.stand, EYE.consp.creep, 8.4, 7];   /* (hanging 7 m up in the crowns) */
    if (a.state === 'down') return [EYE.ht.crouch, EYE.consp.creep, EYE.eye.crouch];         /* (kneeling at his harness) */
    if (m === 'run' || m === 'walk') return [EYE.ht.stand, EYE.consp[m], EYE.eye.stand];
    if (m === 'through' || m === 'creep') return [EYE.ht.crouch, EYE.consp[m], EYE.eye.crouch];
    if (m === 'crawl') return [EYE.ht.prone, EYE.consp.crawl, EYE.eye.prone];
    return [EYE.ht.prone, EYE.consp.still, EYE.eye.prone];
  }
  /* and what a man of the fight on the ground shows: firing, running, walking, or kneeling still at his post */
  function manBody(m     , t        )           {
    if (m.shotAt != null && t - m.shotAt < 3) return [EYE.ht.crouch, EYE.consp.firing, EYE.eye.crouch];
    if (m.chaseAt >= t - 1) return [EYE.ht.stand, EYE.consp.run, EYE.eye.stand];
    if (m.movedAt >= t - 1) return [EYE.ht.stand, EYE.consp.walk, EYE.eye.stand];
    return [EYE.ht.crouch, EYE.consp.kneel, EYE.eye.crouch];
  }
  /* every man looks at him and he at every man: what each comes to know. He knows the enemy only by what he has seen and
     heard of them (his picture, a.pic), never by where they are. */
  function looks(f     , a     , el        )       {
    const t = f.t, B = airmanBody(a, t), ze = a.g + B[2], hear = EYE.hear[a.state === 'down' ? 'creep' : a.move] || 3;
    for (const m of f.men || []) {
      if (m.dead) continue;
      const foe = m.side !== a.side, d = dist(m, a), Q = manBody(m, t);
      let c = look(f, a.by[m.id] || 0, sk('obs', m.skill) * (m.going === a ? 1 : EYE.post), m.e, m.n, m.g + Q[2], a.e, a.n, B[0], B[1], el, B[3] || 0);
      if (d < hear) c = 1;
      a.by[m.id] = c;
      if (c >= EYE.sure) {
        if (foe) { if (!a.known || a.known.t < t - 30) say(f, m.id, 'sees ' + a.id); a.known = { n: a.n, e: a.e, t }; }
        else a.friendKnown = { n: a.n, e: a.e, t };
      }
      let q = look(f, a.saw[m.id] || 0, sk('obs', a.skill), a.e, a.n, ze, m.e, m.n, Q[0], Q[1], el);
      if (d < EYE.hear.walk && m.movedAt >= t - 1) q = 1;                 /* (men moving near him he hears) */
      a.saw[m.id] = q;
      if (q >= EYE.sure) a.pic[m.id] = { id: m.id, n: m.n, e: m.e, t, side: m.side, going: m.movedAt >= t - 1, run: m.chaseAt >= t - 1 };
    }
  }

  /* ---- on the ground -------------------------------------------------------------------------------------------------- */
  /* his side's way home where no friend is in sight, for the fights in the page: side 0 west, side 1 east */
  const HOME                           = { 0: [0, -1], 1: [0, 1] };
  const dist = (a     , b     ) => Math.hypot(a.n - b.n, a.e - b.e);
  /* forcing a way through a hedge away from its gate (EST: a thick thorn hedge, a man pushing and climbing) */
  const THROUGH = 20;
  /* how well a place hides a man lying in it: a wood, a crop over a man's height, a crop a man lying down is lost in, the
     bottom of a hedge; open ground none */
  function coverScore(C     , e        , n        )         {
    const c = C.coverAt(e, n);
    return c.wood || c.h >= 1.5 ? 1 : c.h >= 0.8 ? 0.7 : c.hedgeD < 3 ? 0.5 : 0;
  }
  function coverWords(C     , e        , n        )         {
    const c = C.coverAt(e, n);
    return c.wood ? 'the wood' : c.h >= 1.5 ? 'the ' + c.kind : c.h >= 0.8 ? 'the standing ' + c.kind : 'the bottom of a hedge';
  }
  /* how fast a man gets through what grows where he is, as a share of his speed on short grass (EST) */
  function slowAt(C     , e        , n        )         {
    if (!C) return 1;
    const c = C.coverAt(e, n);
    return c.wood || c.h >= 1.5 ? 0.6 : c.h >= 0.5 ? 0.75 : 1;
  }
  /* one step of a man on foot, v metres along (un, ue): through a hedge only by its gate, or by forcing his way through
     it (THROUGH seconds, standing still); true if he moved */
  function stepTo(f     , m     , un        , ue        , v        )          {
    const C = f.country, ne = m.e + ue * v, nn = m.n + un * v;
    if (C) {
      const E = C.crossHedge(m.e, m.n, ne, nn);
      if (!E) m.thruUntil = 0;
      else {
        if (!m.thruUntil || m.thruEdge !== E) { m.thruUntil = f.t + THROUGH; m.thruEdge = E; }
        if (f.t < m.thruUntil) return false;
        m.thruUntil = 0;
      }
    }
    m.e = ne; m.n = nn;
    return true;
  }
  /* men going out to him, the enemy's hunters or his own side's party: to where he was last known to be, then searching
     round it; the one who reaches him, if one does */
  function seek(f     , a     , list       , known     , h        , run         )      {
    for (const m of list) {
      if (m.dead || (m.stunUntil && f.t < m.stunUntil)) continue;
      if (!known) continue;
      const sees = known.t >= f.t - EYE.every - DT;                   /* (seen him at the last look) */
      let to           = sees ? [a.n, a.e] : [known.n, known.e];
      /* (there and he is not: search round it, the search's clock from the first to get there; a search goes on round
         the place it began from until he is seen again, which starts it afresh) */
      if (sees || m.searchFor !== known) { m.searchFor = sees ? null : known; m.searching = false; m.searchTo = null; }
      if (!sees && !m.searching && Math.hypot(to[0] - m.n, to[1] - m.e) < 3) { m.searching = true; if (known.at == null) known.at = f.t; }
      if (m.searching) {
        if (!m.searchTo || Math.hypot(m.searchTo[0] - m.n, m.searchTo[1] - m.e) < 3) { const r = SEEK.radius * Math.sqrt(a.r()), th = 2 * PI * a.r(); m.searchTo = [known.n + r * DM.cos(th), known.e + r * DM.sin(th)]; }
        to = m.searchTo;
      }
      const dn = to[0] - m.n, de = to[1] - m.e, r = Math.hypot(dn, de);
      if (sees && dist(m, a) < SEEK.take && !(f.country && f.country.crossHedge(m.e, m.n, a.e, a.n))) return m;
      /* (running after him while they see him, with the same four minutes of it in them as in him) */
      if (m.wind != null && m.wind <= 0.1) m.spent = true; else if (m.wind == null || m.wind >= 0.3) m.spent = false;
      const running = sees && run && !m.spent;
      m.wind = clamp((m.wind == null ? 1 : m.wind) + (running ? -h / 240 : h / 720), 0, 1);
      if (running) m.chaseAt = f.t;
      if (r > 0.01) {
        const sp = (running ? SEEK.run : SEEK.pace) * slowAt(f.country, m.e, m.n) * h;
        stepTo(f, m, dn / r, de / r, Math.min(r, sp));
        m.g = f.ground(m.e, m.n); m.d = -(m.g + 1.6); m.movedAt = f.t;
      }
    }
    return null;
  }
  /* His way: of sixteen bearings, the one that takes him most nearly home for the least danger, the danger of each the
     closest it passes to each enemy he knows of over its next 150 m, counted from 350 m in (EST; nearer in the dark,
     down to 140 m). Chosen afresh every five seconds, and never nothing: a man adding up his wish for home and his fear
     of each enemy as pulls (a field of forces) stops dead where they cancel; one choosing among ways always goes
     somewhere. FIELDCRAFT: a man who has it also weighs, 30 and 80 m along each way, the cover there and how much of him
     the enemy he knows of would see there (airground.ts sight, within their eyes' reach), as much as his skill makes him. */
  function way(f     , a     , foes       , hn        , he        , L     )           {
    const C = f.country, cw = C ? sk('cover', a.skill) : 0, reach = EYE.range * L.level, R = 350 * Math.max(0.4, L.level);
    let best = -Infinity, bn = hn, be = he;
    a.ways = [];
    for (let k = 0; k < 16; k++) {
      const th = k * PI / 8, un = DM.cos(th), ue = DM.sin(th);
      let score = un * hn + ue * he;
      for (const p of foes) {
        const rn = p.n - a.n, re = p.e - a.e, sAl = clamp(rn * un + re * ue, 0, 150), cn = rn - sAl * un, ce = re - sAl * ue, dmin = Math.hypot(cn, ce);
        if (dmin < R) score -= 3 * (1 - dmin / R);
      }
      if (cw) {
        let ex = 0, cv = 0;
        for (const r of [30, 80]) {
          const e = a.e + r * ue, n = a.n + r * un;
          cv += coverScore(C, e, n) / 2;
          for (const p of foes) {
            const d = Math.hypot(p.e - e, p.n - n);
            if (d < reach) { const S = C.sight(p.e, p.n, C.heightAt(p.e, p.n) + 1.6, e, n, EYE.ht.stand); ex = Math.max(ex, S.vis * S.trans * (1 - d / reach)); }
          }
        }
        score += cw * (0.5 * cv - ex);
      }
      a.ways.push(score);
      if (score > best) { best = score; bn = un; be = ue; }
    }
    return [bn, be];
  }
  /* FIELDCRAFT: where to lie up till dark. Of the places within 300 m that would hide a man lying in them, the one the
     enemy he knows of would see least of him in, away from where they saw him come down (they will search there), not too
     far to get to, a little toward home. */
  function chooseHide(f     , a     , foes       , hn        , he        )      {
    const C = f.country, land = a.land || { n: a.n, e: a.e };
    let best      = null, bs = -Infinity;
    for (const r of [0, 50, 100, 160, 230, 300]) for (let k = 0; k < (r ? 12 : 1); k++) {
      const th = (k + r / 100) * PI / 6, e = a.e + r * DM.sin(th), n = a.n + r * DM.cos(th), cv = coverScore(C, e, n);
      if (cv < 0.5) continue;
      let ex = 0;
      for (const p of foes) {
        const d = Math.hypot(p.e - e, p.n - n);
        if (d < 200) ex = 1;
        else if (d < EYE.range) { const S = C.sight(p.e, p.n, C.heightAt(p.e, p.n) + 1.6, e, n, EYE.ht.prone); ex = Math.max(ex, S.vis * S.trans); }
      }
      const off = Math.hypot(e - land.e, n - land.n), toward = r ? ((e - a.e) * he + (n - a.n) * hn) / r : 0;
      const s = cv - 2 * ex - r / 400 + 0.8 * Math.min(1, off / 150) + 0.15 * toward;
      if (s > bs) { bs = s; best = { e, n, r, what: coverWords(C, e, n) }; }
    }
    return best;
  }
  function onGround(f     , a     , h        )       {
    const t = f.t, men = f.men || [], C = f.country, L = light(f);
    a.by = a.by || {}; a.saw = a.saw || {}; a.pic = a.pic || {};
    if (a.state === 'down' && t >= a.freeAt && !(a.struck && a.struck.senseless && t < a.freeAt + 60)) {
      a.state = 'evading';
      if (a.treeTwist) { a.treeTwist = false; a.hurt = a.hurt ? a.hurt + ' and a sprained ankle' : 'a sprained ankle'; say(f, a.id, 'drops the last few metres out of the tree and turns his ankle'); }
      else say(f, a.id, a.treeUntil != null ? 'is down out of the tree' : 'is free of his harness');
    }
    /* his own side: within 30 m of one of them he is with them; where they are is the way home he was briefed on */
    let friend      = null, frd = Infinity, fn = 0, fe = 0, nf = 0;
    for (const m of men) {
      if (m.dead || m.side !== a.side || (m.stunUntil && t < m.stunUntil)) continue;
      const r = dist(m, a); if (r < frd) { frd = r; friend = m; } fn += m.n; fe += m.e; nf++;
    }
    if (friend && frd < SEEK.safe && a.state !== 'down') { a.state = 'safe'; say(f, a.id, 'is with his own side, ' + friend.id); release(a); return; }
    a.g = f.ground(a.e, a.n);
    if (!(t < a.lookT)) { looks(f, a, EYE.every); a.lookT = t + EYE.every; }
    a.move = 'still';
    if (a.state !== 'down') {
      const H0 = a.hurt || '', legs = /both legs/.test(H0) ? 0 : /broken leg/.test(H0) ? 0.25 : /struck by the tail/.test(H0) ? 0.5 : /sprained/.test(H0) ? 0.6 : /bruised/.test(H0) ? 0.9 : 1;
      let hn        , he        ;
      if (nf) { hn = fn / nf - a.n; he = fe / nf - a.e; const l = Math.hypot(hn, he) || 1; hn /= l; he /= l; }
      else { const H = HOME[a.side] || HOME[0]; hn = H[0]; he = H[1]; }
      /* what he knows of the enemy: the men he has seen or heard, where he last saw them (a man on the move he has not
         seen for two minutes he no longer counts on being where he was) */
      const foes        = [];
      let foe      = null, fd = Infinity, near      = null, nd = Infinity, nearFresh = false, chaser      = null, chase = Infinity;
      for (const id in a.pic) {
        const p = a.pic[id];
        if (p.side === a.side || (p.going && t - p.t > 120)) continue;
        foes.push(p);
        const r = Math.hypot(p.n - a.n, p.e - a.e);
        if (r < fd) { fd = r; foe = p; }
        if (p.going && t - p.t < (a.lastMove === 'still' ? 120 : 10) && r < nd) { nd = r; near = p; nearFresh = t - p.t < 10; }
        if (p.run && t - p.t < 2 && r < chase) { chase = r; chaser = p; }
      }
      if (!a.way || t >= a.wayT) { a.way = way(f, a, foes, hn, he, L); a.wayT = t + 5; }
      let dn = a.way[0], de = a.way[1];
      /* (getting away from a man: straight away from where he is, leaning home) */
      const away = (p     ) => { const r = Math.hypot(a.n - p.n, a.e - p.e) || 1; dn = (a.n - p.n) / r + 0.3 * hn; de = (a.e - p.e) / r + 0.3 * he; };
      /* (his wind: spent, he cannot run again until he has some of it back) */
      if (a.wind != null && a.wind <= 0.1) a.spent = true; else if (a.wind == null || a.wind >= 0.3) a.spent = false;
      /* (men coming, seen within 300 m: a man may bolt, the untrained more often than not, the best hardly ever; decided
         once for each time he sees men coming) */
      if (near && nearFresh && nd < 300 && !(a.encT > t - 30)) a.bolt = a.r() < sk('bolt', a.skill);
      if (near && nd < 340) a.encT = t;
      /* (the lie-up: the seasoned and the best wait in cover for the dark, and go on when it comes) */
      const lieUp = !!(C && sk('lieUp', a.skill));
      if (L.level >= 0.6) a.night = false; else if (L.level < 0.45) a.night = true;
      const crawlR = Math.max(60, 200 * L.level), here = C ? coverScore(C, a.e, a.n) : 0;
      const wasHiding = a.state === 'hiding';
      let mode = 'walk';
      if (a.breakFrom && (t > a.breakUntil || dist(a.breakFrom, a) > 120)) a.breakFrom = null;
      if (a.breakFrom && !a.spent && legs > 0) { mode = 'run'; away(a.breakFrom); }
      else if (chase < 340 && !a.spent && legs > 0) { mode = 'run'; away(chaser); }
      else if (near && a.bolt && (nearFresh && nd < 300 || a.lastMove === 'run' && nd < 340) && !a.spent && legs > 0) { mode = 'run'; away(near); }
      else if (near && nd < 300) { if (nd < SEEK.closeStill || here >= 0.5) mode = 'still'; else { mode = 'crawl'; away(near); } }
      /* (near an enemy he knows of he crawls, along the way he has chosen, which bends round what he knows: crawling straight
         away from the man and then walking his way home past him again, he went to and fro for hours) */
      else if (foe && (fd < crawlR || (wasHiding && fd < crawlR + 30))) mode = 'crawl';
      else if (lieUp && !a.night) {
        /* (lying up he stays where he is: a hide is chosen again only once he has had to leave it, or could not reach it
           in ten minutes) */
        if (!a.hide || (t >= a.hideT && !a.lying)) {
          a.hide = chooseHide(f, a, foes, hn, he); a.hideT = t + 600;
          if (a.hide && a.hide.r > 2) say(f, a.id, (a.hide.what === 'the wood' && C.coverAt(a.e, a.n).wood ? 'goes deeper into the wood, ' : 'makes for ' + a.hide.what + ', ') + Math.round(a.hide.r) + ' m off, to lie up');
        }
        const r = a.hide ? Math.hypot(a.hide.n - a.n, a.hide.e - a.e) : 0;
        if (!a.hide || r < 2) { mode = 'still'; if (!a.lying) { a.lying = true; say(f, a.id, 'lies up in ' + (a.hide ? a.hide.what : 'the open') + ' to wait for dark'); } }
        else { mode = a.exposed ? 'crawl' : 'creep'; dn = (a.hide.n - a.n) / r; de = (a.hide.e - a.e) / r; }
      } else if (C && sk('cover', a.skill) && a.exposed) mode = 'creep';
      if (a.lying && mode !== 'still') { a.lying = false; if (a.night) say(f, a.id, 'goes on in the dark'); }
      const hide = mode === 'still' || mode === 'crawl';
      if (hide && !wasHiding) { a.state = 'hiding'; if (!(a.hidT > t - 30) && !a.lying) say(f, a.id, mode === 'still' ? 'lies still' + (near ? ', ' + Math.round(nd) + ' m from men coming' : '') : 'goes to ground' + (foe ? ', ' + foe.id + ' ' + Math.round(fd) + ' m off' : '')); a.hidT = t; }
      else if (!hide && wasHiding) a.state = 'evading';
      if (mode === 'run') a.hideT = 0;
      if (mode === 'run' && a.lastMove !== 'run' && !(a.ranT > t - 30)) { say(f, a.id, 'runs'); a.ranT = t; }
      /* (his wind: four minutes' running in him, back at a third of the rate walking or still) */
      a.wind = clamp((a.wind == null ? 1 : a.wind) + (mode === 'run' ? -h / 240 : h / 720), 0, 1);
      a.lastMove = mode;
      const sp = mode === 'run' ? 2.8 : mode === 'walk' ? 1.4 : mode === 'creep' ? 0.8 : mode === 'crawl' ? SEEK.crawl * Math.min(1, legs * 2) : 0;
      const v = sp * (mode === 'crawl' ? 1 : legs) * (mode === 'crawl' ? 1 : slowAt(C, a.e, a.n)) * h, l2 = Math.hypot(dn, de) || 1;
      if (v > 0) a.move = stepTo(f, a, dn / l2, de / l2, v) ? mode : 'through';
      else a.thruUntil = 0;                                               /* (stopped short of a hedge, he is not forcing it) */
      a.g = f.ground(a.e, a.n); a.d = -a.g;
      /* (seen where he is going? the enemy he knows of, how much of him standing they would see here: he creeps) */
      if (C && !(t < a.exposeT)) {
        a.exposeT = t + EYE.every; a.exposed = false;
        for (const p of foes) { if (Math.hypot(p.e - a.e, p.n - a.n) > EYE.range * L.level) continue; const S = C.sight(p.e, p.n, C.heightAt(p.e, p.n) + 1.6, a.e, a.n, EYE.ht.stand); if (S.vis * S.trans > 0.3) { a.exposed = true; break; } }
      }
    }
    /* the hunters and the party going out, two each: the nearest to where he is known to be, within 800 m of it (a man
       killed on the way is replaced) */
    a.hunters = a.hunters.filter((m     ) => !m.dead); a.helpers = a.helpers.filter((m     ) => !m.dead);
    for (const [K2, list, foes] of [[a.known, a.hunters, true], [a.friendKnown, a.helpers, false]]         ) {
      if (!K2 || list.length >= 2) continue;
      const free = men.filter((m     ) => !m.dead && (m.side !== a.side) === foes && !m.going && Math.hypot(m.n - K2.n, m.e - K2.e) < 800)
        .sort((x     , y     ) => Math.hypot(x.n - K2.n, x.e - K2.e) - Math.hypot(y.n - K2.n, y.e - K2.e));
      for (const m of free) { if (list.length >= 2) break; m.going = a; list.push(m); say(f, m.id, foes ? 'goes to take ' + a.id : 'goes out to bring in ' + a.id); }
    }
    /* the hunters: reaching him, they take him (or one alone may be fought off); searching two minutes, they give up */
    if (a.hunters.length && a.known) {
      const m = seek(f, a, a.hunters, a.known, h, true);
      if (m) {
        const other = a.hunters.find((x     ) => x !== m && !x.dead && dist(x, a) < 30);
        if (!other && a.hurt !== 'both legs broken' && a.state !== 'down' && !a.fought && a.r() < sk('fight', a.skill)) {
          /* (he breaks away and runs from him until he is 120 m off, for 45 s at most; they search from where it
             happened, the clock started) */
          a.fought = true; m.stunUntil = t + 15; a.breakUntil = t + 45; a.breakFrom = m; a.known = { n: a.n, e: a.e, t: t - 1, at: t }; say(f, a.id, 'fights ' + m.id + ' off and runs');
        } else { a.state = 'captured'; say(f, a.id, 'is taken by ' + m.id); release(a); return; }
      } else if (a.known.at != null && t - a.known.at > SEEK.give) { for (const x of a.hunters) { x.going = null; x.searchTo = null; } say(f, a.hunters[0].id, 'gives up the search for ' + a.id); a.hunters = []; a.known = null; }
    }
    if (a.helpers.length && a.friendKnown) {
      const m = seek(f, a, a.helpers, a.friendKnown, h, false);
      if (m) { a.state = 'safe'; say(f, a.id, 'is brought in by ' + m.id); release(a); return; }
      if (a.friendKnown.at != null && t - a.friendKnown.at > SEEK.give * 2) { for (const x of a.helpers) { x.going = null; x.searchTo = null; } a.helpers = []; a.friendKnown = null; }
    }
  }
  function release(a     )       { for (const x of a.hunters.concat(a.helpers)) { x.going = null; x.searchTo = null; } }

  /* a number about as likely as a normal one's, from his own sequence (the sum of three uniforms, scaled to unit spread) */
  const gauss = (r              ) => (r() + r() + r() - 1.5) * 2;
  /* each step of the fight, after the aircraft have stepped */
  function step(f     )       {
    const h = DT;
    for (const a of f.airmen || []) {
      if (a.state === 'falling' || a.state === 'opening' || a.state === 'canopy') {
        inAir(f, a, h);
        /* (a canopy coming down is watched by every man within 800 m, as the light allows. Where it came down each knows
           as well as he saw it reach the ground: to a fiftieth of his distance from it if he saw it to its last 5 m, a
           tenth if it went down behind something (EST); the nearest of each side who saw it is the one they go by) */
        if (a.state === 'opening' || a.state === 'canopy' || (a.state === 'down' && a.landT === f.t)) {
          const R = SEE.canopy * light(f).level, landed = a.state === 'down';
          let kE      = null, kF      = null, dE = Infinity, dF = Infinity, lE      = null, lF      = null, uE = Infinity, uF = Infinity;
          for (const m of f.men || []) {
            if (m.dead) continue;
            const d = Math.hypot(m.n - a.n, m.e - a.e);
            if (d > R) continue;
            const S30 = landed && f.country ? f.country.sight(m.e, m.n, m.g + 1.6, a.e, a.n, 30) : null, saw = !S30 || S30.vis * S30.trans > 0.02;
            if (m.side !== a.side) { if (saw && d < dE) { dE = d; kE = m; } else if (!saw && d < uE) { uE = d; lE = m; } }
            else if (saw && d < dF) { dF = d; kF = m; } else if (!saw && d < uF) { uF = d; lF = m; }
          }
          /* (nobody of a side saw it reach the ground: they know it from where they lost it in the air, to a sixth of the
             nearest watcher's distance, EST) */
          if (!kE && lE) { kE = lE; dE = -uE; } if (!kF && lF) { kF = lF; dF = -uF; }
          for (const [m, d0, foe] of [[kE, dE, true], [kF, dF, false]]         ) {
            if (!m) continue;
            const d = Math.abs(d0), S5 = landed && f.country && d0 > 0 ? f.country.sight(m.e, m.n, m.g + 1.6, a.e, a.n, 5) : null;
            const err = !landed || !f.country ? 0 : (d0 < 0 ? 1 / 6 : S5 && S5.vis * S5.trans > 0.02 ? 0.02 : 0.1) * d;
            const K2 = { n: a.n + err * gauss(a.r), e: a.e + err * gauss(a.r), t: f.t - 1 };
            if (foe) a.known = K2; else a.friendKnown = K2;
          }
        }
      } else if (a.state === 'down' || a.state === 'evading' || a.state === 'hiding') onGround(f, a, h);
    }
  }

  root.CinderAirMen = { KIT, MAN, SK, SEE, SEEK, EYE, SUNLUX, aboard, step, lost, fall, carCrew, light, battleLight, look, sunLux, moonLux, levelOf, darkOf };
  if (typeof module !== 'undefined') module.exports = root.CinderAirMen;
})(typeof globalThis !== 'undefined' ? globalThis : this);
