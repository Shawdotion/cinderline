/* GENERATED from src/helmets.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Helmets 7.265: A MAN'S HELMET AS A THING.

   A helmet had been a share and a colour: `u.armour.helmet` said what it stopped and the share of head hits it was in the way
   of (cover, 0.5 to 0.55, drawn on the battle's dice), and the drawing put a shell 1.7 cm over the head's ball, the same
   shape as the head, on every man of every army: a thin cup, whatever the army's card said it was. Here a helmet is what it
   is, and everything that needs it reads the one record (S.helmetOf), as the carrier was made in Carriers 7.179:

     THE HEAD      it is fitted to (S.headShape): the head the drawing draws, now at a man's proportions (ANSUR II's median
                   man: 19.9 cm from brow to back, 15.6 across, 23 from chin to crown; the drawn head is a smooth egg 20 by
                   16.2 by 22.4, the face's round nose in front of it), and his ears. Its size is his own: his head's
                   girth by his body (physique.ts box.head) and his own spread about it (SD 1.6 cm, ANSUR II), seeded by
                   who he is.
     THE SHELL     its type's shape in his head's frame (x along his gaze, y to his left, z up, metres, from the middle of
                   his head): a dome over the pads (`pad`, the liner's standoff) and the shell's thickness (`t`), its
                   equator a little over the middle of his head, the skirt below it falling to the rim with its own
                   flare, and the rim, the line it is cut along, round him: over the brow, over or above or round his
                   ears, down the back of his head to the nape. A high-cut is cut away above the ears for a headset; a
                   mid-cut over the top of them; a full cut and a steel pot over them, a Stahlhelm's skirt flared out
                   over them. Each type is a row of numbers (TYPES), so an army's helmet is a type of its own.
     ITS SIZE      the shell that fits his head: S, M, L, XL by the girth they are made for (ACH sizes), each 4 % larger
                   than the last; his pads take up what is left, so a man between sizes sits in his shell with a little
                   more or less room (the drawing shows it).
     WHAT IS ON IT by his army's issue (ISSUE) and his own share of it, by who he is: a cover in his army's pattern or the
                   shell's own paint; the goggles' mount (a shroud on its front) and the goggles on it, up on the brow or
                   down over his eyes when the battle has them down (sim.gogglesOn); a battery case behind as
                   counterweight; rails along the sides, a light and a strobe on them; loop panels; an elastic band with
                   its luminous tabs; ballistic goggles strapped round it; a lamp; the Fifth's valley band; the chin
                   strap, four points or two, or hanging loose; and what it all weighs (PARTS).

   What reads it: the drawing (helmet-mesh.ts, on head-style-toynose.ts's head; the far billboards by its size), whether a
   round that strikes his head meets it (body-armour.ts: the point it strikes against the rim, not a share), how much head
   room he needs in a cab, a doorway or a seat (aboard.ts crownOf, doorway.ts, gl-world.ts wayBow: the top of it over his
   head, not a constant), and his load (body-armour.ts S.armourKg, outfit.ts). The rating it stops is his army's, as before
   (u.armour.helmet.limit). EST throughout: shapes from the published outlines of each pattern as remembered, weights from
   makers' figures as remembered. `S.helmetModel.on` false: the helmet as 7.261 had it (a share, the cup, 1.4 kg). */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype;
  const TAU = Math.PI * 2, PI = Math.PI;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('_helmetC');

  /* THE HEAD (head-style-toynose.ts draws it from these): an egg about B0, its half-lengths RA along his gaze, across and
     up, a little narrower under the cheeks; `toy` the ball 7.261 drew (22.2 by 21.4 by 21.8 cm: a helmet's breadth, so the
     helmet was a skin on it). His ear: its middle back from the head's and down, how tall and deep it is and how far its rim
     stands off his head, leaned back; the canal at its front, where a plug goes. Eyes: the face's middle (the drawn face
     circle) is some 4 cm under the head's, and a brow 2.5 cm over the eyes. */
  const HEAD = S.headShape = S.headShape || {
    B0: [0, 0, -0.01], RA: [0.1, 0.081, 0.112], toy: [0.111, 0.107, 0.109], taper: 0.13,
    ear: { x: -0.012, z: -0.028, h: 0.062, w: 0.034, out: 0.017, lean: 0.2, canal: [-0.004, -0.03] },
    brow: 0.004, eye: -0.022,
    girth: 0.571, girthSd: 0.016,          // m round his head (ANSUR II men: 57.1 cm, SD 1.6)
  };

  /* round him: a value at a few azimuths from his front (0) to his back (pi), the same on both sides, joined smoothly: a
     cubic through the points whose slopes are kept from overshooting (Fritsch and Carlson), flat at his front and back, so a
     rim cut sharply round an ear does not ring up past its points */
  function around(pts            ) {
    const n = pts.length, x = pts.map((p) => p[0]), y = pts.map((p) => p[1]), d           = [], m           = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / ((x[i + 1] - x[i]) || 1e-9));
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] > 0 ? 2 / (1 / d[i - 1] + 1 / d[i]) : 0;
    return function (phi        ) {
      let a = ((phi % TAU) + TAU) % TAU; if (a > PI) a = TAU - a;
      if (a <= x[0]) return y[0];
      if (a >= x[n - 1]) return y[n - 1];
      let i = 0; while (i < n - 2 && a > x[i + 1]) i++;
      const h = x[i + 1] - x[i], s = (a - x[i]) / h, s2 = s * s, s3 = s2 * s;
      return y[i] * (2 * s3 - 3 * s2 + 1) + m[i] * h * (s3 - 2 * s2 + s) + y[i + 1] * (-2 * s3 + 3 * s2) + m[i + 1] * h * (s3 - s2);
    };
  }
  const flat = (v        ) => () => v;

  /* THE TYPES. In his head's frame (m): `pad` the liner's standoff and `t` the shell's thickness over his head; `ext` the dome's
     own room beyond them along, across and up (a helmet is not the head's shape: rounder over the crown, longer than it is
     wide by its own measure); `cx` the dome's middle along his gaze; `zEq` its equator's height; `rim` [azimuth, height of
     the rim] from his front round to his back; `k1` the skirt's flare under the equator (m out for each m down), `k2` a flare
     over its last `hF` m (a Stahlhelm's, a steel pot's brim), `lip` the brow's lip forward over its last 1.5 cm; `edge`
     'trim' a rubber edge round it (rT its round), 'roll' a rolled steel edge, 'fold' a cover turned over the edge; `paint`
     its own colour where nothing covers it; `kg` a medium shell with its liner and harness (EST). Heights against his face:
     his brow at z 0.004, the top of his ear at 0.003, its foot at -0.059, the nape of his neck about -0.08. */
  const TYPES      = {
    /* a high-cut helmet (the Compact, Meridian): the brow 2.5 cm over the brow line, cut away above the ears from the temple
       to behind them for a headset, down the back of the head; rails along the cut */
    highcut: { label: 'a high-cut helmet', pad: 0.019, t: 0.0075, ext: [0.006, 0.004, 0], cx: -0.004, zEq: -0.004,
      rim: [[0, 0.03], [0.55, 0.027], [0.86, 0.04], [1.02, 0.052], [1.571, 0.055], [2.08, 0.05], [2.32, 0.008], [2.62, -0.034], [PI, -0.046]],
      k1: [[0, 0.04], [1.571, 0.06], [PI, 0.12]], edge: 'trim', rT: 0.0045, paint: '#6f6a58', kg: 0.98, mat: 'polyethylene' },
    /* a low mid-cut (the Fifth's "low helmet"): close over the crown, cut in a long arc over the tops of the ears */
    midcut: { label: 'a low mid-cut helmet', pad: 0.016, t: 0.0078, ext: [0.004, 0.003, -0.004], cx: -0.004, zEq: -0.006,
      rim: [[0, 0.028], [0.6, 0.022], [1.1, 0.012], [1.571, 0.004], [1.95, -0.01], [2.4, -0.032], [2.8, -0.05], [PI, -0.056]],
      k1: [[0, 0.05], [1.571, 0.07], [PI, 0.13]], edge: 'trim', rT: 0.0045, paint: '#5d6055', kg: 1.25, mat: 'aramid' },
    /* a full cut on the old pattern (the Establishment's median one): a lip over the brow, down over the ears, the back
       of the skirt flared out over the neck */
    fullcut: { label: 'a full-cut helmet', pad: 0.019, t: 0.0085, ext: [0.01, 0.006, 0.004], cx: -0.006, zEq: -0.008,
      rim: [[0, 0.02], [0.55, 0.012], [1.05, -0.028], [1.4, -0.052], [1.75, -0.054], [2.15, -0.062], [2.6, -0.076], [PI, -0.08]],
      k1: [[0, 0.08], [1.571, 0.12], [2.4, 0.26], [PI, 0.32]], lip: [[0, 0.012], [0.6, 0.006], [1.1, 0]], edge: 'trim', rT: 0.005, paint: '#59604f', kg: 1.45, mat: 'aramid' },
    /* a round helmet (Zarechye's): rounder and deeper over the crown, a short brow, notched up over each ear and down
       behind it, flared a little at the back */
    round: { label: 'a round helmet', pad: 0.019, t: 0.0085, ext: [0.006, 0.012, 0.007], cx: -0.004, zEq: -0.008,
      rim: [[0, 0.026], [0.62, 0.016], [1.1, -0.02], [1.571, -0.017], [2.0, -0.04], [2.45, -0.054], [2.8, -0.063], [PI, -0.066]],
      k1: [[0, 0.06], [1.571, 0.1], [PI, 0.2]], edge: 'trim', rT: 0.005, paint: '#4e5646', kg: 1.2, mat: 'aramid' },
    /* a steel pot on the Soviet pattern (the Whistle's, the Cold War's east): a deep bowl, its rim nearly level, flared all
       round into a short brim, a rolled edge */
    ssh68: { label: 'a steel helmet', pad: 0.02, t: 0.0035, ext: [0.01, 0.014, 0.014], cx: -0.006, zEq: -0.004,
      rim: [[0, 0.014], [0.8, 0.002], [1.571, -0.034], [2.4, -0.044], [PI, -0.048]],
      k1: [[0, 0.05], [PI, 0.06]], k2: [[0, 0.32], [1.571, 0.38], [PI, 0.42]], hF: 0.03, edge: 'roll', rT: 0.0025, paint: '#4d5541', kg: 1.35, mat: 'steel' },
    /* the American steel pot of 1944 (and the Cold War's west): a bowl on its liner, sitting high, its rim level fore and aft,
       a crimped edge */
    m1: { label: 'a steel pot', pad: 0.022, t: 0.0035, ext: [0.018, 0.012, 0.016], cx: -0.004, zEq: -0.002,
      rim: [[0, 0.03], [0.75, 0.008], [1.571, -0.026], [2.35, -0.032], [PI, -0.034]],
      k1: [[0, 0.16], [1.571, 0.12], [PI, 0.16]], k2: [[0, 0.1], [PI, 0.12]], hF: 0.012, edge: 'roll', rT: 0.003, paint: '#525638', kg: 1.36, mat: 'steel' },
    /* the German steel helmet of 1944: the dome, a short visor over the brow, the skirt dropping over the ears and flaring
       out round the sides and the back */
    stahlhelm: { label: 'a Stahlhelm', pad: 0.02, t: 0.0035, ext: [0.01, 0.008, 0.006], cx: -0.008, zEq: -0.004,
      rim: [[0, 0.024], [0.5, 0.014], [1.0, -0.036], [1.571, -0.058], [2.2, -0.076], [2.8, -0.086], [PI, -0.088]],
      k1: [[0, 0.06], [1.571, 0.1], [PI, 0.12]], k2: [[0, 0.3], [0.7, 0.28], [1.2, 0.52], [1.571, 0.62], [2.4, 0.7], [PI, 0.7]], hF: 0.034,
      lip: [[0, 0.014], [0.45, 0.008], [0.9, 0]], edge: 'roll', rT: 0.0028, paint: '#545a52', kg: 1.25, mat: 'steel' },
    /* an aircrew's flight helmet (the cabins' crews, river-cabin.ts): a smooth round shell low over the ears for the
       earphones in it, no brim, its visor's housing over the brow, a boom microphone round to the mouth. (The face 7.365)
       its edge as a flight helmet's is cut: level over the brow to the temple, straight down in front of the ear to the
       jaw's angle, then level round under the ear to the nape (it had sloped from the brow to the ear like a cap pushed back) */
    flight: { label: 'a flight helmet', pad: 0.018, t: 0.006, ext: [0.006, 0.014, 0.004], cx: -0.006, zEq: -0.006,
      rim: [[0, 0.034], [0.55, 0.03], [0.84, 0.02], [1.0, -0.046], [1.2, -0.072], [1.571, -0.08], [2.2, -0.084], [PI, -0.082]],
      k1: [[0, 0.04], [1.571, 0.05], [PI, 0.08]], edge: 'trim', rT: 0.006, paint: '#c3c6c0', kg: 1.45, mat: 'composite' },
  };
  /* THE THINGS ON IT (kg EST, makers' figures as remembered): a cloth cover; the goggles' shroud (a three-hole mount's plate);
     the rails (a pair); loop panels; the battery case behind; a light and an infrared strobe; bungee retention; the elastic
     band; ballistic goggles; a miner's lamp on its strap; the chin strap is in the shell's own weight. The goggles themselves
     and their mount: a monocular 0.35 with its arm 0.14 and the case's batteries (outfit.ts's 0.75 with the case); a binocular
     0.45; the four-tube set 0.73. */
  const PARTS      = { cover: 0.1, shroud: 0.07, rails: 0.11, velcro: 0.03, counter: 0.25, light: 0.11, strobe: 0.04, bungee: 0.02, band: 0.03, goggles: 0.15, lamp: 0.12, valley: 0.01, net: 0.05,
    nvg: { mono: 0.75, bino: 0.95, quad: 1.3 } };
  /* WHAT EACH ARMY PUTS ON ITS MEN'S HEADS (colours.ts's card says it in words): the type (or a mix by share), its finish
     ('cover': a cover in the army's pattern; 'paint': the shell's own), and what is on it: 1 every man, a share his own,
     'nvg' a man with goggles. `device` what goggles they are; `chin` the strap. Eras before plates (the landing's 1944 and
     Cold War, a 1944 section in the Stronghold) by side. */
  const ISSUE      = {
    coalition: { type: 'highcut', finish: 'cover', shroud: 1, rails: 1, velcro: 1, counter: 'nvg', light: 0.6, strobe: 0.5, device: 'bino', chin: '4pt', fit: '#6a5f4a' },
    meridian: { type: 'highcut', finish: 'cover', shroud: 1, rails: 1, velcro: 1, bungee: 1, counter: 'nvg', light: 0.8, strobe: 0.6, device: 'bino', chin: '4pt', fit: '#4b5044' },
    legion: { type: 'midcut', finish: 'cover', shroud: 'nvg', rails: 0.5, counter: 'nvg', goggles: 0.3, valley: 1, device: 'mono', chin: '4pt', fit: '#3c4036' },
    federation: { type: 'round', finish: 'cover', shroud: 'nvg', rails: 0.25, goggles: 0.55, device: 'mono', chin: '4pt' },
    baseline: { type: 'fullcut', finish: 'cover', shroud: 'nvg', band: 1, cateyes: 0.8, goggles: 0.2, device: 'mono', chin: '4pt' },
    militia: { mix: [['ssh68', 0.55], ['round', 0.3], ['fullcut', 0.15]], finish: 'paint', worn: 1, lamp: 0.15, goggles: 0.1, shroud: 'nvg', device: 'mono', chin: '2pt' },
    police: { type: 'fullcut', finish: 'paint', paint: '#1d2330', shroud: 0, chin: '4pt' },
    '1944': { 0: { type: 'm1', finish: 'paint', net: 0.45, chin: 'hang' }, 1: { type: 'stahlhelm', finish: 'paint', chin: '2pt' } },
    cold: { 0: { type: 'm1', finish: 'cover', band: 0.7, chin: '2pt' }, 1: { type: 'ssh68', finish: 'paint', chin: '2pt' } },
    any: { type: 'midcut', finish: 'cover', shroud: 'nvg', device: 'mono', chin: '4pt' },
  };
  /* sizes: the girth each shell is made for at most, m (ACH sizes as remembered: S to 55, M to 57.5, L to 60, XL over), and
     its scale against a medium */
  const SIZES      = { order: ['S', 'M', 'L', 'XL'], upTo: { S: 0.553, M: 0.578, L: 0.603, XL: 9 }, scale: { S: 0.96, M: 1, L: 1.04, XL: 1.08 } };

  const HM = S.helmetModel = S.helmetModel || { on: true, real: true, types: TYPES, parts: PARTS, issue: ISSUE, sizes: SIZES,
    stats: { hits: 0, covered: 0, open: 0 } };
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('helmetModel')) L.push('helmetModel'); }

  /* THE SHELL'S SHAPE, for a type on the standard head, scaled by `k` (his size against his head): every function the
     drawing, the hit and the clearance read.
       rim(phi)        the rim's height at azimuth phi (m)
       rE(phi)         the dome's equator's distance from its axis at phi
       r(phi, z)       the outer surface's distance from the axis at height z (the dome above zEq, the skirt below)
       at(phi, z, off) the point on the outer surface at phi and height z, `off` out from it (along the level radius)
       top             the crown's height; `front`, `back`, `half` its reach along his gaze, behind him and to his side */
  const SHELLS = new Map();
  function shellOf(typeKey        , k = 1, head           ) {
    const RA = head || (HM.real === false ? HEAD.toy : HEAD.RA);
    const key = typeKey + '|' + k.toFixed(3) + '|' + RA.join();
    let G = SHELLS.get(key); if (G) return G;
    const T = TYPES[typeKey] || TYPES.midcut, B0 = HEAD.B0;
    const stand = T.pad + T.t;
    const ax = (RA[0] + stand + T.ext[0]) * k, ay = (RA[1] + stand + T.ext[1]) * k, top = (B0[2] + RA[2] + stand + T.ext[2]) * k;
    const zEq = T.zEq, az = top - zEq, cx = T.cx;
    const rim = around(T.rim), k1 = around(T.k1), k2 = T.k2 ? around(T.k2) : flat(0), lip = T.lip ? around(T.lip) : flat(0), hF = T.hF || 0.03;
    const rE = (phi        ) => { const c = Math.cos(phi) / ax, s = Math.sin(phi) / ay; return 1 / Math.sqrt(c * c + s * s); };
    const r = (phi        , z        ) => {
      const e = rE(phi);
      if (z >= zEq) { const q = (z - zEq) / az; return e * Math.sqrt(Math.max(0, 1 - q * q)); }
      const zr = rim(phi), zf = zr + hF;
      let out = e + k1(phi) * (zEq - z) + (z < zf ? k2(phi) * (zf - z) : 0);
      const lp = lip(phi); if (lp > 0 && z < zr + 0.015) { const s = clamp((zr + 0.015 - z) / 0.015, 0, 1); out += lp * s * s; }
      return out;
    };
    const at = (phi        , z        , off = 0) => { const rr = r(phi, z) + off; return [cx + rr * Math.cos(phi), rr * Math.sin(phi), z]; };
    G = { type: typeKey, T, k, ax, ay, az, top, zEq, cx, rim, k1, k2, lip, hF, rE, r, at, t: T.t, pad: T.pad,
      front: cx + r(0, Math.max(rim(0), zEq)), back: -cx + r(PI, rim(PI)), half: Math.max(ay, r(PI / 2, rim(PI / 2))) };
    if (SHELLS.size > 64) SHELLS.clear();
    SHELLS.set(key, G);
    return G;
  }
  HM.shellOf = shellOf; HM.around = around;
  /* an aircrew's helmet, for a crewman the drawing has with no man behind him (a cabin's crew, river-cabin.ts) */
  HM.flightRec = (function () { const G = shellOf('flight', 1); return { type: 'flight', label: TYPES.flight.label, size: 'M', k: 1, girth: HEAD.girth, headScale: 1, finish: 'paint', paint: TYPES.flight.paint, worn: false, fit: '#2a2b29',
    att: { visor: true, boom: true }, device: null, chin: '4pt', kg: 1.45, nvgKg: 0, top: G.top, front: G.front + .02, back: G.back, half: G.half, key: 'flight|1|paint|visor.boom|-|4pt' }; })();
  /* (The face 7.365) an airman's helmet by what he flies and whose he is: a helicopter's crew the boom microphone (the
     record above), a jet's pilot a mask and its hose in place of it (1.75 kg with them, EST), in his air force's own
     colours: the west's a pale grey shell and a grey-green mask with a grey hard shell, its hose from under the mask; the
     east's a white shell, a darker mask, its hose from the left of it. One record a kind, kept. */
  const FLIGHT_KITS      = {};
  HM.flightOf = function (craft        , side         , unmasked          ) {
    if (craft !== 'jet') return HM.flightRec;
    const east = side === 'east', k = east ? 'east' : 'west';
    /* (down on the ground, his mask unclipped and gone from his face: the shell and its visor) */
    if (unmasked) return FLIGHT_KITS[k + '-'] || (FLIGHT_KITS[k + '-'] = Object.assign({}, HM.flightRec, { att: { visor: true }, paint: east ? '#d9dad4' : '#b9bdb6', key: 'flight|1|paint|visor-' + k + '|-|4pt' }));
    return FLIGHT_KITS[k] || (FLIGHT_KITS[k] = Object.assign({}, HM.flightRec, { att: { visor: true, mask: k }, kg: 1.75, paint: east ? '#d9dad4' : '#b9bdb6',
      maskCol: east ? '#3b4039' : '#4b5048', maskHard: east ? '#5b6258' : '#8b8f89', hoseCol: east ? '#2c2f2a' : '#363a33', front: HM.flightRec.front + .035, key: 'flight|1|paint|visor.mask-' + k + '|-|4pt' }));
  };

  /* a number from 0 to 1 for him and a word, the same every time (his own share of his army's issue: not the battle's dice,
     so the battle's draws are as they were). Keyed by the name his dice were dealt under (nameKey, as his heart, body and
     talent are), not the name he is called by: with the roll of names on (7.21) those differ, and a helmet drawn on the
     called name gave the same man another head, another helmet and another load, so the roll moved him. */
  function own(u     , salt        ) {
    const p = u && u.person;
    let h = 2166136261 >>> 0; const s = salt + ':' + (u && u.id != null ? u.id : 0) + ':' + (p && (p.nameKey ?? p.name) || '');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  }
  function gauss(u     , salt        ) { const a = Math.max(1e-9, own(u, salt + 'a')), b = own(u, salt + 'b'); return Math.sqrt(-2 * Math.log(a)) * Math.cos(TAU * b); }
  /* HIS HEAD: its girth (m) by his body and his own spread, and the drawn head's scale against the median man's */
  S.headOf = function (u     , sim      ) {
    const B = sim && sim.bodyBox ? sim.bodyBox(u) : null, f = B && B.head > 0 ? B.head : 1;
    const girth = HEAD.girth * f + HEAD.girthSd * clamp(gauss(u, 'head'), -2.5, 2.5);
    return { girth, scale: girth / HEAD.girth };
  };
  S.helmetSizeFor = function (girth        ) { for (const s of SIZES.order) if (girth <= SIZES.upTo[s]) return s; return 'XL'; };

  /* his army's key and his era's (a landing's 1944 or Cold War side, a 1944 section in the Stronghold) */
  function armyOf(u     , sim     ) {
    if (!u) return 'any';
    const cq = u.person && u.person.cqb, era = cq && cq.era && cq.era !== 'modern' ? cq.era : null;
    const D = sim && sim.landingDoctrine ? sim.landingDoctrine() : null, le = D && (D.era === '1944' || D.era === 'cold') ? D.era : null;
    const e = era || le;
    if (e) return e + ':' + (u.team ? 1 : 0);
    if (u.police) return 'police';
    return u.kitArmy || u.faction || (sim && sim.factionKey ? sim.factionKey(u.team) : null) || 'any';
  }
  function issueOf(key        ) {
    if (key.includes(':')) { const [e, side] = key.split(':'); const E = ISSUE[e]; return E ? E[side] || E[0] : ISSUE.any; }
    return ISSUE[key] || ISSUE.any;
  }
  const has = (u     , I     , k        , nvg         ) => { const v = I[k]; return v === 1 || v === true ? true : v === 'nvg' ? nvg : typeof v === 'number' && v > 0 ? own(u, k) < v : false; };

  /* HIS HELMET: {type, label, size, k (its shell's scale against his head), girth, finish, paint, worn, att {shroud, rails, velcro,
     counter, light, strobe, bungee, band, cateyes, goggles, lamp, valley, net}, device ('mono'|'bino'|'quad'|null), chin
     ('4pt'|'2pt'|'hang'), kg (the shell, its cover and what is fixed to it), nvgKg (the goggles and their mount), top, front,
     back, half (m, his helmet's reach from the middle of his head with what is on it), key (the drawing's)}, or null with
     none on. Kept on him while his record is the same. */
  S.helmetOf = function (u     , sim      ) {
    if (!u || HM.on !== true) return null;
    /* (The face 7.365) an airman out of his aircraft wears what he flew in: his flight helmet (a jet's pilot's mask on it while
       he is in the air; unclipped once he is down), which is no fighting helmet: its shell stops a knock, not a round.
       Not one the windblast took off him (ejection.ts), nor a prisoner's. */
    if (u.airman && !u.pw) return u.headgear && u.headgear !== 'helmet' ? null : HM.flightOf(u.airman !== 'rotor' ? 'jet' : 'rotor', u.airman === 'jet-east' ? 'east' : 'west', u.airman !== 'rotor' && !u.inAir);
    const A = u.armour;
    if (u.headgear && u.headgear !== 'helmet') return null;
    if (A !== undefined && !(A && A.helmet)) return null;
    if (u.harness || u.zombie || u.civilian || u.civ) return null;
    /* without the battle at hand (a clearance asked with the man alone), the record last made for him */
    if (!sim && u._helmetC && u._helmetC.A === A && u._helmetC.pw === !!u.pw && u._helmetC.real === HM.real) return u._helmetC.d;
    const army = armyOf(u, sim), nvg = !!u.nightSight, c = u._helmetC;
    const op = !!(u.isOperator || u.covert);
    if (c && c.A === A && c.army === army && c.nvg === nvg && c.op === op && c.real === HM.real && c.pw === !!u.pw) return c.d;
    const I = issueOf(army);
    let type = I.type;
    if (I.mix) { const x = own(u, 'mix'); let acc = 0; type = I.mix[I.mix.length - 1][0]; for (const [t, w] of I.mix) { acc += w; if (x < acc) { type = t; break; } } }
    if (!TYPES[type]) type = 'midcut';
    const head = S.headOf(u, sim), size = S.helmetSizeFor(head.girth), k = Math.round(SIZES.scale[size] / head.scale * 100) / 100;
    const att      = {};
    for (const a of ['shroud', 'rails', 'velcro', 'counter', 'light', 'strobe', 'bungee', 'band', 'cateyes', 'goggles', 'lamp', 'valley', 'net']) att[a] = has(u, I, a, nvg);
    if (!att.rails) { att.light = false; }
    if (!att.band) att.cateyes = false;
    if (TYPES[type].mat === 'steel') { att.shroud = att.shroud && type !== 'm1' && type !== 'stahlhelm'; att.rails = false; att.velcro = false; }
    const device = nvg && att.shroud ? (op ? 'quad' : I.device || 'mono') : null;
    if (device) att.counter = att.counter || device !== 'mono';
    const finish = I.finish || 'cover', T = TYPES[type];
    let kg = T.kg * SIZES.scale[size] * SIZES.scale[size];
    if (finish === 'cover') kg += PARTS.cover;
    for (const a in att) if (att[a] && PARTS[a] && typeof PARTS[a] === 'number' && a !== 'cateyes') kg += PARTS[a];
    const G = shellOf(type, k);
    /* his helmet's reach with what is on it: the goggles up on the brow stand some 6 cm proud of it and as high as its crown;
       down, 12 cm in front of his face; a strobe a couple of centimetres over the crown */
    const top = G.top + (att.strobe ? 0.02 : att.velcro ? 0.003 : 0);
    const front = G.front + (device ? 0.06 : att.shroud ? 0.012 : 0) + (att.goggles ? 0.015 : 0);
    const back = G.back + (att.counter ? 0.03 : 0);
    const d = { type, label: T.label, size, k, girth: head.girth, headScale: head.scale, finish, paint: I.paint || T.paint, worn: !!I.worn, fit: I.fit || '#2a2b29',
      att, device, chin: I.chin || '4pt', kg: Math.round(kg * 1000) / 1000, nvgKg: device ? PARTS.nvg[device] : 0,
      top, front, back, half: G.half + (att.rails ? 0.012 : 0) + (att.light ? 0.02 : 0),
      key: [type, k, finish, Object.keys(att).filter((a) => att[a]).join('.'), device || '-', I.chin || '4pt'].join('|') };
    u._helmetC = { A, army, nvg, op, real: HM.real, pw: !!u.pw, d };
    return d;
  };

  /* DOES IT COVER THIS POINT of his head: a point in his head's frame (m from its middle; x along his gaze, y to his left, z
     up) is under the shell where it is over the rim at its azimuth round the dome's axis (the round that strikes it there
     goes through the shell first). For body-armour.ts; the drawing hides the head under it by the same test. */
  HM.covers = function (d     , p          ) {
    if (!d) return false;
    const G = shellOf(d.type, d.k), phi = Math.atan2(p[1], p[0] - G.cx);
    return p[2] >= G.rim(phi) && p[2] <= G.top + 0.01;
  };
  /* his helmet's crown over the top of his head (m, his head scaled): what a cab's roof, a doorway's head or a seat's back
     must leave room for (aboard.ts AB.cab.helmet was 0.035 for every helmet); the old figure with none or the model off */
  S.helmetCrown = function (u     , sim      , none         ) {
    const d = S.helmetOf(u, sim);
    if (!d) return none != null ? none : 0;
    const s = d.headScale || 1, headTop = (HEAD.B0[2] + (HM.real === false ? HEAD.toy : HEAD.RA)[2]);
    return Math.max(0, (d.top - headTop) * s);
  };
  /* the top of his helmet over the middle of his head (m): gl-world.ts wayBow's 0.14 */
  S.helmetTop = function (u     , sim      , none         ) {
    const d = S.helmetOf(u, sim);
    if (!d) return none != null ? none : 0.14;
    return d.top * (d.headScale || 1);
  };
  if (typeof module !== 'undefined') module.exports = HM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
