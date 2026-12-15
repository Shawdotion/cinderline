/* GENERATED from src/kick.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* kick.ts (Kick and port 7.125): a round's recoil, from the gun's own figures, and the man who takes it.

   WHAT WAS THERE. A shot was drawn from a table of three hand-set numbers a kind of gun (gl-world.js RECOIL: how hard the
   butt comes back, how fast the muzzle climbs, how hard the man is pushed), and first person had its own copy of the
   table (pov-control.js). A rifle was a rifle: an AK-74, whose brake throws most of its gas to the sides, kicked as an
   AK-103 nearly did; an M240B, three and a half times an M4's weight, kicked harder than one. The drawn M4 climbed about
   3.5 degrees a round and came back a third of a metre-second harder than filmed rifles do; first person's climbed a
   quarter of a degree. Nothing in either looked at the round.

   WHAT IT IS NOW. Each gun's push is worked out from the battle's own tables, the way pistols.js already works out a
   pistol's:

     J = m_b v + g m_c u_gas            the round's impulse, N s: the bullet's momentum (weaponProfiles mass and
                                        speed) and the powder's (the rounds table's charge, leaving the muzzle at u_gas),
                                        g the share of the gas's push a device on the muzzle leaves (a brake turns most of
                                        it aside, a suppressor slows it)
     V = J / M,  E = J^2 / (2 M)        free recoil: the gun alone (M its carried weight, hands.js S.gunKg)

   A man is not a free gun. In the first instant the gun pushes back the gun and as much of him as is set behind it (m_h:
   his arms and shoulder standing, more of him kneeling and lying, the ground through a bipod), so the butt comes back at

     v_k = J / (M + m_h)

   into the flesh of his shoulder, which stops it and sends it back (a stiff spring, quick: the 'fast' figures). A share
   of that goes on into his body, which gives way and comes back slowly (the 'slow' figures): one round barely moves
   him, but a burst's rounds come faster than he comes back, so a burst walks the gun back into him.

   The muzzle climbs because the bore is above the butt's middle (the lever h: the comb of a straight-line stock, 5 cm,
   as ragdoll.js holds it): the push along the bore turns the gun about his shoulder at

     w0 = J h r_dev / (M r^2 + I_arms)

   (r the gun's centre of mass in front of his shoulder, r_dev what a device on the muzzle leaves of the climb), and his
   hands bring it back down on a spring as quick and as well damped as his handling makes it: a practised man's settles
   at once, a novice's overshoots and wobbles. The battle's own figure for how a man's body holds a burst down (physique.js
   S.bodyRecoilK: a heavier, stronger man less) scales the climb, as it scales the battle's burst climb.

   MEASURED AGAINST. A PKM fired on its bipod from a bench, filmed at 2000 frames a second (Forgotten Weapons,
   cinder-vids S3), tracked frame by frame: about 1 cm back a round (the fast spring's peak, at 7.5 kg and the bipod's
   hold, is 1.0 cm), the gun walking back 3.5 to 4.5 cm over the burst and staying there (the slow spring's plateau at
   570 rounds a minute is 3.7 cm), and no climb to be seen (under 0.1 degree: a bipod takes the turn). The M4's free
   recoil comes out at 5.0 J, the published figure for the carbine.

   Drawing only: nothing here is read by a battle step (the battle's own climb is fire-modes.js's; quick-plan throws are
   fire-pace.ts's). S.kickModel.on false: the old tables. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation;
  const KICK      = S.kickModel || (S.kickModel = {
    on: true,
    gas: 1430,        // m/s: the powder's gas leaving the muzzle (EST: the rule of thumb for rifles, about 4700 ft/s)
    /* a device on the muzzle: [the share of the gas's push it leaves, the share of the climb it leaves] (EST: a brake
       turns most of the gas aside, a compensator mainly up, a suppressor slows it, a booster drives the bolt with it) */
    device: {
      none: [1, 1], flash: [1, 1], brake: [.4, .8], compensator: [.85, .55], suppressor: [.7, 1], booster: [1.15, 1],
    },
    lever: .05,       // m: the bore over the middle of the butt (Raise 7.79: the comb of a straight-line stock)
    reach: { rifle: .3, smg: .25, mg: .42 },   // m: the gun's centre of mass in front of his shoulder (EST)
    armsI: .15,       // kg m^2: his arms' share of what resists the climb (EST: two arms of 4 kg at 0.2 to 0.3 m)
    /* kg of him the gun pushes in the first instant: his arms and shoulder standing, more of him knelt or lying behind it,
       the ground through a bipod (EST; the bipod's from the PKM film), and a little more braced on something */
    hold: { stand: 3.5, crouch: 4.5, prone: 7, bipod: 10, braced: 1.5 },
    fast: [30, .75],  // the shoulder: rad/s and damping (EST; the PKM film's 1 cm a round)
    /* his body giving way and coming back: rad/s, damping, and the share of the butt's speed it takes (EST; prone's from
       the PKM film's walk of 4 cm over a burst; standing he rocks, knelt less) */
    slow: { stand: [6, 1, .12], crouch: [7, 1, .1], prone: [3, 1, .05] },
    /* the climb brought back by an average hand: rad/s and damping (EST; first person's own spring had 14-22 and 0.7) */
    rise: [13, .7],
    novice: .45,      // damping of the climb's spring for a man with no handling at all, rising to rise[1] + .2 at full
    bipodRise: .04,   // the share of the climb a bipod leaves (the PKM film: under 0.1 degree over its burst)
    proneRise: .55,   // lying on his elbows without one (EST)
    stats: { guns: 0 },
  });
  const STD_KG = 80;  // physique.js's standard man

  /* (One gun 7.375) A pistol's hold. Until now a pistol kept two tables: watched from outside every pistol climbed about
     12 degrees a round, a .22 as a .357; in its firer's own view it climbed under one, and came back under a millimetre.
     It is worked out as a rifle's is, from its own figures (pistols.ts: the round's impulse, the loaded gun's weight, the
     bore's height over the hand, the grip's size), held in two hands at the end of his arms instead of in a shoulder:
       wrist   m: the axis his wrists turn on, under the web of his hand, so the bore's lever is its height over the
               hand and this (EST)
       reach   m: the loaded gun's centre of mass in front of that axis (EST)
       armsI   kg m^2: what turns with the gun, his hands and forearms about the elbows (EST: two forearms of 1.2 kg and
               26 cm, m l^2 / 3, and what the hands add); a grip too small for the whole hand passes less of it
       hold    kg of him behind it in the first instant: two hands and forearms (EST)
       fast    his arms as a spring, softer than a shoulder: rad/s and damping (EST)
       share   how much less of its push reaches his body than a butt in the shoulder passes on
     The hands' own spring (rise, by his handling) is the same one that brings a rifle's muzzle down.
     What it gives, each round's climb at its peak: a 9 mm Glock 17 (3.09 N s, its bore 68 mm over the wrists' axis,
     0.090 kg m^2 turning) starts up at 2.33 rad/s and reaches 2.4 degrees in an expert's hands, 4.8 in average ones and
     13 in a novice's; in average hands a .22 Mk IV 1.3, a .45 M1911A1 5.7, a .357 686 7.6. */
  const pistolModel = ()      => KICK.pistol || (KICK.pistol = { wrist: .045, reach: .105, armsI: .08, hold: 2.4, fast: [24, .65], share: .35 });
  /* The two pistols from before the catalogue are guns of it (pov-weapons.ts PALIAS). */
  const PISTOL_ALIAS                         = { m9: 'beretta92', glock17: 'g17' };

  /* A gun's own figures, made once a weapon: null where there is no recoil to work out (a launcher and a mounted gun
     keep their tables). */
  const CACHE                   = new Map();
  function gun(weaponId               , weapon         )      {
    if (!weaponId) return null;
    if (CACHE.has(weaponId)) return CACHE.get(weaponId);
    let out      = null;
    const W = S.weaponProfiles && S.weaponProfiles[weaponId];
    const R = root.CinderRounds && root.CinderRounds.of ? root.CinderRounds.of(weaponId) : null;
    const RD = root.CinderRagdoll;
    const g = RD && RD.gunOf ? RD.gunOf(weapon, weaponId) : null;
    const cls = g && g.cls;
    if (W && R && !W.pistol && !R.pistol && (cls === 'rifle' || cls === 'mg' || cls === 'smg') && R.charge > 0 && W.mass > 0 && W.speed > 0) {
      const M = S.gunKg ? S.gunKg(weaponId, weapon) : 3.6;
      const dev = KICK.device[R.device] || KICK.device.none;
      const J = W.mass * W.speed + dev[0] * (R.charge / 1000) * KICK.gas;
      const r = KICK.reach[cls] || KICK.reach.rifle;
      const I = M * r * r + KICK.armsI;
      out = {
        id: weaponId, cls, M, J, V: J / M, E: J * J / (2 * M), device: R.device || 'none',
        w0: J * KICK.lever * dev[1] / I, I, bipod: !!(g && g.bipod),
      };
      KICK.stats.guns++;
    } else {
      const pid = PISTOL_ALIAS[weaponId] || weaponId, WP = S.weaponProfiles && S.weaponProfiles[pid], P = WP && WP.pistol;
      const G0 = S.pistolCatalogue && S.pistolCatalogue[pid];
      if (P && G0 && P.impulse > 0 && P.loaded > 0) {
        const PK = pistolModel(), M = P.loaded, J = P.impulse, h = (G0.bore || 25) / 1000 + PK.wrist;
        const I = M * PK.reach * PK.reach + PK.armsI * Math.min(1, (G0.grip || 3) / 3);
        out = { id: weaponId, cls: 'pistol', pistol: true, M, J, V: J / M, E: J * J / (2 * M), device: 'none', w0: J * h / I, I, bipod: false };
        KICK.stats.guns++;
      }
    }
    CACHE.set(weaponId, out);
    return out;
  }

  /* How he holds it now: the mass behind it, and his three springs. `sim` the battle (for his body and his hands),
     `posture` 'stand' | 'crouch' | 'prone', `bipod` the gun on its legs. */
  function hold(sim     , u     , posture        , bipod         , out      , pistol          )      {
    const o = out || {};
    const H = KICK.hold;
    const p = posture === 'prone' ? 'prone' : posture === 'crouch' ? 'crouch' : 'stand';
    const b = sim && sim.bodyOf ? sim.bodyOf(u) : null;
    const mk = b && b.mass > 0 ? b.mass / STD_KG : 1;
    o.m = (p === 'prone' && bipod ? H.bipod : H[p]) * mk + (u && u.braced ? H.braced : 0);
    o.fw = KICK.fast[0]; o.fz = KICK.fast[1];
    const sl = KICK.slow[p];
    o.sw = sl[0]; o.sz = sl[1]; o.share = sl[2];
    /* a pistol is held out in his two hands, not set in a shoulder */
    if (pistol) { const PK = pistolModel(); o.m = PK.hold * mk; o.fw = PK.fast[0]; o.fz = PK.fast[1]; o.share = sl[2] * PK.share; }
    /* his hands: the time factor his reloads and his aim clock are held by (experience.js, 0.6 quick to 2.2 slow) makes
       the spring quicker or slower; his handling skill how well damped it is; tired arms are slower, fear shakier */
    const hf = sim && sim.handlingFactor ? sim.handlingFactor(u) : 1;
    const sk = sim && sim.skill ? sim.skill(u, 'handling') : .5;
    const tired = Math.min(1, Math.max(0, (u && u.fatigue) || 0)), fear = Math.min(1, Math.max(0, (u && u.suppression) || 0));
    o.rw = KICK.rise[0] / Math.max(.6, hf) * (1 - .3 * tired);
    o.rz = (KICK.novice + (KICK.rise[1] + .2 - KICK.novice) * sk) * (1 - .3 * fear);
    o.rk = (p === 'prone' ? (bipod ? KICK.bipodRise : KICK.proneRise) : 1) * (sim && sim.bodyRecoilK ? sim.bodyRecoilK(u) : 1);
    return o;
  }

  /* One round: what it adds to each spring's speed (the butt back, m/s; the muzzle's climb, rad/s; his body back, m/s),
     with the springs to carry them. Null for a gun this does not work out. `bipod` where the caller knows whether the
     gun is on its legs (first person's); else a gun with a bipod is on it lying down. */
  function shot(sim     , u     , posture        , out      , bipod          )      {
    if (KICK.on !== true || !u) return null;
    const G = gun(u.weaponId, u.weapon);
    if (!G) return null;
    const bip = bipod != null ? !!bipod : posture === 'prone' && G.bipod;
    const h = hold(sim, u, posture, bip, out, !!G.pistol);
    const vk = G.J / (G.M + h.m);
    h.kick = vk; h.rise = G.w0 * h.rk; h.shove = vk * h.share;
    h.gun = G;
    return h;
  }

  root.CinderKick = { gun, hold, shot, model: KICK };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.CinderKick;
})(typeof globalThis !== 'undefined' ? globalThis : this);
