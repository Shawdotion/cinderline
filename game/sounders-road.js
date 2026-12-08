/* GENERATED from src/sounders-road.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sounders-road.ts (Sounders aboard: the road): what every ground vehicle carries that sounds a warning, on the battle's one
   model of a beeper (beeps.ts, S.beepModel), each sounding for the reason it would.

     THE HORNS        every class its own, sounded by its driver's hand. A car, a van and a patrol car: a pair of disc horns a
                      major third apart; a lorry, a bowser, a tender and the convoys' lorries: a 24 V disc horn for town and
                      twin air trumpets on the cab roof for the open road; the Mule, the Jackal, the Merlin, the carriers,
                      the tanks and the amphibians, the 1944 ones too: one 24 V disc horn (EST: armoured and field vehicles
                      carry an electric horn, as the Jeep's 6 V one was); an airfield tug: one disc horn; a motorcycle: a
                      small bright one. Their levels are UN R28's, which measures a horn 2 m off its mouth (6.2.1) and asks
                      105 to 118 dB(A) of one for cars and lorries and for motorcycles over 7 kW (6.2.7), most of it in the
                      band from 1.8 to 3.55 kHz (6.2.7.1), each class its own level within that (EST). A horn faces ahead,
                      behind a grille or on a roof: quieter behind (EST 4 to 10 dB).
     THE HAND         a driver sounds it when he is held up and somebody could move: a vehicle of his own side stood in his
                      way (vehicle-drive.js yieldTo: blockedBy, waitSince; the tap is how he asks it to pull over,
                      askToMakeWay), his own men in the road (v._menWait), boxed in; a patrol car's driver held with his
                      siren going (police-cars.js C.heldSince, C.hullSince); a convoy lorry held by men in its lane or a hull
                      (reinforcements.js t.blockedSince, t.heldSince); a civilian in the traffic who has made out a man in
                      his lane ahead (traffic.js c.mk), who has to brake harder than he would by choice (over 3.4 m/s2,
                      AASHTO's comfortable deceleration: something cut in), or who is held behind a wreck in his lane. When,
                      how long and how often are his own, by his temper (a share by his name: the same man the same every
                      battle): most drivers held by a car that does not move sound the horn within about 7 s (Doob and
                      Gross 1968, a car stopped at a green light), the hot-tempered sooner and longer; a tap, then a press if
                      it does no good, then a lean on it, until he gives it up. A lorry's driver taps the electric horn and
                      leans on the air horns, which blow from the brakes' reservoirs and are shut off from them below 70 psi
                      (EST: the accessory line's protection valve). NOISE DISCIPLINE: no horn from a fighting vehicle whose
                      side knows of the enemy within 1 km (the side's picture, ai-picture.js), nor at night, when it is
                      driven blacked out and its blackout switch cuts the horn with the lights (EST, as the reversing
                      alarm's, beeps.ts); an airfield's vehicles keep theirs.
     THE CAR ALARMS   the town's parked cars, those whose owners armed one (town-live.js: four in ten; the war map's parked
                      cars the same share, EST). UN R116: it sounds 25 to 30 s for each interference (6.3.2.2), no more than
                      10 times while it is armed (6.3.1.1), its horn pulsed at 2 +/- 1 Hz, on as long as off (6.3.2.3.1); a
                      separate sounder at 100 dB(A) or more at 2 m (6.3.2.3.3). Two kinds, by a share for each car (EST a
                      third aftermarket): the car's own horns pulsed (a factory alarm's), and an aftermarket six-tone siren
                      under the bonnet (a small horn driver: whoop, hi-lo, yelp, machine gun, phaser, wail, 5 s each, EST as
                      such sirens run). Set off by what its sensors feel: a round striking the car (its body's or its
                      block's hp falling, ballistics.js), a burst's wave on its panels (the battle's overpressure law,
                      blast-throw.js), a report close by (the battle's peak level of the shot, sound-level.js), a man
                      climbing over it (traverse.js). An aftermarket shock sensor has two stages: a knock gives a few
                      warning chirps, a blow the full alarm (EST: 0.2 and 1 kPa on the panels). It tells of a man only when
                      a man set it off; it is din (a voice near it must be heard over it, and the town and the infected
                      hear it).
     THE CAB          (a car's, a van's, a patrol car's; out 'cab': heard in the cab, outside through its shell or an open
                      door) the door chime, once a second while a door stands open with the engine running (moving, or for
                      8 s at a stand: EST, as makers set it; FMVSS 114 asked a warning of a key left in from 1970); the
                      flasher's tick and tock with the hazards on (a crashed car's, switched on 1.5 s after the crash, EST:
                      a crash unit's or its driver's hand) and the indicator through a lane change (traffic.js lcT), at the
                      unit's own rate within UN R48's 90 +/- 30 flashes a minute, on as long as off (EST); the lamps drawn
                      blink with it (gl-world.js, S.roadSoundersModel.lit). Reversing, the parking sensors: faster beeps as
                      the nearest thing behind the bumper comes closer, a steady tone under 0.3 m (ISO 17386's aid for
                      speeds to 0.5 m/s; EST the zones at 1.5, 1.0, 0.6 and 0.3 m as makers set them), what is behind found
                      as the sensors find it, by an echo off the battle's own hulls, men and things.
     THE AIR          an air-braked lorry's reservoirs (the chassis's own rule for air: wheeled, 9 t and more, chassis.ts
                      linePressure; and the 3-tonner's air-over-hydraulic servo, EST): built by the compressor while the
                      engine runs, by its governor from 100 to 125 psi (EST, as the CDL manuals give), at FMVSS 121's 15 psi
                      in 25 s between 85 and 100 at full speed (S5.1.1), less at idle; spent at each application, the
                      chambers filled from reservoirs at least 12 times their volume (S5.1.2.1); leaking EST 1 psi a
                      minute standing. Below 60 psi the warning (S5.1.5: seen, or seen and heard): an electromechanical
                      buzzer in the cab, held on until the pressure is back over 65 (EST). Read step by step (its own
                      engine system, reading only).
     THE TENDER       an airfield crash tender's siren, on while it runs to an aircraft stopped on the runway (airbase.js
                      AIR.crash: 'toher', or 'standby' with her stopped already); not to a practice engagement, nor on a
                      run to stand by for one still coming in (lights only, EST). Its electronic siren (sounders.ts's
                      driver and horn), wail on the run and yelp when slow.

   One world: every sounder here is a sounder of S.beepModel, on its vehicle (beeps.ts seat) or at its car, heard by the
   battle's men by the tone's law and voiced by the page. Nothing new is hung on a vehicle: what the road keeps (a driver's
   hand, a car's alarm, a lorry's air) is kept in the battle's sounder table (sim.beeps.road). No dice: every share is a hash.
   EST unless cited. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || !SIM.Simulation.beepModel || !SIM.Simulation.soundersModel) return;
  const S = SIM.Simulation, P = S.prototype, BEEP = S.beepModel, M = BEEP.math, SM = S.soundersModel, DM = root.CinderDMath || Math;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const log10 = (x        ) => DM.log10(x);

  /* A horn's level at a metre as the battle hears a device: one tone. UN R28 gives a horn's level A-weighted at 2 m, and
     most of that is its tone disc's ring in the band from 1.8 to 3.55 kHz, where the A-weighting takes little; the note
     itself (400 Hz) is taken 4 to 5 dB down by it. So a horn is heard by its band, not its note (D.fHear, where its disc
     rings: beeps.ts hearAll, soundscape.js beepsHeard): its level there is the R28 figure brought to a metre (6 dB, its
     spreading) with the band's A-weighting given back, so that the page's dB(A), which weights it at the band, is R28's,
     and the battle's threshold is the band's own (heard at its note, where the din is some 8 dB higher in the ear's
     filter, it had been within 3 dB of it, and its level at a metre some 5 dB over the band's). */
  const r28 = (LA2        , f        ) => LA2 + 20 * log10(2) - M.aw(f);
  /* the same for a level given A-weighted at a metre */
  const atA = (LA1        , f        ) => LA1 - M.aw(f);

  /* ---- the transducers ---- */
  Object.assign(BEEP.transducers, {
    /* a motorcycle's small disc horn (EST: a 70 mm disc, its tone disc rings higher) */
    hornSmall: { kind: 'disc', fT: 3100, jit: .011 },
    /* a 24 V disc horn (a lorry's town horn, a fighting vehicle's): a bigger diaphragm, lower; its tone disc lower too */
    horn24: { kind: 'disc', fT: 2350, jit: .009 },
    /* an electromechanical buzzer: the disc horn's own interrupter (an armature pulled to its pole through contacts it
       opens itself), with no diaphragm to speak of and a thin steel cover that rings after each blow, its contacts
       arcing more (EST) */
    buzzer: { kind: 'disc', fT: 2900, jit: .02 },
    /* a car alarm's siren: a small horn driver (EST a 50 mm diaphragm resonant at 1.8 kHz) on a short folded horn
       (0.12 m), its mouth small and high (1.5 kHz), switched by the alarm's own driver stage (EST 25 microsecond
       edges); harder driven for its size, so more of its throat's distortion */
    alarmSiren: { kind: 'driver', drv: 1800, drvR: .9, brk: 6200, chamber: 7500, mouth: 1500, horn: .12, Rt: .7, nl: .25, edge: 25e-6 },
  });

  /* ---- the devices ---- */
  const HORN = { tol: [.03, .05, 1.5], tells: 'vehicle', din: true, out: 'air', pat: 'horn', drive: 'square' };
  Object.assign(BEEP.devices, {
    /* a family saloon's pair (EST 410 and 512 Hz, a major third: FIAMM's and Bosch's pairs sit there), R28 109 dB(A) */
    hornCar: { ...HORN, tr: 'carHorns', f: 410, pair: 1.25, LA2: 109, fHear: 2650, noteDb: -4, L1: r28(109, 2650), dir: 8, face: 0 },
    /* a van's pair, the same notes, its horns larger and less boxed in (EST 110) */
    hornVan: { ...HORN, tr: 'carHorns', f: 400, pair: 1.25, LA2: 110, fHear: 2650, noteDb: -4, L1: r28(110, 2650), dir: 8, face: 0 },
    /* the patrol car's (a police interceptor's own pair, EST 110) */
    hornPatrol: { ...HORN, tr: 'carHorns', f: 420, pair: 1.25, LA2: 110, fHear: 2650, noteDb: -4, L1: r28(110, 2650), dir: 8, face: 0 },
    /* a lorry's 24 V town horn (EST 360 Hz, 112 dB(A)) */
    hornLorry: { ...HORN, tr: 'horn24', f: 360, LA2: 112, fHear: 2350, noteDb: -4, L1: r28(112, 2350), dir: 8, face: 0 },
    /* its twin air trumpets on the cab roof (EST 300 and 378 Hz, a major third; 117 dB(A), under R28's 118) */
    airLorry: { ...HORN, tr: 'airHorns', f: 300, pair: 1.26, LA2: 117, fHear: 800, noteDb: 2, L1: r28(117, 800), dir: 10, face: 0, tol: [.02, .05, 1.5] },
    /* a fighting vehicle's 24 V horn (EST 380 Hz, 108 dB(A)), on its glacis or bumper */
    hornMil: { ...HORN, tr: 'horn24', f: 380, LA2: 108, fHear: 2350, noteDb: -4, L1: r28(108, 2350), dir: 6, face: 0 },
    /* an airfield tug's (EST 400 Hz, 106) */
    hornTug: { ...HORN, tr: 'discHorn', f: 400, LA2: 106, fHear: 2700, noteDb: -4, L1: r28(106, 2700), dir: 6, face: 0 },
    /* a motorcycle's (over 7 kW: R28's class for cars, EST 106 dB(A) at 470 Hz) */
    hornBike: { ...HORN, tr: 'hornSmall', f: 470, LA2: 106, fHear: 3100, noteDb: -6, L1: r28(106, 3100), dir: 4, face: 0 },

    /* a car alarm's: the car's own horns pulsed (its unit's pitch, as the car's own) */
    alarmHorn: { tr: 'carHorns', drive: 'square', f: 410, pair: 1.25, fHear: 2650, noteDb: -4, L1: r28(109, 2650), tol: [.03, .1, 1.5], pat: 'horn', out: 'air',
      dir: 8, face: 0, era: ['cold', 'modern'], tells: 'man', din: true },
    /* an aftermarket six-tone siren under the bonnet (EST 115 dB(A) at a metre in the open, 3 less under the bonnet;
       R116 asks 100 at 2 m of a sounder that is not the horn). Its six tones (EST, as such sirens run: the sweeps between
       about 1 and 3 kHz, where its little horn speaks), each EST 5 s, the six in one cycle of 30 s, R116's longest. The
       whoop, the phaser and the machine gun are the siren voice's own shapes (gunaudio.js sirenPitch: a climb and its
       drop, a fall, and a note chopped by its amplifier's gate, renderSiren). */
    alarmSiren: { tr: 'alarmSiren', drive: 'square', f: 1800, L1: atA(112, 1800), tol: [.04, .06, 1.5], held: true, mode: 'whoop', pat: 'steady',
      /* (cycles: how many of its turns its loop holds, about a second's worth, so a fast tone's loop is not a few
         hundredths of a second played over and over) */
      modes: {
        whoop: { mode: 'whoop', fLo: 1100, fHi: 2900, cpm: 100, cycles: 2 },
        hilo: { mode: 'hilo', fA: 1450, fB: 2050, cpm: 60, cycles: 1 },
        yelp: { mode: 'yelp', fLo: 1300, fHi: 2800, cpm: 360, cycles: 6 },
        mgun: { mode: 'mgun', fLo: 1900, fHi: 2600, f: 2500, cpm: 660, cycles: 11, gate: 11 },
        phaser: { mode: 'phaser', fLo: 900, fHi: 3200, cpm: 300, cycles: 5 },
        wail: { mode: 'wail', fLo: 1000, fHi: 2900, cpm: 40, cycles: 1 },
      },
      out: 'air', dir: 6, face: 0, era: 'modern', tells: 'man', din: true },
    /* its shock sensor's first stage: a few chirps of the same siren */
    alarmChirp: { tr: 'alarmSiren', drive: 'square', f: 2500, L1: atA(108, 2500), tol: [.04, .06, 1.5], pat: 'horn', out: 'air', dir: 6, face: 0, era: 'modern', tells: null, din: false },

    /* the cab's: the door chime (the cluster's struck bar through its speaker, EST 66 dB at a metre, 880 Hz) */
    doorChime: { tr: 'chime', drive: 'sine', f: 880, L1: 66, tol: [0, .03, 1], pat: 'chime1', out: 'cab', hull: 25, era: ['cold', 'modern'], tells: null },
    /* the flasher's relay, its tick as it closes and its tock as it opens (EST 60 dB at a metre) */
    flasher: { tr: 'relay', drive: 'square', f: 1000, L1: 60, tol: [0, .1, 1.5], pat: 'horn', out: 'cab', hull: 25, era: ['cold', 'modern'], tells: null },
    /* the parking sensors' beeper (the cluster's speaker, EST 1.6 kHz square, 70 dB at a metre): faster by the zone */
    parkAid: { tr: 'speaker', drive: 'square', f: 1600, L1: 70, tol: [.02, .03, 1], held: true, mode: 'far', pat: 'steady',
      modes: { far: { mod: 'gate:2' }, mid: { mod: 'gate:4' }, near: { mod: 'gate:8' }, stop: {} },
      out: 'cab', hull: 25, era: 'modern', tells: null },
    /* the low-air buzzer (EST 290 Hz, 80 dB(A) at a metre: it has to be heard over a lorry's engine), heard by its thin
       steel cover's ring (EST 2.9 kHz), as a horn by its disc's */
    lowAir: { tr: 'buzzer', drive: 'square', f: 290, fHear: 2900, noteDb: -10, L1: atA(80, 2900), tol: [.04, 0, 1.5], held: true, pat: 'steady', out: 'cab', hull: 25,
      era: ['cold', 'modern'], tells: null },

    /* the crash tender's siren: the police car's kind of electronic siren and horn, at the battle's own level for a siren
       (sound-level.js levels.siren), facing ahead; its own unit */
    tenderSiren: { tr: 'sirenDriver', drive: 'square', f: 675, L1: SM.levelOf('siren', 128), tol: [.01, .02, 1], held: true, mode: 'wail', pat: 'steady',
      modes: {
        wail: { mode: 'wail', fLo: 675, fHi: 1700, cpm: 12 },
        yelp: { mode: 'yelp', fLo: 675, fHi: 1700, cpm: 194, cycles: 4 },
      },
      out: 'air', dir: 10, face: 0, era: ['cold', 'modern'], tells: 'vehicle', din: true },
  });
  Object.assign(BEEP.patterns, {
    horn: { event: true, segs: [[0, .2]] },          // pressed by a hand, or pulsed by an alarm: set down by its reader
    chime1: { period: 1, segs: [[0, .12]] },          // a chime a second (EST, as makers set it)
    steady: { period: 0, segs: [] },                   // a held sounder heard while it sounds (its loop is the page's)
  });

  /* ---- the figures ---- */
  const ROAD      = S.roadSoundersModel = {
    on: true,
    /* the driver's hand (EST unless cited): his first press after the hold began, by his temper t (0 calm, 1 hot), s */
    latency: { ask: [1.2, .4], men: [4, 1], hull: [12, 2], boxed: [2.5, .5], police: [1.5, .5], man: [1.6, .8], blocked: [12, 2], cut: [1, .6] },
    /* the presses he will make before he gives it up (calm, hot) */
    most: { ask: [2, 2], men: [2, 4], hull: [1, 5], boxed: [2, 5], police: [99, 99], man: [99, 99], blocked: [1, 4], cut: [1, 1] },
    /* the time between presses (calm, hot), s */
    gap: { ask: [3, 2], men: [6, 2.5], hull: [8, 2.5], boxed: [7, 2], police: [3.5, 2], man: [1.6, .8], blocked: [8, 3], cut: [9, 9] },
    reach: .4,               // s: his hand from the wheel to the horn, after his reaction (EST)
    grace: 1.5,              // s: a hold lost for no longer than this and found again is the same hold (EST)
    cutBrake: 3.4,           // m/s2: braking harder than he would by choice (AASHTO's comfortable deceleration for most drivers)
    cutTemper: .35,          // the share of the calmest who say nothing to it (EST)
    quiet: 1000,             // m: no horn from a fighting vehicle whose side knows of the enemy nearer than this (EST)
    /* the car alarms: the aftermarket share of the fitted (EST); a cycle (UN R116 6.3.2.2, 6.3.1.1); its horn pulsed
       (6.3.2.3.1: 2 +/- 1 Hz, on as long as off; EST its own rate within 1.8 to 2.2); a shock sensor's stages, kPa on the
       panels (EST); a report's peak at a metre over its average (sound-level.js shortReport) */
    alarm: { siren: .35, cycle: [25, 30], most: 10, pulse: 2, tone: 5, warn: .2, full: 1, chirps: 4, chirpEvery: .125, rearm: 3,
      /* (What sets it off 7.318) the wave on the glass a factory alarm's cabin sensor answers (kPa, EST); the share of sirens with
         their own battery (EST); the share of its block's hp under which a car has no 12 V (EST); a siren's lamp flasher (Hz, in
         UN R116 6.3.3's 2 +/- 1) and an indicator's candela (EST, in UN R6's range); a burning car's horn shorting (s, EST) */
      cabin: 2, backup: .5, supply: .5, flash: 1.5, lamp: 300, short: { after: [40, 120], last: [20, 90] },
      tones: ['whoop', 'hilo', 'yelp', 'mgun', 'phaser', 'wail'], cell: 32 },
    /* the cab: a chime's 8 s at a stand; hazards 1.5 s after a crash; a flasher's own rate (UN R48: 90 +/- 30 a minute;
       EST 85 at its makers' middle), on as long as off; the cab's shell with a door open, dB (EST) */
    cab: { atStand: 8, moving: 2, hazardAfter: 1.5, flashPerMin: 85, duty: .5, openHull: 8 },
    /* the parking sensors: their zones (m from the bumper, EST as makers set them), off over 10 km/h (EST), how far back
       an echo is looked for (m), the band of heights a bumper's sensors see (m, EST) */
    park: { zones: [[.3, 'stop'], [.6, 'near'], [1.0, 'mid'], [1.5, 'far']], top: 2.8, reach: 1.6, low: .2, high: 1.0, step: .05 },
    /* the air (psi; psi a second): the governor's cut-in and cut-out (EST, as the CDL manuals give), the warning's switch
       (FMVSS 121 S5.1.5: under 60; EST back over 65), the compressor's build at full speed between 85 and 100 (S5.1.1:
       15 in 25 s), its share at a lower pressure (EST: it gives more against less), the leak standing (EST 1 a minute),
       a full application's share of the reservoirs (S5.1.2.1: at least 12 times the chambers, so 1 in 13; an
       air-over-hydraulic servo's EST 1 in 25), the accessory line's shut-off (EST 70) and the air horns' draw (EST 3) */
    air: { cutIn: 100, cutOut: 125, warn: 60, clear: 65, build: .6, at: 92.5, leak: 1 / 60, full: 1 / 13, servo: 1 / 25, accessory: 70, draw: 3, start: 120, stood: [40, 120] },
    /* the tender's siren: under this speed its driver yelps (m/s), and no change of mode sooner than this (s) (EST) */
    tender: { slow: 8, dwell: 3 },
    stats: { presses: 0, airBlasts: 0, alarms: 0, chirps: 0, chimes: 0, relayTicks: 0, parkOn: 0, lowAir: 0, tenderRuns: 0, quieted: 0, cut: 0, carFires: 0, shorts: 0 },
    trace: null       ,      // a test's list: every press, [t, class, id, why, kind, s long, device, temper]
  };

  /* ---- the road's own record, in the battle's sounder table ---- */
  function roadOf(sim     )      {
    const st = M.stateOf(sim);
    return st.road || (st.road = { hand: new Map(), know: [null, null], cars: null, carsOf: null, grid: null, byObj: null, cab: new Map(), air: new Map(), airList: [], cut: new Map(), wrecks: [] });
  }
  const gone = SM.gone;
  const isNight = (sim     ) => (sim.timeOfDay || (S.settings && S.settings.timeOfDay)) === 'night';
  const AIRFIELD      = { bowser: 1, tender: 1, tug: 1 };
  /* the horns each class carries: the one for a tap and a press, and the air trumpets a lorry's driver leans on */
  const HORN_OF      = {
    saloon: ['hornCar'], van: ['hornVan'], patrolcar: ['hornPatrol'],
    lorry: ['hornLorry', 'airLorry'], bowser: ['hornLorry', 'airLorry'], tender: ['hornLorry', 'airLorry'], truck: ['hornLorry', 'airLorry'],
    lowloader: ['hornLorry', 'airLorry'], tractor: ['hornLorry', 'airLorry'],
    utility: ['hornMil'], guntruck: ['hornMil'], recce: ['hornMil'], carrier: ['hornMil'], tank: ['hornMil'], otter: ['hornMil'], caiman: ['hornMil'],
    terrapin: ['hornMil'], snapper: ['hornMil'], saker: ['hornMil'],
    tug: ['hornTug'], sportbike: ['hornBike'], trailbike: ['hornBike'],
  };
  /* where each is fitted on its host: [ahead, to starboard, up] m (the battle's y runs south: +y is the right of a host
     heading +x), from the host's length and height; a fighting vehicle's on the left of its glacis or bumper (EST) */
  function hornAt(kind        , L        , H        )           {
    if (kind === 'airLorry') return [L / 2 - 1.4, 0, H + .05];
    if (kind === 'hornBike') return [L / 2 - .35, 0, .75];
    if (kind === 'hornMil') return [L / 2 - .2, -.5, .9];
    return [L / 2 - .25, 0, .55];
  }
  /* its length, breadth and height: its class's, or a convoy lorry's own (trucks.js truckClass: it has no vehicle class, and
     the battle's lookup would give it a carrier's); and the side its driver sits (boarding.ts driveSide: -1 to port, his
     left, unless its class drives from the right), where its cluster and its cab's sounders are. (The convoys' lorries
     are hosts of the transports' list: sounders.ts) */
  const sizeOf = (sim     , v     ) => {
    const C = v.vehicleClass && sim.vehicleClass ? sim.vehicleClass(v) : sim.truckClass ? sim.truckClass(v) : null, BD = S.boardingModel;
    return { L: (C && C.w) || v.w || 4.6, W: (C && C.d) || v.d || 1.8, H: (C && C.h) || v.h || 1.5, side: BD && BD.driveSide ? BD.driveSide(C) : -1 };
  };
  function mountOn(sim     , list        , key        , kind        , v     , off          )      {
    if (list === 'vehicles') return SM.mount(sim, key, kind, v, off);
    const st = M.stateOf(sim);
    let s = st.byKey.get(key);
    if (!s) { s = M.sounder(sim, key, kind, { t: 'v', id: v.id, list }); s.off = off; }
    s.team = v.team != null ? v.team : null; s.indoor = false;
    return s;
  }

  /* ---- noise discipline: what the side knows of the enemy (its company's picture), looked at every 2 s ---- */
  function foesKnown(sim     , R     , team        , now        )        {
    if (team !== 0 && team !== 1) return [];
    let K = R.know[team];
    if (!K || now - K.t >= 2) {
      let list        = [];
      try { list = sim.picture ? sim.picture(team) || [] : []; } catch (e) { list = []; }
      K = R.know[team] = { t: now, list };
    }
    return K.list;
  }
  function quiet(sim     , R     , v     , now        )          {
    if (v.civilian || v.traffic || v.police) return false;
    if (isNight(sim) && !AIRFIELD[v.vehicleClass]) return true;
    const Q = ROAD.quiet, Q2 = Q * Q;
    for (const f of foesKnown(sim, R, v.team, now)) { const dx = f.x - v.x, dy = f.y - v.y; if (dx * dx + dy * dy < Q2) return true; }
    return false;
  }

  /* ---- why a driver is held, as the battle has it ---- */
  let UNITS      = null, UNITS_T = -1;
  function unitsById(sim     )                {
    if (!UNITS || UNITS_T !== sim.time || UNITS.sim !== sim) { UNITS = new Map(); UNITS.sim = sim; UNITS_T = sim.time; for (const u of sim.units || []) UNITS.set(u.id, u); }
    return UNITS;
  }
  function heldCause(sim     , R     , v     , now        )      {
    if (v.handDriven) return null;
    const c = v.traffic;
    if (c) return trafficCause(sim, R, v, c, now);
    const C = v.police;
    if (C) {
      /* with the siren going and somebody or something in the road: the siren yelps (sounders.ts) and he leans in with the horn */
      if (!C.siren) return null;
      const at = C.heldSince != null ? C.heldSince : C.hullSince;
      return at != null ? { why: 'police', at } : null;
    }
    const mw = v._menWait;
    if (mw && now - mw.seen < 1) return { why: 'men', at: mw.t };
    if (v.blockedBy != null && v.waitSince != null) {
      /* at one of his own side's, or a civilian's, that could move: not a wreck, an aircraft or the enemy */
      const o = M.byIdOf(sim, 'vehicles').get(v.blockedBy);
      if (!o || (o.team !== v.team && !o.civilian) || o.hp <= 0 || o.knockedOut || o.destroyed || o.derelict) return null;
      const A = v.askedWay, ask = !!A && A.id === o.id && now - A.at < 4;
      const why = String(v.intent || '').startsWith('Boxed in') ? 'boxed' : ask ? 'ask' : 'hull';
      return { why, at: ask ? A.at : v.waitSince };
    }
    return null;
  }
  function trafficCause(sim     , R     , v     , c     , now        )      {
    if (c.crashed || c.lost) return null;
    /* a man in his lane ahead that he has made out (traffic.js seeMen), within his few seconds of road: on his feet or
       lying there, so long as he could get out of the way (a man down hurt, or dead, is braked for, not hooted at) */
    if (c.mk && c.mk.size) {
      /* (within some 6 s of road: where his own braking for the man begins, so the blast is his warning and not a
         second one after he has braked) */
      const a = v.angle || 0, ca = DM.cos(a), sa = DM.sin(a), reach = clamp((c.vNow || 0) * 6 + 12, 30, 160), U = unitsById(sim);
      for (const [id, k] of c.mk) {
        if (k < .9) continue;
        const u = U.get(id);
        if (!u || !u.alive || u.thrown || u.mounted || u.incapacitated || (sim.conscious && u.vitals && !sim.conscious(u))) continue;
        const dx = u.x - v.x, dy = u.y - v.y, al = dx * ca + dy * sa - (c.len || 4.6) / 2, lat = Math.abs(-dx * sa + dy * ca);
        if (al > 0 && al < reach && lat < 2.2) return { why: 'man' };
      }
    }
    /* held behind a wreck in his lane (a crashed car of the traffic's, stood within 25 m ahead of his bumper; the wrecks
       gathered once a tick, so a jam of hundreds is not searched hundreds of times) */
    if ((c.vNow || 0) < 1 && R.wrecks.length) {
      const lanes = c.lcT >= 0 ? [c.from, c.lane] : [c.lane];
      for (const o of R.wrecks) {
        if (!o.crashed || o === c || o.st !== c.st || o.dir !== c.dir || !lanes.includes(o.lane)) continue;
        const d = (S.traffic && S.traffic.along ? S.traffic.along(c.st, c.s, o.s) : o.s - c.s) * c.dir - (o.len + c.len) / 2;
        if (d > -1 && d < 25) return { why: 'blocked' };
      }
    }
    return null;
  }

  /* ---- the hand: when he presses, how long, how often ---- */
  const band = (ab          , t        ) => ab[0] + (ab[1] - ab[0]) * t;
  function handOf(R     , key        , name     )      {
    let h = R.hand.get(key);
    if (!h) { h = { temper: M.hh(M.idn(String(name)), 4451), why: null, at: 0, n: 0, next: Infinity, seen: -1e9, busy: -1e9 }; R.hand.set(key, h); }
    return h;
  }
  /* the man at the wheel as the battle's driving knows him (driver.ts driverOf), his name keying his temper */
  function nameOf(sim     , v     , list        )      {
    if (list === 'transports') return 'convoy:' + v.id;
    const DR = root.CinderDriver;
    if (DR && DR.driverOf) { try { const w = DR.driverOf(sim, v); if (w && w.crew && w.name) return w.name; } catch (e) { /* no driver record */ } }
    const d = sim.stationCrew ? sim.stationCrew(v, 'Driver') : null;
    return d && d.name && d.name !== 'Driver' ? d.name : (v.crew && v.crew[0] && v.crew[0].name) || 'v' + v.id;
  }
  function driverAble(sim     , v     , list        )          {
    if (list === 'transports') return !v.driver || v.driver.able !== false;
    if (!v.crew || !v.crew.length) return !!v.ctl;
    const d = sim.stationCrew ? sim.stationCrew(v, 'Driver') : null;
    return !!d && (!sim.crewAble || sim.crewAble(d));
  }
  /* what this press is: a tap, two taps, a press, a lean on it */
  function pressOf(why        , n        , t        )         {
    if (n === 0) return why === 'ask' || why === 'police' ? 'double' : why === 'boxed' ? 'press' : why === 'man' ? 'lean' : why === 'cut' ? (t > .7 ? 'lean' : 'press') : 'tap';
    if (why === 'man') return 'lean';
    return t < .4 ? (n % 2 ? 'double' : 'tap') : t < .7 ? 'press' : 'lean';
  }
  /* sets the press's blasts down on the sounder from t; its end. Each blast a touch its own length (no hand presses
     twice alike), its pair's high note as the beep's second figure (the hearing's tone between the two) */
  function blasts(s     , D     , t        , kind        , temper        , n        )         {
    const f = s.f, f2 = f * (D.pair || 1), k = M.idn(s.key), w = (x        ) => x * (1 + .12 * (M.hh(k, 977 + n) - .5));
    const put = (at        , len        ) => { const L = +w(len).toFixed(3); s.ev.push([at, L, f, f2, null, 0]); return at + L; };
    if (kind === 'tap') return put(t, .12 + .1 * temper);
    if (kind === 'double') { put(t, .12); return put(t + .24, .13); }
    if (kind === 'press') return put(t, .45 + .5 * temper);
    return put(t, 1.2 + 1.6 * temper);
  }
  /* One driver's hand on one host: held for a reason, he presses when his temper says and goes on until it says stop. */
  function hand(sim     , R     , v     , list        , cause     , now        )       {
    const kinds = HORN_OF[v.vehicleClass] || (list === 'transports' ? HORN_OF.truck : null);
    if (!kinds) return;
    const key = 'hand:' + list + ':' + v.id, h = handOf(R, key, nameOf(sim, v, list));
    /* a hold lost for a moment and found again (a man in his way as he swerves, a lane read across) is the same hold */
    if (!cause) { if (h.why && now - h.seen > ROAD.grace) h.why = null; return; }
    h.seen = now;
    const at = cause.at != null ? cause.at : h.why === cause.why ? h.at : now;
    /* (a man in the road: the hand goes to the horn a reaction after he is made out, his own as the battle keeps it,
       driver.ts, and the press is set down at once, so that a driver who swerves past him has still sounded it) */
    const urgent = cause.why === 'man', react = v._dv && v._dv.react > 0 ? v._dv.react + ROAD.reach : null;
    if (h.why !== cause.why || at !== h.at) { h.why = cause.why; h.at = at; h.n = 0; h.next = at + (urgent && react != null ? react : band(ROAD.latency[cause.why], h.temper)); }
    if (h.n >= Math.round(band(ROAD.most[cause.why], h.temper)) || h.next > now + (urgent && h.n === 0 ? 3 : 2 * BEEP.every)) return;
    if (quiet(sim, R, v, now)) { ROAD.stats.quieted++; h.n = 99; return; }
    const kind = pressOf(cause.why, h.n, h.temper);
    /* a lorry's driver leans on the air horns, if the reservoirs can give them air */
    let dev = kinds[0];
    if (kinds[1] && kind === 'lean') { const q = R.air.get(list + ':' + v.id); if (!q || q.p > ROAD.air.accessory) dev = kinds[1]; }
    const D = BEEP.devices[dev];
    if (!D || !M.fits(sim, D) || !driverAble(sim, v, list)) { h.n = 99; return; }
    const Z = sizeOf(sim, v), s = mountOn(sim, list, dev + ':' + list + ':' + v.id, dev, v, hornAt(dev, Z.L, Z.H));
    if (v.civilian || v.traffic) s.team = null;
    /* (one hand, one horn: never a press over the last) */
    const t = Math.max(h.next, now + BEEP.every, h.busy + .15), end = blasts(s, D, t, kind, h.temper, h.n);
    if (dev === 'airLorry') { const q = R.air.get(list + ':' + v.id); if (q) q.p = Math.max(0, q.p - ROAD.air.draw * (end - t)); ROAD.stats.airBlasts++; }
    h.n++; h.busy = end; h.next = end + band(ROAD.gap[cause.why], h.temper);
    ROAD.stats.presses++;
    if (ROAD.trace) ROAD.trace.push([+t.toFixed(2), v.vehicleClass, v.id, cause.why, kind, +(end - t).toFixed(2), dev, +h.temper.toFixed(2)]);
  }
  /* A civilian made to brake harder than he would by choice: one blast at whoever did it, if he is the sort (once in 9 s) */
  function cutBlast(sim     , R     , v     , c     , now        )       {
    if (!(c.acc < -ROAD.cutBrake) || !((c.vNow || 0) > 3) || c.crashed || v.handDriven) return;
    const last = R.cut.get(v.id);
    if (last != null && now - last < ROAD.gap.cut[0]) return;
    R.cut.set(v.id, now);
    const h = handOf(R, 'hand:vehicles:' + v.id, nameOf(sim, v, 'vehicles'));
    if (h.temper < ROAD.cutTemper || h.why) return;
    const kinds = HORN_OF[v.vehicleClass], D = kinds && BEEP.devices[kinds[0]];
    if (!D || !M.fits(sim, D)) return;
    const Z = sizeOf(sim, v), s = mountOn(sim, 'vehicles', kinds[0] + ':vehicles:' + v.id, kinds[0], v, hornAt(kinds[0], Z.L, Z.H));
    s.team = null;
    const t = Math.max(now + BEEP.every, now + band(ROAD.latency.cut, h.temper), h.busy + .15), kind = pressOf('cut', 0, h.temper), end = blasts(s, D, t, kind, h.temper, 0);
    h.busy = end;
    ROAD.stats.presses++;
    if (ROAD.trace) ROAD.trace.push([+t.toFixed(2), v.vehicleClass, v.id, 'cut', kind, +(end - t).toFixed(2), kinds[0], +h.temper.toFixed(2)]);
  }
  /* what the road keeps of hosts that have left the battle (the traffic's cars go by in their thousands) let go, now and then */
  function prune(sim     , R     , now        )       {
    if (now - (R.prunedAt || 0) < 10) return;
    R.prunedAt = now;
    const ids = new Set();
    for (const v of sim.vehicles || []) ids.add('vehicles:' + v.id);
    for (const t of sim.transports || []) ids.add('transports:' + t.id);
    for (const k of R.hand.keys()) if (!ids.has(k.slice(5))) R.hand.delete(k);
    for (const k of R.air.keys()) if (!ids.has(k)) R.air.delete(k);
    for (const m of [R.cab, R.cut]) for (const k of m.keys()) if (!ids.has('vehicles:' + k)) m.delete(k);
  }
  function hornsRead(sim     , dt        , ta        , now        )       {
    const R = roadOf(sim), T = sim._traffic;
    prune(sim, R, now);
    R.wrecks = T && T.cars ? T.cars.filter((c     ) => c.crashed) : [];
    for (const v of sim.vehicles || []) {
      if (!HORN_OF[v.vehicleClass]) continue;
      if (gone(v) || v.departed) { R.hand.delete('hand:vehicles:' + v.id); continue; }
      hand(sim, R, v, 'vehicles', heldCause(sim, R, v, now), now);
      if (v.traffic) cutBlast(sim, R, v, v.traffic, now);
    }
    for (const t of sim.transports || []) {
      if (t.aircraft || t.boat || t.landingCraft || t.departed || !(t.hp > 0)) continue;
      const cause = t.blockedSince != null ? { why: 'men', at: t.blockedSince } : t.heldSince != null ? { why: 'hull', at: t.heldSince } : null;
      hand(sim, R, t, 'transports', cause, now);
    }
  }
  BEEP.readers.push({ name: 'road.horns', when: (sim     ) => !!((sim.vehicles && sim.vehicles.length) || (sim.transports && sim.transports.length)), read: hornsRead });

  /* ---- the car alarms ------------------------------------------------------------------------------------------- */
  /* The parked cars, once a battle: the town's records (town-raise.js) and the war map's bodies (war-battle.js parkCar),
     each with its body and its block, its front (the block's end), whether an alarm is armed and which kind; a grid of
     them for what happens near. */
  function carsOf(sim     , R     )        {
    if (R.cars && R.carsOf === (sim.townCars || null)) return R.cars;
    const out        = [], byObj = new Map(), grid = new Map(), A = ROAD.alarm, live = S.townLive && S.townLive.car ? S.townLive.car.alarm : .4;
    const add = (key        , body     , eng     , armed         ) => {
      const x = body.x, y = body.y, k = M.idn(key) ^ (sim.seed | 0);
      const car      = { key, body, eng, x, y, z: (sim.heightAt ? sim.heightAt(x, y) || 0 : 0) + .55, yaw: eng ? DM.atan2(eng.y - y, eng.x - x) : 0,
        armed, siren: M.hh(k, 6551) < A.siren, rate: 1 + .1 * (M.hh(k, 6553) * 2 - 1), len: A.cycle[0] + (A.cycle[1] - A.cycle[0]) * M.hh(k, 6557),
        hpB: body.hp || 0, hpE: eng ? eng.hp || 0 : 0, eng0: eng ? eng.hp || 0 : 0, count: 0, until: -1, upTo: 0, t0: 0, kick: 0, by: null, warnAt: -1e9, dead: false,
        /* (What sets it off 7.318) a siren with its own battery; its supply cut; its fire and the horn's short in it (each car its own);
           the body's long axis and half sizes, for its lamps */
        backup: M.hh(k, 6563) < A.backup, cut: false, gone: false, fireAt: null, shortAfter: A.short.after[0] + (A.short.after[1] - A.short.after[0]) * M.hh(k, 6569),
        shortLast: A.short.last[0] + (A.short.last[1] - A.short.last[0]) * M.hh(k, 6571), shortTo: null, shortUp: 0, shortN: 0, asSiren: false, why: null, last: null,
        ux: 1, uy: 0, hl: 2, hw: .7 };
      { const along = (body.w || 0) >= (body.d || 0), a = (body.yaw || 0) + (along ? 0 : Math.PI / 2); car.ux = DM.cos(a); car.uy = DM.sin(a); car.hl = Math.max(body.w || 4, body.d || 4) / 2 - .06; car.hw = Math.max(.3, Math.min(body.w || 1.7, body.d || 1.7) / 2 - .2); }
      out.push(car); byObj.set(body.id, car); if (eng) byObj.set(eng.id, car);
      const g = Math.floor(x / A.cell) + ',' + Math.floor(y / A.cell);
      (grid.get(g) || grid.set(g, []).get(g)).push(car);
    };
    /* (a town's record keeps its things by id once the town is raised, town-raise.js: its solids before) */
    let ids      = null;
    const thing = (o     ) => { if (o && typeof o === 'object') return o; if (!ids) { ids = new Map(); for (const q of sim.objects || []) if (q) ids.set(q.id, q); } return ids.get(o) || null; };
    for (const r of sim.townCars || []) {
      const so = (r.solids || r.objects || []).map(thing).filter(Boolean), body = so.find((o     ) => o.carBody) || so[0], eng = so.find((o     ) => o.engine) || null;
      if (body) add('alarm:c' + r.id, body, eng, r.alarm === 1);
    }
    /* the war map's parked cars, which keep no record: a body and the engine block laid at one of its ends */
    const seen = new Set(byObj.keys());
    for (const o of sim.objects || []) {
      if (!o || !o.carBody || o.fixture !== 'car' || seen.has(o.id) || o.car !== undefined) continue;
      let eng = null;
      for (const e of sim.objects) if (e && e.engine && e.fixture === 'engine' && !seen.has(e.id) && Math.abs(e.x - o.x) < 3 && Math.abs(e.y - o.y) < 3) { eng = e; break; }
      if (eng) seen.add(eng.id);
      add('alarm:o' + o.id, o, eng, M.hh(M.idn('o' + o.id) ^ (sim.seed | 0), 6547) < live);
    }
    R.cars = out; R.carsOf = sim.townCars || null; R.byObj = byObj; R.grid = grid;
    return out;
  }
  function carsNear(R     , x        , y        , r        , f                             )       {
    if (!R.grid) return;
    const C = ROAD.alarm.cell, x0 = Math.floor((x - r) / C), x1 = Math.floor((x + r) / C), y0 = Math.floor((y - r) / C), y1 = Math.floor((y + r) / C);
    for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) {
      const L = R.grid.get(gx + ',' + gy); if (!L) continue;
      for (const c of L) { const d = Math.hypot(c.x - x, c.y - y); if (d <= r) f(c, d); }
    }
  }
  /* a jolt felt: 1 a knock (an aftermarket sensor's first stage), 2 a blow; by a man (his side) or not.
     (What sets it off 7.318) WHAT EACH KIND FEELS. An aftermarket alarm has a shock sensor on the body, and anything that
     shakes the car is felt: a round, a wave, a report close by, a man climbing over. A factory alarm has none. It watches
     its doors, bonnet and boot and the air in the cabin (an ultrasonic sensor), and UN R116 6.3.1.2.1 has it stay silent
     for a blow of up to 4.5 J on the body or the glass: so it sounds for a round through the body (the cabin opened), for
     a wave strong enough to break or bow the glass (EST A.cabin kPa on it), and for a fire inside, and not for a report,
     a knock, a round into the engine bay or a man going over the bonnet. `cause`: 'body', 'block', 'wave' (with its kPa),
     'report', 'man', 'fire', 'cut' (its supply cut: a siren with its own battery sounds for that). */
  function kick(c     , stage        , by     , now        , cause        , kPa         )       {
    if (!c.armed || c.dead || stage <= 0) return;
    if (!c.siren) {
      if (cause === 'wave') { if (!((kPa || 0) >= ROAD.alarm.cabin)) return; stage = 2; }
      else if (cause !== 'body' && cause !== 'fire') return;
    }
    if (stage > c.kick || (stage === c.kick && by != null)) { c.kick = stage; c.by = by; c.kickAt = now; c.why = cause; }
  }
  /* What a burst's wave puts on the panels: the battle's own overpressure law (blast-throw.js, Kinney and Graham) at the
     car, for the burst's charge; the distances where it falls to the two stages, found once */
  const Zof      = {};
  function zFor(kPa        )         {
    if (Zof[kPa] != null) return Zof[kPa];
    const T = S.blastThrowModel; if (!T || !T.overpressure) return 0;
    let lo = .05, hi = 5000;
    for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (T.overpressure(m) > kPa) lo = m; else hi = m; }
    return (Zof[kPa] = lo);
  }
  function blastFelt(sim     , p     )       {
    const R = sim.beeps && sim.beeps.road, T = S.blastThrowModel;
    if (!ROAD.on || !BEEP.on || !R || !R.cars || !T || !T.overpressure || !T.charge || !p) return;
    const k = clamp(p.blastScale || 1, .15, 6), W = T.charge.coefficient * Math.pow(Math.max(.1, k), T.charge.exponent), cw = Math.cbrt(W), A = ROAD.alarm;
    carsNear(R, p.x, p.y, zFor(A.warn) * cw, (c     , d        ) => {
      const Ps = T.overpressure(Math.max(.4, d) / cw);
      kick(c, Ps >= A.full ? 2 : Ps >= A.warn ? 1 : 0, null, sim.time, 'wave', Ps);
    });
  }
  /* What a report close by puts on them: its peak at a metre (sound-level.js: the report's tenth-of-a-second level and
     its short-report difference back on), spread over the distance */
  function shotFelt(sim     , type        , p     )       {
    const R = sim.beeps && sim.beeps.road;
    if (!ROAD.on || !BEEP.on || !R || !R.cars || !R.cars.length || !p || !sim.soundSourceLevel) return;
    const SL = S.soundLevelModel, s = sim.soundSourceLevel(type, { x: p.x, y: p.y, indoor: p.indoor });
    if (!s || s.indoor) return;
    const peak = s.L1 + (type === 'rifle' || type === 'mg' ? (SL && SL.shortReport) || 13 : 0) - (p.suppressor ? (SL && SL.suppressor) || 24 : 0);
    const Lw = 20 * log10(ROAD.alarm.warn * 1000 / 20e-6), Lf = 20 * log10(ROAD.alarm.full * 1000 / 20e-6);
    const r = Math.pow(10, (peak - Lw) / 20);
    if (!(r > .5)) return;
    carsNear(R, p.x, p.y, Math.min(r, 400), (c     , d        ) => { const L = peak - 20 * log10(Math.max(.5, d)); kick(c, L >= Lf ? 2 : L >= Lw ? 1 : 0, null, sim.time, 'report'); });
  }
  const baseBlast = P.blast, baseSound = P.sound;
  if (baseBlast) P.blast = function (           p     ) { const r = baseBlast.apply(this, arguments       ); blastFelt(this, p); return r; };
  if (baseSound) P.sound = function (           type     , p     ) {
    const r = baseSound.apply(this, arguments       );
    if (type === 'rifle' || type === 'mg' || type === 'cannon') shotFelt(this, type, p);
    return r;
  };
  /* its alarm's sounder off, and its 12 V with it when `dead` */
  function hush(st     , c     , dead         )       {
    const s = st.byKey.get(c.key);
    if (s) { M.stop(s); if (dead) s.dead = true; }
    c.until = -1; if (dead) c.dead = true;
  }
  function alarmsRead(sim     , dt        , ta        , now        )       {
    const R = roadOf(sim), cars = carsOf(sim, R), A = ROAD.alarm, Dh = BEEP.devices.alarmHorn, Ds = BEEP.devices.alarmSiren;
    if (!cars.length) return;
    const okH = M.fits(sim, Dh), okS = M.fits(sim, Ds), st = M.stateOf(sim);
    /* a man going over one: his weight on it (traverse.js: the crossing's place on the object, slot / 64 its id) */
    const TV = sim._tvS;
    if (TV && TV.crossers && TV.crossers.size) {
      const U = unitsById(sim);
      for (const id of TV.crossers) {
        const u = U.get(id), tv = u && u._tv;
        if (!tv || !tv.go || tv.slot == null) continue;
        const c = R.byObj.get(Math.floor(tv.slot / 64));
        if (c) kick(c, 2, u.team != null ? u.team : null, now, 'man');
      }
    }
    for (const c of cars) {
      if (c.gone) continue;
      /* (What sets it off 7.318) WHAT ENDS IT, besides its own 25 to 30 s and its ten times. The car broken up: nothing
         left to sound. */
      if (!(c.body.hp > 0)) { c.gone = true; hush(st, c, true); const h = st.byKey.get(c.key + ':short'); if (h) { M.stop(h); h.dead = true; } continue; }
      /* ITS 12 V GONE. The battery and the fuse box are in the engine bay, beside the block: with the block shot to
         under A.supply of what it was (EST), the car has no supply. A factory alarm and its horn are dead with it. An
         aftermarket siren with its own battery (EST A.backup of them) takes the cut for a thief's and sounds, on its own
         cell, with no lamps. */
      if (c.eng && !c.cut && (c.eng.hp || 0) < c.eng0 * A.supply) {
        c.cut = true; ROAD.stats.cut++;
        if (c.armed && !c.dead && c.siren && c.backup) kick(c, 2, null, now, 'cut'); else hush(st, c, true);
      }
      /* THE CAR ON FIRE (fire.ts: a car burns as a car). The heat and smoke in the cabin set an armed alarm off at once.
         Then the loom's insulation burns through, the horn's feed shorts to live and the horn sounds by itself, armed or
         not, in fits as the wires touch and part (a known thing of car fires; EST from A.short.after s into the fire, for
         A.short.last s, each car its own), until the battery or the wire is gone; after that the car has no supply. */
      if (c.body.burning) {
        if (c.fireAt == null) { c.fireAt = now; ROAD.stats.carFires++; kick(c, 2, null, now, 'fire'); }
        if (!c.cut && okH && now - c.fireAt >= c.shortAfter) {
          if (c.shortTo == null) { c.shortTo = now + c.shortLast; c.shortUp = now + BEEP.every; c.shortN = 0; hush(st, c, true); ROAD.stats.shorts++; }
          const h = M.sounder(sim, c.key + ':short', 'alarmHorn', { t: 'car', id: c.key });
          h.x = c.x; h.y = c.y; h.z = c.z; h.yaw = c.yaw; h.indoor = false; h.team = null;
          const to = Math.min(c.shortTo, now + 2 * BEEP.every), k = M.idn(c.key);
          while (c.shortUp < to) {
            const len = Math.min(c.shortTo - c.shortUp, .5 + 2.5 * M.hh(k, 6601 + c.shortN)), gap = .18 * M.hh(k, 7603 + c.shortN) * M.hh(k, 8609 + c.shortN);
            h.ev.push([c.shortUp, +len.toFixed(3), h.f, h.f * (Dh.pair || 1), null, 0]); c.shortUp += len + gap; c.shortN++;
          }
          if (now >= c.shortTo) c.cut = true;
        }
      }
      if (!c.armed || c.dead) continue;
      /* a round in its body, or in its block (ballistics.js takes the hp of the thing it strikes) */
      const hb = c.body.hp || 0, he = c.eng ? c.eng.hp || 0 : 0;
      if (hb < c.hpB - 1e-9) kick(c, 2, null, now, 'body');
      if (he < c.hpE - 1e-9) kick(c, 2, null, now, 'block');
      c.hpB = hb; c.hpE = he;
      const siren = c.siren && okS, D = siren ? Ds : Dh;
      if (!siren && !okH) { c.kick = 0; continue; }
      const sounding = c.until > now;
      if (c.kick && !sounding) {
        if (c.kick >= 2 && c.count < A.most) {
          /* a cycle: 25 to 30 s of it (its own), from now (a horn's pulses set down a tick ahead, a siren's loop at once) */
          c.count++; c.t0 = siren ? now : now + BEEP.every; c.until = c.t0 + c.len; c.upTo = c.t0; c.asSiren = siren; c.last = c.why; ROAD.stats.alarms++;
          const s = M.sounder(sim, c.key, siren ? 'alarmSiren' : 'alarmHorn', { t: 'car', id: c.key });
          s.x = c.x; s.y = c.y; s.z = c.z; s.yaw = c.yaw; s.indoor = false; s.team = c.by;
          if (siren) { s.mode = A.tones[0]; s.on = false; M.start(sim, s, c.t0); }
        } else if (c.kick === 1 && c.siren && okS && now - c.warnAt > A.rearm) {
          /* the first stage: a few chirps */
          c.warnAt = now;
          const s = M.sounder(sim, c.key + ':chirp', 'alarmChirp', { t: 'car', id: c.key });
          s.x = c.x; s.y = c.y; s.z = c.z; s.yaw = c.yaw; s.indoor = false; s.team = null;
          for (let i = 0; i < A.chirps; i++) s.ev.push([now + BEEP.every + i * A.chirpEvery, .06, s.f, s.f, null, 0]);
          ROAD.stats.chirps++;
        }
      }
      c.kick = 0;
      const s = st.byKey.get(c.key);
      if (!s) continue;
      if (c.until > now) {
        if (siren) { const k = Math.floor(Math.max(0, now - c.t0) / A.tone) % A.tones.length; s.mode = A.tones[k]; }
        else {
          /* its horn pulsed, on as long as off, at its own rate: the pulses of the next two ticks set down */
          const T = 1 / (A.pulse * c.rate), to = Math.min(c.until, now + 2 * BEEP.every);
          let t = c.upTo;
          while (t < to) { s.ev.push([t, +(T / 2).toFixed(3), s.f, s.f * (Dh.pair || 1), null, 0]); t += T; }
          c.upTo = t;
        }
      } else if (s.on) M.stop(s);
    }
  }
  /* (What sets it off 7.318) THE LAMPS. An alarm is seen as it is heard (UN R116 6.3.3: an optical alarm by the direction
     indicators, 2 +/- 1 Hz, on as long as off). A factory alarm's four indicators are lit with each pulse of its horn, by
     the same relay; an aftermarket one flashes them from its own flasher (EST A.flash a second, the unit's own rate) and
     blinks them with each warning chirp. They take the car's own supply: none with its 12 V gone, a siren on its own cell
     sounding dark. Amber, a 21 W bulb behind its lens (EST A.lamp cd; UN R6 has an indicator between 50 and 1000). */
  BEEP.lampers.push((sim     , now        , out       ) => {
    const R = sim.beeps && sim.beeps.road, A = ROAD.alarm;
    if (!ROAD.on || !R || !R.cars) return;
    for (const c of R.cars) {
      if (!c.armed || c.cut || c.gone) continue;
      let lit = false;
      if (c.until > now && now >= c.t0 && !c.dead) { const T = 1 / ((c.asSiren ? A.flash : A.pulse) * c.rate); lit = (now - c.t0) % T < T / 2; }
      else { const t = now - c.warnAt - BEEP.every; lit = c.siren && t >= 0 && t < A.chirps * A.chirpEvery && t % A.chirpEvery < .06; }
      if (!lit) continue;
      for (const e of [-1, 1]) for (const s of [-1, 1])
        out.push({ x: c.x + c.ux * e * c.hl - c.uy * s * c.hw, y: c.y + c.uy * e * c.hl + c.ux * s * c.hw, z: c.z + .15, cd: A.lamp, rgb: [1, .62, .12], size: .2, kind: 'indicator' });
    }
  });
  BEEP.readers.push({ name: 'road.alarms', when: (sim     ) => !!((sim.townCars && sim.townCars.length) || (sim.objects && sim.objects.length)), read: alarmsRead });

  /* ---- the cab ------------------------------------------------------------------------------------------------- */
  const CAB_OF      = { saloon: 1, van: 1, patrolcar: 1 };
  /* the clear distance behind the bumper (m) as its sensors find it: the first echo along three lines back from the
     bumper's left, middle and right (each sensor's beam), off another hull, a man (standing or down) or a thing of the
     battle's within the band of heights the sensors see; Infinity when nothing is within reach */
  function rearClear(sim     , v     )         {
    const K = ROAD.park, Z = sizeOf(sim, v), a = v.angle || 0, ca = DM.cos(a), sa = DM.sin(a), half = Z.L / 2;
    const bx = v.x - ca * half, by = v.y - sa * half, lats = [-(Z.W / 2 - .2), 0, Z.W / 2 - .2];
    const gz = sim.heightAt ? sim.heightAt(bx, by) || 0 : 0, z0 = gz + K.low, z1 = gz + K.high;
    const hulls        = [], men        = [];
    for (const o of sim.vehicles || []) if (o !== v && !o.editorRemoved && !o.departed && Math.abs(o.x - bx) < 14 && Math.abs(o.y - by) < 14) hulls.push(o);
    for (const u of sim.units || []) if (!u.mounted && !u.editorRemoved && Math.abs(u.x - bx) < K.reach + 2 && Math.abs(u.y - by) < K.reach + 2) men.push(u);
    const back = { x: bx - ca * K.reach, y: by - sa * K.reach };
    let things        = [];
    try { things = sim.collisionCandidates ? sim.collisionCandidates({ x: bx, y: by }, back) : []; } catch (e) { things = []; }
    const inBox = (o     , x        , y        , w        , d        , yaw        ) => {
      let dx = x - o.x, dy = y - o.y;
      if (yaw) { const c = DM.cos(-yaw), s = DM.sin(-yaw), rx = dx * c - dy * s, ry = dx * s + dy * c; dx = rx; dy = ry; }
      return Math.abs(dx) <= w / 2 && Math.abs(dy) <= d / 2;
    };
    for (let r = 0; r <= K.reach; r += K.step) {
      for (const l of lats) {
        const x = bx - ca * r - sa * l, y = by - sa * r + ca * l;
        for (const o of hulls) { const C = sizeOf(sim, o); if (inBox(o, x, y, C.L, C.W, o.angle || 0)) return r; }
        for (const u of men) if (Math.hypot(u.x - x, u.y - y) < (u.alive && u.posture !== 'prone' ? .25 : .35)) return r;
        for (const o of things) {
          if (!o || o === v || o.vehicle || !(o.hp > 0) || o.editorRemoved) continue;
          const oz = o.z || 0;
          if (oz > z1 - gz || oz + (o.h || 0) < z0 - gz) continue;
          if (inBox(o, x, y, o.w || 0, o.d || 0, o.yaw || 0)) return r;
        }
      }
    }
    return Infinity;
  }
  /* a crashed car's hazards and a lane change's indicator: the flasher's relay, its tick and tock set down a tick ahead
     at its own rate, from when it was switched on (so the lamps drawn and the clicks heard keep step) */
  function flasherOf(sim     , R     , v     , now        , key        , cabDev     )       {
    const st = M.stateOf(sim), c = v.traffic, K = ROAD.cab, Df = BEEP.devices.flasher;
    let on = false, from = 0;
    if ((v.crashed || (c && c.crashed)) && !gone(v)) { on = true; from = (c && c.crashed ? c.crashed : cabDev.crashSeen != null ? cabDev.crashSeen : (cabDev.crashSeen = now)) + K.hazardAfter; }
    else if (c && c.lcT >= 0 && c.from !== c.lane && !gone(v)) { on = true; from = c.lcT; }
    let s = st.byKey.get(key);
    if (!on || !M.fits(sim, Df)) { if (s && s.on) M.stop(s); return; }
    if (!s) { const Z = sizeOf(sim, v); s = SM.mount(sim, key, 'flasher', v, [Z.L * .12, .35 * Z.side, .85]); }
    if (!s.on || Math.abs(s.t0 - from) > 1e-6) { s.on = true; s.t0 = from; s.upTo = from; }
    const T = 60 / K.flashPerMin * (s.ts || 1), to = now + 2 * BEEP.every;
    let k = Math.max(0, Math.ceil((s.upTo - s.t0) / T - 1e-9));
    for (; s.t0 + k * T < to; k++) {
      const t = s.t0 + k * T;
      if (t >= now) { s.ev.push([t, .04, Df.f, Df.f, null, 0]); s.ev.push([t + K.duty * T, .04, Df.f, Df.f, 'open', 0]); ROAD.stats.relayTicks++; }
    }
    s.upTo = s.t0 + k * T;
  }
  function cabRead(sim     , dt        , ta        , now        )       {
    const R = roadOf(sim), st = M.stateOf(sim), K = ROAD.cab, Dc = BEEP.devices.doorChime, Dp = BEEP.devices.parkAid, PK = ROAD.park;
    const chimeFits = M.fits(sim, Dc), parkFits = M.fits(sim, Dp);
    for (const v of sim.vehicles || []) {
      if (!CAB_OF[v.vehicleClass]) continue;
      let q = R.cab.get(v.id);
      if (gone(v) || v.departed) {
        for (const k of ['chime:', 'park:']) { const s = st.byKey.get(k + v.id); if (s && s.on) M.stop(s); }
        if (q) flasherOf(sim, R, v, now, 'flash:' + v.id, q);
        continue;
      }
      if (!q) { q = { openSince: null, crashSeen: null }; R.cab.set(v.id, q); }
      const b = v._ch, eng = !!(b && b.eng && b.eng.on), sp = Math.abs(v.speedSigned != null ? v.speedSigned : v.speedNow || 0);
      /* the door chime: a door off its latch with the engine running */
      let open = false;
      if (v.doors) for (const d of v.doors) if (d && (d.latch === 'free' || d.latch === 'ajar')) { open = true; break; }
      if (open) { if (q.openSince == null) q.openSince = now; } else q.openSince = null;
      const chime = chimeFits && eng && open && (sp > K.moving || now - q.openSince < K.atStand);
      let s = st.byKey.get('chime:' + v.id);
      if (chime) {
        if (!s) { const Z = sizeOf(sim, v); s = SM.mount(sim, 'chime:' + v.id, 'doorChime', v, [Z.L * .12, .35 * Z.side, .9]); }
        s.team = null; s.hull = open ? K.openHull : null;
        if (!s.on) { M.start(sim, s, now + BEEP.every); ROAD.stats.chimes++; }
      } else if (s && s.on) M.stop(s);
      /* the flasher */
      flasherOf(sim, R, v, now, 'flash:' + v.id, q);
      /* the parking sensors, reversing slowly with the engine on */
      const rev = (v.ctl && v.ctl.dir === -1) || !!v.reversing || (v.speedSigned != null && v.speedSigned < -.05);
      let p = st.byKey.get('park:' + v.id), zone = null;
      if (parkFits && eng && rev && sp < PK.top) {
        const d = rearClear(sim, v);
        for (const z of PK.zones) if (d < z[0]) { zone = z[1]; break; }
      }
      if (zone) {
        if (!p) { const Z = sizeOf(sim, v); p = SM.mount(sim, 'park:' + v.id, 'parkAid', v, [Z.L * .12, .1 * Z.side, .9]); }
        p.team = null; p.hull = open ? K.openHull : null; p.mode = zone;
        if (!p.on) { M.start(sim, p, now); ROAD.stats.parkOn++; }
      } else if (p && p.on) M.stop(p);
    }
  }
  BEEP.readers.push({ name: 'road.cab', when: (sim     ) => !!(sim.vehicles && sim.vehicles.length), read: cabRead });
  /* (for the drawing) whether a vehicle's flasher has its lamps lit now: its relay closed, from its own switching-on at its
     own rate; null when it has no flasher going (the drawing keeps its own blink then) */
  ROAD.lit = function (sim     , v     )      {
    const st = sim && sim.beeps, s = st && st.byKey.get('flash:' + v.id);
    if (!s || !s.on) return null;
    const T = 60 / ROAD.cab.flashPerMin * (s.ts || 1), ph = ((sim.time - s.t0) / T) % 1;
    return sim.time >= s.t0 && ph < ROAD.cab.duty;
  };

  /* ---- the air ------------------------------------------------------------------------------------------------- */
  /* air-braked: the chassis's own rule (chassis.js linePressure: wheeled, 9 t and more, with an engine to drive a
     compressor; a trailer takes its tractor's air and warns nobody), or the 3-tonner's air servo (EST) */
  function airKind(v     )      {
    const b = v && v._ch;
    if (!b || b.tracks || !b.eng || !b.wheels || !b.wheels.length) return null;
    if (b.m >= 9000) return 'full';
    return v.vehicleClass === 'lorry' ? 'servo' : null;
  }
  function airStep(sim     , dt        )       {
    const R = roadOf(sim), A = ROAD.air;
    if (!(dt > 0)) return;
    for (const e of R.airList) {
      const v = e.v, b = v._ch;
      if (!b) continue;
      let q = R.air.get(e.key);
      if (!q) {
        /* at the battle's start a lorry with its engine running has its air, and so has a crash tender, kept charged at
           its bay by the station's air line for a turn-out at once (EST, as fire stations keep theirs); one stood empty
           has stood a while, an hour or a night (EST: unknown, a share between) */
        const stood = !(b.eng && b.eng.on) && (v.placeEmpty || !b.ctl) && v.vehicleClass !== 'tender';
        q = { p: stood ? A.stood[0] + (A.stood[1] - A.stood[0]) * M.hh(M.idn(e.key) ^ (sim.seed | 0), 6563) : A.start, bp: b.bp || 0, gov: false, kind: e.kind };
        R.air.set(e.key, q);
      }
      /* each rise of the brakes' line pressure fills the chambers from the reservoirs */
      const bp = b.bp || 0;
      if (bp > q.bp) q.p -= q.p * (bp - q.bp) * (q.kind === 'servo' ? A.servo : A.full);
      q.bp = bp;
      /* the compressor, loaded by its governor, its delivery with the engine's speed and against the pressure */
      const E = b.eng;
      if (E && E.on) {
        if (q.gov && q.p >= A.cutOut) q.gov = false; else if (!q.gov && q.p <= A.cutIn) q.gov = true;
        if (q.gov) q.p += A.build * clamp(E.w / (E.wMax || 1), .15, 1) * (1.6 - q.p / A.cutOut) / (1.6 - A.at / A.cutOut) * dt;
      }
      q.p = clamp(q.p - A.leak * dt, 0, A.cutOut);
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'beeps.road.air', reads: ['vehicles', 'transports'], writes: ['beeps'],
    when: (sim     ) => ROAD.on && BEEP.on && !!(sim.beeps && sim.beeps.road && sim.beeps.road.airList.length),
    run(sim     , dt        ) { airStep(sim, dt); },
  });
  function airRead(sim     )       {
    const R = roadOf(sim), A = ROAD.air, st = M.stateOf(sim), D = BEEP.devices.lowAir, fit = M.fits(sim, D);
    R.airList.length = 0;
    const look = (v     , list        ) => {
      const kind = airKind(v); if (!kind) return;
      const key = list + ':' + v.id;
      R.airList.push({ v, key, kind, list });
      const q = R.air.get(key); if (!q) return;
      /* its ignition on: somebody at its controls as the chassis has it (chassis.js controlsOf: nobody aboard, none), or its
         engine running */
      const b = v._ch, ign = !!(b.ctl || (b.eng && b.eng.on)) && !gone(v);
      let s = st.byKey.get('lowair:' + key);
      if (q.buzz ? q.p > A.clear : q.p < A.warn) q.buzz = !q.buzz;
      if (fit && ign && q.buzz) {
        if (!s) { const Z = sizeOf(sim, v); s = mountOn(sim, list, 'lowair:' + key, 'lowAir', v, [Z.L / 2 - 1.2, .3 * Z.side, Z.H * .6]); }
        s.team = null;
        if (!s.on) { M.start(sim, s, sim.time); ROAD.stats.lowAir++; }
      } else if (s && s.on) M.stop(s);
    };
    for (const v of sim.vehicles || []) if (!v.editorRemoved && !v.departed) look(v, 'vehicles');
    for (const t of sim.transports || []) if (!t.departed && !t.aircraft && !t.boat && !t.landingCraft) look(t, 'transports');
  }
  BEEP.readers.push({ name: 'road.air', when: (sim     ) => !!((sim.vehicles && sim.vehicles.length) || (sim.transports && sim.transports.length)), read: airRead });
  /* (for whoever measures) a host's reservoir pressure, psi, or null */
  ROAD.airOf = (sim     , v     , list         ) => { const R = sim.beeps && sim.beeps.road, q = R && R.air.get((list || 'vehicles') + ':' + v.id); return q ? q.p : null; };

  /* ---- the crash tender's siren --------------------------------------------------------------------------------- */
  function tenderRead(sim     , dt        , ta        , now        )       {
    const AIR = sim.airbase, D = BEEP.devices.tenderSiren, K = ROAD.tender;
    if (!AIR || !AIR.tenders || !M.fits(sim, D)) return;
    const st = M.stateOf(sim), C = AIR.crash, B = C && C.p && C.p.base;
    for (const T of AIR.tenders) {
      const v = T && T.v; if (!v) continue;
      const key = 'tsiren:' + v.id;
      let s = st.byKey.get(key);
      const toHer = !!C && C.tender === T && C.kind !== 'practice' && (C.state === 'toher' || (C.state === 'standby' && !!B && B.phase === 'stuck'));
      const run = toHer && !gone(v) && ((v.path && v.path.length) || Math.abs(v.speedSigned || 0) > 1);
      if (!run) { if (s && s.on) M.stop(s); continue; }
      const Z = sizeOf(sim, v);
      s = SM.mount(sim, key, 'tenderSiren', v, [Z.L / 2 - .3, 0, 1.15]);
      const sp = Math.abs(v.speedSigned != null ? v.speedSigned : v.speedNow || 0), want = sp < K.slow ? 'yelp' : 'wail';
      if (!s.mode) { s.mode = want; s.modeAt = now; }
      else if (s.mode !== want && now - (s.modeAt || -1e9) >= K.dwell) { s.mode = want; s.modeAt = now; }
      if (!s.on) { M.start(sim, s, now); ROAD.stats.tenderRuns++; }
    }
  }
  BEEP.readers.push({ name: 'road.tender', when: (sim     ) => !!sim.airbase, read: tenderRead });

  ROAD.math = { r28, atA, rearClear, carsOf, zFor, heldCause, pressOf, quiet, airStep, roadOf };
})(typeof globalThis !== 'undefined' ? globalThis : this);
