/* GENERATED from src/burst.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* burst.ts (Bursts): what a burst puts into the air, the battle's own.

   Until now a shell's burst put nothing into the air the battle knew: its smoke and its dust were the page's particles
   (blast-fx.js), a cloud of soft discs that rose and faded on a clock, that nobody's eyes were stopped by, and that a
   battle fought headless never had. Footage of real bursts (155 mm on a range, slowed and at speed) shows what there is:

     THE FIREBALL  orange, a couple of metres across for a field shell, gone in a tenth of a second or two, swallowed by
                   black smoke: TNT is short of oxygen by three quarters of what it needs, and a share of its carbon comes
                   out as soot.
     THE SKIRT     the blast wind lifts the loose dust off the ground out to 15-20 m from a field shell, a white or tan
                   skirt racing out low and hanging.
     THE EARTH     the crater's earth, thrown up in streamers to some 15 m and falling back in two or three seconds,
                   its fines hanging as a brown haze.
     THE CLOUD     the hot gas rising as a thermal with its soot and some of the dust, a grey-brown cloud 20-30 m up in
                   ten seconds, drifting with the wind, thinning over a minute or so.

   Here each burst works out those, from its charge and what it bursts on, and puts them where the battle keeps smoke:
   the low dust and smoke into the smoke field (smoke.ts, smoke-field.ts: eight metres deep, carried by its wind, seen
   through by the men's eyes by Beer and Lambert, so a stonk blinds the men it lands among for real), the cloud that
   rises above the field into the smoke aloft (aloft.ts, risen as a thermal). The page draws the first second (its
   flash, fireball, skirt and streamers) from this burst's own figures, kept in sim.bursts.

     the charge     W kg of TNT, the battle's own (blast-throw.js: 0.8 k^2.2)
     the fireball   1.3 W^(1/3) m across its radius (EST, from the footage: some 2.5 m for a 155 mm shell's 6.6 kg)
     the skirt      lifted where the blast's overpressure passes 10 kPa (the gust behind it about Ps / rho c, 24 m/s),
                    Z = 10 m/kg^(1/3) by Kinney and Graham (blast-throw.js overpressure): 19 m for a 155 mm shell; its dust
                    as the gun's blast dust is reckoned (gunlay.js: 1.8 m^2 of extinction a m^2 of dry bare earth), less
                    off grass, wet ground and a road, more off sand (EST)
     the soot      0.12 g a gramme of charge (EST), 4 m^2 a gramme (fresh soot 8.7, lumped into coarse flakes in a burst's
                    fireball, EST); 55 % carried up in the hot gas
     the earth      the crater's volume (craters.js) at 1.6 t a cubic metre, its fines (2 % of loam, less of sand, more of
                    clay and dry soil, EST) 0.6 m^2 a gramme, three quarters grit that falls in seconds
     the cloud      a thermal: its buoyancy B = g E / (rho cp T), E the 30 % of the charge's 4.18 MJ/kg left as heat (EST),
                    rising as z = (B / (pi alpha^3))^(1/4) t^(1/2) with its radius alpha z (Morton, Taylor and Turner 1956;
                    alpha 0.25), so a 155 mm shell's is 8 m up in a second and 26 m in ten, a 500 lb bomb's 52 m in ten

   A burst in the air (more than a metre up and 0.6 W^(1/3) m: a proximity fuze, a grenade in a tree) lifts the ground's
   dust only where its shock reaches the ground strongly enough, and throws no earth; one over water throws water, which
   falls; one indoors fills the room with its soot. Every figure EST unless named. Switched off (S.burstModel.on false),
   a burst puts nothing into the air but what it always did. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype;
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const BU      = S.burstModel || (S.burstModel = {});
  Object.assign(BU, {
    on: BU.on === undefined ? true : BU.on,
    fireball: 1.3,                 // m per kg^(1/3)
    lift: 10,                      // kPa
    heat: .3, alpha: .25,          // the thermal: share of the charge's energy left as heat; radius over rise
    soot: .12, sootUp: .55,        // g of soot a g of charge; share carried up in the hot gas
    rho: 1600,                     // kg/m^3 of earth thrown
    plume: 7,                      // m per kg^(1/3): how high a loam's thrown earth goes (EST, footage)
    upFines: .2,                   // share of the earth's fines carried up with the cloud
    burn: { tau: .05, perW3: .045 }, // s: its fire's time to go out; its soot is what the fire leaves, and is seen as it goes (EST)
    kappa: { soot: 4, fines: .6 }, // m^2 of extinction a gramme: soot in a fireball's coarse flakes, an earth's fines (EST)
    surge: { tau: .16, perW3: .025 }, // s: the skirt's time to slow, r = Rg (1 - e^(-t/tau)) (EST, footage: a 155 mm's at 15 m in 0.4 s)
    dust: { soil: 1.8, plough: 1.6, sand: 2.4, rubble: 1.4, gravel: .8, ballast: .8, pebbles: .6, grass: .6, meadow: .5, forest: .4,
      reeds: .3, mud: .25, marsh: .2, hard: .35, setts: .35, ice: .1 }                          ,
    fines: { soil: .02, plough: .025, sand: .006, rubble: .03, gravel: .008, ballast: .006, pebbles: .004, grass: .018, meadow: .018,
      forest: .02, reeds: .015, mud: .01, marsh: .008, hard: .012, setts: .012, ice: 0 }                          ,
    water: { spray: .02 },         // tonnes of water thrown a kg of charge, as spray that hangs a moment (EST)
    keep: 32,
    stats: { bursts: 0, air: 0, water: 0, indoor: 0, field: 0, aloft: 0 },
  });

  const chargeOf = (k        ) => { const BT = S.blastThrowModel, C = BT && BT.charge ? BT.charge : { coefficient: .8, exponent: 2.2 }; return C.coefficient * Math.pow(Math.max(.1, k), C.exponent); };
  /* the scaled distance where the overpressure falls to `kPa` (blast-throw.js overpressure, halved down from 40 m/kg^1/3) */
  let ZLIFT = 0, ZFOR = NaN;
  function zLift()         {
    if (ZFOR === BU.lift && ZLIFT > 0) return ZLIFT;
    const BT = S.blastThrowModel;
    if (!BT || !BT.overpressure) return 10;
    let lo = .5, hi = 60;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (BT.overpressure(m) > BU.lift) lo = m; else hi = m; }
    ZFOR = BU.lift; ZLIFT = (lo + hi) / 2; return ZLIFT;
  }
  /* what a burst is: its charge, where it is over what, the crater it dug, and the figures the air and the page take */
  function burstOf(sim     , p     )      {
    const k = clamp(p.blastScale || 1, .1, 20), W = chargeOf(k), w3 = Math.cbrt(W);
    const C = sim.craters, last = C && C.length ? C[C.length - 1] : null;
    const crater = last && last.at === sim.time && Math.abs(last.x - p.x) < 1e-6 && Math.abs(last.y - p.y) < 1e-6 ? last : null;
    /* the ground as it was when it burst (the crater it dug is in the ground by now), and a burst in the ground (a delayed
       round, fuzes.js: its whole charge p.charge, p.dob m down) is not one in the air whatever its blast's height */
    const g = crater ? crater.g : sim.heightAt ? sim.heightAt(p.x, p.y) || 0 : 0, z = Number.isFinite(p.z) ? p.z : g + .4;
    const hob = Math.max(0, z - g - .4), dob = Math.max(0, p.dob || 0), Wt = Number.isFinite(p.charge) ? p.charge : W, lam = dob / Math.cbrt(Wt);
    const f = sim.footingAt ? sim.footingAt(p.x, p.y) : { ground: 'soil', wet: .3, water: 0, indoor: false, snow: 0 };
    const air = !dob && z - g > Math.max(1, .6 * w3);
    const Zs = zLift(), Rs = Zs * w3;
    /* the skirt on the ground: where the shock's path to it is shorter than Rs */
    const Rg = air ? (z - g < Rs ? Math.sqrt(Rs * Rs - (z - g) * (z - g)) : 0) : Rs;
    const E = BU.heat * 4.18e6 * W, B = 9.81 * E / (1.2 * 1005 * 288);
    const fall = S.burstFall ? S.burstFall(p) : null;
    return { id: 0, x: p.x, y: p.y, z, g, hob, W, k, w3, ground: f.ground, snow: f.snow || 0, wet: f.wet || 0, water: (f.water || 0) > .3, indoor: !!f.indoor,
      air, crater, fall, at: sim.time, Rfb: BU.fireball * w3, Rs, Rg, B, dob, lam, Wt,
      /* the earth thrown: a loam's 7 m a kg^(1/3) of the whole charge, higher from under the ground (EST: the column a
         buried charge throws, 1 + 1.2 lambda / (lambda + 0.3), 57 m for a 500 lb bomb two metres down) */
      plume: crater ? BU.plume * Math.cbrt(Wt) * (crater.K || 1) * (1 + 1.2 * lam / (lam + .3)) : 0,
      tau0: BU.surge.tau + BU.surge.perW3 * w3,
      soot: W * 1000 * BU.soot, team: p.team == null ? null : p.team };
  }
  /* a burst of the kind thrown by its ground (smoke.ts KINDS) */
  function earthKind(b     )         {
    if (b.snow > .02) return 'burstSnow';
    const g = b.ground;
    return g === 'sand' || g === 'gravel' || g === 'ballast' || g === 'pebbles' ? 'burstSand' : g === 'mud' || g === 'marsh' ? 'burstMud' :
      g === 'rubble' || g === 'hard' || g === 'setts' ? 'burstRubble' : 'burstEarth';
  }
  /* Into the field and aloft, each part when it gets there. The skirt is at r = Rg (1 - e^(-t / tau0)), so its middle is
     laid when the skirt has crossed it and its ring when it reaches 0.68 Rg (t = -tau0 ln 0.32); the earth's fines when
     the thrown earth falls back, sqrt(2 h / g) after it went up to h. What waits is kept in sim.burstFeeds and laid by
     the engine's 'burst.feed' (below), so a battle saved and run on lays the same. */
  function later(sim     , d        , kind        , x        , y        , scale        , radius        )       {
    if (!(scale > 0)) return;
    if (d <= 0) { sim.smokeAdd(kind, x, y, { scale, radius, team: null }); return; }
    (sim.burstFeeds || (sim.burstFeeds = [])).push({ at: sim.time + d, kind, x, y, scale, radius });
  }
  function feed(sim     , b     )       {
    const SF = S.smokeFieldModel, field = !!(sim.smokeAdd && SF && SF.on === true);
    if (field) {
      /* its soot that stays low, where it burst on the ground (a burst in the air keeps all its soot up in its ball) */
      if (!b.air) later(sim, BU.burn.tau + BU.burn.perW3 * b.w3, 'burstSoot', b.x, b.y, b.soot * (1 - BU.sootUp), clamp(b.Rfb * 1.5, 1, 8));
      /* the skirt: dust lifted off the ground out to Rg, laid as the gun's blast dust is, a middle and a ring */
      if (!b.water && !b.indoor && b.Rg > 1) {
        const snow = b.snow > .02, per = snow ? 1.8 : (BU.dust[b.ground] != null ? BU.dust[b.ground] : 1) * (1 - .6 * clamp(b.wet, 0, 1));
        const area = Math.PI * b.Rg * b.Rg, total = area * per, t0 = b.air ? Math.hypot(b.z - b.g, 0) / 340 : 0;
        if (total > 1) {
          /* (a skirt rolls out low: most of its dust in the first two metres, less up high than a gun's blast lifts) */
          const kind = snow ? 'burstSkirtSnow' : 'burstSkirt';
          later(sim, t0 + b.tau0 * .4, kind, b.x, b.y, total * .25, clamp(b.Rg * .45, 1, 8));
          /* and its rings, one for every 16 m of reach, each laid as the skirt reaches it (t = -tau0 ln(1 - r / Rg)),
             its share by its length, its lumps of dust close enough to run together */
          const nr = Math.max(1, Math.ceil(b.Rg / 16)), rs           = [];
          for (let j = 0; j < nr; j++) rs.push(b.Rg * (nr === 1 ? .68 : .3 + .55 * j / (nr - 1)));
          const sum = rs.reduce((p, r) => p + r, 0), rad = clamp(b.Rg * .38 / Math.sqrt(nr), 1, 8);
          for (const r of rs) {
            const n = clamp(Math.round(2 * Math.PI * r / (1.1 * rad)), 6, 32), d = t0 - b.tau0 * Math.log(1 - r / b.Rg);
            for (let i = 0; i < n; i++) {
              const a = (i + .5) / n * 2 * Math.PI;
              const at = sim.clampMap ? sim.clampMap({ x: b.x + Math.cos(a) * r, y: b.y + Math.sin(a) * r }, 1) : { x: b.x + Math.cos(a) * r, y: b.y + Math.sin(a) * r };
              later(sim, d, kind, at.x, at.y, total * .75 * (r / sum) / n, rad);
            }
          }
        }
      }
      /* the thrown earth's fines, as it falls back */
      if (b.crater) {
        const m = BU.rho * craterVolume(b.crater) * (BU.fines[b.ground] != null ? BU.fines[b.ground] : .02) * 1000;
        if (m > 1) later(sim, Math.sqrt(2 * Math.max(1, b.plume) / 9.81), earthKind(b), b.crater.cx ?? b.x, b.crater.cy ?? b.y, m * (1 - BU.upFines), clamp(b.crater.Ra * 3, 1, 8));
        b.fines = m;
      }
      /* over water, its spray */
      if (b.water && !b.air) later(sim, 0, 'burstSpray', b.x, b.y, b.W * BU.water.spray * 1e6, clamp(b.Rfb * 2.5, 1, 8));
      BU.stats.field++;
    }
    /* the cloud that rises: a thermal of its hot gas with its soot and some of its earth's fines, above the field. How dark
       a gramme of it is, and its colour, go by each part's share of its extinction, not of its mass: a gramme of soot
       stops the light of seven of earth's fines, and is black */
    const A = root.CinderAloft;
    if (A && A.lay && !b.indoor) {
      const ms = b.soot * (b.air ? 1 : BU.sootUp), mf = (b.fines || 0) * BU.upFines, up = ms + mf;
      if (up > 1) {
        const ks = BU.kappa.soot, kf = BU.kappa.fines, kappa = (ms * ks + mf * kf) / up, fs = mf * kf / (ms * ks + mf * kf);
        /* (the fines carried up are the finest, and dry: paler than the earth they came from, as a dust storm is) */
        const ec = earthColour(b).map((v, i) => Math.round(v * .5 + [200, 186, 160][i] * .5)), sc = [44, 41, 38];
        const col = [0, 1, 2].map(i => Math.round(sc[i] * (1 - fs) + ec[i] * fs));
        /* the cap, its middle and its stem, each a puff of the one thermal: the cap highest and widest */
        const parts                             = [[1, 1, .6], [.62, .62, .26], [.3, .38, .14]];
        for (const [f, wfac, share] of parts) {
          const owner      = {};
          A.lay(sim, owner, 'burst', b.x, b.y, b.z, b.x, b.y, b.z, up * share, 0, { s0: Math.max(.6, b.Rfb * .8 * wfac), kappa,
            thermal: { B: b.B, t0: sim.time, z0: b.z, alpha: BU.alpha, f, w: wfac, burn: BU.burn.tau + BU.burn.perW3 * b.w3 }, colour: col });
        }
        b.kappa = kappa;
        BU.stats.aloft++;
      }
    }
  }
  function craterVolume(c     )         { return Math.PI / 2 * c.Ra * c.Ra * c.H; }
  function earthColour(b     )           {
    const SK = S.smokeFieldModel && S.smokeFieldModel.kinds, k = SK && SK[earthKind(b)];
    return k ? k.colour : [124, 104, 80];
  }

  const baseSetup = P.setup;
  P.setup = function (         )      { const r = baseSetup.apply(this, arguments); this.bursts = []; this.burstNo = 0; this.burstFeeds = []; return r; };
  /* what a burst has yet to lay, laid when it is due */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'burst.feed', reads: ['burstFeeds'], writes: ['smoke'], phase: 'end',
    when: (sim     ) => !!(sim.burstFeeds && sim.burstFeeds.length),
    run(sim     ) {
      const Q = sim.burstFeeds, keep        = [];
      for (const f of Q) {
        if (f.at > sim.time + 1e-9) { keep.push(f); continue; }
        if (sim.smokeAdd) sim.smokeAdd(f.kind, f.x, f.y, { scale: f.scale, radius: f.radius, team: null });
      }
      sim.burstFeeds = keep;
    },
  });
  const baseBlast = P.blast;
  P.blast = function (           p     )      {
    const r = baseBlast.apply(this, arguments);
    if (BU.on === true && p && Number.isFinite(p.x) && Number.isFinite(p.y) && !p.noMatter) {
      const b = burstOf(this, p);
      feed(this, b);
      const L = this.bursts || (this.bursts = []);
      b.id = this.burstNo = (this.burstNo | 0) + 1;   // (its own number, by which a page that shows the battle from elsewhere is sent it)
      L.push(b); if (L.length > BU.keep) L.shift();
      BU.stats.bursts++; if (b.air) BU.stats.air++; if (b.water) BU.stats.water++; if (b.indoor) BU.stats.indoor++;
    }
    return r;
  };
  S.burstOf = burstOf; BU.zLift = zLift; BU.earthKind = earthKind;
  if (typeof module !== 'undefined' && module.exports) module.exports = BU;
})(typeof globalThis !== 'undefined' ? globalThis : this);
