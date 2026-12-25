/* GENERATED from src/light-seen.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* light-seen.ts (Towers 7.190, piece A2): a light seen through the air.

   A point light of intensity I (candela) at a distance d (m) puts E = I T / d^2 lux on the eye (Allard 1876): the inverse
   square of the distance, and T, the share of its light the air lets through along the line, T = e^(-tau), tau the sum
   of the air's extinction beta (1/m) along it. The eye sees it when E is at least its threshold E_T, which rises with the
   brightness of what lies behind the light. So a light is lost twice over with distance, by the square and by the air,
   and in fog the air wins: a street lamp's 2,000 cd in the battle's 1 km fog is seen to 1.7 km at night, through a clear
   night's 20 km air to 13 km. Nothing here is a range set by hand: every range is the law's answer.

     THE AIR       One air, the battle's own, read along the line in four parts.
                   THE CLOUD: a battle placed on the atlas stands under the sky's own cloud (sky.ts's place field, read in
                   the battle's frame by clouds.ts lineTau: its decks, its cumulus cells and its fog, each with the
                   extinction its water gives, beta = 3 LWC / (2 rho_w r_e)), walked in steps of 40 m (at most 96) through
                   the heights it lies between and nowhere else; so the men's eyes, the drawing and a light read one
                   cloud, and a light inside a deck is seen from below through what of the deck lies between.
                   THE CLEAR AIR: the molecules' extinction (Rayleigh's, 0.0088 lambda^-4.05 at 0.549 microns, over their
                   8,434 m scale height) and the haze's, which makes up the rest of the visibility's 3.912 / V at the
                   ground and thins over 1.2 km (skylight.ts's air, which the renderer's sky and haze are). On the atlas V
                   is the haze's for the air's humidity near the ground (skylight.ts visOfRh, after Hanel 1976: the haze
                   takes up water as the air nears saturation, its extinction going as (1 - rh)^-0.6; held, as the
                   renderer holds it, between 3 and 80 km), worked here with the battle's maths kit; off the atlas, the
                   battle's clear day's.
                   THE WEATHER: rain's, snow's and a storm's own extinction, the battle's figures for its weather
                   (battle-air.ts's air for an aircraft against the sky: 5 km in rain, 3 in snow, 2.5 in a storm), less
                   the clear air's part of them, filling the air from the ground to the cloud's base (the sky's lowest
                   deck where the battle is placed; 1,500 m, EST, where it is not). FOG is the sky's own where the
                   battle is placed and the sky has a fog on its ground (its water, its own top); elsewhere (off the
                   atlas, or a foggy day the sky's region has not got, or a fog it has lifted while the battle's weather
                   still says fog, which the renderer still draws) it is a layer of the battle's fog figure (about 200
                   m: 18 per km) 120 m deep (EST: the least depth the sky gives its own day fog).
                   THE SMOKE: the battle's smoke field (smoke-field.ts depth) wherever it holds any.
                   The visibility and the extinction are the battle's one anchor, V = 3.912 / beta (Koschmieder's 2 per
                   cent, clouds.ts), never ICAO's 3.0 / V (its 5 per cent): the battle's "1 km fog" is a third denser
                   than ICAO's.
     THE EYE       The threshold is ICAO's for runway visual range (Annex 3 and Doc 9328, as recalled): 8e-7 lux at night
                   (a background under 50 cd/m2), 1e-5 in twilight (50 to 1,000), 1e-4 on a normal day (1,000 to
                   12,000), 1e-3 on a bright day (beyond: sunlit fog). The background is the battle's own light (placed,
                   its one reading of its own sky, airmen.ts battleLight, the towers' photocells' reading too; else power.ts
                   and places.ts ambientLux; at a man's eye on the ground the lamps', flares' and fires' as well, power.ts
                   luxAt), taken as the luminance of an even sky that puts that light on a level face, B = E / pi (EST).
                   Between the bands' middles (geometric: 224, 3,464 and 34,641 cd/m2, the last of 12,000 to 100,000, EST)
                   log E_T runs straight in log B (EST), so the threshold rises smoothly through the dusk; the night's
                   figure is its floor (reached at 11 cd/m2) and the bright day's its ceiling. The battle's day of 2,000
                   lux is a background of 640 cd/m2, between ICAO's twilight and normal day: 2.4e-5 lux.
     THE HORIZON   A light under the eye's horizon is not seen: the earth's curve, with the air's usual bending of a ray of
                   light (a refraction coefficient of 0.13, as recalled), hides what lies beyond sqrt(2 R' h_eye) +
                   sqrt(2 R' h_light), R' = R / (1 - 0.13). The ground and what stands on it between are the battle's
                   sight lines', not this file's.
                   Every height here (the haze's thinning, the fog's and the rain's tops, the horizon's) is over the
                   ground the line lies on: the lower of the grounds under its two ends, of those on the battle's map.

   Deterministic: the battle's maths kit for every exp and log, and nothing random. The cloud's part is worked at the
   battle second and at the line's ends on a grid (1 m, and for a long line a power of two of 0.3 % of its length) and
   kept for that second, so whoever asks first (the battle, or a drawing in the page) every asker gets the same answer;
   the rest is a closed form, worked fresh each time.

     CinderLightSeen.transmittance(sim, a, b)        the share of a light the air lets through from a to b ({x, y, z} battle
                                                     metres: x east, y south, z over the datum), 0..1
     CinderLightSeen.depth(sim, a, b, out?)          its optical depth and the parts {tau, cloud, clear, weather, fog, smoke}
     CinderLightSeen.illuminance(I, d, T)            lux on the eye, I T / d^2
     CinderLightSeen.threshold(sim, eye?)            the least illuminance an eye sees a point light by (lux)
     CinderLightSeen.thresholdOf(B)                  the same against a background luminance B (cd/m2)
     CinderLightSeen.background(sim, eye?)           that background (cd/m2)
     CinderLightSeen.seen(sim, eye, at, I, out?)     {E, ET, T, d, seen, margin (log10 E / E_T), below (under the horizon)}
     CinderLightSeen.rangeOf(I, beta, ET)            how far a light of I cd is seen through an even air of beta (m)
     CinderLightSeen.air(sim)                        the battle's air this minute, its parts at the ground
     CinderLightSeen.visKm(sim)                      the visibility at the ground (km): 3.912 over the extinction there
     CinderLightSeen.betaOfVis(V) / visOfBeta(b)     the anchor, beta = 3.912 / V (V in m)
     CinderLightSeen.horizon(hEye, hLight)           how far apart an eye and a light can stand and still see over the curve
     CinderLightSeen.hazeVisKm(rh)                   the clear air's visibility (km) for its humidity near the ground

   S.lightSeenModel.on false: the air lets everything through (transmittance 1), and a reader with a stand-in of its own
   keeps it (the pilot's PAPI, planes-pilot.ts). */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const CS = root.CinderSim, SIMC = CS ? CS.Simulation : null;
  const CL = ()      => root.CinderClouds, SKY = ()      => root.CinderSky, SF = ()      => root.CinderSmokeField;
  const M      = SIMC ? (SIMC.lightSeenModel || (SIMC.lightSeenModel = { on: true })) : { on: true };
  if (M.on === undefined) M.on = true;
  if (SIMC) { const L = SIMC.livingSwitches || (SIMC.livingSwitches = []); if (!L.includes('lightSeenModel')) L.push('lightSeenModel'); }
  const clamp = (v        , a        , b        )         => (v < a ? a : v > b ? b : v);
  const LN10 = DM.ln(10);

  /* ---- the air's constants ------------------------------------------------------------------------------------------ */
  const KOSCH = 3.912;                 /* ln(1 / 0.02): visibility = 3.912 / beta, the battle's anchor (clouds.ts EPS) */
  const HR = 8434, HA = 1200;          /* the molecules' and the haze's scale heights (m), skylight.ts's */
  /* Rayleigh's extinction at the ground at 0.549 microns (1/m): skylight.ts's 0.0088 lambda^-4.05 over 8,434 m, 1.18e-5 */
  const KR = 0.0088 * DM.exp(-4.05 * DM.ln(0.549)) / HR;
  /* the weather's extinction near the ground (per km): battle-air.ts's air for an aircraft against the sky (EST there:
     Koschmieder's 3.912 / V for 25 km on a clear day, 5 in rain, 3 in snow, 2.5 in a storm, about 200 m in fog) */
  const WX                         = { CLEAR: 0.16, RAIN: 0.8, SNOWFALL: 1.3, STORM: 1.6, FOG: 18 };
  /* (Borrowed light 7.425) m over the ground the rain fills where the sky gives no cloud base: up to the cloud it falls from, which
     stands where the game's own sky puts such a day's (sky.ts: a wet day's deck 600 m up, 400 in snow, a storm's 700). It was 1,500
     for them all, and nothing stood there */
  const WX_TOP                         = { RAIN: 600, SNOWFALL: 400, STORM: 700, DECK: 600 };
  const FOG_TOP = 120;                 /* m: the fog's depth off the atlas (EST: the sky's own day fog's least) */
  const VIS_LO = 3, VIS_HI = 80;       /* km: the haze's visibility held between these, as the renderer holds it (gl-world.ts oneVis) */
  const Q = 1;                         /* m: the grid the cloud's part is worked on at the line's ends */
  const TAU_STOP = 40;                 /* the cloud's walk stops past this (e^-40 is 4e-18: nothing is seen through more) */
  const RE = 6371000, K_REF = 0.13, RE_L = RE / (1 - K_REF);   /* the earth's radius and its radius for a ray of light (m) */

  const betaOfVis = (V        )         => KOSCH / Math.max(1e-6, V);
  const visOfBeta = (b        )         => KOSCH / Math.max(1e-12, b);
  /* the clear air's visibility (km) for its relative humidity near the ground: skylight.ts visOfRh's law (dry air at rh 0.4
     sees 45 km, 25 at 0.8, 11 at 0.95, 4 at 0.99), with the kit's exp and log */
  function hazeVisKm(rh        )         {
    const x = Math.max(0.005, 1 - clamp(rh, 0, 0.995)) / 0.6;
    return KOSCH / (0.0751 * DM.exp(-0.6 * DM.ln(x)) + KR * 1000);
  }

  /* ---- the eye's threshold -------------------------------------------------------------------------------------------- */
  /* ICAO's four figures (log10 lux) at the geometric middles of their bands of background (log10 cd/m2), straight between
     (EST); the night's figure the floor, the bright day's the ceiling */
  const ET_B = [DM.log10(Math.sqrt(50 * 1000)), DM.log10(Math.sqrt(1000 * 12000)), DM.log10(Math.sqrt(12000 * 100000))];
  const ET_E = [-5, -4, -3], ET_FLOOR = DM.log10(8e-7);
  function thresholdOf(B        )         {
    const x = DM.log10(Math.max(1e-9, B));
    let y = x <= ET_B[1] ? ET_E[0] + (ET_E[1] - ET_E[0]) * (x - ET_B[0]) / (ET_B[1] - ET_B[0])
      : ET_E[1] + (ET_E[2] - ET_E[1]) * (x - ET_B[1]) / (ET_B[2] - ET_B[1]);
    y = clamp(y, ET_FLOOR, ET_E[2]);
    return DM.exp(y * LN10);
  }
  /* the light at the eye (lux): the sky's (Towers 7.190: in a placed battle the battle's one reading of its own sky,
     airmen.ts battleLight, which the towers' photocells read too; else its ambientLux), and on the ground the lamps',
     flares', fires' and torches' too (power.ts luxAt over its ambient), which his eye has adapted to; an eye above the
     ground's lamps (a pilot) has the sky's alone */
  function luxAtEye(sim     , eye      )         {
    if (!sim) return 2000;
    const amb = typeof sim.ambientLux === 'function' ? sim.ambientLux() : sim.timeOfDay === 'night' ? 0.05 : sim.timeOfDay === 'dusk' ? 11.6 : 2000;
    const AM = root.CinderAirMen, L = AM && AM.battleLight ? AM.battleLight(sim) : null, sky = L && L.lux >= 0 ? L.lux : amb;
    if (eye && typeof sim.luxAt === 'function' && typeof sim.hasLocalLight === 'function' && sim.hasLocalLight()) {
      const g = typeof sim.heightAt === 'function' ? sim.heightAt(eye.x, eye.y) || 0 : 0;
      if (eye.z - g < 4) return sky + Math.max(0, sim.luxAt(eye, false) - amb);
    }
    return sky;
  }
  /* (what lies behind the light: the sky for a light at or above the eye's level; the ground for one seen more than a
     degree below it, as a pilot sees a PAPI or a mast's lamps from above them. A matt ground of reflectance RHO_GROUND
     (EST: grass and asphalt) under the same light is RHO E / pi, a fifth of the sky's, so by day a light against the ground
     is picked out further; at night both lie under the floor and nothing changes) */
  const RHO_GROUND = 0.18, DOWN = -0.0175;
  const background = (sim     , eye      , down          )         => luxAtEye(sim, eye) / Math.PI * (down ? RHO_GROUND : 1);
  const threshold = (sim     , eye      , down          )         => thresholdOf(background(sim, eye, down));

  /* ---- the battle's air this minute ------------------------------------------------------------------------------------- */
  /* (each a function of the weather and the minute alone, whoever asks first: the heights are read off the ground under the
     line asked about, each time) wxBase: the battle z of the cloud's base the rain falls from (NaN: WX_TOP over the
     ground) */
                                                                                                                                                                                 
  const AIRS = new WeakMap             ();
  function airOf(sim     )      {
    const C = CL(), st = C && C.place ? C.place(sim) : null, w = String(sim.weather || 'CLEAR').toUpperCase();
    const sec = Math.floor(sim.time || 0), m = st ? Math.floor((st.t0 + sec) / 60) : 0, key = w + '|' + (st ? m : 'off');
    const had = AIRS.get(sim);
    if (had && had.key === key && had.st === st) return had;
    const clear = WX.CLEAR, own = WX[w] != null ? WX[w] : clear;
    let visKm = KOSCH / clear, rh                = null, wxBase = NaN, skyFog = false;
    if (st) {
      /* the haze for the humidity 10 m over the sky's ground at the minute (the renderer's reading of the same air) */
      const K = SKY();
      try { rh = K.humid(st.lat, st.lon, K.site(st.lat, st.lon).elev + 10, m * 60).rh; } catch (e) { rh = null; }
      if (rh != null && Number.isFinite(rh)) visKm = clamp(hazeVisKm(rh), VIS_LO, VIS_HI);
      /* the rain falls from the lowest deck that is not the fog; and whether the sky has its own fog on the ground */
      try {
        const F = C.field(sim, sec);
        let lo = Infinity;
        for (const l of (F && F.clouds && F.clouds.layers) || []) {
          const fogLike = l.kind === 'fog' || l.src === 'fog';
          if (fogLike && l.cover > 0.02) skyFog = true;
          else if (l.cover > 0.005 && l.base < lo) lo = l.base;
        }
        if (lo < Infinity) wxBase = lo - st.datum;
      } catch (e) { /* no field: the default base */ }
    }
    const A      = { key, placed: !!st, st, weather: w, visKm, rh, wxBase,
      kA: Math.max(0, KOSCH / (visKm * 1000) - KR),
      /* rain, snow and a storm: their own share of the battle's figure, over the clear air's */
      wx: w !== 'FOG' && w !== 'CLEAR' ? Math.max(0, own - clear) / 1000 : 0,
      /* fog: the sky's own where it has one on the ground (the cloud's part, with its own top); where it has none and the
         battle's weather is fog (off the atlas always; on it, a foggy day the sky's region has not got, or a fog it has
         lifted while the weather still says fog, which the renderer still draws), the battle's figure as a layer from the
         ground */
      fog: w === 'FOG' && !skyFog ? Math.max(0, own - clear) / 1000 : 0, fogTop: FOG_TOP };
    AIRS.set(sim, A);
    return A;
  }

  /* the mean of e^(-z / H) along a straight line from height z0 to z1 over the ground (under it, the ground's own) */
  function expMean(z0        , z1        , H        )         {
    const a = z0 > 0 ? z0 : 0, b = z1 > 0 ? z1 : 0, dz = b - a;
    if (dz < 1e-3 * H && dz > -1e-3 * H) return DM.exp(-(a + b) / (2 * H));
    return H * (DM.exp(-a / H) - DM.exp(-b / H)) / dz;
  }
  /* the share of a straight line from height z0 to z1 that lies under a top (a layer from the ground up) */
  function underShare(z0        , z1        , top        )         {
    if (z0 <= top && z1 <= top) return 1;
    if (z0 >= top && z1 >= top) return 0;
    return z0 < z1 ? (top - z0) / (z1 - z0) : (top - z1) / (z0 - z1);
  }

  /* ---- the cloud's part, kept for the battle second ------------------------------------------------------------------- */
  const KEPT = new WeakMap                                                   ();
  /* (the grid the ends are put on: 1 m within a kilometre, and for a longer line a power of two of 0.3 % of its length,
     so an eye moving through a deck does not walk every far lamp's line afresh each frame: 85 us a walk; each answer
     still the function of its own grid's ends alone) */
  function gridOf(a     , b     )         {
    const L = Math.abs(b.x - a.x) + Math.abs(b.y - a.y) + Math.abs(b.z - a.z);
    let q = Q;
    if (L > 1000) { const w = 0.003 * L; while (q * 2 <= w) q *= 2; }
    return q;
  }
  function cloudDepth(sim     , A     , a     , b     )         {
    const C = CL(), st = A.st;
    if (!st || !C || !C.lineTau || !C.band) return 0;
    const sec = Math.floor(sim.time || 0), F = C.field(sim, sec);
    if (!F) return 0;
    const B = C.band(F);
    if (!B) return 0;
    const q = gridOf(a, b), snap = (v        )         => Math.round(v / q) * q;
    const ax = snap(a.x), ay = snap(a.y), az = snap(a.z), bx = snap(b.x), by = snap(b.y), bz = snap(b.z);
    const h0 = st.datum + az, h1 = st.datum + bz;
    if ((h0 > h1 ? h0 : h1) < B[0] || (h0 < h1 ? h0 : h1) > B[1]) return 0;
    let K = KEPT.get(sim);
    if (!K || K.sec !== sec) { K = { sec, map: new Map() }; KEPT.set(sim, K); }
    const key = ax + ',' + ay + ',' + az + ',' + bx + ',' + by + ',' + bz;
    let tau = K.map.get(key);
    if (tau === undefined) {
      tau = C.lineTau(F, ax - st.cx, st.cy - ay, h0, bx - st.cx, st.cy - by, h1, st.t0 + sec, TAU_STOP)          ;
      if (K.map.size >= 512) K.map.clear();
      K.map.set(key, tau);
    }
    return tau;
  }

  /* ---- a line through the air ------------------------------------------------------------------------------------------- */
  /* the ground under a point where it is on the battle's map (NaN off it): the air's (air.ts groundAt, over water the
     water's surface, where the light's air lies; not the bed under it) */
  function groundAt(sim     , x        , y        )         {
    if (typeof sim.heightAt !== 'function' || !sim.map || !(x >= 0 && y >= 0 && x <= sim.map.w && y <= sim.map.h)) return NaN;
    const AIR = root.CinderAir, g = AIR && AIR.groundAt ? AIR.groundAt(sim, x, y) : sim.heightAt(x, y);
    return Number.isFinite(g) ? g : NaN;
  }
  /* the ground a line's air lies on: the lower of the grounds under its two ends, of those on the map (the datum where
     neither is) */
  function groundOf(sim     , a     , b     )         {
    const ga = groundAt(sim, a.x, a.y), gb = groundAt(sim, b.x, b.y);
    return ga === ga ? (gb === gb && gb < ga ? gb : ga) : gb === gb ? gb : 0;
  }
  function depthInto(sim     , a     , b     , o     )      {
    o.tau = 0; o.cloud = 0; o.clear = 0; o.weather = 0; o.fog = 0; o.smoke = 0;
    if (!sim || M.on === false || !a || !b) return o;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (!(L > 1e-6)) return o;
    const A = airOf(sim), g0 = groundOf(sim, a, b), z0 = a.z - g0, z1 = b.z - g0;
    o.clear = L * (KR * expMean(z0, z1, HR) + A.kA * expMean(z0, z1, HA));
    if (A.wx > 0) o.weather = L * A.wx * underShare(z0, z1, A.wxBase === A.wxBase ? Math.max(0, A.wxBase - g0) : WX_TOP[A.weather] || WX_TOP.DECK);
    if (A.fog > 0) o.fog = L * A.fog * underShare(z0, z1, A.fogTop);
    if (A.st) o.cloud = cloudDepth(sim, A, a, b);
    const Fs = sim.smokeField, S = SF();
    if (Fs && S && S.depth && ((Fs.smoke && Fs.smoke.liveCount) || (Fs.dust && Fs.dust.liveCount))) o.smoke = S.depth(Fs, a.x, a.y, a.z, b.x, b.y, b.z);
    o.tau = o.clear + o.weather + o.fog + o.cloud + o.smoke;
    return o;
  }
  const depth = (sim     , a     , b     , out      )      => depthInto(sim, a, b, out || {});
  const SCR      = {};
  function transmittance(sim     , a     , b     )         {
    if (!sim || M.on === false) return 1;
    return DM.exp(-depthInto(sim, a, b, SCR).tau);
  }

  /* ---- the light at the eye, and whether it is seen ---------------------------------------------------------------------- */
  const illuminance = (I        , d        , T        )         => I * T / Math.max(1e-6, d * d);
  const horizon = (hEye        , hLight        )         => Math.sqrt(2 * RE_L * Math.max(0, hEye)) + Math.sqrt(2 * RE_L * Math.max(0, hLight));
  function seen(sim     , eye     , at     , I        , out      )      {
    const o = out || {};
    const dx = at.x - eye.x, dy = at.y - eye.y, dz = at.z - eye.z, dh = Math.sqrt(dx * dx + dy * dy), d = Math.sqrt(dh * dh + dz * dz);
    /* (the curve's level is the ground the line lies on, the lower under its two ends: read off the map's middle, a PAPI
       on a runway lower than it stood under the horizon of a pilot in his flare, both "below" a ground neither was on) */
    const g0 = sim ? groundOf(sim, eye, at) : 0;
    const below = dh > horizon(eye.z - g0, at.z - g0);
    const T = transmittance(sim, eye, at), E = illuminance(I, d, T), ET = threshold(sim, eye, d > 0 && dz / d < DOWN);
    o.E = E; o.ET = ET; o.T = T; o.d = d; o.below = below;
    o.seen = !below && E >= ET;
    o.margin = E > 0 ? DM.log10(E / ET) : -Infinity;
    return o;
  }
  /* How far a light of I cd is seen through an even air of beta (1/m) by an eye whose threshold is ET (lux): the root of
     f(d) = ln(I / ET) - beta d - 2 ln d, which falls all the way (Newton's steps held inside the bracket that closes on it;
     with no air, sqrt(I / ET)) */
  function rangeOf(I        , beta        , ET        )         {
    if (!(I > 0) || !(ET > 0)) return 0;
    const d0 = Math.sqrt(I / ET);
    if (!(beta > 0)) return d0;
    const c = DM.ln(I / ET);
    let lo = 0, hi = d0, d = d0;
    for (let i = 0; i < 60; i++) {
      const f = c - beta * d - 2 * DM.ln(d);
      if (f > 0) lo = d; else hi = d;
      let n = d - f / (-beta - 2 / d);
      if (!(n > lo && n < hi)) n = 0.5 * (lo + hi);
      const done = Math.abs(n - d) < 1e-10 * d;
      d = n;
      if (done) break;
    }
    return d;
  }

  /* ---- what the battle's air is, for a reader ------------------------------------------------------------------------ */
  const PT      = { cloud: 0, kind: null, lwc: 0, beta: 0 };
  /* the extinction in the cloud's part 2 m over the ground at the map's middle (the sky's own fog where it lies there) */
  function groundCloud(sim     , A     , g        )         {
    if (!A.st) return 0;
    const C = CL(), sec = Math.floor(sim.time || 0), F = C && C.field ? C.field(sim, sec) : null;
    if (!F || !F.atXY) return 0;
    const st = A.st, x = sim.map ? sim.map.w / 2 : st.cx, y = sim.map ? sim.map.h / 2 : st.cy;
    F.atXY(x - st.cx, st.cy - y, st.datum + g + 2, st.t0 + sec, PT);
    return PT.beta || 0;
  }
  /* the air at the ground at the map's middle: its parts (1/m), the rain's base (battle z; NaN for WX_TOP over the
     ground), the fog's top over the ground */
  function air(sim     )      {
    if (!sim) return null;
    const A = airOf(sim), x = sim.map ? sim.map.w / 2 : 0, y = sim.map ? sim.map.h / 2 : 0, g = groundAt(sim, x, y), g0 = g === g ? g : 0, cloud = groundCloud(sim, A, g0);
    return { placed: A.placed, weather: A.weather, ground: g0, rh: A.rh, hazeKm: A.visKm, kR: KR, kA: A.kA, wx: A.wx, wxBase: A.wxBase, fog: A.fog, fogTop: A.fogTop,
      cloud, beta: KR + A.kA + A.wx + A.fog + cloud };
  }
  const visKm = (sim     )         => { const a = air(sim); return a ? KOSCH / Math.max(1e-12, a.beta) / 1000 : KOSCH / WX.CLEAR; };

  const api = { model: M, transmittance, depth, illuminance, threshold, thresholdOf, background, seen, rangeOf, air, visKm, betaOfVis, visOfBeta, horizon,
    hazeVisKm, KOSCH, KR, HR, HA, WX, FOG_TOP, WX_TOP, ICAO: { night: 8e-7, twilight: 1e-5, day: 1e-4, bright: 1e-3 } };
  root.CinderLightSeen = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
