/* GENERATED from src/planes-checklist.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-checklist.ts (Checklists): the 172RG's normal checklists, its 1980 handbook's (D1174-13, section 4: before
   starting, starting, before take-off, take-off, climb, cruise, descent, before landing, landing, after landing,
   securing), kept by the battle for every 172, each item ticking itself from what the aeroplane is and does.

     WHAT TICKS   an item that is a state (a switch, a lever, a selector, a power) ticks while the state holds and
                  unticks if it is undone, read off the aeroplane's own hands and its own gauges as the pilot reads them
                  (planes-instruments.ts dial). An item that is a check ticks once it has been done, by what the
                  aeroplane showed while it was: the brakes tested (pressed while it stood, then set); the oil pressure
                  out of its red within thirty seconds of the start; the flight controls free and correct (the yoke to
                  both stops each way and the pedals both ways, on the ground before the take-off); the flight
                  instruments set (the directional gyro to the heading, the altimeter to the field's pressure); the
                  run-up at 1,800 rpm; each magneto alone at it, its drop against both no more than 150 rpm and the two
                  within 50 (the drops are kept and shown); the propeller cycled (its rpm down 100 and back); the carb
                  heat (the rpm falling with it on); the nose wheel lifted at the handbook's 55 KIAS; the gear's green
                  light; the mains first at the touchdown (the field's landing book, airstrip.ts). An item the aeroplane
                  cannot know (the seats and belts, the doors, the propeller area clear, the circuit breakers, the
                  control lock) is the pilot's own tick: rec.check.hand[id], set by the page.
     WHICH LIST   the one for what the aeroplane is doing, read off it, not off its pilot: before starting while its
                  engine is still and it has not flown; starting while cranking and for a minute after it fires; before
                  take-off on the ground with the engine running before it has flown; take-off from the run on the
                  pavement to 500 ft; climb, cruise and descent by its climb or sink; before landing in the field's
                  circuit (within 4 km and under 1,500 ft over it, slowed or configured); landing on final (lined up
                  with a runway within 3 km of its threshold, under 700 ft); after landing while it slows; securing
                  once it stands after a landing.

   Battle code: system 'planes.checklist' every quarter second after the instruments. No dice; nothing here moves the
   aeroplane. EST where a figure is not the handbook's. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation;
  const CK = S.planeChecklistModel || (S.planeChecklistModel = {});
  if (CK.on === undefined) CK.on = true;
  /* the handbook's figures (POH 4-3 to 4-9) and the few EST ones the reading needs */
  CK.fig = Object.assign({
    runup: [1700, 1900], magDrop: 150, magDiff: 50, cycle: 100, oilRed: 25, oilBy: 30, rotate: [50, 62], climbOut: [70, 80], enroute: [85, 95],
    gearBelow: 140, flapsTo10: 130, flapsTo30: 100, approachUp: [65, 75], approachDown: [60, 70], taxiIdle: 1050,
    /* (EST) the trim wheel's take-off mark: the elevator's rest the field's pilot sets for it (planes-pilot.ts lineup),
       give or take a degree */
    trimTO: [-2.5, -0.5],
    /* (EST) where a climb, a cruise and a descent part: 300 ft a minute either way */
    vsLevel: 300,
    /* (EST) how rough an engine runs before its list comes up: planes-engine.ts's own rough (its cylinders' spread) */
    rough: 0.15,
  }, CK.fig || {});
  const DEG = Math.PI / 180, FT = 0.3048, KT = 0.514444;
  const IM = () => root.CinderPlaneInstruments, WG = () => root.CinderWings;
  const flapDeg = (x     ) => (x.b.ctl[WG().CH.flap] || 0) / DEG;
  const firing = (x     ) => !!(x.E && x.E.firing && x.p.rpm > 400);
  const within = (v        , r          ) => v >= r[0] && v <= r[1];

  /* ---- the lists: each item [id, what, action, kind ('s' state, 'c' check, 'h' by hand), test] ---- */
  const LISTS        = [
    { id: 'beforeStart', title: 'BEFORE STARTING ENGINE', items: [
      ['pre', 'Preflight inspection', 'COMPLETE', 'h'],
      ['seats', 'Seats, belts, shoulder harnesses', 'ADJUST and LOCK', 'h'],
      ['fuel', 'Fuel selector valve', 'BOTH', 's', (x     ) => x.h.fuel === 3],
      ['elec', 'Avionics power, electrical equipment', 'OFF', 's', (x     ) => !x.h.avionics && !x.h.land && !x.h.taxi && !x.h.strobe && !x.h.pitotHeat],
      ['brakes', 'Brakes', 'TEST and SET', 'c', (x     ) => { if (x.p.onGround && (x.h.brake > 0.5 || x.h.brakeL > 0.5 || x.h.brakeR > 0.5)) x.m.brakeTest = true; return x.m.brakeTest && (x.h.park || x.h.brake > 0.5) ? 'held' : false; }],
      ['cowl', 'Cowl flaps', 'OPEN', 's', (x     ) => x.h.cowl === 1],
      ['gear', 'Landing gear lever', 'DOWN', 's', (x     ) => x.h.gear > 0.5],
      ['cb', 'Circuit breakers', 'CHECK IN', 'h'],
    ] },
    { id: 'start', title: 'STARTING ENGINE', items: [
      ['mix', 'Mixture', 'RICH', 's', (x     ) => x.h.mix > 0.95],
      ['prop', 'Propeller', 'HIGH RPM', 's', (x     ) => x.h.prop > 0.95],
      ['carb', 'Carburettor heat', 'COLD', 's', (x     ) => !x.h.carb],
      ['thr', 'Throttle', 'OPEN 1/4 INCH', 's', (x     ) => firing(x) || (x.h.throttle > 0.01 && x.h.throttle < 0.2)],
      ['clear', 'Propeller area', 'CLEAR', 'h'],
      ['master', 'Master switch', 'ON', 's', (x     ) => !!x.h.master],
      ['ign', 'Ignition switch', 'START', 'c', (x     ) => (x.m.firedAt != null ? 'fired' : false)],
      ['oil', 'Oil pressure', 'CHECK', 'c', (x     ) => { if (x.m.firedAt == null || !x.d) return false; if (x.d.oilPsi > CK.fig.oilRed && x.t - x.m.firedAt <= CK.fig.oilBy) return Math.round(x.d.oilPsi) + ' psi'; return false; }],
      ['lights', 'Flashing beacon, navigation lights', 'ON as required', 's', (x     ) => !!x.h.beacon],
      ['avn', 'Avionics power switch', 'ON', 's', (x     ) => !!x.h.avionics],
      ['radios', 'Radios', 'ON', 's', (x     ) => !!x.h.avionics && !!x.h.master],
    ] },
    { id: 'beforeTakeoff', title: 'BEFORE TAKEOFF', items: [
      ['park', 'Parking brake', 'SET', 's', (x     ) => !!x.h.park || x.m.runupDone],
      ['doors', 'Cabin doors', 'CLOSED and LOCKED', 'h'],
      ['ctl', 'Flight controls', 'FREE and CORRECT', 'c', (x     ) => { if (x.p.onGround) { const m = x.m.ctl || (x.m.ctl = {}); for (const [k, v] of [['up', x.h.pitch > 0.9], ['dn', x.h.pitch < -0.9], ['l', x.h.roll < -0.9], ['r', x.h.roll > 0.9], ['yl', x.h.yaw < -0.9], ['yr', x.h.yaw > 0.9]]         ) if (v) m[k] = true; } const m = x.m.ctl || {}; return m.up && m.dn && m.l && m.r && m.yl && m.yr ? 'stop to stop' : false; }],
      /* (the directional gyro set to the wet compass, as the pilot sets it (The compass 7.185: magnetic); where a battle's
         aeroplane has no compass reading, to its own heading) */
      ['inst', 'Flight instruments', 'SET', 'c', (x     ) => { if (!x.d || !x.rec.ins) return false; const cm = x.rec.ins.cmp, ref = cm && Number.isFinite(cm.read) ? cm.read : x.hdg; const dg = Math.abs(Math.atan2(Math.sin(x.d.hdg - ref), Math.cos(x.d.hdg - ref))) / DEG; const q = IM().qnhOf ? IM().qnhOf(x.sim, x.g, root.CinderAir.airOf(x.sim, x.p.z).p, x.p.z) : x.rec.ins.set; const alt = Math.abs(x.rec.ins.set - q) / 3386.389; return dg < 3 && alt < 0.03 ? 'DG ' + Math.round(dg) + ' deg, altimeter set' : false; }],
      ['fuel2', 'Fuel selector valve', 'BOTH', 's', (x     ) => x.h.fuel === 3],
      ['mix2', 'Mixture', 'RICH (below 3,000 ft)', 's', (x     ) => x.h.mix > 0.95],
      ['trim', 'Elevator trim', 'TAKEOFF', 's', (x     ) => within(x.h.trim / DEG, CK.fig.trimTO)],
      ['ru', 'Throttle', '1800 RPM', 'c', (x     ) => (x.m.runupAt != null ? 'held' : false)],
      ['mags', 'Magnetos', 'CHECK (150 RPM, 50 between)', 'c', (x     ) => { const q = x.m.drop || {}; if (q.R == null || q.L == null) return false; return (q.R <= CK.fig.magDrop && q.L <= CK.fig.magDrop && Math.abs(q.R - q.L) <= CK.fig.magDiff ? '' : 'OUT: ') + 'R -' + Math.round(q.R) + ', L -' + Math.round(q.L); }],
      ['cyc', 'Propeller', 'CYCLE', 'c', (x     ) => (x.m.cycled ? 'down ' + Math.round(x.m.cycled) + ' rpm' : false)],
      ['carbck', 'Carburettor heat', 'CHECK', 'c', (x     ) => (x.m.carbDrop ? 'down ' + Math.round(x.m.carbDrop) + ' rpm' : false)],
      ['eng', 'Engine instruments, ammeter', 'CHECK', 's', (x     ) => !!x.d && x.d.oilPsi > CK.fig.oilRed && x.d.oilF < 245 && x.d.chtF < 500 && !x.d.lowV],
      ['suct', 'Suction gauge', 'CHECK (4.5 to 5.4)', 's', (x     ) => !!x.d && x.d.suction >= 4.5 && x.d.suction <= 5.4],
      ['idle', 'Throttle', '1000 RPM or less', 's', (x     ) => !!x.d && x.d.rpm < CK.fig.taxiIdle],
      ['radio2', 'Radios', 'SET', 'h'],
      ['strobe', 'Strobe lights', 'AS DESIRED', 'h'],
      ['fric', 'Throttle friction lock', 'ADJUST', 'h'],
      ['rel', 'Parking brake', 'RELEASE', 's', (x     ) => !x.h.park],
    ] },
    { id: 'takeoff', title: 'TAKEOFF', items: [
      ['flaps', 'Wing flaps', '0 deg', 's', (x     ) => flapDeg(x) < 1],
      ['carb3', 'Carburettor heat', 'COLD', 's', (x     ) => !x.h.carb],
      ['power', 'Power', 'FULL THROTTLE and 2700 RPM', 's', (x     ) => x.h.throttle > 0.95 && !!x.d && x.d.rpm > 2600],
      ['rot', 'Elevator control', 'LIFT NOSE WHEEL at 55 KIAS', 'c', (x     ) => (x.m.rotated != null ? Math.round(x.m.rotated) + ' KIAS' : false)],
      ['cl', 'Climb speed', '70 to 80 KIAS', 's', (x     ) => !x.p.onGround && !!x.d && within(x.d.kias, CK.fig.climbOut)],
      ['brk', 'Brakes', 'APPLY momentarily when airborne', 'c', (x     ) => { if (!x.p.onGround && x.m.liftAt != null && x.t - x.m.liftAt < 30 && (x.h.brake > 0.3 || x.h.brakeL > 0.3 || x.h.brakeR > 0.3)) x.m.airBrake = true; return x.m.airBrake ? 'done' : false; }],
      ['gearup', 'Landing gear', 'RETRACT in climb out', 's', (x     ) => !x.p.onGround && x.h.gear < 0.5],
    ] },
    { id: 'climb', title: 'ENROUTE CLIMB', items: [
      ['ias', 'Airspeed', '85 to 95 KIAS', 's', (x     ) => !!x.d && within(x.d.kias, CK.fig.enroute)],
      ['pw', 'Power', '25 inHg, 2500 RPM', 's', (x     ) => !!x.d && Math.abs(x.d.mp - 25) < 1 && Math.abs(x.d.rpm - 2500) < 60],
      ['fuel4', 'Fuel selector valve', 'BOTH', 's', (x     ) => x.h.fuel === 3],
      ['mix4', 'Mixture', 'FULL RICH (lean above 3,000 ft)', 's', (x     ) => x.h.mix > 0.95 || x.altFt > 3000],
      ['cowl4', 'Cowl flaps', 'OPEN as required', 's', (x     ) => x.h.cowl === 1],
    ] },
    { id: 'cruise', title: 'CRUISE', items: [
      ['pw5', 'Power', '15 to 25 inHg, 2100 to 2700 RPM', 's', (x     ) => !!x.d && within(x.d.mp, [15, 25]) && within(x.d.rpm, [2100, 2700])],
      ['trim5', 'Elevator and rudder trim', 'ADJUST', 'h'],
      ['mix5', 'Mixture', 'LEAN', 's', (x     ) => x.h.mix < 0.95],
      ['cowl5', 'Cowl flaps', 'CLOSED', 's', (x     ) => x.h.cowl === 0],
    ] },
    { id: 'descent', title: 'DESCENT', items: [
      ['fuel6', 'Fuel selector valve', 'BOTH', 's', (x     ) => x.h.fuel === 3],
      ['carb6', 'Carburettor heat', 'FULL HEAT as required', 'h'],
      ['mix6', 'Mixture', 'ENRICHEN as required', 'h'],
      ['cowl6', 'Cowl flaps', 'CLOSED', 's', (x     ) => x.h.cowl === 0],
      ['flap6', 'Wing flaps', 'AS DESIRED (0-10 below 130, 10-30 below 100 KIAS)', 's', (x     ) => { const f = flapDeg(x), v = x.d ? x.d.kias : 0; return f < 0.5 || (f <= 10.5 && v < CK.fig.flapsTo10) || (v < CK.fig.flapsTo30); }],
    ] },
    { id: 'beforeLanding', title: 'BEFORE LANDING', items: [
      ['seats7', 'Seats, belts, harnesses', 'ADJUST and LOCK', 'h'],
      ['fuel7', 'Fuel selector valve', 'BOTH', 's', (x     ) => x.h.fuel === 3],
      ['gear7', 'Landing gear', 'DOWN (below 140 KIAS)', 'c', (x     ) => { if (x.h.gear > 0.5 && x.m.gearDownAt == null && x.d) x.m.gearDownAt = x.d.kias; if (x.h.gear < 0.5) x.m.gearDownAt = null; return x.m.gearDownAt != null ? (x.m.gearDownAt <= CK.fig.gearBelow ? 'at ' : 'OVER 140: ') + Math.round(x.m.gearDownAt) + ' KIAS' : false; }],
      ['green', 'Landing gear', 'CHECK (green light)', 's', (x     ) => !!x.E && x.E.gearLight === 1],
      ['mix7', 'Mixture', 'RICH', 's', (x     ) => x.h.mix > 0.95],
      ['carb7', 'Carburettor heat', 'ON (before closing the throttle)', 's', (x     ) => !!x.h.carb],
      ['prop7', 'Propeller', 'HIGH RPM', 's', (x     ) => x.h.prop > 0.95],
    ] },
    { id: 'landing', title: 'LANDING', items: [
      ['app', 'Airspeed', '65-75 KIAS flaps up, 60-70 flaps down', 's', (x     ) => !!x.d && (flapDeg(x) < 1 ? within(x.d.kias, CK.fig.approachUp) : within(x.d.kias, CK.fig.approachDown))],
      ['flap8', 'Wing flaps', 'AS DESIRED', 's', (x     ) => { const f = flapDeg(x), v = x.d ? x.d.kias : 0; return f < 0.5 || (f <= 10.5 && v < CK.fig.flapsTo10) || (v < CK.fig.flapsTo30); }],
      ['trim8', 'Trim', 'ADJUST', 'h'],
      ['td', 'Touchdown', 'MAIN WHEELS FIRST', 'c', (x     ) => { const c = x.landing; return c ? (c.first.every((k        ) => /^main/.test(k)) ? 'mains' : 'NOSE FIRST') : false; }],
      ['nose', 'Landing roll', 'LOWER NOSE WHEEL GENTLY', 'h'],
      ['brk8', 'Braking', 'MINIMUM REQUIRED', 'h'],
    ] },
    { id: 'afterLanding', title: 'AFTER LANDING', items: [
      ['flap9', 'Wing flaps', 'UP', 's', (x     ) => flapDeg(x) < 1 && x.h.flap < 0.05],
      ['carb9', 'Carburettor heat', 'COLD', 's', (x     ) => !x.h.carb],
      ['cowl9', 'Cowl flaps', 'OPEN', 's', (x     ) => x.h.cowl === 1],
    ] },
    { id: 'securing', title: 'SECURING AIRPLANE', items: [
      ['park10', 'Parking brake', 'SET', 's', (x     ) => !!x.h.park],
      ['thr10', 'Throttle', '1000 RPM', 'c', (x     ) => (x.m.secIdle ? 'done' : false)],
      ['elec10', 'Avionics power, electrical equipment', 'OFF', 's', (x     ) => !x.h.avionics && !x.h.land && !x.h.taxi && !x.h.strobe && !x.h.nav],
      ['mix10', 'Mixture', 'IDLE CUT-OFF', 's', (x     ) => x.h.mix < 0.05],
      ['ign10', 'Ignition switch', 'OFF', 's', (x     ) => (x.h.key != null ? x.h.key : x.h.mags ? 3 : 0) === 0],
      ['master10', 'Master switch', 'OFF', 's', (x     ) => !x.h.master],
      ['lock', 'Control lock', 'INSTALL', 'h'],
    ] },
    /* (The instructor) the handbook's emergency lists (POH section 3), each brought up by what the pilot can see of it (a
       light, a gauge, an engine that has stopped), never by what was failed: design-work/c172/poh-checklists-wb.md */
    { id: 'engineFailure', title: 'ENGINE FAILURE DURING FLIGHT', emergency: true, items: [
      ['as', 'Airspeed', '75 KIAS', 's', (x     ) => !!x.d && within(x.d.kias, [70, 80])],
      ['carb', 'Carburettor heat', 'ON', 's', (x     ) => !!x.h.carb],
      ['fuel', 'Fuel selector valve', 'BOTH', 's', (x     ) => x.h.fuel === 3],
      ['mix', 'Mixture', 'RICH', 's', (x     ) => x.h.mix > 0.95],
      ['ign', 'Ignition switch', 'BOTH (START if the propeller has stopped)', 's', (x     ) => { const k = x.h.key != null ? x.h.key : x.h.mags ? 3 : 0; return k === 3 || k === 4; }],
      ['primer', 'Primer', 'IN and LOCKED', 'h'],
    ] },
    { id: 'roughEngine', title: 'ROUGH ENGINE OR LOSS OF POWER', emergency: true, items: [
      ['ice', 'Carburettor ice: throttle', 'FULL, carb heat FULL until smooth', 'c', (x     ) => { if (!x.p.onGround && x.h.throttle > 0.95 && x.h.carb) x.m.iceDrill = true; return x.m.iceDrill ? 'done' : false; }],
      ['mags', 'Ignition', 'BOTH to L, then R: the bad side', 'c', (x     ) => { if (!x.p.onGround) { const k = x.h.key != null ? x.h.key : 3; if (k === 1) x.m.triedR = true; if (k === 2) x.m.triedL = true; } return x.m.triedR && x.m.triedL ? 'both tried' : false; }],
      ['mixr', 'Mixture', 'LEAN, or richer if smoother', 'h'],
      ['near', 'Nearest airport', 'on BOTH, or the good magneto', 'h'],
    ] },
    { id: 'lowVoltage', title: 'LOW VOLTAGE LIGHT', emergency: true, items: [
      ['avn', 'Avionics power switch', 'OFF', 'c', (x     ) => (x.m.lvAvnOff ? 'done' : false)],
      ['cb', 'Alternator circuit breaker', 'CHECK IN', 'h'],
      ['cycle', 'Master switch', 'OFF (both sides), then ON', 'c', (x     ) => (x.m.lvCycled ? 'done' : false)],
      ['out', 'Low voltage light', 'CHECK OFF', 's', (x     ) => !!x.d && !x.d.lowV],
      ['avnOn', 'Avionics power switch', 'ON', 's', (x     ) => !!x.h.avionics],
      ['again', 'Lit again: alternator', 'OFF', 's', (x     ) => (x.m.lvCount || 0) < 2 || x.h.alt === 0],
      ['shed', 'Nonessential radio and electrical', 'OFF', 's', (x     ) => (x.m.lvCount || 0) < 2 || (!x.h.land && !x.h.taxi && !x.h.strobe && !x.h.pitotHeat)],
      ['term', 'Flight', 'TERMINATE as soon as practical', 'h'],
    ] },
    { id: 'excessCharge', title: 'AMMETER: EXCESSIVE CHARGE', emergency: true, items: [
      ['alt', 'Alternator (the master\'s ALT side)', 'OFF', 's', (x     ) => x.h.alt === 0],
      ['cb', 'Alternator circuit breaker', 'PULL', 'h'],
      ['shed', 'Nonessential electrical equipment', 'OFF', 's', (x     ) => !x.h.land && !x.h.taxi && !x.h.strobe && !x.h.pitotHeat],
      ['term', 'Flight', 'TERMINATE as soon as practical', 'h'],
    ] },
    { id: 'vacuum', title: 'VACUUM SYSTEM FAILURE', emergency: true, items: [
      ['tc', 'Fly by', 'the turn coordinator and the compass', 'h'],
      ['gear', 'In cloud, to descend: landing gear', 'DOWN', 's', (x     ) => x.h.gear > 0.5],
      ['mix', 'Mixture', 'full RICH', 's', (x     ) => x.h.mix > 0.95],
      ['carb', 'Carburettor heat', 'FULL', 's', (x     ) => !!x.h.carb],
      ['as', 'Trim for', '80 KIAS', 's', (x     ) => !!x.d && within(x.d.kias, [75, 85])],
      ['rate', 'Power for a descent of', '500 to 800 ft/min', 's', (x     ) => !!x.d && within(-x.d.vsiFpm, [500, 800])],
    ] },
    { id: 'staticBlock', title: 'STATIC SOURCE BLOCKAGE', emergency: true, items: [
      ['alts', 'Alternate static source valve', 'PULL ON', 's', (x     ) => !!x.h.altStatic],
      ['win', 'Windows', 'CLOSED', 's', (x     ) => !(x.h.window > 0)],
      ['as', 'Airspeed', 'by the section 5 table (up to 3 kt slow)', 'h'],
    ] },
    { id: 'gearDown', title: 'LANDING GEAR FAILS TO EXTEND', emergency: true, items: [
      ['master', 'Master switch', 'ON', 's', (x     ) => !!x.h.master],
      ['lever', 'Landing gear lever', 'DOWN', 's', (x     ) => x.h.gear > 0.5],
      ['cb', 'Gear and gear pump breakers', 'IN', 'h'],
      ['pump', 'Emergency hand pump', 'PUMP to heavy resistance (about 35)', 'c', (x     ) => { if (x.h.handPump) x.m.pumped = true; return x.m.pumped && !!x.E && x.E.gearLight === 1 ? 'down' : false; }],
      ['light', 'Gear down light', 'ON', 's', (x     ) => !!x.E && x.E.gearLight === 1],
    ] },
  ];
  CK.lists = LISTS;

  /* ---- what the aeroplane did that the checks read: the start, the run-up and its three checks, the lift-off ---- */
  function watch(x     )       {
    const m = x.m, d = x.d, F = CK.fig;
    /* (an engine already running when the lists first look, a lesson begun at the hold or in the air, was started long
       before: no start to check; in the air, no take-off either) */
    if (m.first == null) { m.first = x.t; if (firing(x)) m.firedAt = -1e9; if (!x.p.onGround) { m.liftAt = -1e9; m.flown = true; } }
    if (firing(x) && m.firedAt == null) m.firedAt = x.t;
    if (!firing(x) && x.p.rpm < 50) { if (m.firedAt != null && m.flown) m.stopped = x.t; }
    if (!d) return;
    /* the run-up: on the ground, standing, the rpm held in its band; each check against the last steady 1,800 on both
       magnetos, the propeller high and the heat cold */
    const still = x.p.onGround && Math.hypot(x.p.vx, x.p.vy) < 0.5, key = x.h.key != null ? x.h.key : x.h.mags ? 3 : 0;
    if (still && !m.flown) {
      const base = key === 3 && x.h.prop > 0.95 && !x.h.carb;
      if (base && within(d.rpm, F.runup)) { m.ruSince = m.ruSince == null ? x.t : m.ruSince; if (x.t - m.ruSince > 2) { m.runupAt = m.runupAt == null ? x.t : m.runupAt; m.ref = d.rpm; } }
      else if (base) m.ruSince = null;
      if (m.ref != null) {
        const drop = m.ref - d.rpm;
        if (key === 1 || key === 2) { const k = key === 1 ? 'R' : 'L', q = m.drop || (m.drop = {}); if (x.t - (m.keySince || x.t) > 3) q[k] = Math.max(0, drop); }
        if (key === 3 && x.h.prop < 0.5 && drop >= F.cycle) m.cycled = Math.max(m.cycled || 0, drop);
        if (key === 3 && x.h.carb && x.h.prop > 0.95 && drop > 20) m.carbDrop = Math.max(m.carbDrop || 0, drop);
      }
      if (m.drop && m.drop.R != null && m.drop.L != null && m.cycled && m.carbDrop) m.runupDone = true;
    }
    if (key !== m.lastKey) { m.keySince = x.t; m.lastKey = key; }
    /* the take-off: the nose wheel's lift (its leg bearing nothing at speed, the mains still on) */
    if (x.p.onGround && d.kias > 30 && x.noseOff && m.rotated == null) m.rotated = d.kias;
    if (!x.p.onGround && m.liftAt == null && d.kias > 40) { m.liftAt = x.t; m.flown = true; }
    if (m.landed && still && d.rpm < 1100 && d.rpm > 800) m.secIdle = true;
    /* (The instructor) the LOW VOLTAGE light's episodes: lit with the engine above 1,500 rpm (the handbook: it may light at
       a low rpm with a load, and go out with rpm), the avionics off after it, the master off and on again after it */
    const lv = !!d.lowV && d.rpm > 1500 && !!x.h.master;
    if (lv && !m.lvOn) { m.lvOn = true; m.lvCount = (m.lvCount || 0) + 1; m.lvAvnOff = false; m.lvOff = false; m.lvCycled = false; }
    if (m.lvOn && !x.h.avionics) m.lvAvnOff = true;
    if (m.lvOn && !x.h.master) m.lvOff = true;
    if (m.lvOn && m.lvOff && x.h.master) m.lvCycled = true;
    if (m.lvOn && !d.lowV && x.h.master) m.lvOn = false;
  }

  /* ---- which list: read off the aeroplane ---- */
  function listOf(x     )         {
    const m = x.m, p = x.p, d = x.d, F = x.sim.airstrip, vs = d ? d.vsiFpm : 0, V = Math.hypot(p.vx, p.vy);
    /* (The instructor) an emergency, by what the pilot can see: the engine stopped in the air; the LOW VOLTAGE light (or
       the episode it began, until the light is out with the master on); the ammeter hard over or the bus over 30.5 V; the
       suction gone with the engine turning; the engine running rough; the gear lever down with no green light 15 s on */
    const air = !p.onGround && (m.flown || m.liftAt != null);
    if (air && !firing(x)) return 'engineFailure';
    if (d && (m.lvOn || (!!d.lowV && d.rpm > 1500 && !!x.h.master))) return 'lowVoltage';
    if (d && (d.amps > 40 || d.volts > 30.5)) return 'excessCharge';
    if (d && firing(x) && d.rpm > 1500 && d.suction < 4.0) return 'vacuum';
    if (x.E && firing(x) && (x.E.rough || 0) > CK.fig.rough) return 'roughEngine';
    if (air && x.h.gear > 0.5) { if (!(x.E && x.E.gearLight === 1)) { m.noGreen = m.noGreen == null ? x.t : m.noGreen; if (x.t - m.noGreen > 15) return 'gearDown'; } else m.noGreen = null; }
    if (p.onGround) {
      if (m.landed && !m.flyingAgain) return V < 0.5 && (!firing(x) || x.h.mix < 0.5 || m.standing > 10) ? 'securing' : 'afterLanding';
      if (!firing(x)) return m.firedAt == null ? (x.h.key === 4 ? 'start' : 'beforeStart') : 'securing';
      if (m.firedAt != null && x.t - m.firedAt < 60 && !x.taxied) return 'start';
      if (x.onRunway && (x.h.throttle > 0.7 || V > 8)) return 'takeoff';
      return 'beforeTakeoff';
    }
    const agl = p.agl / FT;
    if (m.liftAt != null && x.t - m.liftAt < 60 && agl < 500) return 'takeoff';
    if (F && x.final) return 'landing';
    if (F && x.inCircuit) return 'beforeLanding';
    return vs > CK.fig.vsLevel ? 'climb' : vs < -CK.fig.vsLevel ? 'descent' : 'cruise';
  }

  /* ---- one quarter second: every 172's lists, their ticks ---- */
  function step(sim     )       {
    const t = sim.time || 0, Fd = sim.airstrip;
    for (const rec of sim.planes || []) {
      if (rec.gone || !rec.b || String(rec.mark).indexOf('c172') !== 0) continue;
      const C = rec.check || (rec.check = { m: {}, hand: {}, done: {}, list: 'beforeStart', since: t, lastThr: 0 });
      const d = IM() && IM().dial ? IM().dial(rec) : null, p = rec.p;
      const x      = { sim, rec, t, h: rec.hands, p, b: rec.b, E: rec.eng, d, m: C.m, hdg: 0, g: 0, altFt: d ? d.altFt : 0 };
      /* (the heading the gyro's card is set against: the body's own, as the pilot sets it, planes-instruments.ts setDG) */
      x.hdg = WG().eulerOf(rec.b).psi;
      x.g = root.CinderAir ? root.CinderAir.groundAt(sim, p.x, p.y) : 0;
      /* the nose leg bearing nothing while the mains bear */
      let nose = 0, mains = 0;
      for (const Pt of rec.b.af.parts) for (const e of Pt.fx) if (e.def.name === 'wheel') { if (Pt.id === 'nose') nose = rec.b.s[e.off + 2]; else mains += rec.b.s[e.off + 2]; }
      x.noseOff = mains > 0 && !(nose > 0);
      if (Fd && Fd.ends) {
        const rel = { x: p.x - Fd.cx, y: p.y - Fd.cy }, s = rel.x * Fd.u.x + rel.y * Fd.u.y, o = rel.x * Fd.n.x + rel.y * Fd.n.y;
        x.onRunway = Math.abs(s) < Fd.half && Math.abs(o) < Fd.w / 2;
        x.taxied = Math.hypot(p.vx, p.vy) > 1.5;
        const agl = p.agl / FT, dist = Math.hypot(rel.x, rel.y);
        /* (configured to land, or level on the downwind: within 30 deg of the way opposite a runway's landing way) */
        const trk = Math.atan2(p.vy, p.vx), level = !d || Math.abs(d.vsiFpm) < CK.fig.vsLevel;
        const downwind = Fd.ends.some((E     ) => { const way = Math.atan2(-E.inward.y, -E.inward.x); return Math.abs(Math.atan2(Math.sin(trk - way), Math.cos(trk - way))) < 30 * DEG; });
        x.inCircuit = dist < 4000 && agl < 1500 && (rec.hands.gear > 0.5 || (rec.b.ctl[WG().CH.flap] || 0) > 1 * DEG || (level && downwind));
        /* (lined up: its track within 20 deg of a runway's landing way, within 3 km short of that threshold, under 700 ft) */
        const tr = Math.atan2(p.vy, p.vx);
        x.final = !!Fd.ends.find((E     ) => { const way = Math.atan2(E.inward.y, E.inward.x), off = Math.abs(Math.atan2(Math.sin(tr - way), Math.cos(tr - way))); const short = -((s - E.thr) * -E.end); return off < 20 * DEG && short > -200 && short < 3000 && agl < 700 && Math.abs(o) < 300; });
        const L = Fd.landings || [], c = L.length ? L[L.length - 1] : null;
        x.landing = c && c.id === rec.id && c.kind === 'landing' ? c : null;
        if (x.landing && !C.m.landed) C.m.landed = x.landing.t;
        if (C.m.landed && !p.onGround && t - C.m.landed > 10) { C.m.flyingAgain = true; C.m.landed = null; }
        if (p.onGround && C.m.flyingAgain && x.landing && x.landing.t > t - 1) C.m.flyingAgain = false;
      }
      C.m.standing = p.onGround && Math.hypot(p.vx, p.vy) < 0.5 ? (C.m.standing || 0) + 0.25 : 0;
      watch(x);
      const id = listOf(x);
      if (id !== C.list) { C.list = id; C.since = t; }
      /* the ticks: states live, checks latched once done, the pilot's own by hand */
      for (const L of LISTS) for (const it of L.items) {
        const [k, , , kind, test] = it, key = L.id + '.' + k;
        if (kind === 'h') continue;
        let r      = false;
        try { r = test(x); } catch (e) { r = false; }
        if (kind === 's') { C.done[key] = r ? { t, note: typeof r === 'string' ? r : '' } : null; }
        else if (r && !C.done[key]) C.done[key] = { t, note: typeof r === 'string' ? r : '' };
        else if (r && C.done[key] && typeof r === 'string') C.done[key].note = r;
      }
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'planes.checklist', reads: ['planes', 'planes.ins'], writes: ['planes.checklist'], phase: 'end', every: 0.25, after: ['planes.instruments'],
    when: (sim     ) => CK.on === true && !!(sim.planes && sim.planes.length),
    run(sim     ) { step(sim); },
  });

  /* what a list shows: each item, whether it is ticked, by what, and its note */
  function view(rec     , id         )      {
    const C = rec && rec.check, L = LISTS.find((q     ) => q.id === (id || (C && C.list))) || LISTS[0];
    return { id: L.id, title: L.title, items: L.items.map((it     ) => { const [k, what, act, kind] = it, key = L.id + '.' + k, dn = kind === 'h' ? (C && C.hand[key] ? { note: '' } : null) : C && C.done[key]; return { key, what, act, kind, done: !!dn, note: dn ? dn.note : '' }; }) };
  }
  function tick(rec     , key        , on         )       { const C = rec.check || (rec.check = { m: {}, hand: {}, done: {}, list: 'beforeStart', since: 0, lastThr: 0 }); C.hand[key] = !!on; }
  root.CinderPlaneChecklist = { model: CK, lists: LISTS, step, view, tick, listOf, watch };
})(typeof globalThis !== 'undefined' ? globalThis : this);
