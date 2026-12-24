/* GENERATED from src/craters.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* craters.ts (Incoming 7.264): a burst digs the ground it bursts on.

   Until now a shell, a bomb or a grenade bursting on the ground left a dark disc drawn on it (ground-marks.js scorch) and
   the ground as it was: a man went to ground in the open where a 122 mm shell had just burst, a vehicle drove level over
   where a bomb had fallen, and nobody ever lay in a shell hole because there were none. Here the burst digs a crater
   into the battle's own ground (its relief, battlefield.js: the features heightAt sums), as big as its charge digs it in
   what it bursts on:

     THE SIZE      the apparent crater (what is left open, the fallback in it) by cube-root scaling from the charge:
                   D = 0.85 K W^(1/3) m across for W kg of TNT bursting on the surface, H = 0.3 D deep (EST: the order of
                   field data for contact bursts on medium soil: an 81 mm bomb's 0.8 kg digs some 0.8 m across, a 105 mm
                   shell's 2.3 kg 1.1 m, a 155 mm's 6.6 kg 1.6 m, a 500 lb bomb's hundred kilograms 4 m). W is the battle's
                   own charge for the burst (blast-throw.js: 0.8 k^2.2 kg for blast scale k). K is what it bursts on
                   (footing.js footingAt): soil 1 (wet to 1.15), plough 1.05, mud and marsh 1.2, sand 1.1, gravel 0.85,
                   rubble 0.8, frozen ground 0.8, a made road or setts 0.5, ice 0.5; a floor, water, a hull or a burst in
                   the air (higher than 0.6 W^(1/3) m over the ground, and a metre: the battle puts every burst on the
                   ground 0.4 m over it, where its blast is reckoned from) digs nothing, nor one too small to leave a hole
                   (under 0.45 m across: a grenade's scrape is the scorch's).
     THE SHAPE     a bowl (one hollow, H deep) and its lip: six heaps of the earth thrown out landing nearest, on a ring
                   at 1.2 of its radius, each 0.8 of its radius across, a fifth of its depth high; the ground's level is
                   crossed about its radius out. A round that came in at a slant throws more of its earth on downrange and
                   the bowl runs on that way (crater analysis reads a battery's bearing from it, FM 6-121): the bowl moved
                   on by 0.15 of its radius, a second hollow half its depth half a radius further, the heaps downrange up
                   to 1.8 times those behind.
     THE GROUND    added to the relief as ground that stays (battlefield.js KEEP: 'crater', summed on a road's bed as a
                   pothole is), so everything that reads the ground reads it: where a man stands and lies, what a line
                   of sight or a round clears, where a wheel goes, what a man under fire counts as being down in
                   (explosions.js dugIn: a crater half a metre deep is a hole). A crater in a crater digs on in it.

   (Bursts) BURIED, AND ITS GROUND TORN. A delayed round bursts in the ground (fuzes.js: p.dob m down), and a charge
   bursting under the ground digs far more than one on it: the crater's radius and depth by its depth over W^(1/3),
   lambda, rise to some two and a half times a surface burst's at about a metre a kg^(1/3) and fall away again deeper, until
   at about two it digs nothing the eye sees, a camouflet (EST: the shape of the published curves for charges buried in
   soil, Cooper, Explosives Engineering, ch. 18; TM 5-855-1): a 500 lb bomb bursting two metres down digs a hole 9 m
   across and 2.6 m deep where on the ground it dug 4 m and 1.2. And the ground it tore is not six round heaps: the
   lip is fourteen heaps of every size, the thrown earth lies in rays out to two and a half radii, thinning as it goes,
   and some falls back into the bowl in lumps; each seeded by where it is, so a crater is its own.

   (Bursts) THE GRASS. Where the burst tore the ground (its own features change the height by more than 2.5 cm) the
   battle's sward (sward.js sim.swardGrid) is bare earth with no grass standing: what a man lying there hides in, what
   his feet are on (footing.js reads the sward's kind) and what the drawing grows (ground-life.js) all say so. A sward
   built again (a new season's look) has every crater's earth put back on it.

   sim.craters keeps each for whoever draws it (gl-world.js lays its ground over it, blast-fx.js throws its earth). Every
   figure EST unless named; the field data are orders, not a table. Switched off (S.craterModel.on false), nothing is dug
   and the ground is as it was. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype;
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const CM      = S.craterModel || (S.craterModel = {});
  Object.assign(CM, {
    on: CM.on === undefined ? true : CM.on,
    k: .85, depth: .3, minD: .45, hob: .6, airFrom: 1,
    soil: { soil: 1, grass: 1, meadow: 1, forest: 1, reeds: 1.1, plough: 1.05, mud: 1.2, marsh: 1.2, sand: 1.1, gravel: .85, ballast: .85,
      pebbles: .9, rubble: .8, hard: .5, setts: .5, ice: .5 }                          ,
    wet: .15, frozen: .8, water: .3,
    lip: { n: 6, at: 1.2, r: .8, h: .216 },
    bowl: 1.25,
    slant: { shift: .15, on: .5, depth: .5, heap: .8 },
    /* (Bursts) by depth of burst: lambda (m/kg^(1/3)), the radius's and the depth's factor on a surface burst's */
    dob: [[0, 1, 1], [.25, 1.8, 1.8], [.5, 2.3, 2.4], [.8, 2.6, 2.7], [1.1, 2.6, 2.6], [1.4, 2.2, 2.0], [1.7, 1.4, 1.1], [2, 0, 0]]              ,
    torn: { lip: 14, lipAt: [1.02, 1.38], lipR: [.42, .8], lipH: [.5, 1.6], rays: [5, 9], rayAt: [1.5, 1.7, 1.9, 2.1, 2.3, 2.5], rayH: [.06, .05, .04, .03, .022, .015],
      rayR: [.26, .24, .22, .2, .18, .16],
      fall: [3, 5], fallH: .08, fallR: [.22, .38], turn: .025 },
    stats: { dug: 0, air: 0, floor: 0, water: 0, small: 0, hull: 0, camouflet: 0, buried: 0 },
  });

  /* the charge a burst of blast scale k is (blast-throw.js, the battle's one charge law), kg of TNT */
  function chargeOf(k        )         {
    const BT = S.blastThrowModel, C = BT && BT.charge ? BT.charge : { coefficient: .8, exponent: 2.2 };
    return C.coefficient * Math.pow(Math.max(.1, k), C.exponent);
  }
  /* the way the round was going as it struck (unit, or null): a fall the caller gave (a descent's angle and bearing back
     to its guns, or a velocity), else its own velocity if it is a thing that flew */
  function fallOf(p     )      {
    const f = p.fall;
    let x = 0, y = 0, z = 0;
    if (f && Number.isFinite(f.angle) && Number.isFinite(f.bearing)) { const ca = Math.cos(f.angle); x = -Math.cos(f.bearing) * ca; y = -Math.sin(f.bearing) * ca; z = -Math.sin(f.angle); }
    else if (f && Number.isFinite(f.vx)) { x = f.vx; y = f.vy || 0; z = f.vz || 0; }
    else if (Number.isFinite(p.vx) && Number.isFinite(p.vy) && Number.isFinite(p.vz)) { x = p.vx; y = p.vy; z = p.vz; }
    const l = Math.hypot(x, y, z);
    return l > 1e-6 && z < 0 ? { x: x / l, y: y / l, z: z / l } : null;
  }

  /* What a burst at p digs: null when nothing (and why, in the stats), else the crater. */
  function craterOf(sim     , p     )      {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < 0 || p.y < 0 || p.x > sim.map.w || p.y > sim.map.h) return null;
    if (p.noCrater) return null;
    if (p.vehicleHit || p.hull) { CM.stats.hull++; return null; }
    /* (Bursts) the whole charge when the fuze has said it (a delayed round's blast is only what gets out of the ground) */
    const k = clamp(p.blastScale || 1, .1, 20), W = Number.isFinite(p.charge) ? p.charge : chargeOf(k), w3 = Math.cbrt(W);
    const g = sim.heightAt ? sim.heightAt(p.x, p.y) || 0 : 0;
    if (Number.isFinite(p.z) && p.z - g > Math.max(CM.airFrom, CM.hob * w3)) { CM.stats.air++; return null; }
    const f = sim.footingAt ? sim.footingAt(p.x, p.y) : { ground: 'soil', wet: .3, frozen: false, water: 0, indoor: false };
    if (f.indoor || f.ground === 'boards') { CM.stats.floor++; return null; }
    if (f.water > CM.water) { CM.stats.water++; return null; }
    let K = CM.soil[f.ground] != null ? CM.soil[f.ground] : 1;
    if (f.frozen && f.ground !== 'hard' && f.ground !== 'setts' && f.ground !== 'ice') K *= CM.frozen;
    else if (K >= 1) K *= 1 + CM.wet * clamp(f.wet || 0, 0, 1);
    /* (Bursts) bursting under the ground: its depth's factors */
    const dob = Math.max(0, p.dob || 0), lam = dob / w3, fd = byDepth(lam);
    if (fd[0] <= 0) { CM.stats.camouflet++; return null; }
    const D = CM.k * K * w3 * fd[0];
    if (D < CM.minD) { CM.stats.small++; return null; }
    if (dob > .3) CM.stats.buried++;
    return { x: p.x, y: p.y, g, W, k, K, D, Ra: D / 2, H: CM.depth * CM.k * K * w3 * fd[1], ground: f.ground, snow: f.snow || 0, fall: fallOf(p), at: sim.time, dob, lam };
  }
  /* the radius's and the depth's factors at lambda, between the table's rows */
  function byDepth(lam        )           {
    const T = CM.dob;
    if (lam <= T[0][0]) return [T[0][1], T[0][2]];
    for (let i = 1; i < T.length; i++) if (lam <= T[i][0]) { const a = T[i - 1], b = T[i], u = (lam - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
    return [0, 0];
  }

  /* The crater put in the ground: its bowl, its run-on, its lip (relief features, 'crater', kept). */
  function dig(sim     , c     )       {
    const R = sim.relief || (sim.relief = []), Ra = c.Ra, H = c.H, L = CM.lip, sl = CM.slant;
    const fx = c.fall ? c.fall.x : 0, fy = c.fall ? c.fall.y : 0, hor = Math.hypot(fx, fy);
    const ux = hor > 1e-6 ? fx / hor : 0, uy = hor > 1e-6 ? fy / hor : 0;
    /* the bowl, moved on downrange by a slant; and running on that way */
    const cx = c.x + ux * sl.shift * Ra * hor, cy = c.y + uy * sl.shift * Ra * hor;
    const n0 = R.length, run = hor > .5;
    /* the run-on reaches back into the bowl (its tail at the bowl's middle: (1 - (on hor / 0.8 bowl)^2)^2 of it), so the bowl
       is dug that much shallower and the deepest of the two is H */
    const tail = run ? Math.pow(Math.max(0, 1 - Math.pow(sl.on * hor / (.8 * CM.bowl), 2)), 2) * sl.depth * hor : 0;
    R.push({ x: cx, y: cy, r: CM.bowl * Ra, h: -H / (1 + tail), micro: 'crater', dug: c.at });
    if (run) R.push({ x: cx + ux * sl.on * Ra * hor, y: cy + uy * sl.on * Ra * hor, r: .8 * CM.bowl * Ra, h: -sl.depth * H * hor / (1 + tail), micro: 'crater', dug: c.at });
    /* (Bursts) the torn ground, seeded by where it is: the lip's heaps of every size, heavier downrange, their mean the
       lip's own height; the rays of thrown earth thinning out to two and a half radii; lumps fallen back into the bowl */
    let sd = (Math.imul(Math.round(c.x * 97) ^ Math.round(c.y * 61), 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
    const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
    const lerp = (r          , u        ) => r[0] + (r[1] - r[0]) * u;
    const Tn = CM.torn, down = (a        ) => 1 + sl.heap * hor * (Math.cos(a) * ux + Math.sin(a) * uy);
    const heaps             = [];
    let sum = 0;
    for (let i = 0; i < Tn.lip; i++) {
      const a = (i + rnd() * .8) * 2 * Math.PI / Tn.lip, q = down(a) * lerp(Tn.lipH, rnd());
      heaps.push([a, lerp(Tn.lipAt, rnd()), lerp(Tn.lipR, rnd()), q]); sum += q;
    }
    /* the heaps' mean height L.h H, as the six's was (their kernels overlap more, so a little more earth on the lip) */
    for (const [a, at, r, q] of heaps) R.push({ x: cx + Math.cos(a) * at * Ra, y: cy + Math.sin(a) * at * Ra, r: r * Ra, h: L.h * H * q * Tn.lip / sum, micro: 'crater', dug: c.at });
    const nr = Math.round(lerp(Tn.rays, rnd()));
    for (let i = 0; i < nr; i++) {
      const a = (i + rnd() * .6) * 2 * Math.PI / nr, w = down(a) * (.6 + .8 * rnd());
      for (let j = 0; j < Tn.rayAt.length; j++) {
        const at = Tn.rayAt[j] * (1 + .25 * (down(a) - 1)) * (.9 + .2 * rnd()), wob = (rnd() - .5) * .25;
        R.push({ x: cx + Math.cos(a + wob) * at * Ra, y: cy + Math.sin(a + wob) * at * Ra, r: Tn.rayR[j] * Ra * (.8 + .4 * rnd()), h: Tn.rayH[j] * H * w, micro: 'crater', dug: c.at });
      }
    }
    const nf = Math.round(lerp(Tn.fall, rnd()));
    for (let i = 0; i < nf; i++) {
      const a = rnd() * 2 * Math.PI, d = Math.sqrt(rnd()) * .5 * Ra;
      R.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: lerp(Tn.fallR, rnd()) * Ra, h: Tn.fallH * H * (.6 + .8 * rnd()), micro: 'crater', dug: c.at });
    }
    c.features = [n0, R.length];
    c.torn = Tn.turn;
    c.cx = cx; c.cy = cy;
    c.reach = (Tn.rayAt[Tn.rayAt.length - 1] * (1 + .25 * sl.heap * hor) * 1.1 + Tn.rayR[Tn.rayR.length - 1] * 1.2) * Ra + (hor > .5 ? sl.on * Ra * hor : 0);   // how far out it changed the ground
    /* THE RULE for the relief (battlefield.js): features added, none edited in place; the index grows by them */
    (sim.craters || (sim.craters = [])).push(c);
    CM.stats.dug++;
    /* (Bursts) its earth on the battle's grass (the sward grid lays it when next asked, now if it has been built) */
    if (sim._sward && sim.swardGrid) sim.swardGrid();
    /* (Bursts) and what stood where the ground is dug out falls: a pole whose foot is in the bowl comes down, its lamp and
       its span with it (power.js killNode), whatever the blast did to it (a delayed bomb's blast mostly stays in the
       ground; its hole does not) */
    const Pw = sim.power;
    if (Pw && Pw.nodes && sim.killNode) for (const nd of Pw.nodes)
      if (!nd.dead && (nd.kind === 'pole' || nd.kind === 'service' || nd.kind === 'genset') && Math.hypot(nd.x - cx, nd.y - cy) < .9 * Ra) sim.killNode(nd, 'the ground dug from under it');
  }
  /* (Bursts) how much this crater changed the ground at a point (m): its own features' sum (battlefield.js's kernel) */
  function dzOf(sim     , c     , x        , y        )         {
    const R = sim.relief, f = c.features;
    if (!R || !f) return 0;
    let h = 0;
    for (let i = f[0]; i < f[1]; i++) { const p = R[i]; if (!p) continue; const q = ((x - p.x) ** 2 + (y - p.y) ** 2) / (p.r * p.r); if (q < 1) h += p.h * (1 - q) * (1 - q); }
    return h;
  }
  /* the kinds a burst turns to bare earth: the soft ones (sward.js K: grass, meadow, earth, plough, forest, snow, reeds);
     sand stays sand, and a made surface (a road, setts, a quay) is broken but stays what it is */
  const SOFT = new Set([7, 8, 9, 10, 15, 16, 17]);
  function turn(sim     , G     , c     )         {
    if (!G || !G.kind || !G.hgt) return 0;
    const cell = G.c, r = c.reach || c.Ra * 3, cx = c.cx ?? c.x, cy = c.cy ?? c.y, lim = c.torn || CM.torn.turn;
    const i0 = Math.max(0, Math.floor((cx - r) / cell)), i1 = Math.min(G.w - 1, Math.floor((cx + r) / cell));
    const j0 = Math.max(0, Math.floor((cy - r) / cell)), j1 = Math.min(G.h - 1, Math.floor((cy + r) / cell));
    let n = 0; const was           = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const q = j * G.w + i;
      if (Math.abs(dzOf(sim, c, (i + .5) * cell, (j + .5) * cell)) < lim) continue;
      if (SOFT.has(G.kind[q]) || G.hgt[q]) was.push(q, G.kind[q], G.hgt[q]);
      if (SOFT.has(G.kind[q])) G.kind[q] = 9;
      if (G.hgt[q]) { G.hgt[q] = 0; n++; }
    }
    G.stamp = (G.stamp || 0) + 1;
    (G.turned || (G.turned = [])).push(was);
    return n;
  }
  /* (Already fought 7.407) Gone back in time, to before the last of them were dug: their cells as each found them, the last first. */
  function unturn(G     , n        )       {
    const L = G.turned || [];
    for (let i = L.length - 1; i >= n; i--) { const w = L[i]; for (let k = w.length - 3; k >= 0; k -= 3) { G.kind[w[k]] = w[k + 1]; G.hgt[w[k]] = w[k + 2]; } }
    L.length = Math.min(L.length, n); G.cratersOn = n; G.stamp = (G.stamp || 0) + 1;
  }
  const baseSward = P.swardGrid;
  if (baseSward) P.swardGrid = function (         )      {
    const G = baseSward.call(this), C = this.craters;
    if (G && G.cratersOn > (C ? C.length : 0)) unturn(G, C ? C.length : 0);
    if (G && C && (G.cratersOn || 0) < C.length) { for (let i = G.cratersOn || 0; i < C.length; i++) C[i].bared = turn(this, G, C[i]); G.cratersOn = C.length; }
    return G;
  };
  S.craterOf = craterOf; S.digCrater = dig; S.burstFall = fallOf; S.craterDz = dzOf;

  const baseSetup = P.setup;
  P.setup = function (         )      { const r = baseSetup.apply(this, arguments); this.craters = []; return r; };
  const baseBlast = P.blast;
  P.blast = function (           p     )      {
    const r = baseBlast.apply(this, arguments);
    if (CM.on === true && p) { const c = craterOf(this, p); if (c) dig(this, c); }
    return r;
  };

  /* (explosions.js dugIn) a crater's bowl half a metre deep is a hole to be down in, as a pit is */
  const baseDugIn = P.dugIn;
  if (baseDugIn) P.dugIn = function (           u     )          {
    if (baseDugIn.call(this, u)) return true;
    const C = this.craters;
    if (!C || !C.length || CM.on !== true) return false;
    for (let i = C.length - 1; i >= 0; i--) { const c = C[i]; if (c.H >= .5 && Math.hypot((c.cx ?? c.x) - u.x, (c.cy ?? c.y) - u.y) < .75 * c.Ra) return true; }
    return false;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = CM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
