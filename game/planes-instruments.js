/* GENERATED from src/planes-instruments.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-instruments.ts (The panel, 7.149, piece 2c): what each instrument on an aeroplane's panel reads, worked out from
   what it senses. An instrument is a small machine of its own: a pressure in a pipe, a gyro on its gimbals, a pump on
   the engine, a float in a tank. So it reads what its machine makes of the aeroplane, which is not quite what the
   aeroplane is doing, and the gap is physics, not a figure laid on top.

     THE PITOT-STATIC SYSTEM  the airspeed indicator, the altimeter and the vertical speed indicator are pressure gauges.
                    THE STATIC LINE  two flush ports, one each side of the forward fuselage, plumbed together. The air
                      at a port is not the free air's: the wing's own lift turns the air round it, and the port is ahead
                      of the wing and under it, where the air goes slower and its pressure is higher; the propeller's
                      slipstream runs over it; the fuselage's nose pushes the air aside; and at an angle of attack the air
                      crossing the fuselage speeds up round its sides. Each is worked out from the shape (c172.ts PLAN):
                      the wing as a lattice of horseshoe vortices along its quarter-chord line, each panel's strength
                      Gamma = 1/2 V c C_L (C_L the wing's own, from the body's record), their speed at the port by
                      Biot and Savart; the slipstream by the actuator disc (the static pressure behind a disc relaxes
                      back to the free air's as the stream speeds up to its full slip); the nose by a line of sources
                      on the fuselage's own area (slender-body theory); the crossflow by the flow round a circle.
                    THE PITOT  a tube under the left wing, its mouth 0.33 m ahead of the leading edge. It reads the
                      total pressure wherever it stands in the stream outside the slipstream, but only while the air
                      comes at it within some 20 degrees of its axis: the wing's upwash ahead of its leading edge adds
                      to the angle of attack there, so near the stall its mouth sees the air at 25 degrees and more,
                      and reads less than all of it.
                    THE AIRSPEED INDICATOR  a capsule between the two: it reads the difference as the calibrated
                      airspeed the sea-level standard day would give it (with the air's compressibility, as every
                      airspeed indicator is calibrated). Its needle follows in a quarter of a second.
                    THE ALTIMETER  an aneroid on the static line: the height the standard atmosphere puts at that
                      pressure, counted from the pressure set in its window (its pilot sets it on the ground so it reads
                      the field's own height: the field's QNH). In air colder than the standard it reads high.
                    THE VSI  a capsule open to the static line inside a case that is fed from the same line through a
                      fine leak: the case's pressure lags the line's, and the capsule reads the difference, which in a
                      steady climb is the climb's rate times the lag. The leak's lag grows as the pressure falls (a
                      laminar leak empties a case in a time that goes as 1 / p), and a climb's pressure change shrinks
                      with the density, so the two cancel and it reads true at any height on a standard day.
     THE GYROS      vacuum-driven: the attitude indicator and the directional gyro, their rotors spun by air drawn
                    through them by the engine's vacuum pump (so they spin up over minutes after a start, and slow when
                    the suction falls). The attitude indicator's rotor holds its axis still in space; pendulous vanes
                    erect it, a few degrees a minute, toward the way the aeroplane's weight seems to hang: in a turn that
                    is not the true vertical, which is the instrument's turn error. At rest its gimbals lean on their
                    stops, and a started engine's gyro shows a tilted horizon until it has erected. The directional gyro
                    holds a horizontal axis still in space; the card shows its angle from the aeroplane's nose in the
                    aeroplane's own floor, so banked or pitched it reads off by its gimbals' geometry, and it wanders by
                    its own imperfection (EST 4 deg an hour) and the planet's turning under it (less what its latitude
                    nut, set for 40 degrees, puts back). Its pilot sets it to the heading before take-off.
                    The turn coordinator is electric: a rate gyro tilted 30 degrees nose up, so it feels the roll as
                    well as the yaw; the little aeroplane leans to its wing tip mark at a standard rate turn (3 deg/s).
                    Beneath it the ball: a ball in a curved tube of kerosene, lying where the apparent weight in the
                    instrument hangs, so it shows the slip.
     THE ENGINE'S GAUGES  each reads a machine on the engine: the tachometer its shaft; the manifold pressure gauge its
                    intake; the oil pressure gauge the oil pump against its relief valve (a gear pump's flow by the
                    speed, through bearings whose oil is thinner as it warms); the oil temperature the oil's heat (its
                    share of the engine's friction and burning, its cooler opened by a thermostat); the cylinder head
                    temperature the heads' heat against the cooling air the cowling takes in; the economy mixture
                    indicator the exhaust's heat at its probe; the fuel pressure the engine-driven pump over the
                    tanks' gravity; the suction gauge the vacuum pump against its relief valve; the ammeter what the
                    alternator puts into the battery, or the battery gives when it cannot. The fuel gauges read each
                    tank's float. The electric ones (oil temperature, head temperature, fuel quantity, the turn
                    coordinator) need the master switch.

   (Failures 7.184) Each machine can fail in its own way (planes-failures.ts sets what fails on rec.fail), and what the
   gauges then show is still what the machine makes of the aeroplane:
     THE ROTORS     a gyro's rigidity is its rotor's spin over the drag its gimbals' bearings couple to it, r = H / c, some
                    thousand at full speed. Its axis answers a push T (the case turning round it, carried by the bearings'
                    friction; its own imbalance) as a spinning rotor does, at right angles and slower the faster it spins:
                    it turns in space at (T + r g x T) / (1 + r^2). Spun up, the case's turning barely moves it and the
                    imbalance is a slow precession (the heading gyro's wander and its latitude nut); run down, r falls
                    with the speed, the drifts grow as 1 / r, and with no suction nothing erects it: the horizon tilts,
                    wanders, and at last turns with the case and falls onto its stops. A gyro driven past its gimbals'
                    stops (an air-driven instrument of the time: 70 deg of pitch, 110 of bank; the heading gyro's 55 of
                    tilt) is carried by them: it tumbles. The vacuum pump's suction is its capacity at the engine's speed
                    held by the relief valve: sheared, none; worn, less, and at idle first.
     THE LINES      the pitot line is fed by the tube's mouth and bleeds through its drain hole to the air; the static line
                    by the ports, or by the cabin through the alternate source valve beneath the throttle. Block the mouth
                    and the drain bleeds the line to the air: the airspeed falls to nothing. Block both and the line keeps
                    the air it held: in a climb the static pressure falls under it and the airspeed rises, an altimeter.
                    Block the ports and the static line keeps its air: the altimeter stops, the VSI falls to nought, the
                    airspeed reads low in a climb and high in a descent. Ice in the tube melts in the heater's warmth (its
                    power by the bus's volts squared, against what the air takes off the tube); ice on the ports when the
                    skin is above freezing; an insect's nest or tape never.
     THE CABIN      its air is held where what comes in through the vents, the heater and the leaks equals what goes out:
                    each opening a hole at the pressure the shape's air has there (the same panels and horseshoes as the
                    ports), the flow through it as through an orifice. Worked out only where something reads it: the
                    alternate static source, an unlatched door.
     THE DOOR       unlatched, it opens until the air on its face, rising as it turns into the stream, balances the cabin's
                    pressure behind it; the cabin's air then has the door's gap to leave by, so the two are found
                    together. Its drag and the push on its face are the battle's (wings.ts door).
     THE ELECTRICS  the battery is twelve lead-acid cells: its voltage at rest by its charge, its resistance rising as it
                    empties (and in taking a charge as it fills), its capacity less at a heavy draw (Peukert). The
                    alternator, driven by its belt, gives what its field asks up to what its speed allows; its control
                    unit holds the bus at 28.5 V and, over 31.5, takes the field off until the master's ALT side is turned
                    off and on. Run flat, the battery's contactor drops out and nothing comes back.

   (The compass 7.185) THE COMPASS   the wet compass on the windscreen's centre strip: a card of two magnets on a pivot,
                    its weight below the pivot, floating in fluid in a case. The Earth's field (wmm.ts, at the aeroplane's place
                    and date) turns its magnets toward the field's direction in the card's own plane; its weight hangs the card
                    along the felt force, not the true vertical, so in a bank or an acceleration the card tilts with it and the
                    field's steep downward part (some 66 deg of dip at I69) pulls on the tilted card: the northerly turning error
                    and the acceleration errors are the card's own physics, not figures laid on. Its maker balances it level for
                    the northern mid-latitudes (a counterweight against the dip's pull); the fluid damps it and is dragged round
                    by the case in a turn, so it swirls on after one; the case stops the card's tilt at 18 deg. It reads the
                    magnetic heading: the true one less the declination.

   Every figure is EST unless it names its source; the 172RG handbook gives the markings and the airspeed calibration it
   is checked against (test-panel-7149.cjs, design-work/c172/probe-2c.cjs), never fitted to. Battle code: it steps with the
   aeroplane (engine system 'planes.instruments', after 'planes.fly'), reads only the aeroplane and the battle's air, and
   draws no dice. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation;
  const W = root.CinderWings, AIR = root.CinderAir, PL = root.CinderPlanes;
  if (!W || !AIR || !PL) return;
  const PI = Math.PI, DEG = PI / 180, G0 = 9.80665, P0 = 101325, T0 = 288.15, A0 = 340.294, RHO0 = 1.225;
  const INHG = 3386.389, PSI = 6894.757, KT = 0.514444, FT = 0.3048;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const lag = (v        , target        , tau        , dt        ) => (tau > 0 ? v + (target - v) * (1 - Math.exp(-dt / tau)) : target);
  /* (Failures) a line's air toward what feeds it; read as it stands (dt 0), an open line has settled, a shut one keeps its own */
  const fill = (v        , target        , tau        , dt        ) => (dt > 0 ? lag(v, target, tau, dt) : target);

  const IM = Sim.planeInstruments || (Sim.planeInstruments = {});
  if (IM.on === undefined) IM.on = true;
  /* each mark's instruments and the machines that drive them */
  IM.marks = Object.assign({
    c172rg: {
      /* the needles' own lags (s): the airspeed capsule and its linkage, the altimeter's, the tachometer's cable, the
         manifold gauge's line, the ball in its kerosene, the turn gyro's gimbal on its spring and damper */
      tauAsi: 0.25, tauAlt: 0.3, tauRpm: 0.3, tauMp: 0.3, tauBall: 0.35, tauTurn: 0.5, tauFuel: 3, tauEgt: 8,
      /* the VSI's leak at sea level (s: a steady climb's rate shows within 2.5 s by a third, within some 7.5 s by 95 %,
         the "6 to 9 seconds" pilots are taught to wait) */
      tauVsi: 2.5,
      /* the pitot: no loss of total pressure within 20 deg of its axis, then growing as the square of the excess, a tenth
         of the dynamic pressure at 30 deg (a plain square-ended tube) */
      pitotFree: 20 * DEG, pitotLoss: 0.10, pitotAt: 30 * DEG,
      /* the vacuum gyros: their rotors' speed toward the suction's share of 5 inHg, spinning up and running down; the
         attitude gyro's erection at full speed; where its axis leans at rest (on its stops: tilted to the right and nose
         down, as the case holds it); the directional gyro's own wander and its latitude nut */
      spinUp: 90, spinDown: 400, erect: 6 * DEG / 60, restRoll: 22 * DEG, restPitch: -9 * DEG, dgWander: 4 * DEG / 3600, nut: 40 * DEG,
      /* the turn gyro (electric): its spin-up, its tilt, the standard rate it shows at its marks */
      tcSpin: 30, tcTilt: 30 * DEG, stdRate: 3 * DEG,
      /* the engine's machines. Oil: the pump's pressure at the rated speed with hot oil, were there no relief valve, and
         the valve's setting (the handbook's green 60 to 90 psi); its viscosity's growth as it cools (SAE 50: some 14
         times as thick at 20 C as at 85 C); the oil's heat capacity with what of the engine it is in touch with; the
         share of the engine's friction and of its brake power that goes into it; the cooler, sized to hold the oil at
         its 118 C limit at full power and Vy on a 38 C day (an installation's design point), its air going as the
         cowling's; the thermostat (Lycoming's vernatherm) opening it from 77 to 85 C; what the case loses itself. */
      oilP0: 150 * PSI, oilRelief: 80 * PSI, oilVisc: 0.042, oilC: 21000, oilFric: 0.3, oilBrake: 0.02,
      coolUA: 75, coolV: 41, vernOpen: 77 + 273.15, vernFull: 85 + 273.15, caseUA: 15,
      /* the heads: a quarter of the fuel's heat (the indicated power at a third of it), their heat capacity (four
         cylinders of some 13 kg of aluminium and steel), the
         cooling air's conductance at Vy with the cowl flaps open, sized to hold them at 240 C at full power on a 38 C
         day; three quarters of it with the cowl flaps shut */
      etaI: 0.3, headShare: 0.25, headC: 31000, headUA: 624, cowlShut: 0.75,
      /* the exhaust's rise over the intake's air at full rich (K), and its share at no load; fuel: the tanks' head over
         the carburettor, the engine pump's setting and the speed it reaches it at; the vacuum pump's */
      egtRise: 650, egtIdle: 0.75, fuelHead: 1.0 * PSI, fuelPump: 4.0 * PSI, fuelRpm: 1100, vac: 5.0 * INHG, vacRpm: 900,
      /* the electrics (28 V): the battery (Ah), the alternator (A) and the engine speeds it starts and reaches full output
         at (what the battery takes back is its cells' own, below), the loads (A): the panel and its gauges, the turn coordinator,
         the beacon, the radios, the flap motor and the gear's pump while they run; what a start takes (Ah: some 120 A for
         4.5 s, until piece 4's starter draws it itself) */
      batAh: 15, altA: 60, altCut: 700, altFull: 1800, loadPanel: 1.5, loadTc: 0.4, loadBeacon: 2.5, loadRadio: 6,
      loadFlap: 12, loadGear: 35, startAh: 0.15,
      /* (piece 5) what they take from the crankshaft: the alternator's output over its efficiency (EST 0.55, a 60 A machine
         at part load) and its fan and bearings turning (EST 100 W); the dry-vane vacuum pump's work against its relief valve
         at its suction (EST 190 W: some 4 cfm at 5 inHg is 32 W of air, its vanes' friction the rest) */
      altEta: 0.55, altSpin: 100, vacW: 190,
      /* (Failures) the gyros' rotors: the rigidity at full speed, H / c (EST from its parts: a brass rotor of some 0.15 kg and
         2 cm radius at 15,000 rpm, H = 0.047 kg m2/s; instrument ball bearings' 30 uN m against a manoeuvre's 0.2 rad/s,
         c = 1.5e-4 N m s: some 300), an unspun attitude gimbal's fall onto its stops (rad/s: its imbalance over its friction), the
         stops (the attitude gyro's pitch and bank, the heading gyro's tilt out of the case's level), the heading gyro's own
         erection by its rotor's air at full suction */
      rig: 300, fallAI: 0.05, aiStopP: 70 * DEG, aiStopB: 110 * DEG, dgStop: 55 * DEG, dgErect: 4 * DEG / 60,
      /* (Failures) the pitot line: how fast the tube's mouth fills it and its drain hole bleeds it (s), the ice a plug in the
         tube holds (kg); the tube's heat: its heat capacity (J/K: some 0.25 kg of brass with its element), what the air
         takes off it at 50 m/s (W/K: a 13 mm tube's forced convection, which goes as the speed to the 0.6), its element's
         resistance (ohm: 8 A at 28 V); the static line's fill from the ports and from the cabin (s); the ice that covers the
         ports (kg) and how fast it melts (kg/s a degree of skin over freezing) */
      tauRam: 0.02, tauDrain: 3, plugIce: 1e-3, tubeC: 100, tubeUA: 2.0, heatR: 3.5, tauPort: 0.05, tauAltSrc: 0.1, portIce: 1e-3, portMelt: 2e-6,
      /* (Failures) the battery's cells: a cell's voltage at rest full and empty (V, lead-acid: 0.84 plus the acid's specific
         gravity, 1.28 to 1.11), the steep fall in the last of its charge (its share, and the volts it costs), its resistance
         full (ohm, growing as it empties) and its Peukert exponent from its 20-hour rate; the regulator's setting, the
         over-voltage sensor's (the handbook's "approximately 31.5 volts"), the battery contactor's drop-out and pull-in (V) */
      cellFull: 2.12, cellEmpty: 1.95, knee: 0.15, kneeV: 6, batR: 0.03, peukert: 1.1, vReg: 28.5, vOver: 31.5, vDrop: 12, vPull: 16,
      /* (Failures) the door's face: how its pressure rises as it turns into the stream (per sin of its angle, EST between a
         plate's 2 delta at its hinge and the separated flow at its edge), the most it can trail; the discharge share of the
         gap it opens */
      doorK: 1.5, doorMax: 35 * DEG, doorCd: 0.6,
      /* (The compass) the wet compass (EST, an Airpath C-2300's class): where it sits (m, the body's axes from the datum:
         the windscreen's centre strip, right of the middle), its card's moment of inertia about its pivot (kg m2: some
         5 g of card and magnets 2.5 cm round), its magnets' moment (A m2), the pendulous stiffness of its low weight in the
         fluid (N m a radian of tilt: some 2 g at 2 mm below the pivot), the counterweight's balance against the dip's pull
         (nT of vertical field it cancels: set for the northern mid-latitudes), the fluid's drag on the card (N m s: about
         half its critical damping in a 20 uT field), how fast the fluid follows the case round (s) and the card's tilt its
         weight (s), the case's stop on its tilt */
      cmpAt: [-0.252, 0.105, -0.372], cmpI: 2e-6, cmpM: 0.08, cmpKp: 3.9e-5, cmpZ0: 47000, cmpC: 1.8e-6, cmpSwirl: 4, cmpTilt: 0.15, cmpStop: 18 * DEG,
    },
  }, IM.marks || {});
  const figOf = (rec     ) => IM.marks[rec.mark] || IM.marks.c172rg;

  /* ---- (2c) the air round a body from its skin: a source panel method. surf(x, th) is a point of the skin (the drawing's
     frame: forward, up, starboard), th from -pi/2 (the keel) round the starboard side to pi/2 (the top); xs its stations
     from nose to tail. The starboard half is cut into quadrilaterals and the port half is its mirror: a flow the same on
     both sides (s +1) has the same sources there, a flow from the side (s -1) the opposite. Each panel's sources act from
     its middle, or from sixteen points over it when the point they act on is near (within four of its widths); a panel's
     own push on its middle is half its strength straight out (the sheet's jump). Gauss's elimination, once per flow. ---- */
  function panelsOf(surf                                     , xs          , nTh        )        {
    const P        = [];
    for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j < nTh; j++) {
      const t0 = -PI / 2 + PI * j / nTh, t1 = -PI / 2 + PI * (j + 1) / nTh;
      const q = [surf(xs[i], t0), surf(xs[i + 1], t0), surf(xs[i + 1], t1), surf(xs[i], t1)];
      const c = [0, 1, 2].map((k) => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4);
      const d1 = [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]], d2 = [q[3][0] - q[1][0], q[3][1] - q[1][1], q[3][2] - q[1][2]];
      let n = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]];
      const A = Math.hypot(n[0], n[1], n[2]) / 2; if (!(A > 1e-9)) continue;
      n = [n[0] / (2 * A), n[1] / (2 * A), n[2] / (2 * A)];
      /* (outward: away from the section's own middle line) */
      const mid = surf((xs[i] + xs[i + 1]) / 2, -PI / 2), top = surf((xs[i] + xs[i + 1]) / 2, PI / 2), yc = (mid[1] + top[1]) / 2;
      if (n[1] * (c[1] - yc) + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
      P.push({ q, c, n, A, w: Math.sqrt(A) });
    }
    return P;
  }
  /* the speed (per unit of a panel's source strength) its sources give at point X, the panel mirrored if m */
  function pushAt(X          , p     , m         , out          )       {
    const zs = m ? -1 : 1, cx = p.c[0], cy = p.c[1], cz = zs * p.c[2];
    const d0 = Math.hypot(X[0] - cx, X[1] - cy, X[2] - cz);
    if (d0 > 4 * p.w) { const k = p.A / (4 * PI * d0 * d0 * d0); out[0] += k * (X[0] - cx); out[1] += k * (X[1] - cy); out[2] += k * (X[2] - cz); return; }
    const q = p.q, N = 4, a = p.A / (N * N);
    for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) {
      const s = (u + 0.5) / N, t = (v + 0.5) / N, w00 = (1 - s) * (1 - t), w10 = s * (1 - t), w11 = s * t, w01 = (1 - s) * t;
      const px = w00 * q[0][0] + w10 * q[1][0] + w11 * q[2][0] + w01 * q[3][0], py = w00 * q[0][1] + w10 * q[1][1] + w11 * q[2][1] + w01 * q[3][1];
      const pz = zs * (w00 * q[0][2] + w10 * q[1][2] + w11 * q[2][2] + w01 * q[3][2]);
      const dx = X[0] - px, dy = X[1] - py, dz = X[2] - pz, d = Math.hypot(dx, dy, dz);
      if (d < 1e-6) continue;
      const k = a / (4 * PI * d * d * d); out[0] += k * dx; out[1] += k * dy; out[2] += k * dz;
    }
  }
  /* the strengths for an onset flow U (its symmetry s), and the speed along the skin at a panel's middle */
  function solvePanels(P       , Us            , s        )                 {
    const N = P.length, A = new Float64Array(N * N), M = Us.length, B = Us.map(() => new Float64Array(N)), v = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      const pi = P[i];
      for (let j = 0; j < N; j++) {
        v[0] = v[1] = v[2] = 0;
        if (j !== i) pushAt(pi.c, P[j], false, v);
        const w = [0, 0, 0]; pushAt(pi.c, P[j], true, w);
        A[i * N + j] = (v[0] + s * w[0]) * pi.n[0] + (v[1] + s * w[1]) * pi.n[1] + (v[2] + s * w[2]) * pi.n[2] + (j === i ? 0.5 : 0);
      }
      for (let m = 0; m < M; m++) { const U = Us[m]; B[m][i] = -(U[0] * pi.n[0] + U[1] * pi.n[1] + U[2] * pi.n[2]); }
    }
    /* Gauss with partial pivoting */
    for (let k = 0; k < N; k++) {
      let piv = k, best = Math.abs(A[k * N + k]);
      for (let r = k + 1; r < N; r++) { const a = Math.abs(A[r * N + k]); if (a > best) { best = a; piv = r; } }
      if (piv !== k) { for (let c = 0; c < N; c++) { const t = A[k * N + c]; A[k * N + c] = A[piv * N + c]; A[piv * N + c] = t; } for (const b of B) { const t = b[k]; b[k] = b[piv]; b[piv] = t; } }
      const akk = A[k * N + k];
      for (let r = k + 1; r < N; r++) {
        const f = A[r * N + k] / akk; if (f === 0) continue;
        for (let c = k; c < N; c++) A[r * N + c] -= f * A[k * N + c];
        for (const b of B) b[r] -= f * b[k];
      }
    }
    return B.map((b) => {
      const x = new Float64Array(N);
      for (let r = N - 1; r >= 0; r--) { let sum = b[r]; for (let c = r + 1; c < N; c++) sum -= A[r * N + c] * x[c]; x[r] = sum / A[r * N + r]; }
      return x;
    });
  }
  function skinSpeed(P       , sig              , U          , s        , i        )           {
    const out = [U[0], U[1], U[2]], w = [0, 0, 0];
    for (let j = 0; j < P.length; j++) {
      const v = [0, 0, 0]; if (j !== i) pushAt(P[i].c, P[j], false, v);
      w[0] = w[1] = w[2] = 0; pushAt(P[i].c, P[j], true, w);
      out[0] += sig[j] * (v[0] + s * w[0]); out[1] += sig[j] * (v[1] + s * w[1]); out[2] += sig[j] * (v[2] + s * w[2]);
    }
    /* (along the skin: what is left of the push through it, the sheet's own half, taken off) */
    const n = P[i].n, dn = out[0] * n[0] + out[1] * n[1] + out[2] * n[2];
    return [out[0] - dn * n[0], out[1] - dn * n[1], out[2] - dn * n[2]];
  }
  /* The 172's fuselage: the skin from its spinner's tip to its tail cone, and at the starboard port (its mirror the port
     one) the air's speed along the skin for the three unit onsets: from ahead (-x), from below (+y), from the starboard
     side (-z); the four panels nearest the port, weighted by their nearness. cp0: its pressure in the air from ahead. */
  function bodyFlow(C     , port          )      {
    const spinR = (x        ) => 0.19 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, Math.max(0, (x - 1.04) / 0.46)), 1.6)));
    const surf = (x        , th        ) => {
      if (x > 1.035) { const r = Math.max(0.004, spinR(x)); return [x, r * Math.sin(th), r * Math.cos(th)]; }
      const S = C.sectionAt(x), c = Math.cos(th), s = Math.sin(th), q = s >= 0 ? S.qu : S.ql;
      const r = Math.pow(Math.pow(Math.abs(c) / S.w, q) + Math.pow(Math.abs(s) / S.h, q), -1 / q);
      return [x, S.yc + r * s, r * c];
    };
    const xs = [1.499, 1.47, 1.42, 1.35, 1.27, 1.18, 1.09, 1.04, 1.03, 0.99, 0.96, 0.93, 0.90, 0.85, 0.80, 0.70, 0.60, 0.48, 0.36, 0.24, 0.12, 0.0,
      -0.12, -0.25, -0.38, -0.50, -0.62, -0.75, -0.90, -1.10, -1.35, -1.65, -2.0, -2.35, -2.70, -3.10, -3.60, -4.10, -4.60, -5.10, -5.60, -6.0, -6.40];
    const P = panelsOf(surf, xs, 14);
    const Us = [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], SS = [1, 1, -1], sym = solvePanels(P, [Us[0], Us[1]], 1), anti = solvePanels(P, [Us[2]], -1), SIG = [sym[0], sym[1], anti[0]];
    /* (Failures) the air along the skin at any point of the starboard side, once the sources are found: the ports', and the
       cabin's openings' when something first needs them */
    const at = (pt          ) => {
      const near = P.map((p, i) => ({ i, d: Math.hypot(p.c[0] - pt[0], p.c[1] - pt[1], p.c[2] - pt[2]) })).sort((a, b) => a.d - b.d).slice(0, 4);
      return Us.map((U, k) => {
        const s = SS[k], sig = SIG[k], acc = [0, 0, 0]; let ws = 0;
        for (const nb of near) { const v = skinSpeed(P, sig, U, s, nb.i), w = 1 / Math.pow(nb.d + 1e-3, 2); acc[0] += w * v[0]; acc[1] += w * v[1]; acc[2] += w * v[2]; ws += w; }
        return [acc[0] / ws, acc[1] / ws, acc[2] / ws];
      });
    };
    const V = at(port);
    return { V, at, cp0: 1 - (V[0][0] * V[0][0] + V[0][1] * V[0][1] + V[0][2] * V[0][2]), n: P.length };
  }

  /* ---- the shape's part, worked out once a type: each sensor's share of the wing's induced speed (per unit V and C_L),
     and the air's speed along the skin at the ports for each way the air can come at the fuselage ---- */
  const GEO = new Map             ();
  function geoOf(rec     )      {
    let g = GEO.get(rec.mark);
    if (g) return g;
    const C = root.CinderC172, PLN = C && C.PLAN;
    if (!PLN || !PLN.sensors) { GEO.set(rec.mark, null); return null; }
    /* the drawing's frame (forward, up, starboard) into the body's (forward, right, down) */
    const body = (v          ) => [v[0], v[2], -v[1]];
    /* the wing as horseshoes: each panel's bound vortex along the quarter-chord line, its strength 1/2 c (per V and C_L),
       its trailing legs straight aft a kilometre. A left panel runs from its tip end to its root end so that every bound
       vortex points to starboard: Gamma along +y, the lift up (rho V x Gamma). */
    const E = PLN.edges, X = PLN.XC4, zOf = (y        ) => PLN.Z0 - Math.abs(y) * Math.tan(PLN.dih);
    const shoes        = [];
    for (let i = 0; i + 1 < E.length; i++) for (const s of [-1, 1]) {
      const y0 = s * E[i], y1 = s * E[i + 1], ya = Math.min(y0, y1), yb = Math.max(y0, y1), c = (C.chordAt(E[i]) + C.chordAt(E[i + 1])) / 2;
      shoes.push({ A: [X, ya, zOf(ya)], B: [X, yb, zOf(yb)], k: 0.5 * c });
    }
    const seg = (P          , P1          , P2          , out          , k        ) => {
      const r1 = [P[0] - P1[0], P[1] - P1[1], P[2] - P1[2]], r2 = [P[0] - P2[0], P[1] - P2[1], P[2] - P2[2]], r0 = [P2[0] - P1[0], P2[1] - P1[1], P2[2] - P1[2]];
      const c = [r1[1] * r2[2] - r1[2] * r2[1], r1[2] * r2[0] - r1[0] * r2[2], r1[0] * r2[1] - r1[1] * r2[0]], cc = c[0] * c[0] + c[1] * c[1] + c[2] * c[2];
      if (cc < 1e-10) return;
      const l1 = Math.hypot(r1[0], r1[1], r1[2]), l2 = Math.hypot(r2[0], r2[1], r2[2]);
      const s = k / (4 * PI) * (r0[0] * (r1[0] / l1 - r2[0] / l2) + r0[1] * (r1[1] / l1 - r2[1] / l2) + r0[2] * (r1[2] / l1 - r2[2] / l2)) / cc;
      out[0] += s * c[0]; out[1] += s * c[1]; out[2] += s * c[2];
    };
    const induced = (P          ) => {
      const v = [0, 0, 0];
      for (const h of shoes) {
        const Af = [h.A[0] - 1000, h.A[1], h.A[2]], Bf = [h.B[0] - 1000, h.B[1], h.B[2]];
        seg(P, Af, h.A, v, h.k); seg(P, h.A, h.B, v, h.k); seg(P, h.B, Bf, v, h.k);
      }
      return v;
    };
    /* THE AIR ROUND THE FUSELAGE at the ports: a source panel method (Hess and Smith, 1962) on the fuselage's own loft
       (c172.ts LOFT, the spinner its own outline): the skin cut into some six hundred panels (half of it, mirrored), each
       a sheet of sources whose strength is found so that no air goes through any panel's middle; the air's speed along
       the skin at each port is then the onset flow's plus every panel's push. Worked out once a type for three unit onset
       flows (the air coming at the nose, from below, from the side), so the speed at the port for any angle of attack and
       sideslip is their sum: potential flow, the boundary layer left out. */
    const pf = bodyFlow(C, PLN.sensors.ports[1]);
    /* a point of the skin as a sensor: where it is, its share of the wing's induced speed, the air along the skin there for
       each unit onset (a left side point's flows are its starboard mirror's, the side flow's turned round as well: from
       the right at the right is from the left at the left) */
    const mir = (v          ) => [v[0], v[1], -v[2]];
    const sensorAt = (p          ) => {
      const Vs = pf.at([p[0], p[1], Math.abs(p[2])]);
      const Vd = p[2] > 0 ? Vs : [mir(Vs[0]), mir(Vs[1]), mir(Vs[2]).map((q        ) => -q)];
      return { at: body(p), k: induced(body(p)), V: Vd.map(body) };
    };
    const ports = PLN.sensors.ports.map(sensorAt);
    const pit = body(PLN.sensors.pitot);
    g = { ports, pit, kPit: induced(pit), cpNose: pf.cp0, panels: pf.n, prop: null, sensorAt, cab: null };
    GEO.set(rec.mark, g);
    return g;
  }
  /* (Failures) the cabin's openings as sensors, the first time something reads the cabin's air (a few milliseconds, once a
     type): each opening of the drawing's (c172.ts SENSORS.cabin), the door's middle and its aft edge on each side */
  function cabinGeo(g     )      {
    if (g.cab) return g.cab;
    const PLN = root.CinderC172 && root.CinderC172.PLAN, S = PLN && PLN.sensors;
    if (!S || !S.cabin || !S.door) return (g.cab = { open: [], door: null });
    const D = S.door;
    g.cab = {
      open: S.cabin.map((o     ) => Object.assign({}, o, { S: g.sensorAt(o.at) })),
      door: D, mid: [-1, 1].map((s) => g.sensorAt([D.mid[0], D.mid[1], s * D.mid[2]])), edge: [-1, 1].map((s) => g.sensorAt([D.edge[0], D.edge[1], s * D.edge[2]])),
    };
    return g.cab;
  }

  /* where in its state each machine the gauges read keeps its figures (the propeller's speed, thrust and air; the tanks) */
  function slotsOf(b     )      {
    const out      = { prop: -1, propAt: null, propD: 0, piston: null, tanks: [] };
    for (const P of b.af.parts) for (const e of P.fx) {
      if (e.def.name === 'propeller' && out.prop < 0) { out.prop = e.off; out.propAt = P.at; out.propD = e.fig.D; }
      if (e.def.name === 'piston' && !out.piston) out.piston = { P1: e.fig.P1, f: e.fig.f, rpm: e.fig.rpm, ram: e.fig.ram, at: P.at };
      if (e.def.name === 'tank') out.tanks.push({ off: e.off, side: P.at[1] < 0 ? -1 : 1 });
    }
    return out;
  }

  /* ---- the instruments of a record, as they are when the aeroplane is parked: everything at rest, the gyros' rotors
     still, the altimeter set to the field (its pilot did it as he got in), the directional gyro wherever it was ---- */
  function make(sim     , rec     )      {
    const f = figOf(rec), b = rec.b, air = AIR.airOf(sim, -b.d, {}), ground = AIR.groundAt(sim, b.e, -b.n);
    const ins      = {
      slots: slotsOf(b), t: sim.time || 0,
      ps: air.p, pt: air.p, qc: 0, cas: 0, asi: 0, cpS: 0, cpW: 0, cpX: 0, cpSl: 0, pitLoss: 0, pitAng: 0,
      set: qnhOf(sim, ground, air.p, -b.d), alt: 0, caseP: air.p, vsi: 0,
      ai: { g: [0, 0, -1], w: 0 }, aiPitch: 0, aiBank: 0,
      dg: { h: [1, 0, 0], w: 0, off: 0 }, dgHdg: 0,
      tc: { w: 0, rate: 0 }, ball: 0,
      rpm: 0, mp: air.p, fuel: [0, 0], oilT: air.T, oilP: 0, cht: air.T, egt: air.T, fuelP: 0, suction: 0,
      amps: 0, volts: 0, short: 0, lowV: false, ran: false, hours: 0, runT: null, catC: null,
      /* (Failures) the pitot and static lines' own air, the tube's temperature; the cabin's air when something reads it
         (cp NaN otherwise) and each door's angle; the electrics: the battery's voltage at rest, the bus's, what the
         alternator gives, whether its control unit has tripped, the battery contactor, the ALT side as last seen */
      pL: air.p, sL: air.p, tube: air.T, cab: { cp: NaN, p: air.p, door: [0, 0], gap: 0, flow: 0, jet: 0, out: NaN },
      ocv: 25.4, el: { tripped: false, contact: false, altWas: false, Ialt: 0 },
      /* (The compass) its card: its down axis (north-east-down), its reading (rad, the heading under the lubber line), its
         own turning about its pivot and the fluid's (rad/s), its tilt on the stop; the field it last read (nT) */
      cmp: { n: [0, 0, 1], read: 0, wc: 0, wf: 0, stop: false, B: [0, 0, 0], dec: 0, dip: 0, F: 0, set: false },
    };
    /* the attitude gyro's axis at rest: the case's up, leaning on its stops */
    const C9 = new Float64Array(9); W.dcm(b, C9);
    const up = [Math.sin(f.restPitch), -Math.sin(f.restRoll) * Math.cos(f.restPitch), -Math.cos(f.restRoll) * Math.cos(f.restPitch)];
    ins.ai.g = toNED(C9, up);
    /* the directional gyro's axis: along the nose in the floor, so it reads whatever its card was left at (nought) */
    const fwd = toNED(C9, [1, 0, 0]), hl = Math.hypot(fwd[0], fwd[1]) || 1;
    ins.dg.h = [fwd[0] / hl, fwd[1] / hl, 0];
    ins.dgHdg = 0;
    ins.alt = altOf(air.p, ins.set);
    rec.ins = ins;
    read(sim, rec, 0);
    return ins;
  }
  /* body axes into the north-east-down frame (the direction cosines' matrix, W.dcm), and back */
  const toNED = (C              , v          ) => [C[0] * v[0] + C[1] * v[1] + C[2] * v[2], C[3] * v[0] + C[4] * v[1] + C[5] * v[2], C[6] * v[0] + C[7] * v[1] + C[8] * v[2]];
  const toBody = (C              , v          ) => [C[0] * v[0] + C[3] * v[1] + C[6] * v[2], C[1] * v[0] + C[4] * v[1] + C[7] * v[2], C[2] * v[0] + C[5] * v[1] + C[8] * v[2]];
  /* the pressure an altimeter is set to so that at height h ASL (m) it reads h: the standard atmosphere's law turned round */
  const altOf = (p        , set        ) => T0 / 0.0065 * (1 - Math.pow(p / set, 0.190263));
  function qnhOf(sim     , ground        , p        , zNow        )         {
    const h = AIR.datumOf(sim) + ground, pg = p * Math.exp((zNow - ground) * G0 / (287.053 * T0));
    return pg / Math.pow(1 - 0.0065 * h / T0, 5.25588);
  }

  /* (Failures) what the failures list (planes-failures.ts) has set on a record: nothing, as a rule */
  const NOFAIL      = {};
  /* A sensor's static pressure coefficient, and its parts: the air along the skin there (the fuselage's own flow for the
     way the air comes at it, from ahead, below and the side: the sum of the three unit flows) with the wing's induced speed
     on it; the slipstream's pressure where the point is inside its tube, the pressure behind the disc still relaxing
     (actuator disc), and the tube's total pressure over the free stream's (t: an inlet's share of its gain). */
  const PR = { T: 0, mf: 0 }, CPS = { c: 0, w: 0, x: 0, s: 0, t: 0 };
  function cpOf(P     , Ub          , V        , CL        , pr     , S     , rho        , q        )      {
    const a1 = -Ub[0], a2 = -Ub[2], a3 = -Ub[1], PV = P.V;
    const sx = a1 * PV[0][0] + a2 * PV[1][0] + a3 * PV[2][0], sy = a1 * PV[0][1] + a2 * PV[1][1] + a3 * PV[2][1], sz = a1 * PV[0][2] + a2 * PV[1][2] + a3 * PV[2][2];
    const ux = sx + V * CL * P.k[0], uy = sy + V * CL * P.k[1], uz = sz + V * CL * P.k[2];
    const cx = 1 - (sx * sx + sy * sy + sz * sz) / (V * V);
    let c = 1 - (ux * ux + uy * uy + uz * uz) / (V * V), cs = 0, ct = 0;
    const cw = c - cx;
    if (pr && pr.T > 0 && pr.mf > 0 && S.propAt) {
      const R = S.propD / 2, dx = S.propAt[0] - P.at[0], vd = pr.T / pr.mf / 2, vx = vd * (1 + dx / Math.hypot(dx, R));
      const rr = Math.hypot(P.at[1] - S.propAt[1], P.at[2] - S.propAt[2]), Rx = R * Math.sqrt((V + vd) / Math.max(1e-3, V + vx));
      if (dx > 0 && rr < Rx) { const qq = Math.max(q, 1e-6); cs = 0.5 * rho * ((V + 2 * vd) * (V + 2 * vd) - (V + vx) * (V + vx)) / qq; c += cs; ct = 2 * rho * vd * (V + vd) / qq; }
    }
    CPS.c = c; CPS.w = cw; CPS.x = cx; CPS.s = cs; CPS.t = ct;
    return CPS;
  }
  /* (Failures) THE CABIN'S AIR. Its openings, each an orifice of area A (its discharge share in it) between the cabin and
     the air outside it: what flows through goes as A sqrt(|p_out - p_cab|), in where the outside is higher. An inlet faces
     the stream and is fed its total pressure less its duct's losses (its share `inlet` of the free stream's q, more inside
     the slipstream); a leak, a window or a door's gap opens on the skin's static pressure where it is. The cabin's pressure
     is the one at which as much comes in as goes out: found by halving, as a share of q over the air's own (cp). */
  const CO = new Float64Array(24), CA = new Float64Array(24);
  function balance(n        )         {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < n; i++) if (CA[i] > 0) { if (CO[i] < lo) lo = CO[i]; if (CO[i] > hi) hi = CO[i]; }
    if (!(hi >= lo)) return 0;
    for (let k = 0; k < 22; k++) {
      const mid = (lo + hi) / 2; let net = 0;
      for (let i = 0; i < n; i++) { const a = CA[i]; if (a > 0) { const d = CO[i] - mid; net += d >= 0 ? a * Math.sqrt(d) : -a * Math.sqrt(-d); } }
      if (net > 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  /* THE DOOR. Unlatched, a door hinged on its front post opens until the air on its face, rising as the face turns into the
     stream (doorK sin delta over the skin's own pressure there), balances the cabin's pressure behind it; the gap it opens
     (its aft edge's slot and the two triangles above and below, c sin delta (h + c)) lets the cabin's air out at its aft
     edge, which lowers the cabin's pressure, so the door and the cabin are found together (halving the door's angle, the
     cabin balanced at each). With too little air to push it (on the ground) it stays where it was. Written to the body for
     its forces (wings.ts door: b.door, its angle; b.doorN, the rise on its face). */
  function cabin(rec     , ins     , f     , g     , Ub          , V        , CL        , pr     , S     , rho        , q        , FD     )       {
    const K = cabinGeo(g), h = rec.hands, b = rec.b, C = ins.cab;
    let n = 0;
    for (const o of K.open) {
      const share = o.hand ? clamp(+h[o.hand] || 0, 0, 1) : 1;
      if (!(share > 0)) continue;
      const s = cpOf(o.S, Ub, V, CL, pr, S, rho, q);
      CO[n] = o.inlet ? o.inlet * (1 + s.t) : s.c; CA[n] = o.A * share; n++;
    }
    if (!FD || !K.door) { C.cp = balance(n); C.gap = 0; C.flow = 0; C.jet = 0; return; }
    const i = FD.side > 0 ? 1 : 0, D = K.door, chord = D.hinge - D.aft, tall = D.hi - D.lo;
    const out = cpOf(K.mid[i], Ub, V, CL, pr, S, rho, q).c, edge = cpOf(K.edge[i], Ub, V, CL, pr, S, rho, q).c;
    CO[n] = edge;
    const gapOf = (d        ) => f.doorCd * chord * Math.sin(d) * (tall + chord);
    const at = (d        ) => { CA[n] = gapOf(d); return balance(n + 1); };
    let d = C.door[i];
    if (q > 50) {
      const c0 = at(0);
      if (out - c0 >= 0) d = 0;
      else {
        /* (from where it stood a step ago, half a degree either side, when that brackets it: the door moves little in a step) */
        const g = (x        ) => out + f.doorK * Math.sin(x) - at(x);
        let lo = Math.max(0, d - 0.5 * DEG), hi = Math.min(f.doorMax, d + 0.5 * DEG), n = 7;
        if (!(d > 0) || g(lo) >= 0 || g(hi) < 0) { lo = 0; hi = f.doorMax; n = 12; }
        if (g(hi) < 0) lo = hi;
        else for (let k = 0; k < n; k++) { const mid = (lo + hi) / 2; if (g(mid) < 0) lo = mid; else hi = mid; }
        d = (lo + hi) / 2;
      }
    }
    C.door[i] = d; C.cp = at(d); C.gap = gapOf(d); C.out = out;
    /* the air going out through the gap, and how fast */
    const dp = Math.max(0, (C.cp - edge) * q);
    C.jet = Math.sqrt(2 * dp / rho); C.flow = C.gap * C.jet;
    if (b.door) { b.door[i] = d; b.doorN[i] = f.doorK * Math.sin(d); }
  }

  /* ---- one step of every instrument (dt s; 0 reads them as they stand) ---- */
  const C9 = new Float64Array(9), FELT      = {}, AS      = {};
  function read(sim     , rec     , dt        )       {
    const ins = rec.ins, f = figOf(rec), b = rec.b, g = geoOf(rec), S = ins.slots;
    W.dcm(b, C9);
    const air = AIR.airOf(sim, -b.d, AS), V = b.tas, q = 0.5 * air.rho * V * V, M = V / air.a;
    /* the air's way past the aeroplane, in its own axes (it moves aft: minus the body's own velocity through it) */
    const ca = Math.cos(b.alpha), cb = Math.cos(b.beta);
    const Ub = [-V * ca * cb, -V * Math.sin(b.beta), -V * Math.sin(b.alpha) * cb];
    const CL = b.ringN > 0 ? b.ring[2 * ((b.ringI - 1 + W.RING) % W.RING) + 1] : 0;

    /* -- the static ports: the two ports' mean, each port's pressure coefficient from the wing, the slipstream, the nose and
       the crossflow -- */
    let cp = 0, cW = 0, cX = 0, cS = 0;
    const pr = S.prop >= 0 ? PR : null;
    if (pr) { pr.T = b.s[S.prop + 2]; pr.mf = b.s[S.prop + 4]; }
    if (g && V > 0.5) {
      const n = g.ports.length;
      for (const P of g.ports) { const o = cpOf(P, Ub, V, CL, pr, S, air.rho, q); cp += o.c / n; cW += o.w / n; cX += o.x / n; cS += o.s / n; }
    }
    /* (what each part of the shape gave the static line: the wing, the crossflow, the slipstream; the nose's is g.cpNose) */
    ins.cpS = cp; ins.cpW = cW; ins.cpX = cX; ins.cpSl = cS;
    ins.ps = air.p + cp * q;
    /* -- (Failures) the cabin's air, where something reads it: the alternate static source open, or a door unlatched -- */
    const F = rec.fail || NOFAIL, h = rec.hands, FD = F.door;
    if (!FD && (ins.cab.door[0] || ins.cab.door[1])) { ins.cab.door[0] = ins.cab.door[1] = 0; if (b.door) { b.door[0] = b.door[1] = 0; b.doorN[0] = b.doorN[1] = 0; } }
    if ((h.altStatic || FD) && g && V > 0.5) cabin(rec, ins, f, g, Ub, V, CL, pr, S, air.rho, q, FD);
    else if (!FD) { ins.cab.cp = NaN; ins.cab.gap = 0; ins.cab.flow = 0; ins.cab.jet = 0; }
    ins.cab.p = air.p + (Number.isFinite(ins.cab.cp) ? ins.cab.cp * q : 0);
    /* -- (Failures) the static line: fed by the ports while they are open (ice over them melts once the skin is above
       freezing; tape never), and by the cabin through the alternate source valve -- */
    const FS = F.static, Trec = air.T + 0.89 * V * V / 2010;
    if (FS && FS.by === 'ice' && FS.ice > 0 && Trec > 273.15 && dt > 0) FS.ice = Math.max(0, FS.ice - f.portMelt * (Trec - 273.15) * dt);
    const portsOpen = !FS || (FS.by === 'ice' && !(FS.ice > 0));
    {
      const kp = portsOpen ? 1 / f.tauPort : 0, ka = h.altStatic ? 1 / f.tauAltSrc : 0;
      if (kp + ka > 0) ins.sL = fill(ins.sL, (kp * ins.ps + ka * ins.cab.p) / (kp + ka), 1 / (kp + ka), dt);
    }
    /* -- the pitot: the isentropic total pressure, less what its mouth loses to the angle the air meets it at -- */
    const ptIdeal = air.p * Math.pow(1 + 0.2 * M * M, 3.5);
    let loss = 0, ang = 0;
    if (g && V > 0.5) {
      const vi = [V * CL * g.kPit[0], V * CL * g.kPit[1], V * CL * g.kPit[2]], Ul = [Ub[0] + vi[0], Ub[1] + vi[1], Ub[2] + vi[2]];
      ang = Math.acos(clamp(-Ul[0] / (Math.hypot(Ul[0], Ul[1], Ul[2]) || 1), -1, 1));
      if (ang > f.pitotFree) loss = Math.min(1, f.pitotLoss * Math.pow((ang - f.pitotFree) / (f.pitotAt - f.pitotFree), 2));
    }
    ins.pitLoss = loss; ins.pitAng = ang;
    ins.pt = air.p + (ptIdeal - air.p) * (1 - loss);
    /* -- (Failures) the pitot line: filled by the tube's mouth, bled through its drain hole to the air beside the tube; an
       ice plug shuts both until the element melts it (below), an insect's nest the holes it fills, for good -- */
    const FP = F.pitot, iced = !!FP && FP.by === 'ice' && FP.ice > 0, plug = !!FP && FP.by !== 'ice';
    {
      const kr = FP && FP.ram && (iced || plug) ? 0 : 1 / f.tauRam, kd = FP && FP.drain && (iced || plug) ? 0 : 1 / f.tauDrain;
      if (kr + kd > 0) ins.pL = fill(ins.pL, (kr * ins.pt + kd * air.p) / (kr + kd), 1 / (kr + kd), dt);
    }
    /* -- the airspeed indicator: the capsule's difference between its two lines, as the standard day's calibrated
       airspeed -- */
    ins.qc = Math.max(0, ins.pL - ins.sL);
    ins.cas = A0 * Math.sqrt(5 * (Math.pow(ins.qc / P0 + 1, 2 / 7) - 1));
    ins.asi = lag(ins.asi, ins.cas, f.tauAsi, dt);
    /* -- the altimeter, and the VSI's case through its leak (the leak's lag as 1 / p), on the static line -- */
    ins.alt = lag(ins.alt, altOf(ins.sL, ins.set), f.tauAlt, dt);
    const tv = f.tauVsi * P0 / ins.sL;
    ins.caseP = lag(ins.caseP, ins.sL, tv, dt);
    ins.vsi = (ins.caseP - ins.sL) / (RHO0 * G0 * f.tauVsi);

    /* -- the engine and its machines -- */
    const pw = S.prop >= 0 ? b.s[S.prop] : 0, rpm = Math.max(0, pw * 30 / PI);
    ins.rpm = lag(ins.rpm, rpm, f.tauRpm, dt);
    /* (Operation 7.151) the engine's own state where it has its systems (planes-engine.ts): whether it is firing, its
       manifold, its exhaust, its carburettor's air, the starter's draw on the battery (the ammeter does not carry it) */
    const EG = rec.eng, mags = !!rec.hands.mags, master = !!rec.hands.master, firing = EG ? !!EG.firing : mags && rpm > 60;
    if (firing && rpm > 400 && !ins.ran) { ins.ran = true; if (!EG) ins.short += f.startAh; if (ins.runT == null) ins.runT = sim.time || 0; }
    if (EG && EG.Istart > 0) ins.short += EG.Istart * dt / 3600;
    if (rpm < 30) ins.ran = false;
    /* the manifold: what the engine law burns (its throttle is the charge's share of the rammed intake), the free air's
       while it is not firing (nothing draws the manifold down) */
    const pk = S.piston, xr = 1 + 0.2 * Math.max(0, -Ub[0]) * Math.max(0, -Ub[0]) / (air.a * air.a);
    const pin = air.p * (1 + (pk ? pk.ram : 1) * (xr * xr * xr * Math.sqrt(xr) - 1));
    const thr = clamp(b.ctl[W.CH.throttle], 0, 1);
    ins.mp = lag(ins.mp, EG ? EG.pm : firing ? thr * pin : pin, f.tauMp, dt);
    ins.catC = EG ? EG.Tv - 273.15 : null;
    /* the shaft's power (the propeller's torque by its speed), the engine's friction at that speed (the law's share of its
       rating), the fuel's power by the indicated efficiency */
    const Q = S.prop >= 0 ? b.s[S.prop + 3] : 0, Pb = firing ? Math.max(0, Q * pw) : 0;
    const Pf = pk ? pk.f * pk.P1 * Math.min(1.5, rpm / pk.rpm) : 0, Pfuel = firing ? (Pb + Pf) / f.etaI : 0;
    /* the cooling air at the cowling's inlets: the airspeed and the propeller's induced speed at its disc */
    const vdisc = S.prop >= 0 && b.s[S.prop + 4] > 0 ? Math.max(0, b.s[S.prop + 2] / b.s[S.prop + 4] / 2) : 0;
    const Vc = Math.max(0.5, V + vdisc), cowl = rec.hands.cowl == null ? 1 : clamp(rec.hands.cowl, 0, 1);
    /* the oil: its heat in (friction's share and the burning's), out through its cooler as the thermostat opens it and
       through the case */
    const open = clamp((ins.oilT - f.vernOpen) / (f.vernFull - f.vernOpen), 0, 1);
    const UAc = f.coolUA * Math.pow(Vc / f.coolV, 0.8) * open + f.caseUA;
    const Qoil = f.oilFric * (rpm > 0 ? Pf : 0) + f.oilBrake * Pb - UAc * (ins.oilT - air.T);
    ins.oilT += Qoil / f.oilC * dt;
    /* the oil's pressure: the gear pump's by the speed and the oil's thickness, held by the relief valve */
    const visc = Math.exp(f.oilVisc * (85 + 273.15 - ins.oilT));
    ins.oilP = lag(ins.oilP, Math.min(f.oilRelief, f.oilP0 * (rpm / (pk ? pk.rpm : 2700)) * visc), 0.4, dt);
    /* the heads: a quarter of the fuel's heat, out to the cooling air (more of it with the cowl flaps open) */
    const UAh = f.headUA * Math.pow(Vc / f.coolV, 0.8) * (f.cowlShut + (1 - f.cowlShut) * cowl);
    ins.cht += (f.headShare * Pfuel - UAh * (ins.cht - air.T)) / f.headC * dt;
    /* the exhaust at its probe: the rise at full rich, less at small charges */
    const load = clamp(ins.mp / P0, 0, 1.1);
    ins.egt = lag(ins.egt, EG ? (firing ? EG.egtT : air.T) : air.T + (firing ? f.egtRise * (f.egtIdle + (1 - f.egtIdle) * load) : 0), f.tauEgt, dt);
    /* fuel pressure; (Failures) the suction: the vacuum pump's capacity at the engine's speed, held by its relief valve at
       its setting (its drive's coupling sheared, none; its vanes worn, a share of it: it falls short at idle first) */
    ins.fuelP = lag(ins.fuelP, f.fuelHead + f.fuelPump * Math.min(1, rpm / f.fuelRpm), 0.5, dt);
    const FV = F.vacuum, cap = !FV ? 1 : FV.how === 'worn' ? clamp(FV.share == null ? 0.5 : +FV.share, 0, 1) : 0;
    ins.suction = lag(ins.suction, f.vac * Math.min(1, cap * rpm / f.vacRpm), 0.5, dt);
    /* -- (Failures) the electrics: the battery's cells, the alternator by its belt and its field, its control unit -- */
    const flapRun = Math.abs(b.ctl[W.CH.flap] - b.cmd[W.CH.flap]) > 1e-4 ? 1 : 0, gearRun = Math.abs(b.ctl[W.CH.gear] - b.cmd[W.CH.gear]) > 1e-4 ? 1 : 0;
    const El = ins.el, FA = F.alternator, altSw = master && (h.alt == null || !!h.alt);
    /* the battery: its charge, its cells' voltage at rest (and the steep fall in the last of it), its resistance in giving
       (growing as it empties) and in taking (growing as it fills: it takes less and less as it comes up) */
    const soc = 1 - ins.short / f.batAh, sc = clamp(soc, 0, 1);
    const ocv = Math.max(0, 12 * (f.cellEmpty + (f.cellFull - f.cellEmpty) * sc) - f.kneeV * clamp((f.knee - soc) / f.knee, 0, 2));
    const Rd = f.batR * (1 + 2 * (1 - sc) * (1 - sc)), Rc = f.batR / (1.03 - sc);
    ins.ocv = ocv;
    /* the contactor: the master closes it while the battery can pull it in; it drops out when the bus falls under its hold */
    if (!master) El.contact = false; else if (!El.contact && ocv > f.vPull) El.contact = true;
    const live = master && El.contact;
    /* the control unit: the ALT side turned off resets it (the handbook's off and on again); a nuisance trip takes the
       field off once */
    if (!altSw) El.tripped = false;
    if (FA && FA.how === 'trip' && !FA.fired && live) { El.tripped = true; FA.fired = true; }
    const L = !live ? 0 : f.loadPanel + f.loadTc + flapRun * f.loadFlap + (EG ? EG.loadA : (firing ? f.loadBeacon + f.loadRadio : 0) + gearRun * f.loadGear);
    /* the most the alternator gives at the engine's speed, firing or windmilling, while its belt turns it, its field has the
       bus and the unit has not taken it off (one of its six diodes open: two thirds of it) */
    const belt = !(FA && FA.how === 'belt'), share = FA && FA.how === 'diode' ? 2 / 3 : 1;
    const Imax = live && altSw && !El.tripped && belt ? share * f.altA * Math.pow(clamp((rpm - f.altCut) / (f.altFull - f.altCut), 0, 1), 0.7) : 0;
    const stIn = EG && EG.Istart > 0 ? EG.Istart : 0;
    /* the bus: held at the regulator's setting while the alternator can give the loads and what the battery will take at
       it; short of that, the alternator's all, and the battery the rest; its regulator failed, the field full on whatever
       the volts (the battery soaks it up until it is full, and the volts run away) */
    let Ib = 0, Ia = 0, Vb = 0;
    const solve = (Im        ) => {
      if (Im <= 0) { Ia = 0; Ib = -L; Vb = ocv - L * Rd; }
      else if (FA && FA.how === 'regulator') { Ia = Im; Ib = Im - L; Vb = Ib >= 0 ? ocv + Ib * Rc : ocv + Ib * Rd; }
      else {
        const Ic = Math.max(0, (f.vReg - ocv) / Rc);
        if (Im >= L + Ic) { Ia = L + Ic; Ib = Ic; Vb = f.vReg; } else { Ia = Im; Ib = Im - L; Vb = Ib >= 0 ? ocv + Ib * Rc : ocv + Ib * Rd; }
      }
      /* (the starter draws on the battery itself, beside the ammeter: the bus sags while it turns) */
      if (stIn > 0) Vb -= stIn * Rd;
    };
    if (live) { solve(Imax); if (Vb > f.vOver) { El.tripped = true; solve(0); } }
    /* run flat, the contactor drops out: everything goes dark, the alternator's field with it */
    if (live && Vb < f.vDrop) { El.contact = false; Ia = 0; Ib = 0; Vb = 0; }
    El.Ialt = Ia;
    /* the charge taken or given back, a heavy draw costing more of it than its amp-hours (Peukert) */
    if (dt > 0 && live) { const I20 = f.batAh / 20, use = Ib < 0 ? -Ib * Math.pow(Math.max(1, -Ib / I20), f.peukert - 1) : -Ib; ins.short = Math.max(0, ins.short + use * dt / 3600); }
    ins.amps = lag(ins.amps, live ? Ib : 0, 0.3, dt);
    ins.volts = master && El.contact ? Vb : 0;
    ins.lowV = master && El.contact && ins.volts < 26;
    /* (piece 5) the alternator's and the vacuum pump's torque on the crankshaft: the current it gives over its efficiency,
       its own turning, and the pump; a loaded bus costs power. (Failures) Its belt broken, it does not turn; the pump's
       coupling sheared, nor does the pump. */
    {
      const wr = rpm * Math.PI / 30;
      const Pacc = (Ia > 0 ? Vb * Ia / f.altEta : 0) + (belt && rpm > f.altCut ? f.altSpin : 0) + (FV && FV.how !== 'worn' ? 0 : f.vacW * Math.min(1, rpm / f.vacRpm));
      b.loadQ = wr > 20 ? Pacc / wr : 0;
    }
    /* -- (Failures) the pitot tube's heat: its element's power by the bus's volts squared (less on the battery alone), what
       the air takes off it toward the air's recovery temperature; while ice is in it the tube stands at freezing and what is
       left over melts the ice (so ice put in a warm tube melts with no heat at all) -- */
    if (dt > 0) {
      if (iced && ins.tube > 273.15) { FP.ice = Math.max(0, FP.ice - (ins.tube - 273.15) * f.tubeC / 334e3); ins.tube = 273.15; }
      const Pel = h.pitotHeat && ins.volts > 0 ? ins.volts * ins.volts / f.heatR : 0, UA = f.tubeUA * Math.pow(Math.max(2, V) / 50, 0.6);
      const net = Pel - UA * (ins.tube - Trec);
      if (iced && FP.ice > 0 && ins.tube >= 273.15 && net > 0) FP.ice = Math.max(0, FP.ice - net * dt / 334e3);
      else ins.tube += net / f.tubeC * dt;
    }
    /* -- the fuel gauges: each tank's usable gallons as its float reads them (with no power, at E) -- */
    const KG = root.CinderC172 ? root.CinderC172.KGAL : 2.72;
    for (const T of S.tanks) { const i = T.side < 0 ? 0 : 1, gal = master ? Math.max(0, b.s[T.off] / KG - 2) : -1; ins.fuel[i] = lag(ins.fuel[i], gal, f.tauFuel, dt); }
    if (firing) ins.hours += dt / 3600;

    /* -- the gyros -- */
    /* the vacuum rotors toward the suction's share, up fast and down slow */
    const want = clamp(ins.suction / f.vac, 0, 1);
    for (const G of [ins.ai, ins.dg]) G.w = lag(G.w, want, want > G.w ? f.spinUp : f.spinDown, dt);
    ins.tc.w = lag(ins.tc.w, master ? 1 : 0, master ? f.tcSpin : 4 * f.tcSpin, dt);
    /* the apparent vertical: the way the felt force pushes up through the floor, in the north-east-down frame */
    W.feltAt(b, -0.30 - b.cgx, -0.26 - b.cgy, -0.05 - b.cgz, FELT);
    /* (the felt force pushes up through the floor in level flight, minus gravity: its way, in NED, is the apparent up) */
    const fn = toNED(C9, [FELT.fx, FELT.fy, -FELT.fz]), fl = Math.hypot(fn[0], fn[1], fn[2]) || 1;
    const upApp = [fn[0] / fl, fn[1] / fl, fn[2] / fl];
    /* (Failures) THE ROTORS. Each gyro's axis by its rotor's answer to what pushes it (rotor(), below), its rigidity its
       spin's share of the full: the case's turning carried by the gimbals' friction, the planet turning the north-east-down
       frame under it (with no latitude known, the battle's ground is taken at the heading gyro's nut's own) */
    if (dt > 0) {
      const st = AIR.skyOf ? AIR.skyOf(sim) : null, lat = st && Number.isFinite(st.lat) ? st.lat * DEG : f.nut;
      const wc = toNED(C9, [b.p, b.q, b.r]); WC[0] = wc[0]; WC[1] = wc[1]; WC[2] = wc[2];
      WN[0] = OMEGA_E * Math.cos(lat); WN[1] = 0; WN[2] = -OMEGA_E * Math.sin(lat);
      /* the attitude gyro: its imbalance toward where it rests on its stops (it falls there unspun; spun, it precesses round
         it), erected toward the apparent up by its vanes at their rate: the vanes' torque goes with the air through them,
         the suction, and the turn it gives the axis is that torque over the rotor's spin, so a rotor still coming up to speed
         is erected faster (a gyro started tumbled comes up level in a minute or two, as pilots see it during the taxi), and
         with no suction it is not erected at all; then its stops */
      const ga = ins.ai.g, rest = toNED(C9, restOf(f));
      const ax = ga[1] * rest[2] - ga[2] * rest[1], ay = ga[2] * rest[0] - ga[0] * rest[2], az = ga[0] * rest[1] - ga[1] * rest[0], kf = f.fallAI / Math.max(0.1, Math.hypot(ax, ay, az));
      TF[0] = ax * kf; TF[1] = ay * kf; TF[2] = az * kf;
      rotor(ga, WC, WN, TF, ZERO, f.rig * ins.ai.w, dt);
      erect(ga, upApp, f.erect * clamp(ins.suction / f.vac, 0, 1) / Math.max(0.2, ins.ai.w) * dt);
      stopAI(ga, f);
      /* the heading gyro: its wander and its latitude nut an imbalance its bearings' stiction holds unspun, a precession of
         (wander - Omega sin(nut)) about the vertical at full speed, faster as it slows; its own erection toward the case's
         level by its rotor's air; its stop */
      const hv = ins.dg.h, kd = f.rig * (f.dgWander - OMEGA_E * Math.sin(f.nut));
      TP[0] = -hv[1] * kd; TP[1] = hv[0] * kd; TP[2] = 0;
      rotor(hv, WC, WN, ZERO, TP, f.rig * ins.dg.w, dt);
      const zc = toNED(C9, [0, 0, 1]), dz = hv[0] * zc[0] + hv[1] * zc[1] + hv[2] * zc[2];
      const lx = hv[0] - dz * zc[0], ly = hv[1] - dz * zc[1], lz = hv[2] - dz * zc[2], ll = Math.hypot(lx, ly, lz) || 1;
      erect(hv, [lx / ll, ly / ll, lz / ll], f.dgErect * clamp(ins.suction / f.vac, 0, 1) * dt);
      stopDG(hv, zc, f);
    }
    const gb = toBody(C9, ins.ai.g);
    ins.aiPitch = Math.asin(clamp(gb[0], -1, 1));
    ins.aiBank = Math.atan2(-gb[1], -gb[2]);
    /* the directional gyro's card, read in the aeroplane's floor */
    const hb = toBody(C9, ins.dg.h);
    ins.dgHdg = wrap2(ins.dg.off - Math.atan2(hb[1], hb[0]));
    /* the turn coordinator: its gyro feels the yaw and, tilted, the roll; the ball lies where the apparent weight hangs */
    const sensed = (b.r * Math.cos(f.tcTilt) + b.p * Math.sin(f.tcTilt)) * ins.tc.w;
    ins.tc.rate = lag(ins.tc.rate, sensed, f.tauTurn, dt);
    ins.ball = lag(ins.ball, Math.atan2(-FELT.fy, Math.max(0.1, FELT.fz)), f.tauBall, dt);
    compass(sim, rec, ins, f, b, dt);
  }
  /* (The compass) THE CARD. Its weight hangs it along the felt force where it is; the magnets' pull out of its plane (the
     field's dip less the maker's counterweight) leans it a little off that; it settles in the fluid in some tenths of a
     second, and the case stops it at 18 deg. About its pivot it is a damped pendulum: the field's part in the card's own
     plane turns the magnets toward it, the fluid drags the card toward its own swirl, which the case drags round in a turn:
       I dw/dt = m |B_p| sin(beta - beta_B) - c (w - w_fluid),    dbeta/dt = Omega_case - w
     beta the reading under the lubber line (the nose's bearing from the card's north, clockwise), beta_B where the field in
     the card's plane would put it. In a bank the card's plane tilts with the felt force and B_p takes in the field's
     downward part: the northerly turning error; speeding up on an east heading tilts it aft, and it swings north. */
  const CMF      = {};
  function compass(sim     , rec     , ins     , f     , b     , dt        )       {
    const MAG = root.CinderMagnetic, K = ins.cmp;
    if (!MAG || !MAG.fieldOf || !(MAG.model && MAG.model.on !== false)) return;
    /* the field where the aeroplane is (nT, the battle's north-east-down) */
    const Fm = MAG.fieldOf(sim, b.e, -b.n, -b.d);
    const Bn = Fm.bn * 1e-9, Be = Fm.be * 1e-9, Bd = Fm.bd * 1e-9;
    K.B[0] = Fm.bn; K.B[1] = Fm.be; K.B[2] = Fm.bd; K.dec = Fm.D; K.dip = Fm.I; K.F = Fm.F;
    /* the felt force where the compass is: its weight hangs along it (down, north-east-down) */
    W.feltAt(b, f.cmpAt[0] - b.cgx, f.cmpAt[1] - b.cgy, f.cmpAt[2] - b.cgz, CMF);
    const dn = toNED(C9, [-CMF.fx, -CMF.fy, CMF.fz]), dl = Math.hypot(dn[0], dn[1], dn[2]) || 1;
    const dx = dn[0] / dl, dy = dn[1] / dl, dz = dn[2] / dl;
    const n = K.n, fw = toNED(C9, [1, 0, 0]);
    if (!K.set) { n[0] = dx; n[1] = dy; n[2] = dz; }
    /* the card's north (its magnets' way) in its own plane, from its reading: the nose's way in the plane turned back by it */
    const fdot = fw[0] * n[0] + fw[1] * n[1] + fw[2] * n[2];
    let fx = fw[0] - fdot * n[0], fy = fw[1] - fdot * n[1], fz = fw[2] - fdot * n[2]; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
    const rx = n[1] * fz - n[2] * fy, ry = n[2] * fx - n[0] * fz, rz = n[0] * fy - n[1] * fx;
    const cb = Math.cos(K.read), sb = Math.sin(K.read), ux = cb * fx - sb * rx, uy = cb * fy - sb * ry, uz = cb * fz - sb * rz;
    if (dt > 0 || !K.set) {
      /* the tilt: the magnets' pull (m u x B) less the counterweight's (along the card's east), across the hanging way, leans
         the card off it by that torque over its pendulous stiffness */
      const ex = n[1] * uz - n[2] * uy, ey = n[2] * ux - n[0] * uz, ez = n[0] * uy - n[1] * ux, cw = f.cmpM * f.cmpZ0 * 1e-9;
      let tx = f.cmpM * (uy * Bd - uz * Be) - cw * ex, ty = f.cmpM * (uz * Bn - ux * Bd) - cw * ey, tz = f.cmpM * (ux * Be - uy * Bn) - cw * ez;
      const td = tx * dx + ty * dy + tz * dz; tx -= td * dx; ty -= td * dy; tz -= td * dz;
      let nx = dx + (ty * dz - tz * dy) / f.cmpKp, ny = dy + (tz * dx - tx * dz) / f.cmpKp, nz = dz + (tx * dy - ty * dx) / f.cmpKp;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const kt = K.set && dt > 0 ? 1 - Math.exp(-dt / f.cmpTilt) : 1;
      let mx = n[0] + (nx - n[0]) * kt, my = n[1] + (ny - n[1]) * kt, mz = n[2] + (nz - n[2]) * kt;
      /* the case's stop on the tilt (its own down, the floor's) */
      const cd = toNED(C9, [0, 0, 1]); let ml = Math.hypot(mx, my, mz) || 1; mx /= ml; my /= ml; mz /= ml;
      const cdot = mx * cd[0] + my * cd[1] + mz * cd[2], cs = Math.cos(f.cmpStop);
      K.stop = cdot < cs;
      if (K.stop) {
        let qx = mx - cdot * cd[0], qy = my - cdot * cd[1], qz = mz - cdot * cd[2]; const ql = Math.hypot(qx, qy, qz) || 1; qx /= ql; qy /= ql; qz /= ql;
        const sn = Math.sin(f.cmpStop); mx = cs * cd[0] + sn * qx; my = cs * cd[1] + sn * qy; mz = cs * cd[2] + sn * qz; ml = Math.hypot(mx, my, mz); mx /= ml; my /= ml; mz /= ml;
      }
      n[0] = mx; n[1] = my; n[2] = mz;
    }
    /* the heading: the field in the card's plane, where it would put the reading, and the card's swing toward it */
    const bdn = Bn * n[0] + Be * n[1] + Bd * n[2], px = Bn - bdn * n[0], py = Be - bdn * n[1], pz = Bd - bdn * n[2], Bp = Math.hypot(px, py, pz);
    const f2 = fw[0] * n[0] + fw[1] * n[1] + fw[2] * n[2];
    let gx = fw[0] - f2 * n[0], gy = fw[1] - f2 * n[1], gz = fw[2] - f2 * n[2]; const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    const cr = (py * gz - pz * gy) * n[0] + (pz * gx - px * gz) * n[1] + (px * gy - py * gx) * n[2], dotp = px * gx + py * gy + pz * gz;
    const betaB = Math.atan2(cr, dotp);
    if (!K.set) { K.read = wrap2(betaB); K.wc = 0; K.wf = 0; K.set = true; return; }
    if (!(dt > 0)) return;
    /* the case's own turning about the card's axis drags the fluid; the card hangs in the fluid */
    const Om = WC[0] * n[0] + WC[1] * n[1] + WC[2] * n[2];
    K.wf += (Om - K.wf) * (1 - Math.exp(-dt / f.cmpSwirl));
    const drag = K.stop ? 10 * f.cmpC : f.cmpC;
    const tq = f.cmpM * Bp * Math.sin(K.read - betaB) - drag * (K.wc - K.wf);
    K.wc += tq / f.cmpI * dt;
    K.read = wrap2(K.read + (Om - K.wc) * dt);
  }
  const wrap2 = (a        ) => { let x = a % (2 * PI); if (x < 0) x += 2 * PI; return x; };
  /* (Failures) THE ROTOR. A gyro's axis g (a unit vector, north-east-down) over a step. A spinning rotor answers a push at
     right angles and slower the faster it spins: with its gimbals' drag c and its angular momentum H, a push T (as the rate
     it would turn an unspun gimbal: the torque over c) turns it in space at (T + r g x T) / (1 + r^2), r = H / c its
     rigidity. The push is the case's turning in space across the axis (the gimbals' friction drags the gyro after it; along
     the axis the rotor's own bearings take it), and its imbalance: TF one that falls an unspun gimbal (the attitude gyro's
     pendulous vanes), TP one its bearings' stiction holds unspun and so only precesses it (the heading gyro's wander and
     nut). The north-east-down frame turns in space with the planet (WN), so a gyro held still in space wanders across it.
     Spun up (r a thousand) it all but holds still; run down (r toward nothing) it turns with the case. */
  const OMEGA_E = 7.2921e-5, WC = [0, 0, 0], WN = [0, 0, 0], TF = [0, 0, 0], TP = [0, 0, 0], ZERO = [0, 0, 0];
  function rotor(g          , Wc          , Wn          , Tf          , Tp          , r        , dt        )       {
    const wx = Wc[0] + Wn[0], wy = Wc[1] + Wn[1], wz = Wc[2] + Wn[2], d = wx * g[0] + wy * g[1] + wz * g[2];
    const tx = wx - d * g[0] + Tf[0], ty = wy - d * g[1] + Tf[1], tz = wz - d * g[2] + Tf[2];
    const k = 1 / (1 + r * r);
    /* (in space, less the frame's own turning: the rate across the frame; the stiction-held push precesses only) */
    const ox = (tx + r * (g[1] * tz - g[2] * ty) + r * (g[1] * Tp[2] - g[2] * Tp[1])) * k - Wn[0];
    const oy = (ty + r * (g[2] * tx - g[0] * tz) + r * (g[2] * Tp[0] - g[0] * Tp[2])) * k - Wn[1];
    const oz = (tz + r * (g[0] * ty - g[1] * tx) + r * (g[0] * Tp[1] - g[1] * Tp[0])) * k - Wn[2];
    const nx = g[0] + (oy * g[2] - oz * g[1]) * dt, ny = g[1] + (oz * g[0] - ox * g[2]) * dt, nz = g[2] + (ox * g[1] - oy * g[0]) * dt;
    const l = Math.hypot(nx, ny, nz) || 1;
    g[0] = nx / l; g[1] = ny / l; g[2] = nz / l;
  }
  /* the attitude gyro's axis at rest, leaning on its stops, in the case's axes */
  const restOf = (f     ) => [Math.sin(f.restPitch), -Math.sin(f.restRoll) * Math.cos(f.restPitch), -Math.cos(f.restRoll) * Math.cos(f.restPitch)];
  /* the attitude gyro's gimbals' stops: driven past its pitch or its bank, the case carries it (C9 the step's own) */
  function stopAI(g          , f     )       {
    const gb = toBody(C9, g), sp = Math.sin(f.aiStopP);
    let hit = false;
    if (gb[0] > sp || gb[0] < -sp) { const s = gb[0] > 0 ? sp : -sp, k = Math.sqrt((1 - s * s) / Math.max(1e-12, gb[1] * gb[1] + gb[2] * gb[2])); gb[0] = s; gb[1] *= k; gb[2] *= k; hit = true; }
    const bank = Math.atan2(-gb[1], -gb[2]);
    if (bank > f.aiStopB || bank < -f.aiStopB) { const bb = bank > 0 ? f.aiStopB : -f.aiStopB, m = Math.hypot(gb[1], gb[2]); gb[1] = -m * Math.sin(bb); gb[2] = -m * Math.cos(bb); hit = true; }
    if (hit) { const n = toNED(C9, gb); g[0] = n[0]; g[1] = n[1]; g[2] = n[2]; }
  }
  /* the heading gyro's: its axis tilted out of the case's level past its stop, the case carries it (and its card spins) */
  function stopDG(h          , zc          , f     )       {
    const d = h[0] * zc[0] + h[1] * zc[1] + h[2] * zc[2], s = Math.sin(f.dgStop);
    if (d <= s && d >= -s) return;
    const lx = h[0] - d * zc[0], ly = h[1] - d * zc[1], lz = h[2] - d * zc[2], ll = Math.hypot(lx, ly, lz) || 1, c = Math.cos(f.dgStop), sg = d > 0 ? s : -s;
    h[0] = lx / ll * c + sg * zc[0]; h[1] = ly / ll * c + sg * zc[1]; h[2] = lz / ll * c + sg * zc[2];
  }
  /* turn the unit vector v toward u by at most a (rad), about their common normal */
  function erect(v          , u          , a        )       {
    const d = clamp(v[0] * u[0] + v[1] * u[1] + v[2] * u[2], -1, 1), th = Math.acos(d);
    if (th < 1e-9) return;
    const k = Math.min(1, a / th), s0 = Math.sin(th), w1 = Math.sin((1 - k) * th) / s0, w2 = Math.sin(k * th) / s0;
    const r = [v[0] * w1 + u[0] * w2, v[1] * w1 + u[1] * w2, v[2] * w1 + u[2] * w2], l = Math.hypot(r[0], r[1], r[2]) || 1;
    v[0] = r[0] / l; v[1] = r[1] / l; v[2] = r[2] / l;
  }
  /* its pilot sets the directional gyro's card to the heading: (The compass) the compass's, as it stands, unless he is told
     another */
  function setDG(rec     , hdg         )       {
    const ins = rec.ins; if (!ins) return;
    const E = W.eulerOf(rec.b), want = hdg != null ? hdg : ins.cmp && ins.cmp.set ? ins.cmp.read : E.psi;
    W.dcm(rec.b, C9);
    const hb = toBody(C9, ins.dg.h);
    ins.dg.off = want + Math.atan2(hb[1], hb[0]);
    ins.dgHdg = wrap2(ins.dg.off - Math.atan2(hb[1], hb[0]));
  }

  function step(sim     , dt        )       {
    for (const rec of sim.planes) {
      if (rec.gone) continue;
      if (!rec.ins) make(sim, rec);
      read(sim, rec, dt);
    }
  }
  if (root.CinderEngine) {
    root.CinderEngine.system({
      name: 'planes.instruments', reads: ['planes', 'weather.wind'], writes: ['planes.ins'], phase: 'end', after: ['planes.fly'],
      when: (sim     ) => IM.on === true && !!(sim.planes && sim.planes.length),
      run(sim     , dt        ) { step(sim, dt); },
    });
  }

  /* for the panel and the checks: the readings in the units the dials have */
  const dial = (rec     ) => {
    const i = rec.ins; if (!i) return null;
    return { compass: i.cmp && i.cmp.set ? i.cmp.read : null, kias: i.asi / KT, altFt: i.alt / FT, vsiFpm: i.vsi / FT * 60, set: i.set / INHG, pitch: i.aiPitch, bank: i.aiBank, hdg: i.dgHdg,
      turn: i.tc.rate / figOf(rec).stdRate, ball: i.ball, rpm: i.rpm, mp: i.mp / INHG, fuelL: i.fuel[0], fuelR: i.fuel[1],
      oilF: (i.oilT - 273.15) * 9 / 5 + 32, oilPsi: i.oilP / PSI, chtF: (i.cht - 273.15) * 9 / 5 + 32, egtF: (i.egt - 273.15) * 9 / 5 + 32,
      fuelPsi: i.fuelP / PSI, suction: i.suction / INHG, amps: i.amps, lowV: i.lowV, hours: i.hours, master: !!rec.hands.master, catC: i.catC,
      gearLight: rec.eng ? rec.eng.gearLight : null, horn: rec.eng ? rec.eng.horn : false, stall: rec.eng ? rec.eng.stall : false };
  };
  root.CinderPlaneInstruments = { model: IM, make, read, step, setDG, geoOf, dial, qnhOf, altOf, INHG, PSI, panel: { panelsOf, solvePanels, skinSpeed, bodyFlow } };
  if (typeof module !== 'undefined') module.exports = root.CinderPlaneInstruments;
})(typeof globalThis !== 'undefined' ? globalThis : this);
