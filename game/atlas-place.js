/* GENERATED from src/atlas-place.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* atlas-place.ts (The atlas, piece 3): every battle placed on the map and dated, and what the place and the day imply.

   THE WAR'S HISTORY is a set of theatres: who fought whom, on which reach of the Vir and which bank, between which days
   of the war, and on what kind of ground mostly (towns, fields, woods, the coast, the valleys). It is the lore's outline
   (colours.js: Zarechye's move to close the river, the Compact's landing, the Fifth down out of the passes, the Whistle in
   its towns; machines.js: the works keeping the line clear; the modes' own stories) written forward as a table. A battle
   between two armies is placed by choosing among the theatres where both were, by how much fighting each saw, then a day
   in it, then a place of the right kind in its reach. A pair the war never put together (the works against an exercise)
   is refused, and the draw draws again (random-start.js, 7.11).

   EVERY BATTLE gets the record `sim.atlas` at its setup: {where, when, light, season, weather, who, source}. How:
     shaped   the launch asked for it (the page's quick starts and the setup form: settings.atlas === 'shape'; the opening
              battle: placeDraw): the place and the day are chosen first, and they set the battle's ground (a district
              style), its season (the biome), its light (time of day and moonlight) and its weather, each only where the
              launch left it to the game. The record is written into the settings, so RESTART fights the same day.
     placed   a fixed mission (Pristan, the airfield's raids, the landings, the County, the Old Coast): its own map, light
              and season stand, and the record says where and when that was.
     record   anything else, the proof battles among them: placed for the ledger only, from its own settings, on a stream
              of its own; nothing the battle reads changes.
   Every draw here is from the atlas's own stream (a salted hash of the operation seed): no battle's dice are touched.
   S.atlasModel.on false: no record, no shaping, 7.13 exactly. */
