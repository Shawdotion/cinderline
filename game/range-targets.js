/* GENERATED from src/range-targets.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* range-targets.ts (The range): targets a round can strike, and what each does when it is.

   range.ts's screen (The muster 7.25) is a plane a round's chord is tested against, fixed where its lane is, for the base's
   practices. A range to shoot on wants more: steel that swings and rings, figures that fall and come up again, a figure that
   runs on a rail, a sheet the range house's carrier takes down the bay. So a target here is a body of the battle's: it is met
   by the battle's own round as an object (ballistics.ts asks collisionCandidates for what is near the round's line, and a
   target where it is this step is one of them, as a moving transport is: reinforcements.ts), and what it costs the round to
   go through it is the battle's own hook for that (materialResistance), where the strike is read off the target's own face.
   Nothing is decided by a die: where the round went is where the battle flew it.

   KINDS
     paper    a sheet on a frame (a Figure 11, a zeroing grid of 25 mm squares, a bullseye): a round goes through and leaves
              a hole where it went, on the sheet's own face; the sheet costs it a couple of joules
     steel    an AR500 plate 10 mm thick hung by two chains from a crossbar. Struck, it takes the round's momentum (the
              round flattens and spatters on its face, a little coming back: J = m v (1 + e), e = 0.15, EST) and swings as a
              pendulum on its chains (its centre moves on a circle of the chain's length, the plate kept upright: v = J/m,
              h = v^2/2g), and a strike off its middle twists it on the two chains as a bifilar pendulum (restoring
              torque m g d^2/(4L) a radian). It rings by the battle's own sound of a strike on steel (impact-audio.ts),
              heard where the shooter is when the sound has come back. A round with more in it than the plate's rating
              goes through it (a 12.7 mm close in), less what the plate took.
     popup    a Figure 11 on a lifter: up for its time, down when a round strikes the figure (the lifter's own sensor), up
              again after a rest; on its way down or up it turns on its hinge at its foot
     mover    a Figure 11 on a trolley on a rail behind a mantlet of earth, back and forth at a walk or a run, a second at
              each end; the round meets it where it is in the step it crosses (its box at the step's middle)
     carrier  the range house's: a sheet on a carrier on the overhead rail of its bay, sent to a distance at 1.5 m/s

   THE CONTRACT
     sim.rangeTargets                     [{id, kind, lane, dist, label, x, y, cz, face: {w, h, shape}, holes, hits, ...}]
     sim.rangeTargetsLay(R)               the targets of a range (firing-range.ts calls it)
     sim.rangeProgram(what, arg)          'popups' {on, exposure, rest}, 'mover' {on, speed}, 'carrier' {bay, dist},
                                          'patch' {lane|id} (fresh sheets, painted steel)
     sim.rangeStrikes                     the last strikes [{id, kind, t, x, y, by, e, dist, heardAt}]
     S.rangeTargetModel                   figures and switch
   Determinism: none of it draws from the battle's stream; the pop-ups' order is a hash of the battle's seed. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath || Math;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  const RT      = S.rangeTargetModel = {
    on: true,
    g: 9.81,
    /* paper: a Figure 11 (range.ts's figures), a zeroing card of 25 mm squares, a bullseye card; the sheet's cost (J) */
    fig11: { w: 0.445, h: 1.145 }, sheet: 2,
    /* steel: AR500 plates 10 mm thick (7,850 kg/m^3); chains 0.3 m; what a plate stops before a round goes through it (J at
       the face, EST: AR500 is rated for rifle rounds at their muzzles; a 12.7 mm close in goes through; an AP core meets it
       at 0.6 of it, as machines.ts has its plates met); how much of the round's momentum comes back off it (e); its swing's
       damping (a share of critical, EST: the chains' rub and the air: a few swings to rest) */
    steel: { t: 0.01, rho: 7850, chain: 0.3, rating: 9000, ap: 0.6, e: 0.15, zeta: 0.045, twistZeta: 0.06 },
    /* pop-ups: up this long (s), down this long, the lifter's half-second each way; how many rounds on the figure take it
       down (1: any strike the sensor feels) */
    popup: { exposure: 5, rest: 3, lift: 0.5, hits: 1, cost: 20 },
    /* the mover: a walk and a run (m/s, EST), its pause at each end (s) */
    mover: { walk: 1.4, run: 3.5, pause: 1.0 },
    carrier: { v: 1.5 },
    stats: { strikes: 0, steel: 0, through: 0, paper: 0, downs: 0 },
  };
  const on = () => RT.on === true;
  const ground = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(x, y) || 0 : 0);
  function hash(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }

  /* ---- a target ------------------------------------------------------------------------------------------------------ */
  let NEXT = 1;
  /* a target facing west down the range (its face's normal toward the firing line, -x), its face's middle cz over the ground */
  function make(sim     , kind        , o     )      {
    const T      = { id: 'rt' + NEXT++, kind, lane: o.lane != null ? o.lane : null, dist: o.dist || 0, label: o.label || kind,
      x: o.x, y: o.y, cz: o.cz, x0: o.x, y0: o.y, face: o.face, up: true, holes: []         , marks: []         , hits: 0, struck: -1,
      lift: 1, vx: 0, vy: 0, yaw: Math.PI, house: !!o.house };
    if (kind === 'steel') {
      /* the plate and its chains swing as one about the bar (a physical pendulum: its middle rc below the bar, its inertia
         about the bar m (rc^2 + h^2/12)); the two chains d apart make its twist about the vertical a bifilar pendulum's */
      const F = o.face, area = F.shape === 'circle' ? Math.PI * F.w * F.w / 4 : F.w * F.h, m = area * RT.steel.t * RT.steel.rho;
      const rc = RT.steel.chain + F.h / 2;
      T.steel = { m, L: RT.steel.chain, rc, I: m * (rc * rc + F.h * F.h / 12), th: 0, w: 0, ph: 0, pw: 0, d: F.w * 0.8, Iz: m * F.w * F.w / 12,
        bar: o.cz + rc };
    }
    if (kind === 'popup') T.pop = { state: 'up', since: 0, next: o.start || 0, need: RT.popup.hits, got: 0 };
    if (kind === 'mover') T.mov = { a: o.a, b: o.b, v: o.speed || RT.mover.walk, dir: 1, pause: 0, on: o.on !== false };
    if (kind === 'carrier') T.car = { x0: o.x0, x1: o.x1, to: o.x, v: RT.carrier.v };
    /* its box for the battle's rounds: an object of the battle's shape (x, y over the ground, z its foot over the ground,
       w along x, d along y, h), marked as this target's */
    T.o = { id: T.id, x: T.x, y: T.y, z: 0, w: 0.02, d: F0(T).w, h: F0(T).h, yaw: 0, material: kind === 'steel' ? 'steel' : 'canvas', hp: 1e12, rtMark: T, label: T.label };
    place(sim, T);
    (sim.rangeTargets || (sim.rangeTargets = [])).push(T);
    return T;
  }
  const F0 = (T     ) => T.face;
  /* where its box is this step: its face where it hangs, swings, rides or stands (its depth the swing's sweep along the
     range, its width and height the face's), its foot over the ground */
  function place(sim     , T     )       {
    const o = T.o, F = T.face;
    let cx = T.x, cy = T.y, cz = T.cz, w = 0.03, h = F.h, d = F.w;
    if (T.kind === 'steel') {
      /* its middle on a circle of rc round the bar; its box the plate as it hangs now, tipped by the swing and turned by
         the twist (a level box round it) */
      const s = T.steel, st = DM.sin(s.th), ct = DM.cos(s.th), sp = Math.abs(DM.sin(s.ph)), cp = Math.abs(DM.cos(s.ph));
      cx = T.x0 + s.rc * st; cz = s.bar - s.rc * ct;
      w = Math.max(0.03, RT.steel.t + Math.abs(st) * F.h + sp * F.w);
      d = Math.max(0.05, cp * F.w + sp * RT.steel.t);
      h = Math.max(0.05, Math.abs(ct) * F.h + Math.abs(st) * RT.steel.t);
    }
    if (T.kind === 'popup') { h = F.h * T.lift; cz = T.cz - F.h / 2 + h / 2; w = 0.03 + F.h * (1 - T.lift) * 0.2; }
    T.x = cx;
    o.x = cx; o.y = cy; o.w = w; o.d = d; o.h = Math.max(0.02, h);
    o.z = cz - h / 2 - ground(sim, cx, cy);
  }

  /* ---- the strike, read off the target's face ---------------------------------------------------------------------------- */
  /* The face's frame now: its middle, its normal toward the line, its right (as the shooter sees it) and its up. A plate's
     normal is tipped back by its swing and turned by its twist. */
  function faceOf(T     )      {
    /* at rest: facing the line (-x), its right as the shooter sees it (he faces +x: his right is +y), its up */
    let nx = -1, ny = 0, nz = 0, rx = 0, ry = 1, rz = 0, ux = 0, uy = 0, uz = 1;
    let cx = T.x, cy = T.y, cz = T.cz;
    if (T.kind === 'steel') {
      /* swung back by th about the bar (its bottom away from the line: its face looks down), twisted by ph about the
         vertical: the normal, the right level, the up their cross */
      const s = T.steel, ct = DM.cos(s.th), st = DM.sin(s.th), cp = DM.cos(s.ph), sp = DM.sin(s.ph);
      nx = -ct * cp; ny = -ct * sp; nz = -st;
      rx = -sp; ry = cp; rz = 0;
      ux = ry * nz - rz * ny; uy = rz * nx - rx * nz; uz = rx * ny - ry * nx;
      cx = T.x0 + s.rc * st; cz = s.bar - s.rc * ct;
    }
    if (T.kind === 'popup' && T.lift < 1) {
      /* folded back on its hinge at its foot: its up turned toward +x by (1 - lift) of a quarter turn */
      const a = (1 - T.lift) * Math.PI / 2, ca = DM.cos(a), sa = DM.sin(a), foot = T.cz - T.face.h / 2;
      ux = sa; uz = ca; nx = -ca; nz = sa;
      cz = foot + ca * T.face.h / 2; cx = T.x0 + sa * T.face.h / 2;
    }
    return { cx, cy, cz, n: [nx, ny, nz], r: [rx, ry, rz], u: [ux, uy, uz] };
  }
  function inside(T     , x        , y        )                {
    const F = T.face;
    if (F.shape === 'circle') return x * x + y * y <= F.w * F.w / 4 ? 'plate' : null;
    if (Math.abs(x) > F.w / 2 || Math.abs(y) > F.h / 2) return null;
    if (F.shape === 'fig11') {
      /* the figure on its sheet (range.ts's: the sheet a screen, the figure on it) */
      return Math.abs(x) <= RT.fig11.w / 2 && Math.abs(y) <= RT.fig11.h / 2 ? 'figure' : 'sheet';
    }
    return T.kind === 'steel' ? 'plate' : 'sheet';
  }
  const baseResist = P.materialResistance;
  P.materialResistance = function (           o     , p     , hit     ) {
    const T = o && o.rtMark;
    if (!T || !on()) return baseResist.apply(this, arguments);
    const real = p && p.ignored instanceof Set;
    /* the round's line through the face's plane, from where it met the box */
    const v = Math.hypot(p.vx || 0, p.vy || 0, p.vz || 0) || 1, d = [(p.vx || 0) / v, (p.vy || 0) / v, (p.vz || 0) / v];
    const Fc = faceOf(T), n = Fc.n, dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2];
    if (!real) return T.kind === 'steel' ? RT.steel.rating : RT.sheet;
    if (Math.abs(dn) < 1e-4) return 0;
    const px = p.x != null ? p.x : 0, py = p.y != null ? p.y : 0, pz = p.z != null ? p.z : 0;
    const s0 = ((Fc.cx - px) * n[0] + (Fc.cy - py) * n[1] + (Fc.cz - pz) * n[2]) / dn;
    const X = [px + d[0] * s0, py + d[1] * s0, pz + d[2] * s0];
    const lx = (X[0] - Fc.cx) * Fc.r[0] + (X[1] - Fc.cy) * Fc.r[1] + (X[2] - Fc.cz) * Fc.r[2];
    const ly = (X[0] - Fc.cx) * Fc.u[0] + (X[1] - Fc.cy) * Fc.u[1] + (X[2] - Fc.cz) * Fc.u[2];
    const on_ = inside(T, lx, ly);
    /* inside the box but off the face (a swung plate's box is the sweep of its swing): nothing struck */
    if (!on_) return 0;
    if (T.kind === 'popup' && T.lift < 0.5) return 0;
    const E = p.energy || 0, sq = Math.abs(dn);
    /* through it: steel when the round brings more than its rating square to it; a sheet (paper, a pop-up's, a runner's)
       when it brings more than the sheet costs it (ballistics.ts: the cost over how squarely it meets it), which is almost
       always (Clean edges: its back shows the hole) */
    const rating = T.kind === 'steel' ? RT.steel.rating * (p.ap ? RT.steel.ap : 1) * (p.slap ? 0.4 : 1) : 0;
    const thru = T.kind === 'steel' ? E * sq > rating : E * Math.max(0.15, sq) > (T.kind === 'popup' ? RT.popup.cost : RT.sheet);
    strike(this, T, p, lx, ly, on_, E, sq, d, thru);
    if (T.kind === 'steel') {
      if (thru) { RT.stats.through++; return rating; }
      return E / Math.max(0.15, sq) + 1;
    }
    if (T.kind === 'popup') return RT.popup.cost;
    return RT.sheet;
  };
  /* what the strike does: a hole in a sheet, a mark and a swing on steel, a figure down */
  /* (Crisp strikes) the mark a strike leaves, as the battle's strikes leave theirs (strike-marks.ts: its size from the round
     and the face, laid along the round's line), kept in the face's own terms (right, up) so it rides the face as it swings,
     folds and runs */
  function markOf(sim     , T     , p     , E        , thru         , lx        , ly        )      {
    const SMk = root.CinderStrikeMarks; if (!SMk) return null;
    const F = faceOf(T), X = [F.cx + F.r[0] * lx + F.u[0] * ly, F.cy + F.r[1] * lx + F.u[1] * ly, F.cz + F.r[2] * lx + F.u[2] * ly];
    const m = SMk.mark(sim, p, T.o.material, F.n, E, thru, X[0], X[1], X[2], sim.time);
    if (!m) return null;
    /* no further than the face's own edge: a strike near it leaves on the face only what lands on it (its spray, its
       tears), the hole or the smear itself kept at its size */
    const f = T.face, edge = f.shape === 'circle' ? f.w / 2 - Math.hypot(lx, ly) : Math.min(f.w / 2 - Math.abs(lx), f.h / 2 - Math.abs(ly));
    const local = (q     ) => {
      const ux = q.u[0] * F.r[0] + q.u[1] * F.r[1] + q.u[2] * F.r[2], uy = q.u[0] * F.u[0] + q.u[1] * F.u[1] + q.u[2] * F.u[2], ul = Math.hypot(ux, uy) || 1;
      const k = Math.min(1, Math.max(edge, q.r * 1.05) / Math.max(q.su, q.sv)), sv = q.sv * k, hf = Math.min(0.99, q.r / sv);
      return { kind: q.kind, su: q.su * k, sv, ux: ux / ul, uy: uy / ul, r: q.r, seed: q.seed, p3: q.code + hf, p4: q.p4, rgb: q.rgb };
    };
    const mk      = local(m);
    /* (Clean edges) a round through it leaves by its back, and the back shows it (strike-marks.ts exitMark): a sheet its
       hole without the wipe, steel its lip; drawn on the back as the face swings, folds or runs (gl-range.ts strikeOn) */
    const out = thru && SMk.exitMark ? SMk.exitMark(sim, p, T.o.material, [-F.n[0], -F.n[1], -F.n[2]], E, T.o.w || 0.006, m.depth || 0, X[0], X[1], X[2], sim.time) : null;
    mk.out = out ? local(out) : null;
    return mk;
  }
  function strike(sim     , T     , p     , lx        , ly        , where        , E        , sq        , d          , thru          )       {
    RT.stats.strikes++;
    const mk = markOf(sim, T, p, E, !!thru, lx, ly);
    T.hits++; T.struck = sim.time;
    const rec      = { id: T.id, kind: T.kind, t: +sim.time.toFixed(3), x: +lx.toFixed(4), y: +ly.toFixed(4), on: where, by: typeof p.owner === 'number' ? p.owner : null,
      e: Math.round(E), v: Math.round(Math.hypot(p.vx, p.vy, p.vz)), dist: T.dist, label: T.label, heardAt: null };
    if (T.kind === 'steel') {
      RT.stats.steel++;
      const s = T.steel, vb = Math.hypot(p.vx, p.vy, p.vz) || 1;
      /* the round's momentum along the face's normal (m v = 2 E / v), flattened and spattered with a little coming back:
         J = m v (1 + e) */
      const J = (2 * E / vb) * sq * (1 + RT.steel.e);
      /* an angular impulse about the bar, J times how far below the bar it struck (rc - ly): w = J (rc - ly) / I; struck
         off its middle by lx, twisted on the two chains about the vertical: that side pushed away, J lx / Iz */
      const back = d[0] >= 0 ? 1 : -1;
      s.w += back * J * (s.rc - ly) / s.I;
      s.pw += -back * J * lx / s.Iz;
      T.marks.push(thru ? { x: lx, y: ly, t: sim.time, hole: true, mk } : { x: lx, y: ly, t: sim.time, mk });
      if (T.marks.length > 160) T.marks.splice(0, T.marks.length - 160);
      rec.J = +J.toFixed(3);
      /* the sound's way back to where the round came from: the plate's distance over the speed of sound (the air's: 331.3 m/s
         and 0.606 m/s a degree) */
      const air = sim.airTempAt ? sim.airTempAt(T.x, T.y, T.cz) : null, c = 331.3 + 0.606 * (air != null ? air : 15);
      const sh = typeof p.owner === 'number' && sim.unitById ? sim.unitById(p.owner) : null, from = sh ? Math.hypot(T.x - sh.x, T.y - sh.y) : T.dist;
      rec.heardAt = +(sim.time + from / c).toFixed(3); rec.c = +c.toFixed(1);
    } else {
      RT.stats.paper++;
      T.holes.push({ x: lx, y: ly, t: sim.time, on: where, mk });
      if (T.holes.length > 300) T.holes.splice(0, T.holes.length - 300);
      if (T.kind === 'popup' && where === 'figure' && T.pop.state === 'up') {
        T.pop.got++;
        if (T.pop.got >= T.pop.need) { T.pop.state = 'falling'; T.pop.since = sim.time; T.pop.got = 0; RT.stats.downs++; rec.down = true; }
      }
    }
    const L = sim.rangeStrikes || (sim.rangeStrikes = []);
    L.push(rec); if (L.length > 400) L.splice(0, L.length - 400);
    if (root.CinderEngine) root.CinderEngine.emit(sim, 'range.target', rec);
  }
  /* The rounds near a round's line include the targets up where they are this step (as the transports are,
     reinforcements.ts): only those within the line's own reach. */
  const baseCands = P.collisionCandidates;
  /* whether target T is in the reach of a stretch whose box, 2 m round, runs x0 to x1 and y0 to y1: up, and a pop-up
     more than half lifted */
  function inReach(T     , x0        , x1        , y0        , y1        )          {
    if (!T.up || T.o.x < x0 || T.o.x > x1 || T.o.y < y0 || T.o.y > y1) return false;
    return !(T.kind === 'popup' && T.lift < 0.5);
  }
  P.collisionCandidates = function (           a     , b     ) {
    const out = baseCands.apply(this, arguments), L = this.rangeTargets;
    if (!L || !L.length || !on()) return out;
    const x0 = Math.min(a.x, b.x) - 2, x1 = Math.max(a.x, b.x) + 2, y0 = Math.min(a.y, b.y) - 2, y1 = Math.max(a.y, b.y) + 2;
    for (let i = 0; i < L.length; i++) if (inReach(L[i], x0, x1, y0, y1)) out.push(L[i].o);
    return out;
  };
  /* (The short way 7.293) This layer says what it wraps and when it adds nothing, as every layer of collisionCandidates
     loaded after sim-fastpath.ts must (Clear sight 7.37.21, its plainCandidates). One that says nothing stands the fast
     line of sight aside in every battle, range or none: from The range 7.203 every man's every line went the long way,
     the whole candidate list and the nearest strike, and the base battle (14 squads against 60) ran eleven times slower
     for it. With no target up within reach of the stretch it hands back the list it was given, and says so. */
  (P.collisionCandidates       ).inner = baseCands;
  (P.collisionCandidates       ).quiet = function (           a     , b     )          {
    const L = this.rangeTargets;
    if (!L || !L.length || !on()) return true;
    const x0 = Math.min(a.x, b.x) - 2, x1 = Math.max(a.x, b.x) + 2, y0 = Math.min(a.y, b.y) - 2, y1 = Math.max(a.y, b.y) + 2;
    for (let i = 0; i < L.length; i++) if (inReach(L[i], x0, x1, y0, y1)) return false;
    return true;
  };

  /* ---- each step: the plates swing, the figures go up and down, the mover runs, the carriers travel ---------------------- */
  function stepSteel(T     , dt        )       {
    /* the swing: I th'' = -m g rc sin th (w0^2 = m g rc / I); the twist on two chains d apart and L long: Iz ph'' = -(m g d^2 /
       4L) sin ph; each damped by its share of critical; small substeps for a light plate struck hard */
    const s = T.steel, g = RT.g, w2 = s.m * g * s.rc / s.I, w0 = Math.sqrt(w2), t2 = s.m * g * s.d * s.d / (4 * s.L * s.Iz), wt = Math.sqrt(t2);
    const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
    for (let k = 0; k < n; k++) {
      s.w += (-w2 * DM.sin(s.th) - 2 * RT.steel.zeta * w0 * s.w) * h; s.th += s.w * h;
      s.pw += (-t2 * DM.sin(s.ph) - 2 * RT.steel.twistZeta * wt * s.pw) * h; s.ph += s.pw * h;
    }
    s.th = clamp(s.th, -2.6, 2.6);
    if (Math.abs(s.th) < 1e-5 && Math.abs(s.w) < 1e-4) { s.th = 0; s.w = 0; }
    if (Math.abs(s.ph) < 1e-5 && Math.abs(s.pw) < 1e-4) { s.ph = 0; s.pw = 0; }
  }
  function stepPopup(sim     , T     , R     )       {
    const Pp = T.pop, now = sim.time, lift = RT.popup.lift;
    const prog = R && R.popups;
    if (Pp.state === 'falling') { T.lift = clamp(1 - (now - Pp.since) / lift, 0, 1); if (T.lift <= 0) { Pp.state = 'down'; Pp.since = now; } }
    else if (Pp.state === 'rising') { T.lift = clamp((now - Pp.since) / lift, 0, 1); if (T.lift >= 1) { Pp.state = 'up'; Pp.since = now; } }
    else if (Pp.state === 'up') {
      T.lift = 1;
      if (prog && prog.on && now - Pp.since >= (prog.exposure || RT.popup.exposure)) { Pp.state = 'falling'; Pp.since = now; }
    } else if (Pp.state === 'down') {
      T.lift = 0;
      if (prog && prog.on && now - Pp.since >= (prog.rest || RT.popup.rest) + Pp.next) { Pp.state = 'rising'; Pp.since = now; Pp.next = ((hash(T.id + ':' + Math.floor(now)) % 1000) / 1000) * 2; }
      if (!prog || !prog.on) { if (now - Pp.since >= RT.popup.rest) { Pp.state = 'rising'; Pp.since = now; } }
    }
  }
  function stepMover(T     , dt        )       {
    const M = T.mov;
    if (!M.on) return;
    if (M.pause > 0) { M.pause -= dt; T.vy = 0; return; }
    const y = T.y + M.dir * M.v * dt;
    if (M.dir > 0 && y >= M.b) { T.y = M.b; M.dir = -1; M.pause = RT.mover.pause; T.vy = 0; return; }
    if (M.dir < 0 && y <= M.a) { T.y = M.a; M.dir = 1; M.pause = RT.mover.pause; T.vy = 0; return; }
    T.vy = M.dir * M.v; T.y = y;
  }
  function stepCarrier(T     , dt        )       {
    const C = T.car, d = C.to - T.x0;
    if (Math.abs(d) < 1e-3) { T.vx = 0; return; }
    const step = Math.sign(d) * Math.min(Math.abs(d), C.v * dt);
    T.x0 += step; T.x = T.x0; T.vx = step / dt;
  }
  function stepAll(sim     , dt        )       {
    const L = sim.rangeTargets; if (!L) return;
    const R = sim.firingRange;
    for (const T of L) {
      if (T.kind === 'steel') stepSteel(T, dt);
      else if (T.kind === 'popup') stepPopup(sim, T, R);
      else if (T.kind === 'mover') stepMover(T, dt);
      else if (T.kind === 'carrier') stepCarrier(T, dt);
      /* a moving target's box at the middle of the step the rounds are flown in */
      if (T.kind === 'mover') { const y = T.y; T.y = y + T.vy * dt / 2; place(sim, T); T.y = y; }
      else place(sim, T);
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'range.targets', reads: ['rangeTargets'], writes: ['rangeTargets'], phase: 'start',
    when: (sim     ) => on() && !!(sim.rangeTargets && sim.rangeTargets.length),
    run(sim     , dt        ) { stepAll(sim, dt); },
  });

  /* ---- the range's targets, laid ----------------------------------------------------------------------------------------- */
  P.rangeTargetsLay = function (           R     ) {
    if (!on() || !R) return null;
    this.rangeTargets = [];
    const FRm = S.firingRangeModel, line = R.line, lane = (i        ) => R.lanes[i] ? R.lanes[i].y : 370 + 4.5 * i;
    const A = (x        , y        ) => ({ x, y });
    const add = (kind        , o     ) => { const T = make(this, kind, o); if (T.lane != null && R.lanes[T.lane]) R.lanes[T.lane].kinds.push(T.id); return T; };
    /* lane 1: a zeroing card at 25 m; lane 2: a zeroing card at 100 m and a Figure 11 beside it */
    add('paper', { lane: 0, dist: 25, label: 'Zeroing card, 25 m', ...A(line + 25, lane(0)), cz: 1.0, face: { w: 0.6, h: 0.6, shape: 'grid', grid: 0.025 } });
    add('paper', { lane: 1, dist: 100, label: 'Zeroing card, 100 m', ...A(line + 100, lane(1) - 0.9), cz: 1.1, face: { w: 1.0, h: 1.0, shape: 'grid', grid: 0.1 } });
    add('paper', { lane: 1, dist: 100, label: 'Figure 11, 100 m', ...A(line + 100, lane(1) + 0.9), cz: 1.1, face: { w: 1.22, h: 1.22, shape: 'fig11' } });
    /* lanes 3 and 4: steel, 100 to 600 m, each a little to the side of the last so none hides another */
    const plates        = [[2, 100, -1.4, { w: 0.25, h: 0.25, shape: 'circle' }], [2, 200, 0, { w: 0.3, h: 0.5, shape: 'rect' }], [2, 300, 1.4, { w: 0.3, h: 0.5, shape: 'rect' }],
      [3, 400, -1.4, { w: 0.45, h: 0.75, shape: 'rect' }], [3, 500, 0, { w: 0.45, h: 0.75, shape: 'rect' }], [3, 600, 1.4, { w: 0.5, h: 0.85, shape: 'rect' }]];
    for (const [i, d, off, face] of plates) add('steel', { lane: i, dist: d, label: 'Steel, ' + d + ' m', ...A(line + d, lane(i) + off), cz: 1.05, face });
    /* lanes 5 and 6: pop-ups */
    [[4, [50, 100, 150, 200, 250, 300]], [5, [75, 125, 175, 225, 275]]].forEach(([i, ds]     ) => ds.forEach((d        , k        ) =>
      add('popup', { lane: i, dist: d, label: 'Figure 11 on a lifter, ' + d + ' m', ...A(line + d, lane(i) + (k % 2 ? 1.3 : -1.3)), cz: 0.62, face: { w: 0.5, h: 1.15, shape: 'fig11' }, start: k * 0.7 })));
    /* lane 7: the mover at 150 m, its rail across lanes 7 and 8 behind a mantlet */
    const ya = lane(6) - 2, yb = lane(7) + 2;
    R.mover = add('mover', { lane: 6, dist: 150, label: 'Running man, 150 m', ...A(line + 150, ya), a: ya, b: yb, cz: 1.0, face: { w: 0.5, h: 1.15, shape: 'fig11' }, speed: RT.mover.walk });
    /* the range house: a carrier in each bay with a sheet, sent to 7 m */
    if (R.house) for (const b of R.house.bays) {
      const T = add('carrier', { lane: null, dist: 7, label: 'Bay ' + (b.k + 1) + ' carrier', house: true, ...A(b.near + 4, b.y), x0: b.near, x1: b.far, cz: 1.45, face: { w: 0.45, h: 0.6, shape: 'bull' } });
      T.bay = b.k; b.carrier = T.id;
    }
    R.popups = { on: true, exposure: RT.popup.exposure, rest: RT.popup.rest };
    /* the mover's mantlet: a bank of earth in front of its rail (what a round low at the runner meets) */
    if (FRm && this.object) {
      const o = this.object(line + 147, (ya + yb) / 2, 2.4, yb - ya + 3, 1.05, 'sand', 60000);
      o.drawnBy = 'range'; o.rangeLook = 'berm'; o.fixture = 'berm'; o.fabric = 'bank'; o.label = 'Mantlet';
      /* and the lifters' own little banks */
      for (const T of this.rangeTargets) if (T.kind === 'popup') { const b = this.object(T.x0 - 1.2, T.y, 0.9, 1.0, 0.45, 'sand', 20000); b.drawnBy = 'range'; b.rangeLook = 'berm'; b.fixture = 'berm'; b.label = 'Lifter mound'; }
      this.objects.forEach((q     , i        ) => { q.id = i; });
      if (this.rebuildSpatial) this.rebuildSpatial();
    }
    return this.rangeTargets;
  };
  /* what the range's control asks */
  P.rangeProgram = function (           what        , arg      )      {
    const R = this.firingRange, L = this.rangeTargets || [];
    arg = arg || {};
    if (what === 'popups') { R.popups = Object.assign(R.popups || {}, arg); return R.popups; }
    if (what === 'mover') { const M = L.find((T     ) => T.kind === 'mover'); if (M) { if (arg.speed != null) M.mov.v = arg.speed; if (arg.on != null) M.mov.on = !!arg.on; } return M ? M.mov : null; }
    if (what === 'carrier') {
      const T = L.find((q     ) => q.kind === 'carrier' && q.bay === arg.bay);
      if (!T || !R.house) return null;
      const b = R.house.bays[arg.bay], dist = clamp(arg.dist != null ? arg.dist : 7, b.near - R.house.line, b.far - R.house.line);
      T.car.to = R.house.line + dist; T.dist = dist; T.label = 'Bay ' + (arg.bay + 1) + ' carrier, ' + dist + ' m';
      return T;
    }
    if (what === 'patch') { for (const T of L) if (arg.id == null && arg.lane == null || T.id === arg.id || T.lane === arg.lane) { T.holes.length = 0; T.marks.length = 0; } return true; }
    return null;
  };
  /* carriers in the range house: each a sheet in its bay, sent where the bay's shooter asks */
  P.rangeCarrierFor = function (           u     )      {
    const R = this.firingRange; if (!R || !R.house || !u) return null;
    const H = R.house;
    if (u.x < H.x0 || u.x > H.x1 || u.y < H.y0 || u.y > H.y1) return null;
    let best      = null, bd = 1e9;
    for (const b of H.bays) { const d = Math.abs(b.y - u.y); if (d < bd) { bd = d; best = b; } }
    return best ? (this.rangeTargets || []).find((T     ) => T.kind === 'carrier' && T.bay === best.k) || null : null;
  };

  root.CinderRangeTargets = { model: RT, faceOf, inside };
})(typeof globalThis !== 'undefined' ? globalThis : this);
