/* GENERATED from src/trail.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Breaking trail: a man walks in the snow, and the snow keeps where he walked.

   Snow 7.77 laid the snow as the wind left it and made it the ground everyone meets, but a man crossed 30 cm of it as he
   crosses a lawn: the same pace, the same cost, and nothing behind him. Snow is not so. Each step presses it down under
   the sole until it bears him; the next man who puts his foot in that print presses little more; a file of men leaves
   a trough the rest walk in, and the man in front breaks the trail for them all. So the battle now has it:

     A FOOTFALL     his stride (locomotion.js: its phase and its steps a second, 1.0 + 0.55 v) puts a foot down each
                    step, left and right of his way by `gauge`, along the way he is going.
     WHERE HE PUTS IT  a man in snow steps in a print he sees within reach of his foot (`reach`, aside or along) rather
                    than in fresh snow: the deepest pressed of the five places, his own first if none is deeper. A
                    file of men so comes to walk one trail, which the drawing shows and the next man reads.
     HOW FAR IT GOES DOWN  a plate the sole's size carrying his weight and his load, in the battle's one snow, by the
                    law the wheels sink by (chassis-ground.ts GM.footIn: Bekker's plate in Harrison's snow, packed at
                    most 0.7 of its depth). A man of 80 kg with 24 kg on him goes down 28 cm where the snow is deep, to
                    0.7 of it where it is shallower; in a print already pressed he goes down as far and presses only
                    what it sprang back and what his own load adds. What he pressed is kept where he pressed it, in the
                    battle's record of pressed ground (P.rutAt, a quarter metre a cell), which the wheels read too.
     WHAT IT COSTS  Pandolf's equation, effort.js, with the terrain factor for snow by the depth a step presses, eta =
                    0.0005 z^3 + 0.0001 z^2 + 0.1072 z + 1.2604, z in cm (Richmond, Potter, Looney and Santee 2019,
                    "Terrain coefficients for predicting energy costs of walking over snow", Applied Ergonomics 74:
                    48-54, fitted to the U.S. Army's measured walks in snow; 1.26 at nought is a packed trail). Breaking
                    16 cm of fresh snow is 5.1; following in a print pressed before him (what it sprang back, 1.6 cm)
                    1.4.
     HIS PACE       a pace is an effort, not a speed (EST): in snow he keeps the power his pace costs him on firm
                    ground, so walking his speed falls as one over the square root of eta (Pandolf's walking term goes
                    as eta V^2), and at a run by the same balance through effort.js's running cost. Breaking 16 cm he
                    walks at 0.45 of his pace, following in the trail at 0.84; a metre broken costs him the same watts
                    for longer, 2.2 times the energy of a metre walked in the trail behind him.
     HIS WAY        the route search prices a metre of snow by the time it costs at his pace (sqrt(eta) - 1 metres of
                    firm walking), a trail by what a step in it would press: a man goes round a drift when the way round
                    is shorter in time, and along a broken trail rather than beside it (operations.js THE CONTRACT: a
                    layer, a number for the cell stepped into).
     THE GROUND     where snow lies he walks on 'snow' (locomotion.js surfaceAt), a boot's grip on it 0.35 (EST), so
                    his starts and cuts are a snow-walker's.
     WHEELS         a wheel on soft ground sinks by the snow where it is, not the day's mean (chassis-ground.ts): the
                    deep lee bogs a lorry that the crust carries.

   Men stand on the snow's surface as the battle lays it; the print is pressed below it (the drawing shows the trough,
   gl-core.js). A man crawling, a man lying, a man carried leaves no print here. S.trailModel.on false: none of this,
   and the battle is as before. EST unless cited. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype, DM = root.CinderDMath;
  const TR      = S.trailModel = {
    on: true,
    sole: [0.11, 0.3],        // m: a boot's sole, its width and length (EST: a size 9 or 10 combat boot)
    gauge: 0.08,              // m: each foot's line out from his way (EST: a step width of 16 cm, wider in snow than on a road)
    reach: 0.25,              // m: how far aside or along he will put a foot to step in a print (EST: a quarter of a step)
    min: 0.02,                // m: snow shallower than this is walked as the ground under it
    eta: [0.0005, 0.0001, 0.1072, 1.2604],   // Richmond et al. 2019: eta = a z^3 + b z^2 + c z + d, z the depth a step presses (cm)
    settle: 1 / 3,            // the share of a new step in his pace's terrain factor (EST: his pace follows the last three steps)
    mu: 0.35,                 // a boot's grip on snow (EST: rubber on cold snow 0.2 to 0.5; walking needs about 0.2)
    wade: 0.35,               // m: (Over the snow 7.281) a step's length wading, slower than a stride is counted (EST: a short step)
    stats: { feet: 0, broke: 0, followed: 0, deepest: 0 }
  };
  /* this edition's switches (harness/proof.cjs SWITCHES_OFF=@trail): the walk in the snow, and last year's grass through it (sward.js) */
  {const L = S.trailSwitches || (S.trailSwitches = []); for (const n of ['trailModel', 'stalkModel']) if (!L.includes(n)) L.push(n);}
  const GM = S.chassisGround;
  /* the step's terrain factor by the depth it pressed (cm) */
  const etaOf = (z        )         => { const A = TR.eta; return ((A[0] * z + A[1]) * z + A[2]) * z + A[3]; };
  TR.etaOf = etaOf;
  /* the snow's surface: a boot's grip, and a packed trail's eta when nothing better is known */
  if (S.surfaceModel) S.surfaceModel.snow = { mu: TR.mu, eta: TR.eta[3] };
  const on = (sim     ) => TR.on === true && !!sim.snow && !!GM && !!GM.footIn && !!S.snowFieldAt;

  /* ---- what his steps press, kept by the metre for the route search ------------------------------------------------- */
  /* the deepest a foot has pressed in each metre square (the route search's lattice), for this battle and its map */
  const TROD = new WeakMap                                           ();
  const key1 = (x        , y        )         => (Math.floor(x) + 16384) * 32768 + Math.floor(y) + 16384;
  function trod(sim     )                      {
    let T = TROD.get(sim);
    if (!T || T.map !== sim.map) { T = { map: sim.map, m: new Map() }; TROD.set(sim, T); }
    return T.m;
  }
  /* (Over the snow 7.281) what he stands on in the snow: his boots' soles, or what his unit gave him for it and he has on
     (oversnow.ts: snowshoes, skis), each a plate of its own size in the same law */
  const BOOT = { kind: 'boot', b: 0.11, l: 0.3 };
  function plateOf(u     )      {
    const K = S.snowKitModel, k = u && u.snowKit;
    if (K && K.on === true && k && k.worn) { const d = K.kinds[k.kind]; if (d) return d; }
    BOOT.b = TR.sole[0]; BOOT.l = TR.sole[1];
    return BOOT;
  }
  TR.plateOf = plateOf;
  /* what his two ski tracks cost to press, N, from one ski's press: each ski bears his whole weight in its glide, so each
     track is pressed as this one was */
  const skiR = (f     , Wk        )         => 2 * f.rr * Wk * 1000;
  /* his weight on one foot (kN): his body and what he carries (locomotion.js keeps their sum as his mass) */
  function loadKN(u     )         {
    const c = u._lcap, m = c && c.mass > 0 ? c.mass : 104;
    return m * 9.81 / 1000;
  }

  /* ---- a footfall --------------------------------------------------------------------------------------------------- */
  const CAND = [0, 0, 1, 0, -1, 0, 0, 1, 0, -1];   // his own place, aside either way, ahead and behind (units of reach)
  function footfall(sim     , u     )       {
    const F = sim.snow;
    if (!(S.snowFieldAt(F, u.x, u.y) > TR.min)) { u._snowEta = 0; return; }
    const n = (u._snowFeet | 0) + 1; u._snowFeet = n;
    const vx = u._vx || 0, vy = u._vy || 0, sp = Math.sqrt(vx * vx + vy * vy);
    let ux = 1, uy = 0;
    if (sp > 0.05) { ux = vx / sp; uy = vy / sp; }
    else { const a = u.facing != null ? u.facing : u.angle || 0; ux = DM.cos(a); uy = DM.sin(a); }
    const side = n & 1 ? 1 : -1, nx = -uy * side, ny = ux * side;
    const x0 = u.x + nx * TR.gauge, y0 = u.y + ny * TR.gauge, r = TR.reach;
    /* where he puts it: the deepest print within reach, his own place unless another is deeper by a centimetre */
    let bx = x0, by = y0, bz = sim.rutAt(x0, y0);
    for (let c = 2; c < CAND.length; c += 2) {
      const a = CAND[c] * r, b = CAND[c + 1] * r, x = x0 + nx * a + ux * b, y = y0 + ny * a + uy * b, z = sim.rutAt(x, y);
      if (z > bz + 0.01) { bx = x; by = y; bz = z; }
    }
    const D = S.snowFieldAt(F, bx, by), pl = plateOf(u), Wk = loadKN(u);
    const f = GM.footIn(sim, bx, by, ux, uy, Wk, pl.b, pl.l, D);
    /* his pace settles over a few steps, not each one (EST: a third of the new step in it), so a deep print does not jerk
       him to a stop and a shallow one start him again */
    const e1 = etaOf(f.dz * 100), e0 = u._snowEta;
    u._snowEta = e0 > 1 ? e0 + (e1 - e0) * TR.settle : e1;
    /* (Over the snow 7.281) on skis, what his tracks cost him to press is his snow, settled the same way */
    if (pl.kind === 'ski') { const r1 = skiR(f, Wk), r0 = u._skiR; u._skiR = r0 > 0 ? r0 + (r1 - r0) * TR.settle : r1; }
    const T = trod(sim), k = key1(bx, by), t0 = T.get(k);
    if (t0 === undefined || f.z > t0) T.set(k, f.z);
    const st = TR.stats; st.feet++;
    if (f.dz > 0.02) st.broke++; else if (f.z0 > 0) st.followed++;
    if (f.z > st.deepest) st.deepest = f.z;
  }
  /* what a step where he stands would cost, before he has taken one there */
  function etaHere(sim     , u     )         {
    const D = S.snowFieldAt(sim.snow, u.x, u.y);
    if (!(D > TR.min)) { u._skiR = 0; return 0; }
    const pl = plateOf(u), Wk = loadKN(u), f = GM.footSink(sim, u.x, u.y, Wk, pl.b, pl.l, D);
    u._skiR = pl.kind === 'ski' ? skiR(f, Wk) : 0;
    return etaOf(f.dz * 100);
  }

  /* ---- his pace: the power his pace costs on firm ground, kept ------------------------------------------------------ */
  /* effort.js's cost of going at V (W metabolic, the standard man under L kg) on ground of terrain factor e, up a grade
     of G % (Pandolf's climb, e (W + L) 0.35 V G: the snow makes a climb dearer as it makes the level) */
  function powerAt(e        , V        , W        , L        , G        )         {
    const EM = S.effortModel, stand = 1.5 * W + 2 * (W + L) * (L / W) * (L / W), climb = e * (W + L) * 0.35 * V * G;
    const walk = stand + e * (W + L) * 1.5 * V * V + climb;
    if (V <= EM.walkTo) return walk;
    const run = 1.5 * W + e * EM.run * (W + L) * V + climb;
    if (V >= EM.runFrom) return run;
    return walk + (run - walk) * (V - EM.walkTo) / (EM.runFrom - EM.walkTo);
  }
  /* the share of his pace V0 (m/s, on firm ground at this grade) he keeps on ground of factor e up G %: the speed whose
     cost there is what V0 costs on firm ground. At a walk the root of e (1.5 V^2 + 0.35 G V) = 1.5 V0^2 + 0.35 G V0, which on
     the level is 1 / sqrt(e); faster, found by halving (the cost rises with the speed) */
  function paceIn(e        , V0        , L        , G        )         {
    const EM = S.effortModel;
    if (!EM) return 1 / Math.sqrt(e);
    if (V0 <= EM.walkTo) {
      if (!(G > 0)) return 1 / Math.sqrt(e);
      const a = 1.5 * e, b = 0.35 * e * G, c = 1.5 * V0 * V0 + 0.35 * G * V0;
      return (-b + Math.sqrt(b * b + 4 * a * c)) / (2 * a) / V0;
    }
    const W = EM.std, P0 = powerAt(1, V0, W, L, G);
    let lo = 0, hi = V0;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (powerAt(e, m, W, L, G) < P0) lo = m; else hi = m; }
    return lo / V0;
  }
  TR.paceIn = paceIn;

  /* ---- the hooks ---------------------------------------------------------------------------------------------------- */
  /* a step: after his legs have moved him, a foot down each time his stride's phase comes round */
  const baseMove = P.moveMan;
  if (baseMove) P.moveMan = function (           u     , dt        ) {
    if (!on(this) || u.vehicle || u.zombie) return baseMove.call(this, u, dt);
    const ph0 = u._stride, x0 = u.x, y0 = u.y;
    const r = baseMove.call(this, u, dt);
    if (u._pr !== 'prone' && !u.thrown && !u.inBed && (u.mounted == null || u.mounted === false)) {
      if (u._strideHz > 0) { if (u._stride < ph0) footfall(this, u); }
      /* (Over the snow 7.281) slower than his stride is counted (locomotion.ts LOCO.stride.still, 0.15 m/s) he still treads:
         a foot down each short step's length he goes. Wading deep snow a man goes slower than that, and with no step he
         never read the snow under him again: not his own track, not another's he came into, not the snowshoes he had put
         on; his pace stayed what his first step had made it */
      else {
        const d = Math.sqrt((u.x - x0) * (u.x - x0) + (u.y - y0) * (u.y - y0));
        if (d > 0) { const w = (u._snowWade || 0) + d; if (w >= TR.wade) { u._snowWade = 0; footfall(this, u); } else u._snowWade = w; }
      }
    }
    return r;
  };
  /* (Over the snow 7.281) ON SKIS his pace is the ski law's (effort.ts S.skiSpeed), at the effort his pace is: the power it
     costs him walking on firm level ground. A skier's slope is the ski law's, so the walker's (Tobler's, in the chain
     beneath: battlefield.ts movementFactor, by the rise to his next point) is taken back out first. Up, his skins hold
     to their grade and no steeper (oversnow.ts: he is not sent up steeper on skis, and takes them off for it); down, he
     goes no faster than he can hold (S.skiControl). */
  function skiFactor(sim     , u     , f        )         {
    const p = u.path && u.path[0];
    let s = 0, G = 0;
    if (p && sim.heightAt) {
      const dx = p.x - u.x, dy = p.y - u.y, d = Math.sqrt(dx * dx + dy * dy), h0 = sim.heightAt(u.x, u.y);
      s = (sim.heightAt(p.x, p.y) - h0) / Math.max(0.1, d);
      if (d > 0.05) G = 100 * (sim.heightAt(u.x + dx / d, u.y + dy / d) - h0);
    }
    const sw = S.slopeWalk ? S.slopeWalk(s) : 1, f0 = sw > 1e-6 ? f / sw : f, V0 = 1.7 * f0;
    if (!(V0 > 0.01)) return f;
    const EM = S.effortModel, W = EM ? EM.std : 80, L = sim.locoLoad ? Math.max(0, sim.locoLoad(u) || 0) : 24;
    if (u._skiR === undefined) u._snowEta = etaHere(sim, u);
    const K = S.skiState(sim, u), R = u._skiR > 0 ? u._skiR : 0;
    /* steeper up than his skins hold, or down than he can ski: side-stepped (oversnow.ts S.skiSideSpeed), his skis across
       the slope (u._skiSide: his trunk turns along it, oversnow.ts bodyWant, and he is drawn stepping sideways) */
    u._skiSide = G > 100 * K.hold || -G > 100 * K.down;
    if (u._skiSide) return f0 * Math.min(1, S.skiSideSpeed(sim, u, G / 100, R) / V0);
    let V = S.skiSpeed(W, L, powerAt(1, V0, W, L, 0), G, K.mu, R, K.tech, K.rifle);
    const Vc = S.skiControl(sim, u, G);
    if (V > Vc) V = Vc;
    return f0 * V / V0;
  }
  /* his pace in the snow */
  const baseMF = P.movementFactor;
  P.movementFactor = function (           u     ) {
    const f = baseMF.call(this, u);
    if (!on(this) || !u || u.vehicle || u.zombie || u._pr === 'prone' || !(f > 0)) return f;
    const pl = plateOf(u);
    if (pl.kind === 'ski' && S.skiState) return skiFactor(this, u, f);
    let e = u._snowEta;
    if (e === undefined) e = u._snowEta = etaHere(this, u);
    /* (Over the snow 7.281) snowshoes on his feet are paid for in every step, snow or not: a kilogram on the feet costs
       as several on the back (oversnow.ts S.footKg), so his ground's factor is the dearer by his feet's share */
    /* (Footing 7.282) and crampons on his boots (steep.ts) */
    const Lf = (pl.kind === 'shoe' || (u.climbKit && u.climbKit.worn)) && S.footKg ? S.footKg(u) : 0;
    if (!(e > 1) && !(Lf > 0)) return f;
    const L = this.locoLoad ? Math.max(0, this.locoLoad(u) || 0) : 24;
    if (Lf > 0) { const W = S.effortModel ? S.effortModel.std : 80; e = Math.max(1, e) * (W + L + Lf) / (W + L); }
    /* the grade up his way, as effort.js reads it: a metre ahead toward his next point, down counted as the level */
    let G = 0;
    const p = u.path && u.path[0];
    if (p && this.heightAt) {
      const dx = p.x - u.x, dy = p.y - u.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 0.05) { G = 100 * (this.heightAt(u.x + dx / d, u.y + dy / d) - this.heightAt(u.x, u.y)); G = G < 0 ? 0 : G > 40 ? 40 : G; }
    }
    return f * paceIn(e, 1.7 * f, L, G);
  };
  /* the ground he walks on */
  const baseSurf = P.surfaceAt;
  if (baseSurf) P.surfaceAt = function (           x        , y        ) {
    const s = baseSurf.call(this, x, y);
    return s === 'dry' && on(this) && S.snowFieldAt(this.snow, x, y) > TR.min ? 'snow' : s;
  };
  /* his way: a metre of snow priced by the time it costs at a walk, a trail by what a step in it would press.
     (Over the snow 7.281) By his own plate: a snowshoe's shallower print, and its weight on his feet (the root of the
     dearer factor, as his pace has it); on skis, the time his tracks' pressing costs him over a packed track at his own
     pace (oversnow.ts S.skiWay: V on a packed track over V here, less one) */
  const BOOT_WAY = { plate: BOOT, foot: 1, ski: null        };
  function wayOf(sim     , u     )      {
    const pl = u ? plateOf(u) : BOOT;
    if (pl.kind === 'ski' && S.skiWay) return S.skiWay(sim, u, pl);
    if (pl.kind === 'shoe' && S.footKg) {
      const W = S.effortModel ? S.effortModel.std : 80, L = sim.locoLoad ? Math.max(0, sim.locoLoad(u) || 0) : 24;
      return { plate: pl, foot: (W + L + S.footKg(u)) / (W + L), ski: null };
    }
    BOOT.b = TR.sole[0]; BOOT.l = TR.sole[1];
    return BOOT_WAY;
  }
  function cellCost(sim     , x        , y        , Wk        , T                     , G     )         {
    const D = S.snowFieldAt(sim.snow, x, y);
    if (!(D > TR.min)) return G.foot > 1 ? Math.sqrt(G.foot) - 1 : 0;
    const t = T.size ? T.get(key1(x, y)) : undefined, pl = G.plate;
    const f = GM.footSink(sim, x, y, Wk, pl.b, pl.l, D, t ? t * (1 - GM.rut.rebound) : 0);
    if (G.ski) return G.ski(skiR(f, Wk));
    return Math.sqrt(etaOf(f.dz * 100) * G.foot) - 1;
  }
  const innerRC = P.routeCost;
  if (innerRC) {
    const rc      = function (           u     , a     , b     , vehicle     ) {
      const c = innerRC.call(this, u, a, b, vehicle);
      if (vehicle || !on(this)) return c;
      const m = u && u.as || u;   // a section's way, priced for its man (ai-section.ts sectionRoute)
      return c + cellCost(this, b.x, b.y, m ? loadKN(m) : 1.02, trod(this), wayOf(this, m));
    };
    rc.layer = {
      trail: true,   // the snow's (a test finding the layer under it steps past)
      inner: innerRC,
      prepare(           u     , vehicle     ) {
        if (vehicle || !on(this)) return null;
        const m = u && u.as || u, self = this, Wk = m ? loadKN(m) : 1.02, T = trod(this), G = wayOf(this, m);
        return function (x        , y        ) { return cellCost(self, x, y, Wk, T, G); };
      }
    };
    P.routeCost = rc;
  }
  /* (By the cleared way 7.350) The same price for a way found by another search than the battle's (places.ts: the people
     of a place, on its own half-metre grid of what is solid): the snow's price of the cell at (x, y) for this man by what
     is on his feet, in metres of firm walking added to a metre, as cellCost has it above. No man given, a man of the
     standard weight in his boots. `lying`: the snow as it lies, whatever has been trodden into it since (a price that can
     be kept by the cell). Null where no snow lies or the model is off: the ground has no price. */
  const UNTROD = new Map                ();
  TR.wayCost = function (sim     , u     , lying          )                                            {
    if (!on(sim)) return null;
    const m = u && u.as || u, Wk = m ? loadKN(m) : 1.02, T = lying ? UNTROD : trod(sim), G = wayOf(sim, m);
    return function (x        , y        )         { return cellCost(sim, x, y, Wk, T, G); };
  };
  /* for whoever reads the snow's record by the metre (the tests, the gallery) */
  P.trodAt = function (           x        , y        )         { const T = TROD.get(this); return T && T.map === this.map ? T.m.get(key1(x, y)) || 0 : 0; };
})(typeof globalThis !== 'undefined' ? globalThis : this);
