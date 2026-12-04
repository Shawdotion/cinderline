/* GENERATED from src/satellites.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* satellites.ts (The constellation 7.160): THE world's satellites, every system's in one list: GPS now, and the others
   on the road (Transit, GLONASS, Galileo, BeiDou, Starlink) as they come. One model: a satellite is its orbit
   (orbits.ts), its life (in orbit, testing, healthy, set aside), and what it sends (its system's file: gps.ts); the sky
   over any place at any world time is read from them, its signals through the battle's own radio (radio.ts spaceLink:
   the spreading, the air, the ground's hills, walls and leaves, the antennas, the noise) and its delays through the
   battle's own upper air (ionosphere.ts: the electrons along the line) and air (radio.ts airDelay: the sky's own
   column). Nothing here touches a battle: the battle's sky is kept beside it (a WeakMap), so a battle is fought to the
   bit with it on or off, watched or not.

     THE BATTLE'S SKY   An engine system, space.sky, once a battle second while someone wants it (the sky card, a test;
                        the receivers that come next): every satellite in orbit, where it stands over the battle's place
                        (its elevation, azimuth, range and range rate), its signal at an antenna on a pole at the battle's
                        middle (C/N0), the air's delay along its line every second and the ionosphere's every 30 s (staggered
                        by satellite, EST: the electrons change in minutes). Kept as rows and as an engine table (one typed
                        column each), so a battle in a worker can hand its sky to the page.

     CinderSats.system(def)                 a system's satellites joined to the world's list (gps.ts does it for GPS)
     CinderSats.list / systems              the satellites and the systems
     CinderSats.status(sat, t)              'unlaunched' | 'raising' | 'testing' (sending, flagged unhealthy) | 'healthy' |
                                            'spare' (set aside, silent: EST, its code passed on)
     CinderSats.inOrbit(t)                  [{sat, st (orbits.ts state), status}] for every satellite up at t
     CinderSats.skyAt(place, t, opts?)      the sky over {lat, lon, h}: [{sat, id, status, el, az, range, rate, cn0?, link?,
                                            tec?, iono?, tropo?}] above opts.mask (rad), with links if opts.rx (a radio end)
                                            and delays if opts.delays
     CinderSats.want(sim, on) / sky(sim)    ask for a battle's sky, and read it {t, rows, place, table}
     CinderSats.model                       the switch (S.satModel) and its cadences */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const Sim = root.CinderSim, S = Sim ? Sim.Simulation : null;
  /* (the radio model is S.radio first: in the page the comms panel takes the global name CinderRadio for its listening
     switch, as radio-net.ts and coast-radio.ts found) */
  const OR = ()      => root.CinderOrbits, RD = ()      => (S && S.radio) || root.CinderRadio, IO = ()      => root.CinderIono, SKY = ()      => root.CinderSky;
  const RE = 6371e3;
  const model      = S ? (S.satModel || (S.satModel = {})) : {};
  if (model.on === undefined) model.on = true;
  Object.assign(model, Object.assign({ every: 1, ionoEvery: 30, mask: -0.1 * Math.PI / 180, mast: 1.5 }, model));

  const SYSTEMS                      = {};
  const SATS        = [];
  function system(def     )       {
    if (SYSTEMS[def.key]) return;
    SYSTEMS[def.key] = def;
    for (const s of def.sats) { s.sys = def.key; s.index = SATS.length; SATS.push(s); }
  }
  function status(s     , t        )         {
    if (t < s.inOrbit) return t < s.launch ? 'unlaunched' : 'raising';
    if (t < s.from) return 'testing';
    if (t >= s.until) return 'spare';
    return 'healthy';
  }

  /* every satellite in orbit at a world time, kept for the last few moments asked */
  const KEPT                               = [];
  function inOrbit(t        )        {
    for (const k of KEPT) if (k.t === t) return k.list;
    const O = OR(), list        = [];
    for (const s of SATS) { if (t < s.inOrbit) continue; list.push({ sat: s, st: O.state(s.body, t), status: status(s, t) }); }
    KEPT.unshift({ t, list }); if (KEPT.length > 4) KEPT.pop();
    return list;
  }

  /* the sky over a place */
  function skyAt(place     , t        , opts      )        {
    opts = opts || {};
    const O = OR(), R = RD(), I = IO(), site = place.site || O.site(place.lat, place.lon, place.h || 0);
    const out        = [], mask = opts.mask ?? model.mask;
    for (const e of inOrbit(t)) {
      const lk = O.look(site, e.st.re, e.st.ve);
      if (lk.el < mask) continue;
      const row      = { sat: e.sat, id: e.sat.id, status: e.status, el: lk.el, az: lk.az, range: lk.range, rate: lk.rate, re: e.st.re };
      if (opts.rx && R && R.spaceLink) {
        const L = R.spaceLink({ id: e.sat.id, re: e.st.re, ve: e.st.ve, W: e.status === 'healthy' || e.status === 'testing' ? e.sat.W : 0, gain: e.sat.gain, f: e.sat.f }, opts.rx, { sim: opts.sim, t, f: e.sat.f, bore: opts.bore });
        row.link = L; row.cn0 = L.visible ? L.cn0 : -Infinity;
      }
      if (opts.delays) {
        if (I && I.slantTec) { const T = I.slantTec(place.lat, place.lon, (place.h || 0) / 1000, lk.el, lk.az, (Math.sqrt(e.st.re[0] ** 2 + e.st.re[1] ** 2 + e.st.re[2] ** 2) - RE) / 1000, t); row.tec = T.tec; row.iono = I.ionoDelay(T.tec, e.sat.f); }
        if (R && R.airDelay) row.tropo = R.airDelay(place.lat, place.lon, place.h || 0, Math.max(lk.el, 0.001), t).total;
      }
      out.push(row);
    }
    out.sort((a, b) => b.el - a.el);
    return out;
  }

  /* ---- the battle's sky ------------------------------------------------------------------------------------------- */
  const SKIES = new WeakMap          ();
  function skyOf(sim     )      {
    let k = SKIES.get(sim);
    if (!k) { k = { want: false, t: -1, rows: [], place: null, iono: new Map             (), table: null }; SKIES.set(sim, k); }
    return k;
  }
  function want(sim     , on = true)       { skyOf(sim).want = !!on; }
  function placeOf(sim     )      {
    const A = sim && sim.atlas;
    if (!(A && A.where && A.when && typeof A.when.t === 'number' && typeof A.where.lat === 'number')) return null;
    const K = SKY(), elev = K ? K.site(A.where.lat, A.where.lon).elev : 0;
    return { lat: A.where.lat, lon: A.where.lon, elev, t0: A.when.t, cx: sim.map ? sim.map.w / 2 : 0, cy: sim.map ? sim.map.h / 2 : 0 };
  }
  function battleSky(sim     )       {
    const P = placeOf(sim); if (!P) return;
    const K = skyOf(sim), t = P.t0 + (sim.time || 0), I = IO(), R = RD();
    const place = { lat: P.lat, lon: P.lon, h: P.elev + model.mast };
    const rows = skyAt(place, t, { rx: { x: P.cx, y: P.cy, h: model.mast, set: 'gnss' }, sim });
    for (const r of rows) {
      if (R && R.airDelay) r.tropo = R.airDelay(P.lat, P.lon, place.h, Math.max(r.el, 0.001), t).total;
      /* the ionosphere's delay along each line, each satellite in its own turn of the 30 s (by its number) */
      const kept = K.iono.get(r.sat.index);
      if (I && I.slantTec && (!kept || t - kept.t >= model.ionoEvery || (Math.floor(t) % model.ionoEvery) === r.sat.index % model.ionoEvery && t - kept.t >= 1)) {
        const hTop = (Math.sqrt(sqr(r.re)) - RE) / 1000;
        const T = I.slantTec(P.lat, P.lon, place.h / 1000, r.el, r.az, hTop, t);
        K.iono.set(r.sat.index, { t, tec: T.tec, iono: I.ionoDelay(T.tec, r.sat.f) });
      }
      const k2 = K.iono.get(r.sat.index);
      if (k2) { r.tec = k2.tec; r.iono = k2.iono; }
    }
    K.rows = rows; K.t = t; K.place = P;
    fillTable(K, rows);
  }
  const sqr = (v          )         => v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
  /* (the sky as an engine table: one typed column each, so a battle in a worker can share it with the page) */
  function fillTable(K     , rows       )       {
    const E = root.CinderEngine; if (!E || !E.table) return;
    if (!K.table) K.table = E.table('space.sky', { sat: 'i32', status: 'u8', el: 'f32', az: 'f32', range: 'f64', rate: 'f32', cn0: 'f32', iono: 'f32', tropo: 'f32' }, { capacity: 64 });
    const T = K.table, ST                         = { healthy: 0, testing: 1, spare: 2, raising: 3, unlaunched: 4 };
    T.clear();
    for (const r of rows) {
      const i = T.add();
      T.col.sat[i] = r.sat.index; T.col.status[i] = ST[r.status] ?? 9; T.col.el[i] = r.el; T.col.az[i] = r.az; T.col.range[i] = r.range; T.col.rate[i] = r.rate;
      T.col.cn0[i] = Number.isFinite(r.cn0) ? r.cn0 : -999; T.col.iono[i] = r.iono ?? 0; T.col.tropo[i] = r.tropo ?? 0;
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'space.sky', reads: ['atlas', 'ground', 'time'], writes: ['space.sky'], phase: 'end', every: model.every,
    when: (sim     ) => model.on === true && !!(sim.atlas && sim.atlas.where && sim.atlas.when) && skyOf(sim).want,
    run(sim     ) { battleSky(sim); },
  });
  function sky(sim     )      { const K = skyOf(sim); return { t: K.t, rows: K.rows, place: K.place, table: K.table }; }

  const api = { system, list: SATS, systems: SYSTEMS, status, inOrbit, skyAt, want, sky, battleSky, model };
  root.CinderSats = api;
  if (S) S.satellites = api;
  /* (a system's file loaded first joins now) */
  if (root.CinderGPS && root.CinderGPS.sats) system({ key: 'gps', name: 'GPS', sats: root.CinderGPS.sats, codeLetter: 'G' });
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
