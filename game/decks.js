/* GENERATED from src/decks.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* decks.ts (The open road, piece 1: the motorway) — ground over ground, and what stands along the motorway.

   The battle's ground is one surface: at any place one height, P.heightAt, and everything stands on it. A river bridge
   was made to fit that: over the water its deck is the ground (waters.js), and nothing passes under it. A bridge over a
   motorway cannot be made so, for something passes under it at the same place: the motorway's traffic, five metres and
   more below the road on the deck. So the battle has decks: surfaces over the ground, each a strip of road between its
   two ends, its level along it.

     A DECK        sim.decks: each its ends (ax, ay to bx, by), its width, its level at each end (top0, top1), its depth.
                   P.deckAt(x, y, z) is the deck's level under (x, y) for whatever is at height z there, if z is no more
                   than DK.reach under the deck's top (it is on the deck, or coming onto it); for anything lower (a lorry
                   passing under) it is NaN, and the ground is the ground.
     WHO STANDS    a vehicle's body (chassis.ts groundZ: every point of a body asks the ground for the level it is at,
     ON IT         its centre of gravity's, so a car on the bridge drives on the deck and a car under it on the motorway).
                   Men on foot do not walk decks yet: their height is the ground's under them throughout the battle (four
                   hundred places ask it), and a man who walks the crossing road goes down the cutting's slope and up the
                   far one, as a soldier crossing a motorway on foot would; that is the next piece of this, not this one.
     WHAT IT IS    to everything else, concrete: the deck's slab (in pieces along it, each level at its own middle's
                   height, raised over the ground: rounds and sight meet it, and nothing under it is stopped by it,
                   anything raised 1.8 m and more being overhead to a man or a vehicle on the ground), its parapets on its
                   edges (cover on the deck, a car's crash barrier), its piers in the central reserve and at the verges
                   under it (footed on the motorway's formation, up to the slab).
     ALONG IT      the central reserve's concrete barrier (a step barrier 0.9 m high, in pieces turned along the line;
                   under a bridge the pier is the barrier), and at each junction the lighting columns in the reserve.

   A raised piece's height is the battle's rule: over the ground at its middle (seat.js). Its level is known before the
   ground under it is (the road beds lay the cutting when the ground is first asked), so it is made with its level
   (zAbs, its base; zTop, a pier's top) and given its height over the ground just before setup seats everything (the
   seal, seat-seal.js, which nothing after it in setup moves). S.decksModel.on = false: no decks are made, and the
   motorway's bridges are its ground. Figures EST (a motorway's furniture as it is commonly built). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, LAYOUTS = S.compactLayouts;
  const DM = root.CinderDMath;
  const hypot = Math.hypot, abs = Math.abs;
  const DK      = S.decksModel = S.decksModel || {
    on: true,
    /* m: how far under a deck's top something may be and still be on it (a body's centre of gravity is half a metre to a
       metre and a half over the road under its wheels) */
    reach: 1.5,
    /* the slab: pieces about this long (m) */
    slab: 12,
    parapet: { h: 1.0, t: 0.45, seg: 4 },
    pier: { t: 1.1 },
    barrier: { h: 0.9, t: 0.6, seg: 6 },
    /* lighting columns at a junction: their height, how far either side of the bridge, how far apart (m) */
    lights: { h: 12, reach: 540, every: 36 },
    stats: null       ,
  };

  /* a deck's frame: its way along (u), its length, its half width */
  function frameOf(d     )      {
    const ux = d.bx - d.ax, uy = d.by - d.ay, L = hypot(ux, uy) || 1;
    return { id: d.id, ax: d.ax, ay: d.ay, bx: d.bx, by: d.by, ux: ux / L, uy: uy / L, L, hw: d.width / 2, width: d.width, road: d.road,
      top0: d.top0, top1: d.top1, depth: d.depth, zMw: d.zMw, sMw: d.sMw, skew: d.skew, junction: d.junction, place: d.place,
      x0: Math.min(d.ax, d.bx) - d.width, x1: Math.max(d.ax, d.bx) + d.width, y0: Math.min(d.ay, d.by) - d.width, y1: Math.max(d.ay, d.by) + d.width };
  }
  S.deckFrame = frameOf;
  /* The deck's level under (x, y) for something at height z there (NaN: no deck it is on). z undefined: any deck. */
  P.deckAt = function (           x        , y        , z         )         {
    const D = this.decks;
    if (!D) return NaN;
    for (let i = 0; i < D.length; i++) {
      const d = D[i];
      if (x < d.x0 || x > d.x1 || y < d.y0 || y > d.y1) continue;
      const rx = x - d.ax, ry = y - d.ay, u = rx * d.ux + ry * d.uy;
      if (u < 0 || u > d.L) continue;
      const v = -rx * d.uy + ry * d.ux;
      if (v < -d.hw || v > d.hw) continue;
      const top = d.top0 + (d.top1 - d.top0) * u / d.L;
      if (z === undefined || z >= top - DK.reach) return top;
    }
    return NaN;
  };

  /* The ground for something at height z at (x, y): a deck's top where it is up on one, else the ground (P.heightAt). */
  P.groundAtLevel = function (           x        , y        , z         )         {
    const g = this.heightAt(x, y);
    if (!this.decks || z === undefined || z !== z) return g;
    const d = this.deckAt(x, y, z);
    return d === d && d > g ? d : g;
  };
  /* Whether (x, y) is on the motorway's land: its formation, its slopes (as far as the ground there stands off its level,
     at 1 in 2) and pad more, or a slip road's formation and pad. For what is put up near it (power.js: no pole on it). */
  P.onMotorwayLand = function (           x        , y        , pad        )          {
    const M = this.motorway; if (!M) return false;
    const sec = M.section;
    for (const st of M.stretches) {
      const P0 = st.points;
      for (let i = 0; i + 1 < P0.length; i++) {
        const a = P0[i], b = P0[i + 1];
        const reach = sec.formation + 2 * 30 + pad;
        if (x < Math.min(a[0], b[0]) - reach || x > Math.max(a[0], b[0]) + reach || y < Math.min(a[1], b[1]) - reach || y > Math.max(a[1], b[1]) + reach) continue;
        const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
        const d = hypot(a[0] + dx * t - x, a[1] + dy * t - y);
        if (d > reach) continue;
        const z = st.zs[i] + (st.zs[i + 1] - st.zs[i]) * t, g = this.heightAt(x, y);
        if (d < sec.formation + 2 * abs(g - z) + pad) return true;
      }
    }
    for (const sl of M.slips) for (let i = 0; i + 1 < sl.points.length; i++) {
      const a = sl.points[i], b = sl.points[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
      if (hypot(a[0] + dx * t - x, a[1] + dy * t - y) < 4.5 + pad) return true;
    }
    return false;
  };

  /* ---- what the window laid, built in the battle ------------------------------------------------------------------ */

  function piece(sim     , x        , y        , len        , t        , h        , yaw        , mat        , hp        )      {
    const o = sim.object(x, y, len, t, h, mat, hp);
    o.yaw = yaw;
    return o;
  }
  function build(sim     , MWL     )       {
    const st = { barrier: 0, slab: 0, parapets: 0, piers: 0, lights: 0 };
    const sec = MWL.section;
    sim.decks = MWL.decks.map(frameOf);
    /* the motorway as the battle keeps it: plain data (its stretches' lines, levels, stations and banking; its decks; its
       slips; its cross-section), for whatever asks where it is (the drawing, the tests, the traffic to come) */
    /* (The ring 7.89: a ring the window holds whole is a loop, st.loop its length) */
    sim.motorway = { section: sec, lanes: MWL.lanes, stretches: MWL.stretches.map((s     ) => (s.loop ? { points: s.points, zs: s.zs, ss: s.ss, es: s.es, loop: s.loop } : { points: s.points, zs: s.zs, ss: s.ss, es: s.es })),
      slips: MWL.slips.map((s     ) => ({ points: s.points, zs: s.zs, off: s.off, side: s.side, deck: s.deck })),
      decks: sim.decks.map((d     ) => d.id), stats: MWL.stats };
    /* the decks: slab, parapets, piers */
    for (const d of sim.decks) {
      const yaw = Math.atan2(d.uy, d.ux), n = Math.max(1, Math.ceil(d.L / DK.slab)), seg = d.L / n;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) * seg, top = d.top0 + (d.top1 - d.top0) * u / d.L;
        const o = piece(sim, d.ax + d.ux * u, d.ay + d.uy * u, seg + 0.02, d.width, d.depth, yaw, 'concrete', 1e6);
        /* (it carries the road: never in the way of what is on the road, whatever its height over the ground under it) */
        o.zAbs = top - d.depth; o.deckSlab = d.id; o.carries = d.id; o.fixture = 'deck'; o.roadW = d.road; st.slab++;
      }
      const PP = DK.parapet, np = Math.max(1, Math.round(d.L / PP.seg)), ps = d.L / np;
      for (const side of [-1, 1]) for (let k = 0; k < np; k++) {
        const u = (k + 0.5) * ps, top = d.top0 + (d.top1 - d.top0) * u / d.L, off = side * (d.hw - PP.t / 2);
        const o = piece(sim, d.ax + d.ux * u - d.uy * off, d.ay + d.uy * u + d.ux * off, ps - 0.04, PP.t, PP.h, yaw, 'concrete', 4000);
        o.zAbs = top; o.fixture = 'parapet'; o.onDeck = d.id; st.parapets++;
      }
      /* the piers: where the deck crosses the reserve's line and the verges', turned along the motorway */
      const mx = d.ax + (d.bx - d.ax) * 0.5, my = d.ay + (d.by - d.ay) * 0.5;
      const mw = MWL.where ? MWL.where(mx, my) : null;
      if (mw) {
        const myaw = Math.atan2(mw.uy, mw.ux), along = d.width / Math.max(0.35, d.skew);
        for (const off of [0, sec.paved + 1.6, -(sec.paved + 1.6)]) {
          /* the deck's axis where it is `off` to the left of the motorway's line */
          let best = -1, bd = Infinity;
          for (let u = 0; u <= d.L; u += 0.5) {
            const x = d.ax + d.ux * u, y = d.ay + d.uy * u, q = MWL.where(x, y);
            if (!q) continue;
            const e = abs(q.off - off); if (e < bd) { bd = e; best = u; }
          }
          if (best < 0 || bd > 1.5) continue;
          const top = d.top0 + (d.top1 - d.top0) * best / d.L;
          const o = piece(sim, d.ax + d.ux * best, d.ay + d.uy * best, along, DK.pier.t, 1, myaw, 'concrete', 1e6);
          o.zTop = top - d.depth; o.fixture = 'pier'; o.pierOf = d.id; st.piers++;
        }
      }
    }
    /* the central reserve's barrier, broken where a bridge's pier stands in it */
    const B = DK.barrier;
    for (const s of MWL.stretches) {
      const P0 = s.points;
      let carry = 0;
      for (let i = 0; i + 1 < P0.length; i++) {
        const a = P0[i], b = P0[i + 1], L = hypot(b[0] - a[0], b[1] - a[1]); if (!(L > 1e-6)) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, yaw = Math.atan2(uy, ux);
        let t = B.seg / 2 - carry;
        while (t < L) {
          const x = a[0] + ux * t, y = a[1] + uy * t;
          let under = false;
          for (const d of sim.decks) {
            const rx = x - d.ax, ry = y - d.ay, u = rx * d.ux + ry * d.uy, v = -rx * d.uy + ry * d.ux;
            if (u > -2 && u < d.L + 2 && abs(v) < d.hw + B.seg) { under = true; break; }
          }
          if (!under && x > -5 && y > -5 && x < sim.map.w + 5 && y < sim.map.h + 5) {
            const o = piece(sim, x, y, B.seg - 0.03, B.t, B.h, yaw, 'concrete', 2500);
            o.fixture = 'barrier'; st.barrier++;
          }
          t += B.seg;
        }
        carry = L - (t - B.seg);
      }
    }
    /* lighting at the junctions: twin-arm columns in the reserve */
    const LT = DK.lights;
    for (const d of sim.decks) {
      if (!d.junction) continue;
      for (const s of MWL.stretches) {
        for (let i = 0; i + 1 < s.points.length; i++) {
          const a = s.points[i], b = s.points[i + 1], s0 = s.ss[i], s1 = s.ss[i + 1];
          for (let q = Math.ceil((s0 - d.sMw) / LT.every) * LT.every + d.sMw; q < s1; q += LT.every) {
            if (abs(q - d.sMw) > LT.reach || abs(q - d.sMw) < d.width) continue;
            const f = (q - s0) / ((s1 - s0) || 1), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
            if (x < 0 || y < 0 || x > sim.map.w || y > sim.map.h) continue;
            const o = piece(sim, x, y, 0.3, 0.3, LT.h, Math.atan2(b[1] - a[1], b[0] - a[0]), 'steel', 600);
            o.fixture = 'lamp'; o.column = 'twin'; o.lit = true; st.lights++;
          }
        }
      }
    }
    DK.stats = st;
  }
  /* each raised piece's height over the ground under it, from its level (the ground being now what it will be) */
  function settle(sim     )       {
    for (const o of sim.objects) {
      if (o == null) continue;
      if (o.zAbs !== undefined) { const z = Math.max(0.05, o.zAbs - sim.heightAt(o.x, o.y)); if (o.z !== z) o.z = z; }
      if (o.zTop !== undefined) { const h = Math.max(0.5, o.zTop - sim.heightAt(o.x, o.y)); if (o.h !== h) o.h = h; }
    }
  }
  if (LAYOUTS && LAYOUTS.war && LAYOUTS.war.ground) {
    const baseGround = LAYOUTS.war.ground;
    LAYOUTS.war.ground = function (           sim     , a     , L     ) {
      sim.decks = null; sim.motorway = null;
      const r = baseGround.apply(this, arguments       );
      if (DK.on && L && L.motorway) build(sim, L.motorway);
      return r;
    };
  }
  /* The raised pieces are given their heights over the ground just before the seal seats everything (seat-seal.js), and
     only then: the seal is the last file to wrap setup (test-frame-61.cjs). (Until Suite trust 7.133 decks.js also wrapped
     setup, after the seal, to settle them again: the same heights in every battle measured, and where the seal had
     stepped a pier into panels it would have changed a panel's height after its seat was written.) */
  const baseSeal = P.sealSeats;
  if (baseSeal) P.sealSeats = function (         ) { if (this.decks) settle(this); return baseSeal.apply(this, arguments       ); };
  void DM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
