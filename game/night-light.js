/* GENERATED from src/night-light.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* night-light.ts (As dark as it is 7.421): THE SKY OVER ANY BATTLE, and what its light is to the men under it.

   A night was one figure, 0.05 lux, for every battle: the picture's moon was then given whatever phase made that much
   light. Now a battle has its own sky, and the light is what that sky gives. A battle placed on the atlas has it already
   (airmen.ts battleLight: the sun and the moon of its place and minute, its cloud, the stars, the airglow, an aurora, the
   glow of the towns). One that is not placed is given a night here: a latitude that suits its ground, a date in its season,
   an hour of the dark, drawn from its seed, and from there on the same reading. So the moon is up on about half of all
   nights and full on few of them, which is what the almanac says, unless the setup asks for a sky (S.settings.nightSky).

   What that gives, on level ground (lux):
       a full moon high in a clear sky 0.15 to 0.3 | a half moon a tenth of it | stars and airglow alone 0.0007 to 0.002 |
       the same under a whole sky of cloud 0.0002 | under a storm less again
   and what a man sees by it is eyesight.ts's one law.

   THE BATTLE'S FIGURES, all from the one light:
     ambientLux()     the sky's light (power.ts), and so luxAt at every point: rooms by their daylight factor, lamps, flares
     ambientLight()   the level the battle's rules read (0.28 at 0.05 lux, 1 by day; under 0.05 it now goes on down)
     visibility       the weather's share times the share of a day's sight the light leaves (eyesight.ts share)
     lightFactor(v)   the share at v against the open sky's: more under a lamp, less in a dark room
     darkRate(v)      how fast a shape is made out there

   THE MOON'S SHADOW. Most of a clear moonlit night's light comes from one side, so a man behind a house, under a tree or in
   the lee of a hill has a tenth of it: skyLuxAt asks the battle's own line toward the moon from where he is, the same wall
   that casts the shadow in the picture. Nobody is told to use it; a man in it is simply made out at half the distance.

   THE HOUR TURNS. A placed battle's sky moves: dusk goes into night while it is fought, and the time of day turns with it,
   as the base's own clock has turned it since 6.9 (life.ts).

   S.nightModel.on is the switch (S.livingSwitches): off, a night is 0.05 lux again and the eye's rules are the old ones. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype, DM = root.CinderDMath, EY = root.CinderEyesight;
  const NL      = S.nightModel || (S.nightModel = { on: true });
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('nightModel')) L.push('nightModel'); }
  Object.assign(NL, {
    every: 10,                     // s of the battle between looks at the sky (the moon moves a twentieth of a degree)
    turn: true,                    // whether a placed battle's day turns to dusk and its dusk to night
    /* where a battle that is not placed stands, by its ground: a latitude, the months it looks like (none: any) */
    lon: 24,
    site: { winter: [50.5, [12, 1, 2]], thaw: [50.5, [3, 4]], summer: [50.5, [6, 7, 8]], woodland: [50.5, [5, 9, 10]],
      arid: [34, null], ashen: [50.5, null], tropical: [10, null] },
    years: [2026, 2029],
    /* the share of the sky's light its weather lets down to the ground, where the weather is the battle's own: what
       skylight.ts's deck lets through (two streams, 1 / (1 + 0.75 x 0.15 tau)) at the depths the picture draws them
       (gl-world.ts oneCloud: rain 30, a storm 60, snow 20, fog 10), so the men and the picture stand under one cloud */
    pass: { RAIN: 0.23, STORM: 0.13, SNOWFALL: 0.31, FOG: 0.47 },
    /* the skies the setup can ask for: the moon's lit share, and its height, the first that fits of the nights tried */
    skies: {
      full: { illum: [0.97, 1], elev: [28, 90], name: 'a full moon' },
      half: { illum: [0.42, 0.6], elev: [22, 90], name: 'a half moon' },
      crescent: { illum: [0.06, 0.25], elev: [6, 40], name: 'a thin moon' },
      none: { illum: [0, 1], elev: [-90, -4], name: 'no moon' },
      /* the darkest there is: no moon, and a deck over the stars as deep as a rain cloud's, whose rain has not come (EST) */
      over: { illum: [0, 1], elev: [-90, -4], deck: 30, name: 'cloud and no moon' },
    },
    tries: 600,
    /* shade: the share of a high moon's light that comes straight from it, and how fast that goes as it sinks and its light
       crosses more air (skylight.ts at 30 km of sight: 0.84 at 80 degrees, 0.74 at 30, 0.45 at 10; the air scatters the
       rest over the sky); how far up a crown or a roof can stand over a man (m) and how far off (m); leaves' share of a slanting beam and
       of the whole sky by the metre of them crossed (trees.ts: a man's outline is lost by 1.15 a metre), and the least they
       leave; the share of the sky left in the lee of the wall that hides the moon (EST); s a man's is kept */
    shade: { on: true, beam: 0.85, air: 0.125, up: 40, far: 220, leaf: 1.15, sky: 0.5, least: 0.04, lee: 0.7, keep: 4 },
  });
  if (Array.isArray(S.battleShape)) for (const k of ['_night', '_sky', '_skyVis', '_skyPen', '_skyOpen']) if (!S.battleShape.includes(k)) S.battleShape.push(k);
  const on = ()          => NL.on === true;
  /* Not by a light switch of its own: the picture and a page ask too. */
  S.nightLit = on;

  /* a stream of its own, from the battle's seed: asking for a sky moves no draw of the battle's */
  function stream(seed        , salt        )               {
    let s = (Math.imul((seed >>> 0) ^ salt, 2246822519) ^ (seed >>> 15)) >>> 0;
    return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; let t = s ^ (s >>> 15); t = Math.imul(t, 2246822519) >>> 0; t ^= t >>> 13; return (t >>> 0) / 4294967296; };
  }
  /* how far a moon is from the one asked for: 0 is it. Its phase counts before its height: the full moon of a northern summer
     never climbs past twenty degrees, and a low full moon is still what was asked for, where a dark night is not. */
  const outOf = (v        , r          )         => (v < r[0] ? r[0] - v : v > r[1] ? v - r[1] : 0);
  function moonOff(m     , want        )         {
    const K = NL.skies[want];
    return K ? outOf(m.illum, K.illum) * 400 + outOf(m.elev, K.elev) : 0;
  }
  NL.moonOff = moonOff;
  /* The night of a battle with no place: a date and an hour of the dark from its seed, tried until the sun is well down
     (the end of nautical twilight, or the lowest found where a summer's night never gets there) and the moon is as asked,
     or as near it as that season's moons come. */
  function drawNight(sim     )      {
    const T = root.CinderAtlasTime;
    if (!T || !T.sun || !T.moon || !T.t) return null;
    const key = (sim.biome && sim.biome.key) || 'woodland', st = NL.site[key] || NL.site.woodland, lat = st[0], lon = NL.lon;
    const set = S.settings || {}, want = NL.skies[set.nightSky] ? set.nightSky : set.lighting === 'moonlit' ? 'full' : '';
    const mo = Number(set.season), months = mo >= 1 && mo <= 12 ? [Math.floor(mo)] : st[1] || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const r = stream((sim.operationSeed || sim.seed || 1) >>> 0, 0x6e697465);
    let best      = null, off = Infinity;
    for (let k = 0; k < NL.tries; k++) {
      const y = NL.years[0] + Math.floor(r() * (NL.years[1] - NL.years[0] + 1)), m = months[Math.floor(r() * months.length)], d = 1 + Math.floor(r() * 28);
      const t = T.t(y, m, d, 0, 0, Math.round(lon / 15)) + Math.floor((r() * 16 - 8) * 60) * 60;
      /* (a degree of twilight left is worse than ten of the moon's height) */
      let o = Math.max(0, T.sun(lat, lon, t).elev + 12) * 10;
      if (o >= off) continue;
      if (want) o += moonOff(T.moon(lat, lon, t), want);
      if (o < off) { best = { lat, lon, t0: t }; off = o; if (o <= 0) break; }
    }
    return best;
  }

  /* ---- the sky's record ------------------------------------------------------------------------------------------ */
  const FIXED      = { day: 2000, dusk: 11.6, night: 0.05 };
  const todOf = (sim     )         => (sim.timeOfDay === 'night' || sim.timeOfDay === 'dusk' ? sim.timeOfDay : 'day');
  /* whether a sun at el degrees is the time of day the battle has (gl-world.ts oneSky's marks: a battle placed for the
     ledger alone can be dated at an hour its light is not, and its light is then its own) */
  const agrees = (tod        , el        )          => (tod === 'day' ? el > 2 : tod === 'dusk' ? el > -9 && el < 12 : el < -4);
  /* The one reading: { lux, sun, moon, illum, moonLux, cloud, glow, aurora, placed, lat, lon, t }, or null where there is
     no almanac to ask (a partial stack of the scripts) or the battle's day is only a name. Kept for NL.every seconds. */
  let busy = false;
  S.skyLight = function (sim     )      {
    if (!on() || busy || !sim || sim.place) return null;
    const tod = todOf(sim), k = Math.floor((sim.time || 0) / NL.every), w = sim.weather || 'CLEAR', bk = (sim.biome && sim.biome.key) || '';
    const c = sim._sky;
    if (c && c.k === k && c.tod === tod && c.w === w && c.bk === bk && c.at === sim.atlas) return c.L;
    const AM = root.CinderAirMen;
    let L      = null, thru = 0;
    /* (the towns' glow asks whether it is dark, which asks this: it is answered by the old marks while this one works) */
    busy = true;
    try {
      if (AM && AM.light && root.CinderAtlasTime) {
        const b = AM.battleLight(sim);
        if (b && agrees(tod, b.sun)) {
          /* (its own weather's deck over it, as the light under it has it: airmen.ts battleLight) */
          const wet = tod !== 'day' && NL.pass[w] != null; if (wet) thru = Math.min(NL.pass[w], 1 - 0.75 * b.cloud);
          L = { lux: b.lux, sun: b.sun, sunAz: b.sunAz, moon: b.moon, moonAz: 0, illum: b.illum, moonLux: b.moonLux, beam: 0, cloud: wet ? 1 : b.cloud, glow: b.glow, aurora: b.aurora, placed: true,
            lat: sim.atlas.where.lat, lon: sim.atlas.where.lon, t: sim.atlas.when.t + k * NL.every };
        }
        else if (tod === 'night') {
          let n = sim._night;
          const nk = bk + '|' + ((S.settings && S.settings.nightSky) || '') + '|' + ((S.settings && S.settings.lighting) || '') + '|' + (sim.operationSeed || sim.seed || 1);
          if (!n || n.key !== nk) n = sim._night = { key: nk, at: drawNight(sim), f: null };
          if (n.at) {
            const own = NL.skies[S.settings && S.settings.nightSky], deck = NL.pass[w] == null && own && own.deck || 0;
            const pass = deck ? 1 / (1 + 0.75 * 0.15 * deck) : NL.pass[w], f = n.f || (n.f = { sky: null, t: 0, light: null });
            f.sky = { lat: n.at.lat, lon: n.at.lon, t0: n.at.t0, cloud: pass != null ? 1 : 0, pass: pass != null ? pass : 1 };
            f.t = k * NL.every; f.light = null; thru = f.sky.pass;
            const q = AM.light(f);
            L = { lux: q.lux, sun: q.sun, sunAz: q.sunAz, moon: q.moon, moonAz: 0, illum: q.illum, moonLux: q.moonLux, beam: 0, cloud: q.cloud, glow: 0, aurora: q.aurora, placed: false, deck,
              lat: n.at.lat, lon: n.at.lon, t: n.at.t0 + f.t };
          }
        }
      }
    } catch (err) { L = null; }
    busy = false;
    /* A day is the battle's day of 2,000 lux, a tenth of an overcast noon and as good as any to an eye; under a thousand,
       the end of one, it is what it is. A night is never lit past its own twilight. */
    if (L) {
      /* Snow sends the light back up, and a cloud sends most of that down again: 1 / (1 - ground x cloud) times over. An overcast night
         over snow is twice as bright as over grass, and a clear one hardly any brighter. */
      if (sim.biome && sim.biome.snowCover && tod !== 'day') { const R = 1 - (thru || 1 - 0.75 * L.cloud); L.lux *= (1 - 0.15 * R) / (1 - 0.8 * R); }
      L.lux = tod === 'day' ? (L.lux >= 1000 ? FIXED.day : L.lux) : tod === 'dusk' ? Math.min(FIXED.day, L.lux) : Math.min(5, L.lux);
      /* the part of it that comes straight from the moon, and which way that is: x east, y south, z up */
      if (L.moon > 1 && L.moonLux > 0) {
        const m = root.CinderAtlasTime.moon(L.lat, L.lon, L.t), az = m.az * Math.PI / 180, el = Math.max(1, m.elev) * Math.PI / 180, c = DM.cos(el);
        L.moonAz = m.az; L.beam = Math.min(L.lux, L.moonLux * NL.shade.beam * DM.exp(-NL.shade.air * (1 / Math.max(0.05, DM.sin(el)) - 1)) * (1 - L.cloud) / (1 - 0.75 * L.cloud));
        L.mx = c * DM.sin(az); L.my = -c * DM.cos(az); L.mz = DM.sin(el);
      }
    }
    sim._sky = { k, tod, w, bk, at: sim.atlas, L };
    return L;
  };
  /* The sky's light where a thing stands (lux): the moon's own beam if there is a line to it (the ground, walls and vehicles
     stop it, leaves let some through), and the rest of the sky's as the crown over him leaves it. A man's is kept on him
     while he stays where he is: the moon goes a degree in four minutes. */
  const FROM = { x: 0, y: 0, z: 0 }, TO = { x: 0, y: 0, z: 0 };
  function eyeOf(sim     , p     )         { const g = sim.heightAt ? sim.heightAt(p.x, p.y) || 0 : 0; return p.z > g + 0.3 ? p.z + 1 : g + (p.posture === 'prone' ? 0.4 : p.posture === 'crouch' ? 0.8 : 1.2); }
  function shadeAt(sim     , p     , L     , o     )       {
    const z = eyeOf(sim, p);
    FROM.x = p.x; FROM.y = p.y; FROM.z = z;
    o.s = 1; o.m = 0;
    if (sim.foliageAlong) {
      TO.x = p.x; TO.y = p.y; TO.z = z + NL.shade.up;
      const up = sim.foliageAlong(FROM, TO, 0);
      if (up > 0) o.s = Math.max(NL.shade.least, DM.exp(-NL.shade.sky * up));
    }
    if (!(L.beam > 0)) return;
    const far = Math.min(NL.shade.far, NL.shade.up / Math.max(0.05, L.mz));
    TO.x = p.x + L.mx * far; TO.y = p.y + L.my * far; TO.z = z + L.mz * far;
    if (sim.losBlocked && sim.losBlocked(FROM, TO, p, null)) { o.s *= NL.shade.lee; return; }
    const leaf = sim.foliageAlong ? sim.foliageAlong(FROM, TO, 0) : 0;
    o.m = leaf > 0 ? DM.exp(-NL.shade.leaf * leaf) : 1;
  }
  const ONCE = { s: 1, m: 1 };
  P.skyLuxAt = function (           p     )         {
    const L = S.skyLight(this), C = this._cloudLit;       // (Borrowed light 7.425: the cloud a lamp has been laid on, cloud-light.ts)
    if (!L || this.timeOfDay === 'day' || !NL.shade.on) return C ? this.skyOver(p) : this.ambientLux();
    let o = ONCE, man = false;
    if (p.alive !== undefined) {
      o = p._shade; man = true;
      if (o && (o       ).b === L.beam > 0 && (o       ).q === p.posture && this.time - (o       ).t < NL.shade.keep && Math.abs(p.x - (o       ).x) < 0.5 && Math.abs(p.y - (o       ).y) < 0.5) { const E = (L.lux - L.beam) * o.s + L.beam * o.m; return C ? E + S.cloudLight.under(this, p, eyeOf(this, p), o, true) : E; }
      if (!o) o = p._shade = { s: 1, m: 1, x: 0, y: 0, t: 0, q: '', b: false, c: null }       ;
      const k = o       ; k.x = p.x; k.y = p.y; k.t = this.time; k.q = p.posture; k.b = L.beam > 0; k.c = null;
    }
    shadeAt(this, p, L, o);
    const E = (L.lux - L.beam) * o.s + L.beam * o.m; return C ? E + S.cloudLight.under(this, p, eyeOf(this, p), o, man) : E;
  };
  if (S.soldierShape) S.soldierShape.fields.push('_shade');
  /* the sky's light on level ground: the sky's own, or the time of day's figure */
  S.skyLux = function (sim     )         {
    const L = S.skyLight(sim);
    return L ? L.lux : FIXED[todOf(sim)];
  };

  /* ---- what the light leaves of a day's sight -------------------------------------------------------------------- */
  P.skyShare = function (         )         {
    return on() && EY ? EY.share(this.openLux ? this.openLux() : S.skyLux(this)) : (S.environmentOptions.timeOfDay[this.timeOfDay] ?? 1);
  };
  /* the battle's one figure for how far a man sees on it: the weather's share and the light's */
  P.skyVisibility = function (         )         {
    const O = S.environmentOptions, w = (O && O.weather[this.weather]) ?? 1;
    return this._skyVis = w * P.skyShare.call(this);
  };
  /* the same figure asked again, where it is still the one this file gave: as the sky moves, and when the snow is laid (snow.ts), which
     is last of all in a battle's setting up and shows a man by five times the light */
  P.skyAgain = function (         )       { if (this._skyVis !== undefined && this.visibility === this._skyVis) this.visibility = this.skyVisibility(); };
  /* the weather's own part of it, for those who bring their own light (campaign-weeks.ts, traffic.ts) */
  P.weatherShare = function (         )         { const O = S.environmentOptions; return (O && O.weather[this.weather]) ?? 1; };

  /* ---- the sky moves ---------------------------------------------------------------------------------------------- */
  const LINE      = { dusk: 'Dusk. The light is going.', night: 'Night has come.', day: 'The sun is up.', dawn: 'First light.' };
  function stepSky(sim     )       {
    if (sim.place) return;
    const L = S.skyLight(sim);
    /* the hour turns where the battle's sky is the atlas's, and nothing else keeps its clock (life.ts turns its own) */
    if (L && L.placed && NL.turn && !(sim.life && !(sim.life.rec && sim.life.rec.keepSky))) {
      const el = L.sun, was = todOf(sim), now = el > 6 ? 'day' : el > -6 ? 'dusk' : 'night';
      if (now !== was && Math.abs(el - (was === 'day' || now === 'day' ? 6 : -6)) > 0.25) {
        sim.timeOfDay = now;
        if (sim.power) sim.power.dirty = true;
        const rising = L.sunAz < 180;
        if (sim.log) sim.log('THE SKY', rising ? (now === 'day' ? LINE.day : LINE.dawn) : LINE[now]);
      }
    }
    /* A battle that has had its figure set by hand (a test, a scenario of its own) keeps it: only the figure this file gave
       (skyVisibility, asked by the environment as it sets the battle up) is brought up to date. */
    sim.skyAgain();
    /* The lamps' share over the night was laid for the light there was then: laid again when that has moved by a quarter. */
    if (sim.power && sim.power.pen && sim.relayPen) {
      const E = sim.ambientLux(), p = sim._skyPen;
      if (p === undefined) sim._skyPen = E;
      else if (E > p * 1.25 || E < p / 1.25) { sim._skyPen = E; sim.relayPen(); }
    }
  }
  const E = root.CinderEngine;
  if (E && E.system) E.system({ name: 'sky.light', reads: ['atlas', 'weather', 'time'], writes: ['visibility', 'timeOfDay', 'power.pen'], every: NL.every, when: (sim     ) => on() && !sim.place, run: stepSky });

  /* A night in a few words, for the setup, the sky card and the log: the moon, the cloud, and how far a man sees a man. */
  const PHASE = (i        )         => (i > 0.97 ? 'full moon' : i > 0.62 ? 'gibbous moon' : i > 0.38 ? 'half moon' : i > 0.04 ? 'crescent moon' : 'new moon');
  S.nightSays = function (sim     )      {
    const L = S.skyLight(sim), tod = todOf(sim);
    if (!L || tod === 'day') return null;
    const E0 = L.lux * (sim.snow && EY ? EY.SNOW : 1), up = L.moon > 0 && L.illum > 0.02, cl = L.cloud > 0.85 ? 'overcast' : L.cloud > 0.4 ? 'broken cloud' : 'clear';
    const sees = EY ? Math.round(EY.both(EY.reach(E0)) * P.weatherShare.call(sim)) : null, tube = EY ? Math.round(EY.both(EY.tubeReach(E0)) * P.weatherShare.call(sim)) : null;
    return { lux: L.lux, snow: !!sim.snow, moon: up ? PHASE(L.illum) : 'no moon', high: up ? Math.round(L.moon) : null, cloud: cl, sees, tube, text: (up ? PHASE(L.illum) + ' ' + Math.round(L.moon) + '\u00b0 up' : 'no moon') + ', ' + cl };
  };
  root.CinderNightLight = { model: NL, drawNight, moonOff };
  if (typeof module !== 'undefined') module.exports = root.CinderNightLight;
})(typeof globalThis !== 'undefined' ? globalThis : this);
