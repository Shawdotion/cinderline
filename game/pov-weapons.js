/* GENERATED from src/pov-weapons.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* pov-weapons.ts: THE GUNS. What each one is, and the model of it.

   One table (SPECS) says everything about a gun that is not the battle's own business: how high its sights stand over its
   bore, where its muzzle is, where a man's hands, eye and shoulder go, what sight is on it. The model is made from the same
   row by the file that knows its family (gun-rifles.ts, gun-belts.ts, gun-scoped.ts, gun-rollers.ts, gun-heavy.ts, gun-plasma.ts,
   gun-pistols.ts), so what is drawn, where the gas comes out and where his finger lies cannot come apart: move the muzzle
   here and the brake, its slots, the smoke and the flash all move with it.

   THE FRAME. Metres; x forward along the SIGHT LINE, y to the right, z up; the origin at the rear sight (a scoped rifle's at
   the eyepiece of its own scope). So bringing the gun to the eye puts the eye ON the sight line, and what lines up is what
   the metal lines up: the front post in the rear aperture, the dot in its window, the world through the telescope. The bore
   is at z = -sightH.

   A row says:
     make            who builds it, a name in one of the gun-*.ts files; what else is in the row is read by that builder
     sightH, eyeX    the sight line over the bore; where the eye is along it at a cheek weld (negative: behind the origin)
     muzzle          the end of whatever is on the end of the barrel
     zero, zeros     what the sights are set for, and what they can be set to (m)
     fist            mm, from the bore: the middle of the pistol grip along the gun and across it, the front of the trigger,
                     how high the trigger is, and how high the middle of his fist is where that is not 17 mm under it
     hold            mm, from the bore: where his other hand is along the gun, half the gun's width there, its underside, and
                     how far to the side its middle lies
     weight          kg, which is how slowly it comes round
   Added to it once it has been made (parts, below): grip, fore, trigAt (his hands), held (how the pose holds it), outlets
   (where its gas leaves), caseOut (where its case leaves), at (where its moving parts are hung), and the places his hand
   goes to work it.

   TWO MODELS of each are made from the row. The coarse one (some 5,000 to 20,000 triangles, a twentieth of a second) is made
   here at once and is what everybody else's gun is; the close one, with every pin and letter on it, is wanted only within
   arm's reach and is made on another thread (gl-guns.ts asks; gun-worker.ts builds).

   Presentation only. Nothing here is read by the battle. */
