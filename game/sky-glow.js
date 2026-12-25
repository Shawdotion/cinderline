/* GENERATED from src/sky-glow.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sky-glow.ts (Stars 7.326): the lamps' light in the sky.

   A lamp lights the ground under it, and the ground and the lamp's own spill light the air above. The air sends a little
   of that on in every direction, and some of it comes down into the eye of a man looking up: the glow over a lit place
   that takes the faint stars from it, and the dome on the horizon over a far town. Nothing here is a dimming set by
   hand. The glow is the battle's own lamps, fires and flares and the atlas's own towns, scattered once by the battle's
   own air, and a star is lost in it by the same law of the eye that loses it in moonlight (stars.ts).

     WHAT SHINES   The battle's lamps as power.ts lights the ground with them (sim.power.lights, each lit or not by its
                   own network), each summed by direction from power.ts's own law for it (lampCandela): a street
                   lantern by its build (one that is cut off at the level sends nothing up, a bowl or a deep bowl
                   spills), a motorway's columns, a yard's posts and floodlights, a lit sign square to its board, a
                   bulb all round. A lit room leaves its building by its panes (power.ts paneGlow: the room's walls
                   hand its light round, and each pane shines as a lit face would), a shop's front room by its
                   display windows while it is open. A machine driving on its lamps sends its dipped beams
                   (traffic.ts beamCd). A fire (800 cd a unit of its strength, by the square of its radius) and a
                   flare (its candle, where it hangs) shine all round. Light that lands is sent back up by the
                   ground evenly (Lambert): the country's tenth, or four fifths under snow (the renderer's own two
                   figures). Light that leaves a lamp low and meets a roof or a wall lands on it.
                   The atlas's towns beyond the map are the battle's own streets, more of them, by a census
                   (game/town-light-data.js, made by scripts/make-townlight.cjs): a grown town raised at power.ts's
                   three densities (a village at 1, a town at 2, a city at 3), every lit lamp of it summed as the
                   battle's own are, hour by hour of its day as its shops open and shut. The census keeps, for each
                   lit street lamp of the town, the lumens that land and the lumens that go up clear of the roofs in
                   each band of height, with the lit street lamps a square kilometre and the people a lit street
                   lamp. A town of the atlas has the street lamps the battle's own town of its class has for its
                   people (one for every three in a town; a real town keeps one for about ten, and has much light
                   the battle's lacks) and stands on as much ground as that many lamps light at its class's density. So when the battle's streets gain a kind of light, its far towns
                   gain it at the next census. Its lamps burn after dark while its grid is up: a magnetic storm
                   puts a town's grid out by the same law, asked at the town's own place, that puts the battle's
                   out (power-grid.ts), so a storm darkens the northern towns first; the town the battle stands in
                   is lit as its own district's network was left (power.ts condition).
                   Not in the census yet: a house's lamps by the hour, and traffic on a town's streets.
     THE AIR       skylight.ts's, for the battle's haze this minute (light-seen.ts air: the humidity's), with the
                   battle's rain, snow or fog under their tops. Along a line of sight from the eye, at each point P:
                       dL = I(psi) / s^2 . e^-tau(S..P) . [ kR e^(-h/8434) pR(th) + 0.92 kA e^(-h/1200) pA(th) ] . e^-tau(P..O) dl
                   the lamp's light at P by the inverse square and the air on the way; the share of it the air at P's
                   height turns through the angle th toward the eye (Rayleigh's law for the molecules; Cornette and
                   Shanks' for the haze, which throws forward); and the air again on the way to the eye. Summed along
                   the line by equal angles as seen from the source (l = l* + b tan phi), which is where the inverse
                   square puts the light. Scattered once: what is scattered twice is left out (EST a tenth to a third
                   more in clear air). The Earth's curve is kept (a far town's low air is under the horizon); hills
                   between are not.
     A DECK        Under a cloud deck the lamps light its underside, which gives back what its own depth does not let
                   through (skylight.ts's two streams), evenly, and is seen through the air under it: an overcast night
                   over a lit town is the brightest of all. It is kept apart from the air's own glow (a map's deck,
                   already times the deck's cover): a star is seen in a gap, against the air and not against the
                   cloud beside it, while the ground is lit by both.
     THE UNIT      cd/m2 by the model's three colours, each colour's weight its share of the luminance, so a figure's
                   luminance is 0.2126 r + 0.7152 g + 0.0722 b. A dark country sky is 2.2e-4.

     CinderSkyGlow.model                       the switch and the figures
     CinderSkyGlow.sources(sim)                what shines: {list, key, near, far, towns}
     CinderSkyGlow.streets(sim)                what the battle's lit lamps come to (how a town's figures are measured)
     CinderSkyGlow.townLight(pop, tDay)        what a town of the atlas sends for each of its street lamps at a second of its day
     CinderSkyGlow.map(sim, eye, opts?)        the whole sky from a point of the battle {x, y, z}, worked at once
     CinderSkyGlow.sky(sim, eye, budget?)      the same kept for the picture, worked a few directions a call
     CinderSkyGlow.ground(sim)                 the battle's one reading: the glow at the middle of its map {lux, col, mean}
     CinderSkyGlow.lumAt(map, el, az)          a map's luminance el degrees up on the compass bearing az, cd/m2
     CinderSkyGlow.zenith(sim, eye)            straight up, cd/m2 by colour */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath, PI = Math.PI, RAD = PI / 180, RE = 6371000;
  const exp = (x        )         => DM.exp(x), sqrt = Math.sqrt;
  const LUM = [0.2126, 0.7152, 0.0722], Z3 = [0, 0, 0];
  const lum = (c                   , o = 0)         => LUM[0] * c[o] + LUM[1] * c[o + 1] + LUM[2] * c[o + 2];
  const clamp = (x        , a        , b        )         => x < a ? a : x > b ? b : x;
  const unit = (c                                      )           => { const l = c ? lum(c) : 0; return l > 0 ? [c [0] / l, c [1] / l, c [2] / l] : [1, 1, 1]; };

  const model      = {
    on: true,
    cell: 200,                               // m: the battle's lamps and fires are summed by squares of this side, each one source
    screen: 160,                             // m: how far round a lamp the roofs and trees that take its low light are looked for (0: none)
    keep: 60,                                // s: a lamp's sum is kept this long after what stands round it changed
    /* a town of the atlas where the census is not loaded (measured off the battle's intact streets at power.ts's
       densities 1, 2, 3 before it had shops, signs or lanterns that spill: EST) */
    lamps: [114, 279, 359],                  // street lamps a square kilometre: a village, a town, a city
    rest: 0.08,                              // the rest of a street's light (floodlights, windows) against its street lamps'
    F: 0.024,                                // the share of a street's light that goes up directly; the rest lands
    share: { intact: 1, patchy: 0.67, failing: 0.24, down: 0.02, none: 1 },   // what of the battle's own town is lit, by its district's network (measured the same way)
    perLamp: 10,                             // people a street lamp where the census is not loaded (EST: a real town keeps one for every eight to twelve)
    census: true,                            // a town of the atlas by the census (game/town-light-data.js); false: the flat figures above
    big: [5000, 100000],                     // a town from so many people, a city from so many
    town: [1, 0.72, 0.42],                   // a town's light where the battle has no street lamp of its own to say (power.ts's sodium)
    popMin: 300, farKm: 250, farMax: 12,     // the towns asked: the least, the farthest, and how many of the strongest
    disc: 19,                                // the points a near town's disc is laid in
    beam: [1, 0.95, 0.86], beamKeep: 20,     // a machine's dipped beams: their colour (the 3D view's own), and how long their sum is kept (s)
    flame: [1.9, 0.82, 0.22], candle: [1.04, 1, 0.9],   // a fire's light and a flare's, luminance one (EST)
    ground: [0.095, 0.1, 0.06], snow: [0.8, 0.82, 0.86],   // what the country gives back, and under snow (gl-world.ts's figures)
    W: 24, H: 8, N: 12,                      // a sky map: bearings, heights (finer near the level), and the points taken along a line for each source
    gW: 12, gH: 5, gN: 8,                    // the battle's own reading, coarser
    top: 30000,                              // m: the air above this is left out
    every: 10,                               // s of the battle between looks at what has changed
  };

  /* a source: where it is; what it sends up off the ground under it (lam: candela straight up, falling as the cosine),
     all round (iso: candela) and by its lamps' own laws (up: candela by band of height and colour, or null); whether it
     shines below its own level too (a flare); its own breadth, m */
                                                                                                                                                                            

  /* ---- what shines ------------------------------------------------------------------------------------------------------ */
  const groundZ = (sim     , x        , y        )         => { const g = typeof sim.heightAt === 'function' ? sim.heightAt(x, y) : 0; return g === g && g != null ? +g : 0; };
  function isDark(sim     )          {
    const CS = root.CinderSim && root.CinderSim.Simulation;
    if (typeof sim.ambientLux !== 'function' || !CS || !CS.luxOfLevel) return true;
    return sim.ambientLux() < CS.luxOfLevel(0.9);       /* power.ts's own mark for a photocell */
  }
  /* ---- a lamp's light, by where it goes --------------------------------------------------------------------------------- */
  /* (Town lights 7.332) Each lit lamp's light is summed by direction from power.ts's own law for it (lampCandela, the law
     that lights the ground). What goes below its level lands. What goes above it is kept in KB bands of height, finest
     near the level (a band's edges are where the square root of the sine of the height is j / KB: 0.4, 1.6, 3.6, 6.4,
     10, 14, 20, 26, 34, 44, 57 and 90 degrees), because the light that leaves a town nearly level is the light that
     lights the air over the country beyond it. Light that would leave below the roofs and the trees round the lamp
     (power.ts lightSkyline: the raster that shades the ground) lands on them instead. A band keeps its mean over the
     bearings: a square of lamps is taken to face every way. */
  const KB = 12, NAZ = 16, NSUB = 2, NDN = 8;
  const bandOf = (cp        )         => { const b = (sqrt(cp) * KB) | 0; return b < KB ? b : KB - 1; };
  const bandW = (j        )         => (2 * j + 1) / (KB * KB);        // a band's share of the upper half's solid angle
  /* the directions a sum is taken at: NAZ bearings, and on each the upper bands' heights and the lower half's
     (up: band, sine, cosine and tangent of the height, solid angle; dn: sine, cosine, solid angle) */
  let DIRS      = null;
  function dirs()      {
    if (DIRS) return DIRS;
    const ca = new Float64Array(NAZ), sa = new Float64Array(NAZ), up             = [], dn             = [];
    for (let i = 0; i < NAZ; i++) { const a = (i + 0.5) / NAZ * 2 * PI; ca[i] = DM.cos(a); sa[i] = DM.sin(a); }
    for (let j = 0; j < KB; j++) for (let m = 0; m < NSUB; m++) {
      const lo = j * j / (KB * KB), hi = (j + 1) * (j + 1) / (KB * KB), uz = lo + (m + 0.5) / NSUB * (hi - lo), ch = sqrt(1 - uz * uz);
      up.push([j, uz, ch, uz / Math.max(1e-9, ch), 2 * PI / NAZ * (hi - lo) / NSUB]);
    }
    for (let k = 0; k < NDN; k++) { const uz = -(k + 0.5) / NDN; dn.push([uz, sqrt(1 - uz * uz), 2 * PI / NAZ / NDN]); }
    return (DIRS = { ca, sa, up, dn });
  }
  const SKY = new Float64Array(NAZ);
  /* One emitter at (x, y, z) sending f(ux, uy, uz) candela along a unit vector: its lumens, added to o.down (what
     lands) and to o.up by band (what clears the roofs round it). */
  function sum(sim     , x        , y        , z        , f                                                , o     )       {
    const D = dirs(), sk = model.screen > 0 && typeof sim.lightSkyline === 'function' ? sim.lightSkyline(x, y, z, NAZ, model.screen, SKY) : null;
    for (let i = 0; i < NAZ; i++) {
      const ca = D.ca[i], sa = D.sa[i], t = sk ? sk[i] : 0;
      for (const u of D.up) {
        const I = f(u[2] * ca, u[2] * sa, u[1]);
        if (!(I > 0)) continue;
        if (u[3] > t) o.up[u[0]] += I * u[4]; else { o.down += I * u[4]; o.shut += I * u[4]; }
      }
      for (const u of D.dn) { const I = f(u[1] * ca, u[1] * sa, u[0]); if (I > 0) o.down += I * u[2]; }
    }
  }
  /* A lit room's light outside its building. The bulb's own beam through a pane goes down, the pane being below the
     bulb, and lands outside. The room's walls hand the rest of its light round (the inside light's own figure for them,
     interior-light.ts rho), which leaves E = lm rho / (S (1 - rho)) lux on them (S the room's surfaces), and each pane
     then shines as a lit face would: E, by what the glass passes, evenly from its outer side, half of it above the
     level. False for a room with no roof over it, which shines as a lamp in the open does. */
  function roomOut(sim     , l     , I        , o     , cand     )          {
    /* the panes of its room and what each shows (power.ts paneGlow: the one figure the ground map casts as well) */
    const G = root.CinderSim.Simulation.paneGlow(sim, l, I);
    if (!G) return false;
    for (const g of G) {
      const nx = g.nx, ny = g.ny, In = g.I;
      sum(sim, g.x, g.y, g.z, (ux, uy) => In * (ux * nx + uy * ny), o);
      const dx = g.wx - l.x, dy = g.wy - l.y, dz = g.z - l.z, d2 = dx * dx + dy * dy + dz * dz, d = sqrt(d2);
      if (d > 0.3) o.down += cand(l, dx / d, dy / d, dz / d) * g.A * Math.abs(dx * nx + dy * ny) / (d * d2) * g.tau;
    }
    return true;
  }
  /* What one lamp sends out, kept until the lamp or what stands round it changes (a wall knocked down shows in the sky
     within model.keep seconds): { down, up[KB], shut } lumens, shut the part of down that the roofs took. Null if it
     is not lit. */
  const OUTS = new WeakMap             ();
  function lampOut(sim     , l     )      {
    const CS = root.CinderSim && root.CinderSim.Simulation, cand = CS && CS.lampCandela, I = +l.I || 0;
    if (!l.lit || l.broken || !(I > 0) || !cand) return null;
    const Pw = sim.power, ver = Pw && Pw.raster ? Pw.raster.version : -1, t = sim.time || 0;
    const key = l.kind + '|' + I + '|' + (l.lan || '') + '|' + l.ox + '|' + l.oy + '|' + l.yaw + '|' + l.half + '|' + l.x + '|' + l.y + '|' + l.z + '|' + model.screen;
    let o = OUTS.get(l);
    if (o && o.key === key && (o.ver === ver || t - o.t < model.keep)) return o;
    o = { key, ver, t, down: 0, shut: 0, up: new Float32Array(KB) };
    OUTS.set(l, o);
    if (l.kind === 'room' && l.building != null && roomOut(sim, l, I, o, cand)) return o;
    sum(sim, l.x, l.y, l.z, (ux, uy, uz) => cand(l, ux, uy, uz), o);
    return o;
  }
  /* (Town lights 7.332) A MACHINE'S DIPPED BEAMS. The beam is a fan some 60 degrees either side of the heading and a few
     degrees deep, far finer than the bearings and heights the lamps' sum is taken at (16 bearings, the first height
     3.6 degrees down), so it has a sum of its own: the law (traffic.ts beamCd) over two degrees by a quarter of a degree,
     once, for a beam of one candela (it is the same about any heading). What goes below the level lands on the road.
     What goes above it goes to its band of height, or to the walls where the skyline along the heading stands over
     it (and so lands). */
  let BEAM      = null;
  function beamUnit(TRF     )      {
    const L = TRF.model.lamps, k = [L.dip, L.edge, L.kink, L.step, L.share, L.wide, L.fall, L.flood, L.sink, L.stray, L.strayFall, L.strayWide].join('|');
    if (BEAM && BEAM.k === k) return BEAM;
    const dh = 2 * RAD, de = 0.25 * RAD, up             = [];
    let down = 0;
    for (let e = -89.875; e < 90; e += 0.25) {
      const ce = DM.cos(e * RAD), se = DM.sin(e * RAD);
      let s = 0;
      for (let h = -65; h <= 65; h += 2) s += TRF.beamCd(1, 1, 0, ce * DM.cos(h * RAD), ce * DM.sin(h * RAD), se) * ce * dh * de;
      if (!(s > 0)) continue;
      if (e < 0) down += s; else up.push([se, se / Math.max(1e-9, ce), s]);
    }
    return (BEAM = { k, down, up });
  }
  function beamOut(sim     , v     )      {
    const CS = root.CinderSim && root.CinderSim.Simulation, TRF = CS && CS.traffic;
    if (!TRF || !TRF.beamCd || !TRF.lampOf) return null;
    const U = beamUnit(TRF), b = TRF.lampOf(v), z = groundZ(sim, b.x, b.y) + b.z, o = { down: U.down * b.I, shut: 0, up: new Float32Array(KB) };
    const sk = model.screen > 0 && typeof sim.lightSkyline === 'function' ? sim.lightSkyline(b.x, b.y, z, NAZ, model.screen, SKY) : null;
    let a = DM.atan2(b.sa, b.ca); if (a < 0) a += 2 * PI;
    const t = sk ? sk[Math.min(NAZ - 1, Math.floor(a / (2 * PI) * NAZ))] : 0;
    for (const u of U.up) { const lm = u[2] * b.I; if (u[1] > t) o.up[bandOf(u[0])] += lm; else { o.down += lm; o.shut += lm; } }
    return { x: b.x, y: b.y, z, o };
  }
  /* (Town lights 7.332) WHAT A TOWN OF THE ATLAS SENDS for each of its lit street lamps at a second of its day: the
     lumens that land on its ground, the lumens that go up clear of its roofs by band of height, and its lit street
     lamps a square kilometre and its people a lit street lamp. By the census of the battle's own streets and the
     town's class (a village, a town, a city: model.big), at the hour. Where the census is not loaded, or model.census is false, the flat figures the
     editions before had: the street lamp's own lumens with 8% on top, 2.4% of it up evenly. */
  function townLight(pop        , tDay        )      {
    const cls = pop >= model.big[1] ? 2 : pop >= model.big[0] ? 1 : 0;
    const TL = model.census ? root.CinderTownLight : null, C = TL && TL.classes && TL.bands === KB ? TL.classes[cls] : null;
    if (C && C.down && C.up) {
      const h = ((Math.floor((tDay === tDay ? tDay : 79200) / 3600) % 24) + 24) % 24;
      return { cls, hour: h, lamps: +C.lamps, perLamp: +C.perLamp > 0 ? +C.perLamp : model.perLamp, down: +C.down[h], up: C.up[h], census: true };
    }
    const CS = root.CinderSim && root.CinderSim.Simulation, POW = CS && CS.powerModel, st = POW && POW.source ? POW.source.street : null;
    const L = (st && st.I > 0 ? +st.I : 2000) * 2 * PI / 2.6 * (1 + model.rest), up           = [];
    for (let j = 0; j < KB; j++) up.push(L * model.F * bandW(j));
    return { cls, hour: -1, lamps: model.lamps[cls], perLamp: model.perLamp, down: L * (1 - model.F), up, census: false };
  }
  /* so many lit street lamps of such a town as one source of the sky's light: what lands comes back off its ground
     evenly, what goes up goes by its band's mean candela, as a square of the battle's own lamps does */
  function townSrc(TL     , n        , col          , rho          , x        , y        , z        , a        , name         , km         )      {
    const lam = n * TL.down / PI, up = new Float32Array(KB * 3);
    for (let j = 0; j < KB; j++) { const m = n * TL.up[j] / (2 * PI * bandW(j)); if (m > 0) for (let i = 0; i < 3; i++) up[j * 3 + i] = col[i] * m; }
    return { x, y, z, lam: [col[0] * rho[0] * lam, col[1] * rho[1] * lam, col[2] * rho[2] * lam], iso: Z3, up, all: false, a, name, km };
  }
  /* What a battle's lit lamps come to: the lumens that land and that go up clear of the roofs (in all and by band), the
     lit street lamps a square kilometre of its map, the rest of its light against its street lamps', the share of all
     of it that goes up directly, and the same by kind of lamp. The figures a town of the atlas is given are these,
     measured off the battle's own streets. */
  function streets(sim     )      {
    const km2 = sim.map ? sim.map.w * sim.map.h / 1e6 : 1, bands = new Array(KB).fill(0), kinds      = {};
    let down = 0, up = 0, shut = 0, n = 0, sl = 0;
    for (const l of (sim.power && sim.power.lights) || []) {
      const o = lampOut(sim, l);
      if (!o) continue;
      let u = 0;
      for (let j = 0; j < KB; j++) { u += o.up[j]; bands[j] += o.up[j]; }
      const kind = l.shop ? 'shop' : l.kind, K = kinds[kind] || (kinds[kind] = { n: 0, down: 0, up: 0 });
      K.n++; K.down += o.down; K.up += u;
      down += o.down; up += u; shut += o.shut;
      if (l.kind === 'street') { n++; sl += o.down + u; }
    }
    /* (Town lights 7.332) and the machines driving on their lamps */
    for (const v of sim._lamps || []) {
      const b = beamOut(sim, v);
      if (!b) continue;
      let u = 0;
      for (let j = 0; j < KB; j++) { u += b.o.up[j]; bands[j] += b.o.up[j]; }
      const K = kinds.vehicle || (kinds.vehicle = { n: 0, down: 0, up: 0 });
      K.n++; K.down += b.o.down; K.up += u;
      down += b.o.down; up += u; shut += b.o.shut;
    }
    return { down, up, shut, bands, kinds, street: n, lampsKm2: n / km2, lmKm2: (down + up) / km2, rest: sl > 0 ? (down + up) / sl - 1 : 0, F: down + up > 0 ? up / (down + up) : 0 };
  }
  function sources(sim     )      {
    const list        = [], Pw = sim.power, snow = !!(sim.biome && sim.biome.key === 'winter'), rho = snow ? model.snow : model.ground;
    let key = snow ? 's' : 'g', near = 0, far = 0;
    const towns        = [];
    /* the battle's lamps and fires, by squares */
    const cells = new Map                             (), cs = model.cell;
    const add = (x        , y        , z        , c          , o     )       => {
      let w = o.down;
      for (let j = 0; j < KB; j++) w += o.up[j];
      if (!(w > 0)) return;
      const k = (Math.floor(x / cs) + 2048) * 4096 + Math.floor(y / cs) + 2048;
      let s = cells.get(k);
      if (!s) { s = { x: 0, y: 0, z: 0, lam: [0, 0, 0], iso: [0, 0, 0], up: new Float32Array(KB * 3), all: false, a: cs / 2, w: 0 }; cells.set(k, s); }
      s.x += x * w; s.y += y * w; s.z += z * w; s.w += w;
      /* what lands comes back evenly, a share rho of it: rho down / pi candela straight up; what goes up, its band's
         mean candela (the band's lumens over its solid angle) */
      for (let i = 0; i < 3; i++) s.lam[i] += c[i] * rho[i] * o.down / PI;
      for (let j = 0; j < KB; j++) { const m = o.up[j] / (2 * PI * bandW(j)); if (m > 0) for (let i = 0; i < 3; i++) s.up [j * 3 + i] += c[i] * m; }
    };
    if (Pw && Pw.lights && Pw.lights.length) {
      for (const l of Pw.lights) { const o = lampOut(sim, l); if (o) add(l.x, l.y, l.z, unit(l.colour), o); }
      key += '|p' + Pw.serial;
    }
    let fk = 0;
    for (const f of sim.fires || []) {
      const I = 800 * (f.intensity || 0) * Math.max(1, (f.r || 1) * (f.r || 1));
      if (!(I >= 50)) continue;
      /* a fire shines all round from two metres up, and the walls round it take its low light as they do a lamp's */
      const z = groundZ(sim, f.x, f.y) + 2, o = { down: 0, shut: 0, up: new Float32Array(KB) };
      sum(sim, f.x, f.y, z, () => I, o);
      add(f.x, f.y, z, model.flame, o);
      fk += I;
    }
    if (fk > 0) key += '|f' + Math.round(fk / 500);
    /* (Town lights 7.332) the machines driving on their lamps (traffic.ts: who does, and the dipped beam's own law),
       summed again every `beamKeep` seconds as they move */
    const VL = sim._lamps;
    if (VL && VL.length) {
      for (const v of VL) { const b = beamOut(sim, v); if (b) add(b.x, b.y, b.z, model.beam, b.o); }
      key += '|v' + VL.length + ':' + Math.floor((sim.time || 0) / model.beamKeep);
    }
    for (const s of cells.values()) { s.x /= s.w; s.y /= s.w; s.z /= s.w; list.push(s); near++; }
    /* a flare where it hangs, and the ground under it sending its light back */
    const CS = root.CinderSim && root.CinderSim.Simulation;
    for (const f of sim.flares || []) {
      if (!f.burning) continue;
      const I = CS && CS.candleLux ? CS.candleLux(f, { x: f.x, y: f.y, z: f.z - 1 }, sim.time) : +f.I || 0;
      if (!(I > 100)) continue;
      const g = groundZ(sim, f.x, f.y), c = model.candle;
      list.push({ x: f.x, y: f.y, z: f.z, lam: Z3, iso: [c[0] * I, c[1] * I, c[2] * I], all: true, a: 20 });
      list.push({ x: f.x, y: f.y, z: g + 1, lam: [c[0] * rho[0] * 2 * I, c[1] * rho[1] * 2 * I, c[2] * rho[2] * 2 * I], iso: Z3, all: false, a: Math.max(50, f.z - g) });
      near += 2;
      key += '|c' + Math.round(f.x / 5) + ':' + Math.round(f.z / 5) + ':' + Math.round(I / 2000);
    }
    /* the atlas's towns */
    const A = sim.atlas, w = A && A.where, wh = A && A.when, AT = root.CinderAtlas;
    if (w && typeof w.lat === 'number' && typeof w.lon === 'number' && AT && AT.places && sim.map) {
      const dark = isDark(sim), cond = Pw && Pw.condition ? String(Pw.condition) : 'none', tw = wh && typeof wh.t === 'number' ? wh.t + (sim.time || 0) : NaN;
      key += '|t' + (dark ? 1 : 0) + ':' + w.lat.toFixed(3) + ',' + w.lon.toFixed(3) + ':' + cond + ':';
      if (dark) {
        const cl = DM.cos(w.lat * RAD), cx = sim.map.w / 2, cy = sim.map.h / 2, g0 = groundZ(sim, cx, cy), POW = CS && CS.powerModel, st = POW && POW.source ? POW.source.street : null;
        /* the battle's own street lamp's colour; the hour of the town's day (the battle's own clock) */
        const col = unit(st && st.colour ? st.colour : model.town), own = !!(Pw && Pw.feeds && Pw.feeds.length), tDay = CS && CS.dayClock ? +CS.dayClock(sim) : NaN;
        key += 'h' + (tDay === tDay ? Math.floor(tDay / 3600) : 'x') + (model.census && root.CinderTownLight ? 'c' : 'f') + ':';
        const cand        = [];
        for (const p of AT.places()) {
          if (!(p.pop >= model.popMin) || typeof p.lat !== 'number' || typeof p.lon !== 'number') continue;
          const dN = (p.lat - w.lat) * RAD * RE, dE = (p.lon - w.lon) * RAD * RE * cl, D = sqrt(dN * dN + dE * dE);
          if (D > model.farKm * 1000) continue;
          /* its street lamps, and the ground that many stand on at its kind's density */
          const TL = townLight(p.pop, tDay), n = p.pop / TL.perLamp, R = 1000 * sqrt(n / TL.lamps / PI), d = Math.max(D, R, 500);
          cand.push({ p, dE, dN, D, R, n, TL, score: p.pop / (d * d * sqrt(d)) });
        }
        cand.sort((a, b) => b.score - a.score || (a.p.name < b.p.name ? -1 : 1));
        if (cand.length > model.farMax) cand.length = model.farMax;
        for (const t of cand) {
          /* its grid: the battle's own where the battle stands in it and has a network, else the storm's law at its place */
          const inside = t.D < t.R, out = inside && own ? !!Pw.gic : tw < gridOutUntil(sim, t.p, tw);
          const sh = out ? 0 : inside ? (model.share[cond] != null ? model.share[cond] : 1) : 1, L = t.n * sh;   // its lit street lamps
          key += out ? 'o' : 'l';
          towns.push({ name: t.p.name, pop: t.p.pop, km: t.D / 1000, az: (DM.atan2(t.dE, t.dN) / RAD + 360) % 360, lit: sh, out, inside });
          if (!(L > 0)) continue;
          const z = g0 + (typeof t.p.elev === 'number' && typeof w.elev === 'number' ? t.p.elev - w.elev : 0);
          const put = (x        , y        , part        , a        )       => { list.push(townSrc(t.TL, L * part, col, rho, x, y, z, a, t.p.name, t.D / 1000)); far++; };
          if (t.D > 4 * t.R) put(cx + t.dE, cy - t.dN, 1, Math.max(t.R, 200));
          else {
            /* near enough to have a shape: its disc in points of equal ground; the map's own ground has its own lamps */
            const n = model.disc;
            for (let k = 0; k < n; k++) {
              const r = t.R * sqrt((k + 0.5) / n), th = k * 2.399963, x = cx + t.dE + r * DM.cos(th), y = cy - t.dN + r * DM.sin(th);
              if (x >= 0 && y >= 0 && x <= sim.map.w && y <= sim.map.h) continue;
              put(x, y, 1 / n, Math.max(100, t.R / sqrt(n)));
            }
          }
        }
      }
    }
    return { list, key, near, far, towns, rho };
  }
  /* The world time a town's grid is out until, by the storm's own law for the battle's grid (power-grid.ts gicOutUntil:
     the ground's field at the town's own place past the mark, and the hours to put the system together again). Asked at
     the start of each ten minutes of the world's clock and kept, so whoever asks first within them gets the same. */
  function gridOutUntil(sim     , p     , tw        )         {
    const CS = root.CinderSim && root.CinderSim.Simulation, G = CS && CS.gridModel;
    if (!G || G.storm === false || typeof G.gicOutUntil !== 'function' || !(tw === tw)) return 0;
    const K = kept(sim), b = Math.floor(tw / 600);
    if (!K.out || K.out.b !== b) K.out = { b, m: new Map                () };
    let u = K.out.m.get(p.name);
    if (u === undefined) { try { u = +G.gicOutUntil(p.lat, p.lon, b * 600) || 0; } catch (e) { u = 0; } K.out.m.set(p.name, u); }
    return u;
  }

  /* ---- the air and the cloud over the battle ------------------------------------------------------------------------- */
  /* (Borrowed light 7.425) THE DECKS OVER A BATTLE that are not fog, the lowest first: base and top (m over the ground there), cover (its share of
     the sky), tau (its depth), R (the share of the light on its underside that it sends down again: two streams), and deep (m: how far in light
     goes before it has forgotten which way it was going, 1 / (beta (1 - g)), g .85 for a cloud's drops). */
  const sentBack = (tau        )         => 1 - 1 / (1 + 0.75 * tau * 0.15);
  /* under the atlas's sky, its own */
  function skyDecks(sim     )        {
    const out        = [];
    try {
      const A = sim.atlas, w = A && A.where, wh = A && A.when, K = root.CinderSky;
      if (K && K.clouds && K.site && w && wh && typeof wh.t === 'number') {
        const cs = K.clouds(w.lat, w.lon, Math.floor((wh.t + (sim.time || 0)) / 60) * 60), el = K.site(w.lat, w.lon).elev;
        for (const l of (cs && cs.layers) || []) if (l.kind !== 'fog' && l.src !== 'fog' && l.cover > 0.05) {
          const tau = l.tau != null ? +l.tau : 15; out.push({ raw: l.base, base: Math.max(50, l.base - el), top: Math.max(100, l.top - el), cover: clamp(l.cover, 0, 1), tau, R: sentBack(tau), deep: 1 / (0.15 * (l.beta > 0 ? l.beta : OWN)), own: false });
        }
        out.sort((a, b) => a.raw - b.raw);
      }
    } catch (e) { /* no deck */ }
    return out;
  }
  const OWN = 0.045;                      // (1/m: a rain cloud's extinction, sky.ts nimbostratus: 0.3 g of water a cubic metre in drops of 10 microns)
  /* and where the sky has none, or the battle has no place on the atlas: the cloud its own weather falls from, or the dry one its setup asked for, as deep
     as its light is dimmed by (night-light.ts pass, deck), as high as its rain is (light-seen.ts WX_TOP), whole. */
  function decksOver(sim     )        {
    const K = kept(sim), CS = root.CinderSim && root.CinderSim.Simulation, w = String(sim.weather || 'CLEAR').toUpperCase(), L = CS && CS.skyLight ? CS.skyLight(sim) : null;
    const key = w + '|' + Math.floor((sim.time || 0) / 60) + '|' + ((L && L.deck) || 0) + '|' + (sim.atlas ? 1 : 0);
    if (K.dk && K.dk.key === key && K.dk.at === sim.atlas) return K.dk.list;
    let list = skyDecks(sim);
    if (!list.length || list[0].base > 2500) {
      const NL = CS && CS.nightModel, pass = NL && NL.pass && w !== 'FOG' ? NL.pass[w] : null, tau = pass != null ? (1 / pass - 1) / (0.75 * 0.15) : L && L.deck ? L.deck : 0;
      const T = root.CinderLightSeen && root.CinderLightSeen.WX_TOP, base = T ? T[w] || T.DECK : 600;
      if (tau > 0) list = [{ base, top: base + tau / OWN, cover: 1, tau, R: sentBack(tau), deep: 1 / (0.15 * OWN), own: true }];
    }
    K.dk = { key, at: sim.atlas, list };
    return list;
  }
  function airOf(sim     )      {
    const SL = root.CinderSkylight, LS = root.CinderLightSeen;
    let visKm = 30, wx = 0, fog = 0, fogTop = 120, wxTop = 1500, base = NaN, cover = 0, alb = 0;
    try {
      const a = LS && LS.air ? LS.air(sim) : null;
      if (a) { visKm = a.hazeKm || visKm; wx = a.wx || 0; fog = a.fog || 0; fogTop = a.fogTop || fogTop; if (a.wxBase === a.wxBase) wxTop = a.wxBase - (a.ground || 0); else if (LS.WX_TOP) wxTop = LS.WX_TOP[a.weather] || LS.WX_TOP.DECK; }
    } catch (e) { /* the clear air */ }
    /* the lowest deck that is not fog, where the battle stands under the atlas's sky */
    const lo = skyDecks(sim)[0]; if (lo) { base = lo.base; cover = lo.cover; alb = lo.R; }
    const Air = SL.air({ visKm });
    return { A: Air, wx, fog, fogTop, wxTop, base, cover, alb,
      key: Air.key + '|' + wx.toFixed(5) + '|' + fog.toFixed(4) + '|' + (base === base ? Math.round(base / 50) + ':' + cover.toFixed(2) + ':' + alb.toFixed(2) : '-') };
  }

  /* ---- the law ---------------------------------------------------------------------------------------------------------- */
  /* the mean of e^(-z / H) along a straight line between two heights whose own e^(-z / H) are e0 and e1 */
  const mean = (z0        , z1        , e0        , e1        , H        )         => { const dz = z1 - z0; return dz < 1e-3 * H && dz > -1e-3 * H ? (e0 + e1) / 2 : H * (e0 - e1) / dz; };
  /* the share of a straight line between two heights that lies under a top */
  const under = (z0        , z1        , top        )         => z0 <= top && z1 <= top ? 1 : z0 >= top && z1 >= top ? 0 : z0 < z1 ? (top - z0) / (z1 - z0) : (top - z1) / (z0 - z1);
  /* The glow along one line of sight: from an eye hO over the ground under it (which is height nought here) at (ox, oy),
     toward the unit vector u of the battle's frame (x east, y south, z up). The air's glow is added to out by colour,
     cd/m2, and the lit deck's, times its cover, to dk where one is given. g0 is the battle z of that ground. */
  function radiance(S       , Q     , g0        , ox        , oy        , hO        , ux        , uy        , uz        , N        , out                         , o        , dk                                 , od = 0)       {
    const SL = root.CinderSkylight, HR = SL.HR, HA = SL.HA, WA = SL.W_A, g = SL.G_A, gg = g * g, A = Q.A, kR = A.kR, kA = A.kA;
    const A2 = (ux * ux + uy * uy) / (2 * RE), eRo = exp(-hO / HR), eAo = exp(-hO / HA);
    /* how far the line goes: to the ground if it meets it, else to the top of the air; and to the deck */
    const reach = (h        )         => A2 > 1e-13 ? (-uz + sqrt(Math.max(0, uz * uz + 4 * A2 * (h - hO)))) / (2 * A2) : (h - hO) / Math.max(1e-9, uz);
    let Lmax = reach(model.top);
    if (uz < 0) { const d = uz * uz - 4 * A2 * hO; if (d >= 0) Lmax = A2 > 1e-13 ? (-uz - sqrt(d)) / (2 * A2) : hO / -uz; }
    const deck = Q.cover > 0 && Q.base === Q.base && Q.base > hO && uz > 0, lc = deck ? Math.min(Lmax, reach(Q.base)) : Infinity, thru = 1 - Q.cover;
    const pk = 3 / (16 * PI), mk = 3 / (8 * PI) * (1 - gg) / (2 + gg);
    for (let n = 0; n < S.length; n++) {
      const s = S[n], wx = s.x - ox, wy = s.y - oy, D2 = wx * wx + wy * wy, zs = Math.max(0, s.z - g0), Zs = zs - D2 / (2 * RE), wz = Zs - hO;
      const ls = wx * ux + wy * uy + wz * uz, b = sqrt(Math.max(0, D2 + wz * wz - ls * ls) + s.a * s.a);
      const p0 = DM.atan(-ls / b), p1 = DM.atan((Lmax - ls) / b), dp = (p1 - p0) / N;
      if (!(dp > 0)) continue;
      const eRs = exp(-zs / HR), eAs = exp(-zs / HA), upx = wx / RE, upy = wy / RE;
      const lam = s.lam, iso = s.iso, up = s.up || null;
      for (let k = 0; k <= N; k++) {
        /* the last turn is the deck's underside where the line meets it */
        const atDeck = k === N;
        if (atDeck && !(dk && deck && lc < Lmax)) break;
        const l = atDeck ? lc : ls + b * DM.tan(p0 + (k + 0.5) * dp);
        if (!(l > 0)) continue;
        const X = ux * l, Y = uy * l, Z = hO + uz * l, hP = Math.max(0, Z + (X * X + Y * Y) / (2 * RE));
        const dx = X - wx, dy = Y - wy, dz = Z - Zs, st = sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const cpsi = (dx * upx + dy * upy + dz) / st;
        if (cpsi <= 0 && !s.all) continue;
        const cp = cpsi > 0 ? cpsi : 0, ub = up && cpsi > 0 ? bandOf(cp) * 3 : -1;
        const eR = exp(-hP / HR), eA = exp(-hP / HA);
        const tR = mean(zs, hP, eRs, eR, HR) * st + mean(hO, hP, eRo, eR, HR) * l, tA = mean(zs, hP, eAs, eA, HA) * st + mean(hO, hP, eAo, eA, HA) * l;
        const tW = Q.wx * (under(zs, hP, Q.wxTop) * st + under(hO, hP, Q.wxTop) * l) + Q.fog * (under(zs, hP, Q.fogTop) * st + under(hO, hP, Q.fogTop) * l);
        if (atDeck) {
          /* what falls on the underside there, sent back evenly, and seen through the air under it */
          const f = Q.cover * Q.alb / PI * cp / (st * st + s.a * s.a);
          for (let c = 0; c < 3; c++) dk [od + c] += (lam[c] * cp + iso[c] + (ub >= 0 ? up [ub + c] : 0)) * exp(-(kR[c] * tR + kA[c] * tA + tW)) * f;
          continue;
        }
        /* the turn at P: from the source's line to the eye's (above a deck, by what its gaps let up) */
        const cth = -(dx * ux + dy * uy + dz * uz) / st, t = 1 + gg - 2 * g * cth, pR = pk * (1 + cth * cth), pA = mk * (1 + cth * cth) / (t * sqrt(t));
        const wk = ((hP < Q.wxTop ? Q.wx : 0) + (hP < Q.fogTop ? Q.fog : 0)) * pA;
        const f = (l < lc ? 1 : thru) * dp / b;
        if (f <= 0) continue;
        for (let c = 0; c < 3; c++) out[o + c] += (lam[c] * cp + iso[c] + (ub >= 0 ? up [ub + c] : 0)) * exp(-(kR[c] * tR + kA[c] * tA + tW)) * (kR[c] * eR * pR + WA * kA[c] * eA * pA + wk) * f;
      }
    }
  }

  /* ---- a sky map -------------------------------------------------------------------------------------------------------- */
  /* Rows by height, finer near the level as the sky's own table is (el = 90 v^2, v the row's share); columns by the angle
     round from the battle's x (east) through its y (south), which is where a shader's atan(d.y, d.x) looks it up. */
  const rowEl = (j        , H        )         => { const v = (j + 0.5) / H; return PI / 2 * v * v; };
  function start(sim     , eye     , W        , H        , N        , src      , air      )      {
    const S = src || sources(sim), Q = air || airOf(sim), g0 = groundZ(sim, eye.x, eye.y);
    return { W, H, N, S, Q, g0, x: eye.x, y: eye.y, h: Math.max(1, (eye.z != null ? eye.z : g0 + 1.7) - g0), i: 0, data: new Float32Array(W * H * 3), deck: new Float32Array(W * H * 3), key: S.key + '#' + Q.key, t: sim.time || 0 };
  }
  /* so many directions more; true when the map is whole */
  function advance(J     , n        )          {
    const end = Math.min(J.W * J.H, J.i + n);
    if (J.S.list.length) for (; J.i < end; J.i++) {
      const j = Math.floor(J.i / J.W), i = J.i - j * J.W, el = rowEl(j, J.H), a = ((i + 0.5) / J.W - 0.5) * 2 * PI, c = DM.cos(el);
      radiance(J.S.list, J.Q, J.g0, J.x, J.y, J.h, c * DM.cos(a), c * DM.sin(a), DM.sin(el), J.N, J.data, J.i * 3, J.deck, J.i * 3);
    } else J.i = J.W * J.H;
    return J.i >= J.W * J.H;
  }
  function finish(J     )      {
    const W = J.W, H = J.H, d = J.data, k = J.deck, E = [0, 0, 0];
    let mean = 0, mx = 0, mEl = 0, mAz = 0, luxAir = 0, ls = 0, lw = 0;
    for (let j = 0; j < H; j++) {
      const v = (j + 0.5) / H, el = PI / 2 * v * v, dO = DM.cos(el) * (PI * v / H) * (2 * PI / W), se = DM.sin(el);
      for (let i = 0; i < W; i++) {
        const o = (j * W + i) * 3, L = lum(d, o), Lk = lum(k, o);
        for (let c = 0; c < 3; c++) E[c] += (d[o + c] + k[o + c]) * se * dO;
        luxAir += L * se * dO;
        mean += (L + Lk) * dO;
        /* (the lowest 30 degrees: what an eye looking about on the ground has before it, as skylight.ts takes a sky's) */
        if (el < 30 * RAD) { ls += (L + Lk) * dO; lw += dO; }
        if (L > mx) { mx = L; mEl = el / RAD; mAz = ((((i + 0.5) / W - 0.5) * 360 + 90) % 360 + 360) % 360; }
      }
    }
    const lux = lum(E), top = (H - 1) * W, zen = [0, 0, 0];
    for (let i = 0; i < W; i++) for (let c = 0; c < 3; c++) zen[c] += d[(top + i) * 3 + c] / W;
    return { W, H, data: d, deck: k, key: J.key, t: J.t, x: J.x, y: J.y, h: J.h, lux, luxAir, cover: J.Q.cover, col: lux > 0 ? [E[0] / lux, E[1] / lux, E[2] / lux] : [1, 1, 1], mean: mean / (2 * PI), low: lw > 0 ? ls / lw : 0,
      zen, zenL: lum(zen), max: { L: mx, el: mEl, az: mAz }, near: J.S.near, far: J.S.far, towns: J.S.towns };
  }
  function map(sim     , eye     , opts      )      {
    const o = opts || {}, J = start(sim, eye, o.W || model.W, o.H || model.H, o.N || model.N);
    advance(J, J.W * J.H);
    return finish(J);
  }
  /* a map's luminance el degrees up on the compass bearing az (from north through east), cd/m2 */
  function lumAt(M     , el        , az        , out           )         {
    if (!M || !(el > -1)) { if (out) out[0] = out[1] = out[2] = 0; return 0; }
    /* the compass bearing az is the battle's direction (sin az, -cos az): round from x by az - 90 degrees */
    const W = M.W, H = M.H, u = ((((az - 90) / 360 + 0.5) % 1) + 1) % 1 * W - 0.5, v = sqrt(clamp(el, 0, 90) / 90) * H - 0.5;
    const i0 = Math.floor(u), fu = u - i0, j0 = clamp(Math.floor(v), 0, H - 1), j1 = Math.min(H - 1, j0 + 1), fv = clamp(v - j0, 0, 1), a = ((i0 % W) + W) % W, b = (a + 1) % W, d = M.data;
    let L = 0;
    for (let c = 0; c < 3; c++) {
      const x = (d[(j0 * W + a) * 3 + c] * (1 - fu) + d[(j0 * W + b) * 3 + c] * fu) * (1 - fv) + (d[(j1 * W + a) * 3 + c] * (1 - fu) + d[(j1 * W + b) * 3 + c] * fu) * fv;
      if (out) out[c] = x;
      L += LUM[c] * x;
    }
    return L;
  }
  function zenith(sim     , eye     )           {
    const S = sources(sim), out = [0, 0, 0];
    if (S.list.length) { const g0 = groundZ(sim, eye.x, eye.y); radiance(S.list, airOf(sim), g0, eye.x, eye.y, Math.max(1, (eye.z != null ? eye.z : g0 + 1.7) - g0), 0, 0, 1, 2 * model.N, out, 0); }
    return out;
  }

  /* ---- kept for the battle and for the picture --------------------------------------------------------------------------- */
  /* what may have changed since the last look, cheaply: the lamps' count of changes, the storm's hand on the grid, the
     fires, a flare burning (by two seconds), the battle's clock by model.every (the air, the cloud, the dusk, the far
     towns' grids), and where and when on the atlas the battle stands */
  function mark(sim     )         {
    const Pw = sim.power, t = sim.time || 0, A = sim.atlas, w = A && A.where, wh = A && A.when;
    let fl = 0;
    for (const f of sim.flares || []) if (f.burning) fl++;
    return (Pw ? Pw.serial + (Pw.gic ? 'g' : '') : '-') + '|' + (sim.fires ? sim.fires.length : 0) + '|' + (fl ? fl + ':' + Math.floor(t / 2) : 0) + '|' + Math.floor(t / model.every) +
      (w ? '|' + w.lat + ',' + w.lon + '@' + (wh ? wh.t : '') : '');
  }
  const KEPT = new WeakMap             ();
  const kept = (sim     )      => { let k = KEPT.get(sim); if (!k) { k = { g: null, gm: '', m: null, job: null, jm: '', mm: '', out: null, dk: null }; KEPT.set(sim, k); } return k; };
  const NONE = { lux: 0, col: [1, 1, 1], mean: 0, low: 0, zenL: 0 };
  /* The battle's one reading: the glow from the middle of its map, a man's height up. Worked when what shines has
     changed, the same in the page and in a headless run (the battle's own maths, the battle's own clock). */
  function ground(sim     )      {
    if (model.on === false || !sim || !sim.map || !DM || !root.CinderSkylight) return NONE;
    const K = kept(sim), m = mark(sim);
    if (K.g && K.gm === m) return K.g;
    K.gm = m;
    const S = sources(sim);
    if (!S.list.length) return (K.g = NONE);
    const Q = airOf(sim), key = S.key + '#' + Q.key;
    if (K.g && K.g.key === key) return K.g;
    const x = sim.map.w / 2, y = sim.map.h / 2, J = start(sim, { x, y, z: groundZ(sim, x, y) + 1.7 }, model.gW, model.gH, model.gN, S, Q);
    advance(J, J.W * J.H);
    return (K.g = finish(J));
  }
  /* The picture's: the sky from the camera's eye, worked a few directions a call and handed over whole, so a frame never
     waits for it. Null until the first is whole (or nothing shines). */
  function sky(sim     , eye     , budget = 16)      {
    if (model.on === false || !sim || !eye || !DM || !root.CinderSkylight) return null;
    const K = kept(sim), m = mark(sim) + '|' + Math.round(eye.x / 25) + ':' + Math.round(eye.y / 25) + ':' + Math.round((eye.z || 0) / 10);
    if (!K.job && m !== K.mm) {
      K.mm = m;
      const J = start(sim, eye, model.W, model.H, model.N);
      if (!J.S.list.length) K.m = null;
      else if (!K.m || K.m.key !== J.key || Math.abs(K.m.x - J.x) > 12 || Math.abs(K.m.y - J.y) > 12 || Math.abs(K.m.h - J.h) > 5) K.job = J;
    }
    if (K.job && advance(K.job, budget)) { K.m = finish(K.job); K.job = null; }
    return K.m;
  }

  root.CinderSkyGlow = { model, sources, streets, lampOut, townLight, townSrc, bands: KB, bandW, airOf, decksOver, radiance, map, sky, ground, lumAt, zenith, rowEl };
})(typeof globalThis !== 'undefined' ? globalThis : this);
