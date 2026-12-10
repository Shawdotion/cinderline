/* GENERATED from src/hullmen.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Men and hulls (The tracks 7.28) — a vehicle and a man cannot stand in the same place.

   Before this, a man walked through a tank's side and a lorry drove through a section standing in the road: the chassis
   met the ground, walls, objects and other hulls, and nothing met a man. Here, after every step of the chassis, each man
   on the ground is tested against each hull that has a body (its box, the chassis's L by B, turned by its heading), and
   what happens is what happens between a 78 kg man and a hull of some tonnes:

     HE WALKS INTO IT   the hull does not give: he is put back on its face along the shallower way out (so a man who
                        walks into a hull's side slides along it), as a man is stopped by a wall.
     IT DRIVES INTO HIM the face's own speed at his place, v_n = (v_cg + w x r) . n, the hull's velocity where it meets
                        him, along the face's outward normal. Under a metre a second he is pushed aside (a crawl, a
                        nudge); over it he is knocked down and sent off at the face's speed (an inelastic blow: a man
                        struck by a flat-fronted vehicle is carried forward at about its speed and falls, the "forward
                        projection" of collision studies), through the battle's own body throw (blast-throw.js
                        throwBody: the short flight, the landing, the slide) and, past the speed at which a blow breaks
                        things, its blunt injury (blastImpact). The hull loses what he gained, J = m v_n, as a push
                        back on it at his place for one substep (chassis.ts CH.force): a Mule at 10 m/s loses 0.3 m/s to
                        a man, a Basilisk nothing it can feel.
     IT RUNS OVER HIM   a man lying in its way is passed over by the belly if he is between the tracks or the wheels
                        (a hull's clearance, some 0.45 m, is more than a man lying flat); under a track or a wheel he is
                        crushed by what that wheel carries (the chassis's own load on it, W.N), once a pass. Severity by
                        the load, EST: a Mule's wheel (some 6.5 kN) a serious wound, a Basilisk's road wheel (some 50 kN)
                        a mortal one.

   Not tested: a man aboard (mounted, inside), a man climbing in (his mountTarget), a man already thrown, the dead, and
   the infected's own bodies when the infection model keeps them (they are men to the hull as well). The driver also
   sees his own men in his way (S.menAhead, read by vehicle-drive.js): he slows to stop two metres short of them, and
   if they have not moved after a while he edges on at a walk, as drivers do, and they are pushed aside.

   Switched off (S.hullMenModel.on = false), nothing here runs. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const HM      = S.hullMenModel = {
    on: true,
    r: 0.3,          // m: a man's half width (shoulders), EST
    mass: 78,        // kg: a man in fighting order (blast-throw.js THROW.body)
    push: 1.0,       // m/s: a face slower than this pushes him aside; faster, he is knocked down
    hurt: 2.5,       // m/s: past this the blow itself is a blunt injury (blast-throw.js: injurious x 0.55)
    wait: 5,         // s a driver waits for his own men to clear his way before he edges on (EST: a few seconds to step aside)
    creep: 0.5,      // m/s he edges on at
    clear: 2,        // s his way must be clear of them before a stop for them is over
  };

  /* Which men a hull is tested against: on the ground, alive, not in or getting into this hull. */
  function free(u     , v     )          {
    return !!u && u.alive && !u.dead && !u.mounted && !u.inVehicle && !u.aboard && !u.thrown && !u.vehicle && !u.editorRemoved && u.mountTarget !== v.id;
  }
  /* The vehicles with a body on the ground. */
  function hullsOf(sim     )        {
    const out        = [];
    for (const v of sim.vehicles || []) if (v._ch && !v.editorRemoved && !v.departed) out.push(v);
    for (const v of sim.transports || []) if (v._ch && !v.editorRemoved && !v.departed && !v.aircraft && !v.boat) out.push(v);
    return out;
  }
  function nameOf(sim     , v     )         {
    const c = sim.vehicleClass ? sim.vehicleClass(v) : null;
    return v.transport ? 'lorry' : (c && c.name) || 'vehicle';
  }

  /* One hull against the men near it, after the chassis has moved it this step. */
  function meet(sim     , v     , men       )       {
    const b = v._ch, CH = S.chassisModel, api = CH.api;
    /* (Into the hill) a hull whose pose or motion is not a number is nowhere a man can meet it: it is passed by. Every
       test below asks whether a man is inside (a comparison NaN fails), not whether he is outside (one NaN passes), so
       one hull gone wrong in the chassis cannot put every man near it at NaN, as it once put 502 in one step */
    const fin = Number.isFinite;
    if (!(fin(v.x) && fin(v.y) && fin(v.angle || 0) && fin(b.L) && fin(b.B) && fin(b.vx) && fin(b.vy) && fin(b.vz) && fin(b.wx) && fin(b.wy) && fin(b.wz))) return;
    const L = b.L / 2, B = b.B / 2, r = HM.r, R = Math.sqrt(L * L + B * B) + r;
    const a = v.angle || 0, c = DM.cos(a), s = DM.sin(a);
    let moving = Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.wz) > 0.05;
    for (let i = 0; i < men.length; i++) {
      const u = men[i];
      const dx = u.x - v.x, dy = u.y - v.y;
      if (!(dx <= R && dx >= -R && dy <= R && dy >= -R) || !free(u, v)) continue;
      /* in the hull's own axes (x forward, y right): inside its box and his own width? */
      const lx = dx * c + dy * s, ly = -dx * s + dy * c;
      const ox = L + r - Math.abs(lx), oy = B + r - Math.abs(ly);
      if (!(ox > 0 && oy > 0)) continue;
      /* a man well above or below the hull (on a floor of a building it stands beside) is not in its way */
      const g = sim.heightAt ? sim.heightAt(u.x, u.y) : 0;
      if ((u.z || g) > (v.z != null ? v.z : g) + b.H || (u.z || g) < (v.z != null ? v.z : g) - 1) continue;
      /* the shallower way out, and the face's outward normal that way, in the world */
      const alongX = ox < oy, sx = lx >= 0 ? 1 : -1, sy = ly >= 0 ? 1 : -1;
      const nx = alongX ? c * sx : -s * sy, ny = alongX ? s * sx : c * sy, depth = alongX ? ox : oy;
      /* the hull's own velocity there */
      api.matrix(b);
      const W = api.pointOf(b, lx, ly, 0.5);
      const vn = W.vx * nx + W.vy * ny, vh = Math.hypot(W.vx, W.vy);
      const lying = u.posture === 'prone' || u.downUntil > sim.time || !!u.incapacitated;
      if (lying && moving && vh > 0.3) {
        /* passed over: under its running gear, or between it */
        runOver(sim, v, b, u, lx, ly);
        continue;
      }
      /* (Contact 7.74) a man who walks or runs into it: his own way into its face meets it (contact.ts: the hull takes
         his push at his place and lurches on its springs, he comes back off it and is hurt by what he met) */
      const into = -((u._vx || 0) * nx + (u._vy || 0) * ny), CM = S.contactModel;
      if (CM && CM.on && !lying && !(vn > HM.push) && into > CM.min && sim.bodyMeet && S.contactBlind && S.contactBlind(u)) {
        sim.bodyMeet(u, { kind: 'hull', v, mass: b.m || 2000, mat: 'sheet', nx, ny }, nx, ny, into + Math.max(0, vn), Math.min(b.H - 0.1, 1.1), 'ran into a vehicle');
        u._vx = (u._vx || 0) + into * nx; u._vy = (u._vy || 0) + into * ny;   // his way into it is lost (he stands at its face)
      }
      if (vn > HM.push && !lying) {
        /* struck by the face: knocked down and carried off at its speed, and hurt past a blow's speed */
        const p = { x: u.x - nx, y: u.y - ny }, CC = root.CinderContact;
        if (CC && CC.struck && CM && CM.on && sim.launchBody) {
          /* (Off his feet 7.78) the one law of two bodies meeting (contact.ts struckBy): the part its face met at its
             height (a car's at his legs, a lorry's at his middle) hurt by what both give, not a part drawn by lot; he
             leaves at what it gave him into the one flight, turned as it took him */
          const zf = Math.min(1.1, Math.max(0.4, 0.4 * b.H));
          const r = CC.struck(sim, u, { kind: 'hull', v, mass: b.m || 2000, mat: 'sheet', nx, ny }, nx, ny, vn, zf, 'struck by the ' + nameOf(sim, v));
          if (r) sim.launchBody(u, nx * r.dv, ny * r.dv, 0.15 * r.dv, { why: 'struck', spin: r.spin });
        } else {
          if (sim.throwBody) sim.throwBody(u, p, { velocity: vn }, false);
          if (vn > HM.hurt && sim.blastImpact) sim.blastImpact(u, vn, 'struck by the ' + nameOf(sim, v));
        }
        u.path = []; u.posture = 'prone';
        u.downUntil = Math.max(u.downUntil || 0, sim.time + 2 + vn);
        if (!(vn > HM.hurt)) u.intent = 'Knocked down by the ' + nameOf(sim, v);
        /* what he gained, the hull lost (one substep's push at his place) */
        const J = (sim.locoMass ? sim.locoMass(u) : HM.mass) * vn;   // (Contact 7.74) his own mass, not a standard 78 kg
        v._menJ = { fx: -nx * J, fy: -ny * J, x: u.x, y: u.y, z: (v.z || g) + 1 };
        b.asleep = false; b.still = 0; moving = true;
        if (sim.log) sim.log('VEHICLE', (u.name || 'A man') + ' was struck by the ' + nameOf(sim, v) + ' at ' + vn.toFixed(1) + ' m/s.');
      }
      /* put back on its face (a man pushed aside, or one who walked into it) unless that is into a wall */
      const px = u.x + nx * (depth + 0.01), py = u.y + ny * (depth + 0.01);
      if (fin(px) && fin(py) && (!sim.blocked || !sim.blocked(px, py, 0.25))) { u.x = px; u.y = py; }
    }
  }

  /* A man lying in a moving hull's way: the belly passes over him, a track or a wheel does not. Each wheel or road wheel
     is where the chassis has it (W.x along, W.y across); he is under it if he lies within its tread's width and its
     patch's length (with his own width). */
  function runOver(sim     , v     , b     , u     , lx        , ly        )       {
    if (u._crush && u._crush.v === v.id && sim.time < u._crush.until) return;
    let under      = null;
    for (const W of b.wheels || []) {
      if (!(W.N > 0)) continue;
      const half = W.axle === -1 ? 0.33 : 0.18;   /* a track's pad, a tyre's tread, half (EST) */
      if (Math.abs(ly - W.y) < half + HM.r && Math.abs(lx - W.x) < (W.r || 0.4) * 0.6 + HM.r) { if (!under || W.N > under.N) under = W; }
    }
    if (!under) { if (!u._under || u._under !== v.id) { u._under = v.id; u.intent = 'Lying still while the ' + nameOf(sim, v) + ' passes over'; } return; }
    u._crush = { v: v.id, until: sim.time + 2 };
    const N = under.N, sev = Math.max(0.3, Math.min(2.5, 0.6 + 0.9 * Math.log10(Math.max(1, N / 3000))));
    const k = sim.random ? sim.random() : 0.5, region = k < 0.4 ? 'chest' : k < 0.65 ? 'abdomen' : k < 0.85 ? 'legs' : 'arms';
    if (sim.addWound) sim.addWound(u, region, sev, 'vehicle crush', N, null);
    u.intent = 'Run over by the ' + nameOf(sim, v);
    if (sim.log) sim.log('VEHICLE', (u.name || 'A man') + ' was run over by the ' + nameOf(sim, v) + '.');
  }

  /* The driver's look for his own men along his way (vehicle-drive.js, beside the hull look): the first place, in metres
     along the line he will drive (up to `far`), where a man of his side stands inside his hull's width and a margin, or
     null. Men of the other side are not stopped for: a crew does not halt its vehicle for the enemy. */
  S.menAhead = function (sim     , v     , line       , reverse         , far        )      {
    if (!HM.on || !line || !line.length) return null;
    const b = v._ch, L = (b ? b.L : v.w || 4) / 2, B = (b ? b.B : v.d || 2) / 2 + 0.6, reach = far + L + 2;
    const men        = [];
    for (const u of sim.units) if (u.team === v.team && free(u, v) && Math.abs(u.x - v.x) < reach && Math.abs(u.y - v.y) < reach) men.push(u);
    if (!men.length) return null;
    let ax = v.x, ay = v.y, run = 0, i = 0;
    for (let k = 1; k <= Math.min(90, Math.ceil(far)); k++) {
      let px = ax, py = ay, h = v.angle || 0, moved = false;
      while (i < line.length) {
        const q = line[i], l = Math.hypot(q.x - ax, q.y - ay);
        if (run + l >= k) { const f = (k - run) / (l || 1); px = ax + (q.x - ax) * f; py = ay + (q.y - ay) * f; h = DM.atan2(q.y - ay, q.x - ax) + (reverse ? Math.PI : 0); moved = true; break; }
        run += l; ax = q.x; ay = q.y; i++;
      }
      if (!moved) break;
      const c = DM.cos(h), s = DM.sin(h);
      for (const u of men) {
        const dx = u.x - px, dy = u.y - py, lx = dx * c + dy * s, ly = -dx * s + dy * c;
        if (Math.abs(lx) < L + 0.6 && Math.abs(ly) < B) return { u, at: k };
      }
    }
    return null;
  };

  /* The hull's push back from a man it struck: once, in the chassis's next substep. */
  const CH = S.chassisModel;
  if (CH && CH.force) CH.force('hull.men', function (sim     , b     , v     , h        )       {
    const J = v._menJ;
    if (!J || !HM.on) return;
    v._menJ = null;
    CH.api.addAt(b, J.x, J.y, J.z, J.fx / h, J.fy / h, 0);
  });

  /* (for the tests, which step the chassis by hand) one step of it */
  HM.step = function (sim     )       { for (const v of hullsOf(sim)) meet(sim, v, sim.units); };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'hull.men',
    reads: ['vehicles.pose', 'units'], writes: ['units.hull'],
    phase: 'end', after: ['chassis'],
    when: (sim     ) => HM.on && !!(CH && CH.on) && !!(sim.units && sim.units.length),
    run(sim     ) {
      const hulls = hullsOf(sim);
      if (!hulls.length) return;
      for (const v of hulls) meet(sim, v, sim.units);
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
