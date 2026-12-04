/* GENERATED from src/ships.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ships.ts (Sea lanes 7.37, piece 1): a displacement ship's motion, the one model of it at every distance.

   A ship on passage is a mass on a lane, so, like a train, its motion has one degree of freedom: how far along it is.
   What moves it is the balance naval architects have used since Froude: the push her screw gives from the power her
   engine delivers, against the water's and the air's resistance to the hull. The resistance has four parts here:

     friction         the water dragged along the wetted hull: the ITTC-1957 line, C_F = 0.075 / (log10 Re - 2)^2,
                      raised by a form factor 1 + k for a hull that is not a flat plate (Watanabe's k, from the hull's
                      fullness and proportions), and Holtrop's correlation allowance for the roughness of a real hull
     wave-making      the waves the hull makes and leaves behind: nothing at a crawl, then rising steeply with the
                      Froude number Fn = v / sqrt(g L). Holtrop and Mennen's regression (1982, re-analysed by Holtrop
                      1984), its smooth envelope: R_W = c1 rho g V exp(m1 Fn^-0.9). Their term m4 cos(lambda Fn^-2) makes
                      the humps and hollows of a real hull's curve; it is left out (EST), because below Fn 0.25, where
                      these ships work, it is a few per cent, and the brief is the envelope's shape
     the air          the superstructure in the wind she makes and the wind that blows: 0.5 rho_air C_X A_T u|u|, u the
                      wind along her length (EST: C_X 0.8, in the band Blendermann measured for cargo ships)
     the sea          added resistance in waves, summed over the sea's spectrum (a Pierson-Moskowitz spectrum of the
                      sea's height and period), wave by wave: R_AW = 2 sum S(w) r(w) dw, r(w) the mean resistance a
                      regular wave of unit height-squared brings. r has two parts, as STAWAVE-2 has them (ITTC
                      7.5-04-01-01.1, 2017; ISO 15016): the short waves reflected off the bow, STAWAVE-1's
                      1/2 rho g B sqrt(B / L_BWL) in the short-wave limit, times the share of a wave a hull of her
                      draught reflects (Fujii and Takahashi's alpha from the Bessel functions of kT: nothing in a
                      long swell, all of a short chop); and her pitching and heaving in waves near her own length,
                      STAWAVE-2's peak 4 rho g (B^2 / L) a1 a2 and its shape, the peak put at a wave 1.2 of her
                      length at Fn 0.2 (EST: Liu and Papanikolaou's experiments put it at 1.0 to 1.3; it moves to
                      longer waves as she goes faster). The motion part is what makes a sea of waves near her length
                      the worst for her, and keeps a growing sea dearer as it grows. Less on the beam and least
                      astern (EST: the share by heading is ours). The sea is the weather's: the wind's speed and the
                      fetch it has blown over (JONSWAP's fetch-limited growth, Hasselmann et al. 1973, no higher than
                      the fully developed sea of Pierson and Moskowitz 1964)

   THE PUSH. The engine's power reaches the water through the shaft and the screw at a propulsive efficiency eta_D (0.6
   to 0.7 for a single-screw merchant ship; it folds in the hull's wake, the thrust deduction and the screw's own
   efficiency), so the push is eta_D P / v, no more than the screw's bollard pull at a crawl. She settles where the
   push meets the resistance: eta_D P = R v. Her mass is her displacement and the water she carries with her (the added
   mass in surge, EST 6 to 7 per cent).

   THE MASTER holds his service speed on the service rating (85 % of the engine's maximum, the usual), and the service
   speed is the one that rating gives in calm water with the 15 % sea margin kept, so a moderate sea costs her nothing
   and more than that slows her. Into a heavy sea he eases her (EST: once the sea on the bow passes about a fortieth of
   her length, a tenth of her speed for every metre more, never below 40 %), and where the sea and the wind ask more
   than the service rating gives, she makes what it gives. In the approaches he keeps to the harbour's speeds and comes
   down on a braking curve to the roads or the berth. He rings for what brings her to the speed he wants within the
   step: ahead within the service rating, or, in the harbour and the approaches, astern within half her power; never
   full ahead because she is a little slow, which near the berth would run her into it.

   Nothing here knows whether the ship is a line on the atlas or a hull in a battle. The world steps it a minute at a
   time (sea.ts); a battle will step it at its own step. The model is the same; only the step differs. Its sea is the
   battle's (chassis-ground.ts: 1025 kg/m^3), whose water drag is a bluff box's for a vehicle swimming at a walk;
   a hull's at service speed is this file's.

     CinderShips.CLASSES              the ships, fictional, in the band real ships of their kind occupy
     CinderShips.FLEET                their names (PROPOSALS) and owners
     CinderShips.hull(cls, cargoT)    a loading condition: displacement, draught, wetted surface and the resistance's terms
     CinderShips.seaState(U, fetchKm) the significant wave height and peak period of a wind sea
     CinderShips.resist(h, v, sea)    the resistance at v (N), and its parts
     CinderShips.push(h, v, P)        the push of P watts at v (N)
     CinderShips.power(h, v, sea)     the power the engine must deliver to hold v (W)
     CinderShips.settle(h, P, sea)    the speed P settles at (m/s)
     CinderShips.master(st, h, look, sea, dt)  the master's power from what lies ahead and the sea, for a step of dt
     CinderShips.step(st, h, sea, dt) one step of the forces: st {v, P, astern} -> st.a, st.v */
