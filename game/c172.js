/* GENERATED from src/c172.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* c172.ts (The 172, 7.148, piece 1): the Cessna 172RG Cutlass, a civil four-seat light aircraft, as a Wings type built
   from its own shape, the first real type Wings builds that way (W5's rule): no figure here is set from a speed, a
   climb or a stall the handbook gives. Those are its referee (test-c172-7148.cjs), and every gap is reported as physics
   or geometry still missing, never closed by a figure.

   The aircraft is the one in his video (a 172RG flown from Clermont County, I69): a high wing on two struts, a
   Lycoming O-360-F1A6 of 180 hp at 2,700 rpm turning a McCauley two-bladed constant-speed propeller, a tricycle gear
   that folds into the belly, electric flaps to 30 degrees, Frise ailerons. It is regular: no armour, no guns. A battle
   variant, when it comes, is a mark of this type with its recorded changes (wings.ts MARKS), so the two share one
   airframe and the battle can always say how they differ.

     SOURCES   the 1980 172RG Pilot's Operating Handbook (D1174-13, as transcribed at edwilliams.org/172RG_POH): its
               three-view (span 36 ft 0 in with strobes, length 27 ft 5 in, tailplane 11 ft 3 in, track 8 ft 6 in,
               wheelbase 64 in, propeller 76 in with 10 in under its tip, wing area 174 sq ft), its weights (empty 1,558
               lb, gross 2,650), its fuel (66 US gal, 62 usable), its centre-of-gravity range (36.0 to 46.5 in aft of the
               firewall's front face, its datum), its propeller (McCauley, low pitch 12.0 and high 26.5 degrees at the 30
               in station), its flap and load limits; Jane's tail areas as McIver's 2003 Cessna 172 assessment gives them
               (fin 11.24, rudder 7.43, tailplane 21.56, elevators 14.53 sq ft). Everything else is EST and says why.
     AXES      the handbook's own: x forward from the firewall's front face (so a station's arm in inches is -x), y to
               the right wing, z down from the propeller's axis. The tyres stand 1.22 m under that axis, which leaves the
               handbook's 10 in under the propeller's tip.
     THE WING  NACA 2412 from root to tip (the 172's section, as Lednicer's guide lists it). Constant chord, 64 in, out
               to 100 in from the centreline (EST: the cabin top's chord and the strut's station, read off the
               three-view), then tapered to the tip; the tip's chord is not guessed but follows from the handbook's area,
               42.6 in. Its incidence +1.5 degrees over the constant part, twisted to -1.5 at the tip (the 172's 3
               degrees of washout, EST in where it starts); dihedral 1 deg 44 min (EST); its quarter-chord line straight
               across, 0.68 m behind the firewall at the leading edge (EST: which puts the handbook's forward limit at
               15.6 % of the chord, as Cessna's sheets give it). Five panels a side, cut where the flap, the taper and the
               aileron begin and end. The panels' figures are the section's (A&vD: lift slope 6.0 a radian turned to the
               wing's by Helmbold at its aspect ratio of 7.4; zero lift at -2.1 degrees; C_lmax 1.55 inboard and 1.45 at
               the tip by their Reynolds numbers at the stall, EST between the smooth and the rough sections; profile drag
               (piece 5) reckoned as the fuselage's is, its skin turbulent from near the leading edge, where the first lap
               joint and the rivet heads trip it: Schlichting's turbulent friction at a cruise's Reynolds number on the
               mean chord, both faces, by Raymer's form factor for the 12 % section, 0.0082 (piece 1's 0.0070, between the
               smooth 0.006 and the standard roughness 0.010, had a laminar run the skin does not give it); span
               efficiency 0.8, EST under Raymer's 0.83 for the struts and the cabin's gap).
     SURFACES  Single-slotted flaps from the cabin's side to 100 in out, 0.30 of the chord, to 30 degrees at 3.5 degrees
               a second (the electric motor's 8.5 s, EST). Frise ailerons from 105 to 209 in, 13 in of chord, 20 degrees
               up and 15 down (EST: the 172N's travels; TCDS 3A12 not read). Elevator 0.40 of the tail's chord (Jane's
               areas), 28 up and 23 down; rudder 0.40 of the fin's, 17 deg 44 min each way (EST, the 172N's). The
               tailplane's incidence -3 degrees (EST: not published here; the trim the checks print says how well).
     THE TAIL  Jane's areas; the tailplane's quarter chord 4.79 m behind the wing's (EST), the fin's 1.25 m tall with its
               dorsal. The inner part of each is in the propeller's slipstream (wings.ts slip).
     DRAG      Every part's own, as Raymer and Hoerner build it, never a whole aircraft's: the panels' profile drag; the
               fuselage's skin at a cruise Reynolds number (21.9 m^2 wetted, turbulent C_f 0.00252, Raymer's form
               factor 1.29 for its fineness of 6: 0.071 m^2); the engine's cooling air through the cowling, cowl flaps
               shut (0.045 m^2, EST: some 8 % of the whole, the usual share for a cowled flat engine); the two struts
               with their junctions (0.021 m^2, Hoerner's streamlined strut); and what a real skin carries beyond a
               smooth plate, item by item (0.048 m^2, EST: three antennas 0.006, the beacon 0.002, steps and tie-downs
               0.004, the pitot, vents and probes 0.002, the exhausts 0.002, the cabin's square section over a round
               body's skin 0.010, gaps, leaks, lap joints and rivet heads 0.014, the open wheel wells 0.006, the
               windscreen's step at the cowl 0.002). The gear down adds its legs and bare wheels (0.094 m^2, Hoerner's
               unfaired wheel and round legs), scaled by the gear's channel as it travels.
     ENGINE    wings.ts piston, unboosted: 180 hp at sea level, its power with the charge's density (Gagg and Ferrar's
               rule in the effect) and with its speed. The propeller is wings.ts's blade-element propeller of NACA TR
               640's blade form (EST: the McCauley's own form is not in hand), 76 in across, two aluminium blades,
               governed at 2,700 rpm between 12.7 and 27.2 degrees at 0.75 R (the handbook's stops at the 30 in station
               turned by the form's own twist, 0.71 degrees), clockwise seen from behind, direct drive.
     GEAR      Tubular spring-steel main legs (little damping: a 172 bounces) and an oleo nose leg that steers about 15
               degrees each way with the rudder through its bungee and castors on to 30 with a brake (the handbook's; the
               wheel effect's `steer` is the wheel's turn per radian of the rudder, so 15 / 17.73 of it), all three folding
               on the gear's channel in about 6.7 s (EST: the power pack's cycle). Toe brakes on the mains, each a disc
               brake's torque from its hydraulics (Brakes).
     MASS      The handbook's empty weight, 1,558 lb, put where its parts are: the engine and its oil ahead of the
               firewall, the propeller on its flange, each wing's 52 kg over its panels, the struts, the tail, the gear,
               and the rest (the cabin, its seats, panel, radios, battery and the gear's power pack) where it brings the
               empty centre of gravity to 38.5 in (EST, a typical 172RG's), with radii of its own (EST, a box-section
               cabin and tail cone). Its inertia then comes from where the masses sit: no class figure for the whole.
               People, bags and fuel are loads at their stations (the handbook's arms), so a loading moves the centre of
               gravity as a loading sheet does.

   Nothing in a battle flies it yet: piece 2 draws it, piece 3 flies it in the battle's own world from its own airfield. */
