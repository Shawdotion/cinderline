/* GENERATED from src/barrels.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* barrels.ts (Gunsmoke 7.405): how hot a man's barrel is, in degrees.

   Before, only a machine gun's barrel had a heat, a number from 0 to 1.2 that went up by .0065 a round and was gone in three
   quarters of a minute, and the drawing kept a second one of its own for every other gun. Now every firearm in a man's
   hands has a barrel with a weight and a surface, and one temperature:

     IT WARMS   by the powder's heat that goes into the steel. A round's powder gives about a third of its heat to the
                bullet and a seventh to the barrel, so a round puts in about 0.42 of its own muzzle energy (heat): 650 J for a
                5.56 mm, 1,400 J for a 7.62 mm (published figures: some 700 and 1,300 J), 230 J for a 9 mm. A carbine's
                barrel weighs 0.76 kg, and steel takes 480 J to warm a kilogramme by a degree: 1.8 C a round, and a
                magazine of thirty takes it from 20 to about 74 C, three of them past 170.
     IT COOLS   by what it shines, e s (T4 - Ta4), and by the air that rises off it or blows over it, h (T - Ta), h some
                12 W/m2K in still air and 32 at a metre a second (a cylinder two centimetres thick across the wind). That is
                slow: a carbine at 200 C is still at 100 after four or five minutes in a light wind.

   A MACHINE GUN'S BARREL IS CHANGED at 320 C. The manuals give a rate and a time (200 rounds a minute for two minutes, then a
   change); worked out with the law above, that is about where it leaves an M249's or an M240's barrel. The one taken off
   goes on cooling, and is what he puts back at the next change. `barrelHeat`, which the stoppages, the reports and the
   ghost read, is this temperature on its old scale (0 at the air's own, .92 at the change).

   A gun let fall is as hot on the ground as it was in his hands, and whoever takes it up has it as it is by then.

   Worked out when asked: a gun nobody fires or looks at costs nothing. S.barrelModel.on false: the old count. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation; if (!S) return;
  const P = S.prototype, DM = root.CinderDMath, min = Math.min, max = Math.max;
  const BM = S.barrelModel = {
    on: true,
    heat: .42,                 // J into the barrel for each J of the round's own muzzle energy
    c: 480,                    // J to warm a kilogramme of steel by a degree
    shine: .9 * 5.67e-8,       // a parkerised barrel's emissivity times Stefan and Boltzmann's constant
    air: [12, 32, .47],        // W/m2K: still air; at 1 m/s, and by what power of the wind's speed it grows
    change: 320, band: .92,    // C a machine gun's barrel is changed at, and where that is on the old scale
    max: 1100,
    every: 2,                  // times a second barrelHeat is brought up to date on a gun that is only cooling
    /* kg, m long, m thick (the outside's radius) */
    guns: {
      m4a1: [.76, .37, .0088], ar15p: [.8, .41, .0088], m4sd: [.8, .37, .0088], gl40: [.76, .37, .0088], carbineSuppressed: [.6, .27, .0088], blk300: [.52, .23, .0088],
      ak74: [.85, .42, .0085], ak103: [.95, .42, .009], akm: [.95, .42, .009], g3: [1.1, .45, .0095], m14: [1.2, .56, .0092], svd: [1.2, .62, .009],
      m110: [1.6, .51, .0105], dmr762: [1.7, .46, .0115], hunting308: [1.3, .56, .0095], sniper338: [2.7, .69, .012], amr127: [5.6, .74, .017], m107: [6, .74, .018],
      m249: [1.7, .47, .0115], m240b: [3, .63, .0135], pkm: [2.4, .66, .0115], m60: [2.7, .56, .013], mg42: [1.8, .53, .0115], rpd: [1.9, .52, .0115], bar: [1.7, .61, .0105], m2hb: [10.9, 1.14, .022],
      mp5: [.45, .225, .0085], shotgun: [1, .47, .0112], r870: [1, .47, .0112],
    }                            ,
    /* a gun with no line above, by what it is */
    kinds: { PISTOL: [.36, .12, .0125], SMG: [.45, .23, .0085], MG: [2.3, .55, .0115], SNIPER: [2.4, .65, .0115], MARKSMAN: [1.5, .5, .01], BREACHER: [1, .47, .0112], rifle: [.85, .42, .009] }                            ,
  };
  const ln = (x        ) => DM ? DM.ln(x) : Math.log(x), ex = (x        ) => DM ? DM.exp(x) : Math.exp(x);
  const barrelOf = (kind        , id        )           => BM.guns[id] || (S.pistolCatalogue && S.pistolCatalogue[id] ? BM.kinds.PISTOL : BM.kinds[kind]) || BM.kinds.rifle;
  const airAt = (s     )         => s.airTempC ? s.airTempC() : 15;
  /* the air over a gun held at a man's shoulder: about half the wind at 10 m */
  const windOver = (s     )         => { const w = s.wind; return w ? .5 * (w.speed != null ? w.speed : Math.sqrt((w.x || 0) * (w.x || 0) + (w.y || 0) * (w.y || 0))) : 0; };

  /* A barrel at T (C) after `dt` seconds in air at Ta with `wind` m/s over it: its cooling taken as steady over short
     stretches, longer as it nears the air's own. */
  function cool(T        , dt        , Ta        , B          , wind        )         {
    if (!(dt > 0) || T - Ta < .5) return T > Ta ? T : Ta;
    const A = 2 * Math.PI * B[2] * B[1] / (B[0] * BM.c), h = wind > .13 ? max(BM.air[0], BM.air[1] * ex(BM.air[2] * ln(wind))) : BM.air[0], b = Ta + 273.15;
    for (let k = 0, s = 10; dt > 0 && T - Ta >= .5; k++, s *= 1.6) {
      const d = k === 13 ? dt : min(dt, s), a = T + 273.15;
      T = Ta + (T - Ta) * ex(-d * A * (h + BM.shine * (a * a + b * b) * (a + b))); dt -= d;
    }
    return T > Ta ? T : Ta;
  }

  /* How hot the gun `id` of his is at the battle second t: the one last fired, or the one before it (his rifle while his
     pistol is out). Any other has not been fired by him: the air's own. */
  function tempOf(s     , u     , id        , t        , Ta        )         {
    const o = u.barrelOff;
    if (u.barrelC != null && u.barrelOf === id) return cool(u.barrelC, t - u.barrelAt, Ta, barrelOf(u.weapon, id), windOver(s));
    return o && o[0] === id ? cool(o[1], t - o[2], Ta, barrelOf(u.weapon, id), windOver(s)) : Ta;
  }
  /* THE TEMPERATURE of the barrel of the gun in his hands (C): now, or at another second of the battle. */
  P.barrelTemp = function (           u     , t         )         { const Ta = airAt(this); return u ? tempOf(this, u, u.weaponId || '', t == null ? this.time : t, Ta) : Ta; };

  /* the gun in his hands is the one kept to hand; the one he had before it is put by, still cooling */
  function hold(s     , u     , id        )       {
    if (u.barrelC != null && u.barrelOf === id) return;
    const o = u.barrelOff, was = u.barrelC != null ? [u.barrelOf, u.barrelC, u.barrelAt] : null;
    if (o && o[0] === id) { u.barrelC = o[1]; u.barrelAt = o[2]; } else { u.barrelC = airAt(s); u.barrelAt = s.time; }
    u.barrelOf = id; u.barrelOff = was;
  }
  const view = (T        , Ta        )         => T <= Ta ? 0 : min(1.2, (T - Ta) / (BM.change - Ta) * BM.band);
  /* what a round puts into it (J), by the battle's own bullet and speed; a gun of several barrels shares it among them. A plasma
     gun's is its own figure (plasma-gun.ts) */
  const heatOf = (w     )         => w && w.plasma ? w.heats || 0 : w && w.mass > 0 && w.speed > 0 ? BM.heat * .5 * w.mass * (w.pellets || 1) * w.speed * w.speed / (w.barrels || 1) : 700;

  /* A ROUND HAS GONE: called where every man's shot is counted (malfunctions.ts, possess.ts). */
  P.barrelRound = function (           u     )       {
    if (u.weapon === 'AT') return;
    const id = u.weaponId || '', Ta = airAt(this); hold(this, u, id);
    const B = barrelOf(u.weapon, id), W = S.weaponProfiles;
    u.barrelC = min(BM.max, cool(u.barrelC, this.time - u.barrelAt, Ta, B, windOver(this)) + heatOf(W && W[id]) / (B[0] * BM.c)); u.barrelAt = this.time;
    if (u.weapon === 'MG') u.barrelHeat = view(u.barrelC, Ta);
  };
  /* THE BARREL CHANGED: the spare in, as cool as it has had time to get, and the hot one laid by */
  P.barrelChange = function (           u     )       {
    const Ta = airAt(this), id = u.weaponId || '', sp = u.barrelSpare; hold(this, u, id);
    const C = sp ? cool(sp[0], this.time - sp[1], Ta, barrelOf(u.weapon, id), windOver(this)) : Ta;
    u.barrelSpare = [u.barrelC, u.barrelAt]; u.barrelC = C; u.barrelAt = this.time; u.barrelHeat = view(C, Ta);
  };
  /* barrelHeat brought down as his machine gun cools, twice a second (malfunctions.ts asks at every step while there is
     any): in his hands, or on his back while his pistol is out */
  P.barrelCools = function (           u     , dt        )       {
    if (!BM.on) { u.barrelHeat = max(0, u.barrelHeat - S.mishapModel.barrel.cool * dt); return; }
    const t = (this.time + (+u.id || 0) * .13) * BM.every; if (Math.floor(t) === Math.floor(t - dt * BM.every)) return;
    const Ta = airAt(this); u.barrelHeat = view(tempOf(this, u, (u.weapon === 'MG' ? u.weaponId : u.primaryWeapon && u.primaryWeapon.weaponId) || '', this.time, Ta), Ta);
  };
  /* A gun leaves his hands for the ground (kit.ts): how hot, and when, or null if it is cold */
  P.barrelKept = function (           u     , id        )                  { const Ta = airAt(this), T = tempOf(this, u, id, this.time, Ta); return T > Ta + 2 ? [T, this.time] : null; };
  /* and into another man's: as it was left, less what it has lost since. He brings nothing of his last gun to it. */
  P.barrelTaken = function (           u     , id        , hot           )       {
    u.barrelOff = null; u.barrelSpare = null; u.barrelOf = id; u.barrelC = hot ? hot[0] : airAt(this); u.barrelAt = hot ? hot[1] : this.time;
    if (u.weapon === 'MG' && hot) { const Ta = airAt(this); u.barrelHeat = view(tempOf(this, u, id, this.time, Ta), Ta); }
  };
  /* for a test bed: the barrel in his hands put at C degrees */
  P.setBarrelTemp = function (           u     , C        )       { hold(this, u, u.weaponId || ''); u.barrelC = C; u.barrelAt = this.time; if (u.weapon === 'MG') u.barrelHeat = view(C, airAt(this)); };
  Object.assign(BM, { cool, heatOf, of: barrelOf });
})(typeof globalThis !== 'undefined' ? globalThis : this);
