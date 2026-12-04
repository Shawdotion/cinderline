/* GENERATED from src/airfight.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* airfight.ts (Wings C3, C4): aircraft fighting one another, and men on the ground fighting them.

   Nothing here moves an aircraft but the forces on it (wings.ts) and the hands on its controls (wings-fly.ts); nothing
   here hits anything but the rounds (airrounds.ts). This is the men: the pilot who fights a fighter, the coxswain and the
   gunners of a ship, the riflemen and machine gunners below, each through the same controls a player would have, each
   seeing, judging and doing as well as his training lets him.

   A FIGHTER'S PILOT
     SEEING     He sees an aircraft ahead of his wings at once, inside his eyes' range (a fighter about 3 km by day, a
                ship 15: EST); one behind them only when he looks round, every `look` seconds, and he acts on what he
                sees `react` seconds later.
     ATTACKING  He flies his sight onto where his rounds will meet the target: its place now, plus where it and he go
                in the rounds' time of flight (the rounds keep his own velocity), plus their drop, all from his guns'
                own round (airrounds.ts' table at his range). The seasoned and the best also lead a turning target along
                its curve, by how its velocity is changing (half its acceleration times the time squared: they "pull
                through"); the rest lead it as if it flew straight on. While that point is more than 30 degrees off his
                nose, more than he can pull to, he chases the target itself instead, closing from behind. He rolls to put that point above his nose, in his lift's
                plane, and pulls toward it, no harder than his g (`gmax`: the blackout he will fly to) or the wing's
                buffet (`aoa`) allow; close on, he skids the last of it with the rudder. He misjudges the lead by his
                training: the untrained give half of it and wander, the best almost all of it.
     FIRING     Inside his range (`open`: the untrained open at 700 m, the best hold it to 250) with his aim inside the
                target's own width, in bursts of `burst` seconds.
     DEFENDING  An enemy behind him, inside 900 m and pointing at him, once he has seen it: he breaks into it, his lift
                on it, as hard as he can pull, for four seconds, then fights again.
     CLOSING    Inside 700 m and closing faster than 30 m/s, all but the untrained throttle back to 40 % (EST), so as
                not to overshoot.
     KEEPING    Too slow (under 1.2 of its stall), he unloads to the horizon; sinking toward the ground with less height
                than his pull-out needs (the arc of a V^2 / (g (n - 1)) radius at his g, with half as much again and a
                second of sinking to spare), he rolls level and pulls out. Closing on a fighter he breaks off a second
                and a half short of meeting it and turns straight back into the fight; on a ship, three seconds short,
                and comes round again from a kilometre. The seasoned and the best never take an enemy fighter head-on:
                met nose to nose beyond 600 m, they turn off and climb, to pass it to one side and turn in behind.
                His pull fades out over the last fifth of his g and of the wing's buffet, not after them.
   AN AIRSHIP'S CREW
     COXSWAINS  Regulators full while an enemy is near; the ballast let go to climb away from fighters below 2,000 m
                (as the Zeppelins climbed away from the first fighters); the rudders closing an enemy ship to her guns'
                range, then turning her broadside so both her guns bear; her elevators holding her level.
     GUNNERS    Each lays his gun on the nearest enemy in its arc, an aircraft or the men below, leading it as a
                fighter's pilot does, with his own training's errors, and fires bursts inside his range while his gun is
                on.
   MEN ON THE GROUND (C4)
     Riflemen and machine gunners at their posts fire up at an aircraft inside their weapon's reach, leading it by
     their judgement: a rifleman an aimed round every few seconds, a gunner bursts. Their rounds fly as the guns' do.

   THE SPREAD. Skill 0 untrained, 1 trained, 2 seasoned, 3 the best (SKILL): every figure in it is EST, the shape of a
   spread, not a measurement. A pilot's own errors come from his own seeded sequence, so the same fight fights the same.
   A fight's step: each crew decides, each aircraft steps (wings-fly's whole steps of 1/60 s), the rounds fired go to
   the air, every round flies on and strikes what it meets (W.strike), the men fire, and aircraft that touch are
   wrecked together. */
