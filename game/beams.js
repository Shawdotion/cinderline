/* GENERATED from src/beams.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* beams.ts (By their own light 7.422): ONE MODEL OF EVERY LAMP THAT THROWS A BEAM.

   A light on a rifle, a torch taped to one, a torch in the hand, a lamp on the head, a car's dipped pair, a spotlight on a
   lorry, a launch's searchlight, a helicopter's: each was a rule of its own in the file it was first wanted in (12,000 cd in
   a cone cut off at 20 m; a core and a fade; a patch baked every ten degrees), through walls, and none was a lamp. Now each
   is a lamp: a glowing spot of so many candela a square millimetre and so wide, at the focus of a mirror so deep and so
   wide. What it throws follows from those four, and the battle and the picture read the one law.

     THE BEAM      A mirror cannot make light brighter than the spot it reflects. Looked at from far down the beam, each
                   lit piece of the mirror's face shows the spot itself, so
                       I0 = L x A                L the spot's luminance (cd/m2), A the mirror's lit face (m2)
                   and that is all the candela there can be, whatever the lumens. How wide it is: each piece of the mirror
                   throws an image of the spot as wide as the spot looks from that piece, a / r (a the spot's radius, r the
                   way from the focus to the piece, f + rho^2 / 4 f on a paraboloid of focal length f at rho off its line).
                   The rim, furthest off, throws the smallest image and the middle the largest. Laid over one another
                   they are the HOT SPOT, out to th_c = a / r(R), where every piece still shows the spot, and the CORONA
                   round it, out to th_m = a / f, as fewer and fewer do:
                       M(th) = (1/th - 1/th_m) / (1/th_c - 1/th_m)
                   (summed over the beam it holds pi I0 th_c th_m lumens). What leaves the spot straight out of the front
                   and never meets the mirror is the SPILL: L x (the spot's own area), out to the rim's shadow.
     ITS EDGE      M stops dead at th_m, and no lamp's light does: on a bare wall it would be a disc cut out with scissors. The
                   mirror's face (orange peel, a lens's pillows, or only its polish) blurs every image by its own few tenths of
                   a degree or more. So M is blurred by that once, when the game loads, and what comes of it is a bell:
                       I(th) = I0 / (1 + (th / al)^n)^4
                   I0 the blurred middle, al from where the blurred beam is half as bright, and n from its lumens, which blurring
                   does not change. The bell lies within a few hundredths of the blurred mirror all the way out, for every lamp here
                   with a texture to speak of, and is one line to work, in the battle and in the picture.
     NEAR A WIDE MIRROR the beam is a column as wide as the mirror, and opens from there: it goes as though from a point ap
                   behind the face, ap = R sqrt(pi I0 / lumens), so that at the face the same lumens cross the mirror's own area. A rail
                   light's is a hand's breadth and is left out; a yard of mirror's is forty metres.
     CHECKED       against what makers and manuals print, as recalled: the 60 inch army searchlight of 1942, 746 million candela by this against
                   800; a police helicopter's 1,600 W xenon, 27 million against 30; a pair of dipped headlamps keeps the
                   approval's own shape (traffic.ts beamCd), whose cut-off no plain mirror gives.
     THE AIR       takes its share along the line, e^(-beta d), beta the battle's own air (light-seen.ts), its smoke with it.
     WHAT IT MEETS A wall between stops it. Where the beam lands, the thing gives back a quarter of it every way (rho .25, EST):
                   the POOL lights the street round it, and the man who holds the lamp. In a room the walls hand it round
                   until the whole room is lit, E = Phi rho / (A (1 - rho)) (the integrating sphere, as interior-light.ts).
     ITS OWN LIT AIR The air gives back a little of the beam, and some of that to the eye beside the lamp: a veil over all he
                   looks at by it. His line of sight runs through a fan of the beam, from where it comes into the light out to
                   what he looks at, and each piece of it is as bright as it is near, so that
                       veil = beta p / h x (the candela of that fan, summed over its angle)
                   beta the air's (1/m), p the share it turns straight back (.022 a steradian), h how far his eye is from the lamp.
                   So a lamp beside the eye dazzles its owner and one at arm's length hardly does; in a fog the lamp on a man's
                   brow shows him a white wall; and the men of a searchlight stood well away from it to see by it.
     IN THE EYES   A lamp that shines on a man's eye lays a veil over what he looks at, 10 E / th^2 (eyesight.ts), and
                   takes the dark from him: he sees the lamp and not who holds it.
     THE COLOUR    counts for the eye that comes after: the rods hardly answer to deep red, so a red filter leaves a man his night
                   sight (the share of a light the rods get against the cones: 2 for a white LED, 1.4 for a filament, .06 for red).
     INFRARED      lights nothing for the bare eye. Through an image tube it is light: given here as the candela of lamp
                   light that would drive a third generation tube as hard (850 nm: 0.17 A/W against 1,900 microamps a lumen,
                   some 90 lm a watt).

   sim._beams is the list of what is lit, made each step; every reader (luxAt, the eye's veil, goggles, the picture) reads it.
   S.beamModel.on is the switch (S.livingSwitches): off, the old rules stand. Nothing here is random; the battle's maths kit. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation, DM = root.CinderDMath;
  if (!S || !DM) return;
  const P = S.prototype, EY = root.CinderEyesight, RAD = Math.PI / 180;
  const BM      = S.beamModel || (S.beamModel = {});
  if (BM.on == null) BM.on = true;
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('beamModel')) L.push('beamModel'); }
  Object.assign(BM, {
    rho: 0.25,            // the share of a beam that what it lands on gives back (EST: earth, brick, cloth)
    rhoRoom: 0.45,        // and a room's walls, floor and ceiling (interior-light.ts)
    least: 0.004,         // lux under which a beam's light on a thing is not asked after (a moonless night's is .001 to .002)
    pool: 16,             // how far from its pool a beam's giving back is reckoned (m)
    glareLeast: 4e-4,     // lux on an eye under which a lamp in the view veils nothing
    every: 0.1,           // s between looks at where a beam lands, and at which lamps shine in an eye
    keep: 0.5,            // s a wall found (or not) between a lamp and a thing is remembered while neither moves
    back: 0.0224,         // the share of what the air scatters that it sends straight back, for each steradian (beam-air.ts: the same two bells)
    red: 0.09,            // the share of a white lamp's light its red glass lets through (EST)
    skip: null,           // whose own lamps the light at a place is asked without (lamp-kit.ts: would he want one?)
  });

  /* ---- the lamps ------------------------------------------------------------------------------------------------------
     (off: how far from the eye that works it, m; a man's own as he holds it, lamp-kit.ts)
     lum the spot's luminance (cd/mm2), a its radius (mm), f the mirror's focal length, R its radius, in the radius of the
     hole in its middle (mm), eff what the mirror and the glass keep, tex the spread of its face (degrees), rim the
     half-angle its rim shades the spill at (degrees), rgb its light, sp the rods' share, kg its weight with its cells, h the hours they last.
     Figures as recalled of the things themselves, else EST. */
  const LAMPS      = {
    rail: { name: 'Weapon light', says: 'an LED lamp the size of a thumb on the rifle\'s rail', lum: 100, a: 0.85, f: 3.4, R: 12.5, in: 6.8, eff: 0.8, tex: 1, rim: 44, rgb: [0.93, 0.98, 1], sp: 2, kg: 0.16, h: 1.5 },
    taped: { name: 'Torch taped to the fore-end', says: 'a shop\'s LED torch and a roll of tape', lum: 75, a: 1.1, f: 3, R: 10, in: 6, eff: 0.75, tex: 1.2, rim: 38, rgb: [0.88, 0.97, 1], sp: 2.1, kg: 0.3, h: 2 },
    hand: { name: 'Hand torch', says: 'a small LED torch in the hand', lum: 45, a: 0.8, f: 3.5, R: 11, in: 7, eff: 0.75, tex: 1.1, rim: 36, rgb: [0.95, 0.98, 1], sp: 1.9, kg: 0.13, h: 5 },
    angle: { name: 'Angle-head torch', says: 'the old army torch: a bulb, two big cells, its head at a right angle, hung on the chest', lum: 5, a: 0.4, f: 6, R: 21, in: 4, eff: 0.6, tex: 1.4, rim: 52, rgb: [1, 0.72, 0.36], sp: 1.3, ring: 0.3, kg: 0.55, h: 8 },
    head: { name: 'Headlamp', says: 'a lamp on the head: both hands free, and it looks where he looks', lum: 40, a: 0.9, f: 4, R: 10, in: 8, eff: 0.8, tex: 4, rim: 60, rgb: [0.97, 0.98, 1], sp: 1.9, kg: 0.09, h: 6 },
    ir: { name: 'Infrared illuminator', says: 'an infrared lamp in the aiming laser\'s box: nothing to the bare eye, a torch through goggles', I0: 1050, tc: 1.5, tm: 3, tex: 0.3, rim: 0, ir: true, rgb: [1, 1, 1], sp: 0, kg: 0, h: 6 },
    spot: { name: 'Spotlight', says: 'a halogen spotlight turned by hand on a vehicle', lum: 22, a: 1.9, f: 26, R: 75, in: 12, eff: 0.72, tex: 0.4, rim: 50, rgb: [1, 0.86, 0.62], sp: 1.5, ring: 0.12, kg: 2, h: Infinity, off: 0.6 },
    post: { name: 'Post searchlight', says: 'a halogen floodlamp in a deep dish on a post', lum: 22, a: 3.2, f: 26, R: 75, in: 12, eff: 0.72, tex: 1.2, rim: 50, rgb: [1, 0.86, 0.62], sp: 1.5, ring: 0.1, kg: 6, h: Infinity, off: 2 },
    boat: { name: 'Boat searchlight', says: 'a foot across on a wheelhouse roof', lum: 40, a: 5, f: 60, R: 150, in: 20, eff: 0.7, tex: 0.3, rim: 48, rgb: [1, 0.88, 0.66], sp: 1.5, ring: 0.1, kg: 14, h: Infinity, off: 1.5 },
    heli: { name: 'Helicopter searchlight', says: '1,600 watts of xenon under the nose', lum: 600, a: 1.6, f: 40, R: 140, in: 20, eff: 0.75, tex: 0.25, rim: 40, rgb: [0.94, 0.97, 1], sp: 2.2, kg: 25, h: Infinity, off: 1.8 },
    arc: { name: 'Carbon-arc searchlight', says: 'a yard of mirror and a burning arc, on a lorry or a trailer', lum: 650, a: 5, f: 400, R: 440, in: 60, eff: 0.55, tex: 0.12, rim: 30, back: true, rgb: [0.92, 0.96, 1], sp: 2.3, kg: 900, h: Infinity, off: 5 },
    land: { name: 'Landing light', says: 'a 600 watt sealed beam under a helicopter\'s nose', lum: 30, a: 4.2, f: 40, R: 92, in: 12, eff: 0.75, tex: 1.5, rim: 40, rgb: [1, 0.87, 0.64], sp: 1.5, kg: 4, h: Infinity, off: 1.8 },
    /* (Borrowed light 7.425) A MACHINE'S LAMPS BEHIND, each pair as one: figures in the middle of what the approval asks of every
       one sold in Europe (UN R7, series 02: a tail lamp 4 to 12 cd, a stop lamp 60 to 185; 35 hundredths of it at least ten
       degrees to the side and a tenth at twenty; and from anywhere behind, 80 degrees off, .05 cd and .3). `side` is what the lens
       throws all about (cd): seen from there, and lighting next to nothing. rear: they light a road and not a wall, and their pool is not reckoned.
       A signal's red (y .31 to .33 of the colour chart, next to no blue) is redder than a screen can show: a screen's own red is the nearest */
    tail: { name: 'Tail lamps', says: 'a pair of red lamps behind: to be seen by', rear: true, I0: 14, tc: 9, tm: 26, tex: 4, rim: 80, side: 1.2, rgb: [1, 0, 0], sp: 0.06, kg: 0, h: Infinity },
    stop: { name: 'Stop lamps', says: 'the red pair the brake pedal lights', rear: true, I0: 180, tc: 9, tm: 26, tex: 4, rim: 80, side: 8, rgb: [1, 0, 0], sp: 0.06, kg: 0, h: Infinity },
    dip: { name: 'Dipped headlamps', says: 'a pair of dipped headlamps, cut off above', dip: true, I0: 30000, tc: 6, tm: 26, rim: 0, rgb: [1, 0.95, 0.86], sp: 1.6, kg: 0, h: Infinity },
  };
  /* A mirror's beam blurred by its face, th off its line, as a share of the bare mirror's middle: M averaged over a bell s wide
     (rings of it, and places round each) */
  const RINGS = 24, ROUND = 12, SPAN = 3.5, ringW           = [], ca           = [], sa           = [];
  let ringAll = 0;
  for (let i = 0; i < RINGS; i++) { const r = (i + 0.5) / RINGS * SPAN; ringW.push(DM.exp(-r * r / 2) * r); ringAll += ringW[i]; }
  for (let j = 0; j < ROUND; j++) { const a = (j + 0.5) / ROUND * Math.PI; ca.push(DM.cos(a)); sa.push(DM.sin(a)); }
  function blurred(tc        , tm        , s        , th        )         {
    const B = 1 / (1 / tc - 1 / tm); let q = 0;
    for (let i = 0; i < RINGS; i++) {
      const r = (i + 0.5) / RINGS * SPAN * s; let w = 0;
      for (let j = 0; j < ROUND; j++) { const x = th + r * ca[j], y = r * sa[j], t = Math.sqrt(x * x + y * y); w += t <= tc ? 1 : t >= tm ? 0 : (1 / t - 1 / tm) * B; }
      q += ringW[i] * w / ROUND;
    }
    return q / ringAll;
  }
  /* the bell is half as bright where (th / al)^n = 2^(1/4) - 1, and ends (END of its middle, taken off so that nothing stops short) where it is 7 */
  const HALF = Math.sqrt(Math.sqrt(2)) - 1, END = 1 / 4096;
  /* how many times pi x (half-angle)^2 x I0 a bell of steepness n = 2 / u holds in lumens: 1 a flat disc, 1.44 a bell-curve's, 1.76 at the widest */
  const holds = (u        )         => u * (1 - u) * (2 - u) * (3 - u) * Math.PI / (6 * DM.sin(Math.PI * u)) * DM.pow(HALF, -u);
  /* what follows from the figures: its candela, how wide and how steep its beam, its spill, its lumens */
  function work(k        , L     )      {
    L.key = k;
    let tc = (L.tc || 0) * RAD, tm = (L.tm || 0) * RAD, I0 = L.I0;
    if (!I0) {
      const r = (rho        ) => L.f + rho * rho / (4 * L.f); tc = L.a / r(L.R); tm = L.a / r(L.in || 0);
      I0 = L.lum * Math.PI * (L.R * L.R - (L.in || 0) * (L.in || 0)) * L.eff;
      L.Is = L.back ? 0 : L.lum * Math.PI * L.a * L.a * 0.9;   // (back: the arc's bright crater faces the mirror: nothing leaves by the front but what the mirror sends)
    } else L.Is = L.side || 0;
    L.bare = I0; L.core = Math.PI * I0 * tc * tm;
    const s = Math.max(0.05, L.tex || 0) * RAD, mid = blurred(tc, tm, s, 0);
    let a = 0, b = tm + 3 * s; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (blurred(tc, tm, s, m) > mid / 2) a = m; else b = m; }
    const half = (a + b) / 2, F = tc * tm / (half * half * mid);
    a = 0.15; b = 0.99; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (holds(m) < F) a = m; else b = m; }
    L.n = 4 / (a + b); L.al = half * DM.pow(HALF, -1 / L.n); L.out = L.al * DM.pow(7, 1 / L.n);
    L.I0 = I0 * mid; L.disc = half;   // (disc: how far off its line it is half as bright (rad): the half of the pool a man sees by)
    L.rim *= RAD;
    const sr = DM.sin(L.rim), ap = L.R && !L.dip ? L.R / 1000 * Math.sqrt(Math.PI * L.I0 / L.core) : 0;
    L.near = ap < 1 ? ap : 0; L.ap = ap < 1 ? 0 : ap;
    L.lm = L.core + Math.PI * L.Is * sr * sr;
    L.wide = Math.max(L.out, L.rim * 1.07); L.cosWide = DM.cos(Math.min(1.5, L.wide));
    if (L.dip) { L.I0 = I0; L.cosWide = 0.2; L.core = L.lm = 1187; }   // (traffic.ts: the pair's light by its law, summed)
    /* the beam's candela summed from x off its line out to its end (cd rad), at 64 places, close together near its middle */
    const N = 64, G = L.fan = new Float64Array(N + 1);
    if (!L.dip) for (let i = N - 1; i >= 0; i--) {
      const x0 = L.out * i * i / (N * N), x1 = L.out * (i + 1) * (i + 1) / (N * N); let s = 0;
      for (let j = 0; j < 4; j++) s += beam(L, x0 + (x1 - x0) * (j + 0.5) / 4); G[i] = G[i + 1] + s * (x1 - x0) / 4;
    }
    return L;
  }
  const KEYS = Object.keys(LAMPS);
  KEYS.forEach((k, i) => { work(k, LAMPS[k]).row = i; });

  /* THE LAW: the candela a lamp sends th radians off its line */
  function beam(L     , th        )         {
    if (!(th > 1e-6)) return L.I0; if (th >= L.out) return 0;
    let y = 1 + DM.pow(th / L.al, L.n); y *= y;
    return L.I0 * (1 / (y * y) - END) / (1 - END);
  }
  function spill(L     , th        )         {
    if (!(L.Is > 0 && th < L.rim * 1.07)) return 0;
    let e = (L.rim * 1.07 - th) / (L.rim * 0.14); e = e >= 1 ? 1 : e * e * (3 - 2 * e); return L.Is * DM.cos(th) * e;
  }
  const candela = (L     , th        )         => beam(L, th) + spill(L, th);
  /* (its candela from x off its line outward, x less than nought on the far side of it) */
  function fan(L     , x        )         {
    const a = x < 0 ? -x : x; let f = 0;
    if (a < L.out) { const s = 64 * Math.sqrt(a / L.out), i = Math.min(63, s | 0); f = L.fan[i] + (L.fan[i + 1] - L.fan[i]) * (s - i); }
    return x < 0 ? 2 * L.fan[0] - f : f;
  }

  /* ---- what is lit ----------------------------------------------------------------------------------------------------- */
  /* the air's extinction (1/m), the battle's own along a level line at a man's height, asked again now and then */
  function airOf(sim     )         {
    let A = sim._beamAir;
    if (!A || sim.time - A.t > 5 || sim.time < A.t || A.w !== sim.weather) {
      const SE = root.CinderLightSeen; let beta = 2e-4;
      try { if (SE && SE.depth && !sim.place) { const m = (sim.size || 200) / 2, g = sim.heightAt ? sim.heightAt(m, m) : 0, o = SE.depth(sim, { x: m - 50, y: m, z: g + 1.5 }, { x: m + 50, y: m, z: g + 1.5 }); beta = Math.max(0, (o.cloud || 0) + (o.clear || 0) + (o.weather || 0) + (o.fog || 0)) / 100; } } catch (e) { /* a partial stack: the clear air's */ }
      A = sim._beamAir = { t: sim.time, w: sim.weather, beta };
    }
    return A.beta;
  }
  const HIGH      = { prone: 0.35, crouch: 1, stand: 1.45 };
  function room(sim     , x        , y        )      {
    if (!sim.roomAt) return null;
    let R = null; try { R = sim.roomAt({ x, y }); } catch (e) { R = null; }
    return R && R.room ? R : null;
  }
  /* one lit lamp: where, which way (a unit line), which lamp, how much of its light it gives (a filter, a flat cell) */
  function put(sim     , out       , id     , who     , key        , x        , y        , z        , a        , e        , k        , extra      )      {
    const L = LAMPS[key]; if (!L || !(k > 0)) return null;
    const ce = DM.cos(e), b      = { id, who, key, L, x, y, z, dx: ce * DM.cos(a), dy: ce * DM.sin(a), dz: DM.sin(e), k, ir: !!L.ir, rgb: L.rgb, sp: L.sp, I0: L.I0 * k, reach: 0, pool: null, room: null, fill: 0, off: L.off || 0.3, next: null, cloud: null };
    if (extra) Object.assign(b, extra);
    b.reach = Math.min(4000, Math.sqrt(b.I0 / BM.least));
    out.push(b); return b;
  }
  /* along a line from (x, y, z) to the first thing that stops light, or the ground: how far, whether it is a wall, and the way it faces */
  function trace(sim     , x        , y        , z        , dx        , dy        , dz        , D        , ignore     )      {
    let d = Infinity, wall = false, n           = [0, 0, 1];
    /* (no farther than where its line is already under the ground, found in a few strides: most lamps look down) */
    if (sim.heightAt) for (let s = 1; s < D; s *= 1.34) if (z + dz * s < sim.heightAt(x + dx * s, y + dy * s)) { D = s; break; }
    sim._lampLine = true;   // (craft.ts: a line of light, which the lamp's own box does not stop)
    try {
      const r = sim.ray ? sim.ray({ x, y, z }, { x: x + dx * D, y: y + dy * D, z: z + dz * D }, ignore) : null;
      if (r && r.t > 0) {
        d = r.t * D; wall = !(r.o && r.o.terrain);
        if (wall) n = r.nx != null ? [r.nx, r.ny || 0, 0] : r.axis === 'x' ? [dx > 0 ? -1 : 1, 0, 0] : r.axis === 'y' ? [0, dy > 0 ? -1 : 1, 0] : [0, 0, dz > 0 ? -1 : 1];
      }
    } catch (e) { /* no walls to ask */ } finally { sim._lampLine = false; }
    /* the ground under its line, where the battle's ray does not know it: stepped out by a third each time, then halved down on where it goes under */
    if (sim.heightAt && !sim.groundHit) {
      const e = Math.min(D, d); let s0 = 0, s1 = 1;
      const under = (s        ) => z + dz * s < sim.heightAt(x + dx * s, y + dy * s);
      for (; s1 < e; s0 = s1, s1 *= 1.34) if (under(s1)) break;
      s1 = Math.min(s1, e);
      if (under(s1)) { for (let i = 0; i < 7; i++) { const m = (s0 + s1) / 2; if (under(m)) s1 = m; else s0 = m; } d = s1; wall = false; n = [0, 0, 1]; }
    }
    return { d, wall, n };
  }
  /* where a beam lands: kept a tenth of a second */
  function land(sim     , b     )       {
    const M = sim._beamLand || (sim._beamLand = new Map()), id = b.key + b.id, K = sim._beamWalls || (sim._beamWalls = new Map());
    let w = K.get(id); if (!w) K.set(id, w = { at: 0, by: [new Map(), new Map(), new Map()] }); w.at = sim.time; b.walls = w.by; if (b.L.rear) return;
    let q = M.get(id);
    if (!q || sim.time - q.t >= BM.every || sim.time < q.t || q.dx * b.dx + q.dy * b.dy + q.dz * b.dz < 0.9998) {
      /* (its room, looked up while it is at it: the same tenth of a second) */
      q = trace(sim, b.x, b.y, b.z, b.dx, b.dy, b.dz, Math.min(b.reach, 400), b.who && b.who.id != null ? b.who : null);
      q.t = sim.time; q.dx = b.dx; q.dy = b.dy; q.dz = b.dz; q.R = room(sim, b.x, b.y);
      M.set(id, q);
    }
    b.d = q.d;
    if (q.d < Infinity) { const s = Math.max(0.05, q.d - 0.25); b.pool = { x: b.x + b.dx * s, y: b.y + b.dy * s, z: b.z + b.dz * s, n: q.n, wall: q.wall, I: BM.rho * b.L.core * b.k / Math.PI * DM.exp(-airOf(sim) * q.d) }; }
    else if (b.dz > 0.03 && BM.sky) BM.sky(sim, b, q);      // (Borrowed light 7.425) up on the cloud, if there is any: cloud-light.ts
    if (q.R) {
      const r = q.R.room, l = Math.max(0.5, r.x1 - r.x0), w = Math.max(0.5, r.y1 - r.y0), h = q.R.b.ceiling || 2.6, A = 2 * (l * w + l * h + w * h);
      b.room = r; b.fill = b.L.lm * b.k * BM.rhoRoom / (A * (1 - BM.rhoRoom));
    }
  }
  /* which lamp a man's light is: what his kit has on his rifle (attach.ts), or what he was given (u.lamp), a rail light else */
  function lampOfMan(sim     , u     )         {
    if (u.lamp && LAMPS[u.lamp]) return u.lamp;
    let f = null; try { f = sim.fitOf ? sim.fitOf(u) : null; } catch (e) { f = null; }
    return f && f.light === 'torch' ? 'taped' : 'rail';
  }
  const PLACE = { x: 0, y: 0, z: 0, a: 0, e: 0, off: 0.3 }, RED = { rgb: [1, 0.05, 0.01], sp: 0.06, red: true };
  /* every lamp lit in the battle now */
  function gather(sim     )        {
    const out        = [];
    if (sim._torches && sim._torches.length) for (const u of sim._torches) {
      if (!u.alive || !u.torch) continue;
      const key = lampOfMan(sim, u), q = PLACE;
      /* (lamp-kit.ts) where it is on him and which way it looks; without it, before his chest, along his look */
      if (S.lampPlace && S.lampKitModel && S.lampKitModel.on && !u.lampFree) S.lampPlace(sim, u, key, q);
      else { q.a = u.head ?? u.angle ?? 0; q.e = -0.04; q.x = u.x + DM.cos(q.a) * 0.4; q.y = u.y + DM.sin(q.a) * 0.4; q.z = (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + (HIGH[u.posture] || HIGH.stand); }
      q.off = 0.3;
      const b = put(sim, out, u.id, u, key, q.x, q.y, q.z, q.a, q.e, u.lampRed ? BM.red : 1, u.lampRed ? RED : null); if (b) b.off = q.off;
    }
    for (const f of BM.sources) f(sim, (id     , who     , key        , x        , y        , z        , a        , e        , k        , extra      ) => put(sim, out, id, who, key, x, y, z, a, e, k, extra));
    for (const b of out) land(sim, b);
    return out;
  }
  /* what else carries a lamp says so here: f(sim, put) (a car's pair, a launch's, a post's, an aircraft's) */
  BM.sources = BM.sources || [];
  BM.sources.push((sim     , lamp     ) => {
    const TR = S.traffic; if (!TR || !sim._lamps || !sim._lamps.length) return;
    for (const v of sim._lamps) { const q = TR.lampOf(v), g = sim.heightAt ? sim.heightAt(q.x, q.y) : 0; lamp('v' + v.id, v, 'dip', q.x, q.y, g + q.z, v.angle || 0, q.tp - 0.087, q.I / LAMPS.dip.I0, { ca: q.ca, sa: q.sa, tp: q.tp, tr: q.tr }); }   // (its line: the middle of its light, on the road some eight metres ahead)
  });

  /* (Borrowed light 7.425) and the lamps behind */
  BM.sources.push((sim     , lamp     ) => {
    const TR = S.traffic; if (!TR || !sim._rears || !sim._rears.length) return;
    for (const v of sim._rears) { const q = TR.rearOf(v); lamp('v' + v.id, v, v.rear > 1 ? 'stop' : 'tail', q.x, q.y, (sim.heightAt ? sim.heightAt(q.x, q.y) : 0) + q.z, q.a, q.e, q.k); }
  });

  /* ---- the light on a thing --------------------------------------------------------------------------------------------- */
  const FROM = { x: 0, y: 0, z: 0 }, TO = { x: 0, y: 0, z: 0 };
  function wallBetween(sim     , x        , y        , z        , x1        , y1        , z1        , ignore     )          {
    if (!sim.losBlocked) return false;
    FROM.x = x; FROM.y = y; FROM.z = z; TO.x = x1; TO.y = y1; TO.z = z1;
    BM.stats.los++;
    sim._lampLine = true; try { return !!sim.losBlocked(FROM, TO, ignore, null); } finally { sim._lampLine = false; }
  }
  /* The answer is kept between a lamp and what it shines at: a tenth of a second whatever moves (longer the farther off, for the light is
     the fainter: half a second at a kilometre, a second at two), and half a second while neither has gone half a man's width. Asked afresh thirty times a second, of headlamps a kilometre off down a motorway, it was four fifths of all
     the lamps cost. (which: the light on a thing, its pool's light on it, the lamp in his eyes) */
  const hand = (x        , y        , z        )          => x * x + y * y + z * z < 0.0625;
  function walled(sim     , b     , which        , p     , x        , y        , z        , x1        , y1        , z1        , ignore     )          {
    if (!b.walls || p.alive === undefined) return wallBetween(sim, x, y, z, x1, y1, z1, ignore);
    const M = b.walls[which], t = sim.time; let r = M.get(p);
    if (r) {
      const age = t - r.t, far = Math.abs(x - x1) + Math.abs(y - y1);
      if (age >= 0 && (age < BM.every * (far > 200 ? Math.min(10, far / 200) : 1) - 0.001 || age < BM.keep && hand(r.x - x, r.y - y, r.z - z) && hand(r.px - x1, r.py - y1, r.pz - z1))) return r.w;
      r.t = t;
    } else M.set(p, r = { t: t - M.size % 3 / 30, x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, w: false });      // (begun a step or two apart, so that they do not all fall due together)
    r.x = x; r.y = y; r.z = z; r.px = x1; r.py = y1; r.pz = z1;
    return r.w = wallBetween(sim, x, y, z, x1, y1, z1, ignore);
  }
  const smokeOn = (sim     )          => { const s = sim.smokeField || sim._smokeField; return !!(root.CinderSmokeField && root.CinderSmokeField.depth && s && ((s.smoke && s.smoke.liveCount) || (s.dust && s.dust.liveCount))); };
  /* the candela a lit lamp sends toward a point (dx, dy, dz, d away), its share of the air and of its filter taken */
  function toward(sim     , b     , dx        , dy        , dz        , d        , beta        )         {
    const dot = (dx * b.dx + dy * b.dy + dz * b.dz) / d, L = b.L;
    if (dot < L.cosWide && !(L.ap > 0 && dot > 0)) return 0;
    let I;
    if (L.dip) I = S.traffic.beamCd(L.I0, b.ca, b.sa, dx / d, dy / d, dz / d, b.tp, b.tr);
    else {
      const cx = dy * b.dz - dz * b.dy, cy = dz * b.dx - dx * b.dz, cz = dx * b.dy - dy * b.dx, off = Math.sqrt(cx * cx + cy * cy + cz * cz), th = DM.atan2(off / d, dot);
      /* (a wide mirror's from behind it, given as the candela that would do the same from the lamp) */
      if (L.ap > 0) { const w = dot * d + L.ap; I = beam(L, DM.atan2(off, w)) * d * d / (w * w + off * off) + spill(L, th); }
      else I = candela(L, th);
    }
    return I > 0 ? I * b.k * DM.exp(-beta * d) : 0;
  }
  /* the lux the lamps put at p (a man, a vehicle, a place {x, y, z?}): straight, off where they land, and off a room's walls.
     A man is lit where the beam strikes him best, from his shins to the top of him. */
  function lux(sim     , p     , ir         )         {
    const B = sim._beams; if (!B || !B.length) return 0;
    const g = p.z != null && p.posture == null && !p.vehicle ? null : sim.heightAt ? sim.heightAt(p.x, p.y) : 0;
    const lo = g == null ? p.z : g + 0.3, hi = g == null ? p.z : g + (p.posture === 'prone' ? 0.4 : p.posture === 'crouch' ? 1.1 : p.vehicle ? 2 : p.posture ? 1.7 : 1);
    const beta = airOf(sim);
    let E = 0, rm      = undefined;
    for (const b of B) {
      if (b.ir !== ir || (BM.skip && b.who === BM.skip)) continue;
      const own = b.who === p || p.of && b.who === p.of;      // (`of`: whose eye it is, asked of as a bare place)
      if (!own && !(b.cloud && lo > b.cloud.base)) {          // (Borrowed light 7.425: none of it goes up through the cloud it is laid on)
        const dx = p.x - b.x, dy = p.y - b.y, h2 = dx * dx + dy * dy;
        if (h2 < b.reach * b.reach) {
          const h = Math.sqrt(h2), flat = Math.sqrt(b.dx * b.dx + b.dy * b.dy) || 1e-6, zb = b.z + (b.L.dip ? S.traffic.beamRise(b.ca, b.sa, dx, dy, b.tp, b.tr) : b.dz / flat) * h, z = zb < lo ? lo : zb > hi ? hi : zb, dz = z - b.z, d = Math.max(0.15, Math.sqrt(h2 + dz * dz));
          const e = toward(sim, b, dx, dy, dz, d, beta) / (d * d);
          if (e > BM.least && (d < 0.6 || !walled(sim, b, 0, p, b.x, b.y, b.z, p.x, p.y, z, b.who && b.who.id != null ? b.who : null))) E += e;
        }
      }
      /* its pool gives back light on its own side, by the cosine off the way the thing it is on faces (Lambert's law) */
      if (b.pool && !b.room) {
        const q = b.pool, dx = p.x - q.x, dy = p.y - q.y, dz = (lo + hi) / 2 - q.z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < BM.pool * BM.pool) {
          const c = (dx * q.n[0] + dy * q.n[1] + dz * q.n[2]) / Math.sqrt(d2 + 1e-6), e = c > 0 ? c * q.I / (d2 + 0.25) : 0;
          if (e > BM.least && !walled(sim, b, 1, p, q.x + q.n[0] * 0.1, q.y + q.n[1] * 0.1, q.z + 0.1, p.x, p.y, (lo + hi) / 2, null)) E += e;
        }
      }
      if (b.fill > 0) { if (rm === undefined) { const R = room(sim, p.x, p.y); rm = R ? R.room : null; } if (rm === b.room) E += b.fill; }
    }
    return E;
  }
  BM.stats = { los: 0 };
  P.beamLuxAt = function (p     , ir          )         { return on(this) ? lux(this, p, !!ir) : 0; };
  /* what goggles see by besides: the infrared lamps' light on a thing */
  P.irLuxOn = function (v     )         { return on(this) && this._beamIr ? lux(this, v, true) : 0; };
  const on = (sim     )          => BM.on && !!(sim._beams && sim._beams.length);

  /* ---- a lamp in his eyes ----------------------------------------------------------------------------------------------- */
  const EYE = { x: 0, y: 0, z: 0 }, AIM = { x: 0, y: 0, z: 0 };
  /* the lamps that shine on a man's eye now: how far off his line they stand is asked of what he looks at */
  function facing(sim     , u     )        {
    if (u._glT != null && sim.time - u._glT < BM.every && sim.time >= u._glT) return u._gl;
    u._glT = sim.time;
    const G        = u._gl = [], I = sim.eyeAt(u, EYE), ex = I.x, ey = I.y, ez = I.z, beta = airOf(sim);   // (his eye: operations.ts eyeAt)
    for (const b of sim._beams) {
      if (b.ir || b.who === u) continue;
      const dx = ex - b.x, dy = ey - b.y, dz = ez - b.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 * BM.glareLeast > b.I0 + b.L.Is * b.k) continue;      // (too far for all it has)
      const d = Math.max(0.3, Math.sqrt(d2)), e = toward(sim, b, dx, dy, dz, d, beta) / (d * d);
      if (e < BM.glareLeast || walled(sim, b, 2, u, b.x, b.y, b.z, ex, ey, ez, b.who && b.who.id != null ? b.who : null)) continue;
      G.push({ E: e, x: -dx / d, y: -dy / d, z: -dz / d, sp: b.sp, b });
    }
    return G;
  }
  /* the veil (cd/m2) the lit air of his own lamps lays over a thing at (tx, ty, tz), for an eye at (ex, ey, ez): who, the man, the vehicle or the
     craft whose lamps they are. The thing's own light is what they throw on it; this is what lies between. */
  P.hazeOver = function (who     , ex        , ey        , ez        , tx        , ty        , tz        )         {
    if (!on(this) || !this._beamWho) return 0;
    let b = this._beamWho.get(who), V = 0; if (!b) return 0;
    const dx = tx - ex, dy = ty - ey, r = Math.sqrt(dx * dx + dy * dy) || 1e-6, d = Math.sqrt(r * r + (tz - ez) * (tz - ez)), beta = airOf(this);
    for (; b; b = b.next) {
      const L = b.L, h = b.off; if (b.ir || L.dip || !(d > h)) continue;
      const f = Math.sqrt(b.dx * b.dx + b.dy * b.dy), on1 = (b.dx * dx + b.dy * dy) / r; if (!(on1 > 0)) continue;
      /* how far to the side of his look it points, and how far toward it, from below it or above */
      const side = DM.atan2(Math.abs(b.dx * dy - b.dy * dx) / r, on1) * f; if (side >= L.wide) continue;
      const up = DM.atan2(b.dz, f) - DM.atan2(tz - ez, r), x = h / d - (b.z > ez ? -up : up);
      let F = side < L.out ? fan(L, x) * beam(L, side) / L.I0 : 0;
      if (L.Is > 0 && side < L.rim) F += L.Is * Math.max(0, Math.sqrt(L.rim * L.rim - side * side) - Math.max(-L.rim, x));
      /* (what the air takes of it, out and back, from about the middle of the fan) */
      if (F > 0) V += beta * BM.back / h * F * b.k * DM.exp(-2 * beta * h / (h / d + 0.36 * L.al));
    }
    return V;
  };
  /* the veil (cd/m2) over what he looks at: his own lamp's lit air, and Stiles and Holladay's, from a degree and a half off a lamp in his eyes */
  P.glareAt = function (u     , v     )         {
    if (!on(this)) return 0;
    let L = 0;
    if (this._beamWho && this._beamWho.has(u)) { const e = this.eyeAt(u, EYE), q = this.lookPoint(v, AIM); L = this.hazeOver(u, e.x, e.y, e.z, q.x, q.y, q.z); }
    const G = facing(this, u); if (!G.length) return L;
    const dx = v.x - u.x, dy = v.y - u.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    for (const q of G) { const c = (q.x * dx + q.y * dy) / d; if (c > 0) L += EY.veil(q.E, Math.max(1.5, DM.acos(Math.min(1, c)) / RAD)); }
    return L;
  };
  /* and the light that takes the dark from him (cd/m2, as an even field): what falls on his eye while he faces it */
  P.glareIn = function (u     )         {
    if (!on(this)) return 0;
    const G = facing(this, u); if (!G.length) return 0;
    const a = u.head ?? u.angle ?? 0, ca = DM.cos(a), sa = DM.sin(a);
    let L = 0; for (const q of G) { const c = q.x * ca + q.y * sa; if (c > 0) L += q.E * c / Math.PI; }
    return L;
  };
  /* what of the light he stands in the rods get: his own red lamp, or the brightest lamp in his eyes */
  P.lightTint = function (u     )                     {
    if (!on(this)) return undefined;
    if (u.torch) return u.lampRed ? 0.06 : LAMPS[lampOfMan(this, u)].sp;
    let m = 0, sp                    ; for (const q of facing(this, u)) if (q.E > m) { m = q.E; sp = q.sp; }
    return m > 0.05 ? sp : undefined;
  };
  /* the lux a man's own lamp puts on another's eye, or nought: a lamp turned to you is seen as far as the air lets it */
  P.lampToEye = function (u     , v     )         {
    if (!on(this)) return 0;
    let E = 0; for (const q of facing(this, u)) if (q.b.who === v) E += q.E;
    return E;
  };
  if (S.soldierShape) S.soldierShape.fields.push('_gl', '_glT', 'lamp', 'lampRed', 'lampFree');
  if (Array.isArray(S.battleShape)) for (const k of ['_beams', '_lampLine', '_beamIr', '_beamAir', '_beamLand', '_beamWalls', '_beamWho']) if (!S.battleShape.includes(k)) S.battleShape.push(k);

  /* each step: what is lit now */
  function step(sim     )       {
    const B = BM.on ? gather(sim) : null;
    sim._beams = B && B.length ? B : null;
    let up               = null; if (B) for (const b of B) if (b.cloud) (up || (up = [])).push(b.cloud); sim._cloudLit = up;
    let ir = false; if (B) for (const b of B) if (b.ir) { ir = true; break; }
    sim._beamIr = ir;
    /* whose they are, for an eye that asks whether a man has one lit (lamp-kit.ts lampSeen) */
    const W = sim._beamWho; if (W) W.clear();
    if (B) { const w = W || (sim._beamWho = new Map()); for (const b of B) if (b.who) { b.next = w.get(b.who) || null; w.set(b.who, b); } }
    if (!B && sim._beamLand && sim._beamLand.size) sim._beamLand.clear();
    const K = sim._beamWalls; if (K && K.size) for (const [id, w] of K) if (sim.time - w.at > 1 || w.at > sim.time) K.delete(id);
  }
  /* the same for a battle that is not stepped here (ghost.ts: one fought on another core, or read from its file), from its men and machines as they were just laid */
  P.beamsNow = function (         )       {
    const T        = this._torches = [], V        = this._lamps || (this._lamps = []), R        = this._rears || (this._rears = []); V.length = 0; R.length = 0;
    for (const u of this.units) if (u && u.torch && u.alive) T.push(u);
    for (const v of this.vehicles || []) { if (v.lamps) V.push(v); if (v.rear && this.ambientLux && (v.lamps || this.ambientLux() < S.trafficModel.lamps.below)) R.push(v); }
    step(this);
  };
  if (root.CinderEngine) root.CinderEngine.system({ name: 'beams', reads: ['units', 'vehicles', 'light', 'weather'], writes: ['beams'], phase: 'end', after: ['vehicle lamps'], when: () => BM.on, run: step });

  S.beams = { LAMPS, KEYS, candela, lampOfMan, airOf, toward, trace, model: BM };
  root.CinderBeams = S.beams;
  if (typeof module !== 'undefined' && module.exports) module.exports = S.beams;
})(typeof globalThis !== 'undefined' ? globalThis : this);
