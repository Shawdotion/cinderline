/* GENERATED from src/planes-failures.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-failures.ts (Failures 7.184): what can go wrong with an aeroplane, for an instructor to set and clear. A failure
   is a state of the part that fails, read by that part's own model and nothing else: the vacuum pump's sheared coupling
   by the pump (planes-instruments.ts), whose suction then falls, so the gyros' rotors run down by their own law and what
   their gimbals' friction and imbalance do to an axis with less and less spin behind it tips the horizon; a blocked
   pitot or static port by the lines' own air; a dead magneto by the plugs it no longer fires (planes-engine.ts); a door
   unlatched by the air on its face and the cabin's behind it. No failure draws a dice or lays a reading over a gauge:
   what each instrument then shows is what its own machine makes of the aeroplane, and so a pilot who reads the panel as
   the real one is read can find what failed, and one who does not can be fooled as real pilots are.

     THE LIST      CinderPlaneFailures.list: for each failure its id, its name, the part it lives in, what it breaks, the
                   ways it can fail (opts) with the defaults, what each instrument then shows (shows: plain words, the
                   handbook's where it says), and live(rec): the part's own state now (a rotor's speed, the battery's
                   charge, the door's angle), for a station to show.
     SET, CLEAR    set(rec, id, opts) puts the failure in its part (rec.fail[id], with its own state: the ice in a tube,
                   the water in a tank), clear(rec, id) takes it out and makes the part good again (a new pump, the
                   water drained, the door shut and latched). Each is booked on the aeroplane's own record (rec.book:
                   {t, what: 'failure' | 'failure cleared', failure, opts}) so a debrief can say what failed and when.
                   Some clear themselves by their own physics: ice in the tube melts in the heater's warmth, a nuisance
                   trip of the alternator's control unit is reset by the master's ALT side off and on.

   Battle code: plain data and two functions on the record; the models read rec.fail where they step. Nothing here runs on
   its own, so a battle with no failure set is the battle it was. */
