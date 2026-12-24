/* GENERATED from src/plasma-gun.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The sparks — the TR-1 "Torus", a plasma carbine: what it throws, how long that holds together, and how hot the gun gets.

   WHAT IT IS. A cell holds the power for forty shots. For each, a seventh of a gramme of gas is struck into an arc at the
   breech and driven down a row of coils, which leave it a spindle with a current of its own running round it. The field of
   that current holds the gas in. Laboratories make such things (a field-reversed configuration) and theirs last a few
   thousandths of a second; this one's lasts most of a second, which is the liberty taken. The rest is worked out.

   THE BOLT, whose numbers hang together (EST):
     its energy    3.6 kJ at the muzzle, a full-power rifle round's, nearly all of it heat: 0.14 g of argon, half its atoms
                   broken up, at 13,000 K (some 10 eV an atom)
     its size      N k T = 580 J at 9.5 bar is 0.6 of a litre: half a metre long and four centimetres thick
     its field     B^2 / 2 mu0 = 9.5 bar, so B = 1.5 T, about a hospital scanner's
     losing it     it shines, and it stirs the air, and loses a share of what it has with every metre. That is the law the
                   battle already has for a round (E falls as e^-2kx), with k = 0.00284: to a third in 190 m
     its end       its field's pressure falls as its energy does. Once that is under the air's own and the wind's of its going,
                   p0 E/E0 < p + rho v^2 / 2, the air breaks in and it goes up in a flash: at sea level at 12 % of its energy,
                   some 370 m out; farther up a mountain, where the air is thinner. Asked of the battle's own air (air.ts).

   THE GUN. 1.6 kJ a shot stays in its throat, 100 g of molybdenum in a skin of tungsten, which a joule warms as it would 55 g of
   steel: 60 degrees a shot, on the battle's own account of a barrel (barrels.ts). At 1,050 C, orange hot, it stops. A blower
   sends 28 litres of air a second through its fins, a hair dryer's, two thirds of it to any purpose, and takes it down to 200:
   for those two seconds nothing can be fired. How many shots it has before that follows from how fast they are fired, from the
   wind and from the cold: some seventeen in one stream. A cell is 71 watt hours, a laptop's battery, and to give that up in
   seven seconds is the other liberty.

   WHAT IT DOES TO WHAT IT HITS is the battle's plasma already (machines-arms.ts S.plasmaModel, by the bolt's energy): plate
   melted, a wound seared and burnt round, timber that may catch, no ricochet. Its look is plasma-fx.ts and tracers.ts.

   WHOSE IT IS. Nobody's by right: it stands at the end of the riflemen's, scouts' and engineers' lists, where it can be chosen
   and is never handed out, and on a table at the firing range. One side's burns argon (blue and violet), the other's neon
   (red and orange), so the two can be told apart in the air as their tracers are.

   API  S.plasmaGunModel     on, the figures, stats
        p.plasma, p.gas      a bolt, and what it burns; p.ring  what it left with (J), which is what makes it one of these
        u.plasmaVent         the battle second his gun is shut until while it blows its heat out (0: it is not)
        events (engine.ts)   'plasmaend' {x, y, z, vx, vy, vz, e, gas}: one came apart in the air
   Nothing here draws from the battle's dice. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || !SIM.Simulation.weaponProfiles) return;
  const S = SIM.Simulation, P = S.prototype, W = S.weaponProfiles, DM = root.CinderDMath || Math;

  /* its "mass" is only what makes half m v^2 its energy: the gas weighs 0.14 g, and pushes back on his shoulder as little as
     that (kick.ts reads `push`, N s: a pistol round's, so that a shot is felt at all) */
  W.torus1 = {
    name: 'TR-1 "Torus" plasma carbine', caliber: 'TR-1 plasma cell', mass: .0408, drag: .00284, speed: 420, range: 300,
    cyclic: 350, magazine: 40, reserve: 200, reload: 2.6, spread: .8, aim: .55, burst: 4, pause: .5, move: 1.05, sound: 'torus1',
    plasma: true, ring: true, heats: 1600, push: 2.4,
    note: 'Throws a spindle of glowing gas held together by its own magnetic field. Hits like a full-power rifle up close, fades with every metre and comes apart at about 370 m. Seventeen quick shots and it stops to blow its heat out.',
  };

  const M      = S.plasmaGunModel = {
    on: true,
    p0: 9.5e5,                                // Pa: what its field holds in at the muzzle
    vent: { at: 1050, to: 200, tau: 1.2 },    // C: where the ports open, and shut; s: how soon the blower takes the heat out (to 1/e)
    gas: ['argon', 'neon'],                   // by side
    stats: { shots: 0, vents: 0, ended: 0 },
  };
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('plasmaGunModel')) L.push('plasmaGunModel'); }
  if (S.mishapModel && S.mishapModel.mrbs) S.mishapModel.mrbs.torus1 = 20000;   // nothing in it feeds or is thrown out: the P-9's figure
  if (S.barrelModel) S.barrelModel.guns.torus1 = [.055, .12, .02];              // its throat: kg (as steel), m long, m thick
  /* No army is issued it (a role's first gun is what it is given, factions.ts). It is last on the list of what these can hold, so the
     sandbox offers it and a man handed one keeps it */
  const R = S.roleArsenal;
  if (R) for (const k of ['RIFLE', 'SCOUT', 'ENGINEER']) if (R[k] && !R[k].guns.includes('torus1')) R[k].guns = R[k].guns.concat('torus1');
  { const X = S.soldierShape; if (X && X.later && !X.later.includes('plasmaVent')) X.later.push('plasmaVent'); }
  if (Array.isArray(S.battleShape)) S.battleShape.push('_plasmaOut', '_plasmaHot');

  /* A ROUND OF ITS HAS LEFT (fall-of-shot.ts away, where the round is made) */
  P.plasmaRound = function (           u     , p     , w     )       {
    if (!w || !w.ring || p.plasma) return;
    p.plasma = true; p.bounces = 1; p.gas = M.gas[u.team === 1 ? 1 : 0]; p.ring = p.energy; M.stats.shots++;
    this._plasmaOut = (this._plasmaOut || 0) + 1;
    const hot = this._plasmaHot || (this._plasmaHot = []); if (!hot.includes(u)) hot.push(u);
  };

  /* What is out, and does its field still hold it; whose gun is hot, and is it blowing. */
  function bolts(sim     )       {
    const A = root.CinderAir, E = root.CinderEngine; let out = 0;
    for (const p of sim.projectiles) {
      if (!p.ring || p.life <= 0) continue;
      const v2 = p.vx * p.vx + p.vy * p.vy + p.vz * p.vz, a = A && A.airOf ? A.airOf(sim, p.z) : null;
      if (M.p0 * p.energy / p.ring > (a ? a.p : 101325) + .5 * (a ? a.rho : 1.225) * v2) { out++; continue; }
      if (E && E.emit) E.emit(sim, 'plasmaend', { x: p.x, y: p.y, z: p.z, vx: p.vx, vy: p.vy, vz: p.vz, e: p.energy, gas: p.gas });
      p.life = 0; M.stats.ended++;
    }
    sim._plasmaOut = out;
  }
  function heat(sim     , dt        )       {
    const hot = sim._plasmaHot, V = M.vent, air = sim.airTempC ? sim.airTempC() : 15; let k = 0;
    for (const u of hot) {
      const w = W[u.weaponId];
      if (!w || !w.ring || !u.alive || !sim.barrelTemp) { if (u.plasmaVent) u.plasmaVent = 0; continue; }
      const T = sim.barrelTemp(u);
      let left = (u.plasmaVent || 0) - sim.time;
      /* a new cell on its way in blows it out as well */
      if (left <= 0 && (T >= V.at || T > V.to && sim.time < (u.reloadUntil || 0))) {
        left = V.tau * DM.ln((T - air) / (V.to - air)); u.plasmaVent = sim.time + left; M.stats.vents++;
        if (sim.onSound) sim.sound('vent', u);
      }
      if (left > 0) {
        u.barrelC = air + (T - air) * DM.exp(-dt / V.tau); u.barrelAt = sim.time;
        if (!(u.cooldown > left)) u.cooldown = left;
      } else if (u.plasmaVent) u.plasmaVent = 0;
      if (left > 0 || T > air + 40) hot[k++] = u;
    }
    hot.length = k;
  }
  /* a strike is heard as what it struck (the battle's own 'impact'), and as the crack of what it boiled off: as loud as the root of the
     share of a whole bolt it still had */
  const sound = P.sound;
  P.sound = function (           type        , p     )       {
    sound.call(this, type, p);
    if (type === 'impact' && p && p.plasma && M.on === true && this.onSound) sound.call(this, 'boil', { x: p.x, y: p.y, volume: DM.sqrt(Math.min(2.5, (p.energy || 0) / 3600)) });
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'plasma-gun', reads: ['projectiles', 'units', 'air'], writes: ['projectiles', 'units'],
    when: (sim     ) => M.on === true && !!(sim._plasmaOut || sim._plasmaHot && sim._plasmaHot.length),
    run: (sim     , dt        ) => { if (sim._plasmaOut) bolts(sim); if (sim._plasmaHot && sim._plasmaHot.length) heat(sim, dt); },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