(function (root     ) {
  'use strict';
  const Sim = root.CinderSim; if (!Sim) return;
  const S = Sim.Simulation, P = S.prototype;
  const A = root.CinderAtlas, T = root.CinderAtlasTime;
  if (!A || !T) return;
  const AM = S.atlasModel || (S.atlasModel = { on: true });
  const SH = S.atlasShapeModel || (S.atlasShapeModel = { on: true });
  { const L = S.livingSwitches || (S.livingSwitches = []); for (const k of ['atlasModel', 'atlasShapeModel']) if (!L.includes(k)) L.push(k); }
  const DAY = 86400, ZONE = T.ZONE_VIR;

  /* ---- the stream ------------------------------------------------------------------------------------------------ */
  function stream(seed        , salt        )               { let s = Math.imul(((seed >>> 0) ^ salt) >>> 0, 2654435761) >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  const SALT = 0xa71a5;

  /* ---- the war's theatres ---------------------------------------------------------------------------------------- */
  /* days are the war's own (day 1: the morning it began); km are river kilometres from the mouth; bank E, W or both; kinds
     weigh the ground fought over; sides weigh each army's part in the fighting there. Draft history, to be corrected. */
  const NOW = Math.floor((T.WAR.now - T.WAR.began) / DAY) + 1;
  /* A pair is who fought whom there [a, b, weight, from day?, to day?]; being in the same theatre is not enough (in the works'
     line everybody fights the works, not each other). */
                                                                                                                                                                                                    
  const THEATRES            = [
    { key: 'coast', name: 'the crossing and the coast', from: 1, to: 75, km: [0, 330], bank: 'W', pairs: [['federation', 'coalition', 1, 5], ['federation', 'meridian', 0.3]], kinds: { fields: 0.35, town: 0.35, woods: 0.1, coast: 0.2 }, heat: 3,
      note: 'Zarechye crosses the lower Line and drives for the port; the Compact lands at Ust-Vir under its Corridor Guarantee' },
    { key: 'winterline', name: 'the winter line on the lower Vir', from: 75, to: 200, km: [110, 270], bank: 'W', pairs: [['federation', 'coalition', 1], ['federation', 'meridian', 0.2]], kinds: { fields: 0.45, town: 0.3, woods: 0.25 }, heat: 1.6,
      note: 'the front stands in the snow on the west bank; the Choir by night' },
    { key: 'spring', name: 'the Compact\'s spring up the west bank', from: 200, to: 330, km: [250, 660], bank: 'W', pairs: [['coalition', 'federation', 1], ['meridian', 'federation', 0.3], ['coalition', 'militia', 0.15, 280]], kinds: { fields: 0.45, town: 0.35, woods: 0.2 }, heat: 2,
      note: 'the Compact pushes up the west bank to the basin and takes the airfield' },
    { key: 'overriver', name: 'over the river', from: 330, to: 600, km: [330, 660], bank: 'both', pairs: [['federation', 'coalition', 1], ['federation', 'meridian', 0.3], ['meridian', 'coalition', 0.1]], kinds: { fields: 0.4, town: 0.4, woods: 0.2 }, heat: 1.2,
      note: 'the river is the line; raids across it both ways' },
    { key: 'autumn', name: 'Zarechye\'s autumn', from: 600, to: NOW, km: [430, 680], bank: 'W', pairs: [['federation', 'coalition', 1], ['federation', 'meridian', 0.3], ['meridian', 'coalition', 0.1]], kinds: { fields: 0.35, town: 0.45, woods: 0.2 }, heat: 1.8,
      note: 'Zarechye takes the basin\'s west bank and the airfield back' },
    { key: 'basin', name: 'the Whistle\'s towns', from: 1, to: NOW, km: [500, 720], bank: 'both', pairs: [['militia', 'federation', 1], ['militia', 'coalition', 0.5, 280], ['militia', 'meridian', 0.4], ['federation', 'coalition', 0.3, 280]], kinds: { town: 0.75, fields: 0.15, woods: 0.1 }, heat: 1.4,
      note: 'the committees fight whoever comes into the pit towns, and have been on more than one side' },
    { key: 'works', name: 'the works\' line', from: 1, to: NOW, km: [420, 760], bank: 'both', pairs: [['machines', 'federation', 1], ['machines', 'coalition', 0.8, 200], ['machines', 'militia', 0.7], ['machines', 'meridian', 0.3], ['machines', 'legion', 0.12]], kinds: { town: 0.4, fields: 0.4, woods: 0.2 }, heat: 1.1,
      note: 'the arms works keeps the line clear, of everybody' },
    { key: 'lowvalley', name: 'the Low Valley', from: 1, to: NOW, km: [960, 1110], bank: 'both', pairs: [['legion', 'federation', 1]], kinds: { valley: 0.6, woods: 0.25, town: 0.15 }, heat: 1.5,
      note: 'the Fifth comes down out of the passes for the valley it lost' },
    { key: 'foreland', name: 'the foreland', from: 150, to: NOW, km: [720, 960], bank: 'both', pairs: [['legion', 'federation', 0.6], ['legion', 'coalition', 0.15, 280], ['federation', 'coalition', 0.15, 280], ['legion', 'meridian', 0.05]], kinds: { woods: 0.45, fields: 0.35, town: 0.2 }, heat: 0.5,
      note: 'the Fifth\'s raids north of the gorge, and the long patrols that met them' },
    { key: 'oneonce', name: 'the edge of the basin', from: 410, to: 440, km: [700, 760], bank: 'both', pairs: [['legion', 'militia', 1]], kinds: { fields: 0.5, town: 0.5 }, heat: 0.4,
      note: 'the one time the Whistle fought the Fifth (colours.js: "and once the Fifth")' }
  ];
  /* where each army trains: an exercise against itself or the Establishment is fought on its depot's ground */
  const DEPOTS                         = { coalition: 'Ust-Vir', federation: 'Kurgansk', legion: 'Tarnatsch', militia: 'Pokrovka', meridian: 'Starograd', baseline: 'Kurgansk' };

  /* ---- the ground at a place: what kind it is, and the district style that draws it ------------------------------ */
  const GROUND                           = {
    town: ['SHATTERED VILLAGE', 'RAIL QUARTER', 'WALLED DISTRICT', 'FACTORY BELT'], pit: ['FACTORY BELT', 'RAIL QUARTER', 'SHATTERED VILLAGE'],
    line: ['WALLED DISTRICT', 'SHATTERED VILLAGE', 'RAIL QUARTER'], village: ['SHATTERED VILLAGE', 'OPEN FIELDS'],
    fieldsE: ['TREE BELTS', 'BALKA', 'OPEN FIELDS'], fieldsW: ['HEDGEROWS', 'OPEN FIELDS', 'TREE BELTS'], woods: ['FOREST', 'WOODLAND'],
    valley: ['RIDGE', 'SHATTERED VILLAGE'], ridge: ['RIDGE'], coast: ['OPEN FIELDS', 'SHATTERED VILLAGE'], green: ['GREEN ZONE']
  };
  function pickW(r              , w                        )         { let tot = 0; for (const k in w) tot += w[k]; let x = r() * tot; for (const k in w) { x -= w[k]; if (x <= 0) return k; } return Object.keys(w)[0]; }

  /* a place of a kind in a theatre's reach: a named town for a town fight, else a point of the right cover near the river */
  function placeIn(r              , th         , kind        )      {
    const sh = A.sheet('vir'); if (!sh) return null;
    const bankOK = (b               ) => th.bank === 'both' || !b || b === th.bank || (th.bank === 'E' ? b === 'east' : b === 'west');
    if (kind === 'town' || kind === 'valley') {
      const towns = sh.places.filter((p     ) => {
        if (p.grown ? kind !== 'valley' && r() > 0.25 : !['town', 'line', 'pit', 'city', 'village', 'valley', 'port'].includes(p.kind)) return false;
        const rn = A.riverNear('vir', p.x, p.y); if (!rn || rn.d > 45 || rn.km < th.km[0] || rn.km > th.km[1]) return false;
        /* a town on the river is on the bank the lore puts it (the Line's towns on the east); else the side it lies */
        return bankOK(p.bank === 'E' ? 'east' : p.bank === 'W' ? 'west' : rn.bank);
      });
      if (towns.length) { const p = towns[Math.floor(r() * towns.length)]; return { x: p.x + (r() - 0.5) * 1.2, y: p.y + (r() - 0.5) * 1.2, near: p, kind: p.kind === 'pit' ? 'pit' : p.kind === 'line' ? 'line' : kind === 'valley' ? 'valley' : p.grown ? 'village' : 'town' }; }
    }
    /* a point on the reach: a river kilometre, a bank, a distance off the water (fields and woods up to 30 km off) */
    for (let tries = 0; tries < 40; tries++) {
      const km = th.km[0] + r() * (th.km[1] - th.km[0]), rp = A.riverAt('vir', km); if (!rp) continue;
      const bank = th.bank === 'both' ? (r() < 0.5 ? 'E' : 'W') : th.bank, off = (kind === 'coast' ? 1 : 2) + r() * (kind === 'woods' ? 30 : 22);
      const a = r() * Math.PI * 2, x = rp.x + (bank === 'E' ? 1 : -1) * off * (0.75 + 0.25 * Math.cos(a)), y = rp.y + off * 0.5 * Math.sin(a);
      const at = A.at('vir', x, y); if (!at || at.water) continue;
      const cv = at.cover;
      const fits = kind === 'woods' ? /conifer|mixed|broadleaf/.test(cv) : kind === 'fields' ? /fields|steppe|meadow/.test(cv) : kind === 'coast' ? /dunes|polder|fields|meadow/.test(cv) && y > 380 : true;
      if (!fits && tries < 30) continue;
      return { x, y, near: A.nearest('vir', x, y, (p     ) => !p.grown), kind: kind === 'fields' ? (bank === 'E' ? 'fieldsE' : 'fieldsW') : kind };
    }
    return null;
  }

  /* ---- the day and the hour --------------------------------------------------------------------------------------- */
  /* the hours men fight at, when nothing asks for one: most often in the first light and the morning, less by night */
  const HOURS = [1.2, 1.2, 1.4, 2.2, 3.6, 5, 5.6, 5, 4.4, 3.8, 3.4, 3.2, 3, 3.1, 3.3, 3.5, 3.6, 3.4, 3, 2.4, 1.9, 1.6, 1.4, 1.3];
  function lightOf(elev        )         { return elev > 6 ? 'day' : elev > -6 ? 'dusk' : 'night'; }
  /* an hour on a day whose light is the one asked for (day, dusk or night), or any hour by the weights above */
  function hourOn(r              , lat        , lon        , day0        , want               )         {
    for (let k = 0; k < 60; k++) {
      let h = 0; { let x = r() * HOURS.reduce((a, b) => a + b, 0); for (; h < 23; h++) { x -= HOURS[h]; if (x <= 0) break; } }
      const tt = day0 + h * 3600 + Math.floor(r() * 60) * 60;
      if (!want || lightOf(T.sun(lat, lon, tt).elev) === want) return tt;
    }
    return day0 + (want === 'night' ? 1 : want === 'dusk' ? 6 : 11) * 3600;
  }

  /* (As dark as it is 7.421) The setup can ask for the night's moon (NIGHT SKY, night-light.ts): the same place and season, on the
     nearest night, at the hour nearest the one drawn, whose moon is as asked. The moon goes round in thirty days, so a
     fortnight either way has it, or the nearest to it that season has; and asked for cloud, the nearest of those nights that
     is overcast by the sky's own weather there, where a dry country in its dry season may have none. */
  function moonNight(lat        , lon        , tt        )         {
    const N = root.CinderNightLight, want = S.settings && S.settings.nightSky;
    if (!N || !N.model.on || !N.model.skies[want] || lightOf(T.sun(lat, lon, tt).elev) !== 'night') return tt;
    const K = root.CinderSky, over = N.model.skies[want].deck && K && K.clouds;
    let best = tt, off = Infinity;
    for (let k = 0; k < 31; k++) for (let h = 0; h < 17; h++) {
      const x = tt + (k & 1 ? 1 : -1) * ((k + 1) >> 1) * DAY + (h & 1 ? 1 : -1) * ((h + 1) >> 1) * 3600;
      if (T.sun(lat, lon, x).elev > -12) continue;
      const o = N.moonOff(T.moon(lat, lon, x), want);
      if (o >= off || o > 0 && over) continue;
      const c = over ? 1 - Math.min(1, K.clouds(lat, lon, Math.floor(x / 60) * 60).cover / 0.95) : 0;
      if (o + c < off) { best = x; off = o + c; if (off <= 0) return x; }
    }
    return best;
  }

  /* ---- the biome a day and a place give (Living ground's ranges, 7.13: season.js S.seasonRanges) ------------------- */
  function biomeFor(w     , doy        , kind        )         {
    if (kind === 'green') return 'arid';
    if (w.snowCm >= 3 || (w.frost && w.tempC < -2 && (doy > 335 || doy < 60))) return 'winter';
    const R = S.seasonRanges || {};
    const inR = (k        ) => (R[k] || []).some((g          ) => g[0] <= g[1] ? doy >= g[0] && doy <= g[1] : doy >= g[0] || doy <= g[1]);
    const order = kind === 'woods' || kind === 'valley' ? ['woodland', 'thaw', 'summer', 'winter'] : kind === 'fieldsE' || kind === 'pit' ? ['summer', 'woodland', 'thaw', 'winter'] : ['woodland', 'summer', 'thaw', 'winter'];
    for (const k of order) if (inR(k)) return k;
    return w.leaf > 0.5 ? 'woodland' : 'thaw';
  }

  /* ---- the record ------------------------------------------------------------------------------------------------- */
  function record(where     , tt        , who     , source        , extra      )      {
    const ll = where.lat != null ? { lat: where.lat, lon: where.lon } : A.toLatLon('vir', where.x, where.y);
    const zone = where.zone ?? ZONE, d = T.date(tt, zone), sun = T.sun(ll.lat, ll.lon, tt), moon = T.moon(ll.lat, ll.lon, tt), sd = T.sunDay(ll.lat, ll.lon, tt, zone);
    const at = where.x != null ? A.at('vir', where.x, where.y) : null;
    const sea = where.sea ?? (where.y != null ? Math.max(0, 430 - where.y) : 400);
    const w = T.weather({ sheet: where.x != null ? 'vir' : null, x: where.x, y: where.y, lat: ll.lat, lon: ll.lon, elev: at ? at.elev : where.elev, sea, land: where.land, zone }, tt);
    const fmt = (x               ) => { if (x == null) return null; const q = T.date(x, zone); return String(q.hh).padStart(2, '0') + ':' + String(q.mm).padStart(2, '0'); };
    const wl = T.war(tt);
    /* (the wind is the sky's 10 m wind at the place and hour, which the battle itself blows with (air.ts): one wind, not
       the day chain's number for the region; The air aloft 7.38) */
    const K = root.CinderSky, sw = K && K.wind10 ? K.wind10(+ll.lat.toFixed(4), +ll.lon.toFixed(4), tt) : null;
    return {
      where: { sheet: where.x != null ? 'vir' : null, land: where.land || 'vir', place: where.near ? where.near.name : where.name || null, kind: where.kind || null,
        riverKm: at && at.km != null ? Math.round(at.km) : null, bank: where.near && (where.near.bank === 'E' || where.near.bank === 'W') && at && at.km != null ? (where.near.bank === 'E' ? 'east' : 'west') : at ? at.bank : null, lat: +ll.lat.toFixed(4), lon: +ll.lon.toFixed(4),
        x: where.x != null ? +where.x.toFixed(2) : null, y: where.y != null ? +where.y.toFixed(2) : null, elev: at ? at.elev : where.elev ?? null, cover: at ? at.cover : null,
        bearing: where.bearing ?? 0 },
      when: { t: tt, y: d.y, m: d.m, d: d.d, hh: d.hh, mm: d.mm, weekday: d.weekday, doy: d.doy, zone, warDay: wl.day, warYear: wl.year,
        label: where.dateLabel || (extra && extra.eraLabel ? d.weekday.slice(0, 3) + ' ' + d.d + ' ' + T.MONTHS[d.m - 1].slice(0, 3) + ', ' + extra.eraLabel + ' · ' + String(d.hh).padStart(2, '0') + ':' + String(d.mm).padStart(2, '0') : T.label(tt, zone)),
        counts: where.land && where.land !== 'vir' ? null : T.counts(tt) },
      light: { sunElev: Math.round(sun.elev * 10) / 10, sunAz: Math.round(sun.az), sunrise: fmt(sd.sunrise), sunset: fmt(sd.sunset), civil: [fmt(sd.civil[0]), fmt(sd.civil[1])],
        nautical: [fmt(sd.nautical[0]), fmt(sd.nautical[1])], moon: { up: moon.elev > 0, elev: Math.round(moon.elev), illum: Math.round(moon.illum * 100) / 100, phase: Math.round(moon.phase * 100) / 100 } },
      season: { name: d.m >= 3 && d.m <= 5 ? 'spring' : d.m >= 6 && d.m <= 8 ? 'summer' : d.m >= 9 && d.m <= 11 ? 'autumn' : 'winter', snowCm: w.snowCm, leaf: w.leaf, riverIce: w.riverIce, stillIce: w.stillIce, grass: w.grass, frost: w.frost },
      weather: { kind: w.kind, fog: w.fog, tempC: T.hourTemp(w, d.hh), dayMeanC: w.tempC, windMs: sw ? Math.round(sw.ms * 10) / 10 : w.windMs, windDir: sw ? Math.round(sw.dir) % 360 : w.windDir, cloud: w.cloud, visKm: w.visKm, precipMm: w.precipMm },
      who, source, ...(extra || {})
    };
  }

  /* ---- placing a fight between two armies ------------------------------------------------------------------------- */
  const armyOf = (k        ) => k === 'usa' ? 'union' : k;
  function theatresFor(a        , b        )                                                         {
    const out                                                         = [];
    for (const th of THEATRES) for (const p of th.pairs) {
      if (!((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a))) continue;
      const from = Math.max(th.from, p[3] || 1), to = Math.min(th.to, p[4] || NOW, NOW); if (to < from) continue;
      out.push({ th, w: p[2] * th.heat * (to - from + 1), from, to });
    }
    return out;
  }
  /* the year one, four, nine of the Foundry's cards, read as a stage of the works (decided 2026-11-07): stage one is
     the treaty frames still out at the ends of the line, nine the Hounds near the works */
  const STAGE                                   = { one: [55, 200], four: [15, 110], nine: [0, 55] };
  const WORKS_KM = (() => { const p = A.place('the works'); return p && p.km != null ? p.km : 536; })();
  /* a fight between armies a and b, wanting (optionally) a light; returns the place and the moment, or null if the war never
     put these two together */
  function placeFight(a        , b        , seed        , opts      = {})      {
    const r = stream(seed, SALT);
    a = armyOf(a); b = armyOf(b);
    /* an exercise: an army against itself, or anybody against the exercise enemy, on the depot's ground */
    if (a === b || a === 'baseline' || b === 'baseline') {
      if (a === 'machines' || b === 'machines') return null;   // the works does not exercise, and nobody exercises against it
      const home = a === 'baseline' ? b : a, depot = A.place(DEPOTS[home] || 'Kurgansk');
      if (!depot) return null;
      /* the day starts at the Line's midnight, as a fight's does: the hours men keep are the Line's, not the world clock's */
      const day = 1 + Math.floor(r() * NOW), day0 = T.WAR.began - ((T.WAR.began + ZONE * 3600) % DAY) + (day - 1) * DAY;
      const ll = A.toLatLon('vir', depot.x, depot.y), tt = hourOn(r, ll.lat, ll.lon, day0, opts.light || 'day');
      return { where: { x: depot.x + 3 + r() * 4, y: depot.y + (r() - 0.5) * 6, near: depot, kind: depot.x > 30 ? 'fieldsE' : 'fieldsW', exercise: true }, t: tt, theatre: { key: 'exercise', name: 'an exercise at ' + depot.name + '\'s ground' } };
    }
    const cand = theatresFor(a, b);
    if (!cand.length) return null;
    let tot = 0; for (const c of cand) tot += c.w;
    let x = r() * tot, pick = cand[0]; for (const c of cand) { x -= c.w; if (x <= 0) { pick = c; break; } }
    const th = pick.th;
    const kind = opts.kind || pickW(r, th.kinds);
    let where = placeIn(r, th, kind);
    /* the works' stage keeps a Foundry fight at its distance from the works */
    if ((a === 'machines' || b === 'machines') && opts.stage && STAGE[opts.stage]) {
      const [d0, d1] = STAGE[opts.stage];
      for (let k = 0; k < 30; k++) {
        const km = WORKS_KM + (r() < 0.5 ? -1 : 1) * (d0 + r() * (d1 - d0)), rp = A.riverAt('vir', km); if (!rp) continue;
        const bank = r() < 0.5 ? 1 : -1, off = 1 + r() * 12, px = rp.x + bank * off, py = rp.y + (r() - 0.5) * 6, at = A.at('vir', px, py);
        if (at && !at.water) { where = { x: px, y: py, near: A.nearest('vir', px, py, (p     ) => !p.grown), kind: kind === 'town' ? 'town' : bank > 0 ? 'fieldsE' : 'fieldsW' }; break; }
      }
    }
    if (!where) return null;
    const day = pick.from + Math.floor(r() * (pick.to - pick.from + 1)), day0 = T.WAR.began - ((T.WAR.began + ZONE * 3600) % DAY) + (day - 1) * DAY;
    const ll = A.toLatLon('vir', where.x, where.y), tt = hourOn(r, ll.lat, ll.lon, day0, opts.light || null);
    return { where, t: tt, theatre: { key: th.key, name: th.name, note: th.note } };
  }

  /* A fight the war's history does not hold, launched by hand (the works against the exercise enemy, say): it is still kept,
     and says so. It is put on the record at the first side's depot's ground, on a day of the war so far. */
  function outside(a        , b        , seed        , st     )      {
    const r = stream(seed, SALT + 5), home = DEPOTS[armyOf(a)] || DEPOTS[armyOf(b)] || 'Kurgansk', depot = A.place(home); if (!depot) return null;
    const day0 = T.WAR.began - ((T.WAR.began + ZONE * 3600) % DAY) + Math.floor(r() * NOW) * DAY, ll = A.toLatLon('vir', depot.x, depot.y);
    return { where: { x: depot.x + 2 + r() * 4, y: depot.y + (r() - 0.5) * 5, near: depot, kind: depot.x > 30 ? 'fieldsE' : 'fieldsW' }, t: hourOn(r, ll.lat, ll.lon, day0, lightWanted(st)), outside: true,
      theatre: { key: 'outside', name: "outside the war's history", note: 'a fight the war never had, put on the record at ' + depot.name + "'s ground" } };
  }

  /* ---- what a place and a day set in a battle (only what the launch left to the game) ----------------------------- */
  function shapeSettings(st     , rec     , kind        , r              , free                         )      {
    const out      = {};
    const doy = rec.when.doy, w = { snowCm: rec.season.snowCm, frost: rec.season.frost, tempC: rec.weather.dayMeanC, leaf: rec.season.leaf };
    if (free.biome) out.biome = biomeFor(w, doy, kind);
    if (free.timeOfDay) out.timeOfDay = lightOf(rec.light.sunElev);
    if (free.lighting) out.lighting = rec.light.sunElev < -6 && rec.light.moon.up && rec.light.moon.illum > 0.45 && rec.weather.cloud < 0.6 ? 'moonlit' : 'natural';
    if (free.weather) out.weather = rec.weather.fog && rec.when.hh < 11 ? 'FOG' : rec.weather.kind;
    if (free.ground && st.mode === 'skirmish' && (!st.scenario || st.scenario === 'none') && !st.compactLayout) {
      const list = GROUND[kind] || GROUND.town; out.districtStyle = list[Math.floor(r() * list.length)];
      out.country = (['TREE BELTS', 'HEDGEROWS', 'FOREST', 'BALKA', 'GREEN ZONE', 'RIDGE'].includes(out.districtStyle)) ? out.districtStyle : 'off';
    }
    return out;
  }
  /* what the launch left to the game: 'auto' and 'seeded' and absent are the game's to choose; anything named is the
     player's (or the mode's) and is kept */
  function freeOf(st     , draw         )                          {
    const isFree = (v     ) => v == null || v === '' || v === 'auto' || v === 'seeded' || v === 'random';
    return { biome: isFree(st.biome), weather: isFree(st.weather), lighting: isFree(st.lighting) || st.lighting === 'natural',
      /* the draw asks for night only for its raid (7.11); its 'day' is its default, so the light is the day's to give */
      timeOfDay: isFree(st.timeOfDay) || (draw && st.timeOfDay === 'day'),
      ground: isFree(st.country) && !st.districtStyle };
  }

  /* ---- the opening battle: the draw asks (random-start.js, 7.11) --------------------------------------------------- */
  /* the last draw placed, by its seed: the draw launches with its place and day (random-start.js passes where and when),
     and the launch below takes the rest of the record and the shaped settings from here */
  let lastDraw                                  = null;
  const SHAPED = ['biome', 'timeOfDay', 'weather', 'lighting', 'districtStyle', 'country'];
  function placeDraw(d     , seed        )      {
    if (AM.on === false) return d;
    const a = d.factionBlue, b = d.factionRed, want = d.timeOfDay === 'night' || d.timeOfDay === 'dusk' ? d.timeOfDay : null;
    const f = placeFight(a, b, seed, { light: want, stage: d.foundryYear });
    if (!f) return null;   // a fight the war never had: the draw draws again
    const who = { 0: { army: a }, 1: { army: b } };
    const rec = record(f.where, f.t, who, 'shaped', { theatre: f.theatre, exercise: !!f.where.exercise });
    const out = { ...d };
    if (SH.on !== false) Object.assign(out, shapeSettings(out, rec, f.where.kind, stream(seed, SALT + 7), freeOf(out, true)));
    out.where = rec.where; out.when = rec.when; out.atlas = rec;
    lastDraw = { seed: seed >>> 0, d: out };
    return out;
  }

  /* ---- (I69 placed, 7.168) the 172's field on the planet --------------------------------------------------------------- */
  /* The 172's field is Clermont County's (airstrip.ts), and its battles stand there: the field's reference point from its
     FAA record (AirNav, effective 2026-10-29: 39-04-42.2260 N, 084-12-36.7480 W, 843.5 ft); the County's climate for its
     weather (EST: the nearest land the world has numbers for, a Piedmont town at 37 N beside the Ohio valley at 39); Ohio's
     own clocks (Eastern time, UTC-5, and UTC-4 from 02:00 on the second Sunday in March to 02:00 on the first Sunday in
     November, as the United States keep it since 2007). The day: in the month the setup asks for (its season) in a year of
     the war's, else any of the war's days; among up to sixteen such days the first whose weather is what the setup asks
     for (else the first tried); its hour one of the light the setup asks for. The ground stays the battle's own (a place on
     no sheet keeps its window), so the field and its country are as they were: the date, the sky and its air are I69's,
     and with them its satellites. */
  const I69 = { lat: 39.0783961, lon: -84.2102078, elev: 257.1, sea: 800 };
  function eastern(tt        )         {
    const y = T.date(tt, -5).y;
    /* (weekdays from the Julian day number: 0 Monday ... 6 Sunday) */
    const sunday = (m        , nth        )         => { const w = T.jdn(y, m, 1) % 7; return 1 + ((6 - w + 7) % 7) + 7 * (nth - 1); };
    const from = T.t(y, 3, sunday(3, 2), 2, 0, -5), to = T.t(y, 11, sunday(11, 1), 2, 0, -4);
    return tt >= from && tt < to ? -4 : -5;
  }
  function i69(st     , r              )      {
    const want = st.timeOfDay === 'night' || st.timeOfDay === 'dusk' ? st.timeOfDay : 'day', sv = Number(st.season);
    const month = sv >= 1 && sv <= 12 ? Math.floor(sv) : null;
    const b = T.date(T.WAR.began, ZONE), n = T.date(T.WAR.now, ZONE), days           = [];
    for (let y = b.y; y <= n.y; y++) for (let m = 1; m <= 12; m++) {
      if (month && m !== month) continue;
      for (let dd = 1; dd <= 28; dd++) { const t0 = T.t(y, m, dd, 0, 0, -5); if (t0 >= T.WAR.began - DAY && t0 <= T.WAR.now) days.push(t0); }
    }
    if (!days.length) return null;
    const place = { lat: I69.lat, lon: I69.lon, elev: I69.elev, land: 'county', sea: I69.sea, zone: -5 };
    const wx = String(st.weather || '').toUpperCase();
    const fits = (t0        )          => {
      if (!wx || wx === 'AUTO' || wx === 'SEEDED') return true;
      const w = T.weather(place, t0 + 12 * 3600);
      return wx === 'FOG' ? w.fog : wx === 'CLEAR' ? w.kind === 'CLEAR' && !w.fog : /RAIN|STORM/.test(wx) ? w.kind === 'RAIN' : /SNOW/.test(wx) ? w.kind === 'SNOWFALL' : true;
    };
    const first = days[Math.floor(r() * days.length)];
    let day0 = first;
    for (let k = 0; k < 16; k++) { const c = k ? days[Math.floor(r() * days.length)] : first; if (fits(c)) { day0 = c; break; } }
    /* (the local midnight in the day's own zone, so the light's hour is the field's) */
    const z0 = eastern(day0 + 12 * 3600), mid = day0 - (z0 + 5) * 3600, tt = hourOn(r, I69.lat, I69.lon, mid, want);
    return { where: { lat: I69.lat, lon: I69.lon, elev: I69.elev, land: 'county', name: 'Clermont County Airport (I69)', kind: 'airfield', zone: eastern(tt), sea: I69.sea },
      t: tt, kind: 'airfield', eraLabel: 'Clermont County' };
  }

  /* ---- fixed missions: their own place and a day that fits their light and season ---------------------------------- */
  const lightWanted = (st     ) => st.timeOfDay === 'night' || st.timeOfDay === 'dusk' ? st.timeOfDay : 'day';
  function fixedPlace(st     , seed        )      {
    const r = stream(seed, SALT + 11), sc = st.scenario || 'none', lay = st.compactLayout || '';
    const at = (name        , dx = 0, dy = 0) => { const p = A.place(name); return p ? { x: p.x + dx, y: p.y + dy, near: p, kind: p.kind } : null; };
    const dayOf = (y        , m        , dd        ) => T.t(y, m, dd, 0, 0, ZONE);
    const withHour = (day0        , hh        , mm = 0) => day0 + hh * 3600 + mm * 60;
    const anyDay = (from        , to        ) => T.WAR.began - ((T.WAR.began + ZONE * 3600) % DAY) + (from - 1 + Math.floor(r() * (to - from + 1))) * DAY;
    if (st.c172) return i69(st, r);
    if (sc === 'pristan' || lay === 'pristan') {
      /* Life's light is "51 N in early April": a night in early April of the war's second year, at the mission's hour */
      const p = st.pristan || {}, day0 = dayOf(2027, 4, 2 + Math.floor(r() * 9)), h = p.hour != null ? p.hour : 3;
      return { where: at('Nizhnyaya Pristan', -0.4, 0), t: withHour(day0, Math.floor(h), Math.round((h % 1) * 60)), kind: 'line', who: { 0: { army: 'union' }, 1: { army: p.enemy || 'federation' } } };
    }
    if (sc === 'river' || lay === 'river') return { where: at('the airfield'), t: withHour(anyDay(330, 420), 9 + Math.floor(r() * 5)), kind: 'airfield', who: { 0: { army: 'coalition' }, 1: { army: 'federation' } } };
    if (sc === 'lift') return { where: at('the airfield'), t: withHour(anyDay(180, 260), 7 + Math.floor(r() * 6)), kind: 'airfield', who: { 0: { army: 'federation' }, 1: { army: 'machines' } } };
    if (sc === 'trades') { const nightJob = st.timeOfDay === 'night'; return { where: at('the airfield'), t: withHour(anyDay(640, NOW), nightJob ? 1 + Math.floor(r() * 3) : 10 + Math.floor(r() * 5)), kind: 'airfield', who: { 0: { army: 'union' }, 1: { army: 'federation' } } }; }
    if (sc === 'landing' || lay === 'beach') {
      const doc = st.landingDoctrine || 'classic', P = A.planet();
      /* the landings of other eras are elsewhere on the planet, in their own years (decided 2026-11-07) */
      const land = (k        ) => { const L = A.land(k); return L ? { lat: L.lat, lon: L.lon, land: k, name: L.name, kind: 'coast', sea: 2 } : null; };
      /* the eras' own days and hours (the landing table's H-hour), unless the battle is fought in another light */
      const eraT = (L     , y        , m        , d        , hh        , mi        , zone        ) => lightWanted(st) === 'day' ? T.t(y, m, d, hh, mi, zone) : hourOn(r, L.lat, L.lon, T.t(y, m, d, 0, 0, zone), lightWanted(st));
      if (doc === 'neptune' || doc === 'classic') { const L = land('oldcoast'); return L ? { where: { ...L, zone: 1 }, t: eraT(L, 1944, 6, 6, 6, 30, 1), kind: 'coast', era: '1944', eraLabel: 'the great war of the 1944 kind' } : null; }
      if (doc === 'pacific') { const L = land('atolls'); return L ? { where: { ...L, zone: 12 }, t: eraT(L, 1943, 11, 20, 9, 0, 12), kind: 'coast', era: '1944', eraLabel: 'the great war of the 1944 kind' } : null; }
      if (doc === 'envelopment') { const L = land('canal'); return L ? { where: { ...L, zone: 2 }, t: eraT(L, 1956, 11, 6, 6, 45, 2), kind: 'coast', era: '1960s', eraLabel: 'the canal war of the 1960s kind' } : null; }
      void P;
      /* present, the Vir now and next: the river war's own, on the Vir's coast, at an hour of the battle's own light */
      const p = at('Ust-Vir', 6 + r() * 20, 6); if (!p) return null;
      const ll = A.toLatLon('vir', p.x, p.y);
      return { where: { ...p, kind: 'coast' }, t: hourOn(r, ll.lat, ll.lon, anyDay(doc === 'horizon' ? 3 : 1, doc === 'horizon' ? 12 : NOW), lightWanted(st)), kind: 'coast' };
    }
    if (st.mode === 'survival' || sc === 'house' || sc === 'outbreak' || sc === 'horde' || /GROWN/.test(st.districtStyle || '')) {
      /* the County: the first night is Friday 21 August, the evening bus in at 20:00, the night from 22:10 (lore-bible); the
         outbreak's later stages a day, a week, three weeks on */
      const L = A.land('county'); if (!L) return null;
      const stage = ((st.outbreak && st.outbreak.stage) || '') + '', add = /week|7/.test(stage) ? 7 : /three|21/.test(stage) ? 21 : /second|day|2/.test(stage) ? 1 : 0;
      const day0 = T.t(2026, 8, 21 + add, 0, 0, -5);
      const tt = lightWanted(st) === 'night' && add === 0 ? day0 + 22 * 3600 + 10 * 60 : hourOn(r, L.lat, L.lon, day0, lightWanted(st));
      return { where: { lat: L.lat, lon: L.lon, land: 'county', name: 'the County', kind: 'town', zone: -5, sea: 60 }, t: tt, kind: 'town', eraLabel: "the County's summer" };
    }
    if (sc === 'wheat' || lay === 'wheat') {
      /* A man in the wheat (7.33): the mission's own day, the one it sows its corn by (wheat.ts S.wheatDayOf, from the seed
         alone), in a year of the war that holds it, on fields where the two armies met, at an hour of the light the setup
         asks. Placed by the war's history alone it was dated 8 February over July corn. */
      const day = S.wheatDayOf ? S.wheatDayOf(seed) : null; if (!day) return null;
      const fk = (team        ) => (st.factions ? st.factions[team] : null) || (team ? st.factionRed : st.factionBlue) || (team ? 'federation' : 'coalition');
      const f = placeFight(fk(0), fk(1), seed, { kind: 'fields' }) || outside(fk(0), fk(1), seed, st); if (!f) return null;
      const th = THEATRES.find((q) => q.key === f.theatre.key), b = T.date(T.WAR.began, ZONE), n = T.date(T.WAR.now, ZONE);
      const inWar           = [], inTh           = [];
      for (let y = b.y; y <= n.y; y++) {
        const t0 = T.t(y, day.month, day.day, 0, 0, ZONE); if (t0 < T.WAR.began - DAY || t0 > T.WAR.now) continue;
        const wd = Math.floor((t0 - T.WAR.began) / DAY) + 1; inWar.push(t0); if (th && wd >= th.from && wd <= th.to) inTh.push(t0);
      }
      const pool = inTh.length ? inTh : inWar; if (!pool.length) return null;
      const day0 = pool[Math.floor(r() * pool.length)], ll = A.toLatLon('vir', f.where.x, f.where.y);
      return { where: f.where, t: hourOn(r, ll.lat, ll.lon, day0, lightWanted(st)), kind: f.where.kind, who: { 0: { army: fk(0) }, 1: { army: fk(1) } }, theatre: f.theatre };
    }
    if (sc === 'duel') {
      /* the yard, the hold and the household are the Old Coast's, in its own Julian years: a fight of the Old Coast carries
         its own day (coast-fights.js), any other a day of the 1420s */
      const L = A.land('oldcoast'); if (!L) return null;
      const c = st.coast && st.coast.at ? st.coast.at : null, y = c ? c.year : 1424 + Math.floor(r() * 26), m = c ? c.month : 1 + Math.floor(r() * 12), dd = c ? c.day : 1 + Math.floor(r() * 28), hh = c && c.hour != null ? c.hour : 9 + Math.floor(r() * 7);
      const J = 367 * y - Math.floor(7 * (y + 5001 + Math.floor((m - 9) / 7)) / 4) + Math.floor(275 * m / 9) + dd + 1729777;   // the Julian calendar's day number
      const tt = (J - T.JDN0) * DAY + (hh - 0) * 3600;
      const txt = S.coastDate ? S.coastDate(J).text : dd + ' ' + T.MONTHS[m - 1] + ' ' + y + ' (Julian)';
      return { where: { lat: L.lat, lon: L.lon, land: 'oldcoast', name: 'the Old Coast', kind: 'fieldsW', zone: 0, sea: 8, dateLabel: txt + ' · ' + String(hh).padStart(2, '0') + ':00' }, t: tt, kind: 'fieldsW', era: 'the Old Coast' };
    }
    return null;
  }

  /* a day for a battle placed for the record only: on its own season's day where it has one (Living ground's sim.season),
     in a year of the war that holds that day, else any day of its theatre; and an hour that gives its light */
  function fitDay(sim     , f     , r              )         {
    const ll = A.toLatLon('vir', f.where.x, f.where.y), sea = sim.season && sim.season.month ? sim.season : null;
    const want = sim.timeOfDay === 'night' || sim.timeOfDay === 'dusk' ? sim.timeOfDay : 'day';
    if (sea) {
      const b = T.date(T.WAR.began, ZONE), n = T.date(T.WAR.now, ZONE), years           = [];
      for (let y = b.y; y <= n.y; y++) { const tt = T.t(y, sea.month, sea.day, 12, 0, ZONE); if (tt >= T.WAR.began && tt <= T.WAR.now) years.push(y); }
      if (years.length) { const y = years[Math.floor(r() * years.length)]; return hourOn(r, ll.lat, ll.lon, T.t(y, sea.month, sea.day, 0, 0, ZONE), want); }
    }
    return hourOn(r, ll.lat, ll.lon, f.t - ((f.t + ZONE * 3600) % DAY), want);
  }

  /* ---- the setup: every battle's record --------------------------------------------------------------------------- */
  /* Put round the setup last of all, once the page has loaded, so that no other module's setup reads the settings before
     the place and the day have set them (the opening battle, launched while the scripts load, is placed by the draw at
     its launch and needs none of this). */
  function installSetup()       {
  if ((P.setup       ).__atlas) return;
  const baseSetup = P.setup;
  P.setup = function (         ) {
    const st = S.settings || {};
    if (AM.on === false) return baseSetup.apply(this, arguments       );
    const seed = (this.operationSeed || this.seed || 1) >>> 0;
    try {
      if (st.atlas === 'shape') {
        let rec      = null;
        if (SH.on !== false) {
          /* the launch asked: place it first, then let the place and the day set what the launch left to the game */
          const fx = fixedPlace(st, seed);
          /* (a day history gives, a landing of 1944 or a fight of the Old Coast, keeps its own moon) */
          if (fx && fx.where && !fx.era) { const L = fx.where.lat != null ? fx.where : A.toLatLon('vir', fx.where.x, fx.where.y); fx.t = moonNight(L.lat, L.lon, fx.t); }
          if (fx && fx.where) rec = record(fx.where, fx.t, fx.who || null, 'placed', { era: fx.era || null, eraLabel: fx.eraLabel || null, ...(fx.theatre ? { theatre: fx.theatre } : {}) });
          else {
            const fk = (team        ) => (st.factions ? st.factions[team] : null) || (team ? st.factionRed : st.factionBlue) || (team ? 'federation' : 'coalition');
            /* a light set on the form is kept, so the hour is chosen in it; left to the game, any hour men fight at */
            const free = freeOf(st, false);
            const f = placeFight(fk(0), fk(1), seed, { light: free.timeOfDay ? null : st.timeOfDay, stage: st.foundryYear }) || outside(fk(0), fk(1), seed, st);
            if (f) {
              { const L = A.toLatLon('vir', f.where.x, f.where.y); f.t = moonNight(L.lat, L.lon, f.t); }
              rec = record(f.where, f.t, { 0: { army: fk(0) }, 1: { army: fk(1) } }, 'shaped', { theatre: f.theatre, exercise: !!f.where.exercise, outside: !!f.outside });
              Object.assign(st, shapeSettings(st, rec, f.where.kind, stream(seed, SALT + 7), free));
            }
          }
        }
        /* the record goes into the settings, where the battle's own share (atlas-battle.ts) hands it to the battle before it
           sets up, and where a RESTART finds it */
        if (rec) st.atlas = rec; else delete st.atlas;
      }
    } catch (e) { if (st.atlas === 'shape') delete st.atlas; }
    const out = baseSetup.apply(this, arguments       );
    if (!this.atlas) {
      /* placed for the record only, from what the battle is; nothing the battle reads is touched (the page's, for the
         ledger: the headless battle has no record and needs none) */
      try {
        const r = stream(seed, SALT + 3);
        const fx = fixedPlace(st, seed);
        if (fx && fx.where) this.atlasRecord = record(fx.where, fx.t, fx.who || null, 'record', { era: fx.era || null, eraLabel: fx.eraLabel || null, ...(fx.theatre ? { theatre: fx.theatre } : {}) });
        else {
          const k0 = this.factionKey ? this.factionKey(0) : 'coalition', k1 = this.factionKey ? this.factionKey(1) : 'federation';
          const f = placeFight(k0, k1, seed, {}) || outside(k0, k1, seed, st);
          if (f) this.atlasRecord = record(f.where, fitDay(this, f, r), { 0: { army: k0 }, 1: { army: k1 } }, 'record', { theatre: f.theatre, exercise: !!f.where.exercise, outside: !!f.outside });
        }
      } catch (e) { this.atlasRecord = null; }
    }
    return out;
  };
  (P.setup       ).__atlas = true;
  }
  if (typeof document === 'undefined' || document.readyState === 'complete') installSetup(); else root.addEventListener('load', installSetup);
  /* the battle's record, whichever way it was made */
  P.atlasOf = function (         ) { return this.atlas || this.atlasRecord || null; };

  /* the page's launches ask to be shaped (the quick starts, the hub, the setup form); a RESTART carries its record */
  if (typeof root.launchOperation === 'function' && !root.launchOperation.__atlas) {
    const baseLaunch = root.launchOperation;
    const wrapped = function (           seed     , auto     , overrides     ) {
      const o = overrides && typeof overrides === 'object' ? { ...overrides } : {};
      if (AM.on !== false && !('atlas' in o)) {
        if (o.draw && lastDraw && lastDraw.seed === (seed >>> 0) && lastDraw.d.atlas) { o.atlas = lastDraw.d.atlas; for (const k of SHAPED) if (k in lastDraw.d) o[k] = lastDraw.d[k]; }
        else if (SH.on !== false) o.atlas = 'shape';
      }
      return baseLaunch.call(this, seed, auto, o);
    };
    (wrapped       ).__atlas = true;
    root.launchOperation = wrapped;
  }

  const api = { THEATRES, DEPOTS, NOW, placeFight, placeDraw, record, theatresFor, biomeFor, lightOf, shapeSettings, fixedPlace };
  A.placeDraw = placeDraw;
  A.place_ = api;
  S.atlasPlace = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