(function (root     ) {
  'use strict';

  const W = root.CinderWings, FL = root.CinderWingsFly, AR = root.CinderAirRounds, AIR = root.CinderAir, DM = root.CinderDMath;
  if (!W || !FL || !AR || !AIR || !DM) return;
  const PI = Math.PI, DEG = PI / 180, DT = FL.DT;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  /* the spread, untrained to the best (EST) */
  const SKILL = {
    react: [1.5, 0.9, 0.6, 0.35], look: [12, 6, 3.5, 2], leadBias: [0.5, 0.25, 0.1, 0.02], leadSd: [0.3, 0.15, 0.08, 0.04],
    aimSd: [1.5, 0.8, 0.5, 0.3], gmax: [4.0, 5.0, 5.5, 6.0], aoa: [9, 12, 14, 15.5], open: [700, 450, 320, 250], burst: [3, 1.5, 1.0, 0.8],
    /* how far off the target's width he will still fire (deg): the untrained spray, the best wait for it */
    cone: [3, 2, 1.2, 0.8],
    /* how long he keeps an aircraft in mind once it is out of his sight (s) */
    memory: [4, 6, 8, 10],
    gunOpen: [900, 700, 550, 450], shotEvery: [6, 4, 3, 2.5],
  };
  const sk = (k                    , s        ) => SKILL[k][clamp(Math.round(s), 0, 3)];

  /* a small seeded sequence for a man's own errors (deterministic: the same fight, the same errors) */
  function rng(seed        ) {
    let a = seed >>> 0;
    const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { u, n: () => { const x = Math.max(1e-12, u()), y = u(); return Math.sqrt(-2 * DM.ln(x)) * DM.cos(2 * PI * y); } };
  }

  /* The time of flight to a distance for a round leaving at v0 plus the firer's own speed, from its table: one table a
     round for each 10 m/s of the firer's speed (half of 10 m/s in a muzzle's 900 moves the time by a two-hundredth of
     itself), kept. */
  const TOF = new Map                  ();
  function tofTable(spec     , own        )           {
    const sp = 10 * Math.round(own / 10), key = spec.cal + ':' + spec.m + ':' + spec.ff + ':' + spec.v0 + ':' + sp;
    let T           = TOF.get(key)            ;
    if (!T) { const rs           = []; for (let r = 50; r <= 2500; r += 50) rs.push(r); T = AR.table({ cal: spec.cal, m: spec.m, ff: spec.ff, v0: spec.v0 + sp }, rs).map((x     ) => x.t); TOF.set(key, T); }
    return T;
  }
  function tofAt(T          , r        )         { const i = r / 50 - 1; if (i <= 0) return T[0] * r / 50; if (i >= T.length - 1) return T[T.length - 1] * r / 2500; const k = Math.floor(i), f = i - k; return T[k] + (T[k + 1] - T[k]) * f; }
  /* a gun's round and how it was harmonised (the range, the drop there, the sight line in the reference axes) */
  function roundOf(b     )      {
    for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'gun') {
      const f = e.fig, spec      = { cal: f.d, m: f.mb, ff: f.ff, v0: f.v0, id: P.id };
      if (f.conv > 0) { const row = AR.table(spec, [f.conv])[0]; spec.harm = { conv: f.conv, drop: row ? row.drop : 0, sy: f.sy, sz: f.sz }; }
      return spec;
    }
    return null;
  }
  const CB = new Float64Array(9);
  /* a NED vector into the body's axes, and a body vector into NED */
  function toBody(b     , n        , e        , d        )           { const C = W.dcm(b, CB); return [C[0] * n + C[3] * e + C[6] * d, C[1] * n + C[4] * e + C[7] * d, C[2] * n + C[5] * e + C[8] * d]; }
  function toNED(b     , x        , y        , z        )           { const C = W.dcm(b, CB); return [C[0] * x + C[1] * y + C[2] * z, C[3] * x + C[4] * y + C[5] * z, C[6] * x + C[7] * y + C[8] * z]; }
  /* a point of the reference axes, in the world */
  function pointOf(b     , x        , y        , z        )           { const v = toNED(b, x - b.cgx, y - b.cgy, z - b.cgz); return [b.n + v[0], b.e + v[1], b.d + v[2]]; }
  /* the half-size a target shows from a point (m): a fighter its half span (EST 5.5); a ship her half length foreshortened
     by the angle she is seen at, and her half breadth (EST 60, 10) */
  function halfSize(u     , from          )         {
    if (u.kind !== 'airship') return 5.5;
    const b = u.F.b, rel = toBody(b, from[0] - b.n, from[1] - b.e, from[2] - b.d), r = Math.hypot(rel[0], rel[1], rel[2]) || 1;
    return 60 * Math.hypot(rel[1], rel[2]) / r + 10;
  }

  /* Where to put the sight (or a gun) for target T from point `from` (or the shooter's centre): its place relative,
     [n, e, d], with the lead judged by man p. The round keeps its firer's velocity, so in the firer's own moving frame it
     must go as far as the target's place then: |rel + v_rel t|; the time is found by going round three times from the
     range now. The drop is the round's own, 1/2 g t^2, less what a harmonised gun's line already gives at that distance
     (the line raised to the drop at the harmonisation range, so in proportion to distance). */
  function leadPoint(b     , T     , spec     , p     , from           )           {
    const o = from || [b.n, b.e, b.d], rn = T.n - o[0], re = T.e - o[1], rd = T.d - o[2];
    const own = b ? Math.sqrt(b.vn * b.vn + b.ve * b.ve + b.vd * b.vd) : 0, tab = tofTable(spec, own);
    const k = 1 - p.leadErr, vn = T.vn - (b ? b.vn : 0), ve = T.ve - (b ? b.ve : 0), vd = T.vd - (b ? b.vd : 0);
    /* (a curve's lead: the target's own acceleration, judged by those who can) */
    const A = p.acc && p.curve ? p.acc : null;
    let t = tofAt(tab, Math.sqrt(rn * rn + re * re + rd * rd)), x = rn, y = re, z = rd;
    for (let i = 0; i < 3; i++) {
      const q = 0.5 * t * t * k;
      x = rn + vn * t * k + (A ? A[0] * q : 0); y = re + ve * t * k + (A ? A[1] * q : 0); z = rd + vd * t * k + (A ? A[2] * q : 0);
      t = tofAt(tab, Math.sqrt(x * x + y * y + z * z));
    }
    const dist = Math.sqrt(x * x + y * y + z * z), H = spec.harm;
    const drop = 0.5 * AIR.G0 * t * t - (H ? dist / H.conv * H.drop : 0);
    return [x, y, z - drop];
  }

  /* (The air aloft 7.38) Nobody sees through cloud: a fight over a place on the atlas (f.sky) is fought under the sky's
     cloud there, and an aircraft lost in a deck or behind a cumulus is not seen, nor shot at, by a pilot, a ship's gunner
     or a man on the ground (clouds.ts: the line's optical depth against the contrast the eye needs). Each holder asks
     afresh for each other a quarter of a second at a time (EST: the eye's own pace; a line through a cumulus field costs
     some 0.3 ms). Without a sky, clear as before. */
  const CLOUD_GROUND = 0.3;
  function clearOf(f     , p     , a     , b     , key     , c0         )          {
    const CL = root.CinderClouds;
    if (!CL || !f.sky) return true;
    const c = p.cloud || (p.cloud = new Map()), k = c.get(key);
    if (k && f.t - k.t < 0.25) return k.ok;
    const ok = CL.fightClear(f, a, b, c0);
    c.set(key, { t: f.t, ok });
    return ok;
  }

  /* ---- a fighter's pilot ---------------------------------------------------------------------------------------------- */
  function fighter(f     , u     )       {
    const F = u.F, b = F.b, h = F.hands, p = u.man, s = p.skill, t = f.t;
    h.throttle = 1; h.fire = 0; h.flap = 0; h.gear = 0;
    if (b.out || F.crashed || b.broken != null) { h.fire = 0; return; }
    /* seeing: ahead at once, behind on a look; known from a reaction's time after, and kept in mind for `memory` once
       out of sight */
    if (t >= p.lookAt) p.lookAt = t + sk('look', s);
    const looked = t >= p.lookAt - DT * 1.5;
    for (const o of f.units) {
      if (o.side === u.side || o.dead) continue;
      const rel = toBody(b, o.F.b.n - b.n, o.F.b.e - b.e, o.F.b.d - b.d), r = Math.hypot(rel[0], rel[1], rel[2]), eyes = o.kind === 'airship' ? 15000 : 3000;
      if (r > eyes || !(rel[0] > 0 || looked)) continue;
      if (!clearOf(f, p, b, o.F.b, o)) continue;
      const k = p.seen.get(o);
      if (k) k.last = t; else p.seen.set(o, { from: t + sk('react', s), last: t });
    }
    const known = (o     ) => { const k = p.seen.get(o); return !!k && !o.dead && t >= k.from && t - k.last <= sk('memory', s); };
    const E = W.eulerOf(b), agl = -b.d - f.ground(b.e, b.n);
    /* keeping alive: the ground and the stall come first (once the step has told him his speed). His stall from the
       airframe: sqrt(2 W / (rho S C_Lmax)), C_Lmax 1.4 (EST, the stand-in's clean wing). The pull-out he needs: the arc
       at his g, half as much again, a second of sinking, and 120 m to spare (EST). */
    if (b.tas > 1) {
      const vs = Math.sqrt(2 * b.m * AIR.G0 / ((b.rho > 0 ? b.rho : 1.225) * (b.af.S || 22.5) * 1.4)), ias = b.tas * Math.sqrt((b.rho > 0 ? b.rho : 1.225) / 1.225);
      const V = Math.hypot(b.vn, b.ve, b.vd), sinG = b.vd > 0 ? b.vd / (V || 1) : 0, gm = sk('gmax', s);
      const need = V * V * (1 - Math.sqrt(1 - sinG * sinG)) / (AIR.G0 * (gm - 1)) * 1.5 + b.vd * 1.0 + 120;
      if (b.vd > 0 && agl < need) { p.mode = 'pull out'; const up = toBody(b, 0, 0, -1), fw = toBody(b, DM.cos(E.psi), DM.sin(E.psi), 0); steer(b, h, [up[0] + fw[0], up[1] + fw[1], up[2] + fw[2]], s, 99, p); return; }
      if (ias < 1.2 * vs * Math.sqrt((b.rho > 0 ? b.rho : 1.225) / 1.225)) { p.mode = 'unload'; steer(b, h, toBody(b, 1000 * DM.cos(E.psi), 1000 * DM.sin(E.psi), 0), s, 1.2, p); return; }
    }
    /* a threat behind: a known enemy fighter inside 900 m, pointing at him from behind; he breaks into it, his lift on it,
       for four seconds, then fights again */
    let threat      = null, td = 900;
    for (const o of f.units) {
      if (o.side === u.side || o.dead || !known(o) || o.kind !== 'plane') continue;
      const ob = o.F.b, dn = b.n - ob.n, de = b.e - ob.e, dd = b.d - ob.d, r = Math.hypot(dn, de, dd);
      if (r > td) continue;
      const at = toBody(ob, dn, de, dd);
      if (at[0] > 0 && DM.acos(clamp(at[0] / r, -1, 1)) < 25 * DEG && toBody(b, -dn, -de, -dd)[0] < 0) { threat = o; td = r; }
    }
    if (threat && t >= p.breakUntil) { p.breakUntil = t + 4; p.breakFrom = threat; }
    if (t < p.breakUntil && p.breakFrom && !p.breakFrom.dead) {
      if (p.mode !== 'break') { p.vh = null; p.acc = null; }
      p.mode = 'break';
      const tb = p.breakFrom.F.b;
      steer(b, h, toBody(b, tb.n - b.n, tb.e - b.e, tb.d - b.d), s, 99, p);
      return;
    }
    /* the target: the one known nearest, kept while it is known */
    if (!p.target || p.target.dead || !known(p.target)) {
      let best      = null, bd = Infinity;
      for (const o of f.units) { if (o.side === u.side || o.dead || !known(o)) continue; const ob = o.F.b, r = Math.hypot(ob.n - b.n, ob.e - b.e, ob.d - b.d); if (r < bd) { bd = r; best = o; } }
      if (best !== p.target) { p.vh = null; p.acc = null; }
      p.target = best;
    }
    const T = p.target;
    if (!T) {
      /* (on along his heading, toward 2,500 m over the ground) */
      p.mode = 'search';
      const want = -(f.ground(b.e, b.n) + 2500) - b.d;
      steer(b, h, toBody(b, 1000 * DM.cos(E.psi), 1000 * DM.sin(E.psi), clamp(want, -300, 300)), s, 2, p);
      return;
    }
    const tb = T.F.b, rn = tb.n - b.n, re = tb.e - b.e, rd = tb.d - b.d, r = Math.hypot(rn, re, rd), ship = T.kind === 'airship';
    /* breaking off a pass a few seconds short of meeting it, and coming round again (a ship's half length, 60 m, or a
       fighter's 6, from its centre: EST) */
    const vc = -(rn * (tb.vn - b.vn) + re * (tb.ve - b.ve) + rd * (tb.vd - b.vd)) / (r || 1);
    if (vc > 0 && r - (ship ? 60 : 6) < 30 + (ship ? 3 : 1.5) * vc && t >= p.extendUntil) p.extendUntil = t + (ship ? 9 : 1.5);
    /* (the seasoned and the best turn away from a head-on pass, and climb, to come in from the side) */
    if (s >= 2 && !ship && r > 600 && r < 2500 && t >= p.extendUntil) {
      const me = toBody(tb, b.n - tb.n, b.e - tb.e, b.d - tb.d), off = DM.acos(clamp(me[0] / r, -1, 1)), ahead = toBody(b, rn, re, rd)[0] > 0;
      if (off < 30 * DEG && ahead) { if (p.mode !== 'off the nose') { p.vh = null; p.acc = null; } p.mode = 'off the nose'; steer(b, h, toBody(b, rn * 0.3 - re * 0.9, re * 0.3 + rn * 0.9, -0.5 * r), s, 4, p); return; }
    }
    if (t < p.extendUntil) {
      /* (away from it over the ground, climbing, to come round again) */
      if (p.mode !== 'extend') { p.vh = null; p.acc = null; }
      p.mode = 'extend';
      const hz = Math.hypot(rn, re) || 1;
      if (ship) steer(b, h, toBody(b, -rn / hz * 1000, -re / hz * 1000, -350), s, 3, p);
      else { const side = toBody(b, rn, re, rd)[1] >= 0 ? -1 : 1, up = toBody(b, 0, 0, -1); steer(b, h, [up[0] + 0.5, up[1] + side * 0.6, up[2]], s, 4, p); }
      return;
    }
    /* the lead, judged anew every second */
    if (t >= p.judgeAt) { p.judgeAt = t + 1; p.leadErr = sk('leadBias', s) + sk('leadSd', s) * p.r.n(); p.aimN = [p.r.n(), p.r.n()]; }
    /* (the target's acceleration, from its velocity a quarter of a second ago, begun afresh when he takes up the attack) */
    if (p.mode !== 'attack') { p.vh = null; p.acc = null; }
    if (!p.vh || t - p.vh[3] >= 0.25) { if (p.vh) p.acc = [(tb.vn - p.vh[0]) / (t - p.vh[3]), (tb.ve - p.vh[1]) / (t - p.vh[3]), (tb.vd - p.vh[2]) / (t - p.vh[3])]; p.vh = [tb.vn, tb.ve, tb.vd, t]; }
    p.curve = s >= 2;
    /* (his sight: the gunsight's line through the sight point, the guns harmonised to it) */
    const H = p.spec && p.spec.harm, from = H ? pointOf(b, b.cgx, H.sy, H.sz) : [b.n, b.e, b.d];
    const L = leadPoint(b, tb, p.spec, p, from), a = toBody(b, L[0], L[1], L[2]);
    if (DM.acos(clamp(a[0] / (Math.hypot(a[0], a[1], a[2]) || 1), -1, 1)) > 30 * DEG) { const pt = toBody(b, rn, re, rd); a[0] = pt[0]; a[1] = pt[1]; a[2] = pt[2]; }
    /* his hand's wander, in degrees, over the aim */
    const wob = sk('aimSd', s) * DEG;
    a[1] += p.aimN[0] * wob * r; a[2] += p.aimN[1] * wob * r;
    p.mode = 'attack';
    /* (closing fast inside 700 m, he throttles back so as not to overshoot, as fighter pilots learnt: all but the
       untrained) */
    if (s >= 1 && r < 700 && vc > 30) h.throttle = 0.4;
    steer(b, h, a, s, 99, p);
    const off = DM.acos(clamp(a[0] / Math.hypot(a[0], a[1], a[2]), -1, 1)), width = DM.atan2(halfSize(T, from), r);
    if (r < sk('open', s) && off < width + sk('cone', s) * DEG) p.burstUntil = Math.max(p.burstUntil, t + sk('burst', s));
    if (t < p.burstUntil && r < sk('open', s) * 1.2) h.fire = 1;
  }
  /* Fly toward a point (given in the body's axes) by the lift: the lift he wants is a pull toward the point (12 g a
     radian it lies off his nose, square to it) and one g up against his weight; he rolls until his lift lies that way
     (any bank: past his back after a target below him, as a pilot rolls and pulls down) and pulls that g, no more than
     his own g or gLim, and only once his lift is nearly round to it (he rolls, then pulls). His ailerons are eased as
     the wing nears its buffet; his rudder keeps the ball in the middle, and close on he skids the last of the aim with
     it. His arm limits him: the force a stick takes grows with the dynamic pressure, so the travel he can hold falls as
     1 / q, the ailerons' all of it to about 300 km/h at sea level and a fifth at 650, the elevator's to twice that (EST:
     a Spitfire's ailerons were famously heavy at speed). The gains (12 g a radian, the tracking's 30, the hand's 1.5,
     2.5 and 0.25) and the wing's slope taken for the angle (4.3 a radian from -2 degrees) are EST. */
  function steer(b     , h     , a          , s        , gLim        , p      )       {
    const len = Math.hypot(a[0], a[1], a[2]) || 1, off = DM.acos(clamp(a[0] / len, -1, 1));
    /* (a pull of 12 g a radian off the nose, and a further 13 within 10 degrees of the aim: he tracks hard close on) */
    const up = toBody(b, 0, 0, -1), sx = Math.hypot(a[1], a[2]) || 1e-9, K = 12 * off + 13 * Math.min(off, 10 * DEG), m0 = p || h;
    /* (close on, the fine tracking: an integral of the aim's error, so a steady pull short of the g asked for leaves no
       steady error; let go as soon as the aim is more than 3 degrees off) */
    if (off < 3 * DEG) { m0._iy = (m0._iy || 0) + DT * a[1] / len; m0._iz = (m0._iz || 0) + DT * a[2] / len; } else { m0._iy = 0; m0._iz = 0; }
    const ly = K * a[1] / sx + up[1] + 30 * (m0._iy || 0), lz = K * a[2] / sx + up[2] + 30 * (m0._iz || 0);
    const qd = 0.5 * (b.rho > 0 ? b.rho : 1.225) * b.tas * b.tas, arm = qd > 4200 ? 4200 / qd : 1, armE = qd > 8400 ? 8400 / qd : 1;
    const g = Math.min(sk('gmax', s), gLim), aoa = sk('aoa', s) * DEG;
    const phiErr = DM.atan2(ly, -lz), mag = Math.hypot(ly, lz), kRoll = mag > 0.5 ? 1 : mag / 0.5;
    const aHi = b.alpha > 0.6 * aoa ? clamp(1 - (b.alpha - 0.6 * aoa) / (0.4 * aoa), 0.25, 1) : 1;
    h.roll = clamp(2 * phiErr * kRoll - 0.5 * b.p, -arm * aHi, arm * aHi);
    const onIt = clamp(1 - (Math.abs(phiErr) * kRoll - 20 * DEG) / (50 * DEG), 0, 1);
    const want = clamp(-lz > 0 ? Math.min(mag, 1 + (mag - 1) * onIt) : -0.5 * onIt, -0.5, g);
    /* (the g flown as the angle of attack it needs, C_L = n W / (q S) over the wing's slope from its zero-lift angle,
       held to the buffet; a proportional hand with an integral for the trim, damped by the pitch rate) */
    const m = p || h, S = b.af.S || 22.5, CL = want * b.m * AIR.G0 / ((qd > 50 ? qd : 50) * S);
    const ad = clamp(-2 * DEG + CL / 4.3, -0.15, aoa), err = ad - b.alpha;
    let st = m._stick != null ? m._stick : 0;
    st = clamp(st + DT * 1.5 * err, -0.5, 0.8);
    m._stick = st;
    h.pitch = clamp(st + 2.5 * err - 0.25 * b.q, -armE, armE);
    h.yaw = clamp(4 * b.beta - 0.5 * b.r + (off < 3 * DEG ? 8 * a[1] / len : 0), -1, 1);
  }

  /* ---- an airship's crew ---------------------------------------------------------------------------------------------- */
  const HULL = new WeakMap          ();
  function hullOf(af     )      { if (!HULL.has(af)) HULL.set(af, W.shapesOf(af).find((s     ) => s.sh === 2 && s.kind === 0) || null); return HULL.get(af); }
  const wrapA = (a        ) => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  function airship(f     , u     )       {
    const F = u.F, b = F.b, h = F.hands, p = u.man, s = p.skill, t = f.t, E = W.eulerOf(b);
    b.aim = b.aim || {};
    let near      = null, nd = Infinity, fighters = 0;
    for (const o of f.units) {
      if (o.side === u.side || o.dead) continue;
      const ob = o.F.b, r = Math.hypot(ob.n - b.n, ob.e - b.e, ob.d - b.d);
      if (r < 15000 && r < nd) { nd = r; near = o; }
      if (o.kind === 'plane' && r < 4000) fighters++;
    }
    for (const m of f.men) if (m.side !== u.side && !m.dead) { const r = Math.hypot(m.n - b.n, m.e - b.e, m.d - b.d); if (r < 2500) fighters += 0.5; }
    /* the coxswains */
    h.throttle = near ? 1 : 0.5;
    h.ballast = fighters > 0 && -b.d - f.ground(b.e, b.n) < 2000 ? 1 : 0;
    h.pitch = clamp(-E.theta * 3 - b.q * 4, -1, 1);
    if (near && near.kind === 'airship') {
      const brg = DM.atan2(near.F.b.e - b.e, near.F.b.n - b.n), want = nd > sk('gunOpen', s) * 0.8 ? brg : brg - PI / 2 * (DM.sin(brg - E.psi) >= 0 ? 1 : -1);
      const e = wrapA(want - E.psi);
      h.yaw = clamp(e * 2 - b.r * 20, -1, 1);
    } else h.yaw = clamp(-b.r * 20, -1, 1);
    h.fire = 0;
    /* the gunners: each from his own gun, at the nearest enemy his gun's arcs reach and her own hull does not hide */
    const hull = hullOf(b.af);
    for (const g of p.guns) {
      if (t >= g.judgeAt) { g.judgeAt = t + 1.5; g.leadErr = sk('leadBias', s) + sk('leadSd', s) * p.r.n(); g.aimN = [p.r.n(), p.r.n()]; }
      const at = pointOf(b, g.at[0], g.at[1], g.at[2]), range = sk('gunOpen', s) * 1.3, wob = sk('aimSd', s) * DEG;
      let best      = null, bd = range;
      const consider = (T     ) => {
        const r = Math.hypot(T.n - at[0], T.e - at[1], T.d - at[2]);
        if (r >= bd) return;
        const L = leadPoint(b, T, g.spec, g, at), a = toBody(b, L[0], L[1], L[2]);
        const az = DM.atan2(a[1], a[0]), el = DM.atan2(-a[2], Math.hypot(a[0], a[1]));
        if (!g.all && (az < g.azLo || az > g.azHi)) return;
        if (el < g.elLo || el > g.elHi) return;
        /* (her own hull in the way: the line from the gun crossed against it, in the reference axes) */
        if (hull) { const q = toBody(b, T.n - b.n, T.e - b.e, T.d - b.d); if (AR.cross(hull, g.at[0], g.at[1], g.at[2], q[0] + b.cgx, q[1] + b.cgy, q[2] + b.cgz) && AR.XO.t1 > 0.02 && AR.XO.t1 < 1) return; }
        bd = r; best = { az, el };
      };
      for (const o of f.units) if (o.side !== u.side && !o.dead && clearOf(f, p, b, o.F.b, o)) consider(o.F.b);
      for (const m of f.men) if (m.side !== u.side && !m.dead && clearOf(f, p, b, m, m, CLOUD_GROUND)) consider({ n: m.n, e: m.e, d: m.d, vn: 0, ve: 0, vd: 0 });
      if (!best) { b.aim[g.id] = [b.s[g.off + 4], b.s[g.off + 5], 0]; continue; }
      const az = wrapA(best.az + g.aimN[0] * wob), el = best.el + g.aimN[1] * wob;
      const laid = Math.hypot(wrapA(az - b.s[g.off + 4]), el - b.s[g.off + 5]) < 2 * DEG;
      if (laid && bd < sk('gunOpen', s) && t >= g.pauseUntil && t >= g.burstUntil) { g.burstUntil = t + sk('burst', s); g.pauseUntil = g.burstUntil + 1; }
      b.aim[g.id] = [az, el, t < g.burstUntil ? 1 : 0];
    }
  }

  /* ---- men on the ground (C4) ------------------------------------------------------------------------------------------- */
  const KIT                      = {
    /* a rifle with the Mk VII round, and a machine gun with the same in belts of a tracer in five (EST) */
    rifle: { cal: 0.0079, m: 0.011275, ff: 0.550, v0: 744, rate: 0, tr: 0, pen: 4, disp: 0.0012 },
    mg: { cal: 0.0079, m: 0.011275, ff: 0.550, v0: 744, rate: 9, tr: 5, pen: 4, disp: 0.003 },
  };
  function man(f     , m     )       {
    if (m.dead) return;
    const t = f.t, s = m.skill, K = KIT[m.kit];
    if (t >= m.judgeAt) { m.judgeAt = t + 2; m.leadErr = sk('leadBias', s) + sk('leadSd', s) * m.r.n(); m.aimN = [m.r.n(), m.r.n()]; }
    let T      = null, td = m.kit === 'mg' ? 1200 : 900;
    for (const o of f.units) { if (o.side === m.side || o.dead) continue; const ob = o.F.b, r = Math.hypot(ob.n - m.n, ob.e - m.e, ob.d - m.d); if (r < td && clearOf(f, m, m, ob, o)) { td = r; T = o; } }
    if (!T) return;
    /* (a gunner's bursts: a second and a half on, two off, his rate kept to the round; a rifleman's aimed rounds) */
    if (m.kit === 'mg' && t >= m.burstUntil && t >= m.pauseUntil) { m.burstUntil = t + 1.5; m.pauseUntil = t + 3.5; if (m.nextShot < t) m.nextShot = t; }
    if (m.kit === 'mg' ? !(t < m.burstUntil && t >= m.nextShot) : t < m.nextShot) return;
    m.nextShot = m.kit === 'mg' ? m.nextShot + 1 / K.rate : t + sk('shotEvery', s);
    const L = leadPoint(null, T.F.b, K, m, [m.n, m.e, m.d]), wob = sk('aimSd', s) * DEG;
    /* his aim and his rifle's scatter turned off the line in its own frame, round at any elevation */
    const az0 = DM.atan2(L[1], L[0]), el0 = DM.atan2(-L[2], Math.hypot(L[0], L[1]));
    const ca = DM.cos(az0), sa = DM.sin(az0), ce = DM.cos(el0), se = DM.sin(el0);
    const gy = m.aimN[0] * wob + K.disp * m.r.n(), gz = m.aimN[1] * wob + K.disp * m.r.n();
    let dn = ce * ca - sa * gy - se * ca * gz, de = ce * sa + ca * gy - se * sa * gz, dd = -se - ce * gz;
    const ln = Math.sqrt(dn * dn + de * de + dd * dd); dn /= ln; de /= ln; dd /= ln;
    m.k++;
    f.rounds.push({ n: m.n, e: m.e, d: m.d, vn: K.v0 * dn, ve: K.v0 * de, vd: K.v0 * dd, t, t0: t, cal: K.cal, m: K.m, ff: K.ff,
      nat: K.tr && m.k % K.tr === 0 ? W.NAT.tracer : W.NAT.ball, heKg: 0, life: 8, gun: m.id, k: m.k, from: null, pen: K.pen, vref: K.v0, by: m.id });
    m.fired++; m.shotAt = t;
  }

  /* ---- the fight ------------------------------------------------------------------------------------------------------ */
  /* make({ ground(e, n), datum, units: [{ key, side, skill, e, n, h, psi, V, throttle, seed, afire }], men: [{ kit, side, skill, e, n }],
     country, sky }): a scene may bring its country (airground.ts; then its ground is the country's) and its sky ({lat, lon,
     t0 world seconds, cloud}: the light the men on the ground see by, airmen.ts). A fight with a sky is fought in that
     place's own air (one air, 7.38: air.ts placeAir, the sky's column there at the fight's hour, as a battle placed there
     reads it): the aircraft, their rounds and the men falling from them. Its datum stands on the sky's ground there (the
     scene's own datum, 0 for every scene so far, over it), so a height in the fight is one the sky knows. Without a sky,
     or with S.oneAirModel off, the standard day over the scene's datum, as before. */
  function make(o     )      {
    if (o.country && !o.ground) o = Object.assign({}, o, { ground: o.country.heightAt });
    const K = root.CinderSky, Y = o.sky, placed = !!(Y && K && AIR.placeAir && AIR.ONE && AIR.ONE.on !== false && typeof Y.lat === 'number' && typeof Y.lon === 'number' && typeof Y.t0 === 'number');
    const place = placed ? AIR.placeAir(Y.lat, Y.lon, Y.t0) : null;
    const f      = { t: 0, units: [], men: [], rounds: [], hits: [], log: [], ground: o.ground, datum: (o.datum || 0) + (placed ? K.site(Y.lat, Y.lon).elev : 0), byBody: new Map(), country: o.country || null, sky: o.sky || null };
    /* the fight's air by height above sea level and fight time (s): the place's, or null for the standard day */
    f.air = place ? (h        , t        , out     ) => place.read(h, t, out) : null;
    let i = 0;
    for (const d of o.units) {
      const F = FL.start(d.key, { e: d.e, n: d.n, psi: d.psi, ground: o.ground, datum: f.datum, seed: d.seed != null ? d.seed : 1000 + i, air: { h: d.h, V: d.V, throttle: d.throttle }, placeAir: f.air || undefined });
      const b = F.b, man      = { skill: d.skill != null ? d.skill : 1, seen: new Map(), lookAt: 0, breakUntil: -1, breakFrom: null, extendUntil: -1, burstUntil: -1, judgeAt: 0, leadErr: 0, aimN: [0, 0], target: null, mode: '', r: rng(7919 * (i + 1) + (d.seed || 0)) };
      man.spec = roundOf(b);
      if (F.craft.kind === 'airship') {
        man.guns = [];
        for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'gun') {
          const g = e.fig;
          man.guns.push({ id: P.id, off: e.off, at: P.at, spec: { cal: g.d, m: g.mb, ff: g.ff, v0: g.v0 }, azLo: g.azLo, azHi: g.azHi, elLo: g.elLo, elHi: g.elHi, all: g.azLo <= -PI && g.azHi >= PI, judgeAt: 0, leadErr: 0, aimN: [0, 0], burstUntil: -1, pauseUntil: -1 });
        }
      }
      /* (a scene may open with an aircraft's fuel alight, `afire`: the flak's doing, before the fight begins; (Installed
         7.167) an airship's, its first gas cell alight, its fire's clock started) */
      if (d.afire) {
        let lit = false;
        for (const P of b.af.parts) { const e = P.fx.find((x     ) => x.def.name === 'vital' && x.fig.kind === W.VITAL.fuel); if (e) { b.s[e.off + 1] = 1; if (b.burning == null) b.burning = b.t; lit = true; break; } }
        if (!lit) for (const P of b.af.parts) { const e = P.fx.find((x     ) => x.def.name === 'cellhit'); if (e) { b.s[e.off + e.def.states - 1] = 0; break; } }
      }
      const merlin = b.af.parts.find((P     ) => P.fx.some((e     ) => e.def.name === 'cooling')) || null;
      const u = { id: d.id || F.craft.key + i, F, side: d.side, man, dead: null, kind: F.craft.kind, engine: merlin, prev: null       , tips: FL.hardPoints(b.af).pts.filter((x     ) => /tip/.test(x.name)) };
      f.units.push(u); f.byBody.set(b, u);
      i++;
    }
    for (const d of o.men || []) {
      const g = o.ground(d.e, d.n);
      f.men.push({ id: d.id || d.kit + f.men.length, kit: d.kit, side: d.side, skill: d.skill != null ? d.skill : 1, n: d.n, e: d.e, d: -(g + 1.6), g, r: rng(104729 + 31 * f.men.length), judgeAt: 0, leadErr: 0, aimN: [0, 0], nextShot: 1 + f.men.length * 0.37, burstUntil: -1, pauseUntil: -1, k: 0, fired: 0, dead: null });
    }
    return f;
  }
  const RW      = {};
  /* does the segment a->b (NED, over the step) of a point of one aircraft pass inside the other's volumes? */
  function sweep(B     , a0          , a1          , b0          )          {
    const p = toBody(B, a0[0] - b0[0], a0[1] - b0[1], a0[2] - b0[2]), q = toBody(B, a1[0] - B.n, a1[1] - B.e, a1[2] - B.d);
    for (const S of W.shapesOf(B.af)) if (AR.cross(S, p[0] + B.cgx, p[1] + B.cgy, p[2] + B.cgz, q[0] + B.cgx, q[1] + B.cgy, q[2] + B.cgz) && AR.XO.t2 >= 0 && AR.XO.t1 <= 1) return true;
    return false;
  }
  function step(f     )       {
    const AM = root.CinderAirMen;
    for (const u of f.units) {
      /* (a pilot getting out of a lost aircraft has his hands on his harness, not the stick: airmen.ts) */
      if (AM && AM.aboard(f, u)) continue;
      /* (an aircraft given `script` is flown by it, not by its crew: a target for the checks, or a player's) */
      if (!u.dead) { if (u.script) u.script(f, u); else if (u.kind === 'plane') fighter(f, u); else airship(f, u); }
      else { u.F.hands.fire = 0; if (u.F.b.aim) for (const k in u.F.b.aim) u.F.b.aim[k][2] = 0; }
    }
    for (const m of f.men) man(f, m);
    const bodies        = [];
    for (const u of f.units) {
      const b = u.F.b;
      u.prev = [b.n, b.e, b.d];
      if (u.F.crashed) continue;
      u.F.world.t = f.t;
      FL.stepOnce(u.F);
      AR.take(b, f.rounds);
      if (u.F.crashed && !u.crashLogged) { u.crashLogged = true; f.log.push({ t: +f.t.toFixed(2), who: u.id, what: 'down: ' + u.F.crashed }); if (!u.dead) u.dead = u.F.crashed; }
      if (!u.F.crashed) bodies.push(b);
    }
    f.t += DT;
    RW.datum = f.datum; RW.ground = f.ground; RW.air = f.air; RW.t = f.t;
    const hits        = [], gone = AR.fly(f.rounds, f.t, RW, bodies, hits);
    for (const H of hits) {
      W.strike(H.b, H);
      const u = f.byBody.get(H.b), by = H.R.from ? f.byBody.get(H.R.from) : null;
      f.hits.push({ t: +H.t.toFixed(3), on: u ? u.id : '?', part: H.s.name, kind: H.s.kind, nat: H.R.nat, dir: H.dir, by: by ? by.id : H.R.by, stopped: H.stopped, p: H.p });
    }
    /* the men: a round passing within 0.35 m of a man's middle, between his feet and his head, strikes him (EST: a man
       as a post 1.7 m tall) */
    if (f.men.length) for (const R of f.rounds.concat(gone)) {
      if (R.pn == null) continue;
      for (const m of f.men) {
        if (m.dead || R.by === m.id) continue;
        const ax = R.pn - m.n, ay = R.pe - m.e, sx = R.n - R.pn, sy = R.e - R.pe, ll = sx * sx + sy * sy;
        let k = ll > 0 ? -(ax * sx + ay * sy) / ll : 0; k = k < 0 ? 0 : k > 1 ? 1 : k;
        const dx = ax + k * sx, dy = ay + k * sy, h = -(R.pd + k * (R.d - R.pd)) - m.g;
        if (dx * dx + dy * dy < 0.35 * 0.35 && h > 0 && h < 1.7) { m.dead = 'hit'; const by = R.from ? f.byBody.get(R.from) : null; f.log.push({ t: +f.t.toFixed(2), who: m.id, what: 'hit by ' + (by ? by.id : R.by) }); }
      }
    }
    /* what has befallen each: its pilot out, a fire, a break, a seizure, a cell alight */
    for (const u of f.units) {
      const b = u.F.b, why = b.out ? b.out : b.broken != null ? 'broke up in its fire' : null;
      if (why && !u.dead) { u.dead = why; f.log.push({ t: +f.t.toFixed(2), who: u.id, what: why }); }
      if (b.burning != null && !u.burnLogged) { u.burnLogged = true; f.log.push({ t: +f.t.toFixed(2), who: u.id, what: 'on fire' }); }
      if (b.cut) {
        const names = ['elevator', 'aileron', 'rudder'], L = u.cutLogged || (u.cutLogged = {});
        if (u.kind === 'airship') { if (!L.ship && (b.cut[0] || b.cut[2])) { L.ship = true; f.log.push({ t: +f.t.toFixed(2), who: u.id, what: 'half the crew of her control car are down: her wheels go unanswered' }); } }
        else for (let c = 0; c < 3; c++) if (b.cut[c] && !L[c]) { L[c] = true; f.log.push({ t: +f.t.toFixed(2), who: u.id, what: 'its ' + names[c] + ' cables cut' }); }
      }
      if (u.kind === 'airship') for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'cellhit' && b.s[e.off + e.def.states - 1] >= 0 && !(u.alight || (u.alight = {}))[P.id]) { u.alight[P.id] = true; f.log.push({ t: +f.t.toFixed(2), who: u.id, what: P.id + ' alight' }); if (!u.dead) u.dead = 'afire'; }
      if (u.engine && !u.seizedLogged && W.engineHealth(b, u.engine) < 0) { u.seizedLogged = true; f.log.push({ t: +f.t.toFixed(2), who: u.id, what: 'engine seized' }); }
    }
    /* aircraft that touch: each one's centre and wing tips swept over the step against the other's volumes */
    for (let i = 0; i < f.units.length; i++) for (let j = 0; j < f.units.length; j++) {
      const A = f.units[i], B = f.units[j];
      if (i === j || A.F.crashed || B.F.crashed || !A.prev || !B.prev) continue;
      const a = A.F.b, bb = B.F.b, r = Math.hypot(a.n - bb.n, a.e - bb.e, a.d - bb.d);
      if (r > W.reachOf(bb) + W.reachOf(a) + 6) continue;
      let hit = sweep(bb, A.prev, [a.n, a.e, a.d], B.prev);
      for (const tp of A.tips) { if (hit) break; const w1 = pointOf(a, tp.p[0], tp.p[1], tp.p[2]), d = [w1[0] - a.n, w1[1] - a.e, w1[2] - a.d]; hit = sweep(bb, [A.prev[0] + d[0], A.prev[1] + d[1], A.prev[2] + d[2]], w1, B.prev); }
      /* (they fall, not freeze: a fighter that meets anything is wrecked, its pilot out and its controls dead; a ship
         struck tears a hole of a metre and a half in the cell there, EST) */
      if (hit) for (const [U, O] of [[A, B], [B, A]]) {
        if (U.collided) continue;
        U.collided = true;
        const ub = U.F.b, why = 'collided with ' + O.id;
        if (U.kind === 'plane') { ub.out = ub.out || why; ub.broken = ub.broken != null ? ub.broken : ub.t; if (!ub.cut) ub.cut = new Float64Array(W.CH.trigger + 1); ub.cut[0] = ub.cut[1] = ub.cut[2] = 1; }
        else {
          const q = toBody(ub, O.F.b.n - ub.n, O.F.b.e - ub.e, O.F.b.d - ub.d), x = q[0] + ub.cgx;
          let cell      = null, cd = Infinity;
          for (const S of W.shapesOf(ub.af)) if (S.kind === W.VITAL.cell) { const d = Math.abs(S.c[0] - x); if (d < cd) { cd = d; cell = S; } }
          if (cell) W.strike(ub, { R: { cal: 1.4, heKg: 0, nat: W.NAT.ball, m: 1, pen: 0, vref: 1 }, b: ub, s: cell, t: f.t, p: [x, q[1] + ub.cgy, q[2] + ub.cgz], q: [x, q[1] + ub.cgy, q[2] + ub.cgz], dir: 'in', v: [0, 0, 0], speed: 0, stopped: 'stopped' });
        }
        f.log.push({ t: +f.t.toFixed(2), who: U.id, what: why });
        if (!U.dead) U.dead = why;
      }
    }
    /* the men out of their aircraft: falling, under their canopies, on the ground (airmen.ts) */
    if (AM) AM.step(f);
  }
  function run(f     , secs        , each                   )      { const n = Math.round(secs / DT); for (let i = 0; i < n; i++) { step(f); if (each) each(f); } return f; }

  root.CinderAirFight = { SKILL, KIT, make, step, run, leadPoint, tofTable, steer, halfSize };
  if (typeof module !== 'undefined') module.exports = root.CinderAirFight;
})(typeof globalThis !== 'undefined' ? globalThis : this);
