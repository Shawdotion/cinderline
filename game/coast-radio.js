/* GENERATED from src/coast-radio.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* coast-radio.ts (The sky wave 7.41, parts 4 and 5): the Grey Sea's coast radio stations, the ships' radio watch, and a
   station's coverage for the map. One model of a radio link (radio.ts) and one ionosphere (ionosphere.ts) do all the work;
   this file only says who calls whom, when, from where and on what.

   THE STATIONS (PROPOSALS). A coast radio station at each of the sea's ports, named for it: Ust-Vir Radio, and one for
   each of the Compact's six coasts (Fenmark Radio and the rest). Each stands at its port's quay with its mast at the
   water's edge (a coast station is put on the shore for the ground wave over the sea) and works the maritime bands on
   radio.ts's Coast station set: 1 kW SSB into an 18 m mast radiator, on which it also listens, a ship being as likely on
   one bearing as another (its log-periodic, a beam, is not used here). Its receivers stand away from the town (rural
   man-made noise, EST).

   THE WATCH. Every ship keeps a radio watch and reports her position to her owner's station: a Compact ship to the
   station of her home coast (the ro-ros to Fenmark Radio, the ammunition ships to Terpelân Radio, the stores ship to
   Nederwaard Radio), a Corridor tanker to Ust-Vir Radio. She reports every six hours at sea and at anchor (00, 06, 12
   and 18 Line time) and when she sails, anchors in the roads and comes alongside; alongside she is in her port's hands
   and the six-hourly reports stop (EST: the port's agents speak for her).
   Whether a report gets through is the link (radio.ts link) at that minute between her set where she is (Petrel: 400 W
   into a 10 m whip on her superstructure) and her station, on the frequency her radio officer picks (radio.ts choose: a
   mind choosing from what it knows, untrained to elite: the untrained keeps the day frequency he was given; the trained
   goes by the sun; the skilled by the month's prediction for the hour; the elite works each frequency of his plan). The
   station reads her if the voice procedure's readability is 3 or better (readable with difficulty: a position report is
   short, in a fixed form, its figures said twice). One call a report (EST): a lost report is not called again, the next
   one carries her news. Nothing a voyage does waits on a report, so trains, loads and voyages are as they were.
   Her radio officer's skill is drawn from the world's stream by her name (EST: evenly from 0.1 to 0.95).

   WHY A REPORT IS LOST, in the sky's own terms: a thunderstorm by her station, whose lightning's noise drowned a call
   that would have been read without it; her frequency above the path's MUF, where that is what lost her sky wave (it
   skips over her station, or comes down too weak at the MUF's edge; in a storm, the depleted F2 layer has taken the MUF
   under the month's usual) and her ground wave does not reach; or below the path's LUF, or no frequency
   carrying at all, and then by what holds it down: the aurora where her path crosses the oval, protons over the polar
   cap, a flare's fade-out on the sunlit side, a thunderstorm over the station, the D layer by day, the noise at night
   (the world's thunderstorms come in on the low frequencies after dark); or between the LUF and the MUF and still too
   weak (her whip sends little up the steep rays of a short path).

   Worked when asked: a report's link is worked the first time a card, the map or a measure asks for it, and kept, so the
   world opens as fast as it did. The answer is the same whoever asks first: radio.ts and ionosphere.ts work every figure
   at the rounded keys they keep it by.

   THE COVERAGE (the map's RADIO layer). Who a station hears at the world's hour: from each place, a ship's report (her
   Petrel, as above) to the station, on one frequency or the best of the station's plan (Auto); on rings round the station
   (36 bearings by 30 ranges, from 5 km to 18,000 km), worked a slice at a time at the minute asked (the map asks at the
   hour, and every ten minutes while a flare of M1 or more is in force: a fade-out lasts minutes, not hours).
   With it, on each bearing, the skip distance (where the path's MUF first reaches the frequency: inside it the sky wave
   passes overhead) and the ground wave's reach (the farthest the ground wave alone is read); and the sky at the hour: the
   terminator, the D layer's absorption on a vertical pass at the frequency, the auroral oval, polar cap absorption, and
   the sun and any storm in words.

     CinderCoastRadio.stations()                  {list, by}: the stations (proposals)
     CinderCoastRadio.watch(Z)                    a sea's watch (sea.ts puts it at Z.radio): reports(ship, t), work(report),
                                                  last(ship, t), card(ship, t), between(t0, t1)
     CinderCoastRadio.field(station, f, t)        a station's coverage at the hour of t (f in MHz, or 'auto'); work(F, ms)
     CinderCoastRadio.skyMap(t, f)                the sky at the hour for the map
     CinderCoastRadio.pathCard(station, lat, lon, t)   a click's path to the station: MUF, LUF, the best, its 24 hours */
