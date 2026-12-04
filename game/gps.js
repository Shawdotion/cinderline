/* GENERATED from src/gps.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gps.ts (The constellation 7.160): the Global Positioning System's space segment in the world: its satellites, where
   its operators keep them, and what each sends. The orbits are orbits.ts's, the signals radio.ts's links, the time GPS
   time; this file is the constellation's own facts, so that every receiver the world will have (a 172's panel, a
   soldier's handset, a ship's set, a base's monitor station) reads the one constellation.

     THE SLOTS     The GPS SPS Performance Standard (5th edition, April 2020), Tables 3.2-1 and 3.2-2: six planes A to F at
                   55 degrees, 60 degrees apart in node, four baseline slots in each, given by their node (RAAN) and
                   argument of latitude at the Standard's epoch (23:59:43 UTC, 31 December 2016, week 1930), and six
                   expandable slots that may each be split fore and aft. Between them the slots move as the Standard's
                   reference orbit does: the node regresses 0.0402 degrees a day (Table 3.2-3) and each satellite turns twice
                   while the Earth turns once against the node, so its ground track stands still ("the nominal value
                   provides stationary ground tracks").
     THE SATELLITES  Who flies where, from Wikipedia's "List of GPS satellites" as read on 2026-11-25 (its rows as of
                   2 September 2026: 32 launched and operational; the rows past the page's first part were read from a
                   summary of it): each satellite's SVN, its PRN (the code it sends, which passes from an old satellite
                   to a new one), its block, its launch, its plane and slot, and when it was set aside as a spare. Slots
                   numbered past 4 are auxiliary, which the Standard gives no place: the operators put each where its
                   plane has the widest gap (EST: the middle of the widest gap among the plane's occupied places, in the
                   order of their numbers). A spare beside an operational satellite in the same slot sits two degrees aft
                   of it (EST). A new satellite is usable some 60 days after its launch (EST: its orbit raised and its
                   clocks and signals checked out).
     ITS ORBIT     Each satellite is put in its slot at launch (30 days after it, EST: the orbit raising), at 55 degrees
                   (EST: give or take 0.3, the injection's own spread, a stand-in drawn from the satellite's number for
                   what each launch really left) with a small eccentricity (EST: 0.001 to 0.004, the same), and flies from
                   then on under the Earth's flattening and the Moon and the Sun (orbits.ts), kept on its slot's ground
                   track by its operators. So an old satellite's inclination and eccentricity are what decades of the
                   Moon's and the Sun's pull have made them.
     ITS SIGNALS   IS-GPS-200 (L1 and L2), IS-GPS-705 (L5) and IS-GPS-800 (L1C), as recalled: their carriers, codes and
                   the least power each must deliver to a 3 dBi linear antenna (0 dBic) at 5 degrees' elevation; each
                   block flies its own set (IIR: C/A, P(Y) on L1 and L2; IIR-M adds L2C and M; IIF adds L5; III adds L1C).
                   What satellites deliver is above the minimum (EST: by 2.5 dB for a IIR to 4 for a III, as the published
                   measurements have it in round numbers); the transmitter's power is worked back from that through the
                   antenna and the path at the edge of the Earth.
     THE BEAM      A shaped beam from twelve helices, made stronger toward the Earth's edge (13.9 degrees off nadir at GPS's
                   height) to make up the longer path: 12.1 dBi at nadir rising to 13.7 at the edge, then falling away
                   (EST, after the IIR's published pattern in shape).
     THE CODES     The C/A code is a Gold code: two ten-stage shift registers (G1 = 1 + x^3 + x^10, G2 = 1 + x^2 + x^3 + x^6 +
                   x^8 + x^9 + x^10), each satellite's PRN choosing two taps of G2 (IS-GPS-200 Table 3-Ia); 1023 chips a
                   millisecond. A receiver tells satellites apart by them (test-sky-7160.cjs checks the first ten chips of
                   PRN 1 to 10 against the ICD's octal).

     CinderGPS.slots / roster / signals / blocks       the facts above
     CinderGPS.sats                                    the satellites as the world flies them (satellites.ts registers them)
     CinderGPS.caCode(prn)                             the 1023 chips of a PRN's C/A code (+1 / -1)
     CinderGPS.beam(offNadirDeg)                       the satellite antenna's gain (dBi) */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath, OR = root.CinderOrbits, AT = root.CinderAtlasTime;
  if (!DM || !OR || !AT) return;
  const RAD = Math.PI / 180, DAY = 86400;

  /* ---- the Standard's slots (SPS PS 2020 Tables 3.2-1 and 3.2-2: RAAN, argument of latitude, ground track's equator
     crossing (GLAN), degrees, at its epoch) ------------------------------------------------------------------------- */
  const SLOTS                           = {
    A1: [288.85, 239.54, 127.85], A2: [288.85, 133.20, 74.68], A3: [288.85, 343.09, 179.63], A4: [288.85, 13.22, 14.69],
    B1: [348.85, 52.37, 94.27], B2: [348.85, 144.75, 140.46], B3: [348.85, 281.39, 28.78], B4: [348.85, 175.79, 155.98],
    C1: [48.85, 83.29, 169.73], C2: [48.85, 343.21, 119.69], C3: [48.85, 311.08, 103.62], C4: [48.85, 212.97, 54.57],
    D1: [108.85, 106.64, 61.40], D2: [108.85, 236.86, 126.51], D3: [108.85, 6.57, 11.37], D4: [108.85, 138.77, 77.47],
    E1: [168.85, 168.46, 152.31], E2: [168.85, 274.01, 25.09], E3: [168.85, 37.48, 86.82], E4: [168.85, 305.10, 40.63],
    F1: [228.85, 210.30, 53.23], F2: [228.85, 316.64, 106.40], F3: [228.85, 76.62, 166.39], F4: [228.85, 106.76, 1.46],
    B1F: [348.85, 66.33, 101.25], B1A: [348.85, 37.77, 86.97], D2F: [108.85, 254.09, 135.13], D2A: [108.85, 229.39, 122.78],
    F2F: [228.85, 331.87, 114.02], F2A: [228.85, 305.43, 100.80], A2F: [288.85, 144.40, 80.28], A2A: [288.85, 117.96, 67.06],
    C4F: [48.85, 220.43, 58.30], C4A: [48.85, 195.73, 45.95], E3F: [168.85, 52.08, 94.18], E3A: [168.85, 23.52, 79.84]
  };
  const PLANE_RAAN                         = { A: 288.85, B: 348.85, C: 48.85, D: 108.85, E: 168.85, F: 228.85 };
  const NODE_RATE = -0.0402 * RAD / DAY;                 /* the reference orbit's regression (Table 3.2-3), rad/s */
  const U_RATE = 2 * (OR.OMEGA_E - NODE_RATE);          /* two turns for each turn of the Earth against the node */

  /* ---- the satellites (Wikipedia's list as read 2026-11-25): [SVN, PRN, block, launch y m d, slot, set aside y m d] -- */
  const ROSTER          = [
    [65, 24, 'IIF', [2012, 10, 4], 'A1'], [52, 31, 'IIR-M', [2006, 9, 25], 'A2'], [64, 30, 'IIF', [2014, 2, 21], 'A3'], [48, 7, 'IIR-M', [2008, 3, 15], 'A4'],
    [79, 28, 'III', [2023, 1, 18], 'A6'],
    [56, 16, 'IIR', [2003, 1, 29], 'B1'], [62, 25, 'IIF', [2010, 5, 28], 'B2'], [44, 22, 'IIR', [2000, 7, 16], 'B3'], [58, 12, 'IIR-M', [2006, 11, 17], 'B4'],
    [71, 26, 'IIF', [2015, 3, 25], 'B5'], [77, 14, 'III', [2020, 11, 5], 'B6'], [83, 13, 'III', [2026, 4, 21], 'B7'],
    [57, 29, 'IIR-M', [2007, 12, 20], 'C1'], [66, 27, 'IIF', [2013, 5, 15], 'C2'], [72, 8, 'IIF', [2015, 7, 15], 'C3'], [53, 17, 'IIR-M', [2005, 9, 26], 'C4'],
    [59, 19, 'IIR', [2004, 3, 20], 'C5'],
    [61, 2, 'IIR', [2004, 11, 6], 'D1'], [80, 1, 'III', [2024, 12, 17], 'D2'], [67, 6, 'IIF', [2014, 5, 17], 'D4'], [78, 11, 'III', [2021, 6, 17], 'D5'],
    [75, 18, 'III', [2019, 8, 22], 'D6'],
    [69, 3, 'IIF', [2014, 10, 29], 'E1'], [73, 10, 'IIF', [2015, 10, 31], 'E2'], [50, 5, 'IIR-M', [2009, 8, 17], 'E3'], [76, 23, 'III', [2020, 6, 30], 'E5'],
    [81, 21, 'III', [2025, 5, 30], 'E6'],
    [70, 32, 'IIF', [2016, 2, 5], 'F1'], [55, 15, 'IIR-M', [2007, 10, 17], 'F2'], [68, 9, 'IIF', [2014, 8, 2], 'F3'], [74, 4, 'III', [2018, 12, 23], 'F4'],
    [82, 20, 'III', [2026, 1, 28], 'F5'],
    /* set aside: on orbit spares, their codes passed to new satellites */
    [43, 13, 'IIR', [1997, 7, 23], 'F6', [2026, 4, 24]], [46, 11, 'IIR', [1999, 10, 7], 'D5', [2020, 11, 10]], [51, 20, 'IIR', [2000, 5, 11], 'E4', [2026, 1, 8]],
    [41, 14, 'IIR', [2000, 11, 10], 'F5', [2023, 1, 25]], [60, 23, 'IIR', [2004, 6, 23], 'F4', [2020, 3, 2]], [63, 1, 'IIF', [2011, 7, 16], 'D2', [2023, 8, 10]]
  ];

  /* ---- the signals (IS-GPS-200, -705, -800, as recalled): carrier (MHz), chip rate (Mcps), code length (chips), the
     least power at 5 degrees for 0 dBic (dBW) by block, and who may read it ------------------------------------------ */
  const SIGNALS                      = {
    'L1 C/A': { f: 1575.42, chips: 1.023, len: 1023, mod: 'BPSK(1)', min: { 'IIR': -158.5, 'IIR-M': -158.5, 'IIF': -158.5, 'III': -158.5 }, open: true },
    'L1 P(Y)': { f: 1575.42, chips: 10.23, len: 6.1871e12, mod: 'BPSK(10)', min: { 'IIR': -161.5, 'IIR-M': -161.5, 'IIF': -161.5, 'III': -161.5 }, open: false },
    'L2 P(Y)': { f: 1227.60, chips: 10.23, len: 6.1871e12, mod: 'BPSK(10)', min: { 'IIR': -164.5, 'IIR-M': -161.5, 'IIF': -161.5, 'III': -161.5 }, open: false },
    'L2C': { f: 1227.60, chips: 1.023, len: 10230, mod: 'BPSK(1), CM and CL chip by chip', min: { 'IIR-M': -160.0, 'IIF': -160.0, 'III': -158.5 }, open: true },
    'L5': { f: 1176.45, chips: 10.23, len: 10230, mod: 'QPSK(10), I5 and Q5', min: { 'IIF': -154.9, 'III': -154.0 }, open: true },
    'L1C': { f: 1575.42, chips: 1.023, len: 10230, mod: 'TMBOC(6,1,4/33)', min: { 'III': -157.0 }, open: true },
    'M': { f: 1575.42, chips: 5.115, len: 0, mod: 'BOC(10,5), on L1 and L2', min: {}, open: false }
  };
  const BLOCKS                      = {
    'IIR': { signals: ['L1 C/A', 'L1 P(Y)', 'L2 P(Y)'], clock: 'Rb', above: 2.5, by: 'Lockheed Martin', life: 7.5 },
    'IIR-M': { signals: ['L1 C/A', 'L1 P(Y)', 'L2 P(Y)', 'L2C', 'M'], clock: 'Rb', above: 3.0, by: 'Lockheed Martin', life: 7.5 },
    'IIF': { signals: ['L1 C/A', 'L1 P(Y)', 'L2 P(Y)', 'L2C', 'M', 'L5'], clock: 'Rb', above: 3.5, by: 'Boeing', life: 12 },
    'III': { signals: ['L1 C/A', 'L1 P(Y)', 'L2 P(Y)', 'L2C', 'M', 'L5', 'L1C'], clock: 'Rb', above: 4.0, by: 'Lockheed Martin', life: 15 }
  };

  /* ---- the beam: gain (dBi) by the angle off nadir (degrees); the Earth's edge at 13.9 ---------------------------------- */
  function beam(th        )         {
    if (th <= 13.9) { const s = DM.sin(th / 13.9 * Math.PI / 2); return 12.1 + 1.6 * s * s; }
    const x = (th - 13.9) / 10; return Math.max(-10, 13.7 - 12 * x * x);
  }
  /* the transmitter's power (W) that delivers the block's power above the minimum at 5 degrees (the Earth's edge from
     the satellite, 25,240 km), through the beam there, the spreading and the Standard's 0.5 dB of air */
  function powerFor(block        , sig        )         {
    const S = SIGNALS[sig], minW = S && S.min[block]; if (minW == null) return 0;
    const edgeKm = 25240, th = 13.84, fspl = 32.45 + 20 * DM.log10(S.f) + 20 * DM.log10(edgeKm);
    return DM.pow(10, (minW + BLOCKS[block].above - beam(th) + fspl + 0.5) / 10);
  }

  /* ---- the C/A codes (IS-GPS-200 Table 3-Ia: G2's two taps for each PRN) ------------------------------------------------- */
  const TAPS             = [[2, 6], [3, 7], [4, 8], [5, 9], [1, 9], [2, 10], [1, 8], [2, 9], [3, 10], [2, 3], [3, 4], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10],
    [1, 4], [2, 5], [3, 6], [4, 7], [5, 8], [6, 9], [1, 3], [4, 6], [5, 7], [6, 8], [7, 9], [8, 10], [1, 6], [2, 7], [3, 8], [4, 9]];
  const CODES = new Map                   ();
  function caCode(prn        )            {
    let c = CODES.get(prn); if (c) return c;
    const g1 = new Int8Array(11).fill(1), g2 = new Int8Array(11).fill(1), [a, b] = TAPS[prn - 1];
    c = new Int8Array(1023);
    for (let i = 0; i < 1023; i++) {
      const chip = g1[10] ^ g2[a] ^ g2[b];
      c[i] = chip ? -1 : 1;
      const f1 = g1[3] ^ g1[10], f2 = g2[2] ^ g2[3] ^ g2[6] ^ g2[8] ^ g2[9] ^ g2[10];
      for (let k = 10; k > 1; k--) { g1[k] = g1[k - 1]; g2[k] = g2[k - 1]; }
      g1[1] = f1; g2[1] = f2;
    }
    CODES.set(prn, c);
    return c;
  }

  /* ---- where each satellite sits: the slots' places in their planes, the auxiliaries in the widest gaps --------------- */
  const tE = OR.epoch();
  const hash = (n        , k        )         => { let h = Math.imul(n | 0, 374761393) ^ Math.imul(k | 0, 668265263) ^ 0x2f6e1d; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return ((h >>> 0) + 0.5) / 4294967296; };
  const PLACE                         = {};               /* each roster slot's argument of latitude at the epoch (deg) */
  for (const p of 'ABCDEF') {
    const here = ROSTER.filter((r) => r[4][0] === p && !r[5]).map((r) => r[4]          );
    const taken           = [];
    for (const k of here.filter((k) => SLOTS[k]).sort()) { PLACE[k] = SLOTS[k][1]; taken.push(SLOTS[k][1]); }
    for (const k of here.filter((k) => !SLOTS[k]).sort()) {
      taken.sort((x, y) => x - y);
      let best = 0, at = 0;
      for (let i = 0; i < taken.length; i++) { const a0 = taken[i], a1 = i + 1 < taken.length ? taken[i + 1] : taken[0] + 360, g = a1 - a0; if (g > best) { best = g; at = a0 + g / 2; } }
      PLACE[k] = ((at % 360) + 360) % 360; taken.push(PLACE[k]);
    }
  }
  /* (a slot named only by spares: its own Standard place, or the plane's widest gap as for the auxiliaries) */
  for (const r of ROSTER) if (PLACE[r[4]] == null) PLACE[r[4]] = SLOTS[r[4]] ? SLOTS[r[4]][1] : (PLACE[r[4][0] + '1'] + 180) % 360;

  const SATS        = [];
  for (const r of ROSTER) {
    const [svn, prn, block, ld, slot, aside] = r;
    const launch = AT.t(ld[0], ld[1], ld[2], 12, 0), tIn = launch + 30 * DAY;
    /* a spare sharing a slot with an operational satellite sits 2 degrees aft of it (EST) */
    const shares = aside && ROSTER.some((o) => o !== r && o[4] === slot && !o[5]);
    const u0 = (PLACE[slot] - (shares ? 2 : 0)) * RAD, node0 = PLANE_RAAN[slot[0]] * RAD;
    /* the slot at the satellite's insertion: its node and argument of latitude moved on (or back) from the epoch */
    const dt = tIn - tE, nodeIn = node0 + NODE_RATE * dt;
    const inc = 55 + 0.6 * (hash(svn, 1) - 0.5), e = 0.001 + 0.003 * hash(svn, 2), w = 360 * hash(svn, 3);
    const a0 = OR.keptA(U_RATE, e * e, DM.cos(inc * RAD), 26559800);
    const body = OR.body({ key: 'G' + svn, anchor: { t: tIn, a: a0, i: inc, node: nodeIn / RAD, e, argp: w },
      keep: { t: tE, u: u0, udot: U_RATE, node: node0, nodeDot: NODE_RATE } });
    const from = launch + 60 * DAY, until = aside ? AT.t(aside[0], aside[1], aside[2], 0, 0) : Infinity;
    const L1 = powerFor(block, 'L1 C/A');
    SATS.push({ id: 'G' + String(prn).padStart(2, '0'), prn, svn, block, slot, launch, inOrbit: tIn, from, until, clock: BLOCKS[block].clock,
      signals: BLOCKS[block].signals, body, W: L1, f: 1575.42, gain: beam, name: 'GPS ' + block + ' SVN ' + svn });
  }

  const api = { slots: SLOTS, roster: ROSTER, signals: SIGNALS, blocks: BLOCKS, sats: SATS, caCode, beam, powerFor, places: PLACE, NODE_RATE, U_RATE, TAPS };
  root.CinderGPS = api;
  if (root.CinderSats && root.CinderSats.system) root.CinderSats.system({ key: 'gps', name: 'GPS', sats: SATS, codeLetter: 'G' });
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
