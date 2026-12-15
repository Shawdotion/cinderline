/* beeps.ts (Beeps 7.260): the sounders. Every beep, chirp, tone and alarm in the battle is made by the thing that beeps,
   when the world gives it cause, and is heard by whoever it reaches.

   A beep is a small electric drive pushed through something that rings. Until now the battle had none: the 172's
   warning unit and a station's Morse were plain tones in the page, heard by the player in that one seat, and nothing
   else in the world made a sound of that kind. Here every beeper is a thing of the battle, fitted where its world fits
   one, sounding for the reason it would.

     THE SOUNDER      what turns the drive into sound (BEEP.transducers). A piezo bender (a brass disc with a ceramic
                      layer, clamped at its rim in a small housing) rings at its plate's resonance f0 with a sharpness Q;
                      a magnetic buzzer (an iron diaphragm pulled by a coil) the same, and since its pull goes as the
                      square of the field it adds the drive's second harmonic; a horn's driver; a small loudspeaker or an
                      earpiece, which pass the circuit's own waveform within their band. Each takes tau = Q / (pi f0) to
                      ring up and to die away: 2.5 ms for a smoke alarm's horn, 1 ms for a magnetic buzzer, the click
                      at each end of a beep. The page renders every beep from these (gunaudio.js renderBeep).
     THE DEVICE       what is fitted to what, with the level and the pattern its standard asks of it (BEEP.devices,
                      BEEP.patterns): a smoke alarm's horn, 85 dB(A) at 3 m (UL 217), in the temporal-three (NFPA 72,
                      ISO 8201: three half-second beeps, then a second and a half's rest); a lorry's reversing alarm,
                      97 dB(A) at 1.2 m and 60 to 120 pulses a minute (SAE J994, type C); a digital watch's hour chime,
                      two short beeps of 4096 Hz (its quartz's 32 768 Hz halved three times).
     THE TONE IN THE DIN  a tone is heard over the noise in the ear's own filter round it, not over the whole din. The
                      filter is about ERB = 24.7 (4.37 f/kHz + 1) Hz wide (Glasberg and Moore 1990), 370 Hz at 3.2 kHz,
                      and a long tone is heard some 4 dB under the noise inside it (Fletcher's critical ratio, about
                      17 dB over the noise's level in one hertz at 1 kHz). The battle's din is one figure in dB(A); its
                      shape is taken as outdoor noise has it, falling as pink noise does and 3 dB an octave faster over
                      500 Hz (EST), and the wind at a man's ear steeper still, 6 dB faster over 200 Hz (EST): so the
                      noise inside the filter at 3.2 kHz is some 20 dB under the din's total, which is why alarms are
                      pitched between 2 and 4 kHz. Never under the ear's own threshold in quiet (ISO 389-7). A beep
                      shorter than 0.3 s needs 10 dB more for each tenth as long (the ear sums a sound over about that
                      long: Plomp and Bouman 1959), and a man who is to notice it rather than strain for it 6 dB more
                      again (the battle's ear for a voice, cry.ts). The air takes more of a high tone (ISO 9613-1,
                      sound-air.js) than the battle's one law allows at 1 kHz; the difference is taken off.
     WHERE IT IS      a pure tone between about 1.5 and 4 kHz is the hardest sound there is to place: the time between
                      the ears is no help over 1.5 kHz and the head's shadow little under 4 (Stevens and Newman 1936).
                      Hence the hunt for which smoke alarm is chirping; a square drive's harmonics help. A man who hears
                      one places it as he places a voice, with up to twice the bearing's error for a pure tone there.
     WHO HEARS        the battle's men, each by his own ears where he stands (the din and the wind there, his deafness,
                      the reports that drown a beep). A beep that tells of men (a watch on a wrist) or of a vehicle (a
                      reversing alarm) is news to the enemy as a voice is: where he thinks it was, and he turns to look.
                      An alarm that tells of neither (a smoke alarm) is no news, but it is din: a voice near it must stand
                      over it. The infected and the town hear an alarm by the battle's one way for a sound (soundEvent).
     WHAT BEEPS       read from the world, never thrown (the readers below): a building's smoke alarms by the smoke in
                      its air; a vehicle's reversing alarm while it reverses, unless it is driven blacked out; a man's
                      watch on his own hour; (Beeps 7.260) a low battery's chirp, a secure set's tone on each call, an
                      aid post's monitors, a light aeroplane's ELT; (Alarms) a shut building's intruder alarm by a man
                      coming in or a door forced, a fire alarm system's sounders in step, an engineer's mine detector by
                      the metal under its head. Only in the battles of an age that had them (the era: modern; a mine
                      detector in every age).

   One world: the battle's (sim.beeps, an engine system), heard by its men by its own laws, voiced by the page
   (soundscape.js beepsHeard, gunaudio.js renderBeep). Nothing is drawn from the battle's stream. EST unless cited. */