(function (root     ) {
  'use strict';

  const W = root.CinderWings, DM = root.CinderDMath;
  if (!W || !DM) return;
  const PI = Math.PI, DEG = PI / 180, IN = 0.0254, LB = 0.45359237, HP = 745.69987, KGAL = 6.0 * 0.45359237;

  /* ---- the wing's planform ---- */
  const HALF = (36 * 12 - 2) / 2 * IN;              /* 5.461 m: the handbook's span less its strobes' inch a side */
  const CR = 64 * IN, Y1 = 100 * IN;                 /* the constant chord and where it ends (EST) */
  const AREA = 174 * 0.09290304;                     /* 16.165 m^2 */
  const CT = 2 * (AREA / 2 - CR * Y1) / (HALF - Y1) - CR; /* the tip chord the area leaves: 1.081 m */
  const SPAN = 2 * HALF, ASP = SPAN * SPAN / AREA;
  /* (2b) the wing's root chord line 0.67 m over the propeller's axis, as the handbook's three-view draws it (its leading
     edge 0.684 m up, its trailing edge 0.647: design-work/c172/digitise-side.cjs); piece 1 had it at 1.03, read by eye */
  const LE = -0.68, XC4 = LE - 0.25 * CR, Z0 = -0.67, DIH = (1 + 44 / 60) * DEG, TDIH = DM.tan(DIH);
  const chordAt = (y        ) => (y <= Y1 ? CR : CR + (CT - CR) * (y - Y1) / (HALF - Y1));
  const incAt = (y        ) => (y <= Y1 ? 1.5 : 1.5 - 3 * (y - Y1) / (HALF - Y1));
  /* a lifting surface's slope by Helmbold's law from its section's a0 (a radian): 2 pi A / (2 + sqrt(A^2 / eta^2 + 4)),
     eta = a0 / 2 pi; the 172's wing 4.65 a radian at its aspect ratio of 7.4 */
  const lift3 = (A        , a0        ) => { const eta = a0 / (2 * PI); return 2 * PI * A / (2 + Math.sqrt(A * A / (eta * eta) + 4)); };
  /* (piece 5) the wing's profile drag, its skin turbulent from near the leading edge: Schlichting's C_f = 0.455 /
     (log10 Re)^2.58 at 70 m/s and 6,000 ft on the mean chord (Re 6.2 million), both faces, by Raymer's form factor
     1 + 0.6 / 0.3 t/c + 100 (t/c)^4 for the 12 % section thickest at 30 %: 0.0082 */
  const REW = 70 * (AREA / SPAN) / 1.66e-5, CDW = 2 * 0.455 / Math.pow(Math.log10(REW), 2.58) * (1 + 0.6 / 0.3 * 0.12 + 100 * Math.pow(0.12, 4));
  const WING = { CLa: lift3(ASP, 6.0), a0: -2.1 * DEG, CD0: CDW, k: 1 / (PI * ASP * 0.8), A: ASP, cm0: -0.047 };
  /* the panels' edges (m from the centreline): the constant part in halves, the tapered part in thirds */
  const EDGE = [0, Y1 / 2, Y1, Y1 + (HALF - Y1) / 3, Y1 + 2 * (HALF - Y1) / 3, HALF];
  const FLAP = [0.53, Y1], AIL = [105 * IN, 209 * IN], AILC = 13 * IN, WINGKG = 52;
  /* a trapezoid's area, centroid and mean chord between two stations */
  function strip(y0        , y1        )                                       {
    const c0 = chordAt(y0), c1 = chordAt(y1), h = y1 - y0, S = (c0 + c1) / 2 * h;
    return { S, yc: y0 + h * (c0 + 2 * c1) / (3 * (c0 + c1)), c: S / h };
  }
  const share = (a          , y0        , y1        ) => Math.max(0, Math.min(y1, a[1]) - Math.max(y0, a[0])) / (y1 - y0);

  const parts        = [];
  for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
    const y0 = EDGE[i], y1 = EDGE[i + 1], st = strip(y0, y1), cr = st.c / CR;
    const effects      = {
      panel: Object.assign({ S: st.S, c: st.c, i: incAt(st.yc) * DEG, phi: -side * DIH }, WING),
      stall: { CLmax: 1.45 + 0.10 * (cr - CT / CR) / (1 - CT / CR), neg: 0.8, round: 4 * DEG, fall: 6 * DEG, A: ASP },
      ground: { b: SPAN },
    };
    /* (piece 5) the root panels in the slipstream: the stream, some 0.9 of the propeller's radius across where it reaches
       the wing (a climb's contraction; 0.71 R standing, nearly all of it in a cruise), meets the wing 0.67 m over the
       propeller's axis out to sqrt(Rs^2 - 0.67^2) either side, 0.55 m, the share of the root panel's span inside it */
    if (i === 0) { const RS = 0.9 * 38 * IN; effects.slip = { share: Math.sqrt(RS * RS - Z0 * Z0) / (y1 - y0) }; }
    const fs = share(FLAP, y0, y1), as = share(AIL, y0, y1);
    if (fs > 0.2) effects.surface = { cf: 0.30, sf: fs, ch: 3, gain: 1, up: 0, dn: 30 * DEG, type: 2, full: 30 * DEG };
    else if (as > 0.2) effects.surface = { cf: Math.min(0.35, AILC / st.c), sf: as, ch: 1, gain: side > 0 ? -1 : 1, up: 20 * DEG, dn: 15 * DEG, anti: 1 };
    parts.push({ id: 'wing' + (side < 0 ? 'L' : 'R') + (i + 1), kind: 'wing', mass: WINGKG * st.S / (AREA / 2),
      at: [XC4, side * st.yc, Z0 - st.yc * TDIH], effects });
  }

  /* ---- the tail ---- */
  /* (2b) where the tail is: the handbook's three-view, read in its own frame (design-work/c172/digitise-side.cjs): the
     tailplane's root leading edge 4.95 to 5.09 m behind the firewall (top and side views), its tip's 0.30 m further back,
     its root chord 1.25 m and its tip's 0.73, so its mean quarter chord 5.40 m behind the firewall and 4.31 m behind the
     wing's (piece 1 had 4.79, EST, half a metre long: its tail had 11 % more leverage than the drawing gives it). It
     stands 0.20 m over the propeller's axis. The fin's own mean quarter chord, from its drawn outline, is 5.75 m back and
     0.85 m up. */
  const SQF = 0.09290304, HT = (21.56 + 14.53) * SQF, HSPAN = (11 * 12 + 3) * IN, HA = HSPAN * HSPAN / HT;
  const XT = -5.40, VT = (11.24 + 7.43) * SQF, VH = 1.25, VA = 1.55 * VH * VH / VT;
  for (const side of [-1, 1]) parts.push({ id: 'tail' + (side < 0 ? 'L' : 'R'), kind: 'tailplane', mass: 9, at: [XT, side * HSPAN / 4, -0.20], effects: {
    panel: { S: HT / 2, CLa: lift3(HA, 6.0), i: -3 * DEG, CD0: 0.008, k: 1 / (PI * HA * 0.8), eta: 0.9, c: HT / HSPAN },
    stall: { CLmax: 1.1, round: 3 * DEG, fall: 5 * DEG, A: HA },
    surface: { cf: 14.53 / (21.56 + 14.53), sf: 0.95, ch: 0, gain: -1, up: 28 * DEG, dn: 23 * DEG },
    downwash: { lt: XC4 - XT, A: ASP },
    slip: { share: 0.4 } } });
  parts.push({ id: 'fin', kind: 'fin', mass: 10, at: [-5.75, 0, -0.85], effects: {
    panel: { S: VT, CLa: lift3(VA, 6.0), phi: 90 * DEG, CD0: 0.009, k: 1 / (PI * VA * 0.8), eta: 0.9, c: VT / VH },
    stall: { CLmax: 1.1, round: 4 * DEG, fall: 6 * DEG, A: VA },
    surface: { cf: 7.43 / (11.24 + 7.43), sf: 1, ch: 2, gain: -1, up: (17 + 44 / 60) * DEG, dn: (17 + 44 / 60) * DEG },
    sidewash: { k: 0.1 },
    slip: { share: 0.35 } } });

  /* ---- the body, the engine, the drag of what sticks out ---- */
  /* (2b) its nose is the spinner's tip, 1.50 m ahead of the firewall as drawn, and the propeller 0.46 m behind that */
  /* (piece 5) its CDA is its skin's friction alone (the header's buildup), all of it meeting the slipstream where the skin
     lies in it */
  parts.push({ id: 'fuselage', kind: 'fuselage', at: [1.50, 0, 0.1], effects: { fuselage: { L: 7.9, W: 1.12, H: 1.45, sm: 0.25, end: 0.1, CDA: 0.071, Cdc: 1.2, slip: 1 } } });
  parts.push({ id: 'engine', kind: 'engine', mass: 27, at: [1.04, 0, 0], effects: {
    piston: { P1: 180 * HP, h1: 0, boost: 0, rpm: 2700 },
    /* (Operation 7.151) its governor set by the propeller lever, on the valve channel, from 1,500 rpm (EST: its low stop, low
       enough that the run-up's cycle of the lever at 1,800 rpm shows) to 2,700 */
    propeller: { D: 76 * IN, B: 2, form: 1, gear: 1, rpm: 2700, fine: 12.7 * DEG, coarse: 27.2 * DEG, rate: 10 * DEG, rhoB: 2790, Ie: 0.25, He: 0.25, hand: 1, reverse: 0, govCh: 9, rpmLo: 1500 } } });
  /* (the O-360 with its oil, its own centre some 0.5 m behind its flange, EST) */
  parts.push({ id: 'block', kind: 'structure', mass: 137, at: [0.55, 0, 0.05] });
  /* (piece 5) the cooling air comes in at the nose bowl's two inlets beside the spinner, from the slipstream, and leaves
     under the cowling's aft edge going down and back with little of its speed along the body kept: a flow that loses
     its momentum, m V_in, m itself going with V_in, so a drag that goes with the inlets' own dynamic pressure. Its area
     is piece 1's (cowl flaps shut), read where the inlets are. The cowl flap (one, across the cowling's lower aft edge:
     EST 0.51 by 0.13 m, opening 20 degrees, a step in the skin with Hoerner's C_D 1.0 on its frontal 0.023 m^2) opens
     the outlet: the fins' resistance stays, so the air through rises less than the outlet's area, EST half again
     (another 0.022 m^2 of the cooling's 0.045): 0.045 m^2 more drag, on the brake channel (a 172 has no airbrake). The
     struts' roots (a fifth of them, EST) stand in the stream, and of the skin's sundries three quarters, the cabin's and
     belly's (every item counted in the header but the beacon, the pitot and the wings' tie-downs). */
  parts.push({ id: 'cowling', kind: 'structure', at: [0.98, 0, 0], effects: { drag: { area: 0.045, slip: 1 } } });
  parts.push({ id: 'cowlflap', kind: 'structure', at: [0.0, 0, 0.70], effects: { drag: { area: 0.045, ch: 6, slip: 1, open: 20 * DEG } } });
  parts.push({ id: 'struts', kind: 'structure', mass: 14, at: [-1.0, 0, -0.45], effects: { drag: { area: 0.021, slip: 0.2 } } });
  parts.push({ id: 'skin', kind: 'structure', at: [-1.5, 0, 0], effects: { drag: { area: 0.048, slip: 0.75 } } });
  /* (Failures 7.184) the cabin doors, each where its middle is (the body's axes: forward, right, down), standing open in flight
     only when unlatched (wings.ts door; planes-instruments.ts finds its angle): 0.84 m from hinge to aft edge, 1.0 m tall */
  for (const side of [-1, 1]) parts.push({ id: side < 0 ? 'doorL' : 'doorR', kind: 'structure', at: [-1.25, side * 0.575, -0.05], effects: { door: { area: 0.84, side } } });

  /* ---- (2c) the fuselage's shape, one copy for everything that needs it: the drawing (c172-model.ts) lofts its skin from
     it, and the static ports read their air off it (planes-instruments.ts). The handbook's side view in the drawing's
     frame (x forward from the firewall, y up from the propeller's axis; design-work/c172/digitise-side.cjs), x falling:
     WS the cowling's top and the windscreen up to the wing's root leading edge, ROOF the cabin's top over the wing root,
     AFT the rear window and the tail cone's top, BOT the chin, the belly and the cone's bottom; HW the half-widths from
     the top view; SQ the squareness of the upper and lower halves of each section (a superellipse's power 2 + 6 sq). ---- */
  const LOFT = {
    ws: [[1.03, 0.205], [0.955, 0.205], [0.617, 0.240], [0.279, 0.280], [-0.060, 0.321], [-0.195, 0.337], [-0.268, 0.410],
      [-0.377, 0.505], [-0.503, 0.593], [-0.628, 0.655], [-0.690, 0.676]],
    roof: [[-1.30, 0.70], [-2.30, 0.63]],
    aft: [[-2.422, 0.532], [-2.678, 0.385], [-3.079, 0.374], [-4.148, 0.331], [-5.149, 0.280], [-5.817, 0.245], [-6.400, 0.222]],
    bot: [[1.03, -0.205], [0.96, -0.27], [0.90, -0.416], [0.879, -0.551], [0.819, -0.639], [0.590, -0.707], [0.257, -0.733],
      [0.037, -0.710], [-0.316, -0.684], [-0.654, -0.657], [-0.992, -0.613], [-1.330, -0.579], [-1.667, -0.558], [-2.003, -0.534],
      [-2.341, -0.500], [-2.679, -0.466], [-3.762, -0.326], [-4.778, -0.187], [-5.794, -0.052], [-6.400, 0.120]],
    hw: [[1.03, 0.21], [0.96, 0.36], [0.90, 0.41], [0.80, 0.44], [0.60, 0.48], [0.30, 0.51], [0.04, 0.535], [-0.20, 0.555],
      [-0.50, 0.570], [-0.80, 0.575], [-2.00, 0.575], [-2.35, 0.53], [-2.70, 0.47], [-3.00, 0.43], [-4.00, 0.31], [-5.00, 0.20],
      [-5.80, 0.12], [-6.40, 0.05]],
    sq: [[1.03, 0, 0], [0.96, 0.35, 0.4], [0.80, 0.45, 0.55], [0.30, 0.55, 0.7], [-0.20, 0.6, 0.8], [-0.80, 0.7, 0.85],
      [-2.20, 0.7, 0.85], [-2.70, 0.55, 0.65], [-4.00, 0.45, 0.5], [-6.40, 0.3, 0.3]],
  };
  /* a table's value at x (its rows in falling x, column k), held at its ends */
  const tab = (L            , x        , k         ) => {
    const j = k || 1;
    if (x >= L[0][0]) return L[0][j];
    for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1]; if (x >= b[0]) return a[j] + (b[j] - a[j]) * (a[0] - x) / (a[0] - b[0]); }
    return L[L.length - 1][j];
  };
  /* ---- the gear: its tyres at 1.22 m when it sits, each leg's spring taking its share of the weight in its stroke ---- */
  const XN = 0.10, XM = XN - 64 * IN, YM = 51 * IN, GROUND = 1.22, RW = 0.19;
  /* (Finals) How each leg folds, one copy for the drawing (c172-model.ts) and the flying body (each leg's fold below). A
     172RG's main legs swing aft and inboard, turning as they go, until each lies along the belly with its wheel flat in a
     well behind the main spar; the nose leg swings aft into its well under the firewall (EST: the RG's way as its
     handbook's pictures show it; the paths between taken as single turns). In the drawing's frame (forward, up,
     starboard): each leg's pivot, its axle as it hangs, the axis it turns about and the angle. A main leg's turn is the
     one that takes the leg as it hangs (its pivot to its axle) onto the leg as it lies stowed, about the axis square to
     both; the main legs leave the belly 0.15 m behind their axles, as the side view rakes them, and stow aft along the
     belly and in toward the keel, a little under the pivot (the well's depth). */
  const FOLD                                                                                   = {};
  for (const side of [-1, 1]) {
    const piv = [XM - 0.15, tab(LOFT.bot, XM - 0.15) + 0.02, side * 0.45], axle = [XM, -GROUND + RW, side * YM];
    const a = [axle[0] - piv[0], axle[1] - piv[1], axle[2] - piv[2]], La = Math.hypot(a[0], a[1], a[2]);
    const sd = [-1, -0.05, -side * 0.26], ls = Math.hypot(sd[0], sd[1], sd[2]), st = sd.map((v) => v / ls * La);
    const n = [a[1] * st[2] - a[2] * st[1], a[2] * st[0] - a[0] * st[2], a[0] * st[1] - a[1] * st[0]], ln = Math.hypot(n[0], n[1], n[2]);
    const c = (a[0] * st[0] + a[1] * st[1] + a[2] * st[2]) / (La * La);
    FOLD[side < 0 ? 'mainL' : 'mainR'] = { pivot: piv, axle, axis: n.map((v) => v / ln), ang: Math.acos(c > 1 ? 1 : c < -1 ? -1 : c) };
  }
  /* (the nose leg aft about the starboard axis: a negative turn takes its foot back and up) */
  FOLD.nose = { pivot: [XN - 0.01, tab(LOFT.bot, XN) + 0.02, 0], axle: [XN, -GROUND + 0.16, 0], axis: [0, 0, -1], ang: PI / 2 };
  /* each leg's fold as the flying body has it: its axes (forward, right, down: the drawing's x, z and -y), and the leg's
     mass, its centre as it hangs between the wheel at the axle and the leg's own along it (EST: a main's 21 kg, 9 of it
     the 6.00-6 wheel, tyre and brake; the nose's 12, 5 of it its 5.00-5 wheel and fork) */
  const foldOf = (k        , m        , mw        ) => {
    const F = FOLD[k], P = F.pivot, A = F.axle, c = [0, 1, 2].map((i) => (mw * A[i] + (m - mw) * (P[i] + A[i]) / 2) / m);
    const body = (v          ) => [v[0], v[2], -v[1]], p = body(P), ax = body(F.axis), cc = body(c);
    return { ch: 5, ang: F.ang, m, px: p[0], py: p[1], pz: p[2], ax: ax[0], ay: ax[1], az: ax[2], cx: cc[0], cy: cc[1], cz: cc[2] };
  };
  /* (Brakes) each main wheel's single-disc brake as the torque its hydraulics give: a firm push of 400 N on a toe pedal
     (EST), the pedal's lever 4 to 1 onto a master cylinder of 3/4 in bore (EST): 5.6 MPa; the caliper's two pistons of
     1.5 in (EST: a builders' forum's nominal figure, the brake's drawing not in hand) clamp the disc with 12.8 kN, its
     organic linings (mu 0.35, EST) gripping both faces at 0.072 m from the axle (EST): 645 N m at full push, over the
     6.00-6 tyre's rolling radius (0.20 m loaded, EST from its 17.5 in): 3.2 kN on each wheel, more than its tyre holds
     on dry asphalt with the aeroplane at gross. The pedal's share of the push is its share of that torque. */
  const TOE = 400, LEVER = 4, BORE = 0.75 * IN, PIST = 1.5 * IN, MUL = 0.35, RDISC = 0.072, RT = 0.20;
  const TB = 2 * MUL * (TOE * LEVER / (PI / 4 * BORE * BORE)) * (2 * PI / 4 * PIST * PIST) * RDISC;
  const MAIN = { L: 0.60, travel: 0.20, k: 62700, c: 1060, mur: 0.02, mub: 0.5, mus: 0.7, kt: 250000, ct: 2000, rmax: 30 * DEG, ch: 5, Tb: TB, rt: RT };
  for (const side of [-1, 1]) parts.push({ id: 'main' + (side < 0 ? 'L' : 'R'), kind: 'wheel', mass: 21, at: [XM, side * YM, 0.69], effects: {
    wheel: Object.assign({ diff: side, toe: side }, MAIN), drag: { area: 0.034, ch: 5 }, fold: foldOf(side < 0 ? 'mainL' : 'mainR', 21, 9) } });
  /* (Brakes) the nose wheel steers about 15 degrees each way with the pedals through its spring bungee, and castors on
     against the bungee to 30 degrees with a brake (the 172RG handbook's own figures; 7.148 had the 172N's 10 degrees,
     EST). Its fork's trail 0.05 m behind the swivel (EST, from the drawn fork); the bungee a spring cartridge set up with
     25 N m of preload at the fork, so the pedals steer it firmly through a taxi turn's small twists, and 130 N m/rad past
     that (EST both: so that the tyre's sideways grip on a one-brake pivot, some 60 N m about the swivel, swings it the
     further 15 degrees to its stop); its shimmy damper 20 N m s/rad (EST: it follows in about a sixth of a second). */
  parts.push({ id: 'nose', kind: 'wheel', mass: 12, at: [XN, 0, 0.68], effects: {
    wheel: { L: 0.60, travel: 0.15, k: 50300, c: 3150, mur: 0.02, mub: 0, mus: 0.6, kt: 150000, ct: 1500, steer: 15 / (17 + 44 / 60), rmax: 30 * DEG, ch: 5,
      bungee: 130, pre: 25, trail: 0.05, castMax: 30 * DEG, damp: 20 },
    /* (piece 5) the nose leg stands under the cowling, in the slipstream */
    drag: { area: 0.026, ch: 5, slip: 1 }, fold: foldOf('nose', 12, 5) } });

  /* ---- what it carries, at the handbook's arms ---- */
  const arm = (inches        ) => -inches * IN;
  /* ((Finals) the fuel at 48.0 in and the second baggage area at 115, the handbook's figure 6-3: 7.148 had 46 and 116) */
  for (const side of [-1, 1]) parts.push({ id: 'tank' + (side < 0 ? 'L' : 'R'), kind: 'tank', at: [arm(48), side * 1.6, Z0 - 1.6 * TDIH], effects: { tank: { cap: 31 * KGAL } } });
  parts.push({ id: 'front', kind: 'cabin', at: [arm(37), 0, 0.1], effects: { hold: { max: 300 } } });
  parts.push({ id: 'rear', kind: 'cabin', at: [arm(73), 0, 0.1], effects: { hold: { max: 240 } } });
  parts.push({ id: 'bagA', kind: 'cargo', at: [arm(95), 0, 0.2], effects: { hold: { max: 200 * LB } } });
  parts.push({ id: 'bagB', kind: 'cargo', at: [arm(115), 0, 0.15], effects: { hold: { max: 50 * LB } } });
  parts.push({ id: 'yoke', kind: 'controls', at: [arm(20), -0.35, -0.3], effects: { controls: {
    eLo: -23 * DEG, eHi: 28 * DEG, eTau: 0.05, eRate: 100 * DEG, aLo: -20 * DEG, aHi: 20 * DEG, aTau: 0.05, aRate: 100 * DEG,
    rLo: -(17 + 44 / 60) * DEG, rHi: (17 + 44 / 60) * DEG, rTau: 0.05, rRate: 80 * DEG, fLo: 0, fHi: 30 * DEG, fRate: 3.5 * DEG,
    /* (Operation 7.151) the propeller lever on the valve channel, which a 172 has no other use for: back to its stop in a
       second by hand. (piece 5) The cowl flap on the brake channel (a 172 has no airbrake): its lever on the pedestal
       moves it by a cable, open or shut in half a second by hand */
    sHi: 0, gRate: 0.15, bHi: 1, bTau: 0, bRate: 2, tRate: 1, kRate: 2, vLo: 0, vHi: 1, vTau: 0, vRate: 1, wHi: 0, xHi: 0 } } });

  /* ---- the rest of the empty aircraft: what brings it to 1,558 lb with its centre at 38.5 in ---- */
  const EMPTY = 1558 * LB, XE = arm(38.5);
  let pm = 0, px = 0, pz = 0;
  for (const p of parts) if (p.mass) { pm += p.mass; px += p.mass * p.at[0]; pz += p.mass * p.at[2]; }
  const REST = EMPTY - pm, XR = (EMPTY * XE - px) / REST, ZR = 0.1;
  /* (its own radii, EST, as fractions wings.ts reads: of the half-span, the half-length, the half of their mean; a cabin
     and tail cone of 1.1 by 1.4 m, its mass mostly within 1.4 m fore and aft of its centre) */
  const LEN = (27 * 12 + 5) * IN;
  W.type({
    name: 'c172rg',
    about: 'the Cessna 172RG Cutlass: a four-seat strut-braced high wing, a 180 hp O-360 on a constant-speed propeller, a retractable tricycle gear; built from its shape, its handbook the referee',
    cls: 'prop', radii: [0.45 / (SPAN / 2), 1.4 / (LEN / 2), 1.45 / ((SPAN + LEN) / 4)], mass: REST, span: SPAN, length: LEN,
    cg: [XR, 0, ZR], mac: AREA / SPAN, parts,
  });

  /* A loading, as a loading sheet gives it (people and bags in kg at their stations, fuel in US gallons usable), put into
     a body of the type; and the planform's figures, for the drawing and the checks. */
  function loadout(b     , o                                                                               )      {
    const L = root.CinderWingsLift;
    L.loadAt(b, { front: o.front || 0, rear: o.rear || 0, bagA: o.bagA || 0, bagB: o.bagB || 0 });
    let cap = 0; for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'tank') cap += e.fig.cap;
    const fuel = Math.min(cap, (o.gal == null ? 62 : o.gal) * KGAL);
    for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'tank') b.s[e.off] = e.fig.cap * fuel / cap;
    let m = b.af.m; for (const s of b.af.held) m += s.e.def.mass(b, s.P, s.e.fig, s.e.prep, s.e.off);
    b.m = m;
    return b;
  }
  /* the centre of gravity of a body as loaded (inches aft of the datum, the handbook's way) */
  function arm172(b     )         {
    let m = b.af.own.mass, x = m * b.af.own.cg[0];
    for (const P of b.af.parts) if (P.mass) { m += P.mass; x += P.mass * P.at[0]; }
    for (const s of b.af.held) { const k = s.e.def.mass(b, s.P, s.e.fig, s.e.prep, s.e.off); m += k; x += k * s.P.at[0]; }
    /* ((Finals) and the legs where they are: folded, their mass moved aft) */
    if (W.folded) x += W.folded(b)[0];
    return -x / m / IN;
  }

  const TOPL = LOFT.ws.concat(LOFT.roof, LOFT.aft);
  /* the section at station x (the cabin's top as the side view has it; under the wing the drawing tucks it inside the
     wing's root section, which the air meets instead): its middle and half-height, half-width and the two powers */
  function sectionAt(x        )                                                               {
    const tp = tab(TOPL, x), bt = tab(LOFT.bot, x);
    return { yc: (tp + bt) / 2, h: (tp - bt) / 2, w: tab(LOFT.hw, x), qu: 2 + 6 * tab(LOFT.sq, x, 1), ql: 2 + 6 * tab(LOFT.sq, x, 2) };
  }
  /* the section's area (m^2): each half a superellipse's half, |z/w|^q + |y/h|^q = 1, whose whole is 4 w h G(1+1/q)^2 /
     G(1+2/q); its half-area by the same rule is half of that. Integrated directly here (sixty strips), no Gamma needed. */
  function areaAt(x        )         {
    const S = sectionAt(x), n = 60; let A = 0;
    for (const q of [S.qu, S.ql]) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; A += 2 * S.w * S.h * Math.pow(Math.max(0, 1 - Math.pow(t, q)), 1 / q) / n; }
    return A;
  }
  /* (2c) THE SENSORS, where the air is read (m in the drawing's frame: forward, up, starboard). The two static ports, one
     each side of the forward fuselage (the handbook's "left and right sides of the forward fuselage"; low on it and just
     behind the cowling, where the 172R's manual and pilots put the 172's own: EST 0.15 m behind the firewall, 0.45 m under
     the propeller's axis, on the skin), plumbed together; the pitot under the left wing, its
     mouth 0.33 m ahead of the leading edge 2.2 m out and 0.14 m under the chord line (as the drawing puts it); the stall
     warning's vane in the left wing's leading edge 1.7 m out. */
  const portZ = (x        , y        ) => {
    const S = sectionAt(x), d = (y - S.yc) / S.h, q = d >= 0 ? S.qu : S.ql, k = 1 - Math.pow(Math.min(1, Math.abs(d)), q);
    return S.w * Math.pow(Math.max(0, k), 1 / q);
  };
  /* (Failures 7.184) THE CABIN'S OPENINGS, where its air comes and goes (the drawing's frame; A the effective area, m2, its
     discharge share in it; EST from the drawing and the handbook's section 7): the doors' seals at their aft edges, the
     tail cone's joints and cable exits (the cabin is open aft through the baggage area), the firewall's control boots; the
     ventilators in the wing roots' leading edges (hands.vents), the cabin air door and the heater's muffler shroud
     feeding the manifold by the front seats' feet (hands.cabinAir, hands.cabinHeat), the left door's storm window
     (hands.window). An inlet faces the stream and takes its total pressure less its duct's losses (`inlet`, the share of
     the dynamic pressure it keeps); the rest open on the skin's static. THE DOOR: hinged on its front post, its outline the
     drawing's seams (0.84 m from hinge to aft edge, 1.0 m tall); the air outside it read where its hinge moment has its
     middle (two thirds of the way from the hinge, the arm growing as it goes), and its aft edge, where the air out of its
     gap goes. */
  const onSkin = (x        , y        , s        ) => [x, y, s * portZ(x, y)];
  const CABIN = [
    { id: 'seal L', at: onSkin(-1.66, 0.05, -1), A: 0.0012 }, { id: 'seal R', at: onSkin(-1.66, 0.05, 1), A: 0.0012 },
    { id: 'tail L', at: onSkin(-4.0, 0.0, -1), A: 0.001 }, { id: 'tail R', at: onSkin(-4.0, 0.0, 1), A: 0.001 },
    { id: 'boots L', at: onSkin(-0.3, -0.55, -1), A: 0.0005 }, { id: 'boots R', at: onSkin(-0.3, -0.55, 1), A: 0.0005 },
    { id: 'vent L', at: [LE, -Z0, -0.62], A: 0.0013, hand: 'vents', inlet: 0.7 }, { id: 'vent R', at: [LE, -Z0, 0.62], A: 0.0013, hand: 'vents', inlet: 0.7 },
    { id: 'cabin air', at: onSkin(0.3, -0.40, 1), A: 0.002, hand: 'cabinAir', inlet: 0.5 }, { id: 'heat', at: onSkin(0.8, -0.30, 1), A: 0.0015, hand: 'cabinHeat', inlet: 0.4 },
    { id: 'window', at: onSkin(-1.30, 0.37, -1), A: 0.025, hand: 'window' },
  ];
  /* (the hinge line's and the aft edge's stations, its sill and top; the starboard door's middle and aft edge on the skin,
     the port door's their mirrors) */
  const DOOR = { hinge: -0.82, aft: -1.66, lo: -0.45, hi: 0.55, mid: onSkin(-1.38, 0.05, 1), edge: onSkin(-1.66, 0.05, 1) };
  const SENSORS = {
    ports: [-1, 1].map((s) => [-0.15, -0.45, s * portZ(-0.15, -0.45)]),
    pitot: [-0.35, -Z0 + 2.2 * TDIH - 0.14 + 0.25 * CR * Math.sin(1.5 * DEG), -2.2],
    vane: [LE, -Z0 + 1.7 * TDIH + 0.01, -1.7],
    cabin: CABIN, door: DOOR,
  };
  /* (Wet glass 7.156.1) THE WINDSCREEN'S GLASS, one copy for the water on it (glass-water.ts) and the drawing of its drops
     (c172-cockpit.ts): the skin from its foot on the cowling's deck (station -0.205) up to the wing's root leading edge,
     and round each side down to the sill 0.335 m up, 8 mm outside the skin, where the drawing lays its glass
     (c172-model.ts). It is no flat board: 45 deg from level at its foot and 20 at its top, 0.77 m round its curve at the
     foot and 1.6 m at the top, its sides standing near upright. Its own coordinates: u up its middle (m along the curve),
     v across it at that station (m along the curve, starboard positive). Held as a grid of points, each with its place,
     its outward normal and its unit ways up and across, in the drawing's frame (forward, up, starboard); straight lines
     between them. (Aft of the leading edge the glass is under the wing, out of the rain.) */
  const GLASS = (() => {
    const X0 = -0.205, SILL = 0.335, OUT = 0.008, NU = 24, NV = 32, X1 = LE;
    const skinPt = (x        , th        ) => {
      const S = sectionAt(x), h = S.h + OUT, w = S.w + OUT, c = Math.cos(th), s = Math.sin(th), q = s >= 0 ? S.qu : S.ql;
      const r = Math.pow(Math.pow(Math.abs(c) / w, q) + Math.pow(Math.abs(s) / h, q), -1 / q);
      return [x, S.yc + r * s, r * c];
    };
    /* up the middle: the arc from the foot, station by station */
    const M = 240, xs           = [], ss           = [0];
    for (let k = 0; k <= M; k++) xs.push(X0 + (X1 - X0) * k / M);
    for (let k = 1; k <= M; k++) { const a = skinPt(xs[k - 1], PI / 2), b = skinPt(xs[k], PI / 2); ss.push(ss[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const L = ss[M];
    const xOfU = (u        ) => { let k = 1; while (k < M && ss[k] < u) k++; const f = (u - ss[k - 1]) / Math.max(1e-9, ss[k] - ss[k - 1]); return xs[k - 1] + (xs[k] - xs[k - 1]) * f; };
    /* across each station: the arc from the top down to the sill on the starboard side, as angle against length */
    const N = 160, half           = [], P               = [];
    for (let i = 0; i <= NU; i++) {
      const x = xOfU(L * i / NU);
      let lo = 0, hi = PI / 2;
      for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (skinPt(x, m)[1] < SILL) lo = m; else hi = m; }
      const ths = [PI / 2], ls = [0];
      for (let k = 1; k <= N; k++) { const th = PI / 2 - (PI / 2 - lo) * k / N, a = skinPt(x, ths[k - 1]), b = skinPt(x, th); ths.push(th); ls.push(ls[k - 1] + Math.hypot(b[1] - a[1], b[2] - a[2])); }
      half.push(ls[N]);
      const row             = [];
      for (let j = 0; j <= NV; j++) {
        const f = -1 + 2 * j / NV, want = Math.abs(f) * ls[N];
        let k = 1; while (k < N && ls[k] < want) k++;
        const th = ths[k - 1] + (ths[k] - ths[k - 1]) * (want - ls[k - 1]) / Math.max(1e-9, ls[k] - ls[k - 1]);
        row.push(skinPt(x, f >= 0 ? th : PI - th));
      }
      P.push(row);
    }
    /* each point's ways up and across (by its neighbours) and its outward normal, across x up */
    const G = new Float64Array((NU + 1) * (NV + 1) * 12);
    const unit = (v          ) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
      const p = P[i][j], pu0 = P[Math.max(0, i - 1)][j], pu1 = P[Math.min(NU, i + 1)][j], pv0 = P[i][Math.max(0, j - 1)], pv1 = P[i][Math.min(NV, j + 1)];
      const eu = unit([pu1[0] - pu0[0], pu1[1] - pu0[1], pu1[2] - pu0[2]]), ev = unit([pv1[0] - pv0[0], pv1[1] - pv0[1], pv1[2] - pv0[2]]);
      const n = unit([eu[1] * ev[2] - eu[2] * ev[1], eu[2] * ev[0] - eu[0] * ev[2], eu[0] * ev[1] - eu[1] * ev[0]]);
      const o = (i * (NV + 1) + j) * 12;
      G.set(p, o); G.set(n, o + 3); G.set(eu, o + 6); G.set(ev, o + 9);
    }
    let area = 0, hMax = 0;
    for (let i = 0; i < NU; i++) area += (half[i] + half[i + 1]) * L / NU;
    for (const h of half) hMax = Math.max(hMax, h);
    /* the half-width round the curve at u (m) */
    const halfAt = (u        ) => { const t = Math.min(NU, Math.max(0, u / L * NU)), i = Math.min(NU - 1, Math.floor(t)), f = t - i; return half[i] + (half[i + 1] - half[i]) * f; };
    /* the point (u, v) of the glass into out (12 numbers: place, outward normal, way up, way across), straight between
       the grid's points; false off the glass */
    const at = (u        , v        , out                         ) => {
      const h = halfAt(u); if (u < 0 || u > L || Math.abs(v) > h) return false;
      const t = Math.min(NU, Math.max(0, u / L * NU)), i = Math.min(NU - 1, Math.floor(t)), fu = t - i;
      const s = Math.min(NV, Math.max(0, (v / h + 1) / 2 * NV)), j = Math.min(NV - 1, Math.floor(s)), fv = s - j;
      const a = (i * (NV + 1) + j) * 12, b = a + 12, c = a + (NV + 1) * 12, d = c + 12;
      const wa = (1 - fu) * (1 - fv), wb = (1 - fu) * fv, wc = fu * (1 - fv), wd = fu * fv;
      for (let k = 0; k < 12; k++) out[k] = G[a + k] * wa + G[b + k] * wb + G[c + k] * wc + G[d + k] * wd;
      return true;
    };
    return { L, half: halfAt, halfMax: hMax, area, at, foot: [X0, SILL], sill: SILL };
  })();
  root.CinderC172 = {
    glass: GLASS,
    MARK: 'c172rg',
    PLAN: { span: SPAN, half: HALF, area: AREA, CR, CT, Y1, LE, XC4, Z0, dih: DIH, edges: EDGE, flap: FLAP, ail: AIL, tailX: XT, tailSpan: HSPAN, tailS: HT, finS: VT, finH: VH, length: LEN, nose: XN, main: XM, track: 2 * YM, ground: GROUND, wheelR: RW, fold: FOLD,
      loft: LOFT, sensors: SENSORS },
    EMPTY: { kg: EMPTY, arm: 38.5, rest: REST, restArm: -XR / IN },
    loadout, arm: arm172, KGAL, IN, LB, tab, sectionAt, areaAt, chordAt, incAt,
  };
  if (typeof module !== 'undefined') module.exports = root.CinderC172;
})(typeof globalThis !== 'undefined' ? globalThis : this);
