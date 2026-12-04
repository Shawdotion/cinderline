/* GENERATED from src/sky.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sky.ts (The air aloft 7.38): THE atmosphere of the globe, as fields of latitude, longitude, height above sea level (m)
   and world time (atlas world seconds). One sky: the battle reads it aloft (air.ts), the sea's ships sail through its
   10 m wind (atlas-time.ts seaWind is this), and the map draws it. Pure and deterministic: every number comes from the
   planet (atlas.ts), the clock and the sun (atlas-time.ts) and hash streams of its own; transcendentals are the kit's
   (CinderDMath), so a battle reads the same bits in the page, the worker and the proofs.

     TEMPERATURE   The sea-level-equivalent surface air temperature T0 is a zonal profile with two zones of fast change, at
                   the edge of the Hadley cell (near 30 degrees) and at the polar front (near 52), and a polar fall, each
                   moving with the season; fitted to the observed zonal means (EST, as recalled from Peixoto and Oort 1992,
                   Physics of Climate: about 26.5 C at the equator, 20.5 at 30 N, 6 at 50 N, -1 at 60 N, -22 at the pole).
                   The season is the sun's declination a month late over land and two over the sea (EST: the lags in
                   Hartmann 2016, Global Physical Climatology, ch. 2), mixed by the land's share around the place. Land
                   swings further than the sea: hotter in summer (most in the subtropics), colder in winter (most near the
                   pole). Up from the surface the temperature falls at a lapse that eases from 6.5 K/km in the tropics to
                   5 at the poles (EST, fitted so the tropopause comes out near 193 K in the tropics and 213 K at the
                   poles) to the tropopause, whose height falls from 16.5 km in the tropics through a break near 30
                   degrees to some 11 km in mid-latitudes and 8.5 km at the poles (EST). Above it the lower stratosphere
                   runs straight to its own temperature at 24 km, the same over the tropics and mid-latitudes, cold
                   under the polar night and warm in the polar summer, and is held there (EST, after CIRA-86): so the
                   tropopause's north-south contrast fades upwards, as observed, and does not shear the westerlies into
                   easterlies of a hundred m/s. With T0 = 288.15 K, a lapse of 6.5 K/km and the tropopause at 11 km this
                   is the US Standard Atmosphere 1976 to the tropopause, and within 3 K of it to 24 km (air.ts), which is
                   why the standard is a column of this model and not a rival to it.
     PRESSURE      Sea-level pressure is the belts (the equatorial trough, the subtropical highs, the subpolar lows, the
                   polar highs, each a band in latitude that moves with the sun; EST, after the observed zonal means), a
                   thermal part from the land (a hot land in summer is a low, a cold land in winter a high: 1 hPa a
                   degree of the land's departure from its latitude's mean, EST from the Asian summer low's and the
                   Siberian high's), and the weather's moving lows and highs. Aloft it follows the hydrostatic equation
                   through the column's temperature: a power of T where it has a lapse, an exponential above.
     THE WIND      Above the boundary layer the wind is geostrophic, V = (1/f) k x G, with G the pressure gradient's force
                   per kilogram; G grows with height by the thermal wind, dG/dz = (g/T) grad T (Holton 2004, eq. 3.31 in
                   height), integrated in closed form through the column, so the meridional temperature gradient turns the
                   surface westerlies into jets at the tropopause that ease above it. Near the equator, where f goes to
                   nothing, it is not divided by: between 4 and 14 degrees the wind blends to the trades' own surface wind
                   carried up and turned to a light easterly of 6 m/s at the tropopause (EST: the observed upper easterly
                   of the deep tropics; the Hadley cell's overturning is not modelled), and at the surface the trades'
                   easterly is carried in from 14 degrees either side, eased along the trough (the doldrums). In the
                   boundary layer the wind is
                   the balance of the pressure force, the Coriolis force and the ground's friction (a linear drag r):
                   f k x V + r V = -G, which needs no division by f and blows across the isobars towards the low (r over
                   the sea 3e-5/s and over land 6.5e-5/s, EST: some 16 and 32 degrees across at 45 degrees), mixed into the
                   free wind by the layer's top; below its first hundred metres it falls on the log profile to the ground.
     THE WEATHER   Lows and highs born on every ocean's storm track (the Grey Sea's, the western and eastern oceans' and
                   the southern ocean's all round), each one's birth, track, depth, size and life drawn from a hash stream
                   of its track; the Grey Sea's are the very systems of 7.37. Air going round them is in the gradient
                   wind's balance (the centrifugal force with the Coriolis), not the geostrophic, which for a deep low
                   is half the wind; their circulation is carried up as the column's own pressure carries it.
     LOCAL WINDS   Each from its cause and only where its conditions hold: the sea and land breeze (the land-sea
                   temperature contrast of the day, a density current of speed 0.6 sqrt(g' D)), the slope winds
                   (Prandtl's katabatic and the day's anabatic) and valley winds, the fohn (a cross-ridge flow over a high
                   ridge, the lee air brought down dry), and mountain waves (wavelength 2 pi U / N, trapped by Scorer's
                   condition, with rotors under them). On the Vir sheet the ground is its 2 km relief, elsewhere the
                   planet's degree.
     TURBULENCE    An eddy dissipation rate (EDR = epsilon^(1/3), m^(2/3)/s) summed from its causes: the ground's
                   friction (u*^3 / kz), the day's convection (0.5 w*^3 / z_i), the clear air's shear (from the
                   Richardson number, as the GTG reads it) and the rotors. (Rough air aloft 7.114) The Richardson number
                   is the local one: the large-scale wind's shear with the shear it does not resolve (a named stand-in,
                   shearUn) and a free mountain wave's own shear and lean, the wave growing into the thinner air until it
                   breaks; and the cumulus cells are rough in and near them by their own convection, 0.5 W^3 / D (turbCol).
     MOISTURE      (7.38, round two) The air's water vapour near the ground from what feeds it: the sea's evaporation, the
                   climate's own damp or dry, the season, a wet day's rain, and over water whatever the air brings from
                   upstream; held through the day, so the dawn is near saturation and the afternoon dry. Above the boundary
                   layer the relative humidity is the large-scale vertical motion's (the boundary layer's Ekman pumping
                   from the pressure's curvature): moist over the lows and the equatorial trough, dry under the highs.
     CLOUD         Wherever air is lifted or cooled to saturation, at its height: cumulus by day over warm land and over
                   a sea warmer than its air, based at the lifting condensation level and topped where an entraining parcel
                   lifted against the column's own sounding runs out of buoyancy (fair-weather cumulus, towering cumulus,
                   cumulonimbus to the tropopause), a field of cells each with a place, a size and a life; stratocumulus
                   and stratus under the low air's stability (Klein and Hartmann 1993); the lows' warm-front shields
                   (nimbostratus, altostratus, cirrostratus over the frontal surface's slope) and cold-front bands; mid
                   cloud in the large-scale ascent; cirrus by the jets; radiation fog on a calm clear night and sea fog
                   where moist air crosses colder water. Each with its liquid water, so a line of sight can be told how
                   much cloud it passes; deep cloud rains. Where atlas-time knows the day, its rain and fog are the
                   sky's: the day's cloud (weather().cloud) is the sky's cover.

     CinderSky.at(lat, lon, hASL, t, out?, opts?)   {T (K), p (Pa), rho, u, v (m/s east and north), w, edr, agl, ri}; opts.local
                                                false for the large-scale sky alone
     CinderSky.column(lat, lon, t, heights?, opts?)   a sounding at heights above the ground (default HEIGHTS): {ground,
                                                water, zi, tp, Ttp, psl, levels: [{h, agl, T, p, rho, u, v, w, edr, ri}],
                                                jet {h, ms} (the one rule the names and the map use too), why (the
                                                causes in plain words), named, ctx}
     CinderSky.wind10(lat, lon, t, opts?)       the 10 m wind {u, v, ms, dir (from, degrees), hPa}
     CinderSky.seaWind(lat, lon, t)             the 10 m wind over open water, as atlas-time.ts's seaWind always gave it
     CinderSky.slp(lat, lon, t)                 sea-level pressure (Pa)
     CinderSky.systems(t)                       the lows and highs alive at t
     CinderSky.named(lat, lon, t)               the named winds blowing there
     CinderSky.levels / heightOfP(...)          the map's levels: 10 m, 850, 500, 250 hPa
     CinderSky.grid(level, t, region, budget?)  a cheap gridded sample per world hour and level (the globe at 5 degrees, the
                                                Vir sheet at 20 km), cached
     CinderSky.jets(t, budget?)                 the jet cores by longitude, both hemispheres, cached per world hour
     CinderSky.namedGrid(t, region, budget?)    the named winds where they blow, per world hour (the globe every 10 degrees,
                                                the Vir sheet every 40 km with its local winds), cached
                                                (budget: milliseconds to spend now; the field is kept half-made and null is
                                                answered until it is done, so the map can work a new hour between frames)
     CinderSky.clouds(lat, lon, t)              the cloud over a place: {layers: [{kind, base, top (m ASL), cover, lwc, tau,
                                                rain, ...}], conv (the cumulus field), fog, cover, precip, freezing, td, ...}
     CinderSky.field(lat, lon, t)               one place's cloud at the minute, to read through: at(lat, lon, h, t?) and
                                                atXY(x, y, h, t?) (in cloud or not, liquid water, extinction for sight),
                                                cells(radiusKm, t?) (the cumulus cells near the place, each with its
                                                shape's numbers), above(h), band() (the heights its cloud lies between),
                                                deckShape(layer, t?) and shape (for the drawing's twin)
     CinderSky.shapeNoise() / shapeGLSL         (round three) the cloud's shape: the two baked noises the card uploads as
                                                3D textures, and the GLSL twin of cellDens and deckDens
                                                (design-work/vline/sky3-twin-note.md)
     CinderSky.cloudAt(lat, lon, h, t)          the same from the nearest place on a 0.05-degree grid
     CinderSky.cells(lat, lon, t, radiusKm)     the cumulus cells within reach of a place: positions, base, top, radius
     CinderSky.humid(lat, lon, h, t, out?)      {T, p, e, td, rh, q} at a height: for the air's absorption of sound
     CinderSky.cover(lat, lon, t)               the share of the sky covered (what atlas-time's day calls cloud)
     CinderSky.site(lat, lon)                   the ground the sky stands on there (height, coast, slopes, roughness)
     CinderSky.build(lat, lon, t, local) / read(ctx, hASL) / freeWind(ctx, hASL)   the column itself, for a reader that asks
                                                many heights of one place (the battle's air.ts, the map's card)

   Every figure is marked EST where it is ours; a figure from a source names it. Nothing here touches a battle unless
   air.ts asks (a battle placed on the atlas, its air above 150 m). */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const Sim = root.CinderSim, SIM = Sim ? Sim.Simulation : null;
  const AT = ()      => root.CinderAtlasTime, AA = ()      => root.CinderAtlas;

  /* ---- constants --------------------------------------------------------------------------------------------------- */
  const PI = Math.PI, RAD = PI / 180, DAY = 86400, HOUR = 3600;
  const OMEGA = 7.2921e-5;             /* the Earth's rotation (rad/s) */
  const RE = 6371000;                  /* the planet's radius (m), the atlas's */
  const G = 9.80665, RD = 287.053, CP = 1004.7, GCP = G / CP;   /* gravity, dry air's gas constant and heat capacity: g/cp is the dry adiabat, 9.76 K/km */
  const KAR = 0.4;                     /* von Karman's constant */
  const LAG_LAND = 28, LAG_SEA = 56;   /* days the season's temperature lags the sun, over land and over the sea (EST, Hartmann 2016) */
  const KP = 110;                      /* Pa of sea-level pressure for each kelvin a land departs from its latitude's mean in winter, twice it in summer (EST) */
  const R_SEA = 3.0e-5, R_LAND = 6.5e-5;   /* the boundary layer's linear drag (1/s), EST */
  const U_UP = -6;                     /* the deep tropics' wind at the tropopause (m/s, an easterly), EST */
  const ZTOP = 30000;                  /* the sky's top: above it the wind is held at its value here (the stratosphere's own jets are not modelled) */

  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const smooth = (a        , b        , x        )         => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const stepT = (x        )         => 0.5 * (1 + DM.tanh(x));
  const bell = (x        , w        )         => DM.exp(-x * x / (2 * w * w));
  const hyp = (a        , b        )         => Math.sqrt(a * a + b * b);
  const wrap180 = (l        )         => { let x = (l + 180) % 360; if (x < 0) x += 360; return x - 180; };
  /* the bearing a wind blows FROM (degrees), from its east and north components */
  const fromDeg = (u        , v        )         => { const d = DM.atan2(-u, -v) / RAD; return d < 0 ? d + 360 : d; };

  /* ---- the season ---------------------------------------------------------------------------------------------------- */
  /* The sun's declination as a share of its greatest (-1 to 1, positive in the northern summer), a month late over land and
     two over the sea, and the northern winter's share (1 in mid-January, 0 in mid-July: the storm tracks' strength). Kept
     for the world hour: the season moves a few thousandths of a degree an hour. */
  /* (each hour's its own object, kept: a season handed out is never rewritten under its holder, so nothing the sky
     answers depends on what it was asked before) */
  const SEASON = { key: NaN, ds: 0, dl: 0, doy: 0, winN: 0 };
  const SEASONS = new Map                       ();
  function season(t        )                {
    const k = Math.floor(t / HOUR);
    let se = SEASONS.get(k);
    if (se) return se;
    const T = AT(), th = k * HOUR, ds = T.solar(th - LAG_SEA * DAY).decl / 23.44, dl = T.solar(th - LAG_LAND * DAY).decl / 23.44, doy = T.date(th).doy;
    se = { key: k, ds, dl, doy, winN: (1 + DM.cos(2 * PI * (doy - 15) / 365.25)) / 2 };
    if (SEASONS.size > 5000) SEASONS.clear();
    SEASONS.set(k, se);
    return se;
  }

  /* ---- the ground: the planet's degree grid and the Vir sheet's 2 km ------------------------------------------------- */
                                                                                                                                                                                                                                                                                                    
                                                                                                                                                                                                                                      
  let PL                = null, VS                          ;

  /* The distance (in the units of dx and dy) from every cell to the nearest cell marked in `src`, by a two-pass chamfer
     over the eight neighbours (Borgefors 1986), repeated so that a grid that wraps in x settles across its seam. */
  function chamfer(src            , W        , H        , dxRow              , dy        , wrap         )               {
    const d = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) d[i] = src[i] ? 0 : 1e9;
    /* (the neighbours' columns: -1 where the grid ends and does not wrap) */
    const left = (c        )         => c > 0 ? c - 1 : wrap ? W - 1 : -1, right = (c        )         => c < W - 1 ? c + 1 : wrap ? 0 : -1;
    for (let pass = 0; pass < (wrap ? 3 : 1); pass++) {
      for (let r = 0; r < H; r++) {
        const dx = dxRow[r], dg = hyp(dx, dy), row = r * W, up = (r - 1) * W;
        for (let c = 0; c < W; c++) {
          let v = d[row + c]; if (v === 0) continue;
          const cl = left(c), cr = right(c);
          if (cl >= 0 && d[row + cl] + dx < v) v = d[row + cl] + dx;
          if (r > 0) {
            if (d[up + c] + dy < v) v = d[up + c] + dy;
            if (cl >= 0 && d[up + cl] + dg < v) v = d[up + cl] + dg;
            if (cr >= 0 && d[up + cr] + dg < v) v = d[up + cr] + dg;
          }
          d[row + c] = v;
        }
      }
      for (let r = H - 1; r >= 0; r--) {
        const dx = dxRow[r], dg = hyp(dx, dy), row = r * W, dn = (r + 1) * W;
        for (let c = W - 1; c >= 0; c--) {
          let v = d[row + c]; if (v === 0) continue;
          const cl = left(c), cr = right(c);
          if (cr >= 0 && d[row + cr] + dx < v) v = d[row + cr] + dx;
          if (r < H - 1) {
            if (d[dn + c] + dy < v) v = d[dn + c] + dy;
            if (cr >= 0 && d[dn + cr] + dg < v) v = d[dn + cr] + dg;
            if (cl >= 0 && d[dn + cl] + dg < v) v = d[dn + cl] + dg;
          }
          d[row + c] = v;
        }
      }
    }
    return d;
  }
  /* the signed distance to the coast: positive over land, negative over water, the coast half-way between cells */
  function signedCoast(water            , W        , H        , dxRow              , dy        , wrap         )               {
    const land = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) land[i] = water[i] ? 0 : 1;
    const toWater = chamfer(water, W, H, dxRow, dy, wrap), toLand = chamfer(land, W, H, dxRow, dy, wrap), out = new Float32Array(W * H);
    for (let r = 0; r < H; r++) { const half = 0.5 * Math.min(dxRow[r], dy); for (let c = 0; c < W; c++) { const i = r * W + c; out[i] = water[i] ? -(toLand[i] - half) : toWater[i] - half; } }
    return out;
  }

  /* The planet, read once: land or sea a degree a cell, the land's share smoothed over some 5 degrees (a Gaussian; the scale
     over which a continent's heating sets its air's: EST), its mean round each parallel, the signed distance to the coast
     (km) and the land's height. */
  function planet()                {
    if (PL) return PL;
    const A = AA(), P = A && A.planet ? A.planet() : null;
    if (!P) return null;
    const W = P.W, H = P.H, n = W * H, res = P.res;
    const land = new Float32Array(n), elev = new Float32Array(n), water = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const e = P.elevGrid[i]; land[i] = e >= 0 ? 1 : 0; water[i] = e >= 0 ? 0 : 1; elev[i] = e > 0 ? e : 0; }
    const latOf = (r        ) => 90 - (r + 0.5) * res;
    /* along each parallel (wrapping), then along each meridian */
    const blur = (sigDeg        )               => {
      const tmp = new Float32Array(n), out = new Float32Array(n), SIG = sigDeg / res;
      /* along each parallel the kernel widens as the parallels shorten (held at 60 cells either side near the poles, where a
         continent is the cap itself); the row is padded round the seam so the loop needs no wrapping */
      for (let r = 0; r < H; r++) {
        const s = SIG / Math.max(0.17, DM.cos(latOf(r) * RAD)), m = Math.min(60, Math.ceil(3 * s)), k = new Float64Array(2 * m + 1);
        let sum = 0; for (let j = -m; j <= m; j++) { const w = DM.exp(-j * j / (2 * s * s)); k[j + m] = w; sum += w; }
        const ext = new Float32Array(W + 2 * m); for (let c = 0; c < W + 2 * m; c++) ext[c] = land[r * W + (((c - m) % W) + W) % W];
        for (let c = 0; c < W; c++) { let a = 0; for (let j = 0; j <= 2 * m; j++) a += k[j] * ext[c + j]; tmp[r * W + c] = a / sum; }
      }
      const m = Math.ceil(3 * SIG), k = new Float64Array(2 * m + 1); for (let j = -m; j <= m; j++) k[j + m] = DM.exp(-j * j / (2 * SIG * SIG));
      for (let r = 0; r < H; r++) {
        const j0 = Math.max(-m, -r), j1 = Math.min(m, H - 1 - r); let s = 0; for (let j = j0; j <= j1; j++) s += k[j + m];
        for (let c = 0; c < W; c++) { let a = 0; for (let j = j0; j <= j1; j++) a += k[j + m] * tmp[(r + j) * W + c]; out[r * W + c] = a / s; }
      }
      return out;
    };
    const rowMean = (F              )               => { const z = new Float32Array(H); for (let r = 0; r < H; r++) { let a = 0; for (let c = 0; c < W; c++) a += F[r * W + c]; z[r] = a / W; } return z; };
    /* the air's temperature feels its land over some 5 degrees; the thermal highs and lows are broader, some 2000 km
       across, so the pressure reads the land over 9 (EST) */
    const share = blur(5), zonal = rowMean(share), shareP = blur(9), zonalP = rowMean(shareP);
    /* each parallel's shares sorted, with their running sums, for the mean of max(share, ice) round it (zonalIce) */
    const sorted = new Float32Array(n), cum = new Float64Array(H * (W + 1));
    for (let r = 0; r < H; r++) {
      const row = Array.from(share.subarray(r * W, r * W + W)).sort((a, b) => a - b);
      for (let c = 0; c < W; c++) { sorted[r * W + c] = row[c]; cum[r * (W + 1) + c + 1] = cum[r * (W + 1) + c] + row[c]; }
    }
    const dxRow = new Float64Array(H); for (let r = 0; r < H; r++) dxRow[r] = Math.max(5, 111.2 * res * DM.cos(latOf(r) * RAD));
    const coast = signedCoast(water, W, H, dxRow, 111.2 * res, true);
    PL = { W, H, res, land, share, zonal, shareP, zonalP, sorted, cum, coast, elev, clim: P.climGrid, keys: P.climateKeys, lands: P.lands || [] };
    return PL;
  }
  /* The mean round the parallel at lat of max(share, ice): a frozen sea counts as land as far as its ice reaches. With no
     ice it is the land's own zonal share. */
  function zonalIce(lat        , ice        )         {
    const P = PL; if (!P) return 0;
    const W = P.W, fy = clamp((90 - lat) / P.res - 0.5, 0, P.H - 1.0001), r = Math.floor(fy), v = fy - r;
    const one = (row        )         => {
      const o = row * W; let lo = 0, hi = W;
      while (lo < hi) { const m = (lo + hi) >> 1; if (P.sorted[o + m] < ice) lo = m + 1; else hi = m; }
      return (ice * lo + P.cum[row * (W + 1) + W] - P.cum[row * (W + 1) + lo]) / W;
    };
    return one(r) * (1 - v) + one(Math.min(P.H - 1, r + 1)) * v;
  }
  /* bilinear on the planet's grid (cell centres), wrapping in longitude */
  function pBil(F              , lat        , lon        )         {
    const P = PL          , W = P.W, H = P.H;
    const fx = (wrap180(lon) + 180) / P.res - 0.5, fy = clamp((90 - lat) / P.res - 0.5, 0, H - 1.0001);
    const c0 = Math.floor(fx), r0 = Math.floor(fy), u = fx - c0, v = fy - r0;
    const c = ((c0 % W) + W) % W, c1 = (c + 1) % W, r1 = Math.min(H - 1, r0 + 1);
    return (F[r0 * W + c] * (1 - u) + F[r0 * W + c1] * u) * (1 - v) + (F[r1 * W + c] * (1 - u) + F[r1 * W + c1] * u) * v;
  }
  function zonalShare(lat        , Z               )         {
    const P = PL          , z = Z || P.zonal, fy = clamp((90 - lat) / P.res - 0.5, 0, P.H - 1.0001), r = Math.floor(fy), v = fy - r;
    return z[r] * (1 - v) + z[Math.min(P.H - 1, r + 1)] * v;
  }

  /* The Vir sheet, read once when its data is loaded: the signed distance to the sea (km; the sea, its lagoons and its
     lakes are water), the water's own reach (how far the nearest water runs out from its shore, so a pond makes no
     breeze), the height smoothed over 10 and 26 km (the slopes the slope winds run down and the valleys' axes), and the
     ground's roughness by its cover. */
  const Z0_COVER                         = { sea: 2e-4, lake: 2e-4, lagoon: 2e-4, river: 1e-3, glacier: 2e-3, rock: 0.05, alpine: 0.05, conifer: 0.8, mixed: 0.8, broadleaf: 0.8,
    vineyard: 0.2, fields: 0.05, steppe: 0.03, meadow: 0.03, marsh: 0.05, dunes: 0.01, polder: 0.03, flats: 1e-3, town: 1.0, pits: 0.1 };   /* EST, after Wieringa 1992's classes */
  const Z0_CLIM                         = { ocean: 2e-4, ice: 2e-3, tundra: 0.03, boreal: 0.8, temperate: 0.3, steppe: 0.03, desert: 0.01, mediterranean: 0.2, subtropical: 0.3,
    savanna: 0.1, rainforest: 1.5, mountain: 0.3 };   /* EST */
  function sheet()               {
    if (VS !== undefined) return VS;
    const A = AA(), sh = A && A.sheet ? A.sheet('vir') : null;
    if (!sh) return null;
    const g = sh.grid, W = g.W, H = g.H, n = W * H, cell = g.cell;
    const water = new Uint8Array(n), z0 = new Float32Array(n);
    for (let i = 0; i < n; i++) { const k = sh.coverKeys[sh.cover[i]]; water[i] = k === 'sea' || k === 'lagoon' || k === 'lake' ? 1 : 0; z0[i] = Z0_COVER[k] ?? 0.1; }
    const dxRow = new Float64Array(H).fill(cell);
    const coast = signedCoast(water, W, H, dxRow, cell, false);
    /* the water's reach: over water, how far it is from its own shore, spread a little way onto the land (the largest
       offshore distance within 30 km): a shore of open sea has 30, a lake 4 km across has 2 */
    const big = new Float32Array(n), R = Math.round(30 / cell);
    { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = coast[i] < 0 ? -coast[i] : 0;
      const b = new Float32Array(n);
      /* (a running maximum over a window of 2R + 1, by van Herk's and Gil and Werman's blocks: the window's maximum is the
         larger of the suffix maximum of its first block and the prefix maximum of its last, so the cost is the same
         whatever the window) */
      const K2 = 2 * R + 1, xs = new Float32Array(Math.max(W, H) + 2 * R), g = new Float32Array(xs.length), h = new Float32Array(xs.length);
      /* (xs holds one line padded with R nothings either end; the window's maximum lands in out from o0 by stride st) */
      const runMax = (L        , out              , o0        , st        )       => {
        const N = L + 2 * R;
        for (let i = 0; i < N; i++) g[i] = i % K2 === 0 ? xs[i] : Math.max(g[i - 1], xs[i]);
        for (let i = N - 1; i >= 0; i--) h[i] = i === N - 1 || (i + 1) % K2 === 0 ? xs[i] : Math.max(h[i + 1], xs[i]);
        for (let i = 0; i < L; i++) out[o0 + i * st] = Math.max(h[i], g[i + 2 * R]);
      };
      for (let r = 0; r < H; r++) { xs.fill(0); for (let i = 0; i < W; i++) xs[i + R] = a[r * W + i]; runMax(W, b, r * W, 1); }
      for (let c = 0; c < W; c++) { xs.fill(0); for (let i = 0; i < H; i++) xs[i + R] = b[i * W + c]; runMax(H, big, c, W); } }
    /* box means of the height by a summed-area table */
    const S = new Float64Array((W + 1) * (H + 1));
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) S[(r + 1) * (W + 1) + c + 1] = Math.max(0, sh.elev[r * W + c]) + S[r * (W + 1) + c + 1] + S[(r + 1) * (W + 1) + c] - S[r * (W + 1) + c];
    const box = (k        )               => {
      const o = new Float32Array(n);
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const r0 = Math.max(0, r - k), r1 = Math.min(H, r + k + 1), c0 = Math.max(0, c - k), c1 = Math.min(W, c + k + 1);
        o[r * W + c] = (S[r1 * (W + 1) + c1] - S[r0 * (W + 1) + c1] - S[r1 * (W + 1) + c0] + S[r0 * (W + 1) + c0]) / ((r1 - r0) * (c1 - c0));
      }
      return o;
    };
    VS = { sh, g, W, H, cell, coast, big, e10: box(2), e26: box(6), z0, n: sh.cone.n, F: sh.cone.F, rho0: sh.cone.rho0, R: sh.proj.R, lon0: sh.proj.lon0 };
    return VS;
  }
  /* The atlas's Lambert conic (atlas.ts cone, Snyder 1987 eq. 15-1 to 15-5), worked through the kit so a battle reads the
     same bits in every engine: the sheet's km at a latitude and longitude, and back. */
  function sheetXY(V       , lat        , lon        )                   {
    const rho = V.R * V.F / DM.pow(DM.tan(PI / 4 + lat * RAD / 2), V.n), th = V.n * (lon - V.lon0) * RAD;
    return [rho * DM.sin(th), V.rho0 - rho * DM.cos(th)];
  }
  function sheetLatLon(V       , x        , y        )                   {
    const rho = hyp(x, V.rho0 - y), th = DM.atan2(x, V.rho0 - y);
    return [(2 * DM.atan(DM.pow(V.R * V.F / rho, 1 / V.n)) - PI / 2) / RAD, V.lon0 + th / V.n / RAD];
  }
  /* bilinear on the sheet's grid (cell centres), as atlas.ts elevAt */
  function sBil(V       , F                           , x        , y        )         {
    const g = V.g, fx = (x - g.x0) / g.cell - 0.5, fy = (g.y1 - y) / g.cell - 0.5;
    const c = Math.max(0, Math.min(V.W - 2, Math.floor(fx))), r = Math.max(0, Math.min(V.H - 2, Math.floor(fy)));
    const u = clamp(fx - c, 0, 1), v = clamp(fy - r, 0, 1), W = V.W;
    return (F[r * W + c] * (1 - u) + F[r * W + c + 1] * u) * (1 - v) + (F[(r + 1) * W + c] * (1 - u) + F[(r + 1) * W + c + 1] * u) * v;
  }
  /* how far outside the sheet's grid a point of its plane is (km; 0 inside) */
  const outside = (V       , x        , y        )         => hyp(Math.max(0, V.g.x0 - x, x - V.g.x1), Math.max(0, V.g.y0 - y, y - V.g.y1));

  /* The ground at a place: height (m, the sea at 0), water or not, the signed distance to the coast (km, + inland) and the
     onshore direction (east, north), the slope over 10 km and the valleys' over 26 km (m/m, up the slope), the local
     relief, roughness (m), and whether the sheet's 2 km or the planet's degree answered. */
                                                                                                                                                                                                                                                     
  const blankSite = ()       => ({ elev: 0, water: false, coast: 1e3, onE: 0, onN: 0, reach: 0, sx: 0, sy: 0, vx: 0, vy: 0, relief: 0, z0: 0.1, fine: false, x: NaN, y: NaN, clim: '', out: Infinity });
  function siteAt(lat        , lon        , o       )       {
    const s       = o || blankSite();
    s.x = NaN; s.y = NaN; s.out = Infinity;
    const V = sheet();
    if (V) {
      const [x, y] = sheetXY(V, lat, lon);
      s.x = x; s.y = y; s.out = outside(V, x, y);
      if (s.out === 0) {
        s.fine = true;
        s.elev = Math.max(0, sBil(V, V.sh.elev, x, y));
        s.coast = sBil(V, V.coast, x, y); s.water = s.coast < 0;
        /* (the onshore direction over 8 km either side: a breeze answers the coastline at its own scale, not a creek's) */
        const h = 2, hc = 8, cx = sBil(V, V.coast, x + hc, y) - sBil(V, V.coast, x - hc, y), cy = sBil(V, V.coast, x, y + hc) - sBil(V, V.coast, x, y - hc), cl = hyp(cx, cy) || 1;
        /* (the sheet's grid north is turned from true north by the cone's convergence, g = n (lon - lon0): east of the
           middle meridian true north is the grid's (-sin g, cos g) and true east its (cos g, sin g), so a grid vector
           (a, b) is (a cos g + b sin g, -a sin g + b cos g) in true east and north; up to some 7 degrees at the sheet's
           edges) */
        const gam = V.n * (lon - V.lon0) * RAD, cg = DM.cos(gam), sg = DM.sin(gam);
        const rot = (a        , b        )                   => [a * cg + b * sg, -a * sg + b * cg];
        [s.onE, s.onN] = rot(cx / cl, cy / cl);
        /* the reach of the water whose breeze this is: read at the shore, 4 km out to sea from the coast's nearest point */
        const back = Math.max(0, s.coast) + 4;
        s.reach = sBil(V, V.big, x - cx / cl * back, y - cy / cl * back);
        const k = 4000;   /* m between the samples (2 km either side) */
        [s.sx, s.sy] = rot((sBil(V, V.e10, x + h, y) - sBil(V, V.e10, x - h, y)) / k, (sBil(V, V.e10, x, y + h) - sBil(V, V.e10, x, y - h)) / k);
        const h2 = 8;
        [s.vx, s.vy] = rot((sBil(V, V.e26, x + h2, y) - sBil(V, V.e26, x - h2, y)) / (2 * h2 * 1000), (sBil(V, V.e26, x, y + h2) - sBil(V, V.e26, x, y - h2)) / (2 * h2 * 1000));
        s.relief = sBil(V, V.e26, x, y) - s.elev;
        s.z0 = sBil(V, V.z0, x, y);
        s.clim = 'vir';
        /* within 30 km of the sheet's edge its ground hands over to the planet's degree, so nothing steps where the
           sheet ends (EST: some 15 of its 2 km cells) */
        const inside = Math.min(x - V.g.x0, V.g.x1 - x, y - V.g.y0, V.g.y1 - y), wS = smooth(0, 30, inside);
        if (wS < 1) {
          const q = planetSite(lat, lon, EDGE_SITE), m = 1 - wS;
          s.elev += (q.elev - s.elev) * m; s.coast += (q.coast - s.coast) * m; s.water = s.coast < 0; s.reach += (q.reach - s.reach) * m;
          const oE = s.onE + (q.onE - s.onE) * m, oN = s.onN + (q.onN - s.onN) * m, oL = hyp(oE, oN) || 1; s.onE = oE / oL; s.onN = oN / oL;
          s.sx += (q.sx - s.sx) * m; s.sy += (q.sy - s.sy) * m; s.vx += (q.vx - s.vx) * m; s.vy += (q.vy - s.vy) * m;
          s.relief *= wS; s.z0 += (q.z0 - s.z0) * m;
          if (wS < 0.5) { s.fine = false; s.clim = q.clim; }
        }
        return s;
      }
    }
    return planetSite(lat, lon, s);
  }
  const EDGE_SITE = blankSite();
  /* the ground from the planet's degree grid */
  function planetSite(lat        , lon        , s      )       {
    const P = planet();
    s.fine = false;
    if (!P) { s.elev = 0; s.water = true; s.coast = -1e3; s.reach = 1e3; s.z0 = 2e-4; return s; }
    s.elev = pBil(P.elev, lat, lon);
    s.coast = pBil(P.coast, lat, lon); s.water = s.coast < 0; s.reach = s.water ? 1e3 : 300;
    const d = 0.5, ky = 1 / (2 * d * 111.2), kx = 1 / (2 * d * 111.2 * Math.max(0.1, DM.cos(lat * RAD)));
    const cx = (pBil(P.coast, lat, lon + d) - pBil(P.coast, lat, lon - d)) * kx, cy = (pBil(P.coast, lat + d, lon) - pBil(P.coast, lat - d, lon)) * ky, cl = hyp(cx, cy) || 1;
    s.onE = cx / cl; s.onN = cy / cl;
    s.sx = (pBil(P.elev, lat, lon + d) - pBil(P.elev, lat, lon - d)) * kx / 1000; s.sy = (pBil(P.elev, lat + d, lon) - pBil(P.elev, lat - d, lon)) * ky / 1000;
    s.vx = s.sx; s.vy = s.sy; s.relief = 0;
    const c = ((Math.floor((wrap180(lon) + 180) / P.res) % P.W) + P.W) % P.W, r = clamp(Math.floor((90 - lat) / P.res), 0, P.H - 1);
    s.clim = P.keys[P.clim[r * P.W + c]] || 'ocean';
    s.z0 = s.water ? 2e-4 : Z0_CLIM[s.clim] ?? 0.1;
    return s;
  }
  /* the ground's height anywhere (m, the sea at 0): the sheet's where it reaches, else the planet's */
  function elevAt(lat        , lon        )         {
    const V = sheet();
    if (V) { const [x, y] = sheetXY(V, lat, lon); if (outside(V, x, y) === 0) return Math.max(0, sBil(V, V.sh.elev, x, y)); }
    return planet() ? pBil((PL          ).elev, lat, lon) : 0;
  }

  /* ---- temperature --------------------------------------------------------------------------------------------------- */
  /* The zonal sea-level-equivalent temperature (C) at latitude lat in a hemisphere's season s (-1 its winter, 1 its
     summer), as [deep, shallow]: the Hadley cell's edge (12 K in winter, 5 in summer, nearer the equator in winter: the
     subtropical jet's own gradient, all of it deep), the polar front and the polar fall. Fitted to the zonal means (EST,
     after Peixoto and Oort 1992) for each hemisphere: the north's polar front 30 K in winter and 15 in summer, moving from
     46 to 58 degrees, its pole near -30 C in January and 2 C in July; the south's, over its ocean, nearly as strong all
     year at 46 degrees, its pole the high ice's. Of the polar front and the polar fall six tenths are deep and four tenths
     the surface's own shallow cold (the winter inversions: EST, so the 500 hPa gradient is some 0.6 of the surface's, as
     observed in mid-latitudes); the shallow part is gone by ZS. */
  const ZS = 3000;
  const TZ = [0, 0];
  function tZonP(lat        , s        , o          )       {
    const a = lat < 0 ? -lat : lat;
    const H = (8.5 - 3.5 * s) * stepT((a - (32 + 4 * s)) / 7);
    let P = 0, Q = 0;
    if (lat >= 0) { P = (22.5 - 7.5 * s) * stepT((a - (52 + 6 * s)) / 10); Q = (15 - 10 * s) * stepT((a - 75) / 8); }
    else { P = (19 + s) * stepT((a - 46) / 9); Q = (24 - 8 * s) * stepT((a - 72) / 6); }
    o[0] = 26.5 - H - 0.6 * (P + Q); o[1] = -0.4 * (P + Q);
  }
  function tZon(lat        , s        )         { tZonP(lat, s, TZ); return TZ[0] + TZ[1]; }
  /* how much warmer (summer, s > 0) or colder (winter) than the sea a land is (K): the subtropical deserts' summer heat,
     the high latitudes' winter cold (EST: some 8 K in summer from 25 degrees; 30 sin^2 lat in winter, the observed
     January contrast between a continent's interior and the open sea at its latitude, some 22 K at 60 degrees: at 20 a
     Siberian interior came out at -20 C, against -30 to -38 observed, and its winter high some 10 hPa too weak) */
  function landSwing(lat        , s        )         {
    const a = lat < 0 ? -lat : lat, sn = DM.sin(a * RAD);
    return s >= 0 ? s * (8 * stepT((a - 15) / 6) - 3 * stepT((a - 55) / 10)) : s * 30 * sn * sn;
  }
  /* the polar seas freeze in winter and their air then swings as a land's (EST: the ice's edge near 62 degrees at the end
     of winter and 74 at the end of summer) */
  const iceShare = (lat        , s        )         => 0.85 * stepT(((lat < 0 ? -lat : lat) - (68 + 6 * s)) / 3);
  /* The tropopause's height (m) and temperature (K) by latitude and a hemisphere's season s: 16.5 km and 192 K in the
     tropics, falling through the break near 30 degrees (which moves with the sun) to some 11 km and 217 K in mid-latitudes
     and 8.5 km at the poles, where it is 222 K in summer and down to 206 K (the north) or 203 K (the south) under the polar
     night (EST, after the observed zonal means). The lapse below it is then whatever brings the place's own deep surface
     air to it, (T0d - T_H) / H, kept between 2 and 9 K/km: steep over a hot desert, slight over a winter continent; so the
     lower stratosphere is warmer in mid-latitudes than over the equator, and the westerlies ease above the tropopause. */
  function tropo(lat        , s        )         { const a = lat < 0 ? -lat : lat; return 8500 + 3000 * stepT((60 - a) / 9) + 5000 * stepT((30 + 4 * s - a) / 6); }
  function tropoT(lat        , s        )         {
    const a = lat < 0 ? -lat : lat, night = s < 0 ? -s : 0, day = s > 0 ? s : 0;
    return 192 + 26 * stepT((a - 30 - 4 * s) / 6) - (lat >= 0 ? 12 : 15) * night * stepT((a - 70) / 8) + 5 * day * stepT((a - 60) / 10);
  }
  const lapseOf = (T0d        , TH        , H        )         => clamp((T0d - TH) / H, 2e-3, 9e-3);
  /* The lower stratosphere. Held isothermal at the tropopause's own temperature, it kept the whole of the troposphere's
     fall from the tropics' cold tropopause to the mid-latitudes' warm one up to the sky's top, and the thermal wind then
     sheared the westerlies into easterlies of 80 to 115 m/s by 25 km. Observed, the north-south contrast fades and then
     turns over above the tropopause: the tropical stratosphere warms upwards from its cold point (2 to 3 K/km), the
     mid-latitudes' hardly changes, the winter pole's stays cold under the polar night and the summer pole's is the
     warmest. So from the tropopause the temperature runs straight to its value at ZST (24 km, some 30 hPa), and is held
     there above: 219 K over the tropics, in winter some 213 K at 40 degrees and 205 at 60, falling under the polar night
     to some 198 K (the north) or 194 K (the south), and rising in the polar summer to 233 K (EST, after the CIRA-86 zonal
     means at 30 hPa). The winter's westerlies then ease above the jet and grow again under the cold pole; the summer's
     become easterlies. */
  const ZST = 24000;
  function stratT(lat        , s        )         {
    const a = lat < 0 ? -lat : lat;
    return 219 + (s >= 0 ? 14 * s * stepT((a - 50) / 12) : s * (8 * stepT((a - 30) / 8) + (lat >= 0 ? 18 : 23) * stepT((a - 60) / 10)));
  }

  /* The sea-level-equivalent surface temperature (K) at a place: its latitude's mean, and its land's departure from that
     mean (its land share against the latitude's own, times how far a land swings beyond the sea), four tenths of it deep
     and six the shallow surface air's (EST: a winter continent's cold and a summer land's heat low are both shallow, some
     3 km). `cs` is the land's smoothed share there. Written into o as [T0 (K), its shallow part (K)]. */
  function t0P(lat        , cs        , se               , o          )       {
    const hemi = lat >= 0 ? 1 : -1, sC = se.ds * hemi, sL = (se.ds + (se.dl - se.ds) * cs) * hemi;
    /* (the zonal means the profile is fitted to already hold the ice, so a place's departure is its land-or-ice share
       against its parallel's mean of the same, not of the land alone: else the frozen sea's cold is counted twice, and
       the Arctic came out at -46 to -50 C in January) */
    const ice = iceShare(lat, sC), ce = Math.max(cs, ice), land = (ce - zonalIce(lat, ice)) * landSwing(lat, sL);
    /* (the zonal part keeps the place's own season too: a continent's year runs a month behind the sun, not two) */
    tZonP(lat, sL, TZ);
    /* (the warmest sea, a band some 10 degrees wide and 1.2 K above the tropics' mean, follows the sun from 3 S in March to
       13 N in September: EST, after the observed warm pool's march; the thermal equator, below, is where the air is warmest) */
    const te = 1.2 * bell(lat - (5 + 8 * se.ds), 6);
    o[0] = 273.15 + TZ[0] + TZ[1] + land + te; o[1] = TZ[1] + 0.6 * land;
  }
  const T0O = [0, 0];
  function t0At(lat        , cs        , se               )         { t0P(lat, cs, se, T0O); return T0O[0]; }

  /* ---- sea-level pressure -------------------------------------------------------------------------------------------- */
  /* The belts (Pa), in the northern season sN: the equatorial trough (following the sun, 2 S in January to 12 N in July),
     the subtropical highs, the subpolar lows (the north's deeper in its winter; the south's circumpolar trough deep all
     year) and the polar highs (EST: after the observed zonal means, some 1010, 1018, 1008 and 986 hPa). */
  /* (in its hemisphere's summer a subtropical high stands over the oceans only: over a hot continent it gives way to the
     heat low, so a land's share takes up to eight tenths of it away; EST, after the summer cells over the oceans and the
     lows over the continents of the observed July and January maps) */
  /* (the equatorial trough lies along the thermal equator, the latitude where the air is warmest along each meridian: over
     the oceans it follows the warmest sea a few degrees either side of 5 N, over a hot continent in summer it is drawn far
     into the land, which is the monsoon's trough) */
  /* (each subtropical high moves poleward in its own summer: the south's centre is at 31 + 4 sS degrees south with
     sS = -sN its own season, near 35 S in January and 27 S in July) */
  /* (over a hot land the equatorial trough is the land's own heat low, which thermalP already carries: the trough is
     halved where the land's share is whole, so the two lows are not stacked, which gave the African summer monsoon 22 to
     24 m/s at 1.5 km against some 5 observed; EST) */
  function belts(lat        , sN        , cs        , lon        , t        )         {
    const kN = 1 - 0.8 * cs * Math.max(0, sN), kS = 1 - 0.8 * cs * Math.max(0, -sN), kT = 1 - 0.5 * cs;
    return 101325 - 450 * kT * bell(lat - itcz(lon, t), 7) + 600 * kN * bell(lat - (32 + 4 * sN), 9) + 600 * kS * bell(lat + (31 - 4 * sN), 9)
      - (450 - 250 * sN) * bell(lat - 61, 9) - 2400 * bell(lat + 63, 8) + (450 - 200 * sN) * bell(lat - 90, 9) + 500 * bell(lat + 90, 9);
  }
  /* The thermal equator by longitude, worked out once a world day: along each meridian (every 2.5 degrees) the latitude
     where the surface air is warmest between 25 S and 35 N, taken as a soft maximum (each latitude weighted by
     exp((T - Tmax) / 0.8 K), so two near-equal warm bands give a latitude between them and nothing jumps), then smoothed
     over 10 degrees of longitude. */
  /* (each day's table stands at the day's noon, and a time between two noons reads between them, so the trough moves a
     little each hour instead of stepping at midnight) */
  const ITCS = new Map                      ();
  function itcTable(day        )               {
    let A = ITCS.get(day);
    if (A) return A;
    const se = season(day * DAY + 12 * HOUR), raw = new Float32Array(144), P = planet();
    for (let i = 0; i < 144; i++) {
      const lo = -180 + i * 2.5, T           = []; let mx = -1e9;
      for (let la = -25; la <= 35; la++) { const v = t0At(la, P ? pBil(P.share, la, lo) : 0, se); T.push(v); if (v > mx) mx = v; }
      let a = 0, w = 0; for (let k = 0; k < T.length; k++) { const e = DM.exp((T[k] - mx) / 0.8); a += (k - 25) * e; w += e; }
      raw[i] = a / w;
    }
    A = new Float32Array(144);
    for (let i = 0; i < 144; i++) { let a = 0; for (let j = -2; j <= 2; j++) a += raw[(i + j + 144) % 144]; A[i] = a / 5; }
    if (ITCS.size > 8) ITCS.clear();
    ITCS.set(day, A);
    return A;
  }
  function itcz(lon        , t        )         {
    const fd = t / DAY - 0.5, day = Math.floor(fd), q = fd - day, A = itcTable(day), B = itcTable(day + 1);
    const fx = (wrap180(lon) + 180) / 2.5, i0 = Math.floor(fx), u = fx - i0, a = ((i0 % 144) + 144) % 144, b = (i0 + 1) % 144;
    return (A[a] * (1 - u) + A[b] * u) * (1 - q) + (B[a] * (1 - u) + B[b] * u) * q;
  }
  /* the land's thermal part (Pa) at a place of land share cs (the broad share): a land warmer than its latitude's mean is a low */
  function thermalP(lat        , cs        , se               )         {
    const hemi = lat >= 0 ? 1 : -1, sL = (se.ds + (se.dl - se.ds) * cs) * hemi;
    /* (a summer heat low is the deeper for its kelvin, its heating carried up by convection: twice a winter high's; EST,
       from the Asian summer low's some -12 hPa for a land 5 to 6 K above its latitude's mean and the Siberian high's +20 hPa
       for 18 K below it. That is a subtropical desert's heat low, under clear subsiding air, from some 17 degrees; nearer
       the equator a summer land's heat goes into the rain belt's convection and its low is no deeper than a winter high
       (EST): doubled there too, the African summer monsoon blew 22 to 24 m/s at 1.5 km over the Sahel, where f is small,
       against some 5 observed) */
    const a = lat < 0 ? -lat : lat;
    return -KP * (1 + Math.max(0, sL) * stepT((a - 20) / 3)) * (cs - zonalShare(lat, (PL          ).zonalP)) * landSwing(lat, sL);
  }

  /* ---- the weather's systems ----------------------------------------------------------------------------------------- */
  /* Each track: where its lows are born (lon, lat: base and spread, degrees), how they run (east and north, m/s: base and
     spread), how often one is born (h) and how long it lives (h), and the same for its highs; the hemisphere (whose
     winter deepens them). The Grey Sea's track is atlas-time.ts's own of 7.37, on its own stream (salt 9100), so its
     lows are the same lows in the same places; the others are EST, from this planet's oceans: the western ocean's lows
     born off its western shore's east coast, the eastern ocean's off the great continent's east coast, the southern
     ocean's anywhere round the pole between 38 and 50 S. The mobile highs between the lows are born poleward of the
     subtropical highs, which are the belts'. */
                                                                                                     
  /* rows: [every, lifeMin, lifeMax, lon0, lonSpread, lat0, latSpread, ve0, veSpread, vn0, vnSpread, size0, sizeSpread] */
  const TRACKS          = [
    { key: 'grey', name: 'the Grey Sea\'s', salt: 9100, hemi: 1, L: [30, 96, 150, -32, 14, 50, 14, 9, 5, -1.5, 4.5, 400, 300], H: [96, 140, 200, -20, 30, 46, 14, 3, 4, -1, 2, 900, 500] },
    { key: 'west', name: 'the western ocean\'s', salt: 9200, hemi: 1, L: [40, 72, 120, -76, 20, 34, 10, 10, 5, 1, 3.5, 400, 300], H: [120, 140, 200, -60, 30, 42, 10, 3, 4, -0.5, 1.5, 900, 500] },
    { key: 'east', name: 'the eastern ocean\'s', salt: 9300, hemi: 1, L: [36, 96, 150, 124, 26, 30, 12, 10, 5, 1, 3.5, 400, 300], H: [110, 140, 200, 150, 40, 40, 10, 3, 4, -0.5, 1.5, 900, 500] },
    { key: 'south', name: 'the southern ocean\'s', salt: 9400, hemi: -1, L: [12, 96, 168, -180, 360, -50, 12, 10, 6, -3, 2.5, 450, 300], H: [48, 140, 220, -180, 360, -50, 10, 3, 4, -1, 2, 1000, 500] }
  ];
                                                                                                                            
  const BIRTHS = new Map             ();
  function birth(T       , kind        , n        )      {
    const key = ((T.salt + kind) * 4194304) + n;
    let b = BIRTHS.get(key);
    if (b) return b;
    const R = kind ? T.H : T.L, A = AT(), r = (k        )         => A.u01(T.salt + kind, n, k);
    const born = (n + r(1)) * R[0], len = R[1] + (R[2] - R[1]) * r(2);
    const doy = A.date(born * HOUR).doy, winN = (1 + DM.cos(2 * PI * (doy - 15) / 365.25)) / 2, win = T.hemi > 0 ? winN : 1 - winN;
    /* (its greatest depth, hPa: a low's drawn from an exponential, deeper in its hemisphere's winter, at most 60; a high's 8 to
       22, as 7.37's) */
    const r7 = r(7), top = kind ? 8 + 14 * r7 : Math.min(60, (6 + 10 * win) * -DM.ln(1 - 0.98 * r7));
    b = { born, len, lon0: R[3] + R[4] * r(3), lat0: R[5] + R[6] * r(4), ve: R[7] + R[8] * r(5), vn: R[9] + R[10] * r(6), top, size: R[11] + R[12] * r(8), win };
    if (BIRTHS.size > 20000) BIRTHS.clear();
    BIRTHS.set(key, b);
    return b;
  }
  let SYS_T = NaN, SYS        = [];
  /* the lows and highs alive at world time t: where each is, its depth (Pa; a low's positive) and its size (m, the
     e-folding radius's sigma). A low deepens for the first third of its life and fills after; a high holds. */
  function systems(t        )        {
    if (t === SYS_T) return SYS;
    const out        = [], hrs = t / HOUR;
    for (const T of TRACKS) for (const kind of [0, 1]) {
      const R = kind ? T.H : T.L;
      for (let n = Math.floor((hrs - R[2]) / R[0]) - 1; n <= Math.floor(hrs / R[0]); n++) {
        const b = birth(T, kind, n), age = hrs - b.born;
        if (age < 0 || age > b.len) continue;
        const lat = b.lat0 + b.vn * age * 3.6 / 111.2;
        const lon = wrap180(b.lon0 + b.ve * age * 3.6 / (111.32 * DM.cos(((b.lat0 + lat) / 2) * RAD)));
        const a = age / b.len, shape = a < 0.35 ? DM.sin(PI / 2 * a / 0.35) : DM.cos(PI / 2 * (a - 0.35) / 0.65);
        /* (a high builds over the first twelfth of its life and fades over the last, never appearing or going at six tenths
           of its depth: that stepped the sea-level pressure by up to 7.6 hPa and the wind aloft by 7.8 m/s at a birth) */
        const depth = kind ? b.top * (0.6 + 0.4 * shape) * smooth(0, 0.08, a) * (1 - smooth(0.92, 1, a)) : b.top * Math.max(0, shape);
        out.push({ lon, lat, dp: depth * 100 * (kind ? -1 : 1), sig: b.size * 1000, track: T.key, kind, age, len: b.len });
      }
    }
    SYS_T = t; SYS = out;
    return out;
  }
  /* The systems' pressure (Pa, added to the belts') at a place, and the gradient (Pa/m, east and north) whose geostrophic
     wind is the systems' own wind there. A low or a high is round, and air going round it is in the gradient wind's
     balance, not the geostrophic: the centrifugal force joins the Coriolis force, V^2 / r + |f| V = r G for a low and
     |f| V - V^2 / r = r G for a high (G the pressure force per kilogram; Holton 2004, section 3.2.5), so
       a low's  V = r G / (a + sqrt(a^2 + r G)),   a high's  V = r G / (a + sqrt(a^2 - r G)),   a = |f| r / 2,
     the high's no more than a, the most a high can hold (where r G > a^2 its centre is too steep to balance). A low as deep
     as these lows get (60 hPa, some 500 km across) is some 1.8 times its geostrophic wind at a Rossby number of about 2: its
     geostrophic wind gave 62 m/s at 10 m and 124 at 5.5 km, its gradient wind gives half. Each system's gradient is
     scaled by V / V_g (with fAbs and rho given; the pressure alone without), so the column's own balances (the
     friction's and the free air's) give its gradient wind; the belts and the land are added geostrophically. o[3] is the
     pressure's Laplacian (Pa/m^2), dp e^(-q) (2 - 2q) / sigma^2 for each, unscaled: the curvature whose friction-driven
     convergence lifts the air over a low (moisture and cloud). */
  function sysField(lat        , lon        , t        , o          , fAbs         , rho         )       {
    let px = 0, py = 0, p = 0, lap = 0;
    for (const s of systems(t)) {
      const dLat = lat - s.lat; if (dLat * 111200 > 6 * s.sig || -dLat * 111200 > 6 * s.sig) continue;
      const dx = wrap180(lon - s.lon) * 111320 * DM.cos(((lat + s.lat) / 2) * RAD), dy = dLat * 111200, q = (dx * dx + dy * dy) / (2 * s.sig * s.sig);
      if (q > 18) continue;
      /* a low: p = p0 - dp exp(-r^2 / 2 sigma^2); its gradient dp exp(...) r / sigma^2, outward */
      const e = DM.exp(-q), k = s.dp * e / (s.sig * s.sig);
      let kg = 1;
      if (fAbs !== undefined && rho) {
        const r = Math.sqrt(dx * dx + dy * dy), Gr = Math.abs(k) * r / rho * r, a = fAbs * r / 2;
        if (Gr > 0) kg = s.dp > 0 ? 2 * a / (a + Math.sqrt(a * a + Gr)) : Gr <= a * a ? 2 * a / (a + Math.sqrt(a * a - Gr)) : 2 * a * a / Gr;
      }
      px += kg * k * dx; py += kg * k * dy; p -= s.dp * e; lap += k * (2 - 2 * q);
    }
    o[0] = p; o[1] = px; o[2] = py; o[3] = lap;
  }

  /* ---- the place and the day: weather() where atlas-time knows the place -------------------------------------------- */
  /* atlas-time's day (its weather(), the WGEN chain) at a place's region: what the battle on that day has, so the sky's air
     near the ground agrees with the battle's. Known on the Vir sheet (its 100 km regions) and round the lands the battles
     stand on (within 250 km); elsewhere the sky's own. Each region's day is kept by region and day.
     A region's day holds for its region, but the sky must not step where one region meets the next, nor at midnight:
     read at the region's middle alone, cloud went from 0.2 to 0.99 and the boundary layer from 1,425 to 809 m across a
     border a kilometre wide, and at local midnight a katabatic flow dropped from 1.4 to 0.2 m/s in two seconds. So the
     day at a place is read between the four nearest regions' middles (bilinearly), and over the last three hours before
     local midnight it runs into the next day's (EST); a land's day fades out from 150 to 250 km from it. Its kind becomes
     a wet share (rain or snow) and the kind of the region that weighs most. {tempC, tMax, tMin, wet, fog (the share of a
     foggy morning), precip (mm in the day), kind, zone, elev (the regions' own height), fade (how much of it the place
     takes)}. The day's cloud is not read: since round two it is the sky's own (clouds below), which atlas-time's day
     takes from here.
     The day's rain and fog are another matter: a battle takes its own region's day (atlas-place.ts: weather() at the
     battle's own place, its height and its distance from the sea), so the sky's rain and fog over a place are that same
     day, its own region's, read at the place's own height and distance from the sea (the wet chain depends on height
     over 300 m, the fog on the coast's wind). Read between region middles as the temperatures are, a dry battle near a
     wet neighbour stood under a raining nimbostratus that only the sky knew: 31.6 % of the Vir's CLEAR moments rained
     more than 0.1 mm/h (the fixer's measure, round two). So the region's own day holds over all of it but a strip 6 km
     wide along its upper border, where it runs into the next region's (EST: the deck then breaks along the border over a
     few km, rather than standing as a straight edge); the strip lies wholly inside the lower region, so a place on the
     border itself, which atlas-time counts as the upper region's (its floor), has its own region's day whole, as a battle
     placed at a round number does. The temperatures keep their smooth reading, so nothing in the air steps, and so does
     the air's water (wetS, the wet share read between region middles: the ground's humidity near a wet region, which read
     as sharply as the rain moved a cumulus base 220 m between columns a kilometre apart at a border). */
  const DAYS = new Map             ();
  function regionDay(key        , p     , t        )      {
    let d = DAYS.get(key);
    if (!d) {
      const w = (AT()       ).weather(p, t);
      d = { tempC: w.tempC, tMax: w.tMax, tMin: w.tMin, kind: w.kind, wet: w.kind === 'RAIN' || w.kind === 'SNOWFALL' ? 1 : 0, fog: w.fog ? 1 : 0, precip: w.precipMm || 0, elev: p._elev };
      if (DAYS.size > 4000) DAYS.clear();
      DAYS.set(key, d);
    }
    return d;
  }
  const OWN_W = 0.06;   /* the width (of a region's side) over which a region's rain and fog run into the next one's */
  function dayAt(lat        , lon        , t        , s      )      {
    const A = AT(); if (!A || !A.weather) return null;
    const out      = { tempC: 0, tMax: 0, tMin: 0, wet: 0, wetS: 0, snow: 0, fog: 0, precip: 0, kind: 'CLEAR', zone: 0, elev: 0, fade: 1 };
    let most = -1;
    const dayAndNext = (w        , fn                                 )       => {
      if (w <= 0) return;
      const day = Math.floor((t + out.zone * HOUR) / DAY), hr = (t / HOUR + out.zone) - day * 24, wN = smooth(21, 24, hr);
      for (let k = 0; k < 2; k++) { const ww = w * (k ? wN : 1 - wN); if (ww > 0) fn(day + k, ww); }
    };
    /* one region's day (and the next day's) into the temperatures with weight w */
    const addT = (keyOf                         , p     , w        )       => dayAndNext(w, (day, ww) => {
      const d = regionDay(keyOf(day), p, t + (day - Math.floor((t + out.zone * HOUR) / DAY)) * DAY);
      out.tempC += ww * d.tempC; out.tMax += ww * d.tMax; out.tMin += ww * d.tMin; out.elev += ww * d.elev; out.wetS += ww * d.wet;
    });
    /* ...and one region's own day at this place into its rain, its fog and its kind */
    const addW = (keyOf                         , p     , w        )       => dayAndNext(w, (day, ww) => {
      const d = regionDay(keyOf(day), p, t + (day - Math.floor((t + out.zone * HOUR) / DAY)) * DAY);
      out.wet += ww * d.wet; out.snow += ww * (d.kind === 'SNOWFALL' ? 1 : 0); out.fog += ww * d.fog; out.precip += ww * d.precip;
      if (ww > most) { most = ww; out.kind = d.kind; }
    });
    const sharp = (a        )         => smooth(0.5 - OWN_W, 0.5, a);
    if (s.out < 100) {
      const V = sheet()         , zone = A.ZONE_VIR, gx = clamp(s.x, V.g.x0, V.g.x1 - 1e-6), gy = clamp(s.y, V.g.y0, V.g.y1 - 1e-6);
      out.zone = zone; out.fade = s.out > 0 ? 1 - s.out / 100 : 1;
      const i0 = Math.floor(V.g.x0 / 100), i1 = Math.floor((V.g.x1 - 1e-6) / 100), j0 = Math.floor(V.g.y0 / 100), j1 = Math.floor((V.g.y1 - 1e-6) / 100);
      const fx = gx / 100 - 0.5, fy = gy / 100 - 0.5, ia = Math.floor(fx), ja = Math.floor(fy), ax = fx - ia, ay = fy - ja, sx = sharp(ax), sy = sharp(ay);
      /* the place's own height (the atlas's cell, as the battle's record reads it) and distance from the sea */
      const CA = AA(), cell = CA && CA.at ? CA.at('vir', gx, gy) : null, eP = Math.round(Math.max(0, cell && cell.elev != null ? cell.elev : sBil(V, V.sh.elev, gx, gy))), seaP = Math.max(0, 430 - gy);
      const [laP, loP] = sheetLatLon(V, gx, gy);
      for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
        const rx = (clamp(ia + di, i0, i1) + 0.5) * 100, ry = (clamp(ja + dj, j0, j1) + 0.5) * 100, w = (di ? ax : 1 - ax) * (dj ? ay : 1 - ay), wS = (di ? sx : 1 - sx) * (dj ? sy : 1 - sy);
        if (w > 0) {
          const [la, lo] = sheetLatLon(V, rx, ry), e = Math.max(0, sBil(V, V.sh.elev, rx, ry));
          addT((day        ) => 'v' + rx + ':' + ry + ':' + day, { sheet: 'vir', x: rx, y: ry, lat: la, lon: lo, elev: e, sea: Math.max(0, 430 - ry), zone, _elev: e }, w);
        }
        /* (the region is chosen by x and y alone; the climate by the place's latitude, height and sea) */
        if (wS > 1e-6) addW((day        ) => 'o' + rx + ':' + ry + ':' + day + ':' + Math.max(300, eP) + ':' + Math.round(seaP), { sheet: 'vir', x: rx, y: ry, lat: laP, lon: loP, elev: eP, sea: seaP, zone, _elev: eP }, wS);
      }
    } else {
      const P = planet(); if (!P) return null;
      let land      = null, best = 250;
      for (const L of P.lands) { if (!L.at || L.key === 'vir') continue; const d = hyp(wrap180(lon - L.at[0]) * 111.3 * DM.cos(lat * RAD), (lat - L.at[1]) * 111.2); if (d < best) { best = d; land = L; } }
      if (!land) return null;
      const zone = Math.round(land.at[0] / 15);
      out.zone = zone; out.fade = 1 - smooth(150, 250, best);
      addT((day        ) => 'L' + land.key + ':' + day, { lat: land.at[1], lon: land.at[0], elev: 0, land: land.key, zone, _elev: 0 }, 1);
      /* (a land's regions are its degrees of latitude and longitude, as atlas-time keys them for a battle there; its
         climate is the land's own, and a battle there stands 400 km from the sea unless placed otherwise) */
      const fx = lon + 359.5, fy = lat + 89.5, ia = Math.floor(fx), ja = Math.floor(fy), sx = sharp(fx - ia), sy = sharp(fy - ja);
      for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
        const wS = (di ? sx : 1 - sx) * (dj ? sy : 1 - sy); if (wS <= 1e-6) continue;
        const rl = ia + di - 360 + 0.5, rb = ja + dj - 90 + 0.5;
        addW((day        ) => 'O' + land.key + ':' + rl + ':' + rb + ':' + day, { lat: rb, lon: rl, elev: 0, land: land.key, sea: 400, zone, _elev: 0 }, wS);
      }
    }
    return out;
  }

  /* ---- the column at a place and a moment ----------------------------------------------------------------------------- */
  /* Everything a sounding needs that does not change with height, worked out once; at() then reads any height cheaply. */
                 
                                                                                       
                                                                                                                                                          
                                                                   
                                        
                                                                                               
                                                                                                      
                                                                                                               
                                                                                                       
                                                                                                                                                         
                                                                                                          
   
  function newCtx()      {
    return { lat: 0, lon: 0, t: 0, f: 0, fq: 0, sN: 0, sC: 0, site: blankSite(), cs: 0, T0: 288, Tsh: 0, T0d: 288, gam: 0.0065, gam1: 0.0065, TS: 268.5, H: 11000, TH: 216, psl: 101325, rho0: 1.2,
      nb: [newCol(), newCol(), newCol(), newCol()], col: newCol(), kX: 0, kY: 0, gradDone: false, TT: 221, gs: 0, Ta3: 216, G0x: 0, G0y: 0, Gsx: 0, Gsy: 0, Gtx: 0, Gty: 0, pSys: 0, r: R_SEA, ufr: 0, vfr: 0, ugr: 0, vgr: 0, zi: 600, zs: 60, z0: 2e-4,
      clear: 0.6, sunEl: 0, hr: 12, day: null, dTm: 0, dTd: 0, ustar: 0, wstar: 0, local: false, sb: null, slope: null, valley: null, fohn: null, wave: null, ueq0: 0, veq0: 0,
      lap: 0, v10: 0, Tm: 288, Ta: 288, pS: 101325, Tw: NaN, ice: false, e0: 1000, Td0: 280, q0: 0.006, wE: 0, rhF: 0.45, fr: { cov: 0, z: 0, cold: 0, warm: 0 }, lay: [], clear0: 0.64, amp: 0, ampN: 0, lts: 0, cl: null, mix: 0 };
  }
  const DLAT = 0.5;   /* the step (degrees) of the gradients' differences */

  /* A column's free temperature as four straight layers T = a - b z: the shallow surface air to ZS, the troposphere to
     its tropopause H, the lower stratosphere to ZST, and held above. */
                                                                                                                  
  const newCol = ()      => ({ T0: 288, g1: 0.0065, T0d: 288, g: 0.0065, H: 11000, Ta3: 216, gs: 0, TT: 221 });
  /* the layer of column o at height z: [a, b] with T = a - b z */
  function layerOf(o     , z        , out          )       {
    if (z < ZS) { out[0] = o.T0; out[1] = o.g1; } else if (z < o.H) { out[0] = o.T0d; out[1] = o.g; } else if (z < ZST) { out[0] = o.Ta3; out[1] = o.gs; } else { out[0] = o.TT; out[1] = 0; }
  }
  const T0P = [0, 0];
  function colAt(la        , lo        , se               , o     )       {
    t0P(la, PL ? pBil(PL.share, la, lo) : 0, se, T0P);
    const sC = se.ds * (la >= 0 ? 1 : -1), H = tropo(la, sC), T0d = T0P[0] - T0P[1], g = lapseOf(T0d, tropoT(la, sC), H), TH = T0d - g * H, TT = stratT(la, sC), gs = (TH - TT) / (ZST - H);
    o.T0 = T0P[0]; o.g1 = g + T0P[1] / ZS; o.T0d = T0d; o.g = g; o.H = H; o.Ta3 = TH + gs * H; o.gs = gs; o.TT = TT;
  }
  /* the four neighbouring columns (east, west, north, south, DLAT away), worked out when a height above sea level is first
     asked for */
  function gradients(c     )       {
    if (c.gradDone) return;
    const se = season(c.t), lat = c.lat, lon = c.lon, d = DLAT;
    c.kY = 1 / (2 * d * RAD * RE); c.kX = 1 / (2 * d * RAD * RE * Math.max(0.05, DM.cos(lat * RAD)));
    colAt(lat, lon + d, se, c.nb[0]); colAt(lat, lon - d, se, c.nb[1]); colAt(lat + d, lon, se, c.nb[2]); colAt(lat - d, lon, se, c.nb[3]);
    c.gradDone = true;
  }
  /* J = the integral from z0 to z1 of (A - B z) / (Ta - g z)^2 dz, in closed form: with u = Ta - g z,
       J = ((A - B Ta / g) / g) (1 / u1 - 1 / u0) + (B / g^2) ln(u0 / u1),
     and for a lapse so slight that the terms would cancel away their digits, its series to the second order. */
  function jInt(A        , B        , Ta        , g        , z0        , z1        )         {
    if (z1 <= z0) return 0;
    if (Math.abs(g * (z1 - z0) / Ta) < 1e-3) {
      const d1 = z1 - z0, d2 = (z1 * z1 - z0 * z0) / 2, d3 = (z1 * z1 * z1 - z0 * z0 * z0) / 3;
      return (A * d1 - B * d2) / (Ta * Ta) + 2 * g / (Ta * Ta * Ta) * (A * d2 - B * d3);
    }
    const u0 = Ta - g * z0, u1 = Ta - g * z1;
    return (A - B * Ta / g) / g * (1 / u1 - 1 / u0) + B / (g * g) * DM.ln(u0 / u1);
  }
  /* The thermal wind. The pressure force per kilogram at a height, G = grad p / rho (whose geostrophic wind is
     (1/f) k x G), changes upwards as dG/dz = (g / T) grad T - (gam / T) G (Holton 2004, eq. 3.30 in height: the second
     term is the force's own fall as the air cools), which is d(G / T)/dz = (g / T^2) grad T, so
       G(h) = T(h) (G0 / T0 + g K(h)),   K(h) = the integral from sea level to h of grad T / T^2 dz,
     worked here in closed form. grad T at a height is the difference of the neighbouring columns' own temperatures at
     that height (each column four straight layers, layerOf), over the place's own T^2: so where the tropopause breaks
     between the tropics and the mid-latitudes, a neighbour still in its troposphere is read as troposphere and one
     above its tropopause as stratosphere. (Read instead from the gradients of each layer's numbers, the place's own
     layers laid over its neighbours', the tropics' colder air just above their tropopause was carried a few hundred
     kilometres poleward, and the shear above the subtropical jet came out at some 20 m/s a kilometre.) Between the
     breaks, where every column is in one layer, the integrand is (A - B z) / (Ta - g z)^2 and jInt has it exactly. */
  const LP = [0, 0], LQ = [0, 0], LC = [0, 0], BRK = [0, 0, 0, 0, 0];
  function axisK(c     , P     , Q     , h        )         {
    /* the breaks below h, in order (the shallow layer's top, the three tropopauses, the stratosphere's top) */
    let n = 0;
    for (const b of [ZS, P.H, Q.H, c.H, ZST]) if (b > 0 && b < h) { let i = n++; while (i > 0 && BRK[i - 1] > b) { BRK[i] = BRK[i - 1]; i--; } BRK[i] = b; }
    let K = 0, z0 = 0;
    for (let i = 0; i <= n; i++) {
      const z1 = i < n ? BRK[i] : h; if (z1 <= z0) continue;
      const zm = (z0 + z1) / 2;
      layerOf(P, zm, LP); layerOf(Q, zm, LQ); layerOf(c.col, zm, LC);
      K += jInt(LP[0] - LQ[0], LP[1] - LQ[1], LC[0], LC[1], z0, z1);
      z0 = z1;
    }
    return K;
  }
  function thermalI(c     , h        , o          )       {
    gradients(c);
    o[0] = axisK(c, c.nb[0], c.nb[1], h) * c.kX; o[1] = axisK(c, c.nb[2], c.nb[3], h) * c.kY;
  }
  /* the pressure force (m/s^2, east and north) at h: T(h) (G0 / T0 + g K(h)) */
  function forceAt(c     , h        , o          )       {
    thermalI(c, h, IO);
    const k = tFree(c, h) / c.T0;
    o[0] = k * c.G0x + tFree(c, h) * G * IO[0]; o[1] = k * c.G0y + tFree(c, h) * G * IO[1];
  }
  const IO = [0, 0], SO = [0, 0, 0, 0];

  /* Build the column at a place and a moment. opts.local: the local winds and the day's weather (a battle, a sounding,
     the sheet's map); without, the large-scale sky only (the globe's map, the jets). */
  function build(lat        , lon        , t        , local         , c      , sea          )      {
    c = c || newCtx();
    const la = clamp(lat, -89.5, 89.5), se = season(t), P = planet();
    c.lat = la; c.lon = wrap180(lon); c.t = t; c.local = local; c.gradDone = false;
    c.f = 2 * OMEGA * DM.sin(la * RAD);
    c.fq = smooth(4, 14, la < 0 ? -la : la);
    c.sN = se.ds; c.sC = se.ds * (la >= 0 ? 1 : -1);
    c.site = siteAt(la, c.lon, c.site);
    c.cs = P ? pBil(P.share, la, c.lon) : 0;
    t0P(la, c.cs, se, T0O); c.T0 = T0O[0]; c.Tsh = T0O[1]; c.T0d = c.T0 - c.Tsh;
    c.H = tropo(la, c.sC); c.gam = lapseOf(c.T0d, tropoT(la, c.sC), c.H); c.gam1 = c.gam + c.Tsh / ZS; c.TS = c.T0d - c.gam * ZS; c.TH = c.T0d - c.gam * c.H;
    c.TT = stratT(la, c.sC); c.gs = (c.TH - c.TT) / (ZST - c.H); c.Ta3 = c.TH + c.gs * c.H;
    { const q = c.col; q.T0 = c.T0; q.g1 = c.gam1; q.T0d = c.T0d; q.g = c.gam; q.H = c.H; q.Ta3 = c.Ta3; q.gs = c.gs; q.TT = c.TT; }
    /* sea-level pressure and its gradient: the belts and the land by differences, the systems exactly */
    const d = DLAT, kY = 1 / (2 * d * RAD * RE), kX = 1 / (2 * d * RAD * RE * Math.max(0.05, DM.cos(la * RAD)));
    const slow = (a        , b        )         => { const cp = P ? pBil(P.shareP, a, b) : 0; return belts(a, se.ds, cp, b, t) + (P ? thermalP(a, cp, se) : 0); };
    const pS = slow(la, c.lon), gx = (slow(la, c.lon + d) - slow(la, c.lon - d)) * kX, gy = (slow(la + d, c.lon) - slow(la - d, c.lon)) * kY;
    sysField(la, c.lon, t, SO, c.f < 0 ? -c.f : c.f, pS / (RD * c.T0));
    /* (the moving systems' Laplacian, whose friction-driven convergence lifts the air over a low and lets it sink under a
       high: the moisture's. The belts' is not used: a Gaussian belt's flanks curve the wrong way for the Hadley cell's
       sinking, whose moisture is taken from the zonal means instead (moisture() below); nor the land's heat lows and cold
       highs, which are shallow, the ground's own air under the free air's subsidence: a Saharan heat low lifting the whole
       troposphere moist was wrong) */
    c.lap = SO[3];
    c.pSys = SO[0]; c.psl = pS + SO[0];
    c.rho0 = c.psl / (RD * c.T0);
    c.Gsx = SO[1] / c.rho0; c.Gsy = SO[2] / c.rho0;
    c.G0x = gx / c.rho0 + c.Gsx; c.G0y = gy / c.rho0 + c.Gsy;
    /* (the land's thermal part alone, for naming a monsoon) */
    if (P) { const thx = (thermalP(la, pBil(P.shareP, la, c.lon + d), se) - thermalP(la, pBil(P.shareP, la, c.lon - d), se)) * kX, thy = (thermalP(la + d, pBil(P.shareP, la + d, c.lon), se) - thermalP(la - d, pBil(P.shareP, la - d, c.lon), se)) * kY; c.Gtx = thx / c.rho0; c.Gty = thy / c.rho0; } else { c.Gtx = 0; c.Gty = 0; }
    /* the boundary layer's drag: the sea's or the land's */
    const s = c.site;
    /* (in the deep tropics the boundary layer is stirred by convection into the slow air above it, which drags on it as
       well as the ground: three times the drag at the equator, EST, so the inflow to the equatorial trough is the
       observed 2 to 4 m/s) */
    c.r = (s.water ? R_SEA : R_LAND) * (1 + 2 * (1 - c.fq));
    c.z0 = s.z0;
    /* the sun, the day and the near-ground air */
    const A = AT();
    /* (a ship's own column needs the sun and the day only where a breeze could reach her, some 80 km off a coast) */
    const near = !sea || Math.abs(s.coast) < 80;
    c.sunEl = near && A && A.sun ? A.sun(la, c.lon, t).elev : 0;
    c.day = local && near ? dayAt(la, c.lon, t, s) : null;
    const zone = c.day ? c.day.zone : Math.round(c.lon / 15);
    c.hr = (((t / HOUR + zone) % 24) + 24) % 24;
    /* the near-ground correction: the day's mean (where atlas-time knows the place) against the sky's own, through the
       lowest 1.5 km, and the day's swing about its mean (below, once the cloud is known) */
    const tFreeG = tFree(c, s.elev) - 273.15;
    if (c.day) {
      /* (just off the sheet the day's air fades into the sky's own over 100 km, so nothing steps at its edge) */
      const w = c.day, fade = w.fade, adj = 6.5e-3 * (w.elev - s.elev);
      c.dTm = (w.tempC + adj - tFreeG) * fade;
    } else c.dTm = 0;
    /* the ground's pressure force: sea level's plus the thermal wind up to the ground; then the friction balance */
    if (s.elev > 1) { forceAt(c, s.elev, IO); c.ugr = IO[0]; c.vgr = IO[1]; } else { c.ugr = c.G0x; c.vgr = c.G0y; }
    frict(c, s.water ? R_SEA : R_LAND, se);
    const v10 = hyp(c.ufr, c.vfr) * DM.ln(10 / c.z0) / DM.ln(100 / c.z0);
    c.v10 = v10;
    /* the air's water and the layer cloud over the place, and with them how much of the sun's heat reaches the ground
       (c.clear) and how far the day swings (c.amp): the sky's own cloud, where until round two it was the day's die. A
       ship far out at sea needs none of it (only a breeze near a coast reads the sun). */
    c.cl = null;
    if (near) layered(c, se); else { c.lay = []; c.clear0 = c.clear = 0.64; c.amp = c.ampN = 0.3; c.mix = 0; }
    /* the day's swing about its mean: the day's own range where atlas-time knows the place, else the sky's: 5 K over
       clear land, 0.3 over the sea (EST); its daily sine peaking at 15:00 */
    { const cs = DM.cos(2 * PI * (c.hr - 15) / 24); c.dTd = (cs < 0 ? c.ampN : c.amp) * cs; }
    /* the boundary layer's depth: the sea's some 700 m; over land by day a convective layer grown with the sun (to 2 km
       in a clear afternoon), by night a stable layer of a few hundred metres stirred by the wind (EST) */
    const hrS = (((t / HOUR + c.lon / 15) % 24) + 24) % 24;
    c.ustar = KAR * v10 / DM.ln(10 / c.z0);
    c.zi = ziOf(c, c.sunEl, hrS, c.clear);
    c.zs = clamp(0.1 * c.zi, 30, 100);
    /* w*: the convective velocity scale from the sun's heat into the ground's air (a third of the clear sky's 1000 W/m2
       times the sine of the sun's height, EST) */
    c.wstar = wStar(c, c.sunEl, c.zi, c.clear);
    /* the tropics' surface wind, carried up and turned to the upper easterly */
    c.ueq0 = c.ufr; c.veq0 = c.vfr;
    c.sb = c.slope = c.valley = c.fohn = c.wave = null;
    if (local) locals(c, !!sea);
    return c;
  }

  /* The boundary layer's wind (at its first hundred metres): the balance of the pressure force, the Coriolis force and the
     drag, f k x V + r V = -G, from the column's c.ugr, c.vgr and c.r. Near the equator, where f goes to nothing, that
     balance alone blows only down the pressure gradient, towards the trough: nothing in it carries the trades' easterly
     there, and the equator came out calm (u 0, some 1 m/s) all round, against the 4 to 6 m/s of the trades observed
     crossing it. The easterly is the trades' momentum, brought towards the equator by the trades themselves; so between 14
     degrees and the equator the zonal part is drawn towards the friction balance's own easterly at 14 N and 14 S (the
     pressure's belts and land there, the ground's drag r0 without the tropics' extra), read between them by latitude, and
     eased by six tenths along the trough itself, whose rising air leaves the calms of the doldrums (EST). The meridional
     part, the inflow to the trough, is the local balance's. */
  function frict(c     , r0        , se               )       {
    const f = c.f, r = c.r, den = r * r + f * f;
    c.ufr = (-r * c.ugr - f * c.vgr) / den; c.vfr = (f * c.ugr - r * c.vgr) / den;
    if (c.fq >= 1) return;
    const P = PL, d = DLAT, kY = 1 / (2 * d * RAD * RE), uAt = (la        )         => {
      const kX = 1 / (2 * d * RAD * RE * DM.cos(la * RAD)), ff = 2 * OMEGA * DM.sin(la * RAD), lo = c.lon;
      const sp = (a        , b        )         => { const cp = P ? pBil(P.shareP, a, b) : 0; return belts(a, se.ds, cp, b, c.t) + (P ? thermalP(a, cp, se) : 0); };
      const gx = (sp(la, lo + d) - sp(la, lo - d)) * kX / c.rho0, gy = (sp(la + d, lo) - sp(la - d, lo)) * kY / c.rho0;
      return (-r0 * gx - ff * gy) / (r0 * r0 + ff * ff);
    };
    const uN = uAt(14), uS = uAt(-14), w = clamp((c.lat + 14) / 28, 0, 1);
    const ue = (uS + (uN - uS) * w) * (1 - 0.6 * bell(c.lat - itcz(c.lon, c.t), 3));
    c.ufr = c.fq * c.ufr + (1 - c.fq) * ue;
  }

  /* The large-scale wind at h (m ASL): the free atmosphere's above the boundary layer, the friction balance's below it, the
     log profile under its first layer. Written into o as [u, v]. */
  function freeWind(c     , h        , o          )       {
    const hh = h < ZTOP ? h : ZTOP;
    forceAt(c, hh, IO);
    /* (the systems' circulation is carried up as the column's own pressure carries it, falling with T(h) / T0 and the
       air's density: an equivalent barotropic low. Their growth aloft through cold cores, 1.5 times by 5.5 km, was
       taken away: no temperature stood behind it, so it was wind with no pressure gradient to drive it; a low's cold
       core is not modelled) */
    const Gx = IO[0], Gy = IO[1];
    let u = 0, v = 0;
    if (c.fq > 0) { const f = c.f; u = -Gy / f; v = Gx / f; }
    if (c.fq < 1) {
      const z = clamp(hh / c.H, 0, 1), ue = c.ueq0 * (1 - z) + U_UP * z, ve = c.veq0 * (1 - z);
      u = c.fq * u + (1 - c.fq) * ue; v = c.fq * v + (1 - c.fq) * ve;
    }
    o[0] = u; o[1] = v;
  }
  const FW = [0, 0], FG = [0, 0];
  function bigWind(c     , h        , o          )       {
    const z = h - c.site.elev;
    if (z >= c.zi) { freeWind(c, h, o); return; }
    /* under the surface layer's top the friction balance's wind on the log profile (the surface layer is too shallow for
       the thermal wind to turn it) */
    if (z <= c.zs) { const k = DM.ln(Math.max(z, c.z0 * 1.5) / c.z0) / DM.ln(c.zs / c.z0); o[0] = c.ufr * k; o[1] = c.vfr * k; return; }
    /* above it, the friction balance's departure from the free wind at the surface layer's top, fading out by the
       layer's top (the Ekman spiral's turn and growth, as a smooth step: EST) */
    freeWind(c, h, FW);
    freeWind(c, c.site.elev + c.zs, FG);
    const m = 1 - smooth(c.zs, c.zi, z);
    o[0] = FW[0] + (c.ufr - FG[0]) * m; o[1] = FW[1] + (c.vfr - FG[1]) * m;
  }

  /* ---- local winds ------------------------------------------------------------------------------------------------------- */
  /* Work out which local winds blow at the place and moment, and their sizes; atLocal() reads them at a height. */
  function locals(c     , sea         )       {
    const s = c.site;
    /* ---- the sea and land breeze: the day's contrast between the land's air and the sea's. The land's swings with the
       day (its range), the sea's hardly; a third of the season's land-sea difference is the coast's own (EST). The breeze is
       a density current, U = 0.6 sqrt(g' D) with g' = g dT / T (EST coefficient, Simpson 1994, Sea Breeze and Local Winds),
       some 500 m deep; its front runs inland from the hour the contrast passes 1.5 K at 0.4 of its speed, up to 60 km, and
       it turns with the Earth's rotation through the afternoon (to the right in the north). An offshore wind of 11 m/s at
       10 m keeps it at sea (Arritt 1993); an onshore wind swallows it. At night the land's air is the colder and a
       shallower land breeze runs out to sea. */
    if (Math.abs(s.coast) < 80 && s.reach > 3) {
      const hemi = c.lat >= 0 ? 1 : -1, se = season(c.t), sL = (se.ds + (se.dl - se.ds) * c.cs) * hemi;
      const amp = c.day ? (c.day.tMax - c.day.tMin) / 2 * c.day.fade + 5 * c.clear0 * (1 - c.day.fade) : 5 * c.clear0;
      const mean = 0.3 * landSwing(c.lat, sL);
      const dT = mean + amp * DM.cos(2 * PI * (c.hr - 15) / 24);
      const wide = clamp(s.reach / 12, 0, 1);
      const on10 = (c.ufr * s.onE + c.vfr * s.onN) * DM.ln(10 / c.z0) / DM.ln(100 / c.z0);
      if (dT > 1.5) {
        /* the hour the contrast passed 1.5 K this morning: cos(2 pi (h - 15) / 24) = (1.5 - mean) / amp */
        const q = clamp((1.5 - mean) / Math.max(0.01, amp), -1, 1), hOn = 15 - 24 / (2 * PI) * DM.acos(q);
        const since = Math.max(0, c.hr - hOn) * HOUR;
        const D = 300 + 400 * Math.min(1, dT / 6);
        /* (it builds as the contrast grows past its threshold, and dies away as it falls back: never all at once) */
        let U = 0.6 * Math.sqrt(G * D * dT / c.T0) * wide * smooth(1.5, 2.5, dT);
        U *= on10 < 0 ? clamp(1 + on10 / 11, 0, 1) : 1 / (1 + on10 / 6);
        const front = Math.min(60, 0.4 * U * since / 1000);
        if (U > 0.01) c.sb = { U, D, front, since, dT, turn: -hemi * Math.min(0.8, 0.35 * Math.abs(c.f) * since), land: false };
      } else if (dT < -1) {
        let U = 0.4 * Math.sqrt(G * 200 * -dT / c.T0) * wide * smooth(1, 2, -dT);
        U *= on10 > 0 ? clamp(1 - on10 / 6, 0, 1) : 1;
        if (U > 0.01) c.sb = { U, D: 200, front: 0, since: 0, dT, turn: 0, land: true };
      }
    }
    if (sea) return;
    if (!s.water) {
      /* ---- slope winds: Prandtl's katabatic flow on a clear night, u = dT sqrt(g / (T gamma)) e^(-pi/4) sin(pi/4) (Prandtl
         1942, as in Whiteman 2000, Mountain Meteorology), with the night's surface deficit dT of the day's swing and an
         ambient stratification of 4 K/km (EST), weaker on gentle slopes; some tens of metres deep. By day the anabatic
         flow up the slopes, 1 to 3 m/s and 100 to 200 m deep (EST, Whiteman's figures). */
      const sl = hyp(s.sx, s.sy);
      if (sl > 0.01) {
        const gentle = Math.min(1, Math.sqrt(sl / 0.05));
        const cool = -Math.min(0, c.dTd);
        if (c.sunEl < 0 && cool > 0.5) {
          const U = Math.min(5, cool * c.clear * Math.sqrt(G / (c.T0 * 0.004)) * 0.322 * gentle) * smooth(0.5, 1.5, cool);
          if (U > 0.01) c.slope = { U, dx: -s.sx / sl, dy: -s.sy / sl, D: clamp(20 + 2000 * sl, 20, 150), up: false };
        } else if (c.sunEl > 5) {
          const U = 2.5 * c.clear * Math.min(1, DM.sin(c.sunEl * RAD) * 1.5) * gentle * smooth(5, 15, c.sunEl);
          if (U > 0.01) c.slope = { U, dx: s.sx / sl, dy: s.sy / sl, D: 150, up: true };
        }
      }
      /* ---- valley winds: up the valley by day, down it by night, in a valley deep enough (relief over 300 m: the 26 km
         mean ground above this point), filling half its depth (EST, Whiteman 2000: 3 to 6 m/s) */
      const vl = hyp(s.vx, s.vy);
      if (s.relief > 300 && vl > 0.004) {
        const ph = DM.cos(2 * PI * (c.hr - 15) / 24), U = 3.5 * c.clear * ph * Math.min(1, s.relief / 800) * smooth(300, 450, s.relief);
        if (Math.abs(U) > 0.01) c.valley = { U, dx: s.vx / vl, dy: s.vy / vl, D: clamp(0.5 * s.relief, 100, 800) };
      }
    }
    /* ---- the ridge upwind and downwind: along the wind at 3 km, the highest ground within 80 km (the sheet) or 400 km
       (the planet) */
    freeWind(c, Math.max(3000, s.elev + 1500), FW);
    const U3 = hyp(FW[0], FW[1]);
    if (U3 > 5) {
      const ex = FW[0] / U3, ey = FW[1] / U3, stepKm = s.fine ? 2 : 20, nStep = s.fine ? 40 : 20;
      let crest = s.elev, dC = 0, base = s.elev;
      const cosL = Math.max(0.1, DM.cos(c.lat * RAD));
      const at = (k        )         => elevAt(c.lat - ey * k * stepKm / 111.2, c.lon - ex * k * stepKm / (111.32 * cosL));
      const prof           = [];
      let top = s.elev;
      for (let k = 0; k <= nStep; k++) { const e = at(k); prof.push(e); if (e > top) top = e; if (e < base) base = e; }
      /* the crest: the highest ground upwind (a maximum moves smoothly with the place), at the soft maximum's distance
         (each sample weighted by exp((e - top) / 100 m)): where two crests are nearly as high the ridge the wave stands on
         moves between them as the place moves, rather than jumping from one to the other between columns 250 m apart (a
         wave's w at 5 km jumped by up to 8.5 m/s so across the southern range; now 2.7, the rest where Scorer's test turns
         a train from trapped to free; EST) */
      { let sw = 0, sd = 0; for (let k = 0; k <= nStep; k++) { const wk = DM.exp((prof[k] - top) / 100); sw += wk; sd += wk * k * stepKm; } crest = top; dC = sd / sw; }
      const hM = crest - Math.min(base, s.elev);
      /* the ridge's half-width: how far the ground stays above half its height either side of the crest */
      let a = stepKm;
      if (hM > 0) { const half = Math.min(base, s.elev) + hM / 2, kc = Math.round(dC / stepKm); let k0 = kc, k1 = kc; while (k0 > 0 && prof[k0 - 1] > half) k0--; while (k1 < nStep && prof[k1 + 1] > half) k1++; a = Math.max(stepKm, (k1 - k0) * stepKm / 2); }
      /* the stability at crest level: N^2 = (g / T)(g / cp - gam) */
      /* the stability at crest level, of the column's own air (the day's near-ground air with it): N^2 = (g / T)(dT/dz + g / cp) */
      const hC = crest + 500, N = Math.sqrt(Math.max(1e-6, bv2(c, hC)));
      freeWind(c, hC, FG);
      const Un = FG[0] * ex + FG[1] * ey;
      /* ---- the fohn: a cross-ridge flow over a ridge at least 700 m above the place, not blocked (Fr = U / (N h) over
         0.5: Smith 1979, Durran 1990), the place in the lee within 50 km of the crest. The lee's air is brought down dry
         from near the crest: warmer by (g/cp - gam) times six tenths of the drop (EST), more if the windward side is
         raining; the wind down the lee slope stronger than the flow over the crest. */
      const hR = crest - s.elev, Fr = Un / (N * Math.max(1, hR));
      if (hR > 700 && Un > 6 && Fr > 0.5 && dC > 0 && dC <= 50) {
        const wet = c.day ? c.day.wet * c.day.fade : 0;
        const dT = (GCP - c.gam) * hR * 0.6 + 2.5 * wet;
        const on = smooth(700, 900, hR) * smooth(6, 9, Un) * smooth(0.5, 0.7, Fr) * (1 - smooth(40, 50, dC));
        c.fohn = { U: Un * (1 + 0.6 * Math.min(1, hR / 2000)) * on, dx: ex, dy: ey, dT: dT * on, D: hR, crest, dC, Fr };
      }
      /* ---- mountain waves: a cross-ridge wind over 7 m/s over a ridge 300 m above the plain; wavelength 2 pi U / N;
         trapped in the lee when Scorer's parameter l^2 = N^2 / U^2 - U'' / U falls with height by more than
         pi^2 / (4 H^2) across a lower layer H = 4 km deep (Scorer 1949, the two-layer test), with rotors under the first
         crests of strong ones; otherwise they rise from the ridge with a vertical wavelength 2 pi U / N (Queney 1948). The
         vertical velocity's scale is the ground's own slope times the wind, W = U h / a, at most 8 m/s (EST). None where
         the air at crest level is not stable (N under 0.005/s: a convective layer carries no waves). */
      if (hM > 300 && Un > 7 && N > 0.005) {
        const lam = 2 * PI * Un / N;
        const l2 = (hz        )         => {
          const W1 = [0, 0], W0 = [0, 0], W2 = [0, 0];
          freeWind(c, hz - 500, W0); freeWind(c, hz, W1); freeWind(c, hz + 500, W2);
          const u0 = W0[0] * ex + W0[1] * ey, u1 = W1[0] * ex + W1[1] * ey, u2 = W2[0] * ex + W2[1] * ey;
          const n2 = bv2(c, hz);
          return n2 / Math.max(1, u1 * u1) - (u2 - 2 * u1 + u0) / (250000 * Math.max(1, u1));
        };
        const lLo = l2(crest + 1500), lHi = l2(crest + 6000), trapped = lLo - lHi > PI * PI / (4 * 4000 * 4000);
        const W = Math.min(8, Un * hM / (a * 1000)) * (trapped ? 0.6 : 1) * smooth(300, 450, hM) * smooth(7, 9, Un) * smooth(0.005, 0.007, N);
        /* (Rough air aloft: a0 its steepness at the crest, N h / U with h = W a / U the height the vertical speed's scale
           stands for; rhoC the air's density there over R, for the wave's growth with height) */
        if (W > 0.3) c.wave = { lam, N, U: Un, W, trapped, dx: ex, dy: ey, dC, crest, a: a * 1000, hM, base: Math.min(base, s.elev), lLo, lHi,
          a0: N * W * a * 1000 / (Un * Un), rhoC: pFree(c, crest) / tFree(c, crest) };
      }
    }
  }
  /* the column's own air temperature at h (m ASL), the day's near-ground air with the free air, and its Brunt-Vaisala
     frequency squared there, N^2 = (g / T)(dT/dz + g / cp), by a centred difference over 100 m */
  const tCol = (c     , h        )         => tFree(c, h) + tGround(c, Math.max(0, h - c.site.elev));
  function bv2(c     , h        )         { const T = tCol(c, h); return G / T * ((tCol(c, h + 50) - tCol(c, h - 50)) / 100 + GCP); }
  /* the local winds at h (m ASL): [du, dv, w, dT, edr^3] added to the large-scale sky */
  function atLocal(c     , h        , o          )       {
    let du = 0, dv = 0, w = 0, dT = 0, e3 = 0;
    WQ[0] = 0;
    const s = c.site, z = Math.max(0, h - s.elev);
    const sb = c.sb;
    if (sb) {
      /* where along the coast's normal: inland behind its front, or out to sea, fading 15 km out (10 for the land breeze) */
      let k = 0;
      if (!sb.land) k = s.coast >= 0 ? 1 - smooth(sb.front - 3, sb.front, s.coast) : DM.exp(s.coast / 15);
      else k = s.coast >= 0 ? Math.max(0, 1 - s.coast / 5) : DM.exp(s.coast / 10);
      if (k > 0) {
        const zt = z / sb.D;
        let f = 0;
        if (zt <= 1) f = Math.min(1, DM.ln(Math.max(z, c.z0 * 1.5) / c.z0) / DM.ln(0.25 * sb.D / c.z0)) * DM.cos(PI / 2 * Math.max(0, zt - 0.25) / 0.75);
        else if (zt < 3) f = -0.32 * DM.sin(PI * (zt - 1) / 2);
        const sign = sb.land ? -1 : 1, cs = DM.cos(sb.turn), sn = DM.sin(sb.turn);
        const ex = s.onE * cs - s.onN * sn, ey = s.onE * sn + s.onN * cs;
        du += sign * sb.U * k * f * ex; dv += sign * sb.U * k * f * ey;
      }
    }
    const sl = c.slope;
    if (sl && z < 3 * sl.D) {
      const zt = z / sl.D, f = sl.up ? Math.min(1, DM.ln(Math.max(z, c.z0 * 1.5) / c.z0) / DM.ln(0.3 * sl.D / c.z0)) * DM.exp(-Math.max(0, zt - 0.3) * 1.5)
        : Math.min(1, zt / 0.3) * DM.exp(-Math.max(0, zt - 0.3) * 1.5);
      du += sl.U * f * sl.dx; dv += sl.U * f * sl.dy;
    }
    const va = c.valley;
    if (va && z < 2 * va.D) {
      const zt = z / va.D, f = Math.min(1, DM.ln(Math.max(z, c.z0 * 1.5) / c.z0) / DM.ln(Math.max(c.z0 * 2, 0.2 * va.D) / c.z0)) * (zt < 1 ? 1 : DM.exp(-(zt - 1) * 3));
      du += va.U * f * va.dx; dv += va.U * f * va.dy;
    }
    const fo = c.fohn;
    if (fo && z < fo.D) {
      const zt = z / fo.D, f = (1 - zt) * Math.min(1, DM.ln(Math.max(z, c.z0 * 1.5) / c.z0) / DM.ln(Math.max(c.z0 * 2, 50) / c.z0));
      const BW = [0, 0]; bigWind(c, h, BW);
      const along = BW[0] * fo.dx + BW[1] * fo.dy;
      const add = Math.max(0, fo.U * f - along);
      du += add * fo.dx; dv += add * fo.dy; dT += fo.dT * (1 - zt);
      e3 += 0.25 * 0.25 * 0.25 * (1 - zt);
    }
    const wv = c.wave;
    if (wv) {
      /* x: the distance downstream of the crest along the flow (m), z above the lee's plain */
      const x = wv.dC * 1000, zb = h - wv.base;
      if (wv.trapped) {
        if (x >= 0 && zb > 0) {
          /* the streamlines' lift eta = (W / U k) cos(k x) is greatest over the ridge and at each wave crest downstream, so
             the air's own vertical speed w = U d(eta)/dx = -W sin(k x): nothing over the crest, sinking down the lee for
             the first half wavelength, rising into the first wave crest (as the forced flow's Queney branch below has it) */
          const Zt = 3000, vz = DM.sin(PI / 2 * Math.min(1, zb / Zt)) * DM.exp(-Math.max(0, zb - Zt) / Zt), kx = 2 * PI * x / wv.lam;
          w -= wv.W * DM.sin(kx) * DM.exp(-x / (6 * wv.lam)) * vz;
          /* rotors: under the wave crests of a strong train (where eta is greatest, from a wavelength downstream), from
             the ground to some 500 m above the ridge's top */
          if (wv.W > 2 && x > 0.5 * wv.lam && x < 3.5 * wv.lam && h < wv.crest + 500) { const er = Math.min(0.8, 0.12 * wv.W) * Math.max(0, DM.cos(kx)); e3 += er * er * er; }
        }
      } else if (zb > 0) {
        /* Queney's hydrostatic solution over a bell-shaped ridge h a^2 / (a^2 + x^2): the streamlines displaced by
           eta = h a (a cos mz - x sin mz) / (x^2 + a^2) with m = N / U, so w = U d(eta)/dx; at the ground it is the flow up
           and down the ridge's own slopes, aloft the same pattern leaning upwind with height */
        const xa = x / wv.a, mz = (wv.N / wv.U) * Math.max(0, h - wv.crest), q = 1 + xa * xa;
        /* (Rough air aloft) The wave grows into the thinner air. Queney's solution is the Boussinesq one, its amplitude
           the same at every height; a wave in the real atmosphere carries its energy flux up unchanged, rho eta^2 held,
           so its displacement grows as sqrt(rho_crest / rho) (Durran 1990, Atmospheric Processes over Complex Terrain,
           ch. 4): over a 2 km ridge some 1.3 times at 7.6 km, 1.8 at 11. Its steepness, how far its streamlines lean
           from level, d(eta)/dz, is a = m A = N A / U at its most (over the ridge; 1 / sqrt(1 + (x / a)^2) of that
           downstream), and where a would pass one the wave has turned its own air over: it breaks, and above the
           breaking it holds there, saturated (Lindzen 1981: the breaking keeps it from growing further). The wave's own
           wind along the flow, u' = -U d(eta)/dz, and its shear and stability (read()) come from the same a. */
        if (RP('wave')) {
          const rr = wv.rhoC / (pFree(c, h) / tFree(c, h)), g = h > wv.crest ? Math.min(Math.sqrt(rr > 1 ? rr : 1), 1 / Math.max(1e-6, wv.a0)) : 1;
          const a = wv.a0 * g, sn = DM.sin(mz), cn = DM.cos(mz), P = (cn - xa * sn) / q, Q = (sn + xa * cn) / q;
          w += g * wv.W * (-(1 - xa * xa) * sn - 2 * xa * cn) / (q * q);
          du += wv.U * a * Q * wv.dx; dv += wv.U * a * Q * wv.dy;
          WQ[0] = 1; WQ[1] = wv.N * a * P; WQ[2] = a * Q;
        } else w += wv.W * (-(1 - xa * xa) * DM.sin(mz) - 2 * xa * DM.cos(mz)) / (q * q);
      }
    }
    o[0] = du; o[1] = dv; o[2] = w; o[3] = dT; o[4] = e3;
  }
  /* (Rough air aloft) the free wave at the last height atLocal read: [whether there was one, its shear along the flow
     N a P (1/s), its lean a Q, by which N^2 is (1 + a Q) of the still air's] */
  const WQ = [0, 0, 0];

  /* ---- temperature, pressure and turbulence at a height ---------------------------------------------------------------- */
  /* the free air's temperature (K) at h (m ASL), its lapse (K/m) there */
  function tFree(c     , h        )         { return h < ZS ? c.T0 - c.gam1 * h : h < c.H ? c.T0d - c.gam * h : h < ZST ? c.Ta3 - c.gs * h : c.TT; }
  const lapseAt = (c     , h        )         => h < ZS ? c.gam1 : h < c.H ? c.gam : h < ZST ? c.gs : 0;
  /* pressure through a layer of lapse g from p0 at T0 to the temperature T: p0 (T / T0)^(g0 / (R g)), or the isothermal
     exponential when g is nothing */
  const pLay = (p0        , T0        , g        , dz        )         => Math.abs(g) < 1e-7 ? p0 * DM.exp(-G * dz / (RD * T0)) : p0 * DM.exp(G / (RD * g) * DM.ln((T0 - g * dz) / T0));
  function pFree(c     , h        )         {
    if (h <= ZS) return pLay(c.psl, c.T0, c.gam1, h);
    const pS = pLay(c.psl, c.T0, c.gam1, ZS);
    if (h <= c.H) return pLay(pS, c.TS, c.gam, h - ZS);
    const pH = pLay(pS, c.TS, c.gam, c.H - ZS);
    if (h <= ZST) return pLay(pH, c.TH, c.gs, h - c.H);
    return pLay(pLay(pH, c.TH, c.gs, ZST - c.H), c.TT, 0, h - ZST);
  }
  /* the height (m ASL) of a pressure (Pa) in the column: each layer's law turned round */
  const zLay = (p0        , T0        , g        , p        )         => Math.abs(g) < 1e-7 ? RD * T0 / G * DM.ln(p0 / p) : T0 * (1 - DM.exp(RD * g / G * DM.ln(p / p0))) / g;
  function heightOfP(c     , p        )         {
    const pS = pLay(c.psl, c.T0, c.gam1, ZS);
    if (p >= pS) return zLay(c.psl, c.T0, c.gam1, p);
    const pH = pLay(pS, c.TS, c.gam, c.H - ZS);
    if (p >= pH) return ZS + zLay(pS, c.TS, c.gam, p);
    const pT = pLay(pH, c.TH, c.gs, ZST - c.H);
    if (p >= pT) return c.H + zLay(pH, c.TH, c.gs, p);
    return ZST + zLay(pT, c.TT, 0, p);
  }
  /* The near-ground correction to the free temperature at height z above the ground. The day's own warmth or cold is an
     air mass some 3 km deep, fading to nothing at its top (EST). By day the sun's warmth fills the mixed layer, whose air
     cools upwards at the dry adiabat, so its excess over the free air falls off straight to nothing at the layer's top;
     it can be no more than the dry adiabat's excess over the lapse times the layer's depth, or the layer would be
     unstable through and through. By night the ground's cold lies in a shallow inversion, 150 m deep (EST). */
  function tGround(c     , z        )         {
    const m = c.dTm * Math.max(0, 1 - z / 3000);
    let d = 0;
    if (c.dTd > 0) { const top = Math.max(0, (GCP - c.gam) * c.zi * 0.9), dd = c.dTd < top ? c.dTd : top; d = dd * Math.max(0, 1 - z / c.zi); }
    else d = c.dTd * DM.exp(-z / 150);
    /* (a mixed marine layer: the dry adiabat to its top, then its capping inversion back to the free air; moisture()) */
    if (c.mix > 0) d -= c.mix * (GCP - c.gam1) * (z < c.zi ? z : c.zi) * (1 - smooth(c.zi, c.zi + 150, z));
    return m + d;
  }
  /* The turbulence (EDR^3, m^2/s^3) of the large-scale causes at a height above the ground z with the wind's shear S^2
     and the stability N^2 there: the ground's friction in the boundary layer, u*^3 / (k z) (1 - z / z_i)^2; the day's
     convection, 0.5 w*^3 / z_i through the mixed layer (Caughey and Palmer 1979: epsilon z_i / w*^3 about 0.4 to 0.5);
     the clear air's from the Richardson number Ri = N^2 / S^2, EDR = 0.45 / (1 + (Ri / 1.5)^2) (EST: after the GTG's
     use of the resolved Ri, Sharman et al. 2006, set so a smooth jet's flanks give light turbulence and Ri under 1.5
     moderate); and a floor of 0.01 aloft.
     (Rough air aloft) The Ri is the local one where the column is read with its local air (read()): the large-scale
     wind's shear with a free mountain wave's own and the shear the large-scale wind does not resolve (shearUn), and the
     wave's own stability; air the wave has turned over (N^2 under nothing) is turbulent whatever its shear, at Ri 0. */
  function eps(c     , z        , S2        , N2        )         {
    let e = 0;
    if (z < c.zi) { const zz = Math.max(z, 2), k = 1 - zz / c.zi; e += c.ustar * c.ustar * c.ustar / (KAR * zz) * k * k; if (c.wstar > 0) e += 0.5 * c.wstar * c.wstar * c.wstar / c.zi; }
    const above = smooth(c.zi, 1.5 * c.zi, z);
    if ((S2 > 4e-6 || N2 <= 0) && above > 0) { const Ri = N2 > 0 ? N2 / S2 : 0, ed = 0.45 / (1 + (Ri / 1.5) * (Ri / 1.5)); e += above * ed * ed * ed; }
    return e + 1e-6;
  }
  const LO = [0, 0, 0, 0, 0], BW = [0, 0], BA = [0, 0], BB = [0, 0], SU = [0, 0], WM = [0, 0, 1];

  /* ---- rough air aloft: the shear the large-scale wind does not resolve ---------------------------------------------- */
  /* Clear-air turbulence lives in thin layers where the shear is strong for the stability, Kelvin-Helmholtz billows
     breaking where the local Richardson number falls low. The sky's large-scale wind gives the shear over its 400 m
     (read(): the wind 200 m above and below), and it is a smooth wind: over the Vir in winter its Ri at 3 and 7.6 km
     ran 84 to 150 in 6,480 of 6,480 columns, so the clear air was never rough. What it leaves out is the shear that
     inertia-gravity waves, the jets' and the fronts' own instabilities lay through the free air in layers some hundreds
     of metres to a kilometre deep and tens of kilometres across, lasting hours (EST, after the CAT patches of
     Vinnichenko et al. 1980). The sky has no model of those causes, so here is A NAMED STAND-IN for them, and only
     for them: a frozen field of extra shear, its two horizontal components each a seeded value noise of rms SH.sig
     (1/s), on a lattice SH.L across and SH.Z deep, carried by the large-scale wind at its height, each pattern living
     SH.life and two lives cross-faded (sin and cos of the life's phase, so its variance never dips). It adds to the
     resolved shear as a vector, and the turbulence is then the sky's one rule of the local Ri (eps()): so where the
     large-scale wind is already sheared (a jet's flanks) the same layer is rougher, and where the air is very stable
     (the stratosphere, a deep inversion) it is smooth. Its one number, SH.sig, is sized to the observed climatology at
     cruise levels (as recalled: light or worse a few per cent of the time, moderate about one): with Gaussian
     components and no resolved shear, Ri < r a share e^(-N^2 / (2 sig^2 r)) of the time, and light (EDR 0.15 by the
     rule: Ri under 2.12) 3 % of the time at N = 0.0115/s asks sig = 0.003/s; but the sky's own air at 7.6 km over the Vir
     in winter is stabler than that (N 0.0142/s, a lapse of 4.6 K/km) and the value noise's tails are lighter than
     Gaussian, so it was set from the sky's own winter there: 0.004/s gives light or worse 3.0 % (0.003 gave 0.14, 0.005
     gave 11.4; UPDATE-ROUGH). Nothing else in it is tuned: the
     moderate and severe shares, the median, 3 km, the summer and the stratosphere come out of the rule. */
  /* (k: one over the two octaves' spread, 0.2067, measured over 400,000 points; their tails a Gaussian's to 2.5 spreads, lighter beyond: 0.7 % past 3 against 1.1) */
  const SH = { sig: 4.0e-3, L: 50000, Z: 1000, life: 7200, salt: 0x5e1a, k: 4.837 };
  /* (the switch, and one for each cause: parts.shear the stand-in, parts.wave the free wave's growth and breaking, parts.cells
     the cumulus; each on unless set false, for measuring what each gives) */
  const RA = SIM ? (SIM.roughAirModel || (SIM.roughAirModel = { on: true, shear: SH, parts: {} })) : { on: true, shear: SH, parts: {}        };
  const RP = (k        )          => RA.on !== false && !(RA.parts && RA.parts[k] === false);
  if (SIM) { const L = SIM.livingSwitches || (SIM.livingSwitches = []); if (!L.includes('roughAirModel')) L.push('roughAirModel'); }
  /* value noise in three dimensions on a unit lattice, centred (-0.5 to 0.5), and two octaves of it */
  function vn3(x        , y        , z        , s        )         {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz), s0 = Math.imul(iz, 0x3c6ef35f) + s, s1 = s0 + 0x3c6ef35f;
    const a0 = h3(ix, iy, s0), b0 = h3(ix + 1, iy, s0), d0 = h3(ix, iy + 1, s0), f0 = h3(ix + 1, iy + 1, s0);
    const a1 = h3(ix, iy, s1), b1 = h3(ix + 1, iy, s1), d1 = h3(ix, iy + 1, s1), f1 = h3(ix + 1, iy + 1, s1);
    const p = a0 + (b0 - a0) * ux + (d0 - a0) * uy + (a0 - b0 - d0 + f0) * ux * uy, q = a1 + (b1 - a1) * ux + (d1 - a1) * uy + (a1 - b1 - d1 + f1) * ux * uy;
    return p + (q - p) * uz - 0.5;
  }
  const vn3b = (x        , y        , z        , s        )         => vn3(x, y, z, s) + 0.5 * vn3(2.13 * x + 17.3, 2.13 * y - 5.9, 2.13 * z + 3.1, s + 0x2f);
  /* the unresolved shear (1/s, east and north) at h (m ASL) in a column, its pattern carried by the large-scale wind
     (u, v) there; into o */
  function shearUn(c     , h        , u        , v        , o          )       {
    const X = gX(c.lat, c.lon), Y = gY(c.lat), qz = h / SH.Z, k = SH.sig * SH.k;
    let sx = 0, sy = 0;
    for (let set = 0; set < 2; set++) {
      const g = c.t / SH.life + 0.5 * set, n = Math.floor(g), f = g - n, w = DM.sin(PI * f), age = f * SH.life;
      const qx = (X - u * age) / SH.L, qy = (Y - v * age) / SH.L, s = Math.imul(n, 0x9e3779b1) + set * 0x101 + SH.salt;
      sx += w * vn3b(qx, qy, qz, s); sy += w * vn3b(qx + 41.7, qy - 23.3, qz + 7.9, s ^ 0x55aa);
    }
    o[0] = k * sx; o[1] = k * sy;
  }

  /* The near-ground air's departure from the free column, integrated up from the ground to z (K m): the day's mean over
     its 3 km, the sun's warmth through the mixed layer or the night's cold in its inversion, and the fohn's warmth in the
     lee. The pressure then follows the hydrostatic equation through the air the column reports: d ln p / dz = -g / (R T),
     and with T = Tf + T' that is the free column's less g / (R Tf^2) times this integral (Tf the free air's temperature;
     the departure is a few kelvin in some 250, so the next term is a few parts in ten thousand). The ground's own pressure
     is the free column's. */
  function warmth(c     , z        )         {
    let I = 0, q = z < 3000 ? z : 3000;
    I += c.dTm * (q - q * q / 6000);
    if (c.dTd > 0) { const top = Math.max(0, (GCP - c.gam) * c.zi * 0.9), dd = c.dTd < top ? c.dTd : top; q = z < c.zi ? z : c.zi; I += dd * (q - q * q / (2 * c.zi)); }
    else I += c.dTd * 150 * (1 - DM.exp(-z / 150));
    /* (the marine layer's: -k z^2 / 2 to its top, then through the inversion the smooth step's integral, 150 (x - x^3 +
       x^4 / 2) over its fraction x, 75 m when through) */
    if (c.mix > 0) {
      const k = c.mix * (GCP - c.gam1), zi = c.zi;
      if (z <= zi) I -= k * z * z / 2;
      else { const x = Math.min(1, (z - zi) / 150); I -= k * (zi * zi / 2 + zi * 150 * (x - x * x * x + x * x * x * x / 2)); }
    }
    const fo = c.local ? c.fohn : null;
    if (fo) { q = z < fo.D ? z : fo.D; I += fo.dT * (q - q * q / (2 * fo.D)); }
    return I;
  }
                                                                                                                            
  /* the air at h (m ASL) in a built column */
  function read(c     , h        , o      )      {
    const r = o || { T: 0, p: 0, rho: 0, u: 0, v: 0, w: 0, edr: 0, agl: 0, ri: 0 };
    const z = h - c.site.elev, zz = z > 0 ? z : 0, hh = c.site.elev + zz;
    bigWind(c, hh, BW);
    const u0 = BW[0], v0 = BW[1];
    let u = u0, v = v0, w = 0, dT = 0, e3loc = 0;
    if (c.local) { atLocal(c, hh, LO); u += LO[0]; v += LO[1]; w = LO[2]; dT = LO[3]; e3loc = LO[4]; }
    const Tf = tFree(c, hh), T = Tf + tGround(c, zz) + dT, p = pFree(c, hh) * DM.exp(G * warmth(c, zz) / (RD * Tf * Tf));
    /* the shear and stability over 200 m either side, for the clear air's turbulence */
    const dz = 200;
    bigWind(c, hh + dz, BA); bigWind(c, Math.max(c.site.elev, hh - dz), BB);
    const span = hh + dz - Math.max(c.site.elev, hh - dz);
    let sx = (BA[0] - BB[0]) / span, sy = (BA[1] - BB[1]) / span, N2 = G / T * (GCP - lapseAt(c, hh));
    /* (Rough air aloft) the local shear and stability: the shear the large-scale wind leaves out, the stand-in for it */
    if (c.local && RA.on !== false) {
      if (RP('shear')) { shearUn(c, hh, u0, v0, SU); sx += SU[0]; sy += SU[1]; }
      /* and a free mountain wave's own: its shear along the flow, and its lean on the stability (atLocal) */
      if (WQ[0]) { const wv = c.wave; sx += WQ[1] * wv.dx; sy += WQ[1] * wv.dy; N2 *= 1 + WQ[2]; }
    }
    const S2 = sx * sx + sy * sy;
    r.T = T; r.p = p; r.rho = p / (RD * T); r.u = u; r.v = v; r.w = w; r.agl = zz;
    r.ri = S2 > 0 ? N2 / S2 : Infinity;
    r.edr = DM.cbrt(eps(c, zz, S2, N2) + e3loc);
    return r;
  }
  /* the boundary layer's depth at a sun's height and local solar hour, under a sky letting `clear` of the sun's heat
     through (EST, as in build), and the convective velocity scale w* of that heat */
  function ziOf(c     , sunEl        , hrS        , clear        )         {
    if (c.site.water) return 700;
    if (sunEl > 0 && hrS > 6 && hrS < 20) return 300 + 1700 * clear * Math.max(0, DM.sin(Math.max(0, sunEl) * RAD)) * smooth(6, 14, hrS) + 40 * c.v10;
    return clamp(150 + 40 * c.v10, 150, 600);
  }
  function wStar(c     , sunEl        , zi        , clear        )         {
    const Hs = c.site.water ? 0 : 350 * clear * Math.max(0, DM.sin(Math.max(0, sunEl) * RAD));
    return Hs > 0 ? DM.cbrt(G / c.T0 * Hs / (c.rho0 * CP) * zi) : 0;
  }

  /* ---- moisture ------------------------------------------------------------------------------------------------------- */
  /* The air's water. Near the ground the vapour pressure of the day's mean air comes from what feeds it. Over the sea the
     sea's evaporation keeps the air near 80 % relative humidity (EST, after the oceans' surface humidity in Dai 2006,
     J. Climate 19: some 75 to 82 %), and air that has come from elsewhere keeps what it brought: the vapour of the air a
     day's sail upwind along the boundary layer's wind (18 hours of the 10 m speed, at most 800 km, EST: a marine layer
     takes about a day to come to its new sea), which is how warm moist air from a warm land or sea comes to lie over
     colder water. Over land the climate's own humidity (EST, after Dai 2006's annual means: a desert's 30 %, a rain
     forest's 85 %; the Vir's continental plain 76 %, Kyiv's), damper in winter and drier in summer by a tenth of the
     season's swing either way (EST, after Kyiv's 87 % in January and 68 % in July), and the sea's within some 50 km of a
     coast. A wet day (atlas-time's, where it knows the place) is near saturation under its rain. The vapour is held
     through the day (a fair day's dew point hardly moves while its temperature swings), so the dawn is near saturation
     and the afternoon dry.
     Above the boundary layer the relative humidity is the large-scale vertical motion's: air rising over the equatorial
     trough or a low is moist, air sinking under the subtropical and the mobile highs dry. The sky models no Hadley
     overturning, so its part is the zonal means' (EST, after Peixoto and Oort 1992 near 500 hPa: some 75 % over the
     trough, falling to 28 % in the subtropics' sinking air, 53 % in the storm tracks near 55 degrees), the trough's band
     following the sky's own thermal equator. The moving lows and highs add their own: the boundary layer's Ekman pumping,
     w = D r / (r^2 + f^2) lap(p) / rho, the friction balance's convergence into a low (its own drag r and Coriolis
     parameter f, D = 600 m, EST: Holton 2004's (K / 2f)^(1/2) of some 200 m for K = 10 m2/s, in the linear-drag form the
     column's friction balance uses), as + 0.4 tanh(w / 6 mm/s), kept between 8 and 92 % (EST; layer cloud from humidity
     and ascent is the idea of Slingo 1987's scheme). The ascent over a front's surface and through a warm sector is moist
     whatever the pumping (layered()). */
  const LV = 2.501e6, RV = 461.5, EPS = RD / RV;
  /* saturation vapour pressure over water (Pa) at T (K): Bolton 1980, es = 611.2 exp(17.67 Tc / (Tc + 243.5)), within
     0.3 % from -35 to 35 C; and the dew point of a vapour pressure, Bolton's formula turned round */
  const esat = (T        )         => 611.2 * DM.exp(17.67 * (T - 273.15) / (T - 29.65));
  /* (Cloud shape) and over ice (Pa) at T (K): Murphy and Koop 2005, eq. 7, good from 110 K up; and the mean humidity over
     ice from which cirrus begins to cover the sky (RHC_I, see cloudsOf) */
  const esatIce = (T        )         => DM.exp(9.550426 - 5723.265 / T + 3.53068 * DM.ln(T) - 0.00728332 * T);
  const RHC_I = 0.8;
  const tdOf = (e        )         => { const l = DM.ln(Math.max(1e-3, e) / 611.2); return 273.15 + 243.5 * l / (17.67 - l); };
  /* specific humidity (kg/kg) of a vapour pressure at a pressure, and back */
  const qOf = (e        , p        )         => EPS * e / (p - (1 - EPS) * e);
  const eOfQ = (q        , p        )         => q * p / (EPS + (1 - EPS) * q);
  /* the temperature (K) at which air at T with dew point Td saturates when lifted dry: Bolton 1980, eq. 15. The height
     it is reached at is (T - T_L) / (g / cp), some 125 m for each kelvin of dew-point depression (the dew point falls
     about 1.8 K/km as the air rises while the air falls 9.8) */
  const tLcl = (T        , Td        )         => 1 / (1 / (Td - 56) + DM.ln(T / Td) / 800) + 56;
  const RH_SEA = 0.8;
  const RH_CLIM                         = { ocean: 0.80, ice: 0.82, tundra: 0.82, boreal: 0.77, temperate: 0.76, steppe: 0.62, desert: 0.30, mediterranean: 0.66,
    subtropical: 0.75, savanna: 0.62, rainforest: 0.85, mountain: 0.68, vir: 0.76 };   /* EST, after Dai 2006 */
  /* The sea's own surface temperature (K): the column's surface formula with the sea's season (two months behind the sun)
     and six tenths of the surrounding land's departure (EST: an enclosed sea swings some 15 K over the year where its
     land's air swings 25, as the Baltic's and the Black Sea's against Kyiv's), never below sea water's freezing point. */
  const SE_SEA = { key: NaN, ds: 0, dl: 0, doy: 0, winN: 0 }, T0W = [0, 0];
  function seaT(lat        , cs        , se               )         {
    SE_SEA.ds = se.ds; SE_SEA.dl = se.ds; SE_SEA.doy = se.doy; SE_SEA.winN = se.winN;
    t0P(lat, 0.6 * cs, SE_SEA, T0W);
    return Math.max(271.35, T0W[0]);
  }
  /* A land's relative humidity by its climate, the season (sL its own, -1 to 1), its distance from the coast (km), and in
     the tropics the rain belt. Outside them damper in winter and drier in summer (the cold season's air near saturation
     at the same vapour). Between the tropics the seasons are wet and dry, not cold and warm, and the rain belt that makes
     them follows the thermal equator (itc, its latitude here): the Sahel's air is some 25 % humid in January and 75 % in
     August, Lusaka's 80 % in January and 35 % in September. Taken by the mid-latitudes' rule everywhere, the tropics'
     seasons came out the wrong way round (the Sahel's dry season humid and showery, its monsoon dry: the fixer's measure,
     round two). So within 18 degrees of the equator the season's swing is the rain belt's, a place wettest with the
     thermal equator over it and driest with it 20 degrees and more away (a bell 10 degrees wide), by half a swing of 0.25
     in a savanna or a steppe, 0.06 in a rain forest (always wet), 0.05 in a desert and 0.12 otherwise (EST, after the
     stations' monthly means), running into the mid-latitudes' rule by 30 degrees. */
  const TROP_SWING                         = { savanna: 0.25, steppe: 0.25, rainforest: 0.06, desert: 0.05 };
  function rhLand(clim        , sL        , coastKm        , lat         , itc         )         {
    let rh = (RH_CLIM[clim] ?? 0.72) - 0.1 * sL;
    if (lat !== undefined && itc !== undefined) {
      const wt = 1 - smooth(18, 30, lat < 0 ? -lat : lat);
      if (wt > 0) rh += wt * ((TROP_SWING[clim] ?? 0.12) * (2 * bell(lat - itc, 10) - 1) + 0.1 * sL);
    }
    return rh + (RH_SEA - rh) * DM.exp(-Math.max(0, coastKm) / 50);
  }
  /* the vapour pressure (Pa) the air brings from upstream: at the place a day's sail back along the boundary layer's wind,
     its own sea-level-equivalent temperature and its sea's or land's humidity; UP_T is that air's temperature there (K),
     NaN where the air is still */
  let UP_T = NaN;
  function eUpstream(c     , se               )         {
    const u = c.ufr, v = c.vfr, V = hyp(u, v), P = PL;
    UP_T = NaN;
    if (V < 0.5 || !P) return 0;
    const L = Math.min(800, c.v10 * 18 * 3.6), la = clamp(c.lat - v / V * L / 111.2, -89, 89), lo = wrap180(c.lon - u / V * L / (111.32 * Math.max(0.1, DM.cos(c.lat * RAD))));
    const cs = pBil(P.share, la, lo), T = t0At(la, cs, se);
    UP_T = T;
    if (pBil(P.coast, la, lo) < 0) return RH_SEA * esat(T);
    const col = ((Math.floor((lo + 180) / P.res) % P.W) + P.W) % P.W, row = clamp(Math.floor((90 - la) / P.res), 0, P.H - 1);
    const sL = (se.ds + (se.dl - se.ds) * cs) * (la >= 0 ? 1 : -1);
    return rhLand(P.keys[P.clim[row * P.W + col]] || 'temperate', sL, 1e3, la, itcz(lo, c.t)) * esat(T);
  }
  /* The column's water: the day's mean air at the ground (c.Tm, K), the water's surface (c.Tw, K) over open water, the
     surface vapour pressure, dew point and specific humidity (c.e0 Pa, c.Td0 K, c.q0), the large-scale vertical motion
     (c.wE, m/s) and the free air's relative humidity (c.rhF).
     Over open water the air brings its warmth as well as its water: c.Ta is the air's own temperature, the place's mean
     air with half the warmth it had a day's sail upstream over it kept (EST: a marine layer comes to its new sea over
     about a day; air colder than the place's is warmed by the sea in hours, its convection mixing it, so only warmth is
     carried). So warm moist air carried over colder water lies on it a few kelvin warmer than the sea, with its own dew
     point over the sea's temperature: the sea fog of a poleward wind over a cold sea, which a place's own air, always a
     shade under its sea's temperature, could never make (no open-ocean sea fog anywhere in any month, the fixer's
     measure, round two). The sky's temperatures are not touched: c.Ta is the cloud's and the fog's alone. */
  function moisture(c     , se               )       {
    const s = c.site;
    c.Tm = tFree(c, s.elev) + c.dTm; c.Ta = c.Tm;
    c.pS = pFree(c, s.elev);
    let es = esat(c.Tm);
    let e        ;
    c.ice = s.water && iceShare(c.lat, c.sC) > 0.5;
    if (s.water && !c.ice) {
      /* (the open ocean's surface stands some 0.8 K above its air, the sea warming the air it carries: EST, after the
         sensible heat flux of some 10 W/m2 in the da Silva et al. 1994 atlas; none where land surrounds the water) */
      c.Tw = seaT(c.lat, c.cs, se) + 0.8 * (1 - c.cs);
      const eu = eUpstream(c, se);
      if (UP_T === UP_T) { c.Ta = c.Tm + 0.5 * Math.max(0, UP_T - c.T0); es = esat(c.Ta); }
      e = Math.max(RH_SEA * esat(c.Tm), eu);
    } else {
      c.Tw = NaN;
      e = rhLand(s.water ? 'ice' : s.clim, (se.ds + (se.dl - se.ds) * c.cs) * (c.lat >= 0 ? 1 : -1), s.coast, c.lat, itcz(c.lon, c.t)) * es;
    }
    if (c.day) { const wet = (c.day.wetS ?? c.day.wet) * c.day.fade; if (wet > 0) e += Math.max(0, 0.95 * es - e) * wet; }
    e = Math.min(e, es);
    c.e0 = e; c.Td0 = tdOf(e); c.q0 = qOf(e, c.pS);
    c.wE = 600 * c.r / (c.r * c.r + c.f * c.f) * c.lap / c.rho0;
    const a = c.lat < 0 ? -c.lat : c.lat, rhZ = 0.28 + 0.47 * bell(c.lat - itcz(c.lon, c.t), 6) + 0.25 * bell(a - 55, 14);
    c.rhF = clamp(rhZ + 0.4 * DM.tanh(c.wE / 0.006), 0.08, 0.92);
    /* The marine boundary layer. Over open water stirred by the sea's own heat (the sea warmer than its air) the layer
       is mixed through to its top, its air cooling upwards at the dry adiabat, and capped by an inversion some 150 m deep
       where the free air begins (EST, the trade-wind and marine inversions' depth): mix is that layer's share, from none
       where the air is a kelvin warmer than the sea (a stable layer, cooled from below) to all where the sea is half a
       kelvin warmer (EST). tGround and warmth carry it. */
    c.mix = s.water && !c.ice ? smooth(-1, 0.5, c.Tw - c.Tm) : 0;
  }

  /* ---- the lows' fronts ------------------------------------------------------------------------------------------------- */
  /* Each low carries the Norwegian model's fronts (Bjerknes and Solberg 1922), drawn on it by its size and depth: the warm
     front runs out from its centre to the east-south-east (bearing 110 degrees in the north; the south's mirrored) and the
     cold front to the south-south-west (200), the warm sector between them. Ahead of the warm front the warm air slides up
     over the cold along a surface rising 1 in 150 (Wallace and Hobbs 2006: 1 in 100 to 1 in 200), so the cloud over a
     place some x km ahead stands on that surface, x / 150 km up: nimbostratus with its rain within some 300 km, then
     altostratus, then cirrostratus and the cirrus of the shield's leading edge a thousand km ahead, its top a kilometre
     and a half under the tropopause. Along the cold front, a band some 100 km wide of deep convective cloud. The shield
     spans the front from just behind the centre (the comma's head) to some 2.5 sizes out; a low's fronts grow with its
     depth (from 3 to 12 hPa). All EST, after the conceptual model; the lows themselves carry no thermal structure, so
     the fronts are the cloud's, not the temperature's. {cov (the shield's cover), z (the frontal surface's height above
     the place, m), cold (the cold front's band), warm (the warm sector)} */
                                                                        
  const SLOPE_W = 150;
  function fronts(c     )       {
    const F = c.fr; F.cov = 0; F.z = 0; F.cold = 0; F.warm = 0;
    for (const s of systems(c.t)) {
      if (s.kind !== 0 || s.dp < 300) continue;
      const dLat = c.lat - s.lat; if ((dLat < 0 ? -dLat : dLat) * 111200 > 3.3 * s.sig) continue;
      const X = wrap180(c.lon - s.lon) * 111320 * DM.cos(((c.lat + s.lat) / 2) * RAD) / s.sig, Y = (s.lat >= 0 ? 1 : -1) * dLat * 111200 / s.sig, r2 = X * X + Y * Y;
      if (r2 > 10.9) continue;
      const str = smooth(300, 1200, s.dp);
      /* along the warm front and ahead of it (on its cold side); along the cold front and east of it (its warm side) */
      const sw = 0.94 * X - 0.342 * Y, xw = 0.342 * X + 0.94 * Y, sc = -0.342 * X - 0.94 * Y, xc = 0.94 * X - 0.342 * Y;
      if (xw > -0.08) {
        const cv = str * smooth(-0.9, -0.2, sw) * (1 - smooth(1.8, 2.5, sw)) * smooth(-0.08, 0, xw);
        if (cv > F.cov) { F.cov = cv; F.z = Math.max(0, xw) * s.sig / SLOPE_W; }
      }
      if (sc > 0 && sc < 2.2) { const k = 1 - (xc < 0 ? -xc : xc) * s.sig / 120000; if (k > 0) { const cv = str * k * smooth(0, 0.25, sc) * (1 - smooth(1.6, 2.2, sc)); if (cv > F.cold) F.cold = cv; } }
      if (xw < 0 && xc > 0) { const cv = str * (1 - smooth(1.4, 2.2, Math.sqrt(r2))); if (cv > F.warm) F.warm = cv; }
    }
  }

  /* ---- layer cloud -------------------------------------------------------------------------------------------------------- */
  /* Each kind (the WMO's genera): its liquid (or ice) water content (kg/m3) and its drops' effective radius (m), whence its
     extinction beta = 3 LWC / (2 rho r_e) (geometric optics, an extinction efficiency of 2), so a line of sight through it
     keeps e^(-integral beta ds) of its light; how much of the sun's heat a whole deck stops (opq); and the scale (m) and
     life (s) of its pattern of breaks. All EST, after the observed ranges (Miles et al. 2000 for the stratiform clouds'
     water and drops, 0.1 to 0.5 g/m3 and 8 to 12 microns; Gultepe et al. 2007 for fog's; Heymsfield's cirrus, 0.01 to
     0.05 g/m3 of ice and some 30 microns): a stratocumulus 300 m thick has an optical depth near 15 and a man inside it
     sees some 90 m; a light fog's 0.05 g/m3 gives a visibility of 400 m, atlas-time's foggy day's. */
                                                                                                                                                                                                                            
                                                                                                       
  /* (altocumulus and altostratus: altocumulus are thin, some 0.2 to 1 km deep with an optical depth of 1 to 10, often
     seen through, and altostratus 1 to 3 km deep at 5 to 30, a translucent veil at its thinnest (EST, after the WMO's
     cloud atlas and the observed optical depths, e.g. Heymsfield et al. 2003): 0.05 and 0.08 g/m3 of water, where round
     two's first cut gave both a stratocumulus's and every altocumulus patch hid an aircraft) */
  /* (round three) and each deck's relief (cloudShape): its top's rise and fall about its mean and its base's (m), the
     size of its cells (m), and whether it is fibrous (EST, after the WMO's cloud atlas: stratocumulus in rolls and cells of
     1 to 2 km whose tops stand some 100 to 200 m above and below their mean over a flatter base; altocumulus in cells
     of a few hundred metres; stratus, nimbostratus and altostratus all but flat; cirrus in streaks) */
  /* (Cloud shape) and how a deck ends where it breaks (edg, edk): over what share of its pattern's range it thins, and
     what share of its depth it keeps at the break's very edge. The heaped kinds, stratocumulus and altocumulus, end in
     lumps over a short way, keeping a third of their depth to the edge (round three's EDGE and EDGEK); the sheets,
     altostratus and nimbostratus, thin away over a long way to nothing, as a sheet does at the edge of its shield (EST,
     after the WMO's cloud atlas: an altostratus's edge is diffuse, its thin parts showing the sun as through ground
     glass). As 3 km slabs cut off within a few hundred metres of a break, a broken altostratus stood in the sky as boxes
     with walls 2.4 km high (the 23 September frames) */
  /* (Cloud shape) and how much of it is cells (cel): over its relief's cells (cS) the deck thins from their middles
     toward their rims, by cel of its depth there. An altocumulus is a field of separate rounded cloudlets with sky
     between (cel 1); a stratocumulus a sheet of cells, thick and dark at their middles and thin at their rims (the
     tessellations and rounded masses of the WMO's atlas, 0.45); altostratus nearly even (0.15); stratus, fog and
     nimbostratus even. As a slab of one depth an altocumulus seen slant through its 500 m was a smooth oval, its edge
     smeared by the slant path (the 4 September frames) */
  const KINDS                                                                                                                                                                                                                             = {
    fog: { name: 'fog', lwc: 5e-5, re: 8e-6, ice: false, opq: 0.9, scale: 3000, life: 3600, salt: 11, rel: 8, relB: 0, cS: 400, fib: 0, edg: 0.12, edk: 0.2, cel: 0 },
    st: { name: 'stratus', lwc: 2.5e-4, re: 8e-6, ice: false, opq: 1, scale: 2500, life: 2400, salt: 12, rel: 25, relB: 10, cS: 800, fib: 0, edg: 0.12, edk: 0.2, cel: 0 },
    sc: { name: 'stratocumulus', lwc: 3e-4, re: 10e-6, ice: false, opq: 1, scale: 1800, life: 1800, salt: 13, rel: 150, relB: 40, cS: 1500, fib: 0, edg: 0.06, edk: 0.35, cel: 0.45 },
    ns: { name: 'nimbostratus', lwc: 3e-4, re: 10e-6, ice: false, opq: 1, scale: 9000, life: 5400, salt: 14, rel: 60, relB: 30, cS: 4000, fib: 0, edg: 0.22, edk: 0, cel: 0 },
    as: { name: 'altostratus', lwc: 8e-5, re: 12e-6, ice: false, opq: 0.85, scale: 7000, life: 5400, salt: 15, rel: 80, relB: 40, cS: 3000, fib: 0, edg: 0.22, edk: 0, cel: 0.15 },
    ac: { name: 'altocumulus', lwc: 5e-5, re: 10e-6, ice: false, opq: 0.7, scale: 2500, life: 2400, salt: 16, rel: 120, relB: 50, cS: 500, fib: 0, edg: 0.06, edk: 0.35, cel: 1 },
    cs: { name: 'cirrostratus', lwc: 2e-5, re: 30e-6, ice: true, opq: 0.3, scale: 15000, life: 7200, salt: 17, rel: 100, relB: 100, cS: 4000, fib: 1, edg: 0.2, edk: 0, cel: 0 },
    ci: { name: 'cirrus', lwc: 1.5e-5, re: 30e-6, ice: true, opq: 0.2, scale: 6000, life: 5400, salt: 18, rel: 300, relB: 300, cS: 3000, fib: 1, edg: 0.2, edk: 0, cel: 0 },
    cb: { name: 'cumulonimbus', lwc: 6e-4, re: 12e-6, ice: false, opq: 1, scale: 4000, life: 2400, salt: 19, rel: 400, relB: 50, cS: 3000, fib: 0, edg: 0.06, edk: 0.35, cel: 0 },
    tcu: { name: 'towering cumulus', lwc: 5e-4, re: 10e-6, ice: false, opq: 1, scale: 3500, life: 2100, salt: 20, rel: 300, relB: 0, cS: 1200, fib: 0, edg: 0.06, edk: 0.35, cel: 0 },
    cu: { name: 'cumulus', lwc: 3e-4, re: 10e-6, ice: false, opq: 1, scale: 1200, life: 1200, salt: 21, rel: 150, relB: 0, cS: 1200, fib: 0, edg: 0.06, edk: 0.35, cel: 0 }
  };
  /* a deck's relief between two kinds, by the share w of the second (a deck running from one kind into the next keeps its
     shape smooth, as its extinction), and (Cloud shape) its edge and its cells with it */
  const relMix = (l       , a        , b        , w        )       => {
    const A = KINDS[a], B = KINDS[b];
    l.rel = A.rel + (B.rel - A.rel) * w; l.relB = A.relB + (B.relB - A.relB) * w;
    l.edg = A.edg + (B.edg - A.edg) * w; l.edk = A.edk + (B.edk - A.edk) * w; l.cel = A.cel + (B.cel - A.cel) * w;
  };
  /* The relief's cells belong, as the breaks do, to what makes the deck: their size and grain by its source, not its
     name (EST: the kinds' it mostly makes). A size that ran with the deck's name would rescale a noise laid over the
     planet's whole frame (some 140 of its tiles from the frame's origin to a Vir place) each minute the name's share
     moved, and the deck's lumps would slide; only the relief's height runs from kind to kind. */
  const RLF                                              = {
    front: { cS: 4000, fib: 0 }, day: { cS: 4000, fib: 0 }, 'cold front': { cS: 3000, fib: 0 }, ascent: { cS: 600, fib: 0 }, stability: { cS: 1500, fib: 0 },
    fog: { cS: 400, fib: 0 }, jet: { cS: 3000, fib: 1 }, anvil: { cS: 3000, fib: 1 }, convection: { cS: 1200, fib: 0 }
  };
  const rlfOf = (l       )                              => RLF[l.src] || KINDS[l.kind];
  /* A deck's pattern of breaks belongs to what makes the deck, not to the name it goes by: a front's shield is one deck
     from its nimbostratus to its cirrostratus, a stable layer one from stratus to stratocumulus. Keyed by the kind, each
     renaming drew a new pattern, so a whole sky changed in a second where a deck passed a threshold (an altocumulus
     turning altostratus at 0.45 of cover changed the cloud or clear of 59.5 % of a 24 km square, the fixer's measure). So
     each source keeps its own scale, life and salt (EST, the kinds' it mostly makes), and a deck renamed keeps its
     breaks. */
  const PAT                                                                = {
    front: { scale: 9000, life: 5400, salt: 14 }, day: { scale: 9000, life: 5400, salt: 22 }, 'cold front': { scale: 4000, life: 2400, salt: 19 },
    ascent: { scale: 3500, life: 3600, salt: 16 }, stability: { scale: 1800, life: 1800, salt: 13 }, fog: { scale: 3000, life: 3600, salt: 11 },
    jet: { scale: 8000, life: 5400, salt: 18 }, anvil: { scale: 6000, life: 3600, salt: 23 }, convection: { scale: 1200, life: 1200, salt: 21 }
  };
  const patOf = (l       )                                                => PAT[l.src] || KINDS[l.kind];
  const betaOf = (lwc        , re        , ice         )         => 1.5 * lwc / ((ice ? 917 : 1000) * re);
  /* the water a kind needs for an extinction beta (a deck running from one kind into the next keeps its beta smooth) */
  const lwcFor = (kind        , beta        )         => { const K = KINDS[kind]; return beta * (K.ice ? 917 : 1000) * K.re / 1.5; };
  function mkLayer(kind        , src        , base        , top        , cover        , rain        , lwc         , opq         )        {
    const K = KINDS[kind], w = lwc ?? K.lwc, beta = betaOf(w, K.re, K.ice);
    return { kind, src, base, top, cover: clamp(cover, 0, 1), lwc: w, re: K.re, ice: K.ice, rain, beta, tau: beta * Math.max(0, top - base), u: 0, v: 0, opq: opq ?? K.opq,
      rel: K.rel, relB: K.relB, edg: K.edg, edk: K.edk, cel: K.cel };
  }
  /* The layer cloud at a column, worked out in build() because the sun's heat at the ground (c.clear), and so the
     boundary layer and the day's swing, depend on it; the cumulus are then the boundary layer's own (cloudsOf). */
  function layered(c     , se               )       {
    moisture(c, se);
    const s = c.site, e = s.elev, L          = (c.lay = []);
    const day = c.day, k = day ? day.fade : 0, wet = day ? day.wet * k : 0, dry = k - wet;
    /* the shield over a warm front, standing on the frontal surface; its nimbostratus rains (2 mm/h at full cover, EST,
       after Houze 1993's 1 to 4 for frontal nimbostratus), and the rain's evaporation saturates the cold air under it, so
       its base comes down to half the frontal surface's height, at least 350 m (EST). Where atlas-time knows the day and
       the day is dry, the front's rain does not reach this place: its deck stands at 2.5 km at least, as altostratus
       (its rain evaporating in the dry air beneath, virga).
       Where the surface stands higher the deck is altostratus, some 3 km deep at most (EST, the observed 1 to 3 km), and
       over 6 km cirrostratus up to the shield's top. Each runs into the next over a kilometre or two of the frontal
       surface's height (EST), its base, its depth, its water and its rain together: taken as steps, a place 373 km ahead
       of a warm front went from altostratus at 2.5 km with no rain to nimbostratus at 1.25 km raining 2 mm/h in one minute
       (the fixer's measure, round two). */
    fronts(c);
    const F = c.fr, topS = Math.max(e + 4500, c.H - 1500), zt = topS - e;
    const cov = F.cov * (1 - 0.6 * smooth(zt - 3000, zt - 1500, F.z)) * (1 - smooth(zt - 1500, zt - 700, F.z));
    /* (the air rising over a front's surface and through the warm sector is moist whatever the boundary layer's pumping
       says: the warm conveyor belt, drawn towards 92 % by the front's strength, EST) */
    { const fx = Math.max(cov, F.warm, F.cold); if (fx > 0) c.rhF += (Math.max(c.rhF, 0.92) - c.rhF) * fx; }
    if (cov > 0.02) {
      const low = 1 - smooth(1500, 2500, F.z), wns = low * (1 - dry), wcs = smooth(5000, 7000, F.z);
      let nsB = Math.max(350, 0.5 * F.z); nsB += (Math.max(nsB, 2500) - nsB) * dry;
      const base = e + F.z + (nsB - F.z) * low;
      const top = Math.max(base + 300, Math.min(topS, base + 3000) + (topS - Math.min(topS, base + 3000)) * Math.max(wns, wcs));
      const bNs = betaOf(KINDS.ns.lwc, KINDS.ns.re, false), bAs = betaOf(KINDS.as.lwc, KINDS.as.re, false), bCs = betaOf(KINDS.cs.lwc, KINDS.cs.re, true);
      const beta = (bAs + (bNs - bAs) * wns) * (1 - wcs) + bCs * wcs, kind = wcs > 0.5 ? 'cs' : wns > 0.5 ? 'ns' : 'as';
      const opq = (KINDS.as.opq + (KINDS.ns.opq - KINDS.as.opq) * wns) * (1 - wcs) + KINDS.cs.opq * wcs;
      const frl = mkLayer(kind, 'front', base, top, cov, 2 * cov * wns, lwcFor(kind, beta), opq);
      relMix(frl, 'as', 'ns', wns);
      if (wcs > 0) { const C = KINDS.cs; frl.rel += (C.rel - frl.rel) * wcs; frl.relB += (C.relB - frl.relB) * wcs; frl.edg += (C.edg - frl.edg) * wcs; frl.edk += (C.edk - frl.edk) * wcs; frl.cel += (C.cel - frl.cel) * wcs; }
      L.push(frl);
    }
    /* the cold front's line, 8 mm/h at full cover: in a warm season cumulonimbus to near the tropopause, in a cold one a
       shallow band some 3.5 km deep (EST, after the winter's narrow cold-frontal rainbands) */
    if (F.cold > 0.02) { const deepTop = Math.max(e + 5000, c.H - 800); L.push(mkLayer('cb', 'cold front', e + 700, e + 3500 + (deepTop - e - 3500) * smooth(278, 293, c.Tm), F.cold, 8 * F.cold * (1 - dry))); }
    /* a known wet day: its rain from a deck over it (nimbostratus based some 600 m up, 400 in snow, EST), the day's own
       amount spread over its 24 hours (a deck that rains all day at the rate of ten hours put 2.4 times the day's rain
       down). Its own deck beside any front's, so a front coming over a wet day neither moves its top nor renames it. The
       place's own day holds to within 5 km of its region's border (dayAt), and there the share sets the deck by a smooth
       step about a half (from 0.3 to 0.7, EST): a dry battle is under no neighbour's rain */
    if (day && wet > 0.02) {
      /* (its base by the snowy share of the wet: a rain day running into a snow day at midnight lowers it over the hours the
         two are read together, not in a minute) */
      const sn = clamp((day.snow || 0) / Math.max(1e-6, day.wet), 0, 1), rate = day.precip / Math.max(0.05, day.wet) / 24, b = e + 600 - 200 * sn, sw = smooth(0.3, 0.7, wet);
      if (sw > 0.02) L.push(mkLayer('ns', 'day', b, Math.max(e + 5000, c.H - 3500), 0.97 * sw, rate * sw));
    }
    /* Mid cloud where the large-scale ascent has moistened the free air (from 72 to 90 % of saturation, EST), under any
       front's deck: altocumulus some 500 m deep about 4.2 km up, thickening into an altostratus some 2.5 km deep as the
       ascent's cover grows (EST, the observed 0.2 to 1 km and 1 to 3 km), its water and its shade running from the one
       kind's to the other's, so a deck that is mostly seen through is drawn and read so */
    let shield = 0; for (const l of L) if (l.kind === 'ns' || l.kind === 'as') shield = Math.max(shield, l.cover);
    const cm = 0.7 * smooth(0.72, 0.9, c.rhF) * (1 - shield);
    if (cm > 0.02) {
      const ka = smooth(0.35, 0.55, cm), dep = 500 + 2000 * smooth(0.3, 0.6, cm), mid = e + 4200, kind = cm > 0.45 ? 'as' : 'ac';
      const beta = betaOf(KINDS.ac.lwc, KINDS.ac.re, false) + (betaOf(KINDS.as.lwc, KINDS.as.re, false) - betaOf(KINDS.ac.lwc, KINDS.ac.re, false)) * ka;
      const al = mkLayer(kind, 'ascent', mid - dep / 2, mid + dep / 2, cm, 0, lwcFor(kind, beta), KINDS.ac.opq + (KINDS.as.opq - KINDS.ac.opq) * ka);
      relMix(al, 'ac', 'as', ka);
      L.push(al);
    }
    /* Stratocumulus and stratus: the low air's stability holds the boundary layer's moisture under its top. Klein and
       Hartmann 1993 found the low cloud over the oceans rising with the lower troposphere's stability, LTS = theta(700
       hPa) - theta(surface), as cover = 0.057 LTS - 0.557; here from the column's own daily-mean temperatures, and only
       where the boundary layer's air saturates within it (its condensation level under some 500 to 1200 m, EST). Over
       land the sun breaks a deck into cumulus as it climbs (EST). The deck's base is the condensation level of the hour's
       own air at the ground (the day's mean swung by the sun as the decks above let it, at the day's dew point): a deck
       is a stratus low at dawn, lifts through the morning and breaks as the afternoon's condensation level passes 1.2
       km; read at the day's mean air instead, two thirds of the Vir's afternoon decks stood more than 300 m under the
       hour's condensation level (the fixer's measure, round two). Its depth 250 to 600 m by its cover (EST). */
    const z7 = heightOfP(c, 70000), T7 = tFree(c, z7) + c.dTm * Math.max(0, 1 - (z7 - e) / 3000);
    c.lts = T7 * DM.exp(0.2857 * DM.ln(1e5 / 7e4)) - c.Tm * DM.exp(0.2857 * DM.ln(1e5 / c.pS));
    let clp = 1; for (const l of L) clp *= 1 - 0.8 * l.opq * l.cover;
    const ampP = day ? (day.tMax - day.tMin) / 2 * k + (s.water ? 0.3 : 5 * clp) * (1 - k) : (s.water ? 0.3 : 5 * clp);
    const Th = c.Tm + ampP * DM.cos(2 * PI * (c.hr - 15) / 24), lclM = Th > c.Td0 ? Math.max(0, (Th - tLcl(Th, c.Td0)) / GCP) : 0;
    let csc = clamp(0.057 * c.lts - 0.557, 0, 1) * (1 - smooth(500, 1200, lclM));
    if (!s.water || c.ice) csc *= 1 - 0.7 * smooth(0.3, 0.7, DM.sin(Math.max(0, c.sunEl) * RAD));
    if (csc > 0.02) {
      const b = e + Math.max(100, lclM), ks = smooth(200, 400, lclM);
      const sl = mkLayer(lclM < 300 ? 'st' : 'sc', 'stability', b, b + 250 + 350 * csc, csc, 0, lwcFor(lclM < 300 ? 'st' : 'sc', betaOf(KINDS.st.lwc, KINDS.st.re, false) + (betaOf(KINDS.sc.lwc, KINDS.sc.re, false) - betaOf(KINDS.st.lwc, KINDS.st.re, false)) * ks));
      relMix(sl, 'st', 'sc', ks);
      L.push(sl);
    }
    /* the share of the sun's heat that reaches the ground under these (each deck stopping 0.8 of it times its opacity
       and cover; the cumulus's own shade is left out: it is the convection's consequence, EST), and the day's swing */
    let cl0 = 1; for (const l of L) cl0 *= 1 - 0.8 * l.opq * l.cover;
    c.clear0 = cl0;
    c.amp = day ? (day.tMax - day.tMin) / 2 * k + (s.water ? 0.3 : 5 * cl0) * (1 - k) : (s.water ? 0.3 : 5 * cl0);
    /* (the night's side of it: where the sky's own swing holds, a calm night cools the ground's air further, up to 1.6
       times, its inversion undisturbed by the wind's mixing (EST, after the nocturnal inversions' growth as the wind falls,
       Stull 1988, ch. 12); where atlas-time knows the day its minimum is the day's) */
    c.ampN = c.amp + (s.water ? 0 : 5 * cl0 * 0.6 * (1 - smooth(1.5, 4, c.v10)) * (1 - k));
    /* Fog. Over open water, sea fog where the air's dew point stands above the water's temperature (the air is cooled
       from below to saturation: some 0.3 K of excess to start, EST), a hundred or a few hundred metres deep by the excess,
       lifted into stratus as the wind stirs it (from 6 to 12 m/s, EST; Koracin et al. 2014). Over land, radiation fog: on
       a calm (under some 3 m/s at 10 m, EST) clear night the ground's air cools in its inversion; where it falls past the
       fog point the inversion's own shape says how deep the fog is, z = 150 ln((Tm - T) / (Tm - Tf)) with the night's cold
       falling off as e^(-z/150 m) (tGround's). The fog point is the dew point less what the night's dew takes first, 2.5 K
       on a calm night and 4 as the wind stirs (EST, after Saunders's fog-point rule and the dew's lowering of the dew
       point on a clear night, Garratt and Segal 1988): at a kelvin, every calm clear night whose mean air was over 65 %
       humid fogged, on a third of the mornings off the Vir (the fixer's measure, round two). The fog's cover grows with
       its depth (from 5 to 60 m, EST: a shallow fog lies in patches); after the night's coldest hour it holds at the
       night's depth until the sun has climbed to burn it off, thinning from the ground up as the sun rises and gone when
       it stands 12 degrees up and 12 more for each 100 m of fog (EST, after Roach 1995's hour and one more per 100 m, the
       sun climbing some 10 degrees an hour), and by mid-afternoon whatever the sun did. So it comes and goes through
       the hours, never in a minute. Where atlas-time knows the day, its fog is the day's: from the small hours to 11:00,
       as the battle's own day has it (atlas-place.ts), at least 120 m deep (EST), coming over the first hour after
       midnight and going over the hour about 11:00, by the same smooth step of the day's foggy share as its wet deck. */
    let fog = 0, fz = 0, fb = e, fl = KINDS.fog.lwc;
    if (s.water && !c.ice) {
      const x = c.Td0 - c.Tw;
      if (x > 0.3) { fog = smooth(0.3, 1.5, x); fz = clamp(100 + 120 * x, 80, 600); fb = e + 250 * smooth(6, 12, c.v10); fl = lwcFor('fog', betaOf(KINDS.fog.lwc, KINDS.fog.re, false) + (betaOf(KINDS.st.lwc, KINDS.st.re, false) - betaOf(KINDS.fog.lwc, KINDS.fog.re, false)) * smooth(10, 50, fb - e)); }
    } else {
      const cs = DM.cos(2 * PI * (c.hr - 15) / 24), Tf = c.Td0 - (2.5 + 1.5 * smooth(0.5, 2.5, c.v10)), gap = Math.max(0.2, c.Tm - Tf), Tnow = c.Tm + (cs < 0 ? c.ampN : c.amp) * cs;
      if (c.Tm - c.ampN < Tf) {
        let depth = Tnow < Tf ? 150 * DM.ln((c.Tm - Tnow) / gap) : 0;
        if (c.hr > 3 && c.hr < 15) {
          const dd = 150 * DM.ln(c.ampN / gap), elB = 12 + 12 * dd / 100;
          depth = Math.max(depth, dd * (1 - smooth(-1, elB, c.sunEl)) * (1 - smooth(12, 15, c.hr)));
        }
        if (depth > 0) { fog = (1 - smooth(2, 3.5, c.v10)) * smooth(0.4, 0.7, cl0) * smooth(5, 60, depth); fz = clamp(depth, 20, 400); }
      }
    }
    if (day && k > 0) {
      const fk = smooth(0.3, 0.7, day.fog) * smooth(0, 1, c.hr) * (1 - smooth(10.5, 11.5, c.hr));
      fog = k * fk + (1 - k) * fog;
      if (fk > 0) { fz = Math.max(fz, 120); fb = e; fl = KINDS.fog.lwc; }
    }
    if (fog > 0.02) { const gl = mkLayer(fb - e < 30 ? 'fog' : 'st', 'fog', fb, fb + fz, fog, 0, lwcFor(fb - e < 30 ? 'fog' : 'st', betaOf(fl, KINDS.fog.re, false))); relMix(gl, 'fog', 'st', smooth(10, 50, fb - e)); L.push(gl); }
    c.clear = cl0 * (1 - 0.8 * KINDS.fog.opq * fog);
  }

  /* ---- convection: the parcel against the sounding -------------------------------------------------------------------- */
  /* the environment's water vapour (Pa) at h (m ASL), where its temperature is T and its pressure p: the boundary layer's
     vapour mixed through it (its specific humidity held), the free air's relative humidity above, joined over 300 m, and
     above the tropopause the stratosphere's dry air, the humidity falling away with a scale of 700 m to some 2 % (EST: a
     few parts per million of water over the cold point, a relative humidity of a few per cent) */
  function eEnv(c     , h        , T        , p        )         {
    const z = h - c.site.elev, eb = eOfQ(c.q0, p), w = smooth(c.zi, c.zi + 300, z);
    const ef = (h > c.H ? Math.max(0.02 / Math.max(0.02, c.rhF), DM.exp(-(h - c.H) / 700)) : 1) * c.rhF * esat(T);
    return Math.min(esat(T), eb + (ef - eb) * w);
  }
  const DZ = 200, EPS_C = 0.25;
  /* An entraining parcel lifted from z0 (m ASL) at T0 with specific humidity q0 and vertical speed w0: dry to its lifting
     condensation level (Bolton 1980), then saturated, its moist static energy h = cp T + g z + Lv q and its total water
     mixed with the air it draws in at eps = 0.25 / R per metre (R the thermal's radius, half the mixed layer's depth,
     widening by 0.15 m a metre as the tower rises: EST, near Squires and Turner 1962's 0.2 / R; it gives the shallow
     cumulus' 0.5 to 1 per km of de Rooy et al. 2013 at their base, and was chosen among 0.15 to 0.35 so that the trades'
     cumulus top out near 2 km under their dry air and the equatorial trough's grow to cumulonimbus: at 0.5 nothing over
     the open ocean grew past 1.2 km); its speed from its buoyancy, a third of which goes to pushing the air
     round it aside (EST, after Simpson and Wiggert 1969's virtual mass): d(w^2)/dz = 2 (B / 1.5 - eps w^2), with
     B = g (Tv_parcel - Tv_air) / Tv_air less its water's weight. The cloud's top is where w^2 runs out, or where the
     parcel has drawn in so much dry air that its water is gone; the water it holds at each height is the cloud's liquid
     water there (kg/m3, every DZ above the base, in lw). So a deep moist column grows a tower to the tropopause, a dry
     free air (under a high) or a stable one (a winter's) stops the cloud low: the cap is the sounding's own.
     The top lies between two of the DZ steps, where w^2 or the water ran out, found by straight interpolation between
     them: taken at the last whole step, a field's tops moved in 200 m jumps from one minute's column to the next (491 cell
     tops jumped over 100 m within a second in an hour of a July day, the fixer's measure, round two). With `dilute`
     false the parcel draws in nothing (an undiluted core), and `el` is its equilibrium level: the last height at which it
     is still buoyant. `rk` scales the thermal's radius (a wider thermal draws in less: the ensemble's spread, below), and
     `tr` is the time (s) the parcel takes from its condensation level to its top, each step at its mean speed through
     it (held at 0.3 m/s at least, so a parcel that barely rises is slow, not stopped). */
  function plume(c     , T0        , q0        , w0        , z0        , dilute = true, rk = 1)                                                                                 {
    const p0 = pFree(c, z0), Td = Math.min(T0 - 0.01, tdOf(eOfQ(q0, p0))), TL = tLcl(T0, Td), zL = z0 + (T0 - TL) / GCP;
    const R0 = Math.max(150, 0.5 * Math.max(c.zi, zL - c.site.elev)) * rk;
    let hp = CP * TL + G * zL + LV * q0, qt = q0, Tp = TL, w2 = w0 * w0, top = zL, z = zL, lp = Infinity, el = zL, bp = 0, tr = 0;
    const lw           = [0];
    for (let k = 0; k < 100 && z < c.H + 3000; k++) {
      z += DZ;
      const Te = tCol(c, z), p = pFree(c, z), qe = qOf(eEnv(c, z, Te, p), p), eps = dilute ? EPS_C / (R0 + 0.15 * (z - zL)) : 0;
      hp -= eps * DZ * (hp - (CP * Te + G * z + LV * qe)); qt -= eps * DZ * (qt - qe);
      /* the parcel's temperature, saturated: cp T + Lv qs(T, p) = h - g z, by Newton's method from the last height's */
      let T = Tp - 0.006 * DZ;
      for (let i = 0; i < 3; i++) { const qs = qOf(esat(T), p), f = CP * T + LV * qs - (hp - G * z), d = CP + LV * qs * 17.67 * 243.5 / ((T - 29.65) * (T - 29.65)); T -= f / d; }
      const qs = qOf(esat(T), p), l = qt - qs;
      if (l <= 0) { if (lp < Infinity) { const f = lp / (lp - l); top += DZ * f; tr += DZ * f / Math.max(0.3, Math.sqrt(w2)); } break; }
      const Tve = Te * (1 + 0.608 * qe), B = G * (T * (1 + 0.608 * qs - l) - Tve) / Tve;
      if (B > 0) el = z; else if (bp > 0) el = z - DZ * B / (B - bp);
      const w2n = w2 + 2 * DZ * (B / 1.5 - eps * w2);
      if (w2n <= 0) { const f = w2 / (w2 - w2n); top += DZ * f; tr += DZ * f / Math.max(0.3, 0.5 * Math.sqrt(w2)); break; }
      tr += DZ / Math.max(0.3, 0.5 * (Math.sqrt(w2) + Math.sqrt(w2n)));
      w2 = w2n; bp = B; lp = l; Tp = T; top = z; lw.push(l * p / (RD * T));
    }
    return { lcl: zL, top, lw, Td, el, tr };
  }
  /* The cumulus at a column, or null. Over land by day the thermals of the sun's heat, as strong as they were some 45
     minutes ago if they were stronger then (a field of cumulus outlives its heating by its clouds' lives, EST), rising from
     the ground's air half a kelvin warmer than it (EST); over open water the sea's own, from its buoyancy flux (its heat
     and its vapour; w* from it as over land), its parcel starting up to 1.2 K warmer than the air and a third of the way
     to the sea's saturation (EST): the trades over their warm sea, the cold air over a warmer one, the winter's air over
     the Grey Sea. The thermals reach their condensation level only where the mixed layer does (from 150 m short of it,
     EST); the cover is up to 0.4 over land (EST, after the 10 to 40 % of fair-weather cumulus fields) and 0.35 over the
     sea (EST, the trade cumulus's), by w* (0.3 to 1.2 m/s over land, 0.2 to 0.8 over the sea, EST). The tower's depth names
     it: under 2 km cumulus, to 6 km towering cumulus, deeper cumulonimbus. Showers from towers over 3 km, 4 mm/h over the
     area at full cover, and 25 from a cumulonimbus (EST).
     A field comes and goes with the cover, never whole in a minute: its cover grows with the towers' depth from nothing
     to 400 m (EST), where a field under 100 m deep was none at all and one of 100 m had its whole cover (0 to 41 % of the
     picture between two seconds, the fixer's measure, round two).
     Deep towers' cores are hardly diluted (Zipser 2003: the strongest updraughts' cores reach near their undiluted
     parcel's level), and a tower of the dilute parcel alone stopped at half the tropopause's height (its anvils at 7 to
     10 km over the equatorial trough, where they spread at 12 to 16): so once the dilute tower is some 3.5 km deep its top
     runs, by 8.5 km of depth (from 3.5), to the undiluted parcel's equilibrium level (EST), and the trades' and the fair-weather
     cumulus keep the dilute top.
     (7.38, round three) Not one parcel but an ensemble: thermals differ, and a field's tops spread with them. Each
     member's excess warmth and water is the mean thermal's times 1 + 0.5 z and its radius e^(0.35 z) of the mean's, z
     a normal deviate (EST: after Neggers, Siebesma and Jonker 2002's multiparcel model of shallow cumulus, whose parcels
     start from the surface layer's spread, and Romps and Kuang 2010, who found the spread of cloud tops owed more to how
     much air each parcel draws in than to how warm it began, so the wider thermal is also the warmer here). Nine members,
     z from -1.6 to 1.6; where two neighbours' tops part by more than 600 m (a cap just broken by the one and not the
     other), the deviate between them is halved six times to find where (to 0.006 of a deviate, some 0.003 of the
     ensemble: halved three times, where it lay moved in steps of 0.02 of the ensemble as the minute's column warmed, and
     the field's depth with it by some 200 m), so the share of towers through a cap grows smoothly as the column warms:
     taken as one parcel, a field's top jumped 400 to 800 m in a minute (5,101 m once) and
     columns 1 km apart stepped 5 km in top and 0 to 0.4 in cover (the fixer's measure, round two). The field's cover is
     the share of the ensemble that makes cloud (each member by smooth(0, 400 m) of its depth, as the one parcel was), its
     depth the mean of its taller half (where the one parcel had been the tallest of a spread of 0.55 to 1), and each cell
     takes its own member from the ensemble of its birth (eachCell). */
  const ENS_Z = [-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6];
  const ENS_T = 0.5, ENS_R = 0.35, ENS_JUMP = 600, ENS_HALVE = 6;
  /* a cumulus top rises at some 0.6 of its thermal's core speed (EST, after Scorer 1957 and Turner 1962: a thermal's cap
     rises at half to two thirds of the speed inside it), so a cell's top reaches its parcel's in tr / 0.6 */
  const KCAP = 0.6;
  /* the normal distribution's cumulative share (Abramowitz and Stegun 1964, 7.1.26: good to 1.5e-7) */
  function phi(z        )         {
    const x = Math.abs(z) / Math.SQRT2, k = 1 / (1 + 0.3275911 * x);
    const y = 1 - ((((1.061405429 * k - 1.453152027) * k + 1.421413741) * k - 0.284496736) * k + 0.254829592) * k * DM.exp(-x * x);
    return z < 0 ? 0.5 * (1 - y) : 0.5 * (1 + y);
  }
                                                                                                                                                                                                                           
  /* The ensemble from the air (Ta, qa) and the mean thermal's start (T0, q0): {u, D (m above the mean thermal's
     condensation level), Tr (s, the cell top's rise), C (the cloud-making share below u, from 0 to 1)} at each member's
     cumulative share u, with S the share that makes cloud, DL the field's depth, Dmean, Dmax, and the water by height of
     the tallest member (for the cells' water: a low cell's eroded top cuts it) and the mean of the mean thermal's */
  function ensemble(c     , Ta        , T0        , qa        , q0        , w0        , z0        )      {
    let el = NaN;
    const one = (z        )      => {
      const k = Math.max(0, 1 + ENS_T * z), P = plume(c, Ta + (T0 - Ta) * k, qa + (q0 - qa) * k, w0, z0, true, DM.exp(ENS_R * z));
      let top = P.top, tr = P.tr;
      const D0 = P.top - P.lcl;
      if (D0 > 3500) {
        if (el !== el) el = plume(c, T0, q0, w0, z0, false).el;
        /* (the undiluted core's rise above the dilute top: half as fast again as the dilute parcel's mean, EST) */
        const x = Math.max(0, el - P.top) * smooth(3500, 8500, D0);
        top += x; tr += x / Math.max(3, 1.5 * D0 / Math.max(1, P.tr));
      }
      return { z, P, top, tr };
    };
    const M = ENS_Z.map(one), lcl = M[4].P.lcl, dOf = (m     )         => Math.max(0, m.top - lcl);
    const pts        = [M[0]];
    for (let i = 0; i + 1 < M.length; i++) {
      let lo = M[i], hi = M[i + 1];
      if (Math.abs(dOf(hi) - dOf(lo)) > ENS_JUMP) for (let it = 0; it < ENS_HALVE; it++) {
        const md = one((lo.z + hi.z) / 2); pts.push(md);
        if (Math.abs(dOf(md) - dOf(lo)) > Math.abs(dOf(hi) - dOf(md))) hi = md; else lo = md;
      }
      pts.push(M[i + 1]);
    }
    pts.sort((a, b) => a.z - b.z);
    /* the table: the thermals between 1.6 deviates either side (EST: the rarer extremes take no part), so its first and last
       members close it. Held flat out to the normal's own tails instead, the strongest member's breaking a cap carried
       the twentieth of the ensemble beyond it over at once, and the field's depth jumped 2.5 km in a minute */
    const n = pts.length, u = new Float64Array(n), D = new Float64Array(n), Tr = new Float64Array(n), C = new Float64Array(n);
    const P0 = phi(ENS_Z[0]), P1 = phi(ENS_Z[ENS_Z.length - 1]);
    for (let i = 0; i < n; i++) { u[i] = (phi(pts[i].z) - P0) / (P1 - P0); D[i] = dOf(pts[i]); Tr[i] = pts[i].tr / KCAP; }
    const s = (d        )         => smooth(0, 400, d);
    for (let i = 1; i < n; i++) C[i] = C[i - 1] + 0.5 * (s(D[i - 1]) + s(D[i])) * (u[i] - u[i - 1]);
    const S = C[n - 1];
    let DL = 0, Dm = 0, Dmax = 0;
    if (S > 1e-9) {
      for (let i = 0; i < n; i++) C[i] /= S;
      /* (the mean depth over the cloud-making share, and over its taller half: each segment's mean depth by its share,
         the segment straddling the half split at it) */
      for (let i = 1; i < n; i++) {
        const dC = C[i] - C[i - 1], dm = 0.5 * (D[i] + D[i - 1]);
        Dm += dm * dC;
        const a = Math.max(C[i - 1], 0.5); if (C[i] > a) DL += dm * (C[i] - a);
      }
      DL *= 2;
    }
    for (let i = 0; i < n; i++) if (D[i] > Dmax) Dmax = D[i];
    const med = M[4].P;
    let lwm = 0; for (const x of med.lw) lwm += x; lwm /= med.lw.length;
    /* the turrets' boil: the billows ride up through a cell at half its mean thermal's speed (EST, 1 to 5 m/s) */
    const wb = clamp(0.5 * (med.top - med.lcl) / Math.max(1, med.tr), 1, 5);
    return { u, D, Tr, C, S, DL, Dmean: Dm, Dmax, lcl, Td: med.Td, lw: M[M.length - 1].P.lw, lwMean: lwm, wb, cov: 0 };
  }
  /* a member of an ensemble: the depth and rise time of the share x (0 to 1) of its cloud-making parcels, into o */
  function ensAt(E     , x        , o          )       {
    const C = E.C, n = C.length;
    let i = 0; while (i < n - 2 && C[i + 1] <= x) i++;
    const f = C[i + 1] > C[i] ? clamp((x - C[i]) / (C[i + 1] - C[i]), 0, 1) : 0;
    o[0] = E.D[i] + (E.D[i + 1] - E.D[i]) * f; o[1] = E.Tr[i] + (E.Tr[i + 1] - E.Tr[i]) * f;
  }
  function convection(c     )      {
    const s = c.site, e = s.elev;
    let T0        , w0        , cov        , zic        , q0 = c.q0, Ta        ;
    if (s.water && !c.ice) {
      /* the sea's buoyancy flux: its heat and its vapour (the lighter moist air), w'Tv' = C_H U (T_sea - T_air) +
         0.61 T C_E U (q_sea - q_air), with C_H and C_E some 1.1e-3 and 1.2e-3 (Large and Pond 1982) and q_sea the
         saturation over the sea's salt water (0.98 of fresh). The parcel's excess over the air, of warmth and of water,
         from those same two fluxes over the convective velocity w*: T' = b C_H U dT / w*, q' = b C_E U dq / w*, b = 6.5
         (Troen and Mahrt 1986, the surface layer's thermals; the warmth held to 1.2 K, EST). Where the excesses were not
         of one flux (up to 1.2 K of warmth with a third of the sea's whole water deficit), a cold outbreak's parcel over
         the Grey Sea started saturated, its cumulus based 3 m up (the fixer's measure, round two; observed 300 to 1,000 m).
         The air's own temperature is the one it brings (moisture(): warm air carried over cold water) */
      Ta = c.Ta;
      const dT = c.Tw - Ta, U = Math.max(1, c.v10), qw = 0.98 * qOf(esat(c.Tw), c.pS);
      const flux = 1.1e-3 * U * dT + 0.61 * Ta * 1.2e-3 * U * (qw - c.q0);
      if (flux <= 1e-4) return null;
      const ws = DM.cbrt(G / Ta * flux * c.zi);
      T0 = Ta + clamp(6.5 * 1.1e-3 * U * dT / ws, 0, 1.2); q0 = c.q0 + 6.5 * 1.2e-3 * U * Math.max(0, qw - c.q0) / ws; w0 = ws; zic = c.zi;
      cov = 0.35 * smooth(0.2, 0.8, ws);
    } else {
      const A = AT(), tl = c.t - 2700, sl = A ? A.sun(c.lat, c.lon, tl).elev : -90, hrL = (((tl / HOUR + c.lon / 15) % 24) + 24) % 24;
      const zil = ziOf(c, sl, hrL, c.clear);
      zic = Math.max(c.zi, zil); w0 = Math.max(c.wstar, wStar(c, sl, zil, c.clear));
      if (w0 < 0.2) return null;
      Ta = tFree(c, e) + tGround(c, 2);
      T0 = Ta + 0.5;
      cov = 0.4 * smooth(0.3, 1.2, w0);
    }
    const E = ensemble(c, Ta, T0, c.q0, q0, Math.max(0.5, w0), e + 2), lclA = E.lcl - e, D = E.DL;
    cov *= smooth(-150, 250, zic - lclA) * E.S;
    if (cov < 0.003) return null;
    /* (kept with the ensemble: the cells born of it take their sizes and their number from it, eachCell) */
    E.cov = cov;
    const kind = D > 6000 ? 'cb' : D > 2000 ? 'tcu' : 'cu', steer = [0, 0];
    bigWind(c, E.lcl + 0.3 * D, steer);
    return { kind, base: E.lcl, top: E.lcl + D, depth: D, cover: cov, lcl: lclA, td: E.Td, t0: T0, w0, zi: zic, lw: E.lw, lwMean: E.lwMean, steer, rain: cov * (4 * smooth(3000, 6000, D) + 21 * smooth(6000, 9000, D)),
      ens: E, dMax: E.Dmax, dMean: E.Dmean, wb: E.wb };
  }

  /* ---- the whole cloud at a column ------------------------------------------------------------------------------------ */
  /* The layers (with the cirrus by the jets, the cumulus field as a layer of cells, a cumulonimbus's anvil), each with the
     wind at its middle (its pattern drifts with it), the freezing level, the total cover (the layers taken as falling at
     random over one another, EST), and the precipitation. Worked once a column, when first asked. */
  const BW2 = [0, 0];
  function cloudsOf(c     )      {
    if (c.cl) return c.cl;
    const s = c.site, e = s.elev, layers = c.lay.slice();
    /* cirrus by the jets: where the jet at the column blows over some 28 m/s, in the ascent of its flanks, under the
       tropopause (EST: cover up to 0.55, more in a moist free air) */
    const J = jetOf(c), cj = 0.55 * smooth(28, 50, J.ms) * (0.4 + 0.6 * smooth(0.3, 0.7, c.rhF));
    /* (Cloud shape) and cirrus wherever the upper air is near saturation over ice. Cirrus forms and lasts where the air is
       saturated over ice, not over water: the air's vapour over the ice's own saturation pressure, RHi = RH e_w(T) /
       e_i(T), is half as much again as its humidity over water at -45 C (the sky's own e_w, Bolton's, over Murphy and
       Koop 2005's e_i: 1.54). The free air's humidity is its own (moisture()); how much of the sky the cirrus covers as
       the mean RHi passes a critical 0.8, by Sundqvist 1989's rule as for the mid deck: C = 1 - sqrt((1 - RHi) / (1 -
       0.8)), at most 0.85 (EST, the critical value a common one for the upper levels of the global models). By the jets
       alone the sky made ice cloud on 6 of 120 days at the Vir, and drew none in any frame; over Europe cirrus is seen
       on some 40 to 50 % of observations (EST, after the lidar and satellite climatologies of Sassen and Campbell 2001
       and Sassen et al. 2008). Under a front's shield its cirrostratus is the shield's own */
    const hci = Math.max(e + 5000, c.H - 2500), zci = 0.5 * (hci + c.H - 200), Tci = tCol(c, zci), rhi = c.rhF * esat(Tci) / esatIce(Tci);
    const cr = rhi > RHC_I ? Math.min(0.85, 1 - Math.sqrt(Math.max(0, 1 - rhi) / (1 - RHC_I))) * (1 - c.fr.cov) : 0;
    const cc = 1 - (1 - cj) * (1 - cr);
    if (cc > 0.03) layers.push(mkLayer(cc > 0.45 ? 'cs' : 'ci', 'jet', hci, c.H - 200, cc, 0));
    const conv = convection(c);
    if (conv) {
      /* (where atlas-time knows the day and the day is dry, a tower's shower does not reach the ground, as the front's
         does not: the battle's day has no rain, EST) */
      const dryK = c.day ? c.day.fade * (1 - c.day.wet) : 0;
      const L = mkLayer(conv.kind, 'convection', conv.base, conv.top, conv.cover, conv.rain * (1 - dryK), conv.lwMean);
      L.cells = true; L.u = conv.steer[0]; L.v = conv.steer[1];
      layers.push(L);
      /* a cumulonimbus spreads its top under the tropopause as an anvil of ice (EST: up to half the sky, by the towers'
         depth and number) */
      if (conv.depth > 6000) { const a = 0.5 * smooth(6000, 10000, conv.depth) * Math.min(1, conv.cover / 0.4); if (a > 0.02) { const A2 = mkLayer('ci', 'anvil', conv.top - 1500, conv.top, a, 0, 5e-5); layers.push(A2); } }
    }
    for (const l of layers) if (!l.cells) { bigWind(c, (l.base + l.top) / 2, BW2); l.u = BW2[0]; l.v = BW2[1]; }
    /* (Cloud shape) a fibrous deck's shear: the wind's change with height between its base and its top (the sky's own
       thermal wind, 1/s east and north), which bends its fall streaks (deckShape) */
    for (const l of layers) if (!l.cells && rlfOf(l).fib > 0.5 && l.top > l.base + 10) {
      bigWind(c, l.top, BW2); const ut = BW2[0], vt = BW2[1]; bigWind(c, l.base, BW2);
      l.shear = [(ut - BW2[0]) / (l.top - l.base), (vt - BW2[1]) / (l.top - l.base)];
      /* (and how far its ice falls before it is gone: the further the more humid the air over ice it falls through, EST) */
      const Tm = tCol(c, 0.5 * (l.base + l.top));
      l.fall = Math.min(l.top - l.base, 500 + 1500 * smooth(0.6, 1, c.rhF * esat(Tm) / esatIce(Tm)));
    }
    /* the freezing level: the first height (every 50 m) where the column's air is below 0 C */
    let fz = e; if (tCol(c, e) > 273.15) { fz = NaN; for (let h = e + 50; h < e + 8000; h += 50) if (tCol(c, h) <= 273.15) { fz = h; break; } }
    let clr = 1, pr = 0; for (const l of layers) { clr *= 1 - l.cover; pr += l.rain; }
    const snow = !(fz - e >= 300);
    c.cl = { lat: c.lat, lon: c.lon, t: c.t, ground: e, layers, conv, cover: 1 - clr, precip: { mmh: pr, kind: pr > 0.05 ? (snow ? 'snow' : 'rain') : null }, freezing: fz,
      td: c.Td0 - 273.15, tm: c.Tm - 273.15, tw: c.site.water && !c.ice ? c.Tw - 273.15 : null, rhFree: c.rhF, wLarge: c.wE, lts: c.lts, clear: c.clear, front: { shield: c.fr.cov, z: c.fr.z, cold: c.fr.cold, warm: c.fr.warm } };
    return c.cl;
  }

  /* ---- patterns: where a deck is broken, where a cumulus stands --------------------------------------------------------- */
  /* Places on the planet in metres, the sinusoidal projection (X = R lon cos lat, Y = R lat): continuous everywhere, true
     to scale near any place, the same for everyone who asks. */
  const gX = (lat        , lon        )         => RE * RAD * lon * DM.cos(lat * RAD), gY = (lat        )         => RE * RAD * lat;
  /* an integer hash to [0, 1) */
  function h3(a        , b        , c        )         {
    let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ Math.imul(c | 0, 0x2545f491) ^ 0x5bd1e995;
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  /* value noise on a unit lattice, and two octaves of it (mean one half) */
  function vnoise(x        , y        , s        )         {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = h3(ix, iy, s), b = h3(ix + 1, iy, s), d = h3(ix, iy + 1, s), f = h3(ix + 1, iy + 1, s);
    return a + (b - a) * ux + (d - a) * uy + (a - b - d + f) * ux * uy;
  }
  const fbm = (x        , y        , s        )         => 0.62 * vnoise(x, y, s) + 0.38 * vnoise(2.07 * x + 31.7, 2.07 * y - 12.3, s + 1);
  /* (Cloud shape) The pattern's lattice bent by a value noise of twice its cells (Quilez's domain warping), up to 0.8 of
     a cell each way, and smoothly enough never to fold (its slope stays under one). Value noise is a smooth step between
     the lattice's corners, and where a single corner stands high among low ones the level a thin cover sets cuts it as a
     rounded square on the lattice's axes: under a 36 % altostratus and an 11 % altocumulus the sky held floating squares
     (the 23 September frames). Bent, the same blobs are any shape. Its salts are far from the samples' own, which step by
     two each life. */
  function fbmW(x        , y        , s        )         {
    const a = 0.5 * x + 7.13, b = 0.5 * y + 3.37;
    return fbm(x + SHP.WARP * (vnoise(a, b, s + SHP.WSALT) - 0.5), y + SHP.WARP * (vnoise(a, b, s + SHP.WSALT + 1) - 0.5), s);
  }
  /* the noise's level that a share `cover` of it lies above: from its own distribution, sampled once (8192 points of the
     plastic-number sequence over 300 lattice cells). (Cloud shape) The pattern as a deck has it, warped and with its fine
     octaves (deckDens), so a deck cut by it covers the share it claims: the fine octaves widen the pattern's spread, and a
     thin cover cut at the two octaves' level covered more than it claimed */
  /* (a fibrous deck, cirrus, takes no fine octaves: its own table, the warped pattern's alone) */
  let QT                      = null, QT0                      = null;
  /* (Cloud shape: a whole sky and an empty one by levels the pattern never reaches, -1 and 2, not by infinities: a deck's
     edge is a smooth step from its level, and from -Infinity it was NaN, so an overcast's top skin gave the men's sight
     a NaN optical depth there, which no line could see through) */
  function thr(cover        , fib                   )         {
    if (cover >= 0.995) return -1;
    if (cover <= 0.005) return 2;
    if (!QT || !QT0) {
      const a = new Float64Array(8192), b = new Float64Array(8192);
      for (let i = 0; i < 8192; i++) { const x = ((i * 0.7548776662466927) % 1) * 300, y = ((i * 0.5698402909980532) % 1) * 300; b[i] = fbmW(x, y, 97); a[i] = b[i] + fineN(x / SHP.FT, y / SHP.FT, (i & 63) / 21.3, 0); }
      a.sort(); b.sort(); QT = new Float64Array(101); QT0 = new Float64Array(101);
      for (let i = 0; i <= 100; i++) { QT[i] = a[Math.min(8191, Math.round(i * 81.91))]; QT0[i] = b[Math.min(8191, Math.round(i * 81.91))]; }
    }
    const Q = fib ? QT0 : QT, q = (1 - cover) * 100, i = Math.floor(q), f = q - i;
    return Q[i] + (Q[Math.min(100, i + 1)] - Q[i]) * f;
  }
  /* A deck's pattern at (X, Y) and time t: the noise drifting with the layer's wind, renewed over the kind's life. Two
     samples half a life apart are cross-faded (each new at the start of its own life, at full weight in its middle and
     gone at its end), so the breaks move with the wind and slowly change shape, and nothing ever jumps. */
  function mask(l       , X        , Y        , t        )         {
    const K = patOf(l), g = t / K.life;
    let a = 0, w2 = 0;
    for (let j = 0; j < 2; j++) {
      const gj = g + 0.5 * j, n = Math.floor(gj), f = gj - n, w = 1 - Math.abs(2 * f - 1), dt = f * K.life;
      a += w * (fbmW((X - l.u * dt) / K.scale, (Y - l.v * dt) / K.scale, (K.salt * 4093 + 2 * n + j) | 0) - 0.5); w2 += w * w;
    }
    return 0.5 + a / Math.sqrt(Math.max(1e-9, w2));
  }
  /* The cumulus field's cells. Each kind keeps its own lattice on the planet (EST spacings, after the observed: cumulus
     some 1.2 km apart, towering cumulus 3.5, cumulonimbus 10), and each lattice point raises one cloud after another, each
     living the kind's life (EST: cumulus 20 minutes, towering cumulus 35, a cumulonimbus's cell an hour, after Byers and
     Braham 1949) at its own phase, so the field is never all young or all old. A cloud is born where its point's hash puts
     it (within 0.35 of a spacing), at a size of 0.6 to 1.4 of its kind's and a tower 0.55 to 1 of the parcel's depth, if a
     hash says the point raises one at all this life (the share that does is what makes the field's cover); it grows to
     its top through the first 0.4 of its life, its radius swells and shrinks as sqrt(sin(pi phase)), and its water fades
     in its last quarter. It drifts with the wind of its layer. */
  const CELL_K                                                                                                 = {
    cu: { S: 1200, L: 1200, salt: 31, rMin: 250, rMax: 1000, rK: 0.5 },
    tcu: { S: 3500, L: 2100, salt: 37, rMin: 800, rMax: 2500, rK: 0.35 },
    cb: { S: 10000, L: 3600, salt: 41, rMin: 2500, rMax: 5000, rK: 0.3 }
  };
  /* the kinds of cell a cumulus layer holds and how many: towers deepening through a field (cumulus to 1.5 km deep, then
     towering cumulus to 2.5 km in their place; cumulonimbus from 5 to 7 km, whose cores take four tenths of the cover and
     leave the rest to the anvil); the occupancy P from the cover the cells must make together, which their overlaps
     take from: P = -ln(1 - cover) S^2 / (pi r^2 0.671 0.843) (cells falling at random, the union's share; 0.671 the mean
     of a cell's swelling and of its size's spread, 0.843 of the youngest occupants' smaller size, eachCell), where taken
     as their sum the field covered 0.32 of the sky it claimed 0.40 of (the fixer's measure, round two); and where that
     would be more than 0.9 of the points the cells are wider instead. (Round three) A_SH: a cell's footprint is its
     outline less what the billows bite and, as it dies, eat (cellDens): over a cell's life 0.68 of its disc (measured
     from the vertical lines its cells cover against the union's claim over seven fields of cumulus and towering
     cumulus, 0.58 to 0.82), so the points raise that many more cells and the field covers what it claims. */
  const OCC_FADE = 0.25, A_SH = 0.68;
  function cellKinds(L       )        { return kindsOf(L.top - L.base, L.cover); }
  function kindsOf(D        , cover        )        {
    const wcu = 1 - smooth(1500, 2500, D), wcb = smooth(5000, 7000, D), out        = [];
    for (const [key, w] of [['cu', wcu], ['tcu', Math.max(0, 1 - wcu - wcb)], ['cb', wcb]]                      ) {
      const cov = cover * w * (key === 'cb' ? 0.4 : 1); if (cov < 0.005) continue;
      const K = CELL_K[key]; let r = clamp(K.rK * D, K.rMin, K.rMax), P = -DM.ln(1 - Math.min(0.95, cov)) * K.S * K.S / (PI * r * r * 0.671 * 0.843 * A_SH);
      if (P > 0.9) { r *= Math.sqrt(P / 0.9); P = 0.9; }
      out.push({ key, cov, r, P, K });
    }
    return out;
  }
  /* each cell of a cumulus layer whose middle may lie within `reach` (m) of (X, Y) at time t: fn(cell) with the cell's
     {kind, id (its lattice point and life: the same all its life, for a renderer to keep its shape by), X, Y, base, top
     (now), topMax, r (now), rs (its full radius), phase, fade (its water's share), dec (how far it has decayed, 0 to 1),
     age (s), rain (mm/h under it)}.
     (Round three) A cell's depth is its own parcel's: a member of the ensemble of the column at its birth (G.at: the
     ensembles every five minutes, read between, EST: the column changes little in five), drawn from the share of that
     ensemble that makes cloud, so a field's tops spread as its thermals do and no cell's top moves when the minute's
     column does (a cap broken now raises the cells born from now on). Its top rises from the base at its parcel's own
     speed, fast at first and slowing as the parcel's buoyancy runs out, 1 - (1 - a / Tr)^2 of its depth at age a (Tr its
     rise time, the ensemble's); in the last three tenths of its life it decays (EST): the billows eat in from its edges
     (cellDens) and its top sinks by three tenths of its depth (a dying cumulus's top subsides at some 0.5 to 1 m/s). Where
     its birth's column had no cumulus its depth is none.
     (Round three, the fixer) Its size and whether its point raises it at all are its birth's too: the kinds' radii and
     occupancies of the column it was born of (kindsAt: the ensembles' field depth and cover, read between the two
     five-minute slots either side of its birth), so nothing of a cell changes when the minute's column does. Read from
     the minute's column, a towering cumulus 3.4 km across went to nothing in a second as the minute's share of towers
     fell (1.03 radius jumps over 400 m an hour on Vir summer days, the world review's measure). */
  const ENS_A = [0, 0], ENS_B = [0, 0], KIND_KEYS = ['cu', 'tcu', 'cb'];
  /* the kinds at an ensemble's slot: [cu, tcu, cb], each {P, r} (P 0 where the column raises none of it) */
  function kindsAt(E            )                             {
    const o = KIND_KEYS.map(() => ({ P: 0, r: NaN }));
    if (E && E.cov > 0) for (const k of kindsOf(E.DL, E.cov)) { const i = KIND_KEYS.indexOf(k.key); o[i].P = k.P; o[i].r = k.r; }
    return o;
  }
  /* the kinds a field must look through at time t: each kind any slot of a life back raised, with the most its occupancy
     and its radius were over those slots (for the lattice's reach and a cheap first test) */
  function kindsOver(G     , t        )        {
    const out        = [];
    for (let i = 0; i < 3; i++) {
      const K = CELL_K[KIND_KEYS[i]];
      let P = 0, r = 0;
      for (let s = Math.floor((t - K.L) / ENS_SLOT) - 1; s <= Math.floor(t / ENS_SLOT) + 1; s++) { const q = G.kin(s)[i]; if (q.P > P) P = q.P; if (q.P > 0 && q.r > r) r = q.r; }
      if (P > 0) out.push({ key: KIND_KEYS[i], ki: i, K, P, r });
    }
    return out;
  }
  /* (Cloud shape: reach a number, or the reach of each kind by its key, so a renderer can list the big cells further than
     the small) */
  function eachCell(L       , kinds       , X        , Y        , reachK                                    , t        , G     , sw        , fn                  )       {
    const rainCore = L.rain > 0 ? L.rain / Math.max(0.01, L.cover) : 0;
    for (const k of kinds) {
      const reach = typeof reachK === 'number' ? reachK : reachK(k.key);
      if (reach < 0) continue;
      const K = k.K, S = K.S, ax = Math.abs(L.u) * K.L / 2, ay = Math.abs(L.v) * K.L / 2, m = 0.35 * S + 1.4 * k.r * (k.key === 'cb' ? 2.5 : 1) * sw + reach;
      const i0 = Math.floor((X - ax - m) / S), i1 = Math.floor((X + ax + m) / S), j0 = Math.floor((Y - ay - m) / S), j1 = Math.floor((Y + ay + m) / S);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const ph = h3(i, j, K.salt * 65536 + 15), g = t / K.L + ph, n = Math.floor(g), phase = g - n, nn = (n * 16 + K.salt * 65536) | 0;
        /* (a point raises a cloud where its hash lies under the occupancy; the last quarter of them under it are smaller
           the nearer the hash lies to it, so as the field's cover falls with a new minute's column a cloud shrinks away
           rather than vanishing whole: 265 whole cells came and went at minute boundaries in an hour of a July day, the
           fixer's measure, round two) */
        const occ = h3(i, j, nn + 1);
        if (occ >= k.P) continue;
        /* (its birth's occupancy and radius, between the slots either side of its birth) */
        const tb = (n - ph) * K.L, sl = tb / ENS_SLOT, s0 = Math.floor(sl), fs = sl - s0, qa = G.kin(s0)[k.ki], qb = G.kin(s0 + 1)[k.ki];
        const Pb = qa.P + (qb.P - qa.P) * fs;
        if (occ >= Pb) continue;
        const rb = qa.P > 0 && qb.P > 0 ? qa.r + (qb.r - qa.r) * fs : qa.P > 0 ? qa.r : qb.r;
        const tm = (n + 0.5 - ph) * K.L, cx = (i + 0.5) * S + (h3(i, j, nn + 2) - 0.5) * 0.7 * S + L.u * (t - tm), cy = (j + 0.5) * S + (h3(i, j, nn + 3) - 0.5) * 0.7 * S + L.v * (t - tm);
        const rs = rb * (0.6 + 0.8 * h3(i, j, nn + 4)) * smooth(0, OCC_FADE * Pb, Pb - occ), r = rs * Math.sqrt(Math.max(0, DM.sin(PI * phase)));
        /* (sw: a round cell is an ellipse in the planet's frame, sheared away from its middle meridian, so near it is
           looked for that much further out; its own shape is read in metres about it, cellOff) */
        const dx = cx - X, dy = cy - Y, lim = r * (k.key === 'cb' ? 2.5 : 1) * sw + reach;
        if (dx * dx + dy * dy > lim * lim) continue;
        /* its parcel: the share of its birth's cloud-making members its hash gives, read in the ensembles either side
           of its birth */
        const E0 = G.at(s0), E1 = G.at(s0 + 1), x = h3(i, j, nn + 6);
        if (E0) ensAt(E0, x, ENS_A); else { ENS_A[0] = 0; ENS_A[1] = 1; }
        if (E1) ensAt(E1, x, ENS_B); else { ENS_B[0] = 0; ENS_B[1] = 1; }
        const Dc = ENS_A[0] + (ENS_B[0] - ENS_A[0]) * fs, Tr = Math.max(30, ENS_A[1] + (ENS_B[1] - ENS_A[1]) * fs);
        if (Dc < 1) continue;
        const age = phase * K.L, gk = 1 - Math.min(1, age / Tr), dec = smooth(0.7, 1, phase), fade = 1 - smooth(0.75, 1, phase);
        const top = L.base + Dc * (1 - gk * gk) * (1 - 0.3 * dec);
        fn({ kind: k.key, id: (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ nn) >>> 0, X: cx, Y: cy, base: L.base, top, topMax: L.base + Dc, r, rs, phase, fade, dec, age, Tr,
          rain: (Dc > 3000 ? rainCore : 0) * fade * smooth(0.25, 0.4, phase) });
      }
    }
  }
  const ENS_SLOT = 300;

  /* ---- rough air aloft: the cumulus cells' turbulence ------------------------------------------------------------------ */
  /* A cumulus is convection, and its turbulence is convection's: the sky already reckons the day's mixed layer at
     epsilon = 0.5 w*^3 / z_i (eps(): Caughey and Palmer 1979, the kinetic energy of its thermals spent over the time
     they take to cross it), and a cell is that rule carried up through its own tower, epsilon = C W^3 / D, with W its
     own parcel's mean speed through its depth D (W = D / (KCAP Tr): Tr its top's rise time, the ensemble's, KCAP the
     cap's share of the parcel's speed) and C the same 0.5. So the cell's strength is its parcel's: a fair-weather
     cumulus 1 km deep with W 1.5 m/s some 0.0017 m^2/s^3 (EDR 0.12), a towering cumulus 4 km deep with W 5 some 0.016
     (EDR 0.25), a cumulonimbus 8 km deep with W 13 some 0.14 (EDR 0.52). It holds through the cloud's outline at
     each height (cellR, its anvil with it) while the cell lives, fading with its water (fade); and turbulence goes
     beyond the visible cloud (Lane et al. 2012, near-cloud turbulence: the shear of its outflow, the gravity waves its
     rising tower sets breaking over it, its downdraughts): outside the outline it falls as e^(-d / (0.3 rs)), d the
     distance from the outline and rs the cell's full radius (the mixing at a cloud's edge, a few hundred metres to a
     kilometre or two), and above its top and below its base as e^(-dz / (0.15 D)) over its width there (a
     cumulonimbus's anvil). EST all: with the tail over a whole radius, a field of cumulonimbus at its cover of 0.4
     summed to EDR 0.40 twenty kilometres from any cell. Every cell near a point adds its epsilon. Read from a field's cells (makeField: turbCol), so the rough air is
     in the cloud the men see and the drawing draws. */
  const CT = { C: 0.5, LZ: 0.15, LH: 0.3, REACH: { cu: 1500, tcu: 4000, cb: 8000 }                           };
  /* a cell's epsilon inside it (m^2/s^3) */
  function cellEps(q     )         {
    const D = q.topMax - q.base; if (!(D > 1) || !(q.Tr > 0)) return 0;
    const W = D / (KCAP * q.Tr);
    return CT.C * W * W * W / D * q.fade;
  }

  /* ---- the cloud's shape ------------------------------------------------------------------------------------------- */
  /* (7.38, round three) One shape for every cloud, read by the men's sight here and drawn by the renderer through its
     twin, SHAPE_GLSL below: the same maths with the same constants, written beside these lines so one author keeps them in
     step. Where round two's cumulus were solids of revolution (a cylinder under a dome, one extinction inside: hard balls
     with cut bases) and its decks flat slabs, a cloud is now a density over its outline.

     THE NOISE   Two tileable 3D noises baked once from the sky's own hash (h3) into 8-bit arrays, which the card uploads as
                 3D textures (R8, repeating, linear) and the sight samples here with the card's own trilinear filter
                 (texel centres at (i + 1/2) / N, wrapping): one noise, so the edge the men see through is the edge
                 drawn.
                 BILLOW 64^3, Perlin-Worley (Schneider 2015, the Nubis clouds: inverted Worley cells dilated by Perlin
                 noise, so rounded lobes joined into one mass): Worley at 8 and 16 cells a tile (weighted 0.7 and 0.3),
                 Perlin at 4 and 8. A cumulus maps 2.4 of its radii to the tile, so the Worley cells are lobes of 0.3 of a
                 radius (the cauliflower turrets, EST: the 0.2 to 0.4 of photographs of fair-weather cumulus) and one tile
                 spans the whole cell, which never shows the tile's repeat; a deck maps eight of its own cells to it.
                 DETAIL 32^3, inverted Worley at 3, 6 and 12 cells a tile weighted 0.625, 0.25 and 0.125 (Schneider's
                 octaves), a cumulus mapping 0.6 of its radii to the tile: cells of 0.2, 0.1 and 0.05 of a radius, the
                 ragged wisps of an evaporating edge (a fifth of the sight's 40 m step on a cell of 400 m: the sight reads
                 them as a thinning, the drawing as wisps).
                 Each is stretched over the whole 0 to 255 by its own least and greatest value. Baked when first asked
                 for, in some 0.1 s, never at load.
     A CUMULUS   Its outline is its radius profile: r at its base rising to 1.0 r a fifth of the way up (0.86 r at the
                 base: widest a little above it, EST), held to four tenths of its depth, then a dome to its top; a
                 cumulonimbus's anvil spreads to 2.5 r in its top fifth. Its dome stands in turrets (the fixer): the
                 dome's rise over four tenths of its depth is cut to 0.55 of itself where a coarse slice of the billows
                 (lobes of some 0.55 of its radius) is low and stands whole where it is high, so the top is three or four
                 rounded towers of their own heights, as a cumulus's thermals rise in their own bubbles, and not one
                 dome. Inside it, the distance to the outline in lobes (0.3 of its full radius), s, less what the billows
                 bite: e = s - 1.6 (1 - B), B the billow stretched over its middle (0.42 to 0.86 of its range to 0 to
                 1: the noise's own tenth to ninth decile ran 0.47 to 0.82, so the bite varied by less than half a lobe
                 and the cells read as dimpled balls), so the lobes stand out to the outline where the noise is high and
                 are cut up to 1.6 lobes (0.48 r) in where it is low, rounded lobes with folds between. Its
                 density is smoothstep(0, w, e): w 0.12 of a lobe at the top (crisp, bright turrets) and 0.6 at the base
                 (soft), and the soft edge is thinned by the detail (Schneider's remap: (d - 0.35 D) / (1 - 0.35 D)),
                 inverted below (wisps at the base and edges) and plain above (billows). The base stays flat: below it
                 nothing. Its water is the parcel's adiabatic water by height (lw) times the cell's fade and its density,
                 so its extinction falls smoothly to nothing at the eroded edge. The noise rides up through the cell at its
                 boil (wb, the ensemble's: half its mean thermal's speed, 1 to 5 m/s), so the turrets rise as the cell
                 lives, and each cell's noise is offset by its own number, so no two are alike. As it dies the billows
                 eat 3.6 lobes in from its edge (dec).
     A DECK      Its breaks are its pattern's as before (mask: where the men see through, unchanged); within them its top
                 rises and falls on the billow noise at the deck's own cell scale (the stratocumulus's rolls and cells of
                 1.5 km, some 150 m up and down over a base that moves 40; the altocumulus's 500 m cells; stratus all but
                 flat), the noise riding the deck's wind and renewed over its life by the mask's own cross-fade, and near
                 a break the deck thins towards its middle (to 0.35 of its depth at the break's very edge), so a break's
                 edge is rounded, not a wall. (The fixer) Its density is not a slab's: it comes in over a skin at its top
                 (a third of its depth, 150 m at most) bitten by the billows' lobes at a third of its cells' size, so the
                 top is a lumpy field of rounded heads, and over a thinner skin at its base (a sixth, 50 m at most); and
                 it thins to nothing over the last of its pattern before a break, so a break's edge is soft. As a slab of
                 one density the drawing's four-sample walk toward the sun read its light in steps (terraced bands under a
                 deck, the look review). Cirrus is fibrous: its noise drawn out 48 times along the east-west (the
                 jets' westerlies, EST: the streaks are not turned with the minute's wind, which would sweep a pattern laid
                 over the planet's whole frame) and its extinction streaked 0 to 2 times about its mean. */
  const SHP = {
    TILE: 2.4,     /* a cell's radii to the billow's tile */
    DTILE: 0.6,    /* a cell's radii to the detail's tile */
    LOBE: 0.3,     /* the lobes' size, in a cell's full radii: the erosion's unit */
    ERO: 1.6,      /* how deep the billows bite into the outline, in lobes */
    BLO: 0.42,     /* the billow's range stretched to 0 to 1 for the bite (its own first and ninth deciles 0.47, 0.82) */
    BHI: 0.86,
    TUR: 0.45,     /* the turrets: the share of a dome's rise over 0.4 of its depth a low turret loses */
    TURK: 0.55,    /* the turrets' noise at this share of the billow's scale: lobes of some 0.55 of a radius */
    WTOP: 0.12,    /* the density's edge at the top, in lobes */
    WBASE: 1.1,    /* and at the base (the fixer: 0.6 with the bites stretched over the billow's middle put 0.63 of a cell's
                      extinction into seven metres of its lower edge; a cumulus's flanks are soft and ragged) */
    DET: 0.35,     /* how far the detail thins the soft edge */
    DECAY: 3.6,    /* the lobes the billows eat as a cell dies (its core is 1 / 0.3 = 3.3 lobes from its outline) */
    EDGE: 0.06,    /* a deck thins over this much of its mask's range inside a break's edge */
    EDGEK: 0.35,   /* to this share of its depth at the edge */
    EDGEM: 300,    /* its top coming down and its base up by this much (m) at most (EST: a break's edge rounds over a few hundred metres) */
    DSKT: 0.15,    /* a deck's top skin, as a share of its depth, and at most (m) */
    DSKTM: 60,
    DSKB: 0.16,    /* its base's */
    DSKBM: 50,
    DLOB: 3,       /* its top's lobes, a third of its relief cells */
    DERO: 0.6,     /* how far they bite into its top, as a share of its relief and its skin together */
    /* (Cloud shape) the deck's edge, ragged at every scale: its pattern's warp, and two finer octaves of the pattern read
       from the shape's own noises, which only a deck's edge and its breaks show (see deckDens) */
    WARP: 1.6,     /* the pattern's lattice bent by up to 0.8 of a cell (fbmW) */
    WSALT: 0x51ed, /* the warp's salts, the sample's own and one more (the bake reads them here) */
    FT: 1.6,       /* the billow's tile, in the pattern's cells (features of 0.1 to 0.4 of a cell); the detail at a third of it */
    FA: 0.035,     /* the billow octave's weight, in the pattern's units per spread of its noise */
    FAD: 0.024,    /* the detail's (the pattern's own octaves fall by 0.61 a step; these go on at about that rate) */
    FC: 2.5,       /* each clamped at this many spreads */
    FMAX: 0.1,     /* and their sum at this (some 2.4 of its spreads): how far from its threshold the pattern can be moved */
    CL0: 0.45,     /* a deck's cells: its relief's noise (0 to 1, high at a cell's middle) from which its depth is whole, */
    CL1: 0.75,     /* down to which it thins by cel (an altocumulus's cloudlets fill some half of a patch) */
    VFALL: 0.8,    /* a cirrus's ice's fall speed (m/s: Heymsfield and Iaquinta 2000, the mass-weighted 0.5 to 1.2 of cirrus) */
    NBM: 0.6566,   /* the billow's mean and spread over its whole array, and the detail's (measured from the noises; the test */
    NBS: 0.1362,   /* holds them to the arrays) */
    NDM: 0.4858,
    NDS: 0.1563
  };
  const NB = 64, ND = 32, SALT_N = 0x3c1;
  let NOISE                                                                            = null;
  /* a Worley lattice of f cells a side: one feature point a cell, from the hash (in cells) */
  function wPts(f        , s        )               {
    const P = new Float64Array(f * f * f * 3);
    for (let k = 0; k < f; k++) for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) {
      const o = ((k * f + j) * f + i) * 3, cc = s * 4096 + k * 4;
      P[o] = i + h3(i, j, cc); P[o + 1] = j + h3(i, j, cc + 1); P[o + 2] = k + h3(i, j, cc + 2);
    }
    return P;
  }
  /* the distance (in cells) from (x, y, z) (in cells, 0 to f) to the nearest feature point, the lattice wrapping */
  function wF1(P              , f        , x        , y        , z        )         {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    let d2 = 9;
    for (let dk = -1; dk <= 1; dk++) {
      let kk = iz + dk, oz = 0; if (kk < 0) { kk += f; oz = -f; } else if (kk >= f) { kk -= f; oz = f; }
      for (let dj = -1; dj <= 1; dj++) {
        let jj = iy + dj, oy = 0; if (jj < 0) { jj += f; oy = -f; } else if (jj >= f) { jj -= f; oy = f; }
        for (let di = -1; di <= 1; di++) {
          let ii = ix + di, ox = 0; if (ii < 0) { ii += f; ox = -f; } else if (ii >= f) { ii -= f; ox = f; }
          const o = ((kk * f + jj) * f + ii) * 3, ex = P[o] + ox - x, ey = P[o + 1] + oy - y, ez = P[o + 2] + oz - z, d = ex * ex + ey * ey + ez * ez;
          if (d < d2) d2 = d;
        }
      }
    }
    return Math.sqrt(d2);
  }
  /* Perlin's gradient noise (Perlin 2002's twelve edge gradients) on a lattice of f a side that wraps: about -1 to 1 */
  const GR = [1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1];
  function pGrads(f        , s        )             {
    const g = new Uint8Array(f * f * f);
    for (let k = 0; k < f; k++) for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) g[(k * f + j) * f + i] = Math.min(11, Math.floor(h3(i, j, s * 4096 + k * 4 + 3) * 12));
    return g;
  }
  function perlin(g            , f        , x        , y        , z        )         {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10), w = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
    let a = 0;
    for (let cc = 0; cc < 8; cc++) {
      const dx = cc & 1, dy = (cc >> 1) & 1, dz = cc >> 2, gi = g[((((iz + dz) % f) * f + (iy + dy) % f) * f + (ix + dx) % f)] * 3;
      a += (GR[gi] * (fx - dx) + GR[gi + 1] * (fy - dy) + GR[gi + 2] * (fz - dz)) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
    }
    return a;
  }
  /* the two noises, baked once: {billow (64^3), detail (32^3), nb, nd}, index (z N + y) N + x as the card's 3D texture */
  function shapeNoise()                                                                     {
    if (NOISE) return NOISE;
    const stretch = (F              )             => {
      let lo = Infinity, hi = -Infinity; for (let i = 0; i < F.length; i++) { const v = F[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
      const o = new Uint8Array(F.length), k = 255 / Math.max(1e-9, hi - lo); for (let i = 0; i < F.length; i++) o[i] = Math.round((F[i] - lo) * k);
      return o;
    };
    const W8 = wPts(8, SALT_N), W16 = wPts(16, SALT_N + 1), G4 = pGrads(4, SALT_N + 2), G8 = pGrads(8, SALT_N + 3);
    const B = new Float64Array(NB * NB * NB);
    for (let k = 0; k < NB; k++) for (let j = 0; j < NB; j++) for (let i = 0; i < NB; i++) {
      const x = (i + 0.5) / NB, y = (j + 0.5) / NB, z = (k + 0.5) / NB;
      const wv = 0.7 * Math.max(0, 1 - wF1(W8, 8, x * 8, y * 8, z * 8)) + 0.3 * Math.max(0, 1 - wF1(W16, 16, x * 16, y * 16, z * 16));
      const pv = clamp(0.5 + 0.5 * (0.67 * perlin(G4, 4, x * 4, y * 4, z * 4) + 0.33 * perlin(G8, 8, x * 8, y * 8, z * 8)) / 0.7, 0, 1);
      /* (Schneider's remap(perlin, 0, 1, worley, 1): the Perlin noise dilated by the Worley's lobes) */
      B[(k * NB + j) * NB + i] = wv + pv * (1 - wv);
    }
    const W3 = wPts(3, SALT_N + 4), W6 = wPts(6, SALT_N + 5), W12 = wPts(12, SALT_N + 6);
    const Dt = new Float64Array(ND * ND * ND);
    for (let k = 0; k < ND; k++) for (let j = 0; j < ND; j++) for (let i = 0; i < ND; i++) {
      const x = (i + 0.5) / ND, y = (j + 0.5) / ND, z = (k + 0.5) / ND;
      Dt[(k * ND + j) * ND + i] = 0.625 * Math.max(0, 1 - wF1(W3, 3, x * 3, y * 3, z * 3)) + 0.25 * Math.max(0, 1 - wF1(W6, 6, x * 6, y * 6, z * 6)) + 0.125 * Math.max(0, 1 - wF1(W12, 12, x * 12, y * 12, z * 12));
    }
    NOISE = { billow: stretch(B), detail: stretch(Dt), nb: NB, nd: ND };
    return NOISE;
  }
  /* a noise read as the card reads a 3D texture with a linear filter and repeat (x, y, z in tiles: any real), 0 to 1 */
  function tri(T            , N        , x        , y        , z        )         {
    const fx = x * N - 0.5, fy = y * N - 0.5, fz = z * N - 0.5, ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz), m = N - 1;
    const tx = fx - ix, ty = fy - iy, tz = fz - iz;
    const x0 = ix & m, x1 = (ix + 1) & m, y0 = (iy & m) * N, y1 = ((iy + 1) & m) * N, z0 = (iz & m) * N * N, z1 = ((iz + 1) & m) * N * N;
    const a0 = T[z0 + y0 + x0] + (T[z0 + y0 + x1] - T[z0 + y0 + x0]) * tx, a1 = T[z0 + y1 + x0] + (T[z0 + y1 + x1] - T[z0 + y1 + x0]) * tx;
    const b0 = T[z1 + y0 + x0] + (T[z1 + y0 + x1] - T[z1 + y0 + x0]) * tx, b1 = T[z1 + y1 + x0] + (T[z1 + y1 + x1] - T[z1 + y1 + x0]) * tx;
    const a = a0 + (a1 - a0) * ty, b = b0 + (b1 - b0) * ty;
    return (a + (b - a) * tz) / 255;
  }
  const frac = (x        )         => x - Math.floor(x);
  /* the billow stretched over its middle for the bites (SHP.BLO to SHP.BHI to 0 to 1) */
  const bm = (b        )         => clamp((b - SHP.BLO) / (SHP.BHI - SHP.BLO), 0, 1);
  /* A cell's outline radius at height h (m ASL), before the billows: its profile, and a cumulonimbus's anvil */
  function cellR(q     , h        )         {
    if (h < q.base || h > q.top || q.top <= q.base) return 0;
    const u = (h - q.base) / (q.top - q.base), dome = u < 0.4 ? 0.86 + 0.14 * smooth(0, 0.18, u) : Math.sqrt(Math.max(0, 1 - ((u - 0.4) / 0.6) * ((u - 0.4) / 0.6)));
    return q.r * (q.kind === 'cb' && u > 0.8 ? Math.max(dome, 2.5 * smooth(0.8, 0.9, u)) : dome);
  }
  /* A cell's numbers for its shape, the same for the sight and the drawing (into o, 16 numbers, four vec4s for the card):
       S0  x, y (its middle, m east and north of the field's place: the battle's own frame, the one cells() gives), base,
           top (m ASL, now)
       S1  r (now), ls (its scale, m: its full radius, or its full depth where that is less, but not under a quarter of
           its radius: a flat cumulus humilis has smaller lobes than a tower, EST, and a 100 m lens cut by lobes of a
           radius's scale was gone), dec (0 to 1), kind (0 cumulus, 1 towering cumulus, 2 cumulonimbus, with its anvil)
       S2  the billow's offset (x, y, z in tiles: the cell's own number, and the boil carried up), 1 / (2.4 ls)
       S3  the detail's offset, and its water's factor: fade x 1.5 / (rho_w r_e) (beta = factor x max(1e-5, lw) x density)
     A cell is round in metres on the ground about its middle (cellOff), not in the planet's frame: the sinusoidal
     projection is sheared away from its middle meridian (X - X0 is some e - 0.37 n at the Vir), and read in it every
     cumulus was an ellipse half as long again as it was wide, leaning (round two's sight; its drawing made them round, so
     the two parted at the edges). */
  const KIND_N                         = { cu: 0, tcu: 1, cb: 2 };
  function cellShape(q     , x        , y        , wb        , o           )           {
    const ls = clamp(q.topMax - q.base, 0.25 * q.rs, q.rs);
    const s = o || new Array(16), id = q.id >>> 0, kb = 1 / (SHP.TILE * ls), kd = 1 / (SHP.DTILE * ls), up = wb * q.age;
    s[0] = x; s[1] = y; s[2] = q.base; s[3] = q.top;
    s[4] = q.r; s[5] = ls; s[6] = q.dec; s[7] = KIND_N[q.kind] ?? 0;
    s[8] = frac(id * 0.6180339887498949); s[9] = frac(id * 0.7548776662466927); s[10] = frac(id * 0.5698402909980532 - up * kb); s[11] = kb;
    s[12] = frac(id * 0.4142135623730951); s[13] = frac(id * 0.7320508075688772); s[14] = frac(id * 0.2360679774997897 - up * kd);
    s[15] = q.fade * 1.5 / (1000 * KINDS[q.kind].re);
    return s;
  }
  /* A cell's density (0 to 1) at (dx, dy) from its middle (m east and north on the ground) and height h, from its
     numbers s */
  function cellDens(s          , dx        , dy        , h        )         {
    const base = s[2], top = s[3], D = top - base;
    if (h < base || h >= top || D <= 0) return 0;
    const u = (h - base) / D, r = s[4], ls = s[5], dh = Math.sqrt(dx * dx + dy * dy);
    const pr = u < 0.4 ? 0.86 + 0.14 * smooth(0, 0.18, u) : Math.sqrt(Math.max(0, 1 - ((u - 0.4) / 0.6) * ((u - 0.4) / 0.6)));
    let gap = r * pr - dh;
    const anv = s[7] > 1.5 && u > 0.8, w = anv ? SHP.WBASE : SHP.WBASE + (SHP.WTOP - SHP.WBASE) * smooth(0, 1, u), lob = SHP.LOBE * ls, dk = s[6] * SHP.DECAY;
    let N      = NOISE;
    if (u > 0.3 && dh < r) {
      /* (its turrets: the dome's rise cut where the coarse slice is low; read only where the lowest turret could reach) */
      const dm = 0.6 * Math.sqrt(1 - (dh / r) * (dh / r)), g0 = base + D * (0.4 + dm * (1 - SHP.TUR)) - h;
      let gv = g0;
      if (Math.min(gap, g0) <= (SHP.ERO + w + dk) * lob) {
        N = N || shapeNoise();
        const kt = s[11] * SHP.TURK, T = bm(tri(N.billow, NB, dx * kt + s[9], dy * kt + s[8], s[10] + 0.37));
        gv = base + D * (0.4 + dm * (1 - SHP.TUR * (1 - T))) - h;
      }
      if (gv < gap) gap = gv;
    }
    if (anv) { const ga = Math.min(2.5 * r * smooth(0.8, 0.9, u) - dh, top - h); if (ga > gap) gap = ga; }
    if (gap <= 0) return 0;
    const sv = gap / lob - dk;
    if (sv > SHP.ERO + w) return 1;
    N = N || shapeNoise();
    const hb = h - base;
    const e = sv - SHP.ERO * (1 - bm(tri(N.billow, NB, dx * s[11] + s[8], dy * s[11] + s[9], hb * s[11] + s[10])));
    if (e <= 0) return 0;
    const k = Math.min(1, e / w);
    let dn = k * k * (3 - 2 * k);
    if (dn < 1) {
      const kd = s[11] * (SHP.TILE / SHP.DTILE), Dn = tri(N.detail, ND, dx * kd + s[12], dy * kd + s[13], hb * kd + s[14]), Dm = 1 - Dn + (2 * Dn - 1) * smooth(0.1, 0.6, u);
      dn = Math.max(0, (dn - SHP.DET * Dm) / (1 - SHP.DET * Dm));
    }
    return dn;
  }
  /* A deck's numbers for its shape at time t (28, seven vec4s for the card):
       K0  base, top (m ASL), the relief of its top and of its base (m)
       K1  the relief noise's scale (tiles a metre, east), the north's to the east's (1; 48 for cirrus, its streaks drawn
           out east-west), the two samples' weights (normalised as mask's are)
       K2  the two samples' origins (tiles, at X0, Y0, drifted on the deck's wind)
       K3  the two samples' heights in the noise, the threshold its cover sets (thr), fibrous (1) or not (0)
       K4  (Cloud shape) the fine octaves' scale (the billow's tiles a metre: 1 / (FT x the pattern's cell)), the first
           sample's origin in them (x, y), the share of the pattern's range its edge thins over (edg)
       K5  the second sample's origin in them (x, y), the share of its depth it keeps at a break's very edge (edk), its
           cells (cel)
       K6  a fibrous deck's fall: its shear over twice the ice's fall speed (east, north: 1/m), the depth the ice falls
           before it is gone (m), - (0 for a deck of water)
     X0, Y0 as cellShape's. (A cirrus's cells are 4 of its sizes long and a twelfth of one across: 12 km by 250 m)
     (Cloud shape) The fine octaves ride each sample's own drift as its pattern does (each life a fresh place in the
     noise), so a break's ragged edge keeps its shape as it drifts and changes as the deck's pattern does; laid still, the
     edge of a deck going by at 10 m/s boiled through a 100 m lump in ten seconds. */
  const DSN = 28;
  /* (Cloud shape) The share of a patch's columns its cells leave cloud in, by cel: where the cells thin a deck to under a
     tenth of its depth it is open sky to the eye (an altocumulus's gaps). Worked once from the relief's own noise (8192
     points, the two samples' sum at equal weights) at eleven values of cel, read between. A deck of cells cuts its
     pattern at the cover over that share, so its cloudlets cover what it claims, as a cumulus field's cells do (A_SH) */
  let FILL                      = null;
  function fillOf(cel        )         {
    if (!FILL) {
      const N = NOISE || shapeNoise(), w = Math.SQRT1_2, c           = [];
      for (let i = 0; i < 8192; i++) { const x = (i * 0.7548776662466927) % 1, y = (i * 0.5698402909980532) % 1, z = (i * 0.6180339887498949) % 1; c.push(0.5 + w * (bm(tri(N.billow, NB, x, y, z)) - 0.5) + w * (bm(tri(N.billow, NB, y + 0.37, z + 0.11, x + 0.53)) - 0.5)); }
      FILL = new Float64Array(11);
      for (let k = 0; k <= 10; k++) { const cl = k / 10; let n = 0; for (const v of c) if (1 - cl * (1 - smooth(SHP.CL0, SHP.CL1, v)) > 0.1) n++; FILL[k] = n / c.length; }
    }
    const x = clamp(cel, 0, 1) * 10, i = Math.min(9, Math.floor(x));
    return FILL[i] + (FILL[i + 1] - FILL[i]) * (x - i);
  }
  /* a deck's cells as its cover allows: as the cover rises the cloudlets close up, so their gaps never leave less than
     a tenth of the patch's columns more than its cover asks (an altocumulus of 80 % is cloudlets packed close, not 58 %
     of open patches): cel, or the largest under it whose share is the cover over 0.9 */
  function celOf(l       )         {
    const c0 = l.cel ?? 0;
    if (c0 <= 0 || l.cover <= 0.9 * fillOf(c0)) return c0;
    let lo = 0, hi = c0;
    for (let k = 0; k < 20; k++) { const m = 0.5 * (lo + hi); if (l.cover <= 0.9 * fillOf(m)) lo = m; else hi = m; }
    return lo;
  }
  /* a deck's threshold: its pattern cut at its cover over its cells' share (none for a fibrous deck) */
  const deckThr = (l       , fib         )         => thr(fib ? l.cover : Math.min(0.996, l.cover / Math.max(0.05, fillOf(celOf(l)))), fib);
  /* (Cloud shape, the fix) The frame a deck's heads are read in: east and north for a deck of water; for a fibrous deck
     turned to its shear (e along it, s[24..25]), so its heads, drawn out five times, and its fibres lie along its shear
     whichever way that runs. Until the fix they lay east-west whatever the wind: right at the Vir, whose cirrus shear
     runs within 15 degrees of east all year, and as much as 86 degrees wrong elsewhere. (The same arithmetic as the twin's
     skyDeckA; a still air reads east-west) */
  function deckA(s          , qx        , qy        , o          )           {
    let x = qx, y = qy;
    if (s[15] > 0.5) { const n = Math.hypot(s[24], s[25]), ex = n > 1e-9 ? s[24] / n : 1, ey = n > 1e-9 ? s[25] / n : 0; x = ex * qx + ey * qy; y = ex * qy - ey * qx; }
    o[0] = x * s[4]; o[1] = y * s[4] * s[5]; return o;
  }
  const DA = [0, 0];
  /* PX, PY: the point a fibrous deck's frame turns about (the field's place to 200 km: the sight and the drawing of one
     field give the same, and as its shear turns through the day its heads near the battle slide by metres, where turning
     about the planet's middle, 1,800 km off at the Vir, they would jump hundreds of metres each minute) */
  function deckShape(l       , t        , X0        , Y0        , o           , PX = 0, PY = 0)           {
    /* (Cloud shape: a cirrus's heads drawn out five times along its shear, not 48 along the east-west, so its fibres are
       its fall streaks) */
    const s = o || new Array(DSN), P = patOf(l), R = rlfOf(l), fib = R.fib > 0.5, kx = 1 / (8 * R.cS), ry = fib ? 5 : 1, sl = P.salt * 131 + 50000, kf = 1 / (SHP.FT * P.scale);
    s[0] = l.base; s[1] = l.top; s[2] = l.rel || 0; s[3] = l.relB || 0;
    s[4] = kx; s[5] = ry; s[15] = fib ? 1 : 0;
    /* (Cloud shape) a fibrous deck's fall streaks: its shear over twice the ice's fall speed (the head of the ice at depth
       d under its top is S d^2 / (2 v) up the shear from it), and how far the ice falls before it is gone (the drier the
       air under it, the sooner: 0.6 to 2 km by the free air's humidity, EST) */
    const sh = fib && l.shear ? l.shear : null;
    s[24] = sh ? sh[0] / (2 * SHP.VFALL) : 0; s[25] = sh ? sh[1] / (2 * SHP.VFALL) : 0; s[26] = fib ? (l.fall ?? 1200) : 0; s[27] = 0;
    const g = t / P.life;
    let w2 = 0;
    for (let j = 0; j < 2; j++) {
      const gj = g + 0.5 * j, n = Math.floor(gj), f = gj - n, w = 1 - Math.abs(2 * f - 1), dt = f * P.life;
      s[6 + j] = w; w2 += w * w;
      /* (a fibrous deck's origin turned with its frame about its pivot, before the whole tiles are dropped, so the sight
         and the drawing, whose origins differ, still read one pattern) */
      const qx = X0 - l.u * dt - (fib ? PX : 0), qy = Y0 - l.v * dt - (fib ? PY : 0);
      deckA(s, qx, qy, DA);
      s[8 + 2 * j] = frac(DA[0] + h3(n, j, sl)); s[9 + 2 * j] = frac(DA[1] + h3(n, j, sl + 1));
      s[12 + j] = h3(n, j, sl + 2) + 0.15 * f;
      /* (the fine octaves' origin for this sample: its drift, and a place in the noise of its own for each life) */
      const fo = j ? 20 : 17;
      s[fo] = frac((X0 - l.u * dt) * kf + h3(n, j, sl + 3)); s[fo + 1] = frac((Y0 - l.v * dt) * kf + h3(n, j, sl + 4));
    }
    const wn = Math.sqrt(Math.max(1e-9, w2)); s[6] /= wn; s[7] /= wn;
    s[14] = deckThr(l, fib);
    s[16] = kf; s[19] = l.edg ?? SHP.EDGE; s[22] = l.edk ?? SHP.EDGEK; s[23] = fib ? 0 : celOf(l);
    return s;
  }
  /* (Cloud shape) where the ice at height h of a fibrous deck came from: the shift (m east and north, the planet's frame as
     the deck's drift is) from the point to its head, S d^2 / (2 v), d its depth under the deck's top; none for a deck
     of water. The sight and the drawing read the deck's pattern and its noise there */
  function fallShift(s          , h        , o          )           {
    if (s[15] < 0.5) { o[0] = 0; o[1] = 0; return o; }
    const d = Math.max(0, s[1] - h), d2 = d * d; o[0] = s[24] * d2; o[1] = s[25] * d2; return o;
  }
  /* (Cloud shape) The fine octaves at (u, v, w) in the billow's tiles: the billow's octave, and the detail's at three times
     its frequency (the detail's own Worley cells, 3, 6 and 12 a tile, are three more scales), each centred on its noise's
     mean, over its spread, and clamped at FC spreads */
  const fineB = (N     , u        , v        , w        )         => SHP.FA * clamp((tri(N.billow, NB, u, v, w) - SHP.NBM) / SHP.NBS, -SHP.FC, SHP.FC);
  const fineD = (N     , u        , v        , w        )         => SHP.FAD * clamp((tri(N.detail, ND, 3 * u + 0.11, 3 * w + 0.47, 3 * v + 0.83) - SHP.NDM) / SHP.NDS, -SHP.FC, SHP.FC);
  /* their sum at one sample's place (thr's distribution) */
  function fineN(u        , v        , w        , j        )         { const N = NOISE || shapeNoise(); return clamp(fineB(N, u, v, w + 0.5 * j) + fineD(N, u, v, w + 0.5 * j), -SHP.FMAX, SHP.FMAX); }
  /* A deck's density (0 to its streaks' 2) at (qx, qy) in its numbers' frame (X - X0, Y - Y0) and height h, where its
     pattern reads m: nothing in a break.
     (Cloud shape) A deck's pattern is its two octaves of value noise (mask), smooth over hundreds of metres, and cut at
     one level by its cover it gave smooth outlines: from below, lozenges. Real cloud edges are ragged at every scale
     (Lovejoy 1982: perimeters of a fractal dimension near 1.35 from a kilometre to a thousand). So the pattern goes on
     into two finer octaves here, read from the shape's own noises (the billow at 1.6 of the pattern's cells a tile, the
     detail at a third of that), ridden on each sample's drift and weighed as its samples are; they move the level by
     FMAX at most, so the coarse pattern alone says where a point is surely clear (m < th - FMAX) or surely within, and
     the noise is read only near an edge. They vary with height as well, so a deck's sides are ragged too. The detail is
     read only where the billow's octave leaves the point within its reach of the edge. The level th is the warped
     pattern's with its fine octaves (thr), so the deck covers what it claims. The men's sight and the drawing read this
     same function (the twin), so a man sees through the ragged break the player sees. */
  function deckFine(s          , N     , qx        , qy        , h        , m        , th        )         {
    const k = s[16], w = h * k, w0 = s[6], w1 = s[7], ed = s[19];
    let f = 0;
    if (w0 > 1e-4) f += w0 * fineB(N, qx * k + s[17], qy * k + s[18], w);
    if (w1 > 1e-4) f += w1 * fineB(N, qx * k + s[20], qy * k + s[21], w + 0.5);
    const reach = (w0 + w1) * SHP.FAD * SHP.FC;
    if (m + f > th + ed + reach || m + f < th - reach) return clamp(f, -SHP.FMAX, SHP.FMAX);
    if (w0 > 1e-4) f += w0 * fineD(N, qx * k + s[17], qy * k + s[18], w);
    if (w1 > 1e-4) f += w1 * fineD(N, qx * k + s[20], qy * k + s[21], w + 0.5);
    return clamp(f, -SHP.FMAX, SHP.FMAX);
  }
  function deckDens(s          , qx        , qy        , h        , m        )         {
    const th = s[14], fib = s[15] > 0.5;
    if (m < (fib ? th : th - SHP.FMAX)) return 0;
    const base = s[0], top = s[1], rel = s[2], relB = s[3], edg = s[19], edk = s[22], cel = s[23], mid = 0.5 * (base + top);
    if (h < base - relB || h > top + rel) return 0;
    /* (well inside its relief, its cells and its skins, and away from a break by more than the fine octaves can move it
       and its edge thins over, whole: no noise to read) */
    if (!fib && m >= th + SHP.FMAX + edg && h <= mid + (top - rel - mid) * (1 - cel) - SHP.DSKTM - SHP.DERO * (rel + SHP.DSKTM) && h >= mid - (mid - base - relB) * (1 - cel) + SHP.DSKBM) return 1;
    const N = NOISE || shapeNoise(); deckA(s, qx, qy, DA); const ax = DA[0], ay = DA[1];
    /* (the pattern with its fine octaves, near an edge) */
    const me = fib ? m : m < th + SHP.FMAX + edg ? m + deckFine(s, N, qx, qy, h, m, th) : m;
    if (me < th) return 0;
    const ed = smooth(th, th + edg, me);
    const c = fib ? 0.5 + s[6] * (tri(N.billow, NB, ax + s[8], ay + s[9], s[12]) - 0.5) + s[7] * (tri(N.billow, NB, ax + s[10], ay + s[11], s[13]) - 0.5)
      : 0.5 + s[6] * (bm(tri(N.billow, NB, ax + s[8], ay + s[9], s[12])) - 0.5) + s[7] * (bm(tri(N.billow, NB, ax + s[10], ay + s[11], s[13])) - 0.5);
    /* (its cells: top and base drawn in toward its middle plane between the cells' middles, by cel at their rims, so an
       altocumulus's cloudlets stand apart and a stratocumulus is thick and dark under its cells' middles) */
    const ph = 1 - cel * (1 - smooth(SHP.CL0, SHP.CL1, c));
    /* (towards a break the top comes down and the base up, each by (1 - edk) of its way to the middle at the break's very
       edge; a heaped deck by EDGEM at most (a nimbostratus 7 km deep thinned by its depth sagged 2 km at every rare break
       of a few hundred metres), a sheet (edk 0) all the way, over its long edg: it thins away to nothing) */
    const k = (1 - edk) * (1 - ed), t0 = mid + (top + rel * (2 * c - 1) - mid) * ph, b0 = mid - (mid - base + relB * (2 * c - 1)) * ph, cap = edk > 0.2 ? SHP.EDGEM : 1e9;
    const tl = t0 - Math.min(k * (t0 - mid), cap), bl = b0 + Math.min(k * (mid - b0), cap);
    if (h < bl || h > tl || tl - bl < 1) return 0;
    /* (Cloud shape) a fibrous deck, cirrus: its heads and the ice falling from them. The caller has read the pattern and
       this point's place in the noise where its ice came from (fallShift), so a head's ice trails under it along the
       shear, curving as it falls (the mare's tail); the head densest in its top 250 m, where the ice is made, and the
       fall thinning away as the ice goes, from three tenths of its depth to all of it (s[26]). (Until 7.53 its streaks
       were drawn out 48 times along the east-west whatever the wind, two to a kilometre across, and stood straight down
       through the layer) */
    /* Its fibres: the detail noise read at the head's place as the heads are, so every point of a fall streak takes its
       own head's value and the fine pattern is drawn out along the streaks into filaments, as cirrus fibratus is; two
       times the heads' scale along the shear and fifteen across (filaments 1 to 4 km long and 30 to 100 m across; in
       the deck's turned frame, deckA), the noise's third axis walked by whole multiples of the two (so the sight and the
       drawing, whose origins part by whole tiles, read the same noise), as a slice of a 32-texel noise read flat repeated
       every 800 by 160 m, a crosshatch; both samples, as the heads. (Read alike every way instead, the fibres were left
       to the streaks alone, which at the Vir's 1.2 m/s a km run 0.75 km: their grain's coherence fell from 0.55-0.8 to
       0.2-0.4, cirrus as blots) */
    if (fib) {
      const d = top - h, L = s[26], u0 = ax + s[8], v0 = ay + s[9], u1 = ax + s[10], v1 = ay + s[11];
      const f0 = tri(N.detail, ND, 2 * u0 + 0.13, 15 * v0, 2 * v0 + u0 + 0.37), f1 = tri(N.detail, ND, 2 * u1 + 0.53, 15 * v1, 2 * v1 + u1 + 0.71);
      const fb = 0.5 + s[6] * (f0 - 0.5) + s[7] * (f1 - 0.5);
      return 2 * smooth(0.35, 0.7, c) * (0.25 + 0.75 * smooth(0.4, 0.7, fb)) * (0.55 + 0.45 * (1 - smooth(0, 250, d))) * (1 - smooth(0.3 * L, L, d));
    }
    /* its skins: the top's bitten by the billows' lobes (both samples, as its relief) as deep as DERO of its relief and
       skin, rounded heads with clefts between, the base's plain; and thinned to nothing over the last half of its edge's
       range before a break. (Cloud shape) The lobes bite half its depth at most: where a sheet thins to its edge they
       bit through it, and a 25 % altostratus covered 22 % */
    const dd = tl - bl, sT = clamp(SHP.DSKT * dd, 8, SHP.DSKTM), sB = clamp(SHP.DSKB * dd, 4, SHP.DSKBM), cut = Math.min(SHP.DERO * (rel + sT), 0.5 * dd), wn = s[6] + s[7];
    let dn = smooth(th, th + 0.5 * edg, me) * smooth(0, 1, (h - bl) / sB);
    if (tl - h < sT + cut) {
      const kl = SHP.DLOB, zl = (h - base) * s[4] * kl;
      const b3 = (s[6] * bm(tri(N.billow, NB, ax * kl + s[8], ay * kl + s[9], zl + s[12])) + s[7] * bm(tri(N.billow, NB, ax * kl + s[10], ay * kl + s[11], zl + s[13]))) / Math.max(1e-6, wn);
      dn *= smooth(0, 1, (tl - h - cut * (1 - b3)) / sT);
    }
    return dn;
  }
  /* The shape's twin for the card (GLSL ES 3.00), line for line the functions above, its constants written from SHP so the
     two cannot part. A renderer includes it in its fragment shader and gives it:
       uSkyBillow, uSkyDetail   shapeNoise().billow and .detail as 3D textures (R8, REPEAT, LINEAR, no mipmaps)
       uSkyLw, uSkyLwN          the field's cells' water by height above their base (field.shape.lw, every 200 m, four to a
                                vec4, at most 128) and how many
     and calls skyCellDensity(rel, h, S0..S3) with a cell's numbers (cells(): shape) and rel the point less the cell's
     middle in the battle's own frame (m east and north of the place), skyCellBeta(h, S0, S3) for the extinction there
     (times the density), and skyDeckDensity(q, h, m, K0..K6) with a deck's numbers (field.deckShape), q the point in the
     place's planet frame (the jacobian's, as the decks' pattern reads) and m its pattern's value there (the bake's or
     mask's): a share of the deck's beta, 0 in its breaks. */
  const gf = (x        )         => Number.isInteger(x) ? x.toFixed(1) : String(x);
  const SHAPE_GLSL = `
// ---- CinderSky's cloud shape (sky.ts SHAPE_GLSL): the twin of sky.ts cellDens and deckDens, the same maths and constants ----
uniform highp sampler3D uSkyBillow;
uniform highp sampler3D uSkyDetail;
uniform vec4 uSkyLw[32];
uniform float uSkyLwN;
const float SKY_TILE=${gf(SHP.TILE)},SKY_DTILE=${gf(SHP.DTILE)},SKY_LOBE=${gf(SHP.LOBE)},SKY_ERO=${gf(SHP.ERO)},SKY_WTOP=${gf(SHP.WTOP)},SKY_WBASE=${gf(SHP.WBASE)},SKY_DET=${gf(SHP.DET)},SKY_DECAY=${gf(SHP.DECAY)},SKY_EDGE=${gf(SHP.EDGE)},SKY_EDGEK=${gf(SHP.EDGEK)},SKY_EDGEM=${gf(SHP.EDGEM)},SKY_DZ=${gf(DZ)};
const float SKY_BLO=${gf(SHP.BLO)},SKY_BHI=${gf(SHP.BHI)},SKY_TUR=${gf(SHP.TUR)},SKY_TURK=${gf(SHP.TURK)},SKY_DSKT=${gf(SHP.DSKT)},SKY_DSKTM=${gf(SHP.DSKTM)},SKY_DSKB=${gf(SHP.DSKB)},SKY_DSKBM=${gf(SHP.DSKBM)},SKY_DLOB=${gf(SHP.DLOB)},SKY_DERO=${gf(SHP.DERO)};
const float SKY_FA=${gf(SHP.FA)},SKY_FAD=${gf(SHP.FAD)},SKY_FC=${gf(SHP.FC)},SKY_FMAX=${gf(SHP.FMAX)},SKY_NBM=${gf(SHP.NBM)},SKY_NBS=${gf(SHP.NBS)},SKY_NDM=${gf(SHP.NDM)},SKY_NDS=${gf(SHP.NDS)},SKY_CL0=${gf(SHP.CL0)},SKY_CL1=${gf(SHP.CL1)};
float skySmooth(float a,float b,float x){float k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}
float skyFineB(vec3 x){return SKY_FA*clamp((textureLod(uSkyBillow,x,0.).r-SKY_NBM)/SKY_NBS,-SKY_FC,SKY_FC);}
float skyFineD(vec3 x){return SKY_FAD*clamp((textureLod(uSkyDetail,vec3(3.*x.x+.11,3.*x.z+.47,3.*x.y+.83),0.).r-SKY_NDM)/SKY_NDS,-SKY_FC,SKY_FC);}
float skyDeckFine(vec2 q,float h,float m,float th,vec4 K1,vec4 K4,vec4 K5){
 float k=K4.x,w=h*k,w0=K1.z,w1=K1.w,f=0.;
 vec3 x0=vec3(q*k+K4.yz,w),x1=vec3(q*k+K5.xy,w+.5);
 if(w0>1e-4)f+=w0*skyFineB(x0);
 if(w1>1e-4)f+=w1*skyFineB(x1);
 float reach=(w0+w1)*SKY_FAD*SKY_FC;
 if(m+f>th+K4.w+reach||m+f<th-reach)return clamp(f,-SKY_FMAX,SKY_FMAX);
 if(w0>1e-4)f+=w0*skyFineD(x0);
 if(w1>1e-4)f+=w1*skyFineD(x1);
 return clamp(f,-SKY_FMAX,SKY_FMAX);}
float skyBm(float b){return clamp((b-SKY_BLO)/(SKY_BHI-SKY_BLO),0.,1.);}
float skyCellDensity(vec2 rel,float h,vec4 S0,vec4 S1,vec4 S2,vec4 S3){
 float base=S0.z,top=S0.w,D=top-base;
 if(h<base||h>=top||D<=0.)return 0.;
 float u=(h-base)/D,r=S1.x,ls=S1.y,dh=length(rel);
 float pr=u<.4?.86+.14*skySmooth(0.,.18,u):sqrt(max(0.,1.-((u-.4)/.6)*((u-.4)/.6)));
 float gap=r*pr-dh;
 bool anv=S1.w>1.5&&u>.8;
 float w=anv?SKY_WBASE:SKY_WBASE+(SKY_WTOP-SKY_WBASE)*skySmooth(0.,1.,u),lob=SKY_LOBE*ls,dk=S1.z*SKY_DECAY;
 if(u>.3&&dh<r){
  float dm=.6*sqrt(1.-(dh/r)*(dh/r)),g0=base+D*(.4+dm*(1.-SKY_TUR))-h,gv=g0;
  if(min(gap,g0)<=(SKY_ERO+w+dk)*lob){float T=skyBm(textureLod(uSkyBillow,vec3(rel*(S2.w*SKY_TURK)+S2.yx,S2.z+.37),0.).r);gv=base+D*(.4+dm*(1.-SKY_TUR*(1.-T)))-h;}
  gap=min(gap,gv);}
 if(anv){float ga=min(2.5*r*skySmooth(.8,.9,u)-dh,top-h);gap=max(gap,ga);}
 if(gap<=0.)return 0.;
 float sv=gap/lob-dk;
 if(sv>SKY_ERO+w)return 1.;
 float hb=h-base;
 float e=sv-SKY_ERO*(1.-skyBm(textureLod(uSkyBillow,vec3(rel,hb)*S2.w+S2.xyz,0.).r));
 if(e<=0.)return 0.;
 float k=min(1.,e/w),dn=k*k*(3.-2.*k);
 if(dn<1.){float kd=S2.w*(SKY_TILE/SKY_DTILE),Dn=textureLod(uSkyDetail,vec3(rel,hb)*kd+S3.xyz,0.).r,Dm=1.-Dn+(2.*Dn-1.)*skySmooth(.1,.6,u);
  dn=max(0.,(dn-SKY_DET*Dm)/(1.-SKY_DET*Dm));}
 return dn;}
float skyLw(float hb){float f=clamp(hb/SKY_DZ,0.,uSkyLwN-1.);int i=int(f),j=min(i+1,int(uSkyLwN)-1);
 float a=uSkyLw[i>>2][i&3],b=uSkyLw[j>>2][j&3];return a+(b-a)*(f-float(i));}
float skyCellBeta(float h,vec4 S0,vec4 S3){return S3.w*max(1e-5,skyLw(h-S0.z));}
vec2 skyDeckA(vec2 q,vec4 K1,vec4 K3,vec4 K6){if(K3.w>.5){vec2 e=dot(K6.xy,K6.xy)>1e-18?normalize(K6.xy):vec2(1.,0.);q=vec2(dot(q,e),e.x*q.y-e.y*q.x);}return vec2(q.x*K1.x,q.y*K1.x*K1.y);}
vec2 skyFallShift(float h,vec4 K0,vec4 K3,vec4 K6){if(K3.w<.5)return vec2(0.);float d=max(0.,K0.y-h);return K6.xy*(d*d);}
float skyDeckDensity(vec2 q,float h,float m,vec4 K0,vec4 K1,vec4 K2,vec4 K3,vec4 K4,vec4 K5,vec4 K6){
 float th=K3.z;bool fib=K3.w>.5;if(m<(fib?th:th-SKY_FMAX))return 0.;
 float base=K0.x,top=K0.y,rel=K0.z,relB=K0.w,edg=K4.w,edk=K5.z,cel=K5.w,mid=.5*(base+top);
 if(h<base-relB||h>top+rel)return 0.;
 if(!fib&&m>=th+SKY_FMAX+edg&&h<=mid+(top-rel-mid)*(1.-cel)-SKY_DSKTM-SKY_DERO*(rel+SKY_DSKTM)&&h>=mid-(mid-base-relB)*(1.-cel)+SKY_DSKBM)return 1.;
 vec2 a=skyDeckA(q,K1,K3,K6);
 float me=fib?m:m<th+SKY_FMAX+edg?m+skyDeckFine(q,h,m,th,K1,K4,K5):m;
 if(me<th)return 0.;
 float ed=skySmooth(th,th+edg,me);
 float c0=textureLod(uSkyBillow,vec3(a+K2.xy,K3.x),0.).r,c1=textureLod(uSkyBillow,vec3(a+K2.zw,K3.y),0.).r;
 if(!fib){c0=skyBm(c0);c1=skyBm(c1);}
 float c=.5+K1.z*(c0-.5)+K1.w*(c1-.5);
 float ph=1.-cel*(1.-skySmooth(SKY_CL0,SKY_CL1,c));
 float k=(1.-edk)*(1.-ed),t0=mid+(top+rel*(2.*c-1.)-mid)*ph,b0=mid-(mid-base+relB*(2.*c-1.))*ph,cap=edk>.2?SKY_EDGEM:1e9;
 float tl=t0-min(k*(t0-mid),cap),bl=b0+min(k*(mid-b0),cap);
 if(h<bl||h>tl||tl-bl<1.)return 0.;
 if(fib){vec2 g0=a+K2.xy,g1=a+K2.zw;float d=top-h,L=K6.z,f0=textureLod(uSkyDetail,vec3(2.*g0.x+.13,15.*g0.y,2.*g0.y+g0.x+.37),0.).r,f1=textureLod(uSkyDetail,vec3(2.*g1.x+.53,15.*g1.y,2.*g1.y+g1.x+.71),0.).r;
  float fb=.5+K1.z*(f0-.5)+K1.w*(f1-.5);
  return 2.*skySmooth(.35,.7,c)*(.25+.75*skySmooth(.4,.7,fb))*(.55+.45*(1.-skySmooth(0.,250.,d)))*(1.-skySmooth(.3*L,L,d));}
 float dd=tl-bl,sT=clamp(SKY_DSKT*dd,8.,SKY_DSKTM),sB=clamp(SKY_DSKB*dd,4.,SKY_DSKBM),cut=min(SKY_DERO*(rel+sT),.5*dd),wn=K1.z+K1.w;
 float dn=skySmooth(th,th+.5*edg,me)*skySmooth(0.,1.,(h-bl)/sB);
 if(tl-h<sT+cut){
  float zl=(h-base)*K1.x*SKY_DLOB;vec2 al=a*SKY_DLOB;
  float b3=(K1.z*skyBm(textureLod(uSkyBillow,vec3(al+K2.xy,zl+K3.x),0.).r)+K1.w*skyBm(textureLod(uSkyBillow,vec3(al+K2.zw,zl+K3.y),0.).r))/max(1e-6,wn);
  dn*=skySmooth(0.,1.,(tl-h-cut*(1.-b3))/sT);}
 return dn;}
`;

  /* ---- a place's cloud to read through ---------------------------------------------------------------------------------- */
  /* One place's column at the minute and its cloud, read anywhere near it: at(lat, lon, h, t?) and atXY(x, y, h, t?) (x
     east and y north of the place, m) give {cloud (1 inside, 0 not), kind, lwc (kg/m3), beta (the extinction, 1/m: a
     line of sight keeps e^(-sum of beta ds))}; cells(radiusKm, t?) the cumulus near the place in the same frame; above(h)
     the cloud above a height, as a mean (its cover and vertical optical depth) for the light. A battle keeps one field
     (its place) and reads the minute's: so its renderer and its men's eyes see the same cloud. Positions use the time
     given (t, world seconds), the column the minute's. */
  /* the ensemble of the column at a place every five minutes (slot k: world time 300 k), kept: what a cell born then
     rose from (eachCell), the same whoever asks and whenever */
  const ENSK = new Map                    ();
  function ensOf(lat        , lon        , k        )             {
    const key = lat + ':' + lon + ':' + k;
    const E = ENSK.get(key);
    if (E !== undefined) return E;
    const cv = cloudsOf(build(lat, lon, k * ENS_SLOT, true)).conv, v             = cv ? cv.ens : null;
    ENSK.set(key, v);
    if (ENSK.size > 1000) ENSK.delete(ENSK.keys().next().value          );
    return v;
  }
  function makeField(c     , lat0        , lon0        , tm        )      {
    const cl = cloudsOf(c), lays          = cl.layers, deck = lays.filter((l) => !l.cells), cu = lays.find((l) => l.cells) || null;
    const cos0 = DM.cos(lat0 * RAD), lw           = cl.conv ? cl.conv.lw : [], X0 = gX(lat0, lon0), Y0 = gY(lat0), wb = cl.conv ? cl.conv.wb : 2, PVX = Math.round(X0 / 2e5) * 2e5, PVY = Math.round(Y0 / 2e5) * 2e5;
    const ens = new Map                    ();
    const kin = new Map                                    ();
    const G = { at: (k        )             => { let E = ens.get(k); if (E === undefined) { E = ensOf(lat0, lon0, k); ens.set(k, E); } return E; },
      kin: (k        )                             => { let q = kin.get(k); if (!q) { q = kindsAt(G.at(k)); kin.set(k, q); } return q; } };
    /* (the kinds the cells living this minute were born as: those any slot of a life back raised) */
    const kinds = cu ? kindsOver(G, tm + 60) : [];
    /* the highest a cell of this minute can stand: its base and the tallest member of the ensembles its living cells were
       born of (a life back, the longest of its kinds') */
    let hiC = NaN;
    const cuHi = ()         => {
      if (hiC === hiC) return hiC;
      let L = 0; for (const k of kinds) if (k.K.L > L) L = k.K.L;
      let D = cu ? cu.top - cu.base : 0;
      for (let k = Math.floor((tm - L) / ENS_SLOT) - 1; k <= Math.floor((tm + 60) / ENS_SLOT) + 1; k++) { const E = G.at(k); if (E && E.Dmax > D) D = E.Dmax; }
      hiC = cu ? cu.base + D : -Infinity;
      return hiC;
    };
    const DS = deck.map(() => ({ t: NaN, s: new Array(DSN)             })), CS           = new Array(16), FSH = [0, 0];
    /* a cell's shape is read in metres east and north of its middle, in the battle's own frame about the place (x =
       (lon - lon0) 111,320 cos(lat0), y = (lat - lat0) 111,200, as atXY and cells() have it), so the sight here and the
       drawing (which works in that frame) read one outline; and it is looked for in the planet's frame as far out as the
       frame's shear stretches a circle (the shear's larger singular value, (k + sqrt(k^2 + 4)) / 2, k = lon sin(lat) in
       radians: 1.2 at the Vir) */
    const sw = (() => { const k = Math.abs(wrap180(lon0) * RAD * DM.sin(lat0 * RAD)); return 1.02 * (k + Math.sqrt(k * k + 4)) / 2; })();
    const KX = 111320 * cos0;
    const pt = (X        , Y        , la        , lo        , h        , t        , o     )      => {
      o.cloud = 0; o.kind = null; o.lwc = 0; o.beta = 0;
      for (let i = 0; i < deck.length; i++) {
        const l = deck[i];
        if (h < l.base - l.relB || h > l.top + l.rel) continue;
        const fib = rlfOf(l).fib > 0.5, th = deckThr(l, fib);
        const S = DS[i]; if (S.t !== t) { deckShape(l, t, 0, 0, S.s, PVX, PVY); S.t = t; }
        /* (Cloud shape: a cirrus's ice read where it came from, its head up the shear: fallShift) */
        let Xd = X, Yd = Y;
        if (fib) { fallShift(S.s, h, FSH); Xd += FSH[0]; Yd += FSH[1]; }
        const m = mask(l, Xd, Yd, t);
        /* (Cloud shape: a break's ragged edge can reach FMAX of the pattern's range into the coarse break) */
        if (m < (fib ? th : th - SHP.FMAX)) continue;
        /* (deckDens says where a deck is whole without reading its noise; the sight asks it everywhere, so the sight is the
           density to the bit: until 7.53 the sight took a deck's top skin as whole where the drawing thinned it) */
        const d = deckDens(S.s, Xd, Yd, h, m);
        if (d <= 0) continue;
        o.cloud = 1; o.beta += l.beta * d; if (l.lwc > o.lwc) { o.lwc = l.lwc; o.kind = l.kind; }
      }
      if (cu && h >= cu.base && h < cuHi()) eachCell(cu, kinds, X, Y, 0, t, G, sw, (q) => {
        if (h >= q.top) return;
        const lac = q.Y / (RE * RAD), loc = q.X / (RE * RAD * DM.cos(lac * RAD)), dx = wrap180(lo - loc) * KX, dy = (la - lac) * 111200, lim = q.r * (q.kind === 'cb' ? 2.5 : 1);
        if (dx * dx + dy * dy >= lim * lim) return;
        cellShape(q, 0, 0, wb, CS);
        const dn = cellDens(CS, dx, dy, h); if (dn <= 0) return;
        const fi = (h - q.base) / DZ, i = Math.min(lw.length - 1, Math.floor(fi)), lwh = Math.max(1e-5, lw[i] + ((lw[Math.min(lw.length - 1, i + 1)] || 0) - lw[i]) * (fi - i)), w = lwh * q.fade * dn;
        o.cloud = 1; o.beta += CS[15] * lwh * dn; if (w > o.lwc) { o.lwc = w; o.kind = q.kind; }
      });
      return o;
    };
    let bandC                             ;
    /* (Rough air aloft) the cells' turbulence (EDR^3, m^2/s^3) at the heights hs (m ASL) over a point at time t, into o */
    const turbCol = (lat        , lon        , hs                   , t        , o                         )                          => {
      for (let k = 0; k < hs.length; k++) o[k] = 0;
      if (!cu || !RP('cells') || !kinds.length) return o;
      eachCell(cu, kinds, gX(lat, lon), gY(lat), (key        ) => CT.REACH[key], t, G, sw, (q) => {
        const e0 = cellEps(q); if (e0 <= 0) return;
        const lac = q.Y / (RE * RAD), loc = q.X / (RE * RAD * DM.cos(lac * RAD)), dx = wrap180(lon - loc) * KX, dy = (lat - lac) * 111200, d = Math.sqrt(dx * dx + dy * dy);
        const lz = CT.LZ * (q.topMax - q.base), ls = Math.max(50, CT.LH * q.rs), rt = q.r * (q.kind === 'cb' ? 2.5 : 1);
        for (let k = 0; k < hs.length; k++) {
          const h = hs[k];
          let f        ;
          if (h >= q.top) f = DM.exp(-(h - q.top) / lz - Math.max(0, d - rt) / ls);
          else if (h < q.base) f = DM.exp(-(q.base - h) / lz - Math.max(0, d - q.r) / ls);
          else { const R = cellR(q, h); f = d <= R ? 1 : DM.exp(-(d - R) / ls); }
          o[k] += e0 * f;
        }
      });
      return o;
    };
    return {
      lat: lat0, lon: lon0, t: tm, clouds: cl, column: c, turbCol,
      turb: (lat        , lon        , h        , t         ) => { TB1[0] = h; return turbCol(lat, lon, TB1, t ?? tm, TO1)[0]; },
      at: (lat        , lon        , h        , t         , o      ) => pt(gX(lat, lon), gY(lat), lat, lon, h, t ?? tm, o || {}),
      atXY: (x        , y        , h        , t         , o      ) => { const la = lat0 + y / 111200, lo = lon0 + x / KX; return pt(gX(la, lo), gY(la), la, lo, h, t ?? tm, o || {}); },
      /* the cells near the place, each with its shape's numbers in the place's frame (cellShape: for the drawing's twin);
         (Cloud shape) byKind: the reach (km) of each kind by its key where it is not radiusKm (a renderer lists a field's
         towers further than its small cumulus: a cumulonimbus 100 km off stands 5 degrees over the horizon) */
      cells: (radiusKm        , t         , byKind                         ) => {
        const out        = []; if (!cu) return out;
        const tt = t ?? tm;
        eachCell(cu, kinds, X0, Y0, byKind ? (key        ) => (byKind[key] ?? radiusKm) * 1000 : radiusKm * 1000, tt, G, sw, (q) => {
          const la = q.Y / (RE * RAD), lo = q.X / (RE * RAD * DM.cos(la * RAD)), x = wrap180(lo - lon0) * KX, y = (la - lat0) * 111200;
          out.push({ kind: q.kind, id: q.id, x, y, lat: la, lon: lo, base: q.base, top: q.top, topMax: q.topMax, r: q.r, rs: q.rs, phase: q.phase, fade: q.fade, dec: q.dec, age: q.age,
            rain: q.rain, anvil: q.kind === 'cb' ? 2.5 * q.r : 0, shape: cellShape(q, x, y, wb) });
        });
        return out;
      },
      /* the heights the cloud may lie between (m ASL): the decks with their relief, the cells to the tallest that can
         stand this minute; for a line through it to walk only what it must */
      band: () => {
        if (bandC !== undefined) return bandC;
        let lo = Infinity, hi = -Infinity;
        for (const l of lays) {
          if (!(l.cover > 0.005 && l.top > l.base)) continue;
          const b = l.cells ? l.base : l.base - l.relB, tp = l.cells ? Math.max(l.top, cuHi()) : l.top + l.rel;
          if (b < lo) lo = b; if (tp > hi) hi = tp;
        }
        bandC = lo < hi ? [lo, hi] : null;
        return bandC;
      },
      /* for the drawing: a deck's shape's numbers at time t in the place's frame (deckShape), and the cells' water by
         height (kg/m3 every DZ m above the cumulus base: the GLSL twin's uSkyLw) */
      deckShape: (l       , t         ) => deckShape(l, t ?? tm, X0, Y0, undefined, PVX, PVY),
      /* (Cloud shape) the small cumulus's share of the field's cover, for a renderer's stand-in past the cells it lists
         (the bigger kinds it lists to their own reach, cells()) */
      standIn: cu ? (() => { const k = cellKinds(cu).find((x) => x.key === 'cu'); return { cover: k ? k.cov : 0 }; })() : null,
      shape: { X0, Y0, lw: Float32Array.from(lw.length ? lw : [0]), dz: DZ, wb },
      above: (h        ) => {
        let clr = 1, tau = 0;
        for (const l of lays) { if (l.top <= h) continue; const f = (l.top - Math.max(l.base, h)) / Math.max(1, l.top - l.base); clr *= 1 - l.cover; tau += l.cover * l.tau * f; }
        return { cover: 1 - clr, tau };
      },
      /* a deck's pattern at a point, and the level it must reach to be cloud there: for a renderer drawing the same breaks */
      mask: (l       , lat        , lon        , t         ) => mask(l, gX(lat, lon), gY(lat), t ?? tm), thr
    };
  }
  const FIELDS                          = [];
  function field(lat        , lon        , t        )      {
    const m = Math.floor(t / 60) * 60, k = lat + ':' + lon + ':' + m;
    for (const e of FIELDS) if (e.k === k) return e.F;
    const F = makeField(build(lat, lon, m, true), lat, lon, m);
    FIELDS.unshift({ k, F }); if (FIELDS.length > 6) FIELDS.pop();
    return F;
  }
  /* in cloud or not at a point, from the field of the nearest place on a 0.05-degree grid (some 5 km): for a reader with
     no place of its own; a battle reads its own field */
  const snap = (x        )         => Math.round(x * 20) / 20;
  function cloudAt(lat        , lon        , h        , t        , o      )      { return field(snap(lat), snap(lon), t).at(lat, lon, h, t, o); }
  /* The air's water at a height of a built column: {T, p (as read() gives them), e (Pa), td (K), rh (0..1), q (kg/kg)},
     the boundary layer's vapour mixed through it, the free air's humidity above, and in a layer's band the mean of its
     saturated share (its cover) and the air between */
  function humidOf(c     , h        , o      )      {
    const r = o || { T: 0, p: 0, e: 0, td: 0, rh: 0, q: 0 };
    const z = Math.max(0, h - c.site.elev), hh = c.site.elev + z, Tf = tFree(c, hh), fo = c.local ? c.fohn : null;
    let T = Tf + tGround(c, z); if (fo && z < fo.D) T += fo.dT * (1 - z / fo.D);
    const p = pFree(c, hh) * DM.exp(G * warmth(c, z) / (RD * Tf * Tf)), es = esat(T);
    let e = eEnv(c, hh, T, p);
    for (const l of cloudsOf(c).layers) if (hh >= l.base && hh <= l.top && es > e) e += (es - e) * l.cover;
    e = Math.min(e, es);
    r.T = T; r.p = p; r.e = e; r.td = tdOf(e); r.rh = e / es; r.q = qOf(e, p);
    return r;
  }
  /* (read at the minute: the air's water does not change within one, and a voice asking a few times a second pays for
     a column once a minute) */
  function humid(lat        , lon        , h        , t        , o      )      { return humidOf(ctxFor(lat, lon, Math.floor(t / 60) * 60, true), h, o); }
  function clouds(lat        , lon        , t        )      { return cloudsOf(ctxFor(lat, lon, t, true)); }
  function cover(lat        , lon        , t        )         { return cloudsOf(ctxFor(lat, lon, t, true)).cover; }
  function cells(lat        , lon        , t        , radiusKm        )        { return field(lat, lon, t).cells(radiusKm, t); }
  /* the cloud in plain words, for a card */
  function cloudWhy(c     )           {
    const cl = cloudsOf(c), out           = [], km = (h        )         => ((h - c.site.elev) / 1000).toFixed(1) + ' km';
    out.push('dew point ' + (c.Td0 - 273.15).toFixed(1) + ' °C against the day\'s mean ' + (c.Tm - 273.15).toFixed(1) + ' °C; the free air ' + Math.round(100 * c.rhF) + '% humid (' + (Math.abs(c.wE) < 5e-5 ? 'still' : (c.wE >= 0 ? 'rising ' : 'sinking ') + Math.abs(c.wE * 1000).toFixed(1) + ' mm/s') + ')');
    if (!cl.layers.length) out.push('no cloud');
    for (const l of cl.layers) {
      const K = KINDS[l.kind];
      out.push(K.name + ' ' + km(l.base) + ' to ' + km(l.top) + ', ' + Math.round(100 * l.cover) + '%' + (l.cells && cl.conv ? ' (the condensation level of the ground\'s air, ' + (cl.conv.t0 - cl.conv.td).toFixed(1) + ' K of dew-point depression; topped where the parcel\'s buoyancy runs out)' : '') + (l.rain > 0.05 ? ', ' + l.rain.toFixed(1) + ' mm/h' : ''));
    }
    return out;
  }

  /* ---- the public face --------------------------------------------------------------------------------------------- */
  /* a few columns kept, by place, minute and kind: a battle, a card or a test asking again pays nothing */
  const KEPT                          = [];
  function ctxFor(lat        , lon        , t        , local         )      {
    const k = lat + ':' + lon + ':' + t + ':' + (local ? 1 : 0);
    for (const e of KEPT) if (e.k === k) return e.c;
    const c = build(lat, lon, t, local);
    KEPT.unshift({ k, c }); if (KEPT.length > 8) KEPT.pop();
    return c;
  }
  /* (Rough air aloft) The air at a point: the column's, and with its local air the turbulence of the cumulus cells near
     it, read from the place's own field (field(): the cloud a battle standing there sees), added as EDR^3 */
  const TB1 = [0], TO1 = [0];
  const hasCells = (c     )          => RP('cells') && cloudsOf(c).layers.some((l       ) => l.cells);
  function at(lat        , lon        , h        , t        , out      , opts      )      {
    const local = !(opts && opts.local === false), c = ctxFor(lat, lon, t, local), r = read(c, h, out);
    if (local && hasCells(c)) { const e3 = field(lat, lon, t).turb(lat, lon, Math.max(h, c.site.elev), t); if (e3 > 0) r.edr = DM.cbrt(r.edr * r.edr * r.edr + e3); }
    return r;
  }
  /* The heights a sounding is read at by default (m above the ground): close together near it, wider aloft. */
  const HEIGHTS = [10, 25, 50, 100, 150, 200, 300, 400, 500, 700, 850, 1000, 1250, 1500, 1750, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500, 6000, 7000, 8000,
    9000, 10000, 11000, 12000, 13000, 14000, 15000, 16000, 17000, 18000, 20000, 22000, 25000, 30000];
  function column(lat        , lon        , t        , heights           , opts      )      {
    const c = build(lat, lon, t, !(opts && opts.local === false));
    const hs = heights || HEIGHTS, levels        = [], hu = { T: 0, p: 0, e: 0, td: 0, rh: 0, q: 0 };
    /* (Rough air aloft: the cells' turbulence over the place, as at() reads it) */
    const ct = !(opts && opts.local === false) && hasCells(c) ? field(lat, lon, t).turbCol(lat, lon, hs.map((z) => c.site.elev + z), t, new Array(hs.length)) : null;
    for (let i = 0; i < hs.length; i++) {
      const z = hs[i], a = read(c, c.site.elev + z); humidOf(c, c.site.elev + z, hu);
      const e3 = a.edr * a.edr * a.edr, edr = ct && ct[i] > 0 ? DM.cbrt(e3 + ct[i]) : a.edr;
      /* (Rough air aloft) what makes it, for the card: the cumulus where their turbulence is the most of it, a breaking
         wave where the free wave makes the air more than half as rough again as it would be without it, else the air's
         own (the ground's, the day's, the shear's: the card tells those apart) */
      let why = ct && ct[i] > e3 ? 'cells' : 'air';
      if (why === 'air' && WQ[0] && RP('wave')) { const P0 = RA.parts; RA.parts = Object.assign({}, P0, { wave: false }); const b = read(c, c.site.elev + z); RA.parts = P0; if (e3 > 1.5 * b.edr * b.edr * b.edr) why = 'wave'; read(c, c.site.elev + z); }
      levels.push({ h: c.site.elev + z, agl: z, T: a.T, p: a.p, rho: a.rho, u: a.u, v: a.v, w: a.w, edr, ri: a.ri, td: hu.td, rh: hu.rh, why });
    }
    const out      = { lat: c.lat, lon: c.lon, t, ground: c.site.elev, water: c.site.water, zi: c.zi, tp: c.H, Ttp: c.TH, psl: c.psl, levels, jet: jetOf(c), clouds: cloudsOf(c), ctx: c };
    if (!(opts && opts.why === false)) { out.why = why(c); out.named = namedOf(c); }
    return out;
  }
  /* the 10 m wind: {u, v (m/s east, north), ms, dir (where it blows from, degrees), hPa} */
  const A10      = { T: 0, p: 0, rho: 0, u: 0, v: 0, w: 0, edr: 0, agl: 0, ri: 0 };
  function wind10(lat        , lon        , t        , opts      )      {
    const c = ctxFor(lat, lon, t, !(opts && opts.local === false));
    const a = read(c, c.site.elev + 10, A10);
    return { u: a.u, v: a.v, ms: hyp(a.u, a.v), dir: fromDeg(a.u, a.v), hPa: c.psl / 100 };
  }
  /* The wind at 10 m over open water (the ship's own sea), as atlas-time.ts's seaWind has given it since 7.37: the speed
     held under 35 m/s (EST, as there), the direction it blows from, the sea-level pressure. A ship off a coast feels the
     sea and land breezes too. */
  function seaWind(lat        , lon        , t        )      {
    const c = build(lat, lon, t, true, SEA_CTX, true);
    /* (open water: a ship's own sea, even where the planet's degree or the sheet's cell calls the place land) */
    if (!c.site.water) { c.site.water = true; c.site.elev = 0; c.r = R_SEA * (1 + 2 * (1 - c.fq)); c.z0 = 2e-4; c.ugr = c.G0x; c.vgr = c.G0y; frict(c, R_SEA, season(t)); c.ueq0 = c.ufr; c.veq0 = c.vfr; c.zi = 700; c.zs = 70; }
    const a = read(c, c.site.elev + 10, A10);
    let u = a.u, v = a.v; const sp = hyp(u, v), cap = Math.min(1, 35 / Math.max(1e-6, sp)); u *= cap; v *= cap;
    return { windMs: Math.round(hyp(u, v) * 10) / 10, windDir: Math.round(fromDeg(u, v)) % 360, hPa: Math.round(c.psl / 10) / 10 };
  }
  const SEA_CTX = newCtx();
  function slp(lat        , lon        , t        )         {
    const se = season(t), P = planet(); sysField(lat, lon, t, SO);
    const cp = P ? pBil(P.shareP, lat, lon) : 0;
    return belts(lat, se.ds, cp, lon, t) + (P ? thermalP(lat, cp, se) : 0) + SO[0];
  }

  /* ---- the map's levels, grids and jets --------------------------------------------------------------------------------- */
  const LEVELS = [
    { key: '10m', name: '10 m', agl: 10, h: 10 },
    { key: '850', name: '850 hPa', p: 85000, h: 1500 },
    { key: '500', name: '500 hPa', p: 50000, h: 5500 },
    { key: '250', name: '250 hPa', p: 25000, h: 10400 }
  ];
  function levelHeight(c     , L     )         { return L.p ? Math.max(c.site.elev + 10, heightOfP(c, L.p)) : c.site.elev + (L.agl || 10); }
  /* A gridded sample of the wind at a level, kept per world hour: the globe every 5 degrees (75 S to 75 N) from the
     large-scale sky, or the Vir sheet every 20 km with its local winds. {region, level, hour, n, lat[], lon[], x[]?, y[]?,
     u[], v[], ms[], h[]} */
  const GRIDS = new Map             ();
  /* (the map's fields take a budget in milliseconds: what is not done in it is kept half-made under its key, its place
     in the work with it, and null is answered until a later call finishes it; the numbers are the same however the work
     was cut, since each point is its own column) */
  const clock = ()         => root.performance && root.performance.now ? root.performance.now() : Date.now();
  function grid(level        , t        , region         , budget         )      {
    const reg = region || 'world', L = LEVELS.find((q) => q.key === level) || LEVELS[0], hour = Math.floor(t / HOUR), key = reg + '|' + L.key + '|' + hour;
    let out = GRIDS.get(key);
    if (out && !out.work) return out;
    if (!out) {
      const pts             = [];
      const V = reg === 'vir' ? sheet() : null;
      if (reg === 'vir' && V) { for (let y = V.g.y0 + 10; y < V.g.y1; y += 20) for (let x = V.g.x0 + 10; x < V.g.x1; x += 20) { const [la, lo] = sheetLatLon(V, x, y); pts.push([la, lo, x, y]); } }
      else for (let la = -75; la <= 75; la += 5) for (let lo = -180; lo < 180; lo += 5) pts.push([la, lo]);
      const n = pts.length;
      out = { region: reg, level: L.key, hour, n, lat: new Float32Array(n), lon: new Float32Array(n), u: new Float32Array(n), v: new Float32Array(n), ms: new Float32Array(n), h: new Float32Array(n) };
      if (reg === 'vir') { out.x = new Float32Array(n); out.y = new Float32Array(n); }
      out.work = { pts, i: 0, c: newCtx(), a: { T: 0, p: 0, rho: 0, u: 0, v: 0, w: 0, edr: 0, agl: 0, ri: 0 } };
      if (GRIDS.size > 48) GRIDS.clear();
      GRIDS.set(key, out);
    }
    const wk = out.work, th = hour * HOUR, c      = wk.c, a      = wk.a, t0 = budget != null ? clock() : 0;
    while (wk.i < out.n) {
      const i = wk.i++, [la, lo] = wk.pts[i];
      build(la, lo, th, reg === 'vir', c);
      const h = levelHeight(c, L);
      read(c, h, a);
      out.lat[i] = la; out.lon[i] = lo; out.u[i] = a.u; out.v[i] = a.v; out.ms[i] = hyp(a.u, a.v); out.h[i] = h;
      if (out.x) { out.x[i] = wk.pts[i][2]; out.y[i] = wk.pts[i][3]; }
      if (budget != null && (wk.i & 15) === 0 && clock() - t0 > budget) return null;
    }
    delete out.work;
    return out;
  }
  /* The jet streams' cores, per world hour: along each 5 degrees of longitude, in each hemisphere, the latitude (every 2
     degrees from 16 to 74) and height (every 500 m from 6 km to 1.5 km above the tropopause, so the winter's polar vortex in
     the stratosphere above is not taken for a jet) of the strongest wind; a core is kept where it blows
     over 25 m/s. {north: [{lon, lat, h, ms, u, v}], south: [...]} */
  const JETS = new Map             ();
  function jets(t        , budget         )      {
    const hour = Math.floor(t / HOUR);
    let out = JETS.get(hour);
    if (out && !out.work) return out;
    if (!out) {
      out = { hour, north: [], south: [], work: { k: 0, c: newCtx() } };
      if (JETS.size > 24) JETS.clear();
      JETS.set(hour, out);
    }
    /* (the work is the 144 meridians, the northern hemisphere's first, each one's whole search at once) */
    const wk = out.work, th = hour * HOUR, c      = wk.c, t0 = budget != null ? clock() : 0;
    while (wk.k < 144) {
      const k = wk.k++, hemi = k < 72 ? 1 : -1, lo = -180 + (k % 72) * 5;
      let best      = null;
      for (let la = 16; la <= 74; la += 2) {
        build(hemi * la, lo, th, false, c);
        for (let h = 6000; h <= Math.min(16000, c.H + 1500); h += 500) { freeWind(c, h, FW); const ms = hyp(FW[0], FW[1]); if (!best || ms > best.ms) best = { lon: lo, lat: hemi * la, h, ms, u: FW[0], v: FW[1] }; }
      }
      if (best && best.ms > 25) (hemi > 0 ? out.north : out.south).push(best);
      if (budget != null && clock() - t0 > budget) return null;
    }
    delete out.work;
    return out;
  }

  /* ---- names and reasons --------------------------------------------------------------------------------------------- */
  /* The named winds at a column. Physical names are names; a name a people of this world give a local wind is a PROPOSAL
     (marked so), taken from the words the game's own peoples already use (the Corridor's tankers are named for the
     steppe's winds): the coast's sea breeze the moryana, the plain's hot dry summer wind the sukhovei, its winter gale
     with snow the buran, and the southern valleys' fohn, where the place names are Romansh, the favugn. */
  function namedOf(c     )        {
    const out        = [], a10 = read(c, c.site.elev + 10), u = a10.u, v = a10.v, ms = hyp(u, v), lat = c.lat, alat = lat < 0 ? -lat : lat;
    const add = (name        , note        , proposal          ) => out.push(proposal ? { name, note, proposal: true } : { name, note });
    const bigMs = hyp(c.G0x - c.Gsx, c.G0y - c.Gsy), thMs = hyp(c.Gtx, c.Gty);
    /* (the doldrums are the calms along the trough itself, where the trades meet and rise, not the whole equator) */
    const doldrums = Math.abs(lat - itcz(c.lon, c.t)) < 4 && ms < 3;
    if (doldrums) add('the doldrums', 'the calms of the equatorial trough');
    else if (alat < 32 && u < -1) add(lat >= 0 ? 'the north-east trades' : 'the south-east trades', 'the easterlies off the subtropical high towards the equatorial trough');
    if (alat > 24 && alat < 40 && ms < 2.5 && c.pSys > -300) add('the horse latitudes', 'the calms under the subtropical high');
    if (alat > 32 && alat < 66 && u > 1) add('the westerlies', 'the mid-latitudes\' westerly drift, round the lows of the storm tracks');
    if (alat > 62 && u < -1) add('the polar easterlies', 'off the polar high');
    /* A monsoon is the land's own season driving the wind: the land's thermal force strong enough to blow on its own
       (its geostrophic wind some 2.5 m/s, at no less than the Coriolis of 10 degrees), at least half the belts', land
       within 1,000 km, and the wind crossing the coast the season's way (onshore to a summer low, offshore from a winter
       high). On the axes of the belts, where their force vanishes, a trace of the land's had named monsoons over open
       ocean thousands of kilometres from any coast. */
    const thV = thMs / Math.max(Math.abs(c.f), 2 * OMEGA * DM.sin(10 * RAD)), onshore = u * c.site.onE + v * c.site.onN;
    if (!doldrums && thV > 2.5 && thMs > 0.5 * bigMs && alat < 42 && Math.abs(c.sC) > 0.3 && Math.abs(c.site.coast) < 1000 && (c.sC > 0 ? onshore > 0.3 * ms : onshore < -0.3 * ms))
      add(c.sC > 0 ? 'the summer monsoon' : 'the winter monsoon', c.sC > 0 ? 'in from the sea to the land\'s summer low' : 'out from the land\'s winter high to the sea');
    if (ms >= 24.5) add('a storm', 'Beaufort 10 or more at 10 m'); else if (ms >= 17.2) add('a gale', 'Beaufort 8 or more at 10 m');
    const J = jetOf(c);
    if (J.ms > 30) add(alat < 38 ? 'the subtropical jet stream' : 'the polar-front jet stream', Math.round(J.ms) + ' m/s at ' + (J.h / 1000).toFixed(1) + ' km');
    if (c.sb && !c.sb.land) { add('a sea breeze', 'the land ' + c.sb.dT.toFixed(1) + ' K warmer than the sea, its front ' + Math.round(c.sb.front) + ' km inland'); if (c.site.fine) add('the moryana', 'PROPOSAL: the Vir coast\'s name for its summer sea breeze', true); }
    if (c.sb && c.sb.land) add('a land breeze', 'the land ' + (-c.sb.dT).toFixed(1) + ' K colder than the sea');
    if (c.slope) add(c.slope.up ? 'an anabatic wind' : 'a katabatic wind', c.slope.up ? 'up the sunlit slopes' : 'the night\'s cold air draining down the slopes');
    if (c.valley) add(c.valley.U > 0 ? 'a valley wind' : 'a mountain wind', c.valley.U > 0 ? 'up the valley by day' : 'down the valley by night');
    if (c.fohn) { add('a fohn', 'over a ridge ' + Math.round(c.fohn.D) + ' m above the place, ' + Math.round(c.fohn.dC) + ' km upwind; the lee ' + c.fohn.dT.toFixed(1) + ' K warmer'); if (c.site.fine && c.site.y < -250) add('the favugn', 'PROPOSAL: the Romansh valleys\' name for their fohn', true); }
    if (c.wave) add(c.wave.trapped ? 'lee waves' : 'mountain waves', (c.wave.lam / 1000).toFixed(1) + ' km long' + (c.wave.trapped && c.wave.W > 2 ? ', with rotors under them' : ''));
    const T2 = tFree(c, c.site.elev) + tGround(c, 2) - 273.15;
    if (!c.site.water && c.site.fine && c.sC > 0.3 && T2 > 25 && ms >= 5 && (!c.day || c.day.kind === 'CLEAR')) add('the sukhovei', 'PROPOSAL: the plain\'s name for a hot dry summer wind', true);
    if (!c.site.water && c.site.fine && c.sC < -0.3 && T2 < -5 && ms >= 12) add('the buran', 'PROPOSAL: the plain\'s name for a winter gale' + (c.day && c.day.kind === 'SNOWFALL' ? ' with snow' : ''), true);
    return out;
  }
  function named(lat        , lon        , t        )        { return namedOf(build(lat, lon, t, true)); }
  /* The named winds where they blow, for the map, per world hour: on the globe every 10 degrees from 70 S to 70 N from the
     large-scale sky (its belts, monsoons, gales and jets: a sea breeze is no business of a 10-degree grid), on the Vir
     sheet every 40 km with its local winds. {region, hour, n, pts: [{lat, lon, x?, y?, names: [{name, note, proposal?}]}]},
     the points where something is named. */
  const NAMES = new Map             ();
  function namedGrid(t        , region         , budget         )      {
    const reg = region === 'vir' ? 'vir' : 'world', hour = Math.floor(t / HOUR), key = reg + '|' + hour;
    let out = NAMES.get(key);
    if (out && !out.work) return out;
    if (!out) {
      const ps             = [], V = reg === 'vir' ? sheet() : null;
      if (reg === 'vir') { if (!V) return null; for (let y = V.g.y0 + 20; y < V.g.y1; y += 40) for (let x = V.g.x0 + 20; x < V.g.x1; x += 40) { const [la, lo] = sheetLatLon(V, x, y); ps.push([la, lo, x, y]); } }
      else for (let la = -70; la <= 70; la += 10) for (let lo = -180; lo < 180; lo += 10) ps.push([la, lo]);
      out = { region: reg, hour, n: ps.length, pts: [], work: { ps, i: 0, c: newCtx() } };
      if (NAMES.size > 24) NAMES.clear();
      NAMES.set(key, out);
    }
    const wk = out.work, th = hour * HOUR, t0 = budget != null ? clock() : 0;
    while (wk.i < out.n) {
      const p = wk.ps[wk.i++], nm = namedOf(build(p[0], p[1], th, reg === 'vir', wk.c));
      if (nm.length) out.pts.push(p.length > 2 ? { lat: p[0], lon: p[1], x: p[2], y: p[3], names: nm } : { lat: p[0], lon: p[1], names: nm });
      if (budget != null && (wk.i & 7) === 0 && clock() - t0 > budget) return null;
    }
    delete out.work;
    return out;
  }
  /* The jet at a column: the strongest wind from 6 km up to 1.5 km above the tropopause (so the stratosphere's own
     winds are not taken for it), every 500 m. One rule for the names, the reasons, the card's drawing and the globe's
     cores. {h (m above sea level), ms} */
  function jetOf(c     )                            {
    let ms = 0, h = 0;
    for (let z = 6000; z <= Math.min(16000, c.H + 1500); z += 500) { freeWind(c, z, FW); const m = hyp(FW[0], FW[1]); if (m > ms) { ms = m; h = z; } }
    return { h, ms };
  }
  const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  /* the causes at work, in plain words, for a card */
  function why(c     )           {
    const out           = [];
    const a10 = read(c, c.site.elev + 10), ms = hyp(a10.u, a10.v);
    out.push('10 m wind ' + (ms < 0.5 ? 'calm' : ms.toFixed(1) + ' m/s from the ' + COMPASS[Math.round(fromDeg(a10.u, a10.v) / 45) % 8]) + '; sea-level pressure ' + (c.psl / 100).toFixed(1) + ' hPa');
    let near             = null, nd = 1e9;
    for (const s of systems(c.t)) { const d = hyp(wrap180(c.lon - s.lon) * 111.32 * DM.cos(c.lat * RAD), (c.lat - s.lat) * 111.2); if (d < 1500 && Math.abs(s.dp) > 500 && d < nd) { nd = d; near = s; } }
    if (near) {
      const b = (DM.atan2(wrap180(near.lon - c.lon) * DM.cos(c.lat * RAD), near.lat - c.lat) / RAD + 360) % 360;
      out.push('a ' + (near.kind ? 'high' : 'low') + ' ' + (near.kind ? '+' : '-') + Math.abs(Math.round(near.dp / 100)) + ' hPa ' + Math.round(nd) + ' km to the ' + COMPASS[Math.round(b / 45) % 8] + ' (' + (TRACKS.find((q) => q.key === near .track)         ).name + ' track)');
    }
    out.push('the tropopause at ' + (c.H / 1000).toFixed(1) + ' km, ' + Math.round(c.TH - 273.15) + ' °C; the boundary layer ' + Math.round(c.zi) + ' m deep' + (c.wstar > 0.5 ? ', stirred by the sun (w* ' + c.wstar.toFixed(1) + ' m/s)' : ''));
    if (c.fq < 1) out.push('near the equator the wind is not geostrophic: the trades\' easterly carried in from either side, and up to a light easterly aloft');
    if (c.sb) out.push(c.sb.land ? 'a land breeze off the colder land' : 'a sea breeze: the land ' + c.sb.dT.toFixed(1) + ' K warmer than the sea for ' + (c.sb.since / 3600).toFixed(1) + ' h, its front ' + Math.round(c.sb.front) + ' km inland, ' + Math.round(c.sb.D) + ' m deep');
    if (c.slope) out.push(c.slope.up ? 'the sun warming the slopes: air rising up them' : 'a clear night: the cold air draining down the slopes, ' + c.slope.U.toFixed(1) + ' m/s');
    if (c.valley) out.push(c.valley.U > 0 ? 'the valley wind blowing up the valley' : 'the mountain wind draining down the valley');
    if (c.fohn) out.push('a fohn: the flow crosses a ridge ' + Math.round(c.fohn.D) + ' m above the place ' + Math.round(c.fohn.dC) + ' km upwind and comes down dry, ' + c.fohn.dT.toFixed(1) + ' K warmer');
    if (c.wave) out.push((c.wave.trapped ? 'trapped lee waves' : 'mountain waves') + ' ' + (c.wave.lam / 1000).toFixed(1) + ' km long (U ' + c.wave.U.toFixed(0) + ' m/s across the ridge, N ' + c.wave.N.toFixed(4) + '/s), up and down at ' + c.wave.W.toFixed(1) + ' m/s');
    const J = jetOf(c);
    out.push('the strongest wind aloft ' + Math.round(J.ms) + ' m/s at ' + (J.h / 1000).toFixed(1) + ' km' + (J.ms > 20 && Math.abs(c.lat) > 15 ? ': the thermal wind of the temperature\'s fall towards the pole' : ''));
    for (const l of cloudWhy(c)) out.push(l);
    return out;
  }

  const api = { at, column, wind10, seaWind, slp, systems, named, levels: LEVELS, heightOfP: (lat        , lon        , t        , p        ) => heightOfP(ctxFor(lat, lon, t, false), p),
    grid, jets, namedGrid, site: (lat        , lon        ) => siteAt(lat, lon), elevAt, build, read, freeWind: (c     , h        ) => { const o = [0, 0]; freeWind(c, h, o); return { u: o[0], v: o[1] }; },
    tZon, tropo, tropoT, belts, TRACKS, HEIGHTS, sheetXY: (lat        , lon        ) => { const V = sheet(); return V ? sheetXY(V, lat, lon) : null; },
    sheetLatLon: (x        , y        ) => { const V = sheet(); return V ? sheetLatLon(V, x, y) : null; },
    clouds, field, cloudAt, cells, humid, humidOf, cover, cloudsOf, KINDS, PAT, patOf, cellR, esat, tdOf, tLcl,
    shapeNoise, shapeGLSL: SHAPE_GLSL, SHP, cellShape, cellDens, deckShape, deckDens, tri, ENS_SLOT, KCAP, RLF, ensOf, phi,
    fbmW, fineN, thr, DSN, mask, fillOf, deckThr, shearUn, SH, roughAir: RA,
    OMEGA, RE, R_SEA, R_LAND, KP, U_UP, ZTOP, LAG_LAND, LAG_SEA };
  root.CinderSky = api;
  if (SIM) SIM.sky = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