(function (root     ) {
'use strict';
/* (the tests ask for this file alone; the page loads the others before it) */
if (typeof module !== 'undefined' && typeof require !== 'undefined' && !root.CinderGunMesh)
  for (const f of ['shapes', 'mesh', 'parts', 'sights', 'rifles', 'belts', 'scoped', 'rollers', 'heavy', 'plasma', 'pistols', 'kit']) require('./gun-' + f + '.js');
const MESH = root.CinderGunMesh, SIGHTS = root.CinderGunSights, KIT = root.CinderGunKit, LAMPK = root.CinderLampShapes;

/* ---- the rear sight, close to the eye -------------------------------------------------------------------------------

   (Living 2 FPS) A few centimetres from the eye it cannot be in focus while the eye is on the front sight, so it is not
   drawn as metal with hard edges but as the eye sees it: its outline, blurred by the eye's own focus (gl-world.ts works the
   blur out from the pupil and the two distances, so a near aperture is a soft ring and a notch at arm's length nearly
   sharp), with the hole or the notch clear on the sight line. The metal leaf itself (tagged `leaf`) is drawn to everybody
   else. In the plane across the sight line (y right, z up, metres): solid `rects` [y, z, half width, half height] and `discs`
   [y, z, r], less a `hole` [y, z, r] (`big` the larger aperture, used for a zero up to `bigTo` m) or a U `notch` [half width,
   depth] down from the line. From the drawings, EST unless marked. */
const REAR      = {
  /* The A2 sight in the carry handle or the flat-top's back-up sight: the leaf with its two apertures, 0.200 in for
     0-200 m and 0.070 in for the rest (as quoted, TM 9-1005-319-10), between the handle's two wings. */
  a2: { rects: [[0, -.0012, .0062, .0062], [0, -.0205, .0105, .0125], [-.0108, -.0065, .0022, .0105], [.0108, -.0065, .0022, .0105]], hole: [0, 0, .00089], big: .00254, bigTo: 200 },
  /* The M249's: an aperture in its elevation slide on the back of the top cover, low guards either side. */
  m249: { rects: [[0, -.0015, .0055, .0062], [0, -.0175, .0115, .0095], [-.0098, -.0085, .0018, .0055], [.0098, -.0085, .0018, .0055]], hole: [0, 0, .0013] },
  /* The M240's: a tall folding leaf forward of the cover, raised, with the aperture in its slide. */
  m240: { rects: [[0, -.022, .0062, .024], [0, -.0004, .0085, .0048], [0, -.05, .012, .006]], hole: [0, 0, .0016] },
  /* The ghost ring of a combat shotgun (M1014, 590A1): a thin ring with a big hole, tall ears either side. */
  ghost: { discs: [[0, 0, .0062]], rects: [[-.0122, -.004, .0022, .0115], [.0122, -.004, .0022, .0115], [0, -.0135, .0145, .0045]], hole: [0, 0, .0031] },
  /* The HK drum (MP5, G3): seen from behind, the drum turned edge-on, the hole drilled through it near its top. */
  mp5: { rects: [[0, -.0068, .0075, .0113], [0, -.0205, .011, .0035]], hole: [0, 0, .0012] },
  g3: { rects: [[0, -.0072, .008, .0118], [0, -.0215, .0115, .004]], hole: [0, 0, .0013] },
  /* The 84 mm's folding rear sight: a small ring on a stem. */
  at4: { discs: [[0, 0, .0055]], rects: [[0, -.0115, .0018, .0065]], hole: [0, 0, .0011] },
  /* The RPG-7's iron rear sight: a blade with a U notch, on its stem. */
  rpg7: { rects: [[0, -.0065, .012, .0065], [0, -.022, .004, .01]], notch: [.0016, .0042] },
};

/* ---- the telescopes, as tubes ----------------------------------------------------------------------------------------

   m: where its two ends are, the tube, the front and the rear bell, how long each bell is (EST: each make's proportions).
   `rings` where a gun's own mount holds it, along the gun; none for the Warsaw rail's, which carry a foot of their own. */
const LEU = { x0: 0, x1: .3, tubeR: .015, objR: .025, ocuR: .021, ocuL: .075, objL: .09 };
const TEL      = {
  mk4lrt: LEU, mk4m3: { x0: 0, x1: .36, tubeR: .015, objR: .03, ocuR: .021, ocuL: .085, objL: .11 }, pmii525: { x0: 0, x1: .4, tubeR: .017, objR: .031, ocuR: .022, ocuL: .085, objL: .12 },
  pso1: { x0: 0, x1: .3, tubeR: .0135, objR: .018, ocuR: .019, ocuL: .06, objL: .08, eyecup: .022, shade: .03, rings: [], knobs: 'pso' },
  p1p78: { x0: 0, x1: .17, tubeR: .014, objR: .016, ocuR: .018, ocuL: .05, objL: .045, eyecup: .015, rings: [], knobs: 'low' },
  hunter: { x0: 0, x1: .31, tubeR: .0127, objR: .024, ocuR: .019, ocuL: .07, objL: .09 },
  zf424: { x0: 0, x1: .24, tubeR: .013, objR: .017, ocuR: .019, ocuL: .06, objL: .06, eyecup: .02, rings: [.08, .17], knobs: 'low' },
  g33: { x0: 0, x1: .11, tubeR: .016, objR: .016, ocuR: .019, ocuL: .04, objL: .03 },
};
/* a gun's own telescope on its own rings (the distances from its eyepiece) */
const tel = (id        , rings           ) => rings ? { ...TEL[id], rings } : { ...TEL[id] };
const OPT = () => root.CinderOptics || null;
/* A telescope placed by its eye relief: its eyepiece lens where the eye at a cheek weld (`eyeX`) is the optic's eye
   relief away; a zoom's for the middle of its range, as a shooter mounts it (pov-optics.ts mountRelief). */
function telAt(s     , t     )      {
  const d = OPT() && s.optic && OPT().get(s.optic.id); if (!d || !t) return t;
  const x0 = (s.eyeX || -.09) + OPT().mountRelief(d) / 1000 - .004, dx = x0 - (t.x0 || 0);
  return { ...t, x0, x1: (t.x1 || .3) + dx, rings: t.rings && t.rings.map((r        ) => r + dx) };
}

/* ---- the table -------------------------------------------------------------------------------------------------------- */
const DOT = { kind: 'reflex', x0: .05, len: .12, dot: .0009 }, UP6 = [100, 200, 300, 400, 500, 600], UP8 = [100, 200, 300, 400, 500, 600, 700, 800];
/* what the carbines have in common: the receiver, its rail (27.6 mm over the bore from 21 mm behind the rear sight), the hands */
const AR = { make: 'ar', fam: 'ar', cls: 'rifle', pull: .085, sightH: .068, eyeX: -.075, muzzle: .539, hgEnd: .327, fsb: .37, zero: 300, zeros: UP6, rear: 'a2', railZ: 27.6, optic: DOT, fist: [-4, 0, 45, -61], hold: [257, 25, -26] };
/* the same with a suppressor on it, its gas block hidden under a long rail */
const QUIET = { ...AR, guard: 'mlok', stock: 'car', magMat: 'poly', fsb: null, gasX: .37, hold: [257, 20, -19] };
/* a Kalashnikov: its sight is a leaf 30 cm in front of his eye, its gas block 190 mm behind the muzzle of a 415 mm barrel */
const AK = { make: 'ak', fam: 'ak', cls: 'rifle', sightH: .046, ironH: .046, eyeX: -.3, sightR: .373, hgEnd: .188, gasX: .277, gasZ: .023, zero: 300, zeros: UP6, fist: [-188, 0, -131, -56], hold: [72, 24, -32], tapeAt: { x: 116, a: 1.75, bands: [136, 173] } };
/* the .50 self-loader, as the maker sells it and as the Army bought it (the M107 is the M82A1 renamed, near enough: a longer rail) */
const M82 = { make: 'm82', fam: 'sniper', cls: 'rifle', sightH: .087, eyeX: -.09, muzzle: 1.137, hgEnd: .65, round: '12.7', bipod: true, zero: 300, zeros: [100, 300, 500, 700, 900, 1100, 1300, 1500], weight: 14,
  railZ: 52, railX: [80, 230], optic: { kind: 'scope', id: 'mk4m3', mag: 10, apparent: .38, relief: .095, reticle: 'mildot' }, tel: tel('mk4m3', [.101, .217]), look: { caps: true }, fist: [36, 0, 91, -76], hold: [392, 26, -34] };
const SPECS      = {
  m4a1: { ...AR, guard: 'ras', stock: 'sopmod', marks: ['M4A1 CARBINE', 'CAL. 5.56 MM', 'NO. 184 0277'], weight: 3.4 },
  ar15p: { ...AR, guard: 'round', stock: 'car', hold: [257, 32, -29], weight: 3.4 },
  /* (Pristan 7.10) The special forces' carbine as it is carried: the M4A1's 14.5-inch barrel with a can on the end of it, half
     a kilogram and about seventeen centimetres more (EST), zeroed as the carbine is, since the round is the carbine's at
     full speed. The quiet task's .300 Blackout: a 9-inch barrel inside the same rail, the same can, zeroed close for a
     heavy round falling steeply (marksmanship.ts: about 2.5 m at 200 m). */
  m4sd: { ...QUIET, muzzle: .64, can: .17, hgEnd: .455, weight: 3.9 },
  carbineSuppressed: { ...QUIET, muzzle: .64, can: .17, hgEnd: .455, zero: 100, zeros: [50, 100, 150, 200, 250, 300], weight: 3.9 },
  blk300: { ...QUIET, muzzle: .5, can: .165, hgEnd: .345, round: '.300', zero: 100, zeros: [50, 100, 150, 200], weight: 3.3 },
  /* The grenadier's: the carbine with an M203 under its barrel. What the battle fires from it is the 40 mm alone, so its
     openings are the tube's (gun-rifles.ts m203). */
  gl40: { ...AR, guard: 'ras', stock: 'car', m203: true, optic: null, marks: ['M4A1 CARBINE', 'CAL. 5.56 MM', 'NO. 220 4418'], hold: [257, 29, -85], weight: 4.8 },
  m110: { make: 'sr25', fam: 'ar', cls: 'rifle', pull: .098, sightH: .072, eyeX: -.09, muzzle: .718, hgEnd: .487, gasX: .47, round: '7.62', marks: ['M110', 'CAL. 7.62 MM', 'NO. 11 0412'], bipod: true, zero: 100, zeros: UP8, weight: 6.9,
    railZ: 30.9, optic: { kind: 'scope', id: 'mk4lrt', mag: [3.5, 10], apparent: .4, relief: .09, reticle: 'mildot' }, tel: tel('mk4lrt'), look: { scope: 'scopeTan', rings: 'khaki', oneBase: true, caps: true }, fist: [-3.5, 0, 51, -68], hold: [251, 36, -36] },

  ak74: { ...AK, muzzle: .467, brakeKind: '74', round: '5.45', magMat: 'plum', no: 'КА 184427', weight: 3.6 },
  ak103: { ...AK, muzzle: .467, brakeKind: '74', round: '7.62x39', magMat: 'smooth', no: 'Н 0310577', weight: 3.8 },
  /* (One gun 7.375) the AKM its own: wooden furniture, a steel magazine, and the short slant cut on a 415 mm barrel */
  akm: { ...AK, muzzle: .417, brakeKind: 'slant', round: '7.62x39', magMat: 'steel', no: 'ТИ 6402', hold: [72, 22, -27], weight: 3.6 },

  /* The belt-fed guns. The M249's rear sight is on its feed cover, and lifts with it; the PKM is fed from its right and throws its
     cases out to its left. Sight radius: the PKM's 663 mm, as quoted. */
  m249: { make: 'm249', pull: .142, trigF: 4.2, fam: 'mg', cls: 'mg', sightH: .056, ironH: .056, eyeX: -.1, muzzle: .725, sightR: .507, rear: 'm249', hgEnd: .465, gasX: .535, gasZ: -.024, zero: 300, zeros: [300, 400, 500, 600, 700, 800, 1000], weight: 7.5,
    railZ: 47.4, railX: [42, 214], fist: [34, 0, 92, -82], hold: [296, 34, -76] },
  m240b: { make: 'm240b', pull: .12, trigF: 5.2, fam: 'mg', cls: 'mg', sightH: .06, ironH: .06, eyeX: -.16, muzzle: .983, sightR: .868, rear: 'm240', hgEnd: .6, gasX: .69, gasZ: -.045, zero: 300, zeros: [300, 500, 700, 900, 1100], weight: 12.3,
    railZ: 57.6, railX: [60, 196], fist: [7, 0, 66, -103], hold: [340, 25, -84] },
  pkm: { make: 'pkm', pull: .088, fam: 'mg', cls: 'mg', sightH: .063, ironH: .063, eyeX: -.3, muzzle: .761, sightR: .663, feedRight: true, hgEnd: .235, gasX: .5, gasZ: -.031, zero: 300, zeros: [300, 500, 700, 900, 1100, 1500], weight: 8.4,
    fist: [-110, 0, -42, -73], hold: [180, 22, -46] },
  rpd: { make: 'rpd', trigF: 4.7, fam: 'mg', cls: 'mg', sightH: .054, ironH: .054, eyeX: -.3, muzzle: .633, sightR: .61, hgEnd: .225, gasX: .39, gasZ: -.0186, zero: 300, zeros: [100, 200, 300, 400, 500, 600, 800], weight: 7.4,
    fist: [-160, 0, -104, -46], hold: [155, 23, -43], tapeAt: { x: 122, a: 1.1, press: -1, bands: [144, 187] } },

  dmr762: { make: 'ebr', fam: 'sniper', cls: 'rifle', sightH: .068, eyeX: -.09, muzzle: .729, hgEnd: .47, gasX: .532, gasZ: -.028, round: '7.62', bipod: true, zero: 100, zeros: UP8, weight: 6.4,
    railZ: 36, railX: [60, 224], optic: { kind: 'scope', id: 'mk4lrt', mag: [3.5, 10], apparent: .4, relief: .09, reticle: 'mildot' }, tel: tel('mk4lrt', [.098, .2]), look: { caps: true }, fist: [-11, 0, 47, -67], hold: [253, 27, -53] },
  sniper338: { make: 'awm', fam: 'sniper', cls: 'rifle', sightH: .057, eyeX: -.09, muzzle: .905, hgEnd: .47, round: '.338', bolt: true, bipod: true, zero: 100, zeros: [...UP8, 900, 1000], weight: 7.4,
    railZ: 19.5, railX: [63, 290], optic: { kind: 'scope', id: 'pmii525', mag: [5, 25], apparent: .37, relief: .09, reticle: 'mildot' }, tel: tel('pmii525', [.135, .235]), look: { oneBase: true, nuts: false }, fist: [9, 0, 62, -68], hold: [291, 24, -49] },
  amr127: { ...M82 },
  m107: { ...M82, name: 'M107', no: 'SER. NO. 08841' },
  /* its bore lies 16 mm to the right of the scope's line: the scope hangs over its left side, clear of the irons */
  svd: { make: 'svd', fam: 'svd', cls: 'rifle', sightH: .0745, boreY: .016, eyeX: -.068, muzzle: .955, hgEnd: .555, gasX: .69, gasZ: .0174, round: '7.62x54', mount: 'ak', zero: 100, zeros: [...UP8, 900, 1000], weight: 4.5,
    railZ: 40, optic: { kind: 'scope', id: 'pso1', mag: 4, apparent: .42, relief: .068, reticle: 'pso1' }, tel: tel('pso1'), fist: [-13, 16, 55, -60], hold: [332, 25, -25, 16], tapeAt: { x: 394, a: 1.9, o: [16, 0], bands: [416, 484] } },
  /* a deer rifle, for a townsman: a turned bolt in walnut, a sporting shop's 3-9x40 on its bases (On the rail 7.37.19) */
  hunting308: { make: 'hunter', fam: 'sniper', cls: 'rifle', sightH: .049, eyeX: -.09, muzzle: .757, hgEnd: .51, round: '7.62', bolt: true, zero: 100, zeros: [100, 200, 300, 400], weight: 3.6,
    railZ: 27, railX: [92, 240], optic: { kind: 'scope', id: 'hunter', mag: [3, 9], reticle: 'duplex' }, tel: tel('hunter', [.11, .208]), look: { knobs: 'low', rings: 'blued' }, fist: [-15, 0, 65, -70, -70], hold: [294, 22, -39], tapeAt: { x: 340, a: 1.7, bands: [362, 424] } },

  /* Sight radii as quoted: the G3's 573 mm, the MP5's 340. */
  g3: { make: 'g3', fam: 'g3', cls: 'rifle', pull: .13, sightH: .05, ironH: .05, eyeX: -.09, muzzle: .701, sightR: .573, rear: 'g3', hgEnd: .545, round: '7.62', zero: 300, zeros: [100, 200, 300, 400], weight: 4.4, fist: [17, 0, 83, -80], hold: [300, 23, -20], tapeAt: { x: 446, a: 1.75, bands: [468, 516] } },
  mp5: { make: 'mp5', fam: 'mp5', cls: 'smg', pull: .082, sightH: .0572, ironH: .0572, eyeX: -.07, muzzle: .404, sightR: .34, rear: 'mp5', hgEnd: .35, round: '9', zero: 100, zeros: [25, 50, 100, 200], weight: 2.9, fist: [6, 0, 68, -77], hold: [262, 20, -15], tapeAt: { x: 178, a: .58, more: 68, w: 13, bands: [189, 332] } },

  /* (Sparks) the plasma carbine (gun-plasma.ts): an AR's sight, grip and trigger on a gun of coils. `arc`: where its light is, for
     the drawing (gl-guns.ts): the row of coils it runs along and its cell's gauge, m from the sight line */
  torus1: { make: 'torus', fam: 'torus', cls: 'rifle', pull: .085, sightH: .068, eyeX: -.075, muzzle: .462, hgEnd: .404, zero: 100, zeros: [50, 100, 150, 200, 250, 300], weight: 4.2,
    railZ: 27.6, optic: DOT, fist: [-4, 0, 45, -61], hold: [336, 30, -37], arc: { from: .262, to: .406, foot: -.214, top: -.129 } },

  shotgun: { make: 'm1014', trigF: 4.7, fam: 'shotgun', cls: 'rifle', sightH: .027, eyeX: -.075, muzzle: .684, sightR: .641, rear: 'ghost', hgEnd: .42, round: '12', zero: 50, zeros: [25, 50, 75, 100], weight: 3.8, fist: [-48, 0, 2, -70], hold: [300, 22, -60], tapeAt: { x: 345, a: 1.75, bands: [364, 392] } },
  r870: { make: 'r870', fam: 'shotgun', cls: 'rifle', pump: true, sightH: .0144, eyeX: -.12, muzzle: .64, sightR: .618, hgEnd: .43, round: '12', zero: 50, zeros: [25, 50, 75, 100], weight: 3.8, fist: [-72, 0, 8, -55, -65], hold: [335, 20, -53], tapeAt: { x: 455, a: 2.1, bands: [474, 536] } },

  /* The tubes: both open at the back. The 84 mm's sight stands out to its left, by the gunner's head (`boreY`). `muzzle` is
     the mouth of the tube: a rocket's head stands out in front of it. */
  launcher: { make: 'gustaf', fam: 'launcher', cls: 'tube', sightH: .055, boreY: .08, eyeX: -.12, muzzle: .34, sightR: .255, rear: 'at4', zero: 200, zeros: [100, 200, 300, 400], weight: 6.7, fist: [5, 80, 68, -84, -112], hold: [211, 24, -52, 80], hold2: [211, 80, -60, 0, 20.5, 20.5] },
  rpg7: { make: 'rpg7', trigF: 5.7, fam: 'rpg', cls: 'tube', sightH: .068, eyeX: -.08, muzzle: .3, sightR: .271, rear: 'rpg7', zero: 200, zeros: [100, 200, 300, 400, 500], weight: 7, fist: [136, 0, 186, -52, -88], hold: [6, 18, -40], hold2: [1, 0, -47, -.22, 14, 21] },
};

/* ---- the pistols ------------------------------------------------------------------------------------------------------

   Every pistol of the catalogue (pistols.ts), which has their weights, loads and triggers. Here: who builds it, its family
   as the drawing asks for it, its sight line over the bore, its muzzle, where its front sight stands (off the photographs the
   model was measured from: within a few millimetres of the catalogue's sight radius but for four of the old ones), its
   cartridge, and its grip, mm: the middle of it under the web of his hand (x, z), how far it is raked (rad), how far down
   it the butt is, and the web of his hand (x, z). */
const PISTOL      = {
  g17: ['glock', 'glock', .0146, .1754, .165, '9', [36, -44, .39, 93, 6, -39]], g19: ['glock', 'glock', .0146, .1634, .153, '9', [33, -44, .42, 82, 6, -39]], g22: ['glock', 'glock', .0146, .1754, .165, '.40', [36, -44, .39, 93, 6, -39]],
  m17: ['sig', 'sig', .017, .1804, .168, '9', [30, -51, .33, 85, -4, -46]], m18: ['sig', 'sig', .017, .1624, .15, '9', [30, -51, .33, 85, -4, -46]], p320: ['sig', 'sig', .017, .1804, .168, '9', [30, -51, .33, 85, -4, -46]],
  mp9: ['mp', 'mp', .0152, .1806, .163, '9', [37, -48, .31, 82, 8, -43]], beretta92: ['beretta', 'beretta', .0136, .1766, .158, '9', [8, -50, .31, 88, -22, -45]],
  m1911a1: ['colt', 'm1911', .015, .1778, .167, '.45', [13, -57, .35, 86, -19, -52]], colt1911: ['colt', 'm1911', .015, .1778, .167, '.45', [13, -57, .35, 86, -19, -52]],
  hipower: ['hipower', 'hipower', .0158, .1719, .161, '9', [19, -46, .31, 87, -11, -41]], tt33: ['tokarev', 'tt33', .0154, .1694, .158, '7.62x25', [19, -43, .27, 80, -14, -38]],
  makarov: ['makarov', 'makarov', .0134, .138, .13, '9x18', [21, -47, .27, 75, -7, -42]], p38: ['walther', 'p38', .0134, .192, .18, '9', [23, -55, .24, 79, -2, -50]], p08: ['luger', 'luger', .0154, .2118, .2035, '9', [54, -49, .55, 102, 14, -44]],
  p365: ['p365', 'compact', .0138, .1346, .12, '9', [30, -43, .38, 63, 4, -38]], g2c: ['taurus', 'compact', .0142, .148, .135, '9', [32, -48, .3, 72, 5, -43]], lcp: ['lcp', 'pocket', .0106, .1044, .096, '9x18', [22, -40, .51, 52, -13, -35]],
  mk4: ['ruger', 'rimfire', .0234, .1776, .164, '.22', [35, -54, .32, 88, 1, -49]],
  sw10: ['smith', 'revolver', .0136, .1418, .128, '.38', [-43, -41, .46, 74, -50, -36]], sw686: ['smith', 'revolver', .0212, .1614, .157, '.357', [-41, -61, .22, 90, -47, -56]],
  webley6: ['webley', 'topbreak', .0184, .2004, .1875, '.455', [-47, -61, .2, 81, -52, -56]], enfield2: ['webley', 'topbreak', .0166, .166, .152, '.38', [-42, -54, .21, 74, -47, -49]],
};
/* what the makers' numbers leave unsaid when the catalogue is not there (a drawing test without the battle): [holds, let go by] */
const LOADS      = { revolver: [6, 'swing'], topbreak: [6, 'break'], luger: [8, 'toggle'], makarov: [8, 'heel'], p38: [8, 'heel'] };
/* The two pistols from before the catalogue, still issued with it off (and the escort's VIP's): the M9 is a Beretta 92FS and the
   duty pistol a Glock 17, so each is drawn as that gun of the catalogue. */
const PALIAS      = { m9: 'beretta92', glock17: 'g17' };
/* `hammer`: 'sa' cocked between shots, 'dasa' cocked by a shot and let down after a lull, 'da' a revolver's, down; none, a striker.
   `blade`: how far the sights stand over the top of the slide, m, where his other hand takes hold of it. `trig`: how far forward of
   where its photograph has it the trigger rests, mm at the fingertip (gun-mesh.ts rest). */
const FAMILY      = {
  glock: { blade: .0055, trig: 4.7 }, sig: { blade: .0058, trig: .7 }, mp: { blade: .0058 }, beretta: { blade: .0055, hammer: 'dasa' }, p38: { blade: .005, hammer: 'dasa' }, m1911: { blade: .004, hammer: 'sa', trig: .7 }, hipower: { blade: .0045, hammer: 'sa', trig: 2.7 }, tt33: { blade: .0042, hammer: 'sa', trig: 2.7 },
  makarov: { blade: .0042, hammer: 'dasa', trig: 3.2 }, compact: { blade: .0055, trig: 3.7 }, pocket: { blade: .0018, trig: 7.2 }, luger: { blade: .0045, trig: 4.2 }, rimfire: { blade: .007, trig: 1.7 }, revolver: { blade: .0006, hammer: 'da' }, topbreak: { blade: .0035, hammer: 'da', trig: 6.8 },
};
/* The Enfield's hammer has no spur: it is never cocked by hand. The first LCP has no slide stop: its slide closes on an empty chamber. */
const SPURLESS = new Set(['enfield2']), NOHOLD = new Set(['lcp']);
/* Tritium in the dots (SIGLITE on the M17, M18 and P320, X-Ray3 on the P365): they glow at night. */
const TRITIUM = new Set(['m17', 'm18', 'p320', 'p365']);
function pistolSpec(id        )      {
  const cat = PALIAS[id] || id, T = PISTOL[cat]; if (!T) return null;
  const [make, pf, sightH, muzzle, front, round, H] = T, S = root.CinderSim && root.CinderSim.Simulation, G = S && S.pistolCatalogue && S.pistolCatalogue[cat] || null, w = S && S.weaponProfiles && S.weaponProfiles[cat] || {}, LD = S && S.pistolLoads && G && S.pistolLoads[G.load] || {};
  const rev = pf === 'revolver' || pf === 'topbreak', L = LOADS[pf] || [15, 'button'], F = FAMILY[pf], ga = H[2];
  return {
    make, fam: 'pistolX', id, cat, pf, f: { blade: F.blade }, trigF: F.trig || 0, G, rev, cls: 'pistol', sightH, eyeX: -.47, muzzle, front, radius: G ? G.sight / 1000 : front, round, zero: 25, zeros: [15, 25, 50], weight: G ? G.kg : 1,
    gx: H[0] / 1000, gz: H[1] / 1000, ga, gl: H[3] / 1000, web: [H[4] / 1000, 0, H[5] / 1000],
    /* (for the code that asks where the hands are on a long gun) */
    grip: [H[4] / 1000 + .02, 0, H[5] / 1000 - .05], fore: [H[4] / 1000 + .02, -.012, H[5] / 1000 - .055],
    cap: G ? G.cap : L[0], release: G ? G.release : L[1], hammer: SPURLESS.has(cat) ? 'spurless' : F.hammer || null, sights: G ? G.sights : 'dot', tritium: TRITIUM.has(cat),
    caseLen: LD.cs || w.caseLen || .019, calR: (LD.bore || 9) / 2000, holdOpen: !rev && !NOHOLD.has(cat),
    /* made anew by the builder, from the metal: how far the slide goes, which way the magazine comes out, the cylinder */
    travel: .04, magDir: [-Math.sin(ga), 0, -Math.cos(ga)], cyl: null, s0: 0,
  };
}

/* ---- which row a gun is drawn from ------------------------------------------------------------------------------------- */
const ROLE      = { RIFLE: 'm4a1', MG: 'm249', AT: 'launcher', MARKSMAN: 'm110', SNIPER: 'sniper338', SCOUT: 'm4a1', MEDIC: 'm4a1', ENGINEER: 'm4a1',
  GRENADIER: 'gl40', BREACHER: 'shotgun', SUPPLY: 'm4a1', PISTOL: 'm9', SMG: 'mp5', SHOTGUN: 'r870' };
/* A pistol gets its row the first time it is asked for: half its figures are the simulation's. */
function keyOf(id     , role      )         {
  const want = id && (PISTOL[id] || PALIAS[id]) ? id : role === 'PISTOL' && (!id || !SPECS[id]) ? 'm9' : null;
  if (want && !SPECS[want]) { const p = pistolSpec(want); if (p) SPECS[want] = p; }
  return SPECS[id] ? id : ROLE[role] && SPECS[ROLE[role]] ? ROLE[role] : 'm4a1';
}
function spec(id     , role      )      { return SPECS[keyOf(id, role)]; }

/* WHERE HIS HANDS GO, from the gun's own grip, trigger and guard. The drawing (gl-world.ts drawHands) lays a fist with its
   middle 5 mm ahead of `grip` and 35 mm over it, and a palm with its top 27 mm over `fore`: so the fist closes round the middle
   of the grip a finger's breadth under the trigger, and the palm lies against the underside of the guard. */
function hands(s     )      {
  const h = s.sightH, F = s.fist, H = s.hold;
  if (F) { s.grip = [F[0] / 1000 - .005, F[1] / 1000, (F[4] != null ? F[4] : F[3] - 17) / 1000 - h - .035]; s.trigAt = [F[2] / 1000 + .008 + (s.trigF || 0) / 1000, F[1] / 1000, F[3] / 1000 - h]; }
  if (H) { s.fore = [H[0] / 1000, (H[3] || 0) / 1000, H[2] / 1000 - .027 - h]; s.foreW = H[1] / 1000; }
  /* a tube's other grip, that his left hand closes round: its middle at the web of his thumb, which way down it runs (as ga), half its
     width and half its depth */
  const T = s.hold2; if (T) s.grip2 = { o: [T[0] / 1000, T[1] / 1000, T[2] / 1000 - h], a: T[3], w: T[4] / 1000, d: T[5] / 1000 };
  return s;
}
for (const k in SPECS) { const s = SPECS[k]; hands(s); if (s.tel) s.optic = { ...s.optic, tel: s.tel }; }

/* ---- One gun 7.375: the gun as the pose holds it --------------------------------------------------------------------------

   The same model is in a man's hands seen from outside (gl-world.ts nearGun), where his hands, his shoulder and the muzzle
   are the pose's (ragdoll.ts GUNS, gripOf, gripHand). So each says where it sits on the pose's line from butt to muzzle,
   `held`: `ot`, the model's origin along that line, found by laying the model's grip on the pose's firing hand; `butt`, the
   pose's butt plate in the model's own frame (the builder makes the stock end there, as a man sets his own to his shoulder);
   `muz`, how far the model's muzzle is past the pose's (negative: short of it); `be`, how far the model's own butt lies from
   the pose's (negative: behind it, in his shoulder); `ok`, whether the two agree closely enough for the model to be the gun in
   his hands (FIT: a butt within 3.5 cm behind and 5 cm ahead of his shoulder, a muzzle no more than 4.5 cm past the battle's;
   a pistol has no butt to fit). `can`: a suppressor is on the end of the same carbine and the battle's muzzle is the carbine's
   own, so a model with one may stand that much further past it. */
const FIT      = { butt: [-.035, .05], muz: .045, can: .04 };
function poseFit(k        , s     )      {
  const RD = root.CinderRagdoll; if (!RD || !RD.gripOf || !RD.gripHand || !RD.gunOf || !s.grip) return null;
  const role = s.cls === 'pistol' ? 'PISTOL' : s.cls === 'mg' ? 'MG' : s.cls === 'smg' ? 'SMG' : s.cls === 'tube' ? 'AT' : 'RIFLE', id = String(k).split('@')[0], g = RD.gunOf(role, id), G = RD.gripOf(role, id); if (!g || !G) return null;
  const ot = RD.gripHand(G, g, [0, 0, 0], [1, 0, 0])[0] - s.grip[0];
  return { ot, butt: -ot, muz: ot + s.muzzle - g.len, be: 0, ok: false, len: g.len };
}

/* What hangs on a gun has rows of its own (gun-kit.ts ROWS), and a torch taped to a gun one for each such gun, since the tape goes
   round both: 'kit:torch@ak74'. They are ordered, made and drawn as the guns are. */
const isKit = (key        ) => key.startsWith('kit:');
function kitRow(key        )      {
  if (KIT.ROWS[key]) return KIT.ROWS[key];
  /* (By their own light 7.422) a lamp (lamp-shapes.ts), its mirror the one its beam is worked out from (beams.ts) */
  if (LAMPK && LAMPK.ROWS[key]) { const r = LAMPK.ROWS[key], B = root.CinderBeams, L = B && B.LAMPS[r.lamp]; return L ? { ...r, R: L.R, f: L.f, in: L.in } : r; }
  const s = SPECS[key.slice(key.indexOf('@') + 1)]; return s && s.tape ? { make: 'taped', sightH: s.sightH, tape: s.tape } : null;
}

/* ---- making it ------------------------------------------------------------------------------------------------------------ */
/* What a builder is given: the row as it stands, its telescope where his eye wants it, its front sight where the metal has it.
   Plain numbers and words, so that it can be sent to another thread as it is. */
function order(key        )      {
  if (isKit(key)) return kitRow(key);
  if (!SPECS[key] && (PISTOL[key] || PALIAS[key])) keyOf(key, 'PISTOL');
  const s = SPECS[key]; if (!s) return null;
  if (s.held === undefined) s.held = poseFit(key, s);
  const o      = {}; for (const k in s) if (k !== 'G' && k !== 'at' && k !== 'outlets') o[k] = s[k];
  if (s.front) o.radius = s.front;
  if (s.tel) o.tel = telAt(s, s.tel);
  if (s.optic) { o.optic = { ...s.optic }; delete o.optic.def; delete o.optic.tel; const d = OPT() && OPT().get(s.optic.id); if (d && d.chev) o.optic.lit = d.chev[0] > .9 && d.chev[1] > .5 ? 'orange' : 'red'; }
  return o;
}
const MADE                   = new Map();
/* the model of a gun: `far` 0 the close one, 1 the coarse one. Kept until it is let go (its corners are on the graphics card then). */
function mesh(key        , far = 1)      {
  const k = key + ':' + far; let m = MADE.get(k); if (m) return m;
  const o = order(key); if (!o) return null;
  m = MESH.make(o.make, o, far); if (!m) return null;
  m.order = o; MADE.set(k, m); return m;
}
const letGo = (key        , far = 1) => { MADE.delete(key + ':' + far); };
/* a model made on the other thread (gun-worker.ts), put with those made here; and whether there is one, or its parts are known */
const give = (key        , far        , m     ) => { MADE.set(key + ':' + far, m); return m; };
const made = (key        , far = 1) => MADE.has(key + ':' + far) || !!far && CACHE.has(key);
/* A model's pieces, for what moves them (actions.ts place): one for each that moves by itself, its number in the model (i), its
   tag, its own number where there are several (a belt's rounds, counted from the gun), and the box it fills. A round with a
   tracer's painted nose is a second piece in the same slot (tip), drawn for one round in four. */
function pieces(m     )        {
  if (m.pieces) return m.pieces;
  const P        = [];
  m.parts.forEach((q     , i        ) => {
    if (!q.n) return;
    P.push({ k: 'mesh', i, tag: q.tag === 'tip' ? 'belt' : q.tag || undefined, j: q.j, tip: q.tag === 'tip' || undefined, c: [(q.lo[0] + q.hi[0]) / 2, (q.lo[1] + q.hi[1]) / 2, (q.lo[2] + q.hi[2]) / 2], s: [q.hi[0] - q.lo[0], q.hi[1] - q.lo[1], q.hi[2] - q.lo[2]], ax: [1, 0, 0], az: [0, 0, 1], col: root.CinderGunParts.STEEL[q.mat].hex, from: q.from, n: q.n });
  });
  return m.pieces = P;
}

/* WHERE ITS GAS LEAVES (`outlets`), each with its share of what the round's powder gives. The builders say how the gas is
   divided among the openings of one kind (a brake's chambers, a bird cage's slots: gun-parts.ts, from the figures of
   gun-gas.ts DEV); how much goes by each kind is here. Nearly all of it leaves at the muzzle. Of the rest, of the round's
   [push, smoke]: the ejection port when the case is drawn, a gas block's or a gas tube's holes, a revolver's gap (EST: a gas
   gun bleeds off two or three parts in a hundred; the gap's a revolver's measured loss of speed). A guard's openings let out
   none of it, only the barrel's warmth and what burns off it. */
const SHARE      = { port: [.004, .02], gas: [.003, .024], gap: [.05, .14], vent: [0, 0] };
function outletsOf(m     , s     )        {
  const sum      = {}; for (const o of m.outlets) { const q = sum[o.kind] = sum[o.kind] || [0, 0]; q[0] += o.mom; q[1] += o.smoke; }
  const of      = { muzzle: [1, 1] }; for (const k in SHARE) if (sum[k]) { const n = k === 'port' && s.cls === 'pistol' ? 2 : 1; of[k] = [SHARE[k][0] * n, SHARE[k][1] * n]; of.muzzle[0] -= of[k][0]; of.muzzle[1] -= of[k][1]; }
  if (s.can && of.port) { of.muzzle[0] -= .008; of.muzzle[1] -= .04; }
  return m.outlets.map((o     ) => {
    const l = Math.hypot(o.dir[0], o.dir[1], o.dir[2]) || 1, q = sum[o.kind], w = of[o.kind] || [0, 0];
    return { kind: o.kind, at: [o.at[0] / 1000, o.at[1] / 1000, o.at[2] / 1000 - s.sightH], dir: [o.dir[0] / l, o.dir[1] / l, o.dir[2] / l], r: o.r / 1000, mom: q[0] ? w[0] * o.mom / q[0] : 0, smoke: q[1] ? w[1] * o.smoke / q[1] : 0, cone: o.cone || 1 };
  });
}
/* the end of a part that stands out furthest one way (the knob of a bolt, the end of a cocking handle): the middle of its corners
   within 5 mm of the last */
function tipOf(m     , q     , axis        , sign        )           {
  const F = new Float32Array(m.buf), end = sign > 0 ? q.hi[axis] : q.lo[axis], t = [0, 0, 0]; let n = 0;
  for (let i = q.from; i < q.from + q.n; i++) { const v = m.idx[i] * 5; if (Math.abs(F[v + axis] - end) < .005) { t[0] += F[v]; t[1] += F[v + 1]; t[2] += F[v + 2]; n++; } }
  return n ? t.map((v) => v / n) : [(q.lo[0] + q.hi[0]) / 2, (q.lo[1] + q.hi[1]) / 2, (q.lo[2] + q.hi[2]) / 2];
}

/* How thick a grip is where his fingers go round it: half its width, and from the middle of his fist to its front (m), read off
   the metal in the three centimetres his fingers cross. o: the middle of his fist; a: which way down the grip runs. */
function gripHalf(m     , o          , a        )           {
  const F = new Float32Array(m.buf), fx = Math.cos(a), fz = -Math.sin(a), dx = -Math.sin(a), dz = -Math.cos(a), T0 = -.008, T1 = .024; let w = 0, d = 0;
  for (const q of m.parts) if (q.n && !q.tag) for (let i = q.from; i < q.from + q.n; i += 3) for (let k = 0; k < 3; k++) {
    /* each edge of each triangle, what of it is within the stretch */
    const A = m.idx[i + k] * 5, B = m.idx[i + (k + 1) % 3] * 5, ax = F[A] - o[0], az = F[A + 2] - o[2], bx = F[B] - o[0], bz = F[B + 2] - o[2];
    const ta = ax * dx + az * dz, tb = bx * dx + bz * dz; if (Math.min(ta, tb) > T1 || Math.max(ta, tb) < T0) continue;
    const s0 = ta === tb ? 0 : Math.max(0, Math.min(1, ((tb > ta ? T0 : T1) - ta) / (tb - ta))), s1 = ta === tb ? 1 : Math.max(0, Math.min(1, ((tb > ta ? T1 : T0) - ta) / (tb - ta)));
    for (const s of [s0, s1]) {
      const f = (ax + (bx - ax) * s) * fx + (az + (bz - az) * s) * fz, y = Math.abs(F[A + 1] + (F[B + 1] - F[A + 1]) * s - o[1]);
      if (Math.abs(f) < .032 && y < .034) { if (y > w) w = y; if (f > d) d = f; }
    }
  }
  return [w || .015, d || .02];
}

/* A gun's parts, for what asks where they are and how they move (actions.ts place): one for each that moves by itself, its tag,
   its number where there are several (a belt's rounds, counted from the gun), and the box it fills. The triangles are in the
   model; what is drawn is the model, each part where its motion has it. The lenses are parts of their own, for the glass is
   drawn another way (gl-world.ts): a telescope's eyepiece, a red dot's window, the rear sight blurred. */
const CACHE                     = new Map();
function parts(id     , role      )        {
  if (typeof id === 'string' && isKit(id)) { let P = CACHE.get(id); if (!P) { const m = mesh(id, 1); P = m ? pieces(m) : []; if (m && KIT.ROWS[id]) KIT.ROWS[id].at = m.at; CACHE.set(id, P); } return P; }
  const k = keyOf(id, role), was = CACHE.get(k); if (was) return was;
  const s = SPECS[k], m = mesh(k, 1), P        = []; let lo = 1e9;
  if (!m) { CACHE.set(k, P); return P; }
  /* what the builder found out as it worked: the slide's travel, the belt's run, the hinge of a cover */
  for (const f in m.order) if (SPECS[k][f] === undefined || m.order[f] !== s[f] && f !== 'radius' && f !== 'tel' && f !== 'optic') s[f] = m.order[f];
  s.at = m.at;
  /* where a laser, a light, a grip clamp on (metres from the sight line), or how a torch is taped to it */
  s.seats = {}; for (const n in m.seats) { const q = m.seats[n]; s.seats[n] = { at: [q.at[0] / 1000, q.at[1] / 1000, q.at[2] / 1000 - s.sightH], roll: q.roll, on: q.on }; }
  if (m.tape) { const b = s.base || k; if (!SPECS[b].tape) SPECS[b].tape = m.tape; s.tapeKey = 'kit:torch@' + b; }
  P.push(...pieces(m)); for (const q of m.parts) if (q.n && q.lo[0] < lo) lo = q.lo[0];
  const box = (t        ) => m.parts.find((q     ) => q.tag === t && q.n), mid = (q     ) => [(q.lo[0] + q.hi[0]) / 2, (q.lo[1] + q.hi[1]) / 2, (q.lo[2] + q.hi[2]) / 2];
  /* (a red dot's window says how wide its dot is, and its ring if it has one, rad: the makers' minutes, attach.ts) */
  const d = s.optic && s.optic.kind === 'reflex' ? s.optic : { dot: .0009 }       , ring = d.def && d.def.ring || 0;
  for (const l of m.lenses) P.push({ k: 'lens', c: [l.at[0] / 1000, l.at[1] / 1000, l.at[2] / 1000 - s.sightH], r: l.r / 1000, kind: l.kind, ...(l.kind === 'reflex' ? { dot: d.dot || .0009, ring: ring * Math.PI / 21600 } : null), ...(l.extra || {}) });
  if (s.rear && !s.optic && !s.sightFitted) {
    const shape = REAR[s.rear]; let e = .004; for (const r of shape.rects || []) e = Math.max(e, Math.abs(r[0]) + r[2], Math.abs(r[1]) + r[3]); for (const d of shape.discs || []) e = Math.max(e, Math.abs(d[0]) + d[2], Math.abs(d[1]) + d[2]);
    P.push({ k: 'lens', c: [0, 0, 0], r: e * 1.12 + .003, kind: 'rear', shape, tag: s.rear === 'm249' ? 'cover' : undefined });
  }
  s.outlets = outletsOf(m, s);
  /* (One gun 7.375) Where its case leaves it and which way, for the drawing's brass: a builder's own (a Beretta's goes up, a
     P38's to the left), else out of its port the way the port looks */
  if (!s.caseOut && s.cls !== 'tube' && !s.rev) { const p = s.outlets.find((o     ) => o.kind === 'port'); if (p) s.caseOut = { at: p.at.slice(), dir: p.dir.slice() }; }
  /* WHERE HIS HAND GOES TO WORK IT: the foot of the magazine (or the belt's box), the end of the cocking handle, the knob of a
     bolt that is turned */
  const mag = box('mag') || box('box'), b = box('bolt'), c = box('charge') || (s.fam === 'pistolX' ? null : b), A = s.site = {}       ;
  if (mag) A.mag = [(mag.lo[0] + mag.hi[0]) / 2, (mag.lo[1] + mag.hi[1]) / 2, mag.lo[2]];
  if (c) { const back = s.fam === 'ar', left = -c.lo[1] > c.hi[1] + .004; A.charge = tipOf(m, c, back ? 0 : 1, back || left ? -1 : 1); }
  if (s.bolt && b) { const t = tipOf(m, b, 1, 1); s.boltKnob = [t[0], t[1] - .008, t[2] + s.sightH]; }
  if (s.pump) { const q = box('pump'); if (q) A.pump = mid(q); }
  if (s.tube) { const q = box('tube'); if (q) A.tube = [mid(q)[0] - .06, mid(q)[1], q.lo[2]]; }
  if (s.fam === 'pistolX') { const q = box('slide') || box('bolt') || box('tglK'); if (q) s.s0 = q.lo[0]; const t = box('trig'); if (t) s.trigAt = [t.hi[0] + .008, (t.lo[1] + t.hi[1]) / 2, (t.lo[2] + t.hi[2]) / 2]; }
  if (s.fam === 'pistolX') { const t = Math.min(s.gl * .85, .085) / 2; [s.gripW, s.gripD] = gripHalf(m, [s.gx - Math.sin(s.ga) * t, 0, s.gz - Math.cos(s.ga) * t], s.ga); }
  else if (s.grip) [s.gripW, s.gripD] = gripHalf(m, [s.grip[0] + .005, s.grip[1], s.grip[2] + .035], .34);
  /* its bolt stays back on an empty magazine, or not: the action says (actions.ts), for the smoke that comes out of an open breech */
  if (s.holdOpen === undefined && root.CinderActions) { const y = root.CinderActions.systemOf(k.replace(/@.*$/, '')); if (y) s.holdOpen = !!y.open; }
  const f = s.held; if (f) { f.be = lo - f.butt; f.ok = s.cls === 'pistol' ? f.muz <= FIT.muz : f.be >= FIT.butt[0] && f.be <= FIT.butt[1] && f.muz <= FIT.muz + (s.can ? FIT.can : 0); }
  CACHE.set(k, P); return P;
}

/* ---- the sight on it ------------------------------------------------------------------------------------------------------- */
/* The optic as the camera needs it: the optic's own figures (pov-optics.ts), where its eyepiece and objective are on the
   model, its powers. */
function optic(id     , role      )      {
  const s = spec(id, role), o = s.optic;
  if (!o) return { kind: 'iron', mag: 1 };
  if (o.kind === 'reflex') return { kind: 'reflex', mag: 1, dot: o.dot || .0009 };
  const d = OPT() && OPT().get(o.id); let ocularX, objX;
  if (o.body) { ocularX = o.x0 + .004; objX = o.x0 + o.len; } else { const t = telAt(s, o.tel || {}) || {}; ocularX = (t.x0 || 0) + .004; objX = t.x1 || .3; }
  const mag = d ? d.mag : Array.isArray(o.mag) ? o.mag : [o.mag, o.mag];
  return { kind: 'scope', id: o.id || null, def: d || null, min: mag[0], max: mag[1], steps: d && d.steps || null, reticle: d ? d.reticle : o.reticle || 'mildot', ocularX, objX, eyeX: s.eyeX || -.09, body: o.body || 'tube' };
}
/* (On the rail 7.37.19) A gun takes the sight its man's kit has on it, where the battle says it fits (attach.ts fits): a red
   dot, a ring, a prism or a telescope on a flat top, a reflex sight or a telescope on a Warsaw side rail, the claw-mount scope
   on a G3, a sight on a machine gun's rail, another telescope on a precision rifle. 'g33' is the flip-up magnifier swung in
   behind the red dot. `key@fit` is the gun with it, a row and a model of its own.
   How high the sight line then runs over the bore is the mount's: a rail's own height and what the sight stands over it
   (gun-sights.ts line: 1.6 inches for a dot or a prism, as low as its front bell lets it for a telescope, a riser's more where
   the rail begins too far ahead of his eye), 8 cm on an AK's side rail, 9.2 on a PKM's, whose cover is higher, 7.2 on a claw.
   The irons stay under it at the height they had (`ironH`). */
const FITTABLE      = { m4a1: 1, carbineSuppressed: 1, gl40: 1, ar15p: 1, m4sd: 1, blk300: 1 };
const MOUNT_H      = { ak: .08, claw: .072 };
const ATM = () => root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.attachModel || null;
function ownOptic(s     )      { return s.optic ? (s.optic.kind === 'reflex' ? 'compm4' : s.optic.id || null) : null; }
/* a row made from another: none of what was found out about the first one's model */
function from(s     , more     )      {
  const n = { ...s, ...more }; for (const k of ['held', 'at', 'seats', 'tape', 'tapeKey', 'outlets', 'caseOut', 'site', 'boltKnob', 'beltRun', 'beltOut', 'gripW', 'gripD']) delete n[k];
  return hands(n);
}
function fit(id     , fitId     )         {
  const k = String(id || '').split('@')[0], s = SPECS[k];
  if (fitId === 'iron' && s && s.optic) { const key = k + '@iron'; if (!SPECS[key]) SPECS[key] = from(s, { optic: null, tel: null, look: null, fit: 'iron', base: k }); return key; }
  if (!fitId || !s || !OPT() || !OPT().get(fitId) || fitId === ownOptic(s)) return k;
  const key = k + '@' + fitId; if (SPECS[key]) return key;
  const d = OPT().get(fitId), A = ATM(), flat = !!FITTABLE[k], top = A && A.mounts[k] && A.mounts[k].top || (flat ? 'rail' : null);
  if (fitId === 'g33') { if (!flat) return k; SPECS[key] = from(s, { optic: { kind: 'scope', id: 'g33', x0: 0, len: .11, tel: tel('g33'), behind: 'compm4' }, tel: tel('g33'), fit: 'g33', base: k }); return key; }
  if (!(A ? A.fits(k, fitId) : flat)) return k;
  const ar = s.fam === 'ar', t = d.kind === 'reflex' || d.kind === 'holo' || d.body ? null : tel(fitId);
  const o      = d.kind === 'reflex' || d.kind === 'holo' ? { kind: 'reflex', id: fitId, holo: d.kind === 'holo', def: d, dot: (d.dot || 2) * Math.PI / 10800, x0: ar ? .05 : (s.eyeX || -.1) + .2, len: ar ? .12 : .1 }
    : d.body ? { kind: 'scope', id: fitId, body: d.body, x0: (s.eyeX || -.075) + OPT().mountRelief(d) / 1000 - .004, len: d.len } : { kind: 'scope', id: fitId, x0: 0, len: .3, tel: t };
  const n = { ...s, optic: o, tel: t, look: null, fit: fitId, base: k, mount: top, sightFitted: !ar };
  /* (a side rail of a gun built round it, the SVD's, holds every sight at its own scope's height) */
  const h = top === 'rail' ? SIGHTS.line(n, telAt(n, t)) / 1000 : k === 'svd' ? s.sightH : k === 'pkm' ? .092 : MOUNT_H[top] || 0;
  SPECS[key] = from(n, { sightH: Math.max(s.sightH, h), ironH: s.ironH || s.sightH });
  return key;
}
const fittable = (id     ) => !!FITTABLE[String(id || '').split('@')[0]];

root.CinderViewmodels = { spec, parts, optic, key: keyOf, fit, fittable, SPECS, FIT, beltAt: root.CinderGunBelts.beltAt, mesh, order, letGo, give, made, pieces };
})(typeof globalThis !== 'undefined' ? globalThis : this);
