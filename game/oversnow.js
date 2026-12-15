/* GENERATED from src/oversnow.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Over the snow 7.281 — snowshoes and skis: a man crosses snow by what his unit was given for it and what he can do on it.

   On the alpine pass (seed 61941968, rain at 10 °C on 23 cm of snow, drifts to more than a metre) the soldiers could
   barely move up the mountain. Measured over three minutes, the two sides covered 51 and 36 m of ground. Every man
   was in his boots, and a booted man carrying 24 kg goes 28 cm into that snow at each step (trail.ts: Bekker's plate in
   Harrison's snow), which Richmond's law prices at a terrain factor of 15: a quarter of his pace on the level, far less up
   the slope. No army that fights in mountains sends its men into deep snow in their boots. Here each army brings what it
   has.

     THE KIT       snowshoes (a plate 0.21 by 0.65 m, 2.3 kg a pair: EST, a military shoe of 9 by 30 inches with its
                   nose and tail tapered) and skis (2.0 m military skis with their bindings, climbing skins and poles,
                   5.6 kg; bearing 0.065 by 1.75 m in soft snow: EST). Each is a record of what it is (S.snowKitModel.kinds),
                   strapped to his pack or worn, and weighs in his load as the rest of his outfit does (outfit.ts), on his
                   feet or on his pack.
     WHO HAS IT    a unit's kit is the unit's: each squad of an army is issued skis, snowshoes or nothing by its army's
                   own shares (EST, from what each army is: the Fifth is the Four Valleys' mountain army and goes on skis;
                   the Compact's rich volunteers have one or the other; the Whistle has what its towns had), where the
                   battle's ground carries enough snow to want them (8 cm over the map).
     WHAT HE CAN DO  skiing is a craft (experience.ts): drawn by his army's people, how many grew up on skis and what the
                   army teaches (S.craftsOfArmy), not round his soldiering, and grown by practice, a turn of it for each
                   200 m skied. Snowshoes ask little of a man: "by far the easier method for American soldiers to learn"
                   than skis (U.S. Army Research Laboratory's trials of four snowshoes with Marines, 1996).
     IN THE SNOW   each is a plate in the battle's one snow law (trail.ts, chassis-ground.ts), so a snowshoe goes 12 cm
                   into the snow a boot goes 28 cm into, and its step's terrain factor is Richmond's for that depth (3.4
                   against 15). A kilogram on the feet costs as about five on the back (S.footKg: Soule and Goldman 1969
                   found a load on the feet four to six times as dear as on the trunk), so a pair of snowshoes is paid
                   for in every step. Skis are not walked on: the ski law (effort.ts) prices what he pushes against (the
                   ski's glide, the climb, his two tracks pressed by the same Bekker law a tank's track ploughs by) and
                   the stride itself, and his skiing is his technique in it.
     UP AND DOWN   climbing skins hold to a grade by his skill (20 degrees for a novice, 29 for an expert: EST), and no
                   steeper; waxed, 7 to 11 degrees. Going down he goes no faster than he can control: an expert holds
                   5.6 m/s on the level, less the steeper it is, down to a standstill at the steepest he can ski straight
                   down (15 degrees for a novice, 40 for an expert: EST). Where his way goes up steeper than his skins
                   hold, or down steeper than he can ski, he lays a SKIN TRACK: across the slope at nine tenths of the
                   grade he holds, the way nearer his point first, and back the other way by a kick turn when the track
                   has taken him 8 m off the line of his way (EST), so that it zigzags up (or down) about that line. Where
                   he cannot (no way across goes toward his point) he side-steps: his skis across the slope, his body
                   along it over them, a step at a time, at a quarter of a metre a second at the most; and standing on
                   skis where they would slide, he stands across the slope too. Ground whose fall line is steeper than he
                   can work on skis at all (22 degrees for a novice, 40 for an expert: EST) he crosses on foot, his skis
                   on his pack.
     HIS WAY       the route search prices his steps by the way he goes over them: on skis, the ski law's time for each
                   step's own grade (battlefield.ts asks S.slopeTimeOf), a step steeper than his skins hold or than he can
                   ski down priced as his skin track over it (or, steeper than he works on skis, as side-stepping it).
                   Each cell's snow by his own plate (trail.ts). A section's way is priced for its least able skier, or
                   its most laden snowshoer, once they all have their kit on (ai-section.ts).
     ON AND OFF    he reckons his way (his section's route on from him while it moves, to 300 m) by what would be on his
                   feet: walking, Tobler's slope and Richmond's snow for his print; on skis, the ski law, his skin track
                   up what his skins will not climb straight (and down what he cannot ski straight) with its kick turns,
                   as he will lay it, and ground he cannot work on skis at all walked, his skis off and on again for it. He
                   puts them on where they save him more than putting them on takes and nobody has been shooting at him
                   or he at them; he takes them off where they cost him more than taking them off does, or (on skis) the
                   ground just ahead is steeper than he can work on them or bare. Each is an act of his hands (hands.ts): the rifle
                   slung, the pack's straps, down to the snow, the bindings, up again; half a minute for a drilled man,
                   nearer a minute for a novice on skis. Skins go on at the foot of a climb his skis will not grip (a
                   minute and more: the skis off, the skins on, the skis on again) and come off for a long descent. A
                   skier's rifle rides on his back while his hands have his poles; he takes it up when he has something
                   to shoot (hands.ts), and skis slower with his poles hanging from his wrists. On skins he turns each
                   corner of his track, and each sharp corner of his way, by a kick turn: a few seconds stood on his
                   poles.

   S.snowKitModel.on false: no kit is issued, and the battle is as it was. Every figure marked EST is estimated.

   THE CONTRACT
     S.snowKitModel                     the figures and the switch
     u.snowKit                          {kind: 'ski' | 'shoe', worn, skins, at (s: when his last change ended)}, or null
                                        (his unit has none); undefined until the battle has issued it
     S.snowGait(u)                      'ski' | 'shoe' | null: what is on his feet
     S.skiSide(u)                       true while his skis are across the slope: side-stepping, or standing where
                                        they would slide (his trunk along the slope, senses.ts bodyWant; the drawing)
     S.footKg(u)                        kg that his feet's load adds to his load's moving terms (effort.ts, trail.ts)
     S.craftsOfArmy(F, p)               his skiing as his army's people have it (factions.ts, when he is made)
     S.skiState(sim, u)                 his skiing now: {mu, tech, rifle, hold, sidestep, skill} (a record kept and
                                        written over: read it at once)
     S.skiControl(sim, u, G)            the fastest he holds on skis at a grade of G % (m/s)
     S.slopeTimeOf(sim, u)              the price of a slope in his route search, by his gait (battlefield.ts)
     S.skiWay(sim, u, plate)            the price of a cell's snow on skis (trail.ts) */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, S = SIM && SIM.Simulation;
  if (!S) return;
  const P = S.prototype;
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const wrapA = (a        )         => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
  const SK      = S.snowKitModel = {
    on: true,
    /* what each is. b, l: the plate it bears on in soft snow (m); kg a pair; deep: the snow (m) it is worth stopping for;
       on, off: the times of its acts for a drilled man with his gloves on (s, EST) */
    kinds: {
      shoe: { kind: 'shoe', name: 'snowshoes', b: 0.21, l: 0.65, kg: 2.3, deep: 0.12,
        on: { unstrap: 6, bind: 22, poles: 0 }, off: { free: 9, strap: 8 } },
      ski: { kind: 'ski', name: 'skis', b: 0.065, l: 1.75, kg: 5.6, deep: 0.1,
        on: { unstrap: 10, bind: 14, poles: 3 }, off: { free: 5, strap: 12 }, skins: { on: 75, off: 40 } }
    },
    foot: 5,          // a kilogram on his feet costs as this many on his back (Soule and Goldman 1969: four to six)
    snowFrom: 0.08,   // m of snow, the mean over the battle's ground, for an army to bring its kit for it (EST)
    /* the share of an army's squads issued each (EST) */
    issue: { legion: { ski: 0.8, shoe: 0.2 }, federation: { ski: 0.5, shoe: 0.3 }, coalition: { ski: 0.4, shoe: 0.5 },
      meridian: { ski: 0.2, shoe: 0.6 }, baseline: { ski: 0.25, shoe: 0.35 }, militia: { ski: 0.1, shoe: 0.2 } },
    /* an army's men on skis, on the mean (EST: how many grew up on them, and what the army teaches) */
    skill: { legion: 0.72, federation: 0.5, coalition: 0.42, meridian: 0.4, baseline: 0.3, militia: 0.28 },
    spread: 0.4,      // his own about his army's (EST: the man who grew up on skis, and the one who never stood on them)
    hold: { skin: [0.36, 0.55], wax: [0.12, 0.2] },   // tan: the steepest his skins (or his wax) hold, novice to expert (EST)
    down: { v: 6, s: [0.27, 0.84] },                   // m/s, the fastest an expert holds; tan, the steepest he skis down (EST)
    fall: [0.4, 0.84],  // tan of the ground's fall line: the steepest he works on skis at all (EST: a novice 22 degrees,
                        // an expert 40; steeper, he crosses it on foot)
    sidestep: 0.25,   // m/s: the fastest he side-steps over the ground, on the level (EST)
    step: 0.5,        // side-stepping lifts him at this share of a walker's efficiency in a climb (EST)
    look: 40,         // m of his way ahead he reads for his skins
    run: 25,          // m: he does not stop for less of a way than this
    margin: 5,        // s: his kit must save him at least this much over his boots for him to stop for it (EST)
    rest: 300,        // m of his way he reckons over (EST: past that his way will have changed)
    calm: 10,         // s since he fired or was fired at before he stops for his kit (EST)
    settle: 15,       // s after a change before another (EST: he does not take them off and on again for a few metres)
    bare: 0.05,       // m: thinner snow than this is bare ground to a ski
    kick: { T: 3.5, near: 1.2, cos: 0.26 },   // s, a drilled kick turn; m from the corner; a corner sharper than 75 degrees
    track: { w: 8, grade: 0.9, ahead: 10, near: 2, look: 30 },   // his skin track: m either side of his way (EST); its grade, a share
                      // of what he holds (EST); m along it he steers for; m from his point, where he goes straight to it;
                      // m along his way his climb's point is looked for (EST: a few of his corridors)
    across: { step: 0.3, stand: 0.8 },        // rad his trunk turns off the slope's line toward his way side-stepping, and
                                              // toward what he would face standing across it (EST: the rest is his neck)
    skinClimb: 4,     // m of rise steeper than his wax holds for him to put his skins on (less, he herringbones it: EST)
    practice: 200,    // m skied for one 'doing it once' of skiing (experience.ts)
    stats: { issued: 0, ski: 0, shoe: 0, on: 0, off: 0, skins: 0, kicks: 0, slings: 0, corners: 0 }
  };
  /* this edition's switch (harness/proof.cjs SWITCHES_OFF) */
  { const L = S.trailSwitches || (S.trailSwitches = []); if (!L.includes('snowKitModel')) L.push('snowKitModel'); }
  const hash = (s        )         => { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; };
  const rngOf = (seed        ) => { let s = (seed >>> 0) || 1; return ()         => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

  /* ---- what is on his feet ------------------------------------------------------------------------------------------ */
  S.snowGait = (u     )                => { const k = u && u.snowKit; return SK.on === true && k && k.worn ? k.kind : null; };
  /* ...and on skis, whether they are across the slope: side-stepping (trail.ts, as he moves), or standing where they would
     slide (decide, each half second) */
  S.skiSide = (u     )          => S.snowGait(u) === 'ski' && u._skiSide === true;
  /* Snowshoes are lifted with every step: their weight is paid as SK.foot times as much on his back, over the weight his
     boots are (Pandolf's men walked in boots). Skis are slid, not lifted: their weight is in his load and the ski law. */
  S.footKg = (u     )         => { const k = u && u.snowKit; return SK.on === true && k && k.worn && k.kind === 'shoe' ? (SK.foot - 1) * SK.kinds.shoe.kg : 0; };

  /* ---- what he can do on skis ------------------------------------------------------------------------------------- */
  S.craftsOfArmy = function (F     , p     )       {
    if (!p || !p.skills || !F) return;
    const m = SK.skill[F.key];
    if (m == null) return;
    const r = rngOf(hash('ski:' + F.key + ':' + p.id));
    /* his army's mean, his own upbringing about it, and a little of how well he was trained at all (EST) */
    p.skills.skiing = clamp(m + (r() - 0.5) * SK.spread + ((p.training || 0.5) - 0.5) * 0.2, 0.05, 0.95);
  };
  function skillOf(sim     , u     )         {
    const p = u.person || (sim.ensurePerson ? sim.ensurePerson(u) : null), v = p && p.skills ? p.skills.skiing : undefined;
    return v > 0 ? v : 0.15;
  }
  const SKI_MU = { cold: 0.045, dry: 0.035, wet: 0.07, skin: 0.13 };
  /* the ski's glide on the day's snow (effort.ts EM.ski.mu): wet at the thaw or in rain, slower again on very cold snow */
  function muOf(sim     , skins         )         {
    const M = S.effortModel && S.effortModel.ski ? S.effortModel.ski.mu : SKI_MU;
    if (skins) return M.skin;
    const g = sim.groundState ? sim.groundState() : null, t = g && g.tempC === g.tempC ? g.tempC : -5;
    if (g && g.rain || t >= 0) return M.wet;
    return t < -10 ? M.cold : t < -2 ? M.dry : M.dry + (M.wet - M.dry) * (t + 2) / 2;
  }
  const lerp = (a          , s        )         => a[0] + (a[1] - a[0]) * s;
  /* the fastest he holds at a grade G % for his skill s: on the level and up, the most he will let his skis run; going down,
     less the steeper it is, to nothing at the steepest he can ski down at all (a side-step past it) */
  function control(s        , G        )         {
    const top = SK.down.v * (0.3 + 0.7 * s);
    if (!(G < 0)) return top;
    const q = (-G / 100) / lerp(SK.down.s, s);
    return q >= 1 ? SK.sidestep : Math.max(SK.sidestep, top * (1 - q * q));
  }
  const ST = { mu: 0.05, tech: 1, rifle: false, hold: 0.4, down: 0.5, sidestep: 0.25, skill: 0.5 };
  S.skiState = function (sim     , u     ) {
    const k = u.snowKit, s = skillOf(sim, u), skins = !!(k && k.skins), H = u._handsHeld;
    ST.skill = s;
    ST.tech = 1 + (1 - s) * (1 - s);
    ST.mu = muOf(sim, skins);
    ST.rifle = !H || H.long === 'hand';
    ST.hold = lerp(skins ? SK.hold.skin : SK.hold.wax, s);
    ST.down = lerp(SK.down.s, s);
    ST.sidestep = SK.sidestep;
    return ST;
  };
  S.skiControl = (sim     , u     , G        )         => control(skillOf(sim, u), G);

  /* ---- his way on skis -------------------------------------------------------------------------------------------- */
  /* The effort he goes at: what his walk (1.7 m/s) costs him on firm level ground (Pandolf), under his own load */
  function figures(sim     , u     ) {
    const EM = S.effortModel, W = EM ? EM.std : 80, L = sim.locoLoad ? Math.max(0, sim.locoLoad(u) || 0) : 24, V0 = 1.7;
    const stand = 1.5 * W + 2 * (W + L) * (L / W) * (L / W);
    return { W, L, stand, P0: stand + (W + L) * 1.5 * V0 * V0 };
  }
  /* SIDE-STEPPING: his skis across the slope, a step up (or down) at a time, on his edges. He lifts himself by the effort
     of his walk at SK.step of a walker's efficiency in a climb (EST: the step is short, sideways and braced), presses a
     platform for his skis into the snow at each step (his tracks' R over the way), and is the slower the less he can ski;
     down, he side-slips at half the cost (EST). Seconds for a piece d long rising dh, never quicker than SK.sidestep */
  function sideT(F     , tech        , dh        , d        , R        )         {
    const EM = S.effortModel, e = EM && EM.ski ? EM.ski.eff : 9.81 / 35;
    const J = (F.W + F.L) * 9.81 * (dh > 0 ? dh : -0.5 * dh) + R * d;
    return Math.max(d / SK.sidestep, tech * J / (e * SK.step * Math.max(50, F.P0 - F.stand)));
  }
  /* HIS SKIN TRACK over a rise (or fall) of dh, on ground whose fall line is f: seconds. It runs at SK.track.grade of the
     grade gh he holds that way (his skins up, his control down), so it is dh / gt long, at the ski law's speed on that
     grade; across the fall line at the angle whose cosine is gt / f, it takes him SK.track.w either side of his way, a
     kick turn each 2w across: L sin(phi) / 2w of them */
  function trackT(F     , s        , tech        , gh        , up         , holdW        , muW        , muS        ,
    f        , dh        , R        , kick        )         {
    const gt = SK.track.grade * gh, L = dh / gt, c = Math.min(1, gt / Math.max(f, gt)), G = up ? 100 * gt : -100 * gt;
    let V = S.skiSpeed(F.W, F.L, F.P0, G, up && gt > holdW ? muS : muW, R, tech, false);
    const Vc = control(s, G);
    if (V > Vc) V = Vc;
    return L / Math.max(V, 0.05) + kick * L * Math.sqrt(1 - c * c) / (2 * SK.track.w);
  }
  /* ...as a pace over the ground (m/s) at a grade g (rise over run) with his tracks' R (trail.ts, his steps on skis) */
  S.skiSideSpeed = function (sim     , u     , g        , R        )         {
    const s = skillOf(sim, u);
    return 1 / sideT(figures(sim, u), 1 + (1 - s) * (1 - s), g, 1, R || 0);
  };
  /* A route's step of length d rising dh, in metres more than the same step on a packed level track at his own pace: by
     the ski law at the step's own grade, on skins where his wax would not hold it, held to what he controls going down.
     Never below nought (the search's sums only grow), and a step steeper than he can ski is side-stepped */
  S.slopeTimeOf = function (sim     , u     ) {
    u = u && u.as || u;   // a section's way is priced for its man (ai-section.ts sectionRoute)
    if (!u || S.snowGait(u) !== 'ski' || !S.skiSpeed) return S.slopeTime;
    const kept = u._skiSlope;
    if (kept && kept.t === sim.time && kept.sim === sim) return kept.fn;
    const F = figures(sim, u), s = skillOf(sim, u), tech = 1 + (1 - s) * (1 - s), muW = muOf(sim, false), muS = muOf(sim, true);
    const holdS = lerp(SK.hold.skin, s), holdW = lerp(SK.hold.wax, s), smax = lerp(SK.down.s, s), lim = lerp(SK.fall, s);
    const Vp = Math.min(control(s, 0), S.skiSpeed(F.W, F.L, F.P0, 0, muW, 0, tech, false)), kick = SK.kick.T * slow(sim, u, 'ski');
    const fn = function (dh        , d        )         {
      const G = 100 * dh / d;
      if (G > 100 * holdS || -G > 100 * smax) {
        /* steeper than he works on skis, side-stepped; else his skin track over it (trackOf), the step's own grade taken
           for the fall line (the steepest it can be) */
        const g = Math.abs(dh / d);
        if (g > lim) return Math.max(0, Vp * sideT(F, tech, dh, d, 0) - d);
        const t = trackT(F, s, tech, G > 0 ? holdS : smax, G > 0, holdW, muW, muS, g, Math.abs(dh), 0, kick);
        return Math.max(0, Vp * t - d);
      }
      let V = S.skiSpeed(F.W, F.L, F.P0, G, G > 100 * holdW ? muS : muW, 0, tech, false);
      const Vc = control(s, G);
      if (V > Vc) V = Vc;
      return V >= Vp ? 0 : Math.max(0, Vp * Math.max(d / Math.max(V, 1e-3), 0) - d);
    };
    u._skiSlope = { t: sim.time, sim, fn };
    return fn;
  };
  /* ...and a cell's snow: the time his tracks' pressing costs him over a packed track, on the level */
  S.skiWay = function (sim     , u     , pl     ) {
    const F = figures(sim, u), s = skillOf(sim, u), tech = 1 + (1 - s) * (1 - s), mu = muOf(sim, false), top = control(s, 0);
    const Vp = Math.min(top, S.skiSpeed(F.W, F.L, F.P0, 0, mu, 0, tech, false));
    return {
      plate: pl, foot: 1,
      ski(R        )         { const V = Math.min(top, S.skiSpeed(F.W, F.L, F.P0, 0, mu, R, tech, false)); return V >= Vp ? 0 : Vp / Math.max(V, 0.02) - 1; }
    };
  };

  /* The man a section's way is priced for (ai-section.ts sectionRoute): while any of its men is in his boots, nobody (a
     walker's way); all on snowshoes, the most heavily laden; all on skis, the least able skier, whose skins hold least
     and who can ski down least steep (a patrol's track is set for its weakest skier) */
  S.sectionWalker = function (sim     , key     )      {
    const men = sim.sectionMembers ? sim.sectionMembers(key) : null;
    if (!men || !men.length || SK.on !== true) return null;
    let best      = null, bv = Infinity;
    for (const u of men) {
      const k = u.snowKit;
      if (!k || !k.worn || u.vehicle) return null;
      const v = k.kind === 'ski' ? skillOf(sim, u) : -(u._lcap && u._lcap.mass || 0);
      if (v < bv) { bv = v; best = u; }
    }
    return best;
  };

  /* ---- the issue: a unit's kit is the unit's ----------------------------------------------------------------------- */
  const MEAN = new WeakMap                                         ();
  /* the snow over the battle's ground (m): its mean on a 12 by 12 lattice */
  function snowOver(sim     )         {
    if (!sim.snow || !S.snowFieldAt || !sim.map) return 0;
    const k = MEAN.get(sim);
    if (k && k.map === sim.map && k.snow === sim.snow) return k.m;
    let t = 0;
    for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) t += Math.max(0, S.snowFieldAt(sim.snow, sim.map.w * (i + 0.5) / 12, sim.map.h * (j + 0.5) / 12) || 0);
    MEAN.set(sim, { map: sim.map, snow: sim.snow, m: t / 144 });
    return t / 144;
  }
  /* a soldier of an army's kit, on his feet (not a vehicle's crewman in his coverall, a prisoner, a townsman) */
  const soldier = (u     )          => !!u && !!u.kitIssued && !u.vehicle && !u.zombie && !u.civilian && !u.civ && !u.police && !u.mech && !u.crewDress && !u.pw && !u.harness && u.team != null;
  function issue(sim     )       {
    const deep = snowOver(sim) >= SK.snowFrom, seed = sim.operationSeed || sim.seed || 1;
    for (const u of sim.units) {
      if (u.snowKit !== undefined || !u.alive || u.vehicle) continue;
      if (!deep || !soldier(u)) { u.snowKit = null; continue; }
      const F = sim.kitFactionOf ? sim.kitFactionOf(u) : null, sh = F && SK.issue[F.key];
      if (!sh) { u.snowKit = null; continue; }
      /* drawn for his squad (every man of it has what it was given), on a run of its own: no other draw moves */
      const r = rngOf(hash(seed + ':snowkit:' + u.team + ':' + (u.squad != null ? u.squad : 'u' + u.id)))();
      const kind = r < (sh.ski || 0) ? 'ski' : r < (sh.ski || 0) + (sh.shoe || 0) ? 'shoe' : null;
      /* (The corner 7.361) ws, wu: the side of the fall line his skis point across it (1 or -1, 0 not known) and whether
         climbing (slopeTrack) */
      u.snowKit = kind ? { kind, worn: false, skins: false, at: -99, kicked: null, dist: 0, px: u.x, py: u.y, ws: 0, wu: false } : null;
      if (kind) { SK.stats.issued++; SK.stats[kind]++; }
    }
  }

  /* ---- his way ahead, as he reads it -------------------------------------------------------------------------------- */
  /* His way in pieces of SEG metres from where it starts, to SK.rest: each piece's rise, the ground's fall line (the tan of
     its steepest slope, from its heights a metre either side) and the snow at its middle. A section's route is read once
     and shared by its men (a route found again is a new one); a man's own path is read from where he stands. */
  const SEG = 4;
                                                                                             
  function fallAt(sim     , x        , y        )         {
    const gx = (sim.heightAt(x + 1, y) - sim.heightAt(x - 1, y)) / 2, gy = (sim.heightAt(x, y + 1) - sim.heightAt(x, y - 1)) / 2;
    return Math.hypot(gx, gy);
  }
  function readWay(sim     , pts       , i        , sx        , sy        )      {
    const W      = { n: 0, x: [], y: [], dh: [], f: [], D: [] };
    let px = sx, py = sy, ph = sim.heightAt(sx, sy), lx = sx, ly = sy, need = SEG;
    while (i < pts.length && W.n * SEG < SK.rest) {
      const q = pts[i], dx = q.x - lx, dy = q.y - ly, L = Math.hypot(dx, dy);
      if (L < need) { need -= L; lx = q.x; ly = q.y; i++; continue; }
      const k = need / L, x = lx + dx * k, y = ly + dy * k, h = sim.heightAt(x, y), mx = (px + x) / 2, my = (py + y) / 2;
      W.x.push(px); W.y.push(py); W.dh.push(h - ph); W.f.push(fallAt(sim, mx, my));
      W.D.push(Math.max(0, S.snowFieldAt(sim.snow, mx, my) || 0)); W.n++;
      px = lx = x; py = ly = y; ph = h; need = SEG;
    }
    return W;
  }
  const READ = new WeakMap            (), HERE = { W: null       , j: 0 };
  /* His way: while his section is on the move, its route on from the piece nearest him to where it was sent
     (ai-section.ts sectionRoute; his own path is only to his place in its wedge, a dozen metres on); else his own path */
  function wayFor(sim     , u     )                     {
    const sec = u.squad != null && sim.sectionAI ? sim.sectionAI[u.squad] : null, R = sec && sec.route;
    if (R && R.length > 1 && sim.time - sec.routeAt < 30) {
      let W = READ.get(R);
      if (!W) { W = readWay(sim, R, 1, R[0].x, R[0].y); READ.set(R, W); }
      let best = -1, bd = 1600;
      for (let j = 0; j < W.n; j++) { const d = (W.x[j] - u.x) * (W.x[j] - u.x) + (W.y[j] - u.y) * (W.y[j] - u.y); if (d < bd) { bd = d; best = j; } }
      if (best >= 0) { HERE.W = W; HERE.j = best; return HERE; }
    }
    const p = u.path;
    if (!p || !p.length) return null;
    HERE.W = readWay(sim, p, 0, u.x, u.y); HERE.j = 0;
    return HERE;
  }
  const calm = (sim     , u     , s        )          => !u.aimTarget && !((u.suppression || 0) > 0.2) && !(u.lastShotAt > sim.time - s) && !(u.shotAtAt > sim.time - s);
  /* how long his hands take over it, by his skill (EST: a novice on skis twice a drilled man, on snowshoes 1.4 times) */
  function slow(sim     , u     , kind        )         {
    return kind === 'ski' ? 1 + (1 - skillOf(sim, u)) : 1 + 0.4 * (1 - (sim.skill ? sim.skill(u, 'fieldcraft') : 0.5));
  }
  function onTime(sim     , u     , kind        , skins         )         {
    const K = SK.kinds[kind];
    return (K.on.unstrap + K.on.bind + K.on.poles + (skins && K.skins ? K.skins.on : 0)) * slow(sim, u, kind) + 3;
  }
  function offTime(sim     , u     , kind        , skins         )         {
    const K = SK.kinds[kind];
    return (K.off.free + K.off.strap + (skins && K.skins ? K.skins.off * 0.5 : 0)) * slow(sim, u, kind) + 3;
  }

  /* ---- what each way costs him, as he reckons it -------------------------------------------------------------------- */
  /* The seconds his way from its piece j0 costs him (to SK.rest), by what would be on his feet. Walking: his pace on the
     level (1.7 m/s) held back by the slope as Tobler has it (battlefield.ts S.slopeWalk) and by the snow as Richmond has
     it for the depth his print goes in (the root of its terrain factor: a pace is an effort); snowshoes print by their
     plate and are paid for on his feet. On skis, each piece by the ski law at the effort of his walk where his skins hold
     its grade up and he can ski it down, and by his skin track over it where not (trackT, as trackOf lays it); ground
     steeper than he works on skis at all (SK.fall), and bare ground, he walks, his skis on his pack.
     His kit can come off and go on again along the way: the reckoning is a plan, piece by piece, of where it is on and
     where off, each change costing him its act (the cheapest plan that starts with it on, `on` true, or off). RK.plan
     says what that plan does first: 'keep' (as he is), 'change' (take it off, or put it on, at once). */
  /* a piece of his way walked, in seconds: his walk on the level (1.7 m/s) held back by the slope as Tobler has it and by the
     snow as Richmond has it for the depth his print goes in (the root of its terrain factor), his feet's weight by foot,
     and (Footing 7.282) no quicker than his footing on sole takes him over it (steep.ts S.footTimeOf) */
  function walkT(sim     , u     , W     , j        , b        , l        , foot        , Wk        , sole        )         {
    const GM = S.chassisGround, TR = S.trailModel, D = W.D[j];
    const e = D > TR.min ? Math.max(1, TR.etaOf(GM.footSink(sim, W.x[j], W.y[j], Wk, b, l, D, 0).dz * 100)) : 1;
    const t = SEG / (1.7 * Math.max(0.02, S.slopeWalk(W.dh[j] / SEG))) * Math.sqrt(e * foot);
    return S.footTimeOf ? Math.max(t, S.footTimeOf(sim, u, W, j, sole)) : t;
  }
  const RK = { t: 0, change: false };
  /* (Slung 7.360) rifle: his rifle in his hands on skis, his poles hanging from his wrists (effort.ts EM.ski.rifle); else
     on his back, as a skier's way is reckoned */
  function reckon(sim     , u     , W     , j0        , kind        , on0         , rifle          )            {
    const GM = S.chassisGround, TR = S.trailModel, c = u._lcap, Wk = (c && c.mass > 0 ? c.mass : 104) * 9.81 / 1000;
    RK.t = 0; RK.change = false;
    if (!GM || !GM.footSink || !TR || !TR.etaOf) return RK;
    const F = figures(sim, u), boot = TR.sole, shoe = SK.kinds.shoe;
    /* (Footing 7.282) and no quicker than his footing takes him over the piece (steep.ts S.footTimeOf): in his boots with
       his crampons if he carries them (their own reckoning puts them on), on his snowshoes as themselves */
    const bootSole = u.climbKit && u.climbKit.crampons ? 'crampon' : 'boot';
    const walk = (j        , b        , l        , foot        , sole         )         => walkT(sim, u, W, j, b, l, foot, Wk, sole || bootSole);
    if (kind === 'boot') {
      for (let j = j0; j < W.n; j++) RK.t += walk(j, boot[0], boot[1], 1);
      return RK;
    }
    const k = u.snowKit, tOn = onTime(sim, u, kind, false), tOff = offTime(sim, u, kind, false);
    const foot = (F.W + F.L + (SK.foot - 1) * shoe.kg) / (F.W + F.L);
    const EK = S.effortModel && S.effortModel.ski;
    const s = skillOf(sim, u), tech = (1 + (1 - s) * (1 - s)) * (rifle && EK ? EK.rifle : 1), muW = muOf(sim, false), muS = muOf(sim, true), K = SK.kinds.ski;
    const holdS = lerp(SK.hold.skin, s), holdW = lerp(SK.hold.wax, s), smax = lerp(SK.down.s, s), lim = lerp(SK.fall, s);
    const kick = SK.kick.T * slow(sim, u, 'ski'), skinsT = k && k.skins ? 0 : K.skins.on * slow(sim, u, 'ski');
    let skinned = false;
    const ski = (j        )         => {
      const D = W.D[j], dh = W.dh[j];
      if (D < SK.bare) return Infinity;
      const R = 2 * GM.footSink(sim, W.x[j], W.y[j], Wk, K.b, K.l, D, 0).rr * Wk * 1000;
      if (W.f[j] > lim) return Infinity;
      const g = dh / SEG;
      let extra = 0;
      if (g > holdW && !skinned) { skinned = true; extra += skinsT; }
      if (g > holdS || -g > smax) return extra + trackT(F, s, tech, g > 0 ? holdS : smax, g > 0, holdW, muW, muS, Math.max(W.f[j], Math.abs(g)), Math.abs(dh), R, kick);
      let V = S.skiSpeed(F.W, F.L, F.P0, 100 * g, g > holdW ? muS : muW, R, tech, false);
      const Vc = control(s, 100 * g);
      if (V > Vc) V = Vc;
      return SEG / Math.max(V, 0.05) + extra;
    };
    /* on, off: the cheapest plan to here with his kit on, and with it off; first: whether each began by changing */
    let on = on0 ? 0 : Infinity, off = on0 ? Infinity : 0, onFirst = false, offFirst = false;
    for (let j = j0; j < W.n; j++) {
      const w = walk(j, boot[0], boot[1], 1), kt = kind === 'shoe' ? walk(j, shoe.b, shoe.l, foot, 'shoe') : ski(j);
      const onStay = on, onBy = off + tOn, offStay = off, offBy = on + tOff;
      const on2 = (onStay <= onBy ? onStay : onBy) + kt, off2 = (offStay <= offBy ? offStay : offBy) + w;
      /* the plan's first move: at the first piece, a change is made at once */
      const of2          = j === j0 ? !on0 && onBy < onStay : onStay <= onBy ? onFirst : offFirst;
      const ff2          = j === j0 ? on0 && offBy < offStay : offStay <= offBy ? offFirst : onFirst;
      on = on2; off = off2; onFirst = of2; offFirst = ff2;
    }
    RK.t = on <= off ? on : off;
    RK.change = on <= off ? onFirst : offFirst;
    return RK;
  }
  function start(sim     , u     , act        , arg     )          {
    const T = sim.handsStart ? sim.handsStart(u, act, arg) : 0;
    if (T > 0 && u.snowKit) u.snowKit.at = sim.time + T;
    return T > 0;
  }

  /* ---- what he decides ---------------------------------------------------------------------------------------------- */
  function decide(sim     , u     )       {
    const k = u.snowKit, t = sim.time;
    if (!u.alive || u.vehicle || u.zombie || u.thrown || u.inBed || u.incapacitated) return;
    if (u.mounted != null && u.mounted !== false) return;
    /* what he skis is practice (experience.ts) */
    if (k.worn && k.kind === 'ski') {
      k.dist += Math.hypot(u.x - k.px, u.y - k.py);
      if (k.dist >= SK.practice && sim.practise) { k.dist -= SK.practice; sim.practise(u, 'skiing', 1); }
    }
    k.px = u.x; k.py = u.y;
    /* standing on skis where they would slide, across the slope (moving, trail.ts says, by the grade of his step) */
    if (k.worn && k.kind === 'ski' && !(u.path && u.path.length)) u._skiSide = fallAt(sim, u.x, u.y) > S.skiState(sim, u).hold;
    if (u.hands || u.carry || u.dragging != null || u.carryingFor != null || (u.downUntil || 0) > t) return;
    const path = u.path;
    if (!path || !path.length) return;
    /* a kick turn at a sharp corner of his skin track (no settling: each corner its own) */
    if (k.worn && k.kind === 'ski' && k.skins && path.length >= 2) {
      const p0 = path[0], p1 = path[1], dx = p0.x - u.x, dy = p0.y - u.y;
      if (k.kicked !== p0 && Math.hypot(dx, dy) < SK.kick.near) {
        const vx = Math.abs(u._vx || 0) + Math.abs(u._vy || 0) > 0.05 ? u._vx : dx, vy = Math.abs(u._vx || 0) + Math.abs(u._vy || 0) > 0.05 ? u._vy : dy;
        const ox = p1.x - p0.x, oy = p1.y - p0.y, vl = Math.hypot(vx, vy), ol = Math.hypot(ox, oy);
        if (vl > 1e-3 && ol > 1e-3 && (vx * ox + vy * oy) / (vl * ol) < SK.kick.cos) {
          k.kicked = p0;
          if (start(sim, u, 'kickTurn', {})) { SK.stats.kicks++; return; }
        }
      }
    }
    if (t < k.at + SK.settle) return;
    const H0 = wayFor(sim, u);
    if (!H0) return;
    const W      = H0.W, j0 = H0.j;
    if ((W.n - j0) * SEG < SK.run) { sling(sim, u, W, j0); return; }
    /* the climb over the next SK.look steeper than his wax holds, and how far it falls */
    const holdW = k.kind === 'ski' ? lerp(SK.hold.wax, skillOf(sim, u)) : 0, jl = Math.min(W.n, j0 + Math.ceil(SK.look / SEG));
    let climb = 0, drop = 0;
    for (let j = j0; j < jl; j++) { if (W.dh[j] / SEG > holdW) climb += W.dh[j]; drop -= W.dh[j]; }
    if (!k.worn) {
      /* (Footing 7.282) not over his crampons: they come off first, where their own reckoning has them off (steep.ts) */
      if (u.climbKit && u.climbKit.worn) return;
      /* on, where the best plan for his way puts them on here and now, they save him more than a few seconds over his
         boots, and it is quiet */
      if (u._pr === 'prone' || u.posture === 'prone' || !calm(sim, u, SK.calm)) return;
      const plan = reckon(sim, u, W, j0, k.kind, false);
      if (!plan.change) return;
      const tk = plan.t;
      if (reckon(sim, u, W, j0, 'boot', false).t - tk <= SK.margin) return;
      start(sim, u, 'snowOn', { kind: k.kind, skins: k.kind === 'ski' && climb > SK.skinClimb });
      return;
    }
    /* off, where the best plan for his way takes them off here and now (the ground ahead bare, or a stretch he is quicker
       over on foot than on them by more than the changes cost) */
    if (reckon(sim, u, W, j0, k.kind, true).change) { start(sim, u, 'snowOff', { kind: k.kind }); return; }
    if (k.kind !== 'ski' || !calm(sim, u, SK.calm)) return;
    /* skins on at the foot of a climb his wax will not grip; off for a long run down with no such climb on it */
    if (!k.skins && climb > SK.skinClimb) { if (start(sim, u, 'skins', { on: true })) SK.stats.skins++; return; }
    if (k.skins && climb <= 0 && drop > 8) { if (start(sim, u, 'skins', { on: false })) SK.stats.skins++; return; }
    sling(sim, u, W, j0);
  }
  /* His rifle back on his back once it has been quiet a while, his hands to his poles, where they save him more on his way
     than slinging it and taking it up again cost him.
     (Slung 7.360) Weighed in the seconds of his way, not in its metres. Under SK.run of way he did not sling it (that is
     for stopping to change his kit), and his own path up a slope is often less: the atlas pass's test climb is 29 m of
     way straight up 31.6 degrees, 220 s of skin track. His way read in 4 m pieces, it was 28 m (over SK.run) or 24 m
     (under) as the half-second tick fell, and a few centimetres of his own pace (7.337) decided whether he climbed it
     with his poles in his hands (0.21 m/s along his track) or hanging from his wrists, his rifle in them (0.18). */
  function sling(sim     , u     , W     , j0        )       {
    const H = u._handsHeld, k = u.snowKit;
    if (H && H.long !== 'hand' || u.activeSlot === 'secondary' || !k || !k.worn || k.kind !== 'ski') return;
    if (!calm(sim, u, 2 * SK.calm) || !sim.handsStart || !sim.handsPlanT) return;
    const held = reckon(sim, u, W, j0, 'ski', true, true).t, slung = reckon(sim, u, W, j0, 'ski', true, false).t;
    if (!(held - slung > sim.handsPlanT(u, 'sling') + sim.handsPlanT(u, 'unsling'))) return;
    if (sim.handsStart(u, 'sling') > 0) SK.stats.slings++;
  }

  /* ---- the acts (hands.ts): what his hands and his body do to put it on and take it off -------------------------------- */
  const HM = S.handlingModel;
  if (HM && HM.registerAct) {
    const item = (kind        ) => ({ kind: 'snow', what: kind });
    /* his rifle let hang; on skis, over his head onto his back (his hands are for his poles) */
    function freeHands(u     , m     , api     , steps       , kind        )         {
      const H = api.held(u);
      let g = H.long === 'hand' ? 'hold' : H.long;
      if (H.long === 'hand') { steps.push(api.kstep('let', HM.let, ['grip', 'grip'], ['grip', 'side'], ['hold', 'hang'], { held: { long: 'hang' } })); g = 'hang'; }
      if (kind === 'ski' && g === 'hang') {
        const lift = api.motor(m, 'hang', 'over', HM.tol.sling);
        steps.push(api.kstep('lift', lift.T + HM.grasp + lift.n * HM.correct, 'gun', 'gun', ['hang', 'over'], { n: lift.n, e: lift.e }));
        steps.push(api.kstep('swing', api.motor(m, 'over', 'back').T, 'gun', 'gun', ['over', 'back'], { held: { long: 'back' } }));
        g = 'back';
      }
      return g;
    }
    /* his rifle back into his hands at the end: off his back, or up from where it hangs */
    function takeUp(m     , api     , steps       , g        , from        )       {
      if (g === 'back') {
        const r = api.motor(m, 'side', 'back', HM.tol.sling);
        steps.push(api.kstep('reach', r.T + HM.grasp + r.n * HM.correct, [from, 'back'], [from, 'back'], ['back', 'back'], { n: r.n, e: r.e }));
        steps.push(api.kstep('over', api.motor(m, 'back', 'over').T, 'gun', 'gun', ['back', 'over'], { flow: true }));
        steps.push(api.kstep('swing', api.motor(m, 'over', 'hang').T, 'gun', 'gun', ['over', 'hang'], { held: { long: 'hang' }, flow: true }));
        steps.push(api.kstep('grip', api.motor(m, 'hang', 'grip').T + HM.grasp, 'gun', 'gun', ['hang', 'hold'], { held: { long: 'hand' } }));
      } else if (g === 'hang') api.mount(m, steps, from, 'hang');
    }
    function planOn(sim     , u     , m     , arg     , api     )               {
      const kind = arg.kind || (u.snowKit && u.snowKit.kind), K = SK.kinds[kind];
      if (!K || !u.snowKit) return null;
      const t = slow(sim, u, kind), steps        = [], g = freeHands(u, m, api, steps, kind), G = [g, g], it = item(kind), low = kind === 'shoe' ? 1 : 0.5;
      steps.push(api.kstep('unstrap', K.on.unstrap * t, ['side', 'back'], ['side', 'back'], G, { item: it }));
      steps.push(api.kstep('down', api.bodyT(u, m, low >= 1 ? 'kneel' : 'bend'), ['back', 'ground'], ['back', 'ground'], G, { body: true, stoop0: 0, stoop: low, item: it }));
      if (arg.skins && K.skins) steps.push(api.kstep('skins', K.skins.on * t, ['ground', 'ground'], ['ground', 'ground'], G, { stoop0: low, stoop: low, look: true, item: it, fx: 'skinsOn' }));
      steps.push(api.kstep('bind', K.on.bind * t, ['ground', 'ground'], ['ground', 'ground'], G, { stoop0: low, stoop: low, look: true, item: it, fx: 'snowOn' }));
      steps.push(api.kstep('rise', api.bodyT(u, m, 'rise'), ['ground', 'side'], ['ground', 'side'], G, { body: true, stoop0: low, stoop: 0 }));
      if (K.on.poles > 0) steps.push(api.kstep('poles', K.on.poles * t, ['side', 'side'], ['side', 'side'], G));
      if (kind !== 'ski') takeUp(m, api, steps, g, 'side');
      return steps;
    }
    function planOff(sim     , u     , m     , arg     , api     )               {
      const k = u.snowKit, kind = arg.kind || (k && k.kind), K = SK.kinds[kind];
      if (!K || !k) return null;
      const t = slow(sim, u, kind), steps        = [], H = api.held(u), low = kind === 'shoe' ? 1 : 0.5, it = item(kind);
      let g = H.long === 'hand' ? 'hold' : H.long;
      if (H.long === 'hand') { steps.push(api.kstep('let', HM.let, ['grip', 'grip'], ['grip', 'side'], ['hold', 'hang'], { held: { long: 'hang' } })); g = 'hang'; }
      const G = [g, g];
      steps.push(api.kstep('down', api.bodyT(u, m, low >= 1 ? 'kneel' : 'bend'), ['side', 'ground'], ['side', 'ground'], G, { body: true, stoop0: 0, stoop: low }));
      steps.push(api.kstep('free', K.off.free * t, ['ground', 'ground'], ['ground', 'ground'], G, { stoop0: low, stoop: low, look: true, fx: 'snowOff' }));
      if (k.skins && K.skins) steps.push(api.kstep('skins', K.skins.off * t * 0.5, ['ground', 'ground'], ['ground', 'ground'], G, { stoop0: low, stoop: low, look: true, item: it, fx: 'skinsOff' }));
      steps.push(api.kstep('rise', api.bodyT(u, m, 'rise'), ['ground', 'side'], ['ground', 'side'], G, { body: true, stoop0: low, stoop: 0, item: it }));
      steps.push(api.kstep('strap', K.off.strap * t, ['side', 'back'], ['side', 'back'], G, { item: it }));
      takeUp(m, api, steps, g, 'back');
      return steps;
    }
    function planSkins(sim     , u     , m     , arg     , api     )               {
      const k = u.snowKit, K = SK.kinds.ski;
      if (!k || k.kind !== 'ski' || !k.worn) return null;
      const t = slow(sim, u, 'ski'), H = api.held(u), g = H.long === 'hand' ? 'hold' : H.long, G = [g, g], steps        = [];
      /* the skis off, the skins on (or off and folded away), the skis on again */
      steps.push(api.kstep('down', api.bodyT(u, m, 'bend'), ['side', 'ground'], ['side', 'ground'], G, { body: true, stoop0: 0, stoop: 0.5 }));
      steps.push(api.kstep('skins', (arg.on ? K.skins.on : K.skins.off) * t, ['ground', 'ground'], ['ground', 'ground'], G, { stoop0: 0.5, stoop: 0.5, look: true, item: item('ski'), fx: arg.on ? 'skinsOn' : 'skinsOff' }));
      steps.push(api.kstep('rise', api.bodyT(u, m, 'rise'), ['ground', 'side'], ['ground', 'side'], G, { body: true, stoop0: 0.5, stoop: 0 }));
      return steps;
    }
    /* a kick turn: stood on his poles, one ski lifted and swung round to face back along the slope, then the other */
    function planKick(sim     , u     , m     , arg     , api     )               {
      const k = u.snowKit;
      if (!k || k.kind !== 'ski' || !k.worn) return null;
      const H = api.held(u), g = H.long === 'hand' ? 'hold' : H.long;
      return [api.kstep('kick', SK.kick.T * slow(sim, u, 'ski'), ['side', 'side'], ['side', 'side'], [g, g])];
    }
    HM.registerAct('snowOn', planOn, 'Putting his skis on', { still: true });
    HM.registerAct('snowOff', planOff, 'Taking his skis off', { still: true });
    HM.registerAct('skins', planSkins, 'Skins on his skis', { still: true });
    HM.registerAct('kickTurn', planKick, 'Kick turn', { still: true });
    const MINE      = { snowOn: 1, snowOff: 1, skins: 1, kickTurn: 1 };
    /* the words over him say what is on his feet */
    const baseStart = P.handsStart;
    P.handsStart = function (           u     , act     , arg     ) {
      const T = baseStart.apply(this, arguments);
      if (T > 0 && u && u.snowKit && (act === 'snowOn' || act === 'snowOff' || act === 'skins')) {
        const sh = u.snowKit.kind === 'shoe';
        u.intent = act === 'snowOn' ? (sh ? 'Putting his snowshoes on' : 'Putting his skis on') : act === 'snowOff' ? (sh ? 'Taking his snowshoes off' : 'Taking his skis off') : arg && arg.on ? 'Putting skins on his skis' : 'Taking his skins off';
        if (u.hands) u.hands.said = u.intent;
      }
      return T;
    };
    const baseStepEnd = P.kitStepEnd, baseDone = P.kitDone, baseAbort = P.kitAbort;
    /* what has changed on his feet, at the step that changes it; his pace and his snow are read again */
    P.kitStepEnd = function (           u     , h     , s     ) {
      if (!MINE[h.act]) return baseStepEnd ? baseStepEnd.apply(this, arguments) : undefined;
      const k = u.snowKit;
      if (!k) return;
      if (s.fx === 'snowOn') { k.worn = true; SK.stats.on++; }
      else if (s.fx === 'snowOff') { k.worn = false; k.skins = false; SK.stats.off++; }
      else if (s.fx === 'skinsOn') k.skins = true;
      else if (s.fx === 'skinsOff') k.skins = false;
      else return;
      u._skiR = undefined; u._snowEta = undefined; u._skiSlope = undefined;
      if (u._lcap) u._lcap.kAt = -1;
    };
    P.kitDone = function (           u     , h     ) {
      if (!MINE[h.act]) return baseDone ? baseDone.apply(this, arguments) : undefined;
      if (u.snowKit) u.snowKit.at = this.time;
      /* his section's way is found again for how it now goes (sectionRoute: S.sectionWalker) */
      const sec = u.squad != null && this.sectionAI ? this.sectionAI[u.squad] : null;
      if (sec && h.act !== 'kickTurn') sec.routeAt = -99;
    };
    P.kitAbort = function (           u     , h     ) {
      if (!MINE[h.act]) return baseAbort ? baseAbort.apply(this, arguments) : undefined;
      if (u.snowKit) u.snowKit.at = this.time;
    };
  }

  /* ---- his skin track ------------------------------------------------------------------------------------------------ */
  /* THE SKIN TRACK, laid as he goes. His climb's point (below) up a grade steeper than his skins hold (or down one steeper
     than he can ski): he goes across the slope at SK.track.grade of what he holds, on the way
     across nearer his point to begin with (the one that keeps on toward it, after), and turns back by a kick turn when the
     track has taken him SK.track.w off the line of his way (from where he began it to his point; his point moving on as
     his section does, the line keeps its start). The last SK.track.near to his point he goes straight. Returns the way he
     goes now (a unit vector, kept and written over) or null: straight along his way.
     His climb's point is not his way's next point: a route is a string of close points (the search's squares, a few
     metres apart), a line for the track to work about rather than each a place to reach. It is the furthest point of his
     way within SK.track.look along it while the way keeps on up (or down); the points he has climbed past on his track,
     off its line (no lower than him, going up, and within the corridor's reach), or is all but at, are behind him. */
  const TRK = [0, 0];
  function trackOf(sim     , u     )                  {
    if (u.snowKit.kind !== 'ski') { u._zig = null; u.snowKit.ws = 0; return null; }
    return slopeTrack(sim, u, null, true);
  }
  /* (Footing 7.282) the same track for whoever climbs a slope by the grade he holds: K {hold, down}, the steepest grade up
     and down his way he holds (tan; null, his skis': S.skiState); kick, a kick turn at each corner (on skis), else he steps
     round it (steep.ts, a man on foot kicking steps up steep snow) */
  function slopeTrack(sim     , u     , K0     , kick         )                  {
    const path = u.path;
    if (!path || !path.length || !sim.heightAt || u.posture === 'prone' || u._pr === 'prone' || u.possessed) { u._zig = null; return null; }
    /* (his hands busy with something else, he keeps on along his track and turns when they are free) */
    const busy = kick && !!u.hands && u.hands.act !== 'kickTurn', h0 = sim.heightAt(u.x, u.y), Z0 = u._zig;
    /* (By the cleared way 7.350) only while he is on a track. Going straight along his way he keeps every point of it and
       his legs take him through each as a walker's do: a point all but reached may be the corner of a wall or a gate's
       post. Dropped two metres early at the base's east gate, the bearers' corner at its jamb left them steering for the
       casualty pad through the wall, and they slid along its inside face on their skis. */
    if (Z0) while (path.length > 1) {
      const q = path[0], dq = Math.hypot(q.x - u.x, q.y - u.y);
      if (dq < SK.track.near || (Z0 && dq < SK.track.w + SK.track.near && (Z0.up ? sim.heightAt(q.x, q.y) <= h0 : sim.heightAt(q.x, q.y) >= h0))) path.shift();
      else break;
    }
    let p = path[0], hp = sim.heightAt(p.x, p.y), run = Math.hypot(p.x - u.x, p.y - u.y);
    const sg = hp >= h0 ? 1 : -1;
    for (let i = 1; i < path.length && run < SK.track.look; i++) {
      const q = path[i], hq = sim.heightAt(q.x, q.y);
      if ((hq - hp) * sg <= 0) break;
      run += Math.hypot(q.x - p.x, q.y - p.y); p = q; hp = hq;
    }
    const dx = p.x - u.x, dy = p.y - u.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < SK.track.near) return null;
    const G = sim.heightAt(u.x + dx / d, u.y + dy / d) - h0;
    const K = K0 || S.skiState(sim, u);
    const gx = (sim.heightAt(u.x + 1, u.y) - sim.heightAt(u.x - 1, u.y)) / 2, gy = (sim.heightAt(u.x, u.y + 1) - sim.heightAt(u.x, u.y - 1)) / 2;
    const f = Math.sqrt(gx * gx + gy * gy), kit = kick ? u.snowKit : null;
    let up = G > K.hold;
    if (!up && !(-G > K.down)) {
      /* (The corner 7.361) His way straight to his point is within what his skins hold (or he skis down it), so he goes
         straight. But where the fall line itself is steeper than that, the way straight may lie the other side of it
         from the way his skis point across the slope, and to turn through the fall line is to stand his skis up it,
         where they slide back. That turn is a corner like any other of his track: a kick turn, on the spot. Before, his
         track was let go and he swung round on the move: on the pass's 31.6 degree slope (fall 0.628, his skins 0.493)
         the way straight to his point came within his hold 9.7 m short of it, 4.8 m off his line; he turned 75 degrees
         through the fall line, and three seconds on, the way straight steeper again, a new stretch began on its far
         side with no kick turn at all. (Going straight, the way straight cannot cross the fall line on its own: its
         grade would pass through the fall line's, steeper than he holds; so the side is known from his last stretch.) */
      const Z1 = u._zig;
      u._zig = null;
      if (!kit) return null;
      const lim = kit.wu ? K.hold : K.down, sk = (kit.wu ? 1 : -1) * (gx * dy - gy * dx) > 0 ? 1 : -1;
      if (!kit.ws || !(f > lim) || kit.wu !== (G > 0)) { kit.ws = 0; return null; }
      if (sk === kit.ws) return null;
      if (!u.hands) {
        /* (refused, he turns all the same, as at his track's own corners below) */
        if (sim.handsStart && sim.handsStart(u, 'kickTurn', {}) > 0) { SK.stats.kicks++; SK.stats.corners++; }
        kit.ws = sk; return null;
      }
      /* his hands busy (or in a kick turn already), he keeps on across the slope the way he was going until they are free */
      if (u.hands.act === 'kickTurn') return null;
      u._zig = Z1; up = kit.wu;
    }
    const gt = SK.track.grade * (up ? K.hold : K.down);
    /* (whether this ground is too steep for him on skis at all is his plan's to say, ahead of it: decide takes them off) */
    if (f <= gt) { u._zig = null; if (kit) kit.ws = 0; return null; }
    /* the two ways across: up (or down) the fall line n at the angle whose cosine is gt / f, to either side (t) */
    const nx = (up ? gx : -gx) / f, ny = (up ? gy : -gy) / f, c = gt / f, sn = Math.sqrt(1 - c * c);
    const ax = (sd        )         => c * nx - sd * sn * ny, ay = (sd        )         => c * ny + sd * sn * nx;
    const toward = (sd        )         => ax(sd) * dx + ay(sd) * dy;
    let Z = u._zig;
    if (!Z || Z.up !== up || Math.hypot(Z.px - p.x, Z.py - p.y) > SK.track.w) {
      /* a new stretch of track: on the way across his skis point, if he knows it (he turns from it below, by a kick
         turn, if it does not go toward his point); else the way across nearer his point */
      const was = Z ? Z.s : kit && kit.ws && kit.wu === up ? kit.ws : toward(1) >= toward(-1) ? 1 : -1;
      Z = u._zig = { ax: u.x, ay: u.y, px: p.x, py: p.y, s: was, up, at: { x: 0, y: 0 } };
    } else { Z.px = p.x; Z.py = p.y; }
    let sd = Z.s;
    if (!(toward(sd) > 0)) { if (!(toward(-sd) > 0)) return null; sd = -sd; }
    else if (toward(-sd) > 0) {
      const lx = p.x - Z.ax, ly = p.y - Z.ay, ll = Math.sqrt(lx * lx + ly * ly);
      if (ll > 1) {
        const off = (lx * (u.y - Z.ay) - ly * (u.x - Z.ax)) / ll, side = lx * ay(sd) - ly * ax(sd);
        if (off * (side > 0 ? 1 : -1) > SK.track.w) sd = -sd;
      }
    }
    if (sd !== Z.s && busy) { if (!(toward(Z.s) > 0)) return null; sd = Z.s; }
    if (sd !== Z.s) {
      Z.s = sd;
      /* the corner: a kick turn (not a change of his kit: it does not hold off his next reckoning) */
      if (kick && !u.hands && sim.handsStart && sim.handsStart(u, 'kickTurn', {}) > 0) SK.stats.kicks++;
    }
    if (kit) { kit.ws = sd; kit.wu = up; }
    TRK[0] = ax(sd); TRK[1] = ay(sd);
    return TRK;
  }
  S.slopeTrack = slopeTrack;
  /* His legs steer along it: his way's next point stands aside for a point SK.track.ahead along his track while his step
     is taken (the mover, his pace and his trunk all go that way), and is put back after */
  const baseMove = P.moveMan;
  if (baseMove) P.moveMan = function (           u     , dt        ) {
    const k = u.snowKit;
    if (SK.on !== true || !k || !k.worn || k.kind !== 'ski' || u.vehicle || u.zombie) return baseMove.call(this, u, dt);
    const e = trackOf(this, u);
    if (!e) return baseMove.call(this, u, dt);
    const path = u.path, p = path[0], A = u._zig.at;
    A.x = u.x + e[0] * SK.track.ahead; A.y = u.y + e[1] * SK.track.ahead;
    path[0] = A;
    try { return baseMove.call(this, u, dt); }
    finally { if (u.path === path && path[0] === A) path[0] = p; }
  };

  /* ---- his trunk on skis across a slope ------------------------------------------------------------------------------ */
  /* The line along the slope at (x, y), the one of its two ways nearer the bearing ref (null on the level) */
  function contourAt(sim     , x        , y        , ref        )                {
    const gx = (sim.heightAt(x + 1, y) - sim.heightAt(x - 1, y)) / 2, gy = (sim.heightAt(x, y + 1) - sim.heightAt(x, y - 1)) / 2;
    if (gx * gx + gy * gy < 4e-4) return null;
    const c = Math.atan2(gx, -gy);
    return Math.abs(wrapA(c - ref)) <= Math.PI / 2 ? c : wrapA(c + Math.PI);
  }
  /* Side-stepping, or standing where his skis would slide, his body is over his skis: his trunk (senses.ts) turns along
     the slope, the way nearer where it is (stepping) or where it would face (standing), and no further off it toward his
     way or that than SK.across; his head looks where his attention is, as far round as his neck goes. A target his weapon
     is on, a deliberate turn, or a player's hand on him keep his trunk where they want it. */
  const baseWant = P.bodyWant;
  if (baseWant) P.bodyWant = function (           u     , moving     , travel     ) {
    const w = baseWant.call(this, u, moving, travel);
    if (SK.on !== true || u._skiSide !== true || w == null || u.possessed || !S.skiSide(u) || !this.heightAt) return w;
    if (u._turnTo != null && this.time < (u._turnUntil || 0)) return w;
    if (w !== travel && w !== u._wish && this.engagedPoint && this.engagedPoint(u)) return w;
    const c = contourAt(this, u.x, u.y, moving ? u.facing : w);
    if (c == null) return w;
    const lim = moving ? SK.across.step : SK.across.stand;
    return wrapA(c + clamp(wrapA(w - c), -lim, lim));
  };

  /* ---- on the engine: issued as men come, decided each half second -------------------------------------------------- */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'oversnow',
    reads: ['units', 'snow', 'units.path'], writes: ['units.snowKit', 'units.hands'],
    phase: 'end', every: 0.5,
    when: (sim     ) => SK.on === true && !!sim.snow && !!sim.units,
    run(sim     ) {
      issue(sim);
      for (const u of sim.units) if (u.snowKit) decide(sim, u);
    }
  });
  S.snowKitIssue = issue;
  S.snowKitDecide = decide;
  /* (Footing 7.282) for his crampons and his ice axe (steep.ts): his way ahead in pieces, a piece of it walked, a soldier of
     an army's kit, the snow over the battle's ground, and whether it is quiet enough to stop for his kit */
  S.wayAhead = wayFor;
  S.walkPieceT = (sim     , u     , W     , j        , foot        , sole        )         => {
    const TR = S.trailModel, c = u._lcap, Wk = (c && c.mass > 0 ? c.mass : 104) * 9.81 / 1000;
    return S.chassisGround && TR && TR.etaOf ? walkT(sim, u, W, j, TR.sole[0], TR.sole[1], foot, Wk, sole) : SEG / 1.7;
  };
  S.wayPiece = SEG;
  S.kitSoldier = soldier;
  S.snowOver = snowOver;
  S.kitCalm = calm;
  /* for the tests and the gallery: his reckoning now, in seconds over his way (m): in his boots, in his kit, and the
     putting on and taking off */
  S.snowKitReckon = function (sim     , u     ) {
    const k = u && u.snowKit, H0 = k ? wayFor(sim, u) : null;
    if (!H0) return null;
    const W      = H0.W, j = H0.j, on = reckon(sim, u, W, j, k.kind, true), tOnPlan = on.t, chOn = on.change;
    const off = reckon(sim, u, W, j, k.kind, false), tOffPlan = off.t, chOff = off.change;
    return { way: (W.n - j) * SEG, boot: reckon(sim, u, W, j, 'boot', false).t, planOn: tOnPlan, planOff: tOffPlan,
      change: k.worn ? chOn : chOff, on: onTime(sim, u, k.kind, false), off: offTime(sim, u, k.kind, !!k.skins) };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
