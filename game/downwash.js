/* GENERATED from src/downwash.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* downwash.ts (the rotor road, piece 4: Downwash): the air a helicopter's rotor drives down, where it meets the ground,
   and the dust it lifts there.

   A rotor holds an aircraft up by driving air down through its disc: its thrust T is the momentum the air is given each
   second (Newton's third law). Near the ground that column meets the ground and turns out along it in every direction, a
   sheet of wind a metre or a few thick: the outwash. Until now the battle had nothing of it but a ring of drawn dust round
   a low aircraft (river-fx.js) that cut no line of sight; the grass, the smoke, the rounds and the men never felt it.

     THE JET      The column's momentum flux is the thrust, and the ground turns it into a radial wall jet, an impinging
                  jet's (Poreh, Tsuei and Cermak 1967): at r from where the column meets the ground, its fastest speed and
                  its thickness (the height where the speed has fallen to half the fastest) are
                     U_m(r) = 1.32 sqrt(M / rho) H^0.1 / r^1.1          delta(r) = 0.098 H^-0.1 r^1.1
                  M the jet's momentum flux (N), rho the air's density (kg/m^3, flight.ts rho), H the rotor's height over
                  the ground there (m); r and delta in metres. Through its thickness the speed goes as Verhoff's (1963)
                  wall-jet profile, u / U_m = 1.48 eta^(1/7) (1 - erf(0.68 eta)), eta = z / delta: nothing at the ground,
                  the most at 0.16 of the thickness, half at the thickness, a little above it. Where the column comes down
                  the jet is still turning out of it, and no air leaves faster than the column came down, at twice the
                  induced velocity (Bernoulli: the column's own pressure on the ground is all there is to drive it out), so
                  the speed is held there (2 vi, by the root of the share that comes down) until the jet's own law falls
                  under it; inside the rotor's radius R it rises from nothing (straight under it the air stands on the
                  ground) to that at R. An H-60 of 8.6 t holding a hover with its wheels 5 m up (its rotor 8.4 m up) puts 26
                  m/s along the ground from 8 to 13 m out, 20 at 16 m, 10 at 30 and 6 at 50, in a sheet 1.7 m thick at 16
                  m and 5.9 m at 50.
     WHERE        In the air's own frame the column falls straight down from the disc (momentum theory: at the induced
                  velocity vi = sqrt(T / (2 rho A)) through the disc, twice it far below; 1.5 vi on the way, EST), so it
                  reaches the ground H / (1.5 vi) after it left the disc, set back from under the hub by the aircraft's
                  velocity through the air times that time: downwind of a hover in a wind, behind an aircraft moving.
     HOW MUCH     Moving through the air faster than its own wash, the column is swept back into a long thin sheet that
                  meets the ground over a long way: the share of it that comes down as a jet is the share the ground's
                  effect on the rotor fades by (flight.ts groundFactor), 1 / (1 + (V / vi)^2), V its speed through the
                  air. Higher than two diameters the column breaks up before it reaches the ground: all of it to there,
                  none at three (EST). On its wheels with the collective down a rotor gives only the thrust of its blades
                  at the pitch the pilot's hand has left (flight.ts bladeThrust: an H-60's flat pitch some 3.4 kN of its
                  74), and one running up or down the thrust of its speed, as its square.
     ITS REACH    Out to where its fastest speed is 1.5 m/s (EST: less is lost in the wind's own gusts), some 140 m for an
                  H-60 low.

   The battle's one air carries it (sward.js P.windAt, which air.ts reads for everything that flies): a round crossing it,
   a man, a parachute and the grass feel it; an aircraft never its own (its rotor's own forces are that, flight.ts), but
   another's. The column under the disc falls at 1.5 vi on everything in it, fading to nothing a half radius from the
   ground where it turns. The smoke field carries it (smoke-field.ts flows): smoke and dust are blown out along the
   ground, and the column the jet runs through is stirred by its friction on the ground, the log law under the jet's
   fastest, u* = kappa U_m / ln(0.16 delta / z0) (kappa 0.4; z0 1 mm, bare ground: EST).

     THE DUST     Where that friction velocity is over the ground's threshold, loose grains begin to hop along it and throw
                  up dust (Bagnold 1941): the threshold u*t 0.25 m/s (Shao and Lu 2000, for loose dry soil of 0.1 mm
                  grains, EST for every loose ground), the grains' flux along the ground
                     Q = 2.61 (rho / g) u*^3 (1 + u*t / u*) (1 - u*t^2 / u*^2)    (kg per metre of width per second, White 1979)
                  and the dust lifted into the air a share of it, F = alpha Q, alpha 0.01 per metre (EST: the upper end of
                  the ratios Gillette measured, 1e-5 to 1e-2, for the silty loose top soil a landing site usually has),
                  dimming the air by 0.15 m^2 a gramme (EST: silt and fine sand, between grit's 0.04 and powder's 0.5,
                  smoke.ts). How much each place has to give is the ground's own, the blast's rule (gunlay.ts groundGives:
                  dry bare earth 1, sand 1.1, loam under its grass a third of 0.8, a road a tenth, wet ground less by its
                  wetness, frozen 0.4, snow lying 0.7 and blown white). Where grass stands its blades take most of the
                  wash's drag before the soil does (Raupach 1992, the drag partition): the soil feels 1 / sqrt(1 + beta
                  lambda) of the friction velocity, beta 90, lambda the grass's frontal area over each square metre of
                  ground (EST half its height in metres, a half at most: sward.js swardAt), so a lawn of 10 cm passes on
                  0.43 of it, a meadow of 40 cm 0.23, and the grains it moves go as the cube. It goes in along the jet as the jet's own flow is
                  shared among the field's layers (0 - 0.8, 0.8 - 2.2 and 2.2 - 8 m), four fifths of it grit that falls,
                  every tenth of a second over the ground in 4 m squares; the jet carries it out.

   S.rotorWashModel off: no wash, no dust, and the drawn ring as before. Deterministic: the battle's maths kit (CinderDMath)
   for every exp and log, sqrt from Math. */
