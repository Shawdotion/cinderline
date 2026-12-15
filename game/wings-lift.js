/* GENERATED from src/wings-lift.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* wings-lift.ts (Tankers aloft, part 1): the transports and tankers of Wings, built as every Wings aircraft is, from
   parts, effects and marks, and the figures a planner reads from them.

   What is new here, as Wings parts are added (wings.ts THE AIRCRAFT): four effects and two types.

     THE TURBOPROP  A single-spool gas turbine turning at a fixed speed, driving its propeller through a reduction gear.
                    Its shaft power and its fuel come out of the Brayton cycle at the air it swallows, so a hot afternoon or
                    a high field takes power away by the same sums that give it at sea level:
                      the intake    rammed from ahead, as the piston engine's: T2 = T (1 + 0.2 M^2), p2 = p (1 + ram
                                    ((1 + 0.2 M^2)^3.5 - 1)), M the flow along the body's x into it;
                      the compressor turning at its fixed speed does a fixed work on each kilogram (Euler's: its blades'
                                    tip speed), so its temperature rise dTc is fixed, worked out once from its design
                                    ratio PR at sea level, dTc = T0 (PR^(1/3.5) - 1) / eta_c, and its ratio rises as the
                                    intake grows colder: PR = (1 + eta_c dTc / T2)^3.5. It swallows about a fixed volume a
                                    turn (EST), so its mass flow goes as the density at its face: m = m0 rho2 / rho0;
                      the burner    raises the air from T3 = T2 + dTc to the turbine's entry temperature T4, losing dpb of
                                    its pressure, for fuel f = cp_g (T4 - T3) / (eta_b LHV - cp_g T4) a kilogram of air;
                      the turbine   expands the gas to the air outside (gamma 4/3: (p / p4)^0.25), giving cp_g T4 eta_t
                                    (1 - (p / p4)^0.25) a kilogram; less the compressor's cp_a dTc, times the shafts'
                                    eta_m, it is the shaft's power. (Its jet's residual thrust is left out: the turbine is
                                    taken to expand to the outside air. Open.)
                    The throttle asks for a turbine entry temperature, from flight idle's T4i to the limit T4; the gearbox
                    takes no more than its rating Pgb, so the fuel control holds T4 below the limit wherever the cycle would
                    give more (flat rating: the engine keeps its rated power at sea level on a hot day, and up to the
                    height where the cycle falls under it). Its rated speed is `rpm`; how fast it turns is its propeller's
                    state, as the piston engine's. With no fuel in the aircraft's tanks its flame is out and its
                    propeller turns it: its friction and its compressor's work, a share fr of its rating (EST), the
                    windmill's drag. (Open: a real one feathers itself on that negative torque; its starting; its
                    compressor's map, here a fixed volume a turn.)
                    Figures: PR, T4 (K), T4i (K), mdot (kg/s at sea level standard, standing), etac, etat, etam, dpb, ram,
                    cpa, cpg (J/kg K), LHV (J/kg), etab, Pgb (W), rpm, fr. States: the fuel flow the last reckoning found
                    (kg/s), the fuel burnt (kg), the shaft power (W).
     THE TANK       A fuel tank: its fuel a state, weighing where it hangs. The aircraft's tanks are one store: every engine
                    and every pod draws on all of them at once, each giving in proportion to what it holds (the flight
                    engineer keeping them in balance, EST). Figures: cap (kg), fill (its share full when made).
     THE HOLD       A pallet position in a cargo hold: its load a state (kg), weighing at its station, so where the
                    loadmaster puts each pallet trims the aircraft. Figure: max (kg), load (kg when made). THE SEATS, a
                    cabin's seats for men carried (n), whose weight is the load's.
     THE LIMITS     The structure's limits, figures only: mtow, mzfw, mlw (kg), nz (g), xwind (m/s, the crosswind shown in
                    landing).
     THE HOSE DRUM  A hose drum unit in its pod: the hose reeled out to its length and back in by its drum at `reel`
                    m/s as its trail command asks; while a receiver is seated (the plug says so by the rate it asks for,
                    the most its own line takes) fuel goes to it at the pod's rate or the receiver's, whichever is less,
                    from the aircraft's one store, until the store falls to its floor (the tanker's own fuel home, set by
                    its planner); and the hose's pull on the pod (written by the hose's own model, body axes) on the
                    airframe at the pod. The hose's and the drogue's figures are the pod's, so the hose's model reads them
                    here: L (m), reel (m/s), rate (kg/s), mh (kg/m, the hose full), dh (its outside diameter, m), md (the
                    drogue's mass, kg), Sd (its drag area, m^2), Dd (the basket's diameter, m), Tr (the drum's take-up
                    tension, N). States: [the hose out (m), the rate asked (kg/s, 0 shut), fuel given (kg), the floor (kg),
                    the pull fx, fy, fz (N), the flow now (kg/s), the trail command (0 in, 1 out), the drum (0 the pod's own reel, 1 the
                    hose flown, part 4: hose.ts writes how much is out, and fuel flows with the hose pushed into its
                    refuelling range, push to range m in from full trail)].

     THE TYPES      `stork` (a proposal: "Stork C.1"), a tactical transport of the C-130 class, and its tanker mark
                    `stork-k2` ("Stork K.2"). Every figure EST, in the band of the C-130's as published (Lockheed's and
                    the US Air Force's fact sheets as commonly quoted, rounded), never a specification sheet. The
                    turboprop's cycle is set to give a power and a fuel burn in the band of the T56's (some 3.4 MW at its
                    gearbox, a pressure ratio of some 9.5, a turbine entry of some 1,350 K, some 14 kg/s of air: the
                    published figures as recalled, EST); the propeller is four of the wide blades (wings.ts form 3) on a
                    4.1 m disc at 1,020 rpm.

   And what a planner reads: CinderWingsLift (below), every figure out of the resolved airframe or out of the model's own
   forces at the air the flight meets: the masses, the fuel's capacity, level flight trimmed (its lift over drag, its
   engines' fuel and their propellers' efficiency), the cruise, the climb, Breguet's sums, and the take-off run by mass,
   the field's air and the flap. Level flight is found by Newton's method on the three balances (along the path, square
   to it, and the pitching moment), all three from wings.ts `wrench` at the asked speed, the throttle a third unknown.
   Nothing in a battle reads any of this: every battle is fought as before. Deterministic: the battle's maths kit for
   every transcendental, every sum in a fixed order. */
