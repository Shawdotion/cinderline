/* GENERATED from src/radio.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* radio.ts (The sky wave 7.41): THE model of a radio link, for the battle and the world. One model: a section's personal
   role radio across a street, a manpack over a fold in the ground, a ship's report to her coast station 1,500 km off by
   the sky, a drone's control link under a jammer: each is a transmitter's power going out of its antenna, along the paths
   the world gives it, into a receiver that hears it against the noise there. Pure and deterministic: every number comes
   from the sets' own figures, the ground (the battle's heights, walls and leaves; the atlas's relief, land and sea), the
   air (sky.ts's refractivity), the upper air (ionosphere.ts) and the sun (atlas-time.ts); transcendentals are the kit's
   (CinderDMath), so a battle reads the same bits in the page and the headless proofs.

     THE SETS      A table of the sets the game's men, vehicles, ships, aircraft and drones carry: their band, power,
                   antenna, bandwidth, receiver noise figure and the signal-to-noise a voice (or a picture, or a control
                   stream) needs. The names are proposals; the figures are in the band of real sets of each kind (EST).
     ANTENNAS      A whip's efficiency from its electrical length (a short monopole's radiation resistance 40 pi^2 (L/lambda)^2
                   against its loss resistance), so a 2.4 m whip on 3 MHz throws away most of its power; its pattern over
                   the real ground (the element and its image, the image weighted by the ground's Fresnel coefficient), so a
                   whip has no zenith and a low dipole has little horizon: NVIS wants the dipole.
     FREE SPACE    Friis: L = 20 log10(4 pi d f / c) (32.45 + 20 log f MHz + 20 log d km).
     THE GROUND    Over the ground between the antennas, ITU-R P.526-15's delta-Bullington method (as recalled; P.452-17 and
                   P.1812-6 use it): the Bullington knife-edge loss over the real profile, plus whatever the smooth spherical
                   earth (P.526 section 3: the first term of the residue series, its ground's electrical constants through K
                   and beta, interpolated in the lit region) loses beyond the Bullington loss of the smooth profile. Beside
                   it the plane earth: the direct ray, the ground-reflected ray and Norton's surface wave in Bullington's
                   form (1957), which is the 40 log d law of two low antennas on VHF and the ground wave on MF. The larger
                   loss of the two is taken: each is right where the other is not (the first term overstates the field
                   within a few tens of kilometres on MF, the plane earth knows no curvature or hill). A rough ground
                   reflects less (Ament's specular share), which fills in the two-ray nulls at UHF; antennas whose
                   polarisations differ lose what they do not share.
     MIXED PATHS   A ground wave over land and sea by Millington's method (P.368's), the field going and coming averaged.
     WALLS         Each wall the line passes through by its material's permittivity and conductivity (materials.ts, from
                   ITU-R P.2040-1): the wave's attenuation inside the slab, alpha = omega sqrt(mu eps'/2) [sqrt(1 + tan^2
                   delta) - 1]^(1/2), along its refracted path (Snell), and its two faces' Fresnel losses. Metal is a screen.
     OVER THE ROOFS  A second ground path over the tops of what the line passed through, as knife edges: the received
                   power is the sum of the two (they come by different routes, so their mean powers add).
     LEAVES        ITU-R P.833-9's one-terminal-in-woodland form A = Am (1 - exp(-d gamma / Am)), Am = 0.18 f^0.752 dB (f
                   MHz), gamma the specific attenuation read from its figure (EST fit 0.3 (f/1 GHz)^0.6 dB/m), d the
                   leaves' depth along the line (trees.js foliageAlong: metres weighted by how dense the leaves are).
     THE AIR       The radio horizon on an earth of radius k a: k = 157 / (157 + dN/dh), dN/dh the refractivity's change
                   over the lowest kilometre of the sky's own column (N = 77.6 p/T + 3.73e5 e/T^2, ITU-R P.453); a surface
                   duct where the lowest 100 m falls faster than 157 N a km. A battle with no place has the standard 4/3.
     THE SKY WAVE  The ionosphere's own modes (ionosphere.ts path(): hops off E, sporadic E, F1 and F2 as ITU-R P.533 takes
                   them, each mode's take-off angle, slant path, basic MUF from its control points (P.1240's F2(D)MUF, the
                   secant law for the others) and the D layer's absorption over its passes: George's index, a flare's, a
                   proton event's, an aurora's). What the radio adds: the spreading along the ray's slant path (Friis), an
                   F mode screened where the E layer or a sporadic-E patch turns the ray back first (f < foE sec phi_E),
                   each ground reflection between hops by its ground's Fresnel coefficient, the loss above the MUF (P.533's
                   130 (f/MUF - 1)^2 for E, F1 and Es, as recalled; for F2 a steep 500 (f/MUF - 1)^2, EST after P.1240's
                   operational MUF: this sky is the day's own, not a month's median, so P.533's gentle F2 law is not
                   ours), P.533's Lz (9.1 dB, as
                   recalled) for all it does not model, and the antennas' gains at the take-off angle. The modes' powers
                   add. The skip zone and NVIS are not rules: they come out of the MUF of a short path and the antennas'
                   patterns.
     NOISE         ITU-R P.372-14 (as recalled): man-made noise Fa = c - d log f by the place (city 76.8/27.7, residential
                   72.5/27.7, rural 67.2/27.7, quiet rural 53.6/28.6), galactic 52 - 23 log f where the frequency is above
                   the ionosphere's critical frequency overhead (below it the sky shuts the galaxy out), atmospheric noise
                   from the world's thunderstorms carried by the night sky (EST: a fit to the shapes of P.372's maps:
                   highest in the tropics and at night, falling with frequency), a thunderstorm near louder still by its
                   flashes (Price and Rind's rate from the sky's own cumulonimbus tops, where they reach the cold);
                   the receiver's own noise figure; an inefficient antenna takes the outside noise down with the signal.
                   So the LUF comes out: by day the D layer eats the low frequencies, at night the noise rises.
     THE OPERATOR  An HF operator picks his frequency from his set's plan by the hour as his skill lets him: the untrained
                   stays on the frequency he was given; the trained keeps the plan's day and night frequencies by his own
                   sun; the skilled reads the hour's prediction (the highest of his frequencies under the optimum working
                   frequency, 0.85 of the month's median MUF at that hour: he knows nothing of today's storm or flare); the
                   elite works each frequency of his plan and keeps the one that comes back best, storms and all. A mind
                   choosing from what it knows, not a die.
     JAMMING       The jammer's power at the victim's receiver by the same model (its own path, antenna, walls and leaves),
                   the share of it in the victim's channel (a barrage spreads its power over its band), against the wanted
                   signal and the noise; a hopping set is jammed only on the hops in the jammed band.
     THE CACHES    A link kept per pair for model.linkTTL (1.5 s) of battle time; the battle's terrain profile per pair of
                   8 m cells; the sky per path and world minute, the k-factor per quarter degree and hour, the atlas's
                   profile per path: each worked at the very figures it is kept by, so whoever asks first, the answer is
                   the same.

   (The G90 7.191) A portable amateur station: the Xiegu G90 and its kin, worked by their modes and as impedances.
     THE MODES     What a receiver demodulates and needs, as a table link() reads: SSB voice in 2,700 Hz at +6 dB (the
                   Merlin's), AM in 6,000 Hz at +9 dB on its carrier (the Skylark's), FM, CW by the operator's ear, FT8 at
                   -21 dB in WSJT-X's 2,500 Hz reference band (as recalled) and JS8's four speeds. A receiver's noise is
                   k T0 B F: it grows as 10 log10 B, so a mode read through a narrower band hears less of it (CW's 500 Hz
                   7.3 dB less than voice's 2,700), and one whose coding reads under the noise gains what its need is under
                   voice's (FT8's -21 against +6: 27.3 dB, so 20 W of FT8 reaches as some 10.8 kW of voice would).
     MORSE BY EAR  A man copying Morse hears through his ear's own filter, some 90 Hz wide at a 600 Hz note: what he needs is
                   in that band, by his skill and his speed (cwNeed), and he slows to what the signal carries (cwSpeed).
     IMPEDANCES    A wire antenna as an open-ended line whose loss is its radiation (Schelkunoff's model, the induced-EMF
                   radiation resistance): a whip, a random wire, an end-fed half wave and an inverted V, each its Z(f), and
                   its SWR at the set's 50 ohms.
     THE STATION   Between the set and its antenna: the antenna's transformer (9:1, 49:1, 1:1), the coaxial feeder (the
                   line's equation and its loss on a mismatch), the set's tuner, and the transmitter's protection folding its
                   power back past its SWR; the receiver sees the same chain from the other end (reciprocity).
     THE TUNER     An L network of a series inductor and a shunt capacitor switched to either side, its parts' limits and
                   their Q: the loads it can match, its loss, the seconds it takes, the best it can do where it cannot.
     THE BATTERY   Each set's draw receiving and keyed, by its mode's duty and its output's amplitude; a report's time in
                   each mode (messageTime) and the charge it takes (messageCost).
     THE OPERATOR'S MODE  The untrained and the trained keep the net's mode; the skilled go to Morse when voice will not
                   read; the elite to a digital mode when Morse fails too and he has a computer (chooseMode).

     CinderRadio.sets / set(key)                 the sets' table
     CinderRadio.link(tx, rx, opts?)             {f, snr, margin, readable (1-5: the voice procedure's readability), quality
                                                 0..1, signal and noise (dBm), d (m), paths: [{kind 'los' | 'diffracted' |
                                                 'ground' | 'sky', loss (dB, isotropic to isotropic), signal, hops, layer,
                                                 elev, muf, why}], muf, why: [plain words]}. tx and rx are either a battle's
                                                 men or points ({x, y} with opts.sim) or the world's places ({lat, lon}),
                                                 each with a set (key or row), and optionally h (antenna height above the
                                                 ground, m), alt (a drone's or aircraft's height above the ground), ant (the
                                                 set's other antenna), ground, noise ('city' ...). opts: sim, t (world
                                                 seconds), f (MHz; else the set's own, or for HF the operator's choice by
                                                 opts.skill), now (the battle's clock, for the cache), noise.
     CinderRadio.muf(a, b, t)                    the path's MUF: {muf, fot, layer, hops, modes, why}
     CinderRadio.luf(a, b, t, set, opts?)        the lowest frequency the set is readable on: {luf, muf, snrAt}
     CinderRadio.best(a, b, t, set, opts?)       the link on the plan's (or the band's) best frequency
     CinderRadio.choose(op, tx, rx, opts?)       the operator's frequency {f, how, why}
     CinderRadio.jamToSignal(jam, rx, tx, opts?) {js (dB, the jammer's power in the victim's channel over the wanted signal),
                                                 sinr, frac (the share of its hops the jammer covers), jammed, why}
     CinderRadio.hours(a, b, day, set, opts?)    the 24 hours of a day: MUF, LUF and whether the set gets through (the map's
                                                 HF prediction chart)
     CinderRadio.kFactor(lat, lon, t)            the air's k-factor there {k, dN, duct, why}
     CinderRadio.noise(rx, f, t, set, opts?)     the noise at a receiver {N (dBm), parts, why}
     CinderRadio.battlePath(sim, a, b)           the battle's ground between two points: its profile, walls and leaves
     CinderRadio.model                           the switch (S.radioModel, in Simulation.livingSwitches: a reader of links
                                                 keeps its old rule while it is off) and the caches' counters
     CinderRadio.clear()                         empties every cache (a test's cold start)
   (The G90 7.191)
     CinderRadio.modes / mode(key)               the modes' table; link(tx, rx, {mode, rxSkill, wpm}) works a set with modes in
                                                 one (its result then carries mode, bw, need, wpm and station: {tx, rx})
     CinderRadio.cwNeed(skill, wpm, bw)          the signal-to-noise in band bw a man needs to copy Morse at wpm (Infinity:
                                                 he reads none); cwSpeed(skill, rxSkill, snr, bw) the speed both men work at
     CinderRadio.antZ(ant, f)                    the antenna's feed impedance {R, X, Rr (its radiation), eff}
     CinderRadio.station(set, ant?, f)           the chain at f: {z, swr (at the transformer's 50 ohms), swrSet (what the
                                                 transmitter sees), lineDb, tuner, fold, txDb (rated power to the antenna's
                                                 terminals), rxEta (the share of a received signal reaching the receiver), why}
     CinderRadio.tune(atu, z, f)                 a tuner on a load {ok, swr0, swr, L (uH), C (pF), side, eta, loss (dB), secs, why}
     CinderRadio.messageTime(mode, chars, skill, opts?)   {secs, tx (s keyed), frames, wpm, can, why}
     CinderRadio.draw(set, mode, keyed)          the set's current (A); messageCost(set, mode, chars, skill, opts?) the time
                                                 and {A, Ah, share (of the set's battery)}; drain(set, dt, txShare, mode) the
                                                 share of its battery dt seconds of that working take
     CinderRadio.chooseMode(op, tx, rx, opts?)   the operator's mode and frequency by his skill {mode, f, wpm, link, how, why}

   Every figure is marked EST where it is ours; a figure from a source names it. Nothing here touches a battle unless
   something asks it for a link (ai-net.js, comms.js, drones.js do, from the builds after this one). */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const Sim = root.CinderSim, SIM = Sim ? Sim.Simulation : null;
  const IONO = ()      => root.CinderIono, SKY = ()      => root.CinderSky, ATL = ()      => root.CinderAtlasTime, MAT = ()      => root.CinderMaterials;

  /* ---- constants and small tools ----------------------------------------------------------------------------------- */
  const PI = Math.PI, RAD = PI / 180, C0 = 299792458, EPS0 = 8.8541878128e-12;
  const RE = 6371;               /* the planet's radius (km), the atlas's */
  const KT0 = -173.98;           /* dBm in one hertz at 290 K: 10 log10(k T0 x 1000) */
  const LZ = 9.1;                /* P.533's loss not otherwise included in a sky-wave mode (dB, as recalled) */
  const MIN_ELEV = 3 * RAD;      /* P.533's lowest ray (as recalled) */
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const smooth = (a        , b        , x        )         => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const lg = (x        )         => DM.log10(x);
  const toDb = (x        )         => 10 * DM.log10(x);
  const fromDb = (x        )         => DM.exp(x * 0.23025850929940458);
  /* the power sum of two levels in dB (two signals by different routes, or a signal's noise and a jammer's) */
  const psum = (a        , b        )         => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + toDb(1 + fromDb(b - a)) : b + toDb(1 + fromDb(a - b));
  const asin = (x        )         => DM.atan2(x, Math.sqrt(Math.max(0, 1 - x * x)));
  const lamOf = (fMHz        )         => C0 / (fMHz * 1e6);
  const r1 = (x        )         => Math.round(x * 10) / 10;

  /* complex numbers as pairs: what the ground's reflection and the surface wave need */
                             
  const cmul = (a    , b    )     => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a    , b    )     => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const csqrt = (a    )     => { const r = Math.hypot(a[0], a[1]), re = Math.sqrt(Math.max(0, (r + a[0]) / 2)), im = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [re, a[1] < 0 ? -im : im]; };
  const cabs = (a    )         => Math.hypot(a[0], a[1]);
  const cexpj = (p        )     => [DM.cos(p), DM.sin(p)];

  /* ---- the ground's electrical constants ---------------------------------------------------------------------------- */
  /* ITU-R P.368-9's classes (as recalled): conductivity sigma (S/m) and relative permittivity eps. Sea water of average
     salinity is some thousand times the conductor dry ground is, which is why a ground wave goes so much farther over it.
     rough: the surface's height deviation (m), for the reflected ray's specular share (EST: a field's tussocks and furrows
     some 5 cm, scrub and stones 10, a moderate sea a quarter of its 1.2 m significant wave height). */
                                                                                            
  const GROUND                         = {
    sea: { key: 'sea', name: 'sea water', sigma: 5, eps: 70, rough: 0.3 },
    fresh: { key: 'fresh', name: 'fresh water', sigma: 3e-3, eps: 80, rough: 0.05 },
    wet: { key: 'wet', name: 'wet ground', sigma: 1e-2, eps: 30, rough: 0.05 },
    land: { key: 'land', name: 'land', sigma: 3e-3, eps: 22, rough: 0.05 },
    medium: { key: 'medium', name: 'medium dry ground', sigma: 1e-3, eps: 15, rough: 0.05 },
    dry: { key: 'dry', name: 'dry ground', sigma: 3e-4, eps: 7, rough: 0.1 },
    vdry: { key: 'vdry', name: 'very dry ground', sigma: 1e-4, eps: 3, rough: 0.1 },
    ice: { key: 'ice', name: 'ice and frozen ground', sigma: 3e-5, eps: 3, rough: 0.02 },
  };
  /* the planet's climates read as ground (EST, after the shapes of ITU-R P.832's world atlas of ground conductivities: the
     wet plains and forests of the temperate zone some 1e-2 to 3e-3, the steppe and the dry Mediterranean 1e-3, desert
     1e-4, frozen ground and ice less still) */
  const CLIM_GROUND                         = { ocean: 'sea', ice: 'ice', tundra: 'dry', boreal: 'land', temperate: 'wet', vir: 'wet', steppe: 'medium',
    desert: 'vdry', mediterranean: 'medium', subtropical: 'land', savanna: 'medium', rainforest: 'wet', mountain: 'dry', cloudforest: 'wet', paramo: 'land',
    puna: 'dry', salt: 'land', lake: 'fresh', floodforest: 'wet', marsh: 'wet' };
  function groundOf(key                           )         { return (key && GROUND[key]) || GROUND.land; }

  /* ---- the modes (The G90 7.191) ------------------------------------------------------------------------------------ */
  /* What a receiver demodulates and what it needs to read it. A receiver's noise is k T0 B F (its band B, its noise factor
     F), so it grows as 10 log10 B: a mode read through a narrower band hears less of it for the same signal, and a mode
     whose coding reads under the noise gains what its need is under voice's. Each row: bw (Hz: the band its
     signal-to-noise is read in, a filter's or a digital mode's reference band), req (dB in that band), width (how its
     readability falls with the margin, as readOf reads it), duty (the mean share of the transmitter's key-down draw above
     receiving while it is keyed: speech's peaks stand some ten times its mean power, so voice a quarter, EST; Morse's
     marks some half its time, EST; FT8 and JS8 a constant envelope through each transmission), voice, ear (read by a
     man's ear: his skill and speed set the need, cwNeed), ref (its need is quoted in its program's 2,500 Hz reference
     band, whatever filter the receiver has), frame (a slotted digital mode: its period, its transmission, the characters a
     frame carries).
       ssb       2,700 Hz at +6 dB: the Merlin's, the battle's voice anchor.
       am        6,000 Hz at +9 dB on the carrier: the Skylark's and the nav/com's. A full carrier at full modulation holds a
                 quarter of its peak envelope power, so a 20 W PEP set makes 5 W of carrier.
       fm        12,000 Hz at +10 dB: an amateur 12.5 kHz channel (2.5 kHz of deviation over 3 kHz of speech, Carson's rule
                 11 kHz, EST) at the Kestrel's need.
       cw        500 Hz; the need by the man's ear (cwNeed below; the trained man's at 12 words a minute stands as the row's).
       ft8       -21 dB in 2,500 Hz (WSJT-X's figure, as recalled); 15 s periods of 12.64 s of transmission (79 symbols of
                 8-FSK at 6.25 baud, 50 Hz wide), 13 characters of free text a frame; a station sends in every other period
                 (the even or the odd, listening in the rest), so its own frames are 30 s apart (every: 2).
       js8*      JS8Call on FT8's frame at four speeds (the user guides' figures, as recalled: slow 25 Hz, 30 s and -28 dB;
                 normal 50 Hz, 15 s, -24; fast 80 Hz, 10 s, -20; turbo 160 Hz, 6 s, -18; some 8, 16, 24 and 40 words a
                 minute, so each frame carries about 20 characters of its compressed text). Its 79 symbols at the speed's
                 baud (an 8-FSK tone's spacing is its baud: 3.125, 6.25, 10, 20) are 25.28, 12.64, 7.9 and 3.95 s (EST).
     The battle's other modes (digital, lora, video, gnss) keep their sets' own bandwidths and needs; their widths are the
     readability's as they always were. */
                                                                             
                                                                                                                                                                  
  const js8 = (key        , name        , req        , secs        , tx        )       => ({ key, name, bw: 2500, req, width: 1, duty: 1, ref: true, frame: { secs, tx, chars: 20 } });
  const MODES                       = {
    ssb: { key: 'ssb', name: 'SSB voice', bw: 2700, req: 6, width: 5, duty: 0.25, voice: true },
    am: { key: 'am', name: 'AM voice', bw: 6000, req: 9, width: 4, duty: 1, voice: true },
    fm: { key: 'fm', name: 'FM voice', bw: 12000, req: 10, width: 3, duty: 1, voice: true },
    cw: { key: 'cw', name: 'CW', bw: 500, req: 0, width: 3, duty: 0.5, ear: true },
    ft8: { key: 'ft8', name: 'FT8', bw: 2500, req: -21, width: 1, duty: 1, ref: true, frame: { secs: 15, tx: 12.64, chars: 13, every: 2 } },
    js8slow: js8('js8slow', 'JS8 slow', -28, 30, 25.28), js8: js8('js8', 'JS8', -24, 15, 12.64),
    js8fast: js8('js8fast', 'JS8 fast', -20, 10, 7.9), js8turbo: js8('js8turbo', 'JS8 turbo', -18, 6, 3.95),
    digital: { key: 'digital', name: 'a digital stream', bw: NaN, req: NaN, width: 1.5, duty: 1 },
    lora: { key: 'lora', name: 'chirp spread spectrum', bw: NaN, req: NaN, width: 1.5, duty: 1 },
    video: { key: 'video', name: 'FM video', bw: NaN, req: NaN, width: 3, duty: 1 },
    gnss: { key: 'gnss', name: 'a navigation code', bw: NaN, req: NaN, width: 1.5, duty: 1 },
  };

  /* ---- Morse by ear (The G90 7.191) --------------------------------------------------------------------------------- */
  /* A man copying Morse hears the note through his ear's own filter, about one equivalent rectangular band wide at the
     note (Glasberg and Moore 1990: ERB = 24.7 (4.37 F + 1) Hz, F in kHz, as recalled; 89.5 Hz at a 600 Hz note). A
     receiver's filter wider than that adds noise only where his ear does not already shut it out, so what he needs in the
     filter's band B is what he needs in his ear less 10 log10(B / ERB): the filter's own 7.3 dB over voice's is not what
     makes Morse carry, his ear is. A steady note is just heard at its critical ratio, some 17 dB over the noise's density
     at 600 Hz (Fletcher's, as recalled): -2.5 dB in the ear's band. Copying text is more than hearing a note: what a man
     needs over that to copy most words right at 12 words a minute (EST): trained 7 dB, skilled 4, elite 2 (the best
     operators are said to copy near -15 dB in 2,500 Hz, as recalled; an elite man at 12 words a minute here -15.0).
     Faster, the elements shorten (a dot is 1.2 / wpm s) while the ear sums a note over some 200 ms, so a dot's energy
     falls with its length: 10 log10(wpm / 12) dB over his need at 12 (EST). The untrained man reads no Morse. Each keys
     and copies at most at his own speed (EST: trained 12, skilled 20, elite 30 words a minute) and slows to what the
     signal carries, down to 12: so at his own top speed every man needs much the same, and the better man copies deeper
     by slowing. */
  const ERB = (fHz        )         => 24.7 * (4.37 * fHz / 1000 + 1);
  const CW_NOTE = 600, CW_HEAR = -2.5;
  const CW_OPS                                           = [null, { wpm: 12, copy: 7 }, { wpm: 20, copy: 4 }, { wpm: 30, copy: 2 }];
  /* the four tiers the operator's choices read (choose's): untrained, trained, skilled, elite */
  const tierOf = (sk        )         => sk < 0.3 ? 0 : sk < 0.6 ? 1 : sk < 0.85 ? 2 : 3;
  const cwOp = (sk        )                                       => CW_OPS[tierOf(sk)];
  function cwNeed(skill        , wpm                           , bw        )         {
    const o = cwOp(skill); if (!o) return Infinity;
    const w = clamp(wpm || o.wpm, 12, o.wpm), e = ERB(CW_NOTE);
    return CW_HEAR + o.copy + 10 * lg(w / 12) - 10 * lg(Math.max(bw, e) / e);
  }
  /* the speed both men work at, the signal-to-noise snr in band bw at the receiving man's set: the slower man's best,
     slowed to what the receiving man's ear carries, not under 12 (0: one of them reads no Morse) */
  function cwSpeed(skill        , rxSkill        , snr        , bw        )         {
    const a = cwOp(skill), b = cwOp(rxSkill); if (!a || !b) return 0;
    const e = ERB(CW_NOTE), ear = snr + 10 * lg(Math.max(bw, e) / e);
    return Math.floor(clamp(12 * fromDb(ear - CW_HEAR - b.copy), 12, Math.min(a.wpm, b.wpm)));
  }
  MODES.cw.req = cwNeed(0.45, 12, MODES.cw.bw);

  /* ---- the sets ------------------------------------------------------------------------------------------------------ */
  /* Each set: its band (MHz), its own frequency f0 (or a plan of frequencies an HF operator chooses from by the hour), its
     mode (what the receiver demodulates, which decides how the signal-to-noise reads), its power (W), its antenna(s), the
     noise bandwidth of its receiver (Hz), its noise figure (dB), the signal-to-noise its traffic needs to be read (dB in
     that bandwidth), the loss of a man's body round a set he wears (dB; EST, after the published losses of body-worn
     antennas: most at UHF), and how its signal is spread (a hopping set's hop band, a direct-sequence set's chip band:
     what a jammer must cover). Names are proposals; the figures are in the band of real sets of each kind (EST each). */
  /* (The G90 7.191) an antenna worked as an impedance may also give its wire's radius r (m), its transformer's impedance
     ratio n2 and loss xdb (dB) where they are not its kind's, and its own feeder (line: null for one on the set itself) */
                                                                                
                                                                                                                                                                                           
                                             
  /* (The G90 7.191) a tuner: its inductor's and capacitor's most (uH, pF) and their Q, the SWR it stops at, its longest
     search and a retune from its memory (s); the chain to the antenna, and the SWR the transmitter keeps its full power to
     (fold; 0: no protection); the set's draw at its supply (A receiving, A keyed at its full power) and the battery it is
     worked from */
                                                                                                                        
                                                                      
                                                                                                            
                      
                                                                                                                       
                                                                                                                                         
                                                  
                                                                                                                           
                                                                                                                       
                                                                                                                          
                      
                                                                                                                                      
                                                                
   
  const HF_PLAN          = [{ f: 6.9, use: 'day' }, { f: 3.6, use: 'night' }, { f: 2.8 }, { f: 4.6 }, { f: 5.4 }, { f: 8.1 }, { f: 9.9 }, { f: 12.3 }, { f: 16.2 }];
  const HQ_PLAN          = [{ f: 9.2, use: 'day' }, { f: 4.4, use: 'night' }, { f: 2.6 }, { f: 3.4 }, { f: 5.8 }, { f: 7.3 }, { f: 11.4 }, { f: 13.9 }, { f: 16.8 }, { f: 19.6 }, { f: 23.4 }];
  /* the maritime HF bands' working frequencies (ITU Radio Regulations Appendix 17's bands, as recalled) */
  const SEA_PLAN          = [{ f: 8.291, use: 'day' }, { f: 4.125, use: 'night' }, { f: 2.182 }, { f: 6.215 }, { f: 12.290 }, { f: 16.420 }, { f: 22.060 }];
  const SETS                           = {};
  function addSet(s          )       { SETS[s.key] = s; }
  addSet({ key: 'wren', name: 'Wren', role: 'personal role radio (a section\'s own net)', band: [2400, 2483.5], f0: 2441, plan: null, mode: 'digital', W: 0.05,
    ant: { kind: 'whip', L: 0.031, Rloss: 2, h: 1.6 }, bw: 20000, nf: 9, req: 7, body: 4, feeder: 0, hop: 0, spread: 22,
    why: '2.4 GHz direct-sequence voice at 50 mW, a stub on the man (after the British PRR, EST)' });
  addSet({ key: 'kestrel', name: 'Kestrel', role: 'manpack VHF (platoon and company nets)', band: [30, 87.975], f0: 52, plan: null, mode: 'fm', W: 4,
    ant: { kind: 'whip', L: 1.2, Rloss: 6, h: 1.7 }, ants: { long: { kind: 'whip', L: 2.7, Rloss: 6, h: 2.3, name: 'the long whip' } }, bw: 16000, nf: 8, req: 10, body: 2, feeder: 0.5, hop: 58, spread: 0,
    why: '30-88 MHz FM hopping at 4 W, a 1.2 m whip (after SINCGARS and Clansman manpacks, EST)' });
  addSet({ key: 'harrier', name: 'Harrier', role: 'vehicle VHF', band: [30, 87.975], f0: 52, plan: null, mode: 'fm', W: 50,
    ant: { kind: 'whip', L: 2.6, Rloss: 3, h: 3.8 }, bw: 16000, nf: 7, req: 10, body: 0, feeder: 1, hop: 58, spread: 0,
    why: '30-88 MHz FM at 50 W on a 2.6 m whip on the hull (after vehicle SINCGARS, EST)' });
  addSet({ key: 'merlin', name: 'Merlin', role: 'HF manpack', band: [1.6, 30], f0: 6.9, plan: HF_PLAN, mode: 'ssb', W: 20,
    ant: { kind: 'whip', L: 2.4, Rloss: 8, h: 1.5 }, ants: { nvis: { kind: 'dipole', h: 4.5, g0: 2.15, eff: 0.7, name: 'a dipole on short poles for NVIS' } },
    bw: 2700, nf: 12, req: 6, body: 1, feeder: 0.5, hop: 0, spread: 0,
    why: '1.6-30 MHz SSB at 20 W, a 2.4 m whip or a low dipole (after the PRC-320 and PRC-150, EST)' });
  addSet({ key: 'osprey', name: 'Osprey', role: 'HF station (a headquarters)', band: [1.6, 30], f0: 9.2, plan: HQ_PLAN, mode: 'ssb', W: 400,
    ant: { kind: 'lpda', h: 15, g0: 6.5, eff: 0.9 }, ants: { dipole: { kind: 'dipole', h: 10, g0: 2.15, eff: 0.9, name: 'a dipole at 10 m' } },
    bw: 2700, nf: 10, req: 6, body: 0, feeder: 1.5, hop: 0, spread: 0,
    why: '400 W SSB into a log-periodic at 15 m (EST)' });
  addSet({ key: 'petrel', name: 'Petrel', role: 'ship\'s MF/HF', band: [1.6, 27.5], f0: 8.291, plan: SEA_PLAN, mode: 'ssb', W: 400,
    ant: { kind: 'whip', L: 10, Rloss: 2, h: 12 }, bw: 2700, nf: 10, req: 6, body: 0, feeder: 1, hop: 0, spread: 0, noise: 'quiet',
    why: '400 W SSB into a 10 m whip on the superstructure, the maritime bands (EST)' });
  addSet({ key: 'coast', name: 'Coast station', role: 'a coast radio station (Ust-Vir radio and one a coast)', band: [1.6, 27.5], f0: 8.291, plan: SEA_PLAN, mode: 'ssb', W: 1000,
    ant: { kind: 'whip', L: 18, Rloss: 1, h: 0 }, ants: { lpda: { kind: 'lpda', h: 20, g0: 7, eff: 0.9, name: 'a log-periodic at 20 m' } },
    bw: 2700, nf: 10, req: 6, body: 0, feeder: 1.5, hop: 0, spread: 0,
    why: '1 kW SSB into an 18 m mast radiator over a ground system (EST)' });
  addSet({ key: 'swift', name: 'Swift', role: 'aircraft HF', band: [2, 30], f0: 8.9, plan: HQ_PLAN, mode: 'ssb', W: 200,
    ant: { kind: 'whip', L: 3, Rloss: 15, h: 0, pol: 'V' }, bw: 2700, nf: 10, req: 6, body: 0, feeder: 1, hop: 0, spread: 0, noise: 'residential',
    why: '200 W SSB into a notch or wire antenna that is short on the low bands (after the ARC-190 class, EST); the aircraft\'s own electrics its noise' });
  addSet({ key: 'skylark', name: 'Skylark', role: 'aircraft V/UHF AM', band: [118, 400], f0: 251, plan: null, mode: 'am', W: 15,
    ant: { kind: 'blade', g0: 0, eff: 0.9, h: 0 }, bw: 6000, nf: 8, req: 9, body: 0, feeder: 1, hop: 0, spread: 0,
    why: '118-137 and 225-400 MHz AM at 15 W on a blade (EST)' });
  /* (The stack 7.156) a light aeroplane's VHF airband transceiver, the COM half of its nav/coms: 118 to 136.975 MHz AM at
     10 W into a bent quarter-wave whip on the cabin's roof (after the KX 155's and the GNS 430's 10 W, EST) */
  addSet({ key: 'airCom', name: 'Nav/com', role: 'a light aeroplane\'s VHF airband COM', band: [118, 136.975], f0: 122.8, plan: null, mode: 'am', W: 10,
    ant: { kind: 'whip', L: 0.6, Rloss: 2, h: 0 }, bw: 6000, nf: 8, req: 9, body: 0, feeder: 1.5, hop: 0, spread: 0,
    why: '118-136.975 MHz AM at 10 W into a quarter-wave bent whip on the cabin roof (after the KX 155 and the GNS 430, EST)' });
  addSet({ key: 'midgeCtl', name: 'Midge (control)', role: 'a drone\'s control link', band: [860, 930], f0: 868, plan: null, mode: 'lora', W: 0.25,
    ant: { kind: 'whip', L: 0.086, Rloss: 2, h: 1.5 }, bw: 500000, nf: 6, req: -7, body: 1, feeder: 0, hop: 26, spread: 0,
    why: 'a chirp-spread hopping control link at 250 mW on 868 MHz (after the hobby links FPVs fly on, EST)' });
  addSet({ key: 'midgeVid', name: 'Midge (video)', role: 'a drone\'s analogue video', band: [5725, 5875], f0: 5800, plan: null, mode: 'video', W: 0.6,
    ant: { kind: 'whip', L: 0.013, Rloss: 1, h: 0, pol: 'C' }, ants: { patch: { kind: 'patch', g0: 8, eff: 0.9, h: 1.5, pol: 'C', name: 'the goggles\' patch, pointed' } },
    bw: 20e6, nf: 8, req: 12, body: 0, feeder: 0, hop: 0, spread: 0,
    why: '5.8 GHz FM video at 600 mW (EST): a picture needs some 12 dB of carrier over noise' });
  addSet({ key: 'shrike', name: 'Shrike', role: 'a man-portable drone jammer', band: [860, 5875], f0: 2441, plan: null, mode: 'jam', W: 20,
    ant: { kind: 'patch', g0: 12, eff: 0.9, h: 1.5, pol: 'V' }, bw: 0, nf: 0, req: 0, body: 0, feeder: 0, hop: 0, spread: 0,
    jam: [[860, 930, 20], [2400, 2483.5, 20], [5725, 5875, 20]],
    why: 'three barrage bands, 20 W each, into a pointed yagi of 12 dBi (after the published drone-gun class, EST)' });
  addSet({ key: 'raven', name: 'Raven', role: 'a vehicle\'s VHF communications jammer', band: [30, 88], f0: 52, plan: null, mode: 'jam', W: 500,
    ant: { kind: 'whip', L: 2.6, Rloss: 3, h: 3.8 }, bw: 0, nf: 0, req: 0, body: 0, feeder: 1, hop: 0, spread: 0,
    jam: [[30, 88, 500]],
    why: 'a 500 W barrage over the whole VHF band (EST)' });
  /* A direction-finding receiver: it hears an emission in the emitter's own channel (a direct-sequence set's whole chip
     band, which it cannot despread), and takes a bearing on what it hears some 6 dB over its noise (EST, after the
     published class of tactical VHF/UHF direction finders: a ring of vertical elements of some 0 dBi) */
  addSet({ key: 'owl', name: 'Owl', role: 'a direction-finding receiver (an EW operator\'s, or a command post\'s)', band: [20, 3000], f0: 52, plan: null, mode: 'digital', W: 0,
    ant: { kind: 'array', g0: 0, eff: 0.9, h: 2, pol: 'V' }, bw: 16000, nf: 10, req: 6, body: 1, feeder: 1, hop: 0, spread: 0,
    why: 'a 20-3000 MHz direction finder on a ring of vertical elements (EST)' });
  /* (The constellation 7.160) A satellite navigation receiver's front end: a right-hand circular patch with its low-noise
     amplifier in it (2 dB), 2.046 MHz of band round L1 (the C/A code's main lobe); its signal is far under the noise in
     that band and is read by correlation, so what it needs is said as a carrier to noise density: some 28 dB-Hz to keep
     tracking (EST, a good receiver's code and carrier loops), which is -35 dB in its band. */
  addSet({ key: 'gnss', name: 'GNSS receiver', role: 'a satellite navigation receiver (GPS L1)', band: [1100, 1650], f0: 1575.42, plan: null, mode: 'gnss', W: 0,
    ant: { kind: 'gnssPatch', g0: 3, eff: 1, h: 1.5, pol: 'C' }, bw: 2.046e6, nf: 2, req: -35.1, body: 0, feeder: 0, hop: 0, spread: 2.046,
    why: 'an L1 receiver behind an active right-hand circular patch (2 dB amplifier at the antenna, 2 MHz of front end), tracking to some 28 dB-Hz (EST)' });
  /* (On the beam) The radio beacons of the air (navaids.ts stands them at their places on the planet) and an aeroplane's
     receivers for them. A VOR: 108 to 117.95 MHz AM from a ring of Alford loops on a counterpoise, horizontally polarised,
     some 200 W for a high-altitude station and 50 W for a terminal one (EST: navaids.ts gives each station its own). An
     ILS localizer: 108.1 to 111.95 MHz from an array of log-periodic dipoles across the runway's far end (EST 15 W, the
     array's peak 10 dBi); its glide slope: 328.6 to 335.4 MHz from two dipoles on a mast over the ground in front of it
     (EST 5 W); an NDB: 190 to 535 kHz from a top-loaded mast (the top hat taken as a whip of twice the mast's height, its
     ground system's loss 4 ohm, EST); a DME: pulse pairs at 962 to 1213 MHz, 1 kW peak (EST). Aboard: the nav receiver
     behind the fin's V dipole (EST 25 kHz of IF, a noise figure of 8 dB, the NAV flag held to some 18 dB of carrier over
     noise, about 2 uV at its input), its glide slope receiver, the ADF behind its sense wire (2.5 kHz, a bearing to some
     6 dB) and a DME interrogator (250 W peak). Figures EST each, in the band of the published sets. */
  addSet({ key: 'vor', name: 'VOR', role: 'a VHF omnidirectional range (its carrier, 30 Hz signals and ident)', band: [108, 117.95], f0: 113, plan: null, mode: 'am', W: 200,
    ant: { kind: 'loop', g0: 0, eff: 0.9, h: 4.6, pol: 'H' }, bw: 25000, nf: 8, req: 18, body: 0, feeder: 1, hop: 0, spread: 0,
    why: 'a ground VOR, Alford loops 4.6 m up on a counterpoise, horizontally polarised (EST)' });
  addSet({ key: 'loc', name: 'Localizer', role: 'an ILS localizer\'s course and clearance', band: [108.1, 111.95], f0: 110.9, plan: null, mode: 'am', W: 15,
    ant: { kind: 'lpda', g0: 10, eff: 0.9, h: 3, pol: 'H' }, bw: 25000, nf: 8, req: 18, body: 0, feeder: 1, hop: 0, spread: 0,
    why: 'an ILS localizer: an array of log-periodic dipoles 3 m up beyond the runway\'s stop end, 10 dBi at its peak (EST)' });
  addSet({ key: 'gs', name: 'Glide slope', role: 'an ILS glide slope', band: [328.6, 335.4], f0: 330.8, plan: null, mode: 'am', W: 5,
    ant: { kind: 'lpda', g0: 8, eff: 0.9, h: 4.3, pol: 'H' }, bw: 25000, nf: 9, req: 18, body: 0, feeder: 1, hop: 0, spread: 0,
    why: 'a null-reference glide slope: two dipoles in corner reflectors on a mast, the lower carrying the carrier (EST)' });
  addSet({ key: 'ndb', name: 'NDB', role: 'a non-directional beacon', band: [0.19, 0.535], f0: 0.245, plan: null, mode: 'am', W: 25,
    ant: { kind: 'whip', L: 30, Rloss: 4, h: 0 }, bw: 2500, nf: 10, req: 6, body: 0, feeder: 0.5, hop: 0, spread: 0,
    why: 'an MF beacon: a top-loaded mast over a ground system, a few per cent efficient (EST)' });
  addSet({ key: 'dme', name: 'DME', role: 'distance measuring equipment (a ground transponder)', band: [962, 1213], f0: 1041, plan: null, mode: 'digital', W: 1000,
    ant: { kind: 'blade', g0: 8, eff: 0.9, h: 6, pol: 'V' }, bw: 1e6, nf: 8, req: 10, body: 0, feeder: 2, hop: 0, spread: 0,
    why: 'a DME transponder, 1 kW peak pulse pairs into an 8 dBi collinear on the station (EST)' });
  addSet({ key: 'airNav', name: 'Nav receiver', role: 'a light aeroplane\'s VOR and localizer receiver', band: [108, 117.95], f0: 113, plan: null, mode: 'am', W: 0,
    ant: { kind: 'blade', g0: -2, eff: 0.9, h: 0, pol: 'H' }, bw: 25000, nf: 8, req: 18, body: 0, feeder: 1.5, hop: 0, spread: 0,
    why: 'the nav half of a nav/com behind the fin\'s V dipole (after the KX 155\'s and the GNS 430\'s, EST)' });
  addSet({ key: 'airGs', name: 'Glide slope receiver', role: 'a light aeroplane\'s glide slope receiver', band: [328.6, 335.4], f0: 330.8, plan: null, mode: 'am', W: 0,
    ant: { kind: 'blade', g0: -3, eff: 0.9, h: 0, pol: 'H' }, bw: 25000, nf: 9, req: 18, body: 0, feeder: 2, hop: 0, spread: 0,
    why: 'a glide slope receiver on the nav antenna\'s splitter (EST)' });
  addSet({ key: 'airAdf', name: 'ADF', role: 'an automatic direction finder', band: [0.19, 1.75], f0: 0.245, plan: null, mode: 'am', W: 0,
    ant: { kind: 'whip', L: 1.2, Rloss: 2, h: 0 }, bw: 2500, nf: 10, req: 6, body: 0, feeder: 0.5, hop: 0, spread: 0,
    why: 'an ADF: crossed loops and a sense wire under the cabin (after the KR 87\'s figures, EST)' });
  addSet({ key: 'airDme', name: 'DME interrogator', role: 'an aeroplane\'s DME', band: [1025, 1150], f0: 1104, plan: null, mode: 'digital', W: 250,
    ant: { kind: 'blade', g0: 0, eff: 0.9, h: 0, pol: 'V' }, bw: 1e6, nf: 10, req: 10, body: 0, feeder: 2, hop: 0, spread: 0,
    why: 'a DME interrogator, 250 W peak into a belly blade (EST)' });
  /* (The G90 7.191) A portable amateur station's transceivers, each worked by its modes and as an impedance at its 50 ohms
     (station(), below). Figures as their makers publish them where it says so (the G90's from its manual and the ARRL's
     review of it, QST 2021; the IC-705's from Icom's table; the KX2's from Elecraft's), else as recalled or EST. Their plans
     are the IARU Region 1 band plans' usual frequencies by mode (the war's region, as recalled): SSB and CW about the QRP
     centres, FT8 and JS8 on their programs' own frequencies, AM about its usual calling frequencies; each plan's day
     frequency on 40 m and its night one on 80 m, as an NVIS station's are. The bands each transmits on are its own
     (what the set will key on, as recalled), not the plan's. Each is worked here from the ground (no body round it) on a
     wire through 5 m of RG-58 (its matched loss some 1.4 dB a 100 ft at 10 MHz, as recalled: 4.6 dB a 100 m), the
     transformer at the antenna's feed. */
  const COAX5       = { name: '5 m of RG-58', m: 5, db: 4.6, vf: 0.66, z0: 50 };
  const HAM_PLANS                          = {
    ssb: [{ f: 7.090, use: 'day' }, { f: 3.690, use: 'night' }, { f: 1.843 }, { f: 5.363 }, { f: 14.285 }, { f: 18.130 }, { f: 21.285 }, { f: 24.950 }, { f: 28.360 }],
    cw: [{ f: 7.030, use: 'day' }, { f: 3.560, use: 'night' }, { f: 1.836 }, { f: 5.354 }, { f: 10.116 }, { f: 14.060 }, { f: 18.086 }, { f: 21.060 }, { f: 24.906 }, { f: 28.060 }],
    am: [{ f: 7.175, use: 'day' }, { f: 3.615, use: 'night' }, { f: 29.000 }],
    ft8: [{ f: 7.074, use: 'day' }, { f: 3.573, use: 'night' }, { f: 1.840 }, { f: 5.357 }, { f: 10.136 }, { f: 14.074 }, { f: 18.100 }, { f: 21.074 }, { f: 24.915 }, { f: 28.074 }],
    js8: [{ f: 7.078, use: 'day' }, { f: 3.578, use: 'night' }, { f: 1.842 }, { f: 10.130 }, { f: 14.078 }, { f: 18.104 }, { f: 21.078 }, { f: 24.922 }, { f: 28.078 }],
  };
  HAM_PLANS.js8slow = HAM_PLANS.js8fast = HAM_PLANS.js8turbo = HAM_PLANS.js8;
  /* the VHF and UHF plans of the sets that have them: FM's calling frequencies, SSB's and FT8's on 6 m and 2 m (as recalled) */
  const VU_PLANS                          = { ...HAM_PLANS, fm: [{ f: 145.500, use: 'day' }, { f: 433.500 }, { f: 51.510 }],
    ssb: HAM_PLANS.ssb.concat([{ f: 50.150 }, { f: 144.300 }, { f: 432.200 }]), ft8: HAM_PLANS.ft8.concat([{ f: 50.313 }, { f: 144.174 }]) };
  /* the bands a set keys on (MHz): the G90's 160 to 10 m with its 60 m as its manual gives it, 5.3305 to 5.405; the rest of
     each band's edges as recalled */
  const HF_TX             = [[1.8, 2.0], [3.5, 4.0], [5.3305, 5.405], [7.0, 7.3], [10.1, 10.15], [14.0, 14.35], [18.068, 18.168], [21.0, 21.45], [24.89, 24.99], [28.0, 29.7]];
  const VU_TX             = HF_TX.concat([[50, 54], [144, 148], [430, 450]]);
  const DIGI = ['ft8', 'js8slow', 'js8', 'js8fast', 'js8turbo'];
  /* The antennas a portable station strings up (EST each): a random wire of 12.5 m (the handbooks' 41 ft, which keeps clear
     of a half wave on every HF band) through a 9:1 unun against a counterpoise on the ground (its loss some 15 ohm); an
     end-fed half wave cut for 7.1 MHz (0.97 of the half wave, the end effect), through a 49:1 transformer, its short
     counterpoise carrying little current at the wire's high-impedance end (5 ohm); an inverted V for 40 m, its apex at
     7 m and its legs some 35 degrees down to 1 m, its currents' mean height some 5.5 m (8 ohm of the near ground's loss);
     a telescopic whip on a counterpoise (10 ohm). The wires 1 mm across, the whips 6 to 8 mm. */
  const WIRE125      = { kind: 'wire', L: 12.5, h: 5, Rloss: 15, name: 'a 12.5 m random wire through a 9:1 unun' };
  const EFHW40      = { kind: 'efhw', L: 20.5, h: 7, Rloss: 5, name: 'an end-fed half wave for 40 m through a 49:1 transformer' };
  const INVV40      = { kind: 'invV', L: 20.5, h: 5.5, Rloss: 8, name: 'an inverted V for 40 m, its apex at 7 m' };
  const WHIP25      = { kind: 'whip', L: 2.5, h: 1.5, Rloss: 10, r: 0.004, line: null, name: 'a 2.5 m telescopic whip on a counterpoise, on the set' };
  /* The Xiegu G90: a 20 W HF SDR transceiver, receiving 0.5 to 30 MHz and keying on the amateur bands, SSB, CW and AM (its
     manual; its AM carrier a quarter of its peak, 5 W, EST), a spectrum and waterfall display (+-24 kHz, 48 kHz across, its
     manual), its
     own automatic tuner (its maker's range 15 to 250 ohm and its first tune within 10 s: the network sized so its range on
     80 m is that, 4.4 uH and 1,350 pF, its inductor's Q 100, EST), at 13.8 V: 0.5 A receiving and 4.4 A at 20 W, as the
     ARRL's review measured (its maker's ratings 0.75 A and 8 A at most); its receiver's noise figure EST 12 dB (on HF the
     world's noise is far over it). Worked here from a 12.8 V, 7 Ah LiFePO4 pack (EST), and with a computer on its USB
     audio for the digital modes. */
  addSet({ key: 'g90', name: 'Xiegu G90', role: 'a 20 W HF SDR transceiver (a portable amateur station)', band: [0.5, 30], f0: 7.090, plan: HAM_PLANS.ssb, mode: 'ssb', W: 20,
    modes: ['ssb', 'cw', 'am'].concat(DIGI), Wm: { am: 5 }, filters: { ssb: 2700, cw: 500, am: 6000 }, plans: HAM_PLANS, tx: HF_TX,
    ant: WIRE125, ants: { efhw: EFHW40, invV: INVV40, whip: WHIP25 },
    bw: 2700, nf: 12, req: 6, body: 0, feeder: 0, hop: 0, spread: 0,
    match: { line: COAX5, atu: { name: 'its own automatic tuner', L: 4.4, C: 1350, QL: 100, QC: 1000, goal: 1.5, secs: 10, memo: 0.3 }, fold: 2 },
    power: { V: 13.8, rx: 0.5, tx: 4.4, bat: { V: 12.8, Ah: 7, name: 'a 12.8 V 7 Ah LiFePO4 pack' } }, scope: 48,
    why: '20 W SSB, CW and AM on the HF amateur bands from a portable SDR with its own tuner, into a random wire (after the Xiegu G90)' });
  /* The Icom IC-705: 10 W from HF to 70 cm (2.5 W of AM carrier), SSB, CW, AM, FM and the digital modes on its USB audio, a
     real-time spectrum scope (span EST 1 MHz at its widest), its own GPS receiver (noted for the satellite road: a
     receiver of the battle's own GPS when that comes to it), no tuner of its own (Icom's AH-705 is separate); at 13.8 V
     some 0.3 A standing by and 0.5 A at full audio (0.4 worked here, EST), under 3 A at 10 W (Icom's table); on its own
     BP-272 pack (7.4 V, 1,880 mAh as recalled) 5 W, Icom's three hours at 1:1:8. Worked here at 10 W from a 12.8 V 6 Ah
     pack (EST). */
  addSet({ key: 'ic705', name: 'Icom IC-705', role: 'a 10 W HF to 70 cm portable SDR transceiver', band: [0.03, 470], f0: 7.090, plan: HAM_PLANS.ssb, mode: 'ssb', W: 10,
    modes: ['ssb', 'cw', 'am', 'fm'].concat(DIGI), Wm: { am: 2.5 }, filters: { ssb: 2700, cw: 500, am: 6000, fm: 12000 }, plans: VU_PLANS, tx: VU_TX,
    ant: EFHW40, ants: { wire: WIRE125, invV: INVV40, whip: WHIP25 },
    bw: 2700, nf: 9, req: 6, body: 0, feeder: 0, hop: 0, spread: 0,
    match: { line: COAX5, atu: null, fold: 2 }, power: { V: 13.8, rx: 0.4, tx: 3.0, bat: { V: 12.8, Ah: 6, name: 'a 12.8 V 6 Ah LiFePO4 pack' } }, scope: 1000, gps: true,
    why: '10 W SSB, CW, AM, FM and digital from HF to 70 cm, an end-fed half wave with no tuner (after the Icom IC-705)' });
  /* The Yaesu FT-818: 6 W from HF to 70 cm (1.5 W of AM carrier, EST), its SSB filter 2.2 kHz and no narrow CW filter fitted
     as it comes (as recalled: Morse through the 2.2 kHz filter, the man's ear its narrow one), no tuner; some 0.45 A
     receiving and 2.4 A at 6 W (as recalled, EST). Worked from a 12.8 V 6 Ah pack (EST; its own 9.6 V 1.9 Ah Ni-MH, as
     recalled, gives it less). */
  addSet({ key: 'ft818', name: 'Yaesu FT-818', role: 'a 6 W HF to 70 cm portable transceiver', band: [0.1, 470], f0: 7.090, plan: HAM_PLANS.ssb, mode: 'ssb', W: 6,
    modes: ['ssb', 'cw', 'am', 'fm'].concat(DIGI), Wm: { am: 1.5 }, filters: { ssb: 2200, cw: 2200, am: 6000, fm: 12000 }, plans: VU_PLANS, tx: VU_TX,
    ant: EFHW40, ants: { wire: WIRE125, invV: INVV40, whip: WHIP25 },
    bw: 2200, nf: 12, req: 6, body: 0, feeder: 0, hop: 0, spread: 0,
    match: { line: COAX5, atu: null, fold: 2 }, power: { V: 13.8, rx: 0.45, tx: 2.4, bat: { V: 12.8, Ah: 6, name: 'a 12.8 V 6 Ah LiFePO4 pack' } },
    why: '6 W SSB, CW, AM, FM and digital from HF to 70 cm, an end-fed half wave (after the Yaesu FT-818)' });
  /* The Elecraft KX2: 10 W on 80 to 10 m (2.5 W of AM carrier, EST), SSB, CW, AM and data, its KXAT2 tuner fitted (its
     maker's "up to 10:1": sized so its range on 80 m is that, 6.6 uH and 2,650 pF, EST), 135 to 150 mA receiving (Elecraft's),
     some 2.4 A at 10 W (EST), its own 2.6 Ah Li-ion pack (as recalled, 11.1 V). */
  addSet({ key: 'kx2', name: 'Elecraft KX2', role: 'a 10 W HF portable transceiver (80 to 10 m)', band: [0.5, 30], f0: 7.090, plan: HAM_PLANS.ssb, mode: 'ssb', W: 10,
    modes: ['ssb', 'cw', 'am'].concat(DIGI), Wm: { am: 2.5 }, filters: { ssb: 2700, cw: 500, am: 6000 }, plans: HAM_PLANS, tx: HF_TX.slice(1),
    ant: WIRE125, ants: { efhw: EFHW40, invV: INVV40, whip: WHIP25 },
    bw: 2700, nf: 10, req: 6, body: 0, feeder: 0, hop: 0, spread: 0,
    match: { line: COAX5, atu: { name: 'its KXAT2 tuner', L: 6.6, C: 2650, QL: 100, QC: 1000, goal: 1.5, secs: 6, memo: 0.2 }, fold: 2 },
    power: { V: 11.1, rx: 0.15, tx: 2.4, bat: { V: 11.1, Ah: 2.6, name: 'its own 2.6 Ah Li-ion pack' } },
    why: '10 W SSB, CW and data on 80 to 10 m with its own tuner, into a random wire (after the Elecraft KX2)' });
  /* A (tr)uSDX-class kit set: 5 W on five bands (80, 60, 40, 30 and 20 m, the five-band board's, as recalled), SSB, CW and AM
     made by its own processor, the digital modes over its USB audio; DSP filters (2.4 kHz SSB, 500 Hz CW); no tuner and no
     protection of its power stage beyond itself (fold 0: it keys its full power into whatever it is given, EST); some 70 mA
     receiving and 1 A at 5 W (EST); three 18650 Li-ion cells, 11.1 V 3 Ah (EST). */
  addSet({ key: 'trusdx', name: '(tr)uSDX', role: 'a 5 W five-band HF kit transceiver', band: [0.5, 30], f0: 7.090, plan: HAM_PLANS.ssb, mode: 'ssb', W: 5,
    modes: ['ssb', 'cw', 'am'].concat(DIGI), Wm: { am: 1.25 }, filters: { ssb: 2400, cw: 500, am: 6000 }, plans: HAM_PLANS, tx: HF_TX.slice(1, 6),
    ant: EFHW40, ants: { wire: WIRE125, invV: INVV40, whip: WHIP25 },
    bw: 2400, nf: 14, req: 6, body: 0, feeder: 0, hop: 0, spread: 0,
    match: { line: COAX5, atu: null, fold: 0 }, power: { V: 11.1, rx: 0.07, tx: 1.0, bat: { V: 11.1, Ah: 3, name: 'three 18650 Li-ion cells' } },
    why: '5 W SSB, CW and AM on five HF bands from a kit set the size of a sandwich (after the (tr)uSDX), an end-fed half wave' });
  /* A 27 MHz citizens' band set in a vehicle: 40 channels, 26.965 to 27.405 MHz, AM at the 4 W of carrier the rules allow (the
     FCC's, as recalled), channel 19 (27.185) its own; into a quarter-wave whip on the vehicle's roof trimmed to the band's
     middle (2.67 m, the end effect's 0.97 of the quarter wave; the roof its ground, 4 ohm, EST) through 5 m of RG-58; its
     power stage folding back past 3:1 (EST); some 0.4 A receiving and 1.3 A keyed (EST), from the vehicle's battery. */
  addSet({ key: 'cb', name: 'CB', role: 'a 27 MHz citizens\' band set in a vehicle (40 channels, AM)', band: [26.965, 27.405], f0: 27.185, plan: null, mode: 'am', W: 4,
    modes: ['am'], filters: { am: 6000 }, tx: [[26.965, 27.405]],
    ant: { kind: 'whip', L: 2.67, h: 1.6, Rloss: 4, r: 0.003, name: 'a quarter-wave whip on the vehicle\'s roof' },
    bw: 6000, nf: 10, req: 9, body: 0, feeder: 0, hop: 0, spread: 0,
    match: { line: COAX5, atu: null, fold: 3 }, power: { V: 13.8, rx: 0.4, tx: 1.3, bat: { V: 12, Ah: 60, name: 'the vehicle\'s battery' } },
    why: '27 MHz AM at 4 W into a quarter-wave whip on a vehicle (a citizens\' band set, EST)' });
  function setOf(s     )           { return typeof s === 'string' ? (SETS[s] || SETS.kestrel) : (s && s.band ? s : SETS.kestrel); }
  const isHF = (f        )          => f < 30;

  /* ---- antennas ------------------------------------------------------------------------------------------------------ */
  /* A whip's radiation resistance: a short monopole's 40 pi^2 (L/lambda)^2 with its triangular current (Kraus), eased to a
     quarter wave's 36.5 ohm and held there (EST: longer whips are not modelled). */
  function rRad(L        , lam        )         { const r = L / lam; if (r >= 0.25) return 36.5; const q = r / 0.25; return 40 * PI * PI * r * r * (1 + 0.48 * q * q); }
  function effOf(a     , fMHz        )         {
    /* (The G90 7.191: a whip given its radius is worked as an impedance, its efficiency antZ's, which is rRad's own up to a
       quarter wave and the line's beyond it, so its link and its station's words read one law; the battle's whips keep
       rRad's) */
    if (a.kind === 'whip' && a.r != null) return antZ(a, fMHz).eff;
    if (a.kind === 'whip') { const R = rRad(a.L || 1, lamOf(fMHz)); return R / (R + (a.Rloss ?? 5)); }
    /* (The G90 7.191) a wire worked as an impedance: its radiation resistance at the feed over the whole, as the whip's */
    if (a.kind === 'wire' || a.kind === 'efhw' || a.kind === 'invV') return antZ(a, fMHz).eff;
    return a.eff ?? 0.9;
  }
  /* the ground's Fresnel reflection coefficient at grazing angle psi (rad), vertical or horizontal polarisation */
  function refl(psi        , g        , fMHz        , vert         )     {
    const ec     = [g.eps, -60 * lamOf(fMHz) * g.sigma], s = DM.sin(psi), c2 = 1 - s * s;
    const rt = csqrt([ec[0] - c2, ec[1]]);
    if (vert) return cdiv([ec[0] * s - rt[0], ec[1] * s - rt[1]], [ec[0] * s + rt[0], ec[1] * s + rt[1]]);
    return cdiv([s - rt[0], -rt[1]], [s + rt[0], rt[1]]);
  }
  /* an antenna's polarisation: V, H or C (circular, as an FPV's clover-leaf and patch); a circular wave meets the ground as
     a vertical one does here (EST) */
  const polOf = (a     )         => a.pol || (a.kind === 'whip' || a.kind === 'blade' ? 'V' : 'H');
  const vertical = (a     )          => polOf(a) !== 'H';
  /* what two antennas' polarisations do not share on a path over the ground: crossed linear EST 20 dB (a real link's
     depolarisation keeps some), circular against linear 3 dB (half its power); the sky turns a wave's polarisation and
     charges nothing for it beyond P.533's Lz */
  function polLoss(a     , b     )         { const p = polOf(a), q = polOf(b); return p === q ? 0 : p === 'C' || q === 'C' ? 3 : 20; }
  /* The antenna's gain (dBi) toward a ray leaving at elevation el (rad). 'ground': for a path over the ground, whose own
     factor (the reflection and the surface wave) is in the propagation; a whip near the ground on MF/HF counts its image
     sharing its power (a short monopole over a perfect ground is 4.77 dBi: 1.76 for the element, +6 for the image's field,
     -3 for the image's share of the power; the propagation gives the +6). 'sky': the element and its image in the real
     ground, so a whip has nothing at the zenith and a horizontal wire nothing at the horizon. Above 30 MHz the ground's
     part is all in the propagation, and aloft there is no ground to speak of. */
  function gainAt(a     , fMHz        , el        , g        , sky         , aloft         )         {
    const e = toDb(effOf(a, fMHz));
    if (a.kind === 'patch' || a.kind === 'blade') return e + (a.g0 ?? 0);
    const g0 = a.kind === 'whip' ? 1.76 : (a.g0 ?? 2.15);
    if (!isHF(fMHz) || aloft) return e + g0;
    if (!sky) return e + g0 - (vertical(a) ? 3.01 : 0);
    const lam = lamOf(fMHz), h = a.h ?? 1.5, ph = 4 * PI * h * DM.sin(el) / lam;
    const R = refl(el, g, fMHz, vertical(a)), ex = cexpj(-ph), RR = cmul(R, ex);
    let fac = cabs([1 + RR[0], RR[1]]);
    if (vertical(a)) fac *= DM.cos(el);
    /* (a man's whip leans and its counterpoise radiates; a wire is never quite level: nothing is a perfect null, EST -20 dB) */
    return e + g0 - (vertical(a) ? 3.01 : 0) + 20 * lg(Math.max(fac, 0.1));
  }

  /* A vertical element's own pattern off the horizon above HF, where gainAt gives the horizon's: cos^2 of the elevation in
     power (a short dipole's or monopole's, Kraus), floored where a man's whip leans and a drone banks (EST -20 dB, as
     gainAt's own floor). A patch is pointed by whoever holds it (radio-net.ts gives it its angle). */
  function elevPat(a     , el        )         {
    if (!(el > 0) || !(a.kind === 'whip' || a.kind === 'blade' || a.kind === 'array') || polOf(a) === 'H') return 0;
    return 20 * lg(Math.max(DM.cos(el), 0.1));
  }

  /* ---- antennas as impedances (The G90 7.191) ---------------------------------------------------------------------- */
  /* A wire's feed impedance by the textbooks' model of a thin antenna as an open-ended transmission line whose loss is its
     radiation (Schelkunoff; Balanis, Antenna Theory, ch. 4 and 9, as recalled). A monopole of length H (an end-fed wire or
     a whip, its counterpoise or ground its other half) is a line of Schelkunoff's mean characteristic impedance
     Z0 = 60 [ln(2H/a) - 1] ohm (a the wire's radius), open at its far end, its attenuation alpha what makes the power it
     loses under its standing wave I(z) = I_m sin k(H - z) the power it radiates:
       alpha = R_m / (Z0 [H - sin(2kH) / 2k])
     R_m the radiation resistance referred to the current's maximum by the induced-EMF method (Balanis eq. 4-70; a monopole
     half the dipole of twice its length):
       R_m(dipole, length l) = 60 {C + ln kl - Ci kl + 1/2 sin kl [Si 2kl - 2 Si kl] + 1/2 cos kl [C + ln(kl/2) + Ci 2kl - 2 Ci kl]}
     C Euler's constant, Si and Ci the sine and cosine integrals. Its input is that of a lossy open line,
       Z = Z0 (gamma / jk) coth(gamma H), gamma = alpha + jk
     (gamma / jk: the line's own impedance made complex by its loss, without which a short wire would have no
     resistance). So a quarter wave is 36.5 ohm and resonant; a short wire a few ohms and a large capacitive reactance;
     a half wave thousands of ohms (Z0^2 / R_m), and each multiple of it the same, a little less as R_m grows; between
     them low. A real wire resonates a little short of its free-space length (the end effect): its electrical length taken
     as its length over 0.97 (EST: between thin-wire theory's 0.98 and the handbooks' 468/f, 0.95). A dipole (the inverted
     V) is two such arms in series (Z0 = 120 [ln(l/a) - 1]); an inverted V's drooping arms radiate less than a flat
     dipole's (EST 0.75 of its resistance, some 55 ohm at resonance against a flat one's 73, as recalled of a V of some
     110 degrees). A whip no longer than a quarter wave keeps the battle's own law for its radiation resistance (rRad,
     which its efficiency has always read), its reactance the line's. In series with all of it the antenna's loss
     (Rloss: its ground system's, counterpoise's and wire's, EST each row); its efficiency is its radiation over the two. */
  const EULER = 0.5772156649015329, KV = 0.97;
  /* the sine and cosine integrals: their power series to x = 4, beyond it the auxiliary functions f and g of Abramowitz and
     Stegun 5.2.38 and 5.2.39 (rational, as recalled; some 1e-4 at worst, a hundredth of an ohm here) */
  function siCi(x        )                   {
    if (x <= 4) {
      const x2 = x * x;
      let ts = x, si = x, tc = 1, cs = 0;
      for (let n = 1; n < 24; n++) { ts *= -x2 / ((2 * n) * (2 * n + 1)); si += ts / (2 * n + 1); tc *= -x2 / ((2 * n - 1) * (2 * n)); cs += tc / (2 * n); }
      return [si, EULER + DM.ln(x) + cs];
    }
    const x2 = x * x, x4 = x2 * x2;
    const f = (x4 + 7.241163 * x2 + 2.463936) / (x * (x4 + 9.068580 * x2 + 7.157433)), g = (x4 + 7.547478 * x2 + 1.564072) / (x2 * (x4 + 12.723684 * x2 + 15.723606));
    const s = DM.sin(x), c = DM.cos(x);
    return [PI / 2 - f * c - g * s, f * s - g * c];
  }
  /* a dipole's radiation resistance referred to its current's maximum, kl its length in radians */
  function rmDip(kl        )         {
    const [s1, c1] = siCi(kl), [s2, c2] = siCi(2 * kl);
    return 60 * (EULER + DM.ln(kl) - c1 + 0.5 * DM.sin(kl) * (s2 - 2 * s1) + 0.5 * DM.cos(kl) * (EULER + DM.ln(kl / 2) + c2 - 2 * c1));
  }
  /* coth of a complex x + jy: (sinh 2x - j sin 2y) / (cosh 2x - cos 2y), its denominator as 2 (sinh^2 x + sin^2 y), which
     keeps its digits where both are small */
  function ccoth(z    )     {
    const sh = 0.5 * (DM.expm1(z[0]) - DM.expm1(-z[0])), s = DM.sin(z[1]), d = 2 * (sh * sh + s * s);
    return [0.5 * (DM.expm1(2 * z[0]) - DM.expm1(-2 * z[0])) / d, -DM.sin(2 * z[1]) / d];
  }
  /* a monopole's input impedance (ohm) by the lossy line: H its length (m), rad its wire's radius (m), lam the wavelength
     (m), share its radiation's share (the inverted V's droop) */
  function monoZ(H        , rad        , lam        , share        )     {
    const k = 2 * PI / lam, He = H / KV, b = k * He, Z0 = 60 * (DM.ln(2 * H / rad) - 1);
    const alpha = 0.5 * rmDip(2 * b) * share / (Z0 * Math.max(He - DM.sin(2 * b) / (2 * k), 1e-12));
    const z = cmul([1, -alpha / k], ccoth([alpha * He, b]));
    return [Z0 * z[0], Z0 * z[1]];
  }
  /* The antenna's feed impedance at f: {R, X (ohm), Rr (its radiation's part of R), eff}. Kept per antenna and frequency:
     a wire does not change. A kind that is not a wire is taken as matched by its design (50 ohm, EST). */
  let ZC = new WeakMap                       ();
  function antZ(a     , fMHz        )                                                    {
    let m = ZC.get(a); if (!m) { m = new Map(); ZC.set(a, m); }
    const kept = m.get(fMHz); if (kept) return kept;
    const lam = lamOf(fMHz), Rl = a.Rloss ?? 5, rad = a.r ?? (a.kind === 'whip' ? 0.003 : 0.0005);
    let Rr = 50, X = 0, R = 50, eff = a.eff ?? 0.9;
    if (a.kind === 'whip' || a.kind === 'wire' || a.kind === 'efhw') {
      const L = a.L || 1, z = monoZ(L, rad, lam, 1);
      Rr = a.kind === 'whip' && L / lam <= 0.25 ? rRad(L, lam) : z[0];
      X = z[1]; R = Rr + Rl; eff = Rr / R;
    } else if (a.kind === 'invV' || (a.kind === 'dipole' && a.L)) {
      const z = monoZ((a.L          ) / 2, rad, lam, a.kind === 'invV' ? 0.75 : 1);
      Rr = 2 * z[0]; X = 2 * z[1]; R = Rr + Rl; eff = Rr / R;
    }
    const r = { R, X, Rr, eff };
    if (m.size > 256) m.clear();
    m.set(fMHz, r);
    return r;
  }

  /* ---- the station: transformer, feeder, tuner and transmitter (The G90 7.191) --------------------------------------- */
  /* What lies between a set's 50 ohms and its antenna, for the sets worked as impedances (their match): the antenna's own
     transformer at its feed (a random wire's 9:1 unun, an end-fed half wave's 49:1, a dipole's 1:1 balun: each an ideal
     ratio of impedances and a loss, EST 0.3, 0.5 and 0.1 dB, as recalled of measured QRP transformers), the coaxial feeder
     (its matched loss in dB a 100 m at 10 MHz growing as the root of the frequency, the skin effect's; the load carried
     along it by the line's equation
       Z_in = Z0 (Z_L + Z0 tanh gamma l) / (Z0 + Z_L tanh gamma l)
     and its loss on a mismatched load the handbooks' 10 log10 [(a^2 - |rho|^2) / (a (1 - |rho|^2))], a its matched loss
     as a ratio and rho the load's reflection, as recalled), the set's tuner if it has one, and what the transmitter sees
     at its 50 ohms: Gamma = (Z - 50) / (Z + 50), SWR = (1 + |Gamma|) / (1 - |Gamma|), the share 1 - |Gamma|^2 it puts in,
     and past the SWR its protection allows (fold) its power folded back, so that what comes back to it is no more than it
     would be at that SWR at full power (EST). The receiver sees the same chain from the other end: a passive network
     passes the same share of power either way between the same two terminations (reciprocity), so what the chain takes of
     a received signal is what it takes of the transmitter's, less the fold back. */
  const XFMR                           = { wire: [9, 0.3], efhw: [49, 0.5], invV: [1, 0.1] };
  const NP = 20 / Math.LN10;                         /* dB a neper */
  const gammaOf = (z    , z0        )     => cdiv([z[0] - z0, z[1]], [z[0] + z0, z[1]]);
  const swrOf = (g        )         => g >= 0.9999 ? 1e4 : (1 + g) / (1 - g);
  /* tanh of a complex x + jy: (sinh 2x + j sin 2y) / (cosh 2x + cos 2y), its denominator as 2 (sinh^2 x + cos^2 y) */
  function ctanh(z    )     {
    const sh = 0.5 * (DM.expm1(z[0]) - DM.expm1(-z[0])), c = DM.cos(z[1]), d = 2 * (sh * sh + c * c);
    return [0.5 * (DM.expm1(2 * z[0]) - DM.expm1(-2 * z[0])) / d, DM.sin(2 * z[1]) / d];
  }
  /* the feeder: the impedance at its set's end, the share of the power it passes, its matched loss (dB) */
  function feed(L      , zl    , fMHz        )                                     {
    const ml = L.db * L.m / 100 * Math.sqrt(fMHz / 10), z0     = [L.z0, 0];
    const th = ctanh([ml / NP, 2 * PI * fMHz * 1e6 * L.m / (C0 * L.vf)]);
    const z = cmul(z0, cdiv(cadd(zl, cmul(z0, th)), cadd(z0, cmul(zl, th))));
    const g = cabs(gammaOf(zl, L.z0)), a = fromDb(ml);
    return { z, eta: a * (1 - g * g) / (a * a - g * g), ml };
  }
  /* The tuner: an L network of a series inductor and a shunt capacitor switched to either side (the class of the small
     automatic tuners), worked as the textbooks' L match. For a load whose resistance is under the source's R0, the
     capacitor across the set and the inductor in series with the load: the inductor takes the load's reactance to
     X1 = sqrt(R (R0 - R)), at which the capacitor B = X1 / (R^2 + X1^2) makes it R0. Over it (its conductance under 1/R0),
     the capacitor across the load and the inductor toward the set, the same in admittances. Each part has its own loss,
     its reactance over its Q (EST: the inductor's 100 at HF, the capacitor's 1,000), and the loss is the network's: an
     inductor of reactance X in series with a load of resistance R takes X / Q of the R + X / Q, so a load far from 50 ohms
     (the loaded Q sqrt(R0 / R - 1) for a resistive one) or far from resonance (whose reactance the inductor must take as
     well) costs more. Within its parts' reach it matches; beyond them it searches what they reach and keeps its best
     (EST, as the small tuners do), and says it could not. Its time: a near load a couple of seconds, a far one longer, a
     failure its whole search (its maker's most); a retune from its memory a fraction of a second (EST). */
  function lnet(z    , w        , A     , L        , C        , out         )                         {
    const XL = w * L * 1e-6, BC = w * C * 1e-12, rL = XL / A.QL, gC = BC / A.QC;
    if (out) {
      const yl = cdiv([1, 0], z), y1     = [yl[0] + gC, yl[1] + BC], z1 = cdiv([1, 0], y1), zin     = [z1[0] + rL, z1[1] + XL];
      return { z: zin, eta: (z1[0] / zin[0]) * (yl[0] / y1[0]) };
    }
    const z1     = [z[0] + rL, z[1] + XL], y1 = cdiv([1, 0], z1), yin     = [y1[0] + gC, y1[1] + BC];
    return { z: cdiv([1, 0], yin), eta: (y1[0] / yin[0]) * (z[0] / z1[0]) };
  }
  function tune(A     , z    , fMHz        )      {
    const w = 2 * PI * fMHz * 1e6, R0 = 50, R = z[0], X = z[1], g0 = cabs(gammaOf(z, R0));
    const tries                                           = [];
    if (R > 0 && R < R0) { const X1 = Math.sqrt(R * (R0 - R)); tries.push({ L: (X1 - X) / w * 1e6, C: X1 / (R * R + X1 * X1) / w * 1e12, out: false }); }
    const d = R * R + X * X, G = R / d, B = -X / d;
    if (G > 0 && G < 1 / R0) { const B1 = Math.sqrt(G * (1 / R0 - G)); tries.push({ L: B1 / (G * G + B1 * B1) / w * 1e6, C: (B1 - B) / w * 1e12, out: true }); }
    /* (a load already at its 50 ohms needs nothing: the network is left out, and no search is made) */
    let best = { L: 0, C: 0, out: false, z, eta: 1, g: g0 }, exact = g0 < 1e-6;
    const consider = (L        , C        , out         )       => {
      const n = lnet(z, w, A, L, C, out), g = cabs(gammaOf(n.z, R0));
      if (g < best.g - 1e-12) best = { L, C, out, z: n.z, eta: n.eta, g };
    };
    for (const c of tries) if (c.L >= 0 && c.C >= 0 && c.L <= A.L && c.C <= A.C) { consider(c.L, c.C, c.out); exact = true; }
    if (!exact) {
      /* (beyond its parts: a coarse search of what they reach, then a finer one about the best) */
      for (const out of [false, true]) for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) consider(A.L * i / 16, A.C * j / 16, out);
      let sL = A.L / 16, sC = A.C / 16;
      for (let k = 0; k < 40 && (sL > A.L * 1e-4 || sC > A.C * 1e-4); k++) {
        const b0 = best;
        for (const [dl, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) consider(clamp(b0.L + dl * sL, 0, A.L), clamp(b0.C + dc * sC, 0, A.C), b0.out);
        if (best === b0) { sL /= 2; sC /= 2; }
      }
    }
    const swr0 = swrOf(g0), swr = swrOf(best.g), ok = swr <= A.goal;
    const secs = ok ? clamp(2 + 6 * lg(swr0) / lg(30), 2, A.secs) : A.secs;
    return { ok, swr0, swr, L: best.L, C: best.C, side: best.out ? 'the antenna\'s' : 'the set\'s', eta: best.eta, loss: -toDb(best.eta), z: best.z, secs, memo: A.memo,
      why: A.name + (ok ? ' matched ' : ' could not match ') + 'an SWR of ' + r1(swr0) + (ok ? '' : ': its best ' + r1(swr)) + ' with ' + r1(best.L) + ' uH and ' + Math.round(best.C) + ' pF on ' + (best.out ? 'the antenna\'s' : 'the set\'s') + ' side, ' + Math.round(-toDb(best.eta) * 100) / 100 + ' dB, in ' + r1(secs) + ' s' };
  }
  /* The chain at f for a set's antenna: {z (the antenna's), swr (at its transformer's 50 ohms), swrSet (what the
     transmitter sees), lineDb (the feeder's loss on its load), tuner, fold (the share of its rated power the transmitter
     keeps), txDb (rated power to the antenna's terminals, dB), rxEta (the share of a received signal reaching the
     receiver), why}. Kept per antenna, set and frequency. */
  let STN = new WeakMap                       ();
  function station(set     , ant     , fMHz        )      {
    const S = setOf(set), a      = typeof ant === 'string' ? ((S.ants && S.ants[ant]) || S.ant) : (ant || S.ant);
    const M        = S.match || { line: null, atu: null, fold: 2 };
    let m = STN.get(a); if (!m) { m = new Map(); STN.set(a, m); }
    const key = S.key + ':' + fMHz, kept = m.get(key); if (kept) return kept;
    const Z = antZ(a, fMHz), xf = XFMR[a.kind] || [1, 0], n2 = a.n2 ?? xf[0], xdb = a.xdb ?? xf[1];
    const zt     = [Z.R / n2, Z.X / n2], swr = swrOf(cabs(gammaOf(zt, 50)));
    const line = a.line !== undefined ? a.line : M.line;
    const fd = line && line.m > 0 ? feed(line, zt, fMHz) : { z: zt, eta: 1, ml: 0 };
    const tu = M.atu ? tune(M.atu, fd.z, fMHz) : null;
    const zs = tu ? tu.z : fd.z, g = cabs(gammaOf(zs, 50)), gk = M.fold > 1 ? (M.fold - 1) / (M.fold + 1) : 1;
    const fold = g > gk ? gk * gk / (g * g) : 1, share = (1 - g * g) * (tu ? tu.eta : 1) * fd.eta * fromDb(-xdb);
    const lineDb = -toDb(fd.eta), txDb = toDb(fold * share);
    const r = { f: fMHz, ant: a.name || a.kind, z: [Z.R, Z.X], zFeed: zt, swr, swrSet: swrOf(g), line: line ? line.name : null, lineDb, matchedDb: fd.ml, xfmr: n2, xfmrDb: xdb,
      tuner: tu, fold, txDb, rxEta: share, eff: Z.eff,
      why: (a.name || a.kind) + ': ' + Math.round(Z.R) + (Z.X < 0 ? ' - j' : ' + j') + Math.round(Math.abs(Z.X)) + ' ohm, an SWR of ' + r1(swr) + ' at its ' + (n2 > 1 ? n2 + ':1 transformer\'s ' : '') + '50 ohms' +
        (line && line.m > 0 ? '; ' + line.name + ' ' + r1(lineDb) + ' dB on it' : '') + (tu ? '; ' + tu.why : '') +
        (fold < 1 ? '; the transmitter sees ' + r1(swrOf(g)) + ':1 and folds back to ' + Math.round(fold * 100) + '% of its power' : '') + '; ' + r1(-txDb) + ' dB from the set to the antenna, which radiates ' + Math.round(Z.eff * 100) + '% of what it takes' };
    if (m.size > 128) m.clear();
    m.set(key, r);
    return r;
  }

  /* ---- free space ---------------------------------------------------------------------------------------------------- */
  const fspl = (fMHz        , dKm        )         => 32.45 + 20 * lg(fMHz) + 20 * lg(Math.max(dKm, 1e-4));

  /* ---- the smooth spherical earth (ITU-R P.526-15 section 3) --------------------------------------------------------- */
  /* The field over a smooth earth of effective radius ae (km), relative to free space (dB), by the first term of the
     residue series: F(X) + G(Y1) + G(Y2), the ground's electrical constants entering through its normalised surface
     admittance K and beta. Good beyond the horizon; too kind well inside it. A low antenna's height gain is floored at
     P.526's 2 + 20 log K, with K held at 1 at most (EST: a vertical wave over the sea at MF has K of 3 and more, past the
     range P.526 is written for, where the floor would give an antenna on the ground a gain of 11 dB). */
  function sphFirst(dKm        , h1        , h2        , fMHz        , aeKm        , g        , vert         )         {
    const lam = lamOf(fMHz), x60 = 60 * lam * g.sigma;
    const KH = DM.pow(2 * PI * aeKm * 1000 / lam, -1 / 3) * DM.pow((g.eps - 1) * (g.eps - 1) + x60 * x60, -0.25);
    const K = vert ? KH * Math.sqrt(g.eps * g.eps + x60 * x60) : KH, K2 = K * K, K4 = K2 * K2;
    const beta = (1 + 1.6 * K2 + 0.67 * K4) / (1 + 4.5 * K2 + 1.53 * K4);
    const X = 2.188 * beta * DM.cbrt(fMHz) * DM.pow(aeKm, -2 / 3) * dKm;
    const F = X >= 1.6 ? 11 + 10 * lg(X) - 17.6 * X : -20 * lg(X) - 5.6488 * DM.pow(X, 1.425);
    const Yk = 9.575e-3 * beta * DM.pow(fMHz, 2 / 3) * DM.pow(aeKm, -1 / 3), floor = 2 + 20 * lg(Math.min(K, 1));
    const G = (h        )         => { const B = beta * Yk * h; const v = B > 2 ? 17.6 * Math.sqrt(B - 1.1) - 5 * lg(B - 1.1) - 8 : B > 0 ? 20 * lg(B + 0.1 * B * B * B) : -Infinity; return Math.max(v, floor); };
    return F + G(h1) + G(h2);
  }
  /* The spherical earth's diffraction loss (dB) for antennas h1, h2 m above it, d m apart (P.526 section 3.2, as P.452's
     Ldsph): beyond the horizon the first term; in the lit region nothing if the ray clears the earth by 0.552 of the first
     Fresnel zone, else the first term on an earth just small enough to put the path on its horizon, scaled by how much of
     that clearance is missing. */
  function ldsph(dm        , h1        , h2        , fMHz        , ae        , g        , vert         )         {
    h1 = Math.max(h1, 0.05); h2 = Math.max(h2, 0.05);
    const dlos = Math.sqrt(2 * ae) * (Math.sqrt(h1) + Math.sqrt(h2));
    if (dm >= dlos) return -sphFirst(dm / 1000, h1, h2, fMHz, ae / 1000, g, vert);
    const lam = lamOf(fMHz), c = (h1 - h2) / (h1 + h2), m = dm * dm / (4 * ae * (h1 + h2));
    const arg = clamp(1.5 * c * Math.sqrt(3 * m / ((m + 1) * (m + 1) * (m + 1))), -1, 1);
    const b = 2 * Math.sqrt((m + 1) / (3 * m)) * DM.cos(PI / 3 + DM.acos(arg) / 3);
    const d1 = dm / 2 * (1 + b), d2 = dm - d1;
    const hc = ((h1 - d1 * d1 / (2 * ae)) * d2 + (h2 - d2 * d2 / (2 * ae)) * d1) / dm, hreq = 0.552 * Math.sqrt(Math.max(d1 * d2, 1e-6) * lam / dm);
    if (hc > hreq) return 0;
    const sh = Math.sqrt(h1) + Math.sqrt(h2), aem = 0.5 * (dm / sh) * (dm / sh);
    const A = -sphFirst(dm / 1000, h1, h2, fMHz, aem / 1000, g, vert);
    return A < 0 ? 0 : (1 - hc / hreq) * A;
  }

  /* ---- knife edges over the profile (Bullington, as P.526-15 and P.1812-6 give it) ------------------------------------ */
  /* J(nu): a single knife edge's loss (P.526 eq. 31's approximation), nothing below nu = -0.78 */
  const Jnu = (v        )         => v > -0.78 ? 6.9 + 20 * lg(Math.sqrt((v - 0.1) * (v - 0.1) + 1) + v - 0.1) : 0;
                                                                
                                                                    
  /* Bullington: the one edge that stands for all of them (the steepest line from each end over the earth's bulge), its
     nu, and P.1812's correction for many edges, L = Luc + (1 - exp(-Luc/6)) (10 + 0.02 d). d in km, h in m. zero: the
     smooth profile (all heights nothing) that the delta takes off. */
  function bull(P      , hts        , hrs        , aeKm        , lam        , zero         )       {
    const n = P.n, d = P.d, D = d[n - 1], Ce = 1 / aeKm;
    if (n < 3 || D <= 0) return { L: 0, los: true, nu: -9, at: 0 };
    let Stim = -Infinity, iS = 1;
    for (let i = 1; i < n - 1; i++) { const s = ((zero ? 0 : P.h[i]) + 500 * Ce * d[i] * (D - d[i]) - hts) / d[i]; if (s > Stim) { Stim = s; iS = i; } }
    const Str = (hrs - hts) / D;
    let Luc        , nu        , at        ;
    if (Stim < Str) {
      nu = -Infinity; at = d[iS];
      for (let i = 1; i < n - 1; i++) {
        const v = ((zero ? 0 : P.h[i]) + 500 * Ce * d[i] * (D - d[i]) - (hts * (D - d[i]) + hrs * d[i]) / D) * Math.sqrt(0.002 * D / (lam * d[i] * (D - d[i])));
        if (v > nu) { nu = v; at = d[i]; }
      }
      Luc = Jnu(nu);
    } else {
      let Srim = -Infinity;
      for (let i = 1; i < n - 1; i++) { const s = ((zero ? 0 : P.h[i]) + 500 * Ce * d[i] * (D - d[i]) - hrs) / (D - d[i]); if (s > Srim) Srim = s; }
      const dbp = (hrs - hts + Srim * D) / (Stim + Srim);
      nu = (hts + Stim * dbp - (hts * (D - dbp) + hrs * dbp) / D) * Math.sqrt(0.002 * D / (lam * dbp * (D - dbp)));
      Luc = Jnu(nu); at = dbp;
    }
    return { L: Luc + (1 - DM.exp(-Luc / 6)) * (10 + 0.02 * D), los: nu <= -0.78, nu, at };
  }
  /* The ground's straight smooth surface under the path, by least squares (P.452-17 Attachment 2, eqs. for v1 and v2):
     its heights at either end, from which the antennas' effective heights are measured. */
  function smoothEnds(P      )                   {
    const n = P.n, d = P.d, h = P.h, D = d[n - 1];
    let v1 = 0, v2 = 0;
    for (let i = 1; i < n; i++) { const dd = d[i] - d[i - 1]; v1 += dd * (h[i] + h[i - 1]); v2 += dd * (h[i] * (2 * d[i] + d[i - 1]) + h[i - 1] * (d[i] + 2 * d[i - 1])); }
    return [(2 * v1 * D - v2) / (D * D), (v2 - v1 * D) / (D * D)];
  }
                                                                                                                      
  /* The delta-Bullington (P.526-15's, as recalled): the knife-edge loss of the real profile, plus whatever the smooth earth
     (with its ground's constants) loses beyond the knife-edge loss of the smooth profile. htg, hrg: the antennas' heights
     above their own ground. edges: knife edges laid on the profile (the tops of walls, for the path over the roofs). */
  function deltaBull(P      , htg        , hrg        , fMHz        , ae        , g        , vert         , edges             )       {
    const n = P.n, lam = lamOf(fMHz), aeKm = ae / 1000;
    if (!(P.d[n - 1] > 1e-5)) return { L: 0, Lb: 0, Ls: 0, los: true, nu: -9, at: 0, hte: htg, hre: hrg };
    const hts = P.h[0] + htg, hrs = P.h[n - 1] + hrg;
    const [hst, hsr] = n > 2 ? smoothEnds(P) : [P.h[0], P.h[n - 1]];
    const hte = Math.max(0.5, hts - Math.min(hst, P.h[0])), hre = Math.max(0.5, hrs - Math.min(hsr, P.h[n - 1]));
    const Pa = edges ? edges : P;
    const ba = bull(Pa, hts, hrs, aeKm, lam, false), bs = bull(P, hte, hre, aeKm, lam, true);
    const Ls = ldsph(P.d[n - 1] * 1000, hte, hre, fMHz, ae, g, vert);
    return { L: ba.L + Math.max(Ls - bs.L, 0), Lb: ba.L, Ls, los: ba.los, nu: ba.nu, at: ba.at, hte, hre };
  }

  /* ---- the plane earth: direct, reflected and surface wave (Bullington 1957, Norton's attenuation) -------------------- */
  /* The Faddeeva function w(z) = exp(-z^2) erfc(-j z) by Humlicek's W4 (1982; relative error under 1e-4) in the upper half
     plane, the lower by w(z) = 2 exp(-z^2) - w(-z) */
  const cadd = (a    , b    )     => [a[0] + b[0], a[1] + b[1]];
  const cexp = (a    )     => { const e = DM.exp(a[0]); return [e * DM.cos(a[1]), e * DM.sin(a[1])]; };
  function w4(x        , y        )     {
    const t     = [y, -x], s = Math.abs(x) + y;
    if (s >= 15) return cdiv([0.5641896 * t[0], 0.5641896 * t[1]], cadd([0.5, 0], cmul(t, t)));
    if (s >= 5.5) { const u = cmul(t, t); return cdiv(cmul(t, [1.410474 + 0.5641896 * u[0], 0.5641896 * u[1]]), cadd([0.75, 0], cmul(u, [3 + u[0], u[1]]))); }
    /* (a polynomial in t from its innermost coefficient out, c0 + t (c1 + t (c2 + ...))) */
    const horner = (cs          , v    )     => { let r     = [cs[cs.length - 1], 0]; for (let i = cs.length - 2; i >= 0; i--) r = cadd([cs[i], 0], cmul(v, r)); return r; };
    if (y >= 0.195 * Math.abs(x) - 0.176) return cdiv(horner([16.4955, 20.20933, 11.96482, 3.778987, 0.5642236], t), horner([16.4955, 38.82363, 39.27121, 21.69274, 6.699398, 1], t));
    const u = cmul(t, t), nu     = [-u[0], -u[1]];
    const num = cmul(t, horner([36183.31, 3321.9905, 1540.787, 219.0313, 35.76683, 1.320522, 0.56419], nu));
    const den = horner([32066.6, 24322.84, 9022.228, 2186.181, 364.2191, 61.57037, 1.841439, 1], nu);
    const q = cdiv(num, den), e = cexp(u);
    return [e[0] - q[0], e[1] - q[1]];
  }
  function faddeeva(z    )     {
    if (z[1] >= 0) return w4(z[0], z[1]);
    const m = w4(-z[0], -z[1]), e = cexp(cmul([-1, 0], cmul(z, z)));
    return [2 * e[0] - m[0], 2 * e[1] - m[1]];
  }
  /* Norton's flat-earth attenuation function F(p) = 1 - j sqrt(pi p) exp(-p) erfc(j sqrt p) = 1 - j sqrt(pi p) w(-sqrt p),
     p the numerical distance (Norton 1941; the Sommerfeld solution's surface wave, as recalled) */
  function norton(p    )     {
    const sp = csqrt(p), wv = faddeeva([-sp[0], -sp[1]]), k = Math.sqrt(PI), a = cmul([k * sp[0], k * sp[1]], wv);
    return [1 + a[1], -a[0]];
  }
  /* |E/E0| over a flat ground of the given constants: 1 + R e^(j D) + (1 - R) A e^(j D), D = 2 k h1 h2 / d the reflected
     ray's lag, R the Fresnel coefficient at the grazing angle, A = -F(p) the surface wave's attenuation, Norton's function
     of the numerical distance p = -j (k d / 2)(sin psi + z)^2 (z = sqrt(eps_c - cos^2 psi)/eps_c vertical, sqrt(eps_c -
     cos^2 psi) horizontal). Bullington (1957) gave A as -1 / (1 - 2p), which has a pole where p is real and a half: a
     vertical wave over the sea on HF or over land on MF, where it put the ground wave 30 dB too strong at some tens of
     kilometres; F(p) is the function that form approximates, and the same at either end of p. Two antennas on the
     ground: 2|A|, Norton's ground wave; two low antennas on VHF: the 40 log d law. A rough ground sends less of the
     reflected ray on: the specular share exp(-2 (k sigma_h sin psi)^2) (Ament 1953), sigma_h the ground's height
     deviation, which matters at UHF and not at all on HF. */
  function planeEarth(dm        , h1        , h2        , fMHz        , g        , vert         )         {
    const lam = lamOf(fMHz), k = 2 * PI / lam, psi = DM.atan((h1 + h2) / dm), s = DM.sin(psi), c2 = 1 - s * s;
    const ec     = [g.eps, -60 * lam * g.sigma], rt = csqrt([ec[0] - c2, ec[1]]);
    const R = vert ? cdiv([ec[0] * s - rt[0], ec[1] * s - rt[1]], [ec[0] * s + rt[0], ec[1] * s + rt[1]]) : cdiv([s - rt[0], -rt[1]], [s + rt[0], rt[1]]);
    const z = vert ? cdiv(rt, ec) : rt, sz     = [s + z[0], z[1]], sz2 = cmul(sz, sz), hk = k * dm / 2;
    const F = norton([hk * sz2[1], -hk * sz2[0]]), A     = [-F[0], -F[1]];
    const ks = k * (g.rough || 0) * s, rho = DM.exp(-2 * ks * ks);
    const ph = cexpj(2 * k * h1 * h2 / dm), Re = cmul([R[0] * rho, R[1] * rho], ph), omR     = [1 - R[0], -R[1]], Se = cmul(cmul(omR, A), ph);
    return cabs([1 + Re[0] + Se[0], Re[1] + Se[1]]);
  }
  /* The ground's excess loss over free space (dB) between antennas h1, h2 m above a smooth ground d m apart: the larger of
     the plane earth's and the spherical earth's (the plane earth knows no curvature, the first term overstates the field
     close in). Never more than the +6 dB of a perfect ground's doubling. */
  function smoothLoss(dm        , h1        , h2        , fMHz        , ae        , g        , vert         )         {
    const pe = -20 * lg(Math.max(planeEarth(dm, h1, h2, fMHz, g, vert), 1e-12));
    return Math.max(pe, ldsph(dm, h1, h2, fMHz, ae, g, vert), -6.02);
  }

  /* ---- walls and leaves --------------------------------------------------------------------------------------------- */
  /* names the maps use that materials.ts has no row for, read as the row they are (EST) */
  const MAT_ALIAS                         = { metal: 'steel', sheet: 'steel', clad: 'steel', copper: 'steel', timber: 'wood', earth: 'sand', gravel: 'sand', plaster: 'frame', masonry: 'brick', membrane: 'canvas' };
  function matRow(name        )      {
    const M = MAT(); if (!M) return null;
    const a = MAT_ALIAS[name]; return M.row(a || name);
  }
  /* A slab's loss (dB): the wave's attenuation inside it, alpha = omega sqrt(mu0 eps0 eps'/2) [sqrt(1 + tan^2 delta) - 1]^(1/2)
     Np/m, along its refracted path t / cos(theta_t) (Snell: sin theta_t = sin theta_i / sqrt(eps')), and its two faces'
     transmission at that incidence (the mean of the two polarisations' Fresnel powers). eps' and sigma from the material's
     ITU-R P.2040-1 fit, held at its band's ends. A conductor is a screen: what gets past it gets round it (EST 60 dB). */
  function slabLoss(el                   , t        , cosI        , fMHz        )         {
    if (el[2] > 1e3) return 60;
    const fG = clamp(fMHz / 1000, el[4], el[5]), eps = el[0] * DM.pow(fG, el[1]), sig = el[2] * DM.pow(fG, el[3]);
    const w = 2 * PI * fMHz * 1e6, tanD = sig / (w * EPS0 * eps);
    const alpha = w / C0 * Math.sqrt(eps / 2) * Math.sqrt(Math.sqrt(1 + tanD * tanD) - 1);
    const sinI2 = 1 - cosI * cosI, cosT = Math.sqrt(Math.max(0.05, 1 - sinI2 / eps));
    const g         = { key: 'slab', name: '', eps, sigma: sig };
    /* (the Fresnel coefficients at the face, the grazing angle being the complement of the incidence) */
    const psi = asin(clamp(cosI, 0, 1)), Rv = cabs(refl(psi, g, fMHz, true)), Rh = cabs(refl(psi, g, fMHz, false));
    const T = Math.max(1e-6, 1 - (Rv * Rv + Rh * Rh) / 2);
    return 8.686 * alpha * t / cosT - 20 * lg(T);
  }
  /* how much of a box a wave crosses as material: a wall's leaves by its build (a stud wall is two boards and air, a
     veneer a brick skin over that, a pane a few millimetres; EST each), else the box's own thickness */
  function radioThickness(row     , o     , t        )         {
    switch (row.build) {
      case 'stud': return 0.03;
      case 'skin': return 0.1;
      case 'pane': return Math.min(t, 0.012);
      case 'sheet': return row.sheetT ?? t;
      case 'plank': return row.timber && (o.fixture === 'tree' || o.fixture === 'log' || o.fixture === 'stump') ? t : Math.min(t, row.sheetT ?? t);
      default: return t;
    }
  }
  /* the chord of a segment through an axis-aligned box: [lo, hi] as fractions of the segment, or null */
  function chord(a     , b     , o     )                          {
    let lo = 0, hi = 1;
    const ax = [a.x, a.y, a.z], bx = [b.x, b.y, b.z], mn = [o.x - o.w / 2, o.y - o.d / 2, o.z || 0], mx = [o.x + o.w / 2, o.y + o.d / 2, (o.z || 0) + o.h];
    for (let k = 0; k < 3; k++) {
      const d = bx[k] - ax[k];
      if (Math.abs(d) < 1e-9) { if (ax[k] < mn[k] || ax[k] > mx[k]) return null; continue; }
      let t1 = (mn[k] - ax[k]) / d, t2 = (mx[k] - ax[k]) / d;
      if (t1 > t2) { const s = t1; t1 = t2; t2 = s; }
      if (t1 > lo) lo = t1; if (t2 < hi) hi = t2;
      if (lo >= hi) return null;
    }
    return [lo, hi];
  }
  /* ITU-R P.833-9: a path through woodland, A = Am (1 - exp(-d gamma / Am)), Am = A1 f^alpha with A1 0.18 dB and alpha
     0.752 (f MHz); gamma the specific attenuation, read from P.833's figure 2 (EST fit: 0.3 (f/1000)^0.6 dB/m, some
     0.04 dB/m at 50 MHz and 0.5 at 2.4 GHz). d: metres of leaves weighted by their density (trees.js). */
  function leafLoss(depth        , fMHz        )         {
    if (!(depth > 0)) return 0;
    const Am = 0.18 * DM.pow(fMHz, 0.752), gam = 0.3 * DM.pow(fMHz / 1000, 0.6);
    return Am * (1 - DM.exp(-depth * gam / Am));
  }

  /* ---- the air's refraction: the k-factor ---------------------------------------------------------------------------- */
  /* N = 77.6 p/T + 3.73e5 e/T^2 (ITU-R P.453, p and e in hPa), from the sky's own column; k = 157 / (157 + dN/dh) with dN/dh
     over the lowest kilometre (N units a km); a surface duct where the lowest 100 m falls faster than 157 N a km (ducting
     trap: the ray bends with the earth or more). Kept per place and world hour. */
  const KF = new Map             ();
  const STD_K = { k: 4 / 3, dN: -40, d100: -40, N0: 315, duct: false, why: 'the standard atmosphere\'s k of 4/3 (no place in the sky)' };
  function refractivity(H     )         { return 77.6 * (H.p / 100) / H.T + 3.73e5 * (H.e / 100) / (H.T * H.T); }
  function kFactor(lat        , lon        , t               )      {
    const K = SKY();
    if (!K || t == null || !Number.isFinite(t)) return STD_K;
    const hr = Math.floor(t / 3600), key = (Math.round(lat * 4) / 4) + ':' + (Math.round(lon * 4) / 4) + ':' + hr;
    let r = KF.get(key);
    if (r) return r;
    const la = Math.round(lat * 4) / 4, lo = Math.round(lon * 4) / 4, th = hr * 3600 + 1800, e0 = K.elevAt(la, lo);
    const N0 = refractivity(K.humid(la, lo, e0 + 10, th)), N1 = refractivity(K.humid(la, lo, e0 + 110, th)), N2 = refractivity(K.humid(la, lo, e0 + 1010, th));
    const dN = N2 - N0, d100 = (N1 - N0) * 10;
    const duct = d100 <= -157;
    const k = dN <= -150 ? 20 : clamp(157 / (157 + dN), 0.5, 20);
    r = { k: duct ? Math.max(k, 20) : k, dN, d100, N0, duct,
      why: 'refractivity ' + Math.round(N0) + ' N at the ground, falling ' + Math.round(-dN) + ' N in the first km: k ' + (duct ? 'past 20 (a surface duct: the lowest 100 m falls ' + Math.round(-d100) + ' N a km)' : k.toFixed(2)) };
    if (KF.size > 512) KF.clear();
    KF.set(key, r);
    return r;
  }

  /* ---- the ionosphere ------------------------------------------------------------------------------------------------ */
  /* What the upper air is at a point (ionosphere.ts's at(): the critical frequencies, the sun's zenith angle, the D layer's
     index, any flare, proton event or aurora). Without it there is no sky wave: no second, thinner ionosphere here. */
  function ionoAt(lat        , lon        , t        )      {
    const I = IONO(); if (!I || !I.at) return null;
    return I.at(lat, lon, t) || null;
  }
  function sunChi(lat        , lon        , t        )         { const A = ATL(); return A ? 90 - A.sun(lat, lon, t).elev : 45; }

  /* ---- the globe ----------------------------------------------------------------------------------------------------- */
  function gcDist(la1        , lo1        , la2        , lo2        )         {
    const p1 = la1 * RAD, p2 = la2 * RAD, dp = p2 - p1, dl = (lo2 - lo1) * RAD;
    const a = DM.sin(dp / 2) * DM.sin(dp / 2) + DM.cos(p1) * DM.cos(p2) * DM.sin(dl / 2) * DM.sin(dl / 2);
    return 2 * RE * DM.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  }
  function gcAt(la1        , lo1        , la2        , lo2        , f        )                   {
    const p1 = la1 * RAD, p2 = la2 * RAD, l1 = lo1 * RAD, l2 = lo2 * RAD, del = gcDist(la1, lo1, la2, lo2) / RE;
    if (del < 1e-9) return [la1, lo1];
    const sd = DM.sin(del), A = DM.sin((1 - f) * del) / sd, B = DM.sin(f * del) / sd;
    const x = A * DM.cos(p1) * DM.cos(l1) + B * DM.cos(p2) * DM.cos(l2), y = A * DM.cos(p1) * DM.sin(l1) + B * DM.cos(p2) * DM.sin(l2), z = A * DM.sin(p1) + B * DM.sin(p2);
    return [DM.atan2(z, Math.sqrt(x * x + y * y)) / RAD, DM.atan2(y, x) / RAD];
  }

  /* ---- the sky wave -------------------------------------------------------------------------------------------------- */
  /* The path's modes from ionosphere.ts (path(): each mode's layer, hops, take-off angle, the slant path, its basic MUF from
     its control points (P.1240's F2(D)MUF; foE, foF1 and foEs by the secant law) and the D layer's absorption over its
     passes), with what the radio side adds: the ground reflections between hops, the E layer's screening of an F ray at
     this frequency, and the frequency's place against the MUF. Kept for a world minute: frequency-blind, so a scan of
     frequencies (the LUF, the best frequency, an operator working his plan) pays for it once. */
                                                                                                                                                        
                                                                                          
  const SKYG = new Map                 ();
  function skyGeom(la1        , lo1        , la2        , lo2        , t        )          {
    /* (worked at the minute and at the ends rounded to a thousandth of a degree, the very figures it is kept by: whoever
       asks first, every asker gets the same sky) */
    const q = (x        )         => Math.round(x * 1000) / 1000;
    la1 = q(la1); lo1 = q(lo1); la2 = q(la2); lo2 = q(lo2);
    const tm = Math.floor(t / 60) * 60, key = la1 + ':' + lo1 + ':' + la2 + ':' + lo2 + ':' + tm;
    const kept = SKYG.get(key); if (kept) return kept;
    const I = IONO();
    if (!I || !I.path) return { D: gcDist(la1, lo1, la2, lo2), modes: [], mid: null, bmuf: 0, why: ['no ionosphere loaded: no sky wave'] };
    const P = I.path([la1, lo1], [la2, lo2], tm), modes            = [];
    for (const m of P.modes) {
      if (!(m.muf > 0)) continue;
      const el = m.elev * RAD;
      /* (an F ray is turned back by the E layer, or a sporadic-E patch, where it meets them steeply enough: below foE sec
         phi_E at the control points it never reaches the F layer) */
      let screen = 0;
      if (m.layer === 'F1' || m.layer === 'F2') {
        const sE = RE * DM.cos(el) / (RE + 110), secE = 1 / Math.sqrt(Math.max(1e-9, 1 - sE * sE));
        for (const c of m.cps.concat([P.mid])) screen = Math.max(screen, Math.max(c.foE || 0, c.foEs || 0) * secE);
      }
      const refl           = [];
      for (let k = 1; k < m.hops; k++) { const [la, lo] = gcAt(la1, lo1, la2, lo2, k / m.hops); refl.push(siteGround(la, lo)); }
      modes.push({ layer: m.layer, n: m.hops, el, muf: m.muf, pathKm: m.pathKm, screen, refl, absorb: m.absorb });
    }
    const out = { D: P.dKm, modes, mid: P.mid, bmuf: P.bmuf, why: P.why || [] };
    if (SKYG.size > 256) SKYG.clear();
    SKYG.set(key, out);
    return out;
  }
  /* One mode at frequency f: its loss (isotropic to isotropic, dB) and what it is made of, or null where it is screened or
     too far above its MUF to carry. The spreading along the ray's slant path (Friis on the virtual path), the D layer's
     absorption (ionosphere.ts absorb: George's index on each pass, a flare's, a proton event's, an aurora's), each ground
     reflection by its ground's Fresnel power at the take-off angle (the sky's wave is of every polarisation: the mean of
     the two), the loss above the basic MUF, and P.533's Lz.
     Above the MUF, E, F1 and sporadic E: P.533's 130 (f/MUF - 1)^2 dB (as recalled). F2: P.533 gives it a gentle 36
     (f/MUF - 1)^0.5, which stands for a month's median MUF, above which some days carry (that law reads a 400 W station at
     twice the MUF); this sky is the day's own, its F2 this day's with its storms, so above its MUF the ray goes through
     the layer and what comes down is the edge of the hour's wander and the layer's scatter. So a steep law, 500 (f/MUF -
     1)^2 (EST), its coefficient where ITU-R P.1240 puts the operational MUF over the basic (as recalled: 1.1 to 1.25
     for a station of up to 30 dBW, to some 1.35 above): a ship's 400 W with some 20 dB in hand at the basic MUF works to
     1.2 times it, a 400 W log-periodic with 50 dB to 1.28, where the mode is gone (40 dB). */
  const ABOVE                         = { F2: 500, F1: 130, E: 130, Es: 130 };
  function modeAt(m         , f        )      {
    if (f < m.screen) return null;
    let Lm = 0;
    if (f > m.muf) { const x = f / m.muf - 1; Lm = (ABOVE[m.layer] ?? 130) * x * x; if (Lm > 40) return null; }
    const Lbf = fspl(f, m.pathKm), La = m.absorb(f);
    let Lg = 0;
    for (const g of m.refl) { const Rv = cabs(refl(m.el, g, f, true)), Rh = cabs(refl(m.el, g, f, false)); Lg += -10 * lg(Math.max(1e-6, (Rv * Rv + Rh * Rh) / 2)); }
    return { loss: Lbf + La + Lg + Lm + LZ, Lbf, La, Lg, Lm, el: m.el };
  }

  /* ---- noise (ITU-R P.372) ------------------------------------------------------------------------------------------ */
  /* man-made noise Fa = c - d log10 f (f MHz), by place (P.372-14 Table 1, as recalled) */
  const MANMADE                           = { city: [76.8, 27.7], residential: [72.5, 27.7], rural: [67.2, 27.7], quiet: [53.6, 28.6] };
  /* Atmospheric noise at 1 MHz from the world's lightning, as the night sky brings it (EST: a fit to the shapes of P.372's
     maps): the activity heard follows the sun's latitude (the storm belt), some 100 dB over kT0b at 1 MHz at a tropical
     night, 80 at a mid-latitude summer night and 60 in its winter; by day the D layer takes 30 dB of it; a storm near
     adds its own power (storm1: its noise at 1 MHz, dB over kT0b, or -Infinity). Its fall with frequency: Fa(f) = Fa1 -
     s log f - q (log f)^2 with s and q fitted to P.372's curves for the louder and quieter hours (EST). */
  function atmos(lat        , lon        , t        , f        , chi        , landy        , storm1        )         {
    const A = ATL(), doy = A ? A.date(t).doy : 172;
    const dec = 23.44 * DM.sin(2 * PI * (doy - 81) / 365.25), c = 0.6 * dec;
    const act = DM.exp(-((lat - c) / 35) * ((lat - c) / 35)) * (0.75 + 0.25 * landy);
    const night = 50 + 50 * Math.sqrt(act), day = smooth(-0.1, 0.35, DM.cos(chi * RAD));
    const Fa1 = psum(night - 30 * day, storm1);
    const s = 13.4 + 0.077 * Fa1, q = Math.max(0, -2.9 + 0.1975 * Fa1), lf = lg(f);
    return Fa1 - s * lf - q * lf * lf;
  }
  /* Lightning near a receiver, from the sky's own clouds over it: each cumulonimbus layer's flashes by Price and Rind's
     (1992) rate from its top's height above the ground, H km: 3.44e-5 H^4.9 flashes a minute over land, 6.4e-4 H^1.73 over
     the sea (as recalled); one active cell for each tenth of the sky its towers cover (EST); and only so far as the cloud
     reaches the cold its charge needs: graupel and ice part their charges where supercooled water is carried up through
     -10 to -25 C, and few clouds whose tops are warmer than -20 C flash at all (EST, after the climatologies of flashes
     against cloud-top temperature, as recalled), so none at -20 C and the whole rate at -35 C and colder, the top's
     temperature the sky's own column's. A winter front's shower cloud, its top at 3.5 km and near -20 C, flashes not at
     all or some ten thousand times less than a July tower of 9.5 km: at Ust-Vir no hour of January 2027 or 2028 has a
     flash, July 2027 has 20 hours on 5 days (the coast's thunder days, as recalled: a few a decade in January, 4 to 6 in
     July). Its noise at 1 MHz: an active storm of two flashes a minute some tens of kilometres off, 95 dB
     over kT0b (EST, the figure for a storm overhead before this), in proportion to the flashes. Kept per place and
     minute. {rate (flashes a minute), fa1 (dB at 1 MHz, -Infinity for none), top (km), cold (the share of the rate)} */
  const LIGHT = new Map             ();
  const NO_LIGHT = { rate: 0, fa1: -Infinity, top: 0, cold: 0 };
  function lightning(lat        , lon        , t        , water         )      {
    const K = SKY(); if (!K || !K.clouds || !K.humid) return NO_LIGHT;
    const tm = Math.floor(t / 60) * 60, key = lat + ':' + lon + ':' + tm + ':' + (water ? 1 : 0);
    let r = LIGHT.get(key); if (r) return r;
    r = NO_LIGHT;
    try {
      const cl = K.clouds(lat, lon, tm);
      let rate = 0, top = 0, cold = 0;
      for (const l of (cl && cl.layers) || []) {
        if (l.kind !== 'cb' || !(l.cover > 0.005)) continue;
        const H = Math.max(0, (l.top - cl.ground) / 1000), Tt = K.humid(lat, lon, l.top, tm).T - 273.15;
        const c = 1 - smooth(-35, -20, Tt);
        const per = water ? 6.4e-4 * DM.pow(H, 1.73) : 3.44e-5 * DM.pow(H, 4.9);
        rate += per * c * (l.cover / 0.1);
        if (H > top) { top = H; cold = c; }
      }
      if (rate > 0) r = { rate, fa1: 95 + toDb(rate / 2), top, cold };
    } catch (e) { r = NO_LIGHT; }
    if (LIGHT.size > 2048) LIGHT.clear();
    LIGHT.set(key, r);
    return r;
  }
  /* The noise at a receiver (dBm in its bandwidth): the outside world's (man-made, galactic, atmospheric; powers added)
     taken down with the signal by the antenna's inefficiency, the ambient warmth of the loss that takes it, and the
     receiver's own noise figure: f_sys = eta f_a + (1 - eta) + (f_rx - 1). (The G90 7.191) bwHz: the band the mode is
     read in, where it is not the set's own; etaX: the share the station's chain passes (its transformer, feeder and tuner
     take the world's noise down with the signal, as the antenna's own loss does). */
  const LOCAL_NOISE        = [];
  function noiseAt(E     , fMHz        , t               , S          , cat        , io     , bwHz         , etaX         )      {
    const bw = bwHz ?? S.bw, ex = etaX ?? 1;
    const parts                         = {}, lf = lg(fMHz);
    const mm = MANMADE[cat] || MANMADE.rural;
    parts.manmade = mm[0] - mm[1] * lf;
    const foF2 = io ? io.foF2 : 6;
    /* (the galaxy's noise comes down only above the critical frequency overhead; P.372 says as much) */
    const gate = smooth(0.9 * foF2, 1.3 * foF2, fMHz);
    let sunWhy = '';
    if (gate > 0) {
      /* (Stars 7.326) the Galaxy as it stands over the receiver this hour: P.372's figure is the whole sky's mean, and
         the sky above the horizon is brighter or dimmer than that as the Milky Way's plane and its centre rise and set
         (stars.ts radioSky), once a sidereal day: Jansky's hiss of 1932 */
      const KS = root.CinderStars, own = E.lat != null && t != null && model.skyNoise !== false;
      parts.galactic = 52 - 23 * lf + toDb(Math.max(gate, 1e-6)) + (own && KS && KS.radioSky ? KS.radioSky(E.lat, E.lon, t).dB : 0);
      /* (Stars 7.326) the Sun's own radio noise where it is up (ionosphere.ts sunRadio: the quiet Sun, its spots' part,
         a flare's bursts), a point in the antenna's pattern: T = S D lambda^2 / (8 pi k) for a flux S (W/m2/Hz in both
         polarisations, the antenna taking one) and a directivity D toward it. The quiet Sun is a few kelvin on a whip
         at 50 MHz against the Galaxy's thousands; a great flare's burst is a million, for its minutes. */
      const IS = IONO();
      if (own && IS && IS.sunRadio) {
        const chiS = io ? io.chi : sunChi(E.lat, E.lon, t          );
        if (chiS < 90) {
          const sr = IS.sunRadio(fMHz, t), lam = lamOf(fMHz), eff = Math.max(effOf(E.ant, fMHz), 1e-6);
          const dir = E.ground ? fromDb(gainAt(E.ant, fMHz, Math.max(90 - chiS, 1) * RAD, E.ground, true, !!E.aloft)) / eff : 1.5;
          const tS = sr.sfu * 1e-22 * dir * lam * lam / (8 * PI * 1.380649e-23) * gate;
          if (tS > 3) { parts.sun = toDb(tS / 290); sunWhy = sr.burst > sr.quiet ? 'the Sun\'s radio burst (a flare of ' + sr.cls + ': ' + Math.round(sr.sfu) + ' solar flux units here)' : 'the Sun\'s own radio noise'; }
        }
      }
    }
    let storm = false, lt      = NO_LIGHT, quietAtm = -Infinity;
    if (fMHz < 30 && E.lat != null && t != null) {
      /* (the storm's own share is kept apart: a lost report can be laid at the storm's door only if she would have been
         read without it) */
      const chi = io ? io.chi : sunChi(E.lat, E.lon, t), landy = E.water ? 0 : 1;
      lt = lightning(E.lat, E.lon          , t, E.water);
      quietAtm = atmos(E.lat, E.lon, t, fMHz, chi, landy, -Infinity);
      parts.atmospheric = lt.rate > 0 ? atmos(E.lat, E.lon, t, fMHz, chi, landy, lt.fa1) : quietAtm;
      storm = parts.atmospheric > quietAtm + 3;
    }
    /* (The hall 7.192) local sources: things near the receiver that radiate noise of their own (a stroke's sferics,
       stroke.ts), each a function giving its Fa (dB over kT0) at this receiver; summed with the world's. */
    if (LOCAL_NOISE.length) { let loc = 0; for (const src of LOCAL_NOISE) { const v = src(E, fMHz, t); if (v > -200) loc += fromDb(v); } if (loc > 0) parts.local = toDb(loc); }
    let fa = 0; for (const k in parts) fa += fromDb(parts[k]);
    const eta = effOf(E.ant, fMHz) * ex, frx = fromDb(S.nf);
    const fsys = eta * fa + (1 - eta) + (frx - 1);
    const N = KT0 + toDb(bw) + toDb(fsys);
    let NQ = N;
    if (storm) { let fq = 0; for (const k in parts) fq += fromDb(k === 'atmospheric' ? quietAtm : parts[k]); NQ = KT0 + toDb(bw) + toDb(eta * fq + (1 - eta) + (frx - 1)); }
    let big = 'the receiver\'s own noise'; let bv = toDb(frx - 1);
    for (const k in parts) if (parts[k] + toDb(eta) > bv) { bv = parts[k] + toDb(eta); big = k === 'manmade' ? cat + ' man-made noise' : k === 'galactic' ? 'the galaxy\'s noise' : k === 'local' ? 'sparks nearby' : k === 'sun' ? sunWhy : storm ? 'a thunderstorm near (' + (lt.rate >= 1 ? r1(lt.rate) + ' flashes a minute' : Math.max(1, Math.round(lt.rate * 60)) + ' flash' + (lt.rate * 60 >= 1.5 ? 'es' : '') + ' an hour') + ' from cloud tops at ' + r1(lt.top) + ' km)' : 'the world\'s thunderstorms, as the sky brings them'; }
    return { N, NQ, parts, fsys: toDb(fsys), storm, lightning: lt, why: 'noise ' + r1(N) + ' dBm in ' + (bw >= 1e6 ? r1(bw / 1e6) + ' MHz' : Math.round(bw / 100) / 10 + ' kHz') + ', mostly ' + big };
  }

  /* ---- readability ---------------------------------------------------------------------------------------------- */
  /* The margin over the signal-to-noise the traffic needs, read as the voice procedure's readability (5 loud and clear,
     4 readable, 3 readable with difficulty, 2 readable now and then, 1 unreadable): how fast it falls off with the margin
     is the mode's (EST): SSB fades by degrees, FM holds then breaks at its threshold, a digital stream is there or not
     (The G90 7.191: the widths are the modes' table's, MODES; Morse by degrees as a man's copy fails, 3; FT8 and JS8
     decode or do not, 1). */
  const WORDS = ['', 'unreadable', 'readable now and then', 'readable with difficulty', 'readable', 'loud and clear'];
  function readOf(margin        , mode        )                                        {
    const w = (MODES[mode] && MODES[mode].width) || 3;
    const readable = margin >= 2 * w ? 5 : margin >= 0 ? 4 : margin >= -w ? 3 : margin >= -2 * w ? 2 : 1;
    const quality = 1 / (1 + DM.exp(-(margin + 0.5 * w) / (0.6 * w)));
    return { readable, quality };
  }

  /* ---- the ends of a link ---------------------------------------------------------------------------------------- */
  /* A battle's place on the planet: its atlas record and the map's middle standing at it (as air.ts reads it) */
  function placeOf(sim     )      {
    const A = sim && sim.atlas;
    if (!(A && A.where && A.when && typeof A.when.t === 'number' && typeof A.where.lat === 'number')) return null;
    return { lat: A.where.lat, lon: A.where.lon, t0: A.when.t, cx: sim.map ? sim.map.w / 2 : 0, cy: sim.map ? sim.map.h / 2 : 0, cos: DM.cos(A.where.lat * RAD) };
  }
  function worldTime(opts     , sim     )                {
    if (opts.t != null) return opts.t;
    const P = placeOf(sim); return P ? P.t0 + (sim.time || 0) : null;
  }
  /* the ground's class at a place on the planet (sea, fresh water, or its climate's ground) */
  const SITEG = new Map                ();
  function siteGround(lat        , lon        )         {
    const K = SKY(); if (!K) return GROUND.land;
    /* (read at the hundredth of a degree it is kept by, so the first asker does not decide it for the rest) */
    lat = Math.round(lat * 100) / 100; lon = Math.round(lon * 100) / 100;
    const key = lat + ':' + lon;
    let g = SITEG.get(key); if (g) return g;
    const s = K.site(lat, lon);
    /* (the sky's ground does not tell a lagoon from the sea: water is sea water, EST) */
    g = s.water ? GROUND.sea : groundOf(CLIM_GROUND[s.clim] || 'land');
    if (SITEG.size > 4096) SITEG.clear();
    SITEG.set(key, g);
    return g;
  }
  /* the battle's ground: its place's if it has one, else by its weather (EST: rain makes wet ground; snow a frozen one) */
  function battleGround(sim     )         {
    const P = placeOf(sim);
    const w = String(sim && sim.weather || '');
    if (/SNOW/.test(w) || (sim && sim.snowCover > 0.3)) return GROUND.ice;
    if (P) return siteGround(P.lat, P.lon);
    return /RAIN|STORM/.test(w) ? GROUND.wet : GROUND.land;
  }
  /* (air: an end given its height in the air, a drone or an aircraft, whose antennas bank with it) */
                                                                                                                                                                                                                                                   
  function endOf(e     , sim     , opts     )      {
    /* (a man's own fields are not read by these names except radioSet and antH: a set is named or given as a row) */
    const S = setOf(e.radioSet || (typeof e.set === 'string' || (e.set && e.set.band) ? e.set : null) || opts.set);
    const ant      = e.ant ? (typeof e.ant === 'string' ? ((S.ants && S.ants[e.ant]) || S.ant) : e.ant) : S.ant;
    const alt = e.alt != null ? e.alt : null;
    if (sim && e.x != null && e.lat == null) {
      const gz = sim.heightAt ? sim.heightAt(e.x, e.y) : 0, z0 = e.z || 0;
      const P = placeOf(sim);
      const lat = P ? P.lat - (e.y - P.cy) / 111200 : null, lon = P ? P.lon + (e.x - P.cx) / (111320 * P.cos) : null;
      const urban = sim.settings && /urban|town|city/.test(String(sim.settings.environment || ''));
      return { lat, lon, x: e.x, y: e.y, battle: true, gz: gz + z0, h: alt != null ? alt : (e.antH ?? (e.vehicle || e.alive != null ? null : e.h) ?? ant.h ?? 1.5), set: S, ant, ground: e.ground ? groundOf(e.ground) : battleGround(sim),
        noise: e.noise || opts.noise || S.noise || (urban ? 'residential' : 'rural'), aloft: alt != null && alt > 30, air: alt != null, water: false, id: e.id, z0 };
    }
    const K = SKY(), lat = e.lat, lon = e.lon;
    const site = K ? K.site(lat, lon) : null;
    const gz = site ? site.elev : 0, water = site ? !!site.water : false;
    return { lat, lon, x: 0, y: 0, battle: false, gz, h: alt != null ? alt : (e.h ?? ant.h ?? 2), set: S, ant, ground: e.ground ? groundOf(e.ground) : siteGround(lat, lon),
      noise: e.noise || opts.noise || S.noise || (water ? 'quiet' : 'rural'), aloft: alt != null && alt > 30, air: alt != null, water, id: e.id, z0: 0 };
  }

  /* ---- the battle's ground between two points ----------------------------------------------------------------- */
  /* The terrain profile (heightAt every few metres) kept per pair of 8 m cells: the ground does not move. Walls and leaves
     are read each time (a wall can fall, leaves burn): the link's own cache keeps those a second or two. */
  const PROFS = new WeakMap                        ();
  const CELL = 8;
  /* (skyNoise, Stars 7.326: the Galaxy as it stands overhead and the Sun's own radio noise; false keeps P.372's whole-sky mean) */
  const model = { on: true, linkTTL: 1.5, profiles: 0, profileHits: 0, links: 0, linkHits: 0, skyModes: 0, skyNoise: true };
  function battleProfile(sim     , ax        , ay        , bx        , by        )       {
    let M = PROFS.get(sim); if (!M) { M = new Map(); PROFS.set(sim, M); }
    const ia = Math.floor(ax / CELL) & 1023, ja = Math.floor(ay / CELL) & 1023, ib = Math.floor(bx / CELL) & 1023, jb = Math.floor(by / CELL) & 1023;
    const key = ((ia * 1024 + ja) * 1024 + ib) * 1024 + jb;
    let P = M.get(key);
    if (P) { model.profileHits++; return P; }
    const x0 = (ia + 0.5) * CELL, y0 = (ja + 0.5) * CELL, x1 = (ib + 0.5) * CELL, y1 = (jb + 0.5) * CELL;
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.min(160, Math.ceil(L / 4) + 1));
    const d = new Float64Array(n), h = new Float64Array(n);
    for (let i = 0; i < n; i++) { const f = i / (n - 1); d[i] = f * L / 1000; h[i] = sim.heightAt ? sim.heightAt(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f) : 0; }
    P = { d, h, n };
    if (M.size > 20000) M.clear();
    M.set(key, P);
    model.profiles++;
    return P;
  }
  /* The battle's ground between two ends, for a frequency: the profile scaled to the true ends, the walls the line passes
     through (each by its material and how it is met), their tops as knife edges, and the leaves' depth. */
  function battlePath(sim     , A     , B     , fMHz         )      {
    const f = fMHz || 52;
    const base = battleProfile(sim, A.x, A.y, B.x, B.y), n = base.n, L = Math.hypot(B.x - A.x, B.y - A.y) / 1000;
    const d = new Float64Array(n), h = new Float64Array(n);
    const ga = sim.heightAt ? sim.heightAt(A.x, A.y) : 0, gb = sim.heightAt ? sim.heightAt(B.x, B.y) : 0;
    for (let i = 0; i < n; i++) { d[i] = i / (n - 1) * L; h[i] = base.h[i]; }
    h[0] = ga; h[n - 1] = gb;
    const P       = { d, h, n };
    const ha = A.h ?? 1.5, hb = B.h ?? 1.5, za = A.z0 ?? A.z ?? 0, zb = B.z0 ?? B.z ?? 0;
    const pa = { x: A.x, y: A.y, z: ga + za + ha }, pb = { x: B.x, y: B.y, z: gb + zb + hb };
    const walls        = [], tops             = [];
    let wallDb = 0;
    if (sim.collisionCandidates && L > 0.002) {
      const Lm = L * 1000, dx = (pb.x - pa.x) / Lm, dy = (pb.y - pa.y) / Lm;
      /* (a side's own works are earth, sandbags and steel like any other: a parapet, a traverse or a dugout's roof is read
         by its material whoever dug it; only what an end stands in, a relay's own box or a man's own fitting, is left
         out, being the end's and not between) */
      const inside = (p     , b     )          => p.x >= b.x - b.w / 2 - 0.05 && p.x <= b.x + b.w / 2 + 0.05 && p.y >= b.y - b.d / 2 - 0.05 && p.y <= b.y + b.d / 2 + 0.05 && p.z >= (b.z || 0) - 0.05 && p.z <= (b.z || 0) + b.h + 0.05;
      for (const o of sim.collisionCandidates(pa, pb)) {
        if (!o || o.vehicle || !(o.hp > 0) || o.gone) continue;
        const fx = o.fixture;
        if (fx === 'tree' || fx === 'stump' || fx === 'log') continue;   /* (a trunk is a pole to a radio wave; its crown is in the leaves) */
        const box = sim.worldBox ? sim.worldBox(o) : o, c = chord(pa, pb, box);
        if (!c || inside(pa, box) || inside(pb, box)) continue;
        const row = matRow(o.material || 'concrete'), across = (c[1] - c[0]) * Lm;
        let db        , t        ;
        if (row && row.build === 'leafy') { t = across; db = leafLoss(across * 0.6, f); }
        else {
          /* a wall is met through its thin side: its thickness across, the line's slant to its face */
          const wallish = Math.max(box.w, box.d) >= 2 * Math.min(box.w, box.d);
          const nx = box.w < box.d ? 1 : 0, cosI = wallish ? Math.max(0.05, Math.abs(nx ? dx : dy)) : 1;
          const thick = wallish ? Math.min(box.w, box.d) : across;
          t = row ? radioThickness(row, o, thick) : thick;
          const el = (row && row.elec) || [5.24, 0, 0.0462, 0.7822, 1, 100];
          db = (fx === 'car' && el[2] > 1e3) ? 10 : slabLoss(el, t, cosI, f);   /* (a car's windows let a wave through: EST 10 dB) */
        }
        wallDb += db;
        walls.push({ material: o.material || 'concrete', t: r1(t * 100) / 100, db: r1(db), fixture: fx || null });
        tops.push([(c[0] + c[1]) / 2 * L, (box.z || 0) + box.h]);
      }
    }
    /* the profile with the tops of what it passed through as edges: the way over the roofs */
    let over              = null;
    if (tops.length) {
      tops.sort((a, b) => a[0] - b[0]);
      const od = new Float64Array(n + tops.length), oh = new Float64Array(n + tops.length);
      let i = 0, j = 0, k = 0;
      while (i < n || j < tops.length) {
        if (j >= tops.length || (i < n && d[i] <= tops[j][0])) { od[k] = d[i]; oh[k] = h[i]; i++; }
        else { od[k] = tops[j][0]; oh[k] = tops[j][1]; j++; }
        k++;
      }
      over = { d: od, h: oh, n: k };
    }
    const leaves = sim.foliageAlong ? sim.foliageAlong(pa, pb, 0) : 0;
    return { profile: P, over, walls, wallDb, leaves, ha, hb };
  }

  /* ---- the atlas's ground between two places ---------------------------------------------------------------- */
  const WPROF = new Map             ();
  /* The profile along the great circle (the sheet's 2 km relief or the planet's degree, as the sky reads the ground), at
     most 200 samples, worked at the ends rounded to a thousandth of a degree (what it is kept by); the ends' own heights
     are laid on a copy by the asker. */
  function worldProfile(A     , B     )      {
    const q = (x        )         => Math.round(x * 1000) / 1000;
    const la1 = q(A.lat          ), lo1 = q(A.lon          ), la2 = q(B.lat          ), lo2 = q(B.lon          );
    const key = la1 + ':' + lo1 + ':' + la2 + ':' + lo2;
    let W = WPROF.get(key); if (W) return W;
    const K = SKY(), D = gcDist(la1, lo1, la2, lo2);
    const n = Math.max(3, Math.min(200, Math.ceil(D / 1.5) + 1));
    const d = new Float64Array(n), h = new Float64Array(n), gk           = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), [la, lo] = gcAt(la1, lo1, la2, lo2, f);
      d[i] = f * D;
      h[i] = K ? Math.max(0, K.elevAt(la, lo)) : 0;
      gk.push(siteGround(la, lo));
    }
    /* the ground's sections, for Millington: runs of one class */
    const secs                                          = [];
    for (let i = 0; i < n; i++) {
      const g = gk[i], dd = i === 0 ? 0 : (d[i] + d[i - 1]) / 2;
      if (!secs.length || secs[secs.length - 1].g !== g) { if (secs.length) secs[secs.length - 1].d1 = dd; secs.push({ g, d0: dd, d1: D }); }
    }
    let share                         = {};
    for (const s of secs) share[s.g.key] = (share[s.g.key] || 0) + (s.d1 - s.d0);
    let main = GROUND.land, mv = -1; for (const k in share) if (share[k] > mv) { mv = share[k]; main = GROUND[k] || main; }
    W = { P: { d, h, n }, secs, main, D };
    if (WPROF.size > 256) WPROF.clear();
    WPROF.set(key, W);
    return W;
  }
  /* Millington's method (ITU-R P.368's for mixed paths): the field (dB over free space) going over the sections in turn
     and coming back over them, averaged. E_k(d) is section k's ground's field over its whole ground at distance d. */
  function millington(secs                                         , D        , h1        , h2        , f        , ae        , vert         )         {
    const E = (g        , dKm        )         => -smoothLoss(Math.max(dKm, 0.01) * 1000, h1, h2, f, ae, g, vert);
    if (secs.length === 1) return E(secs[0].g, D);
    let fw = E(secs[0].g, secs[0].d1);
    for (let k = 1; k < secs.length; k++) fw += E(secs[k].g, secs[k].d1) - E(secs[k].g, secs[k].d0);
    let bw = E(secs[secs.length - 1].g, D - secs[secs.length - 1].d0);
    for (let k = secs.length - 2; k >= 0; k--) bw += E(secs[k].g, D - secs[k].d0) - E(secs[k].g, D - secs[k].d1);
    return (fw + bw) / 2;
  }

  /* ---- the link --------------------------------------------------------------------------------------------------- */
  const LINKS = new Map             ();
  const dBm = (W        )         => 10 * lg(W * 1000);
  /* The ground paths between two ends at f: over a battle's ground or the atlas's. Each path: its loss (isotropic to
     isotropic) and its kind; the antennas' gains toward the horizon. */
  function groundPaths(A     , B     , f        , sim     , t               , why          , gForce               )        {
    const paths        = [], vert = vertical(A.ant) && vertical(B.ant), xpol = polLoss(A.ant, B.ant);
    if (A.battle && B.battle) {
      const P = placeOf(sim), kf = P ? kFactor(P.lat, P.lon, t) : STD_K, ae = kf.k * RE * 1000;
      const bp = battlePath(sim, A, B, f), dm = Math.max(0.5, Math.hypot(B.x - A.x, B.y - A.y, (B.gz + B.h) - (A.gz + A.h)));
      const g = A.ground, Lfs = fspl(f, dm / 1000);
      const dg = deltaBull(bp.profile, A.h + A.z0, B.h + B.z0, f, ae, g, vert, null);
      const se = smoothLoss(dm, dg.hte, dg.hre, f, ae, g, vert);
      const Lg = Math.max(dg.L, se), lv = leafLoss(bp.leaves, f);
      /* (in sight while the ground stays under the straight line, nu < 0; the ground's own loss is then its reflection and
         surface wave, or the smooth earth's) */
      const kind = isHF(f) ? 'ground' : dg.nu < 0 ? 'los' : 'diffracted';
      const thr = { kind, loss: Lfs + Lg + bp.wallDb + lv + xpol, Lfs, ground: r1(Lg), walls: bp.walls, wallDb: r1(bp.wallDb), leaves: r1(bp.leaves), leafDb: r1(lv), d: dm,
        why: (dg.nu >= 0 ? 'behind the ground: ' + r1(dg.L) + ' dB over free space, its edge ' + Math.round(dg.at * 1000) + ' m out' : 'the ground takes ' + r1(Lg) + ' dB over free space (' + (se >= dg.L ? 'the reflection off it and its surface wave' : 'the smooth earth') + ')') +
          (bp.walls.length ? '; through ' + bp.walls.length + ' wall' + (bp.walls.length > 1 ? 's' : '') + ' (' + bp.walls.map((w     ) => w.material + ' ' + Math.round(w.t * 100) + ' cm ' + w.db + ' dB').join(', ') + ')' : '') +
          (lv > 0.05 ? '; ' + Math.round(bp.leaves) + ' m of leaves ' + r1(lv) + ' dB' : '') };
      paths.push(thr);
      if (bp.over) {
        const dov = deltaBull(bp.profile, A.h + A.z0, B.h + B.z0, f, ae, g, vert, bp.over);
        const Lo = Math.max(dov.L, se);
        paths.push({ kind: 'diffracted', loss: Lfs + Lo + lv + xpol, Lfs, ground: r1(Lo), over: true, d: dm, why: 'over the roofs: ' + r1(dov.Lb) + ' dB of edges' + (lv > 0.05 ? ', ' + r1(lv) + ' dB of leaves' : '') });
      }
      return paths;
    }
    if (A.lat == null || B.lat == null) return paths;
    /* the world: the atlas's profile; on MF and HF the ground wave over its sections by Millington; above, the profile's
       knife edges and the smooth earth of its main ground */
    const mla = gcAt(A.lat, A.lon          , B.lat, B.lon          , 0.5), kf = kFactor(mla[0], mla[1], t), ae = kf.k * RE * 1000;
    let W = worldProfile(A, B);
    /* (the ends' own ground under the antennas, on a copy of the kept profile) */
    const ph = Float64Array.from(W.P.h); ph[0] = A.gz; ph[W.P.n - 1] = B.gz;
    W = { ...W, P: { d: W.P.d, h: ph, n: W.P.n } };
    /* (a ground named for the whole path: a what-if for the map or a test, the atlas's relief kept and its ground set) */
    if (gForce) { const g = groundOf(gForce); W = { ...W, secs: [{ g, d0: 0, d1: W.D }], main: g }; }
    const dm = Math.max(1, W.D * 1000), Lfs = fspl(f, W.D);
    if (kf.k > 1.6 || kf.duct) why.push(kf.why);
    if (isHF(f)) {
      const E = millington(W.secs, W.D, Math.max(A.h, 0.5), Math.max(B.h, 0.5), f, ae, vert);
      const over = W.secs.map((s     ) => s.g.name).filter((v        , i        , a          ) => a.indexOf(v) === i).join(' and ');
      paths.push({ kind: 'ground', loss: Lfs - E + xpol, Lfs, ground: r1(-E), d: dm, why: 'the ground wave over ' + over + ' ' + r1(-E) + ' dB over free space' + (W.secs.length > 1 ? ' (Millington\'s method over ' + W.secs.length + ' sections)' : '') });
    } else {
      const dg = deltaBull(W.P, A.h, B.h, f, ae, W.main, vert, null);
      const se = smoothLoss(dm, dg.hte, dg.hre, f, ae, W.main, vert), Lg = Math.max(dg.L, se);
      const kind = dg.nu < 0 ? 'los' : 'diffracted';
      paths.push({ kind, loss: Lfs + Lg + xpol, Lfs, ground: r1(Lg), d: dm, why: (kind === 'los' ? 'in sight over ' + W.main.name : 'beyond the radio horizon or a ridge: ' + r1(dg.L) + ' dB') + ' (k ' + kf.k.toFixed(2) + ')' });
    }
    return paths;
  }
  /* (The G90 7.191) a set's plan for a mode (its own plan where it has none for it), its day frequency, the band a mode is
     read in at a receiver (a reference band's own; else the receiver's filter for it; a set of the battle's before, worked
     in its own mode, its own band), and what the mode needs there (by the receiving man's ear for Morse; a set of the
     battle's before in its own mode, its own need) */
  function planOf(S          , mode                )          {
    if (mode && S.plans && S.plans[mode]) return S.plans[mode];
    return S.plan || [{ f: S.f0 }];
  }
  function planDay(S          , mode        )         { const p = planOf(S, mode); return (p.find((q) => q.use === 'day') || p[0]).f; }
  /* (the battle's other modes, digital, lora, video and gnss, have no band or need of their own in the table: a set with
     modes that meets one, a drone's control link on an IC-705, reads it in its own band against its own need, and cannot
     demodulate it) */
  function bwOf(R          , M      )         {
    if (M.ref) return M.bw;
    if (R.filters && R.filters[M.key]) return R.filters[M.key];
    return !R.modes && R.mode === M.key ? R.bw : Number.isFinite(M.bw) ? M.bw : R.bw;
  }
  function needOf(R          , M      , bw        , opts     )         {
    if (M.ear) return cwNeed(opts.rxSkill ?? opts.skill ?? 0.5, opts.wpm, bw);
    return !R.modes && R.mode === M.key ? R.req : Number.isFinite(M.req) ? M.req : R.req;
  }
  /* the speed a link's Morse is read at: the one asked for, within what the receiving man can copy (0: he reads none) */
  function cwWpm(opts     )         { const o = cwOp(opts.rxSkill ?? opts.skill ?? 0.5); return o ? clamp(opts.wpm || o.wpm, 12, o.wpm) : 0; }
  /* The link between two ends: the paths the world gives (the ground's, the sky's), the antennas toward each, the power
     out, the noise at the far end; read as the traffic's readability. */
  function link(tx     , rx     , opts      )      {
    opts = opts || {};
    const sim = opts.sim || null;
    const A = endOf(tx, sim, opts), B = endOf(rx, sim, opts);
    const S = A.set, R = B.set, t = worldTime(opts, sim);
    /* (The G90 7.191) the mode, where either set has modes: the one asked for, else the sender's own; the battle's other
       sets work their own alone, as they always have */
    const mk                = S.modes || R.modes ? (opts.mode || S.mode) : null;
    /* (the frequency's story: the operator's choice the caller passes, or the one it asked for, or the set's own) */
    let f         = opts.f ?? NaN, how = opts.how || (Number.isFinite(f) ? 'the frequency asked for' : 'the set\'s own frequency');
    if (!Number.isFinite(f)) {
      if (S.plan && opts.skill != null && t != null) { const c = choose({ skill: opts.skill }, tx, rx, opts); f = c.f; how = c.how; }
      else f = mk ? planDay(S, mk) : S.f0;
    }
    f = clamp(f, S.band[0], S.band[1]);
    /* (the link kept for its time to live: a net asks the same pair again and again within a second) */
    const now = opts.now ?? (sim ? sim.time : null);
    let key = '';
    if (now != null && opts.cache !== false) {
      key = (tx.id ?? (Math.round(A.x) + ',' + Math.round(A.y) + ',' + A.lat + ',' + A.lon)) + '>' + (rx.id ?? (Math.round(B.x) + ',' + Math.round(B.y) + ',' + B.lat + ',' + B.lon)) + ':' + S.key + ':' + R.key + ':' + f + ':' + A.h + ':' + B.h + ':' + (A.ant.name || '') + (B.ant.name || '') + ':' + (t != null ? Math.floor(t / 60) : '') + (mk ? ':' + mk + ':' + (opts.rxSkill ?? opts.skill ?? '') + ':' + (opts.wpm ?? '') : '');
      const kept = LINKS.get(key);
      if (kept && kept.sim === sim && now - kept.at < model.linkTTL && now >= kept.at) { model.linkHits++; return kept.r; }
    }
    model.links++;
    const why           = [];
    /* (The G90 7.191) a set with modes: its power in the mode, and none where it does not work the mode or does not key on
       the frequency; a set worked as an impedance: its chain to the antenna, both ways */
    const M = mk ? MODES[mk] || null : null, Wt = mk && S.Wm && S.Wm[mk] != null ? S.Wm[mk] : S.W;
    const sends = !mk || (S.modes ? S.modes.includes(mk) : S.mode === mk), keys = !S.tx || S.tx.some((b) => f >= b[0] && f <= b[1]);
    const chT = S.match ? station(S, A.ant, f) : null, chR = R.match ? station(R, B.ant, f) : null;
    const Pt = (sends && keys ? dBm(Wt) : -Infinity) - S.feeder - (A.battle && !A.aloft ? S.body : 0) + (chT ? chT.txDb : 0);
    const rxLoss = R.feeder + (B.battle && !B.aloft ? R.body : 0) - (chR ? toDb(chR.rxEta) : 0);
    const paths = groundPaths(A, B, f, sim, t, why, opts.ground || null);
    /* (on a battle's ground above HF the ends see each other at an angle: a vertical element on the ground has its own
       pattern, cos^2 of the elevation in power, and gives a drone overhead less than a man across the field; a drone's or
       an aircraft's antennas bank and turn with it, and its receivers take the better of two set crosswise (EST), so the
       end in the air is held at its horizon's gain) */
    let ev = 0;
    if (A.battle && B.battle && !isHF(f)) ev = DM.atan2(Math.abs((B.gz + B.h) - (A.gz + A.h)), Math.max(0.5, Math.hypot(B.x - A.x, B.y - A.y)));
    const gT = gainAt(A.ant, f, 0, A.ground, false, A.aloft) + (A.air ? 0 : elevPat(A.ant, ev)), gR = gainAt(B.ant, f, 0, B.ground, false, B.aloft) + (B.air ? 0 : elevPat(B.ant, ev));
    for (const p of paths) p.signal = Pt + gT + gR - p.loss - rxLoss;
    /* the sky wave on MF and HF, where the ends are on the planet at a world time */
    let muf                = null;
    /* (Stars 7.326) and above 30 MHz where the ends are far apart, by the same modes and the same law: sporadic E's
       patches carry 30 to 100 MHz and more a thousand or two thousand kilometres on a summer's day, and a high Sun's
       F2 layer the low VHF across an ocean. A mode far above its MUF is no path (modeAt), which is every one of them
       on most days. Near ends are not asked: no layer turns so steep a ray back at these frequencies. */
    const farSky = !isHF(f) && f <= 150 && A.lat != null && B.lat != null && gcDist(A.lat, A.lon          , B.lat, B.lon          ) > 450;
    if ((isHF(f) || farSky) && t != null && A.lat != null && B.lat != null && opts.sky !== false) {
      const G = skyGeom(A.lat, A.lon          , B.lat, B.lon          , t);
      if (G.modes.length) {
        model.skyModes += G.modes.length;
        muf = 0; for (const m of G.modes) if (m.muf > muf) muf = m.muf;
        for (const m of G.modes) {
          const r = modeAt(m, f); if (!r) continue;
          const gt = gainAt(A.ant, f, m.el, A.ground, true, A.aloft), gr = gainAt(B.ant, f, m.el, B.ground, true, B.aloft);
          paths.push({ kind: 'sky', layer: m.layer, hops: m.n, elev: r1(m.el / RAD), muf: r1(m.muf), loss: r.loss, absorption: r1(r.La), aboveMuf: r.Lm, signal: Pt + gt + gr - r.loss - rxLoss,
            why: m.n + ' hop' + (m.n > 1 ? 's' : '') + ' off ' + m.layer + ' at ' + Math.round(m.el / RAD) + ' degrees: MUF ' + r1(m.muf) + ' MHz, ' + r1(r.Lbf) + ' dB spreading, ' + r1(r.La) + ' dB in the D layer' + (r.Lg > 0.5 ? ', ' + r1(r.Lg) + ' dB at the ground between hops' : '') + (r.Lm > 0 ? ', ' + r1(r.Lm) + ' dB above its MUF' : '') + '; antennas ' + r1(gt) + ' and ' + r1(gr) + ' dBi toward it' });
        }
      } else if (G.why.length) why.push(G.why[0]);
    }
    /* (Stars 7.326) a meteor's trail, where one lies as a mirror between the two ends at this moment (meteors.ts): the
       low VHF's one way far over the horizon, a ping of a fraction of a second, or seconds off a bright one. The
       meteors are the world's own, so two sets a street apart get the same ping, and a watcher under the trail saw
       the streak. */
    const ME = root.CinderMeteors;
    if (ME && ME.burst && f >= 25 && f <= 200 && t != null && A.lat != null && B.lat != null && opts.sky !== false && Math.abs(A.lat - B.lat) + Math.abs((A.lon          ) - (B.lon          )) > 0.8) {
      const mb = ME.burst(A.lat, A.lon          , B.lat, B.lon          , f, t);
      if (mb) {
        const gt = gainAt(A.ant, f, mb.el1, A.ground, true, A.aloft), gr = gainAt(B.ant, f, mb.el2, B.ground, true, B.aloft);
        paths.push({ kind: 'meteor', d: mb.d1 + mb.d2, loss: -mb.db, signal: Pt + gt + gr + mb.db - rxLoss, elev: r1(mb.el1 / RAD), thick: mb.over,
          why: 'the trail of a meteor (' + mb.m.name + ') ' + Math.round(mb.h) + ' km up and ' + r1(mb.age) + ' s old, ' + (mb.over ? 'thick enough to mirror for ' + r1(mb.last) + ' s' : 'fading by e every ' + (Math.round(mb.tau * 100) / 100) + ' s') + ': ' + r1(-mb.db) + ' dB; antennas ' + r1(gt) + ' and ' + r1(gr) + ' dBi toward it' });
      }
    }
    paths.sort((a, b) => b.signal - a.signal);
    let sig = -Infinity; for (const p of paths) sig = psum(sig, p.signal);
    /* (the noise is the receiver's: its own sky overhead decides whether the galaxy and the world's storms reach it) */
    const io = isHF(f) && t != null && B.lat != null ? ionoAt(B.lat, B.lon          , t) : null;
    const bw = M ? bwOf(R, M) : R.bw, nz = noiseAt(B, f, t, R, B.noise, io, bw, chR ? chR.rxEta : 1);
    const hears = !M || (R.modes ? R.modes.includes(M.key) : R.mode === M.key), need = M ? needOf(R, M, bw, opts) : R.req;
    const snr = sig - nz.N, margin = hears ? snr - need : -Infinity, rd = readOf(margin, M ? M.key : R.mode);
    const best = paths[0];
    const fs = f >= 100 ? Math.round(f) : r1(f >= 10 ? f : Math.round(f * 1000) / 1000);
    if (!M) why.push(S.name + ' to ' + R.name + ' on ' + fs + ' MHz (' + how + '), ' + r1(dBm(S.W)) + ' dBm out');
    else {
      why.push(S.name + ' to ' + R.name + ' on ' + fs + ' MHz in ' + M.name + ' (' + how + '), ' + r1(dBm(Wt)) + ' dBm out');
      if (!sends) why.push(S.name + ' does not work ' + M.name);
      if (!keys) why.push(S.name + ' does not transmit on ' + fs + ' MHz');
      if (chT) why.push('at ' + S.name + ': ' + chT.why);
      if (chR && (R !== S || B.ant !== A.ant)) why.push('at ' + R.name + ': ' + chR.why);
    }
    if (best) why.push('best by ' + (best.kind === 'sky' ? 'the sky: ' : best.kind === 'meteor' ? '' : best.kind === 'ground' ? 'the ground wave: ' : best.over ? 'the way over: ' : 'the direct way: ') + best.why);
    /* (above the MUF the sky wave is either gone, or still comes down off the hour's edge and the scatter, weaker by the
       law modeAt charges: the words say which, as the map's chart and a lost report's reason do) */
    const skyP = paths.find((p) => p.kind === 'sky');
    if (isHF(f) && muf != null && muf > 0 && f > muf) why.push('above the path\'s MUF of ' + r1(muf) + ' MHz: ' + (skyP ? 'the sky wave comes down ' + r1(skyP.aboveMuf) + ' dB the weaker for it' : 'the sky wave skips over the far end'));
    else if (isHF(f) && muf != null && muf > 0 && f < muf) why.push('under the path\'s MUF of ' + r1(muf) + ' MHz');
    why.push(nz.why);
    if (M && !hears) why.push(R.name + ' cannot read ' + M.name);
    why.push('SNR ' + r1(snr) + ' dB against ' + (M ? r1(need) + ' needed in ' + (bw >= 1000 ? r1(bw / 1000) + ' kHz' : Math.round(bw) + ' Hz') + (M.ear ? ' (a man\'s ear copying Morse at ' + cwWpm(opts) + ' words a minute)' : '') : R.req + ' needed') + ': ' + WORDS[rd.readable] + ' (' + rd.readable + ')');
    const res      = { f, snr, margin, readable: rd.readable, quality: rd.quality, signal: sig, noise: nz.N, noiseQuiet: nz.NQ, storm: nz.storm ? nz.lightning : null, d: best ? best.d : null, paths, muf, how, why, set: S.key, rxSet: R.key };
    if (M) { res.mode = M.key; res.bw = bw; res.need = need; if (M.ear) res.wpm = cwWpm(opts); res.station = { tx: chT, rx: chR }; }
    if (key) { if (LINKS.size > 8192) LINKS.clear(); LINKS.set(key, { at: now, sim, r: res }); }
    return res;
  }

  /* ---- the HF path's MUF, LUF and best frequency --------------------------------------------------------------- */
  function endsLatLon(a     , opts     )                   { const E = endOf(a, opts.sim || null, opts); return [E.lat          , E.lon          ]; }
  function muf(a     , b     , t        , opts      )      {
    opts = opts || {};
    const [la1, lo1] = endsLatLon(a, opts), [la2, lo2] = endsLatLon(b, opts);
    const G = skyGeom(la1, lo1, la2, lo2, t);
    let best                 = null;
    for (const m of G.modes) if (!best || m.muf > best.muf) best = m;
    if (!best) return { muf: 0, fot: 0, layer: null, hops: 0, modes: [], D: G.D, foF2: G.mid ? G.mid.foF2 : 0, why: G.why.length ? G.why : ['no mode reaches this path'] };
    return { muf: best.muf, fot: 0.85 * best.muf, layer: best.layer, hops: best.n, D: G.D, el: best.el / RAD, foF2: G.mid ? G.mid.foF2 : 0,
      modes: G.modes.map((m) => ({ layer: m.layer, hops: m.n, muf: r1(m.muf), elev: r1(m.el / RAD) })),
      why: [Math.round(G.D) + ' km: the best mode ' + best.n + ' hop' + (best.n > 1 ? 's' : '') + ' off ' + best.layer + ' at ' + Math.round(best.el / RAD) + ' degrees, MUF ' + r1(best.muf) + ' MHz' + (G.mid ? ' (foF2 ' + r1(G.mid.foF2) + ' MHz at mid-path)' : '')] };
  }
  /* The month's prediction for the hour: the median of the MUF at this hour over a month's days either side (EST: what a
     prediction service publishes, the median day; it knows nothing of today's storm or flare). Kept per path and hour. */
  const PRED = new Map                ();
  function predictedMuf(a     , b     , t        , opts     )         {
    const [la1, lo1] = endsLatLon(a, opts), [la2, lo2] = endsLatLon(b, opts), hr = Math.floor(t / 3600);
    const key = la1.toFixed(2) + ':' + lo1.toFixed(2) + ':' + la2.toFixed(2) + ':' + lo2.toFixed(2) + ':' + hr;
    const kept = PRED.get(key); if (kept != null) return kept;
    /* (worked at the ends it is kept by, a hundredth of a degree: whoever asks first, every asker gets the same) */
    const A = { lat: +la1.toFixed(2), lon: +lo1.toFixed(2) }, B = { lat: +la2.toFixed(2), lon: +lo2.toFixed(2) };
    const v           = [];
    for (let k = -3; k <= 3; k++) v.push(muf(A, B, hr * 3600 + 1800 + k * 4 * 86400, {}).muf);
    v.sort((x, y) => x - y);
    if (PRED.size > 512) PRED.clear();
    PRED.set(key, v[3]);
    return v[3];
  }
  /* the link's SNR at f with the ground and the sky (no cache, no operator) */
  function snrAt(a     , b     , t        , S     , f        , opts     )      { return link({ ...a, set: S }, { ...b, set: (b.set || S) }, { ...opts, t, f, cache: false }); }
  /* the most a mode carries over its MUF under modeAt's laws: the gentlest, 130 x^2, reaches its 40 dB at x = (40/130)^0.5 */
  const MUF_EDGE = 1 + Math.sqrt(40 / 130);
  /* The lowest frequency the set is read on, and the highest (the operational MUF: over the basic MUF by what a mode
     carries past it at this set's power), each searched up to where the sky's last mode is gone, so this, the link and
     the map's chart answer alike. {luf, top, muf, fot, at, why}; luf null where nothing is read. */
  function luf(a     , b     , t        , set     , opts      )      {
    opts = opts || {};
    const S = setOf(set || a.set), M = muf(a, b, t, opts), top = Math.min(S.band[1], M.muf > 0 ? M.muf * MUF_EDGE : S.band[1]);
    if (S.tx) return lufKeyed(a, b, t, S, opts, M, top);
    let lo                = null, at      = null;
    for (let f = S.band[0]; f <= top + 1e-9; f += 0.25) {
      const r = snrAt(a, b, t, S, f, { ...opts, sky: true });
      if (r.margin >= 0) { lo = f; at = r; break; }
    }
    if (lo != null && lo > S.band[0]) {
      let x0 = lo - 0.25, x1 = lo;
      for (let i = 0; i < 5; i++) { const m = (x0 + x1) / 2; if (snrAt(a, b, t, S, m, opts).margin >= 0) x1 = m; else x0 = m; }
      lo = x1;
    }
    let hi                = null;
    if (lo != null) {
      for (let f = top; f >= lo - 1e-9; f -= 0.5) if (snrAt(a, b, t, S, f, opts).margin >= 0) { hi = f; break; }
      if (hi != null && hi + 0.5 <= top) {
        let x0 = hi, x1 = hi + 0.5;
        for (let i = 0; i < 4; i++) { const m = (x0 + x1) / 2; if (snrAt(a, b, t, S, m, opts).margin >= 0) x0 = m; else x1 = m; }
        hi = x0;
      }
    }
    return { luf: lo, top: hi, muf: M.muf, fot: M.fot, at, why: lo == null ? 'no frequency up to where the sky\'s last mode is gone carries ' + S.name + '\'s traffic at this hour' : 'the lowest frequency ' + S.name + ' is read on: ' + r1(lo) + ' MHz (the D layer\'s absorption and the noise below it); the highest ' + r1(hi          ) + ' MHz' };
  }
  /* (The G90 7.191) A set that keys only on its own bands (the amateur sets'): the grid's quarter and half megahertz would
     step over a band a few tens of kilohertz wide (60, 30, 17 and 12 m), so it is searched on its bands: each band's edges
     and middle and its plan's frequencies for the mode in it, up to where the sky's last mode is gone; the lowest that
     reads and the highest, each found more closely toward the one beside it in the same band that does not. */
  function lufKeyed(a     , b     , t        , S          , opts     , M     , top        )      {
    const fp = planOf(S, opts.mode || S.mode).map((p) => p.f), fs                                = [];
    (S.tx              ).forEach((q, i) => {
      if (q[0] > top + 1e-9 || q[1] < S.band[0]) return;
      const hiQ = Math.min(q[1], top), xs = [Math.max(q[0], S.band[0]), (q[0] + hiQ) / 2, hiQ].concat(fp.filter((f) => f > q[0] && f < hiQ));
      for (const f of xs) if (!fs.some((c) => Math.abs(c.f - f) < 1e-9)) fs.push({ f, band: i });
    });
    fs.sort((x, y) => x.f - y.f);
    const reads = (f        )      => { const r = snrAt(a, b, t, S, f, opts); return r.margin >= 0 ? r : null; };
    let i = -1, at      = null;
    for (let k = 0; k < fs.length; k++) { const r = reads(fs[k].f); if (r) { i = k; at = r; break; } }
    let lo                = null, hi                = null;
    if (i >= 0) {
      lo = fs[i].f;
      if (i > 0 && fs[i - 1].band === fs[i].band) {
        let x0 = fs[i - 1].f, x1 = lo;
        for (let k = 0; k < 5; k++) { const m = (x0 + x1) / 2; if (reads(m)) x1 = m; else x0 = m; }
        lo = x1;
      }
      let j = fs.length - 1; while (j > i && !reads(fs[j].f)) j--;
      hi = fs[j].f;
      if (j < fs.length - 1 && fs[j + 1].band === fs[j].band) {
        let x0 = hi, x1 = fs[j + 1].f;
        for (let k = 0; k < 4; k++) { const m = (x0 + x1) / 2; if (reads(m)) x0 = m; else x1 = m; }
        hi = x0;
      }
    }
    return { luf: lo, top: hi, muf: M.muf, fot: M.fot, at, why: lo == null ? 'no frequency of its bands up to where the sky\'s last mode is gone carries ' + S.name + '\'s traffic at this hour' : 'the lowest frequency of its own bands ' + S.name + ' is read on: ' + r1(lo) + ' MHz; the highest ' + r1(hi          ) + ' MHz' };
  }
  function best(a     , b     , t        , set     , opts      )      {
    opts = opts || {};
    const S = setOf(set || a.set);
    const fs           = S.plan ? S.plan.map((p) => p.f) : [];
    if (!fs.length) for (let f = S.band[0]; f <= S.band[1]; f += isHF(S.band[0]) ? 0.5 : (S.band[1] - S.band[0]) / 20) fs.push(f);
    let top      = null;
    for (const f of fs) { const r = snrAt(a, b, t, S, f, opts); if (!top || r.snr > top.snr) top = r; }
    return top;
  }
  /* The operator's choice (a mind choosing from what it knows, not a die). op.skill 0 (untrained) to 1 (elite). */
  function choose(op     , tx     , rx     , opts      )      {
    opts = opts || {};
    const sim = opts.sim || null, S = setOf(tx.set || opts.set), t = worldTime(opts, sim), sk = op && op.skill != null ? op.skill : 0.5;
    /* (The G90 7.191: a set with modes chooses from its plan for the mode he is working, and only among the frequencies
       his set keys on: the plans are the band plans', the (tr)uSDX keys on five bands of them and the KX2 not on 160 m) */
    const keyed = (p       )          => !S.tx || S.tx.some((b) => p.f >= b[0] && p.f <= b[1]);
    const all = planOf(S, opts.mode), plan = all.some(keyed) ? all.filter(keyed) : all;
    const dayF = (plan.find((p) => p.use === 'day') || plan[0]).f, nightF = (plan.find((p) => p.use === 'night') || plan[0]).f;
    if (plan.length < 2 || t == null) return { f: dayF, how: 'the set\'s frequency', why: 'one frequency to work' };
    if (sk < 0.3) return { f: dayF, how: 'the frequency he was given', why: 'he stays on the day frequency he was given, whatever the hour' };
    const [la, lo] = endsLatLon(tx, opts);
    if (sk < 0.6) {
      const A = ATL(), el = A ? A.sun(la, lo, t).elev : 30, day = el > -6;
      return { f: day ? dayF : nightF, how: day ? 'the plan\'s day frequency' : 'the plan\'s night frequency', why: 'the sun is ' + (day ? 'up' : 'down') + ' where he is, so the plan\'s ' + (day ? 'day' : 'night') + ' frequency' };
    }
    if (sk < 0.85) {
      /* the hour's prediction: the month's median MUF at this hour (he does not know of today's storm or flare) */
      const pm = predictedMuf(tx, rx, t, opts), fot = pm > 0 ? 0.85 * pm : dayF;
      let f = -1; for (const p of plan) if (p.f <= fot && p.f > f) f = p.f;
      const under = f >= 0;
      if (!under) { f = Infinity; for (const p of plan) if (p.f < f) f = p.f; }
      return { f, how: 'the hour\'s prediction', why: (under ? 'the highest of his frequencies under' : 'his lowest frequency: none is under') + ' the predicted working frequency of ' + r1(fot) + ' MHz' };
    }
    let top      = null;
    for (const p of plan) { const r = snrAt(tx, rx, t, S, p.f, opts); if (!top || r.snr > top.snr) top = r; }
    return { f: top.f, how: 'working each of his frequencies', why: 'he called on each frequency of his plan and kept the one that came back best (' + r1(top.snr) + ' dB)' };
  }

  /* ---- a report's time, its battery, and the operator's mode (The G90 7.191) ------------------------------------------ */
  /* How long a report of n characters takes, by mode and the operator's skill (EST each):
       voice   read to a man who writes it down, some 30 words a minute (3 characters a second) for a trained man, the
               untrained 2, the skilled 3.5, the elite 4; and the calls either side, his own and the other's receipt, some
               3 s each (the untrained fumbles them: 5).
       Morse   at the speed both men work at (opts.wpm, else the sender's best within the receiver's), five characters a
               word (PARIS), with the calls and procedure signs some 20 characters more and the other's receipt 10.
       FT8     13 characters a frame, one in each of his own periods (a station sends in the even quarter-minutes or the
               odd ones and listens in the others, so his frames are 30 s apart; 12.64 s of each keyed), his first period
               half its spacing away on average; JS8 some 20 characters a frame, its frames back to back at its speed's
               period.
     {secs (from his first call to the other's receipt), tx (s keyed), frames, wpm, can (whether he can work it), why}.
     The digital modes are the computer's: the skill that chooses them is chooseMode's. */
  const VOICE_RATE = [2, 3, 3.5, 4], VOICE_CALL = [5, 3, 3, 3];
  function messageTime(mode        , chars        , skill         , opts      )      {
    const M = MODES[mode], sk = skill ?? 0.5, k = tierOf(sk), n = Math.max(0, chars || 0);
    if (!M) return { secs: Infinity, tx: 0, frames: 0, wpm: 0, can: false, why: 'no mode ' + mode };
    if (M.voice) { const tx = n / VOICE_RATE[k] + VOICE_CALL[k]; return { secs: tx + VOICE_CALL[k], tx, frames: 0, wpm: 0, can: true, why: n + ' characters read at ' + VOICE_RATE[k] + ' a second, with the calls' }; }
    if (M.ear) {
      const o = cwOp(sk), rk = opts && opts.rxSkill != null ? cwOp(opts.rxSkill) : o;
      if (!o || !rk) return { secs: Infinity, tx: 0, frames: 0, wpm: 0, can: false, why: (o ? 'the other man' : 'he') + ' reads no Morse' };
      /* (no slower than 12, as cwNeed and cwSpeed have it: under that a man copies no deeper) */
      const wpm = clamp(opts && opts.wpm ? opts.wpm : Math.min(o.wpm, rk.wpm), 12, Math.min(o.wpm, rk.wpm)), cps = wpm * 5 / 60, tx = (n + 20) / cps;
      return { secs: tx + 10 / cps, tx, frames: 0, wpm, can: true, why: n + ' characters at ' + wpm + ' words a minute, with the calls and procedure' };
    }
    if (M.frame) {
      const F = M.frame, frames = Math.max(1, Math.ceil(n / F.chars)), gap = F.secs * (F.every || 1);
      return { secs: gap / 2 + (frames - 1) * gap + F.tx, tx: frames * F.tx, frames, wpm: 0, can: true, why: frames + ' frame' + (frames > 1 ? 's' : '') + ' of ' + F.chars + ' characters, one each ' + gap + ' s' };
    }
    return { secs: Infinity, tx: 0, frames: 0, wpm: 0, can: false, why: M.name + ' carries no reports' };
  }
  /* The battery. A set draws its receiving current while it listens; keyed, its power stage's draw over that follows its
     output's amplitude (a linear stage's DC current goes as its envelope: at a quarter of its peak power, AM's carrier,
     half its peak draw over receiving) and the mode's duty (MODES). So a report costs its listening time at the
     receiving draw and its keyed time at the keyed draw: amp-hours, and the share of the set's battery it takes, which is
     what a battery reckoned as a share of a charge (the net's) loses. */
  function draw(set     , mode         , keyed          )         {
    const S = setOf(set), P = S.power; if (!P) return 0;
    if (!keyed) return P.rx;
    const m = mode || S.mode, M = MODES[m] || MODES.ssb, W = S.Wm && S.Wm[m] != null ? S.Wm[m] : S.W;
    return P.rx + (P.tx - P.rx) * Math.sqrt(Math.max(0, W / S.W)) * M.duty;
  }
  function messageCost(set     , mode        , chars        , skill         , opts      )      {
    const S = setOf(set), T = messageTime(mode, chars, skill, opts), P = S.power;
    if (!P || !T.can) return { ...T, A: 0, Ah: T.can ? 0 : Infinity, share: null };
    const A = draw(S, mode, true), Ah = (P.rx * (T.secs - T.tx) + A * T.tx) / 3600;
    return { ...T, A, Ah, share: P.bat ? Ah / P.bat.Ah : null };
  }
  /* the share of the set's battery dt seconds of working take, keyed txShare of the time in a mode */
  function drain(set     , dt        , txShare         , mode         )         {
    const S = setOf(set), P = S.power; if (!P || !P.bat) return 0;
    const k = clamp(txShare || 0, 0, 1), A = P.rx * (1 - k) + draw(S, mode, true) * k;
    return A * dt / 3600 / P.bat.Ah;
  }
  /* The operator's mode, where his set has modes (a mind choosing from what it hears, not a die): the untrained and the
     trained keep the net's mode (voice, unless the net says otherwise) whatever; the skilled man, when voice will not read
     (under "readable with difficulty", what the net counts), goes to Morse if the other set works it and the man there
     copies it, at the speed both work at; the elite man the same, and when Morse fails too and both ends have a computer
     (op.computer; opts.rxComputer, else his), goes to the digital mode that gets the report (opts.chars, 60) through
     soonest, or where none reads, the deepest. Each on his frequency for the mode, chosen from that mode's plan by his
     skill (choose). opts.rxSkill: the receiving man's (else his). {mode, f, wpm, link, how, why} */
  function chooseMode(op     , tx     , rx     , opts      )      {
    opts = opts || {};
    const sk = op && op.skill != null ? op.skill : 0.5, rsk = opts.rxSkill ?? sk, k = tierOf(sk);
    const S = setOf(tx.set || opts.set), R = setOf(rx.set || tx.set || opts.set);
    const works = (m        )          => (S.modes ? S.modes.includes(m) : S.mode === m) && (R.modes ? R.modes.includes(m) : R.mode === m);
    const net = opts.mode || S.mode, chars = opts.chars ?? 60;
    const at = (m        , wpm         )      => {
      const c = choose(op, tx, rx, { ...opts, mode: m });
      return { mode: m, f: c.f, how: c.how, wpm: wpm || 0, link: link(tx, rx, { ...opts, mode: m, f: c.f, rxSkill: rsk, wpm, cache: false }) };
    };
    const reads = (x     )          => !!x && x.link.readable >= 3;
    const out = (x     , why        )      => ({ ...x, why });
    const base = at(net);
    if (k < 2) return out(base, k < 1 ? 'he knows the net\'s mode and no other' : 'he keeps the net\'s mode, as he was trained');
    if (reads(base)) return out(base, MODES[net] ? MODES[net].name + ' reads: he keeps it' : 'it reads');
    let cw      = null;
    if (net !== 'cw' && works('cw') && cwOp(sk) && cwOp(rsk)) {
      /* (the signal-to-noise in the Morse band does not hang on the speed: one working gives it, and the speed both work at) */
      const probe = at('cw', 12), wpm = cwSpeed(sk, rsk, probe.link.snr, probe.link.bw);
      cw = wpm === 12 ? probe : at('cw', wpm);
      if (reads(cw)) return out(cw, 'voice will not read: he goes to Morse at ' + wpm + ' words a minute');
    }
    if (k >= 3 && op.computer && (opts.rxComputer ?? op.computer)) {
      let pick      = null, deep      = null;
      for (const m of DIGI) {
        if (!works(m)) continue;
        const x = at(m); x.time = messageTime(m, chars, sk).secs;
        if (reads(x) && (!pick || x.time < pick.time)) pick = x;
        if (!deep || MODES[m].req < MODES[deep.mode].req) deep = x;
      }
      if (pick) return out(pick, 'voice' + (cw ? ' and Morse' : '') + ' will not read: his computer gets the report through on ' + MODES[pick.mode].name + ' in ' + Math.round(pick.time) + ' s');
      if (deep) return out(deep, 'nothing reads: he tries the deepest he has, ' + MODES[deep.mode].name);
    }
    if (cw && cw.link.margin > base.link.margin) return out(cw, 'nothing reads; Morse comes nearest');
    return out(base, 'nothing he can work reads better than the net\'s mode');
  }
  /* The 24 hours of a day for a path: MUF, LUF and the set's best margin each hour (the classic HF prediction chart). */
  function hours(a     , b     , day        , set     , opts      )        {
    const out        = [], S = setOf(set || a.set), t0 = Math.floor(day / 86400) * 86400;
    for (let hr = 0; hr < 24; hr++) {
      const t = t0 + hr * 3600 + 1800, M = muf(a, b, t, opts), L = luf(a, b, t, S, opts);
      /* (works: some frequency is read, as link reads it, whether under the basic MUF or over it at the hour's edge) */
      out.push({ hour: hr, muf: r1(M.muf), fot: r1(M.fot), luf: L.luf != null ? r1(L.luf) : null, top: L.top != null ? r1(L.top) : null, works: L.luf != null });
    }
    return out;
  }

  /* ---- jamming ------------------------------------------------------------------------------------------------- */
  /* The jammer's power at the victim's receiver, through the same world as the wanted signal (its own path, antennas and
     losses), the share of it in the victim's channel (a barrage spreads its power over its band), the share of the
     victim's hops it covers (a hopping set is jammed only on the hops that land in the jammed band), against the wanted
     signal and the noise. Jammed when the signal to noise-and-jamming falls under what the traffic needs and the jammer
     covers a third or more of its hops (EST: forward error correction carries a stream through less). */
  function jamToSignal(jam     , rx     , tx     , opts      )      {
    opts = opts || {};
    const sim = opts.sim || null, J = setOf(jam.set), V = setOf(rx.set || tx.set);
    const f = opts.f ?? V.f0;
    /* (opts.want: the wanted link already worked, by a caller weighing several jammers against one signal) */
    const want = opts.want || link(tx, rx, { ...opts, f });
    const band = (J.jam || []).find((b) => f >= b[0] && f <= b[1]);
    if (!band) return { js: -Infinity, sinr: want.snr, frac: 0, jammed: false, signal: want.signal, why: J.name + ' does not cover ' + r1(f) + ' MHz' };
    const Jw = { ...J, W: band[2] };
    const jl = link({ ...jam, set: Jw }, { ...rx, set: V }, { ...opts, f, cache: false, sky: opts.sky });
    const Bj = (band[1] - band[0]) * 1e6, Jch = jl.signal + 10 * lg(Math.min(1, V.bw / Bj));
    const hopBand = V.hop > 0 ? V.hop : V.spread > 0 ? V.spread : 0;
    const frac = hopBand > 0 ? clamp((Math.min(band[1], V.band[1]) - Math.max(band[0], V.band[0])) / hopBand, 0, 1) : 1;
    const sinr = want.signal - psum(want.noise, Jch), margin = sinr - V.req;
    const jammed = margin < 0 && frac >= 0.33;
    return { js: Jch - want.signal, sinr, margin, frac, jammed, signal: want.signal, jamming: Jch, noise: want.noise,
      why: J.name + ' puts ' + r1(Jch) + ' dBm into ' + V.name + '\'s channel against its ' + r1(want.signal) + ' dBm wanted (J/S ' + r1(Jch - want.signal) + ' dB) over ' + Math.round(frac * 100) + '% of its hops: ' + (jammed ? 'jammed' : 'it holds') };
  }

  /* ---- the switch and the face ---------------------------------------------------------------------------------- */
  function noise(rx     , f        , t        , set     , opts      )      {
    opts = opts || {};
    const E = endOf({ ...rx, set: set || rx.set }, opts.sim || null, opts);
    const io = E.lat != null && isHF(f) ? ionoAt(E.lat, E.lon          , t) : null;
    /* (The G90 7.191) a set worked as an impedance hears the world's noise through its station's chain, as link() does
       (its transformer, feeder and tuner take the noise down with the signal); opts.bw: a mode's band, where it is not the
       set's own */
    const ch = E.set.match ? station(E.set, E.ant, f) : null;
    return noiseAt(E, f, t, E.set, E.noise, io, opts.bw, ch ? ch.rxEta : 1);
  }
  /* ---- from space (The constellation 7.160) ------------------------------------------------------------------------ */
  /* A satellite's signal is a link like any other: its transmitter's power out of its antenna toward the receiver, along
     the one line the sky gives it, into the receiver's antenna against the noise there.
       FREE SPACE   Friis over the slant range (20,200 to 25,800 km for GPS: 182 to 185 dB at L1).
       THE AIR      oxygen's and water vapour's absorption: ITU-R P.676's at 1.5 GHz, some 0.038 dB at the zenith (as
                    recalled), times the air mass (Kasten and Young 1989's, so the low lines pay their long way through).
       THE GROUND   the battle's own heights, walls and leaves along the line out to where it clears them (battlePath, as
                    every link reads them): a hill takes a low satellite by diffraction over its edge (the Bullington
                    construction), a wall by its material, a tree's crown by its leaves (P.833 at 1.5 GHz: some 0.4 dB a
                    metre of leaves, to some 46 dB at most).
       ITS ECHO     the ground under the antenna reflects the wave (the Fresnel coefficients the plane earth uses; for a
                    circular wave its same-hand part (R_v + R_h) / 2, the other hand (R_v - R_h) / 2, which a right-hand
                    antenna takes only through its cross-polar leak); the antenna takes the echo at its gain below its
                    horizon, and the two add with the phase of the extra path, 2 h sin(el). So the signal swells and fades a
                    decibel or two as a satellite climbs, the pattern GNSS reflectometry reads soil moisture and snow from.
                    An aircraft's echo comes from far below, long after its signal: left out (EST).
       ANTENNAS     the satellite's shaped beam (its own pattern by off-nadir angle, given with the satellite) and the
                    receiver's patch: +3 dBic on its boresight falling to -8 dBic at its horizon and a back lobe below it to
                    -25 (EST, after aviation patches' published patterns), its cross-polar leak 15 dB down on its boresight,
                    3 at its horizon; a linear antenna loses 3 dB.
       NOISE        what the antenna sees, as a temperature: the cold sky (P.372's galactic and man-made noise at 1.5 GHz,
                    a few kelvin each; the air's own warmth, its absorption times 280 K; the cosmic 2.7 K) through the upper
                    seven-eighths of its pattern, the warm ground (290 K) through the lower eighth (EST), and its amplifier's
                    noise figure. C/N0 = S - 10 log10(k T_sys), in dB-Hz, is what a receiver reads.
     spaceLink(sat, rx, opts): sat {re, ve (Earth-fixed, m and m/s), W (its transmitter, W), gain(offNadirDeg) (dBi), f (MHz),
     id}; rx as link's ends (a battle's man or point, or a place); opts {sim, t, f, bore (the antenna's axis, Earth-fixed)}.
     Returns {f, el, az (rad), range, rate, visible, cn0 (dB-Hz), signal (dBm), n0 (dBm/Hz), snr, margin, readable, quality,
     paths: [{kind 'space', loss, Lfs, gas, terrain, walls, wallDb, leaves, leafDb, echo, satGain, rxGain}], why}. */
  const GAS_ZENITH = 0.038;
  const airMass = (el        )         => { const h = Math.max(el / RAD, 0); return 1 / (DM.sin(Math.max(el, 0)) + 0.50572 * DM.pow(h + 6.07995, -1.6364)); };
  /* the patch's same-hand gain (dBic) and its cross-polar leak (dB under it) by the angle off its boresight (degrees) */
  function gnssGain(th        )         { if (th <= 90) { const x = th / 90; return 3 - 11 * x * x * x; } return Math.max(-25, -8 - 0.35 * (th - 90)); }
  const gnssXpd = (th        )         => 15 - 12 * Math.min(1, th / 100);
  function spaceLink(sat     , rx     , opts      )      {
    opts = opts || {};
    const O = root.CinderOrbits, sim = opts.sim || null;
    const B = endOf(rx, sim, opts), R = B.set, t = worldTime(opts, sim), f = opts.f ?? sat.f ?? R.f0, lam = lamOf(f);
    const why           = [];
    if (!O || B.lat == null) return { f, visible: false, cn0: -Infinity, why: ['no place on the planet to look up from'] };
    /* the receiver on the ellipsoid: its place's ground (the sky's) and its antenna's height over it (EST: the battle's own
       relief and the geoid's undulation, some tens of metres, are not added to its height) */
    const K = SKY(), gEl = K ? K.site(B.lat, B.lon          ).elev : 0, hAnt = B.h + (B.battle ? B.z0 : 0);
    const site = rx.site || O.site(B.lat, B.lon, gEl + hAnt);
    const lk = O.look(site, sat.re, sat.ve), el = lk.el, az = lk.az, rg = lk.range;
    /* the Earth in the way: the line passes nearer the centre than the surface */
    const rr = Math.sqrt(site.x * site.x + site.y * site.y + site.z * site.z), tc = -(site.x * lk.los[0] + site.y * lk.los[1] + site.z * lk.los[2]);
    if (tc > 0) {
      const px = site.x + tc * lk.los[0], py = site.y + tc * lk.los[1], pz = site.z + tc * lk.los[2];
      if (Math.sqrt(px * px + py * py + pz * pz) < rr - (gEl + hAnt) + 0) return { f, el, az, range: rg, rate: lk.rate, visible: false, cn0: -Infinity, why: ['below the horizon: the Earth is in the way'] };
    }
    /* the antennas: the satellite's beam toward the receiver, the receiver's toward the satellite */
    /* (off nadir: between the satellite's look down, -r, and its look at the receiver, -los) */
    const sr = Math.sqrt(sat.re[0] * sat.re[0] + sat.re[1] * sat.re[1] + sat.re[2] * sat.re[2]);
    const offNadir = DM.acos(clamp((sat.re[0] * lk.los[0] + sat.re[1] * lk.los[1] + sat.re[2] * lk.los[2]) / sr, -1, 1)) / RAD;
    const gS = sat.gain ? sat.gain(offNadir) : 13;
    const bore = opts.bore || site.u, cb = clamp(bore[0] * lk.los[0] + bore[1] * lk.los[1] + bore[2] * lk.los[2], -1, 1), th = DM.acos(cb) / RAD;
    const patch = R.ant.kind === 'gnssPatch', gR = patch ? gnssGain(th) : gainAt(R.ant, f, el, B.ground, false, B.aloft);
    const xpol = polOf(R.ant) === 'C' ? 0 : 3;
    const Lfs = fspl(f, rg / 1000), gas = GAS_ZENITH * airMass(el);
    /* the battle's ground along the line, out to where it has cleared its hills and roofs */
    let terrain = 0, wallDb = 0, walls        = [], leaves = 0, leafDb = 0;
    if (B.battle && sim && el > 0) {
      const P = placeOf(sim), kf = P ? kFactor(P.lat, P.lon, t) : STD_K, ae = kf.k * RE * 1000, tanE = DM.tan(el);
      const W2 = sim.map ? sim.map.w : 1e9, H2 = sim.map ? sim.map.h : 1e9, sa = DM.sin(az), ca = DM.cos(az);
      /* (how far the line must run to clear the ground: 210 m of rise, EST, or the map's edge) */
      let D = clamp(210 / Math.max(tanE, 0.02), 100, 4000);
      const toEdge = (v        , dv        , lo        , hi        )         => dv > 1e-9 ? (hi - v) / dv : dv < -1e-9 ? (lo - v) / dv : Infinity;
      D = Math.max(20, Math.min(D, toEdge(B.x, sa, 0, W2), toEdge(B.y, -ca, 0, H2)));
      const xB = B.x + D * sa, yB = B.y - D * ca, gzB = sim.heightAt ? sim.heightAt(xB, yB) : 0;
      const zRay = B.gz + B.h + D * tanE - D * D / (2 * ae), hB = Math.max(0.5, zRay - gzB);
      const bp = battlePath(sim, { x: B.x, y: B.y, h: B.h, z0: B.z0 }, { x: xB, y: yB, h: hB, z0: 0 }, f);
      /* The line's own clearance over each point it crosses: a source as far as a satellite makes the knife edge's
         parameter nu = h sqrt(2 / (lambda d)), h how far the point stands above the line d out (the Earth falling away
         under it by d^2 / 2 k a); the worst edge is the line's loss, J(nu) (P.526's knife edge, as every link's) */
      const zA = B.gz + B.h, edge = (P     )                             => {
        let nu = -9, at = 0;
        for (let i = 1; i < P.n; i++) {
          const d = P.d[i] * 1000; if (d < 1) continue;
          const v = (P.h[i] - (zA + d * tanE - d * d / (2 * ae))) * Math.sqrt(2 / (lam * d));
          if (v > nu) { nu = v; at = d; }
        }
        return { nu, at };
      };
      const eg = edge(bp.profile), Lg = eg.nu > -0.78 ? Jnu(eg.nu) : 0;
      /* what it passes through, against the way over their tops (two routes: their powers add) */
      leaves = bp.leaves; leafDb = leafLoss(leaves, f);
      let Lb = Lg + bp.wallDb;
      if (bp.over && bp.walls.length) { const eo = edge(bp.over), Lo = eo.nu > -0.78 ? Jnu(eo.nu) : 0; Lb = -toDb(fromDb(-(Lg + bp.wallDb)) + fromDb(-Lo)); }
      terrain = Lg; wallDb = Math.max(0, Lb - Lg); walls = bp.walls;
      if (terrain > 1) why.push('behind the ground: ' + r1(terrain) + ' dB over an edge ' + Math.round(eg.at) + ' m out');
      if (walls.length) why.push('past ' + walls.length + ' wall' + (walls.length > 1 ? 's' : '') + ' (' + walls.map((w     ) => w.material + ' ' + Math.round(w.t * 100) + ' cm ' + w.db + ' dB').join(', ') + '), through them and over their tops ' + r1(wallDb) + ' dB');
      if (leafDb > 0.05) why.push(Math.round(leaves) + ' m of leaves ' + r1(leafDb) + ' dB');
    }
    /* the echo off the ground under the antenna */
    let echo = 0;
    if (!B.aloft && el > 0 && hAnt < 30 && patch) {
      const Rv = refl(el, B.ground, f, true), Rh = refl(el, B.ground, f, false);
      const co     = [(Rv[0] + Rh[0]) / 2, (Rv[1] + Rh[1]) / 2], cr     = [(Rv[0] - Rh[0]) / 2, (Rv[1] - Rh[1]) / 2];
      const thR = th + 2 * el / RAD, gco = fromDb((gnssGain(thR) - gR) / 2), gcr = fromDb((gnssGain(thR) - gnssXpd(thR) - gR) / 2);
      const rough = DM.exp(-2 * (2 * PI * (B.ground.rough || 0) * DM.sin(el) / lam) ** 2);
      const ph = cexpj(-4 * PI * hAnt * DM.sin(el) / lam);
      const e1 = cmul([co[0] * gco * rough + cr[0] * gcr * rough, co[1] * gco * rough + cr[1] * gcr * rough], ph);
      echo = 20 * lg(Math.max(cabs([1 + e1[0], e1[1]]), 0.05));
    }
    const sig = dBm(sat.W || 0) + gS + gR - Lfs - gas - terrain - wallDb - leafDb - xpol + echo - R.feeder;
    /* the noise: the antenna's temperature and its amplifier's */
    const lf = lg(f), mm = MANMADE[B.noise] || MANMADE.rural;
    const tSky = 290 * (fromDb(52 - 23 * lf) + fromDb(mm[0] - mm[1] * lf)) + 280 * (1 - fromDb(-GAS_ZENITH)) + 2.7;
    /* (Stars 7.326) the Sun in the antenna's pattern (ionosphere.ts sunRadio): a kelvin when quiet; in the rare great
       burst at decimetres tens of thousands, which is every satellite's signal 15 dB and more down in the noise at
       once, across the sunlit side (6 December 2006) */
    let tSun = 0;
    const IS = IONO();
    if (IS && IS.sunRadio && t != null && model.skyNoise !== false) {
      const elS = 90 - sunChi(B.lat, B.lon          , t);
      if (elS > 0) {
        const sr = IS.sunRadio(f, t), gSun = patch ? gnssGain(90 - elS) : gainAt(R.ant, f, elS * RAD, B.ground, false, B.aloft);
        tSun = sr.sfu * 1e-22 * fromDb(gSun) * lam * lam / (8 * PI * 1.380649e-23);
        if (tSun > 30) why.push('the Sun\'s radio burst (a flare of ' + sr.cls + ': ' + Math.round(sr.sfu) + ' solar flux units): ' + Math.round(tSun) + ' K of noise in the antenna');
      }
    }
    const tAnt = 0.875 * tSky + 0.125 * 290 + tSun, tRx = 290 * (fromDb(R.nf) - 1), tSys = tAnt + tRx;
    const n0 = KT0 + toDb(tSys / 290), cn0 = sig - n0, snr = cn0 - toDb(R.bw), margin = snr - R.req, rd = readOf(margin, R.mode);
    const loss = Lfs + gas + terrain + wallDb + leafDb + xpol - echo;
    why.unshift((sat.id || 'the satellite') + ' at ' + Math.round(el / RAD) + ' degrees, ' + Math.round(az / RAD) + ' true, ' + Math.round(rg / 1000) + ' km: ' + r1(Lfs) + ' dB of spreading, ' + r1(gas) + ' dB of air; its beam ' + r1(gS) + ' dBi at ' + r1(offNadir) + ' degrees off nadir, the antenna ' + r1(gR) + ' dBic');
    if (Math.abs(echo) > 0.2) why.push('the ground\'s echo ' + (echo > 0 ? '+' : '') + r1(echo) + ' dB');
    why.push('C/N0 ' + r1(cn0) + ' dB-Hz against ' + r1(R.req + toDb(R.bw)) + ' to track (T_sys ' + Math.round(tSys) + ' K)');
    return { f, el, az, range: rg, rate: lk.rate, visible: true, cn0, signal: sig, n0, snr, margin, readable: rd.readable, quality: rd.quality, offNadir, tSys,
      paths: [{ kind: 'space', loss, Lfs, gas, terrain, walls, wallDb, leaves, leafDb, echo, satGain: gS, rxGain: gR, signal: sig }], why, set: R.key };
  }

  /* ---- the air's delay (The constellation 7.160) ------------------------------------------------------------------ */
  /* What the air adds to a line's length: 1e-6 times its refractivity N along the line (the same N = 77.6 p/T + 3.73e5 e/T^2
     the k-factor reads, p and e in hPa), from the sky's own column over the place (sky.ts humid(): its temperature,
     pressure and water at each height), along the straight line through a round Earth, sin E(h) = sqrt(1 - ((R + h0) cos
     E0 / (R + h))^2), integrated between heights as exponentials (the air thins as one). The dry part (77.6 p/T) and the
     wet are kept apart. Left out (EST): the ray's bending (some 2 cm at 10 degrees, 10 cm at 5) and the air's change
     across the sky (the column over the place stands for every direction; centimetres). Kept per place (a hundredth of a
     degree) and minute. */
  const AIR_H = [0, 25, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000, 14000,
    16000, 18000, 20000, 25000, 30000, 35000, 40000, 50000, 60000];
  const AIRC = new Map             ();
  function airColumn(lat        , lon        , t        )      {
    const la = Math.round(lat * 100) / 100, lo = Math.round(lon * 100) / 100, tm = Math.floor(t / 60) * 60, key = la + ':' + lo + ':' + tm;
    let c = AIRC.get(key);
    if (c) return c;
    const K = SKY(), g0 = K ? K.site(la, lo).elev : 0, n = AIR_H.length;
    const h = new Float64Array(n), nd = new Float64Array(n), nw = new Float64Array(n), H = { T: 0, p: 0, e: 0, td: 0, rh: 0, q: 0 };
    for (let i = 0; i < n; i++) {
      h[i] = g0 + AIR_H[i];
      let T = 288.15 - 0.0065 * Math.min(h[i], 11000), p = 101325 * DM.exp(-h[i] / 8434), e = 0;
      if (K && K.humid) { K.humid(la, lo, h[i], tm, H); T = H.T; p = H.p; e = H.e; }
      nd[i] = 77.6 * (p / 100) / T; nw[i] = 3.73e5 * (e / 100) / (T * T);
    }
    c = { h, nd, nw, g0 };
    if (AIRC.size > 512) AIRC.clear();
    AIRC.set(key, c);
    return c;
  }
  function airDelay(lat        , lon        , hAsl        , el        , t        )      {
    const C = airColumn(lat, lon, t), n = C.h.length, Rm = RE * 1000;
    const R0 = Rm + hAsl, rho = R0 * DM.cos(Math.max(el, 0.001));
    const sOf = (h        )         => Math.sqrt(Math.max(0, (Rm + h) * (Rm + h) - rho * rho)) - R0 * DM.sin(Math.max(el, 0.001));
    /* (the line's refractivity between two heights as an exponential, from the lower node's N to the upper's) */
    const seg = (s1        , s2        , n1        , n2        )         => n1 > 0 && n2 > 0 && Math.abs(n1 - n2) > 1e-9 * n1 ? (s2 - s1) * (n1 - n2) / DM.ln(n1 / n2) : (s2 - s1) * 0.5 * (n1 + n2);
    let dry = 0, wet = 0, zd = 0, zw = 0;
    for (let i = 0; i + 1 < n; i++) {
      let h1 = C.h[i], h2 = C.h[i + 1];
      if (h2 <= hAsl) continue;
      let d1 = C.nd[i], w1 = C.nw[i];
      if (h1 < hAsl) { const k = (hAsl - h1) / (h2 - h1); d1 = d1 * DM.pow(C.nd[i + 1] / d1, k); w1 = w1 > 0 && C.nw[i + 1] > 0 ? w1 * DM.pow(C.nw[i + 1] / w1, k) : w1 + (C.nw[i + 1] - w1) * k; h1 = hAsl; }
      const s1 = sOf(h1), s2 = sOf(h2);
      dry += seg(s1, s2, d1, C.nd[i + 1]); wet += seg(s1, s2, w1, C.nw[i + 1]);
      zd += seg(h1, h2, d1, C.nd[i + 1]); zw += seg(h1, h2, w1, C.nw[i + 1]);
    }
    /* (above the column's top the dry air thins on with its own scale height; the wet is gone) */
    const nTop = C.nd[n - 1], top = C.h[n - 1], Hs = 7000;
    if (top > hAsl) { const sTop = sOf(top), r = (Rm + top) / Math.sqrt(Math.max(1e-12, (Rm + top) * (Rm + top) - rho * rho)); dry += nTop * Hs * r; zd += nTop * Hs; }
    return { total: (dry + wet) * 1e-6, dry: dry * 1e-6, wet: wet * 1e-6, zenith: { dry: zd * 1e-6, wet: zw * 1e-6 } };
  }

  if (SIM) {
    SIM.radioModel = model;
    const L = SIM.livingSwitches || (SIM.livingSwitches = []); if (!L.includes('radioModel')) L.push('radioModel');
  }
  const api = { sets: SETS, set: setOf, GROUND, link, muf, luf, best, choose, hours, jamToSignal, kFactor, noise, spaceLink, airDelay, airColumn, gnssGain,
    battlePath: (sim     , a     , b     , f         ) => battlePath(sim, a, b, f), model,
    /* the pieces, for the tests and the map */
    fspl, ldsph, sphFirst, planeEarth, smoothLoss, deltaBull, bull, slabLoss, leafLoss, refl, gainAt, effOf, skyGeom, modeAt, ionoAt, predictedMuf, atmos, readOf, gcDist, gcAt, millington,
    faddeeva, norton, lightning, elevPat, MUF_EDGE,
    /* (The G90 7.191) the modes, the impedances, the station and its tuner, a report's time and battery, the operator's mode */
    modes: MODES, mode: (k        )              => MODES[k] || null, cwNeed, cwSpeed, ERB, antZ, siCi, rmDip, monoZ,
    station: (set     , ant     , f        ) => station(set, ant, f),
    /* (a set with no tuner of its own, the IC-705's or the Kestrel's: null) */
    tune: (atu     , z          , f        ) => { const A             = typeof atu === 'string' ? ((setOf(atu).match && (setOf(atu).match         ).atu) || null) : atu; return A ? tune(A, [z[0], z[1]], f) : null; },
    messageTime, messageCost, draw, drain, chooseMode, planOf: (set     , mode         ) => planOf(setOf(set), mode),
    clear: () => { LINKS.clear(); SKYG.clear(); KF.clear(); WPROF.clear(); SITEG.clear(); PRED.clear(); LIGHT.clear(); ZC = new WeakMap(); STN = new WeakMap(); } };
  (api       ).localNoise = LOCAL_NOISE;   // (The hall 7.192) where a local source registers (stroke.ts)
  root.CinderRadio = api;
  if (SIM) SIM.radio = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
