/* GENERATED from src/sounders-rail.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sounders-rail.ts (Sounders aboard): a locomotive's horn, sounded as its driver sounds it and by its own railway's
   rules, on the battle's one model of a sounder (beeps.ts, S.beepModel). The train is the battle's (railwatch.ts: the
   world's train in a window, every car a vehicle of the battle); its horn is a sounder of its leading locomotive, on the
   cab's roof facing along the track, followed along the line even before the train is in sight (its pose from the
   line, past the window's end), heard by the battle's men by the tone's own law and voiced by the page as the horn makes
   it (gunaudio.js renderSounder: a reed's valve strokes through its bells).

     THE HORN        what a locomotive carries is its railway's. On a 1,520 mm railway (the Vir line's stock, trains.ts) a
                     tyfon (GOST 28466-90, type 1: its lowest harmonic 370 +/- 10 Hz, 120 +/- 5 dB overall at 5 m on its
                     axis, so 134 dB at a metre; a single trumpet facing out, EST 8 dB quieter behind) and a signal whistle
                     of low volume for towns (type 1: 650 +/- 50 Hz, 105 +/- 10 dB at 5 m). On a North American line the
                     five-chime air horn (Nathan K5LA's chord, 311 to 622 Hz) at 96 to 110 dB(A) 100 ft ahead (49 CFR
                     229.129: EST 104), two of its five bells facing back as they are usually mounted (EST 4 dB quieter
                     behind). Each unit a little off its maker's figure (unitOf).
     THE RULES       a 1,520 mm railway's (Instruction on signalling, Kazakhstan 2011, pp. 113-124; Russia's alike): the
                     warning signal, one long, approaching crossings and people on the track (and stations, cuttings,
                     curves and tunnels, which the window does not hold), repeated several times in fog or a blizzard
                     (EST three); in a town the whistle of low volume, unless men or an obstacle may be run down (p. 118).
                     North America's: for a public crossing two long, one short and one long, begun 15 to 20 s before it
                     and never more than a quarter of a mile short of it, the last long held until the engine is on it
                     (49 CFR 222.21); a succession of short sounds for men on the track (GCOR 5.8.2, EST). Long EST 2.6
                     to 3.4 s by the driver's hand, short 0.8 to 1.2, a short and rapid one 0.5.
     WHAT HE SEES    the track ahead as far as the day's visibility (light-seen.ts), by night as far as his headlight shows
                     a man (49 CFR 229.125: 800 ft; EST the Vir line's the same). A man, one of the infected or a
                     vehicle on the track or beside it (EST within 5 m of its middle) and to be reached within 20 s (EST,
                     the crossing rule's warning time) is warned with the warning signal, once; one fouling it (49 CFR
                     214.7: within 4 ft of the near rail's field side, 2.05 m of the middle on this gauge) inside the
                     distance the train needs to stop (trains.ts: full service 0.45 m/s2 once the brakes have run down
                     the train, a second and a half for his hand) is given the short blasts, again every few seconds
                     while he stays. The crossings are where the window's roads cross its line.
     NOT YET         the window's train does not answer the window (railwatch.ts): he sounds, but it does not brake;
                     a man on the line hears the horn but does not yet step off for it; the town's crossings
                     (town-grow.ts plan.crossings) have no trains.

   EST unless cited. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || !SIM.Simulation.beepModel) return;
  const S = SIM.Simulation, BEEP = S.beepModel, M = BEEP.math, DM = root.CinderDMath || Math;
  if (!M || !M.sounder) return;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const q = (x        , k        ) => Math.round(x / k) * k;
  const FT = .3048;

  /* ---- the horns' transducers (renderSounder's kinds) ---- */
  Object.assign(BEEP.transducers, {
    /* a tyfon: a diaphragm on the train's air (0.5 to 1 MPa) and one trumpet; its short pipe fills quickly (EST 0.05 s) */
    railTyfon: { kind: 'reed', bells: [1], tauP: .05, Q: 26 },
    /* the signal whistle: a bell blown by the same air */
    railWhistle: { kind: 'whistle', bells: [1], air: true },
  });
  BEEP.patterns.signal = BEEP.patterns.signal || { event: true, segs: [] };
  Object.assign(BEEP.devices, {
    railTyfon: { tr: 'railTyfon', drive: 'self', f: 370, L1: 120 + 20 * DM.log10(5), tol: [.012, .04, 2], pat: 'signal', out: 'air', dir: 8, face: 0, tells: 'vehicle', din: true },
    railWhistle: { tr: 'railWhistle', drive: 'self', f: 650, L1: 105 + 20 * DM.log10(5), tol: [.03, .04, 3], pat: 'signal', out: 'air', dir: 3, face: 0, tells: 'vehicle', din: true },
    /* the K5LA: its A-weighted level 100 ft ahead taken to a metre and given as its root's (the page plays L1 + A(f)) */
    railK5: { tr: 'trainHorn', drive: 'self', f: 311.1, L1: 104 + 20 * DM.log10(100 * FT) - M.aw(311.1), tol: [.004, .04, 1.5], pat: 'signal', out: 'air', dir: 4, face: 0, tells: 'vehicle', din: true },
  });

  /* ---- the railways' rule books ---- */
  const BOOKS      = {
    '1520': { horn: 'railTyfon', town: 'railWhistle', warn: 'L', fogWarn: 'LLL', danger: 'RRRRRR', crossing: { board: 500 } },
    us: { horn: 'railK5', town: 'railK5', warn: 'L', fogWarn: 'L', danger: 'RRRRRR', crossing: { from: [15, 20], most: 1320 * FT, code: 'LLSX' } },
  };
  const RAIL      = S.soundersRail = {
    on: true, BOOKS,
    near: 5, foul: .83 + 4 * FT,            // m from the track's middle: beside it (EST); fouling it (49 CFR 214.7, this gauge)
    warnT: 20, sightNight: 800 * FT,         // s ahead to warn (EST); his headlight's reach (49 CFR 229.125)
    react: 1.5, brake: .45,                  // s for his hand; full service braking (trains.ts body: m/s2)
    again: 30, dangerEvery: 5,               // s before the same man is warned again; between danger series
    stats: { warn: 0, danger: 0, crossing: 0 },
  };
  /* the book a line keeps: the window's own (settings.railWatch.rules), else the Vir line's 1,520 mm railway's */
  const bookOf = (sim     ) => { const W = S.settings && S.settings.railWatch; return BOOKS[W && W.rules] || BOOKS['1520']; };

  /* ---- where a car is: on its line where the run puts it, even past the window's ends (the line run on straight),
     so a horn is heard coming before the train is in sight ---- */
  BEEP.hosts.rail = function (sim     , id     )      {
    const K = sim.railWatch, RW = S.railWatch;
    if (!K || !K.line || !RW || !RW.along) return null;
    const v = M.byIdOf(sim, 'vehicles').get(id);
    if (!v || v.editorRemoved || v.railOff == null) return null;
    const p = RW.along(K.line, (K.u - K.u0) - v.railOff);
    const z = (sim.heightAt ? sim.heightAt(p.x, p.y) || 0 : 0) + (RW.railTop || .35), sp = K.v || 0;
    return { x: p.x, y: p.y, z, yaw: p.a, vx: DM.cos(p.a) * sp, vy: DM.sin(p.a) * sp, vz: 0 };
  };

  /* ---- the line's arithmetic ---- */
  /* a point's place against the line: how far along it (s) and how far off its middle (d) */
  function project(Ln     , x        , y        )      {
    const P = Ln.pts, Sx = Ln.s;
    let best = Infinity, bs = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const ax = P[i][0], ay = P[i][1], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1;
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1), d = Math.hypot(ax + dx * t - x, ay + dy * t - y);
      if (d < best) { best = d; bs = Sx[i] + t * Math.sqrt(l2); }
    }
    return { s: bs, d: best };
  }
  /* where the window's roads cross its line (s along it), once */
  function crossingsOf(sim     , Ln     )           {
    const out           = [], P = Ln.pts;
    for (const r of sim.roads || []) {
      if (r.rail || !r.points || r.points.length < 2) continue;
      for (let j = 0; j < r.points.length - 1; j++) {
        const [cx, cy] = r.points[j], [ex, ey] = r.points[j + 1];
        for (let i = 0; i < P.length - 1; i++) {
          const ax = P[i][0], ay = P[i][1], bx = P[i + 1][0], by = P[i + 1][1];
          const d = (bx - ax) * (ey - cy) - (by - ay) * (ex - cx);
          if (Math.abs(d) < 1e-9) continue;
          const t = ((cx - ax) * (ey - cy) - (cy - ay) * (ex - cx)) / d, u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
          if (t >= 0 && t <= 1 && u >= 0 && u <= 1) out.push(Ln.s[i] + t * Math.hypot(bx - ax, by - ay));
        }
      }
    }
    return out.sort((a, b) => a - b).filter((s, i, a) => i === 0 || s - a[i - 1] > 10);
  }
  /* the driver's own hand: his long, short and rapid blasts and his gaps; when he starts for a crossing */
  function handOf(id     )      {
    const k = M.idn(id), h = (n        ) => M.hh(k, n);
    return { L: q(2.6 + .8 * h(71), .1), S: q(.8 + .4 * h(73), .05), R: q(.45 + .1 * h(79), .05), g: q(.6 + .3 * h(83), .05), rg: q(.35 + .1 * h(89), .05),
      fogG: q(1.6 + .6 * h(97), .1), lead: 15 + 5 * h(101), react: .5 + .8 * h(103) };
  }
  /* a signal's blasts from its code (L long, S short, R short and rapid, X the long held to the crossing: `hold` s) */
  function blastsOf(code        , H     , hold        , fog         )             {
    const out             = [];
    for (let i = 0; i < code.length; i++) {
      /* (the held long to the half second: the page makes each length of blast once) */
      const c = code[i], len = c === 'L' ? H.L : c === 'S' ? H.S : c === 'R' ? H.R : Math.max(H.L, q(hold, .5));
      const last = i === code.length - 1, gap = c === 'R' ? H.rg : fog && c === 'L' ? H.fogG : H.g;
      out.push([len, last ? 0 : gap]);
    }
    return out;
  }
  function stateOf(sim     , K     )      {
    const st = M.stateOf(sim);
    if (!st.rail || st.rail.K !== K) st.rail = { K, xings: crossingsOf(sim, K.line), done: new Set(), warned: new Map(), danger: -1e9, until: -1e9, vis: null, visAt: -1e9 };
    return st.rail;
  }
  function hornOf(sim     , lead     , kind        )      {
    const st = M.stateOf(sim), key = 'horn:v' + lead.id + ':' + kind;
    let s = st.byKey.get(key);
    if (!s) {
      s = M.sounder(sim, key, kind, { t: 'v', id: lead.id, list: 'rail' });
      const C = (S.vehicleClasses && S.vehicleClasses[lead.vehicleClass]) || {};
      s.off = [(C.w || 18) / 2 - 1.2, 0, (C.h || 4.4) + .25];
    }
    s.team = lead.team != null ? lead.team : null; s.indoor = false;
    return s;
  }
  function blow(sim     , R     , s     , blasts            , why        )       {
    const now = sim.time, H = R.hand;
    let t = Math.max(now + BEEP.every + H.react, R.until + H.g);
    for (const [len, gap] of blasts) { s.ev.push([t, len, s.f, s.f, null, 0]); t += len + gap; }
    R.until = t; s.on = true;
    RAIL.stats[why] = (RAIL.stats[why] || 0) + 1;
    if (RAIL.trace) RAIL.trace.push([now, s.key, why, blasts.map((b) => b[0]).join('/')]);
  }
  function visOf(sim     , R     )         {
    if (sim.time - R.visAt < 5 && R.vis != null) return R.vis;
    const LS = root.CinderLightSeen;
    let v = LS && LS.visKm ? LS.visKm(sim) * 1000 : NaN;
    if (!Number.isFinite(v)) v = sim.weather === 'FOG' ? 400 : 20000;
    R.vis = v; R.visAt = sim.time;
    return v;
  }

  function railRead(sim     )       {
    const K = sim.railWatch;
    if (!RAIL.on || !K || !K.cars || !K.cars.length || !K.line || !K.line.pts) return;
    const lead = K.cars.find((v     ) => v.railKind === 'loco' && !v.editorRemoved);
    if (!lead) return;
    const R = stateOf(sim, K), B = bookOf(sim), now = sim.time;
    R.hand = R.hand || handOf(lead.id);
    for (const s of M.stateOf(sim).list) if (s.on && /^horn:v/.test(s.key) && now > R.until) s.on = false;
    const v = K.v || 0;
    if (v < .3) return;
    const front = K.u - K.u0, vis = visOf(sim, R), night = (sim.timeOfDay || (S.settings && S.settings.timeOfDay)) === 'night';
    /* fog, a blizzard or the like: the visibility under a kilometre (EST) */
    const sight = night ? Math.min(vis, RAIL.sightNight) : vis, fog = sim.weather === 'FOG' || vis < 1000;
    const kind = sim.town ? B.town : B.horn;
    /* the crossings ahead */
    for (const sx of R.xings) {
      if (sx <= front || R.done.has(sx)) continue;
      const ahead = sx - front, C0 = B.crossing;
      if (C0.board != null) {
        if (ahead > C0.board) continue;
        R.done.add(sx);
        blow(sim, R, hornOf(sim, lead, kind), blastsOf(fog ? B.fogWarn : B.warn, R.hand, 0, fog), 'crossing');
      } else {
        if (ahead > Math.min(C0.most, v * R.hand.lead)) continue;
        R.done.add(sx);
        const T = ahead / v, H = R.hand, pre = 2 * (H.L + H.g) + H.S + H.g;
        blow(sim, R, hornOf(sim, lead, kind), blastsOf(C0.code, H, T - pre - H.react, false), 'crossing');
      }
    }
    /* men and vehicles on the line ahead, as far as he can see */
    const stop = v * (RAIL.react + (3 + (K.len || 0) / 150) / 2) + v * v / (2 * RAIL.brake);
    const reach = Math.min(sight, Math.max(v * RAIL.warnT, stop) + 20);
    const head = S.railWatch.along(K.line, front), r2 = (reach + 10) * (reach + 10);
    let warn      = null, danger = false;
    const look = (o     , half        ) => {
      const dx = o.x - head.x, dy = o.y - head.y;
      if (dx * dx + dy * dy > r2) return;
      const p = project(K.line, o.x, o.y), ahead = p.s - front;
      if (ahead <= 0 || ahead > reach || p.d > RAIL.near + half) return;
      if (p.d <= RAIL.foul + half && ahead <= stop) danger = true;
      if (!warn || ahead < warn.ahead) warn = { id: o.id, ahead };
    };
    for (const u of sim.units || []) if (u.alive && !u.dead && !u.mounted && !u.editorRemoved && !u.isRow) look(u, 0);
    for (const w of sim.vehicles || []) {
      if (w.rail || w.riding || w.railHidden || w.editorRemoved || w.destroyed || w.ship) continue;
      const C = S.vehicleClasses && S.vehicleClasses[w.vehicleClass];
      look(w, C ? (C.d || 2) / 2 : 1);
    }
    if (danger && now - R.danger >= RAIL.dangerEvery && now >= R.until - .5) {
      R.danger = now;
      blow(sim, R, hornOf(sim, lead, B.horn), blastsOf(B.danger, R.hand, 0, false), 'danger');
    } else if (warn && warn.ahead <= v * RAIL.warnT && now >= R.until) {
      const last = R.warned.get(warn.id);
      if (last == null || now - last >= RAIL.again) {
        R.warned.set(warn.id, now);
        blow(sim, R, hornOf(sim, lead, kind), blastsOf(fog ? B.fogWarn : B.warn, R.hand, 0, fog), 'warn');
      }
    }
  }
  BEEP.readers.push({ name: 'rail', when: (sim     ) => !!(sim.railWatch && sim.railWatch.cars), read: railRead });
  RAIL.project = project; RAIL.crossingsOf = crossingsOf; RAIL.handOf = handOf; RAIL.blastsOf = blastsOf; RAIL.bookOf = bookOf;
})(typeof globalThis !== 'undefined' ? globalThis : this);
