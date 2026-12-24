/* GENERATED from src/insects.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Crickets 7.252 — the insects: crickets, grasshoppers and cicadas, where they live and when they sing.

   A summer meadow at night is loud with crickets, and quiet only round whatever has frightened them: a man walking
   through it is the middle of a hole in the chorus that moves with him, and a shot puts the whole field out for a minute
   or two before it takes up again. By day it is the grasshoppers in the sun, and where summers are hot the cicadas in
   the trees. Every battle had the birds (birds.ts) and the wind in the leaves; none had these.

     WHO IS THERE     by what the ground grows (sward.js: the grass and the height it stands to, cell by cell) and the
                      trees (sim.trees): crickets in grass of 15 cm and more, grasshoppers in grass of 6 cm to 80 cm,
                      cicadas in the crowns; how many to a square metre at most, EST (field crickets a calling male to
                      some 40 m² of good meadow, 66 dB(A) a singer at a metre; grasshoppers one to 15 m², 60 dB;
                      cicadas a few to a crown, 84 dB).
     WHEN             by the date (season.ts: their months, rising and falling at the ends), the hour (the battle's time of
                      day: crickets from dusk and through the night, and in the warmth of a hot day; grasshoppers and
                      cicadas by day), the air (each has a temperature under which it does not sing, and rises over the
                      next few degrees; the air is the battle's own, footing.ts airTempC: the atlas's day where the battle
                      is placed, else the ground's), the weather (none sing in rain or snow, few in fog) and the wind at
                      2 m (quieter over some 7 m/s, EST).
     HOW FAST         a cricket's chirps by the air's temperature: Dolbear's law (1897), for the snowy tree cricket,
                      N = T_F - 40 chirps in 15 s, which is N60 = 7.2 T - 32 a minute for T in °C; the field crickets'
                      pulses quicken the same way. The battle's own figure, insectRate, so a man counting chirps could
                      tell the temperature as farmers did.
     HUSHED           by a report or a burst they hear, at its level at a metre by the battle's own table and falling by
                      its one law (sound-level.js soundSourceLevel, L1 - 20 log10 r - 0.005 r - 3), and where it reaches
                      them over 80 dB (EST, the battle's
                      tenth-of-a-second measure) every caller stops; they take up again some 40 to 120 s after the last
                      (EST); a firefight keeps a field silent while it lasts. And by a man's feet: within 3 m of a man
                      walking, 5 m running, 1.5 m crawling and 15 m of a vehicle moving, a caller stops (EST: crickets feel
                      the ground tremble) and starts again 45 s after he has gone.

   One world: the battle's (sim.insects, an engine system that reads the men and a hearer of the battle's sounds), the
   page voicing what the battle says is singing (soundscape.js). Nothing is drawn from the battle's stream and nothing
   the battle does depends on them, so a battle with insects is fought to the bit as one without. EST throughout,
   unless cited. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath || Math;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const ramp = (v        , a        , b        ) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  const INS      = S.insectModel = {
    on: true,
    kinds: {
      /* L1: dB(A) at a metre of one caller; hz: the carrier; grass: the heights it lives in (m); perM2 at most;
         months: days of the year it sings between (rising and falling over 20 days at the ends); minC: under it, silent */
      cricket: { L1: 66, hz: 4600, grass: [0.15, 2.5], perM2: 0.025, months: [135, 290], minC: 12, night: 1, day: 0.15, hotDay: 24 },
      grasshopper: { L1: 60, hz: 9000, grass: [0.06, 0.8], perM2: 0.06, months: [165, 290], minC: 18, night: 0, day: 1 },
      cicada: { L1: 84, hz: 5200, perCrown: 3, months: [165, 245], minC: 24, night: 0, day: 1, hot: ['summer', 'arid', 'tropical'] },
    },
    hush: { loud: 80, back: [40, 120], walk: 3, run: 5, crawl: 1.5, vehicle: 15, after: 45, keep: 160 },
    wind: [7, 12],
    stats: { heard: 0, hushes: 0, spots: 0 },
  };

  /* the day of the year and the month, as the season has them */
  function doyOf(sim     )         {
    const se = sim.season;
    if (se && Number.isFinite(se.doy)) return se.doy;
    const bk = sim.biome && sim.biome.key;
    return bk === 'winter' ? 15 : bk === 'thaw' ? 100 : 200;
  }

  /* How much of a kind sings now, 0 to 1, by the date, the hour, the air, the weather and the wind (the place's,
     not a point's: the wind is read where asked) */
  P.insectActivity = function (           kind        , wind         )         {
    const K = INS.kinds[kind]; if (!INS.on || !K) return 0;
    const bk = this.biome && this.biome.key;
    if (bk === 'winter' || bk === 'ashen' || (this.snow && this.snow.on)) return 0;
    if (K.hot && !K.hot.includes(bk)) return 0;
    const w = this.weather || 'CLEAR';
    if (w === 'RAIN' || w === 'STORM' || w === 'SNOWFALL') return 0;
    const d = doyOf(this), m = K.months, season = ramp(d, m[0], m[0] + 20) * (1 - ramp(d, m[1] - 20, m[1]));
    if (!(season > 0)) return 0;
    const T = this.airTempC ? this.airTempC() : 15;
    const warm = ramp(T, K.minC, K.minC + 4);
    const tod = this.timeOfDay || 'day';
    let hour = tod === 'night' ? K.night : tod === 'dusk' ? Math.max(K.night, K.day * 0.6) : K.day;
    if (kind === 'cricket' && tod === 'day' && T >= K.hotDay) hour = Math.max(hour, 0.5);
    const fog = w === 'FOG' ? 0.5 : 1;
    const wf = wind != null ? 1 - ramp(wind, INS.wind[0], INS.wind[1]) : 1;
    return season * warm * hour * fog * wf;
  };
  /* A cricket's chirps a minute by the air (Dolbear's law): N60 = 7.2 T - 32, held to what crickets can do */
  P.insectRate = function (         )         {
    const T = this.airTempC ? this.airTempC() : 15;
    return clamp(7.2 * T - 32, 10, 220);
  };

  /* ---- what has hushed them ---------------------------------------------------------------------------------------- */
  function stateOf(sim     )      {
    return sim.insects || (sim.insects = { loud: [], spots: [], at: -1 });
  }
  /* A sound the battle made: where its level reaching a caller is over the loud mark, every caller stops, until a while
     after. The level falls as sound-level.js has it, L1 - 20 log10 r - 0.005 r - 3 (open ground). */
  function hear(sim     , ev     ) {
    if (!INS.on || !ev || !(ev.L1 > INS.hush.loud)) return;
    let r = 1;
    for (let i = 0; i < 6; i++) r = Math.pow(10, (ev.L1 - 3 - INS.hush.loud - 0.005 * r) / 20);
    if (!(r >= 1)) return;
    const st = stateOf(sim), H = INS.hush;
    /* how long they keep quiet: somewhere in the range, the same for the same place and second (no dice) */
    const hs = (Math.imul(Math.floor(ev.x) * 73856093 ^ Math.floor(ev.y) * 19349663 ^ Math.floor(sim.time) * 83492791, 2654435761) >>> 0) / 4294967296;
    const until = sim.time + H.back[0] + hs * (H.back[1] - H.back[0]);
    INS.stats.heard++;
    for (const q of st.loud) {
      if (Math.hypot(q.x - ev.x, q.y - ev.y) < q.r * 0.25) { q.r = Math.max(q.r, r); q.until = Math.max(q.until, until); return; }
    }
    st.loud.push({ x: ev.x, y: ev.y, r, until });
    if (st.loud.length > H.keep) st.loud.splice(0, st.loud.length - H.keep);
    INS.stats.hushes++;
  }
  /* What they hear: the battle's reports and bursts as the birds hear them (at the battle's sound and blast), each at
     its level at a metre by the battle's one table (sound-level.js soundSourceLevel: a rifle's report less 13 dB for its
     tenth of a second, a burst by its charge). The hearing list (S.soundHearers) is given a shot only where the town or
     a camp lives, so it is not where they listen; a battle's every shot is. */
  const baseSound = P.sound, baseBlast = P.blast;
  P.sound = function (           type     , p     ) {
    const r = baseSound ? baseSound.apply(this, arguments       ) : undefined;
    if (INS.on && p && (type === 'rifle' || type === 'mg' || type === 'cannon' || type === 'rocket') && this.soundSourceLevel) {
      /* the level asked for a point, not the man: asked with him, the battle's table looks up his gun by ensuring it,
         which re-arms a man whose role has changed (test-engine-60-parity: sound must not re-arm a man) */
      const s = this.soundSourceLevel(type, { x: p.x, y: p.y, indoor: p.indoor });
      if (s) hear(this, { x: p.x, y: p.y, L1: s.L1 - (p.suppressor ? 24 : 0) - (s.indoor ? 10 : 0) });
    }
    return r;
  };
  if (baseBlast) P.blast = function (           p     ) {
    const r = baseBlast.apply(this, arguments       );
    if (INS.on && p && this.soundSourceLevel) { const s = this.soundSourceLevel('blast', p); if (s) hear(this, { x: p.x, y: p.y, L1: s.L1 }); }
    return r;
  };

  /* The men moving: each a spot round his feet where they stop, kept a while after he has gone */
  function feet(sim     ) {
    const st = stateOf(sim), H = INS.hush, now = sim.time;
    st.loud = st.loud.filter((q     ) => q.until > now);
    const keep = st.spots.filter((q     ) => q.until > now), byId = new Map();
    for (const q of keep) byId.set(q.id, q);
    for (const u of sim.units || []) {
      if (!u.alive || u.mounted != null && u.mounted !== false || u.inBed) continue;
      const v = Math.hypot(u._vx || 0, u._vy || 0), moving = u._strideHz > 0 || v > 0.3;
      if (!moving) continue;
      const r = u.posture === 'prone' ? H.crawl : v > 2.5 ? H.run : H.walk;
      const q = byId.get(u.id);
      if (q && Math.hypot(q.x - u.x, q.y - u.y) < q.r * 0.5) { q.until = now + H.after; q.r = Math.max(q.r, r); }
      else { const n = { id: u.id, x: u.x, y: u.y, r, until: now + H.after }; keep.push(n); if (!q) byId.set(u.id, n); }
    }
    for (const v of sim.vehicles || []) {
      if (!v.alive || v.editorRemoved) continue;
      const sp = Math.abs(v.speedNow || 0);
      if (sp < 0.5) continue;
      keep.push({ id: 'v' + v.id, x: v.x, y: v.y, r: H.vehicle, until: now + H.after });
    }
    if (keep.length > 4000) keep.splice(0, keep.length - 4000);
    st.spots = keep; st.at = now;
    INS.stats.spots = keep.length;
  }
  /* (Already fought 7.407) for a battle played from a file, which has where the men walked and not what that hushed: fought.ts */
  INS.feet = feet;
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'insects.hush', reads: ['units', 'vehicles'], writes: ['insects'], every: 0.5,
    when: (sim     ) => INS.on && !!sim.map,
    run(sim     ) { feet(sim); },
  });

  /* Whether the callers at (x, y) are hushed now: by a loud sound or by a man near */
  P.insectsHushed = function (           x        , y        )          {
    const st = this.insects; if (!st) return false;
    const now = this.time;
    for (const q of st.loud) if (q.until > now && (x - q.x) * (x - q.x) + (y - q.y) * (y - q.y) < q.r * q.r) return true;
    for (const q of st.spots) if (q.until > now && (x - q.x) * (x - q.x) + (y - q.y) * (y - q.y) < q.r * q.r) return true;
    return false;
  };

  /* ---- who sings where -------------------------------------------------------------------------------------------- */
  /* The callers singing now at a point of the ground, per square metre, by kind, into `out`; the activity of each kind
     handed in (act: {cricket, grasshopper}) so a reader asking many points works it out once */
  P.insectsAt = function (           x        , y        , act     , out      )      {
    const o = out || {}; o.cricket = 0; o.grasshopper = 0;
    if (!INS.on || !(act.cricket > 0 || act.grasshopper > 0) || !this.swardAt) return o;
    const g = this.swardAt(x, y); if (!g || !(g.height > 0)) return o;
    if (this.insectsHushed(x, y)) return o;
    const K = INS.kinds, h = g.height;
    if (act.cricket > 0 && h >= K.cricket.grass[0]) o.cricket = K.cricket.perM2 * act.cricket * ramp(h, K.cricket.grass[0], K.cricket.grass[0] + 0.25);
    if (act.grasshopper > 0 && h >= K.grasshopper.grass[0] && h <= K.grasshopper.grass[1]) o.grasshopper = K.grasshopper.perM2 * act.grasshopper * ramp(h, K.grasshopper.grass[0], 0.15);
    return o;
  };
  /* The cicadas singing in a tree now: a few to a crown in leaf, by its size */
  P.insectsInTree = function (           t     , act        )         {
    if (!(act > 0) || !t || t.felled || t.kind === 'dead' || t.inLeaf === false) return 0;
    if (this.insectsHushed(t.x, t.y)) return 0;
    const r = t.crownR || 2;
    return INS.kinds.cicada.perCrown * act * clamp(r * r / 9, 0.3, 2);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