(function (root     ) {
  'use strict';
  const CR      = root.CinderCoastRadio || (root.CinderCoastRadio = {});
  /* (radio.ts is read where it also puts itself, Simulation.radio: in the page comms-ui.js, loaded after it, names the
     radio voice's own API CinderRadio and so takes that global name) */
  const R = ()      => (root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.radio) || root.CinderRadio, IO = ()      => root.CinderIono, AT = ()      => root.CinderAtlasTime, SEA = ()      => root.CinderSea, FR = ()      => root.CinderFreight;
  const RAD = Math.PI / 180, RE = 6371, HOUR = 3600, DAY = 86400, SIX = 6 * HOUR, ZONE = 2;
  const SHIP_SET = 'petrel', ST_SET = 'coast', ST_NOISE = 'rural';
  /* the readability a report needs to be taken down (3: readable with difficulty) */
  const NEED = 3;
  const r1 = (x        )         => Math.round(x * 10) / 10;
  const now = ()         => (root.performance && root.performance.now ? root.performance.now() : Date.now());
  const fmtF = (f        )         => f >= 10 ? f.toFixed(2).replace(/0$/, '') : f.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');

  /* ---- the stations (proposals) --------------------------------------------------------------------------------- */
  let ST      = null;
  function stations()      {
    if (ST) return ST;
    const P = SEA() && SEA().ports ? SEA().ports() : null; if (!P) return null;
    const list = P.list.map((p     ) => ({ key: p.key, name: p.name + ' Radio', port: p.name, lat: p.lat, lon: p.lon, proposal: true }));
    ST = { list, by: Object.fromEntries(list.map((s     ) => [s.key, s])) };
    return ST;
  }
  const stationEnd = (st     )      => ({ lat: st.lat, lon: st.lon, set: ST_SET, noise: ST_NOISE, id: 'st:' + st.key });
  /* her owner's station: her home port's (a Compact ship's home coast; Ust-Vir for the Corridor's tankers) */
  const stationOf = (s     )      => stations().by[s.home] || stations().by.ustvir;
  /* her radio officer: untrained to elite, from the world's stream by her name (EST) */
  function skillOf(name        )         { const F = FR(); const u = F && F.hash ? (F.hash('radio officer:' + name) % 1000003) / 1000003 : 0.5; return Math.round((0.1 + 0.85 * u) * 100) / 100; }
  const skillWord = (k        )         => k < 0.3 ? 'untrained' : k < 0.6 ? 'trained' : k < 0.85 ? 'skilled' : 'elite';
  const skillHow = (k        )         => k < 0.3 ? 'keeps to the day frequency he was given, whatever the hour' : k < 0.6 ? 'works the plan\'s day or night frequency by the sun'
    : k < 0.85 ? 'works by the month\'s prediction for the hour' : 'calls on each frequency of his plan and keeps the best';

  /* ---- the sky in words, at a path's middle --------------------------------------------------------------------- */
  function skyWords(la1        , lo1        , la2        , lo2        , t        )      {
    const m = R().gcAt(la1, lo1, la2, lo2, 0.5), el = AT().sun(m[0], m[1], t).elev, S = IO().space(t), lt = IO().dAt(m[0], m[1], t).lt;
    const light = el > 6 ? 'day' : el < -6 ? 'night' : lt < 12 ? 'dawn' : 'dusk';
    const flare = S.flare && S.flare.flux >= 1e-5 && el > -6 ? S.flare.cls : null;
    const parts = [light === 'day' ? 'by day' : light === 'night' ? 'at night' : 'at ' + light];
    if (flare) parts.push('a flare (' + flare + ') on the sunlit side');
    const storm = S.g !== 'G0';
    parts.push(storm ? 'a geomagnetic storm, Kp ' + S.kpText + ' (' + S.g + ')' : 'Kp ' + S.kpText);
    if (S.pfu >= 10) parts.push('protons over the polar caps (' + S.s + ')');
    return { light, el: r1(el), kp: S.kp, kpText: S.kpText, g: S.g, storm, flare, pfu: S.pfu, text: parts.join(', ') };
  }
  /* the auroral and polar cap absorption on a path, from the D layer at its ends and its middle (dB at 30 MHz, one pass) */
  function polarOn(la1        , lo1        , la2        , lo2        , t        )      {
    let aa = 0, pca = 0;
    for (const f of [0, 0.25, 0.5, 0.75, 1]) { const m = R().gcAt(la1, lo1, la2, lo2, f), d = IO().dAt(m[0], m[1], t); aa = Math.max(aa, d.aaA30); pca = Math.max(pca, d.pcaA30); }
    return { aa, pca };
  }
  const pathWords = (p     )         => !p ? 'nothing' : p.kind === 'sky' ? p.hops + ' hop' + (p.hops > 1 ? 's' : '') + ' off ' + p.layer : p.kind === 'ground' ? 'the ground wave' : p.kind === 'los' ? 'the direct way' : 'over the horizon';

  /* ---- why a report was lost ------------------------------------------------------------------------------------- */
  /* Why a report was lost, by the same rules the link was worked by: first the noise of a thunderstorm by the station, if
     she would have been read without it; then the skip, if her frequency is over the path's MUF and that is what lost
     her sky wave (no mode left, or one that would have carried but for its loss above the MUF), the ground wave being
     short as well; then the LUF and what holds it down; then too weak. */
  function lostWhy(tx     , rx     , st     , t        , f        , L     , sky     )      {
    const S = IO().space(t), muf = L.muf, Rr = R(), need = Rr.set(ST_SET), readAt = (m        )          => Rr.readOf(m, need.mode).readable >= NEED;
    if (L.storm && L.noiseQuiet != null && readAt(L.signal - L.noiseQuiet - need.req)) {
      const lt = L.storm;
      return { kind: 'thunder', text: 'a thunderstorm by ' + st.name + ' (' + (lt.rate >= 1 ? r1(lt.rate) + ' flashes a minute' : Math.max(1, Math.round(lt.rate * 60)) + ' flashes an hour') + ' from cloud tops at ' + r1(lt.top) + ' km): its lightning\'s noise drowned her, who would have been read without it' };
    }
    if (muf != null && muf > 0 && f > muf) {
      const sp = (L.paths         ).find((p) => p.kind === 'sky');
      if (!sp || readAt(sp.signal + (sp.aboveMuf || 0) - L.noise - need.req)) {
        const pm = Rr.predictedMuf(tx, rx, t, {});
        if (sky.storm && pm > f) return { kind: 'storm', text: fmtF(f) + ' MHz is above the path\'s MUF of ' + r1(muf) + ' MHz: the storm (Kp ' + S.kpText + ', ' + S.g + ') has taken it under the month\'s usual ' + r1(pm) + ' MHz' };
        return { kind: 'skip', text: fmtF(f) + ' MHz is above the path\'s MUF of ' + r1(muf) + ' MHz: the sky wave ' + (sp ? 'comes down ' + r1(sp.aboveMuf) + ' dB the weaker for it' : 'skips over ' + st.name) + ', and the ground wave does not reach' };
      }
    }
    if (muf == null || !(muf > 0)) return { kind: 'closed', text: 'no layer reflects on this path at this hour' };
    const lu = R().luf(tx, rx, t, SHIP_SET, {});
    if (lu.luf == null || f < lu.luf) {
      /* held down by absorption or noise: the aurora's and the protons' first (they black out all of HF below the
         highest), then a flare's, then the day's D layer, else the night's noise */
      const under = lu.luf == null ? 'no frequency up to the MUF of ' + r1(muf) + ' MHz carries her' : fmtF(f) + ' MHz is below the LUF of ' + r1(lu.luf) + ' MHz';
      const po = polarOn(tx.lat, tx.lon, rx.lat, rx.lon, t);
      if (po.aa > 0.3) return { kind: 'aurora', text: under + ': the aurora (its falling electrons absorb HF where her path crosses the oval, Kp ' + S.kpText + ')' };
      if (po.pca > 0.3) return { kind: 'pca', text: under + ': the protons over the polar cap (' + S.s + ')' };
      if (sky.flare) return { kind: 'fadeout', text: under + ': a flare (' + sky.flare + ') fades HF on the sunlit side' };
      /* (the noise as radio.ts names it at the station: a thunderstorm by it, the world's storms after dark, or men's) */
      const nw = (L.why            ).find((w) => /^noise /.test(w)) || '', src = nw.replace(/^noise [^,]*, mostly /, '');
      if (L.storm) return { kind: 'thunder', text: under + ': a thunderstorm by ' + st.name + ' (its lightning the loudest noise there)' };
      if (sky.light !== 'night') return { kind: 'absorbed', text: under + ': the D layer takes it by day' };
      return { kind: lu.luf == null ? 'closed' : 'noise', text: under + ': the night\'s noise at ' + st.name + ', mostly ' + src };
    }
    const p = L.paths[0];
    return { kind: 'weak', text: 'between the LUF (' + r1(lu.luf) + ') and the MUF (' + r1(muf) + ' MHz) and still too weak: ' + (p ? pathWords(p) + (p.elev != null ? ' at ' + Math.round(p.elev) + ' degrees' + (p.elev > 35 ? ', where her whip sends little' : '') : '') + ', ' + Math.round(L.snr) + ' dB over the noise' : 'nothing comes through') };
  }

  /* ---- the watch ------------------------------------------------------------------------------------------------- */
  const KORD                         = { sailed: 0, position: 1, anchored: 2, arrived: 3 };
  CR.watch = function (Z     )      {
    const recs = new Map          ();
    const recOf = (s     )      => { let r = recs.get(s); if (!r) { r = { list: []         , until: Z.t0 }; recs.set(s, r); } return r; };
    /* her reports from the sea's first minute to t: the six-hourly ones where she is not alongside, and her sailings,
       anchorings and arrivals; found a stretch at a time, so the list is the same however its asks are cut */
    function extend(s     , t        )      {
      const rec = recOf(s);
      if (t <= rec.until) return rec;
      Z.W.ensure(t);
      const a = rec.until, add        = [];
      for (let k = Math.floor((a + ZONE * HOUR) / SIX) + 1; ; k++) {
        const ts = k * SIX - ZONE * HOUR; if (ts > t) break;
        const p = SEA().posAt(Z, s, ts); if (!p || /^alongside/.test(p.state)) continue;
        add.push({ t: ts, kind: 'position', ship: s });
      }
      for (const v of s.voys) for (const e of v.events) {
        if (e.t <= a || e.t > t) continue;
        /* (the anchoring that opens the sea's record is where she lay when it began, not a report) */
        const kind = /^sailed for/.test(e.what) ? 'sailed' : /^anchored in the roads/.test(e.what) && e.t > Z.t0 ? 'anchored' : e.what === 'alongside' ? 'arrived' : null;
        if (kind) add.push({ t: e.t, kind, ship: s, what: e.what + (e.where ? ', ' + e.where : '') });
      }
      add.sort((x, y) => x.t - y.t || KORD[x.kind] - KORD[y.kind]);
      for (const r of add) rec.list.push(r);
      rec.until = t;
      return rec;
    }
    function reports(s     , t        )        {
      const L = extend(s, t).list;
      let lo = 0, hi = L.length; while (lo < hi) { const m = (lo + hi) >> 1; if (L[m].t <= t) lo = m + 1; else hi = m; }
      return L.slice(0, lo);
    }
    /* one report's call: her officer's frequency, the link on it, read or lost and why */
    function work(r     )      {
      if (r.res) return r.res;
      const s = r.ship, st = stationOf(s), p = SEA().posAt(Z, s, r.t), sk = skillOf(s.name);
      const tx = { lat: p.lat, lon: p.lon, set: SHIP_SET, id: 'ship:' + s.name }, rx = stationEnd(st);
      const c = R().choose({ skill: sk }, tx, rx, { t: r.t });
      const L = R().link(tx, rx, { t: r.t, f: c.f, how: c.how, cache: false });
      const ok = L.readable >= NEED, sky = skyWords(p.lat, p.lon, st.lat, st.lon, r.t);
      r.res = { f: c.f, how: c.how, choice: c.why, snr: r1(L.snr), margin: r1(L.margin), readable: L.readable, ok, by: pathWords(L.paths[0]), muf: L.muf != null ? r1(L.muf) : null,
        dKm: Math.round(R().gcDist(p.lat, p.lon, st.lat, st.lon)), lat: p.lat, lon: p.lon, state: p.state, station: st.key, sky, why: L.why,
        lost: ok ? null : lostWhy(tx, rx, st, r.t, c.f, L, sky) };
      return r.res;
    }
    /* when her station last heard her by t, and the reports lost since (looked back over her last 40) */
    function last(s     , t        )      {
      const L = reports(s, t), missed        = [];
      for (let i = L.length - 1; i >= Math.max(0, L.length - 40); i--) { const w = work(L[i]); if (w.ok) return { heard: L[i], missed }; missed.push(L[i]); }
      return { heard: null, missed };
    }
    /* what her card says of her radio at t */
    function card(s     , t        )      {
      const st = stationOf(s), sk = skillOf(s.name), L = reports(s, t), lt = last(s, t);
      const recent = L.slice(-6).reverse();
      for (const r of recent) work(r);
      const p = SEA().posAt(Z, s, t);
      return { station: st, skill: sk, word: skillWord(sk), how: skillHow(sk), set: R().set(SHIP_SET), heard: lt.heard, missed: lt.missed, recent, n: L.length,
        dKm: p ? Math.round(R().gcDist(p.lat, p.lon, st.lat, st.lon)) : null };
    }
    /* every ship's reports in (t0, t1], worked: for the measures */
    function between(t0        , t1        )        {
      const out        = [];
      for (const s of Z.ships) for (const r of reports(s, t1)) if (r.t > t0) { work(r); out.push(r); }
      out.sort((a, b) => a.t - b.t || a.ship.ix - b.ship.ix);
      return out;
    }
    return { Z, reports, work, last, card, between, stationOf, skillOf };
  };

  /* ---- the coverage: who a station hears, at an hour ---------------------------------------------------------------- */
  const RINGS = [5, 15, 30, 50, 75, 100, 150, 200, 275, 350, 450, 550, 700, 850, 1000, 1250, 1500, 1800, 2200, 2700, 3300, 4000, 5000, 6000, 7500, 9000, 11000, 13000, 15500, 18000];
  const NB = 36;
  /* the point km along the great circle from (lat, lon) on a bearing (degrees) */
  function dest(lat        , lon        , brg        , km        )           {
    const d = km / RE, b = brg * RAD, p1 = lat * RAD, l1 = lon * RAD;
    const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
    const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
    return [p2 / RAD, ((l2 / RAD + 540) % 360) - 180];
  }
  /* the distance (km) and bearing (degrees) from one point to another, for the map's lookup (Math's, not the battle's) */
  function distBrg(la1        , lo1        , la2        , lo2        , o          )       {
    const p1 = la1 * RAD, p2 = la2 * RAD, dl = (lo2 - lo1) * RAD, sp1 = Math.sin(p1), cp1 = Math.cos(p1), sp2 = Math.sin(p2), cp2 = Math.cos(p2), cdl = Math.cos(dl);
    const c = Math.max(-1, Math.min(1, sp1 * sp2 + cp1 * cp2 * cdl));
    o[0] = Math.acos(c) * RE;
    o[1] = (Math.atan2(Math.sin(dl) * cp2, cp1 * sp2 - sp1 * cp2 * cdl) / RAD + 360) % 360;
  }
  CR.dest = dest; CR.distBrg = distBrg; CR.RINGS = RINGS; CR.NB = NB;
  function planOf()           { const S = R().set(ST_SET); return (S.plan || [{ f: S.f0 }]).map((p     ) => p.f).sort((a        , b        ) => a - b); }
  CR.plan = planOf;
  CR.field = function (key        , f     , t        )      {
    /* (worked at the minute it is asked for: the map asks at the hour, or at ten minutes while a flare is in force) */
    const st = stations().by[key] || stations().by.ustvir, tm = Math.floor(t / 60) * 60, hr = Math.floor(tm / HOUR), n = NB * RINGS.length;
    const lat = new Float32Array(n), lon = new Float32Array(n);
    for (let j = 0; j < RINGS.length; j++) for (let b = 0; b < NB; b++) { const p = dest(st.lat, st.lon, b * 360 / NB, RINGS[j]); lat[j * NB + b] = p[0]; lon[j * NB + b] = p[1]; }
    const nan = () => new Float32Array(n).fill(NaN);
    return { key: st.key + '|' + f + '|' + tm, st, f, auto: f === 'auto', hour: hr, t: tm, NB, RINGS, n, k: 0, lat, lon, margin: nan(), snr: nan(), fb: nan(), gm: nan(), muf: nan(),
      kind: new Uint8Array(n), need: R().set(ST_SET).req, plan: planOf(), ms: 0, done: false, skip: null       , reach: null        };
  };
  /* work on a field for up to ms milliseconds, ring by ring outward (so a field part done is whole near the station); true
     once all of it is done */
  CR.work = function (F     , ms        )          {
    if (F.done) return true;
    const t0 = now(), rx = stationEnd(F.st), fs = F.auto ? F.plan : [F.f];
    while (F.k < F.n) {
      const i = F.k, tx = { lat: F.lat[i], lon: F.lon[i], set: SHIP_SET };
      let best      = null, fb = fs[0];
      for (const f of fs) { const L = R().link(tx, rx, { t: F.t, f, cache: false }); if (!best || L.margin > best.margin) { best = L; fb = f; } }
      F.margin[i] = best.margin; F.snr[i] = best.snr; F.fb[i] = fb; F.muf[i] = best.muf != null ? best.muf : 0;
      const g = best.paths.find((p     ) => p.kind !== 'sky');
      F.gm[i] = g ? g.signal - best.noise - F.need : -999;
      const p0 = best.paths[0]; F.kind[i] = !p0 ? 0 : p0.kind === 'sky' ? 2 : 1;
      F.k++;
      if (now() - t0 > ms) break;
    }
    F.ms += now() - t0;
    if (F.k >= F.n) { F.done = true; rings(F); }
    return F.done;
  };
  /* on each bearing: the ground wave's reach (where its own margin falls through readable with difficulty, -5 dB) and, on
     one frequency, the skip distance (where the path's MUF first reaches it); between ring points by straight lines */
  function rings(F     )       {
    const nr = F.RINGS.length, w = 5, reach = new Float32Array(F.NB), skip = new Float32Array(F.NB);
    for (let b = 0; b < F.NB; b++) {
      let r = 0;
      for (let j = 0; j < nr; j++) {
        const g = F.gm[j * F.NB + b];
        if (g >= -w) { r = F.RINGS[j]; continue; }
        if (j > 0) { const g0 = F.gm[(j - 1) * F.NB + b]; if (g0 >= -w) r = F.RINGS[j - 1] + (F.RINGS[j] - F.RINGS[j - 1]) * (g0 + w) / Math.max(1e-6, g0 - g); }
        break;
      }
      reach[b] = r;
      let s = Infinity;
      if (!F.auto) for (let j = 0; j < nr; j++) {
        const m = F.muf[j * F.NB + b];
        if (m >= F.f) { if (j === 0) s = 0; else { const m0 = F.muf[(j - 1) * F.NB + b]; s = F.RINGS[j - 1] + (F.RINGS[j] - F.RINGS[j - 1]) * Math.max(0, Math.min(1, (F.f - m0) / Math.max(1e-6, m - m0))); } break; }
      }
      skip[b] = s;
    }
    F.reach = reach; F.skip = skip;
  }
  /* a field's value at a place, between its ring points (bilinear on bearing and range; inside the first ring, the first
     ring's): the margin, and the frequency it is on; NaN where the field is not yet worked */
  CR.sample = function (F     , la        , lo        , o          )       {
    distBrg(F.st.lat, F.st.lon, la, lo, o);
    const d = o[0], bf = o[1] / (360 / F.NB), b0 = Math.floor(bf) % F.NB, b1 = (b0 + 1) % F.NB, u = bf - Math.floor(bf), Rg = F.RINGS, nr = Rg.length;
    let j = 0; while (j < nr - 1 && Rg[j + 1] < d) j++;
    const v = d <= Rg[0] ? 0 : j >= nr - 1 ? 1 : (d - Rg[j]) / (Rg[j + 1] - Rg[j]), j1 = Math.min(nr - 1, j + (d <= Rg[0] ? 0 : 1));
    /* (each point's margin held at 20 dB under the need at worst: a path through the aurora is hundreds of dB down, and
       mixed so with a readable neighbour it would draw the cell's own edges) */
    const M = F.margin, nb = F.NB, cl = (x        )         => x < -20 ? -20 : x;
    const a = cl(M[j * nb + b0]) * (1 - u) + cl(M[j * nb + b1]) * u, c = cl(M[j1 * nb + b0]) * (1 - u) + cl(M[j1 * nb + b1]) * u;
    o[0] = d > Rg[nr - 1] + 1500 ? NaN : a * (1 - v) + c * v;
    o[1] = F.fb[(v < 0.5 ? j : j1) * nb + (u < 0.5 ? b0 : b1)];
  };

  /* ---- the sky at the hour, for the map --------------------------------------------------------------------------- */
  /* the subsolar point (from the sun's local time and zenith angle the ionosphere works), the terminator (the great circle
     90 degrees from it), and on a 2 by 4 degree grid: the D layer's loss on one vertical pass at the frequency (the quiet
     layer, a flare, polar cap and auroral absorption: ionosphere.ts absorb), the oval's share and the polar cap's loss.
     Kept per hour and frequency. */
  const SKYM = new Map             ();
  CR.skyMap = function (t        , f     )      {
    const th = Math.floor(t / 60) * 60, hr = Math.floor(th / HOUR), fq = typeof f === 'number' ? f : 5, key = th + '|' + fq;
    const kept = SKYM.get(key); if (kept) return kept;
    const I = IO(), t0 = now();
    const q0 = I.dAt(0, 0, th), slon = ((((12 - q0.lt) * 15) + 540) % 360) - 180, qn = I.dAt(10, slon, th), qs = I.dAt(-10, slon, th);
    const decl = I.dAt(0, slon, th).chi * (qn.chi < qs.chi ? 1 : -1);
    const term             = [];
    for (let a = 0; a <= 360; a += 3) { const p = dest(decl, slon, a, RE * Math.PI / 2); term.push([p[1], p[0]]); }
    const la0 = -88, dla = 2, lo0 = -180, dlo = 4, ny = 89, nx = 91, n = nx * ny;
    const abs = new Float32Array(n), oval = new Float32Array(n), pca = new Float32Array(n);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const d = I.dAt(la0 + j * dla, lo0 + i * dlo, th), A = I.absorb(d, fq, 1), k = j * nx + i;
      abs[k] = A.total; oval[k] = d.inOval; pca[k] = A.pca;
    }
    const S = I.space(th), ev = I.events(th - 6 * HOUR, th + HOUR).filter((e     ) => e.kind === 'flare' && e.flux >= 1e-5 || e.kind === 'storm' || e.kind === 'sep');
    const out = { t: th, hour: hr, f: fq, sub: [decl, slon], term, grid: { la0, dla, lo0, dlo, nx, ny, abs, oval, pca }, space: S, events: ev, ms: 0 };
    out.ms = now() - t0;
    if (SKYM.size > 48) SKYM.clear();
    SKYM.set(key, out);
    return out;
  };

  /* ---- a click's path: from a place to the station --------------------------------------------------------------- */
  /* What a ship there would find calling the station now: the path's MUF and its modes, the LUF for her set, the best of the
     plan and what each kind of radio officer would pick; and the day's 24 hours in Line time (MUF, FOT, LUF: the classic
     HF prediction chart, from radio.ts muf and luf at each half hour). Kept per station, place and hour. */
  const CARDS = new Map             ();
  CR.pathCard = function (key        , lat        , lon        , t        )      {
    const st = stations().by[key] || stations().by.ustvir, th = Math.floor(t / 60) * 60;
    const ck = st.key + '|' + lat.toFixed(3) + '|' + lon.toFixed(3) + '|' + th;
    const kept = CARDS.get(ck); if (kept) return kept;
    const t0 = now(), tx = { lat, lon, set: SHIP_SET }, rx = stationEnd(st), Rr = R();
    const o = [0, 0]; distBrg(st.lat, st.lon, lat, lon, o);
    const M = Rr.muf(tx, rx, th), L = Rr.luf(tx, rx, th, SHIP_SET), B = Rr.best(tx, rx, th, SHIP_SET);
    const ops = [0.15, 0.45, 0.7, 0.95].map((k) => { const c = Rr.choose({ skill: k }, tx, rx, { t: th }), l = Rr.link(tx, rx, { t: th, f: c.f, how: c.how, cache: false }); return { skill: k, word: skillWord(k), f: c.f, readable: l.readable, snr: r1(l.snr) }; });
    const d0 = Math.floor((th + ZONE * HOUR) / DAY) * DAY - ZONE * HOUR, hours        = [];
    for (let h = 0; h < 24; h++) {
      const tt = d0 + h * HOUR + 1800, m = Rr.muf(tx, rx, tt), l = Rr.luf(tx, rx, tt, SHIP_SET);
      /* (works as radio.ts hours() says it and the link reads it: some frequency is read, under the basic MUF or over it
         at its edge; top, the highest read) */
      hours.push({ hour: h, muf: r1(m.muf), fot: r1(m.fot), luf: l.luf != null ? r1(l.luf) : null, top: l.top != null ? r1(l.top) : null, works: l.luf != null });
    }
    const out = { st, lat, lon, dKm: Math.round(o[0]), brg: Math.round(o[1]), t: th, muf: M, luf: L, best: B, ops, hours, plan: planOf(), sky: skyWords(lat, lon, st.lat, st.lon, th), ms: 0 };
    out.ms = now() - t0;
    if (CARDS.size > 64) CARDS.clear();
    CARDS.set(ck, out);
    return out;
  };

  CR.radio = R;
  CR.stations = stations; CR.skillOf = skillOf; CR.skillWord = skillWord; CR.skillHow = skillHow; CR.skyWords = skyWords; CR.NEED = NEED;
  if (typeof module !== 'undefined') module.exports = CR;
})(typeof globalThis !== 'undefined' ? globalThis : this);