(function (root     ) {
  'use strict';

  const W = root.CinderWings, AIR = root.CinderAir, DM = root.CinderDMath;
  if (!W || !AIR || !DM) return;
                                     
                                        
  const PI = Math.PI, DEG = PI / 180, CH = W.CH;

  /* ---- the fuel: one store in many tanks ---------------------------------------------------------------------------- */

  /* each airframe's tanks: the state each keeps its fuel in, and its capacity (worked out once a mark) */
  const TANKS = new WeakMap                                     ();
  function tanksOf(af     )                                 {
    let L = TANKS.get(af);
    if (!L) { L = []; for (const P of af.parts) for (const e of P.fx) if (e.def.name === 'tank') L.push({ off: e.off, cap: e.fig.cap }); TANKS.set(af, L); }
    return L;
  }
  function fuelOf(b     )         { const T = tanksOf(b.af); let s = 0; for (let i = 0; i < T.length; i++) s += b.s[T[i].off]; return s; }
  /* kg taken from the store, each tank giving in proportion to what it holds; what it could give back */
  function draw(b     , kg        )         {
    const T = tanksOf(b.af), have = fuelOf(b);
    if (!(have > 0) || !(kg > 0)) return 0;
    const k = kg >= have ? 1 : kg / have;
    let got = 0;
    for (let i = 0; i < T.length; i++) { const d = b.s[T[i].off] * k; b.s[T[i].off] -= d; got += d; }
    return got;
  }
  /* the body's mass counted again from what its parts hold (as each substep counts it) */
  function remass(b     )         {
    let m = b.af.m;
    for (const s of b.af.held) m += s.e.def.mass(b, s.P, s.e.fig, s.e.prep, s.e.off);
    b.m = m; return m;
  }
  /* the hold's pallet positions: the state each keeps its load in, its most, its part */
  const HOLDS = new WeakMap                                             ();
  function holdsOf(af     )                                         {
    let L = HOLDS.get(af);
    if (!L) { L = []; for (const P of af.parts) for (const e of P.fx) if (e.def.name === 'hold') L.push({ off: e.off, max: e.fig.max, P }); HOLDS.set(af, L); }
    return L;
  }
  /* fuel (kg) put in the tanks in proportion to their capacities, and the payload spread over the hold's positions in
     proportion to what each takes (its centre where the positions' is); the mass counted again */
  function load(b     , fuel        , payload        )      {
    const T = tanksOf(b.af), H = holdsOf(b.af);
    let cap = 0; for (const t of T) cap += t.cap;
    const k = cap > 0 ? Math.max(0, Math.min(1, fuel / cap)) : 0;
    for (const t of T) b.s[t.off] = t.cap * k;
    let room = 0; for (const p of H) room += p.max;
    const kp = room > 0 ? Math.max(0, Math.min(1, payload / room)) : 0;
    for (const p of H) b.s[p.off] = p.max * kp;
    remass(b);
    return b;
  }
  /* a hold loaded position by position, as a loadmaster loads it: { pallet3: 4100, ramp: 900 } (kg, each within its
     position's most; a position not named is left as it is) */
  function loadAt(b     , at                        )      {
    for (const p of holdsOf(b.af)) if (at[p.P.id] != null) b.s[p.off] = Math.max(0, Math.min(p.max, at[p.P.id]));
    remass(b);
    return b;
  }

  /* ---- the electrical load (On station, 7.96) ------------------------------------------------------------------------ */

  /* Each airframe's mission systems (the `mission` effect): the state that says whether each is switched on, the power
     it draws from the electrical bus (W), its generators' efficiency; and how many turboprops there are to drive the
     generators (worked out once a mark). */
  const LOADS = new WeakMap                                                                     ();
  function loadsOf(af     )                                                                 {
    let L = LOADS.get(af);
    if (!L) {
      L = { list: [], n: 0 };
      for (const P of af.parts) for (const e of P.fx) {
        if (e.def.name === 'mission') L.list.push({ off: e.off, W: e.fig.W, eta: e.fig.eta });
        else if (e.def.name === 'turboprop') L.n++;
      }
      LOADS.set(af, L);
    }
    return L;
  }
  /* the shaft power (W) the generators take from the engines all together to feed what is switched on: each load's
     electrical power over its generator's efficiency */
  function elecOf(b     )         {
    const L = loadsOf(b.af); let s = 0;
    for (let i = 0; i < L.list.length; i++) { const x = L.list[i]; if (b.s[x.off] > 0) s += x.W / x.eta; }
    return s;
  }

  /* ---- the turboprop ------------------------------------------------------------------------------------------------ */

  /* (Brought down 7.363) ITS WOUNDS. A round in its case (the part's vital, the case from its reduction gear back to its
     tailpipe) wrecks a share of it: the energy the round brings over `wreck` (J, EST: the figure airframe.ts takes for a
     turbojet's core, so a rifle round at 300 m wrecks some 1.5 % of it and a 12.7 mm round a tenth), a shell's burst
     three-tenths (EST, the cooling effect's); past `seize` of it wrecked its spool locks (airframe.ts's 0.55). Its power is
     what is left of it, (1 - wrecked) of the whole (EST, as the piston's). A strike in the front of it, low (`oilL` of its
     length from the front, below its middle: the reduction gear's sump, the oil tank and its cooler under the nacelle's
     lip), holes its oil, which runs out of the holes by orifice flow, Cd A sqrt(2 dp rho), its pump's pressure `po` while
     it turns (held while the tank is over half full, falling away below; EST some 60 lb/in^2) and the head alone when it
     does not; below a third of its oil its bearings run dry and it wears itself out in a minute (EST, the cooling
     effect's). What lights it is its fuel, not a hole as such: a round through the band round its case where the fuel
     manifold feeds the burners' heads (`ring` of its length from the front, `band` metres wide: the ring, its clamps and
     the six nozzles' fittings) cuts it while it runs, and the fuel it sprays on the hot case burns at once. A hole in the
     combustion case vents only the compressor's air round the liners (some 300 C), but one in the turbine's case (`turbine`
     of its length from the front, back) lets its gas out as a torch into the nacelle while it runs: wings-struck.ts heats
     the nacelle's lines by it, gives the crew their fire light by the nacelle's detector, and lights the fuel when the lines
     burn through before the crew has shut the engine down. Shut down by its crew (shut, 1: the fuel off at its condition
     lever or its fire handle) it gives no power, no torch, and the fire it was feeding has nothing more from it. The energy
     a round leaves in it is the battle's when the battle says (H.dep: what it brings less what it goes on with), else all
     it brings. Figures EST: its oil 40 kg (some 12 US gallons, the tank commonly given), oilL 0.3; ring 0.68, band 0.06 m,
     turbine 0.86 (the T56's order from the front: reduction gear, struts and shaft, compressor, burners, turbine). */
  W.effect({
    name: 'turboprop',
    about: 'a single-spool turboprop at a fixed speed: its shaft power and its fuel by the Brayton cycle at the air it swallows, held to its gearbox',
    figures: { PR: NaN, T4: NaN, T4i: 760, mdot: NaN, etac: 0.84, etat: 0.86, etam: 0.98, dpb: 0.05, ram: 0.97, cpa: 1005, cpg: 1150, LHV: 43.0e6, etab: 0.99, Pgb: NaN, rpm: NaN, fr: 0.02,
      wreck: 160e3, seize: 0.55, oil: 40, po: 4.1e5, ro: 880, Cd: 0.6, oilL: 0.3, ring: 0.68, band: 0.06, turbine: 0.86 },
    /* fuel flow (kg/s), fuel burnt (kg), shaft power (W); (Brought down) wrecked (0..1), oil (kg), oil's holes (m^2),
       seized (0/1), on fire since (s, -1 not), shut down (0/1), its turbine's case holed (0/1); (Up at the transports) the
       gas's temperature leaving the turbine (K), which is what a heat seeker sees of it */
    states: 11,
    prepare(f         , part     ) {
      if (!(f.PR > 1 && f.T4 > f.T4i && f.T4i > 0 && f.mdot > 0 && f.Pgb > 0 && f.rpm > 0)) throw new Error('wings: part ' + part.id + ': a turboprop wants its pressure ratio, its turbine entry temperatures, its air flow, its gearbox and its speed');
      const a0 = AIR.at(0, 0);
      return { dTc: a0.T * (DM.pow(f.PR, 1 / 3.5) - 1) / f.etac, rho0: a0.rho };
    },
    init(s              , off        , f         ) { s[off] = 0; s[off + 1] = 0; s[off + 2] = 0; s[off + 3] = 0; s[off + 4] = f.oil; s[off + 5] = 0; s[off + 6] = 0; s[off + 7] = -1; s[off + 8] = 0; s[off + 9] = 0; s[off + 10] = 0; },
    shaft(ctx     , part     , f         , G     , off        , out     , w         ) {
      const b = ctx.b, wr = f.rpm * PI / 30, ws = w == null ? wr : w;
      const rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz;
      let ux = ctx.u + b.q * rz - b.r * ry;
      if (!ctx.still) ux -= ctx.wind(rx, ry, rz)[0];
      const vx = ux > 0 ? ux : 0, p = ctx.rho * AIR.R_AIR * ctx.T, x = 1 + 0.2 * vx * vx / (ctx.a * ctx.a);
      const p2 = p * (1 + f.ram * (x * x * x * Math.sqrt(x) - 1)), T2 = ctx.T * x;
      /* the compressor's fixed work: its ratio at this intake, the turbine's entry pressure, the air through it at this speed */
      const y = 1 + f.etac * G.dTc / T2, PR = y * y * y * Math.sqrt(y), p4 = p2 * PR * (1 - f.dpb);
      const md = f.mdot * p2 / (AIR.R_AIR * T2) / G.rho0 * ws / wr;
      const wt = f.cpg * f.etat * (1 - Math.sqrt(Math.sqrt(p / p4))), wc = f.cpa * G.dTc;
      const t = b.ctl[CH.throttle], thr = t > 1 ? 1 : t > 0 ? t : 0;
      let T4 = f.T4i + thr * (f.T4 - f.T4i), P = md * f.etam * (wt * T4 - wc), held = 0;
      /* (the gearbox's rating at this speed, its torque held: the fuel control trims the turbine's entry to it) */
      const Pg = f.Pgb * ws / wr;
      if (P > Pg && md > 0) { T4 = (Pg / (md * f.etam) + wc) / wt; P = Pg; held = 1; }
      const T3 = T2 + G.dTc;
      let fuel = T4 > T3 ? md * f.cpg * (T4 - T3) / (f.etab * f.LHV - f.cpg * T4) : 0;
      if (!(fuelOf(b) > 0) || b.s[off + 8] > 0) { P = -f.fr * f.Pgb * ws / wr; fuel = 0; }
      /* (Up at the transports) the gas leaving the turbine: T4 less the work the turbine took out of each kilogram over
         its heat capacity, T5 = T4 (1 - eta_t (1 - (p / p4)^0.25)) (some 870 K at full power on the ground, 500 K at flight
         idle). Burning no fuel, what goes through it is the air it swallows, at the intake's temperature. */
      let T5 = fuel > 0 ? T4 * (1 - wt / f.cpg) : T2;
      out.raw = P;
      /* (what its wounds leave of it, as the piston's: seized, its friction; hurt, a share of its power and its fuel) */
      let hl = W.engineHealth(b, part);
      if (b.s[off + 6] > 0) hl = -1; else if (hl >= 0) { const k = 1 - b.s[off + 3]; hl *= k > 0 ? k : 0; }
      if (hl < 0) { P = -5 * f.fr * f.Pgb * ws / wr; fuel = 0; T5 = T2; } else if (hl < 1) { P = hl * P; fuel = hl * fuel; }
      /* (On station) its generator's share of the mission's load, taken off the shaft before the propeller has it: the
         engines share the bus evenly (EST), so a turboprop gives its quarter of a four-engined aircraft's load whatever
         its own throttle, and its crew open the throttles a little more to hold their speed. An aircraft with no mission
         system takes nothing here. */
      const LD = loadsOf(b.af);
      if (LD.list.length && LD.n > 0 && hl >= 0 && fuel > 0) P -= elecOf(b) / LD.n;
      out.P = P; out.n = ws; out.gear = 0; out.full = held;
      b.s[off] = fuel; b.s[off + 2] = P; b.s[off + 10] = T5;
    },
    /* (its fuel burnt from the store at the flow the last reckoning found; and its oil going out of its holes) */
    advance(b     , part     , f         , G     , off        , h        ) {
      const s = b.s, ff = s[off];
      if (ff > 0) s[off + 1] += draw(b, ff * h);
      const A = s[off + 5], m = s[off + 4], turning = !s[off + 6] && !s[off + 8];
      if (A > 0 && m > 0) {
        const dp = (turning ? f.po * (m < 0.5 * f.oil ? m / (0.5 * f.oil) : 1) : 0) + f.ro * G0 * 0.3;
        const q = f.Cd * A * Math.sqrt(2 * dp * f.ro) * h;
        s[off + 4] = m > q ? m - q : 0;
      }
      if (turning && s[off + 4] < f.oil / 3) s[off + 3] += h / 60;
      if (s[off + 3] >= f.seize) s[off + 6] = 1;
    },
    struck(b     , part     , f         , G     , off        , H     ) {
      if (H.dir === 'out') return;
      /* (a burst's blast: 'burst' a shell's own in it, 'torn' the battle's blast tearing it as by a hole of H.R.cal) */
      const s = b.s, burst = H.stopped === 'burst' || H.stopped === 'torn';
      let v      = null;
      for (const e of part.fx) if (e.def.name === 'vital') v = e.fig;
      const E = H.dep != null ? H.dep : H.E != null ? H.E : 0.5 * (H.R.m || 0) * H.speed * H.speed;
      const running = s[off] > 0 && !s[off + 6] && !s[off + 8];
      s[off + 3] += burst ? 0.3 : E / f.wreck;
      if (s[off + 3] >= f.seize) s[off + 6] = 1;
      if (!v) return;
      /* where in its length it was struck: from its front (the reduction gear) back; through its case or not (the
         battle's say, H.holed; a burst's always) */
      const front = v.x + v.lx / 2, u = (front - H.p[0]) / v.lx, open = burst || H.holed !== false;
      if (u <= f.oilL && H.p[2] > v.z) s[off + 5] += H.stopped === 'torn' ? W.holeArea(H.R, false, false) : W.holeArea(H.R, burst, false) * (burst ? 0.5 : 1);
      if (Math.abs(u - f.ring) * v.lx <= f.band / 2 && running && s[off + 7] < 0) s[off + 7] = b.t;
      else if (u >= f.turbine && open) s[off + 9] = 1;
    },
  });
  /* (Brought down 7.363) a turboprop's wounds as they stand, for whoever reads them (the crew's drill, the fire, the
     drawing): its share wrecked, its oil (kg), seized, on fire since (s, -1 not), shut down, its turbine's case holed, and
     whether it burns fuel now */
  function turbineOf(b     , id        )      {
    for (const P of b.af.parts) if (P.id === id) for (const e of P.fx) if (e.def.name === 'turboprop') {
      const s = b.s, o = e.off;
      return { wrecked: s[o + 3], oil: s[o + 4], oil0: e.fig.oil, seized: s[o + 6] > 0, fire: s[o + 7], shut: s[o + 8] > 0, torch: s[o + 9] > 0, burning: s[o] > 0, P: s[o + 2], T5: s[o + 10], off: o };
    }
    return null;
  }
  /* (Brought down 7.363) a turboprop shut down by its crew: its fuel off (true if it was running) */
  function shutDown(b     , id        )          {
    const t = turbineOf(b, id);
    if (!t || t.shut) return false;
    b.s[t.off + 8] = 1;
    return true;
  }
  /* (Brought down 7.363) its fire put out (the bottle, with its fuel off); its fire lit (its lines burnt through) */
  function fireOut(b     , id        )       {
    const t = turbineOf(b, id);
    if (t) b.s[t.off + 7] = -1;
  }
  function lightEngine(b     , id        )       {
    const t = turbineOf(b, id);
    if (t && t.fire < 0) b.s[t.off + 7] = b.t;
  }

  /* ---- the tank, the hold, the limits ------------------------------------------------------------------------------- */

  /* (Brought down 7.363) ITS HOLES. A tank with a vital on its part (where it lies: a box) is holed where a round goes in
     and comes out of it (the hole's size the round's: wings.ts holeArea; larger by `ram` where the battle says the
     round's blow through the fuel tore its far wall, H.ram), each kept with its height over the tank's floor. Fuel runs
     out of every hole under its level by Torricelli's law, Cd A rho sqrt(2 g h), h its depth over the hole (the fuel
     lying flat on the floor of a box: EST), until it is down to the lowest hole. The fuel out (kg) and the rate it runs
     now are kept for whoever reads them (the battle's fire: wings-struck.ts). Cd 0.6, a ragged hole (airframe.ts's);
     rho 800 kg/m^3, JP-8's. */
  W.effect({
    name: 'tank',
    about: 'a fuel tank: its fuel a state weighing where it hangs, one store with the aircraft\'s other tanks; (Brought down) holed, its fuel running out of its holes',
    figures: { cap: NaN, fill: 1, rho: 800, Cd: 0.6 },
    states: 1,
    prepare(f         , part     , all                         ) {
      if (!(f.cap > 0 && f.fill >= 0 && f.fill <= 1)) throw new Error('wings: part ' + part.id + ': a tank wants its capacity, and a fill from nought to one');
      const v = all && all.vital;
      return v ? { zb: v.z + v.lz / 2, lz: v.lz } : null;
    },
    init(s              , off        , f         ) { s[off] = f.cap * f.fill; },
    mass(b     , part     , f         , G     , off        ) { const m = b.s[off]; return m > 0 ? m : 0; },
    advance(b     , part     , f         , G     , off        , h        ) {
      const L = G && b.wet && b.wet[part.id];
      if (!L || !L.z.length) return;
      const m = b.s[off], depth = (m > 0 ? m : 0) / f.cap * G.lz;
      let q = 0;
      for (let i = 0; i < L.z.length; i++) { const hd = depth - L.z[i]; if (hd > 0) q += f.Cd * L.A[i] * f.rho * Math.sqrt(2 * G0 * hd); }
      const dm = q * h < m ? q * h : (m > 0 ? m : 0);
      b.s[off] = m - dm; L.out += dm; L.rate = q;
    },
    struck(b     , part     , f         , G     , off        , H     ) {
      if (!G) return;
      const L = (b.wet || (b.wet = {}))[part.id] || (b.wet[part.id] = { A: [], z: [], y: [], out: 0, rate: 0, last: null });
      const z = G.zb - H.p[2], zc = z < 0 ? 0 : z > G.lz ? G.lz : z, depth = (b.s[off] > 0 ? b.s[off] : 0) / f.cap * G.lz;
      L.A.push(W.holeArea(H.R, H.stopped === 'burst', H.dir === 'out') * (H.ram || 1)); L.z.push(zc); L.y.push(H.p[1]);
      L.last = { t: b.t, wet: zc < depth, dir: H.dir };
    },
  });
  W.effect({
    name: 'hold',
    about: 'a cargo hold: its load a state weighing where it is stowed',
    figures: { max: NaN, load: 0 },
    states: 1,
    prepare(f         , part     ) { if (!(f.max > 0 && f.load >= 0 && f.load <= f.max)) throw new Error('wings: part ' + part.id + ': a hold wants its most, and a load within it'); return null; },
    init(s              , off        , f         ) { s[off] = f.load; },
    mass(b     , part     , f         , G     , off        ) { const m = b.s[off]; return m > 0 ? m : 0; },
  });
  W.effect({
    name: 'limits',
    about: 'the structure\'s limits: the most it may weigh taking off, with no fuel, landing, the load factor, and the crosswind it has been shown to land in',
    figures: { mtow: NaN, mzfw: NaN, mlw: NaN, nz: 2.5, xwind: NaN },
  });
  /* (`side`, of the n: the seats along the walls, which leave the floor to the pallets; the rest stand on the floor down the
     middle, so men beyond the side seats take floor a planner cannot load) */
  W.effect({
    name: 'seats',
    about: 'the seats a cabin has for men carried: their weight is the load\'s',
    figures: { n: NaN, side: 0 },
  });
  /* (On station) A MISSION SYSTEM: a set of electronics on the aircraft's electrical bus (a radar, its processors, the
     crew's consoles), switched on or off (its state, 1 on when made). Switched on it draws W watts, which its generators
     take from the engines' shafts at their efficiency eta (the turboprop above takes its share). Everything it draws ends
     as heat but what its aerial sends out (rf, W), and that heat is carried off by ram air through a cooler: the air
     warmed dT kelvin, so mdot = Q / (cp dT) kg a second of it; slowed to nothing in the cooler, it is mdot V of drag, and
     a cooler that lets the warmed air out through a nozzle gets back a share rec of that (EST: the Meredith effect, small
     at these speeds). Figures: W (W), eta, rf (W), dT (K), rec. */
  W.effect({
    name: 'mission',
    about: 'a mission system on the electrical bus: its power drawn through the engines\' generators, its heat carried off by ram air',
    figures: { W: NaN, eta: 0.85, rf: 0, dT: 25, rec: 0.5 },
    states: 1,
    prepare(f         , part     ) {
      if (!(f.W > 0 && f.eta > 0 && f.eta <= 1 && f.rf >= 0 && f.rf < f.W && f.dT > 0 && f.rec >= 0 && f.rec < 1)) throw new Error('wings: part ' + part.id + ': a mission system wants its power, its generators\' efficiency, what it sends out (less than it draws), its cooler\'s rise and recovery');
      return null;
    },
    init(s              , off        ) { s[off] = 1; },
    apply(ctx     , part     , f         , G     , Wr     , off        ) {
      const b = ctx.b;
      if (!(b.s[off] > 0)) return;
      const rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz;
      let u = ctx.u + b.q * rz - b.r * ry, v = ctx.v + b.r * rx - b.p * rz, w = ctx.w + b.p * ry - b.q * rx;
      if (!ctx.still) { const wb = ctx.wind(rx, ry, rz); u -= wb[0]; v -= wb[1]; w -= wb[2]; }
      if (!(u * u + v * v + w * w > 1)) return;
      /* the cooling air's drag along its own flow: mdot V (1 - rec) against the flow (u, v, w), mdot = (W - rf) / (cp dT),
         so the force is -mdot (1 - rec) (u, v, w) */
      const k = -(f.W - f.rf) / (1005 * f.dT) * (1 - f.rec);
      W.addAt(Wr, rx, ry, rz, k * u, k * v, k * w);
    },
  });

  /* ---- the hose drum unit ------------------------------------------------------------------------------------------- */

  /* (`drum`, part 4: 0 while the pod reels by itself, as a planner's sums want it; 1 while the hose itself is flown (hose.ts),
     which then writes how much is out, the drum taking up what the hose's tension gives it) */
  const HDU = { out: 0, ask: 1, given: 2, floor: 3, fx: 4, fy: 5, fz: 6, flow: 7, trail: 8, drum: 9 };
  /* (part 4, the hose flown: the drum's response, which holds the hose at its take-up tension Tr whenever a receiver pushes
     it in and lets it out again to full trail when he drops back, reeling in at vin m/s at most, its drum and motor as a
     mass Ir (kg) on the hose; and the refuelling range: the fuel valve opens once the hose is pushed in by `push` m from
     full trail and stays open to `range` m in, as the markings on a hose show a receiver where to sit. All EST: the
     order of the response reels and markings described for the C-130's pods, no maker's figures.
     And the tanker's refuelling configuration, the pod's own because its drogue sets it: the flap `rvFlap` (a share of
     its travel) and the margin `rvK` over the stall at that flap that it flies with receivers behind it. The planner's
     sortie, its least safe speed and the hose scene's tanker all read these two, so there is one rule for it.) */
  W.effect({
    name: 'hdu',
    about: 'a hose drum unit in its pod: the hose reeled out and in, fuel to a seated receiver from the aircraft\'s one store, the hose\'s pull on the pod',
    figures: { L: NaN, reel: 1.5, rate: NaN, mh: 4.0, dh: 0.09, md: 30, Sd: 0.9, Dd: 1.0, Tr: 1300, vin: 2.0, Ir: 30, push: 1.5, range: 8, rvFlap: 0.5, rvK: 1.3 },
    states: 10,
    prepare(f         , part     ) { if (!(f.L > 0 && f.reel > 0 && f.rate > 0)) throw new Error('wings: part ' + part.id + ': a hose drum wants its hose\'s length, its reel\'s speed and its rate'); return null; },
    init(s              , off        ) { for (let i = 0; i < 10; i++) s[off + i] = 0; },
    apply(ctx     , part     , f         , G     , Wr     , off        ) {
      const b = ctx.b, s = b.s, fx = s[off + HDU.fx], fy = s[off + HDU.fy], fz = s[off + HDU.fz];
      if (fx !== 0 || fy !== 0 || fz !== 0) W.addAt(Wr, part.at[0] - b.cgx, part.at[1] - b.cgy, part.at[2] - b.cgz, fx, fy, fz);
    },
    advance(b     , part     , f         , G     , off        , h        ) {
      const s = b.s, flown = s[off + HDU.drum] > 0;
      if (!flown) {
        const want = s[off + HDU.trail] > 0 ? f.L : 0, out = s[off + HDU.out], d = f.reel * h;
        s[off + HDU.out] = want > out ? Math.min(want, out + d) : Math.max(want, out - d);
      }
      s[off + HDU.flow] = 0;
      /* (fuel flows only with a receiver asking and the hose out to its length; flown, with the hose pushed into its
         refuelling range) */
      const ask = s[off + HDU.ask], out = s[off + HDU.out];
      if (!(ask > 0) || (flown ? out > f.L - f.push || out < f.L - f.range : out < f.L)) return;
      const spare = fuelOf(b) - s[off + HDU.floor], give = Math.min(f.rate < ask ? f.rate : ask, spare / h);
      if (!(give > 0)) return;
      const got = draw(b, give * h);
      s[off + HDU.given] += got; s[off + HDU.flow] = got / h;
    },
  });

  /* ==== THE STORK: a tactical transport of the C-130 class (a proposal) ================================================

     All EST, in the band of the C-130H's published figures (rounded; the commonly quoted fact-sheet values, never a
     specification sheet), the reference axes x forward, y right, z down, from the wing's quarter chord on the fuselage's
     axis.
       WING      40.4 m across, 161.6 m^2 (aspect ratio 10.1), a straight taper from 5.0 m at the root to 3.0 m at the tip,
                 on top of the fuselage 2.3 m above its axis, 2.5 degrees of dihedral; in five panels a side, cut at 7, 11,
                 14.5 and 17.5 m. Its lift slope Helmbold's for its aspect ratio; its section cambered and thick (no lift
                 at -2 degrees, C_Lmax 1.55 in three dimensions, a gentle stall); e 0.8; C_D0 0.007. Fowler flaps (the
                 C-130's kind) over the inner three panels from the fuselage's side at 2.2 m out to 14.5 m, 30 % of the
                 chord, out to 36 degrees; ailerons on the outer two, 22 % of the chord.
       TAIL      a tailplane of 35.4 m^2 in two halves 14.6 m behind the wing's quarter chord, its elevator 30 % of its
                 chord; a fin of 20.9 m^2, its rudder 35 %.
       FUSELAGE  29.8 m long, 4.3 m wide, 4.6 m deep, its own drag 1.9 m^2 (the nose, the upswept tail and its ramp, the
                 gear's fairings).
       ENGINES   four turboprops in the T56's band (above), 1,850 kg each with nacelle and propeller, their propellers
                 4.1 m across (four wide blades, 1,020 rpm, all turning one way, clockwise seen from behind), the inner
                 pair 4.9 m and the outer 9.9 m out; each nacelle 0.18 m^2 of drag. Their thrust lines are at the centre of
                 gravity's height: wings.ts trim balances moments at 30 m/s, which holds with an engine running only so
                 (the C-130's lie within a metre or so of it).
       MASS      the airframe's own 26,900 kg (its own centre 1.0 m behind the quarter chord), the engines' 7,400, the
                 crew's 450: 34,750 kg empty, its centre 0.23 m ahead of the quarter chord (6 % of the mean chord). Its own
                 inertia by radii of its own (0.26, 0.34, 0.44: the engines carry their own outboard).
       FUEL      four wing tanks, 20,000 kg together (the inner two 5,500 each, the outer 4,500).
       HOLD      five pallet positions on the floor and one on the ramp (below), 24,500 kg by the positions but 19,250 by
                 the structure (some 42,000 lb: its most with no fuel less its empty mass); 92 seats.
       LIMITS    70,000 kg to take off (some 155,000 lb), 54,000 kg with no fuel, 60,000 to land, 2.5 g; a crosswind of
                 15 m/s (some 30 knots) shown in landing.
       WHEELS    two main legs of tandem wheels (one wheel here a leg) in the fuselage's side fairings, 1.1 m behind the
                 centre of gravity and 2.2 m out; a steered nose leg 9.5 m ahead; the centre of gravity 3.2 m over the
                 ground; each main leg takes its share in about 0.15 m of its stroke, its damper four-tenths of critical.
       CONTROLS  boosted by its hydraulics: the elevator 25 degrees up and 15 down, the ailerons 20, the rudder 30; the
                 flaps 36 degrees in about 15 s; the gear in about 15 s. */
  const SPAN = 40.4, C0 = 5.0, CT = 3.0, ZW = -2.3, DIH = 2.5 * DEG, ZC = -0.8;
  const chordAt = (y        ) => C0 - (C0 - CT) * y / (SPAN / 2);
  const CUTS = [0, 7, 11, 14.5, 17.5, SPAN / 2];
  /* each panel's area, the y of its area's centre and its mean chord, by the planform */
  const planform = (y0        , y1        ) => {
    const c0 = chordAt(y0), c1 = chordAt(y1), S = (y1 - y0) * (c0 + c1) / 2;
    return { S, y: y0 + (y1 - y0) / 3 * (c0 + 2 * c1) / (c0 + c1), c: S / (y1 - y0), span: y1 - y0 };
  };
  let SW = 0; for (let i = 0; i + 1 < CUTS.length; i++) SW += 2 * planform(CUTS[i], CUTS[i + 1]).S;
  const AR = SPAN * SPAN / SW;
  const CLA = 2 * PI * AR / (2 + Math.sqrt(AR * AR + 4));
  const WINGF = { CLa: CLA, a0: -2 * DEG, CD0: 0.007, k: 1 / (PI * 0.8 * AR), A: AR, cm0: -0.04 };
  const STALL = { CLmax: 1.55, neg: 0.6, round: 4 * DEG, fall: 8 * DEG, A: AR };
  const FLAP = { cf: 0.3, ch: 3, gain: 1, up: 0, dn: 36 * DEG, type: 3, full: 36 * DEG, ext: 1.25 };
  const storkParts        = [];
  /* (the engines first: the slipstream's readers, were any given it, read their propellers in the same reckoning) */
  const T56 = { PR: 9.5, T4: 1350, T4i: 760, mdot: 14.0, Pgb: 3.42e6, rpm: 13820 };
  /* (Brought down 7.363) the propellers feather at 86 degrees (EST, the type's); each engine is struck by its case, an
     oval 3.9 m long from its reduction gear 0.35 m behind the propeller back to its tailpipe, 0.8 m across and 0.95 deep
     (EST: the T56's 3.7 m by 0.7 by 1.1, gear case and all) */
  const PROP = { D: 4.1, B: 4, form: 3, gear: 1020 / 13820, rpm: 13820, fine: 15 * DEG, coarse: 75 * DEG, rate: 15 * DEG, rhoB: 2790, Ie: 1.2, He: 1.2, hand: 1, reverse: 0, feather: 86 * DEG };
  for (const [nm, x, y] of [['eng1', 4.0, -9.9], ['eng2', 4.3, -4.9], ['eng3', 4.3, 4.9], ['eng4', 4.0, 9.9]]                              ) {
    storkParts.push({ id: nm, kind: 'engine', at: [x, y, ZC], mass: 1850, effects: { turboprop: Object.assign({}, T56), propeller: Object.assign({}, PROP), drag: { area: 0.18 },
      vital: { kind: W.VITAL.engine, shape: 1, x: x - 2.3, y, z: ZC + 0.1, lx: 3.9, ly: 0.8, lz: 0.95 } } });
  }
  for (let i = 0; i + 1 < CUTS.length; i++) for (const side of [-1, 1]) {
    const P = planform(CUTS[i], CUTS[i + 1]);
    const fx                          = {
      panel: Object.assign({ S: P.S, c: P.c, phi: -side * DIH }, WINGF),
      stall: Object.assign({}, STALL),
      ground: { b: SPAN },
      /* (Brought down 7.363) its skin keeps its holes: lift spoiled, drag added (wings.ts) */
      skin: {},
    };
    /* (the inner panel's flap from the fuselage's side, 2.2 m out, to its edge) */
    if (i < 3) fx.surface = Object.assign({ sf: i === 0 ? (P.span - 2.2) / P.span : 1 }, FLAP);
    else fx.surface = { cf: 0.22, sf: 1, ch: 1, gain: side > 0 ? -1 : 1, up: 20 * DEG, dn: 20 * DEG, anti: 1 };
    storkParts.push({ id: 'wing' + (side < 0 ? 'L' : 'R') + (i + 1), kind: 'wing', at: [0, side * P.y, ZW - P.y * DM.tan(DIH)], effects: fx });
  }
  for (const side of [-1, 1]) storkParts.push({ id: 'tail' + (side < 0 ? 'L' : 'R'), kind: 'tailplane', at: [-14.6, side * 4.0, -1.6], effects: {
    panel: { S: 17.7, CLa: 4.6, i: -1.5 * DEG, CD0: 0.008, k: 1 / (PI * 0.8 * 7.3), eta: 0.9, c: 2.2 },
    stall: { CLmax: 1.1, round: 3 * DEG, fall: 4 * DEG, A: 7.3 },
    surface: { cf: 0.3, sf: 0.9, ch: 0, gain: -1, up: 25 * DEG, dn: 15 * DEG },
    downwash: { lt: 14.6, A: AR }, skin: {} } });
  storkParts.push({ id: 'fin', kind: 'fin', at: [-14.0, 0, -5.4], effects: {
    panel: { S: 20.9, CLa: 2.7, phi: 90 * DEG, CD0: 0.008, k: 0.12, eta: 0.9, c: 3.4 },
    stall: { CLmax: 1.1, round: 4 * DEG, fall: 6 * DEG, A: 1.8 },
    surface: { cf: 0.35, sf: 0.9, ch: 2, gain: -1, up: 30 * DEG, dn: 30 * DEG },
    sidewash: { k: 0.1 }, skin: {} } });
  storkParts.push({ id: 'fuselage', kind: 'fuselage', at: [12.7, 0, 0], effects: { fuselage: { L: 29.8, W: 4.3, H: 4.6, sm: 0.25, end: 0.25, CDA: 1.9 }, bodyskin: {} } });
  /* (Brought down 7.363) the control runs: the elevator's and the rudder's cables overhead in the hold from the flight deck
     to the tail, a pair each 5 cm across, either side of the middle; the ailerons' from the flight deck up to their
     boost unit in the wing's centre section (EST: places and sizes from the type's general arrangement). A run cut lets
     its surface float (wings.ts b.cut). */
  storkParts.push({ id: 'runE', kind: 'vital', at: [-2.0, -0.25, -1.95], effects: { vital: { kind: W.VITAL.cable, shape: 0, x: -2.0, y: -0.25, z: -1.95, lx: 23, ly: 0.05, lz: 0.05, ch: W.CH.elevator } } });
  storkParts.push({ id: 'runR', kind: 'vital', at: [-2.0, 0.25, -1.95], effects: { vital: { kind: W.VITAL.cable, shape: 0, x: -2.0, y: 0.25, z: -1.95, lx: 23, ly: 0.05, lz: 0.05, ch: W.CH.rudder } } });
  storkParts.push({ id: 'runA', kind: 'vital', at: [3.9, -0.5, -2.0], effects: { vital: { kind: W.VITAL.cable, shape: 0, x: 3.9, y: -0.5, z: -2.0, lx: 11.3, ly: 0.05, lz: 0.05, ch: W.CH.aileron } } });
  storkParts.push({ id: 'crew', kind: 'crew', at: [10.5, 0, ZC], mass: 450 });
  /* the hold, a pallet position at a time: five on its floor, 2.29 m apart from 7.15 m aft of the nose, each taking a
     463L-size pallet of 4,500 kg at most (some 10,000 lb), and one on the ramp, 2,000 kg (EST: the ramp's own lower
     limit); each load weighs at its station, so how a hold is loaded trims the aircraft. Its troops' seats: 92 (some 92
     troops, as the C-130H's are commonly given), in four rows (EST): two along the walls, 46 seats that leave the floor
     to the pallets, and two down the middle on the floor itself */
  for (let k = 0; k < 5; k++) storkParts.push({ id: 'pallet' + (k + 1), kind: 'cargo', at: [5.55 - 2.29 * k, 0, 0.6], effects: { hold: { max: 4500 } } });
  storkParts.push({ id: 'ramp', kind: 'cargo', at: [-6.2, 0, 0.9], effects: { hold: { max: 2000 } } });
  storkParts.push({ id: 'cabin', kind: 'cabin', at: [1.0, 0, 0.4], effects: { seats: { n: 92, side: 46 } } });
  /* (Brought down 7.363) each tank is the wing's own box between its spars (integral: its skins are the tank's walls), struck
     where it lies: the inner from the fuselage's side 2.4 m out to 7.4, the outer from 7.6 to 14.5; each as deep as the
     wing is thick where a round meets it (wings.ts takes the wing as 12 % of its chord thick) and as long along the chord
     as holds its fuel at that depth, 2.55 m and 1.73 (EST: 0.57 and 0.44 of the chord, behind a front spar 0.12 and 0.15
     of it back) */
  for (const side of [-1, 1]) {
    const nm = side < 0 ? 'L' : 'R';
    storkParts.push({ id: 'tank' + nm + '1', kind: 'tank', at: [-0.5, side * 4.7, ZW - 4.7 * DM.tan(DIH)], effects: { tank: { cap: 5500 },
      vital: { kind: W.VITAL.fuel, shape: 0, x: -0.69, y: side * 4.9, z: ZW - 4.9 * DM.tan(DIH), lx: 2.55, ly: 5.0, lz: 0.54 } } });
    storkParts.push({ id: 'tank' + nm + '2', kind: 'tank', at: [-0.5, side * 11.0, ZW - 11.0 * DM.tan(DIH)], effects: { tank: { cap: 4500 },
      vital: { kind: W.VITAL.fuel, shape: 0, x: -0.47, y: side * 11.05, z: ZW - 11.05 * DM.tan(DIH), lx: 1.73, ly: 6.9, lz: 0.47 } } });
  }
  storkParts.push({ id: 'structure', kind: 'structure', at: [0, 0, 0], effects: { limits: { mtow: 70000, mzfw: 54000, mlw: 60000, nz: 2.5, xwind: 15 } } });
  /* the wheels: the centre of gravity 3.2 m over the ground, so each tyre's bottom 2.4 m under the axis */
  const MAIN = { L: 0.8, travel: 0.3, k: 2.06e6, c: 2.04e5, mur: 0.02, mub: 0.4, mus: 0.7, kt: 2.0e6, ct: 4.0e4, ch: 5 };
  storkParts.push({ id: 'mainL', kind: 'wheel', at: [-0.9, -2.2, 1.6], effects: { wheel: Object.assign({ diff: -1, rmax: 30 * DEG }, MAIN), drag: { area: 0.5, ch: 5 } } });
  storkParts.push({ id: 'mainR', kind: 'wheel', at: [-0.9, 2.2, 1.6], effects: { wheel: Object.assign({ diff: 1, rmax: 30 * DEG }, MAIN), drag: { area: 0.5, ch: 5 } } });
  storkParts.push({ id: 'nose', kind: 'wheel', at: [9.5, 0, 1.6], effects: { wheel: { L: 0.8, travel: 0.25, k: 5.7e5, c: 5.1e4, mur: 0.02, mub: 0, mus: 0.6, kt: 1.0e6, ct: 2.0e4, steer: 0.5, rmax: 30 * DEG, ch: 5 }, drag: { area: 0.3, ch: 5 } } });
  storkParts.push({ id: 'yoke', kind: 'controls', at: [11, 0, ZC], effects: { controls: {
    eLo: -15 * DEG, eHi: 25 * DEG, eTau: 0.08, eRate: 40 * DEG, aLo: -20 * DEG, aHi: 20 * DEG, aTau: 0.08, aRate: 40 * DEG,
    rLo: -30 * DEG, rHi: 30 * DEG, rTau: 0.1, rRate: 30 * DEG, fLo: 0, fHi: 36 * DEG, fRate: 2.4 * DEG, sHi: 0, gRate: 0.07, bHi: 0, tRate: 0.5, vHi: 0, wHi: 0, xHi: 0 } } });
  W.type({
    name: 'stork',
    about: 'a PROPOSAL, "Stork C.1": a tactical transport of the C-130 class, four turboprops, a high wing with Fowler flaps, a hold of 19 t, 20 t of fuel (EST throughout)',
    cls: 'prop', radii: [0.26, 0.34, 0.44], mass: 26900, span: SPAN, length: 29.8, cg: [-1.0, 0, ZC], mac: SW / SPAN,
    parts: storkParts,
  });

  /* THE STORK K.2 (a proposal), its tanker: two hose-and-drogue pods under the outer wings 15.5 m out, 700 kg each with
     their pylons; two pylon tanks between the engines, 4,000 kg of fuel each; a tank in the middle of the hold, 10,000 kg
     (some 3,600 US gallons), over the centre of gravity where the third and fourth pallet positions were, so it
     carries three pallets and the ramp's (placed forward, its fuel moved the centre 9 % of the chord forward half full,
     and the tail's download to hold it raised its stall 5 m/s: a designer puts so large a tank where its fuel does not
     trim the aircraft as it goes). Each pod gives some 15 kg/s (EST: some 300 US
     gallons a minute, the order quoted for the C-130 tankers' pods) through a hose of 26 m (some 85 ft), reeled at
     1.5 m/s; its hose 4 kg a metre full, 9 cm across; its drogue a low-speed basket for helicopters (EST: 30 kg, 1.0 m
     across, 0.9 m^2 of drag, so some 1,500 N on the hose at 110 knots two kilometres up: a drag coefficient of 1.15 on
     its own disc, under a solid cup's 1.4 as a canopy of struts and cloth that lets air through should be; first written
     here 0.8 m across, which wanted 1.8, more than any cup gives); its drum takes up the slack
     at 1,300 N (EST; part 4: a take-up of 450 N, as first written here, was under the hose's own weight, 26 m at 4 kg a
     metre, 1,020 N, so a receiver holding the basket never had the drum reel in, and the hose folded back in a loop; the
     drum must pull harder than the hose holds at the pod with its basket carried on a probe, and less than it holds with
     the basket free. Worked from the hose's own hang (hose.ts staticHang) at the slowest the K.2 refuels at, 57 m/s true
     at its lightest 900 m up: some 920 N carried and 1,980 N free, 1,300 N between them with 380 N and 680 N to spare,
     and more free at every faster speed). All its tanks are one store with the wings', which its engines and its
     customers share. */
  /* (its refuelling configuration, EST: half flap and 1.3 times the stall there, the margin a transport keeps over its
     stall in formation, as low and slow as it may go for the helicopters behind it) */
  const POD = { L: 26, reel: 1.5, rate: 15, mh: 4.0, dh: 0.09, md: 30, Sd: 0.9, Dd: 1.0, Tr: 1300, rvFlap: 0.5, rvK: 1.3 };
  W.mark({ name: 'stork-k2', parent: 'stork',
    why: 'its tanker (a proposal, "Stork K.2"): two hose-and-drogue pods, pylon tanks and a tank in the hold, one store shared by its engines and its customers',
    changes: [
      { op: 'add', def: { id: 'podL', kind: 'pod', at: [0.5, -15.5, -1.6], mass: 700, effects: { hdu: Object.assign({}, POD), drag: { area: 0.12 } } } },
      { op: 'add', def: { id: 'podR', kind: 'pod', at: [0.5, 15.5, -1.6], mass: 700, effects: { hdu: Object.assign({}, POD), drag: { area: 0.12 } } } },
      { op: 'add', def: { id: 'pylonL', kind: 'tank', at: [-0.3, -7.4, -0.6], mass: 250, effects: { tank: { cap: 4000 }, drag: { area: 0.22 } } } },
      { op: 'add', def: { id: 'pylonR', kind: 'tank', at: [-0.3, 7.4, -0.6], mass: 250, effects: { tank: { cap: 4000 }, drag: { area: 0.22 } } } },
      { op: 'remove', part: 'pallet3' }, { op: 'remove', part: 'pallet4' },
      { op: 'add', def: { id: 'tankHold', kind: 'tank', at: [-0.2, 0, 0.4], mass: 600, effects: { tank: { cap: 10000 } } } },
    ] });

  /* THE STORK AEW.3 (On station, 7.96; a proposal): its airborne early warning mark, a radar's dome on two struts over the
     fuselage and a mission crew at consoles in the hold. Transports have been turned into radar aircraft this way more
     than once; this one is the game's own, every figure EST.
       THE DOME     a lens 7.0 m across and 1.2 m thick (some 17 % of its chord, as such domes are), its middle 4.1 m over
                    the fuselage's top and 3.5 m aft of the centre of gravity, so that the dome's weight sits near the
                    centre and its wake passes over the tail. 2,200 kg with its turning drive and struts (EST). It is a
                    wing of its own: a disc of aspect ratio b^2 / S = 4 / pi = 1.27, whose lift slope is about pi A / 2 =
                    2.0 a radian (the slender-wing value, which a disc this thick is near), with no camber, set at the
                    fuselage's own incidence and sitting in the wing's downwash (some 70 % of it this far above the wake,
                    EST), so that at its cruise it carries a little of its own weight and costs its drag: its skin over
                    both faces (C_D0 0.0085 on its area, a form factor of 1.4 on 0.003) and its struts' 0.25 m^2.
       THE CABIN    the hold's pallets and seats out; consoles, racks and the mission crew in (3,200 kg with ten crew at
                    90 kg, EST), and the mission system on the bus: 110 kW drawn (EST: a transmitter of some 12 kW of
                    radio power out of some 40 kW, its receivers and processors, the consoles, the cooling's pumps and
                    fans), through generators of 85 % efficiency, its heat (98 kW) carried off by a ram-air cooler warming
                    the air 25 K.
     The radar itself is radar.ts's (its kind 'aew'), turned by the dome, its power and heat these. */
  const AR_DOME = 4 / PI;
  W.mark({ name: 'stork-aew3', parent: 'stork',
    why: 'its airborne early warning mark (a proposal, "Stork AEW.3"): a radar dome on struts over the fuselage, a mission crew at consoles in the hold, the radar\'s power drawn through the engines\' generators',
    changes: [
      { op: 'remove', part: 'pallet1' }, { op: 'remove', part: 'pallet2' }, { op: 'remove', part: 'pallet3' }, { op: 'remove', part: 'pallet4' },
      { op: 'remove', part: 'pallet5' }, { op: 'remove', part: 'ramp' }, { op: 'remove', part: 'cabin' },
      { op: 'add', def: { id: 'mission', kind: 'cabin', at: [2.0, 0, 0.4], mass: 3200, effects: { mission: { W: 110e3, eta: 0.85, rf: 12e3, dT: 25, rec: 0.5 } } } },
      { op: 'add', def: { id: 'dome', kind: 'radome', at: [-3.5, 0, -6.4], mass: 2200, effects: {
        panel: { S: PI * 3.5 * 3.5, CLa: PI * AR_DOME / 2, a0: 0, i: 0, CD0: 0.0085, k: 1 / (PI * 0.9 * AR_DOME), eta: 1, A: 0, c: 7.0 },
        stall: { CLmax: 0.9, neg: 0.9, round: 6 * DEG, fall: 10 * DEG, A: AR_DOME },
        downwash: { lt: 3.5, A: AR, k: 0.7 },
        drag: { area: 0.25 } } } },
    ] });

  /* ==== what a planner reads ========================================================================================= */

  const G0 = AIR.G0;
  /* every figure out of the resolved airframe: nothing kept beside it */
  /* (the hold's positions given as metres aft of the fuselage's nose, as a loadmaster's stations are) */
  function noseOf(af     )         { for (const P of af.parts) if (P.kind === 'fuselage') return P.at[0]; return 0; }
  function figures(mark        )      {
    const af = W.resolve(mark), nose = noseOf(af);
    let fuelCap = 0, room = 0, seats = 0, sideSeats = 0, lim                 = null, probe = false;
    const engines        = [], props        = [], hdu        = [], positions        = [];
    for (const P of af.parts) for (const e of P.fx) {
      const f = e.fig;
      if (e.def.name === 'tank') fuelCap += f.cap;
      else if (e.def.name === 'hold') { room += f.max; positions.push({ k: P.id, at: nose - P.at[0], max: f.max }); }
      else if (e.def.name === 'seats') { seats += f.n; sideSeats += f.side || 0; }
      else if (e.def.name === 'limits') lim = f;
      else if (e.def.name === 'probe') probe = true;
      else if (e.def.name === 'turboprop') engines.push({ id: P.id, Pgb: f.Pgb, rpm: f.rpm, T4: f.T4, PR: f.PR });
      else if (e.def.name === 'propeller') props.push({ id: P.id, D: f.D, B: f.B, gear: f.gear });
      else if (e.def.name === 'hdu') hdu.push(Object.assign({ id: P.id, at: P.at.slice() }, f));
    }
    const mzfw = lim ? lim.mzfw : NaN;
    /* (the payload the structure allows, its most with no fuel less its empty mass, or what the positions take if less) */
    const payloadMax = Number.isFinite(mzfw) ? Math.min(room, mzfw - af.m) : room;
    return { mark, lineage: af.lineage.map((l     ) => l.name), empty: af.m, fuelCap, payloadMax, room, positions, seats, sideSeats, probe,
      mtow: lim ? lim.mtow : NaN, mzfw, mlw: lim ? lim.mlw : NaN, nz: lim ? lim.nz : NaN, crosswind: lim ? lim.xwind : NaN,
      engines, props, hdu, S: af.S, span: af.span, mac: af.mac };
  }
  /* The receiver helicopter's figures, read where they are kept: its forces' (flight.ts ROTOR: mass, power, the
     turboshafts' fuel use and continuous share) and its type's (rotors.ts TYPES: its fuel, its probe, its crew's
     goggles). kind 'hh60', the probed rescue H-60; a kind flight.ts has no figures of its own for flies as the H-60. */
  function rotorFigures(kind        )      {
    const FL = root.CinderFlight, RO = root.CinderRotors;
    const S = FL && FL.ROTOR ? FL.ROTOR[kind] || FL.ROTOR.h60 : null, T = RO && RO.TYPES ? RO.TYPES[kind] : null;
    if (!S || !T) return null;
    const fu = T.fuel || null;
    return { kind, label: T.label, power: S.power, sfc: S.sfc != null ? S.sfc : NaN, mcp: S.mcp != null ? S.mcp : NaN, vne: S.vne,
      fuelCap: fu ? fu.cap : NaN, ext: fu ? fu.ext : 0, empty: fu ? fu.op : NaN, max: fu ? fu.max : NaN,
      probe: !!T.probe, probeRate: T.probe ? T.probe.rate : 0, probeV: T.probe && T.probe.vmax ? T.probe.vmax : NaN, goggles: !!T.nvg };
  }
  /* a body of the mark, loaded: fuel over its tanks, payload in its hold */
  function body(mark        , o     )      {
    const b = W.body(mark, o || {});
    return load(b, o && o.fuel != null ? o.fuel : fuelOf(b), o && o.payload != null ? o.payload : 0);
  }
  /* a mass (kg) as fuel and payload: the fuel the tanks take first, then the hold */
  function split(mark        , m        )                                    {
    const F = figures(mark), over = m - F.empty, fuel = Math.max(0, Math.min(F.fuelCap, over));
    return { fuel, payload: Math.max(0, over - fuel) };
  }
  const worldOf = (o     , ground         )      => ({ datum: o.h || 0, dT: o.dT || 0, air: o.air, steady: true, ground });
  /* every engine's shaft power (W) and fuel flow (kg/s), and every propeller's thrust (N), as the last reckoning left
     them */
  function engineSums(b     )                                       {
    let P = 0, ff = 0, T = 0;
    for (const Pt of b.af.parts) for (const e of Pt.fx) {
      if (e.def.name === 'turboprop') { ff += b.s[e.off]; P += b.s[e.off + 2]; }
      else if (e.def.name === 'propeller') T += b.s[e.off + 2];
    }
    return { P, ff, T };
  }
  /* the body set at a path angle gamma and a speed V (m/s through the air), pitched alpha above its path, its elevator at
     de and its throttle at t; its wrench in settled air */
  function pose(b     , wd     , V        , gamma        , alpha        , de        , t        )      {
    W.quat(0, gamma + alpha, 0, b); b.n = 0; b.e = 0; b.d = 0;
    b.vn = V * DM.cos(gamma); b.ve = 0; b.vd = -V * DM.sin(gamma); b.p = 0; b.q = 0; b.r = 0;
    b.ctl[CH.elevator] = de; b.ctl[CH.throttle] = t;
    return W.wrench(b, wd);
  }
  /* the three balances, in the earth's vertical plane, as shares of the weight (and the moment over weight and chord):
     along the path, square to it, and the pitching moment */
  const RES = [0, 0, 0];
  function balances(b     , wd     , V        , gamma        , alpha        , de        , t        )           {
    const F = pose(b, wd, V, gamma, alpha, de, t), th = gamma + alpha, mg = b.m * AIR.gEff(wd.datum, V);
    /* (the body's forces turned to the earth's north and down, the weight added) */
    const fn = DM.cos(th) * F.fx + DM.sin(th) * F.fz, fd = -DM.sin(th) * F.fx + DM.cos(th) * F.fz + mg;
    const cg = DM.cos(gamma), sg = DM.sin(gamma);
    RES[0] = (fn * cg - fd * sg) / mg; RES[1] = (fn * sg + fd * cg) / mg; RES[2] = F.my / (mg * b.af.mac);
    return RES;
  }
  /* Newton's method on the three balances for three unknowns: which three is the caller's (`vars` picks them out of
     [alpha, de, t, gamma]); a central difference for each slope; a step held to a sane size. Returns the solution or null. */
  function solve(b     , wd     , V        , x0          , vars          )                  {
    const x = x0.slice(), hs = [1e-4, 1e-4, 1e-4, 1e-5], lo = [-0.2, -15 * DEG, 0, -0.5], hi = [0.35, 25 * DEG, 1, 0.5];
    const R = (z          ) => balances(b, wd, V, z[3], z[0], z[1], z[2]).slice();
    for (let it = 0; it < 30; it++) {
      const r = R(x);
      if (Math.abs(r[0]) + Math.abs(r[1]) + Math.abs(r[2]) < 1e-9) return x;
      const J             = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (let j = 0; j < 3; j++) {
        const k = vars[j], xp = x.slice(), xm = x.slice();
        xp[k] += hs[k]; xm[k] -= hs[k];
        const rp = R(xp), rm = R(xm);
        for (let i = 0; i < 3; i++) J[i][j] = (rp[i] - rm[i]) / (2 * hs[k]);
      }
      const d = solve3(J, r);
      if (!d) return null;
      /* (a step no larger than a tenth of each unknown's range, so a first guess far off walks in rather than leaps) */
      let s = 1;
      for (let j = 0; j < 3; j++) { const k = vars[j], cap = 0.1 * (hi[k] - lo[k]); if (Math.abs(d[j]) * s > cap) s = cap / Math.abs(d[j]); }
      for (let j = 0; j < 3; j++) { const k = vars[j]; x[k] -= s * d[j]; }
    }
    const r = R(x);
    return Math.abs(r[0]) + Math.abs(r[1]) + Math.abs(r[2]) < 1e-6 ? x : null;
  }
  /* a 3 x 3 system by Cramer's rule */
  function solve3(A            , r          )                  {
    const det = (M            ) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const D = det(A);
    if (!(Math.abs(D) > 1e-14)) return null;
    const out = [0, 0, 0];
    for (let j = 0; j < 3; j++) { const M = A.map((row, i) => row.map((v, k) => (k === j ? r[i] : v))); out[j] = det(M) / D; }
    return out;
  }
  /* a body of the mark at a mass, its gear and flaps set, kept by the mark, the mass and the configuration */
  const BODIES = new Map             ();
  function bodyAt(mark        , m        , flap        , gear        )      {
    const key = mark + '|' + Math.round(m) + '|' + flap + '|' + gear;
    let b = BODIES.get(key);
    if (!b) {
      const s = split(mark, m);
      b = body(mark, { psi: 0, fuel: s.fuel, payload: s.payload });
      b.ctl[CH.flap] = flap; b.ctl[CH.gear] = gear;
      if (BODIES.size > 64) BODIES.clear();
      BODIES.set(key, b);
    }
    return b;
  }
  /* What a question is asked at, held to the steps it is kept by, so that an answer is a function of the question alone
     and never of which was asked first: the mass to 10 kg, the speed to 0.25 m/s, the height to a metre, the day's
     offset to 0.1 K. A place's own air (`air`, a function) is kept only under the planner's name for it (`airKey`). */
  const massOf = (mark        , o     )         => Math.round((o.mass != null ? o.mass : figures(mark).empty + (o.fuel || 0) + (o.payload || 0)) / 10) * 10;
  const q4 = (V        ) => Math.round(V * 4) / 4;
  const ask = (o     )      => Object.assign({}, o, { h: Math.round(o.h || 0), dT: Math.round((o.dT || 0) * 10) / 10 });
  const CACHE = new Map             ();
  const cached = (key               , f           )      => {
    if (key == null) return f();
    let v = CACHE.get(key);
    if (v === undefined) { v = f(); if (CACHE.size > 4096) CACHE.clear(); CACHE.set(key, v); }
    return v;
  };
  const keyOf = (parts       , o     )                => (o.air && !o.airKey ? null : parts.concat([o.h, o.air ? 'air:' + o.airKey : o.dT]).join('|'));
  /* the flaps' share of their travel (0 to 1) as the channel's angle: the travel the mark's controls give them */
  function flapOf(mark        , share        )         {
    if (!share) return 0;
    const af = W.resolve(mark);
    if (af.ctl) return share * af.ctl.e.fig.fHi;
    for (const P of af.parts) for (const e of P.fx) if (e.def.name === 'surface' && e.fig.ch === 3) return share * e.fig.full;
    return 0;
  }

  /* Steady level flight at V (m/s, true) at h (m above sea level): the angle of attack, the elevator and the throttle
     that balance it, and what the model gives there: its lift over drag (the airframe's own: the force the air gives less
     the propellers' thrust, split along and square to the path), the shaft power, the fuel, the propellers' efficiency
     (thrust along the path times the speed over the shaft power), the specific fuel consumption (kg/J). */
  function level(mark        , o0     )      {
    const o = ask(o0), m = massOf(mark, o), V = q4(o.V), flap = flapOf(mark, o.flap || 0), gear = o.gear || 0;
    return cached(keyOf(['L', mark, m, V, flap, gear], o), () => {
      const b = bodyAt(mark, m, flap, gear), wd = worldOf(o), Vs = stall(mark, o).Vs;
      const x = solve(b, wd, V, [0.03, 0, 0.6, 0], [0, 1, 2]);
      if (!x) return { ok: false, V, m, Vs };
      const r = report(b, wd, V, x);
      /* (slower than its stall the balance found is on the curve's far side, held up by the propellers' thrust tilted
         up and the fuselage's crossflow: no pilot flies there) */
      r.Vs = Vs; if (V < Vs) r.ok = false;
      return r;
    });
  }
  /* Its stall: the most lift it gives in level flight at the air there, its engines idle and its elevator holding
     each angle of attack (the pitching moment trimmed out, so the tail's download is counted, as a stall is flown),
     scanned through the angle of attack at 50 m/s every degree and then every quarter about the most; past the
     elevator's travel it cannot be held there. The speed where that lift holds its weight (true airspeed, m/s), with
     the angle (rad). Flap as a share of its travel. The lift is a speed's and an air's, not a mass's: it is found once
     for each air and flap, the aircraft loaded to half its fuel (where its loads hang moves the trim a little, EST). */
  function stall(mark        , o0     )      {
    const o = ask(o0), m = massOf(mark, o), flap = flapOf(mark, o.flap || 0), gear = o.gear || 0;
    const S = cached(keyOf(['S', mark, flap, gear], o), () => {
      const F0 = figures(mark), b = bodyAt(mark, Math.round((F0.empty + F0.fuelCap / 2) / 10) * 10, flap, gear), wd = worldOf(o), af = b.af;
      const ctl = af.ctl ? af.ctl.e.fig : null, eLo = ctl ? ctl.eLo : -15 * DEG, eHi = ctl ? ctl.eHi : 25 * DEG;
      const lift = (a        , de        ) => { const F = pose(b, wd, 50, 0, a, de, 0); return { L: DM.sin(a) * F.fx - DM.cos(a) * F.fz, M: F.my }; };
      const held = (a        )         => {
        if (lift(a, eHi).M < 0 || lift(a, eLo).M > 0) return -1;
        let lo = eLo, hi = eHi;
        for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; if (lift(a, mid).M > 0) hi = mid; else lo = mid; }
        return lift(a, (lo + hi) / 2).L;
      };
      let Lmax = 0, aS = 0;
      for (let a = 0; a <= 24 * DEG + 1e-9; a += DEG) { const L = held(a); if (L > Lmax) { Lmax = L; aS = a; } }
      const a0 = aS;
      for (let a = a0 - 0.75 * DEG; a <= a0 + 0.75 * DEG + 1e-9; a += 0.25 * DEG) { const L = held(a); if (L > Lmax) { Lmax = L; aS = a; } }
      return { L50: Lmax, alpha: aS, h: wd.datum };
    });
    return { Vs: S.L50 > 0 ? 50 * Math.sqrt(m * AIR.gEff(S.h, 0) / S.L50) : Infinity, alpha: S.alpha, m };
  }
  /* A tanker's refuelling speed: its pod's own configuration (hdu rvFlap, rvK) at a mass, height and day: rvK times its
     stall with that flap, true (m/s), and the same as an equivalent airspeed (what its crew and the receivers' read off
     their dials, so the two aircraft are compared alike whatever the height) */
  function refuel(mark        , o     )      {
    const P = figures(mark).hdu[0];
    if (!P) return null;
    const st = stall(mark, { mass: o.mass, h: o.h || 0, dT: o.dT || 0, flap: P.rvFlap, gear: 0 });
    const V = P.rvK * st.Vs, sig = AIR.at(o.h || 0, o.dT || 0).rho / AIR.at(0, 0).rho;
    return { V, Vs: st.Vs, flap: P.rvFlap, k: P.rvK, eas: V * Math.sqrt(sig), sigma: sig };
  }
  function report(b     , wd     , V        , x          )      {
    const F = pose(b, wd, V, x[3], x[0], x[1], x[2]), E = engineSums(b), al = x[0];
    const Ax = F.fx - E.T, Az = F.fz;
    const D = -(Ax * DM.cos(al) + Az * DM.sin(al)), L = Ax * DM.sin(al) - Az * DM.cos(al);
    const ok = x[2] <= 1 + 1e-9;
    return { ok, V, m: b.m, alpha: al, de: x[1], throttle: x[2], gamma: x[3], roc: V * DM.sin(x[3]), L, D, LD: L / D, T: E.T, P: E.P, ff: E.ff,
      eta: E.P > 0 ? E.T * V * DM.cos(al) / E.P : NaN, sfc: E.P > 0 ? E.ff / E.P : NaN, sr: E.ff > 0 ? V / E.ff : NaN };
  }
  /* The climb at full throttle at V: the angle of attack, the elevator and the path's angle that balance it. */
  function climbAt(mark        , o0     )      {
    const o = ask(o0), m = massOf(mark, o), V = q4(o.V), flap = flapOf(mark, o.flap || 0), gear = o.gear || 0, t = o.throttle == null ? 1 : o.throttle;
    return cached(keyOf(['C', mark, m, V, flap, gear, t], o), () => {
      const b = bodyAt(mark, m, flap, gear), wd = worldOf(o);
      const x = solve(b, wd, V, [0.05, 0, t, 0.05], [0, 1, 3]);
      if (!x) return { ok: false, V, m };
      return report(b, wd, V, x);
    });
  }
  /* a golden-section search for the largest of f over [a, b] (f smooth and with one peak there) */
  function peak(f                       , a        , b        , tol        )         {
    const g = (Math.sqrt(5) - 1) / 2;
    let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
    while (b - a > tol) {
      if (fc > fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); }
      else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); }
    }
    return (a + b) / 2;
  }
  /* The best climb at full throttle: the speed of the most rate of climb, and that rate. */
  function climb(mark        , o     )      {
    const f = (V        ) => { const r = climbAt(mark, Object.assign({}, o, { V })); return r.ok ? r.roc : -1e9; };
    const V = peak(f, 45, 140, 0.5);
    return climbAt(mark, Object.assign({}, o, { V }));
  }
  /* The cruise at a level: the long-range cruise, the faster speed that gives 99 % of the best specific range (m a kg of
     fuel; as the transports' manuals have it: a little range for a good deal of time), with its level figures; `best`
     the speed of the best specific range and `bestLevel` its figures; `max` the most speed the engines hold level there
     and `maxLevel` its figures. */
  function cruise(mark        , o     )      {
    const sr = (V        ) => { const r = level(mark, Object.assign({}, o, { V })); return r.ok ? r.sr : -1; };
    const top = maxLevel(mark, o);
    const hiV = top.ok ? top.V : 200;
    const Vb = peak(sr, 70, hiV, 0.25), best = level(mark, Object.assign({}, o, { V: Vb }));
    let a = Vb, c = hiV;
    for (let i = 0; i < 40; i++) { const mid = (a + c) / 2; if (sr(mid) >= 0.99 * best.sr) a = mid; else c = mid; }
    const lrc = level(mark, Object.assign({}, o, { V: a }));
    return Object.assign({}, lrc, { best: best.V, bestLevel: best, max: top.V, maxLevel: top });
  }
  /* the fastest level flight at full throttle (by halving on the speed the throttle reaches one at) */
  function maxLevel(mark        , o     )      {
    let a = 80, c = 220;
    for (let i = 0; i < 30; i++) { const mid = (a + c) / 2, r = level(mark, Object.assign({}, o, { V: mid })); if (r.ok && r.throttle <= 1) a = mid; else c = mid; }
    return level(mark, Object.assign({}, o, { V: a }));
  }
  /* Breguet's sums for a cruise from m0 to m1 kg: the model's figures at the mean mass at the long-range cruise (or V).
     k = eta (L/D) / (sfc g) is the range a unit of ln(m0 / m1) buys in still air (m); `model` is the same thing straight
     from the model, V m / ff (its specific range times its mass), which differs from Breguet's only by the propellers'
     lift and the trim: the planner may use either. */
  function breguet(mark        , o     )      {
    const mm = (o.m0 + o.m1) / 2, q = Object.assign({}, o, { mass: mm });
    const r = o.V != null ? level(mark, q) : cruise(mark, q);
    const k = r.eta * r.LD / (r.sfc * G0);
    return { V: r.V, h: o.h || 0, eta: r.eta, LD: r.LD, sfc: r.sfc, sfcKgKWh: r.sfc * 3.6e6, ff: r.ff, k, model: r.V * r.m / r.ff,
      R: k * DM.ln(o.m0 / o.m1), hours: (r.V * r.m / r.ff) * DM.ln(o.m0 / o.m1) / r.V / 3600 };
  }

  /* The take-off. The ground roll summed from the model's own forces: at each speed the body sits on its wheels at its
     ground attitude (level, EST), its flaps set and its throttle full, in the field's air, the ground under it for its
     wing's ground effect; what the air and the engines give along the runway, less the wheels' rolling friction on what
     the wing has not yet lifted, accelerates it. At Vr = 1.1 Vs (its stall at that flap, from its own lift curve) the
     pilot rotates at 3 degrees a second toward the attitude where its wing gives C_Lmax / 1.21 (no more than its
     tail's clearance, 8 degrees, EST), pivoting on its main wheels with the elevator holding each attitude (the
     tail's download that takes is lift the wing must make up), and it leaves the ground when its lift takes its weight
     with the elevator trimmed. Then the air distance to
     15 m (50 ft) by its climb at full throttle at 1.2 Vs (the speed from lift-off to there taken by its energy, EST).
     Speeds true; a headwind `wind` (m/s) takes its share off the ground speed, and the roll starts with the aircraft at
     rest on the runway, so already at the headwind's airspeed. */
  function takeoff(mark        , o0     )      {
    const o = ask(o0), m = massOf(mark, o), share = o.flap == null ? 0.5 : o.flap, fl = flapOf(mark, share), wind = q4(o.wind || 0);
    return cached(keyOf(['T', mark, m, share, wind], o), () => {
      const b = bodyAt(mark, m, fl, 1), af = b.af;
      let hcg = 0, mur = 0.02, xm = 0;
      for (const P of af.parts) for (const e of P.fx) if (e.def.name === 'wheel' && P.at[1] !== 0) { hcg = P.at[2] + e.fig.L - af.cg[2]; mur = e.fig.mur; xm = P.at[0] - af.cg[0]; }
      /* (the body high enough that no wheel touches at any attitude it rotates to, the ground there for its wing) */
      b.d = -(hcg + 0.3); b.n = 0; b.e = 0;
      const wd = worldOf(o, 0), g = AIR.gEff(wd.datum, 0), mg = b.m * g;
      const at = (V        , th        , t        , de         ) => {
        W.quat(0, th, 0, b); b.vn = V; b.ve = 0; b.vd = 0; b.p = 0; b.q = 0; b.r = 0;
        b.ctl[CH.elevator] = de || 0; b.ctl[CH.throttle] = t;
        const F = W.wrench(b, wd);
        /* (the body's x along the runway and z down, turned by the attitude; its pitching moment about the centre) */
        return { X: DM.cos(th) * F.fx + DM.sin(th) * F.fz, Z: -DM.sin(th) * F.fx + DM.cos(th) * F.fz, M: F.my };
      };
      /* (rotating, it pivots on its main wheels: the elevator holds the attitude against the moment of the ground's push
         and the tyres' drag there, x the wheels' place behind the centre and z their depth under it; the tail's download
         that takes takes lift from the wing, which is why it needs more speed to leave the ground than its wing alone
         says. The elevator that balances, within its travel; at its stop it can hold no more nose up) */
      const ctl = af.ctl ? af.ctl.e.fig : null, eLo = ctl ? ctl.eLo : -15 * DEG, eHi = ctl ? ctl.eHi : 25 * DEG;
      const pivot = (V        , th        ) => {
        const tot = (de        ) => { const R = at(V, th, 1, de), N = Math.max(0, mg + R.Z); return { R, N, M: R.M + N * (xm - mur * hcg) }; };
        let lo = eLo, hi = eHi, A = tot(hi);
        if (A.M < 0) return { R: A.R, N: A.N, held: false };
        A = tot(lo);
        if (A.M > 0) return { R: A.R, N: A.N, held: true };
        for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2; if (tot(mid).M > 0) hi = mid; else lo = mid; }
        A = tot((lo + hi) / 2);
        return { R: A.R, N: A.N, held: true };
      };
      /* its stall at this flap, from its own lift at 50 m/s with the engines idle (their slipstream is not on the wing:
         open), and the attitude for C_Lmax / 1.21 */
      let Lmax = 0, aS = 0;
      for (let a = 0; a <= 24 * DEG + 1e-9; a += 0.25 * DEG) { const L = -at(50, a, 0).Z; if (L > Lmax) { Lmax = L; aS = a; } }
      const Vs = 50 * Math.sqrt(mg / Lmax), Vr = 1.1 * Vs;
      let aL = aS;
      for (let a = 0; a <= aS; a += 0.1 * DEG) if (-at(50, a, 0).Z >= Lmax / 1.21) { aL = a; break; }
      const thLof = Math.min(aL, 8 * DEG);
      /* the roll: speed steps of 0.5 m/s (the midpoint's force for each), then the rotation by time steps of 0.1 s */
      let V = Math.max(0, wind), s = 0, t = 0, th = 0, lof = false;
      const acc = (Va        , tha        ) => { const R = at(Va, tha, 1), N = Math.max(0, mg + R.Z); return { a: (R.X - mur * N) / b.m, N }; };
      while (V < Vr) {
        const dV = Math.min(0.5, Vr - V), A = acc(V + dV / 2, 0);
        if (!(A.a > 1e-3)) return { ok: false, why: 'it cannot reach its rotation speed', Vs, Vr, m };
        const dt = dV / A.a; t += dt; s += (V + dV / 2 - wind) * dt; V += dV;
        if (s > 20000) return { ok: false, why: 'no runway is that long', Vs, Vr, m };
      }
      for (let k = 0; k < 900 && !lof; k++) {
        const h = 0.1, want = Math.min(thLof, th + 3 * DEG * h);
        let P = pivot(V, want);
        if (P.held) th = want; else P = pivot(V, th);
        if (P.N <= 0) { lof = true; break; }
        const a = (P.R.X - mur * P.N) / b.m;
        s += (V - wind) * h; t += h; V += a * h;
        if (a <= 0 && th >= thLof) break;
      }
      if (!lof) return { ok: false, why: 'it does not leave the ground', Vs, Vr, m, run: s };
      const V2 = 1.2 * Vs, c2 = climbAt(mark, Object.assign({}, o, { mass: m, V: V2, flap: share, gear: 1 }));
      const gam = c2.ok ? c2.gamma : 0;
      const air = gam > 0 ? (15 + Math.max(0, V2 * V2 - V * V) / (2 * g)) / DM.tan(gam) * (V2 - wind) / V2 : Infinity;
      return { ok: true, m, run: s, air, dist: s + air, Vs, Vr, Vlof: V, V2, climbGrad: gam, t, theta: th, xMain: xm };
    });
  }

  /* the pods' states by name, read and set: L.hdu(b, 'podL') -> { out, ask, given, floor, fx, fy, fz, flow, trail } and
     L.hdu(b, 'podL', { trail: 1, floor: 9000 }) */
  function hdu(b     , id        , set                         )      {
    for (const P of b.af.parts) if (P.id === id) for (const e of P.fx) if (e.def.name === 'hdu') {
      if (set) for (const k in set) if (k in HDU) b.s[e.off + (HDU       )[k]] = set[k];
      const o      = {};
      for (const k in HDU) o[k] = b.s[e.off + (HDU       )[k]];
      return o;
    }
    return null;
  }

  root.CinderWingsLift = { MARKS: { transport: 'stork', tanker: 'stork-k2', aew: 'stork-aew3' }, HDU, figures, rotorFigures, body, load, loadAt, split, fuelOf, draw, remass, elecOf,
    level, stall, refuel, climbAt, climb, cruise, maxLevel, breguet, takeoff, hdu, forget: () => { CACHE.clear(); BODIES.clear(); },
    /* (Brought down 7.363) a turboprop's wounds, and its crew's two hands on it */
    turbineOf, shutDown, fireOut, lightEngine };
  if (typeof module !== 'undefined') module.exports = root.CinderWingsLift;
})(typeof globalThis !== 'undefined' ? globalThis : this);