(function (root     ) {
  'use strict';
  const INHG = 3386.389, DEG = Math.PI / 180;
  const timeOf = (rec     ) => (rec && rec.world && rec.world.sim ? rec.world.sim.time || 0 : 0);
  const figIns = (rec     ) => { const IM = root.CinderPlaneInstruments; return IM ? IM.model.marks[rec.mark] || IM.model.marks.c172rg : null; };
  const figEng = (rec     ) => { const EM = root.CinderPlaneEngine; return EM ? EM.model.marks[rec.mark] || EM.model.marks.c172rg : null; };
  const r1 = (v                           , k = 1) => (v == null || !Number.isFinite(v) ? null : Math.round(v * k) / k);

  const LIST        = [
    {
      id: 'vacuum', name: 'Vacuum pump', part: 'the engine-driven vacuum pump (planes-instruments.ts)',
      breaks: 'the suction that spins the attitude and heading gyros',
      opts: { how: ['sheared', 'worn'], share: 'worn: its capacity left, 0 to 1' }, defaults: { how: 'sheared', share: 0.5 },
      shows: {
        suction: 'sheared: to 0 inHg in a second; worn: low at idle and in a descent, nearer the green with rpm',
        attitude: 'holds at first while its rotor runs down over minutes; nothing erects it, so each manoeuvre and the planet\'s turning leave it a little off, more as it slows, until it turns with the aeroplane and falls onto its stops',
        heading: 'wanders faster as its rotor slows (its own imbalance and its latitude nut over less and less spin), then turns with the aeroplane',
        turn: 'the turn coordinator is electric and goes on working', compass: 'goes on working (the handbook: fly by the turn coordinator and the compass)',
      },
      live: (rec     ) => rec.ins ? { suction: r1(rec.ins.suction / INHG, 100), aiRotor: r1(rec.ins.ai.w, 1000), dgRotor: r1(rec.ins.dg.w, 1000) } : {},
    },
    {
      id: 'alternator', name: 'Alternator', part: 'the belt-driven alternator and its control unit (planes-instruments.ts)',
      breaks: 'the charge: the battery alone carries the loads, and its voltage falls as it empties',
      opts: { how: ['belt', 'trip', 'regulator', 'diode'] }, defaults: { how: 'belt' },
      shows: {
        ammeter: 'a discharge, the loads\' own amps (fewer as they are shed); diode: a smaller charge, a discharge at high loads and low rpm',
        lowVoltage: 'the LOW VOLTAGE light on as the bus falls under 26 V',
        volts: 'from 28.5 to the battery\'s 25 or so at once, then down as it empties, steeply at the end; flat, the battery contactor drops out and everything electric goes dark',
        reset: 'trip: the master off and on again brings it back for good; regulator: back, then over 31.5 V and off again; belt: nothing brings it back',
        radios: 'drop out under 20 V; the gear\'s pump and the flaps under 18 V',
      },
      live: (rec     ) => {
        const i = rec.ins, f = figIns(rec);
        return i ? { amps: r1(i.amps, 10), volts: r1(i.volts, 100), charge: f ? r1(1 - i.short / f.batAh, 1000) : null, tripped: !!(i.el && i.el.tripped), contactor: !!(i.el && i.el.contact) } : {};
      },
      onClear: (rec     ) => { if (rec.ins && rec.ins.el) rec.ins.el.tripped = false; },
    },
    {
      id: 'pitot', name: 'Pitot tube blocked', part: 'the pitot tube under the left wing, its mouth and its drain hole (planes-instruments.ts)',
      breaks: 'the total pressure the airspeed indicator reads',
      opts: { ram: 'its mouth blocked (true)', drain: 'its drain hole too (true)', by: ['ice', 'insect'], kg: 'ice: the ice in it' }, defaults: { ram: true, drain: true, by: 'ice' },
      shows: {
        airspeed: 'mouth only: the drain bleeds the line to the air and the needle falls to nothing; mouth and drain: the line keeps its air, the needle stops at its reading in level flight and rises in a climb, falls in a descent, an altimeter',
        altimeter: 'unaffected', vsi: 'unaffected',
        heat: 'ice melts with the pitot heat on (seconds, less heat on the battery alone), and by itself in air above freezing; an insect\'s nest never',
      },
      setUp: (rec     , o     ) => { if (o.by === 'ice') { const f = figIns(rec); o.ice = o.kg != null ? +o.kg : f ? f.plugIce : 1e-3; } },
      live: (rec     ) => { const F = rec.fail && rec.fail.pitot, i = rec.ins; return { ice: F && F.ice != null ? r1(F.ice * 1000, 100) : null, tube: i ? r1(i.tube - 273.15, 10) : null, line: i ? r1(i.pL, 1) : null }; },
    },
    {
      id: 'static', name: 'Static ports blocked', part: 'the two static ports on the forward fuselage (planes-instruments.ts)',
      breaks: 'the static pressure the altimeter, the VSI and the airspeed indicator read',
      opts: { by: ['ice', 'tape'], kg: 'ice: the ice over them' }, defaults: { by: 'ice' },
      shows: {
        altimeter: 'stops where it was', vsi: 'falls to nought and stays',
        airspeed: 'reads low in a climb and high in a descent (the trapped static higher or lower than the air\'s)',
        remedy: 'the alternate static source valve, beneath the throttle, gives the cabin\'s pressure: the handbook\'s "as much as 3 knots slower and the altimeter 35 feet lower in cruise" with the heater and defroster on; windows shut',
        clears: 'ice melts once the skin is above freezing (a descent into warmer air); tape never',
      },
      setUp: (rec     , o     ) => { if (o.by === 'ice') { const f = figIns(rec); o.ice = o.kg != null ? +o.kg : f ? f.portIce : 1e-3; } },
      live: (rec     ) => { const F = rec.fail && rec.fail.static; return { ice: F && F.ice != null ? r1(F.ice * 1000, 100) : null, cabinCp: rec.ins ? r1(rec.ins.cab.cp, 1000) : null }; },
    },
    {
      id: 'mag', name: 'Magneto', part: 'a magneto and its P-lead to the ignition switch (planes-engine.ts)',
      breaks: 'the sparks of the plugs it fires, one in each cylinder',
      opts: { side: ['L', 'R'], how: ['dead', 'ungrounded'] }, defaults: { side: 'L', how: 'dead' },
      shows: {
        tach: 'dead: on BOTH a single magneto\'s drop (some 2 to 4 per cent of the power); on the dead one alone the engine stops; ungrounded: no drop at the check, and the engine runs on with the key OFF',
        roughness: 'none: every cylinder still has its other plug',
        egt: 'up a little on the one magneto (the slower burn)',
      },
      live: (rec     ) => rec.eng ? { rough: r1(rec.eng.rough, 1000), firing: !!rec.eng.firing } : {},
    },
    {
      id: 'plug', name: 'Fouled spark plug', part: 'one spark plug (planes-engine.ts)',
      breaks: 'its cylinder\'s spark from its magneto',
      opts: { cyl: [1, 2, 3, 4], pos: ['top', 'bottom'] }, defaults: { cyl: 2, pos: 'bottom' },
      shows: {
        roughness: 'on BOTH a slight roughness (its cylinder burns slower on its other plug); on the magneto that fires it, that cylinder dead: a large drop and the engine rough',
        tach: 'the run-up\'s drop on that magneto well over the handbook\'s 150 rpm',
        remedy: 'the handbook: lean for cruise a few minutes; if not, richer; then the nearest airport on BOTH',
      },
      live: (rec     ) => rec.eng ? { rough: r1(rec.eng.rough, 1000), cylinders: Array.from(rec.eng.cyl).map((v     ) => r1(v, 1000)) } : {},
    },
    {
      id: 'fuel', name: 'Fuel starvation', part: 'the tanks\' vent or the carburettor\'s inlet screen (planes-engine.ts)',
      breaks: 'the flow of fuel to the carburettor\'s bowl',
      opts: { how: ['vent', 'screen'], share: 'screen: the flow it lets through, 0 to 1' }, defaults: { how: 'vent', share: 0.2 },
      shows: {
        engine: 'vent: nothing at first; a vacuum grows over the fuel as it is used, until the head and the pump can draw no more and the engine leans out and stops (minutes, sooner with little air over the fuel); screen: fine at low power, leaning out, rough and losing power at full',
        fuelPressure: 'the engine pump\'s gauge holds while the flow lasts', fuelGauges: 'still show fuel',
        egt: 'up as it leans, then falling as it starves',
      },
      onClear: (rec     ) => { if (rec.eng) rec.eng.ull = 0; },
      live: (rec     ) => rec.eng ? { ullage: r1(rec.eng.ull, 1), bowl: r1(rec.eng.bowl * 1000, 10), phi: r1(rec.eng.phi, 1000) } : {},
    },
    {
      id: 'water', name: 'Water in the fuel', part: 'a tank\'s sump and the carburettor\'s bowl (planes-engine.ts)',
      breaks: 'the fuel the main jet draws while water covers its pickup',
      opts: { side: [-1, 1, 0], kg: 'the water in the tank (or each tank: side 0)' }, defaults: { side: -1, kg: 0.1 },
      shows: {
        engine: 'runs until the tank\'s water reaches the bowl; then coughs and stops while the water goes through the jet, and may run again on the fuel behind it (windmilling, with the magnetos on)',
        remedy: 'the handbook\'s preflight: drain the sumps and the strainer; in flight the other tank',
      },
      setUp: (rec     , o     ) => { const kg = +o.kg || 0, s = +o.side; o.tank = [s <= 0 ? kg : 0, s >= 0 ? kg : 0]; },
      onClear: (rec     ) => { if (rec.eng) rec.eng.bw = 0; },
      live: (rec     ) => { const F = rec.fail && rec.fail.water; return { tank: F && F.tank ? F.tank.map((v        ) => r1(v * 1000, 1)) : null, bowl: rec.eng ? r1(rec.eng.bw * 1000, 1) : null, jet: rec.eng ? r1(rec.eng.water, 100) : null }; },
    },
    {
      id: 'carbice', name: 'Carburettor ice', part: 'the carburettor\'s throttle plate and venturi (planes-engine.ts)',
      breaks: 'the opening the charge comes in by',
      opts: { share: 'how much of the plate\'s ice that shuts it (1 = all of it)' }, defaults: { share: 0.6 },
      shows: {
        manifold: 'down, the rpm with it (the propeller\'s governor holds the rpm until it cannot); rough as it grows',
        remedy: 'carb heat full: the rpm drops further as the ice melts, then rises; in humid air below some 20 C it grows back without heat',
        clears: 'by the walls\' own temperature: it melts with heat or warm dry air, grows in humid cold air (the ice is the carburettor\'s own, set going here)',
      },
      setUp: (rec     , o     ) => { const f = figEng(rec), EN = root.CinderPlaneEngine, E = rec.eng || (EN && rec.b ? EN.make(rec) : null); if (E && f) E.ice = Math.max(E.ice, clamp01(+o.share) * f.iceFull); },
      onClear: (rec     ) => { if (rec.eng) rec.eng.ice = 0; },
      live: (rec     ) => { const f = figEng(rec); return rec.eng && f ? { ice: r1(rec.eng.ice / f.iceFull, 1000), wallC: r1(rec.eng.Tv - 273.15, 10) } : {}; },
      /* (the ice is the carburettor's own state, not a blockage it keeps: once set it grows or melts by the air's own physics,
         so the record stays only to say it was set) */
    },
    {
      id: 'door', name: 'Cabin door open', part: 'a cabin door\'s latch (planes-instruments.ts; wings.ts door)',
      breaks: 'the door\'s hold: it trails open in the stream',
      opts: { side: [-1, 1] }, defaults: { side: -1 },
      shows: {
        door: 'opens until the air on its face balances the cabin\'s pressure behind it: a few degrees, a few inches at its aft edge, at any speed',
        noise: 'the gap\'s roar and the cabin\'s air rushing out of it (planes-sound.ts)',
        flight: 'a little more drag (a slower climb), a push across from its face and a yaw toward its side',
        altStatic: 'the cabin\'s pressure falls to the gap\'s: the alternate static source reads it',
      },
      onClear: (rec     ) => { const b = rec.b; if (b && b.door) { b.door[0] = b.door[1] = 0; b.doorN[0] = b.doorN[1] = 0; } if (rec.ins && rec.ins.cab) rec.ins.cab.door[0] = rec.ins.cab.door[1] = 0; },
      live: (rec     ) => { const c = rec.ins && rec.ins.cab; return c ? { doorDeg: [r1(c.door[0] / DEG, 10), r1(c.door[1] / DEG, 10)], cabinCp: r1(c.cp, 1000), gap: r1(c.gap * 1e4, 1), flow: r1(c.flow, 1000) } : {}; },
    },
  ];
  function clamp01(v        )         { return v > 0 ? (v < 1 ? v : 1) : 0; }

  const BY                      = {};
  for (const F of LIST) {
    BY[F.id] = F;
    /* each failure's own set and clear, as the station calls them */
    F.set = (rec     , opts      ) => set(rec, F.id, opts);
    F.clear = (rec     ) => clear(rec, F.id);
    F.on = (rec     ) => (rec && rec.fail && rec.fail[F.id]) || null;
  }
  /* put a failure in its part: its defaults under what is asked, when it was set, its own state (setUp); booked */
  function set(rec     , id        , opts      )      {
    const F = BY[id];
    if (!F || !rec) return null;
    const o = Object.assign({}, F.defaults, opts || {}, { t: timeOf(rec) });
    if (F.setUp) F.setUp(rec, o);
    (rec.fail || (rec.fail = {}))[id] = o;
    if (rec.book) rec.book.push({ t: o.t, what: 'failure', failure: id, opts: Object.assign({}, opts || {}) });
    return o;
  }
  /* take it out: the part made good again (onClear), booked */
  function clear(rec     , id        )          {
    const F = BY[id];
    if (!F || !rec || !rec.fail || !rec.fail[id]) return false;
    delete rec.fail[id];
    if (F.onClear) F.onClear(rec);
    if (rec.book) rec.book.push({ t: timeOf(rec), what: 'failure cleared', failure: id });
    return true;
  }
  /* what is failed now, with each part's own state */
  function active(rec     )        {
    const out        = [];
    if (!rec || !rec.fail) return out;
    for (const id in rec.fail) { const F = BY[id]; if (F) out.push({ id, name: F.name, since: rec.fail[id].t, opts: rec.fail[id], live: F.live ? F.live(rec) : {} }); }
    return out;
  }
  root.CinderPlaneFailures = { list: LIST, byId: BY, set, clear, active };
  if (typeof module !== 'undefined') module.exports = root.CinderPlaneFailures;
})(typeof globalThis !== 'undefined' ? globalThis : this);
