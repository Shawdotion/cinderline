/* GENERATED from src/towers-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* towers-fx.ts (Towers 7.190, piece A3): the battle's towers drawn, from the battle's own records of them (towers.ts:
   sim.towers and CinderTowers), and their obstruction lights as each eye gets them (light-seen.ts: CinderLightSeen).

     THE STEEL      A lattice tower is drawn as its members: three or four legs tapering from the face's width at the foot
                    to its width at the top (face0, face1), a horizontal at the head of each bay and X diagonals bay by
                    bay, chevron (K) diagonals in the wide bays near the foot. A bay stands about as tall as its face is
                    wide (EST 1.15 times on a self-supporting tower, once on a mast), so its diagonals lie near 45 degrees,
                    as a designer lays them. The guyed mast is the same lattice, slim and even, its legs drawn in to the
                    pin it stands on, each guy the battle's own (towers.ts guyAt: its strand by the mast's height, its sag
                    w L^2 / 8 T0 at its middle), drawn as the same straight pieces through its curve that an aircraft
                    meets, so a wire is struck where it is drawn. The monopole is a tapered tube of sixteen sides, a flange ring at each joint (EST every
                    12 m); the monopine the same tube in bark brown, with drooping branches of needles from a third of the
                    way up, longest at the bottom, the disguise, inside the battle's own drum of them (crown). The
                    platform and its handrail, the panel antennas with their radio units behind them, dishes in their
                    shrouds behind their radomes, whips, the GPS puck, the ladder and the feeder cables; the shelter or
                    the cabinets, the ice bridge, the gravel. Aviation orange and white bands where the tower is painted
                    (paint.bands, of equal height).
                    All of it where the battle has it: the first leg at the battle's bearing (az0, clockwise from north),
                    on the piers towers.ts lays (its solids, drawnBy 'towers', are drawn here and not as boxes); each
                    antenna at its own bearing, radius and offset; each guy from where the battle makes it fast (bx, by);
                    each lamp at its fixture (CinderTowers.lightAt). The compound's chain-link is the battle's own, laid
                    by towers.ts and drawn as every chain fence is; this file draws a fence only for a record without one.
     LESS THAN A PIXEL  A member narrower than a pixel is drawn a pixel wide and as transparent as it is narrow: a 10 cm
                    angle 700 m off covers a tenth of a pixel and is drawn at a tenth of its colour (its coverage), so a
                    lattice tower thins with distance into the faint grey wedge it is and nothing flickers. Where a bay
                    stands under 2.5 px its bracing is drawn not member by member but as a veil over the face, as solid as
                    a lattice is (EST 0.22 of the face steel, both faces seen together).
     FAR            Past 0.9 of the eye's far cut the tower is its silhouette, carried in toward the eye along its own
                    lines of sight to just inside the cut with every size shrunk in the same proportion, so its picture is
                    the same; faded as the renderer fades the near world (its own haze, worked here in its own numbers),
                    and sunk by the earth's curve, d^2 / 2R' with R' = R / (1 - 0.13) (the usual refraction, as recalled).
                    A tower outside the map (far: true) is only ever drawn so.
     THE LIGHTS     Each light is on or off by the battle's own law (CinderTowers.lightOn: all of a structure's flashing
                    lights together), at the candela its type gives in the tower's mode (intensity) times its beam toward
                    this eye (beamOf, at the eye's elevation over it). What reaches the eye is the battle's own answer
                    (CinderLightSeen.seen: E = I T / d^2 against the threshold E_T this battle's background sets, and not
                    under the horizon), and nothing is drawn of a light that is not seen. Drawn:
                      its core, never smaller than the eye's own blur on the screen (1.6 px), as bright as Stevens's law
                        for a point source has it (brightness as the square root of E / E_T, as recalled): a light at its
                        threshold is just made out, one a hundred times over it is full;
                      the glare round it, the eye's own scattered light, which is the renderer's (CinderGL flareGlare, the
                        flares' own: the CIE's veil L = 10 E / theta^2, tested against the picture's depth and laid over
                        it as light in the one light), handed the light that reaches the eye, E d^2 candela;
                      the aureole, the light the air scatters forward about the lamp: from fog, rain and snow a narrow
                        lobe (EST 0.04 rad for fog's droplets) widening as sqrt(tau) as the scattering repeats, from the
                        dry haze a wide faint one; its share of the light (1 - e^-tau) e^(-(1 - g) tau) of what left the
                        lamp, g the droplets' asymmetry (EST 0.85), the forward part of it (EST a half);
                      a lamp inside a cloud as the cloud lit from within: a dim patch on the cloud's near face, as wide as
                        the lamp is deep in it, its light the cloud's diffuse transmittance 1 / (1 + 0.75 (1 - g) tau)
                        (two-stream, Bohren 1987, as recalled), and no point at all once the cloud's tau passes 2.
                    The lights have a pass of their own (GL.scene 'water', after the cloud, so a lamp behind a cloud is
                    hidden by the cloud's own depth and one in front of it or inside it is not veiled twice): never hazed
                    by the renderer, since the battle's T is already in them; a lamp past the far cut stands at the cut,
                    behind everything drawn and in front of the sky; a core writes its depth, so smoke and crowns drawn
                    later lie over it or behind it as they stand. A core is a point the cones see: its image on the eye
                    is a point however faint, so a red light shows red at its threshold (aviation red's whole use), and
                    the one light's rods' mix (gl-world.ts FINAL_FS, Larson's scotopic luminance for the dark round it)
                    is not taken under it: the core puts the picture's alpha to nought there, which nothing else does.
                    Over the map, glows of the renderer's own.

   Page only: it reads the battle's records and draws, and changes nothing in the battle. Its own placing of a monopine's
   branches draws on a hash of the tower's id, never on the battle's dice.

   The cost (measured, node, a stand-in renderer): some 28 us a tower a frame near, 30 at a kilometre, 2 past the cut; a
   tower's model made once, whole when it first comes inside the cut (32 us a monopole to 0.49 ms a 300 m guyed mast's
   1,250 members), light before that (3 to 6 us). Nothing a battle step.

     CinderTowersFX.draw()                  the frame's towers (the renderer's hook calls it, through each eye in turn)
     CinderTowersFX.modelOf(tw, api, full?) a tower's members, boxes, tubes and lamps, made once (full false: the light one)
     CinderTowersFX.glowOf(...)             what an eye is drawn of one light (core, the glare's candela, aureole, cloud glow)
     CinderTowersFX.fadeAt(x, y, z)         the renderer's own air between the eye and a point (0..1)
     CinderTowersFX.lights()                the lights gathered for the eye drawn last
     CinderTowersFX.stats                   the last frame's count and cost (us) */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const GL = root.CinderGL, GC = root.CinderGLCore;
  if (!GL || !GC) return;
  /* the battle's solids of a tower (towers.ts lay: its legs' stacks, its piers, its mast, its anchors, its house, all
     drawnBy 'towers') are drawn here as what they are, not as the renderer's plain boxes */
  GL.drawnBy = Object.assign(GL.drawnBy || {}, { towers: true });
  const clamp = (v        , a        , b        )         => (v < a ? a : v > b ? b : v);
  const num = (v     , d        )         => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const TAU = 2 * Math.PI, DEG = Math.PI / 180;
  /* the earth's radius for a ray of light: R / (1 - 0.13), the usual refraction (as recalled; light-seen.ts's own) */
  const RE_L = 6371000 / (1 - 0.13);

  const FX      = {
    near: 450, mid: 1600,              // m: everything within near; the steel, its antennas, guys and lamps within mid
    pullAt: 0.9, pull: 0.97,           // past pullAt of the far cut the silhouette, carried in to pull of it
    shapeFar: 20000, lightFar: 45000,  // m: the farthest a silhouette, and a light, is looked for
    minPx: 1, cover: 0.035,            // a member drawn at least a pixel wide; under this share of one, not at all
    bay: 1.15, bayMast: 1, bayMin: 0.3, bayMax: 9, kFace: 4.5, bayPx: 2.5, legPiece: 20,
    solidity: 0.22,                    // a lattice's share of steel over its face, both faces seen together (EST)
    cluster: 0.45,                     // an antenna cluster's, seen whole (EST)
    flange: 12, sides: 16, tubePx: 1.5, boxPx: 0.7,
    fenceNear: 260, fabricNear: 170, fixtureNear: 320, fabric: 0.2,
    /* the light */
    blurPx: 1.6, vTh: 0.035, coreMax: 1, coreMaxHdr: 2,
    glarePx: 3, aureoleMax: 0.5,                          // px: a halo smaller than this is in the core; rad: the widest drawn
    lobeFog: 0.04, lobeHaze: 0.3, gFog: 0.85, gHaze: 0.7, fwdFog: 0.5, fwdHaze: 0.25,   // the air's forward lobe (EST)
    beamSr: 0.5, cloudLost: 2, seenMs: 200
  };

  /* ---- colours ---------------------------------------------------------------------------------------------------- */
  const RGB                           = {
    steel: [166, 172, 175], guy: [86, 92, 96], pier: [158, 155, 147], shelter: [198, 192, 178], roof: [146, 144, 138],
    door: [96, 100, 98], hvac: [172, 176, 174], panel: [226, 226, 220], sock: [62, 76, 52], rru: [86, 91, 95],
    mount: [140, 146, 150], dish: [212, 212, 206], radome: [238, 238, 232], back: [124, 128, 130], gps: [240, 240, 236],
    cable: [36, 38, 40], bark: [96, 78, 60], limb: [82, 66, 50], needle: [46, 62, 38], needle2: [60, 78, 46],
    fence: [158, 164, 167], gravel: [140, 135, 126], lensRed: [160, 34, 26], lensWhite: [214, 220, 224], fixture: [58, 60, 62],
    cabinet: [188, 190, 184], pad: [168, 165, 158], gen: [96, 110, 92]
  };
  const PK                         = {};
  const pk = (k        )         => PK[k] ?? (PK[k] = GC.rgba(RGB[k][0], RGB[k][1], RGB[k][2], 1));
  const HEX = new Map                  ();
  function rgbOf(c     , def          )           {
    if (typeof c !== 'string') return def;
    let v = HEX.get(c);
    if (!v) { const u = GC.unpack(GC.packColour(c)); v = [u[0] * 255, u[1] * 255, u[2] * 255]; HEX.set(c, v); }
    return v;
  }
  /* aviation red and white (the lamps' own colours as a screen shows them, EST) */
  const LRED = [1, 0.17, 0.1], LWHITE = [0.93, 0.95, 1], RGB_RED = LRED.map((v) => v * 255), RGB_WHITE = LWHITE.map((v) => v * 255);
  const isRed = (type     )          => /^(L-8(10|64|85)|icao-(L|MB|MC))/.test(String(type || ''));
  /* a lens's radius (m) by its type (EST: an L-810 is a fist, an L-864 a bucket, a high-intensity strobe a suitcase) */
  function lensOf(type     )         {
    const t = String(type || '');
    return /L-810|icao-L/.test(t) ? 0.07 : /L-85[67]|icao-H/.test(t) ? 0.3 : /L-865|icao-MA/.test(t) ? 0.2 : 0.17;
  }

  /* ---- the renderer's own air ------------------------------------------------------------------------------------- */
  /* Between the eye and a point, as the renderer's shaders fade what they draw (gl-core.js hazeFade): the one light's air,
     thickest at the ground and thinning with height, else the eye's plain haze; so what is carried in from far off is
     faded as it would have been where it stands. */
  function fadeAt(x        , y        , z        )         {
    const P = GL.pov, e = P && P.eye;
    if (!P || !P.on || !e) return 1;
    const vx = x - e.x, vy = y - e.y, vz = z - e.z, d = Math.sqrt(vx * vx + vy * vy + vz * vz);
    const L = GL.look;
    if (L && L.on && L.haze) {
      const a = L.haze[1], q = Math.max(a * vz, -20), k = Math.abs(q) > 1e-3 ? (1 - Math.exp(-q)) / q : 1 - q * 0.5;
      return Math.exp(-L.haze[0] * Math.exp(-a * clamp(e.z - L.haze[2], -60, 200)) * d * k);
    }
    return P.haze > 0 ? Math.exp(-d * P.haze) : 1;
  }

  /* ---- the model: a tower's parts, made once ------------------------------------------------------------------------ */
  /* the words of a member (ax ay az bx by bz, its widths at a and b, its class, its colour, its segment flags) */
  const ML = 11;
  const LEG = 0, HOR = 1, DIA = 2, PLAT = 3, RAIL = 4, LADDER = 5, GUY = 6, FENCE = 7, MOUNT = 8, WHIP = 9, LIMB = 10, BRUSH = 11, ROD = 12, WIRE = 13;
  const ALL = 0x3fff, MID = (1 << LEG) | (1 << HOR) | (1 << DIA) | (1 << PLAT) | (1 << GUY) | (1 << MOUNT) | (1 << WHIP) | (1 << LIMB) | (1 << BRUSH) | (1 << ROD);
  const FARM = (1 << LEG) | (1 << HOR) | (1 << DIA) | (1 << GUY) | (1 << LIMB) | (1 << BRUSH);
  /* boxes (x y z w d h, a turn's quaternion, colour, class: 0 an antenna, 1 a fixture, 2 the compound, 3 a foot) */
  const BL = 12;
  /* a guy's strand by the mast's height (diameter m, mass a metre kg, breaking strength N): the battle's own (towers.ts) */
  function strandOf(h        )           {
    const CT = root.CinderTowers;
    return CT && CT.strandOf ? CT.strandOf(h) : [0.0127, 0.769, 119700];
  }
  function hashStr(s        )         { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function rngOf(seed        )               { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  /* a box turned by a yaw and then pitched about its own across axis (an antenna's downtilt: its top leans out) */
  function quatYP(yaw        , tilt        )           {
    const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2), cp = Math.cos(tilt / 2), sp = Math.sin(tilt / 2);
    return [-sy * sp, cy * sp, sy * cp, cy * cp];
  }

  /* the battle's own concrete (towers.ts TM.solid: a leg's pier, a guy's anchor, m; a mast's or a pole's base is its foot's
     face and 0.8 m more, 0.5 m deep) */
  const SM = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.towerModel;
  const SOL      = { pier: (SM && SM.solid && SM.solid.pier) || [0.9, 0.6], anchor: (SM && SM.solid && SM.solid.anchor) || [1.4, 0.6], base: 0.5 };
  /* A tower's model, made once: light (its faces, its paint, its pole, its crown and its lamps: all a silhouette past the far
     cut and its lights need) until it first comes inside the cut, then whole (a guyed mast's 1,250 members cost 0.4 ms to
     make, and a battle has a hundred towers out to 20 km that are never more than lights and a line) */
  const MODELS = new WeakMap          ();
  function modelOf(tw     , A     , full          )      {
    let M = MODELS.get(tw);
    const whole = full !== false;
    if (M && M.x === tw.x && M.y === tw.y && M.hh === tw.h && M.nl === (tw.lights ? tw.lights.length : 0) && (!whole || !M.lite)) return M;
    M = build(tw, A, !whole);
    MODELS.set(tw, M);
    return M;
  }
  function build(tw     , A     , lite         )      {
    const mem           = [], bays           = [], box           = [], cyl        = [], disc           = [], panes           = [], lamps        = [];
    const cols             = [];
    const ci = (rgb          )         => { for (let i = 0; i < cols.length; i++) if (cols[i] === rgb) return i; cols.push(rgb); return cols.length - 1; };
    const x0 = num(tw.x, 0), y0 = num(tw.y, 0), g = num(tw.z0, 0), h = Math.max(2, num(tw.h, 30)), psi = psiOf(tw);
    const f0 = Math.max(0.05, num(tw.face0, 1)), f1 = Math.max(0.03, num(tw.face1, f0));
    const kind = String(tw.kind || 'lattice3'), pole = kind === 'monopole' || kind === 'monopine';
    const legs = pole ? 0 : tw.legs === 4 ? 4 : 3, guyed = !pole && (kind === 'guyed' || kind === 'broadcast' || (tw.guys && tw.guys.length > 0));
    const far = !!tw.far, gAt = (x        , y        )         => (far || !A || !A.hAt ? g : A.hAt(x, y));
    const bands = tw.paint && tw.paint.bands > 0 ? Math.round(tw.paint.bands) : 0, bandH = bands ? h / bands : h;
    const steel = ci(RGB.steel);
    const pA = bands ? ci(rgbOf(tw.paint.colours && tw.paint.colours[0], [255, 79, 0])) : steel;
    const pB = bands ? ci(rgbOf(tw.paint.colours && tw.paint.colours[1], [240, 240, 236])) : steel;
    const colAt = (zr        )         => (bands ? (clamp(Math.floor(zr / bandH), 0, bands - 1) % 2 ? pB : pA) : steel);
    const face = (zr        )         => f0 + (f1 - f0) * clamp(zr / h, 0, 1);
    const SH = A ? A.SEG_SHADED : 4, tf = (fl        , a        , b        )         => (A && A.taperF ? A.taperF(fl, a, b) : fl);
    const seg = (a          , b          , wa        , wb        , cls        , col        , flat          )       => {
      mem.push(a[0], a[1], a[2], b[0], b[1], b[2], wa, wb, cls, col, tf(flat ? 0 : SH, wa, wb));
    };
    const bx = (x        , y        , z        , w        , d        , hh        , q          , col        , cls        )       => {
      box.push(x, y, z, w, d, hh, q[0], q[1], q[2], q[3], col, cls);
    };
    const qYaw = (a        )           => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
    /* the structure's radius at a height (m over its ground): a lattice's corners, a pole's skin. Its first leg stands at the
       battle's own bearing for it (az0, clockwise from north, where towers.ts lays that leg's solids), so the steel drawn
       is the steel the battle has; a battle angle a is the bearing less a right angle (x east, y south). */
    const n = legs, half = n ? Math.sin(Math.PI / n) : 1, a0 = typeof tw.az0 === 'number' ? tw.az0 - Math.PI / 2 : psi + Math.PI / 2 - (n ? Math.PI / n : 0);
    const pinH = guyed ? Math.min(2.5, 0.06 * h) : 0;
    const R = (zr        )         => (n ? face(zr) / (2 * half) : face(zr) / 2);
    const C = (i        , zr        )           => {
      const a = a0 + TAU * i / n, r = zr < pinH ? R(pinH) * (0.1 + 0.9 * zr / pinH) : R(zr);
      return [x0 + r * Math.cos(a), y0 + r * Math.sin(a), g + zr];
    };
    const wLeg = (zr        )         => clamp(0.03 * face(zr) + 0.045, 0.045, 0.4);
    const M      = { tw, x: tw.x, y: tw.y, hh: tw.h, nl: tw.lights ? tw.lights.length : 0, kind, legs, guyed, pole, g, h, top: g + h,
      cx: x0, cy: y0, cz: g + h / 2, psi, face, R, bands, bandH, colAt, cols, far, lite, rMax: Math.max(R(0), R(h)) };

    if (n) { if (!lite) {
      /* ---- the lattice: legs in pieces (a band's colour, and a coverage that changes along a tall leg) ---- */
      const cuts = [0];
      if (pinH > 0) cuts.push(pinH);
      for (let b = 1; b < bands; b++) cuts.push(b * bandH);
      cuts.push(h); cuts.sort((p, q) => p - q);
      for (let k = 0; k + 1 < cuts.length; k++) {
        const za = cuts[k], zb = cuts[k + 1], np = Math.max(1, Math.ceil((zb - za) / FX.legPiece));
        for (let j = 0; j < np; j++) {
          const z0 = za + (zb - za) * j / np, z1 = za + (zb - za) * (j + 1) / np;
          for (let i = 0; i < n; i++) seg(C(i, z0), C(i, z1), wLeg(z0), wLeg(z1), LEG, colAt((z0 + z1) / 2));
        }
      }
      /* ---- the bays, each its horizontals and its diagonals ---- */
      const zs = [pinH];
      while (zs[zs.length - 1] < h - 1e-3) { const z = zs[zs.length - 1]; zs.push(Math.min(h, z + clamp(face(z) * (guyed ? FX.bayMast : FX.bay), FX.bayMin, FX.bayMax))); }
      if (zs.length > 2 && zs[zs.length - 1] - zs[zs.length - 2] < 0.4 * (zs[zs.length - 2] - zs[zs.length - 3])) zs.splice(zs.length - 2, 1);
      for (let k = 0; k + 1 < zs.length; k++) {
        const z0 = zs[k], z1 = zs[k + 1], start = mem.length / ML, col = colAt((z0 + z1) / 2), wb = wLeg(z0) * 0.45, wh = wLeg(z1) * 0.55;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n, A0 = C(i, z0), B0 = C(j, z0), A1 = C(i, z1), B1 = C(j, z1);
          seg(A1, B1, wh, wh, HOR, colAt(z1));
          if (guyed) { if (k % 2) seg(B0, A1, wb, wb, DIA, col); else seg(A0, B1, wb, wb, DIA, col); }
          else if (face(z0) > FX.kFace) {
            /* chevrons, turned over bay by bay: from a bay's two corners to the middle of the horizontal over or under it */
            if (k % 2) { const m = [(A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2, z0 + g]; seg(A1, m, wb, wb, DIA, col); seg(B1, m, wb, wb, DIA, col); }
            else { const m = [(A1[0] + B1[0]) / 2, (A1[1] + B1[1]) / 2, z1 + g]; seg(A0, m, wb, wb, DIA, col); seg(B0, m, wb, wb, DIA, col); }
          } else { seg(A0, B1, wb, wb, DIA, col); seg(B0, A1, wb, wb, DIA, col); }
        }
        bays.push(z0, z1, start, mem.length / ML, col);
      }
      /* ---- the ladder up the first face, and the feeders beside it, to the highest antenna ---- */
      let feedTop = 0;
      for (const a of tw.antennas || []) feedTop = Math.max(feedTop, num(a.z, 0));
      const ladTop = Math.min(h, tw.platform ? num(tw.platform.z, h) + 1.2 : h);
      const fm = (zr        , off        )           => {
        const P0 = C(0, zr), P1 = C(1 % n, zr), mx = (P0[0] + P1[0]) / 2, my = (P0[1] + P1[1]) / 2, ox = mx - x0, oy = my - y0, ol = Math.hypot(ox, oy) || 1;
        const ux = (P1[0] - P0[0]), uy = (P1[1] - P0[1]), ul = Math.hypot(ux, uy) || 1;
        return [mx + ox / ol * 0.12 + ux / ul * off, my + oy / ol * 0.12 + uy / ul * off, g + zr];
      };
      if (!guyed || h < 160) for (const off of [-0.22, 0.22]) seg(fm(0.4, off), fm(ladTop, off), 0.03, 0.03, LADDER, steel);
      if (feedTop > 3) seg(fm(2.6, 0.55), fm(feedTop, 0.55), 0.16, 0.12, LADDER, ci(RGB.cable));
      /* the feet, as the battle lays their concrete (towers.ts solid: a pier at each leg of a self-supporter, the base a mast
         stands on), with a hand's breadth more under the ground */
      if (!far) {
        if (guyed) { const w = f0 + 0.8; bx(x0, y0, gAt(x0, y0) - 0.15, w, w, SOL.base + 0.15, qYaw(a0), ci(RGB.pier), 3); }
        else for (let i = 0; i < n; i++) { const p = C(i, 0); bx(p[0], p[1], gAt(p[0], p[1]) - 0.15, SOL.pier[0], SOL.pier[0], SOL.pier[1] + 0.15, qYaw(a0), ci(RGB.pier), 3); }
      }
    } } else {
      /* ---- the pole: its tube in sections, a flange at each joint ---- */
      const nj = Math.max(1, Math.round(h / FX.flange)), skin = kind === 'monopine' ? ci(RGB.bark) : steel;
      M.tube = { x: x0, y: y0, g, h, r0: f0 / 2, r1: f1 / 2, col: skin, bandCol: bands ? colAt : null, joints: []             };
      for (let j = 1; j < nj; j++) M.tube.joints.push(h * j / nj);
      /* the base as the battle lays its concrete, the pole's base plate on it */
      if (!far && !lite) {
        const w = f0 + 0.8, gb = gAt(x0, y0);
        bx(x0, y0, gb - 0.15, w, w, SOL.base + 0.15, qYaw(psi), ci(RGB.pier), 3);
        bx(x0, y0, gb + SOL.base, f0 * 1.35, f0 * 1.35, 0.05, qYaw(psi), steel, 3);
      }
      if (kind === 'monopine') {
        /* ---- the disguise: branches from a third of the way up, longest at the bottom, each a limb and its brush ---- */
        /* (inside the battle's own drum of them, towers.ts crown: from z0 to z1, r from the axis, which is what an aircraft
           meets; the brush's half width and the droop's reach kept within it) */
        const Cw = tw.crown, zb0 = Cw ? num(Cw.z0, 0.35 * h) : 0.32 * h, zt = Cw ? num(Cw.z1, h + 0.5) : h + 1.4;
        const rnd = rngOf(hashStr(String(tw.id || '') + ':pine')), nb = clamp(Math.round(h * 3.2), 48, 170);
        const Lmax = Cw ? Math.max(1, (num(Cw.r, 3) - R(zb0) - 0.35) / 0.95) : clamp(0.27 * h, 2.5, 9), limb = ci(RGB.limb), nd = [ci(RGB.needle), ci(RGB.needle2)];
        for (let k = 0; k < (lite ? 0 : nb); k++) {
          const u = (k + 0.5) / nb, zr = zb0 + (zt - zb0) * u, a = k * 2.39996 + rnd() * 0.6;
          const L = Math.min(Lmax, (Lmax * Math.pow(1 - u, 0.85) + 0.55) * (0.85 + 0.3 * rnd())), rr = R(Math.min(zr, h)), ca = Math.cos(a), sa = Math.sin(a);
          const up = 0.14 - 0.12 * rnd(), droop = 0.3 + 0.25 * rnd() + 0.18 * L / Lmax;
          const p0 = [x0 + rr * ca, y0 + rr * sa, g + zr], k1 = 0.55 * L, k2 = 0.45 * L;
          const p1 = [p0[0] + ca * k1 * Math.cos(up), p0[1] + sa * k1 * Math.cos(up), p0[2] + k1 * Math.sin(up)];
          const p2 = [p1[0] + ca * k2 * Math.cos(droop), p1[1] + sa * k2 * Math.cos(droop), p1[2] - k2 * Math.sin(droop)];
          seg(p0, p1, 0.09, 0.06, LIMB, limb); seg(p1, p2, 0.06, 0.03, LIMB, limb);
          /* the brush of needles round the limb, a little offset so two layers make it ragged (EST 0.6 to 1.4 m across) */
          const bw = clamp(0.5 + 0.12 * L, 0.6, 1.4), q0 = [p0[0] + ca * 0.15 * L, p0[1] + sa * 0.15 * L, p0[2] + 0.02 * L], c0 = nd[k % 2], c1 = nd[(k + 1) % 2];
          seg(q0, p1, bw * 0.8, bw, BRUSH, c0); seg(p1, p2, bw, bw * 0.35, BRUSH, c0);
          const lift = [0, 0, 0.12 * bw];
          seg([q0[0] - sa * 0.1, q0[1] + ca * 0.1, q0[2] + lift[2]], [p1[0] - sa * 0.12, p1[1] + ca * 0.12, p1[2] + lift[2]], bw * 0.55, bw * 0.7, BRUSH, c1);
        }
        M.crown = { z0: g + zb0, z1: g + zt, w0: Cw ? 2 * num(Cw.r, 3) : 2 * Lmax * 0.85, col: nd[0] };
      }
    }
    /* ---- the platform: its frame, its handrail on posts, its arms back to the tower ---- */
    const P = tw.platform;
    if (P && !lite) {
      const pz = num(P.z, h), pr = Math.max(R(pz) + 0.4, num(P.r, R(pz) + 1.2)), ns = 12, z = g + pz;
      const at = (k        , r        , dz        )           => { const a = psi + TAU * k / ns; return [x0 + r * Math.cos(a), y0 + r * Math.sin(a), z + dz]; };
      for (let k = 0; k < ns; k++) {
        seg(at(k, pr, 0), at(k + 1, pr, 0), 0.08, 0.08, PLAT, steel);
        seg(at(k, pr, 1.07), at(k + 1, pr, 1.07), 0.045, 0.045, RAIL, steel);
        seg(at(k, pr, 0), at(k, pr, 1.07), 0.045, 0.045, RAIL, steel);
      }
      if (n) for (let i = 0; i < n; i++) { const c = C(i, pz), a = a0 + TAU * i / n; seg(c, [x0 + pr * Math.cos(a), y0 + pr * Math.sin(a), z], 0.09, 0.09, PLAT, steel); }
      else for (let k = 0; k < 3; k++) { const a = psi + TAU * k / 3, r0 = R(pz); seg([x0 + r0 * Math.cos(a), y0 + r0 * Math.sin(a), z], at(k * 4, pr, 0), 0.1, 0.1, PLAT, steel); }
      /* the grating, three parts in five open (EST): drawn as a translucent ring */
      M.grating = { z, r0: R(pz), r1: pr };
    }
    /* ---- the antennas, where the battle has them: each at its bearing (clockwise from north) r from the axis, off along
       its face, z over the foot ---- */
    const sock = kind === 'monopine';
    /* (the panels' ring, its heights, its reach and its largest panel: what is seen of it whole once each panel is lost) */
    let az0 = Infinity, az1 = -Infinity, ar = 0, asz = 0;
    for (const a of lite ? [] : tw.antennas || []) {
      const k = String(a.kind || 'panel'), zr = num(a.z, h - 1), z = g + zr, w = num(a.w, 0.3), hh = num(a.h, 1.4), d = num(a.d, 0.15), brg = num(a.az, 0), tilt = num(a.tilt, 0);
      const ca = Math.sin(brg), sa = -Math.cos(brg), yaw = brg - Math.PI / 2, off = num(a.off, 0);
      const onP = P && Math.abs(num(P.z, h) - zr) < 4;
      const r0 = typeof a.r === 'number' ? a.r : onP ? Math.max(num(P.r, 2), R(zr) + 0.4) : R(zr) + 0.35;
      const ox = -sa * off, oy = ca * off;
      if (k === 'panel') {
        bx(x0 + ca * r0 + ox, y0 + sa * r0 + oy, z - hh / 2, d, w, hh, quatYP(yaw, tilt), ci(sock ? RGB.sock : RGB.panel), 0);
        const rm = r0 - d / 2 - 0.06;
        seg([x0 + ca * rm + ox, y0 + sa * rm + oy, z - hh / 2 - 0.3], [x0 + ca * rm + ox, y0 + sa * rm + oy, z + hh / 2 + 0.3], 0.06, 0.06, MOUNT, ci(RGB.mount));
        az0 = Math.min(az0, z - hh / 2); az1 = Math.max(az1, z + hh / 2); ar = Math.max(ar, r0 + d); asz = Math.max(asz, hh);
      } else if (k === 'rru') {
        bx(x0 + ca * r0 + ox, y0 + sa * r0 + oy, z - hh / 2, d, w, hh, qYaw(yaw), ci(RGB.rru), 0);
      } else if (k === 'dish') {
        /* the shroud, the radome over its mouth, the dish's back behind (a cone to its mount), facing its bearing */
        const D = Math.max(0.2, w), cx = x0 + ca * r0 + ox, cy = y0 + sa * r0 + oy;
        cyl.push({ x: cx - ca * d / 2, y: cy - sa * d / 2, z, ax: ca, ay: sa, az: 0, len: d, ra: D / 2, rb: D / 2, col: ci(RGB.dish), cap: 0, cls: 0 });
        cyl.push({ x: cx + ca * d / 2, y: cy + sa * d / 2, z, ax: ca, ay: sa, az: 0, len: 0.01, ra: D / 2, rb: D / 2, col: ci(RGB.radome), cap: 2, cls: 0 });
        cyl.push({ x: cx - ca * d / 2, y: cy - sa * d / 2, z, ax: -ca, ay: -sa, az: 0, len: 0.28 * D, ra: D / 2, rb: 0.12 * D, col: ci(RGB.back), cap: 2, cls: 0 });
        seg([x0 + ca * R(zr), y0 + sa * R(zr), z], [cx - ca * (d / 2 + 0.2 * D), cy - sa * (d / 2 + 0.2 * D), z], 0.07, 0.07, MOUNT, ci(RGB.mount));
      } else if (k === 'whip') {
        /* on the axis, a broadcast mast's own array over its top (a slotted cylinder, EST), else a rod at its mount */
        if (r0 < 0.1) cyl.push({ x: x0, y: y0, z, ax: 0, ay: 0, az: 1, len: hh, ra: Math.max(0.05, w / 2), rb: Math.max(0.05, w / 2), col: bands ? colAt(zr + hh / 2) : ci(RGB.radome), cap: 2, cls: 4 });
        else seg([x0 + ca * r0, y0 + sa * r0, z], [x0 + ca * r0, y0 + sa * r0, z + hh], Math.max(0.02, w), Math.max(0.012, w * 0.5), WHIP, ci(RGB.radome));
      } else if (k === 'gps') {
        /* on the house's roof: its bearing and distance from the tower */
        const px = x0 + ca * r0, py = y0 + sa * r0, gz = gAt(px, py) + zr - 0.3;
        seg([px, py, gz], [px, py, gz + 0.3], 0.035, 0.035, MOUNT, ci(RGB.mount));
        cyl.push({ x: px, y: py, z: gz + 0.3, ax: 0, ay: 0, az: 1, len: Math.max(0.04, hh), ra: Math.max(0.04, w / 2), rb: Math.max(0.035, w / 2 * 0.85), col: ci(RGB.gps), cap: 2, cls: 1 });
      }
    }
    if (az1 > az0) M.cluster = { z0: az0, z1: az1, r: ar, size: asz };
    /* ---- the guys: the battle's own (towers.ts guyAt), each from where it is made fast (bx, by: the corner facing its
       anchor) down its sag to the anchor rod's eye, in the same pieces an aircraft meets (gw); its anchor's block and
       rod. A record from elsewhere, with no battle's guy to read, is drawn as a straight chord. ---- */
    if (n && tw.guys && !lite) {
      const CT = root.CinderTowers, S = tw.strand || strandOf(h), gc = ci(RGB.guy), NG = (SM && SM.strike && SM.strike.guyPieces) || 8, GA      = {}, GB      = {};
      for (const G of tw.guys) {
        const zr = num(G.z, 0.8 * h), ax = num(G.ax, x0), ay = num(G.ay, y0), azg = num(G.az, g);
        /* from where the battle has it made fast (bx, by: the corner facing its anchor), else that corner found here */
        let p          ;
        if (typeof G.bx === 'number' && typeof G.by === 'number') p = [G.bx, G.by, g + zr];
        else {
          const bear = Math.atan2(ay - y0, ax - x0);
          let best = 0, bd = 9;
          for (let i = 0; i < n; i++) { const da = Math.abs(Math.atan2(Math.sin(a0 + TAU * i / n - bear), Math.cos(a0 + TAU * i / n - bear))); if (da < bd) { bd = da; best = i; } }
          p = C(best, zr);
        }
        const bear = Math.atan2(ay - y0, ax - x0), L = Math.hypot(ax - p[0], ay - p[1], azg - p[2]);
        const own = !!(CT && CT.guyAt && typeof G.bx === 'number');
        const at = (s        , o     )      => {
          if (own) return CT.guyAt(tw, G, s, o);
          o.x = p[0] + (ax - p[0]) * s; o.y = p[1] + (ay - p[1]) * s; o.z = p[2] + (azg + 0.6 - p[2]) * s; return o;
        };
        for (let k = 0; k < NG; k++) { at(k / NG, GA); at((k + 1) / NG, GB); seg([GA.x, GA.y, GA.z], [GB.x, GB.y, GB.z], S[0], S[0], GUY, gc, true); }
        if (!far) {
          const ga = gAt(ax, ay), ux = (p[0] - ax) / (L || 1), uy = (p[1] - ay) / (L || 1);
          bx(ax, ay, ga - 0.15, SOL.anchor[0], SOL.anchor[0], SOL.anchor[1] + 0.15, qYaw(bear), ci(RGB.pier), 3);
          seg([ax, ay, ga + 0.1], [ax + ux * 1.2, ay + uy * 1.2, ga + 0.1 + 1.2 * (p[2] - azg) / (Math.hypot(p[0] - ax, p[1] - ay) || 1)], 0.05, 0.05, ROD, steel);
        }
      }
    }
    /* ---- the lamps: each where the battle has its fixture (CinderTowers.lightAt), and each its fixture drawn ---- */
    const CT = root.CinderTowers, LA      = {};
    (tw.lights || []).forEach((L     , li        ) => {
      const zr = num(L.z, h), cnt = Math.max(1, (L.count | 0) || 1), red = isRed(L.type), lens = lensOf(L.type);
      for (let i = 0; i < cnt; i++) {
        let p      = null;
        if (CT && CT.lightAt) { try { p = CT.lightAt(tw, L, i, LA); } catch (err) { p = null; } }
        if (p && typeof p.x === 'number') lamps.push({ x: p.x, y: p.y, z: p.z, li, red, lens });
        else if (cnt === 1) lamps.push({ x: x0, y: y0, z: g + zr + 0.3, li, red, lens });
        else { const a = a0 + TAU * (i + 0.5) / cnt, r = R(zr) + 0.2; lamps.push({ x: x0 + r * Math.cos(a), y: y0 + r * Math.sin(a), z: g + zr, li, red, lens }); }
      }
      /* the top's beacon on its stub over the top, the lightning rod beside it */
      if (cnt === 1 && zr >= h - 1.5 && !lite) { seg([x0, y0, g + h], [x0, y0, g + zr + 0.3 - lens], 0.06, 0.05, MOUNT, steel); seg([x0 + 0.25, y0, g + h], [x0 + 0.25, y0, g + h + 2.2], 0.025, 0.012, WHIP, steel); }
    });
    for (const p of lite ? [] : lamps) {
      bx(p.x, p.y, p.z - p.lens * 1.6, p.lens * 1.5, p.lens * 1.5, p.lens * 0.7, qYaw(psi), ci(RGB.fixture), 1);
      disc.push(p.x, p.y, p.z, p.lens, ci(p.red ? RGB.lensRed : RGB.lensWhite), 1);
    }
    /* ---- the compound: the shelter or the cabinets, the ice bridge, the fence, the gravel ---- */
    if (!far && !lite) compound(tw, M, x0, y0, g, psi, gAt, bx, seg, ci, panes, qYaw);
    M.mem = new Float32Array(mem); M.nMem = mem.length / ML;
    M.bays = new Float32Array(bays); M.nBay = bays.length / 5;
    M.box = new Float32Array(box); M.nBox = box.length / BL;
    M.cyl = cyl; M.disc = new Float32Array(disc); M.panes = new Float32Array(panes); M.lamps = lamps;
    /* how far the structure reaches from its middle, for the culling (the battle's own footprint of it where it has one) */
    let rr = Math.max(M.rMax + 2, num(tw.reach, 0));
    for (const G of tw.guys || []) rr = Math.max(rr, Math.hypot(num(G.ax, x0) - x0, num(G.ay, y0) - y0));
    M.reach = Math.max(rr, h / 2);
    return M;
  }
  function psiOf(tw     )         {
    if (typeof tw.yaw === 'number') return tw.yaw;
    const S = tw.shelter || tw.fence;
    return S && typeof S.yaw === 'number' ? S.yaw : 0;
  }
  function compound(tw     , M     , x0        , y0        , g        , psi        , gAt                                  , bx     , seg     , ci     , panes          , qYaw     )       {
    const S = tw.shelter;
    if (S) {
      const yaw = num(S.yaw, psi), w = num(S.w, 3.6), d = num(S.d, 3), hh = num(S.h, 3), sx = num(S.x, x0), sy = num(S.y, y0), gs = gAt(sx, sy);
      const ux = Math.cos(yaw), uy = Math.sin(yaw), vx = -uy, vy = ux;
      /* which face looks at the tower: the ice bridge leaves from it, the door is round the corner, the air unit opposite */
      const lx = (x0 - sx) * ux + (y0 - sy) * uy, ly = (x0 - sx) * vx + (y0 - sy) * vy;
      const alongU = Math.abs(lx) / (w / 2) > Math.abs(ly) / (d / 2), sg = alongU ? Math.sign(lx) || 1 : Math.sign(ly) || 1;
      const nx = alongU ? ux * sg : vx * sg, ny = alongU ? uy * sg : vy * sg, hf = alongU ? w / 2 : d / 2, other = alongU ? d / 2 : w / 2;
      if (hh >= 2.2) {
        bx(sx, sy, gs, w, d, hh, qYaw(yaw), ci(RGB.shelter), 2);
        bx(sx, sy, gs + hh, w + 0.2, d + 0.2, 0.12, qYaw(yaw), ci(RGB.roof), 2);
        /* the door, on the face beside the bridge's */
        const tx = -ny, ty = nx, dx = sx + tx * (other + 0.03), dy = sy + ty * (other + 0.03);
        bx(dx, dy, gs + 0.05, 0.06, 1.0, 2.1, qYaw(Math.atan2(ty, tx)), ci(RGB.door), 2);
        /* the air unit on the face away from the tower */
        bx(sx - nx * (hf + 0.27), sy - ny * (hf + 0.27), gs + 1.0, 0.5, 0.9, 1.1, qYaw(Math.atan2(ny, nx)), ci(RGB.hvac), 2);
      } else {
        /* cabinets on a pad: two or three, side by side */
        bx(sx, sy, gs, w + 0.6, d + 0.6, 0.15, qYaw(yaw), ci(RGB.pad), 2);
        const nc = w > 2.4 ? 3 : 2, cw = w / nc;
        for (let k = 0; k < nc; k++) { const o = -w / 2 + cw * (k + 0.5); bx(sx + ux * o, sy + uy * o, gs + 0.15, cw - 0.08, d, hh, qYaw(yaw), ci(RGB.cabinet), 2); }
      }
      /* the ice bridge: a tray on posts from the shelter's face to the tower, 2.4 m up (EST) */
      const fx = sx + nx * hf, fy = sy + ny * hf, tl = Math.hypot(x0 - fx, y0 - fy) - Math.max(0.5, M.rMax), ex = fx + (x0 - fx) / (Math.hypot(x0 - fx, y0 - fy) || 1) * Math.max(0, tl), ey = fy + (y0 - fy) / (Math.hypot(x0 - fx, y0 - fy) || 1) * Math.max(0, tl);
      if (tl > 0.5) {
        const st = ci(RGB.mount), zb = 2.4;
        seg([fx, fy, gs + zb], [ex, ey, gAt(ex, ey) + zb], 0.45, 0.45, FENCE, st, true);
        const np = Math.max(1, Math.ceil(tl / 2.5));
        for (let k = 1; k <= np; k++) { const s = k / np, px = fx + (ex - fx) * s, py = fy + (ey - fy) * s, gp = gAt(px, py); seg([px, py, gp], [px, py, gp + zb], 0.07, 0.07, FENCE, st); }
      }
      /* the power: a generator's enclosure and its stack where the site has one (tw.gen: what it is fitted with, not
         whether it is running as the model is made), else the mains' meter on its frame */
      if (tw.gen) {
        const gx = sx - nx * (hf + 2.2), gy = sy - ny * (hf + 2.2);
        bx(gx, gy, gAt(gx, gy), 2.2, 1.1, 1.4, qYaw(yaw), ci(RGB.gen), 2);
        seg([gx, gy, gAt(gx, gy) + 1.4], [gx, gy, gAt(gx, gy) + 2.3], 0.08, 0.08, MOUNT, ci(RGB.cable));
      } else {
        const tx = -ny, ty = nx, mx = sx + tx * (other + 1.6), my = sy + ty * (other + 1.6), gm = gAt(mx, my);
        for (const o of [-0.45, 0.45]) seg([mx + nx * o, my + ny * o, gm], [mx + nx * o, my + ny * o, gm + 1.9], 0.06, 0.06, FENCE, ci(RGB.mount));
        bx(mx, my, gm + 0.9, 0.2, 0.7, 0.8, qYaw(Math.atan2(ny, nx)), ci(RGB.cabinet), 2);
      }
    }
    /* the fence is the battle's own chain-link where it laid one (towers.ts lay: drawn by the dressing, as every chain fence
       in the battle); drawn here only for a record that has no fence of the battle's */
    const Fn = tw.fence;
    if (Fn) M.gravel = { x: num(Fn.x, x0), y: num(Fn.y, y0), su: num(Fn.w, 15) / 2, sv: num(Fn.d, 15) / 2, yaw: num(Fn.yaw, psi) };
    if (Fn && Fn.drawn !== 'dressing') {
      const yaw = num(Fn.yaw, psi), w = num(Fn.w, 15), d = num(Fn.d, 15), fx0 = num(Fn.x, x0), fy0 = num(Fn.y, y0);
      const ux = Math.cos(yaw), uy = Math.sin(yaw), vx = -uy, vy = ux, H = 2.13, fc = ci(RGB.fence);
      const corner = (i        )           => { const su = i === 0 || i === 3 ? -1 : 1, sv = i < 2 ? -1 : 1; return [fx0 + ux * su * w / 2 + vx * sv * d / 2, fy0 + uy * su * w / 2 + vy * sv * d / 2]; };
      for (let i = 0; i < 4; i++) {
        const a = corner(i), b = corner((i + 1) % 4), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nb = Math.max(1, Math.ceil(L / 3));
        /* outward from the compound, for the barbed wire's arms */
        const mx = (a[0] + b[0]) / 2 - fx0, my = (a[1] + b[1]) / 2 - fy0, ml = Math.hypot(mx, my) || 1, ox = mx / ml * 0.21, oy = my / ml * 0.21;
        /* (each side its own corner post and the posts along it; the next side's first post is this one's last corner) */
        for (let k = 0; k < nb; k++) {
          const s = k / nb, x = a[0] + (b[0] - a[0]) * s, y = a[1] + (b[1] - a[1]) * s, gz = gAt(x, y), gate = i === 0 && Math.abs(s - 0.5) < 0.62 / nb + 1e-6;
          const pw = k === 0 || gate ? 0.09 : 0.06;
          seg([x, y, gz], [x, y, gz + H], pw, pw, FENCE, fc);
          seg([x, y, gz + H], [x + ox, y + oy, gz + H + 0.21], 0.03, 0.03, FENCE, fc);
          {
            const s1 = (k + 1) / nb, x1 = a[0] + (b[0] - a[0]) * s1, y1 = a[1] + (b[1] - a[1]) * s1, g1 = gAt(x1, y1);
            seg([x, y, gz + H], [x1, y1, g1 + H], 0.042, 0.042, FENCE, fc);
            seg([x, y, gz + 0.1], [x1, y1, g1 + 0.1], 0.005, 0.005, WIRE, fc, true);
            for (const f of [0.33, 0.66, 1]) seg([x + ox * f, y + oy * f, gz + H + 0.21 * f], [x1 + ox * f, y1 + oy * f, g1 + H + 0.21 * f], 0.004, 0.004, WIRE, fc, true);
            /* the fabric of the bay: the chain-link a translucent pane (wire 3 mm in a 50 mm mesh, some 12 per cent of it, and the
               light caught on it: EST 0.2) */
            panes.push(x, y, gz + 0.05, x1, y1, g1 + 0.05, H - 0.05);
          }
        }
      }
      M.gravel = { x: fx0, y: fy0, su: w / 2, sv: d / 2, yaw };
    }
  }

  /* ---- drawing the steel ------------------------------------------------------------------------------------------ */
  const ST      = { towers: 0, members: 0, boxes: 0, tris: 0, lights: 0, halos: 0, us: 0, usMax: 0, frames: 0, usSum: 0 };
  /* the members from i0 to i1 of a mask: each as wide as it is, or a pixel and as transparent as it is narrow */
  function members(A     , M     , V     , i0        , i1        , mask        )       {
    const F = M.mem, e = V.e, C = M.cols, k = V.kpx, cv = FX.cover;
    for (let i = i0; i < i1; i++) {
      const o = i * ML, cls = F[o + 8];
      if (!((mask >> cls) & 1)) continue;
      const w = F[o + 6] > F[o + 7] ? F[o + 6] : F[o + 7];
      let c        ;
      if (e) { const mx = (F[o] + F[o + 3]) * 0.5 - e.x, my = (F[o + 1] + F[o + 4]) * 0.5 - e.y, mz = (F[o + 2] + F[o + 5]) * 0.5 - e.z; c = w * k / (Math.sqrt(mx * mx + my * my + mz * mz) + 0.05); }
      else c = w * k;
      if (c < cv) continue;
      const rgb = C[F[o + 9]];
      A.seg(F[o], F[o + 1], F[o + 2], F[o + 3], F[o + 4], F[o + 5], F[o + 6], FX.minPx, GC.rgba(rgb[0], rgb[1], rgb[2], c < 1 ? c : 1), F[o + 10]);
      ST.members++;
    }
  }
  /* a cylinder along an axis (a pole's section, a dish's shroud, a puck), its sides lit smooth; cap 1 its base, 2 its top */
  const UU = [0, 0, 0], VV = [0, 0, 0];
  function cylinder(A     , x        , y        , z        , ax        , ay        , az        , len        , ra        , rb        , sides        , colour        , cap        )       {
    /* two directions square to the axis */
    if (Math.abs(az) < 0.9) { UU[0] = -ay; UU[1] = ax; UU[2] = 0; } else { UU[0] = 0; UU[1] = -az; UU[2] = ay; }
    let l = Math.hypot(UU[0], UU[1], UU[2]) || 1; UU[0] /= l; UU[1] /= l; UU[2] /= l;
    VV[0] = ay * UU[2] - az * UU[1]; VV[1] = az * UU[0] - ax * UU[2]; VV[2] = ax * UU[1] - ay * UU[0];
    const tx = x + ax * len, ty = y + ay * len, tz = z + az * len, sl = (ra - rb) / Math.max(1e-3, len), nl = 1 / Math.sqrt(1 + sl * sl);
    const V = A.vert;
    for (let k = 0; k < sides; k++) {
      const t0 = TAU * k / sides, t1 = TAU * (k + 1) / sides, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
      const n0x = (UU[0] * c0 + VV[0] * s0), n0y = (UU[1] * c0 + VV[1] * s0), n0z = (UU[2] * c0 + VV[2] * s0);
      const n1x = (UU[0] * c1 + VV[0] * s1), n1y = (UU[1] * c1 + VV[1] * s1), n1z = (UU[2] * c1 + VV[2] * s1);
      const m0x = (n0x + ax * sl) * nl, m0y = (n0y + ay * sl) * nl, m0z = (n0z + az * sl) * nl, m1x = (n1x + ax * sl) * nl, m1y = (n1y + ay * sl) * nl, m1z = (n1z + az * sl) * nl;
      if (len > 0.02) {
        V(x + n0x * ra, y + n0y * ra, z + n0z * ra, m0x, m0y, m0z, colour, 0, 0, 0); V(x + n1x * ra, y + n1y * ra, z + n1z * ra, m1x, m1y, m1z, colour, 0, 0, 0); V(tx + n1x * rb, ty + n1y * rb, tz + n1z * rb, m1x, m1y, m1z, colour, 0, 0, 0);
        V(x + n0x * ra, y + n0y * ra, z + n0z * ra, m0x, m0y, m0z, colour, 0, 0, 0); V(tx + n1x * rb, ty + n1y * rb, tz + n1z * rb, m1x, m1y, m1z, colour, 0, 0, 0); V(tx + n0x * rb, ty + n0y * rb, tz + n0z * rb, m0x, m0y, m0z, colour, 0, 0, 0);
        ST.tris += 2;
      }
      if (cap & 1) { V(x, y, z, -ax, -ay, -az, colour, 0, 0, 0); V(x + n1x * ra, y + n1y * ra, z + n1z * ra, -ax, -ay, -az, colour, 0, 0, 0); V(x + n0x * ra, y + n0y * ra, z + n0z * ra, -ax, -ay, -az, colour, 0, 0, 0); ST.tris++; }
      if (cap & 2) { V(tx, ty, tz, ax, ay, az, colour, 0, 0, 0); V(tx + n0x * rb, ty + n0y * rb, tz + n0z * rb, ax, ay, az, colour, 0, 0, 0); V(tx + n1x * rb, ty + n1y * rb, tz + n1z * rb, ax, ay, az, colour, 0, 0, 0); ST.tris++; }
    }
  }
  /* the eye's distance to a point, or over the map one (its scale is the same everywhere) */
  const distTo = (V     , x        , y        , z        )         => (V.e ? Math.hypot(x - V.e.x, y - V.e.y, z - V.e.z) + 0.05 : 1);
  function drawSteel(A     , sim     , tw     , M     , V     , d        )       {
    const e = V.e, k = V.kpx, near = !e || d < FX.near, mid = !e || d < FX.mid, mask = near ? ALL : mid ? MID : FARM;
    const C = M.cols;
    /* the legs, the guys and everything that is not a bay's bracing */
    const b0 = M.nBay ? M.bays[2] : M.nMem;
    members(A, M, V, 0, b0, mask);
    /* the bays: member by member where a bay stands a few pixels tall, else the veil */
    if (M.nBay) {
      const B = M.bays;
      let vz0 = -1, vz1 = -1, vc = -1;
      const veil = ()       => {
        if (vz0 < 0) return;
        const wa = M.face(vz0), wb = M.face(vz1), dd = distTo(V, M.cx, M.cy, M.g + (vz0 + vz1) / 2), cov = Math.min(1, Math.max(wa, wb) * k / dd), a = FX.solidity * cov;
        if (a >= FX.cover) { const rgb = C[vc]; A.seg(M.cx, M.cy, M.g + vz0, M.cx, M.cy, M.g + vz1, wa * 0.9, FX.minPx, GC.rgba(rgb[0], rgb[1], rgb[2], a), A.taperF ? A.taperF(0, wa * 0.9, wb * 0.9) : 0); ST.members++; }
        vz0 = -1;
      };
      for (let b = 0; b < M.nBay; b++) {
        const o = b * 5, z0 = B[o], z1 = B[o + 1], px = (z1 - z0) * k / distTo(V, M.cx, M.cy, M.g + (z0 + z1) / 2);
        if (px >= FX.bayPx) { veil(); members(A, M, V, B[o + 2], B[o + 3], mask); continue; }
        if (vz0 >= 0 && vc !== B[o + 4]) veil();
        if (vz0 < 0) { vz0 = z0; vc = B[o + 4]; }
        vz1 = z1;
      }
      veil();
      if (b0 < M.nMem && M.nBay) { const last = M.bays[(M.nBay - 1) * 5 + 3]; if (last < M.nMem) members(A, M, V, last, M.nMem, mask); }
    }
    /* the pole: a tube of sides near, a round segment past that, each with its flange rings */
    const T = M.tube;
    if (T) {
      const dz = distTo(V, T.x, T.y, T.g + T.h / 2), px = T.r0 * 2 * k / dz;
      const cuts = [0, ...T.joints, T.h];
      if (T.bandCol) { for (let b = 1; b < M.bands; b++) cuts.push(b * M.bandH); cuts.sort((p        , q        ) => p - q); }
      const rAt = (zr        )         => T.r0 + (T.r1 - T.r0) * zr / T.h;
      for (let j = 0; j + 1 < cuts.length; j++) {
        const za = cuts[j], zb = cuts[j + 1], col = T.bandCol ? T.bandCol((za + zb) / 2) : T.col, rgb = C[col];
        if (zb - za < 1e-3) continue;
        if (px >= FX.tubePx * 6 && (!e || d < FX.near)) {
          cylinder(A, T.x, T.y, T.g + za, 0, 0, 1, zb - za, rAt(za), rAt(zb), FX.sides, GC.rgba(rgb[0], rgb[1], rgb[2], 1), j + 2 === cuts.length ? 2 : 0);
        } else {
          const w = 2 * rAt(za), cov = Math.min(1, w * k / distTo(V, T.x, T.y, T.g + (za + zb) / 2));
          if (cov >= FX.cover) { A.seg(T.x, T.y, T.g + za, T.x, T.y, T.g + zb, w, FX.minPx, GC.rgba(rgb[0], rgb[1], rgb[2], cov), A.taperF ? A.taperF(A.SEG_SHADED, w, 2 * rAt(zb)) : A.SEG_SHADED); ST.members++; }
        }
      }
      /* the flanges: a ring a little proud of the skin at each joint */
      if (px >= 3) for (const zj of T.joints) { const r = rAt(zj) + 0.035; if (px >= FX.tubePx * 6 && near) cylinder(A, T.x, T.y, T.g + zj - 0.03, 0, 0, 1, 0.06, r, r, FX.sides, GC.rgba(C[T.col][0] * 0.9, C[T.col][1] * 0.9, C[T.col][2] * 0.9, 1), 3); else A.seg(T.x, T.y, T.g + zj - 0.03, T.x, T.y, T.g + zj + 0.03, 2 * r, FX.minPx, GC.rgba(C[T.col][0], C[T.col][1], C[T.col][2], 1), A.SEG_SHADED); }
    }
    /* the panels' ring, seen whole where its panels are no longer drawn one by one (the boxes' own test, below) */
    const K = M.cluster;
    if (K && e) {
      const dk = distTo(V, M.cx, M.cy, (K.z0 + K.z1) / 2);
      if (K.size * k / dk < FX.boxPx) { const w = 2 * K.r, cov = Math.min(1, w * k / dk) * FX.cluster; if (cov >= FX.cover) { const rgb = RGB.panel; A.seg(M.cx, M.cy, K.z0, M.cx, M.cy, K.z1, w, FX.minPx, GC.rgba(rgb[0], rgb[1], rgb[2], cov), 0); ST.members++; } }
    }
    /* the boxes: antennas, fixtures, the compound, the feet */
    const Bx = M.box;
    for (let i = 0; i < M.nBox; i++) {
      const o = i * BL, cls = Bx[o + 11];
      if (cls === 1 && e && d > FX.fixtureNear) continue;
      if (cls === 2 && e && d > FX.mid) continue;
      const sz = Math.max(Bx[o + 3], Bx[o + 4], Bx[o + 5]);
      if (sz * k / distTo(V, Bx[o], Bx[o + 1], Bx[o + 2]) < FX.boxPx) continue;
      const rgb = C[Bx[o + 10]];
      QB[0] = Bx[o + 6]; QB[1] = Bx[o + 7]; QB[2] = Bx[o + 8]; QB[3] = Bx[o + 9];
      A.boxI(Bx[o], Bx[o + 1], Bx[o + 2], Bx[o + 3], Bx[o + 4], Bx[o + 5], QB, GC.rgba(rgb[0], rgb[1], rgb[2], 1), 1);
      ST.boxes++;
    }
    /* the dishes, the pucks */
    for (const c of M.cyl) {
      if (c.cls === 1 && e && d > FX.fixtureNear) continue;
      const px = c.ra * 2 * k / distTo(V, c.x, c.y, c.z);
      if (px < FX.boxPx) {
        /* (a broadcast mast's array over its top, past a pixel: a line as transparent as it is narrow) */
        if (c.cls === 4 && px >= FX.cover) { const rgb = C[c.col]; A.seg(c.x, c.y, c.z, c.x + c.ax * c.len, c.y + c.ay * c.len, c.z + c.az * c.len, 2 * c.ra, FX.minPx, GC.rgba(rgb[0], rgb[1], rgb[2], Math.min(1, px)), A.SEG_SHADED); ST.members++; }
        continue;
      }
      const rgb = C[c.col];
      cylinder(A, c.x, c.y, c.z, c.ax, c.ay, c.az, c.len, c.ra, c.rb, px > 12 ? 16 : px > 4 ? 10 : 6, GC.rgba(rgb[0], rgb[1], rgb[2], 1), c.cap);
    }
    /* the lamps' lenses, dark or lit as their light is (the glow is the light pass's) */
    if (!e || d < FX.fixtureNear) {
      const D = M.disc;
      for (let i = 0; i + 6 <= D.length; i += 6) { const rgb = C[D[i + 4]]; A.disc(D[i], D[i + 1], D[i + 2], D[i + 3], 0.5, GC.rgba(rgb[0], rgb[1], rgb[2], 1), 1, A.DISC_SHADED || 0); }
    }
    /* the platform's grating */
    const Gr = M.grating;
    if (Gr && near && (!e || d < FX.fenceNear)) ring(A, M.cx, M.cy, Gr.z, Gr.r0, Gr.r1, GC.rgba(150, 156, 160, 0.55));
    /* the compound's fabric and its gravel */
    if (near && (!e || d < FX.fabricNear)) {
      const Pn = M.panes, fc = GC.rgba(RGB.fence[0], RGB.fence[1], RGB.fence[2], FX.fabric);
      for (let i = 0; i < Pn.length; i += 7) pane(A, Pn[i], Pn[i + 1], Pn[i + 2], Pn[i + 3], Pn[i + 4], Pn[i + 5], Pn[i + 6], fc);
    }
    const Gv = M.gravel;
    if (Gv && A.groundDecal && !M.far && (!e || d < FX.mid)) A.groundDecal(Gv.x, Gv.y, Gv.su, Gv.sv, Gv.yaw, pk('gravel'), 2, 0, 1);
    ST.towers++;
  }
  const QB = [0, 0, 0, 1];
  /* a flat ring (the platform's grating), lit from above */
  function ring(A     , x        , y        , z        , r0        , r1        , colour        )       {
    const n = 16, V = A.vert;
    for (let k = 0; k < n; k++) {
      const a0 = TAU * k / n, a1 = TAU * (k + 1) / n, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      V(x + c0 * r0, y + s0 * r0, z, 0, 0, 1, colour, 0, 0, 0); V(x + c0 * r1, y + s0 * r1, z, 0, 0, 1, colour, 0, 0, 0); V(x + c1 * r1, y + s1 * r1, z, 0, 0, 1, colour, 0, 0, 0);
      V(x + c0 * r0, y + s0 * r0, z, 0, 0, 1, colour, 0, 0, 0); V(x + c1 * r1, y + s1 * r1, z, 0, 0, 1, colour, 0, 0, 0); V(x + c1 * r0, y + s1 * r0, z, 0, 0, 1, colour, 0, 0, 0);
      ST.tris += 2;
    }
  }
  /* an upright pane from (ax, ay, az) to (bx, by, bz), H tall (a bay of the fence's fabric) */
  function pane(A     , ax        , ay        , az        , bx        , by        , bz        , H        , colour        )       {
    const V = A.vert, dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    V(ax, ay, az, nx, ny, 0, colour, 0, 0, 0); V(bx, by, bz, nx, ny, 0, colour, 0, 0, 0); V(bx, by, bz + H, nx, ny, 0, colour, 0, 0, 0);
    V(ax, ay, az, nx, ny, 0, colour, 0, 0, 0); V(bx, by, bz + H, nx, ny, 0, colour, 0, 0, 0); V(ax, ay, az + H, nx, ny, 0, colour, 0, 0, 0);
    ST.tris += 2;
  }
  /* The silhouette past the far cut: carried in along its own lines of sight by s (every size with it, so the picture is
     the same), sunk by the earth's curve, and faded by the renderer's air as it would have been where it stands. */
  function drawFar(A     , tw     , M     , V     , d        )       {
    /* (s by the farthest of it, so the whole of it comes inside the cut) */
    const e = V.e, P = GL.pov, s = (P.far || 2600) * FX.pull / (d + M.reach), dh = Math.hypot(M.cx - e.x, M.cy - e.y), drop = dh * dh / (2 * RE_L);
    const at = (x        , y        , z        , o          )           => { o[0] = e.x + (x - e.x) * s; o[1] = e.y + (y - e.y) * s; o[2] = e.z + (z - drop - e.z) * s; return o; };
    const k = V.kpx, C = M.cols, top = M.top, fade = fadeAt(M.cx, M.cy, M.cz - drop) / Math.max(1e-6, fadeAt(e.x + (M.cx - e.x) * s, e.y + (M.cy - e.y) * s, e.z + (M.cz - drop - e.z) * s));
    if (fade < 0.02) return;
    const P0 = [0, 0, 0], P1 = [0, 0, 0];
    /* in bands where it is painted, else in two pieces (its coverage changes up its height) */
    const nb = M.bands || 2, bh = (top - M.g) / nb;
    for (let b = 0; b < nb; b++) {
      const za = b * bh, zb = (b + 1) * bh;
      let wa        , wb        , sol        , rgb          ;
      if (M.tube) { wa = 2 * (M.tube.r0 + (M.tube.r1 - M.tube.r0) * za / M.h); wb = 2 * (M.tube.r0 + (M.tube.r1 - M.tube.r0) * zb / M.h); sol = 1; rgb = C[M.bands ? M.colAt((za + zb) / 2) : M.tube.col]; }
      else { wa = M.face(za) * 0.9; wb = M.face(zb) * 0.9; sol = FX.solidity + 0.1; rgb = C[M.colAt((za + zb) / 2)]; }
      const a = sol * Math.min(1, Math.max(wa, wb) * k / d) * fade;
      if (a < FX.cover) continue;
      at(M.cx, M.cy, M.g + za, P0); at(M.cx, M.cy, M.g + zb, P1);
      A.seg(P0[0], P0[1], P0[2], P1[0], P1[1], P1[2], wa * s, FX.minPx, GC.rgba(rgb[0], rgb[1], rgb[2], a), A.taperF ? A.taperF(0, wa * s, wb * s) : 0);
      ST.members++;
    }
    /* a monopine's crown, a cone of needles */
    const Cr = M.crown;
    if (Cr) {
      const a = 0.7 * Math.min(1, Cr.w0 * k / d) * fade, rgb = C[Cr.col];
      if (a >= FX.cover) { at(M.cx, M.cy, Cr.z0, P0); at(M.cx, M.cy, Cr.z1, P1); A.seg(P0[0], P0[1], P0[2], P1[0], P1[1], P1[2], Cr.w0 * s, FX.minPx, GC.rgba(rgb[0], rgb[1], rgb[2], a), A.taperF ? A.taperF(0, Cr.w0 * s, 0.4 * s) : 0); ST.members++; }
    }
    ST.towers++;
  }

  /* ---- the lights ----------------------------------------------------------------------------------------------------- */
  /* The least contrast the eye makes out of a wide faint patch against a background of B cd/m2: some 2 per cent by day
     (Weber), rising as 1 / sqrt(B) into the dark (de Vries and Rose), after Blackwell's (1946) curves for large targets
     as recalled: 0.18 against the battle's night of 0.05 lux, 0.021 against its day (EST). */
  const cThOf = (B        )         => 0.02 * (1 + 1 / Math.sqrt(Math.max(1e-6, B)));
  /* What an eye is drawn of one light, from what reaches it: E (lux, after the air), E0 (lux, before it), E_T (the eye's
     threshold for a point) and B (the background, cd/m2), the air's optical depth by its parts (tauAir: the clear air's,
     the weather's and the fog's; tauWet: the fog's, rain's and snow's of it; tauCloud), whether the lamp is inside a
     cloud and how deep in it (m), the distance d (m) and the lens's radius (m). Each part {ang: its angular radius (rad),
     s: its brightness as a share of the screen's white, cap: how far the glare rises toward the core} or null.
       A point is seen by its illuminance against E_T, a patch by its luminance's contrast against B; each drawn just made
     out at its threshold (vTh) and brighter as the square root of how far over it it is (Stevens, as recalled). */
  function glowOf(E        , E0        , ET        , B        , tauAir        , tauWet        , tauCloud        , inCloud         , depthIn        , d        , lens        , hdr         )      {
    const out      = { core: null, glare: null, aureole: null, cloud: null };
    if (!(ET > 0) || !(d > 0)) return out;
    const vTh = FX.vTh, Bg = Math.max(1e-6, B), cth = cThOf(Bg);
    const lost = inCloud && tauCloud > FX.cloudLost;
    const r = E / ET;
    if (r >= 1 && !lost) {
      const s = Math.min(hdr ? FX.coreMaxHdr : FX.coreMax, vTh * Math.sqrt(r));
      out.core = { ang: lens / d, s, cap: 0 };
      /* the eye's glare is the renderer's (CinderGL flareGlare): handed the light that reaches the eye, E d^2 candela */
      out.glare = { I: E * d * d };
    }
    /* the air's aureole: the light scattered forward about the lamp, in a lobe as wide as what scatters it makes it */
    if (tauAir > 0.05) {
      const wet = clamp(tauWet / tauAir, 0, 1), lobe = FX.lobeHaze + (FX.lobeFog - FX.lobeHaze) * wet;
      const g = FX.gHaze + (FX.gFog - FX.gHaze) * wet, fwd = FX.fwdHaze + (FX.fwdFog - FX.fwdHaze) * wet;
      const ang = Math.min(FX.aureoleMax, lobe * Math.sqrt(Math.max(1, tauAir)));
      const Es = E0 * Math.exp(-tauCloud) * (1 - Math.exp(-tauAir)) * Math.exp(-(1 - g) * tauAir) * fwd;
      const c = Es / (Math.PI * ang * ang) / Bg;
      if (c >= cth) out.aureole = { ang, s: Math.min(0.6, vTh * Math.sqrt(c / cth)), cap: 0 };
    }
    /* the cloud lit from within: the patch on its near face as wide as the lamp is deep in it, its light what the cloud
       lets through diffusely of the lamp's beam (some half a steradian of it, EST), spread over the patch */
    if (inCloud && tauCloud > 0.3) {
      const rp = clamp(depthIn, 8, 300), Td = 1 / (1 + 0.75 * (1 - FX.gFog) * tauCloud);
      const Eg = E0 * Math.exp(-tauAir) * Td * FX.beamSr / Math.PI, ang = Math.min(0.6, rp / d);
      const c = Eg / (Math.PI * ang * ang) / Bg;
      if (c >= cth) out.cloud = { ang, s: Math.min(0.5, vTh * Math.sqrt(c / cth)), cap: 0 };
    }
    return out;
  }
  /* what the battle says reaches this eye from one level of a tower's lights, kept a fifth of a second for a still eye:
     seen() for the level's own candela (the beam toward the eye is put on after: E is in proportion to I) and the parts
     of the air along the line */
  const SEEN = new WeakMap            ();
  const PT      = { cloud: 0, kind: null, lwc: 0, beta: 0 };
  function seenOf(sim     , tw     , M     , li        , L     , e     , I0        , now        )      {
    const LS = root.CinderLightSeen;
    let K = SEEN.get(tw);
    if (!K) { K = []; SEEN.set(tw, K); }
    const z = M.g + num(L.z, M.h), dx = M.cx - e.x, dy = M.cy - e.y, dz = z - e.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), tol = Math.max(0.5, 0.003 * d);
    let c = K[li];
    if (c && c.sim === sim && c.I0 === I0 && c.wx === sim.weather && now - c.at < FX.seenMs && Math.abs(c.ex - e.x) < tol && Math.abs(c.ey - e.y) < tol && Math.abs(c.ez - e.z) < tol) return c;
    if (!c) c = K[li] = { r: {}, p: {} };
    const at = { x: M.cx, y: M.cy, z };
    LS.seen(sim, e, at, I0, c.r);
    c.B = LS.background ? LS.background(sim, e) : c.r.ET / 8e-7 * 0.016;
    if (LS.depth) LS.depth(sim, e, at, c.p); else { c.p.tau = -Math.log(Math.max(1e-30, c.r.T)); c.p.cloud = 0; c.p.fog = 0; c.p.weather = 0; c.p.smoke = 0; }
    c.E0 = LS.illuminance ? LS.illuminance(I0, c.r.d, 1) : I0 / Math.max(1e-6, c.r.d * c.r.d);
    c.tauCloud = c.p.cloud || 0; c.tauAir = Math.max(0, (c.p.tau || 0) - c.tauCloud - (c.p.smoke || 0)); c.tauWet = (c.p.fog || 0) + (c.p.weather || 0);
    /* inside a cloud: the cloud's own extinction at the lamp (clouds.ts, the field the men see by) */
    c.inCloud = false; c.depthIn = 0;
    const CL = root.CinderClouds;
    if (c.tauCloud > 0.3 && CL && CL.place && CL.field) {
      try {
        const st = CL.place(sim), F = st ? CL.field(sim) : null;
        if (F && F.atXY) { F.atXY(at.x - st.cx, st.cy - at.y, st.datum + at.z, st.t0 + (sim.time || 0), PT); if (PT.beta > 0) { c.inCloud = true; c.depthIn = Math.min(0.9 * c.r.d, c.tauCloud / PT.beta); } }
      } catch (err) { c.inCloud = false; }
    }
    c.ex = e.x; c.ey = e.y; c.ez = e.z; c.at = now; c.sim = sim; c.I0 = I0; c.wx = sim.weather;
    return c;
  }
  /* the light instances: cores (which write their depth) and halos (which do not), each as the light pass reads them; with
     no pass (no card, or its program would not build) in a store of the same shape, drawn as the renderer's own glows */
  const LW = 12;
  let LBc      = null, LBh      = null;
  function store()      {
    const B      = { f: new Float32Array(LW * 64), count: 0, sim: null };
    B.alloc = ()         => { if ((B.count + 1) * LW > B.f.length) { const f = new Float32Array(B.f.length * 2); f.set(B.f); B.f = f; } return (B.count++) * LW; };
    B.reset = ()       => { B.count = 0; };
    return B;
  }
  function put(B     , x        , y        , z        , ang        , rgb          , s        , minPx        , kind        , cap        )       {
    if (!B) return;
    const o = B.alloc(), f = B.f;
    f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = ang; f[o + 4] = rgb[0]; f[o + 5] = rgb[1]; f[o + 6] = rgb[2]; f[o + 7] = s;
    f[o + 8] = minPx; f[o + 9] = kind; f[o + 10] = cap; f[o + 11] = 0;
  }
  function drawLights(A     , sim     , tw     , M     , V     , t        , now        )       {
    const CT = root.CinderTowers, LS = root.CinderLightSeen, Ls = tw.lights;
    if (!CT || !CT.lightOn || !CT.intensity || !Ls || !Ls.length) return;
    const e = V.e;
    for (let li = 0; li < Ls.length; li++) {
      const L = Ls[li];
      let on = false, I0 = 0;
      try { on = !!CT.lightOn(tw, L, t); I0 = on ? +CT.intensity(tw, L) || 0 : 0; } catch (err) { on = false; }
      if (!on || !(I0 > 0)) continue;
      const red = isRed(L.type), rgb = red ? LRED : LWHITE;
      if (!e) {
        /* over the map: the renderer's own glow, a few pixels across, at each lamp */
        const r = Math.max(0.5, 2.5 / Math.max(0.05, V.kpx));
        for (const p of M.lamps) if (p.li === li) A.glowParticle(p.x, p.y, p.z, r, GC.rgba(rgb[0] * 255, rgb[1] * 255, rgb[2] * 255, 0.9), 1);
        continue;
      }
      if (!LS || !LS.seen) continue;
      const S = seenOf(sim, tw, M, li, L, e, I0, now);
      if (S.r.below) continue;
      const z = M.g + num(L.z, M.h), dh = Math.hypot(M.cx - e.x, M.cy - e.y);
      const beam = CT.beamOf ? clamp(+CT.beamOf(L.type, Math.atan2(e.z - z, dh) / DEG) || 0, 0, 1) : 1;
      if (!(beam > 0)) continue;
      const G = glowOf(S.r.E * beam, S.E0 * beam, S.r.ET, S.B, S.tauAir, S.tauWet, S.tauCloud, S.inCloud, S.depthIn, S.r.d, lensOf(L.type), !!(GL.look && GL.look.on));
      if (!G.core && !G.aureole && !G.cloud) continue;
      /* far off, the lamp sunk by the earth's curve as its silhouette is (d^2 / 2R': 7 m at 10 km) */
      const sink = dh > 1500 ? dh * dh / (2 * RE_L) : 0;
      for (const p of M.lamps) {
        if (p.li !== li) continue;
        const pz = p.z - sink, vx = e.x - p.x, vy = e.y - p.y, vz = e.z - pz, dp = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1, ux = vx / dp, uy = vy / dp, uz = vz / dp;
        /* toward the eye: a lattice's lamps out in front of its own steel (it is four parts in five open), a pole's by its lens */
        const lift = Math.min(M.legs ? M.rMax + 0.4 : p.lens + 0.12, 0.1 * dp);
        if (G.core) { put(LBc, p.x + ux * lift, p.y + uy * lift, pz + uz * lift, G.core.ang, rgb, G.core.s, FX.blurPx, 0, 0); ST.lights++; }
        /* the eye's glare, the renderer's own (its veil by the CIE's law, tested against the picture's depth, laid over it as
           light in the one light): handed the light that reaches the eye, from the lamp's place, or from along its line of
           sight inside the far cut with its candela in proportion, so that the eye gets the same E */
        if (G.glare && A.flareGlare && !(GL.shot && GL.shot.thermal)) {
          const cut = ((GL.pov && GL.pov.far) || 2600) * FX.pull, back = dp > cut ? dp - cut : lift, k = (dp - back) / dp;
          A.flareGlare(p.x + ux * back, p.y + uy * back, pz + uz * back, G.glare.I * k * k, red ? RGB_RED : RGB_WHITE, 1);
          ST.halos++;
        }
        for (const [part, kind] of [[G.aureole, 2], [G.cloud, 3]]         ) {
          if (!part || part.ang * V.fpx < FX.glarePx) continue;
          /* a halo is tested against the front of its own sphere, so the steel by the lamp does not cut it; the cloud's glow
             stands on the cloud's near face */
          const pull = kind === 3 ? Math.max(lift, S.depthIn) : Math.max(lift, Math.min(0.5 * dp, part.ang * dp));
          put(LBh, p.x + ux * pull, p.y + uy * pull, pz + uz * pull, part.ang, rgb, part.s, 0, kind, part.cap);
          ST.halos++;
        }
      }
    }
  }

  /* ---- the light pass ---------------------------------------------------------------------------------------------- */
  const I = GL.internal, gl      = I && I.gl;
  const VS = `#version 300 es
layout(location=0)in vec2 aCorner;
layout(location=1)in vec4 iPos;     // the lamp xyz, its angular radius (rad)
layout(location=2)in vec4 iCol;     // its colour, its share of the screen's white
layout(location=3)in vec4 iPar;     // least radius (px), kind, the glare's cap, unused
uniform mat4 uMVP;uniform vec2 uViewport;uniform float uPxPerMetre;uniform float uDpr;uniform float uNearW;
out vec2 vL;out vec4 vC;flat out vec2 vK;
void main(){
 vec4 c=uMVP*vec4(iPos.xyz,1.);
 if(c.w<uNearW){gl_Position=vec4(2.,2.,2.,1.);vL=vec2(0.);vC=vec4(0.);vK=vec2(0.);return;}
 float r=max(iPar.x*uDpr,iPos.w*uPxPerMetre);
 vec2 s=(c.xy/c.w*.5+.5)*uViewport+aCorner*r;
 /* past the far cut a lamp stands at it: behind everything drawn, in front of the sky */
 gl_Position=vec4(s/uViewport*2.-1.,min(c.z/c.w,.99999),1.);
 vL=aCorner;vC=iCol;vK=iPar.yz;
}`;
  const FS = `#version 300 es
precision highp float;
in vec2 vL;in vec4 vC;flat in vec2 vK;
out vec4 outColor;
void main(){
 float d=length(vL);if(d>1.)discard;
 float a;
 if(vK.x<.5){a=exp(-4.5*d*d);if(a<.03)discard;}                       // the core: the eye's blur of a point
 else if(vK.x<2.5)a=exp(-3.*d*d)*(1.-smoothstep(.7,1.,d));            // the aureole: the air's forward scatter
 else{float q=1.-d*d;a=q*q;}                                            // the cloud lit from within
 outColor=vec4(vC.rgb*vC.a*a,0.);
}`;
  let PROG      = null, VAOc      = null, VAOh      = null;
  if (gl && GC.program && GC.Batch && GL.scene) {
    try {
      PROG = GC.program(gl, VS, FS, 'tower lights');
      const quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const lay = [[1, 4, 'f', 0], [2, 4, 'f', 4], [3, 4, 'f', 8]];
      LBc = new GC.Batch(gl, LW, lay); LBh = new GC.Batch(gl, LW, lay);
      VAOc = GC.instancedVAO(gl, quad, [[0, 2, 0]], 8, LBc); VAOh = GC.instancedVAO(gl, quad, [[0, 2, 0]], 8, LBh);
    } catch (err) { PROG = null; LBc = LBh = null; console.warn('Cinderline: the towers\' lights have no pass of their own (towers-fx.js).', err); }
  }
  if (!LBc) { LBc = store(); LBh = store(); }
  /* With no pass, the gathered lights as the renderer's own glows: hazed by it, so each is made up by the renderer's own
     fade at its place, as far as a glow's colour goes (a lamp deep in fog is then lost early), and one past the far cut is
     brought in to it. */
  function glowsInstead(A     )       {
    const P = GL.pov, e = P && P.eye, far = ((P && P.far) || 2600) * FX.pull;
    if (!e || !A.glowParticle) return;
    for (const B of [LBc, LBh]) for (let i = 0; i < B.count; i++) {
      const o = i * LW, f = B.f;
      let x = f[o], y = f[o + 1], z = f[o + 2];
      const dx = x - e.x, dy = y - e.y, dz = z - e.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, k = d > far ? far / d : 1;
      x = e.x + dx * k; y = e.y + dy * k; z = e.z + dz * k;
      const r = Math.max(f[o + 3] * d, f[o + 8] * d / Math.max(1, (P.focalPx || 800) / ((I && I.dpr) || 1))) * k;
      const a = clamp(f[o + 7] * (f[o + 9] === 1 ? 2 : 1) / Math.max(1e-3, fadeAt(x, y, z)), 0, 1);
      if (a > 0.01) A.glowParticle(x, y, z, r, GC.rgba(f[o + 4] * 255, f[o + 5] * 255, f[o + 6] * 255, a), 1);
    }
  }
  /* after the cloud (cloud-look.js adds its pass to the same stage when it loads, before this file) */
  if (PROG) GL.scene.add('water', () => {
    const P = GL.pov;
    if (!P || !P.on || !(LBc.count || LBh.count) || LBc.sim !== root.sim) return;
    if (GL.shot && GL.shot.thermal) return;
    gl.useProgram(PROG.p); I.setCommon(PROG, false);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    /* the cores: their light added, their depth written, and the picture's alpha put to nought under them, which tells
       the one light's last pass that this is a point the cones see (gl-world.ts FINAL_FS: no rods' mix there) */
    if (LBc.count) { LBc.upload(); gl.depthMask(true); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ZERO); gl.bindVertexArray(VAOc); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, LBc.count); }
    if (LBh.count) { LBh.upload(); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(VAOh); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, LBh.count); }
    gl.bindVertexArray(null);
  }, 'tower lights');

  /* ---- the frame ---------------------------------------------------------------------------------------------------- */
  function draw()       {
    const t0 = performance.now();
    const sim = root.sim, A = GL.active && GL.api ? GL.api : null, list = sim && sim.towers;
    if (LBc) { LBc.reset(); LBh.reset(); LBc.sim = sim; }
    ST.towers = ST.members = ST.boxes = ST.tris = ST.lights = ST.halos = 0;
    if (!A || !Array.isArray(list) || !list.length) return;
    const P = GL.pov, e = P && P.on && P.eye ? P.eye : null, dpr = (I && I.dpr) || 1;
    const t = A.dT ? A.dT() : sim.time || 0, now = performance.now();
    /* px a metre: CSS px at a metre's distance through an eye (the focal length over the device's ratio), over the map its
       scale; fpx the device px a radian, for the halos */
    const V      = { e, kpx: e ? (P.focalPx || 800) / dpr : Math.max(0.01, (A.view && A.view.k) || 1), fpx: e ? (P.focalPx || 800) : 1 };
    const farCut = (P && P.far) || 2600;
    let F                  = null, tanH = 0;
    if (e && P.F) { F = P.F; tanH = Math.tan((P.fovY || 1) / 2) * Math.max(1, (P.cam && P.cam.aspect) || 1.8) + 0.2; }
    for (const tw of list) {
      if (!tw || typeof tw.x !== 'number') continue;
      let M = modelOf(tw, A, false);
      if (e) {
        const dx = M.cx - e.x, dy = M.cy - e.y, dz = M.cz - e.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d > FX.lightFar) continue;
        /* behind the eye, or well off to the side of its picture */
        if (F) { const f = dx * F[0] + dy * F[1] + dz * F[2]; if (f < -M.reach) continue; if (f > 0 && Math.sqrt(Math.max(0, d * d - f * f)) > f * tanH + M.reach * 1.5) continue; }
        const pulled = M.far || d - Math.min(M.reach, M.h) > farCut * FX.pullAt;
        try {
          if (!pulled) { M = modelOf(tw, A, true); drawSteel(A, sim, tw, M, V, d); }
          else if (d < FX.shapeFar) drawFar(A, tw, M, V, d);
          drawLights(A, sim, tw, M, V, t, now);
        } catch (err) { if (!ST.warned) { ST.warned = true; console.warn('Cinderline: a tower is not drawn (towers-fx.js).', err); } }
      } else {
        if (M.far || !A.inView(M.cx, M.cy, M.reach + 20)) continue;
        try { M = modelOf(tw, A, true); drawSteel(A, sim, tw, M, V, 1); drawLights(A, sim, tw, M, V, t, now); } catch (err) { if (!ST.warned) { ST.warned = true; console.warn('Cinderline: a tower is not drawn (towers-fx.js).', err); } }
      }
    }
    if (!PROG && e) glowsInstead(A);
    const us = (performance.now() - t0) * 1000;
    ST.us = us; ST.usMax = Math.max(ST.usMax, us); ST.frames++; ST.usSum += us;
  }
  if (typeof root.appendTacticalEntries === 'function') {
    const before = root.appendTacticalEntries;
    root.appendTacticalEntries = function (entries     ) {
      before(entries);
      const sim = root.sim;
      if (sim && Array.isArray(sim.towers) && sim.towers.length) entries.push({ depth: 1e9, draw });
      else if (LBc) { LBc.reset(); LBh.reset(); }
    };
  }
  root.CinderTowersFX = { FX, draw, modelOf, glowOf, fadeAt, stats: ST, lensOf, isRed, strandOf, get pass() { return !!PROG; },
    /* the lights gathered for the eye drawn last: [{x, y, z, ang, rgb, s, minPx, kind (0 core, 2 aureole, 3 cloud), cap}] */
    lights()        {
      const out        = [];
      for (const B of [LBc, LBh]) for (let i = 0; i < B.count; i++) { const o = i * LW, f = B.f; out.push({ x: f[o], y: f[o + 1], z: f[o + 2], ang: f[o + 3], rgb: [f[o + 4], f[o + 5], f[o + 6]], s: f[o + 7], minPx: f[o + 8], kind: f[o + 9], cap: f[o + 10] }); }
      return out;
    } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