(function (root: any) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath || Math;
  const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
  const log10 = (x: number) => DM.log10(x);
  const esum = (a: number, b: number) => 10 * log10(DM.pow(10, a / 10) + DM.pow(10, b / 10));
  const mod = (a: number, n: number) => ((a % n) + n) % n;
  /* a deterministic share in [0, 1) for two whole numbers (no dice: the same pair, the same share) */
  const hh = (a: number, b: number) => (Math.imul((a | 0) * 73856093 ^ (b | 0) * 19349663, 2654435761) >>> 0) / 4294967296;
  const idn = (id: any) => { if (typeof id === 'number') return id | 0; let h = 7; const s = String(id); for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h; };

  const BEEP: any = S.beepModel = {
    on: true,
    every: 0.25,
    /* ---- the transducers. A bender or a diaphragm is a resonant radiator: its pressure goes as its acceleration, so it
       rises 12 dB an octave up to its resonance f0 (sharpness Q) and would hold level above it, but for its housing's
       cavity and port, a second resonance (fH, QH) that rolls it off above. Its stiffness hardens at a full swing, which
       gives a steady tone at f0 its 2nd and 3rd harmonics (nl: their levels, dB, EST from such devices' spectra); a
       plate's next ring mode (modes: its frequency over f0 and its level, dB) is rung by each start and stop, the tick in
       a beep's edge. A magnetic buzzer's pull goes as the square of the field (h2: the drive's 2nd harmonic, dB); a horn
       lets little through under its mouth's cut-off (hp); a speaker or an earpiece passes the drive within its band
       (hp, lp). All EST but the plate's mode ratio. ---- */
    transducers: {
      /* a smoke alarm's horn: a 41 mm bender in a ported housing, driven at its own resonance by its feedback electrode
         (a self-drive horn); a clamped plate's (0,2) mode stands at 3.89 times its (0,1) (Leissa) */
      horn: { kind: 'piezo', f0: 3200, Q: 25, fH: 3350, QH: 4, nl: [-26, -21], modes: [[3.89, -20]], self: true },
      /* a watch's bender, its case back the plate and no proper cavity */
      disc: { kind: 'piezo', f0: 4096, Q: 12, fH: 4600, QH: 1.5, nl: [-20, -17], modes: [[3.89, -14]] },
      /* a magnetic buzzer (a panel's sounder, a timer) */
      magnetic: { kind: 'magnetic', f0: 2400, Q: 8, fH: 2700, QH: 2, nl: [-16, -18], h2: -14 },
      /* a reversing alarm: a sealed magnetic driver in a short horn, hard driven (its harshness is what carries) */
      alarm: { kind: 'magnetic', f0: 1250, Q: 5, fH: 1500, QH: 1.5, nl: [-15, -11], h2: -12, hp: 900 },
      /* a small loudspeaker (a cabin's warning unit) and a radio's earpiece behind the set's voice band */
      speaker: { kind: 'speaker', hp: 450, lp: 5000, nl: [-42, -40] },
      earpiece: { kind: 'speaker', hp: 300, lp: 3400, nl: [-36, -34] },
      /* (Alarms) an alarm's piezo siren, inside a building or in the bell box on its wall: a broad horn over its sweep,
         hard driven (EST) */
      siren: { kind: 'piezo', f0: 2900, Q: 2.5, fH: 3500, QH: 1.2, nl: [-14, -12], modes: [[3.89, -24]] },
      /* an alarm panel's keypad: a small bender behind its grille (EST) */
      keypad: { kind: 'piezo', f0: 2700, Q: 10, fH: 3000, QH: 1.5, nl: [-22, -18], modes: [[3.89, -16]] },
      /* a fire alarm system's electronic horn: a magnetic driver in a short horn, harsh (EST) */
      panelhorn: { kind: 'magnetic', f0: 3000, Q: 4, fH: 3400, QH: 1.5, nl: [-12, -10], h2: -12, hp: 1500 },
      /* the low-frequency sounder of a sleeping area: a loudspeaker big enough for 520 Hz (EST) */
      wallspeaker: { kind: 'speaker', hp: 250, lp: 6000, nl: [-30, -26] },
      /* a mine detector's headphones (EST) */
      headphone: { kind: 'speaker', hp: 120, lp: 6000, nl: [-40, -38] },
    },
    /* ---- the devices: transducer, drive ('self' at the transducer's own f0, 'square' from a logic pin, 'sine' from a
       tone generator), f (Hz), L1 (dB SPL at 1 m on its axis, by its standard), pattern, out ('air'), era, what it tells
       a hearer ('man', 'vehicle' or nothing), whether it is din to a voice near it; tol, each unit's own share of pitch, pace
       and level (unitOf); glide and sag, a self-driven horn's onset and a battery's droop (gunaudio.js renderBeep) ---- */
    devices: {
      smoke: { tr: 'horn', drive: 'self', f: 3200, L1: 94.5, tol: [.05, .05, 1.5], glide: [1.03, .005], sag: [-1, -.003], pat: 'T3', out: 'air', era: 'modern', tells: null, din: true },
      backup: { tr: 'alarm', drive: 'square', f: 1250, L1: 98.6, tol: [.04, .05, 1.5], pat: 'backup', out: 'air', era: 'modern', tells: 'vehicle', din: true },
      /* a watch at the wrist, under a sleeve (EST 6 dB off a 4 kHz tone); EST 70 dB at 10 cm bare */
      watch: { tr: 'disc', drive: 'square', f: 4096, L1: 50, tol: [0, 0, 2], sag: [-.6, 0], sleeve: 6, pat: 'double', out: 'air', era: 'modern', tells: 'man' },
      /* a smoke alarm whose battery is going: a short chirp, the horn at a weaker drive (EST 86 dB at 1 m) */
      chirp: { tr: 'horn', drive: 'self', f: 3200, L1: 86, tol: [.05, 0, 1.5], glide: [1.03, .004], sag: [-.4, -.002], pat: 'chirp', out: 'air', era: 'modern', tells: null },
      /* a secure set's sync tone as a call comes in: in his earpiece (`ear` dB at his ear, EST), leaking out of it at L1 */
      radio: { tr: 'earpiece', drive: 'sine', f: 1000, L1: 50, tol: [0, 0, 1], ear: 78, ramp: .004, pat: 'sync', out: 'ear', era: 'modern', tells: 'man' },
      /* a patient monitor at an aid post: its pulse tone, one short tone each heartbeat, pitched by the saturation it reads;
         and its alarms, the medical standard's bursts by priority (IEC 60601-1-8: a fundamental of 150 to 1000 Hz with
         at least four harmonics, so a nurse can tell where it is; pulses with rising and falling edges) */
      pulse: { tr: 'speaker', drive: 'sine', f: 900, L1: 62, tol: [0, 0, 1], ramp: .008, pat: 'beat', out: 'air', era: 'modern', tells: 'man' },
      /* (Alarms) an intruder alarm: its keypad's entry tone through the entry time, then its sounder inside and its bell
         box outside (EN 50131: the bell box at most 15 minutes); a break-in is news of men there */
      keypad: { tr: 'keypad', drive: 'square', f: 2700, L1: 76, tol: [.03, .02, 1], pat: 'entry', out: 'air', era: 'modern', tells: 'man' },
      intruder: { tr: 'siren', drive: 'square', f: 2850, L1: 104, tol: [.02, .02, 1.5], pat: 'yelp', out: 'air', era: 'modern', tells: 'man', din: true },
      bellbox: { tr: 'siren', drive: 'square', f: 2850, L1: 110, tol: [.02, .02, 1.5], pat: 'hilo', out: 'air', era: 'modern', tells: 'man', din: true },
      /* a fire alarm system's sounders, driven in step by its panel (NFPA 72 has the sounders of a space synchronised):
         an office's, a school's or a works' horns; in a block of flats the 520 Hz square wave a sleeping area must have
         (NFPA 72 since 2010) */
      firehorn: { tr: 'panelhorn', drive: 'square', f: 3000, L1: 99, tol: [0, 0, 1], pat: 'T3', out: 'air', era: 'modern', tells: null, din: true },
      lowfreq: { tr: 'wallspeaker', drive: 'square', f: 520, L1: 94.5, tol: [0, 0, 1], pat: 'T3', out: 'air', era: 'modern', tells: null, din: true },
      /* an engineer's mine detector, in his headphones (`ear` at his ear, EST), leaking a little; every age's detector
         gave a tone */
      detector: { tr: 'headphone', drive: 'sine', f: 600, L1: 40, ear: 72, tol: [0, 0, 1], ramp: .01, pat: 'sweep', out: 'ear', era: null, tells: 'man' },
      monitor: { tr: 'speaker', drive: 'square', f: 660, L1: 70, tol: [.02, .01, 1], ramp: .02, pat: 'iecMedium', out: 'air', era: 'modern', tells: 'man' },
    },
    /* ---- the patterns: a period (s) and its beeps [start, length] in it; or `event`, beeps the device's reader sets down
       at their own times (a watch on the hour) ---- */
    patterns: {
      T3: { period: 4, segs: [[0, .5], [1, .5], [2, .5]] },        // NFPA 72, ISO 8201: the temporal-three
      backup: { period: 1, segs: [[0, .5]] },                       // SAE J994: 60 pulses a minute, half on (EST in its 60-120)
      double: { event: true, segs: [[0, .06], [.12, .06]] },        // the hour chime: two beeps (EST, a common watch's)
      chirp: { period: 45, segs: [[0, .05]] },                      // UL 217: at least once a minute for a week (EST 45 s)
      sync: { event: true, segs: [[0, .12]] },                      // a secure call's sync tone (EST)
      beat: { event: true, segs: [[0, .08]] },                      // a pulse tone, each heartbeat (EST length)
      /* IEC 60601-1-8's bursts (the spacing and the burst's repeat within its limits, EST): high, ten pulses as 3 + 2,
         twice; medium, three; low, two */
      iecHigh: { period: 8, segs: [[0, .15], [.25, .15], [.5, .15], [1, .15], [1.25, .15], [2, .15], [2.25, .15], [2.5, .15], [3, .15], [3.25, .15]] },
      iecMedium: { period: 6, segs: [[0, .2], [.3, .2], [.6, .2]] },
      iecLow: { period: 16, segs: [[0, .2], [.35, .2]] },
      entry: { period: .5, segs: [[0, .12], [.25, .12]] },          // a keypad's entry warning (EST)
      yelp: { period: 4, segs: [[0, 4, 2400, 3300, 'tri:2']] },    // an internal sounder's sweep (EST)
      hilo: { period: 4, segs: [[0, 4, 2500, 3100, 'alt:1']] },    // a bell box's two tones (EST)
      sweep: { event: true, segs: [[0, .25]] },                      // a detector's tone, set down as its head sweeps
    },
    /* ---- the ear ---- */
    ear: {
      K: -4,                  // dB: a long tone heard at this much under the noise in the ear's filter (Fletcher, Moore)
      notice: 6,              // dB more to be noticed (the battle's ear for a voice, cry.ts margin)
      integ: .3,              // s: the ear's summing time; shorter beeps need 10 dB a decade more (Plomp and Bouman 1959)
      bg: { knee: 500, slope: 3 },   // the din's shape (EST, above); the wind's is its own law's (senses.ts, At the ear)
      /* the threshold of hearing in quiet, free field, both ears (ISO 389-7, approx.): [Hz, dB SPL] */
      maf: [[125, 22.1], [250, 11.4], [500, 4.4], [1000, 2.4], [2000, -1.3], [3150, -5.8], [4000, -5.4], [5000, -1.5], [6300, 4.3], [8000, 12.6], [10000, 13.9]],
      /* placing it: as a voice is placed (cry.ts ear: 7 degrees, a quarter of the range), up to `tonal` times the
         bearing's error for a pure tone in the band between `band` Hz (Stevens and Newman 1936; EST the factor) */
      bearing: 7 * Math.PI / 180, range: .25, faint: 12, tonal: 2, band: [1500, 4000],
      need: .4,               // s heard of it in the firing's gaps, as a voice (or all of a shorter beep)
      retell: 4,              // s: a sounder is news to the same man again only after this
    },
    /* the smoke in a building and its detectors (the smoke reader, below) */
    smoke: {
      Q: 2.0e6,               // W: a room fully alight, the fire's intensity 1 (EST: 1 to 3 MW)
      yield: .015, dHc: 12.4e6, // soot yield and heat of combustion (J/kg) of wood and furnishings burning (approx.)
      sigma: 8700,            // m2/kg: smoke's mass extinction, flaming (Mulholland and Croarkin 2000)
      alarm: .03,             // obscuration a foot at which a photoelectric detector sounds (UL 217 sets 0.005 to 0.04)
      V: 25,                  // m3: the smoky upper half of the fire's room (EST)
      vent: 90,               // s: the smoke going out of the broken windows and doors (EST)
      jet: 6, chamber: 20,    // s: the plume and ceiling jet to the detector; its chamber's lag (EST, above)
      link: [1.5, 3],         // s: the other detectors of the house taking it up over the interconnect (EST)
      panel: 3,               // s: (Alarms) a fire alarm panel's answer before its sounders, all at once (EST)
      melt: 150,              // s at a fire's full intensity before the detectors over it are burnt out (EST)
      /* (What sets it off 7.318) a fire alarm system holds its alarm until its panel is reset; with the mains gone it
         sounds for the 30 minutes its standby battery must give (EN 54-4). Its beacons flash with the sounders: flashes a
         second (EN 54-23 allows 0.5 to 2), the share of each lit, candela (EST, a wall beacon's 75) */
      battery: 1800, beacon: [1, .1, 75],
    },
    /* a watch's hour chime: who has left it on (EST: the trained turn it off; a share of everyone forgets), and how far
       each man's watch is from the clock (EST: set by hand, a quartz gains or loses some seconds a month) */
    watch: { on: [.4, .05], off: 40 },
    chirpShare: .04,          // the dwellings with a smoke alarm chirping for its battery (EST)
    radioSync: .35,           // s: a secure call's preamble before the receiver's tone (EST)
    /* the aid post's monitors (above): how near the post (m), how many, a medic's reach to silence one (m), after how
       long (s), for how long (s: IEC 60601-1-8's longest audio pause) */
    monitorRule: { within: 6, most: 6, medic: 3, react: 6, pause: 120 },
    /* (Alarms) an intruder alarm's day (h: open and closing, EST), its entry time and how long it sounds (s: EN 50131),
       and how long after the start a man is taken to have been inside already (s) */
    intruder: { open: 7, close: 19, entry: 30, last: 900, settle: 5,
      /* (What sets it off 7.318) how many times a set panel sounds before it leaves the zone out (EST 3, as installers
         set a rearm count); a man's reach to the sounder inside and how long under it before he breaks it (m, s; EST);
         the shop window whose breaking pressure stands for a building drawn without panes (m: wide, thick, high; EST);
         the bell box's strobe: flashes a second, the share of each lit, candela (EST) */
      trips: 3, reach: 2.5, react: 8, window: [1.5, .004, 1.2], strobe: [1, .1, 40] },
    /* (Alarms) a mine detector: its reach (m), the head a metre ahead swinging 0.6 m each way a sweep a second, its height
       over the mine, the metal's own reach r0 (anti-personnel, anti-tank), the faintest it sounds, the decades of signal
       its pitch spans, its pitch (Hz) at the faintest and over the mine; all EST */
    detectorRule: { reach: 1.7, ahead: 1, swing: .6, rate: .5, height: .1, r0: [.2, .45], threshold: .05, span: 2, f: [450, 1800] },
    elt: { g: 2.3, dv: 1.37, reach: 40000 },   // the ELT's G-switch (g, m/s) and how far it is heard (m, EST)
    stats: { sounders: 0, beeps: 0, heard: 0, heardFoe: 0, masked: 0, events: 0, smokeAlarms: 0, backups: 0, chimes: 0 },
    trace: null as any,       // a test's list: every beep heard by a man, [t, kind, hearer id, level, threshold]
    /* (Sounders aboard) the families' readers, each {name, when?(sim), read(sim, dt, ta, now)}, run in the tick in order */
    readers: [] as any[],
  };

  /* ---- the era ---- */
  function eraOf(sim: any): string {
    const set = S.settings || {};
    if (set.era) return set.era;
    const D = sim && sim._doctrine;
    return D && D.era || 'modern';
  }
  /* (Sounders aboard) an age by its name: the settings' and the landings' names for it ('1944'; 'cold'; 'modern',
     'present', 'now', 'next') read as the three ages a device is of; a device of more than one age lists them. (Before, a
     landing's 'present' was no 'modern' and its battle had no smoke alarms.) */
  const ageOf = (e: any) => { const k = String(e || 'modern'); return k === '1944' || k === 'ww2' ? 'ww2' : k === 'cold' ? 'cold' : 'modern'; };
  const fits = (sim: any, D: any) => { if (!D.era) return true; const a = ageOf(eraOf(sim)); return Array.isArray(D.era) ? D.era.some((e: any) => ageOf(e) === a) : ageOf(D.era) === a; };

  /* ---- the ear's arithmetic ---- */
  const erb = (f: number) => 24.7 * (4.37 * f / 1000 + 1);
  /* the A-weighting (IEC 61672) at f, dB */
  function aw(f: number): number {
    const f2 = f * f, r = 148693636 * f2 * f2 / ((f2 + 424.36) * Math.sqrt((f2 + 11599.29) * (f2 + 544496.41)) * (f2 + 148693636));
    return 20 * log10(r) + 2;
  }
  /* the threshold in quiet at f (log-frequency interpolation) */
  function maf(f: number): number {
    const T = BEEP.ear.maf;
    if (f <= T[0][0]) return T[0][1];
    for (let i = 1; i < T.length; i++) if (f <= T[i][0]) { const a = T[i - 1], b = T[i], t = log10(f / a[0]) / log10(b[0] / a[0]); return a[1] + (b[1] - a[1]) * t; }
    return T[T.length - 1][1];
  }
  /* A shape's level in the ear's filter at f less its A-weighted total (dB): its density a hertz (pink, falling `slope`
     dB an octave faster over `knee`), summed over the audible range once, A-weighted, and over the filter at f */
  const SHAPES: any = {};
  function bandOffset(shape: string, f: number): number {
    const sh = BEEP.ear[shape], key = shape + ':' + Math.round(f);
    let C = SHAPES[shape];
    if (!C || C.knee !== sh.knee || C.slope !== sh.slope) {
      const dens = (x: number) => (1 / x) * (x > sh.knee ? DM.pow(x / sh.knee, -sh.slope / (10 * log10(2))) : 1);
      let tot = 0; const n = 600, lo = DM.ln(20), hi = DM.ln(20000);
      for (let i = 0; i < n; i++) { const x = DM.exp(lo + (hi - lo) * (i + .5) / n), dx = x * (hi - lo) / n; tot += dens(x) * dx * DM.pow(10, aw(x) / 10); }
      C = SHAPES[shape] = { knee: sh.knee, slope: sh.slope, dens, tot, memo: new Map() };
    }
    let v = C.memo.get(key);
    if (v == null) {
      const B = erb(f), a = Math.max(1, f - B / 2), b = f + B / 2;
      let p = 0; for (let i = 0; i < 16; i++) { const x = a + (b - a) * (i + .5) / 16; p += C.dens(x) * (b - a) / 16; }
      v = 10 * log10(p / C.tot); C.memo.set(key, v);
    }
    return v;
  }
  /* what a beep `dur` s long needs over a long one */
  const integ = (dur: number) => dur > 0 && dur < BEEP.ear.integ ? 10 * log10(BEEP.ear.integ / dur) : 0;
  /* The air's absorption at f, dB a metre, by the battle's air (ISO 9613-1 by sound-air.js; the battle's temperature,
     sea-level pressure, and its humidity by the weather, EST) */
  const alphaMemo = new Map();
  function airAlpha(sim: any, f: number): number {
    const T = sim && sim.airTempC ? sim.airTempC() : 15, w = sim && sim.weather || 'CLEAR';
    const rh = w === 'RAIN' || w === 'STORM' || w === 'FOG' ? .95 : w === 'SNOWFALL' ? .85 : .6;
    const key = Math.round(f / 25) + '|' + Math.round(T) + '|' + rh;
    let a = alphaMemo.get(key);
    if (a == null) {
      const A = root.CinderSoundAir;
      a = A && A.alpha ? A.alpha(Math.round(f / 25) * 25, Math.round(T) + 273.15, 101325, rh) : .005 * DM.pow(f / 1000, 1.5);
      if (alphaMemo.size > 2048) alphaMemo.clear();
      alphaMemo.set(key, a);
    }
    return a;
  }
  const lawAir = () => (S.soundLevelModel && S.soundLevelModel.air) || .005;

  /* What a man must have of a tone of f Hz, `dur` s long, to notice it where he stands (dB SPL at him): the din there
     (sound-level.js) and the wind at his ear (senses.ts's law, S.windNoise), each by its shape in the ear's filter at f, a
     long tone K under that or the threshold in quiet, whichever is higher; the margin to notice it, the summing time, his
     deafness (cry.ts's figure). */
  P.toneThreshold = function (this: any, v: any, f: number, dur: number): number {
    const E = BEEP.ear, din = this.soundBackground ? this.soundBackground(v.x, v.y) : 40;
    let band = din + bandOffset('bg', f);
    /* (At the ear) the wind by its own law at his ear (senses.ts S.windNoise.spec), its shape by its corner
       (S.earPitch.windOffset), where it had been 18 + 26 log10(1 + v) dB(A) in a shape of its own (EST) */
    const WN = S.windNoise, EP = S.earPitch;
    if (WN && WN.on && WN.spec && EP && this.windAt) {
      const z = v.posture === 'prone' || v.posture === 'crouch' || !v.alive ? 1 : 1.6, w = this.windAt(v.x, v.y, z), W = WN.spec(Math.hypot(w.x, w.y), z);
      if (W.LA > -1e9) band = esum(band, W.LA + EP.windOffset(W.fx, f));
    }
    const C = S.cryModel, deaf = v.deafUntil && this.time < v.deafUntil ? (C && C.ear && C.ear.deaf) || 16 : 0;
    /* (Muffs 7.267) his floor at its pitch raised by what is in or over his ears and by the shift his fire left him (ear-defence.ts) */
    return Math.max(maf(f) + (this.hearFloor ? this.hearFloor(v, f) : 0), band + E.K) + E.notice + integ(dur) + deaf;
  };
  /* The level a sounder's tone of f Hz reaches (x, y) with: the battle's one way (eventLevelAt: the law, the housing, a
     building's shell, the sound field where it is on), less the air's extra over the law's at 1 kHz */
  /* (Sounders aboard) a sounder's level at a metre as the world outside its host has it: a cab's speaker through the cab's
     shell (s.L1o, set each tick by hearAll), else its own */
  const outL1 = (s: any) => (s.L1o != null ? s.L1o : s.L1);
  /* (Sounders aboard) A HORN FACES ITS WAY. A sounder in a horn or behind a grille sends most of its sound along its axis:
     a siren's speaker and a car's horns ahead, a reversing alarm astern, a locomotive's horns along the track. Off its
     axis it is quieter, smoothly, to its device's front-to-back difference (D.dir dB, EST 8 to 12 for a horn-loaded
     driver at its band; none for a bare piezo): loss = dir (1 - cos a) / 2, a the angle off its face (D.face rad from
     its host's heading). */
  function dirLoss(D: any, s: any, x: number, y: number): number {
    if (!D || !D.dir) return 0;
    const a = (s.yaw || 0) + (D.face || 0), dx = x - s.x, dy = y - s.y, r = Math.hypot(dx, dy);
    if (r < .01) return 0;
    const c = (dx * DM.cos(a) + dy * DM.sin(a)) / r;
    return D.dir * (1 - c) / 2;
  }
  function levelAt(sim: any, s: any, f: number, x: number, y: number, ind: boolean): number {
    const ev = { L1: outL1(s) - dirLoss(BEEP.devices[s.kind], s, x, y), x: s.x, y: s.y, indoor: !!s.indoor };
    const r = Math.max(1, Math.hypot(x - s.x, y - s.y));
    const L = sim.eventLevelAt ? sim.eventLevelAt(ev, x, y, ind) : S.receivedLevel ? S.receivedLevel(s.L1, r, 0) : s.L1 - 20 * log10(r);
    return L - Math.max(0, airAlpha(sim, f) - lawAir()) * r;
  }
  /* How far a sounder of L1 at f is heard at all: in the quietest country at night, a long tone (m, by halves) */
  const reachMemo = new Map();
  function reachOf(sim: any, L1: number, f: number, dur: number): number {
    const SL = S.soundLevelModel, quiet = Math.min((SL && SL.backgroundCountry && SL.backgroundCountry.night) || 30, 30);
    const al = airAlpha(sim, f), key = Math.round(L1 * 2) + '|' + Math.round(f / 25) + '|' + Math.round(dur * 50) + '|' + Math.round(al * 1e5);
    let R = reachMemo.get(key);
    if (R == null) {
      const E = BEEP.ear, T = Math.max(maf(f), quiet + bandOffset('bg', f) + E.K) + E.notice + integ(dur);
      const at = (r: number) => L1 - 20 * log10(r) - al * r - 3;
      if (at(1) < T) R = 0;
      else { let lo = 1, hi = 20000; if (at(hi) >= T) R = hi; else { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(m) >= T) lo = m; else hi = m; } R = lo; } }
      if (reachMemo.size > 1024) reachMemo.clear();
      reachMemo.set(key, R);
    }
    return R;
  }

  /* ---- the table ---- */
  function stateOf(sim: any): any {
    return sim.beeps || (sim.beeps = { list: [], byKey: new Map(), at: null, din: [], clock: null, n: 0 });
  }
  /* EACH UNIT ITS OWN. No two units of a device are alike: a bender's resonance is made to a few per cent (makers give
     4.0 +/- 0.5 kHz for a common disc), the timer that keeps its pattern to a few per cent more (an RC oscillator), its
     level to a decibel or two. Each sounder takes its device's tolerances (tol: [pitch, pace, dB], EST) by its own key,
     the same unit the same every battle: two alarms in one house sound at their own pitches, beat against each other
     and drift out of step as their timers part, as a house's alarms do. */
  function unitOf(key: string, D: any): any {
    const T = D.tol || [0, 0, 0], k = idn(key);
    return { f: D.f * (1 + T[0] * (hh(k, 101) * 2 - 1)), ts: 1 + T[1] * (hh(k, 103) * 2 - 1), dL: T[2] * (hh(k, 107) * 2 - 1) };
  }
  /* the sounder of `key`, made as its host is found to need one */
  function sounder(sim: any, key: string, kind: string, host: any): any {
    const st = stateOf(sim);
    let s = st.byKey.get(key);
    if (!s) {
      const D = BEEP.devices[kind], U = unitOf(key, D);
      s = { key, kind, host, x: 0, y: 0, z: 0, indoor: false, team: null, on: false, t0: 0, until: Infinity, ev: [], L1: D.L1 + U.dL, f: U.f, ts: U.ts, dL: U.dL, n: st.n++, dead: false, told: null, evAt: -1e9, heardT0: -1e9, mask: null };
      st.list.push(s); st.byKey.set(key, s);
      BEEP.stats.sounders = st.list.length;
    }
    return s;
  }
  function start(sim: any, s: any, t: number): void { if (!s.on) { s.on = true; s.t0 = t; } }
  function stop(s: any): void { s.on = false; }

  /* ---- (Sounders aboard) HOSTS THAT MOVE. A vehicle's sounder rides on its vehicle. Each kind of host says how it is
     found and where it is (BEEP.hosts: a list's name -> (sim, id) -> its pose {x, y, z, yaw, pitch, vx, vy, vz}, or null
     when it is gone), and a sounder carries its own place on its host (s.off: [ahead, to starboard, up] in metres, in
     the host's frame: the battle's y runs south, so +y is the right of a host heading +x, as hull.ts and rotors.ts
     crewPlace have it): set there each tick, the host's velocity with it for the page's Doppler. The battle's vehicles
     are the first kind; the families add theirs (an aircraft's list, a ship's, a train's). Velocity is the host's own
     when it keeps one, else its place against its place a tick before. */
  const vMaps = new WeakMap();
  function byIdOf(sim: any, list: string): any {
    let m = vMaps.get(sim);
    if (!m || m.t !== sim.time) { m = { t: sim.time, maps: new Map() }; vMaps.set(sim, m); }
    let q = m.maps.get(list);
    if (!q) { q = new Map(); for (const v of sim[list] || []) if (v && v.id != null) q.set(v.id, v); m.maps.set(list, q); }
    return q;
  }
  BEEP.hosts = {
    /* a vehicle of the battle. One the chassis drives (v._ch) has its datum's own world height in v.z (chassis.ts write)
       and its velocity in its body: the ground under it is not added again (a ship at sea had her sounder 60 m under the
       water, a car on a hill its height over it in the air). Anything else stands v.z over the ground under it. */
    vehicles(sim: any, id: any): any {
      const v = byIdOf(sim, 'vehicles').get(id);
      if (!v || v.editorRemoved) return null;
      const b = v._ch, z = b ? (v.z || 0) : (sim.heightAt ? sim.heightAt(v.x, v.y) || 0 : 0) + (v.z || 0);
      return { x: v.x, y: v.y, z, yaw: v.angle || 0, vx: b ? b.vx : v.vx, vy: b ? b.vy : v.vy, vz: b ? b.vz : 0, v };
    },
  };
  /* the pose of a sounder's host, and the sounder set at its place on it */
  function poseOf(sim: any, s: any): any {
    const H = s.host, f = H && BEEP.hosts[H.list || 'vehicles'];
    return f ? f(sim, H.id) : null;
  }
  function seat(sim: any, s: any, P: any): void {
    const o = s.off || [0, 0, 1], c = DM.cos(P.yaw || 0), n = DM.sin(P.yaw || 0);
    const x = P.x + c * o[0] - n * o[1], y = P.y + n * o[0] + c * o[1], z = (P.z || 0) + o[2];
    if (Number.isFinite(P.vx) && Number.isFinite(P.vy)) { s.vx = P.vx; s.vy = P.vy; s.vz = P.vz || 0; }
    else if (s._pt != null && sim.time > s._pt) { const dt = sim.time - s._pt; s.vx = (x - s._px) / dt; s.vy = (y - s._py) / dt; s.vz = (z - s._pz) / dt; }
    else { s.vx = 0; s.vy = 0; s.vz = 0; }
    s._px = x; s._py = y; s._pz = z; s._pt = sim.time;
    s.x = x; s.y = y; s.z = z; s.yaw = P.yaw || 0;
  }

  /* The beeps a sounder makes in [ta, tb): [start, length, fA, fB, mod, dL]. A periodic pattern from when it began
     sounding; an event pattern from the beeps its reader set down. */
  function segsIn(s: any, ta: number, tb: number, out?: any[]): any[] {
    const o = out || [];
    const D = BEEP.devices[s.kind], pat = D && BEEP.patterns[s.pat || D.pat];
    if (!pat || s.dead) return o;
    if (pat.event) {
      for (const g of s.ev) if (g[0] < tb && g[0] + g[1] > ta) o.push(g);
      return o;
    }
    if (!s.on) return o;
    /* its own timer's pace: the period and every beep in it stretched by the unit's ts */
    const ts = s.ts || 1, p = pat.period * ts, end = Math.min(tb, s.until);
    if (!(p > 0)) { if (s.t0 < end) o.push([s.t0, Math.min(s.until, 1e9) - s.t0, s.f, s.f, null, 0]); return o; }
    const k0 = Math.max(0, Math.floor((ta - s.t0) / p) - 1);
    for (let k = k0; ; k++) {
      const base = s.t0 + k * p;
      if (base >= end) break;
      for (const g of pat.segs) {
        const t = base + g[0] * ts, len = g[1] * ts;
        if (t < end && t + len > ta && t >= s.t0) o.push([t, len, g[2] || s.f, g[3] || g[2] || s.f, g[4] || null, g[5] || 0]);
      }
    }
    return o;
  }
  P.beepSegs = function (this: any, s: any, ta: number, tb: number): any[] { return segsIn(s, ta, tb); };

  /* ---- the readers ----------------------------------------------------------------------------------------------- */

  /* Is (x, y) inside building b's walls (turned with it where it is turned)? */
  function inside(b: any, x: number, y: number, pad: number): boolean {
    let dx = x - b.x, dy = y - b.y;
    const a = b.angle || 0;
    if (a) { const c = DM.cos(-a), s = DM.sin(-a), rx = dx * c - dy * s, ry = dx * s + dy * c; dx = rx; dy = ry; }
    return Math.abs(dx) <= (b.w || 0) / 2 + pad && Math.abs(dy) <= (b.d || 0) / 2 + pad;
  }
  /* A building with detectors in it: a roofed building of the modern age, standing, not a byre or a barn (EST) */
  function fitted(sim: any, b: any): boolean {
    if (!b || b.ruined || b.roofless || b.arenaRoom || b.state === 'ruin') return false;
    const k = String(b.kind || '');
    if (/^coast-|barn|byre|shed|dovecote|stable|hut|tent/.test(k)) return false;
    return fits(sim, BEEP.devices.smoke);
  }

  /* THE SMOKE IN A BUILDING. A fire inside its walls (fire.js: the building alight, or anything burning in it) puts smoke
     into its air at the fire's heat release times the soot yield over the heat of combustion: 1.2 g of smoke for every
     megajoule of wood and furnishings burnt. It gathers under the ceiling of the fire's room first (its upper half, EST
     25 m3). Smoke dims light as k = sigma m / V (sigma 8.7 m2/g); a photoelectric detector sounds at 3 % a foot (k = 0.1 a
     metre: some 11 mg a cubic metre, a quarter of a gram in the room). The smoke is not at the detector at once: the plume
     rises and runs along the ceiling to it (EST 6 s, a room's width at a ceiling jet's half a metre a second), and seeps
     into its chamber through the insect screen (a lag of L / u, Heskestad's characteristic length over the jet's speed:
     EST 10 m over 0.5 m/s, 20 s), so a fire that fills the room at once sounds the alarm in a few seconds and a small one
     takes a minute or more. The smoke goes out through broken windows and doors over a minute or two (EST); the
     detectors are burnt out after a few minutes over a fire at its height (EST), and a ruin has none. They sound while the
     smoke in the chamber stands over half their mark (a detector clears as the smoke thins).
     A HOUSE'S ALARMS. A building has a detector in each room (the district's rooms; EST one to a room, its hall and
     corridor included, as codes put one in each sleeping room and the halls outside; a building with no rooms drawn one
     for each 60 m2 along its length; eight at most), at its ceiling. The one nearest the fire sounds first; the rest are
     wired together (an interconnect, as homes of this age have) and take it up after their own circuits answer (EST 1.5
     to 3 s), each at its own pitch and pace (unitOf). */
  function detectorsOf(sim: any, b: any, fx: number, fy: number): any[] {
    const out: any[] = [], ceil = (b.ceiling || 2.6) - .1, gz = sim.heightAt ? sim.heightAt(b.x, b.y) || 0 : 0;
    if (b.rooms && b.rooms.length) for (const r of b.rooms) out.push({ x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2, z: gz + ceil });
    else {
      const w = b.w || 6, d = b.d || 6, n = clamp(Math.round(w * d / 60), 1, 4), a = b.angle || 0, along = w >= d;
      for (let i = 0; i < n; i++) {
        const u = ((i + .5) / n - .5) * (along ? w : d), lx = along ? u : 0, ly = along ? 0 : u;
        out.push({ x: b.x + lx * DM.cos(a) - ly * DM.sin(a), y: b.y + lx * DM.sin(a) + ly * DM.cos(a), z: gz + ceil });
      }
    }
    out.sort((p: any, q: any) => Math.hypot(p.x - fx, p.y - fy) - Math.hypot(q.x - fx, q.y - fy));
    return out.slice(0, 8);
  }
  const SYS_RE = /office|school|factory|warehouse|station|shop|store|bank|hall|church|hotel|hospital/;
  /* (On battery) the fire alarm system a building has, read by its smoke and by its mains: a block of flats' low-frequency
     sounders, a public building's or a works' horns on a panel, or none (a house's own detectors) */
  /* whether a building's mains is live (power.ts: its service node), or null where the battle has no network */
  function mainsOf(sim: any, b: any): boolean | null { const Pw = sim.power, n = Pw && b && b.service != null ? Pw.nodes[b.service] : null; return n ? !!n.live && !n.dead : null; }
  function fireSystemOf(b: any): string | null {const use = String((b && (b.kind || b.use)) || ''); return /apartment|flat|block/.test(use) ? 'lowfreq' : SYS_RE.test(use) ? 'firehorn' : null; }
  function smokeRead(sim: any, dt: number): void {
    const st = stateOf(sim), M = BEEP.smoke, D = BEEP.devices.smoke;
    if (!fits(sim, D)) return;
    const kOf = (m: number) => M.sigma * m / M.V;
    const kAlarm = -DM.ln(1 - M.alarm) / 0.3048;
    const SB = st.smokeB || (st.smokeB = new Map());
    /* the buildings the fires are in, by id (each fire's building found once, as an id: fires do not move) */
    const heat = new Map(), seat = new Map(), bs = sim.buildings || [];
    let byId: any = null;
    const bOf = (id: any) => { if (!byId) { byId = new Map(); for (const b of bs) byId.set(b.id, b); } return byId.get(id); };
    for (const f of sim.fires || []) {
      if (!(f.intensity > 0)) continue;
      if (f._bldg === undefined) {
        f._bldg = -1;
        const o = f.object;
        if (o && o.id != null && bs.includes(o)) f._bldg = o.id;
        else for (const b of bs) if (inside(b, f.x, f.y, .5)) { f._bldg = b.id; break; }
      }
      if (f._bldg !== -1) { heat.set(f._bldg, (heat.get(f._bldg) || 0) + f.intensity); if (!seat.has(f._bldg)) seat.set(f._bldg, f); }
    }
    for (const [id, I] of heat) {
      const b = bOf(id);
      if (!fitted(sim, b)) continue;
      let q = SB.get(id);
      if (!q) { q = { m: 0, mc: 0, md: 0, burn: 0, on: false, t0: 0, dead: false, n: 0 }; SB.set(id, q); }
      if (!q.n) { const f = seat.get(id); q.at = { x: f.x, y: f.y }; }
      q.m += M.yield * M.Q * Math.min(I, 3) / M.dHc * dt;
      q.burn += Math.min(I, 1) * dt;
    }
    for (const [id, q] of SB) {
      if (q.dead) continue;
      const b = bOf(id);
      const keys = () => { const o: any[] = []; for (let k = 0; k < q.n; k++) { const s = st.byKey.get('smoke:b' + id + ':' + k); if (s) o.push(s); } return o; };
      if (!b || b.ruined || q.burn > M.melt) { q.dead = true; for (const s of keys()) { s.dead = true; stop(s); } continue; }
      if (!heat.has(id)) q.m *= DM.exp(-dt / M.vent);
      /* to the ceiling at the detector, then into its chamber: two lags */
      q.mc += (q.m - q.mc) * (1 - DM.exp(-dt / M.jet));
      q.md += (q.mc - q.md) * (1 - DM.exp(-dt / M.chamber));
      const k = kOf(q.md);
      if (!q.on && k >= kAlarm) {
        q.on = true; q.t0 = sim.time; BEEP.stats.smokeAlarms++;
        const det = detectorsOf(sim, b, q.at ? q.at.x : b.x, q.at ? q.at.y : b.y);
        q.n = det.length;
        /* (Alarms) a block of flats or a public building has a fire alarm system: its panel sounds every sounder at once
           and keeps them in step; a house's detectors are each its own, wired together */
        const sys = fireSystemOf(b) || 'smoke';
        q.sys = sys;
        det.forEach((p: any, i: number) => {
          const s = sounder(sim, 'smoke:b' + id + ':' + i, sys, { t: 'b', id, k: i });
          s.x = p.x; s.y = p.y; s.z = p.z; s.indoor = true;
          const late = sys !== 'smoke' ? M.panel : i === 0 ? 0 : M.link[0] + (M.link[1] - M.link[0]) * hh(idn(s.key), 211);
          s.on = false; start(sim, s, sim.time + late);
        });
      } else if (q.on && q.sys && q.sys !== 'smoke') {
        /* (What sets it off 7.318) a system's panel latches: its sounders go on after the smoke has thinned, until somebody
           resets it (nobody in a battle does). With the mains off it runs on its standby battery, which gives the alarm
           for 30 minutes (EN 54-4) and then is flat. A house's own detectors clear with the smoke, as before. */
        const live = mainsOf(sim, b);
        if (live === false) { if (q.offAt == null) q.offAt = sim.time; if (sim.time - q.offAt >= M.battery) { q.dead = true; for (const s of keys()) { s.dead = true; stop(s); } } }
        else q.offAt = null;
      } else if (q.on && k < kAlarm / 2) { q.on = false; for (const s of keys()) stop(s); }
    }
  }

  /* THE REVERSING ALARM. Fitted where such vehicles carry one (EST): the army's lorry (places.js's 3-tonner: logistic
     lorries come with one from the factory) and an airfield's own vehicles, the bowser, the crash tender and the tug
     (airbase.ts); not the armour, the Mule or the Jackal (an HMMWV and its kin have none), nor a patrol car. It sounds
     from the vehicle's back while it goes backwards: in reverse by its driver's hand or the battle's (drive.js,
     vehicle-drive.js: three-point turns, backing out of a ditch or off a blocked road), or seen to be moving backwards
     (a tug pushing an aircraft back). Unless it is driven blacked out, as the army's lorry is at night in a battle (EST:
     its blackout switch cuts the alarm with the lights); an airfield's vehicles keep theirs. */
  const BACKUP_CLASSES: any = { lorry: 'field', bowser: 'base', tender: 'base', tug: 'base' };
  function backupRead(sim: any, dt: number): void {
    const D = BEEP.devices.backup;
    if (!fits(sim, D)) return;
    const night = (sim.timeOfDay || (S.settings && S.settings.timeOfDay)) === 'night';
    const st = stateOf(sim), last = st.vpos || (st.vpos = new Map());
    for (const v of sim.vehicles || []) {
      const key = 'backup:v' + v.id, cls = v.vehicleClass, where = BACKUP_CLASSES[cls];
      if (!where) continue;
      /* backwards: in reverse, or moving against its own heading (m/s along it) */
      const a = v.angle || 0, p = last.get(v.id);
      const along = p && dt > 0 ? ((v.x - p.x) * DM.cos(a) + (v.y - p.y) * DM.sin(a)) / dt : 0;
      last.set(v.id, { x: v.x, y: v.y });
      const back = !!v.reversing || (v.speedSigned != null ? v.speedSigned < -.05 : along < -.1);
      const going = !!v.alive && !v.editorRemoved && !(v.hp <= 0) && !v.destroyed && back && !(night && where === 'field');
      let s = st.byKey.get(key);
      if (!going) { if (s && s.on) stop(s); continue; }
      if (!s) s = sounder(sim, key, 'backup', { t: 'v', id: v.id });
      const C = sim.vehicleClass ? sim.vehicleClass(v) : null, half = ((C && C.w) || 6) / 2;
      s.x = v.x - DM.cos(a) * half; s.y = v.y - DM.sin(a) * half; s.z = (sim.heightAt ? sim.heightAt(s.x, s.y) || 0 : 0) + 1;
      s.team = v.team != null ? v.team : null; s.indoor = false;
      if (!s.on) { start(sim, s, sim.time); BEEP.stats.backups++; }
    }
  }

  /* THE BATTLE'S CLOCK: seconds of the day where it is fought. The atlas's time where the battle is placed on it
     (sim.atlas.when: the world's seconds at its start, and its zone in hours); else a time of its light, the minute by
     the battle's seed (EST: a day's battle from 08:00 to 16:00, dusk's 18:30 to 20:00, night's 22:00 to 04:00). */
  P.beepClock = function (this: any): number {
    const A = this.atlas, w = A && A.when;
    if (w && typeof w.t === 'number') return mod(w.t + (typeof w.zone === 'number' ? w.zone : 0) * 3600 + (this.time || 0), 86400);
    const st = stateOf(this);
    if (st.clock0 == null) {
      const tod = this.timeOfDay || (S.settings && S.settings.timeOfDay) || 'day';
      const ab = tod === 'night' ? [22, 28] : tod === 'dusk' ? [18.5, 20] : [8, 16];
      st.clock0 = (ab[0] + (ab[1] - ab[0]) * hh(this.seed | 0, 911)) * 3600;
    }
    return mod(st.clock0 + (this.time || 0), 86400);
  };
  /* Whether a man's watch chimes the hour (his own: the trained turn it off, EST), and how far it is from the clock (s) */
  function watchOf(u: any): any {
    if (u._watch) return u._watch;
    const W = BEEP.watch, pp = u.person || {}, tr = pp.training != null ? clamp(pp.training, 0, 1) : .5, id = idn(u.name || u.id);
    return u._watch = { chime: hh(id, 4096) < W.on[0] * (1 - tr) + W.on[1], off: (hh(id, 32768) * 2 - 1) * W.off };
  }
  /* THE HOUR. A digital watch left to chime the hour gives its two beeps as its own hour comes (the clock and its own
     error), at its owner's wrist. Set down a tick ahead, so the page can play them on time. */
  function watchRead(sim: any): void {
    const D = BEEP.devices.watch, st = stateOf(sim);
    if (!fits(sim, D)) return;
    const c = sim.beepClock(), ahead = BEEP.every;
    for (const u of sim.units || []) {
      if (!u.alive || u.zombie || u.mech || u.isRow || u.editorRemoved || u.team == null) continue;
      const W = watchOf(u);
      if (!W.chime) continue;
      /* his watch's time now and a tick on; the hour comes between them when the hour's count goes over */
      const w0 = mod(c + W.off, 86400), w1 = w0 + ahead, hour = Math.floor(w1 / 3600);
      if (hour === Math.floor(w0 / 3600) || W.last === hour) continue;
      W.last = hour;
      const t = sim.time + (hour * 3600 - w0);
      const s = sounder(sim, 'watch:u' + u.id, 'watch', { t: 'u', id: u.id });
      s.L1 = D.L1 - (D.sleeve || 0) + (s.dL || 0); s.team = u.team; s.indoor = !!(sim.indoors && sim.indoors(u));
      s.x = u.x; s.y = u.y; s.z = (sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0) + 1.1;
      for (const g of BEEP.patterns.double.segs) s.ev.push([t + g[0], g[1], D.f, D.f, null, 0]);
      BEEP.stats.chimes++;
    }
  }
  /* THE CHIRP. A smoke alarm whose battery is going chirps about once a minute until it is changed, for a week and more
     (UL 217), in whatever house it is: some homes of a town (EST one in twenty-five dwellings, by the house, the same
     every battle), each at its own moment of the minute. It stops when the alarm sounds for a fire, or the house is a
     ruin. */
  function chirpRead(sim: any): void {
    const st = stateOf(sim), D = BEEP.devices.chirp, bs = sim.buildings || [];
    if (!fits(sim, D)) return;
    if (st.chirpFit !== bs.length) {
      st.chirpFit = bs.length;
      for (const b of bs) {
        if (!fitted(sim, b) || !/house|apartment|flat|home|terrace|cottage/.test(String(b.kind || b.use || 'house'))) continue;
        const k = idn(b.id) ^ (sim.seed | 0);
        if (hh(k, 2539) >= BEEP.chirpShare) continue;
        const s = sounder(sim, 'chirp:b' + b.id, 'chirp', { t: 'b', id: b.id });
        s.x = b.x + (hh(k, 7) - .5) * (b.w || 6) * .6; s.y = b.y + (hh(k, 11) - .5) * (b.d || 6) * .6;
        s.z = (sim.heightAt ? sim.heightAt(s.x, s.y) || 0 : 0) + 2.4; s.indoor = true;
        s.on = true; s.t0 = -hh(k, 13) * BEEP.patterns.chirp.period;
      }
    }
    for (const s of st.list) {
      if (s.kind !== 'chirp' || s.dead) continue;
      const sm = st.smokeB && st.smokeB.get(s.host.id), b = bs.find((q: any) => q.id === s.host.id);
      if (!b || b.ruined || (sm && (sm.on || sm.dead))) { s.dead = true; stop(s); }
    }
  }

  /* THE SECURE SET'S TONE. A message sent over the air on the battle's net (ai-net.js sendCommandMessage, by radio or by
     a relay) is a transmission: as the call comes in, the receiver's set gives its sync tone once the crypto has caught
     the preamble (EST 0.35 s after the sender keys), in his earpiece, which leaks it into the air at a metre's L1 (EST).
     The age of secure sets only (modern). */
  const baseSend = P.sendCommandMessage;
  if (baseSend) P.sendCommandMessage = function (this: any, from: any, to: any, type: any, payload: any) {
    const m = baseSend.apply(this, arguments as any);
    if (m && BEEP.on && to && (m.link === 'radio' || m.link === 'relay') && fits(this, BEEP.devices.radio)) {
      const st = stateOf(this), q = st.calls || (st.calls = []);
      q.push({ to: to.id, t: (m.sent != null ? m.sent : this.time) + BEEP.radioSync });
      if (q.length > 256) q.splice(0, q.length - 256);
    }
    return m;
  };
  function radioRead(sim: any, byId: any): void {
    const st = stateOf(sim), q = st.calls, D = BEEP.devices.radio;
    if (!q || !q.length) return;
    const until = sim.time + BEEP.every;
    while (q.length && q[0].t < until) {
      const c = q.shift(), u = byId().get(c.to);
      if (!u || !u.alive) continue;
      const s = sounder(sim, 'radio:u' + u.id, 'radio', { t: 'u', id: u.id });
      s.team = u.team; s.indoor = !!(sim.indoors && sim.indoors(u));
      s.x = u.x; s.y = u.y; s.z = (sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0) + 1.5;
      for (const g of BEEP.patterns.sync.segs) s.ev.push([c.t + g[0], g[1], D.f, D.f, null, 0]);
      BEEP.stats.calls = (BEEP.stats.calls || 0) + 1;
    }
  }

  /* THE AID POST'S MONITORS. A casualty brought to an aid post (battlefield.js's aidpost: within 6 m of it and no more
     than its monitors, EST 6) is put on a patient monitor: leads on his chest, a pulse oximeter on his finger. It gives a
     short tone at each of his heartbeats (heart.js: his own rate, beat by beat), pitched by the saturation it reads, a
     semitone lower for each point lost (EST; makers' scales differ), so whoever is near hears him go grey without
     looking. The saturation is his own (spo2Of). Its alarms are the medical standard's (IEC 60601-1-8) by priority: high,
     no heartbeat; medium, a saturation under 90 % or a rate over 150 or under 45; low, nothing read at the finger. A medic
     within 3 m silences it for two minutes (the standard's longest pause) once it has sounded 6 s (EST); a worse alarm
     sounds again. */
  /* His saturation as the oximeter reads it (EST): 98 % in health; an open chest not sealed shunts blood past the lung,
     88 %, sealed 94 %; a tension pneumothorax not relieved, 80 %, relieved 93 % (injuries.js); under about 55 % of his
     blood the pulse at his finger is too weak to read: null */
  function spo2Of(u: any): any {
    if (u.dead || !(u.bpm > 0)) return null;
    const C = u.injury && u.injury.chest, V = u.vitals || {};
    if (V.blood != null && V.blood < .55) return null;
    let s = 98;
    if (C) {
      if (C.tension) s = C.decompressed ? 93 : 80;
      else if (C.open) s = C.sealed ? 94 : 88;
    }
    return s;
  }
  function monitorsRead(sim: any): void {
    const D = BEEP.devices.pulse, M = BEEP.monitorRule;
    if (!fits(sim, D)) return;
    const posts: any[] = [];
    for (const o of (sim.fixtureList ? sim.fixtureList('aidpost') : sim.objects || [])) if (o && o.fixture === 'aidpost' && o.hp > 0) posts.push(o);
    const st = stateOf(sim), now = sim.time, until = now + BEEP.every;
    if (posts.length) for (const o of posts) {
      let n = 0;
      const gz = sim.heightAt ? sim.heightAt(o.x, o.y) || 0 : 0;
      for (const u of sim.units || []) {
        if (u.team !== o.team || u.zombie || u.mech || u.isRow || u.editorRemoved) continue;
        const hurt = u.dead || u.incapacitated || (u.vitals && u.vitals.bleed > .001);
        if (!hurt || Math.hypot(u.x - o.x, u.y - o.y) > M.within) continue;
        const key = 'pulse:u' + u.id;
        let s = st.byKey.get(key);
        if (!s) { if (u.dead || n >= M.most) continue; s = sounder(sim, key, 'pulse', { t: 'u', id: u.id }); s.next = now + .4; }
        n++;
        s.x = u.x; s.y = u.y; s.z = gz + .6; s.team = u.team; s.seen = now; s.dead = false;
        const sat = spo2Of(u), bpm = u.dead ? 0 : u.bpm || 0;
        s.sat = sat; s.bpm = bpm;
        if (bpm > 0) {
          const f = D.f * DM.pow(2, ((sat == null ? 98 : sat) - 100) / 12);
          if (s.next < now) s.next = now;
          while (s.next < until) { s.ev.push([s.next, BEEP.patterns.beat.segs[0][1], f, f, null, 0]); s.next += 60 / bpm; }
        } else s.next = until;
        const pri = bpm <= 0 ? 'iecHigh' : sat == null ? 'iecLow' : sat < 90 || bpm > 150 || bpm < 45 ? 'iecMedium' : null;
        let A = st.byKey.get('monitor:u' + u.id);
        if (!pri) { if (A && A.on) stop(A); continue; }
        if (!A) A = sounder(sim, 'monitor:u' + u.id, 'monitor', { t: 'u', id: u.id });
        A.x = s.x; A.y = s.y; A.z = s.z; A.team = u.team; A.seen = now; A.dead = false;
        const rank = (p: any) => (p === 'iecHigh' ? 3 : p === 'iecMedium' ? 2 : p === 'iecLow' ? 1 : 0);
        if (A.pat !== pri) { if (rank(pri) > rank(A.pat)) A.muted = 0; A.pat = pri; if (A.on) { stop(A); } }
        if ((A.muted || 0) > now) { if (A.on) stop(A); continue; }
        if (!A.on) start(sim, A, now);
        /* a medic near silences it, once it has sounded a little */
        if (now - A.t0 > M.react) for (const v of sim.units) {
          if (v === u || !v.alive || v.team !== u.team || v.weapon !== 'MEDIC' || Math.hypot(v.x - u.x, v.y - u.y) > M.medic) continue;
          A.muted = now + M.pause; stop(A); BEEP.stats.silenced = (BEEP.stats.silenced || 0) + 1; break;
        }
      }
    }
    /* taken away from the post: the monitor stays with the post */
    for (const s of st.list) if ((s.kind === 'pulse' || s.kind === 'monitor') && !s.dead && now - (s.seen || 0) > 1) { s.dead = true; stop(s); }
  }

  /* THE ELT. An emergency locator transmitter is fitted to each light aeroplane of the battle (sim.planes), armed. Its
     G-switch closes when the aeroplane loses 1.37 m/s (4.5 ft/s) of its speed along its length at more than 2.3 g
     (TSO-C126; ED-62's crash sensor), as in a crash or a ground loop into something, and it then transmits on 121.5 MHz
     until reset: a tone sweeping down from 1600 to 400 Hz three times a second (ICAO Annex 10: over at least 700 Hz
     between 1600 and 300 Hz, two to four sweeps a second). Read step by step from the aeroplane's own speed along its
     heading. Any radio tuned to 121.5 with its audio on within reach hears it (planes-sound.js: the headset; EST reach,
     a 0.1 W transmitter to a receiver aloft in its line of sight), as pilots are taught to listen after a heavy arrival
     for their own. */
  function eltStep(sim: any, dt: number): void {
    const st = stateOf(sim), E = BEEP.elt, M = st.elts || (st.elts = new Map());
    for (const rec of sim.planes || []) {
      const p = rec && rec.p; if (!p || rec.id == null) continue;
      let q = M.get(rec.id);
      if (!q) { q = { on: false, v: null, dv: 0, at: null }; M.set(rec.id, q); }
      const yaw = rec.b && Number.isFinite(rec.b.yaw) ? rec.b.yaw : DM.atan2(p.vy || 0, p.vx || 0);
      const v = (p.vx || 0) * DM.cos(yaw) + (p.vy || 0) * DM.sin(yaw);
      if (q.v != null && dt > 0) {
        const a = (q.v - v) / dt;
        if (a > E.g * 9.81) { q.dv += q.v - v; if (q.dv >= E.dv && !q.on) { q.on = true; q.at = sim.time; BEEP.stats.elts = (BEEP.stats.elts || 0) + 1; } }
        else q.dv = 0;
      }
      q.v = v;
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'beeps.elt', reads: ['planes'], writes: ['beeps'],
    when: (sim: any) => BEEP.on && !!(sim.planes && sim.planes.length),
    run(sim: any, dt: number) { eltStep(sim, dt); },
  });

  /* THE INTRUDER ALARM (Alarms). A shop, an office, a school, a works, a warehouse or a station of the modern age has an
     intruder alarm, set while it is shut (EST: from 19:00 to 07:00 by the battle's clock). A man who comes into one after
     the battle has begun is seen by its movement detectors: its keypad by the way in beeps through the entry time a
     keyholder has to unset it (EST 30 s), then its sounder inside and the bell box on its front wall sound for the 15
     minutes the standard allows (EN 50131-4), and the panel holds the alarm after. A door forced into it (breach.js) is a
     zone with no entry time: the alarm at once. A man already inside when the battle began is taken to have been there
     before it was set (EST). The alarm tells whoever hears it that somebody has broken in there; it is din to a voice near
     it, and the infected come to it. */
  const INTR_RE = /office|school|factory|warehouse|station|shop|store|bank|garage|pub/;
  /* (What sets it off 7.318) A panel needs its supply. One whose mains is already off as the battle begins has been on its
     standby battery longer than that lasts (EN 50131-1 asks 12 hours of a grade 2 system; EST the mains went with the
     fighting, days before) and is dead: read once, when the network has settled. Mains lost during the battle leaves it
     on its battery, which outlasts the battle. */
  function guarded(sim: any, b: any): boolean {
    if (!b || b.ruined || b.roofless || b.arenaRoom || !INTR_RE.test(String(b.kind || b.use || '')) || !fits(sim, BEEP.devices.bellbox)) return false;
    const st = stateOf(sim);
    return !(st.flat && st.flat.has(b.id));
  }
  function closedNow(sim: any): boolean { const h = sim.beepClock() / 3600, I = BEEP.intruder; return h < I.open || h >= I.close; }
  /* Is its alarm set now? Where the town keeps the workplace's own hours and whether its keyholder armed it (town-live.ts:
     b.alarmed), that; elsewhere by the clock, as before. */
  function setNow(sim: any, b: any): boolean { return b && b.alarmed != null ? !!b.alarmed : closedNow(sim); }
  function wallPoint(b: any, out: number): any {
    const f = b.front || 's', w = (b.w || 8) / 2 + out, d = (b.d || 8) / 2 + out;
    return f === 'n' ? { x: b.x, y: b.y - d } : f === 'e' ? { x: b.x + w, y: b.y } : f === 'w' ? { x: b.x - w, y: b.y } : { x: b.x, y: b.y + d };
  }
  function alarmSound(sim: any, a: any, now: number): void {
    const st = stateOf(sim), I = BEEP.intruder, b = (sim.buildings || []).find((q: any) => q.id === a.id);
    if (!b) { a.stage = 'done'; return; }
    a.stage = 'alarm'; a.t1 = now + I.last; a.trips = (a.trips || 0) + 1; a.near = null; BEEP.stats.intrusions = (BEEP.stats.intrusions || 0) + 1;
    const kp = st.byKey.get('keypad:b' + b.id); if (kp) stop(kp);
    const gz = sim.heightAt ? sim.heightAt(b.x, b.y) || 0 : 0;
    const inn = sounder(sim, 'intruder:b' + b.id, 'intruder', { t: 'b', id: b.id });
    inn.x = b.x; inn.y = b.y; inn.z = gz + (b.ceiling || 2.8) - .3; inn.indoor = true; inn.team = a.team;
    const w = wallPoint(b, .15), bb = sounder(sim, 'bellbox:b' + b.id, 'bellbox', { t: 'b', id: b.id });
    bb.x = w.x; bb.y = w.y; bb.z = gz + Math.min(4.5, (b.ceiling || 2.8) + 1); bb.indoor = false; bb.team = a.team;
    /* its strobe, lit from the first alarm and left flashing after the sounders time out (the lamps, below) */
    { const q = wallPoint(b, .4); a.strobe = { x: q.x, y: q.y, z: bb.z, t0: now }; }   // its lens stands proud of the wall
    for (const s of [inn, bb]) { if (s.dead) continue; s.on = false; start(sim, s, now); s.until = a.t1; a.keys.push(s.key); }
  }
  /* `by`: a man's side when a man set it off, or null (a burst's wave, a round through a window) */
  function alarmTrip(sim: any, b: any, team: any, instant: boolean): void {
    const st = stateOf(sim), I = BEEP.intruder, AL = st.alarms || (st.alarms = new Map()), now = sim.time;
    let a = AL.get(b.id);
    /* (What sets it off 7.318) a panel that has sounded its time is set again, and sounds again for the next thing its
       detectors see, I.trips times in all; then it leaves the zone out until its keyholder comes */
    const fresh = !a || a.stage === 'set';
    if (!fresh && a.stage !== 'entry') return;
    if (fresh) {
      if (!a) { a = { id: b.id, stage: 'set', t0: now, t1: now, team, keys: [], trips: 0, strobe: null, near: null }; AL.set(b.id, a); }
      a.stage = 'entry'; a.t0 = now; a.t1 = now + I.entry; a.team = team; a.keys = [];
      if (!instant) {
        const w = wallPoint(b, -.6), s = sounder(sim, 'keypad:b' + b.id, 'keypad', { t: 'b', id: b.id });
        s.x = w.x; s.y = w.y; s.z = (sim.heightAt ? sim.heightAt(b.x, b.y) || 0 : 0) + 1.5; s.indoor = true; s.team = team;
        s.on = false; start(sim, s, now); s.until = a.t1; a.keys.push(s.key);
      }
    }
    if (instant) alarmSound(sim, a, now);
  }
  function intruderRead(sim: any): void {
    const st = stateOf(sim), I = BEEP.intruder, now = sim.time;
    if (!fits(sim, BEEP.devices.bellbox) || !sim.buildingAt) return;
    if (!st.flat && now >= I.settle) { st.flat = new Set(); for (const b of sim.buildings || []) if (mainsOf(sim, b) === false) st.flat.add(b.id); }
    const IN = st.inB || (st.inB = new Map());
    for (const u of sim.units || []) {
      if (!u.alive || u.zombie || u.mech || u.isRow || u.editorRemoved) continue;
      const b = sim.indoors && sim.indoors(u) ? sim.buildingAt(u.x, u.y) : null, id = b ? b.id : null, was = IN.get(u.id);
      IN.set(u.id, id);
      if (id == null || was === undefined || was === id || now < I.settle) continue;
      if (setNow(sim, b) && guarded(sim, b)) alarmTrip(sim, b, u.team, false);
    }
    if (st.alarms) for (const a of st.alarms.values()) {
      if (a.stage === 'done' && !a.strobe) continue;
      /* its building brought down: nothing of it is left to sound or to flash */
      const b = (sim.buildings || []).find((q: any) => q.id === a.id);
      if (!b || b.ruined || b.roofless) {
        a.stage = 'done'; a.strobe = null;
        for (const k of ['keypad:b', 'intruder:b', 'bellbox:b']) { const s = st.byKey.get(k + a.id); if (s) { stop(s); s.dead = true; } }
        continue;
      }
      if (a.stage === 'entry' && now >= a.t1) alarmSound(sim, a, now);
      else if (a.stage === 'alarm' && now >= a.t1) {
        a.stage = a.trips < I.trips ? 'set' : 'done';
        for (const k of a.keys) { const s = st.byKey.get(k); if (s) stop(s); }
      }
      /* (What sets it off 7.318) a man who stays under the sounder inside breaks it: it is on the ceiling within his
         reach, with no battery of its own, and a blow with a butt ends it (EST: within I.reach of it for I.react s).
         The bell box is high on the wall outside with its own battery, and goes on to its time. */
      if (a.stage === 'alarm') {
        const inn = st.byKey.get('intruder:b' + a.id);
        if (inn && inn.on && !inn.dead) {
          let who: any = null, best = I.reach;
          for (const u of sim.units || []) {
            if (!u.alive || u.zombie || u.mech || u.isRow || u.editorRemoved || u.vehicle) continue;
            const d = Math.hypot(u.x - inn.x, u.y - inn.y);
            if (d <= best) { best = d; who = u; }
          }
          if (!who) a.near = null;
          else if (!a.near || a.near.id !== who.id) a.near = { id: who.id, since: now };
          else if (now - a.near.since >= I.react) { stop(inn); inn.dead = true; a.brokenBy = who.id; BEEP.stats.silenced = (BEEP.stats.silenced || 0) + 1; }
        }
      }
    }
  }
  /* What a detector takes for a break-in besides a man: a door forced (breach.ts), and (What sets it off 7.318) its glass
     breaking, by a round, a grenade or a burst's wave: the battle's own panes as they fall (operations.ts structureFell),
     or, on a map drawn without panes, a burst whose wave on its nearest wall would break a shop window by the battle's
     own law for a pane (ballistics.ts paneBreaks; the wave doubled face on, as breakPanes has it). No entry time. */
  function buildingBy(sim: any, x: number, y: number): any {
    let b = sim.buildingAt ? sim.buildingAt(x, y) : null;
    if (!b) for (const q of sim.buildings || []) if (inside(q, x, y, 1.2)) { b = q; break; }
    return b;
  }
  const baseNoise = P.strongholdNoise;
  if (baseNoise) P.strongholdNoise = function (this: any, n: any) {
    const r = baseNoise.apply(this, arguments as any);
    if (BEEP.on && n && n.kind === 'breach' && this.buildingAt && this.map && fits(this, BEEP.devices.bellbox)) {
      const b = buildingBy(this, n.x, n.y);
      if (b && setNow(this, b) && guarded(this, b)) { const by = n.by != null ? (this.units || []).find((u: any) => u.id === n.by) : null; alarmTrip(this, b, by ? by.team : null, true); }
    }
    return r;
  };
  const baseFell = P.structureFell;
  if (baseFell) P.structureFell = function (this: any, o: any) {
    const r = baseFell.apply(this, arguments as any);
    if (BEEP.on && o && o.pane && this.map && this.time >= BEEP.intruder.settle && fits(this, BEEP.devices.bellbox)) {
      const b = buildingBy(this, o.x, o.y);
      if (b && setNow(this, b) && guarded(this, b)) alarmTrip(this, b, null, true);
    }
    return r;
  };
  const baseBlastB = P.blast;
  if (baseBlastB) P.blast = function (this: any, p: any) {
    const r = baseBlastB.apply(this, arguments as any);
    const T = S.blastThrowModel;
    if (BEEP.on && p && this.map && T && T.overpressure && T.charge && this.paneBreaks && fits(this, BEEP.devices.bellbox)) {
      const st = stateOf(this), I = BEEP.intruder;
      if (st.panes == null) st.panes = (this.objects || []).some((o: any) => o && o.pane);
      if (!st.panes) {
        const k = clamp(p.blastScale || 1, .15, 6), cw = DM.cbrt(T.charge.coefficient * DM.pow(Math.max(.1, k), T.charge.exponent));
        const need = this.paneBreaks({ w: I.window[0], d: I.window[1], h: I.window[2], material: 'glass' }) / 2;
        for (const b of this.buildings || []) {
          const dx = Math.max(0, Math.abs(p.x - b.x) - (b.w || 8) / 2), dy = Math.max(0, Math.abs(p.y - b.y) - (b.d || 8) / 2), d = Math.max(.4, Math.hypot(dx, dy));
          if (d > 400 * cw || T.overpressure(d / cw) < need) continue;
          if (setNow(this, b) && guarded(this, b)) alarmTrip(this, b, null, true);
        }
      }
    }
    return r;
  };

  /* THE MINE DETECTOR (Alarms). An engineer sweeping (mines.js: his detector is in use while he sweeps or goes slow)
     swings its head from side to side a metre ahead of him (EST: 0.6 m each way, a sweep each way a second). A metal
     detector's signal from a piece of metal falls as the sixth power of the distance (the head's field reaching it falls as
     the cube, and the field the metal sends back as the cube again), so it rises steeply as the head passes over:
     s = (r0 / r)^6, r0 the metal's own reach (EST 0.2 m for an anti-personnel mine's little metal, 0.45 m for an anti-tank
     mine's). Its tone in his headphones rises with the signal, from 450 Hz at the faintest it gives to 1.8 kHz over the
     mine across two decades of signal (EST: detectors give a rising pitch), its level with it, and nothing under that; set
     down a quarter of a second at a time as the head goes, gliding with it. */
  function detectorRead(sim: any): void {
    const D = BEEP.devices.detector, R = BEEP.detectorRule, now = sim.time;
    if (!fits(sim, D) || !sim.mines || !sim.mines.length || !sim.minesNear) return;
    for (const u of sim.units || []) {
      if (!u.alive || u.zombie || u.vehicle || u.incapacitated || u.weapon !== 'ENGINEER') continue;
      if (!(u.sweeping || u.pace === 'slow' || u.slotPace === 'slow' || !(u.path && u.path.length))) continue;
      const near = sim.minesNear(u, R.reach);
      if (!near.length) continue;
      const a = u.facing != null ? u.facing : u.angle || 0, c = DM.cos(a), sn = DM.sin(a);
      const sig = (t: number) => {
        const lat = R.swing * DM.sin(2 * Math.PI * R.rate * t), hx = u.x + c * R.ahead - sn * lat, hy = u.y + sn * R.ahead + c * lat;
        let s = 0;
        for (const m of near) { const r = Math.max(.05, Math.hypot(m.x - hx, m.y - hy, R.height)); s += DM.pow((m.kind === 'AT' ? R.r0[1] : R.r0[0]) / r, 6); }
        return s;
      };
      /* the tick ahead in four steps, so the glide follows the head over the mine and back */
      const steps = 4, sub = BEEP.every / steps, t0 = now + BEEP.every, sv: number[] = [];
      for (let k = 0; k <= steps; k++) sv.push(sig(t0 + k * sub));
      if (Math.max(...sv) < R.threshold) continue;
      const pitch = (x: number) => Math.round(R.f[0] * DM.pow(R.f[1] / R.f[0], clamp(log10(Math.max(x, 1e-12) / R.threshold) / R.span, 0, 1)) / 25) * 25;
      const s = sounder(sim, 'detector:u' + u.id, 'detector', { t: 'u', id: u.id });
      s.team = u.team; s.x = u.x; s.y = u.y; s.z = (sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0) + 1.5;
      for (let k = 0; k < steps; k++) {
        const a0 = sv[k], a1 = sv[k + 1];
        if (Math.max(a0, a1) < R.threshold) continue;
        s.ev.push([t0 + k * sub, sub, pitch(a0), pitch(a1), null, 10 * log10(clamp(Math.max(a0, a1), R.threshold, 1))]);
        BEEP.stats.detector = (BEEP.stats.detector || 0) + 1;
      }
    }
  }

  /* the hosts' places, kept up as they move; old beeps let go; sounders done with taken off the table */
  function follow(sim: any): void {
    const st = stateOf(sim);
    let byId: any = null;
    if (st.list.some((s: any) => s.dead && !s.ev.length && s.kind !== 'smoke')) {
      st.list = st.list.filter((s: any) => { const keep = !(s.dead && !s.ev.length && s.kind !== 'smoke'); if (!keep) st.byKey.delete(s.key); return keep; });
    }
    for (const s of st.list) {
      if (s.ev.length) { while (s.ev.length && s.ev[0][0] + s.ev[0][1] < sim.time - 10) s.ev.shift(); }
      /* (Sounders aboard) a vehicle's: on its vehicle, or gone with it */
      if (s.host.t === 'v' && !s.dead && s.host.list) { const P = poseOf(sim, s); if (!P) { s.dead = true; stop(s); } else seat(sim, s, P); continue; }
      if (s.host.t !== 'u' || !s.ev.length) continue;
      if (!byId) { byId = new Map(); for (const u of sim.units || []) byId.set(u.id, u); }
      const u = byId.get(s.host.id);
      if (!u) { s.dead = true; continue; }
      s.x = u.x; s.y = u.y; s.z = (sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0) + 1.1;
    }
  }

  /* ---- who hears ------------------------------------------------------------------------------------------------- */
  /* (Sounders aboard) alt: a second part of the same sound, {f, dL} (its frequency, its level over the first's): a horn is
     heard by whichever of its parts stands best over the din where the hearer is, its tone disc's bright band near (where
     the ear's filter has least din), its note far off (the air takes the band, some 0.016 dB a metre at 2.6 kHz, eight
     times the note's at 400 Hz) */
  function hearOne(sim: any, s: any, D: any, f: number, dur: number, t0: number, pure: boolean, alt?: any): void {
    const R = Math.max(reachOf(sim, outL1(s), f, dur), alt ? reachOf(sim, outL1(s) + alt.dL, alt.f, dur) : 0);
    if (!(R > 0)) return;
    const E = BEEP.ear, now = sim.time, own = s.host && s.host.t === 'u' ? s.host.id : null;
    let heard = 0;
    for (const v of sim.units || []) {
      if (!v.alive || v.dead || v.zombie || v.mech || v.isRow || v.editorRemoved || v.id === own) continue;
      if (Math.abs(v.x - s.x) > R || Math.abs(v.y - s.y) > R) continue;
      if (sim.conscious && v.vitals && !sim.conscious(v)) continue;
      const ind = !!(v.vehicle || v.mounted || (sim.indoors && sim.indoors(v)));
      let L = levelAt(sim, s, f, v.x, v.y, ind), T = sim.toneThreshold(v, f, dur), fu = f;
      if (alt) { const L2 = levelAt(sim, s, alt.f, v.x, v.y, ind) + alt.dL, T2 = sim.toneThreshold(v, alt.f, dur); if (L2 - T2 > L - T) { L = L2; T = T2; fu = alt.f; } }
      /* (Sounders aboard) a sounder on a noisy host must also stand over the host's own noise in its band (s.mask, dB at a
         metre in the ear's filter round its tone: an FPV's buzzer under its rotors). Both come the same way, so that noise
         at the hearer is L less the sounder's level at a metre plus the mask: the same shortfall at every range. */
      const Tm = s.mask != null ? L - outL1(s) + s.mask + E.K + E.notice + integ(dur) : -Infinity;
      if (!(L >= T && L >= Tm)) continue;
      if (sim.cryHeardFor && sim.cryHeardFor(v.x, v.y, L, dur, t0) < Math.min(dur, E.need)) { BEEP.stats.masked++; continue; }
      heard++; BEEP.stats.heard++;
      if (BEEP.trace) BEEP.trace.push([now, s.kind, v.id, +L.toFixed(1), +T.toFixed(1)]);
      if (!D.tells || s.team == null || v.team === s.team || v.custody === s.team) continue;
      const told = s.told || (s.told = new Map()), last = told.get(v.id);
      if (last != null && now - last < E.retell) continue;
      told.set(v.id, now);
      if (own != null && v.seen && v.seen.includes(own)) continue;
      if (v.memory && v.memory.source === 'sight' && now - v.memory.time < 4) continue;
      /* where his ears put it: a voice's error, worse when it is faint, and up to twice the bearing's for a pure tone
         where the ears are worst at placing one */
      const d = Math.hypot(s.x - v.x, s.y - v.y), faint = 1 + Math.max(0, E.faint - (L - T)) / E.faint;
      const tone = pure && fu > E.band[0] && fu < E.band[1] ? E.tonal : 1;
      const a = DM.atan2(s.y - v.y, s.x - v.x) + (hh(idn(v.id), s.n * 7 + (now | 0)) * 2 - 1) * E.bearing * faint * tone;
      const r = d * (1 + (hh(s.n * 11, idn(v.id) + (now | 0)) * 2 - 1) * E.range * faint);
      const W = sim.map ? sim.map.w : 1e9, H = sim.map ? sim.map.h : 1e9;
      const bx = clamp(v.x + DM.cos(a) * r, 1, W - 1), by = clamp(v.y + DM.sin(a) * r, 1, H - 1);
      v.memory = { x: bx, y: by, time: now, id: null, source: 'sound', heard: D.tells === 'vehicle' ? 'vehicle' : 'beep' };
      v._stim = { x: bx, y: by, t: now, kind: 'beep' };
      BEEP.stats.heardFoe++;
    }
    s.heardBy = heard;
  }
  const segBuf: any[] = [];
  function hearAll(sim: any, ta: number, tb: number): void {
    const st = stateOf(sim);
    st.din.length = 0;
    for (const s of st.list) {
      const D = BEEP.devices[s.kind];
      if (!D || s.dead || (D.out !== 'air' && D.out !== 'ear' && D.out !== 'cab')) continue;
      /* (Sounders aboard) a cab's speaker: what gets out through the cab (its doors and glass, EST by the device's hull or
         the sounder's own when a door stands open) */
      s.L1o = D.out === 'cab' ? s.L1 - (s.hull != null ? s.hull : D.hull != null ? D.hull : 25) : null;
      if (D.din && s.on) st.din.push(s);
      segBuf.length = 0; segsIn(s, ta, tb, segBuf);
      if (!segBuf.length) continue;
      /* (Sounders aboard) each beep heard once, as it starts (the longest of those starting in the tick): a long press was
         heard afresh every tick by every man in reach, and a motorway pile-up's horns took the Beeps system from 52 to 635
         ms in 50 s of battle. A held device every tick, so a man who comes into its reach hears it. */
      let dur = 0, f = s.f, t0 = segBuf[0][0], fresh = !!D.held, last = s.heardT0;
      for (const g of segBuf) {
        if (!D.held && g[0] <= s.heardT0) continue;
        fresh = true; if (g[0] > last) last = g[0];
        if (g[1] > dur) { dur = g[1]; f = Math.sqrt(g[2] * g[3]); t0 = g[0]; }
      }
      BEEP.stats.beeps += segBuf.length;
      /* (Sounders aboard) a horn is heard by its tone disc's band, not its note (D.fHear, with the unit's own share) */
      let alt: any = null;
      if (D.fHear) { alt = { f, dL: D.noteDb != null ? D.noteDb : -4 }; f = D.fHear * (s.f && D.f ? s.f / D.f : 1); }
      if (fresh) { if (!D.held) s.heardT0 = last; hearOne(sim, s, D, f, Math.min(dur, 2), t0, D.drive !== 'square', alt); }
      /* the infected and the town hear an alarm by the battle's one way for a sound, once a second while it sounds */
      if (D.din && sim.soundEvent && tb - s.evAt >= 1 && ((S.soundHearers && S.soundHearers.list().length) || sim.town)) {
        s.evAt = tb; BEEP.stats.events++;
        sim.soundEvent('alarm', s.x, s.y, { L1: s.L1, indoor: !!s.indoor, by: null });
      }
    }
  }
  /* An alarm is din: a voice heard near one sounding must stand over it as over the rest of the place's noise (cry.ts's
     threshold, by the alarm's A-weighted level at the hearer, its share of the time on taken as its average) */
  const dutyOf = (D: any) => { const p = BEEP.patterns[D.pat]; if (!p || p.event || !(p.period > 0)) return 1; let on = 0; for (const g of p.segs) on += g[1]; return clamp(on / p.period, .01, 1); };
  const baseCryThreshold = P.cryThreshold;
  if (baseCryThreshold) P.cryThreshold = function (this: any, v: any) {
    const T = baseCryThreshold.apply(this, arguments as any);
    const st = this.beeps;
    if (!BEEP.on || !st || !st.din.length || !v) return T;
    let e = 0;
    for (const s of st.din) {
      /* (Sounders aboard) a horn's level at a metre is its tone disc's band's (D.fHear): A-weighted there */
      const D = BEEP.devices[s.kind], ind = !!(v.vehicle || v.mounted || (this.indoors && this.indoors(v))), fh = D.fHear || D.f;
      e += DM.pow(10, (levelAt(this, s, fh, v.x, v.y, ind) + aw(fh) + 10 * log10(dutyOf(D))) / 10);
    }
    if (!(e > 0)) return T;
    const C = S.cryModel, m = (C && C.ear && C.ear.margin) || 6, dp = v.deafUntil && this.time < v.deafUntil ? (C && C.ear && C.ear.deaf) || 16 : 0;
    return 10 * log10(DM.pow(10, (T - m - dp) / 10) + e) + m + dp;
  };

  /* ---- the system ---- */
  function step(sim: any): void {
    const st = stateOf(sim), now = sim.time, ta = st.at == null ? now - BEEP.every : st.at;
    const dt = clamp(now - ta, 0, 2);
    let ids: any = null;
    const byId = () => { if (!ids) { ids = new Map(); for (const u of sim.units || []) ids.set(u.id, u); } return ids; };
    smokeRead(sim, dt);
    chirpRead(sim);
    backupRead(sim, dt);
    watchRead(sim);
    radioRead(sim, byId);
    monitorsRead(sim);
    intruderRead(sim);
    detectorRead(sim);
    /* (Sounders aboard) every family's readers: a vehicle's horn, siren, chimes, alarms and warnings (BEEP.readers) */
    for (const r of BEEP.readers) { if (r.when && !r.when(sim)) continue; r.read(sim, dt, ta, now); }
    follow(sim);
    hearAll(sim, ta, now);
    st.at = now;
  }
  if (root.CinderEngine) root.CinderEngine.system({
    /* (Sounders aboard) the families' readers run in its tick: the drones' reads the drones and their crews */
    name: 'beeps', reads: ['units', 'vehicles', 'fires', 'buildings', 'sound', 'drones', 'droneCrews'], writes: ['beeps', 'units.memory'], every: BEEP.every,
    when: (sim: any) => BEEP.on && !!sim.map,
    run(sim: any) { step(sim); },
  });

  /* ---- for the page ---- */
  /* The sounders that may be heard near (x, y): their beeps now are beepSegs' */
  P.beepsNear = function (this: any, x: number, y: number, R: number, out?: any[]): any[] {
    const o = out || [], st = this.beeps;
    if (!BEEP.on || !st) return o;
    for (const s of st.list) {
      if (s.dead || !(s.on || s.ev.length)) continue;
      if (Math.abs(s.x - x) > R || Math.abs(s.y - y) > R) continue;
      o.push(s);
    }
    return o;
  };
  /* THE LAMPS (What sets it off 7.318). What sounds an alarm is seen as well: the lamps a sounder's own device lights with
     it, lit now, for whoever draws the battle (and for a test): [{x, y, z, cd, rgb, size, kind}], candela and the
     lamp's own colour. Each family adds its own (BEEP.lampers: (sim, now, out)); a lamp is lit by the same clock its
     sounder is driven by, so what is seen and what is heard keep step. Here: a bell box's strobe, lit from its first
     alarm and left flashing after its sounder has timed out (EN 50131-4 stops the sounder, not the lamp); a fire alarm
     system's beacons, all in step as their sounders are; a reversing vehicle's lamp beside its alarm. */
  BEEP.lampers = [] as any[];
  /* (The mayfly 7.348) lights of the same kind that are no sounder's (a rocket's flame, a test bay's warning lamp): asked
     whether or not the battle has a sounder in it (BEEP.lights: (sim, now, out)). */
  BEEP.lights = [] as any[];
  P.alarmLamps = function (this: any): any[] {
    const out: any[] = [];
    if (!BEEP.on) return out;
    for (const f of BEEP.lights) f(this, this.time, out);
    if (!this.beeps) return out;
    for (const f of BEEP.lampers) f(this, this.time, out);
    return out;
  };
  BEEP.lampers.push((sim: any, now: number, out: any[]) => {
    const st = sim.beeps, I = BEEP.intruder.strobe, F = BEEP.smoke.beacon;
    if (st.alarms) for (const a of st.alarms.values()) {
      const q = a.strobe;
      if (q && ((now - q.t0) * I[0]) % 1 < I[1]) out.push({ x: q.x, y: q.y, z: q.z - .12, cd: I[2], rgb: [.35, .55, 1], size: .3, kind: 'strobe' });
    }
    if (st.smokeB) for (const [id, q] of st.smokeB) {
      if (!q.on || q.dead || !q.sys || q.sys === 'smoke') continue;
      for (let k = 0; k < q.n; k++) {
        const s = st.byKey.get('smoke:b' + id + ':' + k);
        if (s && s.on && !s.dead && now >= s.t0 && ((now - s.t0) * F[0]) % 1 < F[1]) out.push({ x: s.x, y: s.y, z: s.z - .1, cd: F[2], rgb: [1, .16, .1], size: .3, kind: 'beacon' });
      }
    }
    if (BEEP.stats.backups) for (const s of st.list) if (s.kind === 'backup' && s.on && !s.dead) out.push({ x: s.x, y: s.y, z: s.z, cd: 300, rgb: [1, .97, .9], size: .22, kind: 'reverse' });
  });

  BEEP.math = { erb, aw, maf, bandOffset, integ, airAlpha, reachOf, levelAt, segsIn, dutyOf, eraOf, watchOf, inside, step, stateOf, spo2Of, eltStep, alarmTrip, closedNow, guarded, setNow, mainsOf,
    /* (Sounders aboard) for the families' readers */
    sounder, start, stop, unitOf, hh, idn, fits, ageOf, poseOf, seat, byIdOf, outL1, dirLoss,
    /* (On battery) */
    fireSystemOf };
})(typeof globalThis !== 'undefined' ? globalThis : this);
