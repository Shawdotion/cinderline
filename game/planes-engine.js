/* GENERATED from src/planes-engine.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-engine.ts (Operation, 7.151, piece 4): the 172's engine and systems as its pilot works them. Between his hands
   and the flying body (planes.ts commandsOf) it turns the levers, knobs, switches and key into what the engine law burns
   and the gear's legs do, by the machines that stand between them on the real aeroplane.

     THE INTAKE     the throttle lever turns the carburettor's butterfly plate; the air through it (a compressible orifice,
                    the venturi in series) must equal what the engine's cylinders draw at its speed (its displacement,
                    half a turn's worth of manifold air a turn). The manifold's pressure is the one where the two flows
                    meet, found each step. So the manifold gauge and the engine law read one manifold: at idle the plate
                    is nearly shut and the cylinders pull the manifold down; stopped, nothing draws it and it stands at the
                    air's pressure. Drawing the charge in past a part-shut plate costs the engine the pumping work, (p_air
                    - p_manifold) times the displacement each two turns. The idle stop screw is set as a mechanic sets it,
                    for the handbook's 650 rpm or so on the ground.
     THE MIXTURE    the carburettor meters fuel to the air by its venturi's suction: the fuel's flow goes as the root of its
                    density, the air's as the root of the air's, so a fixed jet gives a richer mixture as the air thins.
                    Full rich is set rich of best power for cooling (EST: 1.25 times the chemically right ratio at sea
                    level); the red knob narrows the jet; pulled out to IDLE CUT-OFF no fuel flows and the engine stops.
                    The power the charge gives by how rich it burns: best a sixth rich of the right ratio, less either side,
                    none past the lean and rich limits (EST, the shape of every spark engine's curve). The exhaust is
                    hottest at the right ratio, cooler rich and lean of it. The fuel burnt is the mixture's share of the
                    air the engine draws, taken from the carburettor's float bowl, which the selected tanks refill.
     THE FUEL       the selector (BOTH, LEFT, RIGHT, OFF) feeds the bowl from the tanks by gravity and the engine's pump:
                    BOTH draws them alike. OFF, or tanks run down to their unusable 2 gallons: the bowl empties in some
                    tens of seconds and the engine stops.
     THE IGNITION   the key: OFF, R, L, BOTH, START. One magneto fires one plug a cylinder, the burn slower, a few per cent
                    of the power lost (the run-up's mag drop); none, no burning. START turns the starter (a motor on the
                    ring gear from the battery: its torque falls with its speed, nothing past its free speed, the battery
                    giving some 150 to 250 A meanwhile) with the left magneto alone; let go, the key springs back to BOTH.
                    The engine fires only while it is turning (above some 60 rpm, the impulse coupling's spark), so it no
                    longer turns itself over from rest.
     CARB HEAT      hot air from the shroud round the exhaust, less dense, through a narrower duct: 50 K over the outside
                    air (the 90 F the certification rule asks of a venturi carburettor's heater at 75 per cent power,
                    taken at every power: the shroud's air runs slower through it at less, as its exhaust cools). Ice:
                    the fuel evaporating cools the charge, and the walls it passes in the venturi and at the throttle
                    plate's gap sit a little colder still in the fast air; on a wall below freezing the water the air
                    carries over saturation freezes, and shrinks the opening; carb heat melts it. The battle's standard day is dry air: only a battle with
                    the sky's own water (an atlas place) can ice.
     THE GEAR       the electric power pack's pump holds the hydraulics at 1,000 to 1,500 psi (its pressure switch), and
                    moves the legs to the lever's place (the legs' channel's own rate); without pressure they stay where
                    they are; on the ground the nose strut's squat switch keeps the pump from raising them; the hand pump
                    between the seats lowers them. The lights: green down and locked, amber up. The horn: the throttle back
                    past its switch (the place that gives some 12 inHg low down) or the flaps past 20 deg, with the gear
                    not down and locked.
     THE STALL VANE  a tab in the left wing's leading edge, lifted when the air there comes at it from below: rigged to trip
                    at the local angle that sounds it 7 kt above the clean stall at gross weight (9.4 deg), its tone
                    continuous; with flap, or lighter, where it sounds is the wing's own answer.
     ELECTRICS      the switches' loads on the bus (the avionics, beacon, navigation, landing and taxi lights, strobes,
                    pitot heat), the starter's draw, the gear's pump and the flap motor; with the battery too low they
                    cannot run.

   Battle code: it runs in the aeroplane's own step (planes.ts calls PM.engine), reads its hands, body and the battle's
   air, and draws no dice. EST figures are the parts', never fitted to a reading. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation;
  const W = root.CinderWings, AIR = root.CinderAir, PL = root.CinderPlanes;
  if (!W || !AIR || !PL) return;
  const PI = Math.PI, DEG = PI / 180, PSI = 6894.757, INHG = 3386.389, R_AIR = 287.053, GAM = 1.4;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  const EM = Sim.planeEngine || (Sim.planeEngine = {});
  if (EM.on === undefined) EM.on = true;
  EM.marks = Object.assign({
    c172rg: {
      /* the O-360-F1A6: 361 cu in; its volumetric efficiency (EST); the MA-4SPA carburettor's throttle bore and venturi
         (EST 2.2 and 1.75 in), their discharge coefficients, the plate's angle shut and at the idle stop (deg from square
         across the bore: the stop screw set as a mechanic sets it, for some 650 rpm standing), the alternate air's duct (a
         share of the venturi's opening) */
      Vd: 361 * 1.6387e-5, etaV: 0.82, bore: 2.2 * 0.0254, venturi: 1.75 * 0.0254, cdT: 0.85, cdV: 0.95, shut: 6, idle: 11.4, alt: 0.75,
      /* mixture: full rich's share of the right ratio at sea level, the right ratio (gasoline), the lean knob's least jet,
         the cut-off; best power's share; the lean and rich limits */
      rich: 1.25, stoich: 0.0667, leanJet: 0.45, cutoff: 0.03, best: 1.15, phiLean: 0.62, phiRich: 1.75,
      /* the exhaust: its rise over the intake air at the right ratio, its share at no load */
      egtPeak: 800, egtIdle: 0.78,
      /* the bowl (kg), how fast the tanks refill it (kg/s), the unusable fuel a tank keeps (kg) */
      bowl: 0.25, feed: 0.05, unusable: 2 * 2.72,
      /* ignition: one magneto's loss of power, a part of it more in a thin charge (one plug a cylinder: the flame has
         twice as far to go, and burns slower the thinner the charge); the starter's torque at the crankshaft standing, its free speed, its
         draw at standstill and free; the speed the engine fires above */
      single: 0.035, singleThin: 0.09, Tstart: 200, wFree: 300 * PI / 30, Istall: 260, Ifree: 60, wFire: 60 * PI / 30,
      /* carb heat: the shroud's air over the outside air; carburettor ice: the fuel's share evaporated by the plate (EST:
         12 K off a rich charge; all of it would take 29, and the FAA's handbook gives a fall of as much as 60 F), its
         latent heat, a wall's recovery in fast air (Pr^1/3, a turbulent layer's), the ice that shuts the plate, the share
         of the excess water caught */
      heat: 50, evap: 0.4, hfg: 350e3, rec: 0.89, iceFull: 0.05, catch: 0.5, melt: 0.004,
      /* the gear: the pump's pressures (psi), how fast it raises them (psi/s), the least the legs move on, its draw (A); the
         horn's throttle switch (the lever's share), the flaps' (deg); the hand pump's stroke (share of the travel) */
      pLo: 1000, pHi: 1500, pRate: 700, pMove: 800, pumpA: 35, hornThr: 0.12, hornFlap: 20 * DEG, stroke: 0.012,
      /* the stall vane: its station's incidence and the local angle it trips at: rigged, as Cessna rigs it, to sound 7 kt
         above the clean stall at gross weight (the handbook's 5 to 10): 9.4 deg at its station by the wing's own lift curve */
      vaneInc: 1.5 * DEG, vaneTrip: 9.4 * DEG,
      /* the switches' loads (A at 28 V, EST) */
      loads: { avionics: 6, beacon: 2.5, nav: 3, land: 7.5, taxi: 7.5, strobe: 3, pitotHeat: 8 },
      /* (Failures 7.184) the cylinders' plugs, as the 172RG handbook wires them: the right magneto fires the right cylinders'
         lower plugs and the left's upper, the left magneto the left's lower and the right's upper (cylinders 1 and 3 on the
         right, 2 and 4 on the left, as Lycoming numbers them): each cylinder's [top, bottom] magneto, 1 the right, 2 the left */
      plugs: [[2, 1], [1, 2], [2, 1], [1, 2]],
      /* (Failures) the fuel's way: the tanks' head over the carburettor and what the engine's pump draws against (Pa: EST
         0.8 m of fuel, some 6 inHg), a tank's volume (m3: 33 US gal), the fuel's density and water's (kg/m3), the water that
         covers the main jet's pickup at the bowl's bottom (kg, EST: 5 cc, 2 mm over a 25 cm2 floor) */
      head: 720 * 9.81 * 0.8, lift: 20e3, tankV: 33 * 3.785e-3, rhoF: 720, rhoW: 1000, cover: 0.005,
    },
  }, EM.marks || {});
  const figOf = (rec     ) => EM.marks[rec.mark] || EM.marks.c172rg;

  /* the flow (kg/s) through an opening of effective area A from p0, T0 down to p (compressible, choked below 0.528) */
  function orifice(A        , p0        , T0        , p        )         {
    const r = Math.max(p / p0, 0.5283), k = Math.sqrt(2 * GAM / ((GAM - 1) * R_AIR * T0));
    return A * p0 * k * Math.sqrt(Math.max(0, Math.pow(r, 2 / GAM) - Math.pow(r, (GAM + 1) / GAM)));
  }
  /* the butterfly's open area at its angle (deg from square across), less the plate's own shadow at its shut angle */
  const plateArea = (D        , phi        , shut        ) => PI * D * D / 4 * clamp(1 - Math.cos(phi * DEG) / Math.cos(shut * DEG), 0, 1);
  /* the indicated power's share by the mixture (phi: its share of the right ratio) */
  function mixPower(f     , phi        )         {
    if (phi < f.phiLean || phi > f.phiRich) return 0;
    const k = 1 - 2.2 * (phi - f.best) * (phi - f.best);
    /* (fading to nothing at the limits: misfire lean, flooding rich) */
    const edge = Math.min(1, (phi - f.phiLean) / 0.08, (f.phiRich - phi) / 0.15);
    return Math.max(0, k) * clamp(edge, 0, 1);
  }
  /* (piece 5) THE RATING. The engine law's P1 is the engine's rating, which its maker takes on the bench: sea level standard,
     its rated speed, wide open and full rich, through its own carburettor. The charge the front end finds there (the
     manifold under the air by the plate's and the venturi's loss, the mixture rich of best power for cooling) is the law's
     full throttle, so the throttle channel is the charge now over that one, and the engine gives its rating where its
     rating was taken. Before, the law's full throttle was a manifold at the air's own pressure burning at best power, a
     charge the carburettor never lets in: the 172 made 164 hp wide open at sea level, and its cruise settings 4 to 6
     points of power under the handbook's percentages. (The channel stops at 1, so leaning to best power wide open, or a
     manifold higher than the rating's at a lower speed, gives no more than the rating: a percent or two, open.) */
  const RATE = new WeakMap             ();
  function rateOf(f     , pk     )         {
    let r = RATE.get(f);
    if (r === undefined) {
      const pin = 101325, Ti = 288.15, N = pk.rpm / 60;
      const Ap = f.cdT * plateArea(f.bore, 90, f.shut), Av = f.cdV * PI * f.venturi * f.venturi / 4;
      const Aeff = 1 / Math.sqrt(1 / (Ap * Ap + 1e-14) + 1 / (Av * Av)), draw = (p        ) => f.etaV * p / (R_AIR * Ti) * f.Vd * N / 2;
      let lo = 200, hi = pin;
      for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (orifice(Aeff, pin, Ti, mid) > draw(mid)) lo = mid; else hi = mid; }
      const pm = (lo + hi) / 2, phi = f.rich * Math.sqrt(1.225 / (pin / (R_AIR * Ti)));
      const pumping = (pin - pm) * f.Vd * N / 2 / (pk.P1 * (1 + pk.f));
      r = (pm / pin) * mixPower(f, phi) - pumping * pk.pc / pin;
      RATE.set(f, r);
    }
    return r;
  }
  /* the exhaust's share of its peak rise by the mixture */
  const egtShare = (phi        ) => (phi <= 0 ? 0 : phi >= 1 ? Math.max(0.3, 1 - 0.55 * (phi - 1)) : Math.max(0.3, 1 - 0.9 * (1 - phi)));
  /* saturation vapour pressure over ice (Pa) at T (K): Murphy and Koop's simple form */
  const esIce = (T        ) => Math.exp(9.550426 - 5723.265 / T + 3.53068 * Math.log(T) - 0.00728332 * T);

  function slotsOf(b     )      {
    const o      = { prop: -1, piston: null, tanks: [], gov: null };
    for (const P of b.af.parts) for (const e of P.fx) {
      if (e.def.name === 'propeller' && o.prop < 0) { o.prop = e.off; o.gov = { rpm: e.fig.rpm, lo: e.fig.rpmLo, ch: e.fig.govCh }; }
      if (e.def.name === 'piston' && !o.piston) o.piston = { P1: e.fig.P1, f: e.fig.f, rpm: e.fig.rpm, ram: e.fig.ram, pc: AIR.at(e.fig.h1 || 0, 0).p };
      if (e.def.name === 'tank') o.tanks.push({ off: e.off, side: P.at[1] < 0 ? -1 : 1 });
    }
    return o;
  }
  /* the engine's state on a parked aeroplane: cold, still, the bowl full, the gear's hydraulics up to pressure */
  function make(rec     )      {
    const f = figOf(rec);
    rec.eng = { slots: slotsOf(rec.b), pm: 101325, phi: 0, mdot: 0, fuelFlow: 0, bowl: f.bowl, ice: 0, Tv: 288, egtT: 0,
      starter: false, Istart: 0, firing: false, pH: f.pLo + 100, pump: false, gearLight: 0, horn: false, stall: false, loadA: 0, lastKey: 3,
      /* (Failures) each cylinder's burn (its share of a full one), how unevenly they burn, the water in the bowl (kg) and its
         share of what the jet draws, the air's pressure over the fuel in the tanks (Pa; their vent's own, the air's) */
      cyl: new Float64Array(4).fill(1), rough: 0, bw: 0, water: 0, ull: 0 };
    return rec.eng;
  }
  /* (Failures) what the failures list (planes-failures.ts) has set on a record: nothing, as a rule */
  const NOFAIL      = {};

  /* One step: the hands to what the body's channels get (c, wings-fly.ts's commands) and the starter's torque. */
  const AS      = {};
  function engine(sim     , rec     , c     , dt        )       {
    /* (The race 7.152) only the types whose systems are written here; another keeps its own law's throttle and magnetos */
    if (!EM.marks[rec.mark]) { if (!rec.hands.mags) c.throttle = 0; return; }
    const f = figOf(rec), b = rec.b, h = rec.hands, E = rec.eng || make(rec), S = E.slots, pk = S.piston;
    if (!pk || S.prop < 0) return;
    /* (The race 7.152) a propeller not yet settled (wings' mark, -1, for one it settles at its balance on its first step)
       is turning at the speed its governor is set to: a body started in the air with its engine running, the race's
       flying start, settles with the engine's power on the shaft. Read as standing, the engine would not fire, and the
       settle would find the balance with no power: windmilling, or held still by the engine's own friction, as the air
       happened to fall (both 172s stopped dead in a page's race, its air 0.9 m/s slower past them) */
    const s0 = b.s[S.prop], gv = S.gov, w = s0 < 0 && gv ? (gv.rpm > 0 ? (gv.ch >= 0 ? gv.lo + (gv.rpm - gv.lo) * clamp(b.ctl[gv.ch], 0, 1) : gv.rpm) : pk.rpm) * PI / 30 : Math.max(0, s0);
    const N = w / (2 * PI), air = AIR.airOf(sim, -b.d, AS);
    const ins = rec.ins, battV = ins ? ins.volts : 24, master = !!h.master;
    /* the key: a mags field (7.148's hands) is BOTH or OFF */
    const key = h.key != null ? h.key : h.mags ? 3 : 0;
    /* -- the intake: the rammed air at the inlet, warmed by the carb heat's share -- */
    const u = Math.max(0, b.tas * Math.cos(b.alpha)), x = 1 + 0.2 * u * u / (air.a * air.a);
    const pin = air.p * (1 + (pk.ram == null ? 1 : pk.ram) * (x * x * x * Math.sqrt(x) - 1)), heat = clamp(h.carb || 0, 0, 1);
    const Ti = air.T * x + f.heat * heat;
    /* the plate's angle from the lever between the idle stop and wide open, its opening shrunk by any ice, the venturi in
       series (the carb heat's air through its own narrower duct) */
    const phiT = f.idle + (90 - f.idle) * clamp(h.throttle, 0, 1);
    const Ap = f.cdT * plateArea(f.bore, phiT, f.shut) * (1 - clamp(E.ice / f.iceFull, 0, 0.95));
    const Av = f.cdV * PI * f.venturi * f.venturi / 4 * (1 - (1 - f.alt) * heat);
    const Aeff = 1 / Math.sqrt(1 / (Ap * Ap + 1e-14) + 1 / (Av * Av));
    /* the manifold where the plate's flow meets the cylinders' draw (half a displacement of manifold air a turn) */
    const draw = (pm        ) => f.etaV * pm / (R_AIR * Ti) * f.Vd * N / 2;
    let lo = 200, hi = pin;
    if (N < 0.05) lo = hi = pin;
    else for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (orifice(Aeff, pin, Ti, mid) > draw(mid)) lo = mid; else hi = mid; }
    const pm = (lo + hi) / 2, mdot = draw(pm);
    E.pm = pm; E.mdot = mdot;
    /* -- the fuel: the mixture by the jet and the air's density, the bowl refilled by the selected tanks -- */
    const F = rec.fail || NOFAIL, FF = F.fuel, FW = F.water;
    const rho = pin / (R_AIR * Ti), mix = clamp(h.mix == null ? 1 : h.mix, 0, 1);
    const jet = mix < f.cutoff ? 0 : f.leanJet + (1 - f.leanJet) * mix;
    const jetWant = f.rich * jet * Math.sqrt(1.225 / rho) * f.stoich * mdot;
    /* (Failures) THE FUEL'S WAY. Each selected tank feeds the bowl by its head over the carburettor and the engine pump's
       draw, against any vacuum over its fuel: the tanks breathe through one vent (their tops joined, the left vented
       overboard by its strut, the handbook's), and with it blocked the air over the fuel is a sealed volume that the
       outflow expands, its pressure falling as Boyle has it until the head and the pump can draw no more (so a blocked vent
       starves the engine some minutes on, sooner with little air over the fuel). A part-blocked inlet screen lets through
       its share of the flow. Water, heavier than the fuel, lies in a tank's sump and goes first, and settles at the bowl's
       bottom, where the main jet draws: covering its pickup it goes through the jet in the fuel's place, and the engine
       starves until it has passed. */
    const sel = h.fuel == null ? 3 : h.fuel, feeds = S.tanks.filter((T     ) => (sel === 3 || (sel === 1 && T.side < 0) || (sel === 2 && T.side > 0)) && b.s[T.off] > f.unusable);
    const vent = FF && FF.how === 'vent', screen = FF && FF.how === 'screen' ? clamp(FF.share == null ? 0.2 : +FF.share, 0, 1) : 1;
    if (!(E.ull > 0) || !vent) E.ull = air.p;
    const drive = f.head + f.lift - (air.p - E.ull), cap = feeds.length ? f.feed * screen * Math.sqrt(clamp(drive / (f.head + f.lift), 0, 1)) : 0;
    const vol = E.bowl + E.bw * f.rhoF / f.rhoW, room = Math.max(0, f.bowl - vol);
    const give = Math.min(room / Math.max(dt, 1e-6) + jetWant, cap);
    /* what comes in: a tank's water first while it has any (FW.tank, kg in each), then its fuel */
    let inW = 0;
    if (FW && FW.tank) for (const T of feeds) { const i = T.side < 0 ? 0 : 1, wv = FW.tank[i], g1 = give / feeds.length; if (wv > 0) { const tw = Math.min(wv, g1 * dt) / Math.max(dt, 1e-6); FW.tank[i] = Math.max(0, wv - tw * dt); inW += tw; } }
    const inF = give - inW;
    /* the jet: water while it covers the pickup (by its share of it; through the same jet water goes faster by mass, as the
       root of its density), the fuel the rest of what it draws, as much as the bowl has */
    const ws = clamp(E.bw / f.cover, 0, 1), outW = Math.min(E.bw / Math.max(dt, 1e-6), ws * jetWant * Math.sqrt(f.rhoW / f.rhoF));
    const fuelFlow = Math.min((1 - ws) * jetWant, E.bowl / Math.max(dt, 1e-6) + inF);
    E.bowl = clamp(E.bowl + (inF - fuelFlow) * dt, 0, f.bowl); E.bw = Math.max(0, E.bw + (inW - outW) * dt);
    for (const T of feeds) b.s[T.off] = Math.max(0, b.s[T.off] - inF * dt / feeds.length);
    /* (the air over the fuel, its vent blocked: the volume the fuel left, Boyle's law, both tanks as one) */
    if (vent && inF > 0) {
      let Vf = 0; for (const T of S.tanks) Vf += b.s[T.off] / f.rhoF;
      const Va = Math.max(1e-4, S.tanks.length * f.tankV - Vf);
      E.ull = E.ull * Va / (Va + inF * dt / f.rhoF);
    }
    const phi = mdot > 0 ? fuelFlow / (f.stoich * mdot) : 0;
    E.phi = phi; E.fuelFlow = fuelFlow; E.water = ws;
    /* -- the ignition and the starter -- */
    /* (Failures) the battery's own voltage turns the starter (its draw through the battery's resistance is the starter's
       law already: 260 A standing) */
    const bv = ins ? ins.ocv : 24, cranking = key === 4 && master && battV > 0 && bv > 16;
    const single = 1 - f.single - f.singleThin * clamp(1 - pm / pin, 0, 1);
    /* (Failures) THE PLUGS. Each cylinder has two, one from each magneto (plugs: its top's and its bottom's); a magneto sparks
       where the key lets it (R, L, BOTH; START the left alone), or always if its P-lead to the switch is broken (it cannot be
       grounded: the engine runs with the key off), or never if it is dead; a fouled plug never. A cylinder burns full with
       two plugs, as one magneto's do with one (the flame's longer way), not at all with none; the engine's spark is their
       mean, and its roughness how unevenly they burn */
    const FM = F.mag, FG = F.plug;
    const live = (m        ) => FM && FM.side === (m === 1 ? 'R' : 'L') ? FM.how === 'ungrounded' : m === 1 ? key === 1 || key === 3 : key === 2 || key === 3 || key === 4;
    const R1 = live(1), L1 = live(2);
    let sum = 0, sq = 0;
    for (let i = 0; i < 4; i++) {
      const pl = f.plugs[i];
      let n = 0;
      for (let j = 0; j < 2; j++) if ((pl[j] === 1 ? R1 : L1) && !(FG && FG.cyl === i + 1 && (FG.pos === 'bottom' ? 1 : 0) === j)) n++;
      const s = n === 2 ? 1 : n === 1 ? single : 0;
      E.cyl[i] = s; sum += s; sq += s * s;
    }
    const spark = sum / 4;
    E.rough = spark > 0.02 ? Math.sqrt(Math.max(0, sq / 4 - spark * spark)) / spark : 0;
    const firing = spark > 0 && w > f.wFire && phi > 0;
    E.firing = firing;
    const Ts = cranking ? Math.max(0, f.Tstart * (1 - w / f.wFree)) * clamp((bv - 12) / 12, 0, 1) : 0;
    b.starterQ = Ts;
    E.starter = cranking; E.Istart = cranking ? f.Ifree + (f.Istall - f.Ifree) * Ts / f.Tstart : 0;
    /* -- the charge the engine law burns: the manifold's share of the intake, its density by the carb heat, its burning by
       the mixture and the spark, less the pumping work as a charge (it goes as the speed, as the law's power does) -- */
    const pumping = (air.p - pm) * f.Vd * (pk.rpm / 60) / 2 / (pk.P1 * (1 + pk.f));
    const dens = (air.T * x) / Ti;
    c.throttle = firing ? Math.max(0, ((pm / pin) * dens * mixPower(f, phi) * spark - pumping * pk.pc / pin) / rateOf(f, pk)) : 0;
    /* (the law takes the throttle as the charge's share of the rammed intake; the plate's stop is the idle now) */
    /* -- the exhaust at its probe -- */
    const load = clamp(pm / 101325, 0, 1.1);
    E.egtT = firing ? Ti + f.egtPeak * egtShare(phi) * (f.egtIdle + (1 - f.egtIdle) * load) : 0;
    /* -- carburettor ice: the charge cooled by the fuel evaporating in it, the walls it passes, the water over saturation --
       (Finals) Ice grows on the walls, the venturi's throat and the throttle plate and bore at its gap, and a wall in fast
       air does not sit at the stream's own temperature: the air brought to rest in the layer on it gives back most of
       what its speed took, T_wall = T + r (T0 - T), r = Pr^1/3 = 0.89 for a turbulent layer. Through the plate's gap the
       charge expands toward the manifold's pressure, T = T0 (p / p0)^0.286, no further than the choked jet's 0.528 of it
       (0.833 of T0), so at part throttle its stream runs some fifty degrees under the charge; its walls only a tenth of
       that, which is why the FAA calls throttle ice's own cooling small. (Carb ice 7.158 took the stream's temperature
       for the wall's: so full heat at descent power still iced, as the field's lessons found in 7.171.) The coldest wall
       is where the ice grows */
    const Vv = mdot / Math.max(1e-6, rho * PI * f.venturi * f.venturi / 4), Tmix = Ti - (fuelFlow > 0 && mdot > 0 ? fuelFlow / mdot * f.hfg * f.evap / 1005 : 0), Tvent = Tmix - (1 - f.rec) * Vv * Vv / 2010;
    const Tjet = Tmix * Math.pow(Math.max(0.528, Math.min(1, pm / pin)), 0.2857), Tgap = Tmix - (1 - f.rec) * (Tmix - Tjet), Tv = Math.min(Tvent, Tgap);
    E.Tv = Tv;
    const e = AIR.vapourOf ? AIR.vapourOf(sim, -b.d) : 0;
    if (e > 0 && Tv < 273.15) { const q = 0.622 * e / pin, qs = 0.622 * esIce(Tv) / pin; if (q > qs) E.ice += mdot * (q - qs) * f.catch * dt; }
    if (Tv > 273.15 && E.ice > 0) E.ice = Math.max(0, E.ice - f.melt * (Tv - 273.15) / 10 * dt);
    /* -- the electrics' loads (the instruments add the panel's own and charge the battery) -- */
    let L = 0;
    if (master) for (const k in f.loads) if (h[k]) L += f.loads[k];
    /* -- the gear: the pump to its pressures, the legs to the lever while there is pressure, the squat switch, the hand pump -- */
    const g = b.ctl[W.CH.gear], want = h.gear > 0.5 ? 1 : 0, moving = Math.abs(want - g) > 1e-4;
    const squat = !!(rec.p && rec.p.onGround), power = master && battV > 18;
    const need = E.pH < f.pLo || (moving && E.pH < f.pHi) || (E.pump && E.pH < f.pHi);
    E.pump = power && need && !(squat && want === 0);
    if (E.pump) E.pH = Math.min(f.pHi, E.pH + f.pRate * dt);
    if (E.pump) L += f.pumpA;
    let gearCmd = g;
    if (moving && E.pH > f.pMove && !(squat && want === 0)) { gearCmd = want; E.pH = Math.max(0, E.pH - f.pRate * 0.6 * dt); }
    /* (the hand pump: each stroke a share of the way down) */
    if (h.handPump && want === 1 && g < 1) gearCmd = Math.min(1, g + f.stroke * h.handPump);
    c.gear = gearCmd;
    E.gearLight = !power ? 0 : g > 0.999 ? 1 : g < 0.001 ? -1 : 0;
    E.horn = power && g < 0.999 && (clamp(h.throttle, 0, 1) < f.hornThr || b.ctl[W.CH.flap] > f.hornFlap);
    /* -- the stall vane -- */
    const CL = b.ringN > 0 ? b.ring[2 * ((b.ringI - 1 + W.RING) % W.RING) + 1] : 0, af = b.af;
    const aLocal = b.alpha + f.vaneInc - CL / (PI * (af.span * af.span / af.S) * 0.8);
    E.stall = power && b.tas > 5 && aLocal > f.vaneTrip;
    /* the flap motor and the gear's pump want power to run: without it they stay */
    if (!power) c.flap = b.ctl[W.CH.flap];
    E.loadA = L;
    /* (the propeller lever: the governor's speed on its own channel) */
    c.valve = clamp(h.prop == null ? 1 : h.prop, 0, 1);
    /* (piece 5) the cowl flap's lever, on the brake channel the 172 has no airbrake for: its drag, and the heads' air */
    c.brake = clamp(h.cowl == null ? 1 : h.cowl, 0, 1);
  }

  PL.model.engine = function (sim     , rec     , c     , dt        ) { if (EM.on) engine(sim, rec, c, dt); };
  root.CinderPlaneEngine = { model: EM, engine, make, orifice, plateArea, mixPower, egtShare, rateOf };
  if (typeof module !== 'undefined') module.exports = root.CinderPlaneEngine;
})(typeof globalThis !== 'undefined' ? globalThis : this);
