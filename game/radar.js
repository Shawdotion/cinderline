/* GENERATED from src/radar.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* radar.ts (The umbrella U1): the radar, a thing of the battle that sees the battle's aircraft.

   Until now no radar in the battle saw anything. The airbase tower's screens (src/tower-cab.ts) drew the aircraft where
   they truly were, with a four-second "sweep" that was a display's convention. Here a radar is a set with an aerial on a
   mount, placed in the world's own metres (it may stand off the map: a radar sees tens of kilometres, far past any map),
   and what it sees is worked from what it is and what is in front of it:

     THE SET        its band (wavelength), peak power, aerial gain and beam (azimuth, and in elevation a fan or a pencil),
                    pulse and repetition frequency, how it scans (turning, a sector to and fro, or a beam held on one
                    thing), its receiver's noise and bandwidth, its losses, its moving-target processing (the improvement
                    it gives against the ground and the width of its notch in radial speed), its aerial's height. KINDS
                    below, from public families of sets, every figure EST unless a source is named.
     THE ECHO       the radar equation: the signal to noise of one pulse
                        SNR1 = P G^2 lambda^2 sigma F^4 / ((4 pi)^3 R^4 k T0 B Fn L)
                    integrated over the pulses that hit it as the beam passes (coherently within one of the Doppler
                    filters' intervals, and the intervals the beam's dwell holds added after the detector, which gains
                    less: Albersheim's equation), and the echo fluctuating from scan to scan as an aircraft's does (Swerling 1: its power
                    exponential about its mean), drawn from the stream of that target as that set sees it. Its size
                    (sigma) is the target's own by aspect: each type's table kept beside its parts (airframe.ts for jets,
                    rotors.ts for helicopters, here for drones and transports).
     WHAT IS IN THE WAY
                    the earth's curve (a 4/3 earth, so the radar horizon of a 17 m aerial over a jet at 30 m is 40 km),
                    the battle's ground sampled along the line by its own heightAt (off the map, its datum), and its
                    buildings, trees and vehicles by the battle's one line between two points in the air (rotorLine).
     THE GROUND'S OWN ECHO
                    the ground in the same resolution cell (the range cell c tau / 2 by the beam's width at that range)
                    (the ground at the target's slant range, where the set's range cell meets it) returns sigma0 times
                    its area by its kind (woodland, open ground, a made surface, water); the ground also mirrors the echo
                    up to a low target, so its echo comes and goes in lobes (F^4) over smooth ground and not over
                    woodland, the mirror found on the 4/3 earth (so that near the horizon the two ways cancel). The
                    moving-target processing keeps what moves: through its Doppler filters the ground's echo comes down
                    by its improvement factor; what is inside the notch (a jet crossing square to the beam, a hovering
                    helicopter, a parked jet) is looked at only in its zero-velocity channel, against a map of what that
                    cell has returned scan by scan, so it is seen only where it stands out of its own cell's ground and
                    only while it is new there.
     CHAFF          a cloud of dipoles that blooms over a second or so, falls slowly and drifts with the battle's wind
                    (sim.windAt): an echo of its own, and in the cell of anything near it; its radial speed is the
                    wind's, so the processing sees partly through it. Only a test bed makes it in U1.
     THE PICTURE    each look that finds something makes a plot (range, bearing, and height for a set that measures
                    it) with errors by the set's resolution and the echo's strength, from the set's own stream; false
                    alarms at the set's rate; an airfield set's interrogator (secondary radar) reads a transponder's
                    code and pressure height (to its own range, past the primary's). A track-while-scan forms tracks
                    from plots (an alpha-beta filter on place and on height), holds, coasts and drops them. That is what
                    anyone reading the radar reads: the tower's screens now.
     THE RECORD     the battle's: sim.radar.stats (sim.radarStats()), and each set's log: looks, detections, and the
                    looks lost by cause (range, horizon, masking, lobe, clutter, notch, chaff, fade). S.radarModel.runs
                    counts the system's runs in this process, every battle together.

   (On the scope, S2: the radar through the battle's own air and weather.)
     THE AIR'S BENDING   A ray bends as the air's radio refractivity N = 77.6 / T (p + 4810 e / T) changes with height
                    (Bean and Dutton 1966; T in K, p and e in hPa). Where the battle is placed (air.ts skyOf: its place
                    and world time) N is worked from the sky's own air (sky.ts humidOf) at heights over each set, every
                    world hour, the hours either side mixed; its fall over the first kilometre gives the set's effective
                    earth k = 157 / (157 + dN/dh) (dN/dh in N a km), which takes the place of 4/3 in every line, horizon,
                    mirror and cell. Where the modified refractivity M = N + 0.157 h (h in m) falls with height the air
                    traps a ray (a duct: dN/dh under -157 N a km). Over the sea the air at the water is saturated at the
                    sea's own temperature and its vapour falls off on the log law to 10 m (the evaporation duct, neutral
                    air: Jeske 1973, Paulus 1985's z0). A duct holds a wave shorter than lambda_max = 2.5 d sqrt(dM 10^-6)
                    (d its depth, dM its M deficit): an aerial inside one sees what is inside it past its horizon, and a
                    ray leaving at under the critical angle sqrt(2 dM 10^-6) stays in, so there is a radio hole above it
                    (and, the same way back, below it for an aerial above). Its trapped power spreads over the duct's
                    depth, not the beam's height, so falls as 1 / R past about d / (2 theta_c): stronger than free space
                    there by 2 theta_c R / d. A battle with no atlas place keeps the
                    standard atmosphere's 4/3 and no duct: the same numbers as before.
     THE WEATHER    Rain in the battle's air (clouds.ts field: each deck's rain where its pattern is cloud, each raining
                    cumulus cell under its radius; an unplaced battle's RAIN, STORM or SNOWFALL a deck of its own) is
                    an echo filling the set's beam: Z = 200 R^1.6 (Marshall and Palmer 1948) below the freezing level and
                    snow's 0.189 x 2000 R^2 above (Gunn and Marshall 1958, by |K_ice|^2 / |K_w|^2), eta = pi^5 |K|^2 Z /
                    lambda^4 over the resolution cell's volume, through the aerial's beam in elevation. It moves with the
                    battle's wind at each height and falls, so its Doppler spectrum has a mean and a spread, and the
                    moving-target filters pass what of it lies in a target's filter. The path through rain costs
                    gamma = k R^alpha dB a km each way (ITU-R P.838-3): nothing much at S band, real at X band. Cloud with
                    no rain is some 45 dB under a millimetre an hour of rain at S band and is not seen. The surveillance
                    set's weather channel reports the six levels of the National Weather Service's VIP scale for the
                    tower's screens.
     BIRDS AND THE GROUND'S MOVERS
                    The battle's flocks in the air (birds.js) are echoes: each bird a few thousandths to a few hundredths
                    of a square metre by its mass, a flock their sum; at 10 to 16 m/s they pass the moving-target filter,
                    so they make plots ("angels") and sometimes tracks. Its vehicles are echoes on the ground.
     NEAR THE FIELD Sensitivity time control: inside the range at which the smallest echo the set is set to report
                    (a pigeon's) is seen, the receiver's gain is held down as (R / R_stc)^4, so the set is equally deaf
                    to everything smaller at every range inside it. And the surveillance set receives on its high beam
                    close in (the ASR-9's two-beam aerial), raised by some degrees, which hears the ground at the horizon
                    some 12 dB less than the low beam does.

   One world: nothing here moves anything of the battle. A radar is a reader: it draws none of the battle's dice (every
   variation is a stream of its own, flight.ts seedOf/rand) and changes no aircraft, ground or man, so a battle with no
   radar in it is the same to the bit, and a battle with one is the same battle with a radar watching it.
   S.radarModel.on is the switch; with no set, the engine's system does nothing. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const FL = root.CinderFlight, DM = root.CinderDMath;
  if (!FL || !DM) return;

  const RM = Sim.radarModel || (Sim.radarModel = {});
  if (RM.on === undefined) RM.on = true;

  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  /* the speed of light (m/s), Boltzmann's constant (J/K), the standard noise temperature (K), and the earth's radius
     made 4/3 as large so that the air's usual bending of a ray is a straight line over it (the standard atmosphere's
     refraction: the 4/3 earth) */
  const C = 299792458, KB = 1.380649e-23, T0 = 290, KE = 4 / 3 * 6371000;
  const FT = 3.28084;
  const dB = (x        ) => DM.pow(10, x / 10);
  const toDB = (x        ) => 10 * DM.log10(Math.max(1e-30, x));
  const wrapA = (a        ) => ((a % TAU) + TAU) % TAU;
  /* (On station) the arc sine from the maths kit's arc tangent (the kit has none of its own) */
  const asin = (x        ) => DM.atan2(x, Math.sqrt(Math.max(0, 1 - x * x)));
  /* a bearing (clockwise from north; the battle's x is east and y south) and its direction */
  const bearing = (dx        , dy        ) => wrapA(DM.atan2(dx, -dy));

  /* ---- the sets ---------------------------------------------------------------------------------------------------- */

  /* Each kind: f (Hz), P peak power (W), G the aerial's gain on its beam (dBi), az its beam's width in azimuth (deg);
     elev, its beam in elevation: a 'fan' (full gain from lo to hi degrees, falling as cosec^2 from hi to top, and below lo
     a lower edge that has fallen to half its gain `edge`/2 degrees down) or a 'pencil' (el degrees wide, pointed); tau
     the pulse (s) and B = 1/tau its receiver's bandwidth; prf (Hz); scan: 'turn' (period s a turn), 'sector' (half
     degrees either side of an axis, to and fro once each way in period s) or 'held' (rate looks a second); hits, the
     pulses on a target as the beam passes (worked out for a turning set, given for the rest); cpi, the pulses its
     Doppler filters take together (one coherent interval; all the hits when not given); nf the
     receiver's noise figure (dB); loss everything else (the beam's shape over the hits, the lines, the processing,
     the air; dB); pfa the false alarms a cell; I the improvement factor of its moving-target processing against the
     ground (dB) and vn the half width of its notch (m/s of radial speed); range, what it is made to see to (m); dims 2
     (range and bearing) or 3 (and elevation); rq and aq its measuring's grain (m, deg: the plot extractor's range bins
     and the aerial's angle encoder); h its aerial's height over the ground under it (m); ssr, an interrogator turning
     with it (range m, its grain, how often a transponder's reply is read clean). */
  const KINDS                      = {
    /* the airfield surveillance radar: an ASR-class S-band set, the figures of the ASR-9 as published, rounded (2.7 to
       2.9 GHz, 1.12 MW peak, 1.05 us, about 1,200 pulses a second, 12.5 turns a minute, a 1.4 degree beam, 33.5 dBi,
       a cosec^2 fan to 30 degrees, made to see a 1 m^2 target at 55 to 60 nm; its moving-target detector works on
       coherent intervals of 8 and 10 pulses in turn, 9 on the mean); its noise figure, losses, improvement and notch
       EST; with a monopulse secondary radar on the same mount (the Mode S family's) */
    asr: { label: 'airfield surveillance radar', family: 'ASR-9 class, S band', f: 2.8e9, P: 1.12e6, G: 33.5, az: 1.4,
      elev: { kind: 'fan', lo: 1, hi: 4, top: 30, edge: 2 }, tau: 1.05e-6, prf: 1200, scan: 'turn', period: 4.8, cpi: 9,
      nf: 4, loss: 8, pfa: 1e-6, I: 40, vn: 5, range: 111e3, dims: 2, rq: 116, aq: .088, h: 17, coast: 3,
      ssr: { range: 370e3, rq: 15, aq: .07, clean: .98 },
      /* (S2) its sensitivity time control, set to the echo it is not to report (a pigeon's, 0.01 m^2: EST, the crew's
         setting); its high receiving beam, raised 3 degrees (EST) and used inside 9 km (EST: the ASR-9's switch-over is
         set by sector on site); its weather channel, the six levels in cells of half a nautical mile by 2.8 degrees to
         60 nm, made anew every 30 s (EST: the ASR-9's channel gives NWS levels to 60 nm on a cycle of some seconds to half
         a minute). (Review) The high beam is a second horn on the same reflector, not the low beam's pattern lifted
         whole: at and below the horizon it keeps a gain of its own, some 12 dB under the low beam's there (EST, within
         the 10 to 20 dB a two-beam ASR's feed is reported to give; its exact figure is the feed's and is site-measured),
         which is 0.0315 of the peak one way; lifting the low beam alone had put it at the aerial's -30 dB floor under
         1.3 degrees and made the high beam, not the STC, what removed the ground's movers. */
      stc: { sigma: .01 }, hb: { lift: 3, R: 9000, floor: .0315 }, wx: { dr: 926, nA: 128, R: 111120, every: 30 } },
    /* the precision approach radar: an X-band set of the FPN-63 / GCA-2000 family, scanning a sector 20 degrees wide and
       8 high down the approach, once each way a second; the azimuth and elevation beams are each about a degree in
       their narrow plane (EST, as are its power and losses, set so that a 1 m^2 target is seen to about 20 nm) */
    par: { label: 'precision approach radar', family: 'FPN-63 / GCA-2000 class, X band', f: 9.1e9, P: 6e4, G: 41, az: 1.0,
      el: 1.0, elev: { kind: 'fan', lo: -1, hi: 7, top: 7, edge: 1 }, tau: .25e-6, prf: 2000, scan: 'sector', half: 10,
      period: 2, hits: 20, nf: 5, loss: 10, pfa: 1e-6, I: 30, vn: 3, range: 37e3, dims: 3, rq: 10, aq: .05, h: 4, coast: 4,
      stc: { sigma: .01 } },
    /* (On the scope, review) U1's two air-defence kinds (a vehicle's search set and a fire-control tracker) are left
       out: this is a civil edition of air traffic control, weather and birds, and no battle placed them. A held beam
       and a pencil pattern stay in the code below as a radar's general shapes, used by no kind here. */
    /* (On station, 7.96) THE AIRBORNE SURVEILLANCE RADAR: the game's own set, in a dome turned once in ten seconds over an
       aircraft (aew.ts mounts it), every figure EST and worked from the aerial's size by the textbook's rules, never a
       real set's. Its array 7.0 m wide and 1.2 m high inside the dome: a beam 0.88 lambda / width wide, broadened 15 % by
       the taper that keeps its sidelobes down, 0.8 degrees in azimuth; in elevation its beam is shaped to look down,
       full from 3 degrees over the dome's plane to 6 below and falling as cosec^2 from there to 60 below (so that an
       aircraft flying at one height is seen as well near as far), which takes some 3.5 dB off the 38 dBi such an
       aperture gives a pencil: 34.5. Its far sidelobes 45 dB under the beam's peak each way (EST: the low-sidelobe
       arrays such aircraft carry, whose whole design is to be deaf to the ground off the beam). It measures elevation
       (a 3D set: the beam split across its 4.7 degrees), so a plot has a height, poorly at range. Its array steers its
       beam in elevation by phase, and the set holds its coverage level against the airframe's attitude (its inertial
       navigation knows the attitude) as far as `stab` degrees of tilt on any line (EST 10); beyond that the dome's tilt
       shows: in a steep turn the low side looks under the horizon and the high side over it.
       Its waveform is pulse Doppler at a high repetition rate: a pulse of 8 us (its energy) compressed to a cell of
       150 m, sent at three rates in turn, 20.7, 23.9 and 27.3 kHz, one coherent interval each in a dwell (the beam passes a
       point in 22 ms). (The rates are chosen so that their blind ranges do not fall together: 21, 24 and 27 kHz, first
       written here, are 7, 8 and 9 times 3 kHz, so all three were blind together every 50 km, and every test range of
       a round number of kilometres was blind.) At these rates the Doppler is clean (a span of lambda PRF / 2, over a thousand metres a second of
       radial speed, so the ground's whole spread and every aircraft fit) and the range is not (c / 2 PRF, 5.6 to 7.1 km:
       every target's echo arrives with the ground's from dozens of ranges at once); the three rates' ambiguities differ,
       so a target found at two of the three has one range that fits both, and a target whose echo comes back while
       the set is sending at one rate is blind at that rate (eclipsed). 60 kW peak (12 kW of radio power on average at
       its 20 % duty), set so that a fighter of 4 m^2 in clear air is seen about half the scans at 350 km. The notch it
       cuts about the ground's own Doppler 12 m/s either side (EST); the filters' sidelobes 60 dB under their peak. With
       an interrogator on the same dome (its back, as such domes carry it). */
    aew: { label: 'airborne surveillance radar', family: 'the game\'s own: a turning dome, S band, high-PRF pulse Doppler (EST)', air: true,
      f: 3.1e9, P: 6e4, G: 34.5, az: 0.8, el: 4.7, elev: { kind: 'down', lo: -6, hi: 3, bot: -60, edge: 2 },
      tau: 8e-6, res: 150, prf: 24e3, prfs: [20.7e3, 23.9e3, 27.3e3], m: 2, blank: 1e-6, stab: 10, scan: 'turn', period: 10,
      nf: 3, loss: 10, pfa: 1e-6, I: 60, vn: 12, sl: -45, range: 450e3, dims: 3, rq: 50, aq: .2, h: 0, coast: 3,
      ssr: { range: 450e3, rq: 15, aq: .1, clean: .95 },
      /* (7.102) its interrogator's military challenge: the side's own coded question, answered by its own aircraft's
         transponders one way (so to the same 450 km as the civil reply), read clean 95 times in a hundred (EST) */
      iff: { range: 450e3, clean: .95 } },
  };

  /* Albersheim's equation (1981): the signal to noise of one pulse (dB) that a steady target needs for Pd at Pfa when N
     pulses are added after the detector (non-coherently); within about 0.2 dB for N from 1 to 8,096, and N need not be
     whole. A = ln(0.62 / Pfa), B = ln(Pd / (1 - Pd)). */
  function albersheim(N        , pd        , pfa        )         {
    const A = DM.ln(.62 / pfa), Bq = DM.ln(pd / (1 - pd));
    return -5 * DM.log10(N) + (6.2 + 4.54 / Math.sqrt(N + .44)) * DM.log10(A + .12 * A * Bq + 1.7 * Bq);
  }
  /* What each kind works out to once: its wavelength, its gains as numbers, the constant of its radar equation, and so
     on. c1 is everything of the equation but the gains, the echo and the range:
         c1 = P lambda^2 n / ((4 pi)^3 k T0 B Fn L)       so that       SNR = c1 G_t^2 sigma F^4 / R^4
     n is what the hits are worth together. The Doppler filters add the pulses of one coherent interval in phase (cpi
     of them: n_c times one pulse); the m = hits / cpi intervals the beam's dwell holds are added after the detector,
     which gains less than m: by Albersheim's equation at the Pd sets are specified at (0.8), g = 10^((A(1) - A(m)) / 10)
     (2.5 intervals: 3.4 dB where coherent adding would give 4.0). So n = cpi g. */
  function derived(K     )      {
    if (K._d) return K._d;
    const lambda = C / K.f, B = 1 / K.tau, az = K.az * DEG;
    const omega = K.scan === 'turn' ? TAU / K.period : K.scan === 'sector' ? 2 * (2 * K.half * DEG) / K.period : 0;
    const hits = K.scan === 'turn' ? K.prf * az / omega : K.hits;
    /* (On station) an airborne set's dwell is one coherent interval at each of its rates in turn */
    const nc = K.air ? hits / K.prfs.length : K.cpi ? Math.min(K.cpi, hits) : hits, cpis = hits / nc;
    const n = nc * (cpis > 1 ? dB(albersheim(1, .8, K.pfa) - albersheim(cpis, .8, K.pfa)) : 1);
    const c1 = K.P * lambda * lambda * n / (DM.pow(4 * Math.PI, 3) * KB * T0 * B * dB(K.nf) * dB(K.loss));
    /* the spread the aerial's own turning gives the ground's echo in radial speed (m/s): the beam passes a point of the
       ground in az / omega seconds, and a signal that lasts that long has a Doppler spread of about 0.265 omega / az
       Hz (a Gaussian beam's), which is lambda / 2 of that in speed */
    const scanV = omega > 0 ? lambda / 2 * .265 * omega / az : 0;
    const G0 = dB(K.G), T = -DM.ln(K.pfa);
    /* (S2) the range inside which its sensitivity time control holds the gain down: where the echo it is set not to
       report (K.stc.sigma, on the flat of its beam in free space) is seen half the time, S50 = T / ln 2 - 1 (Swerling 1:
       Pd = Pfa^(1 / (1 + S))) */
    const stcR = K.stc ? DM.pow(c1 * G0 * G0 * K.stc.sigma / (T / Math.LN2 - 1), .25) : 0;
    /* (S2) the rain's attenuation a km at this frequency, gamma = k R^alpha (dB/km, R mm/h) */
    const ka = rainCoef(K.f);
    /* (S2) the beam in elevation as samples for what fills it (rain): each [e (rad), de (rad)], fine over the beam's edge
       and its flat, coarser up its cosec^2 tail */
    const es             = [];
    if (K.elev.kind === 'fan') {
      const E = K.elev, lo = E.lo - 2.5 * E.edge, hi = Math.min(E.top, E.hi + 2);
      for (let e = lo; e < hi - 1e-9; e += .25) es.push([(e + .125) * DEG, .25 * DEG]);
      for (let e = hi; e < E.top - 1e-9; e += 1) es.push([(e + .5) * DEG, DEG]);
    } else if (K.elev.kind === 'down') {
      /* (On station) a fan turned over: its flat and its upper edge fine, its cosec^2 fall below coarser */
      const E = K.elev, hi = E.hi + 2.5 * E.edge, lo = Math.max(E.bot, E.lo - 2);
      for (let e = hi; e > lo + 1e-9; e -= .25) es.push([(e - .125) * DEG, .25 * DEG]);
      for (let e = lo; e > E.bot + 1e-9; e -= 1) es.push([(e - .5) * DEG, DEG]);
    } else for (let i = -6; i < 6; i++) es.push([(i + .5) / 4 * (K.el || 1) * DEG, (K.el || 1) / 4 * DEG]);
    /* the elevation width the aerial spreads its power over (rad): a fan's flat and its lower edge, a pencil's width */
    const elW = K.elev.kind === 'fan' || K.elev.kind === 'down' ? (K.elev.hi - K.elev.lo + K.elev.edge) * DEG : (K.el || 1) * DEG;
    /* (On station) an airborne set's own: the radar equation's constant for one coherent interval (nc pulses: c1c), the
       interval's length and its Doppler filters' width in radial speed (lambda / 2 over the interval), its far sidelobes
       as a share of the peak one way, each rate's span of clean Doppler (lambda PRF / 2) and clean range (c / 2 PRF),
       and the threshold one interval is held to so that a plot from two of its three is a false alarm at the set's Pfa
       (3 p^2 - 2 p^3 = Pfa, by Newton's method) */
    let air      = null;
    if (K.air) {
      const c1c = K.P * lambda * lambda * nc / (DM.pow(4 * Math.PI, 3) * KB * T0 * B * dB(K.nf) * dB(K.loss)), Tc = nc / K.prf;
      let pc = Math.sqrt(K.pfa / 3);
      for (let i = 0; i < 8; i++) { const g = 3 * pc * pc - 2 * pc * pc * pc - K.pfa, dg = 6 * pc - 6 * pc * pc; pc -= g / dg; }
      air = { c1c, Tc, dvF: lambda / (2 * Tc), sl: dB(K.sl), pc, Tth: -DM.ln(pc), spans: K.prfs.map((p        ) => lambda * p / 2), Ru: K.prfs.map((p        ) => C / (2 * p)) };
    }
    return (K._d = { lambda, B, az, el: (K.el || 0) * DEG, omega, hits, nc, cpis, n, c1, G0, I: dB(K.I), T, cell: K.res || C * K.tau / 2, scanV, stcR, ka, es, elW, air });
  }

  /* ITU-R P.838-3's coefficients for rain's specific attenuation, horizontal polarisation: [f GHz, k, alpha]; between
     the rows log k and alpha run straight in log f (the recommendation's own curves, read between its table's points).
     (Review) Every row of its table from 1 to 20 GHz: between 2 and 4 GHz k and alpha are not monotone (k peaks near
     3 GHz), so the first cut's rows at 2 and 4 alone read the ASR's 2.8 GHz as k 9.5e-5, alpha 1.33 where the table
     gives 1.36e-4, 1.19 */
  const P838             = [[1, 2.59e-5, .9691], [1.5, 4.43e-5, 1.0185], [2, 8.47e-5, 1.0664], [2.5, 1.321e-4, 1.1209], [3, 1.390e-4, 1.2322],
    [3.5, 1.155e-4, 1.4189], [4, 1.071e-4, 1.6009], [4.5, 1.340e-4, 1.6948], [5, 2.162e-4, 1.6969], [5.5, 3.909e-4, 1.6499], [6, 7.056e-4, 1.59],
    [7, 1.915e-3, 1.481], [8, 4.115e-3, 1.3905], [9, 7.535e-3, 1.3155], [10, 1.217e-2, 1.2571], [11, 1.772e-2, 1.214], [12, 2.386e-2, 1.1825],
    [13, 3.041e-2, 1.1586], [14, 3.738e-2, 1.1396], [15, 4.481e-2, 1.1233], [16, 5.282e-2, 1.1086], [17, 6.146e-2, 1.0949], [18, 7.078e-2, 1.0818],
    [19, 8.084e-2, 1.0691], [20, 9.164e-2, 1.0568]];
  function rainCoef(f        )           {
    const g = Math.max(1, Math.min(20, f / 1e9));
    let i = 0; while (i < P838.length - 2 && g > P838[i + 1][0]) i++;
    const a = P838[i], b = P838[i + 1], s = DM.ln(g / a[0]) / DM.ln(b[0] / a[0]);
    return [DM.exp(DM.ln(a[1]) + s * (DM.ln(b[1]) - DM.ln(a[1]))), a[2] + s * (b[2] - a[2])];
  }

  /* The aerial's gain in elevation, one way, as a share of its peak, e (rad) above the aerial's level. */
  function elGain(K     , e        , aim         )         {
    const E = K.elev, d = derived(K);
    if (E.kind === 'pencil') { const x = (e - (aim || 0)) / d.el; return Math.max(.003, DM.exp(-2.773 * x * x)); }
    const ed = e / DEG;
    /* (On station) a fan turned over, for a set that looks down: full from lo to hi, its upper edge falling off over
       `edge` as a fan's lower edge does, and below lo falling as cosec^2, (sin lo / sin e)^2, to its bottom */
    if (E.kind === 'down') {
      if (ed > E.hi) { const x = (ed - E.hi) / E.edge; return Math.max(.001, DM.exp(-2.773 * x * x)); }
      if (ed >= E.lo) return 1;
      if (ed >= E.bot) { const s = DM.sin(E.lo * DEG) / DM.sin(e); return s * s; }
      return .001;
    }
    if (ed < E.lo) { const x = (ed - E.lo) / E.edge; return Math.max(.001, DM.exp(-2.773 * x * x)); }
    if (ed <= E.hi) return 1;
    if (ed <= E.top) { const s = DM.sin(E.hi * DEG) / DM.sin(e); return s * s; }
    return .001;
  }
  /* (S2, review) the high receiving beam's gain in elevation (a share of the peak, one way): the low beam's pattern raised
     by its lift, never under the horn's own gain at and below the horizon (K.hb.floor) */
  function hbGain(K     , e        , aim         )         { return Math.max(K.hb.floor || 0, elGain(K, e - K.hb.lift * DEG, aim)); }
  /* ...and in azimuth, for a held beam pointed `off` (rad) from the target; a turning or sweeping beam passes over it */
  function azGain(K     , off        )         { const x = off / derived(K).az; return Math.max(.003, DM.exp(-2.773 * x * x)); }

  /* ---- the echo by aspect ----------------------------------------------------------------------------------------- */

  /* Drones and transports have no parts tables to keep theirs beside, so theirs are here (m^2, EST): a small quadcopter
     a few hundredths (published measurements of the DJI class at S and X band: 0.01 to 0.05); a fixed-wing
     reconnaissance drone tenths; a four-engined transport of the C-130 class tens to a hundred and more. The defaults:
     a jet as the Su-25 (airframe.ts), a helicopter as the H-60 (rotors.ts). */
  const ECHO                      = {
    isr: { nose: .02, beam: .03, tail: .02, below: .04, above: .03 },
    drop: { nose: .04, beam: .06, tail: .04, below: .08, above: .06 },
    fpv: { nose: .01, beam: .015, tail: .01, below: .02, above: .015 },
    wing: { nose: .1, beam: .5, tail: .15, below: .4, above: .4 },
    transport: { nose: 40, beam: 150, tail: 60, below: 120, above: 120 },
    /* (On station) a transport with a dome over it: the lens's edge little from ahead, its faces much from above and below */
    dome: { nose: 45, beam: 170, tail: 65, below: 250, above: 300 },
    jet: { nose: 7, beam: 30, tail: 10, below: 25, above: 20 },
    helo: { nose: 7, beam: 20, tail: 10, below: 18, above: 15, hub: 3 },
  };
  /* (S2) A bird's echo by its mass. Published bird cross-sections at S band run from some 0.001 m^2 for a sparrow to a few
     hundredths for a gull or a crow (Eastwood 1967, Radar Ornithology; Vaughn 1985, Proc. IEEE 73), a pigeon about 0.01
     side-on: here 0.01 m^2 scaled from the pigeon's 0.33 kg as the body's cross-section, mass^(2/3) (EST), a tenth of it
     head-on and tail-on (Edwards and Houghton 1959: some 10 dB less end-on, rounded), seven tenths from below or above
     (EST). Its wingbeat makes its echo come and go from look to look, which Swerling 1 already draws. A flock's is its
     birds' summed (their phases at random). Masses (kg) the handbooks' means, rounded. */
  const BIRD_KG                         = { rook: .45, crow: .5, raven: 1.2, woodpigeon: .5, pigeon: .33, starling: .08, sparrow: .03, songbird: .018,
    lark: .04, lapwing: .22, rockdove: .3, gull: .35 };
  const birdSide = (kind        ) => .01 * DM.pow((BIRD_KG[kind] || .3) / .33, 2 / 3);
  function birdEcho(kind        , n        )      {
    const s = birdSide(kind) * Math.max(1, n);
    return { nose: s / 10, beam: s, tail: s / 10, below: .7 * s, above: .7 * s };
  }
  /* (S2) A vehicle's: boxy steel, its corners and flat sides giving back an order of twice its side's area broadside
     (EST: measured lorries and armoured vehicles at S and X band run from some 10 to a few hundred m^2), its ends half
     their own area's worth, its top and belly a fifth of its plan (EST) */
  function vehicleEcho(v     )      {
    const L = Math.max(v.w || 5, v.d || 2.5), W = Math.min(v.w || 5, v.d || 2.5), H = v.h || 2.5;
    return { nose: W * H, beam: 2 * L * H, tail: W * H, below: .2 * L * W, above: .2 * L * W };
  }
  /* An echo's size toward a radar along v (a unit vector from the target toward the radar), from its table: heat.ts's
     aspect law, but in the logarithm, since an echo's size runs over orders of ten (a straight blend in square metres
     would make the nose of an F-16 at 45 degrees half its beam's): nose to beam to tail by the cosine of the angle off the
     nose, then toward the belly or the back over the first 45 degrees or so off the wings' plane. A rotor's hub adds the
     same from everywhere. */
  function echoToward(E     , F          , U          , vx        , vy        , vz        )         {
    const c = vx * F[0] + vy * F[1] + vz * F[2], e = vx * U[0] + vy * U[1] + vz * U[2];
    const lb = DM.ln(E.beam);
    let k = c >= 0 ? lb + (DM.ln(E.nose) - lb) * c : lb + (lb - DM.ln(E.tail)) * c;
    k = e < 0 ? k + (DM.ln(E.below) - k) * Math.min(1, -e / .7) : k + (DM.ln(E.above) - k) * Math.min(1, e / .7);
    return DM.exp(k);
  }

  /* ---- the ground ------------------------------------------------------------------------------------------------- */

  /* The ground's echo and its mirror by its kind (chassis-ground.ts groundKindAt's words). s0: its echo a square metre
     at low grazing (dB, S band; the means of Billingsley's low-angle land clutter, MIT Lincoln Laboratory, at depression
     under a degree, rounded: open farmland and grass -30, forest -22, a built-up place -18; made surfaces and water from
     Nathanson's tables, -40 and -50; EST where rounded); spread, how much its echo's radial speed spreads a metre a
     second of wind (m/s per m/s: blowing trees, EST); rho, how well it mirrors at low grazing, and sh, the roughness of
     its top (m) that spoils the mirror (Ament: rho e^(-2 (2 pi sh sin psi / lambda)^2)). Woodland mirrors nothing. */
  const GROUND                      = {
    open: { s0: -30, spread: .01, rho: .9, sh: .05 },
    forest: { s0: -22, spread: .04, rho: 0, sh: 5 },
    town: { s0: -18, spread: 0, rho: .3, sh: 3 },
    made: { s0: -40, spread: 0, rho: .8, sh: .02 },
    marsh: { s0: -32, spread: .02, rho: .5, sh: .3 },
    sand: { s0: -35, spread: 0, rho: .8, sh: .05 },
    water: { s0: -50, spread: .03, rho: .99, sh: .1 },
  };
  /* (On station) the rms slope of each ground's facets (EST: smooth water and made ground a few hundredths, open land some
     tenths, woodland and a town rough), for the glint a set looking down meets straight under it */
  for (const [k, s] of [['open', .15], ['forest', .35], ['town', .3], ['made', .06], ['marsh', .1], ['sand', .1], ['water', .05]]                      ) GROUND[k].sl = s;
  const KIND_OF                         = { road: 'made', setts: 'made', gravel: 'made', track: 'open', rubble: 'town', mud: 'open', sand: 'sand', beach: 'sand',
    loam: 'open', plough: 'open', forest: 'forest', marsh: 'marsh', bed: 'water', seabed: 'water', 'gravel bed': 'made' };
  const groundOf = (sim     , x        , y        )      => GROUND[(sim.groundKindAt && KIND_OF[sim.groundKindAt(x, y)]) || 'open'];
  /* The battle's ground height anywhere: its own heightAt, which past the map's edge answers its datum. */
  const hAt = (sim     , x        , y        )         => { const g = sim.heightAt ? sim.heightAt(x, y) : 0; return Number.isFinite(g) ? g : 0; };
  /* a ground's echo a square metre at grazing psi (rad) and wavelength lambda: the table's below a degree, rising as
     sin psi above it (the constant-gamma law), and somewhat stronger at the shorter waves (as f^0.5, EST) */
  function sigma0(G     , psi        , lambda        )         {
    const s = dB(G.s0) * DM.pow(.107 / lambda, .5);
    return psi > DEG ? s * DM.sin(psi) / DM.sin(DEG) : s;
  }
  /* erfc, by Abramowitz and Stegun 7.1.26 (to 1.5e-7) */
  function erfc(x        )         {
    const t = 1 / (1 + .3275911 * Math.abs(x));
    const y = t * (.254829592 + t * (-.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * DM.exp(-x * x);
    return x >= 0 ? y : 2 - y;
  }

  /* ---- a radar's streams -------------------------------------------------------------------------------------------- */

  /* Every variation here is a stream of its own (flight.ts's xorshift, seeded by the battle's seed and a name): a set's
     own (its noise, its false alarms, its measuring's errors) and, for each target as each set sees it, the echo's own
     scintillation. Nothing draws the battle's dice. */
  function streamOf(sim     , R     , key        )      {
    let s = R.streams[key];
    if (!s) s = R.streams[key] = { rng: FL.seedOf(sim, 'radar:' + key) };
    return s;
  }
  const uni = (s     ) => FL.rand(s);
  function gauss(s     )         { const u = 1 - uni(s), v = uni(s); return Math.sqrt(-2 * DM.ln(u)) * DM.cos(TAU * v); }

  /* ---- the air the beam bends through (S2) ---------------------------------------------------------------------------- */

  /* The standard atmosphere's: a 4/3 earth and no duct. A battle with no atlas place has this, so its numbers are those
     it always had. */
  const STD      = { std: true, k: 4 / 3, kE: KE, dNdh: -39.25, ducts: [] };
  /* the heights (m over the ground) the refractivity is worked at: close together near the ground, where the ducts are */
  const RZ = [2, 10, 20, 35, 50, 75, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1250, 1500, 2000, 2500, 3000];
  /* the evaporation duct's roughness length for the vapour over the sea (m): Paulus 1985's 1.5e-4 */
  const Z0_EVAP = 1.5e-4;
  const nOf = (T        , pPa        , ePa        ) => 77.6 / T * (pPa / 100 + 4810 * (ePa / 100) / T);
  /* the effective earth's radius factor is kept between these (EST): a mean gradient under -149 N/km over the first km
     is a duct, which is taken as one, not as an earth twenty times as large */
  const K_MAX = 20;
  /* One column's refractivity at a place and a world time (s): N at RZ over its ground; over open water the surface's own
     (the air at the water saturated at the sea's temperature, 98 % for the salt: Sverdrup's, rounded) and its fall on
     the log law to 10 m. Kept for the hours asked. */
  const NCOL = new Map             ();
  function nColumn(lat        , lon        , tw        )      {
    const key = lat.toFixed(4) + ':' + lon.toFixed(4) + ':' + tw;
    let o = NCOL.get(key);
    if (o) return o;
    const K = root.CinderSky, c = K.build(lat, lon, tw, true), e0 = c.site.elev, hu      = {};
    const N = RZ.map((z) => { K.humidOf(c, e0 + z, hu); return nOf(hu.T, hu.p, hu.e); });
    let Ns = NaN, Ts = NaN, Tw = NaN;
    if (c.site.water && !c.ice && Number.isFinite(c.Tw)) {
      Tw = c.Tw; Ts = .98 * K.esat(Tw);
      Ns = nOf(Tw, c.pS, Ts);
      /* the vapour's log law from the water (z0) to 10 m, its N at 2 m on it */
      N[0] = Ns + (N[1] - Ns) * DM.ln(2 / Z0_EVAP) / DM.ln(10 / Z0_EVAP);
    }
    o = { lat, lon, tw, elev: e0, water: !!(c.site.water && !c.ice), Ns, Tw, N };
    NCOL.set(key, o);
    if (NCOL.size > 24) NCOL.delete(NCOL.keys().next().value          );
    return o;
  }
  /* The air's bending at a place and world time: the two world hours either side mixed by the time between, and from
     the mixed profile k, its gradient, its M and its ducts. Each duct {kind (evaporation, surface, elevated), base, top
     (m over the ground), d its depth, dM its M deficit, lamMax (m) the longest wave it holds, thc (rad) its critical
     angle}. (The evaporation duct's are from the water up; each set reads its own from a wavelength up: airOf.) */
  function refractionAt(lat        , lon        , tw        )      {
    const h0 = Math.floor(tw / 3600) * 3600, f = (tw - h0) / 3600;
    const A = nColumn(lat, lon, h0), B = f > 0 ? nColumn(lat, lon, h0 + 3600) : A;
    const N = A.N.map((v        , i        ) => v + (B.N[i] - v) * f);
    const Ns = A.water && B.water ? A.Ns + (B.Ns - A.Ns) * f : NaN;
    /* k from the gradient between 10 m and 1,010 m (the first kilometre, ITU-R P.453's definition taken off the
       surface's own few metres) */
    const n1010 = N[15] + (N[16] - N[15]) * (1010 - RZ[15]) / (RZ[16] - RZ[15]), dNdh = n1010 - N[1];
    const kk = 157 + dNdh, k = kk > 157 / K_MAX ? 157 / kk : K_MAX;
    const M = N.map((v        , i        ) => v + .157 * RZ[i]);
    const ducts        = [];
    /* the trapping layers: each run of heights where M falls; its top the run's lowest M; the duct reaches down to where
       M below comes back to that (or to the ground: surface-based) */
    for (let i = 1; i < RZ.length; i++) {
      if (!(M[i] < M[i - 1])) continue;
      let j = i; while (j + 1 < RZ.length && M[j + 1] < M[j]) j++;
      const top = RZ[j], Mt = M[j];
      let base = 0, peak = M[i - 1];
      for (let q = i - 1; q >= 0; q--) {
        if (M[q] > peak) peak = M[q];
        if (M[q] <= Mt) { base = q + 1 < RZ.length ? RZ[q] + (RZ[q + 1] - RZ[q]) * (Mt - M[q]) / Math.max(1e-9, M[q + 1] - M[q]) : RZ[q]; break; }
      }
      if (base === 0 && M[0] > peak) peak = M[0];
      const dM = peak - Mt, d = top - base;
      if (dM > .05 && d > 1) ducts.push({ kind: base === 0 ? 'surface' : 'elevated', base, top, d, dM });
      i = j;
    }
    /* the evaporation duct over open water: the log law dN/dz = -(Ns - N10) / (z ln(10 / z0)) meets -0.157 / m at
       delta = (Ns - N10) / (0.157 ln(10 / z0)); its deficit from the water to delta, dM = 0.157 delta (ln(delta / z0) - 1)
       (neutral air; capped at 40 m, the observed range's top) */
    let evap = 0;
    if (Ns === Ns) {
      const dl = (Ns - N[1]) / (.157 * DM.ln(10 / Z0_EVAP));
      if (dl > .5) {
        evap = Math.min(40, dl);
        const dM = .157 * evap * (DM.ln(evap / Z0_EVAP) - 1);
        /* (a surface duct the coarse heights found below 10 m is this one) */
        for (let q = ducts.length - 1; q >= 0; q--) if (ducts[q].top <= 10) ducts.splice(q, 1);
        ducts.unshift({ kind: 'evaporation', base: 0, top: evap, d: evap, dM });
      }
    }
    for (const D of ducts) { D.lamMax = 2.5 * D.d * Math.sqrt(D.dM * 1e-6); D.thc = Math.sqrt(2 * D.dM * 1e-6); }
    return { std: false, lat, lon, tw, k, kE: k * 6371000, dNdh, Ns, N, M, z: RZ, ducts, evap, water: A.water };
  }
  /* A set's air for now: worked once a world minute, at the set's own place (the battle's place and its offset from the
     map's middle), or the standard's off the atlas. set.duct is the duct the set's aerial is in that holds its wave,
     with s, how far it is from cut-off (1 - (lambda / lambda_max)^2), g its trapped power's gain over free space a metre
     of range (below), and alpha its mode's loss (EST: 0.05 dB a km deep in a duct, rising as 1 / s toward cut-off).
     (Review) The evaporation duct's deficit is taken as this wave feels it: from a height of one wavelength up to its
     top, not from the roughness length. Over half of the log law's deficit lies in its first decimetre, a layer thinner
     than the wave, which bends nothing that long: dM = 0.157 (delta ln(delta / lambda) - (delta - lambda)). On the warm
     sea's 15.2 m duct that is 9.5 M units for the ASR's 10.7 cm (lambda_max 11.7 cm, s 0.16, where the whole deficit
     had given 0.68) and 12.3 for the PAR's 3.3 cm (s 0.94): an evaporation duct holds X band well and S band barely,
     as the civil guidance has it (evaporation ducts matter above about 3 GHz). */
  function airOf(sim     , set     , t        )       {
    const AIR = root.CinderAir, st = RM.refraction.on && AIR && AIR.skyOf && root.CinderSky ? AIR.skyOf(sim) : null;
    if (!st) { set.ref = STD; set.ducts = null; return; }
    const tw = st.t0 + t, m = Math.floor(tw / 60);
    if (set.ref && set.refM === m) return;
    const lat = st.lat + (st.cy - set.y) / 111200, lon = st.lon + (set.x - st.cx) / (111320 * st.cos);
    const ref = refractionAt(lat, lon, m * 60), d = derived(set.K);
    set.ref = ref; set.refM = m;
    set.ducts = ref.ducts.map((D0     ) => {
      let D = D0;
      if (D0.kind === 'evaporation') {
        const z1 = Math.min(d.lambda, D0.d / 2), dM = .157 * (D0.d * DM.ln(D0.d / z1) - (D0.d - z1));
        D = { ...D0, dM, lamMax: 2.5 * D0.d * Math.sqrt(dM * 1e-6), thc: Math.sqrt(2 * dM * 1e-6) };
      }
      const s = 1 - (d.lambda / D.lamMax) * (d.lambda / D.lamMax);
      return s > 0 ? { ...D, s, g: Math.min(d.elW, 2 * D.thc) / D.d, alpha: .05 / s } : null;
    }).filter((x     ) => x);
  }
  /* What a duct does to a look, one way (a share of the free-space power, F^2).
     For an aerial and a target both in it, by the energy's balance (review: the first cut's s eta R / R0 counted the
     beam's width twice and came out 16 dB low one way at the PAR). The aerial's gain G0 already spreads its power over
     its beam's height elW; of that, the rays within the critical angle either side, 2 theta_c of it (or the whole beam
     if narrower), are held, and at range R they fill the duct's depth d instead of the beam's height elW R. So the
     trapped power against free space is
         F^2 = s min(elW, 2 theta_c) R / d  10^(-alpha R / 10)
     which falls as 1 / R where free space falls as 1 / R^2 (the cylindrical spreading a duct is known for), crossing
     free space at R = d / (2 theta_c), about a kilometre in the warm sea's duct; s, how far the wave is from cut-off,
     and the mode's loss alpha are EST in their shape. Within the horizon the look keeps the larger of this and its
     two ways (look()), so close in, where the trapped rays are the free-space ones, nothing is counted twice.
     For one end in it and the other out, a ray leaving the end inside at an angle theta is turned back unless
     theta^2 > 2 (M(h) - M(top)) 10^-6, M(h) the modified refractivity where that end stands (Snell's law in M: from
     n cos theta kept, with n = 1 + M 10^-6, a ray keeps M 10^-6 - theta^2 / 2 as it climbs, so as M falls toward the
     duct's top its angle falls with it), so the far end lies in the duct's hole: the untrapped share (1 - s) and the
     part of the trapped one a ray that steep gets out, (theta / theta_h)^2 (EST). A target high in a duct has little M
     above it to climb and is hardly hidden; one at its floor, the whole deficit. */
  function mAt(ref     , h        )         {
    if (ref.evap > 0 && h < 10 && ref.Ns === ref.Ns) return ref.Ns + (ref.N[1] - ref.Ns) * DM.ln(Math.max(Z0_EVAP, h) / Z0_EVAP) / DM.ln(10 / Z0_EVAP) + .157 * h;
    const z = ref.z, M = ref.M;
    if (h <= z[0]) return M[0];
    let i = 0; while (i < z.length - 2 && h > z[i + 1]) i++;
    return M[i] + (M[i + 1] - M[i]) * Math.min(1, (h - z[i]) / (z[i + 1] - z[i]));
  }
  function ductLook(set     , hA        , hT        , Rs        , el        , elT        )      {
    if (!set.ducts || !set.ducts.length) return null;
    for (const D of set.ducts) {
      const inA = hA >= D.base && hA <= D.top, inT = hT >= D.base && hT <= D.top;
      if (inA && inT) return { duct: D, both: true, F2: D.s * D.g * Rs * dB(-D.alpha * Rs / 1000) };
      if (inA !== inT) {
        /* the ray's angle at the end inside, up or down: the invariant M 10^-6 - theta^2 / 2 holds both ways, and the duct's
           floor is where M comes back to M(top), so a ray going down escapes on the same deficit as one going up (the
           first cut took max(0, elT), always 0 for a target in an elevated duct over an aerial below it: every such look
           fell in the hole, a jet 2 km out at 13.6 degrees included; found making the gallery) */
        const th = Math.abs(inA ? el : elT), dM = mAt(set.ref, inA ? hA : hT) - mAt(set.ref, D.top), thh = Math.sqrt(2 * Math.max(0, dM) * 1e-6);
        if (th < thh) return { duct: D, both: false, F2: (1 - D.s) + D.s * (th / thh) * (th / thh) };
      }
    }
    return null;
  }

  /* ---- the weather in the beam (S2) ----------------------------------------------------------------------------------- */

  /* RM.weather: the switch; unplaced, the battle's own RAIN and SNOWFALL as a stratiform deck (EST: 2 mm/h of rain from a
     nimbostratus topped at 3 km with the freezing level at 2 km, a light rain's; 1 mm/h of snow's water from 2.5 km);
     a grid of 1 km out to the farthest set's range (at most 120 km), made anew each world minute; the rain's fall speed
     (m/s, reflectivity-weighted: 6.5 for rain, Atlas et al. 1973's law for the drops that carry its echo; 1 for snow)
     and the spread of its speeds by turbulence (1 m/s) and by its drops' sizes (1 m/s), EST.
     (Review) The battle's STORM is its heaviest rain (the men's sight, the drawing, the ground and the drones all take
     it so), and the first cut gave it no rain on the radar at all. Unplaced it is a frontal band with its convection
     embedded, taken as a deck: 10 mm/h (heavy rain, VIP level 2 at 39 dBZ: the band's mean, not its cores), cloud to
     8 km and the freezing level at 3 km (EST: a summer storm's; Houze 1993 for the band's depth). FOG is cloud at the
     ground with no rain, so nothing at these waves (-23 dBZ at most), on purpose. */
  RM.weather = { on: true, unplaced: { RAIN: { mmh: 2, top: 3000, fz: 2000 }, STORM: { mmh: 10, top: 8000, fz: 3000 }, SNOWFALL: { mmh: 1, top: 2500, fz: -1e9 } },
    dx: 1000, reach: 120e3, fall: { rain: 6.5, snow: 1 }, turb: 1, dsd: 1, levels: [18, 30, 41, 46, 50, 57] };
  /* reflectivity (mm^6 / m^3) of a precipitation rate (mm/h of water) in rain or snow */
  const zRain = (r        ) => 200 * DM.pow(r, 1.6);
  const zSnow = (r        ) => .189 * 2000 * r * r;
  /* the battle's rain now: null when it has none; {uniform, mmh, top, fz} unplaced; else the grid */
  function rainOf(sim     , R     , t        )      {
    const W = RM.weather; if (!W.on) return null;
    const CL = root.CinderClouds, st = CL && CL.place ? CL.place(sim) : null;
    if (!st) {
      const U = W.unplaced[sim.weather];
      if (!U) return null;
      if (R.rainU && R.rainU.w === sim.weather) return R.rainU;
      const hd = hAt(sim, sim.map ? sim.map.w / 2 : 0, sim.map ? sim.map.h / 2 : 0);
      return (R.rainU = { uniform: true, w: sim.weather, mmh: U.mmh, top: hd + U.top, fz: hd + U.fz, any: true });
    }
    const tw = st.t0 + t, m = Math.floor(tw / 60);
    if (R.rain && R.rain.m === m) return R.rain;
    const F = CL.field(sim, t);
    /* (review) a sky with no deck raining and a cumulus layer with no rain (its cells rain only from its own rate: sky.ts
       eachCell) has no rain anywhere: no grid to make, no cells to go through */
    const cu = F.clouds.layers.find((l     ) => l.cells);
    if (!F.clouds.layers.some((l     ) => !l.cells && l.rain > .02) && !(cu && cu.rain > 0)) return (R.rain = { m, any: false, uniform: false });
    let half = 0, mx = 0, my = 0;
    for (const s of R.sets) { mx += s.x / R.sets.length; my += s.y / R.sets.length; }
    for (const s of R.sets) half = Math.max(half, s.K.range + Math.hypot(s.x - mx, s.y - my));
    half = Math.min(W.reach, half);
    const dx = W.dx, n = Math.max(1, Math.ceil(2 * half / dx)), x0 = mx - n * dx / 2, y0 = my - n * dx / 2;
    const rate = new Float32Array(n * n), top = new Float32Array(n * n);
    let any = false;
    const decks = F.clouds.layers.filter((l     ) => !l.cells && l.rain > .02);
    /* (a deck's pattern of breaks is read every second square and laid on the four: its breaks are kilometres across,
       a front's some 9 km, and the reading is most of the grid's cost) */
    if (decks.length) {
      const kx = 111320 * DM.cos(st.lat * Math.PI / 180);
      for (let j = 0; j < n; j += 2) for (let i = 0; i < n; i += 2) {
        const x = x0 + (i + 1) * dx, y = y0 + (j + 1) * dx, la = st.lat + (st.cy - y) / 111200, lo = st.lon + (x - st.cx) / kx;
        for (const l of decks) if (F.mask(l, la, lo, tw) >= F.thr(l.cover)) {
          const r = l.rain / Math.max(.05, l.cover), tp = l.top - st.datum;
          for (let b = j; b < Math.min(n, j + 2); b++) for (let a = i; a < Math.min(n, i + 2); a++) { const q = b * n + a; rate[q] += r; top[q] = Math.max(top[q], tp); }
          any = true;
        }
      }
    }
    /* each raining cumulus cell under its radius; one smaller than a square puts its rain into the square it stands in,
       spread over it */
    for (const q of F.cells(half * 1.42 / 1000, tw)) {
      if (!(q.rain > .02)) continue;
      const cx = st.cx + q.x, cy = st.cy - q.y, r = Math.max(1, q.r), tp = q.top - st.datum;
      if (r < dx * .7) {
        const i = Math.floor((cx - x0) / dx), j = Math.floor((cy - y0) / dx);
        if (i >= 0 && j >= 0 && i < n && j < n) { const k2 = j * n + i; rate[k2] += q.rain * Math.PI * r * r / (dx * dx); top[k2] = Math.max(top[k2], tp); any = true; }
        continue;
      }
      const i0 = Math.max(0, Math.floor((cx - r - x0) / dx)), i1 = Math.min(n - 1, Math.floor((cx + r - x0) / dx));
      const j0 = Math.max(0, Math.floor((cy - r - y0) / dx)), j1 = Math.min(n - 1, Math.floor((cy + r - y0) / dx));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = x0 + (i + .5) * dx, y = y0 + (j + .5) * dx;
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > r * r) continue;
        const k2 = j * n + i; rate[k2] += q.rain; top[k2] = Math.max(top[k2], tp); any = true;
      }
    }
    const fzA = F.clouds.freezing;
    R.rain = { m, x0, y0, n, dx, rate, top, fz: Number.isFinite(fzA) ? fzA - st.datum : Infinity, any, uniform: false };
    return R.rain;
  }
  /* (Rain on the glass 7.155) The battle's rain at one place now (mm/h of water): the same decks and cells the grid above
     reads, at a point, for a thing that wants the rain where it stands (an aeroplane's windscreen); unplaced, the battle's own
     RAIN or STORM deck. Snow is not rain here. */
  function rainPoint(sim     , x        , y        , t        )         {
    const W = RM.weather; if (!W.on || !sim) return 0;
    const CL = root.CinderClouds, st = CL && CL.place ? CL.place(sim) : null;
    if (!st) { const U = W.unplaced[sim.weather]; return U && sim.weather !== 'SNOWFALL' ? U.mmh : 0; }
    const tw = st.t0 + t, F = CL.field(sim, t), kx = 111320 * DM.cos(st.lat * Math.PI / 180);
    const la = st.lat + (st.cy - y) / 111200, lo = st.lon + (x - st.cx) / kx;
    let r = 0;
    for (const l of F.clouds.layers) if (!l.cells && l.rain > .02 && F.mask(l, la, lo, tw) >= F.thr(l.cover)) r += l.rain / Math.max(.05, l.cover);
    for (const q of F.cells(5, tw)) { if (!(q.rain > .02)) continue; const cx = st.cx + q.x, cy = st.cy - q.y, rr = Math.max(1, q.r); if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr * rr) r += q.rain; }
    return r;
  }
  /* the rain rate (mm/h) and the height its rain reaches to (m, the battle's frame) at a place, into o */
  function rainAt(G     , x        , y        , o          )       {
    if (G.uniform) { o[0] = G.mmh; o[1] = G.top; return; }
    const i = Math.floor((x - G.x0) / G.dx), j = Math.floor((y - G.y0) / G.dx);
    if (i < 0 || j < 0 || i >= G.n || j >= G.n) { o[0] = 0; o[1] = 0; return; }
    const q = j * G.n + i; o[0] = G.rate[q]; o[1] = G.top[q];
  }
  const RA = [0, 0];
  /* The path's attenuation through rain, one way (dB), from the aerial out along bearing b to ground range D and height
     tz, every grid square: gamma = k R^alpha where the line is in rain below the freezing level (dry snow takes next to
     nothing at these waves) */
  function rainPath(G     , set     , b        , D        , tz        , kE        , ka          )         {
    if (!G || !G.any) return 0;
    /* (review: an unplaced battle's even rain has no grid and so no squares; it is walked in the grid's own 1 km. The first
       cut stepped by its missing square and so never stepped: the rain cost the path nothing there) */
    const sb = DM.sin(b), cb = DM.cos(b), step = G.uniform ? RM.weather.dx : G.dx, zT = tz - D * D / (2 * kE);
    let A = 0;
    for (let s = step / 2; s < D; s += step) {
      const x = set.x + s * sb, y = set.y - s * cb, h = set.z + (zT - set.z) * s / D + s * s / (2 * kE);
      rainAt(G, x, y, RA);
      if (RA[0] > 0 && h < RA[1] && h < G.fz) A += ka[0] * DM.pow(RA[0], ka[1]) * Math.min(step, D - s + step / 2) / 1000;
    }
    return A;
  }
  /* The rain filling the set's resolution cell at slant range Rs, bearing b: its echo before the Doppler filters (in
     the noise's units, as the radar equation's: c1 G0^2 sigma_v / R^4, sigma_v = sum over the beam's elevations of eta
     times the cell's volume there, weighted by the aerial's two-way gain there), the mean and spread of its radial speed
     (m/s, away positive), and its equivalent reflectivity as the set reads it with its beam taken full (dBZ). gR: the
     receiving beam's gain as a function of elevation (the high beam close in). */
  const WH = [0, 150, 400, 800, 1500, 2500, 4000, 6000, 9000], WV = WH.map(() => [0, 0]), WO      = { x: 0, y: 0, z: 0 };
  function rainCell(sim     , G     , set     , Rs        , b        , t        , kE        , gR                       , aimEl        , doppler         )      {
    const K = set.K, d = derived(K), sb = DM.sin(b), cb = DM.cos(b), AIR = root.CinderAir;
    const lam4 = d.lambda * d.lambda * d.lambda * d.lambda, etaK = DM.pow(Math.PI, 5) * .93e-18 / lam4;
    let S = 0, Sz = 0, Sw = 0, Sv = 0, Sv2 = 0;
    /* the wind over the cell at a few heights (the battle's one air, air.ts), read only if there is rain in the cell */
    let winds = false;
    const gx = set.x + Rs * sb, gy = set.y - Rs * cb, g0 = hAt(sim, gx, gy);
    for (const [e, de] of d.es) {
      const gT = elGain(K, e, aimEl), w = gT * gR(e) * de;
      Sw += w;
      const r = Rs * DM.cos(e), h = set.z + Rs * DM.sin(e) + r * r / (2 * kE);
      rainAt(G, set.x + r * sb, set.y - r * cb, RA);
      if (!(RA[0] > 0) || h > RA[1] || h < g0 - 5) continue;
      /* above the freezing level the same water is ice: in a column that snows to the ground, snow's law; over rain,
         the rain's reflectivity as ice (|K_ice|^2 / |K_w|^2 = 0.189) falling 3 dB a km above the level (EST: convective
         and stratiform reflectivity falls some 2 to 6 dB a km above the melting layer; the bright band is not drawn) */
      const snow = h >= G.fz, Z = !snow ? zRain(RA[0]) : G.fz <= g0 + 50 ? zSnow(RA[0]) : .189 * zRain(RA[0]) * dB(-3 * (h - G.fz) / 1000), p = etaK * Z * w;
      S += p; Sz += Z * w;
      if (doppler) {
        if (!winds) {
          winds = true;
          for (let i = 0; i < WH.length; i++) {
            const o = AIR && AIR.wind ? AIR.wind(sim, gx, gy, g0 + WH[i], t, WO) : (sim.wind || { x: 0, y: 0 });
            WV[i][0] = o.x || 0; WV[i][1] = o.y || 0;
          }
        }
        const a = Math.max(0, h - g0);
        let i = 0; while (i < WH.length - 2 && a > WH[i + 1]) i++;
        const f = Math.max(0, Math.min(1, (a - WH[i]) / (WH[i + 1] - WH[i]))), wx = WV[i][0] + (WV[i + 1][0] - WV[i][0]) * f, wy = WV[i][1] + (WV[i + 1][1] - WV[i][1]) * f;
        const vr = (wx * sb - wy * cb) * DM.cos(e) - (snow ? RM.weather.fall.snow : RM.weather.fall.rain) * DM.sin(e);
        Sv += p * vr; Sv2 += p * (vr * vr + RM.weather.dsd * RM.weather.dsd * DM.sin(e) * DM.sin(e));
      }
    }
    if (!(S > 0)) return null;
    const vm = Sv / S, sv = Math.sqrt(Math.max(0, Sv2 / S - vm * vm) + RM.weather.turb * RM.weather.turb + d.scanV * d.scanV);
    /* the cell's volume per radian of elevation: Rs (its height a radian) times Rs az 0.7527 (the two-way Gaussian beam's
       width in azimuth) times c tau / 2 */
    const C0 = d.c1 * d.G0 * d.G0 * S * Rs * Rs * d.az * .7527 * d.cell / (Rs * Rs * Rs * Rs);
    return { C: C0, vm, sv, dBZ: 10 * DM.log10(Math.max(1e-6, Sz / Sw)) };
  }
  /* the share of a Gaussian spectrum (mean vm, spread sv) between lo and hi (m/s) */
  const shareIn = (lo        , hi        , vm        , sv        ) => hi <= lo ? 0 : (erfc((lo - vm) / (sv * Math.SQRT2)) - erfc((hi - vm) / (sv * Math.SQRT2))) / 2;

  /* The surveillance set's weather channel: in each of its cells, the reflectivity it reads (its beam taken full, so a
     beam over the top of the rain reads it weaker, as a real one does), less the path's two-way attenuation, as a VIP
     level (0 to 6). It is worked as the aerial turns: each bearing's row of cells anew when the beam sweeps it and its
     last reading is K.wx.every seconds old, so the work is spread over the turn as the set's own processor spreads it
     (and a whole picture, made at once, cost some 0.2 s in a step). all: every row now (for a reader that asks). The
     inner sum is rainCell's without the Doppler: the beam's elevation samples, their two-way gains worked once a set. */
  function weatherChannel(sim     , R     , set     , t0        , t        , all          )       {
    const K = set.K, X = K.wx; if (!X) return;
    const nR = Math.ceil(X.R / X.dr);
    if (!set.wx) set.wx = { t: -Infinity, dr: X.dr, nA: X.nA, nR, lv: new Uint8Array(nR * X.nA), rowT: new Float64Array(X.nA).fill(-Infinity), rowMax: new Uint8Array(X.nA), max: 0 };
    const W = set.wx, da = TAU / X.nA, rows           = [];
    if (all) for (let a = 0; a < X.nA; a++) rows.push(a);
    else if (K.scan === 'turn') {
      const b0 = beamAt(set, t0), sw = Math.min(TAU, (t - t0) * TAU / K.period);
      const a0 = Math.floor(b0 / da), a1 = Math.floor((b0 + sw) / da);
      for (let a = a0 + 1; a <= a1; a++) { const q = ((a % X.nA) + X.nA) % X.nA; if (t - W.rowT[q] >= X.every) rows.push(q); }
    }
    if (!rows.length) return;
    const G = R.wxNow !== undefined ? R.wxNow : rainOf(sim, R, t), d = derived(K), kE = (set.ref || STD).kE, hb = K.hb && RM.near.on && RM.near.hb !== false ? K.hb : null, L = RM.weather.levels;
    /* (the beam's samples: sin, cos and the two-way weight on each beam, low and high) */
    const E = d.es, nE = E.length, sE = d._wxS || (d._wxS = E.map((q          ) => DM.sin(q[0]))), cE = d._wxC || (d._wxC = E.map((q          ) => DM.cos(q[0])));
    const wLo = d._wxL || (d._wxL = E.map((q          ) => elGain(K, q[0], 0) * elGain(K, q[0], 0) * q[1]));
    const wHi = hb ? (d._wxH || (d._wxH = E.map((q          ) => elGain(K, q[0], 0) * hbGain(K, q[0], 0) * q[1]))) : wLo;
    const sLo = wLo.reduce((x        , y        ) => x + y, 0), sHi = wHi.reduce((x        , y        ) => x + y, 0);
    let topMax = 0;
    if (G && G.any) { if (G.uniform) topMax = G.top; else { if (G.topMax == null) { let m = 0; for (const q of G.top) if (q > m) m = q; G.topMax = m; } topMax = G.topMax; } }
    const midEl = ((K.elev.lo + K.elev.hi) / 2) * DEG, sMid = DM.sin(midEl), ka = d.ka;
    for (const a of rows) {
      W.rowT[a] = t; W.rowMax[a] = 0;
      const base = a * nR;
      if (!G || !G.any) { W.lv.fill(0, base, base + nR); continue; }
      const b = (a + .5) * da, sb = DM.sin(b), cb = DM.cos(b);
      let att = 0;
      for (let r = 0; r < nR; r++) {
        const Rs = (r + .5) * X.dr;
        /* the path's attenuation along the beam's middle, built out range cell by range cell */
        const hm = set.z + Rs * sMid + Rs * Rs / (2 * kE);
        rainAt(G, set.x + Rs * sb, set.y - Rs * cb, RA);
        if (RA[0] > 0 && hm < RA[1] && hm < G.fz) att += ka[0] * DM.pow(RA[0], ka[1]) * X.dr / 1000;
        const w = hb && Rs < hb.R ? wHi : wLo, sw = hb && Rs < hb.R ? sHi : sLo;
        let Sz = 0;
        for (let i = 0; i < nE; i++) {
          const rr = Rs * cE[i], h = set.z + Rs * sE[i] + rr * rr / (2 * kE);
          if (h > topMax) break;
          rainAt(G, set.x + rr * sb, set.y - rr * cb, RA);
          if (!(RA[0] > 0) || h > RA[1]) continue;
          Sz += w[i] * (h < G.fz ? zRain(RA[0]) : G.fz <= set.ground + 50 ? zSnow(RA[0]) : .189 * zRain(RA[0]) * dB(-3 * (h - G.fz) / 1000));
        }
        let k = 0;
        if (Sz > 0) { const z = 10 * DM.log10(Sz / sw) - 2 * att; while (k < L.length && z >= L[k]) k++; }
        W.lv[base + r] = k; if (k > W.rowMax[a]) W.rowMax[a] = k;
      }
    }
    let mx = 0; for (let a = 0; a < X.nA; a++) if (W.rowMax[a] > mx) mx = W.rowMax[a];
    W.max = mx; W.t = t;
  }

  /* ---- the radar in a battle ----------------------------------------------------------------------------------------- */

  function ensure(sim     )      {
    return sim.radar || (sim.radar = { sets: [], chaff: [], prev: {}, streams: {}, t: -1, serial: 0, chaffSerial: 0, objSerial: 0, pruned: 0, placed: false, targets: [],
      stats: { looks: 0, detections: 0, plots: 0, ssr: 0, falseAlarms: 0, tracks: 0, lost: {} } });
  }
  /* The battle's record of what its radars saw (looks, detections, plots, replies, false alarms, tracks, the looks lost
     by cause), or null with no radar. */
  P.radarStats = function (         )      { return this.radar ? this.radar.stats : null; };
  /* A set of a kind placed at x, y (world metres: off the map is as good as on it), its aerial `h` over the ground there
     (the kind's when not given), for a side. opts.axis: a sector set's middle bearing (rad); opts.aim: a held set's first
     look {az, el} (rad); opts.id. */
  P.radarPlace = function (           kind        , x        , y        , opts      )      {
    const K = KINDS[kind]; if (!K) return null;
    const R = ensure(this), o = opts || {}, h = o.h ?? K.h, g = hAt(this, x, y);
    const set      = {
      id: o.id || kind + ':' + (++R.serial), kind, K, x, y, ground: g, h, z: g + h, team: o.team ?? 0, label: o.label || K.label,
      az0: o.az0 || 0, axis: o.axis || 0, aim: o.aim ? { az: o.aim.az, el: o.aim.el } : null, cue: null, lastLook: -1e9, made: this.time || 0,
      plots: [], tracks: [], trackSerial: 0, zmap: new Map(),
      log: { looks: 0, det: 0, plots: 0, ssr: 0, fa: 0, tracks: 0, dropped: 0, lost: {}                           },
    };
    /* (On station) a set on a moving mount (opts.mount: anything carrying the battle's fields of an aircraft in `p`, as
       aew.ts's aircraft do: x, y, z, vx, vy, vz, angle, pitch, roll) is where its mount is at each scan, its beam turning
       with the airframe, and does not see its own aircraft (`own`, the mount's id as the radar's targets name it) */
    if (o.mount) { set.mount = o.mount; set.own = o.own || null; mountRead(this, set); set.psi0 = set.psi; }
    R.sets.push(set);
    return set;
  };
  /* (On station) a mounted set taken to where its mount is now: its place, its aerial's height over the ground under it,
     its velocity, its airframe's attitude, and its heading (clockwise from north: the battle's angle, east 0, a quarter
     turn on) */
  function mountRead(sim     , set     )       {
    const p = set.mount.p; if (!p || !Number.isFinite(p.x)) return;
    set.x = p.x; set.y = p.y; set.z = p.z; set.ground = hAt(sim, p.x, p.y); set.h = Math.max(1, p.z - set.ground);
    set.vel = [p.vx || 0, p.vy || 0, p.vz || 0]; set.yaw = p.angle || 0; set.pitch = p.pitch || 0; set.roll = p.roll || 0;
    set.psi = wrapA((p.angle || 0) + Math.PI / 2);
  }
  /* The battle's radar, made if need be (for a test bed and the measuring tools). */
  P.radarOn = function (         ) { return ensure(this); };
  /* (a marked test bed) a chaff cloud let go at x, y, z: one cartridge's worth (RM.chaff) unless opts.sigma says */
  P.radarChaff = function (           x        , y        , z        , opts      )      {
    const R = ensure(this), o = opts || {};
    const c = { id: 'chaff:' + (++R.chaffSerial), x, y, z, t0: this.time, sigma: o.sigma ?? RM.chaff.sigma, vx: 0, vy: 0, vz: -RM.chaff.fall };
    R.chaff.push(c);
    return c;
  };

  /* A chaff cloud (RM.chaff, EST): one cartridge of the RR-170 class, its dipoles cut for the band it is to hide in,
     blooms to about 60 m^2 there in under a second, its echo then falling as the cloud thins (90 s), falling at half a
     metre a second and drifting with the wind; it reaches 5 m across at once and grows 2 m a second. */
  RM.chaff = { sigma: 60, bloom: .7, life: 90, fall: .5, r0: 5, grow: 2, gone: 240 };
  /* (7.102) IFF, the military identification. Every side's aircraft carries a transponder that answers its own side's
     coded challenge and nobody else's (an enemy aircraft's never answers ours). It answers only while it has power and
     its aircraft is not lost; and its crew must have set the day's code: `wrong` of crews in a hundred have not (EST),
     and their aircraft answer with a reply the interrogator reads as bad. Which crews, by each aircraft's own name and
     the day, never the battle's dice. A small drone carries none. */
  RM.iff = RM.iff || { on: true, wrong: .03 };
  /* (S2) the switches of what S2 added, each on: the air's bending (off, the standard 4/3 everywhere), birds and vehicles
     as echoes, and the gain held down near the field (the sensitivity time control and the high beam); the weather's is
     RM.weather.on */
  RM.refraction = RM.refraction || { on: true };
  RM.birds = RM.birds || { on: true };
  RM.vehicles = RM.vehicles || { on: true };
  RM.near = RM.near || { on: true };
  const chaffSigma = (c     , t        ) => { const a = t - c.t0; return a < 0 ? 0 : c.sigma * (1 - DM.exp(-a / RM.chaff.bloom)) * DM.exp(-a / RM.chaff.life); };
  const chaffR = (c     , t        ) => RM.chaff.r0 + RM.chaff.grow * Math.max(0, t - c.t0);

  /* ---- what is in the sky ------------------------------------------------------------------------------------------- */

  /* Every flying thing the battle has, with where it is, how it is moving, its frame (nose and up) and its echo table:
     the jets and the old passes (sim.aircraft), the helicopters (sim.rotors), the drones, the transports over a drop,
     the recovery and casualty helicopters, and chaff. `squawk` is a transponder's code: the field's own aircraft
     airborne, squawking what the tower gave them (the callsign stands for it); emergency, 7700. (Identification friend
     or foe is the jets' side, U6.)
     A thing's velocity is the battle's own where the battle keeps one (a jet's flight state, a drone's), else worked
     from where it was at the last run. Aircraft the battle gives no id of their own (the extraction's helicopter, the
     aftermath's) are known by the object itself: each is given a serial of this battle's the first time it is seen, so
     that a later one never takes an earlier one's name, its last place or its echo's stream. */
  /* (On the scope, S3) A transponder: what it answers the interrogator with, and whether it can answer at all.
     It answers only while it has power. On the jets the battle has, it is fed from the generators' bus: a generator
     turns while its engine runs, and the F-16's emergency power unit takes the bus for the ten minutes its fuel lasts
     once no engine does (airframe.ts hydStep starts it: af.epuAt). The battery is kept for what the pilot needs to get
     out and down, not the transponder (EST, for all five types: the A-10 and the Su-25 have no emergency generator).
     So a jet whose engines have all stopped falls silent to the interrogator, and the radar has only its echo.
     The code: the field's own aircraft airborne answer with the code the tower gave them (the callsign stands for it);
     the special codes are the pilot's to set, as he declares:
       7700  an emergency: the field's no-brakes approach (PAN, airbase.ts declare: sim.airbase.crash, not a practice
             one); a jet hit and going home ("HIT, ... RETURNING TO BASE", airframe.ts af.home); a jet lost whose pilot
             could still call MAYDAY (af.lost, unless it was lost because he was dead or out cold);
       7600  his radio has failed (p.radioFail). Nothing in the battle fails an aircraft's radio yet: the code is
             here for the day something does, and for a marked test bed.
     A flapless approach (airbase.ts fault 'flaps') is an abnormal one, not an emergency: no code changes for it.
     Nothing here is read by the battle; the tower's strips read the same answer (airbase-tower.ts). */
  function powered(sim     , p     )          {
    const af = p.af && p.af.owner === p ? p.af : null;
    if (!af) return true;
    for (const k in af.eng) if (af.eng[k].run) return true;
    return af.epuAt != null && sim.time - af.epuAt <= 600;
  }
  /* (Review) A jet's own emergency lasts while it is in the air: a jet hit and sent home declares until she is down and
     stopped (airframe.ts af.homeDown, the time she was; af.home itself is never cleared, so without this a jet hit once
     squawked 7700 on every flight after, and the tower kept her an emergency on her stand all day), and a lost jet until
     it has met the ground (af.crashed). */
  function emergencyOf(sim     , p     )                {
    const AIR = sim.airbase, af = p.af && p.af.owner === p ? p.af : null;
    if (AIR && AIR.crash && AIR.crash.kind !== 'practice' && AIR.crash.p === p) return '7700';
    if (af && af.lost && !af.crashed && !/pilot is (dead|out)/.test(af.lost.why)) return '7700';
    if (af && af.home && af.homeDown == null && !af.lost) return '7700';
    if (p.radioFail) return '7600';
    return null;
  }
  /* {code, sq, on}: the code it answers with (null: it does not answer), the special code it is set to, and whether
     it has power. A helicopter (rotors.ts) keeps its transponder while it flies (its electrics are not modelled). */
  function transponder(sim     , p     )                                                          {
    const rotor = !!p.type && p.type.rotorR != null, on = rotor ? true : powered(sim, p);
    const up = rotor ? (p.h || 0) > .5 : !!p.fm && !p.fm.gnd;
    const code = p.based && up && on ? p.callsign : null;
    return { code, sq: code ? emergencyOf(sim, p) : null, on };
  }

  /* (7.102) an aircraft's IFF: the side it answers to, whether it has power, and whether its crew set the day's code */
  function hashU(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return (n >>> 0) / 4294967296; }
  function iffOf(sim     , o     , key        , on         )                                                     {
    const side = o && (o.team === 0 || o.team === 1) ? o.team : null;
    const day = sim.atlas && sim.atlas.when && Number.isFinite(sim.atlas.when.t) ? Math.floor(sim.atlas.when.t / 86400) : 0;
    return { side, on: side != null && on, set: hashU('iff:' + key + ':' + day + ':' + (sim.operationSeed ?? sim.seed ?? 0)) >= RM.iff.wrong };
  }
  const OBJ_ID = new WeakMap                ();
  function idOf(R     , o     , pre        )         {
    if (o.id != null) return pre + o.id;
    let k = OBJ_ID.get(o);
    if (!k) { k = pre + '#' + (++R.objSerial); OBJ_ID.set(o, k); }
    return k;
  }
  function gather(sim     , R     )        {
    const out        = R.targets; out.length = 0;
    const t = sim.time, AIR = sim.airbase, AF = Sim.airframeModel || {}, RT = Sim.rotorModel || {};
    const add = (o     ) => {
      const pv = R.prev[o.id];
      if (!o.v) o.v = pv && t > pv[3] ? [(o.x - pv[0]) / (t - pv[3]), (o.y - pv[1]) / (t - pv[3]), (o.z - pv[2]) / (t - pv[3])] : [0, 0, 0];
      out.push(o);
    };
    for (const p of sim.aircraft || []) {
      if (!p || p.gone || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      const F = p.fm, z = Number.isFinite(p.z) ? p.z : hAt(sim, p.x, p.y) + 120, X = transponder(sim, p);
      const J = iffOf(sim, p, 'a:' + p.id, X.on && !(p.af && p.af.lost));
      add({ id: 'a:' + p.id, kind: 'jet', x: p.x, y: p.y, z, yaw: p.angle || 0, pitch: p.pitch || 0, roll: p.roll || 0,
        v: F && Number.isFinite(F.vx) ? [F.vx, F.vy, F.vz || 0] : null, echo: (AF.echo && AF.echo[p.model]) || ECHO.jet, hub: 0,
        squawk: X.code, sq: X.sq, em: !!X.sq, iffSide: J.side, iffOn: J.on, iffSet: J.set });
    }
    for (const h of sim.rotors || []) {
      if (!h || h.state === 'GONE' || h.state === 'WAITING' || !Number.isFinite(h.x)) continue;
      const E = (RT.echo && RT.echo[h.kind]) || ECHO.helo, turning = h.state !== 'PARKED' && h.state !== 'DOWN' && !(h.spin != null && h.spin < .2);
      const z = (sim.rotorBase ? sim.rotorBase(h) : hAt(sim, h.x, h.y) + (h.h || 0)) + 2;
      const X = transponder(sim, h);
      const J = iffOf(sim, h, 'r:' + h.id, h.state !== 'DOWN' && h.state !== 'HIT');
      add({ id: 'r:' + h.id, kind: 'helo', x: h.x, y: h.y, z, yaw: h.angle || 0, pitch: h.pitch || 0, roll: h.roll || 0, v: null, echo: E, hub: turning ? E.hub || 0 : 0,
        squawk: X.code, sq: X.sq, em: !!X.sq, iffSide: J.side, iffOn: J.on, iffSet: J.set });
    }
    const D = sim.drones;
    if (D && D.list) for (const d of D.list) {
      if (d.state === 'GONE' || d.state === 'DOWN' || !Number.isFinite(d.x)) continue;
      /* (a drone whose link is lost flies on as it was pointed without its velocity kept: worked from its places) */
      const v = d.state !== 'LOST' && Number.isFinite(d.vx) ? [d.vx, d.vy, Number.isFinite(d.vz) ? d.vz : 0] : null;
      add({ id: idOf(R, d, 'd:'), kind: 'drone', x: d.x, y: d.y, z: d.z || 0, yaw: d.heading || 0, pitch: 0, roll: 0, v, echo: ECHO[d.kind] || ECHO.isr, hub: 0, squawk: null, em: false });
    }
    const A = sim.airborne;
    if (A && A.aircraft) for (const a of A.aircraft) {
      if (!a || a.state === 'GONE' || !Number.isFinite(a.x)) continue;
      const id = idOf(R, a, 'p:'), J = iffOf(sim, a, id, true);
      add({ id, kind: 'transport', x: a.x, y: a.y, z: Number.isFinite(a.z) ? a.z : hAt(sim, a.x, a.y) + 180, yaw: a.angle || 0, pitch: 0, roll: 0, v: null, echo: ECHO.transport, hub: 0, squawk: null, em: false,
        iffSide: J.side, iffOn: J.on, iffSet: J.set });
    }
    /* (On station) the battle's own Wings aircraft on station (aew.ts), flown by their forces: a transport's echo and its
       dome's (the dome's lens adds most seen from the side and from above and below, EST) */
    for (const w of sim.aew || []) {
      const p = w && w.p;
      if (!p || w.gone || !Number.isFinite(p.x)) continue;
      const J = iffOf(sim, w, 'w:' + w.id, true);
      add({ id: 'w:' + w.id, kind: 'transport', x: p.x, y: p.y, z: p.z, yaw: p.angle || 0, pitch: p.pitch || 0, roll: p.roll || 0, v: [p.vx || 0, p.vy || 0, p.vz || 0],
        echo: ECHO.dome, hub: 0, squawk: null, em: false, iffSide: J.side, iffOn: J.on, iffSet: J.set });
    }
    /* (One rotor, and from One fleet 7.194 always: a mission's record of an aircraft is not an aircraft; the aircraft is
       one of sim.rotors, above) */
    /* (S2) the battle's flocks in the air (birds.js), as they fly: perched, feeding or gone off the map, a flock is not
       in the sky */
    if (RM.birds.on) for (const f of sim.birds || []) {
      if (!f || !f.at || f.state === 'PERCHED' || f.state === 'FEEDING' || f.state === 'AWAY' || !Number.isFinite(f.at.x)) continue;
      const v = f.vel || { x: 0, y: 0, z: 0 };
      add({ id: 'b:' + f.id, kind: 'bird', bird: f.kind, n: f.n, x: f.at.x, y: f.at.y, z: Math.max(f.at.z || 0, hAt(sim, f.at.x, f.at.y) + .3), yaw: f.heading || 0, pitch: 0, roll: 0,
        v: [v.x || 0, v.y || 0, v.z || 0], echo: birdEcho(f.kind, f.n), hub: 0, squawk: null, em: false });
    }
    /* (S2) its vehicles on the ground, standing or moving (their speed from where they were) */
    if (RM.vehicles.on) for (const v of sim.vehicles || []) {
      if (!v || v.editorRemoved || v.removed || !Number.isFinite(v.x) || !Number.isFinite(v.y)) continue;
      add({ id: 'v:' + v.id, kind: 'vehicle', x: v.x, y: v.y, z: hAt(sim, v.x, v.y) + (v.h || 2.5) / 2, yaw: v.angle || 0, pitch: 0, roll: 0, v: null, echo: vehicleEcho(v), hub: 0, squawk: null, em: false,
        r0: Math.hypot(v.w || 5, v.d || 2.5) / 2 + .5 });
    }
    for (const c of R.chaff) {
      const w = sim.windAt ? sim.windAt(c.x, c.y, Math.max(1, c.z - hAt(sim, c.x, c.y)), t) : (sim.wind || { x: 0, y: 0 });
      c.vx = w.x || 0; c.vy = w.y || 0;
      add({ id: c.id, kind: 'chaff', x: c.x, y: c.y, z: c.z, yaw: 0, pitch: 0, roll: 0, v: [c.vx, c.vy, c.vz], echo: null, hub: 0, squawk: null, em: false, chaff: c });
    }
    for (const o of out) R.prev[o.id] = [o.x, o.y, o.z, t];
    /* What has left the sky is forgotten a minute after it was last there (long enough that a helicopter waiting on its
       pad keeps its own): its last place and its echo's streams, so the record does not grow with every drone and
       every chaff cloud the battle has ever had. */
    if (t - R.pruned > 10) {
      R.pruned = t;
      const gone = new Set        ();
      for (const id in R.prev) if (t - R.prev[id][3] > 60) { gone.add(id); delete R.prev[id]; }
      if (gone.size) for (const k in R.streams) { const i = k.indexOf('|'); if (i >= 0 && gone.has(k.slice(i + 1))) delete R.streams[k]; }
    }
    return out;
  }

  /* ---- one look -------------------------------------------------------------------------------------------------------- */

  /* The line from the aerial to a target over the battle's ground, on the 4/3 earth: a point of the ground at d along
     the way stands g - d^2 / 2kE against a flat frame, and the target is hidden if any of it rises above the straight
     line to the target. A slope s = (height - aerial) / d for each, so the test is s_ground > s_target. Inside the map
     every 25 m (the battle's ground has features that small); past it every 300 m (the datum, and the world's ground
     when it comes). Also, along the same bearing, whether the ground in the target's range cell (at ground range Dg,
     before or beyond her: cellRange) is seen (its echo competes only if it is) and its grazing; and the ground under
     the target. */
  const PROF = { inMap: 25, outside: 300 };
  /* (S2: kE the set's effective earth's radius, the air's, 4/3 of the earth's in the standard atmosphere) */
  function profile(sim     , set     , tx        , ty        , tz        , D        , Dg        , kE         = KE)      {
    const z0 = set.z, ux = (tx - set.x) / D, uy = (ty - set.y) / D, W = sim.map ? sim.map.w : 0, H = sim.map ? sim.map.h : 0;
    const sT = (tz - D * D / (2 * kE) - z0) / D, far = Math.max(D, Dg);
    let sMax = -Infinity, sMaxG = -Infinity, blocked = false, d = Math.min(PROF.inMap, D / 2);
    while (d < far - 2) {
      const x = set.x + ux * d, y = set.y + uy * d, s = (hAt(sim, x, y) - d * d / (2 * kE) - z0) / d;
      if (d < D - 2) { if (s > sMax) sMax = s; if (s > sT) { blocked = true; break; } }
      if (d < Dg && s > sMaxG) sMaxG = s;
      d += x >= 0 && y >= 0 && x <= W && y <= H ? PROF.inMap : PROF.outside;
    }
    const gD = hAt(sim, tx, ty);
    let seen = false, sG = 0, gx = NaN, gy = NaN;
    if (!blocked && Dg > 0) {
      gx = set.x + ux * Dg; gy = set.y + uy * Dg; sG = (hAt(sim, gx, gy) - Dg * Dg / (2 * kE) - z0) / Dg;
      seen = sG >= sMaxG - 1e-5;
    }
    return { blocked, sT, sMax, gD, sG, gx, gy, Dg, seen, psi: Math.max(1e-4, -sG) };
  }
  /* The ground in a target's own range cell. A set measures range, so the ground that competes with a target is the
     ground at her slant range Rs along her bearing: under her for a low one, beyond her for a high one (a jet 3 km up
     and 3 km out shares her cell with the ground 4.2 km out). Its ground range Dg solves Dg^2 + h(Dg)^2 = Rs^2, h the
     ground's height there below the aerial on the 4/3 earth; three passes from Dg = Rs settle it to well under a
     metre. -1 when no ground lies at that range (a target nearer than the aerial is high). */
  function cellRange(sim     , set     , Rs        , b        , kE         = KE)         {
    const sb = DM.sin(b), cb = DM.cos(b);
    let Dg = Rs;
    for (let i = 0; i < 3; i++) {
      const h = hAt(sim, set.x + Dg * sb, set.y - Dg * cb) - Dg * Dg / (2 * kE) - set.z, q = Rs * Rs - h * h;
      if (q <= 1) return -1;
      Dg = Math.sqrt(q);
    }
    return Dg;
  }
  /* The ground's mirror between an aerial h1 and a target h2 (m over the mirror's ground) d apart along the ground, on
     the 4/3 earth (Kerr's two rays over a sphere, in Blake's form). The point of the bounce, d1 from the aerial, is
     the root between 0 and d of the cubic 2 d1^3 - 3 d d1^2 + (d^2 - 2 kE (h1 + h2)) d1 + 2 kE h1 d = 0:
         p = (2 / sqrt 3) sqrt(kE (h1 + h2) + d^2 / 4),   phi = acos(2 kE d (h1 - h2) / p^3),   d1 = d / 2 + p cos((phi + pi) / 3)
     (over a flat earth this is d h1 / (h1 + h2)). Over the curve each end stands lower over the plane that touches the
     sphere at the bounce, h' = h - d_i^2 / 2kE; the grazing there is psi = h1' / d1; the two ways differ by
     2 h1' h2' / d; and a curved mirror spreads what it returns, by the divergence factor
         Dv = (1 + 2 d1 d2 / (kE d psi))^(-1/2).
     So toward the horizon h' and psi go to nothing, the two ways come into step, and with the mirror's turn of phase they
     cancel (what the flat earth's 2 h1 h2 / d never shows). Null when the bounce is past either end's horizon. */
  function mirrorPoint(h1        , h2        , d        , kE         = KE)      {
    const p = 2 / Math.sqrt(3) * Math.sqrt(kE * (h1 + h2) + d * d / 4);
    const c = Math.max(-1, Math.min(1, 2 * kE * d * (h1 - h2) / (p * p * p)));
    const d1 = d / 2 + p * DM.cos((DM.acos(c) + Math.PI) / 3), d2 = d - d1;
    const h1e = h1 - d1 * d1 / (2 * kE), h2e = h2 - d2 * d2 / (2 * kE);
    if (!(d1 > 0 && d2 > 0 && h1e > 0 && h2e > 0)) return null;
    const psi = h1e / d1, Dv = 1 / Math.sqrt(1 + 2 * d1 * d2 / (kE * d * psi));
    return { d1, d2, h1e, h2e, psi, Dv, diff: 2 * h1e * h2e / d };
  }
  /* The part of a straight line inside the map (Liang and Barsky), or null: nothing stands off the map to be in the way. */
  function clip(sim     , a     , b     )      {
    const W = sim.map ? sim.map.w : 0, H = sim.map ? sim.map.h : 0;
    let t0 = 0, t1 = 1;
    const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x], [dx, W - a.x], [-dy, a.y], [dy, H - a.y]]) {
      if (p === 0) { if (q < 0) return null; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    const at = (t        ) => ({ x: a.x + dx * t, y: a.y + dy * t, z: a.z + (b.z - a.z) * t });
    return [at(t0), at(t1)];
  }

  const pdOf = (T        , s        ) => DM.exp(-T / (1 + Math.max(0, s)));
  /* (S2) a flat earth's radius, for the ground along a trapped ray: the duct carries it round the curve */
  const FLAT = 1e15;

  /* ---- (On station) a look from the air ------------------------------------------------------------------------------ */

  /* The ground's echo a square metre for a set that looks down on it: the constant-gamma law above, and near the vertical
     the glint of facets tilted toward the aerial (Kirchhoff's quasi-specular return of ground whose facets have an rms
     slope s: rho^2 e^(-cot^2 psi / 2 s^2) / (2 s^2)), which a set on the ground never meets. */
  function sigma0Air(G     , psi        , lambda        )         {
    const s = sigma0(G, psi, lambda), sl = G.sl || .15, sp = DM.sin(psi);
    if (!(G.rho > 0) || sp < .5) return s;
    const ct = DM.cos(psi) / sp;
    return s + G.rho * G.rho * DM.exp(-ct * ct / (2 * sl * sl)) / (2 * sl * sl);
  }
  /* The ground range at which a ray of slant range Rr from an aerial h over the ground meets it, on the air's earth
     (D^2 + (h + D^2 / 2kE)^2 = Rr^2, three passes); nothing inside the aerial's own height. */
  function groundRange(Rr        , h        , kE        )         {
    if (!(Rr > h)) return 0;
    let D = Math.sqrt(Rr * Rr - h * h);
    for (let i = 0; i < 3; i++) { const v = h + D * D / (2 * kE), q = Rr * Rr - v * v; D = q > 0 ? Math.sqrt(q) : 0; }
    return D;
  }
  /* a direction's elevation over the dome's own plane: the airframe's up (A.U, the battle's frame) against it */
  const domeEl = (A     , ux        , uy        , uz        ) => asin(Math.max(-1, Math.min(1, ux * A.U[0] + uy * A.U[1] + uz * A.U[2])));
  /* The two-way azimuth pattern over a patch of ground `wid` radians wide whose middle lies `off` from the beam: the main
     lobe's Gaussian squared, exp(-a x^2) with a = 2 x 2.773 / az^2, summed across the patch (sqrt(pi / a) / 2 times the
     difference of the error functions at its edges), and the far sidelobes' level squared across its width. Times the
     patch's area a radian, it is the ground the set hears through that patch. (`skip`: the main lobe's part left out,
     for the target's own range, whose beam is the cell the look counts by itself.) */
  function azPatch(d     , off        , wid        , skip         )         {
    const a = 2 * 2.773 / (d.az * d.az), sa = Math.sqrt(a), x1 = off - wid / 2, x2 = off + wid / 2;
    const main = skip ? 0 : Math.sqrt(Math.PI / a) / 2 * (erfc(x1 * sa) - erfc(x2 * sa));
    return main + d.air.sl * d.air.sl * wid;
  }
  /* The ground that comes back in a target's range gate and Doppler filter at one of the set's rates (k). At a high rate
     the gate is open to every range that differs from the target's by a whole number of the rate's clean range Ru, so the
     ground on each such ring round the aircraft (from straight under it to its horizon) comes back with the target's
     echo. The filters sort it by Doppler: ground at azimuth alpha from the aircraft's track on a ring seen at depression
     eps closes at V cos(alpha) cos(eps) - vz sin(eps), and the processing has taken the beam's own ground (cmb) off every
     filter so that it sits at nothing. A patch is heard with the target only where it lands in the target's filter (c, a
     filter's width dv about it, at c and its folds a rate's span either side); the iso-Doppler line crosses each ring at
     two azimuths, mirror images about the track, and each patch is heard through the aerial's gain toward it: its far
     sidelobes, or its main lobe for a ring in the beam's own direction (the beam's ground from other ranges, folded in),
     and its beam in elevation toward that ring through the dome as the airframe holds it. */
  function ringClutter(sim     , set     , K     , d     , Rs        , b        , c        , cmb        , A     , kE        , k        , steer         = 0)         {
    const D2 = d.air, Ru = D2.Ru[k], span = D2.spans[k], dv = D2.dvF, h = set.h, vp = set.vel || [0, 0, 0];
    const Vh = Math.hypot(vp[0], vp[1]), vz = vp[2], chi = Vh > .1 ? bearing(vp[0], vp[1]) : (set.psi || 0);
    const Rhor = Math.sqrt(h * h + 2 * kE * h), R0 = ((Rs % Ru) + Ru) % Ru, half = d.cell / 2;
    let sum = 0;
    for (let n = Math.max(0, Math.ceil((h - half - R0) / Ru)); ; n++) {
      const Rk = R0 + n * Ru;
      if (Rk > Rhor) break;
      const own = Math.abs(Rk - Rs) < Ru / 2;
      const Da = groundRange(Rk - half, h, kE), Db = groundRange(Rk + half, h, kE), Dk = groundRange(Rk, h, kE);
      const perRad = (Db * Db - Da * Da) / 2;
      if (!(perRad > 0)) continue;
      const se = Math.min(1, (h + Dk * Dk / (2 * kE)) / Math.max(1, Rk)), ce = Math.sqrt(Math.max(0, 1 - se * se));
      const psi = Math.max(1e-4, asin(se) - Dk / kE), vmax = Vh * ce, R4 = Rk * Rk * Rk * Rk;
      for (let m = -1; m <= 1; m++) {
        /* the ground's closing speed (before the processing's offset) in the middle of the filter at this fold */
        const raw = c + m * span + cmb + vz * se;
        let lo        , hi        ;
        if (vmax < 1e-3) { if (Math.abs(raw) > dv / 2) continue; lo = -1; hi = 1; }
        else { lo = (raw - dv / 2) / vmax; hi = (raw + dv / 2) / vmax; if (lo >= 1 || hi <= -1) continue; lo = Math.max(-1, lo); hi = Math.min(1, hi); }
        const a1 = DM.acos(hi), a2 = DM.acos(lo), wid = a2 - a1, mid = (a1 + a2) / 2;
        if (!(wid > 0)) continue;
        for (let side = -1; side <= 1; side += 2) {
          const az = wrapA(chi + side * mid), off = ((az - b + Math.PI) % TAU + TAU) % TAU - Math.PI;
          const sa = DM.sin(az), ca = DM.cos(az), gE = elGain(K, domeEl(A, sa * ce, -ca * ce, -se) - steer);
          const s0 = sigma0Air(groundOf(sim, set.x + Dk * sa, set.y - Dk * ca), psi, d.lambda);
          sum += D2.c1c * d.G0 * d.G0 * gE * gE * azPatch(d, off, wid, own) * perRad * s0 / R4;
        }
      }
    }
    return sum;
  }
  /* the chance that at least m of n intervals each see the target, each with its own chance (each interval taken as
     independent: the record's figure, for saying why a look was lost; the look itself draws them together) */
  function pdM(ps          , m        )         {
    let a = [1];
    for (const p of ps) { const nx = new Array(a.length + 1).fill(0); for (let j = 0; j < a.length; j++) { nx[j] += a[j] * (1 - p); nx[j + 1] += a[j] * p; } a = nx; }
    let s = 0; for (let j = m; j < a.length; j++) s += a[j];
    return s;
  }

  /* A look by an airborne set (K.air) at one target at time t. The radar equation as a ground set's, with what changes
     when the aerial flies:
       THE DOME     the target's elevation is taken over the dome's own plane, which tilts with the airframe: banked, it
                    looks down on the low wing's side and up on the high side (the beam is shaped to look down, so a
                    target near the horizon on the low side can fall under it: 'tilt').
       DOPPLER      the aircraft's own speed moves everything's Doppler: the ground in the beam closes at V cos(beta)
                    cos(eps) and the processing takes that off every filter; a target sits in the filters at the
                    aircraft's closing on it less its own radial speed less that, and is in the notch only if it moves
                    over the ground no faster along the line of sight than the notch's half width, as for a set on the
                    ground; the beam's own ground spreads more in Doppler the more the beam looks across the track (the
                    beam's width of azimuths each closing at its own speed: 0.3 V az sin beta, Nathanson's).
       ITS RATES    each of the three rates is one coherent interval of the dwell: the target's echo, eclipsed if it comes
                    back while the set is sending; the ground on every ring the rate folds into the gate (ringClutter);
                    the target's Doppler folded into the rate's span (a target whose speed folds onto the ground's
                    Doppler at one rate is blind at that rate: a blind speed).
       DETECTION    the echo's power for the scan drawn once (Swerling 1), and each interval's output from it and its own
                    noise (the Rician sum of a steady signal and noise), against the interval's threshold; a plot needs
                    two of the three, which is also what gives it one range.
     Nothing on the ground's zero channel: the ground in the beam is at the processing's nothing, and a target there with
     it is not seen. */
  function lookAir(sim     , R     , set     , tg     , t        , chaffs       )      {
    const K = set.K, d = derived(K), D2 = d.air, ref = set.ref || STD, kE = ref.kE;
    const dx = tg.x - set.x, dy = tg.y - set.y, D = Math.max(1, Math.hypot(dx, dy)), dz = tg.z - set.z;
    const Rs = Math.hypot(D, dz), b = bearing(dx, dy), el = DM.atan((tg.z - D * D / (2 * kE) - set.z) / D);
    const res      = { set: set.id, of: tg.id, kind: tg.kind, t, R: Rs, D, az: b, el, det: false, cause: null, snr: 0, sinr: 0, pd: 0, H: 1, cnr: 0, chaff: 0, F4: 1, sigma: 0, ssr: false, air: true };
    const ssrIn = !!(K.ssr && tg.squawk && Rs < K.ssr.range);
    if (Rs > K.range && !ssrIn) { res.cause = 'range'; return res; }
    const P0 = profile(sim, set, tg.x, tg.y, tg.z, D, Rs > K.range ? -1 : cellRange(sim, set, Rs, b, kE), kE);
    if (P0.blocked) {
      const hr = Math.max(0, set.z), ht = Math.max(0, tg.z);
      res.cause = D > Math.sqrt(2 * kE * hr) + Math.sqrt(2 * kE * ht) ? 'horizon' : 'masking';
      return res;
    }
    if (sim.rotorLine) {
      const r0 = tg.r0 || 0, back = r0 > 0 ? Math.max(0, 1 - r0 / Rs) : 1;
      const seg = clip(sim, { x: set.x, y: set.y, z: set.z }, { x: set.x + dx * back, y: set.y + dy * back, z: set.z + dz * back });
      if (seg && Math.hypot(seg[1].x - seg[0].x, seg[1].y - seg[0].y) > 1 && !sim.rotorLine(seg[0], seg[1])) { res.cause = 'masking'; res.solid = true; return res; }
    }
    const st = streamOf(sim, R, set.id + '|' + tg.id);
    if (ssrIn && uni(st) < K.ssr.clean) res.ssr = true;
    /* (7.102) the military challenge, on the same line: our own aircraft's transponder answers it, one way, if it has
       power; a crew that set the wrong code answers wrongly; an enemy's never answers. Read as the civil reply is read:
       a reply is a plot of its own even where the echo is lost. */
    if (K.iff && RM.iff.on && tg.iffSide != null && tg.iffSide === set.team && tg.iffOn && Rs < K.iff.range && uni(st) < K.iff.clean) {
      res.iff = tg.iffSet ? 'valid' : 'invalid'; res.ssr = true;
    }
    if (Rs > K.range) { res.cause = 'range'; res.ssrOnly = true; return res; }
    /* the echo toward this aerial */
    const ux = -dx / Rs, uy = -dy / Rs, uz = -dz / Rs;
    let sigma        ;
    if (tg.kind === 'chaff') sigma = chaffSigma(tg.chaff, t);
    else { const Ax = FL.axes(tg.yaw, tg.pitch, tg.roll); sigma = echoToward(tg.echo, Ax.F, Ax.U, ux, uy, uz) + (tg.hub || 0); }
    res.sigma = sigma;
    /* the dome as the airframe holds it: the line's elevation over the dome's plane, and the tilt that puts on this line */
    const A = FL.axes(set.yaw || 0, set.pitch || 0, set.roll || 0), lz = dz - D * D / (2 * kE), ln = Math.hypot(dx, dy, lz);
    const eD0 = domeEl(A, dx / ln, dy / ln, lz / ln), stab = (K.stab || 0) * DEG, steer = Math.max(-stab, Math.min(stab, eD0 - el));
    /* (the array's elevation steering takes up to `stab` of the tilt on the beam's line; every direction is then seen
       through the pattern moved by that same steering) */
    const eD = eD0 - steer, gT = elGain(K, eD), dE = eD - el;
    res.eD = eD; res.tilt = eD0 - el;
    /* the ground's mirror, as a ground set's (its image arriving at the bounce's depression, through the dome) */
    let F2 = 1;
    let Mp = mirrorPoint(Math.max(.5, set.h), Math.max(.5, tg.z - P0.gD), D, kE);
    if (Mp) { const gR0 = hAt(sim, set.x + dx / D * Mp.d1, set.y + dy / D * Mp.d1); Mp = mirrorPoint(Math.max(.5, set.z - gR0), Math.max(.5, tg.z - gR0), D, kE); }
    if (Mp) {
      const Gm = groundOf(sim, set.x + dx / D * Mp.d1, set.y + dy / D * Mp.d1);
      if (Gm.rho > 0) {
        const q = 2 * Math.PI * Gm.sh * DM.sin(Mp.psi) / d.lambda;
        const rho = Mp.Dv * Math.min(1, Gm.rho * DM.exp(-2 * q * q) * Math.sqrt(elGain(K, -(Mp.psi + Mp.d1 / kE) + dE) / Math.max(1e-6, gT)));
        F2 = 1 + rho * rho - 2 * rho * DM.cos(TAU * Mp.diff / d.lambda);
      }
    }
    res.F4 = F2 * F2;
    const R4 = Rs * Rs * Rs * Rs;
    const G = R.wxNow !== undefined ? R.wxNow : rainOf(sim, R, t);
    const att = G && G.any ? 2 * rainPath(G, set, b, D, tg.z, kE, d.ka) : 0, L = dB(-att);
    if (att > 0) res.att = att;
    /* one interval's signal to noise */
    const snr1 = D2.c1c * d.G0 * d.G0 * gT * gT * sigma * res.F4 / R4 * L;
    /* where it sits in the filters: the aircraft's closing on its line, less its own radial speed over the ground, less
       the beam's own ground's closing (which the processing has put at nothing) */
    const v = tg.v, vr = -(v[0] * ux + v[1] * uy + v[2] * uz), vp = set.vel || [0, 0, 0];
    const cpT = (vp[0] * dx + vp[1] * dy + vp[2] * dz) / Rs;
    const ec = P0.Dg > 0 && Number.isFinite(P0.sG) ? DM.atan(P0.sG) : el;
    const Vh = Math.hypot(vp[0], vp[1]), cb = Vh > .1 ? (vp[0] * dx + vp[1] * dy) / (D * Vh) : 0, sb = Math.sqrt(Math.max(0, 1 - cb * cb));
    const cmb = Vh * cb * DM.cos(ec) + vp[2] * DM.sin(ec);
    const c = cpT - vr - cmb;
    /* the beam's own ground in the target's cell: its echo, and its spread in Doppler (the wind in its trees, the dome's
       turning, and the beam's width of azimuths across the track) */
    let cnr0 = 0, sv = 1;
    if (P0.seen) {
      const psiC = Math.max(1e-4, DM.atan(-P0.sG) - P0.Dg / kE);
      let s0 = 0, spread = 0;
      for (const k of [-1, 0, 1]) {
        const a = b + k * d.az / 3, Gk = groundOf(sim, set.x + P0.Dg * DM.sin(a), set.y - P0.Dg * DM.cos(a));
        s0 += sigma0Air(Gk, psiC, d.lambda) / 3; spread += Gk.spread / 3;
      }
      const gC = elGain(K, eD + (ec - el)), area = P0.Dg * d.az * d.cell / Math.max(.2, DM.cos(psiC));
      const w = sim.windAt ? sim.windAt(P0.gx, P0.gy, 10, t) : (sim.wind || { x: 0, y: 0 });
      sv = Math.hypot(.05 + spread * Math.hypot(w.x || 0, w.y || 0), d.scanV, .3 * Vh * d.az * sb);
      cnr0 = D2.c1c * d.G0 * d.G0 * gC * gC * s0 * area / R4 * L;
    }
    /* the rain in its cell (its Doppler the target's place moved by their radial speeds' difference) */
    let rainC = 0, rVm = 0, rSv = 1;
    if (G && G.any) {
      const Wc = rainCell(sim, G, set, Rs, b, t, kE, (e        ) => elGain(K, e + dE), 0, true);
      if (Wc) { rainC = Wc.C * (D2.c1c / d.c1) * L; rVm = Wc.vm; rSv = Wc.sv; res.wx = { C: rainC, vm: Wc.vm, sv: Wc.sv, dBZ: Wc.dBZ }; }
    }
    /* chaff in the same cell, in the target's filter if its radial speed is within a filter's width of hers */
    let chM = 0;
    for (const c0 of chaffs) {
      if (c0.id === tg.id) continue;
      const cx = c0.x - set.x, cy = c0.y - set.y, cd = Math.hypot(cx, cy), cz = c0.z - set.z, cR = Math.hypot(cd, cz), r = chaffR(c0.chaff, t);
      if (Math.abs(cR - Rs) > d.cell / 2 + r) continue;
      const ca = Math.abs(((bearing(cx, cy) - b + Math.PI) % TAU + TAU) % TAU - Math.PI);
      if (ca > d.az / 2 + r / cR) continue;
      const cl = cz - cd * cd / (2 * kE), cn = Math.hypot(cd, cl), gc = elGain(K, domeEl(A, cx / cn, cy / cn, cl / cn) - steer);
      const cvr = -(c0.v[0] * -cx / cR + c0.v[1] * -cy / cR + c0.v[2] * -cz / cR), cR4 = cR * cR * cR * cR;
      const raw = D2.c1c * d.G0 * d.G0 * gc * gc * chaffSigma(c0.chaff, t) / cR4 * L;
      chM += Math.abs(cvr - vr) < D2.dvF ? raw : raw / d.I;
    }
    /* each rate's interval */
    const nP = K.prfs.length, sinrs           = [], notch            = [], share           = [], gnd           = [], wxs           = [], cf           = [];
    for (let k = 0; k < nP; k++) {
      const span = D2.spans[k], f = ((c + span / 2) % span + span) % span - span / 2, inN = Math.abs(f) < K.vn;
      const pri = 1 / K.prfs[k], te = (2 * Rs / C) % pri, bl = K.tau + (K.blank || 0);
      const ov = Math.max(0, Math.min(te + K.tau, bl) - te) + Math.max(0, te + K.tau - pri), sh = Math.max(0, 1 - ov / K.tau);
      const u = Math.abs(f), lo = Math.max(K.vn, u - D2.dvF / 2);
      const left = cnr0 > 0 ? Math.max(1 / d.I, (erfc(lo / (sv * Math.SQRT2)) - erfc((u + D2.dvF / 2) / (sv * Math.SQRT2))) / 2) : 0;
      const ground = cnr0 * left + ringClutter(sim, set, K, d, Rs, b, f, cmb, A, kE, k, steer);
      const wx = rainC > 0 ? rainC * Math.max(1 / d.I, shareIn(f - D2.dvF / 2, f + D2.dvF / 2, f + vr - rVm, rSv)) : 0;
      gnd.push(ground); wxs.push(wx); notch.push(inN); share.push(sh); cf.push(f);
      sinrs.push(inN ? 0 : snr1 * sh / (1 + ground + chM + wx));
    }
    /* the scan's echo, once; each interval's output against its threshold; two of three */
    const X = -DM.ln(1 - uni(st));
    let hits = 0;
    for (let k = 0; k < nP; k++) {
      if (notch[k]) continue;
      const s = X * sinrs[k], g1 = gauss(st), g2 = gauss(st), a = Math.sqrt(2 * s) + g1, y = (a * a + g2 * g2) / 2;
      if (y > D2.Tth) hits++;
    }
    const pOf = (f                       ) => pdM(sinrs.map((_s        , k        ) => notch[k] ? 0 : DM.pow(D2.pc, 1 / (1 + Math.max(0, f(k))))), K.m);
    const sorted = sinrs.slice().sort((a2        , b2        ) => b2 - a2);
    Object.assign(res, { snr: snr1, sinr: sorted[Math.min(sorted.length - 1, K.m - 1)], vr, c, cf, inNotch: notch.every(Boolean), notches: notch.filter(Boolean).length,
      cnr: cnr0, ground: gnd, chaff: chM, eclipse: share, gT, pd: pOf((k) => sinrs[k]), det: hits >= K.m, hits });
    if (!res.det) {
      if (res.inNotch) res.cause = 'notch';
      else if (res.pd >= .5) res.cause = 'fade';
      else {
        const gL = elGain(K, el);
        const opts                          = [
          ['clutter', pOf((k) => snr1 * share[k] / (1 + chM + wxs[k]))],
          ['eclipse', pOf((k) => snr1 / (1 + gnd[k] + chM + wxs[k]))],
          ['tilt', gL > gT * 1.05 ? pOf((k) => sinrs[k] * (gL * gL) / (gT * gT)) : 0],
          ['lobe', res.F4 < 1 ? pOf((k) => sinrs[k] / res.F4) : 0],
          ['chaff', chM > 0 ? pOf((k) => snr1 * share[k] / (1 + gnd[k] + wxs[k])) : 0],
          ['weather', wxs.some((x        ) => x > 0) || L < 1 ? pOf((k) => snr1 / L * share[k] / (1 + gnd[k] + chM)) : 0]];
        opts.sort((a2, c2) => c2[1] - a2[1]);
        /* (no one of them alone, but all of them together: the tilt, the mirror, the eclipse, the ground and the weather
           each took a share and none was enough by itself: 'several'; with all of them gone and still too faint, its range) */
        const all = pOf(() => snr1 / L * (gL > gT ? (gL * gL) / (gT * gT) : 1) / (res.F4 < 1 ? res.F4 : 1));
        res.cause = opts[0][1] >= .5 ? opts[0][0] : all >= .5 ? 'several' : 'range';
      }
    }
    return res;
  }

  /* A look by one set at one target at time t (the moment its beam is on it): what it would see, and whether it did.
     Returns null when the target is not in the set's cover at all (outside a sector, outside a held beam, or a held
     beam with nowhere to point). With `batch`, a look inside the notch is left for zeroDecide to settle with
     everything else its cell held on this pass (scan does that); without, it is settled at once, alone. */
  function look(sim     , R     , set     , tg     , t        , chaffs       , batch        )      {
    if (set.K.air) return lookAir(sim, R, set, tg, t, chaffs);
    const K = set.K, d = derived(K);
    /* (S2) the air this set's rays bend in: its effective earth (4/3 of the earth's off the atlas) */
    const ref = set.ref || STD, kE = ref.kE;
    const dx = tg.x - set.x, dy = tg.y - set.y, D = Math.max(1, Math.hypot(dx, dy)), dz = tg.z - set.z;
    const Rs = Math.hypot(D, dz), b = bearing(dx, dy), el = DM.atan((tg.z - D * D / (2 * kE) - set.z) / D);
    const res      = { set: set.id, of: tg.id, kind: tg.kind, t, R: Rs, D, az: b, el, det: false, cause: null, snr: 0, sinr: 0, pd: 0, H: 1, cnr: 0, chaff: 0, F4: 1, sigma: 0, ssr: false };
    /* a held beam sees only what is near where it points, and with nowhere to point it looks at nothing (asked before
       the range, so that a held set's looks lost to range are only those in its beam); a sector set sees what is in
       its sector */
    let gAz = 1;
    if (K.scan === 'held') {
      const A = set.aim; if (!A) return null;
      const off = Math.abs(((b - A.az + Math.PI) % TAU + TAU) % TAU - Math.PI);
      if (off > 2 * d.az || Math.abs(el - A.el) > 2 * d.el) return null;
      gAz = azGain(K, off);
    }
    if (K.scan === 'sector' && (el / DEG < K.elev.lo - K.elev.edge || el / DEG > K.elev.top + K.elev.edge)) return null;
    /* past its made-to range the primary sees nothing; an interrogator on the mount, whose question and answer each go
       one way (R^2, not R^4), asks to its own range, past the primary's */
    const ssrIn = !!(K.ssr && tg.squawk && Rs < K.ssr.range);
    if (Rs > K.range && !ssrIn) { res.cause = 'range'; return res; }
    let P0 = profile(sim, set, tg.x, tg.y, tg.z, D, Rs > K.range ? -1 : cellRange(sim, set, Rs, b, kE), kE);
    /* (S2) a duct: the aerial and the target both in one that holds this set's wave, so the earth's curve hides nothing
       its trapped rays reach (the ground still does: the same line over a flat earth); or one in it and one out, at a
       ray's angle the duct turns back. elT: the line's elevation at the target's end, looking back. */
    const elT = DM.atan((set.z - tg.z - D * D / (2 * kE)) / D);
    const DL = set.ducts ? ductLook(set, set.h, tg.z - P0.gD, Rs, el, elT) : null;
    let trapped = false;
    if (DL && DL.both && P0.blocked) {
      const Pf = profile(sim, set, tg.x, tg.y, tg.z, D, Rs > K.range ? -1 : cellRange(sim, set, Rs, b, FLAT), FLAT);
      if (!Pf.blocked) { P0 = Pf; trapped = true; }
    }
    if (DL) res.duct = trapped ? 'trapped' : DL.both ? 'in' : 'hole';
    if (P0.blocked) {
      const hr = Math.max(0, set.z), ht = Math.max(0, tg.z);
      res.cause = D > Math.sqrt(2 * kE * hr) + Math.sqrt(2 * kE * ht) ? 'horizon' : 'masking';
      return res;
    }
    /* the battle's buildings, trees and vehicles between, by its one line in the air (only the part over the map). (S2)
       A thing the line counts as solid itself (a vehicle) is met at its own side: the line stops that far short of
       its middle (tg.r0), or every vehicle hid itself. */
    if (sim.rotorLine) {
      const r0 = tg.r0 || 0, back = r0 > 0 ? Math.max(0, 1 - r0 / Rs) : 1;
      const seg = clip(sim, { x: set.x, y: set.y, z: set.z }, { x: set.x + dx * back, y: set.y + dy * back, z: set.z + dz * back });
      if (seg && Math.hypot(seg[1].x - seg[0].x, seg[1].y - seg[0].y) > 1 && !sim.rotorLine(seg[0], seg[1])) { res.cause = 'masking'; res.solid = true; return res; }
    }
    /* the interrogator's question, answered by a transponder in line of sight (the same line), read clean most times */
    const st = streamOf(sim, R, set.id + '|' + tg.id);
    if (ssrIn && uni(st) < K.ssr.clean) res.ssr = true;
    if (Rs > K.range) { res.cause = 'range'; res.ssrOnly = true; return res; }
    /* the echo toward this aerial */
    const ux = -dx / Rs, uy = -dy / Rs, uz = -dz / Rs;
    let sigma        ;
    if (tg.kind === 'chaff') sigma = chaffSigma(tg.chaff, t);
    else { const A = FL.axes(tg.yaw, tg.pitch, tg.roll); sigma = echoToward(tg.echo, A.F, A.U, ux, uy, uz) + (tg.hub || 0); }
    res.sigma = sigma;
    /* the ground's mirror: over smooth open ground a low target's echo comes back by two ways, straight and off the
       ground, and the two add or cancel by their difference in path (mirrorPoint, on the air's earth):
           F^2 = 1 + (Dv rho)^2 - 2 Dv rho cos(2 pi diff / lambda)
       rho the mirror of the ground at the bounce, by its kind, at the grazing there (its roughness spoiling it), times
       how much less the aerial gives the image below the ground than the target above it; Dv the curve's spreading.
       The heights are taken over the ground at the bounce: found first over the ground at each end, then again over
       the ground where the first bounce fell. (S2) A ducted look's power is the duct's (ductLook); a look through a
       duct's top at a shallow angle keeps what the hole lets by; a look within the horizon with both ends in a duct
       has the larger of the duct's trapped power and the two ways (review: close in the trapped rays are the free-space
       ones, so adding the two counted them twice; far out the duct's is the larger by far). */
    const aimEl = set.aim ? set.aim.el : 0, gT = elGain(K, el, aimEl);
    let F2 = 1;
    if (!trapped) {
      let Mp = mirrorPoint(Math.max(.5, set.h), Math.max(.5, tg.z - P0.gD), D, kE);
      if (Mp) { const gR0 = hAt(sim, set.x + dx / D * Mp.d1, set.y + dy / D * Mp.d1); Mp = mirrorPoint(Math.max(.5, set.z - gR0), Math.max(.5, tg.z - gR0), D, kE); }
      if (Mp) {
        const Gm = groundOf(sim, set.x + dx / D * Mp.d1, set.y + dy / D * Mp.d1);
        if (Gm.rho > 0) {
          const q = 2 * Math.PI * Gm.sh * DM.sin(Mp.psi) / d.lambda;
          const rho = Mp.Dv * Math.min(1, Gm.rho * DM.exp(-2 * q * q) * Math.sqrt(elGain(K, -Mp.psi, aimEl) / gT));
          F2 = 1 + rho * rho - 2 * rho * DM.cos(TAU * Mp.diff / d.lambda);
        }
      }
    }
    if (DL) F2 = trapped ? DL.F2 : DL.both ? Math.max(F2, DL.F2) : F2 * DL.F2;
    res.F4 = F2 * F2;
    /* (S2) near the field: the receiving beam (the high beam inside its range) and the sensitivity time control's
       (R / R_stc)^4 on everything the receiver hears, which leaves its own noise where it was. (Review) Each has its
       own switch under RM.near, so that what each removes can be measured apart. */
    const near = RM.near.on, stcOn = near && RM.near.stc !== false;
    const hb = near && RM.near.hb !== false && K.hb && Rs < K.hb.R ? K.hb : null;
    const gRx = (e        ) => hb ? hbGain(K, e, aimEl) : elGain(K, e, aimEl);
    const gR = hb ? gRx(el) : gT;
    const stc = stcOn && d.stcR > 0 && Rs < d.stcR ? DM.pow(Rs / d.stcR, 4) : 1;
    const R4 = Rs * Rs * Rs * Rs, G2 = d.G0 * d.G0 * gT * gR * gAz * gAz;
    /* (S2) the weather: the path's two-way loss through the rain, and the rain in its own cell (review: the battle's
       rain as the scan made it for its own time, R.wxNow, so a run across a minute's turn builds one grid, not three) */
    const G = R.wxNow !== undefined ? R.wxNow : rainOf(sim, R, t);
    const att = G && G.any ? 2 * rainPath(G, set, b, D, tg.z, kE, d.ka) : 0, L = dB(-att);
    const snr0 = d.c1 * G2 * sigma * res.F4 / R4;
    const snr = snr0 * stc * L;
    /* its radial speed (positive going away): inside the notch or out of it */
    const v = tg.v, vr = -(v[0] * ux + v[1] * uy + v[2] * uz), inNotch = Math.abs(vr) < K.vn;
    /* the ground in its cell: sigma0 times the cell's area (the range cell by the beam's width there), averaged over
       three points across the beam; its gain the aerial's toward that ground. Through the Doppler filters what is left
       of it is what falls in the target's own filter (its radial speed, a filter's width of 2 vn about it, and none of
       the filter below vn, which is the zero channel's) of the
       ground's spectrum, a Gaussian about zero whose spread sv the wind (blowing trees) and the aerial's own turning
       give it: (erfc(max(vn, |vr| - vn) / (sv sqrt 2)) - erfc((|vr| + vn) / (sv sqrt 2))) / 2, and never less than 1 / I (the
       filters' sidelobes and the set's own instability). A jet closing fast has the ground's echo far from hers; one
       beaming just outside the notch has its tail in her filter. (The set's blind speeds, where the Doppler folds over
       at lambda PRF / 2, are taken as filled by its staggered repetition, as an ASR-9's two rates fill them.) */
    let cnr = 0, cnr0 = 0;
    if (P0.seen) {
      /* (the cell's ground at Dg, the target's slant range; its trees blowing in the battle's one wind there, at about
         their crowns' height) */
      let s0 = 0, spread = 0;
      for (const k of [-1, 0, 1]) {
        const a = b + k * d.az / 3, gx = set.x + P0.Dg * DM.sin(a), gy = set.y - P0.Dg * DM.cos(a), Gk = groundOf(sim, gx, gy);
        s0 += sigma0(Gk, P0.psi, d.lambda) / 3; spread += Gk.spread / 3;
      }
      const ge = DM.atan(P0.sG), area = P0.Dg * d.az * d.cell, Gc2 = d.G0 * d.G0 * elGain(K, ge, aimEl) * gRx(ge) * gAz * gAz;
      const w = sim.windAt ? sim.windAt(P0.gx, P0.gy, 10, t) : (sim.wind || { x: 0, y: 0 });
      const wind = Math.hypot(w.x || 0, w.y || 0), sv = Math.hypot(.05 + spread * wind, d.scanV);
      const u = Math.abs(vr), lo = Math.max(K.vn, u - K.vn), left = Math.max(1 / d.I, (erfc(lo / (sv * Math.SQRT2)) - erfc((u + K.vn) / (sv * Math.SQRT2))) / 2);
      /* (a trapped look's ground comes back the same way: the duct's power both ways) */
      cnr0 = d.c1 * Gc2 * s0 * area / R4 * stc * L * (trapped ? res.F4 : 1);
      cnr = cnr0 * left;
    }
    /* (S2) the rain in its cell, through the Doppler filters: the share of its spectrum (mean vm, spread sv) in the
       target's filter (vr - vn to vr + vn, less what of that is the zero channel's -vn to vn), never under 1 / I; in
       the zero channel, its share inside the notch */
    let rainF = 0, rain0 = 0;
    if (G && G.any) {
      const W = rainCell(sim, G, set, Rs, b, t, kE, gRx, aimEl, true);
      if (W) {
        const C = W.C * gAz * gAz * stc * L, lo = vr - K.vn, hi = vr + K.vn;
        const inZ = shareIn(Math.max(lo, -K.vn), Math.min(hi, K.vn), W.vm, W.sv);
        rainF = C * Math.max(1 / d.I, shareIn(lo, hi, W.vm, W.sv) - inZ);
        rain0 = C * shareIn(-K.vn, K.vn, W.vm, W.sv);
        Object.assign(res, { wx: { C, vm: W.vm, sv: W.sv, dBZ: W.dBZ } });
      }
    }
    if (att > 0) res.att = att;
    if (stc < 1) res.stc = stc;
    if (hb) res.hb = true;
    /* chaff in the same cell (within half a range cell and half a beam, its cloud's size allowed for): through the
       Doppler filters it masks a target only if its radial speed (the wind's and its fall) is within a filter's width
       of the target's (two notch half-widths, EST), else it is down by the filters' sidelobes (1 / I); in the zero
       channel, only if it too is inside the notch */
    let chM = 0, chZ = 0;
    for (const c of chaffs) {
      if (c.id === tg.id) continue;
      const cx = c.x - set.x, cy = c.y - set.y, cd = Math.hypot(cx, cy), cz = c.z - set.z, cR = Math.hypot(cd, cz), r = chaffR(c.chaff, t);
      if (Math.abs(cR - Rs) > d.cell / 2 + r) continue;
      const ca = Math.abs(((bearing(cx, cy) - b + Math.PI) % TAU + TAU) % TAU - Math.PI), ce = DM.atan((cz - cd * cd / (2 * kE)) / cd);
      if (ca > d.az / 2 + r / cR) continue;
      const cvr = -(c.v[0] * -cx / cR + c.v[1] * -cy / cR + c.v[2] * -cz / cR), cR4 = cR * cR * cR * cR;
      const raw = d.c1 * d.G0 * d.G0 * elGain(K, ce, aimEl) * gRx(ce) * gAz * gAz * chaffSigma(c.chaff, t) / cR4 * (cR < d.stcR && stcOn ? DM.pow(cR / d.stcR, 4) : 1) * L;
      chM += Math.abs(cvr - vr) < 2 * K.vn ? raw : raw / d.I;
      chZ += Math.abs(cvr) < K.vn ? raw : raw / d.I;
    }
    Object.assign(res, { snr, vr, inNotch, cnr: inNotch ? cnr0 : cnr, chaff: inNotch ? chZ : chM, H: inNotch ? 0 : 1 });
    if (!inNotch) {
      /* The Doppler channel. Swerling 1: this scan's echo-plus-noise out of the integrator is exponential about
         1 + SINR (in the noise's units); it is a detection if it crosses the threshold T = -ln Pfa. The draw is this
         target's own scintillation as this set sees it, so P(y > T) = Pfa^(1 / (1 + SINR)). (S2: the rain is a
         clutter the filters' own thresholds stand on, as a moving-target detector's mean-level thresholds do in
         rain: it deafens the set where it is, and is not itself a plot.) */
      const sinr = snr / (1 + cnr + chM + rainF), y = -(1 + sinr) * DM.ln(1 - uni(st));
      Object.assign(res, { sinr, pd: pdOf(d.T, sinr), y, det: y > d.T });
      if (!res.det) {
        /* why: the echo's own fluctuation if it was likely to be seen; else whichever of the ground, the chaff, the
           mirror's fade, the weather (its echo and its loss on the way) and the gain held down near the field (the
           control and the high beam), taken away alone, would have made it likely; else its range */
        if (res.pd >= .5) res.cause = 'fade';
        else {
          const snrN = snr / stc * (gT / gR), k2 = 1 / stc;
          const opts                          = [['clutter', pdOf(d.T, snr / (1 + chM + rainF))], ['chaff', pdOf(d.T, snr / (1 + cnr + rainF))],
            ['lobe', res.F4 < 1 ? pdOf(d.T, snr / res.F4 / (1 + cnr + chM + rainF)) : 0],
            ['weather', rainF > 0 || L < 1 ? pdOf(d.T, snr / L / (1 + (cnr + chM) / L)) : 0],
            ['near', stc < 1 || hb ? pdOf(d.T, snrN / (1 + (cnr + chM + rainF) * k2)) : 0]];
          opts.sort((a, c2) => c2[1] - a[1]);
          res.cause = opts[0][1] >= .5 ? opts[0][0] : 'range';
        }
      }
    } else {
      /* The zero-velocity channel (the moving-target detector's: Lincoln Laboratory's MTD, and the ASR-9 after it). What
         is inside the notch is looked at unfiltered, the target with its cell's ground, against a map of what that cell
         has returned scan by scan (its ground, and anything that stood in it): see zeroDecide. A jet crossing square
         to the beam over clean ground is seen; the same over farmland or woodland, where the ground's echo in its cell
         is as strong as hers, is lost; a jet parked on the apron or a hovering helicopter is learnt into the map within
         a scan or two and is not seen after. The key is the cell: its range cell and its beam's width of bearing. (S2:
         the rain's share inside the notch is part of the cell's return, which the map learns as it learns the ground.) */
      const speed = Math.hypot(v[0], v[1], v[2]), per = periodOf(K), ext = (d.cell + Rs * d.az) / 2;
      /* (for a set's first map memory only: the scans she has already stood through in this cell, had the set been
         watching, from how long she has been in it, its size over her speed; standing, all of them) */
      const before = speed > 1e-6 ? Math.floor(ext / speed / per) * per : Infinity;
      res.zc = { key: Math.round(Rs / d.cell) + ':' + Math.round(b / d.az), cnr0: cnr0 + rain0, wx: rain0, snrN: stc < 1 || hb ? snr / stc * (gT / gR) : null, chZ, hist: 1 - DM.exp(-before / (RM.mapScans * per)), st };
      res.zero = true;
      if (batch) batch.push(res); else zeroDecide(set, [res]);
    }
    return res;
  }

  /* The zero-velocity channel's map and its test (the moving-target detector's: Lincoln Laboratory's MTD, and the
     ASR-9 after it). Each cell's map M is a running mean of what the whole cell returned, updated once a pass of the
     beam:
         M+ = M + (C - M) (1 - e^(-period / tau)),     tau = mapScans periods
     C the cell's whole return on this pass: its ground, every target in it inside the notch, and the chaff in it (once).
     A cell no target was in on a pass held its ground alone, so between passes the map has come down toward that
     ground, scan by scan: M = C0 + (M - C0) e^(-(gap - period) / tau). The test is against the map from before this
     pass: the cell is a detection if its output, exponential about 1 + C, passes T (1 + M), so a newcomer stands out
     only until the map has learnt it. Two still things in one cell are one return, and one learnt map. A set placed
     with the battle has been running all day: a cell it first meets in its first memory already holds what has stood
     in it, as long as each has stood there; after that, a new cell holds its ground. */
  function zeroDecide(set     , list       )       {
    const K = set.K, d = derived(K), per = periodOf(K), tau = RM.mapScans * per, learn = 1 - DM.exp(-per / tau), Z = set.zmap;
    const cells = new Map               ();
    for (const r of list) { const g = cells.get(r.zc.key); if (g) g.push(r); else cells.set(r.zc.key, [r]); }
    for (const [key, g] of cells) {
      const t = g[0].t;
      let C0 = 0, tgs = 0, chSelf = 0, chNear = 0;
      for (const r of g) {
        C0 = Math.max(C0, r.zc.cnr0);
        if (r.kind === 'chaff') chSelf += r.snr; else { tgs += r.snr; chNear = Math.max(chNear, r.zc.chZ); }
      }
      const hold = tgs + Math.max(chSelf, chNear);
      let m = Z.get(key), M        ;
      if (!m) {
        let L = C0;
        if (t - set.made < tau) for (const r of g) L += r.snr * r.zc.hist;
        m = { L, L0: L, C: 0, t: -Infinity }; Z.set(key, m);
      }
      if (t - m.t < per / 2) { M = m.L0; m.C += hold; }                   /* the same pass, met again in the next run */
      else {
        M = m.t === -Infinity ? m.L : C0 + (m.L - C0) * DM.exp(-Math.max(0, t - m.t - per) / tau);
        m.L0 = M; m.C = C0 + hold;
      }
      m.L = m.L0 + (m.C - m.L0) * learn; m.t = t;
      const C = m.C;
      for (const r of g) {
        const z = r.zc, sinr = r.snr / (1 + z.cnr0 + z.chZ + M), y = -(1 + C) * DM.ln(1 - uni(z.st)), pd = DM.exp(-d.T * (1 + M) / (1 + C));
        Object.assign(r, { sinr, pd, y, map: M, det: y > d.T * (1 + M) });
        if (!r.det) r.cause = pd >= .5 ? 'fade' : pdOf(d.T, r.snr) >= .5 ? (z.chZ > z.cnr0 && z.chZ > M - z.cnr0 ? 'chaff' : (z.wx || 0) > z.cnr0 - (z.wx || 0) ? 'weather' : 'notch') : z.snrN != null && pdOf(d.T, z.snrN) >= .5 ? 'near' : 'range';
        z.st = null;
      }
    }
  }

  /* ---- plots and tracks -------------------------------------------------------------------------------------------------- */

  /* A look's plot: what the set measured, with its errors. The thermal error of a range or angle measured on an echo
     of signal to noise S: about the cell (or the beam) over sqrt(2 S) (1.6 sqrt(2 S) for an angle split across the
     beam), on top of the grain of its measuring, a uniform error of grain / sqrt 12. A two-dimensional set's range is the
     slant range, drawn on the ground as if it lay there (as every 2D display does). Height: a 3D set's from its
     elevation; the secondary's from the transponder's pressure height, in hundreds of feet (Mode C). */
  function plotOf(sim     , R     , set     , tg     , r     )      {
    const K = set.K, d = derived(K), st = streamOf(sim, R, set.id), S = Math.max(1, r.sinr);
    const both = r.det && r.ssr, viaSsr = !r.det && r.ssr;
    const useSsr = both || viaSsr, Q = useSsr ? K.ssr : K;
    const sR = useSsr ? Math.hypot(Q.rq / Math.sqrt(12), 8) : Math.hypot(d.cell / Math.sqrt(2 * S), K.rq / Math.sqrt(12));
    const sA = useSsr ? Q.aq * DEG / 2 : Math.hypot(d.az / (1.6 * Math.sqrt(2 * S)), K.aq * DEG / Math.sqrt(12));
    const Rm = r.R + sR * gauss(st), am = wrapA(r.az + sA * gauss(st));
    const p      = { t: r.t, R: Rm, az: am, kind: both ? 'both' : viaSsr ? 'ssr' : 'pri', code: useSsr ? tg.squawk : null, em: useSsr ? !!tg.em : false, sq: useSsr ? tg.sq || null : null, alt: null, z: null, snr: toDB(r.sinr), _of: tg.id,
      iff: r.iff || null };
    let ground = Rm;
    if (K.dims === 3 && r.det) {
      const sE = Math.hypot((d.el || d.az) / (1.6 * Math.sqrt(2 * S)), K.aq * DEG / Math.sqrt(12)), em = r.el + sE * gauss(st);
      ground = Rm * DM.cos(em); p.z = set.z + Rm * DM.sin(em) + ground * ground / (2 * KE); p.el = em;
    }
    if (useSsr) p.alt = Math.round(tg.z * FT / 100) * 100;
    p.x = set.x + ground * DM.sin(am); p.y = set.y - ground * DM.cos(am);
    return p;
  }

  /* The track-while-scan: each plot goes to the track whose place it is nearest, of those expecting it, inside its gate
     (three of the errors either side, and room for a 3 g turn since its last plot; a new track's gate is how far the
     fastest thing could have gone); a plot with no track begins one. A track is an alpha-beta filter: its place moves
     a share alpha of the way to the plot and its speed a share beta of the miss over the time since:
         x+ = x- + alpha (z - x-)        v+ = v + beta (z - x-) / dt
     and so, for a set that measures it, is her height, with its own climb or descent: a height filtered without its
     rate would lag a descending aircraft by vz dt (1 - alpha) / alpha, and talk one truly on the glide path down as
     above it. It is firm after three plots, coasts on its speed through a scan without one, and is dropped after the set's
     `coast` scans without one (a tentative track after two). Its quality is the run of its recent scans, hit or miss. */
  const TWS = { alpha: .5, beta: .25, vmax: 350, amax: 30, keep: 8, firm: 3 };
  function periodOf(K     )         { return K.scan === 'held' ? 1 / K.rate : K.scan === 'sector' ? K.period / 2 : K.period; }
  function toTrack(R     , set     , p     )       {
    const K = set.K, per = periodOf(K), sig = Math.max(30, Math.hypot(K.rq, p.R * K.az * DEG / 3));
    let best      = null, bd = Infinity;
    for (const T of set.tracks) {
      if (T.t >= p.t - per * .5) continue;                         /* already given its plot this scan */
      const dt = p.t - T.t, px = T.x + T.vx * dt, py = T.y + T.vy * dt;
      const gate = T.hits < 2 ? Math.max(3 * sig, TWS.vmax * dt) : 3 * sig + .5 * TWS.amax * dt * dt + (T.code && p.code === T.code ? 2000 : 0);
      if (T.code && p.code && T.code !== p.code) continue;
      const dd = Math.hypot(p.x - px, p.y - py);
      if (dd < gate && dd < bd) { bd = dd; best = T; }
    }
    if (!best) {
      const T      = { n: ++set.trackSerial, x: p.x, y: p.y, vx: 0, vy: 0, z: p.z, vz: 0, alt: p.alt, code: p.code, em: p.em, sq: p.sq, ssrT: p.code ? p.t : -1e9, t: p.t, born: p.t, hits: 1, miss: 0, due: p.t + per * 1.5,
        state: 'new', q: .3, hist: [[p.x, p.y]], via: p.kind, _of: p._of };
      /* (7.102) its IFF: the last reply and when, how many scans it has been asked in, and where it was first seen */
      if (set.K.iff) { T.iff = p.iff || null; T.iffT = p.iff ? p.t : -1e9; T.asked = 1; T.fx = p.x; T.fy = p.y; }
      set.tracks.push(T); set.log.tracks++; R.stats.tracks++;
      return;
    }
    const T = best, dt = Math.max(1e-3, p.t - T.t), px = T.x + T.vx * dt, py = T.y + T.vy * dt;
    if (T.hits === 1) { T.vx = (p.x - T.x) / dt; T.vy = (p.y - T.y) / dt; T.x = p.x; T.y = p.y; }
    else {
      const rx = p.x - px, ry = p.y - py;
      T.x = px + TWS.alpha * rx; T.y = py + TWS.alpha * ry; T.vx += TWS.beta * rx / dt; T.vy += TWS.beta * ry / dt;
    }
    if (p.z != null) {
      if (T.z == null) { T.z = p.z; T.vz = 0; }
      else if (T.hits === 1) { T.vz = (p.z - T.z) / dt; T.z = p.z; }
      else { const pz = T.z + T.vz * dt, rz = p.z - pz; T.z = pz + TWS.alpha * rz; T.vz += TWS.beta * rz / dt; }
    }
    if (p.alt != null) T.alt = p.alt;
    if (p.code) { T.code = p.code; T.em = p.em; T.sq = p.sq; T.ssrT = p.t; }
    if (set.K.iff) { T.asked = (T.asked || 0) + 1; if (p.iff) { T.iff = p.iff; T.iffT = p.t; } }
    T.t = p.t; T.hits++; T.miss = 0; T.due = p.t + per * 1.5; T.via = p.kind; T._of = p._of;
    T.q += (1 - T.q) * .3;
    if (T.state !== 'firm' && T.hits >= TWS.firm) T.state = 'firm';
    else if (T.state === 'coast') T.state = 'firm';
    T.hist.push([T.x, T.y]); if (T.hist.length > TWS.keep) T.hist.shift();
  }
  function trackMisses(R     , set     , t        )       {
    const K = set.K, per = periodOf(K);
    for (let i = set.tracks.length - 1; i >= 0; i--) {
      const T = set.tracks[i];
      while (t > T.due) {
        T.miss++; T.due += per; T.q -= T.q * .3;
        if (T.state === 'firm') T.state = 'coast';
      }
      if (T.state === 'new' ? T.miss >= 2 : T.miss > K.coast) { set.tracks.splice(i, 1); set.log.dropped++; }
    }
  }

  /* ---- the scan -------------------------------------------------------------------------------------------------------- */

  /* Where a set's beam points at t: a turning set's bearing; a sector set's, to and fro across its sector. */
  function beamAt(set     , t        )         {
    const K = set.K;
    /* (On station) a dome turns with the airframe that carries it: its bearing is the airframe's heading and the dome's
       own turn */
    if (K.scan === 'turn' && set.mount) return wrapA(set.az0 + (t - set.made) * TAU / K.period + (set.psi || 0));
    if (K.scan === 'turn') return wrapA(set.az0 + (t - set.made) * TAU / K.period);
    if (K.scan === 'sector') { const ph = (((t - set.made) / K.period) % 1 + 1) % 1, s = ph < .5 ? ph * 2 : 2 - ph * 2; return wrapA(set.axis + (2 * s - 1) * K.half * DEG); }
    return set.aim ? set.aim.az : 0;
  }
  /* When, in (t0, t1], the beam crossed bearing b, or -1. (The steps are short against a turn or a sweep, so the beam
     moves one way within one, but for a sector's turn at its ends, which is looked at as two halves.) */
  function crossed(set     , t0        , t1        , b        )         {
    const K = set.K;
    /* (On station) a mounted dome: from where it pointed at the run's start (the heading then) through the dome's turn and
       the airframe's turn together, at an even rate across the run */
    if (K.scan === 'turn' && set.mount) {
      const w = TAU / K.period, a0 = wrapA(set.az0 + (t0 - set.made) * w + (set.psi0 ?? set.psi ?? 0));
      const dpsi = ((((set.psi ?? 0) - (set.psi0 ?? set.psi ?? 0)) + Math.PI) % TAU + TAU) % TAU - Math.PI, sw = (t1 - t0) * w + dpsi, off = wrapA(b - a0);
      return sw > 0 && (off > 0 && off <= sw || off === 0) ? t0 + (t1 - t0) * off / sw : -1;
    }
    if (K.scan === 'turn') {
      const a0 = beamAt(set, t0), sw = (t1 - t0) * TAU / K.period, off = wrapA(b - a0);
      return off <= sw && off > 0 || off === 0 && sw > 0 ? t0 + off / (TAU / K.period) : -1;
    }
    if (K.scan === 'sector') {
      const half = K.period / 2, k0 = Math.floor((t0 - set.made) / half), k1 = Math.floor((t1 - set.made) / half);
      const parts = k0 === k1 ? [[t0, t1]] : [[t0, set.made + k1 * half], [set.made + k1 * half, t1]];
      for (const [u0, u1] of parts) {
        const a0 = beamAt(set, u0), a1 = beamAt(set, u1 - 1e-9);
        const r0 = ((a0 - set.axis + Math.PI) % TAU + TAU) % TAU - Math.PI, r1 = ((a1 - set.axis + Math.PI) % TAU + TAU) % TAU - Math.PI, rb = ((b - set.axis + Math.PI) % TAU + TAU) % TAU - Math.PI;
        if (Math.abs(rb) > K.half * DEG) return -1;
        if (rb > Math.min(r0, r1) && rb <= Math.max(r0, r1)) return u0 + (u1 - u0) * Math.abs(rb - r0) / Math.max(1e-9, Math.abs(r1 - r0));
      }
    }
    return -1;
  }
  /* Poisson's count for a mean m, by Knuth's product of uniforms, from a stream */
  function poisson(st     , m        )         { const L = DM.exp(-m); let k = 0, p = 1; do { k++; p *= uni(st); } while (p > L && k < 50); return k - 1; }

  const LOOKS        = [];
  /* One run of every set over (R.t, t]. */
  function scan(sim     , R     , t        )       {
    const t0 = R.t < 0 ? t - .05 : R.t;
    if (!(t > t0)) return;
    R.t = t;
    /* (review) the battle's rain once for this run, at its own time: every look and the weather channel read this one
       grid (a look's crossing time lies inside the run, and keying the grid to it had built it two or three times at
       each world minute's turn, swapping the sky's own field back and forth) */
    R.wxNow = rainOf(sim, R, t);
    const tgs = gather(sim, R), chaffs = tgs.filter((x     ) => x.kind === 'chaff'), S = R.stats;
    /* chaff falls and drifts, and is gone when its echo is */
    for (const c of R.chaff) { c.x += c.vx * (t - t0); c.y += c.vy * (t - t0); c.z = Math.max(hAt(sim, c.x, c.y), c.z + c.vz * (t - t0)); }
    R.chaff = R.chaff.filter((c     ) => t - c.t0 < RM.chaff.gone);
    for (const set of R.sets) {
      const K = set.K, d = derived(K);
      /* (On station) a mounted set goes where its aircraft has gone, keeping the heading it had at the run's start */
      if (set.mount) { set.psi0 = set.psi; mountRead(sim, set); }
      /* (S2) the air its rays bend in, worked once a world minute */
      airOf(sim, set, t);
      /* the field's PAR faces the runway in use (its crew turn it for the other end) */
      if (set.follow && sim.airbase) set.axis = set.follow(sim);
      LOOKS.length = 0;
      if (K.scan === 'held') {
        if (t - set.lastLook < 1 / K.rate - 1e-9) { trackMisses(R, set, t); continue; }
        set.lastLook = t;
        /* the beam follows its own track, else where it was cued */
        const T = set.tracks.find((x     ) => x.state !== 'new') || set.tracks[0];
        if (T) { const px = T.x + T.vx * (t - T.t) - set.x, py = T.y + T.vy * (t - T.t) - set.y, gd = Math.hypot(px, py), z = (T.z ?? set.z) - set.z; set.aim = { az: bearing(px, py), el: DM.atan((z - gd * gd / (2 * KE)) / Math.max(1, gd)) }; }
        else if (set.cue) { const px = set.cue.x - set.x, py = set.cue.y - set.y, gd = Math.hypot(px, py), z = set.cue.z - set.z; set.aim = { az: bearing(px, py), el: DM.atan((z - gd * gd / (2 * KE)) / Math.max(1, gd)) }; }
        /* (with neither, and no aim given it, the beam has nowhere to point and looks at nothing) */
        if (set.aim) for (const tg of tgs) LOOKS.push([tg, t]);
      } else {
        for (const tg of tgs) {
          if (set.own && tg.id === set.own) continue;
          const b = bearing(tg.x - set.x, tg.y - set.y), tc = crossed(set, t0, t, b);
          if (tc >= 0) LOOKS.push([tg, tc]);
        }
      }
      const found        = [], done        = [], zero        = [];
      for (const [tg, tc] of LOOKS) {
        /* where it was when the beam was on it */
        const back = t - tc, at = back > 0 ? { ...tg, x: tg.x - tg.v[0] * back, y: tg.y - tg.v[1] * back, z: tg.z - tg.v[2] * back } : tg;
        const r = look(sim, R, set, at, tc, chaffs, zero);
        if (r) done.push([at, r]);
      }
      /* what was inside the notch is settled cell by cell, with everything each cell held on this pass */
      if (zero.length) zeroDecide(set, zero);
      for (const [at, r] of done) {
        set.log.looks++; S.looks++;
        /* (On station) an airborne set's last look at each thing, kept for the teaching overlay (radarTruth): where it
           truly was, whether it was seen and what lost it */
        if (set.mount) (set.seen || (set.seen = new Map())).set(at.id, { t: r.t, det: r.det || r.ssr, cause: r.cause, x: at.x, y: at.y, z: at.z, kind: at.kind });
        if (RM.onLook) RM.onLook(set, at, r);
        if (r.det) { set.log.det++; S.detections++; }
        else { set.log.lost[r.cause] = (set.log.lost[r.cause] || 0) + 1; S.lost[r.cause] = (S.lost[r.cause] || 0) + 1; }
        if (r.ssr) { set.log.ssr++; S.ssr++; }
        if (r.det || r.ssr) found.push([at, r]);
      }
      /* Two echoes in one resolution cell (within half the range cell and half the beam of each other) are one echo
         to the set: a pair in close formation is one plot until they part. The stronger is kept. A transponder's reply
         is its own (each is addressed), so only plain echoes are merged. */
      found.sort((a     , c     ) => c[1].sinr - a[1].sinr);
      const kept        = [];
      for (const [at, r] of found) {
        if (!r.ssr && kept.some(([, q]     ) => Math.abs(q.R - r.R) < d.cell / 2 && Math.abs(((q.az - r.az + Math.PI) % TAU + TAU) % TAU - Math.PI) < d.az / 2)) { set.log.merged = (set.log.merged || 0) + 1; continue; }
        kept.push([at, r]);
      }
      kept.sort((a     , c     ) => a[1].t - c[1].t);
      for (const [at, r] of kept) {
        const p = plotOf(sim, R, set, at, r);
        set.plots.push(p); set.log.plots++; S.plots++;
        toTrack(R, set, p);
      }
      /* false alarms: the cells this run swept, each crossing the threshold on noise alone at the set's Pfa */
      {
        const st = streamOf(sim, R, set.id + '|fa'), share = K.scan === 'turn' ? d.omega * (t - t0) / TAU : K.scan === 'sector' ? d.omega * (t - t0) / (2 * K.half * DEG) : 1;
        const cells = (K.range / d.cell) * (K.scan === 'turn' ? TAU / d.az : K.scan === 'sector' ? 2 * K.half * DEG / d.az : 1);
        const n = poisson(st, cells * share * K.pfa);
        for (let i = 0; i < n; i++) {
          const a = K.scan === 'turn' ? wrapA(beamAt(set, t0) + uni(st) * d.omega * (t - t0)) : beamAt(set, t), Rm = uni(st) * K.range;
          const p = { t, R: Rm, az: a, kind: 'pri', code: null, em: false, alt: null, z: null, snr: toDB(d.T), x: set.x + Rm * DM.sin(a), y: set.y - Rm * DM.cos(a), _of: null };
          set.plots.push(p); set.log.fa++; S.falseAlarms++;
          toTrack(R, set, p);
        }
      }
      trackMisses(R, set, t);
      /* the zero channel's map: a cell not passed with anything in it for ten of its time constants has come down to
         its ground (e^-10), and is let go, once a time constant */
      { const tau = RM.mapScans * periodOf(K); if (t - (set.zPruned || 0) > tau) { set.zPruned = t; for (const [k2, m] of set.zmap) if (t - m.t > 10 * tau) set.zmap.delete(k2); } }
      const keep = periodOf(K) * 3;
      while (set.plots.length && set.plots[0].t < t - keep) set.plots.shift();
      if (set.seen) for (const [k2, v2] of set.seen) if (t - v2.t > keep) set.seen.delete(k2);
      /* (S2) its weather channel, if it has one */
      if (K.wx && RM.weather.on) weatherChannel(sim, R, set, t0, t);
    }
    R.wxNow = undefined;
  }

  /* ---- the airfield's sets ---------------------------------------------------------------------------------------------- */

  /* The airbase (src/airbase.ts) has an airfield surveillance radar and a precision approach radar, sited the way such
     sets are (EST): the surveillance radar on a 17 m tower 240 m north of the runway's centre line, beyond the
     transitional slope (75 + 17 x 7 = 194 m), near the field's middle; the precision radar 150 m north of the centre
     line by the runway's middle, where it can be turned to face either approach, its sector's axis down the approach
     in use. */
  RM.airfield = { on: true, asr: { x: 1500, dy: -240, tower: { foot: 4.2, top: 2.4, under: 2.4, leg: .2, bays: 4, deck: .25, gear: [1.15, 1.15] } },
    par: { x: 1200, dy: -150, shelter: [3, 2.4, 2.6] } };
  /* (Review, one world) The surveillance radar's tower and the precision radar's shelter are the battle's, not only the
     drawing's: steel its men walk round, its sight lines and rounds meet, and its one line in the air (rotorLine) stops
     at. The tower (RM.airfield.asr.tower): four legs leaning in from `foot` square at the ground to `top` at the deck,
     the deck `under` below the aerial's middle, `deck` thick and a little wider than the legs' head, and on it the
     turning gear's pedestal (`gear`: its side and height); a box cannot lean, so each leg is laid as `bays` boxes up its
     lean, `leg` square (EST: a lattice tower's angle legs). The bracing between the legs is drawn and not laid (members
     of a few centimetres that a man ducks through and a sight line mostly passes), and the reflector is not laid (it
     turns, and the battle has no turning solids; it is mesh). The shelter (RM.airfield.par.shelter, w across the set's
     axis, d along it, h high) is laid square to the map: its axis is the approach's, within a degree or two of the
     runway's either way. Laid by the airbase with the rest of its field (airbase.ts airbaseLay), so the men's ways and
     the sight workers have them from the start; the drawing (airbase-fx.js) reads these same figures. */
  RM.fieldWorks = function (sim     )        {
    const AB = Sim.airbaseModel, F = RM.airfield, out        = [];
    if (!AB || !F.on || typeof sim.object !== 'function') return out;
    const Rw = AB.runway;
    const put = (x        , y        , w        , d        , h        , z        , what        ) => {
      const o = sim.object(x, y, w, d, h, 'steel', 300, z); o.fixture = what; o.drawnBy = 'radar'; out.push(o); return o;
    };
    {
      const T = F.asr.tower, x = F.asr.x, y = Rw.y + F.asr.dy, deck = KINDS.asr.h - T.under;
      for (let k = 0; k < 4; k++) {
        const sx = k === 0 || k === 3 ? -1 : 1, sy = k < 2 ? -1 : 1;
        for (let j = 0; j < T.bays; j++) {
          const hw = (T.foot + (T.top - T.foot) * (j + .5) / T.bays) / 2;
          put(x + sx * hw, y + sy * hw, T.leg, T.leg, deck / T.bays, deck * j / T.bays, 'radar tower');
        }
      }
      put(x, y, T.top + .6, T.top + .6, T.deck, deck - T.deck, 'radar tower');
      put(x, y, T.gear[0], T.gear[0], T.gear[1], deck, 'radar tower');
    }
    { const [w, d, h] = F.par.shelter; put(F.par.x, Rw.y + F.par.dy, d, w, h, 0, 'radar shelter'); }
    return out;
  };
  function placeField(sim     , R     )       {
    R.placed = true;
    const AB = Sim.airbaseModel; if (!AB || !RM.airfield.on) return;
    const Rw = AB.runway, F = RM.airfield;
    sim.radarPlace('asr', F.asr.x, Rw.y + F.asr.dy, { id: 'asr', label: 'the field\'s surveillance radar' });
    const par = sim.radarPlace('par', F.par.x, Rw.y + F.par.dy, { id: 'par', label: 'the field\'s precision approach radar' });
    par.follow = (s     ) => { const dir = s.airbase.runway.dir, thx = dir > 0 ? Rw.x0 : Rw.x1; return bearing(thx - dir * 9000 - par.x, Rw.y - par.y); };
    par.axis = par.follow(sim);
  }

  /* ---- what a reader reads ---------------------------------------------------------------------------------------------- */

  /* A set's picture: where it is and where its beam points now, its plots of the last few scans and its tracks, each
     with what the set knows of it and nothing else (not which aircraft it truly is). For the tower's screens. */
  P.radarPicture = function (           id        )      {
    const R = this.radar; if (!R) return null;
    const set = R.sets.find((s     ) => s.id === id); if (!set) return null;
    const K = set.K, t = this.time;
    return {
      id: set.id, kind: set.kind, label: set.label, x: set.x, y: set.y, z: set.z, ground: set.ground, t,
      /* (On station) an airborne set's own: its heading, its aerial's height over the ground and the earth its rays bend
         over (for its horizon), and the side it belongs to */
      air: !!K.air, psi: set.psi ?? null, h: set.h, kE: (set.ref || STD).kE, team: set.team,
      az: beamAt(set, t), period: K.period || 0, scan: K.scan, half: K.half || 0, axis: set.axis, range: K.range, dims: K.dims,
      /* (S2) its weather channel: VIP levels 0 to 6 in cells dr metres deep, nA of them round, range fastest
         (lv[a nR + r]), as it last made them at time t; and the air it sees through (its k, and a duct its aerial is in) */
      weather: set.wx ? { t: set.wx.t, dr: set.wx.dr, nA: set.wx.nA, nR: set.wx.nR, max: set.wx.max, lv: set.wx.lv } : null,
      k: (set.ref || STD).k, duct: set.ducts && set.ducts.length ? { kind: set.ducts[0].kind, top: set.ducts[0].top } : null,
      plots: set.plots.map((p     ) => ({ x: p.x, y: p.y, z: p.z, t: p.t, kind: p.kind, code: p.code, alt: p.alt, em: p.em, sq: p.sq || null })),
      /* (S3) a track keeps the code it was last answered with, and the special code with it: the controller knows who
         it was. Its pressure height is shown only while the replies come (none for two scans: the height is not the
         transponder's any more, and the tag shows none); `ssr` says whether they still come. */
      tracks: set.tracks.filter((T     ) => T.state !== 'new').map((T     ) => {
        const ssr = t - (T.ssrT ?? -1e9) <= 2 * (K.period || 1);
        return { n: T.n, x: T.x, y: T.y, vx: T.vx, vy: T.vy, z: T.z, vz: T.vz, alt: ssr ? T.alt : null, code: T.code, em: !!T.em, sq: T.sq || null, ssr,
          state: T.state, q: T.q, t: T.t, hist: T.hist.map((q          ) => [q[0], q[1]]), via: T.via,
          iff: T.iff || null, iffT: T.iffT ?? null, asked: T.asked || 0, fx: T.fx ?? null, fy: T.fy ?? null };
      }),
    };
  };

  /* (On station) The truth beside an airborne set's picture, for teaching and for the gallery, never for the battle's men:
     each thing it last looked at, where it truly was, whether it was seen, and why not (its look's cause). */
  P.radarTruth = function (           id        )      {
    const R = this.radar; if (!R) return null;
    const set = R.sets.find((s     ) => s.id === id); if (!set || !set.seen) return [];
    return [...set.seen.values()].map((v     ) => Object.assign({}, v));
  };

  /* ---- the engine's system ---------------------------------------------------------------------------------------------- */

  RM.every = .05;
  /* the zero channel's map forgets over this many of a set's periods (EST: the MTD's map is a recursive average over
     about eight scans) */
  RM.mapScans = 8;
  /* the system's runs in this process, every battle together (each battle's own record is sim.radar.stats) */
  RM.runs = 0;
  if (root.CinderEngine) {
    /* A scan is one instant of the battle: it runs after everything that moves what it looks at (the field's
       aircraft and its tower's orders, helicopters and what hangs from them, stricken jets, towed jets, launched
       drones). A name a mode leaves out is passed over. */
    root.CinderEngine.system({
      name: 'radar', reads: ['aircraft', 'rotors', 'drones', 'ground', 'weather.wind', 'birds', 'vehicles', 'weather.sky', 'aew'], writes: ['radar'], phase: 'end', every: RM.every,
      after: ['airbase.fly', 'airbase.tower', 'rotors.fly', 'rotors.hands', 'rotors.rope', 'rotors.water', 'airframe.body', 'towbar', 'life.hq', 'aew.fly'],
      when: (sim     ) => RM.on === true && (!!(sim.radar && sim.radar.sets.length) || !!(sim.airbase && RM.airfield.on && !(sim.radar && sim.radar.placed))),
      run(sim     ) {
        const R = ensure(sim);
        if (!R.placed && sim.airbase) placeField(sim, R);
        R.placed = true;
        RM.runs++;
        scan(sim, R, sim.time);
      },
    });
  }

  Object.assign(RM, { kinds: KINDS, echo: ECHO, ground: GROUND, tws: TWS, profileStep: PROF });
  root.CinderRadar = { KINDS, ECHO, GROUND, model: RM, transponder, emergencyOf, derived, albersheim, elGain, azGain, echoToward, sigma0, erfc, profile, cellRange, mirrorPoint, look, lookAir, iffOf, ringClutter, sigma0Air, groundRange, azPatch, pdM, mountRead, zeroDecide, plotOf, beamAt, crossed, scan, gather, pdOf, ensure, KE, toDB, dB,
    STD, nColumn, refractionAt, airOf, ductLook, mAt, rainOf, rainAt, rainPoint, rainPath, rainCell, weatherChannel, rainCoef, zRain, zSnow, shareIn, birdEcho, birdSide, vehicleEcho, BIRD_KG };
})(typeof globalThis !== 'undefined' ? globalThis : this);
