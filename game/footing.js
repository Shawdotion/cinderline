/* GENERATED from src/footing.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Underfoot 7.187 — what a foot comes down on, and how loud the footfall is.

   The page heard a man's boots on a surface it guessed for itself (soundscape.js surfaceAt): the biome said snow, so a
   man on a ploughed road in the winter district walked on snow; it said grass, so a man on a dirt track walked on a
   lawn; the rain made every road a puddle. And the men's own ears heard a man walking 22 m off on a still night whatever
   he walked on (senses.js). The battle knows far more than either: the ground's kind at a point (chassis-ground.ts
   groundKindAt, from the sward's picture, the roads, the zones, the water), the day's wetness, frost, ice, snow and air
   temperature (groundState), the snow lying at the point and what earlier feet pressed there (snow.ts, trail.ts), how
   far a boot sinks into the soil (Bekker's law, the wheels' own: GM.soilFor), the grass standing there (sward.js
   swardAt), whether the point is indoors (buildingAt). So:

     P.footingAt(x, y, Wk)   what a boot carrying Wk kN (his weight and his load) lands on at (x, y): the ground ('hard',
                             'setts', 'boards', 'ice', 'gravel', 'ballast', 'pebbles', 'rubble', 'sand', 'soil', 'plough',
                             'grass', 'meadow', 'reeds', 'forest', 'mud', 'marsh', 'snow'), its surface where it has one
                             (asphalt, slabs, flags, deck, track, beach...), wet, frozen, ice, tempC, the snow lying there
                             and the print already pressed in it, what this step would press, the water's depth, the grass's
                             height and how dry it stands, the boot's sinkage, indoors. A pure read.
     P.stepOf(u)             his step as his stride has it (locomotion.js): his mass with his kit, his speed, his steps a
                             second, walking or running, the care of a slow advance, crouched, prone.
     S.footfallLevel(f, s)   the footfall's level at a metre (dB, A-weighted, FAST maximum), the one number every ear reads:
                               L = L_ground + 10 log10(M / 104) + k 20 log10(v_heel / 0.5) - 2 crouching,
                             M his mass with his kit (kg), v_heel the heel's speed onto the ground (EST 0.3 of his speed and
                             a little: 0.5 m/s at a 1.4 m/s walk, 1.2 at a 3.5 m/s run, slower placed with care), so on a
                             road a run is about 8 dB over a walk and a careful step 7 under it. k is 1 where the heel's blow
                             is the sound (a road, setts, boards, ice, frozen ground) and a half where the ground's own
                             giving is (snow, sand, mud, soil, gravel, grass, water): what a step presses there it presses
                             at any pace, and a man ploughing through deep snow at 0.6 m/s is not a soft step. L_ground (FM.level) keeps the battle's
                             anchors since Listening 2.9 (a heel on a road 66 dB, on gravel 70, on grass 56: EST) and adds
                             what they did not have: snow by its temperature (below about -10 °C its squeak is the loudest
                             thing about it, near 0 it is a soft slush, and deep fresh powder soaks a step up), mud by how
                             deep the boot sinks, water by its depth, dry grass and litter louder than green and wet.

   The page's voice (step-voice.js) makes each footfall's sound from the same record, so what the player hears and how
   loud it is are both the battle's.

   THE MEN'S EARS (Heard underfoot 7.188). senses.js hearMovement heard a walking man 22 m off on a still night, more or
   less by his pace alone (a sprint 1.7 times as far, a crawl 0.3), whatever he walked on. The 22 m is a walk on a road
   (the battle's anchor: 66 dB at a metre), and every other footfall is heard by its own level against it,
     k = 10^((L - 66) / 20)     (the reach of a sound falling 6 dB a doubling of the distance),
   P.footfallLoud(v), read again for a man every half a second of the battle (FM.ears.every): a man walking on gravel is
   heard 1.6 times as far, on short grass a third as far, running on a road 2.5 times, through deep fresh snow a little
   over half; a careful step half. The search for walkers reaches as far as the loudest footfall (FM.ears.loudest).

   Nothing here writes to the battle. The logarithms are the battle's (dmath.js), since the men's ears read them.
   S.footfallModel.on false: P.footingAt still answers (the page asks it), and the men's ears keep the old reach by pace;
   FM.ears.on false the same, the page's footfalls kept. EST unless cited. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype;
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const DM = root.CinderDMath, log10 = (x        )         => DM && DM.log10 ? DM.log10(x) : Math.log10(x);
  const FM      = S.footfallModel = {
    on: true,
    /* a man of 104 kg (80 and his 24 kg of kit) walking 1.4 m/s: the level at a metre of his footfall on each ground (dB) */
    level: { asphalt: 66, concrete: 67, setts: 68, floor: 68, boards: 69, deck: 68, ice: 64, frozen: 64,
      gravel: 70, ballast: 71, pebbles: 69, rubble: 70, sand: 58, beach: 55, soil: 58, track: 61, plough: 55,
      grass: 56, meadow: 58, reeds: 60, forest: 56, mud: 60, marsh: 63, puddle: 64, shallow: 70, wading: 66 },
    /* snow: cold enough to squeak (at -10 °C, louder by a quarter of a decibel a degree colder, to -20), dry, wet */
    snow: { squeak: 66, dry: 62, wet: 57, powder: -3, trodden: -2 },
    sole: [0.11, 0.3],                 // m: the boot's sole (trail.ts TR.sole)
    vRef: 0.5,                         // m/s: the heel's speed at a 1.4 m/s walk
    crouch: 2, crawl: 12,              // dB off a footfall crouching, off a crawl's drag against a step
    /* a day's air with no atlas behind the battle, by its biome (EST), and the night colder */
    airByBiome: { winter: -6, thaw: 3, ashen: 12, arid: 28, summer: 24 }, airOther: 14, night: -4,
    /* (Heard underfoot 7.188) the men's ears: the footfall the old 22 m was (a walk on a road), how often a man's footfall is
       read again (s of the battle), and the loudest footfall's factor (a sprint on ballast, 82 dB: 10^(16/20)) */
    ears: { on: true, ref: 66, every: 0.5, loudest: 6.3 },
    stats: { footings: 0, loud: 0 }
  };
  {const L = S.footfallSwitches || (S.footfallSwitches = []); if (!L.includes('footfallModel')) L.push('footfallModel');}
  const GM = () => S.chassisGround;
  /* the sward's kinds (sward.js K) as the surface a boot meets */
  const SWARD = ['', 'asphalt', 'slabs', 'airfield', 'setts', 'flags', 'gravel', 'grass', 'meadow', 'earth', 'plough', 'quay', 'ballast', 'sand', 'deck', 'forest', 'snow', 'reeds'];
  /* (Crags 7.276) a crag's bare rock as a boot meets it: as dressed granite (EST) */
  SWARD[20] = 'quay';
  function swardKind(sim     , x        , y        )         {
    const G = sim.swardGrid ? sim.swardGrid() : null;
    if (!G || !G.kind) return 0;
    const i = Math.floor(x / G.c), j = Math.floor(y / G.c);
    return i >= 0 && j >= 0 && i < G.w && j < G.h ? G.kind[j * G.w + i] : 0;
  }
  /* how dry what grows there stands: the summer steppe and the arid lands burnt, late summer and autumn turning, winter's
     dead stalks, spring and early summer green; the day's wetness takes it away (EST) */
  function drySward(sim     , wet        )         {
    const bk = sim.biome && sim.biome.key, m = sim.season && sim.season.month;
    let d = bk === 'summer' || bk === 'arid' ? 0.8 : m >= 8 && m <= 10 ? 0.5 : m === 11 || m === 12 || m <= 2 ? 0.7 : 0.15;
    return clamp(d * (1 - wet), 0, 1);
  }
  function airC(sim     , st     )         {
    if (st && Number.isFinite(st.tempC)) return st.tempC;
    const bk = sim.biome && sim.biome.key, b = FM.airByBiome[bk];
    return (b != null ? b : FM.airOther) + (sim.timeOfDay === 'night' ? FM.night : 0);
  }
  /* (Crickets 7.252) the air's temperature at a man's height (°C) by this one rule, for whoever else lives by it (the
     insects' months and chirps, insects.ts) */
  P.airTempC = function (         )         { return airC(this, this.groundState ? this.groundState() : null); };

  /* ---- what a boot lands on -------------------------------------------------------------------------------------------- */
  P.footingAt = function (           x        , y        , Wk         )      {
    FM.stats.footings++;
    const st = this.groundState ? this.groundState() : { wet: 0.3, frozen: false, snow: 0, ice: false, roadWet: false, tempC: NaN };
    const W         = Wk != null && Wk > 0 ? Wk : 1.02, tempC = airC(this, st);
    const f      = { ground: 'soil', surface: '', kind: '', wet: st.wet || 0, frozen: !!st.frozen, ice: false, tempC, snow: 0, pressed: 0, dz: 0,
      water: 0, grass: 0, dry: 0, sink: 0, indoor: false, packed: false, under: false, rock: false };
    /* indoors: a hall's concrete, a house's boards (EST: the buildings say nothing of their floors) */
    const b = this.buildingAt ? this.buildingAt(x, y) : null;
    if (b) {
      f.indoor = true; f.wet = 0; f.frozen = false;
      if ((b.ceiling || 0) > 3 || b.w * b.d > 350) { f.ground = 'hard'; f.surface = 'floor'; } else { f.ground = 'boards'; f.surface = 'floor'; }
      return f;
    }
    const kind = f.kind = this.groundKindAt ? this.groundKindAt(x, y) : 'loam';
    /* water over the ground: a river's bed, the sea's, the surf */
    if (this.waterDepth && (this._chanIndex || this.seaDepth)) { const d = this.waterDepth(x, y); if (d > 0.01) { f.water = d; f.wet = 1; } }
    const sk = swardKind(this, x, y), sname = SWARD[sk] || '';
    /* (Footing 7.282) a crag's bare rock, whatever lies on it: the sole's grip and the hands' holds read it (steep.ts) */
    f.rock = sk === 20;
    switch (kind) {
      case 'road': f.ground = sname === 'deck' ? 'boards' : 'hard'; f.surface = sname === 'deck' ? 'deck' : sname && sk >= 1 && sk <= 5 || sk === 11 || sk === 20 ? sname : 'asphalt'; break;
      case 'setts': f.ground = 'setts'; f.surface = 'setts'; break;
      case 'gravel': f.ground = sk === 12 ? 'ballast' : 'gravel'; f.surface = f.ground; break;
      case 'gravel bed': f.ground = 'pebbles'; break;
      case 'track': f.ground = 'soil'; f.surface = 'track'; break;
      case 'rubble': f.ground = 'rubble'; break;
      case 'mud': f.ground = 'mud'; break;
      case 'marsh': f.ground = 'marsh'; break;
      case 'bed': case 'seabed': f.ground = 'mud'; break;
      case 'sand': f.ground = 'sand'; break;
      case 'beach': f.ground = 'sand'; f.surface = 'beach'; f.wet = 1; break;
      case 'plough': f.ground = 'plough'; break;
      case 'forest': f.ground = 'forest'; break;
      default: {
        const g = sk === 7 ? 'grass' : sk === 8 ? 'meadow' : sk === 17 ? 'reeds' : sk === 15 ? 'forest' : sk === 10 ? 'plough' : sk === 9 ? 'soil' : sk === 21 ? 'gravel' : '';
        f.ground = g || 'soil'; f.surface = sname;
      }
    }
    const made = f.ground === 'hard' || f.ground === 'setts' || f.ground === 'boards';
    /* a made road in the rain or running with water is wet; one that froze so, icy */
    if (made) { f.wet = st.roadWet ? 1 : 0.1 * f.wet; if (st.ice) { f.ground = 'ice'; f.ice = true; } }
    /* the grass, and how dry it stands */
    const sw = this.swardAt ? this.swardAt(x, y) : null;
    f.grass = sw ? sw.height : 0;
    if (f.ground === 'soil' && f.grass >= 0.03 && f.surface !== 'track') f.ground = f.grass > 0.15 ? 'meadow' : 'grass';
    f.dry = drySward(this, f.wet);
    /* snow: as it lies at the point (snow.ts), else the day's; ploughed off a made surface and packed by its traffic */
    let D = this.snow && S.snowFieldAt ? S.snowFieldAt(this.snow, x, y) : st.snow || 0;
    if (made && D > 0.02) { f.packed = true; D = Math.min(D, 0.03); }
    if (!(f.water > 0.01) && D > 0.02) {
      f.snow = D;
      const G0 = GM();
      if (G0 && G0.footSink && !f.packed) { const s = G0.footSink(this, x, y, W, FM.sole[0], FM.sole[1], D); f.pressed = s.z0; f.dz = s.dz; f.under = s.z >= (G0.snowPack || 0.7) * D - 1e-3; }
      else { f.pressed = f.packed ? 0.02 : 0; f.dz = f.packed ? 0.003 : Math.min(0.1, D * 0.6); }
      f.frozen = f.frozen || tempC < 0;
      return f;
    }
    /* frozen ground, unless the water is over it */
    if (f.frozen && !(f.water > 0.05) && !made) f.ground = f.ground === 'mud' || f.ground === 'marsh' ? 'soil' : f.ground;
    /* the boot's sinkage in what gives: Bekker's plate, the sole's size, his weight (the wheels' law: chassis-ground.ts) */
    const soft = f.ground === 'mud' || f.ground === 'marsh' || f.ground === 'sand' || f.ground === 'soil' || f.ground === 'plough' ||
      f.ground === 'grass' || f.ground === 'meadow' || f.ground === 'reeds' || f.ground === 'forest';
    const G = GM();
    if (soft && !f.frozen && G && G.soilFor) { const s = G.soilFor(this, x, y, W * 1000, FM.sole[0], FM.sole[1]); f.sink = s && s.sink > 0 ? s.sink : 0; }
    return f;
  };

  /* ---- his step ------------------------------------------------------------------------------------------------------- */
  P.stepOf = function (           u     )      {
    const c = u && u._lcap, sp = Math.hypot(u._vx || 0, u._vy || 0), hz = u._strideHz || 0, fr = c && c.fr > 0 ? c.fr : 1;
    const pace = u.slotPace || u.pace || 'walk';
    return { mass: c && c.mass > 0 ? c.mass : 104, speed: sp, hz, run: hz / fr > 2.4 || sp * fr > 2.2,
      careful: pace === 'slow' ? 0.6 : 0, crouch: u.posture === 'crouch', prone: u.posture === 'prone' || u._pr === 'prone' };
  };

  /* ---- how loud: the footfall at a metre ------------------------------------------------------------------------------ */
  function groundLevel(f0     )         {
    const L = FM.level;
    /* a footing may leave out what it does not know: nothing of it, then (a NaN here would walk into the men's ears) */
    const f = { ground: f0.ground, surface: f0.surface || '', wet: f0.wet || 0, frozen: !!f0.frozen, tempC: Number.isFinite(f0.tempC) ? f0.tempC : 10,
      snow: f0.snow || 0, pressed: f0.pressed || 0, dz: f0.dz || 0, water: f0.water || 0, grass: f0.grass || 0, dry: f0.dry || 0, sink: f0.sink || 0, packed: !!f0.packed };
    if (f.water >= 0.01) return f.water < 0.08 ? L.puddle + 4 * Math.min(1, f.water / 0.04) : f.water < 0.3 ? L.shallow : L.wading;
    if (f.snow > 0.02) {
      const N = FM.snow, t = f.tempC;
      let l = t <= -10 ? N.squeak + 0.25 * Math.min(10, -10 - t) : t >= -2 ? N.wet : N.dry;
      if (!f.packed && f.dz > 0.08 && t > -10) l += N.powder;
      else if (f.pressed > 0.01 && f.dz < 0.03) l += N.trodden;
      return l;
    }
    switch (f.ground) {
      case 'hard': return (L[f.surface] != null ? L[f.surface] : f.surface === 'slabs' || f.surface === 'airfield' || f.surface === 'quay' || f.surface === 'flags' ? L.concrete : L.asphalt) + (f.wet >= 0.6 ? 1 : 0);
      case 'boards': return f.surface === 'deck' ? L.deck : L.boards;
      case 'setts': return L.setts + (f.wet >= 0.6 ? 1 : 0);
      case 'ice': return L.ice;
      case 'gravel': case 'ballast': case 'pebbles': case 'rubble': return L[f.ground];
      case 'sand': return f.wet >= 0.45 || f.surface === 'beach' ? L.beach : L.sand;
      case 'mud': return f.frozen ? L.frozen : L.mud + 3 * clamp((f.wet - 0.5) / 0.5, 0, 1) + 3 * Math.min(1, f.sink / 0.08);
      case 'marsh': return L.marsh + 3 * Math.min(1, f.sink / 0.15);
      case 'forest': return f.frozen ? L.frozen - 2 : L.forest + 8 * f.dry;
      case 'grass': case 'meadow': case 'reeds': {
        let l = L[f.ground] + 4 * f.dry + 10 * log10(1 + Math.max(0, f.grass - 0.1) / 0.3);
        if (f.tempC < -1) l += 3;              // frost on the blades
        return l;
      }
      case 'plough': return f.frozen ? L.frozen : L.plough + (f.wet > 0.4 ? 2 * (f.wet - 0.4) / 0.6 : 0);
      default: return f.frozen ? L.frozen : (f.surface === 'track' ? L.track : L.soil) + (f.wet > 0.4 ? 2 * (f.wet - 0.4) / 0.6 : 0);
    }
  }
  S.footfallLevel = function (f     , s     )         {
    s = s || {};
    const M = s.mass > 0 ? s.mass : 104, V = s.speed > 0 ? s.speed : 1.4, run = s.run != null ? !!s.run : V > 2.2;
    let l = groundLevel(f);
    if (s.prone) return l - FM.crawl + 10 * log10(M / 104);
    const vh = (0.3 * V + (run ? 0.2 : 0.08)) * (1 - 0.55 * clamp(s.careful || 0, 0, 1)) * (s.crouch ? 0.85 : 1);
    const rigid = !(f.water >= 0.01) && !(f.snow > 0.02) && (f.ground === 'hard' || f.ground === 'setts' || f.ground === 'boards' || f.ground === 'ice' || f.frozen);
    l += 10 * log10(M / 104) + (rigid ? 1 : 0.5) * 20 * log10(Math.max(0.05, vh) / FM.vRef) - (s.crouch ? FM.crouch : 0);
    return l;
  };
  /* (Heard underfoot 7.188) a walker's footfall against a walk on a road, as a factor on the distance it is heard at; kept
     for a man for FM.ears.every seconds of his battle (the ground under him and his pace change slower than his ears are
     asked: every man's think, for every walker near him) */
  const LOUD = new WeakMap          ();
  P.footfallLoud = function (           v     )         {
    let c = LOUD.get(v);
    if (c && c.sim === this && this.time >= c.t && this.time - c.t < FM.ears.every) return c.k;
    const st = this.stepOf(v), f = this.footingAt(v.x, v.y, st.mass * 9.81 / 1000), L = S.footfallLevel(f, st);
    const k = Math.pow(10, (L - FM.ears.ref) / 20);
    if (!c) { c = {}; LOUD.set(v, c); }
    c.sim = this; c.t = this.time; c.k = k; c.L = L; c.ground = f.snow > 0.02 ? 'snow' : f.water >= 0.01 ? 'water' : f.ground;
    FM.stats.loud++;
    return k;
  };
  /* what a man's footfall was last heard as (for the tests and the gallery) */
  P.footfallHeardAs = function (           v     )      { const c = LOUD.get(v); return c && c.sim === this ? { k: c.k, L: c.L, ground: c.ground, t: c.t } : null; };
  S.footfallGround = groundLevel;
})(typeof globalThis !== 'undefined' ? globalThis : this);
