/* GENERATED from src/aloft.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* aloft.ts (Flares 7.43.5): smoke in the air over the ground, where the smoke field (smoke-field.ts, eight metres deep)
   does not reach: the trail an aircraft's flare leaves as it falls, and the column over a parachute candle.

   A flare burns to smoke: the magnesium leaves as fine fluoride or oxide, the binder as soot. It is left where the
   flame was, and the gas, light and slow, at once goes with the air: so a trail is the line the flame took, which the
   wind then carries off and the air's own stirring widens. The battle keeps it as puffs, each a mass m (g) of smoke
   spread as a round Gaussian of width sigma (m) about its middle:
   - a puff goes with the battle's one wind at its height (sward.js windAt), and rises a little while its gas is hot;
   - it widens as eddies mix it into the air, d(sigma^2)/dt = 2 K, and the eddies that can pull a puff apart are the ones
     its own size: a small puff is stirred by small, slow eddies, a big one by big, fast ones. Richardson found the
     diffusivity grows as the size to the four-thirds, K = c eps^(1/3) sigma^(4/3) (eps the rate the air's turbulence
     spends its energy, m^2/s^3, more in a stronger wind; c = 1.2 from the Richardson-Obukhov sigma^2 = 0.5 eps t^3),
     over the mixing a small puff gets in any air (K0). So a trail is a rope for a few tens of seconds and then goes to
     haze quickly: in a light wind (eps 0.0025) sigma is 18 m at a minute and 50 m at two;
   - how much it dims a line through its middle is its optical depth tau = kappa m / (2 pi sigma^2), kappa the smoke's
     mass extinction (m^2/g), and the light through it is e^-tau. Nothing fades it on a clock: the same smoke spreads
     over more air, and a trail thins from a white rope to a haze and is gone when tau falls under `gone`;
   - neighbours wider than the gap between them are made one, keeping their mass, their middle and their spread (the
     second moment), so a trail a minute old is a few dozen wide puffs, not the hundreds it was laid as;
   - (Lived in) a puff is kept while a line through its middle is dark enough to see, and that line passes through its
     neighbours too: a rope of puffs a little apart is darker than any one of them (by up to sqrt(2 pi) sigma / gap), so
     a puff's own optical depth and its two neighbours' where the line passes them, exp(-d^2 / 2 sigma^2) of theirs.
     Alone it is its own, as before.
   One model for every flare: heat.ts lays the decoys' trails, flares.js the candles' columns; gl-world.js draws them
   all as one. Only the drawing reads them so far (no line of sight is cut by smoke aloft yet).
   S.aloftModel.on is the switch: off, nothing is laid.

   (Lived in) And a house's fire, out of its chimney's top (war-battle.js lays the stacks, S.chimneyModel): over the
   roofs, above the field's eight metres, so the battle's smoke aloft. What mixes a puff as it is laid is the source's
   own wake (K0): a flare falling through the air drags a turbulent wake behind it, a stove's flue gas leaves its pot
   gently, so a chimney's trail has its own (k0), and the air's eddies (Richardson) do the rest as they do for every
   puff. A plume is laid as puffs the width of the flue's plume (s0), one each time the air has carried the last about
   sqrt(2 pi) of those widths along (gap): then a puff holds what that stretch of the plume holds, its own optical depth
   is about the plume's across its middle, kappa lambda / (sqrt(2 pi) sigma) with lambda = Q / u the grams a metre, and it
   is gone where the plume is too thin to see. So a column stands in still air and a wisp blows off in a wind.

   (Breath) And its water. A stove's flue gas carries the water its wood held and the water its hydrogen makes burning,
   some 5 % of the gas, hot. Mixed with the cold air it rises into, the mixture is warmer than the air and wetter: N
   kilogrammes of it to a kilogramme of the gas are at T_a + (T_f - T_a) / N and q_a + (q_f - q_a) / N, a straight line
   from the air to the gas, and saturation over water is a curve that rises ever more steeply with the warmth. Where the
   line lies above the curve the mixture holds more water than it can and the rest condenses into droplets, a white mist
   (L = (q - q_s) / (1 + Lv/cp dq_s/dT), the condensing warming it as it forms); diluted further, the line falls back
   under the curve and the mist dries. Near the pot the mixture is too hot to condense, further off too dry: a window,
   wide on a damp frost and shut on a summer's day. Each puff of a chimney's plume carries its flue gas (f); on its turn
   its dilution at its middle is the air there over the flue gas there (its own and its two neighbours'), and the mist a
   line through its middle meets is the condensed water along it, the dilution growing outwards as the Gaussian falls
   (e^(u^2/2) at u sigmas); it dims the light by kappa_w of it, droplets of some 5 micrometres (EST: 0.3 m^2/g).

   And a fire's plume rises by its own warmth, which a flare's small hot puff does not keep: its buoyancy flux
   F = g m_gas (T_f - T_a) / (pi rho_a T_a) (m^4/s^3, a 10 kW stove's some 0.02) is carried up with it while the air
   mixes in. In still air it rises as a column, w = 4.7 (F / z)^(1/3) at z over the pot (Morton, Taylor and Turner); in a
   wind it is bent over, w = 1.07 F^(1/3) (u t)^(-1/3) at t from the pot (the derivative of Briggs' 1.6 F^(1/3) x^(2/3) /
   u), below 1 m/s of wind the column's, above it the lesser. In stable air (N^2 > 0, a winter's inversion) it levels off where its warmth is spent:
   5.0 F^(1/4) N^(-3/4) in still air, 2.6 (F / u N^2)^(1/3) in a wind (Briggs), and spreads there. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation;
  const DM = root.CinderDMath;

  /* All EST. kappa: between a white smoke's 2-4 m^2/g and soot's 8; sigma0 (m) the flame's own wake as the smoke is
     laid, and the gap it is laid at (m); K0 the small eddies' mixing (m^2/s), Richardson's c, and eps a still part and a
     part for each (m/s)^2 of wind (m^2/s^3: light turbulence aloft is 0.001-0.01, moderate 0.01-0.1);
     the hot gas's lift (m/s) and how fast it cools away (s); two puffs become one when their gap squared is under this
     many times the narrower's sigma^2; a puff is gone under this optical depth. */
  const AL = Sim.aloftModel || (Sim.aloftModel = {
    on: true, kappa: 3, s0: 1, gap: .9, K0: .3, rich: 1.2, eps: [1e-3, 1e-3], lift: [1.6, 2.5], merge: 1, gone: .008,
  });

  /* (Lived in) A chimney, all EST: a stove burns 1.5 kg of wood an hour in mild weather and 3.5 in a hard frost (burn),
     and leaves 12 to 40 g of fine smoke a kilogramme, from a stove drawing well to one damped down and smouldering (pm;
     an old stove some 15 g/kg, US EPA AP-42), fresh wood smoke dimming some 4.5 m^2 a gramme (kappa: 3.5 to 6, against a
     flare's white oxide's 3); (Breath) the plume at the pot the flue's own, its half-width some 0.08 m (s0), mixed by its own
     gentle rise (k0, m^2/s: a plume widens about a tenth of a metre for each metre it rises, at about 1 m/s); its puffs
     laid `gap` of those widths apart, by the wind at the pot, or by its own rise of some 1 m/s in still air (still), the
     wind there asked every `every` seconds (it is the same over the few metres a plume is seen); its puffs moved every
     `tick` seconds by the time since their last turn, the town's plumes in turns (a plume's puffs move half a metre a
     turn in a breeze, and its widening and its mist are smooth over a fifth of a second; the drawing carries them on
     between turns). */
  const CH = Sim.chimneyModel || (Sim.chimneyModel = {
    on: true, burn: [1.5, 3.5], pm: [12, 40], kappa: 4.5, s0: .08, k0: .02, gap: 2.5, still: 1, every: .5, tick: .2, merge: 2,
  });
  /* (Breath) The flue gas and its water, all EST but the chemistry: the gas leaves the pot at 160 C from a stove drawing
     well and 90 C from one damped down (flueT, K; a stove's flue 80 to 200 C); its wood holds 18 % water seasoned to 35 %
     green (wet, of its weight as burnt); a kilogramme of dry wood burns with some 6 kg of air (air) and the stove draws
     2.2 to 3 times that (excess); burning, its hydrogen (some 6 %) makes 0.54 kg of water (hw); the droplets' extinction
     (kappaW, m^2/kg); a house is heated below 15 C (base), its stove burning harder by 25 K more (span); the air of a
     battle not placed in the sky its date's (Tday: a temperate continent's mean and swing, K; rh), read once a minute;
     the town's stoves in eight kinds by how well they draw (kinds), each kind's mist worked out once for the air; the air's
     stability where the sky gives none a weak winter inversion (N2, s^-2, N 0.01, EST); the plume laws' constants. */
  const BR = Sim.breathModel || (Sim.breathModel = {
    on: true, flueT: [433, 363], wet: [.18, .35], air: 6, excess: [2.2, 3], hw: .54, kappaW: 300, base: 15, span: 25,
    Tday: [281, 12], rh: .8, every: 60, kinds: 8, N2: 1e-4, mtt: 4.7, bent: 1.07, calm: 5.0, windy: 2.6,
  });
  const LV = 2.5e6, CP = 1005, RD = 287.05, G3 = Math.pow(2 * Math.PI, 1.5);

  /* v: its hot gas's lift now (m/s), lift0 e^-(age / its cooling time), carried and cooled by a factor each step */
  /* (Breath) f: its flue gas (kg); sc: the column of mist through its middle (kg/m^2), worked out on its trail's turn */
                                                                                                                                      
  /* a trail's own laying (s0, k0: its source's wake) and the wind it last asked for (every s, 0 each step) */
                                                                                                                                                                                                                                                                                                                                           
  /* (Bursts) a burst's hot gas rising as one bubble (burst.ts): its buoyancy B (m^4/s^2), when and where it began, alpha
     (its radius over its rise), and this puff's place in it: f of the way up to its cap, w of its width */
                                                                                                             
  /* held: a source that goes on laying (a chimney's pot) keeps its trail between puffs, however long */
  /* kappa: what its smoke dims a gramme, when not a flare's (m^2/g) */
                                                                                                                                                                                       
  /* a chimney's pot: where its smoke leaves, how many grams a second, its trail, and how far the air has carried its
     last puff and over how long */
                                                                                                                                                    
  /* the air at the town's roofs: K, kg/kg, Pa, kg/m^3, and the battle second it was read */
                                                                                       

  const ground = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(x, y) || 0 : 0);
  /* a kind of stove's mist in the air of the minute: the dilution past which it no longer condenses (nHi) and the line
     through a puff's middle as a table on the dilution there (tab: the sum over u of L at N0 e^(u^2/2)) */
                                                                 
  function of(sim     )                                                                                       { return sim.aloft || (sim.aloft = { trails: [], next: 1, stacks: [], air: null, mist: [] }); }

  /* (Breath) The air at the town's roofs, read once a battle minute: the sky's where the battle stands in it (its place
     and its world time: air.ts), else its date's (a temperate continent's year, its humidity rh) */
  function airOf(sim     )      {
    const A = of(sim);
    if (A.air && sim.time - A.air.t < BR.every) return A.air;
    const K = root.CinderSky, at = sim.atlas, placed = !!(K && K.humid && at && at.where && at.when && typeof at.when.t === 'number');
    let T        , q        , p        , N2 = BR.N2;
    if (placed) {
      const elev = K.site ? K.site(at.where.lat, at.where.lon).elev : 0, tw = at.when.t + (sim.time || 0), h = K.humid(at.where.lat, at.where.lon, elev + 10, tw);
      T = h.T;q = h.q;p = h.p;
      /* its stability over the roofs: the potential temperature's rise over the next 90 m */
      const u = K.humid(at.where.lat, at.where.lon, elev + 100, tw), th0 = T * Math.pow(1e5 / p, .2857), th1 = u.T * Math.pow(1e5 / u.p, .2857);
      N2 = 9.81 / th0 * (th1 - th0) / 90;
    } else {
      const L = Sim.groundLook ? Sim.groundLook(sim) : null, d = L && L.doy ? L.doy : 180;
      T = BR.Tday[0] - BR.Tday[1] * DM.cos(2 * Math.PI * (d - 20) / 365) - (L && L.snow ? 3 : 0);
      p = 101325;const e = BR.rh * esat(T);q = .622 * e / (p - .378 * e);
    }
    A.air = { T, q, p, rho: p / (RD * T * (1 + .61 * q)), t: sim.time || 0, N2 };
    return A.air;
  }
  /* saturation over water (Pa at K): the sky's own (Bolton's), and the specific humidity it holds at p */
  function esat(T        )         { const K = root.CinderSky; return K && K.esat ? K.esat(T) : 611.2 * DM.exp(17.67 * (T - 273.15) / (T - 29.65)); }
  /* the water condensed (kg a kg of mixture) where N kg of mixture hold a kg of a gas at Tf with qf, in air at T, q, p */
  function mist(N        , Tf        , qf        , a     )         {
    const Tm = a.T + (Tf - a.T) / N, qm = a.q + (qf - a.q) / N, es = esat(Tm), qs = .622 * es / (a.p - .378 * es);
    if (qm <= qs) return 0;
    const dqs = qs * 17.67 * 243.5 / ((Tm - 29.65) * (Tm - 29.65));
    return (qm - qs) / (1 + LV / CP * dqs);
  }

  /* Smoke laid along a stretch the flame took this step, from (x0, y0, z0) to (x1, y1, z1): `grams` of it, into the
     trail the owner holds (made the first time: owner.tr). `kind` says what made it, for its colour; `o` how its source
     lays it, when not as a flare does. */
  function lay(sim     , owner     , kind        , x0        , y0        , z0        , x1        , y1        , z1        , grams        , dt        , o             ) {
    if (AL.on !== true || !(grams > 0)) return;
    const A = of(sim);
    let tr        = owner.tr;
    if (!tr) {
      tr = owner.tr = { id: A.next++, kind, puffs: [], last: sim.time, s0: o && o.s0 ? o.s0 : AL.s0, k0: o && o.k0 != null ? o.k0 : AL.K0, every: o && o.every ? o.every : 0, wt: -1e9, wx: 0, wy: 0, wz: 0, c3: 0, held: !!(o && o.held), tick: o && o.tick ? o.tick : 0, acc: 0, moved: sim.time,
        steam: !!(o && o.flue && BR.on === true), stove: o && o.stove || 0, z0: z0, gas: o && o.flue || 0 };
      /* trails with a tick of their own take their turns spread over it */
      if (tr.tick > 0) tr.acc = (tr.id % 4) / 4 * tr.tick;
      if (o && o.thermal) tr.th = o.thermal;
      if (o && o.colour) tr.col = o.colour;
      A.trails.push(tr);
    }
    tr.last = sim.time;
    const seg = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.min(8, Math.max(1, Math.ceil(seg / AL.gap))), s2 = tr.s0 * tr.s0, fl = o && o.flue ? o.flue * dt / n : 0;
    for (let i = 1; i <= n; i++) {
      const f = i / n;
      tr.puffs.push({ x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, z: z0 + (z1 - z0) * f, s2, m: grams / n, born: sim.time - dt * (1 - f), v: AL.lift[0] * DM.exp(-dt * (1 - f) / AL.lift[1]), f: fl, sc: 0, k: o && o.kappa ? o.kappa : AL.kappa });
    }
  }

  /* (Lived in) A fire lit under a chimney whose pot is at (x, y, z): `rate` grams of smoke a second, from the cold (0
     mild, 1 a hard frost) and the stove's own draw (0 drawing well, 1 smouldering) when no rate is given. */
  function chimney(sim     , x        , y        , z        , cold        , draw        , rate         )               {
    if (AL.on !== true || CH.on !== true) return null;
    const b = CH.burn[0] + (CH.burn[1] - CH.burn[0]) * cold, q = rate != null ? rate : b * (CH.pm[0] + (CH.pm[1] - CH.pm[0]) * draw) / 3600;
    if (!(q > 0)) return null;
    /* (Breath) its flue gas (kg/s) and that gas's water (kg/kg) and warmth (K), from the wood burnt (kg an hour as burnt)
       and how well the stove draws */
    const kind = Math.round(draw * (BR.kinds - 1)), gas = b / 3600 * gasOf(kind);
    const opts             = { s0: CH.s0, k0: CH.k0, every: CH.every, held: true, tick: CH.tick, flue: gas, stove: kind, kappa: CH.kappa };
    const c        = { x, y, z, rate: q, tr: null, d: 0, t: 0, wt: -1e9, u: CH.still, opts };
    of(sim).stacks.push(c);
    return c;
  }
  /* each pot lays a puff when the air has carried its last `gap` widths along: what came out since */
  function stacks(sim     , A     , dt        ) {
    const gap = CH.gap * CH.s0;
    for (const c of A.stacks           ) {
      /* the wind at the pot: its own trail's, a few metres off, once it has one; else asked */
      const tr = c.tr;
      if (tr && tr.wt > -1e8) c.u = Math.max(CH.still, Math.hypot(tr.wx, tr.wy));
      else if (sim.time - c.wt >= CH.every) {
        const W = sim.windAt ? sim.windAt(c.x, c.y, Math.max(.5, c.z - ground(sim, c.x, c.y)), sim.time) : sim.wind;
        c.u = Math.max(CH.still, W ? Math.hypot(W.x || 0, W.y || 0) : 0);c.wt = sim.time;
      }
      c.t += dt;c.d += c.u * dt;
      if (c.d >= gap) { lay(sim, c, 'chimney', c.x, c.y, c.z, c.x, c.y, c.z, c.rate * c.t, c.t, c.opts);c.d = 0;c.t = 0; }
    }
  }

  function step(sim     , dt        ) {
    const A = sim.aloft;
    if (!A) return;
    if (A.stacks && A.stacks.length) stacks(sim, A, dt);
    if (!A.trails.length) return;
    let w = 0;
    const cool = DM.exp(-dt / AL.lift[1]);
    for (const tr of A.trails           ) {
      const P = tr.puffs;
      /* a trail with a tick of its own moves on its turn by the time since its last */
      let tdt = dt, cl = cool, prev = Infinity;
      if (tr.tick > 0) {
        tr.acc += dt;
        if (tr.acc < tr.tick) { A.trails[w++] = tr;continue; }
        tdt = tr.acc;tr.acc = 0;cl = DM.exp(-tdt / AL.lift[1]);prev = tr.moved;tr.moved = sim.time;
      }
      if (P.length) {
        /* the wind where the trail is (once a trail: it is a few hundred metres at most), asked each step or each
           `every` seconds */
        if (sim.time - tr.wt >= tr.every) {
          const q = P[P.length >> 1], g0 = ground(sim, q.x, q.y), W = sim.windAt ? sim.windAt(q.x, q.y, Math.max(.5, q.z - g0), sim.time) : sim.wind;
          tr.wx = W ? W.x || 0 : 0;tr.wy = W ? W.y || 0 : 0;tr.wz = W ? W.z || 0 : 0;tr.wt = sim.time;
          tr.c3 = AL.rich * Math.cbrt(AL.eps[0] + AL.eps[1] * (tr.wx * tr.wx + tr.wy * tr.wy));
        }
        const wx = tr.wx, wy = tr.wy, wz = tr.wz, c3 = tr.c3;
        /* (Breath) a fire's plume: its buoyancy flux in the air of the minute, its top in stable air */
        let Fb = 0, Fc = 0, hTop = Infinity, uu = 0;
        if (tr.steam && tr.gas > 0) {
          const a = airOf(sim);uu = Math.hypot(wx, wy);
          Fb = 9.81 * tr.gas * Math.max(0, flueTOf(tr.stove) - a.T) / (Math.PI * a.rho * a.T);Fc = Math.cbrt(Fb);
          if (a.N2 > 1e-7) hTop = uu < 1 ? BR.calm * Math.pow(Fb, .25) * Math.pow(a.N2, -.375) : BR.windy * Math.cbrt(Fb / (uu * a.N2));
        }
        /* (Bursts) a burst's thermal: where its cap has risen to by now, z = (B / (pi alpha^3))^(1/4) t^(1/2) (Morton, Taylor
           and Turner: a bubble of buoyancy B whose radius grows as alpha z, its momentum with half again its own volume of
           air carried along, given B t), no higher than stable air lets it (2.8 (B / N^2)^(1/4), EST from Briggs' plume
           tops); each puff f of the way up to it and as wide as the bubble is there (its radius alpha z, as a soft
           puff's two sigmas) */
        const th = tr.th;
        let zr = 0;
        if (th) {
          const t = Math.max(0, sim.time - th.t0), a = airOf(sim), top = a.N2 > 1e-7 ? 2.8 * Math.pow(th.B / a.N2, .25) : Infinity;
          zr = Math.min(top, Math.pow(th.B / (Math.PI * th.alpha * th.alpha * th.alpha), .25) * Math.sqrt(t));
        }
        for (const p of P) {
          let v = p.v;
          if (v === undefined) v = AL.lift[0] * DM.exp(-(sim.time - p.born) / AL.lift[1]);
          if (th) {
            v = 0;
            const zt = th.z0 + th.f * zr, b = th.alpha * zr * th.w / 2;
            if (p.z < zt) p.z = zt;
            if (p.s2 < b * b) p.s2 = b * b;
          }
          /* a puff laid since its trail's last turn goes on from when it was laid */
          let pdt = tdt, pc = cl;
          if (p.born > prev) { pdt = Math.max(0, sim.time - p.born);pc = pdt === tdt ? cl : DM.exp(-pdt / AL.lift[1]); }
          if (Fb > 0) {
            /* its rise: the column's in still air (under 1 m/s, as Briggs takes it), else the lesser of the column's and
               the bent plume's; none past its top */
            const hz = p.z - tr.z0, age = Math.max(.05, sim.time - p.born), wc = BR.mtt * Math.cbrt(Fb / Math.max(.2, hz));
            v = hz >= hTop ? 0 : uu < 1 ? wc : Math.min(wc, BR.bent * Fc / Math.cbrt(uu * age));
          }
          p.x += wx * pdt;p.y += wy * pdt;p.z += (wz + v) * pdt;p.v = v * pc;
          p.s2 += 2 * (tr.k0 + c3 * Math.cbrt(p.s2 * p.s2)) * pdt;
        }
        /* (Breath) the mist through each puff of a fire's plume */
        if (tr.steam) steamOf(sim, tr, P);
        /* which are still seen (its own, else with its neighbours'), then kept in their order */
        if (KEEP.length < P.length) KEEP = new Uint8Array(P.length * 2);
        for (let i = 0; i < P.length; i++) {
          const p = P[i];let t = tau(p) + BR.kappaW * (p.sc || 0);
          if (t < AL.gone && i > 0) t += near(P[i - 1], p);
          if (t < AL.gone && i + 1 < P.length) t += near(P[i + 1], p);
          KEEP[i] = t >= AL.gone ? 1 : 0;
        }
        let k = 0;
        for (let i = 0; i < P.length; i++) if (KEEP[i]) P[k++] = P[i];
        P.length = k;
        if (P.length > 1) {
          let j = 0;
          for (let i = 1; i < P.length; i++) {
            const a = P[j], b = P[i];
            const g2 = (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) + (a.z - b.z) * (a.z - b.z), M = a.m + b.m;
            if (g2 < Math.min(a.s2, b.s2) * (tr.steam ? CH.merge : AL.merge)) {
              const fa = a.m / M, fb = b.m / M;
              a.x = a.x * fa + b.x * fb;a.y = a.y * fa + b.y * fb;a.z = a.z * fa + b.z * fb;
              a.s2 = a.s2 * fa + b.s2 * fb + fa * fb * g2 / 3;a.m = M;a.born = Math.min(a.born, b.born);a.v = Math.min(a.v, b.v);a.f = (a.f || 0) + (b.f || 0);
            } else P[++j] = b;
          }
          P.length = j + 1;
        }
      }
      /* a trail is kept while it has smoke, or while its flame may still lay more (a step's grace), or its pot is lit */
      if (P.length || tr.held || sim.time - tr.last < 1) A.trails[w++] = tr;
    }
    A.trails.length = w;
  }
  /* (Breath) A kind of stove (0 drawing best .. kinds - 1 smouldering): its draw, and a kilogramme of its wood's flue gas
     (kg, wood and air) with that gas's water (kg/kg) and warmth (K) */
  const drawOf = (k        )         => k / Math.max(1, BR.kinds - 1);
  function gasOf(k        )         { const d = drawOf(k), wet = BR.wet[0] + (BR.wet[1] - BR.wet[0]) * d; return 1 + (1 - wet) * BR.air * (BR.excess[0] + (BR.excess[1] - BR.excess[0]) * (1 - d)); }
  function waterOf(k        )         { const d = drawOf(k), wet = BR.wet[0] + (BR.wet[1] - BR.wet[0]) * d; return ((1 - wet) * BR.hw + wet) / gasOf(k); }
  const flueTOf = (k        )         => BR.flueT[0] + (BR.flueT[1] - BR.flueT[0]) * drawOf(k);
  /* A plume's mist on its turn: the column of mist a line through a puff's middle meets, sigma rho times the sum over u of
     L at the dilution N0 e^(u^2/2) there (u = 0, 0.5 .. 3 sigmas); that sum is the kind's table on N0, made again when
     the air is read again, so each puff reads it once */
  const U = [0, .5, 1, 1.5, 2, 2.5, 3], UW = [.5, 1, 1, 1, 1, 1, .5], UE = U.map(u => Math.exp(u * u / 2));
  const NT = 64, N_LO = 1.5, N_HI = 6000, LN_LO = Math.log(N_LO), LN_SPAN = Math.log(N_HI / N_LO);
  function mistTab(A     , k        , a     )          {
    let M          = A.mist[k];
    if (M && M.t === a.t) return M;
    if (!M) M = A.mist[k] = { t: -1e9, nHi: 0, tab: new Float64Array(NT) };
    M.t = a.t;M.nHi = 0;
    const Tf = flueTOf(k), qf = waterOf(k);
    for (let N = N_LO; N < N_HI; N *= 1.1) if (mist(N, Tf, qf, a) > 0) M.nHi = N;
    for (let i = 0; i < NT; i++) {
      const N0 = N_LO * Math.exp(LN_SPAN * i / (NT - 1));let s = 0;
      if (N0 <= M.nHi) for (let j = 0; j < U.length; j++) { const N = N0 * UE[j];if (N > M.nHi) break;s += UW[j] * mist(N, Tf, qf, a); }
      M.tab[i] = s;
    }
    return M;
  }
  function steamOf(sim     , tr       , P        ) {
    const a = airOf(sim), M = mistTab(sim.aloft, tr.stove, a);
    if (!(M.nHi > 0)) { for (const p of P) p.sc = 0;return; }
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      /* the flue gas at its middle (kg/m^3): its own and its neighbours' there */
      let c = (p.f || 0) / (G3 * p.s2 * Math.sqrt(p.s2));
      if (i > 0) c += gasAt(P[i - 1], p);
      if (i + 1 < P.length) c += gasAt(P[i + 1], p);
      const N0 = c > 0 ? 1 + a.rho / c : Infinity;
      if (!(N0 <= M.nHi)) { p.sc = 0;continue; }
      const x = Math.max(0, Math.min(NT - 1.000001, (Math.log(N0) - LN_LO) / LN_SPAN * (NT - 1))), i0 = x | 0, fr = x - i0;
      p.sc = a.rho * Math.sqrt(p.s2) * (M.tab[i0] * (1 - fr) + M.tab[i0 + 1] * fr);
    }
  }
  /* puff q's flue gas at p's middle (kg/m^3) */
  function gasAt(q      , p      )         {
    if (!q.f) return 0;
    const d2 = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y) + (q.z - p.z) * (q.z - p.z);
    return q.f / (G3 * q.s2 * Math.sqrt(q.s2)) * DM.exp(-d2 / (2 * q.s2));
  }
  /* how much a puff dims a line through its middle */
  function tau(p      )         { return (p.k || AL.kappa) * p.m / (2 * Math.PI * p.s2); }
  /* (Breath) and its mist */
  function steamTau(p      )         { return BR.kappaW * (p.sc || 0); }
  /* how much puff q dims a line through p's middle: its column there, d from its own middle */
  function near(q      , p      )         {
    const d2 = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y) + (q.z - p.z) * (q.z - p.z);
    return tau(q) * DM.exp(-d2 / (2 * q.s2));
  }
  let KEEP = new Uint8Array(64);

  if (root.CinderEngine) {
    root.CinderEngine.system({
      name: 'aloft.smoke',
      reads: ['aloft'], writes: ['aloft'],
      phase: 'start',
      when: (sim     ) => !!sim.aloft && (sim.aloft.trails.length > 0 || (sim.aloft.stacks && sim.aloft.stacks.length > 0)),
      run(sim     , dt        ) { step(sim, dt); },
    });
  }

  root.CinderAloft = { model: AL, chimneyModel: CH, breathModel: BR, lay, step, tau, steamTau, of, chimney, airOf, mist };
  if (typeof module !== 'undefined') module.exports = root.CinderAloft;
})(typeof globalThis !== 'undefined' ? globalThis : this);