(function (root     ) {
  'use strict';

  const Sim = root.CinderSim && root.CinderSim.Simulation;
  const DM = root.CinderDMath;
  if (!Sim || !DM) return;
  const P = Sim.prototype;

  const WASH      = Sim.rotorWashModel || (Sim.rotorWashModel = {});
  if (WASH.on === undefined) WASH.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('rotorWashModel')) L.push('rotorWashModel');
  }
  /* the jet (Poreh et al.; Verhoff), where its column comes down, how high it still reaches the ground (diameters), the
     least speed counted, and the ground's friction under it */
  const JET = WASH.jet = { k: 1.32, d: 0.098, fall: 1.5, top: [2, 3], least: 1.5, kappa: 0.4, z0: 0.001, peak: 0.16, strike: 0.2037 };
  /* the dust: threshold (m/s), White's constant, Gillette's share (1/m), extinction a kilogramme (m^2/kg), its squares (m),
     how often (s).
     (The mayfly 7.348) narrow: a column narrower than this (m; a thruster's jet, a hand across where a rotor's is metres)
     is worked on the smoke field's own cells, a metre each, and each cell within `close` of its foot is asked at `sub` by
     `sub` points: half of what it lifts comes from within a metre of the foot (the flux goes as the cube of the friction,
     which falls as r^1.4), and a 4 m square asked once at its middle gave from 0.07 to 86 times the fine sum by where
     the middles fell (measured over a hundred places, a 91 N jet from 1.7 m), and laid what it lifted across a wall the
     jet stood beside. A metre cell asked once: 0.64 to 1.18; at 2 by 2 near the foot: 0.95 to 1.04. kept: the most
     cells' ground kept. */
  const DUST = WASH.dust = { ut: 0.25, c: 2.61, alpha: 0.01, ext: 150, cell: 4, every: 0.1, beta: 90, lambda: 0.5, most: 0.5, narrow: 1, close: 1.5, sub: 2, kept: 20000 };
  const G = 9.81;
  /* the smoke field's layers over the ground (smoke-field.ts LAYER_LO, LAYER_HI) */
  const LO = [0, 0.8, 2.2], HI = [0.8, 2.2, 8];
  WASH.stats = { built: 0, washes: 0, cells: 0, lifted: 0, lees: 0 };
  /* the aircraft whose own wash a reader of the air leaves out (rotor-pilot.ts, while it reads the air it flies in) */
  WASH.except = null;
  /* (The mayfly 7.348) other sources of a wash than a rotor: each { when(sim): whether it has any now, add(sim, list):
     its washes pushed onto the list } */
  WASH.others = WASH.others || [];

  /* ---- the wall jet's profile ---------------------------------------------------------------------------------------- */

  /* erf by Abramowitz and Stegun 7.1.26 (to 1.5e-7) */
  function erf(x        )         {
    const t = 1 / (1 + 0.3275911 * x);
    return 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * DM.exp(-x * x);
  }
  /* Verhoff's profile u / U_m at eta = z / delta, and its integral from 0, tabled from eta 0 to 6 in 1/64 steps */
  const STEP = 1 / 64, NT = 6 * 64 + 1;
  const PRO = new Float64Array(NT), CUM = new Float64Array(NT);
  for (let i = 1; i < NT; i++) {
    const e = i * STEP;
    PRO[i] = 1.48 * DM.exp(DM.ln(e) / 7) * (1 - erf(0.68 * e));
    CUM[i] = CUM[i - 1] + (PRO[i - 1] + PRO[i]) * STEP / 2;
  }
  function profile(eta        )         {
    if (!(eta > 0)) return 0;
    const q = eta / STEP, i = Math.floor(q);
    if (i >= NT - 1) return 0;
    return PRO[i] + (PRO[i + 1] - PRO[i]) * (q - i);
  }
  function below(eta        )         {
    if (!(eta > 0)) return 0;
    const q = eta / STEP, i = Math.floor(q);
    if (i >= NT - 1) return CUM[NT - 1];
    return CUM[i] + (CUM[i + 1] - CUM[i]) * (q - i);
  }
  const WHOLE = CUM[NT - 1];
  const QUARTERS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

  /* ---- each aircraft's wash, once a step ------------------------------------------------------------------------------ */

                  
                                                                            
                                                                                                   
                                                                            
                                                                                                                      
                                                                    
                                                                                              
   
  /* (The mayfly 7.348) A: its rays round; inv: its rings a metre; open: nothing stands in its way (no table is read) */
                                                                                                                                        

  const ON_GROUND                          = { LANDED: true, BOARDING: true, UNLOADING: true, STARTING: true, STOPPING: true, PARKED: true };
  /* the thrust a rotor gives now (N): its forces' in flight; on its wheels, its blades' at the pitch the hand has left; an
     aircraft its forces do not fly, its weight when it is up */
  function thrustOf(sim     , h     , spin        )         {
    const FL = root.CinderFlight, F = h.fm && h.fm.owner === h ? h.fm : null;
    const ground = ON_GROUND[h.state] === true || !!(F && F.landed);
    if (!ground && F && F.T > 0) return F.T;
    if (ground) {
      if (!FL || !FL.bladeThrust || !FL.ROTOR) return 0;
      const S = FL.ROTOR[h.kind] || FL.ROTOR.h60, col = h.hand && h.hand.col > 0 ? h.hand.col : 0;
      const rz = h.type && h.type.rotorZ ? (Array.isArray(h.type.rotorZ) ? h.type.rotorZ[0] : h.type.rotorZ) : 3.4;
      const rho = FL.rho ? FL.rho(F ? F.z : 0, sim) : 1.225;
      return Math.max(0, FL.bladeThrust(S, FL.pitchOf(S, col), [0, 0, 1], [0, 0, 0], rho, rz)) * spin * spin;
    }
    const m = FL && FL.massOf && FL.ROTOR ? FL.massOf(FL.ROTOR[h.kind] || FL.ROTOR.h60, h) : 0;
    return (h.h || 0) > 0.3 && m > 0 ? m * G * spin * spin : 0;
  }

  const baseWind = P.windAt;
  /* (One fleet 7.194) A tilt-rotor's two discs each bring down their own column, from their own hub, with half the
     thrust: until now an aircraft's wash came down from its middle. k: the disc; n: how many it has. */
  function washOf(sim     , h     , k         , n         )              {
    const FL = root.CinderFlight, T = h.type;
    if (!T || !(T.rotorR > 0) || h.state === 'DOWN' || h.state === 'GONE' || h.state === 'WAITING') return null;
    const spin = sim.rotorSpin ? sim.rotorSpin(h) : 1;
    if (!(spin > 0)) return null;
    const thrust = thrustOf(sim, h, spin) / (n || 1);
    if (!(thrust > 0)) return null;
    const F = h.fm && h.fm.owner === h ? h.fm : null;
    let rz = T.rotorZ ? (Array.isArray(T.rotorZ) ? T.rotorZ[0] : T.rotorZ) : 3.4;
    let x = F ? F.x : h.x, y = F ? F.y : h.y;
    /* (The conversion 7.196) a tilt-rotor's disc where its nacelle stands it (rotors.ts hubOf, axisOf), and its wash
       leaving along its axis, turned with the airframe's pitch and bank: nz, the share of it going down, nh its share
       along the ground (x and y) */
    const RS = root.CinderRotors, tilt = !!(T.nacelle && RS && RS.nacelleOf), nac = tilt ? RS.nacelleOf(h) : Math.PI / 2;
    let nz = 1, nhx = 0, nhy = 0;
    if (tilt && FL && FL.axes) {
      const Ax = FL.axes(F ? F.yaw : h.angle || 0, F ? F.th : h.pitch || 0, F ? F.ph : h.roll || 0), a = RS.axisOf(T, k || 0, nac);
      nhx = a[0] * Ax.F[0] + a[2] * Ax.U[0]; nhy = a[0] * Ax.F[1] + a[2] * Ax.U[1]; nz = a[0] * Ax.F[2] + a[2] * Ax.U[2];
      rz = RS.hubOf(T, k || 0, nac)[2];
      /* (its discs turned from the ground: the wash goes out behind it as a propeller's slipstream, and none comes down) */
      if (!(nz > .05)) return null;
    }
    if (n && n > 1 && T.hubs && T.hubs[k || 0]) {
      const a = F ? F.yaw : h.angle || 0, c = DM.cos(a), s = DM.sin(a), hb = tilt ? RS.hubOf(T, k || 0, nac) : T.hubs[k || 0];
      x += hb[0] * c - hb[1] * s; y += hb[0] * s + hb[1] * c;
    }
    const g0 = sim.heightAt ? sim.heightAt(x, y) : 0, zHub = (F ? F.z : g0 + (h.h || 0)) + rz;
    const R = T.rotorR, A = Math.PI * R * R, rho = FL && FL.rho ? FL.rho(zHub, sim) : 1.225;
    const vi = Math.sqrt(thrust / (2 * rho * A));
    /* its velocity through the air at its disc (the wind with nobody's wash in it) */
    const w = baseWind && sim.wind ? baseWind.call(sim, x, y, Math.max(1, zHub - g0), sim.time) : { x: 0, y: 0 };
    const vx = (F ? F.vx : Math.cos(h.angle || 0) * (h.speed || 0)) - (w.x || 0), vy = (F ? F.vy : Math.sin(h.angle || 0) * (h.speed || 0)) - (w.y || 0);
    const V = Math.hypot(vx, vy);
    /* where its column meets the ground: set back by its velocity through the air over the column's fall. (The conversion
       7.196: a tilted disc's wash falls only with the share of it that goes down, nz, and runs along the ground with the
       rest, back along its axis; an upright disc's nz is 1 and nh 0, as before) */
    const H0 = Math.max(0.5, zHub - g0), td = H0 / (JET.fall * vi * nz);
    const cx = x - (vx + nhx * JET.fall * vi) * td, cy = y - (vy + nhy * JET.fall * vi) * td, gc = sim.heightAt ? sim.heightAt(cx, cy) : g0, H = Math.max(1, zHub - gc);
    /* how much of it comes down as a jet */
    const D = 2 * R, hi = H / D;
    const top = hi <= JET.top[0] ? 1 : hi >= JET.top[1] ? 0 : (JET.top[1] - hi) / (JET.top[1] - JET.top[0]);
    /* (The conversion 7.196: the ground meets only the momentum its wash brings down, nz of it) */
    const share = top / (1 + (vi > 0.1 ? V * V / (vi * vi) : 100)) * nz;
    const M = share * thrust;
    if (!(M > 1)) return null;
    const hp = DM.exp(0.1 * DM.ln(H));
    const c = JET.k * Math.sqrt(M / rho) * hp, dk = JET.d / hp;
    const reach = Math.max(R, DM.exp(DM.ln(c / JET.least) / 1.1));
    return { id: h.id, x: cx, y: cy, R, H, c, dk, vi, fallV: JET.fall * vi * share, cap: 2 * vi * Math.sqrt(share), reach, T: thrust, M, rho, share };
  }

  /* Every aircraft's wash this step, and the square they reach together (sim.rotorWash). */
  function washesOf(sim     )       {
    const W = sim.rotorWash || (sim.rotorWash = { list: []          , x0: 0, y0: 0, x1: 0, y1: 0, t: 0 });
    W.list.length = 0;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    if (WASH.on === true) for (const h of sim.rotors || []) {
      if (h.dry) continue;
      const FL = root.CinderFlight, S = FL && FL.ROTOR ? FL.ROTOR[h.kind] : null, n = S && S.discs > 1 ? S.discs : 1;
      for (let k = 0; k < n; k++) {
        const w = washOf(sim, h, k, n);
        if (!w) continue;
        W.list.push(w);
        x0 = Math.min(x0, w.x - w.reach); x1 = Math.max(x1, w.x + w.reach);
        y0 = Math.min(y0, w.y - w.reach); y1 = Math.max(y1, w.y + w.reach);
      }
    }
    /* (The mayfly 7.348) whatever else brings a jet down on the ground (a thruster's: mayfly.ts), by the same law: each
       adds its own washes to the list */
    if (WASH.on === true) for (const o of WASH.others) {
      const n0 = W.list.length;
      o.add(sim, W.list);
      for (let i = n0; i < W.list.length; i++) {
        const w = W.list[i];
        x0 = Math.min(x0, w.x - w.reach); x1 = Math.max(x1, w.x + w.reach);
        y0 = Math.min(y0, w.y - w.reach); y1 = Math.max(y1, w.y + w.reach);
      }
    }
    W.x0 = x0; W.y0 = y0; W.x1 = x1; W.y1 = y1; W.t = sim.time;
    WASH.stats.built++; WASH.stats.washes += W.list.length;
    /* (In the lee 7.199) each column's lee, kept by its place in the list while it stays put */
    if (LEE.on === true) for (let i = 0; i < W.list.length; i++) { const L = leeOf(sim, W.list[i], i); W.list[i].lee = L && !L.open ? L : null; }
  }

  /* ---- (In the lee 7.199) what stands in the outwash's way ---------------------------------------------------------------

     The outwash is a sheet of air running out along the ground from where the column comes down. What stands in its way
     stops the part of it below its top: a garden wall the lowest of the field's layers, a house all of them. Behind it the
     air is in its lee: the sheet's speed there cut by the thing's solidity (smoke.ts's: a wall whole, a hedge half, a
     hedgehog's bars hardly at all) and coming back with the distance behind it,
        s = 1 - k exp(-d / (8 h))
     k the solidity, d the distance behind it, h its height or its breadth across the way the sheet runs, the less (the
     air round its ends fills the lee of a short wall sooner; EST) (the lee of a windbreak: a solid fence's wind back to a quarter
     of the open at two heights, seven tenths at ten and nine tenths at twenty; Heisler and Dewalle 1988, EST for a wall
     jet); over its top the sheet runs on. Each column's is worked out along 360 rays from where it comes down, each ray
     keeping what it meets in order, as a table of each layer's share every metre out; again when the column moves a metre
     or five seconds on (a wall knocked down). The rays are spaced evenly in the diamond angle (dy / (|dx| + |dy|) by
     quadrant: in order round the circle as the angle is, worked out with a division, so every engine finds the same ray).
     The air stopped is lost, not turned round the wall: a wall jet meeting a building goes up it and round it, which wants
     the air worked out as a flow (EST). LEE.on false: no lee. */
  /* (The mayfly 7.348) a narrow column (DUST.narrow) is asked about what stands a pace from it: its rings a quarter of a
     metre apart (fine) out to where it still lifts dust (near, m), a quarter of the rays (at 6 m they are 0.4 m apart),
     and worked out again when it has moved a ring. A rotor's lee is every metre and every degree, as it was. */
  const LEE = WASH.lee = { on: true, rays: 360, recover: 8, move: 1, again: 5, fine: 4, near: 12 };
  const LO_L = [0, 0.8, 2.2], HI_L = [0.8, 2.2, 8];
  /* the diamond angle of (dx, dy): 0 to 4 round the circle from +x toward +y */
  function dia(dx        , dy        )         {
    const s = (dx < 0 ? -dx : dx) + (dy < 0 ? -dy : dy);
    if (!(s > 0)) return 0;
    const p = dy / s;
    return dx >= 0 ? (dy >= 0 ? p : 4 + p) : 2 - p;
  }
  /* the way of a diamond angle, as a unit vector */
  function diaWay(d        , o          )       {
    const q = Math.floor(d), f = d - q;
    let x        , y        ;
    if (q === 0) { x = 1 - f; y = f; } else if (q === 1) { x = -f; y = 1 - f; } else if (q === 2) { x = -(1 - f); y = -f; } else { x = f; y = -(1 - f); }
    const l = Math.sqrt(x * x + y * y); o[0] = x / l; o[1] = y / l;
  }
  const DW = [0, 0];
  function leeOf(sim     , w      , slot        )             {
    const C                    = sim._washLee || (sim._washLee = []);
    const L = C[slot];
    const t = sim.time || 0, moved = L ? Math.max(Math.abs(L.x - w.x), Math.abs(L.y - w.y)) : Infinity;
    /* (kept while it stays within a metre and five seconds; moving, worked out again a quarter second on, or at once past 8 m) */
    if (w.R < DUST.narrow) {
      /* (a narrow column's: kept while it stays within a ring of where it was worked out) */
      if (L && L.inv === LEE.fine && moved < 1 / LEE.fine && t - L.t < LEE.again) return L;
    } else if (L && L.inv === 1 && L.reach >= w.reach - 0.5 && ((moved < LEE.move && t - L.t < LEE.again) || (moved < 8 && t - L.t < 0.25))) return L;
    const made = leeBuild(sim, w);
    C[slot] = made;
    WASH.stats.lees = (WASH.stats.lees || 0) + 1;
    return made;
  }
  function leeBuild(sim     , w      )             {
    const SM = root.CinderSmoke;
    if (!SM || !SM.solidsIn) return null;
    const narrow = w.R < DUST.narrow, inv = narrow ? LEE.fine : 1;
    const A = narrow ? LEE.rays / 4 : LEE.rays, R = Math.ceil(narrow ? Math.min(w.reach, LEE.near) : w.reach) + 1, nR = R * inv + 1, step = 4 / A;
    let any = false;
    const hits             = new Array(A);
    for (let a = 0; a < A; a++) hits[a] = [];
    for (const o of SM.solidsIn(sim, w.x - R, w.y - R, w.x + R, w.y + R)) {
      const k = SM.solidity ? SM.solidity(o) : 1;
      if (!(k > 0)) continue;
      const g = sim.heightAt ? sim.heightAt(o.x, o.y) || 0 : 0, base = o.z != null ? o.z : g, h = base + o.h - g;
      if (!(h > 0.1)) continue;
      const x0 = o.x - o.w / 2 - w.x, x1 = o.x + o.w / 2 - w.x, y0 = o.y - o.d / 2 - w.y, y1 = o.y + o.d / 2 - w.y;
      /* (a column coming down on it: its own lee is no lee) */
      if (x0 <= 0 && x1 >= 0 && y0 <= 0 && y1 >= 0) continue;
      /* the rays it can stand across: its corners' diamond angles round its middle's */
      const dc = dia((x0 + x1) / 2, (y0 + y1) / 2);
      let lo = 0, hi = 0;
      for (const [cx, cy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
        let dd = dia(cx, cy) - dc;
        if (dd > 2) dd -= 4; else if (dd < -2) dd += 4;
        if (dd < lo) lo = dd; if (dd > hi) hi = dd;
      }
      const a0 = Math.floor((dc + lo) / step), a1 = Math.ceil((dc + hi) / step);
      for (let aa = a0; aa <= a1; aa++) {
        const a = ((aa % A) + A) % A;
        diaWay((a + 0.5) * step, DW);
        /* where the ray from the column comes into its box (the slabs' way in) */
        const ux = DW[0], uy = DW[1];
        let t0 = 0, t1 = Infinity;
        if (Math.abs(ux) < 1e-12) { if (x0 > 0 || x1 < 0) continue; } else { let ta = x0 / ux, tb = x1 / ux; if (ta > tb) { const q = ta; ta = tb; tb = q; } if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; }
        if (Math.abs(uy) < 1e-12) { if (y0 > 0 || y1 < 0) continue; } else { let ta = y0 / uy, tb = y1 / uy; if (ta > tb) { const q = ta; ta = tb; tb = q; } if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; }
        if (!(t1 >= t0) || t0 >= R) continue;
        /* (its breadth across the ray: the narrower of that and its height sets how soon the air round it fills its lee) */
        hits[a].push(t0, Math.min(h, Math.abs(o.w * uy) + Math.abs(o.d * ux)), k, h);
        any = true;
      }
    }
    /* (nothing in its way: no table to make or read) */
    if (!any) return { x: w.x, y: w.y, reach: w.reach, t: sim.time || 0, nR: 0, tab: NO_TAB, A, inv, open: true };
    /* each ray's share of each layer every metre out: the product of every lee it is in, each coming back as exp(-d/8h),
       worked down the ray (each lee's exp(-1/8h) once, then multiplied on) */
    const tab = new Float32Array(A * nR * 3);
    tab.fill(1);
    for (let a = 0; a < A; a++) {
      const H = hits[a];
      if (!H.length) continue;
      const n = H.length / 4, order = Array.from({ length: n }, (_, i) => i).sort((i, j) => H[4 * i] - H[4 * j]);
      const live                                                                                 = [];
      let next = 0;
      for (let r = 0; r < nR; r++) {
        while (next < n && H[4 * order[next]] <= r / inv) {
          const i = order[next++], ll = H[4 * i + 1], kk = H[4 * i + 2], hh = H[4 * i + 3];
          const cov = (L        ) => { const c = (hh - LO_L[L]) / (HI_L[L] - LO_L[L]); return kk * (c < 0 ? 0 : c > 1 ? 1 : c); };
          live.push({ r: H[4 * i], e: 1, q: DM.exp(-1 / (inv * LEE.recover * Math.max(0.3, ll))), c0: cov(0), c1: cov(1), c2: cov(2) });
        }
        let s0 = 1, s1 = 1, s2 = 1;
        for (let j = live.length - 1; j >= 0; j--) {
          const q = live[j];
          s0 *= 1 - q.c0 * q.e; s1 *= 1 - q.c1 * q.e; s2 *= 1 - q.c2 * q.e;
          q.e *= q.q;
          if (q.e < 0.003) live.splice(j, 1);
        }
        const b = (a * nR + r) * 3;
        tab[b] = s0; tab[b + 1] = s1; tab[b + 2] = s2;
      }
    }
    return { x: w.x, y: w.y, reach: w.reach, t: sim.time || 0, nR, tab, A, inv, open: false };
  }
  const NO_TAB = new Float32Array(0);
  /* a column's lee at (dx, dy) from where it comes down, r out, in layer L: its share of the open sheet's speed */
  function leeAt(L     , dx        , dy        , r        , layer        )         {
    const a = Math.floor(dia(dx, dy) * L.A / 4) % L.A, q = r * L.inv, ri = q < L.nR - 1 ? Math.floor(q) : L.nR - 1;
    return L.tab[(a * L.nR + ri) * 3 + layer];
  }

  /* ---- the wash at a point -------------------------------------------------------------------------------------------- */

  /* The jet's fastest speed and thickness at r from where a wash comes down. */
  /* r^1.1 from a table made once with the battle's own maths (every eighth of a metre to 400 m, straight between: it is
     asked a million times a second where the field works out the wash in each cell) */
  const P11_STEP = 1 / 8, P11_N = 400 * 8 + 1, P11 = new Float64Array(P11_N);
  for (let i = 1; i < P11_N; i++) P11[i] = DM.exp(1.1 * DM.ln(i * P11_STEP));
  function pow11(r        )         {
    const q = r / P11_STEP, i = Math.floor(q);
    return i >= P11_N - 1 ? DM.exp(1.1 * DM.ln(r)) : P11[i] + (P11[i + 1] - P11[i]) * (q - i);
  }
  function jetAt(w      , r        , o          )       {
    const re = r > w.R ? r : w.R, p = pow11(re), u = w.c / p < w.cap ? w.c / p : w.cap;
    o[0] = r < w.R ? u * r / w.R : u;
    o[1] = w.dk * p;
  }
  const JO = [0, 0];
  /* Every wash's air at (x, y), z over the ground there, added to out (m/s, {x, y, z}); not the wash of `except` (an id). */
  function washAt(sim     , x        , y        , z        , out     , except      )          {
    const W = sim.rotorWash;
    if (!W || !W.list.length || x < W.x0 || x > W.x1 || y < W.y0 || y > W.y1) return false;
    let any = false;
    for (const w of W.list) {
      if (except != null && w.id === except) continue;
      const dx = x - w.x, dy = y - w.y, r2 = dx * dx + dy * dy;
      if (r2 >= w.reach * w.reach) continue;
      const r = Math.sqrt(r2);
      jetAt(w, r, JO);
      /* (In the lee 7.199) behind what stands in its way, by the share of the layer the point is in (none above 8 m) */
      const f = profile((z > 0 ? z : 0) / JO[1]) * (w.lee && z < 8 ? leeAt(w.lee, dx, dy, r, z < 0.8 ? 0 : z < 2.2 ? 1 : 2) : 1);
      if (r > 1e-6 && f > 0) { out.x += JO[0] * f * dx / r; out.y += JO[0] * f * dy / r; any = true; }
      if (r < w.R && z < w.H) { out.z = (out.z || 0) - w.fallV * Math.min(1, Math.max(0, z) / (0.5 * w.R)); any = true; }
    }
    return any;
  }
  P.rotorWashAt = function (x        , y        , z        , except      ) {
    const o = { x: 0, y: 0, z: 0 };
    washAt(this, x, y, z, o, except);
    return o;
  };

  /* The battle's one air near the ground (sward.js) with every wash in it, but the one of the aircraft reading it. */
  if (baseWind) {
    P.windAt = function (           x        , y        , z        , t         ) {
      const w = baseWind.call(this, x, y, z, t);
      if (WASH.on === true && this.rotorWash && this.rotorWash.list.length) washAt(this, x, y, z || 0, w, WASH.except);
      return w;
    };
  }

  /* ---- for the smoke field: its discs, each layer's velocity, its friction on the ground ------------------------------- */

  function frictionAt(w      , r        )         {
    jetAt(w, r, JO);
    const um = JO[0], zm = JET.peak * JO[1];
    return um > 0 && zm > JET.z0 * 1.5 ? JET.kappa * um / DM.ln(zm / JET.z0) : 0;
  }
  /* (Lighter air 7.195) Each column's jet in each of the field's layers, tabled once against the distance from where it
     comes down: G_L(r) = U_m(r) m_L(r) / r, the layer's mean speed along the jet (the jet's fastest times the share of it
     the layer's height band holds, Verhoff's profile integrated over the band) over r, so the air a column puts in a cell
     dx, dy from it is G_L(r) (dx, dy). Every eighth of a metre out to its reach, straight between, as pow11 is: the jet's
     law worked out some 4,500 times a column, where the field asked it for every cell, layer and column of every tile it
     reached (a quarter of a million times a step under one hovering aircraft). Laid out [r][layer], the three layers of
     one distance side by side, from the rotor's tip R outward: inside R the jet rises from nothing as r / R through a
     sheet of one thickness, so G there is exactly its value at R and needs no table (and the table's first point is the
     corner where the jet turns, not a straight line read across it). */
  const TAB_STEP = 1 / 8, TAB_INV = 8;
  function tableOf(w      )               {
    const n = Math.ceil(Math.max(0, w.reach - w.R) * TAB_INV) + 2, T = new Float64Array(n * 3);
    for (let t = 0; t < n; t++) {
      const r = w.R + t * TAB_STEP;
      jetAt(w, r, JO);
      const de = JO[1], u = JO[0] / r;
      for (let L = 0; L < 3; L++) T[t * 3 + L] = u * (below(HI[L] / de) - below(LO[L] / de)) * de / (HI[L] - LO[L]);
    }
    return T;
  }
  const FT = new Float64Array(3 * 2 * 256);
  function airFlows(sim     , air     )       {
    const W = sim.rotorWash;
    if (WASH.on !== true || !W || !W.list.length) return;
    const list         = W.list.slice();
    const KEPT = list;
    air.flows = list.map((w) => ({ x: w.x, y: w.y, r: w.reach }));
    /* (what the field may keep its cells' wash by: the washes as they stand, each to half a metre where it comes down and
       to a fiftieth of its strength, so a hovering aircraft's is worked out once, not ten times a second) */
    air.flowKey = list.map((w) => w.id + '@' + Math.round(w.x * 2) + ',' + Math.round(w.y * 2) + ':' + Math.round(DM.ln(w.c) * 50) + ':' + Math.round(w.cap * 10) + ':' + Math.round(w.H * 4)).join('|');
    /* each column's table, made the first time a cell asks for it this step */
    const tabs                                  = new Array(list.length);
    const tab = (k        )               => tabs[k] || (tabs[k] = tableOf(KEPT[k]));
    /* the layer's mean of the jet's speed over its height band, along the jet's way out */
    air.flow = (x        , y        , L        , out          ) => {
      out[0] = 0; out[1] = 0;
      for (let k = 0; k < KEPT.length; k++) {
        const w = KEPT[k], dx = x - w.x, dy = y - w.y, r2 = dx * dx + dy * dy;
        if (r2 >= w.reach * w.reach || r2 < 1e-12) continue;
        const T = tab(k), rr = Math.sqrt(r2), e = rr - w.R, q = e > 0 ? e * TAB_INV : 0, t = q | 0, f = q - t, b = t * 3 + L;
        const gv = (T[b] + (T[b + 3] - T[b]) * f) * (w.lee ? leeAt(w.lee, dx, dy, rr, L) : 1);
        out[0] += gv * dx; out[1] += gv * dy;
      }
    };
    /* the same for a tile of n x n cells from (x0, y0), every layer at once: each column that reaches the tile, each cell's
       distance from it once for all three layers; summed in double and handed over as the field keeps it */
    air.flowTile = (x0        , y0        , n        , a              )         => {
      const FL = n * n * 2, acc = FL * 3 <= FT.length ? FT : new Float64Array(FL * 3);
      acc.fill(0, 0, FL * 3);
      for (let k = 0; k < KEPT.length; k++) {
        const w = KEPT[k], R2 = w.reach * w.reach;
        const ex = Math.max(x0 - w.x, 0, w.x - x0 - n), ey = Math.max(y0 - w.y, 0, w.y - y0 - n);
        if (ex * ex + ey * ey >= R2) continue;
        const T = tab(k), Rw = w.R, Lw = w.lee || null;
        for (let j = 0; j < n; j++) {
          const dy = y0 + j + 0.5 - w.y, dy2 = dy * dy;
          if (dy2 >= R2) continue;
          for (let i = 0; i < n; i++) {
            const dx = x0 + i + 0.5 - w.x, r2 = dx * dx + dy2;
            if (r2 >= R2 || r2 < 1e-12) continue;
            const rr = Math.sqrt(r2), e = rr - Rw, q = e > 0 ? e * TAB_INV : 0, t = q | 0, f = q - t, b = t * 3, c2 = (j * n + i) * 2;
            let g0 = T[b] + (T[b + 3] - T[b]) * f, g1 = T[b + 1] + (T[b + 4] - T[b + 1]) * f, g2 = T[b + 2] + (T[b + 5] - T[b + 2]) * f;
            /* (In the lee 7.199) each layer's share behind what stands in the way */
            if (Lw) { const lq = rr * Lw.inv, lb = ((Math.floor(dia(dx, dy) * Lw.A / 4) % Lw.A) * Lw.nR + (lq < Lw.nR - 1 ? Math.floor(lq) : Lw.nR - 1)) * 3; g0 *= Lw.tab[lb]; g1 *= Lw.tab[lb + 1]; g2 *= Lw.tab[lb + 2]; }
            acc[c2] += g0 * dx; acc[c2 + 1] += g0 * dy;
            acc[FL + c2] += g1 * dx; acc[FL + c2 + 1] += g1 * dy;
            acc[2 * FL + c2] += g2 * dx; acc[2 * FL + c2 + 1] += g2 * dy;
          }
        }
      }
      let most = 0;
      for (let c = 0; c < FL * 3; c += 2) {
        const ux = acc[c], uy = acc[c + 1];
        a[c] = ux; a[c + 1] = uy;
        const q = (ux < 0 ? -ux : ux) + (uy < 0 ? -uy : uy);
        if (q > most) most = q;
      }
      return most;
    };
    air.stir = (x        , y        ) => {
      let most = 0;
      for (const w of list) {
        const r = Math.hypot(x - w.x, y - w.y);
        if (r < w.reach) most = Math.max(most, frictionAt(w, r));
      }
      return most;
    };
  }

  /* ---- the dust it lifts ----------------------------------------------------------------------------------------------- */

  /* what each 4 m square of ground has to give, and the share of the wash's friction its soil feels under what grows on it,
     kept for the battle (the day's ground as it was asked) */
  const GIVE = { g: 0, s: 1, in: false };
  /* (The mayfly 7.348) cell: the cell's size where it is not a 4 m square (a narrow column's, a metre: kept apart) */
  function givesAt(sim     , ix        , iy        , st     , cell         )                                        {
    const C = sim._washGives || (sim._washGives = { wet: -2, snow: -2, frozen: -2, m: new Map(), f: new Map() });
    /* (the day's ground by its three numbers: a key spelt out of them at every asking was a fifth of a narrow jet's lift) */
    const wet = st ? st.wet || 0 : -1, sn = st ? st.snow || 0 : -1, fr = st && st.frozen ? 1 : 0;
    if (C.wet !== wet || C.snow !== sn || C.frozen !== fr) { C.wet = wet; C.snow = sn; C.frozen = fr; C.m.clear(); if (C.f) C.f.clear(); }
    const size = cell || DUST.cell, M = size === DUST.cell ? C.m : C.f || (C.f = new Map());
    const k = ix * 65536 + iy;
    let v = M.get(k);
    if (v === undefined) {
      if (M.size >= DUST.kept) M.clear();
      const GL = Sim.gunLayModel, x = (ix + 0.5) * size, y = (iy + 0.5) * size;
      const sw = sim.swardAt ? sim.swardAt(x, y) : null, snowOver = !!(st && st.snow > 0.02 && sw && st.snow >= sw.height);
      const lam = sw && !snowOver ? Math.min(DUST.most, DUST.lambda * sw.height) : 0;
      /* (The mayfly 7.348) under a roof: a floor, with nothing growing on it and no snow lying on it (what it gives is
         gunlay.ts's, which knows the same) */
      const b = sim.buildingAt ? sim.buildingAt(x, y) : null, roofed = !!b && !b.roofless && !b.ruined;
      v = { g: GL && GL.groundGives ? GL.groundGives(sim, x, y, st) : 0, s: roofed ? 1 : 1 / Math.sqrt(1 + DUST.beta * lam), in: roofed };
      M.set(k, v);
    }
    return v || GIVE;
  }
  /* How readily the ground at a point gives dust to a wash (0 to 1.1): what it has to give, under what grows on it by the
     cube of the share of the friction its soil feels. A pilot reads it from the look of the ground as he comes in. */
  function dustOf(sim     , x        , y        )         {
    /* (no dust to be had where the battle knows nothing of its ground, or keeps no air to put it in) */
    const SF = Sim.smokeFieldModel;
    if (!sim.groundKindAt || !SF || SF.on !== true) return 0;
    const st = sim.groundState ? sim.groundState() : null, v = givesAt(sim, Math.floor(x / DUST.cell), Math.floor(y / DUST.cell), st);
    return v.g * v.s * v.s * v.s;
  }
  /* The same over the ground round a spot out to r (its middle and two rings of eight), as a pilot sees it coming in */
  function dustNear(sim     , x        , y        , r        )         {
    let sum = dustOf(sim, x, y), n = 1;
    for (const f of [0.5, 1]) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; sum += dustOf(sim, x + DM.cos(a) * r * f, y + DM.sin(a) * r * f); n++; }
    return sum / n;
  }
  /* White's flux of hopping grains (kg/m/s) at friction velocity us */
  function grains(us        , rho        )         {
    const t = DUST.ut;
    if (!(us > t)) return 0;
    return DUST.c * rho / G * us * us * us * (1 + t / us) * (1 - t * t / (us * us));
  }
  /* (The mayfly 7.348) The most friction a narrow jet puts on the ground (a friction velocity, m/s): where it strikes.
     Beltaos and Rajaratnam's impinging round jet (1974): tau_max = 0.16 rho U0^2 (d / H)^2, at 0.14 H from its foot; by
     the momentum it brings down, M = rho U0^2 pi d^2 / 4, that is 0.204 M / H^2 (JET.strike). The wall jet's law gives
     more than this close in, where its sheet is a few millimetres thick over a millimetre of roughness and the log law
     it stands on has run out: 6.7 m/s of friction under a 23 m/s jet, where this says 2.3. A rotor's column is as wide
     as it is high, comes down slowly and never reaches this. */
  function strikeOf(w      )         {
    const H = w.H > 0.3 ? w.H : 0.3, M = w.M != null ? w.M : w.T;
    return Math.sqrt(JET.strike * M / (w.rho * H * H));
  }
  function lift(sim     , dt        )       {
    const W = sim.rotorWash, SM = root.CinderSmoke;
    if (!W || !W.list.length || !SM || !SM.putKind || !SM.isOn || !SM.isOn()) return;
    const st = sim.groundState ? sim.groundState() : null, snow = !!(st && st.snow > 0.02);
    const mw = sim.map ? sim.map.w : Infinity, mh = sim.map ? sim.map.h : Infinity;
    for (const w of W.list) {
      /* how far out it lifts: where its friction on the ground has fallen to the threshold */
      let rOut = w.R;
      if (!(w.R < DUST.narrow)) {
        if (!(frictionAt(w, w.R) > DUST.ut)) continue;
        while (rOut < w.reach && frictionAt(w, rOut + 2) > DUST.ut) rOut += 2;
        rOut += 2;
      }
      /* (The mayfly 7.348) a narrow column's, on the field's own cells (DUST.narrow) */
      const fine = w.R < DUST.narrow, cell = fine ? 1 : DUST.cell, area = cell * cell, sub = fine ? DUST.sub : 1;
      const most = fine ? strikeOf(w) : Infinity;
      let noted = 0;
      if (fine) {
        /* (how far out, to the half metre: a jet a hand across lifts within a few metres) */
        if (!(most > DUST.ut)) continue;
        rOut = 0.5;
        while (rOut < w.reach && frictionAt(w, rOut + 0.5) > DUST.ut) rOut += 0.5;
        rOut += 0.5;
      }
      const i0 = Math.max(0, Math.floor((w.x - rOut) / cell)), i1 = Math.min(Math.floor(mw / cell) - 1, Math.floor((w.x + rOut) / cell));
      const j0 = Math.max(0, Math.floor((w.y - rOut) / cell)), j1 = Math.min(Math.floor(mh / cell) - 1, Math.floor((w.y + rOut) / cell));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const cx = (i + 0.5) * cell, cy = (j + 0.5) * cell, r = Math.hypot(cx - w.x, cy - w.y);
        if (r > rOut) continue;
        let flux = 0, gv                                       ;
        if (fine && r < DUST.close) {
          /* (close to a narrow column's foot the friction changes within the cell: asked at sub by sub points of it) */
          gv = givesAt(sim, i, j, st, cell);
          if (!(gv.g > 0)) continue;
          for (let b = 0; b < sub; b++) for (let a = 0; a < sub; a++) {
            const dx = i + (a + 0.5) / sub - w.x, dy = j + (b + 0.5) / sub - w.y, rq = Math.hypot(dx, dy), f = frictionAt(w, rq);
            flux += grains((f < most ? f : most) * (w.lee ? leeAt(w.lee, dx, dy, rq, 0) : 1) * gv.s, w.rho);
          }
          flux /= sub * sub;
        } else {
          /* (In the lee 7.199) the sheet's friction on the ground behind what stands in its way, by its lowest layer's share */
          const f = frictionAt(w, r), u0 = (f < most ? f : most) * (w.lee ? leeAt(w.lee, cx - w.x, cy - w.y, r, 0) : 1);
          if (!(u0 > DUST.ut)) continue;
          gv = fine ? givesAt(sim, i, j, st, cell) : givesAt(sim, i, j, st);
          const us = u0 * gv.s;
          if (!(gv.g > 0) || !(us > DUST.ut)) continue;
          flux = grains(us, w.rho);
        }
        const amount = DUST.alpha * DUST.ext * flux * gv.g * area * dt;
        if (!(amount > 0)) continue;
        /* (The mayfly 7.348) blown snow where snow lies; under a roof it is the floor's dust */
        const kind = snow && !gv.in ? 'washSnow' : 'washDust';
        /* along the jet as its flow is shared among the field's layers here */
        jetAt(w, r, JO);
        const de = JO[1], s0 = below(HI[0] / de) / WHOLE, s1 = (below(HI[1] / de) - below(LO[1] / de)) / WHOLE, s2 = 1 - s0 - s1;
        /* (over the whole of its square, as the ground lifts it everywhere; a square's dust put at its middle alone left one
           line of cells in four with none of its own, and where the outwash runs away from such a line on both sides,
           along the rotor's two axes, nothing filled it. 7.195: evenly over its sixteen cells, where until now it went in
           at the middle of each quarter, each spread over the nine cells round it) */
        const l2 = s2 > 0 ? s2 : 0;
        if (fine && SM.putKindCell) { SM.putKindCell(sim, kind, cx, cy, amount, s0, s1, l2); if (kind === 'washSnow') noted |= 1; else noted |= 2; }
        else if (SM.putKindSquare) SM.putKindSquare(sim, kind, i * cell, j * cell, cell, amount, s0, s1, l2);
        else { const q = amount / 4, o4 = cell / 4; for (const [ox, oy] of QUARTERS) SM.putKind(sim, kind, cx + ox * o4, cy + oy * o4, q, s0, s1, l2); }
        WASH.stats.cells++; WASH.stats.lifted += amount;
      }
      if (noted && SM.noteKind) { if (noted & 1) SM.noteKind(sim, 'washSnow', w.x, w.y); if (noted & 2) SM.noteKind(sim, 'washDust', w.x, w.y); }
    }
  }

  /* ---- on the step ------------------------------------------------------------------------------------------------------ */

  const E = root.CinderEngine;
  if (E) {
    E.system({
      name: 'rotors.wash',
      reads: ['rotors', 'weather.wind'], writes: ['air.wash'],
      phase: 'end', after: ['rotors.fly'],
      /* (switched off with washes still listed, once more to clear them) */
      when: (sim     ) => WASH.on === true && (!!sim.rotors && sim.rotors.length > 0 || WASH.others.some((o     ) => o.when(sim))) || !!sim.rotorWash && sim.rotorWash.list.length > 0,
      run(sim     ) { washesOf(sim); },
    });
    E.system({
      name: 'rotors.dust',
      reads: ['air.wash', 'ground'], writes: ['field.smoke'],
      phase: 'end', every: DUST.every, after: ['rotors.wash'], before: ['smoke.spread'],
      when: (sim     ) => WASH.on === true && !!sim.rotorWash && sim.rotorWash.list.length > 0,
      run(sim     , dt        ) { lift(sim, dt); },
    });
  }

  /* (The mayfly 7.348) a wash from the momentum a jet brings down (M, N) through a nozzle of radius b at H over the ground
     at (x, y), which it meets at speed u: the same wall jet, U_m = c / r^1.1 */
  function jetWash(id     , x        , y        , H        , b        , M        , u        , rho        )              {
    if (!(M > 1)) return null;
    const hp = DM.exp(0.1 * DM.ln(Math.max(0.3, H)));
    const c = JET.k * Math.sqrt(M / rho) * hp, dk = JET.d / hp;
    const reach = Math.max(b, DM.exp(DM.ln(c / JET.least) / 1.1));
    return { id, x, y, R: b, H, c, dk, vi: u / 2, fallV: u * 0.5, cap: u, reach, T: M, M, rho, share: 1 };
  }
  root.CinderDownwash = { WASH, JET, DUST, profile, below, washOf, washesOf, washAt, jetAt, frictionAt, strikeOf, airFlows, grains, lift, dustOf, dustNear, jetWash };
  if (typeof module !== 'undefined') module.exports = root.CinderDownwash;
})(typeof globalThis !== 'undefined' ? globalThis : this);