(function (root     ) {
  'use strict';
  const G = 9.81, KN = 1852 / 3600, RHO_AIR = 1.225;
  /* sea water: the battle's density (chassis-ground.ts water.sea), and its kinematic viscosity at 15 C (ITTC 7.5-02-01-03,
     1.19e-6 m^2/s; colder water is more viscous and its friction a little higher, not modelled: EST) */
  const rho = ()         => { const S = root.CinderSim && root.CinderSim.Simulation; return S && S.chassisGround && S.chassisGround.water ? S.chassisGround.water.sea : 1025; };
  const NU = 1.19e-6;
  /* (Open water) the battle steps ships with this file now: its transcendentals are the maths kit's (dmath.js says why) */
  const DM      = root.CinderDMath || { exp: Math.exp, log10: Math.log10, ln: Math.log, cbrt: Math.cbrt, cos: Math.cos };
  const S      = root.CinderShips || (root.CinderShips = {});
  S.KN = KN;

  /* ---- the ships ----------------------------------------------------------------------------------------------- */
  /* A class: length between perpendiculars, beam, design draught (m); block, midship and waterplane coefficients; the
     centre of buoyancy (Holtrop's lcb, % of L forward of midships); lightship and deadweight (t); what she carries;
     installed power (W, maximum continuous rating); service speed (kn: what her service rating gives laden in calm
     water with the 15 % sea margin kept, to a tenth or two); propulsive efficiency; the area she shows the
     wind end on (m^2); the length of her bow on the waterline to 95 % of her beam (m, for STAWAVE-1); her added mass
     in surge (of her displacement). All EST, in the band of real ships of the kind (the 1990s-2010s):
       a coastal product tanker of some 5,000 dwt: 90-105 m, 15-17 m beam, 6-6.8 m draught, 2-3 MW, 11-13 kn
       a general cargo ship of some 7,000 dwt: 105-120 m, 17-19 m, 6.5-7.5 m, 3-4.5 MW, 13-14 kn
       a ro-ro of the military sealift kind, smaller than the 193 m 'Point' class: 140-160 m, 22-25 m, 6-7 m,
         6-9 MW on two screws, 16-18 kn, 1,500-2,600 lane metres */
  const CLASSES                      = {
    tanker: { key: 'tanker', name: 'coastal product tanker', L: 98, B: 16.4, T: 6.3, cb: 0.76, cm: 0.985, cwp: 0.85, lcb: 1.5,
      light: 2450, dwt: 5400, cap: { m3: 6000 }, mcr: 2400e3, service: 12.5, etaD: 0.64, At: 210, Lbwl: 16, a11: 0.07,
      note: 'six cargo tanks a side, coated for clean products: diesel and heating oil in their own tanks' },
    freighter: { key: 'freighter', name: 'general cargo ship', L: 112, B: 18.2, T: 7.0, cb: 0.70, cm: 0.98, cwp: 0.80, lcb: 0,
      light: 2950, dwt: 7300, cap: { t: 7000 }, mcr: 3200e3, service: 13.5, etaD: 0.68, At: 260, Lbwl: 22, a11: 0.07,
      note: 'three holds and her own cranes: crates, ammunition, stores' },
    roro: { key: 'roro', name: 'ro-ro', L: 150, B: 23.4, T: 6.6, cb: 0.60, cm: 0.97, cwp: 0.75, lcb: -1.5,
      light: 7650, dwt: 6600, cap: { t: 6000, lane: 1900 }, mcr: 6600e3, service: 16.5, etaD: 0.66, At: 480, Lbwl: 35, a11: 0.06,
      note: 'a stern ramp and three vehicle decks: armour driven aboard and lashed' }
  };
  S.CLASSES = CLASSES;
  /* the fleets (names are PROPOSALS, nu: true): the Corridor's tankers are Meridian's charters, named for the steppe's
     winds, since what they carry is the plains' fuel; the Compact's ships for places of their own coasts */
  S.FLEET = {
    meridian: { tanker: ['Buran', 'Purga', 'Sukhovei', 'Moryana', 'Afganets', 'Karaburan', 'Shurgan', 'Viyuga'] },
    coalition: { roro: ['Holmness', 'Saltcote'], freighter: ['Wadloper', 'Skylge', 'Zeeweert'] }
  };

  /* ---- a loading condition --------------------------------------------------------------------------------------- */
  /* Her displacement is her lightship, her bunkers and stores (EST 6 % of her deadweight), her cargo and, light, the
     ballast water she takes to keep her screw and her forefoot in the water (EST: to 45 % of her deadweight). The
     draught from it at her block coefficient (kept the same at every draught: EST). */
  S.hull = function (cls        , cargoT         )      {
    const C = CLASSES[cls]; if (!C) return null;
    const r = rho(), L = C.L, B = C.B, cb = C.cb;
    let mass = C.light + 0.06 * C.dwt + Math.max(0, cargoT || 0);
    const ballast = Math.max(0, C.light + 0.45 * C.dwt - mass); mass += ballast;
    const V = mass * 1000 / r, T = V / (cb * L * B), Cp = cb / C.cm;
    /* the wetted surface: Denny and Mumford's S = 1.7 L T + V / T */
    const Sw = 1.7 * L * T + V / T;
    /* the form factor: Watanabe (1973), as Molland, Turnock and Hudson give it (Ship Resistance and Propulsion, 2011):
       k = -0.095 + 25.6 C_B / ((L/B)^2 sqrt(B/T)) */
    const k = -0.095 + 25.6 * cb / ((L / B) * (L / B) * Math.sqrt(B / T));
    /* Holtrop and Mennen's wave-making terms (Holtrop 1984): the half angle of entrance from the hull's form; c1 from the
       beam, draught and entrance; m1 from the proportions and the prismatic coefficient. No bulb (c2 1), no transom
       immersed (c5 1). */
    const LR = L * (1 - Cp + 0.06 * Cp * C.lcb / (4 * Cp - 1));
    const iE = 1 + 89 * DM.exp(-Math.pow(L / B, 0.80856) * Math.pow(1 - C.cwp, 0.30484) * Math.pow(1 - Cp - 0.0225 * C.lcb, 0.6367)
      * Math.pow(LR / B, 0.34574) * Math.pow(100 * V / (L * L * L), 0.16302));
    const BL = B / L, c7 = BL < 0.11 ? 0.229577 * Math.pow(BL, 1 / 3) : BL < 0.25 ? BL : 0.5 - 0.0625 / BL;
    const c1 = 2223105 * Math.pow(c7, 3.78613) * Math.pow(T / B, 1.07961) * Math.pow(90 - iE, -1.37565);
    const c16 = Cp < 0.8 ? 8.07981 * Cp - 13.8673 * Cp * Cp + 6.984388 * Cp * Cp * Cp : 1.73014 - 0.7067 * Cp;
    const m1 = 0.0140407 * L / T - 1.75254 * DM.cbrt(V) / L - 4.79323 * BL - c16;
    /* the correlation allowance (Holtrop 1984, for a hull of average roughness and a draught over 4 % of her length) */
    const CA = 0.006 * Math.pow(L + 100, -0.16) - 0.00205;
    /* the waves' two parts at this draught (see resist): what each frequency's wave reflected off the bow brings, and the
       height of the motion part's peak before her speed's share of it */
    const rr = new Float64Array(WN);
    for (let i = 0; i < WN; i++) { const w = W0 + i * DW; rr[i] = 0.5 * r * G * B * Math.sqrt(B / C.Lbwl) * reflects(w * w / G * T); }
    const cm = 4 * r * G * B * B / L * 60.3 * Math.pow(cb, 1.34), wm = Math.sqrt(2 * Math.PI * G / (1.2 * L));
    return { C, cls, cargo: Math.max(0, cargoT || 0), ballast, mass, V, T, Cp, Sw, k, iE, c1, m1, CA, rho: r, rr, cm, wm,
      massEff: mass * 1000 * (1 + C.a11), P: C.mcr, econ: 0.85 * C.mcr, vs: C.service * KN };
  };

  /* ---- the waves a hull feels ---------------------------------------------------------------------------------- */
  /* the frequencies the sea is summed over (rad/s): from a swell of 40 s to a chop of 1.5 s, in even steps */
  const WN = 72, W0 = 0.15, DW = 0.055;
  /* the modified Bessel functions I1 and K1 (Abramowitz and Stegun 9.8.3, 9.8.4, 9.8.7, 9.8.8, the polynomial fits) */
  function besI1(x        )         {
    if (x < 3.75) { const t = (x / 3.75) ** 2; return x * (0.5 + t * (0.87890594 + t * (0.51498869 + t * (0.15084934 + t * (0.02658733 + t * (0.00301532 + t * 0.00032411)))))); }
    const t = 3.75 / x;
    return DM.exp(x) / Math.sqrt(x) * (0.39894228 + t * (-0.03988024 + t * (-0.00362018 + t * (0.00163801 + t * (-0.01031555 + t * (0.02282967 + t * (-0.02895312 + t * (0.01787654 - t * 0.00420059))))))));
  }
  function besK1(x        )         {
    if (x <= 2) { const t = x * x / 4; return DM.ln(x / 2) * besI1(x) + (1 / x) * (1 + t * (0.15443144 + t * (-0.67278579 + t * (-0.18156897 + t * (-0.01919402 + t * (-0.00110404 - t * 0.00004686)))))); }
    const t = 2 / x;
    return DM.exp(-x) / Math.sqrt(x) * (1.25331414 + t * (0.23498619 + t * (-0.0365562 + t * (0.01504268 + t * (-0.00780353 + t * (0.00325614 - t * 0.00068245))))));
  }
  /* the share of a wave's energy a wall of draught T reflects, from kT (k the wave number): Fujii and Takahashi's
     alpha = pi^2 I1^2 / (pi^2 I1^2 + K1^2). A wave much longer than she is deep passes under her; a short one does not */
  /* (Afloat) the mean push a regular wave of unit amplitude (wavenumber k) reflected off her bow gives her, head on: STAWAVE-1's
     1/2 rho g B sqrt(B / L_BWL) times the share her draught turns back. The battle's hulls take it wave by wave (hull.ts). */
  S.reflectRes = (h     , k        )         => 0.5 * h.rho * G * h.C.B * Math.sqrt(h.C.B / h.C.Lbwl) * reflects(k * h.T);
  function reflects(kT        )         {
    const x = Math.min(30, Math.max(1e-4, kT)), a = Math.PI * besI1(x), b = besK1(x);
    return a * a / (a * a + b * b);
  }
  /* the motion part's shape about its peak (STAWAVE-2: rising as the 11th power below it, falling as the -8.5th above).
     The whole powers are multiplied out: this runs for every frequency of every step of every ship at sea */
  const motion = (wb        ) => {
    const w2 = wb * wb, w4 = w2 * w2, w8 = w4 * w4, w14 = w8 * w4 * w2;
    return wb < 1 ? w8 * w2 * wb * DM.exp(11 / 14 * (1 - w14)) : DM.exp(8.5 / 14 * (1 - 1 / w14)) / (w8 * Math.sqrt(wb));
  };
  /* STAWAVE-2's speed term a2: the motion part grows with the Froude number to a peak near Fn 0.43 */
  const a2Of = (Fn        ) => Fn < 0.12 ? 0.0072 + 0.1676 * Fn : Math.pow(Fn, 1.5) * DM.exp(-3.5 * Fn);
  /* A sea's spectrum S(w) at each frequency, and the reflected part's sum (which does not change with her speed), kept
     for the last sea each hull was asked about: the weather holds a sea for an hour or more and every step asks about it
     four times. Frequencies where the sea holds under a billionth of its peak are left out (far below the peak the
     spectrum falls as exp(-1.25 (wp/w)^4), so a long swell is nothing in a short sea); they add nothing a sum can see. */
  const SPEC = new WeakMap          ();
  function spectrum(h     , Hs        , Tp        )      {
    const k = SPEC.get(h); if (k && k.Hs === Hs && k.Tp === Tp) return k;
    const wp = 2 * Math.PI / Math.max(1, Tp), wp4 = wp * wp * wp * wp, A = 5 / 16 * Hs * Hs * wp4;
    const Sw = new Float64Array(WN); let top = 0, Rr = 0;
    for (let i = 0; i < WN; i++) {
      const w = W0 + i * DW, w5 = w * w * w * w * w;
      Sw[i] = A / w5 * DM.exp(-1.25 * wp4 / (w5 / w)); Rr += 2 * Sw[i] * h.rr[i] * DW; if (Sw[i] > top) top = Sw[i];
    }
    const on           = []; for (let i = 0; i < WN; i++) if (Sw[i] > 1e-9 * top) on.push(i);
    const s = { Hs, Tp, Sw, Rr, on }; SPEC.set(h, s); return s;
  }
  /* the mean added resistance in a sea of height Hs (m) and peak period Tp (s), head on, at Froude number Fn: the
     spectrum's every frequency times what a regular wave of it brings */
  function addedHead(h     , Hs        , Tp        , Fn        )         {
    const sp = spectrum(h, Hs, Tp), Sw = sp.Sw, on = sp.on;
    const wm = h.wm * Math.pow(Math.max(0.05, Fn) / 0.2, 0.143), cm = h.cm * a2Of(Fn);
    let R = 0;
    for (let j = 0; j < on.length; j++) { const i = on[j]; R += Sw[i] * motion((W0 + i * DW) / wm); }
    return sp.Rr + 2 * cm * R * DW;
  }
  S.addedHead = addedHead;

  /* ---- the sea ------------------------------------------------------------------------------------------------- */
  /* A wind sea from the wind (U, m/s at 10 m) and the fetch it has blown over (km): JONSWAP's growth,
     g H_s / U^2 = 1.6e-3 sqrt(g F / U^2), and g T_p / U = 0.286 (g F / U^2)^(1/3), until the sea is fully developed
     (g H_s / U^2 = 0.243, g T_p / U = 8.13: Pierson-Moskowitz, in the wind at 10 m). How long the wind has blown is not
     counted: the sea is taken as grown to its fetch (EST). */
  S.seaState = function (U        , fetchKm        )                             {
    /* (Open water) the one law of a wind sea is waves.ts's; this is it where that file is loaded */
    const WV = root.CinderWaves; if (WV && WV.windSea) { const w = WV.windSea(U, fetchKm); return { Hs: w.Hs, Tp: w.Tp }; }
    const u = Math.max(0.5, U || 0), x = G * Math.max(1, fetchKm || 0) * 1000 / (u * u);
    const Hs = Math.min(1.6e-3 * Math.sqrt(x), 0.243) * u * u / G, Tp = Math.min(0.286 * DM.cbrt(x), 8.13) * u / G;
    return { Hs, Tp };
  };
  /* the share of the head sea's added resistance at an angle off the bow (rad: 0 head, pi astern): EST */
  const headShare = (rel        ) => { const c = (1 + DM.cos(rel)) / 2; return 0.15 + 0.85 * c * c; };

  /* ---- the resistance ------------------------------------------------------------------------------------------- */
  /* sea: {windMs, windRel (rad, where the wind comes from, off the bow), Hs (m), Tp (s), waveRel (rad)}, or null for calm
     water */
  S.resist = function (h     , v        , sea      )      {
    const C = h.C, r = h.rho, va = Math.abs(v), q = 0.5 * r * v * va;
    const Re = Math.max(1e5, va * C.L / NU), lg = DM.log10(Re) - 2, CF = 0.075 / (lg * lg);
    const RF = q * h.Sw * CF * (1 + h.k);
    const RA = q * h.Sw * h.CA;
    const Fn = va / Math.sqrt(G * C.L);
    const RW = Fn < 0.02 ? 0 : Math.sign(v) * h.c1 * r * G * h.V * DM.exp(h.m1 * Math.pow(Fn, -0.9));
    const U = sea ? sea.windMs || 0 : 0, u = v + U * DM.cos(sea ? sea.windRel || 0 : 0);
    const Rair = 0.5 * RHO_AIR * 0.8 * C.At * u * Math.abs(u);
    const Hs = sea ? sea.Hs || 0 : 0;
    const Raw = Hs > 0 && v > 0 ? addedHead(h, Hs, sea.Tp || 6, Fn) * headShare(sea.waveRel || 0) : 0;
    return { R: RF + RA + RW + Rair + Raw, RF, RA, RW, Rair, Raw, Fn, Re, CF };
  };
  const Rt = (h     , v        , sea     ) => S.resist(h, v, sea).R;
  /* the push of P (W) at v: what the screw gives through eta_D, no more than its bollard pull at a crawl (EST: 0.15 N a
     watt, some 1.5 t a hundred kilowatts, the usual figure for an open fixed-pitch screw). Astern the screw gives less
     (EST: 0.6 of it). */
  S.push = function (h     , v        , P        , astern          )         {
    if (!P) return 0;
    const F = Math.min(h.C.etaD * P / Math.max(0.05, Math.abs(v)), 0.15 * P);
    /* (Boats away) braking her way ahead, the reversed screw gives its bollard pull; once she has way astern it gives less
       the faster she goes, as it does ahead (v signed: under nought, way astern). It gave its bollard pull at any speed,
       and an assault boat ran astern at ten knots. */
    return astern ? -0.6 * (v < 0 ? Math.min(h.C.etaD * P / Math.max(0.05, -v), 0.15 * P) : 0.15 * P) : F;
  };
  /* the power the engine must deliver to hold v (W) */
  S.power = function (h     , v        , sea      )         { const R = Math.max(0, Rt(h, v, sea)); return Math.max(R * v / h.C.etaD, R / 0.15); };
  /* the speed P settles at: where its push meets the resistance (bisection) */
  S.settle = function (h     , P        , sea      )         {
    let lo = 0, hi = 15;
    if (S.push(h, 0.05, P) <= Rt(h, 0.05, sea)) return 0;
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (S.push(h, m, P) > Rt(h, m, sea)) lo = m; else hi = m; }
    return lo;
  };

  /* ---- the master ------------------------------------------------------------------------------------------------- */
  /* look: {d: metres to where he must be stopped (Infinity if nowhere); lim: the harbour's speeds ahead, [{d: metres to
     where it begins (0 inside), v: its speed}] (or the one as dHarb, vHarb)}. He plans to come down at a gentle EST
     0.012 m/s^2 (a ship is slowed by easing her engine and letting the water take her way off, then astern for the last
     of it), with a minute's reaction. dt is the step he rings for (60 s if not given). Sets st.P (W), st.astern,
     st.want (m/s) and st.why: 'service', 'eased' (for the sea), 'power' (all the service rating gives), 'harbour',
     'approach', 'stopped'. */
  S.master = function (st     , h     , look     , sea     , dt         )      {
    const C = h.C, vs = h.vs, v = st.v, plan = 0.012, step = dt || 60;
    const Heff = sea ? (sea.Hs || 0) * (0.4 + 0.6 * Math.max(0, DM.cos(sea.waveRel || 0))) : 0, Hok = 0.025 * C.L;
    const ease = Heff > Hok ? Math.max(0.4, 1 - 0.1 * (Heff - Hok)) : 1;
    let want = vs * ease, why = ease < 0.98 ? 'eased' : 'service';
    /* the harbour's speeds (the dock's, the channel's), each on the curve from the open sea down to it */
    const lims        = look.lim ? look.lim.slice() : [];
    if (look.vHarb != null) lims.push({ d: look.dHarb, v: look.vHarb });
    for (const L of lims) {
      const vh = L.d <= 0 ? L.v : Math.sqrt(L.v * L.v + 2 * plan * Math.max(0, L.d - 60 * v));
      if (vh < want) { want = vh; why = 'harbour'; }
    }
    if (look.d != null && isFinite(look.d)) {
      const room = look.d - 60 * v - 15, vd = room <= 0 ? 0 : Math.sqrt(2 * plan * room);
      if (vd < want) { want = vd; why = 'approach'; }
      if (look.d < 25 && v < 0.3) { st.P = 0; st.astern = false; st.want = 0; st.why = 'stopped'; return st; }
    }
    /* the push that brings her to that speed within the step: the water's and the air's resistance at her speed now, and
       her mass (with the water she carries) to be quickened or checked. Ahead, the power that gives it (no more than
       the service rating); slowing at sea, he eases the engine and lets the water take her way; in the harbour and the
       approaches he goes astern for what the water will not do in time (no more than half her power), and within a
       tenth of a metre a second of the speed he wants, he lets her run (EST) */
    const R = Rt(h, v, sea), F = R + h.massEff * (want - v) / step;
    st.astern = false;
    if (F > 0) st.P = Math.min(h.econ, Math.max(F * Math.max(0.05, v) / C.etaD, F / 0.15));
    else if ((why === 'harbour' || why === 'approach') && v > want + 0.1) { st.P = Math.min(0.5 * C.mcr, -F / (0.6 * 0.15)); st.astern = true; }
    else st.P = 0;
    if ((why === 'service' || why === 'eased') && S.power(h, want, sea) > h.econ) why = 'power';
    st.want = want; st.why = why;
    return st;
  };

  /* ---- one step of the forces --------------------------------------------------------------------------------------- */
  /* Semi-implicit: the resistance and the push are taken at the new speed by their slope, so a minute's step is stable
     for a ship whose speed settles over three or four minutes. She does not go astern here: stopped, she lies stopped. */
  S.step = function (st     , h     , sea     , dt        )      {
    const v = st.v, F = S.push(h, v, st.P || 0, st.astern), R = Rt(h, v, sea);
    const dv = 0.05, dR = (Rt(h, v + dv, sea) - R) / dv, dF = (S.push(h, v + dv, st.P || 0, st.astern) - F) / dv;
    const a = (F - R) / (h.massEff + dt * Math.max(0, dR - dF));
    st.a = a; st.v = Math.max(0, v + a * dt); st.F = F; st.R = R;
    return st;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
