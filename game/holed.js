/* GENERATED from src/holed.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* holed.ts (Holed): the sea into a ship through her holes, compartment by compartment, from her own lines.

   The naval road's fifth piece (showcase/reading/naval-road.md). What the battle already had: the barge's flooding
   (craft.js: water through a hole as an orifice under its head, Q = Cd A sqrt(2 g h), Cd 0.6; a hold's permeability, the
   SOLAS figures, 0.6 for stores and 0.95 empty; a contact charge's hole 0.35 m across a kilogram's cube root), her lines
   (hull.ts: each station's section ring, the same sections that float her and cut by the sea for her buoyancy), her
   body (chassis.ts), her holes (gunnery.ts: where a shell went through her and where it burst), her men (crewmen.ts).

     HER SUBDIVISION  watertight bulkheads across her (SUB: so many, evenly between her peaks) from her keel to her
                      bulkhead deck, and in a warship a wing bulkhead along each side (of her half-breadth) that keeps a
                      hit's water in the wing it came into: the compartments.
     THE WATER IN     each hole an orifice: its area, the sea's head over it (the waves' surface where the hole is, less
                      the water already inside over it), Cd 0.6; out again the same way if the water inside stands higher.
                      A compartment whose deck goes under takes the sea down through its openings (hatches, vents, doors:
                      EST so many square metres a ten metres of her), and so the next one floods over the top.
     THE WATER INSIDE a compartment's water lies level in the world while she heels and pitches under it. Its level is
                      found by halving: the height at which her own sections, cut by that level plane and by the
                      compartment's ends and sides, hold the water (over the compartment's permeability). Its weight bears
                      down at the middle of that wet volume. So her sinkage, trim and list come from where the water is,
                      and the free surface comes from the plane: as she heels the water runs to the low side and heels her
                      further, the moment the textbook gives as rho i / displacement and nothing here writes down.
     HER MEN          her damage control men (each a soldier at his station) go to the holes they can reach (not under
                      the water inside) and plug them, a hole up to 1.5 square metres wholly, a larger one shored to half
                      (EST rates); her pumps take water out of every flooded compartment, all of them together so many
                      cubic metres a second (EST, by her kind), while her engine rooms are not flooded; a warship's
                      damage control counter-floods the dry wings on her high side through their valves when she lists
                      more than 2 degrees, and shuts them under half a degree. Her engine rooms flooded take her power.
     LOST             she capsizes or founders by her own stability and buoyancy, nothing said. Her captain (or her
                      master) orders ABANDON SHIP when she lists past 25 degrees or her deck has been under the sea
                      amidships for half a minute: her men go over her low side into the water as the battle's men in the
                      water (on the map; a ship lost beyond its edge keeps her men aboard: see WHAT IS LEFT).

   S.holedModel.on is the switch: off, a ship's holes let in nothing. Every figure an estimate (EST) unless named. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype;
  const DM = root.CinderDMath, E = root.CinderEngine, HU = S.hullModel, CH = S.chassisModel, GN = S.gunneryModel;
  if (!DM || !HU || !CH) return;
  const clamp                                              = CS.clamp;
  const HM      = S.holedModel || (S.holedModel = { on: true });
  if (HM.on === undefined) HM.on = true;
  const on = () => HM.on === true;
  HM.stats = { holes: 0, inflow: 0, plugged: 0, abandoned: 0 };
  const RCF = (S.riverCraftModel && S.riverCraftModel.figures) || {};
  const CD = RCF.cd || 0.6, PERM = RCF.perm || { laden: 0.6, empty: 0.95 }, HOLE = RCF.hole || 0.35, PEK = RCF.pe || 1.34;
  const RHO = 1025, g = 9.81, DEG = Math.PI / 180;

  /* Her subdivision by kind (EST, game level): the compartments between her peaks; a wing bulkhead's place (of her
     half-breadth; null, none); her pumps (m3/s, all together); her deck's openings (m2 a metre of her length); her engine
     rooms (from, to along her, of L). */
  const SUB                      = HM.SUB = {
    freighter: { n: 7, wing: null, pumps: 0.10, open: 0.05, engine: [-0.42, -0.28] },
    tanker: { n: 9, wing: 0.55, pumps: 0.12, open: 0.03, engine: [-0.44, -0.32] },
    roro: { n: 7, wing: null, pumps: 0.12, open: 0.08, engine: [-0.30, -0.12] },
    battleship: { n: 20, wing: 0.78, pumps: 0.60, open: 0.03, engine: [-0.18, 0.08] },
    destroyer: { n: 10, wing: null, pumps: 0.15, open: 0.04, engine: [-0.20, 0.10] },
    carrier: { n: 18, wing: 0.80, pumps: 0.50, open: 0.03, engine: [-0.20, 0.06] },
    transport: { n: 9, wing: null, pumps: 0.15, open: 0.05, engine: [-0.26, -0.08] },
    /* (Boats away) the landing craft: an open well from her engine space to her ramp, its whole top open to the sea (her
       gunwale under, she swamps), a bilge pump, her engine aft; a tank landing craft's well the same, her buoyancy in
       the wing tanks along her sides (EST) */
    lcvp: { n: 1, wing: null, pumps: 0.005, open: 2.7, engine: [-0.5, -0.36], perm: 0.95 },
    lca: { n: 1, wing: null, pumps: 0.005, open: 2.5, engine: [-0.5, -0.38], perm: 0.95 },
    lct: { n: 3, wing: 0.8, pumps: 0.03, open: 7, engine: [-0.5, -0.36], perm: 0.9 }
  };
  /* her damage control men's work: a man plugs a hole at this many square metres a second (EST: two men with wedges,
     mattresses and shores make a 0.3 m2 hole good in about half a minute); the largest hole he can make good, past
     which he shores it to half; how fast he goes along her to it (m/s, below decks) */
  const PLUG = { rate: 0.005, whole: 1.5, shore: 0.5, walk: 1.2 };
  /* counter-flooding: a flood valve's area (m2, EST), opened past 2 degrees of list, shut under half a degree */
  const VALVE = { A: 0.2, open: 2 * DEG, shut: 0.5 * DEG };

  /* ---- her compartments ------------------------------------------------------------------------------------------- */

  /* Made the first time she is holed: between her peaks (5 and 4.5 per cent of her length in from her ends, the
     collision bulkhead's place) n compartments of equal length, and the two peaks; each, in a ship with wing bulkheads,
     a wing to each side and the middle between them. Each with its full volume (her sections, to her deck). */
  function floodOf(sim     , v     )      {
    if (v.flood) return v.flood;
    const key = v.shipClass, H = HU.linesOf(key), R0 = HU.drawRings(key), sub = SUB[key], b = v._ch;
    if (!H || !R0 || !sub || !b) return null;
    const L = H.L, ends = [H.st[0].x - H.st[0].dx / 2, H.st[H.st.length - 1].x + H.st[H.st.length - 1].dx / 2];
    const xa = -0.45 * L, xf = 0.455 * L, xs = [ends[0], xa];
    for (let i = 1; i < sub.n; i++) xs.push(xa + (xf - xa) * i / sub.n);
    xs.push(xf, ends[1]);
    /* (Boats away: a class may say what of her flooded space the sea can fill: a landing craft's well, men standing in it,
       is all water but them) */
    const perm = sub.perm || (v.cargoT > 0 ? PERM.laden : PERM.empty), yw = sub.wing ? sub.wing * H.B / 2 : 0;
    const comps        = [];
    for (let i = 0; i + 1 < xs.length; i++) for (const side of sub.wing ? [-1, 0, 1] : [0]) {
      const c      = { i: comps.length, x0: xs[i], x1: xs[i + 1], side, yw, perm, V: 0, Vfull: 0, L: -1e9, cx: 0, cy: 0, cz: 0, valve: null       , deck: 0, ydk: 0, sts: []             };
      c.sts = []; H.st.forEach((s0     , k        ) => { const w = share(s0, c); if (w > 0) c.sts.push(k, w); });
      c.Vfull = full(H, c); c.deck = R0.deckAt((c.x0 + c.x1) / 2);
      let yd = 0; for (const s0 of H.st) if (Math.abs(s0.x - (c.x0 + c.x1) / 2) <= s0.dx) yd = Math.max(yd, s0.ydk); c.ydk = yd;
      if (c.Vfull > 1) comps.push(c);
    }
    comps.forEach((c     , i        ) => { c.i = i; });
    v.flood = { comps, holes: []         , water: 0, power: 1, list: 0, trim: 0, said: {}       , dc: {}       , abandonAt: null       , awashAt: null       , pumping: 0, sub, H, R0, at: sim.time };
    return v.flood;
  }

  /* A section's part inside a set of half-planes a0 + ay y + az z <= 0 (Sutherland-Hodgman, plane by plane): its area and
     the middle of it */
  const BUF_A = new Float64Array(256), BUF_B = new Float64Array(256), CL = { A: 0, y: 0, z: 0 };
  function clip(poly              , n        , planes          )      {
    let src               = poly, m = n, dst = BUF_A;
    for (let p = 0; p < planes.length; p += 3) {
      const a0 = planes[p], ay = planes[p + 1], az = planes[p + 2];
      let k = 0;
      let py = src[2 * m - 2], pz = src[2 * m - 1], pd = a0 + ay * py + az * pz;
      for (let i = 0; i < m; i++) {
        const y = src[2 * i], z = src[2 * i + 1], d = a0 + ay * y + az * z;
        if (d <= 0) {
          if (pd > 0) { const t = pd / (pd - d); dst[k++] = py + (y - py) * t; dst[k++] = pz + (z - pz) * t; }
          dst[k++] = y; dst[k++] = z;
        } else if (pd <= 0) { const t = pd / (pd - d); dst[k++] = py + (y - py) * t; dst[k++] = pz + (z - pz) * t; }
        py = y; pz = z; pd = d;
      }
      m = k >> 1; src = dst; dst = dst === BUF_A ? BUF_B : BUF_A;
      if (m < 3) { CL.A = 0; CL.y = 0; CL.z = 0; return CL; }
    }
    let A = 0, Cy = 0, Cz = 0;
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m, y0 = src[2 * i], z0 = src[2 * i + 1], y1 = src[2 * j], z1 = src[2 * j + 1], c = y0 * z1 - y1 * z0;
      A += c; Cy += (y0 + y1) * c; Cz += (z0 + z1) * c;
    }
    A *= 0.5;
    if (Math.abs(A) < 1e-9) { CL.A = 0; CL.y = 0; CL.z = 0; return CL; }
    CL.A = Math.abs(A); CL.y = Cy / (6 * A); CL.z = Cz / (6 * A);
    return CL;
  }
  const PL           = [];
  /* the compartment's own sides: a wing outside its bulkhead, the middle inside both */
  function sides(c     , out          )       {
    if (!c.yw) return;
    if (c.side > 0) out.push(c.yw, -1, 0);
    else if (c.side < 0) out.push(c.yw, 1, 0);
    else out.push(-c.yw, 1, 0, -c.yw, -1, 0);
  }
  /* each station's share of the compartment along her */
  function share(st     , c     )         { return Math.max(0, Math.min(st.x + st.dx / 2, c.x1) - Math.max(st.x - st.dx / 2, c.x0)); }
  function full(H     , c     )         {
    let V = 0;
    for (const st of H.st) {
      const w = share(st, c); if (w <= 0) continue;
      PL.length = 0; sides(c, PL);
      const a = PL.length ? clip(st.poly, st.n, PL) : clip(st.poly, st.n, [-1e9, 0, 0]);
      V += a.A * w;
    }
    return V;
  }
  /* the water under a level (world height) in a compartment as she lies: its volume and its middle (her frame) */
  const WET = { V: 0, x: 0, y: 0, z: 0 };
  function wet(b     , H     , c     , Lw        )      {
    const R = b.R;
    let V = 0, Mx = 0, My = 0, Mz = 0;
    for (let k = 0; k < c.sts.length; k += 2) {
      const st = H.st[c.sts[k]], w = c.sts[k + 1];
      /* world height <= Lw, in her frame at this station: R[6] (x - cgx) + R[7] (y - cgy) + R[8] (z - cgz) + pz <= Lw */
      PL.length = 0;
      PL.push(b.pz + R[6] * (st.x - b.cgx) - R[7] * b.cgy - R[8] * b.cgz - Lw, R[7], R[8]);
      sides(c, PL);
      const a = clip(st.poly, st.n, PL);
      if (!a.A) continue;
      const dv = a.A * w; V += dv; Mx += dv * st.x; My += dv * a.y; Mz += dv * a.z;
    }
    WET.V = V; WET.x = V ? Mx / V : 0; WET.y = V ? My / V : 0; WET.z = V ? Mz / V : 0;
    return WET;
  }
  /* the level that holds the compartment's water, by halving */
  function level(b     , H     , c     )       {
    const want = c.V / c.perm;
    if (want <= 1e-3) { c.L = -1e9; return; }
    let lo = b.pz - 60, hi = b.pz + 60;
    for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; if (wet(b, H, c, m).V < want) lo = m; else hi = m; }
    c.L = (lo + hi) / 2;
    const w = wet(b, H, c, c.L); c.cx = w.x; c.cy = w.y; c.cz = w.z;
  }

  /* ---- her holes ------------------------------------------------------------------------------------------------- */

  /* which compartment a point of her frame is in (null: outside them, over her deck) */
  function compAt(F     , x        , y        , z        )      {
    let best      = null;
    for (const c of F.comps) {
      if (x < c.x0 || x > c.x1 || z > c.deck + 0.05) continue;
      if (c.yw && ((c.side > 0 && y < c.yw) || (c.side < 0 && y > -c.yw) || (c.side === 0 && Math.abs(y) > c.yw))) continue;
      best = c; break;
    }
    return best;
  }
  /* a hole in her: where (her frame), how big (m2), why */
  function holeIn(sim     , v     , x        , y        , z        , A        , why        )      {
    const F = floodOf(sim, v); if (!F || !(A > 0)) return null;
    const c = compAt(F, x, y, z); if (!c) return null;
    const h = { c: c.i, x, y, z, A, A0: A, made: 0, by: null       , why, t: sim.time, valve: false, open: false, wz: 0 };
    F.holes.push(h); HM.stats.holes++;
    return h;
  }
  P.holeShip = function (           v     , x        , y        , z        , A        , why         )      { return holeIn(this, v, x, y, z, A, why || 'a hole'); };
  /* A contact charge on her side (kg of TNT; a torpedo's warhead, a mine): the barge's rule, the hole 0.35 m across a
     kilogram's cube root (craft.js), at a place along her (of L), on a side (+1, -1), so far under her waterline (m) */
  P.chargeOnHull = function (           v     , kg        , along        , side        , under        )      {
    const F = floodOf(this, v); if (!F) return null;
    const H = F.H, x = along * H.L, z = Math.max(0.3, H.T - under);
    let hb = 0; for (const st of H.st) if (Math.abs(st.x - x) <= st.dx) { hb = Math.max(hb, st.yw * (z <= H.T ? 1 : 1)); }
    const r = HOLE * Math.cbrt(kg), y = side * Math.max(0.5, hb - 0.2);
    const h = holeIn(this, v, x, y, z, Math.PI * r * r, kg + ' kg charge');
    /* a warship's wing is there to take it: the bulkhead inside it tears only if the blast reaches across the wing (EST:
       twice the hole's radius, against the wing's depth from her side at the waterline), the tear the smaller the less it
       reaches past */
    if (h && F.sub.wing) {
      const c2 = compAt(F, x, side * (F.comps[h.c].yw - 0.5), z), depth = hb - F.comps[h.c].yw, reach = 2 * r;
      if (c2 && c2 !== F.comps[h.c] && reach > depth) holeIn(this, v, x, side * (c2.yw - 0.3), z, Math.PI * r * r * 0.5 * (1 - depth / reach), 'the wing bulkhead torn');
    }
    if (this.log) this.log('AT SEA', (v.shipName || 'A ship') + ': a ' + kg + ' kg charge on her ' + (side > 0 ? 'starboard' : 'port') + ' side, a hole of ' + (Math.PI * r * r).toFixed(1) + ' m2.');
    return h;
  };
  /* A shell's hole (gunnery.ts): where it went through her plating, the size of it (half again its calibre across, EST);
     one that burst inside within 3 m of her side under her waterline tears the plating there as a charge of its burster
     would (the barge's rule) */
  if (GN) GN.onHole = function (sim     , q     , rec     , N     , part        , inside         , bx        , by        , bz        )       {
    if (!on() || part !== -1 || rec.outcome === 'glanced') return;
    const F = floodOf(sim, q); if (!F) return;
    if (rec.outcome === 'through' && rec.face !== 'deck') { const r = 0.75 * N.cal; holeIn(sim, q, rec.x, rec.y, rec.z, Math.PI * r * r, 'a shell through her side'); }
    if (inside && bz < F.H.T + 0.5) {
      let hb = 0; for (const st of F.H.st) if (Math.abs(st.x - bx) <= st.dx) hb = Math.max(hb, st.yw);
      if (hb - Math.abs(by) < 3) { const r = HOLE * Math.cbrt(N.burst); holeIn(sim, q, bx, Math.sign(by || 1) * Math.max(0.5, hb - 0.2), bz, Math.PI * r * r, 'a shell burst against her side'); }
    }
  };
  /* A near miss: a shell into the sea close by her goes on under the water on its fuze's delay (EST 8 m along its path)
     and bursts; within 3 m a kilogram's cube root of her plating under her waterline (craft.js's shock reach for a man in
     the water) it opens the plating, the hole shrinking with the distance */
  const NW = [0, 0, 0];
  if (GN) GN.nearMiss = function (sim     , o     )       {
    if (!on() || o.nat !== 'heavy') return;
    const N = GN.NAT[o.nat], sp = Math.hypot(o.vx, o.vy, o.vz) || 1, run = 8;
    const px = o.x + o.vx / sp * run, py = o.y + o.vy / sp * run, pz = o.z + o.vz / sp * run;
    const reach = 3 * Math.cbrt(N.burst);
    for (const v of sim._ships || []) {
      const b = v._ch; if (!b || v.editorRemoved) continue;
      const H = HU.linesOf(v.shipClass); if (!H) continue;
      if (Math.hypot(px - b.px, py - b.py) > H.L / 2 + reach + 5) continue;
      if (GN.toHull) GN.toHull(b, px, py, pz, NW); else continue;
      const x = NW[0], z = NW[2];
      if (x < -H.L / 2 || x > H.L / 2 || z > H.T + 1) continue;
      let hb = 0; for (const st of H.st) if (Math.abs(st.x - x) <= st.dx) hb = Math.max(hb, st.yw);
      const d = Math.abs(NW[1]) - hb;
      if (d > reach || d < -1) continue;
      const r = HOLE * Math.cbrt(N.burst) * (1 - Math.max(0, d) / reach);
      if (r > 0.05) holeIn(sim, v, x, Math.sign(NW[1] || 1) * Math.max(0.5, hb - 0.2), Math.max(0.3, z), Math.PI * r * r, 'a near miss');
    }
  };

  /* ---- each step ---------------------------------------------------------------------------------------------------- */

  const HW = [0, 0, 0], SURF      = {};
  function hullToWorld(b     , x        , y        , z        , out          )       {
    const R = b.R, rx = x - b.cgx, ry = y - b.cgy, rz = z - b.cgz;
    out[0] = b.px + R[0] * rx + R[1] * ry + R[2] * rz; out[1] = b.py + R[3] * rx + R[4] * ry + R[5] * rz; out[2] = b.pz + R[6] * rx + R[7] * ry + R[8] * rz;
  }
  const seaAt = (sim     , x        , y        )         => { const s = sim.seaSurfaceAt ? sim.seaSurfaceAt(x, y, SURF) : null; return s ? s.z : 0; };
  const st = (c     )         => c.station || c.role || c.name;
  const able = (sim     , c     )          => !!c && (!sim.crewAble || sim.crewAble(c));
  function floodStep(sim     , v     , dt        )       {
    const F = v.flood, b = v._ch;
    if (!F || !b || F.lost) return;
    const H = F.H, cap = (c     ) => c.perm * c.Vfull;
    /* the levels, as she lies now */
    for (const c of F.comps) if (c.V > 0) level(b, H, c);
    /* through each hole */
    for (const h of F.holes) {
      const A = h.A - h.made; if (A <= 1e-4) continue;
      const c = F.comps[h.c]; hullToWorld(b, h.x, h.y, h.z, HW); h.wz = HW[2];
      const zs = seaAt(sim, HW[0], HW[1]), inside = c.V > 0 ? c.L : -1e9;
      let Q = 0;
      if (h.valve) { if (!h.open) continue; }
      const head = zs - Math.max(HW[2], inside);
      if (head > 0 && c.V < cap(c)) Q = CD * A * Math.sqrt(2 * g * head);
      else if (inside > HW[2] && inside > zs) Q = -CD * A * Math.sqrt(2 * g * (inside - Math.max(HW[2], zs)));
      c.V = clamp(c.V + Q * dt, 0, cap(c)); HM.stats.inflow += Math.max(0, Q) * dt;
    }
    /* through her deck where it is under the sea: her openings into each compartment there */
    for (const c of F.comps) {
      const xm = (c.x0 + c.x1) / 2;
      let d = -1e9;
      for (const sd of c.side ? [c.side] : [-1, 1]) { hullToWorld(b, xm, sd * c.ydk, c.deck, HW); d = Math.max(d, seaAt(sim, HW[0], HW[1]) - HW[2]); }
      if (d > 0 && c.V < cap(c)) { const Q = CD * F.sub.open * (c.x1 - c.x0) * (c.yw ? 0.34 : 1) * Math.sqrt(2 * g * d); c.V = Math.min(cap(c), c.V + Q * dt); HM.stats.inflow += Q * dt; }
    }
    /* her pumps: so much a second out of every flooded compartment, by its water, while her engine rooms run */
    const flooded = F.comps.filter((c     ) => c.V > 0.5);
    let pumpQ = 0;
    if (flooded.length && F.power > 0.3) {
      const total = flooded.reduce((a        , c     ) => a + c.V, 0), q = F.sub.pumps * F.power * dt;
      for (const c of flooded) { const take = Math.min(c.V, q * c.V / total); c.V -= take; pumpQ += take; }
    }
    F.pumping = pumpQ / dt;
    /* her engine rooms: the share of them still dry is the power she has */
    const [e0, e1] = F.sub.engine, eng = F.comps.filter((c     ) => c.x1 > e0 * H.L && c.x0 < e1 * H.L);
    const fill = eng.reduce((a        , c     ) => a + c.V, 0) / Math.max(1, eng.reduce((a        , c     ) => a + cap(c), 0));
    F.power = clamp(1 - 2 * fill, 0, 1);
    F.water = F.comps.reduce((a        , c     ) => a + c.V, 0);
    /* how she lies */
    /* (her trim from her bow's rise, so it reads true whatever her list: an arcsine by atan2, DM having none) */
    F.list = DM.atan2(b.R[7], b.R[8]); F.trim = DM.atan2(b.R[6], Math.sqrt(Math.max(0, 1 - b.R[6] * b.R[6]))) * H.L;
    if (HM.dc !== false) damageControl(sim, v, F, dt);
    lost(sim, v, F);
  }

  /* her damage control: each able man to the hole that most wants him that he can reach (its water inside not over it),
     walking along her to it; the counter-flooding. What each man is at is kept on her record (F.dc), not on his. */
  function damageControl(sim     , v     , F     , dt        )       {
    const men = (v.crew || []).filter((c     ) => /Damage control|Carpenter|Bosun/.test(st(c)) && able(sim, c));
    const D = F.dc || (F.dc = {});
    const limitOf = (q     ) => (q.A > PLUG.whole ? q.A * PLUG.shore : q.A);
    const reachable = (q     ) => !q.valve && q.made < limitOf(q) - 1e-6 && F.comps[q.c].L < q.wz + 0.3;
    for (const m of men) {
      const W = D[m.id] || (D[m.id] = { hole: -1, at: 0, x: 0 });
      let h = W.hole >= 0 ? F.holes[W.hole] : null;
      if (!h || !reachable(h)) {
        if (h && h.by === m.id) h.by = null;
        let bi = -1;
        F.holes.forEach((q     , i        ) => { if (reachable(q) && (q.by == null || q.by === m.id) && (bi < 0 || q.A - q.made > F.holes[bi].A - F.holes[bi].made)) bi = i; });
        W.hole = bi; h = bi >= 0 ? F.holes[bi] : null;
        if (h) { h.by = m.id; W.at = sim.time + Math.abs(h.x - W.x) / PLUG.walk; }
      }
      if (!h || sim.time < W.at) continue;
      W.x = h.x;
      const limit = limitOf(h), before = h.made;
      h.made = Math.min(limit, h.made + PLUG.rate * dt); HM.stats.plugged += h.made - before;
      if (h.made >= limit - 1e-6) {
        h.by = null; W.hole = -1;
        const k = 'plug' + F.holes.indexOf(h);
        if (!F.said[k]) { F.said[k] = true; if (sim.log) sim.log('AT SEA', (v.shipName || 'A ship') + ': ' + (m.name || 'her damage control') + (limit < h.A ? ' has shored a hole he cannot stop (' : ' has plugged a hole (') + h.A.toFixed(2) + ' m2).'); }
      }
    }
    /* counter-flooding, a warship's: the dry wings on her high side across from the damage (the pair nearest the middle
       of her flooding along her), through their flood valves, while she lists past 2 degrees; shut under half a degree;
       the next pair only when those are full and she still lists. (Her list: atan2 of her y axis's rise; positive, her
       +y side is up.) */
    if (!F.sub.wing || !men.length) return;
    const list = F.list, high = list > 0 ? 1 : -1, want = Math.abs(list) > VALVE.shut;
    for (const q of F.holes) if (q.valve) q.open = want && Math.sign(F.holes.indexOf(q) >= 0 ? q.y : 0) === high && F.comps[q.c].V < F.comps[q.c].perm * F.comps[q.c].Vfull - 1;
    if (Math.abs(list) <= VALVE.open || F.holes.some((q     ) => q.valve && q.open)) return;
    let wx = 0, wv = 0; for (const c of F.comps) if (c.V > 1 && !c.valve) { wx += (c.x0 + c.x1) / 2 * c.V; wv += c.V; }
    const mid = wv ? wx / wv : 0;
    const dry = F.comps.filter((c     ) => c.side === high && c.V < 1 && c.valve == null && !F.holes.some((q     ) => q.c === c.i))
      .sort((a     , b     ) => Math.abs((a.x0 + a.x1) / 2 - mid) - Math.abs((b.x0 + b.x1) / 2 - mid)).slice(0, 2);
    for (const c of dry) {
      const hv = holeIn(sim, v, (c.x0 + c.x1) / 2, high * (c.yw + 0.5), 0.5, VALVE.A, 'a flood valve');
      if (hv) { hv.valve = true; hv.open = true; c.valve = F.holes.indexOf(hv); }
    }
    if (dry.length && !F.said.counter) { F.said.counter = true; if (sim.log) sim.log('AT SEA', (v.shipName || 'A ship') + ': counter-flooding the wings across from the damage against a list of ' + (Math.abs(list) / DEG).toFixed(1) + ' degrees.'); }
  }

  /* lost: her captain orders her abandoned past 25 degrees of list, or with her deck under the sea amidships for 30 s */
  function lost(sim     , v     , F     )       {
    const b = v._ch;
    let awash = false;
    for (const sd of [-1, 1]) { hullToWorld(b, 0, sd * F.R0.B / 2, F.R0.deckAt(0), HW); if (seaAt(sim, HW[0], HW[1]) > HW[2]) awash = true; }
    if (awash && F.awashAt == null) F.awashAt = sim.time; else if (!awash) F.awashAt = null;
    if (F.abandonAt != null) return;
    /* (Boats away: a landing craft's skipper or coxswain is her master) */
    const cap = (v.crew || []).find((c     ) => /Captain|Master|Skipper|Coxswain/.test(st(c)) && able(sim, c)) || (v.crew || []).find((c     ) => st(c) === 'Officer of the watch' && able(sim, c));
    if (!cap) return;
    if (Math.abs(F.list) > 25 * DEG || (F.awashAt != null && sim.time - F.awashAt > 30)) abandon(sim, v, F);
  }
  /* ABANDON SHIP: her men over her low side into the water, each where he stood along her (on the map) */
  function abandon(sim     , v     , F     )       {
    F.abandonAt = sim.time; HM.stats.abandoned++;
    if (sim.log) sim.log('AT SEA', (v.shipName || 'A ship') + ': ABANDON SHIP, listing ' + (Math.abs(F.list) / DEG).toFixed(0) + ' degrees with ' + Math.round(F.water * RHO / 1000) + ' t of water in her.');
    const b = v._ch, low = F.list > 0 ? -1 : 1, w = sim.map ? sim.map.w : 0, hgt = sim.map ? sim.map.h : 0;
    if (!sim.dismountCrew || !sim.crewOutside) return;
    const places = sim.crewOutside(v, []);
    for (const p of places) {
      const c = p.c; if (!able(sim, c)) continue;
      let hb = 0; for (const s0 of F.H.st) if (Math.abs(s0.x - p.x) <= s0.dx) hb = Math.max(hb, s0.ydk);
      hullToWorld(b, p.x, low * (hb + 4), 0, HW);
      if (HW[0] < 3 || HW[1] < 3 || HW[0] > w - 3 || HW[1] > hgt - 3) continue;
      const u = sim.dismountCrew(v, c, 'abandoning ship');
      if (u) { u.x = HW[0]; u.y = HW[1]; u.intent = 'In the water: she is going'; u._lx = u.x; u._ly = u.y; }
    }
  }

  /* the water's weight on her, each substep, at the middle of each compartment's water; and its mass in hers */
  const FW = [0, 0, 0];
  CH.force('holed.water', (sim     , b     , v     , h        ) => {
    const F = v && v.flood; if (!F || !on() || !F.water) return;
    let m = 0;
    for (const c of F.comps) {
      if (c.V <= 0.01) continue;
      const mc = RHO * c.V; m += mc;
      hullToWorld(b, c.cx, c.cy, c.cz, FW);
      CH.api.addAt(b, FW[0], FW[1], FW[2], 0, 0, -mc * g);
    }
    /* (after hull.ts has set the water she carries round her: the water in her goes with her too) */
    if (b.ma) { b.ma[0] += m; b.ma[1] += m; b.ma[2] += m; }
  });

  if (E && E.system) E.system({
    name: 'ship.flood', reads: ['vehicles.ships', 'chassis.bodies', 'water.waves', 'units.crew'], writes: ['vehicles.flood'],
    when: (sim     ) => on() && !!(sim._ships && sim._ships.some((v     ) => v.flood)),
    run(sim     , dt        ) { for (const v of sim._ships) if (v.flood && !v.editorRemoved) floodStep(sim, v, dt); }
  });

  HM.floodOf = floodOf; HM.level = level; HM.wet = wet; HM.full = full; HM.clip = clip; HM.compAt = compAt; HM.holeIn = holeIn;
  HM.damageControl = damageControl; HM.PLUG = PLUG; HM.VALVE = VALVE; HM.CD = CD;
  root.CinderHoled = HM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
