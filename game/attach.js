/* GENERATED from src/attach.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* attach.ts (On the rail 7.37.19): what is on a man's weapon, as the battle's own kit.

   A rifle is not one thing. The same carbine is a different weapon with iron sights, a red dot, a four-power prism or a
   telescope; with a light and an aiming laser on its fore-end or bare; with a bipod or without. Until now the battle
   knew none of it. A man's weapon was its profile (weapons.js), the sight on it was whatever the profile had been tuned
   with, and the telescopes the player looks through (pov-optics.js) were figures only the drawing read. A marksman saw
   to 800 m because he was a marksman, not because of the glass on his rifle.

   So the sight and the rest are the man's, here, in the battle:

     THE CATALOGUE  every sight with its real figures (power, field, eye relief, exit pupil, reticle, how it is lit, what
                    it weighs with its mount, whether a man in night goggles can use it) and the other things a rifle
                    carries: a weapon light, an aiming laser, a fore-grip, a bipod, a flip-up magnifier. The telescopes'
                    figures were pov-optics.js's; they are moved here, so the battle and the view read one catalogue.
     THE MOUNTS     what each weapon has to take them: a Picatinny rail on top and on the fore-end, the Warsaw side rail of
                    an AK, a PKM or an SVD, the claw-mount points of a G3 or an MP5, a hunting rifle's scope bases, studs
                    for a bipod. A thing goes on a weapon only if the weapon has its mount (fits): no ACOG on an AK-74M,
                    no PSO-1 on an M4, no light on a fore-end with no rail but a torch taped to it.
     THE FIT        what is on one man's weapon (fitOf): his sight, a magnifier, a light, a laser, a grip, a bipod. It is
                    drawn when he is given the weapon, and drawn again for a weapon he picks up. The suppressor stays
                    stealth.js's (u.suppressor), as it was.
     THE REFERENCE  each weapon's profile was tuned with a sight (the carbine's red dot, the M110's Mark 4, the SVD's
                    PSO-1, the AK's iron sights): its reference fit. What a fit weighs is counted against it, so a man
                    with exactly the reference is the man he was.

   Nothing here draws a die from the combat stream: a fit comes from a hash of the battle's seed and the man. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath || Math;
  const IN = 25.4, FT = .3048, YD = .9144, DEG = Math.PI / 180;
  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));
  /* The true field from a quoted width at a range (both in metres), or from degrees. */
  const width = (w        , at        ) => 2 * Math.atan(w / 2 / at);
  const deg = (d        ) => d * DEG;

  const AT      = S.attachModel = S.attachModel || { on: true };

  /* ---- the sights ---------------------------------------------------------------------------------------------------
     mm for objective, exit pupil and eye relief; radians for fields; `[a,b]` at the lowest and the highest power. `kind`:
     'reflex' (a lit dot at infinity, one power), 'holo' (a holographic ring and dot), 'prism' and 'scope' (magnified),
     'magnifier' (a flip-up telescope behind a reflex or holographic sight). `kg` is the sight with its mount. `mounts`
     are the weapon mounts it fits. `nvg`: a man wearing night goggles can aim through it (a red dot or a ring turned down
     to its night settings, seen through the goggles; never a magnified sight, whose eye relief and picture the goggles
     cannot sit behind). Sources: dealer and maker listings of each sight; EST where nothing is published. */
  const OPTICS      = {
    /* Trijicon ACOG TA31F: 4x32; 7.0° field (36.8 ft at 100 yd), eye relief 1.5 in, exit pupil 8 mm (Trijicon's figures
       as listed by dealers). The Bindon Aiming Concept: an illuminated chevron lit by a fibre-optic pipe on top by day
       and by tritium at night, looked at with both eyes open. BDC for 5.56 mm from a 20 in barrel (948 m/s EST, the
       M16A2's M855), the chevron's tip at a 100 m zero, the post's top at 300 m and stadia at 400-800 m (EST from the
       reticle drawing), each as wide as a man's shoulders (19 in) at its range. Amber chevron (EST: offered amber or
       red). 0.45 kg with its mount (EST). */
    ta31: { name: 'ACOG TA31F 4×32', short: 'ACOG', kind: 'prism', mag: [4, 4], obj: 32, exit: [8, 8], relief: [38, 38], field: [deg(7), deg(7)],
      plane: 'fixed', reticle: 'bdc', chev: [1, .62, .12], illum: 'fibre', bindon: true,
      bdc: { speed: 948, drag: .00135, sightH: .068, zero: 100, post: 300, marks: [400, 500, 600, 700, 800], shoulders: 19 * IN / 1000 },
      body: 'acog', len: .147, kg: .45, mounts: ['rail'], nvg: false },
    /* M150 Rifle Combat Optic (Trijicon TA31RCO-M150CP): the same 4x32 body, 7° field, eye relief 1.5 in (38 mm), exit pupil
       8 mm, parallax-free at 300 m; its bullet-drop reticle out to 800 m for M855 from the M4's 14.5 in barrel (the
       game's own M4 figures), the stadia 0.5 m (19 in) wide at their ranges; red chevron, fibre optic and tritium
       (Trijicon / dealer listings; Combat Optics Reviews on the M150). 0.45 kg with its mount (EST). */
    m150: { name: 'M150 RCO 4×32', short: 'RCO', kind: 'prism', mag: [4, 4], obj: 32, exit: [8, 8], relief: [38, 38], field: [deg(7), deg(7)],
      plane: 'fixed', reticle: 'bdc', chev: [1, .16, .08], illum: 'fibre', bindon: true,
      bdc: { profile: 'm4a1', sightH: .068, zero: 100, post: 300, marks: [400, 500, 600, 700, 800], shoulders: 19 * IN / 1000 },
      body: 'acog', len: .147, kg: .45, mounts: ['rail'], nvg: false },
    /* Elcan SpecterDR 1x/4x: a lever flips it between one and four power, the eye relief the same 70 mm in both; field 24°
       at 1x and 6° at 4x, exit pupil 7.8 mm at 4x, 32 mm entrance pupil (Elcan 2019 catalogue). At 1x the exit pupil is
       the eyepiece's (EST 14 mm). Reticle: a fine cross with a battery-lit centre dot and a 5.56 mm bullet-drop post to
       800 m (EST: the reticle's layout), true at 4x. 0.65 kg with its mount (EST). */
    specter: { name: 'Elcan SpecterDR 1×/4×', short: 'SpecterDR', kind: 'prism', mag: [1, 4], steps: [1, 4], obj: 32, exit: [14, 7.8], relief: [70, 70], field: [deg(24), deg(6)],
      plane: 'second', cal: 4, reticle: 'specter', chev: [1, .12, .06], illum: 'lamp', bindon: true,
      bdc: { profile: 'm4a1', sightH: .068, zero: 100, post: 300, marks: [400, 500, 600, 700, 800], shoulders: 19 * IN / 1000 },
      body: 'specter', len: .19, kg: .65, mounts: ['rail'], nvg: false },
    /* Leupold Mark 4 LR/T 3.5-10x40 M3 (the M110's and the Mk 14's): field 29.9 ft at 3.5x to 11 ft at 10x at 100 yd, eye
       relief 3.4-4.7 in (longer at the low power, EST), 30 mm tube (dealer listings). Mil-dot reticle in the second focal
       plane, true at 10x: dots a quarter of a mil across, a mil apart, heavy posts from five mils out (EST: the issued
       reticle's layout). Not lit. 0.75 kg with its rings (EST). */
    mk4lrt: { name: 'Leupold Mk 4 LR/T 3.5–10×40', short: 'Mk 4', kind: 'scope', mag: [3.5, 10], obj: 40, relief: [4.7 * IN, 3.4 * IN], field: [width(29.9 * FT, 100 * YD), width(11 * FT, 100 * YD)],
      plane: 'second', cal: 10, reticle: 'mildot', illum: null, bindon: false, kg: .75, mounts: ['rail'], nvg: false },
    /* A fixed ten-power, Leupold Mark 4 M3 10x40 class (the anti-materiel rifle's): field 11.1 ft at 100 yd, eye relief 3.6
       in (EST, the class's figures). Mil-dot. 0.7 kg with its rings (EST). */
    mk4m3: { name: 'Leupold Mk 4 M3 10×40', short: 'Mk 4 M3', kind: 'scope', mag: [10, 10], obj: 40, relief: [3.6 * IN, 3.6 * IN], field: [width(11.1 * FT, 100 * YD), width(11.1 * FT, 100 * YD)],
      plane: 'fixed', reticle: 'mildot', illum: null, bindon: false, kg: .7, mounts: ['rail'], nvg: false },
    /* Schmidt & Bender 5-25x56 PM II (the .338's; the L115A3 class): field 5.3 m to 1.5 m at 100 m, exit pupil 11.0 to 2.3 mm,
       eye relief 90 mm, 34 mm tube (dealer listings). A mil reticle in the first focal plane — a fine cross marked every
       mil, heavy posts from ten mils out, the centre lit (P4F-type, EST: the layout) — so it ranges true at every power.
       1.3 kg with its rings (EST). */
    pmii525: { name: 'S&B PM II 5–25×56', short: 'PM II', kind: 'scope', mag: [5, 25], obj: 56, exit: [11, 2.3], relief: [90, 90], field: [width(5.3, 100), width(1.5, 100)],
      plane: 'first', reticle: 'mil', chev: [1, .15, .08], illum: 'lamp', bindon: false, kg: 1.3, mounts: ['rail'], nvg: false },
    /* PSO-1 4x24 (the SVD's): 6° field, exit pupil 6 mm, eye relief 68 mm, its reticle in thousandths (6000 to the circle):
       the chevron for up to 1000 m on the drum, three below it for 1100-1300 m, the side scale, and the range-finding curve
       for a man 1.7 m tall from 200 to 1000 m, lit by its own small lamp for dusk and night (the PSO-1 manual's figures,
       as widely published). 0.6 kg with its side mount (PSO-1 0.58 kg, as published). On any Warsaw side rail. */
    pso1: { name: 'PSO-1 4×24', short: 'PSO-1', kind: 'scope', mag: [4, 4], obj: 24, exit: [6, 6], relief: [68, 68], field: [deg(6), deg(6)],
      plane: 'fixed', reticle: 'pso1', chev: [1, .2, .1], illum: 'lamp', bindon: false, kg: .6, mounts: ['ak'], nvg: false },
    /* 1P78 'Kashtan': a 2.8-power telescope for the AK on its side rail, field 13° (as published), eye relief and
       objective EST (60 mm; 14 mm, so a 5 mm exit pupil); a heavy chevron and a post below it (EST: the layout), lit
       for dusk. 0.5 kg with its mount (EST). */
    p1p78: { name: '1P78 Kashtan 2.8×', short: '1P78', kind: 'scope', mag: [2.8, 2.8], obj: 14, exit: [5, 5], relief: [60, 60], field: [deg(13), deg(13)],
      plane: 'fixed', reticle: 'kashtan', chev: [1, .2, .1], illum: 'lamp', bindon: false, kg: .5, mounts: ['ak'], nvg: false },
    /* A hunter's 3-9x40 (the Bushnell and Weaver class every sporting shop sells): field about 39 ft at 3x to 13 ft at 9x
       at 100 yd, eye relief 3.3 in, a one-inch tube, a duplex reticle (heavy posts to a fine centre cross) in the second
       focal plane, true at 9x (the class's figures, EST). Not lit. On rings over a rail or a scope's bases, or on an AK's
       side rail by a bought mount. 0.55 kg with them (EST). */
    hunter: { name: 'Hunting scope 3–9×40', short: '3–9×', kind: 'scope', mag: [3, 9], obj: 40, relief: [3.3 * IN, 3.3 * IN], field: [width(39 * FT, 100 * YD), width(13 * FT, 100 * YD)],
      plane: 'second', cal: 9, reticle: 'duplex', illum: null, bindon: false, kg: .55, mounts: ['rail', 'scope', 'ak'], nvg: false },
    /* The G3's claw-mounted 4x24 (Hensoldt class): field 6° and eye relief 70 mm (EST, the class's figures), a German
       three-post reticle. 0.65 kg with its claw mount (EST). */
    zf424: { name: 'ZF 4×24 (claw mount)', short: 'ZF 4×', kind: 'scope', mag: [4, 4], obj: 24, exit: [6, 6], relief: [70, 70], field: [deg(6), deg(6)],
      plane: 'fixed', reticle: 'post', illum: null, bindon: false, kg: .65, mounts: ['claw'], nvg: false },
    /* Aimpoint CompM4 (the M68 Close Combat Optic): a 2 MOA red dot at infinity, one power, parallax-free, no eye relief
       to keep; four of its settings are for night-vision goggles; a year and more on one AA cell (Aimpoint's figures).
       0.37 kg with its mount (the sight 0.34 as published, the mount EST). The carbine's own: its profile was tuned with
       it. */
    compm4: { name: 'Aimpoint CompM4', short: 'CompM4', kind: 'reflex', mag: [1, 1], dot: 2, illum: 'battery', kg: .37, mounts: ['rail'], nvg: true },
    /* EOTech EXPS3: a holographic 68 MOA ring round a 1 MOA dot, one power; settings for night-vision goggles (EOTech's
       figures). 0.32 kg on its own quick-detach mount (11.2 oz, as published). */
    exps3: { name: 'EOTech EXPS3', short: 'EXPS3', kind: 'holo', mag: [1, 1], dot: 1, ring: 68, illum: 'battery', kg: .32, mounts: ['rail'], nvg: true },
    /* Kobra (EKP-1S-03): a reflex sight for the AK's side rail with a choice of four marks (EST: its lowest brightness too
       bright for goggles). 0.35 kg with its mount (EST). */
    kobra: { name: 'Kobra EKP-1S-03', short: 'Kobra', kind: 'reflex', mag: [1, 1], dot: 4, illum: 'battery', kg: .35, mounts: ['ak'], nvg: false },
    /* 1P63 'Obzor': the older reflex sight for the AK's side rail, a lit chevron (EST: its figures). 0.45 kg (EST). */
    p1p63: { name: '1P63 Obzor', short: '1P63', kind: 'reflex', mag: [1, 1], dot: 4, illum: 'battery', kg: .45, mounts: ['ak'], nvg: false },
    /* EOTech G33 3x magnifier, on a flip-to-side mount behind a reflex or holographic sight: field 7.3°, eye relief 2.2 in
       (EOTech's figures). 0.38 kg with its mount (the magnifier 0.33 as published, the mount EST). Only behind a red dot
       or a ring, and only on a rail long enough for both (every flat-top carbine's is). */
    g33: { name: 'EOTech G33 3× magnifier', short: 'G33', kind: 'magnifier', mag: [3, 3], obj: 23, relief: [2.2 * IN, 2.2 * IN], field: [deg(7.3), deg(7.3)],
      plane: 'fixed', reticle: 'dot', chev: [1, .14, .07], kg: .38, mounts: ['rail'], nvg: false },
    /* (Through the glass 7.345) BINOCULARS: glass a man carries on its strap round his neck, on no weapon (mounts: none, so
       no issue, choice or view puts a pair on a rifle). The battle reads them as it reads a sight (THE GLASS below): their
       power to find and to hold, and the share of the searching arc their true field covers. The US M22 7x50: a true field
       of 7.5 degrees (Steiner's M750r and Newcon's AN 7x50M22, as dealers list them), exit pupil 7 mm, eye relief 23 mm, a
       mil scale for ranging, 1.0 kg (EST). The Soviet and Russian BPC 8x30: 8.5 degrees (149 m at 1,000 m), exit pupil
       3.75 mm, 0.62 kg (ZOMZ BPC5 8x30M, allbinos.com). A hunter's 10x42: 6.0 degrees, 0.75 kg (EST, typical of the
       makers' listings). The 1940s' 6x30 (the US M3, the German Dienstglas): 8.5 degrees, 0.55 kg (EST). */
    m22: { name: 'M22 7×50 binoculars', short: 'M22 7×50', kind: 'binocular', mag: [7, 7], obj: 50, exit: [7, 7], relief: [23, 23], field: [deg(7.5), deg(7.5)],
      reticle: 'mil', kg: 1.0, mounts: [], nvg: false },
    bpc8: { name: 'BPC 8×30 binoculars', short: 'BPC 8×30', kind: 'binocular', mag: [8, 8], obj: 30, exit: [3.75, 3.75], field: [deg(8.5), deg(8.5)],
      reticle: 'mil', kg: .62, mounts: [], nvg: false },
    hunt10: { name: 'Hunting binoculars 10×42', short: '10×42', kind: 'binocular', mag: [10, 10], obj: 42, exit: [4.2, 4.2], field: [deg(6), deg(6)],
      kg: .75, mounts: [], nvg: false },
    b6x30: { name: '6×30 binoculars', short: '6×30', kind: 'binocular', mag: [6, 6], obj: 30, exit: [5, 5], field: [deg(8.5), deg(8.5)],
      kg: .55, mounts: [], nvg: false }
  };
  /* ---- the rest -------------------------------------------------------------------------------------------------------
     kg with their mounts (EST unless said). `slot`: where on the weapon it goes. */
  const ITEMS      = {
    /* A weapon light on the fore-end rail (SureFire M600 class): a few hundred lumens, a pressure switch under the hand. */
    light: { name: 'Weapon light', slot: 'fore', kg: .16, mounts: ['rail'] },
    /* A torch taped to a fore-end with no rail: what a man does without one. */
    torch: { name: 'Torch taped to the fore-end', slot: 'fore', kg: .3, mounts: ['rail', 'tape'] },
    /* An infrared aiming laser and illuminator (AN/PEQ-15 class, 0.22 kg with its battery, as published): its beam seen
       only through night goggles, so a man in goggles can aim without his eye behind a sight. */
    laser: { name: 'IR aiming laser (PEQ-15 class)', slot: 'top', kg: .22, mounts: ['rail'] },
    /* A vertical fore-grip. */
    grip: { name: 'Fore-grip', slot: 'under', kg: .1, mounts: ['rail'] },
    /* A bipod on a sling stud or a rail (Harris class, 0.36 kg). Machine guns have their own (`bipod: 'built'`). */
    bipod: { name: 'Bipod', slot: 'under', kg: .36, mounts: ['rail', 'stud'] }
  };
  /* ---- the weapons' mounts --------------------------------------------------------------------------------------------
     top: where a sight goes ('rail' Picatinny, 'ak' the Warsaw side rail, 'claw' HK claw points, 'scope' scope bases).
     fore: the fore-end ('rail', or 'tape' for anything with a fore-end and nothing on it). bipod: 'rail', 'stud',
     'built' (its own). A weapon not listed takes nothing; a man's iron sights are always his. */
  const FLAT = { top: 'rail', fore: 'rail' };
  const MOUNTS      = {
    m4a1: FLAT, carbineSuppressed: FLAT, m4sd: FLAT, blk300: FLAT, gl40: FLAT, ar15p: FLAT,
    m110: { top: 'rail', fore: 'rail', bipod: 'rail' }, dmr762: { top: 'rail', fore: 'rail', bipod: 'rail' },
    sniper338: { top: 'rail', bipod: 'rail' }, amr127: { top: 'rail', bipod: 'rail' }, m107: { top: 'rail', bipod: 'built' },
    m249: { top: 'rail', fore: 'rail', bipod: 'built' }, m240b: { top: 'rail', bipod: 'built' }, m6saw: { top: 'rail', fore: 'rail', bipod: 'built' },
    ak74: { top: 'ak', fore: 'tape' }, ak103: { top: 'ak', fore: 'tape' }, akm: { top: 'ak', fore: 'tape' },
    pkm: { top: 'ak', bipod: 'built' }, rpd: { fore: 'tape', bipod: 'built' }, svd: { top: 'ak', fore: 'tape' },
    g3: { top: 'claw', fore: 'tape' }, mp5: { top: 'claw', fore: 'tape' }, torus1: FLAT,
    hunting308: { top: 'scope', fore: 'tape', bipod: 'stud' },
    shotgun: { fore: 'tape' }, r870: { fore: 'tape' }, m14: { fore: 'tape', bipod: 'stud' }, garand: { fore: 'tape' }, kar98: { fore: 'tape' }
  };
  /* ---- each weapon's reference fit: what its profile and its weight were tuned with --------------------------------- */
  const REF      = {
    m4a1: { optic: 'compm4' }, carbineSuppressed: { optic: 'compm4' }, m4sd: { optic: 'compm4' }, blk300: { optic: 'compm4' }, ar15p: { optic: 'compm4' }, torus1: { optic: 'compm4' },
    m110: { optic: 'mk4lrt', bipod: true }, dmr762: { optic: 'mk4lrt', bipod: true }, sniper338: { optic: 'pmii525', bipod: true },
    amr127: { optic: 'mk4m3', bipod: true }, svd: { optic: 'pso1' }, hunting308: { optic: 'hunter' }
  };
  Object.assign(AT, { optics: OPTICS, items: ITEMS, mounts: MOUNTS, ref: REF });

  /* ---- the optic's figures at a power (moved from pov-optics.js: the view reads them from here) ---------------------- */
  const lerpM = (o     , M        , pair          ) => { const [m0, m1] = o.mag; if (m1 === m0) return pair[0]; const t = clamp((M - m0) / (m1 - m0), 0, 1); return pair[0] + (pair[1] - pair[0]) * t; };
  /* The apparent field at the ends, from the true field there; between them, along the zoom (EST: linear in power).
     A one-power sight has no field of its own: the eye's, as wide as the eye is (EST two radians). */
  function apparent(o     , M        ) {
    if (!o.field) return 2;
    const a0 = 2 * DM.atan(o.mag[0] * DM.tan(o.field[0] / 2)), a1 = 2 * DM.atan(o.mag[1] * DM.tan(o.field[1] / 2));
    return lerpM(o, M, [a0, a1]);
  }
  /* The true field at a power: tan t = tan a / M. */
  function trueField(o     , M        ) { return o.field ? 2 * DM.atan(DM.tan(apparent(o, M) / 2) / Math.max(.5, M)) : 2; }
  /* The exit pupil, mm: quoted at the ends, or the objective over the power. */
  function exitPupil(o     , M        ) { return o.exit ? Math.min(o.obj / Math.max(1, M), lerpM(o, M, o.exit)) : (o.obj || 30) / Math.max(1, M); }
  function relief(o     , M        ) { return o.relief ? lerpM(o, M, o.relief) : 0; }
  /* Where the optic is mounted for, mm from the eye at the cheek weld: a zoom's eye relief changes with its power, and it
     is set at the highest, where the small exit pupil makes it matter (the usual advice for mounting one). */
  function mountRelief(o     ) { return o.relief ? o.relief[1] : 0; }
  AT.math = { apparent, trueField, exitPupil, relief, mountRelief };

  /* ---- what fits ---------------------------------------------------------------------------------------------------- */
  /* Can `id` go on weapon `gun`? The one rule every issue, every man's choice and every view goes through. A magnifier
     goes only behind a red dot or a ring (`behind`, the sight already on it). */
  function fits(gun        , id        , behind                )          {
    const m = MOUNTS[gun]; if (!m) return false;
    const o = OPTICS[id];
    if (o) {
      if (o.kind === 'magnifier') { const b = behind ? OPTICS[behind] : null; return !!b && (b.kind === 'reflex' || b.kind === 'holo') && o.mounts.includes(m.top) && m.top === 'rail'; }
      return !!m.top && o.mounts.includes(m.top);
    }
    const it = ITEMS[id]; if (!it) return false;
    if (id === 'bipod') return !!m.bipod && m.bipod !== 'built' && it.mounts.includes(m.bipod);
    if (it.slot === 'fore' || it.slot === 'under') return !!m.fore && it.mounts.includes(m.fore);
    if (it.slot === 'top') return m.fore === 'rail' && it.mounts.includes('rail');
    return false;
  }
  AT.fits = fits;
  /* Everything that can go on a weapon, by what it is. */
  AT.choices = function (gun        ) {
    const out      = { optic: []            , light: []            , laser: false, grip: false, bipod: false };
    for (const id in OPTICS) if (OPTICS[id].kind !== 'magnifier' && fits(gun, id)) out.optic.push(id);
    for (const id of ['light', 'torch']) if (fits(gun, id)) out.light.push(id);
    out.laser = fits(gun, 'laser'); out.grip = fits(gun, 'grip'); out.bipod = fits(gun, 'bipod');
    out.builtBipod = !!(MOUNTS[gun] && MOUNTS[gun].bipod === 'built');
    return out;
  };
  /* A fit made safe: anything that does not go on this weapon comes off (a fit is never more than the weapon allows). */
  function clean(gun        , f     ) {
    const o = f.optic && fits(gun, f.optic) ? f.optic : null;
    return { gun, optic: o, magnifier: f.magnifier && fits(gun, f.magnifier, o) ? f.magnifier : null,
      light: f.light && fits(gun, f.light) ? f.light : null, laser: !!f.laser && fits(gun, 'laser'),
      grip: !!f.grip && fits(gun, 'grip'), bipod: !!f.bipod && fits(gun, 'bipod'), own: !!f.own };
  }
  AT.clean = clean;
  /* The reference fit of a weapon, made safe. */
  const REFC      = {};
  AT.refFit = (gun        ) => REFC[gun] || (REFC[gun] = clean(gun, REF[gun] || {}));
  /* What a fit weighs, kg. */
  function fitKg(f     ) {
    if (!f) return 0;
    let kg = 0;
    if (f.optic && OPTICS[f.optic]) kg += OPTICS[f.optic].kg || 0;
    if (f.magnifier && OPTICS[f.magnifier]) kg += OPTICS[f.magnifier].kg || 0;
    if (f.light && ITEMS[f.light]) kg += ITEMS[f.light].kg;
    if (f.laser) kg += ITEMS.laser.kg;
    if (f.grip) kg += ITEMS.grip.kg;
    if (f.bipod) kg += ITEMS.bipod.kg;
    return kg;
  }
  AT.fitKg = fitKg;
  /* What a man's fit weighs over his weapon's reference: what his weapon's weight (hands.js S.gunKg) does not hold. */
  AT.extraKg = (f     ) => f ? fitKg(f) - fitKg(AT.refFit(f.gun)) : 0;

  /* ---- a man's fit ------------------------------------------------------------------------------------------------- */
  /* The fit on the weapon he has now: the one he was given with it, or, for a weapon new to him, one drawn for it. */
  P.fitOf = function (u     ) {
    if (!AT.on || !u || u.vehicle || u.zombie || u.weaponId == null) return null;
    let f = u.fit;
    if (!f || f.gun !== u.weaponId) f = u.fit = clean(u.weaponId, this.issueFit(u, u.weaponId) || {});
    return f;
  };
  /* ---- what a man is given, and what he carries instead ---------------------------------------------------------------

     THE ISSUE      his army's table for his role (factions.js kit.fit.roles, '*' for every role not named): a sight drawn
                    by its share, a magnifier behind a red dot or a ring by its share, a light, a laser, a grip, a bipod.
                    Only what fits his weapon is drawn; where his army's table has nothing that goes on it (a man of the
                    Compact with a taken AK), he has his weapon's reference. An army with no table issues the reference.
     HIS OWN        how far his army lets a man carry his own choice instead (`latitude`: the Establishment not at all,
                    the Compact a little, the Whistle, whose rifles are their own, most), less the more disciplined he
                    is: latitude x (1.4 - discipline), so of two men of the Fifth the steadier keeps his issue more often.
                    If he does, he picks from what he was issued and what his side can get hold of (`pool`, by how
                    easily), leaning to his own reach: a man who fights close-in to one power, a man who fights at range
                    to more (his role's reach, give or take his own); and he keeps a light, a laser or a grip, or adds
                    one, or leaves it off, by how much he likes things on a rifle.
     HIS OWN DICE   all from a hash of his person's name (6.3.3's nameKey, as his heart and talent are), so a man keeps
                    the same kit and the same habits from one battle to the next; a man with no person from the battle's
                    seed and his id. */
  const ROLE_REACH      = { BREACHER: .05, MEDIC: .35, ENGINEER: .35, SUPPLY: .4, GRENADIER: .4, RIFLE: .45, MG: .5, SCOUT: .55, MARKSMAN: .85, SNIPER: .95, ANTIMAT: .95 };
  /* How far a sight reaches, 0 (one power) to 1 (25 power), by the log of its highest power. */
  const reachOf = (id               ) => { const o = id ? OPTICS[id] : null; return o ? clamp(Math.log(o.mag[1]) / Math.log(25), 0, 1) : 0; };
  AT.reachOf = reachOf;
  function hash(s        ) { let n = 2166136261; for (const c of String(s)) { n ^= c.charCodeAt(0); n = Math.imul(n, 16777619); } return n >>> 0; }
  function rngOf(seed        ) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function draw(list       , r              ) {
    let t = 0; for (const [, w] of list) t += w;
    if (!(t > 0)) return null;
    let x = r() * t; for (const [id, w] of list) { x -= w; if (x <= 0) return id; }
    return list[list.length - 1][0];
  }
  /* A man's habits, the same whatever he carries: his reach (0 close-in to 1 far), how much he likes things on a rifle,
     and the roll that says whether he uses the room his army gives him. */
  function habitsOf(sim     , u     ) {
    const p = sim.ensurePerson ? sim.ensurePerson(u) : null;
    const who = p && (p.nameKey ?? p.name) ? String(p.nameKey ?? p.name) : '#' + (sim.operationSeed || sim.seed || 1) + ':' + u.id;
    const me = rngOf(hash(who + ':own'));
    const reach = clamp((ROLE_REACH[u.weapon] ?? .45) + (me() - .5) * .6, 0, 1), likes = me(), own = me();
    const discipline = p && p.traits && Number.isFinite(p.traits.discipline) ? p.traits.discipline : .5;
    return { who, reach, likes, own, discipline, me };
  }
  P.fitHabits = function (u     ) { const h = habitsOf(this, u); return { reach: h.reach, likes: h.likes, own: h.own, discipline: h.discipline }; };
  P.issueFit = function (u     , gun        ) {
    const F = this.kitFactionOf ? this.kitFactionOf(u) : null, T = F && F.kit && F.kit.fit;
    const ref = REF[gun] || {};
    if (!T || !MOUNTS[gun]) return ref;
    const R = (T.roles && (T.roles[u.weapon] || T.roles['*'])) || {};
    const H = habitsOf(this, u), r = rngOf(hash(H.who + ':fit:' + F.key + ':' + gun));
    /* the issue */
    const opts = (R.optic || []).filter(([id]     ) => id === 'iron' || fits(gun, id));
    let optic                = R.optic && opts.length ? draw(opts, r) : (ref.optic || null);
    if (optic === 'iron') optic = null;
    const f      = { optic, magnifier: null, light: null, laser: false, grip: false, bipod: false };
    const ok = (id               ) => !!id && (OPTICS[id].kind === 'reflex' || OPTICS[id].kind === 'holo') && fits(gun, 'g33', id);
    if (ok(optic) && r() < (R.magnifier || 0)) f.magnifier = 'g33';
    if (R.light) {
      const L = R.light.filter(([id]     ) => fits(gun, id)), rest = Math.max(0, 1 - R.light.reduce((s        , x     ) => s + x[1], 0));
      const l = draw(L.concat([['none', rest]]), r); f.light = l === 'none' ? null : l;
    }
    f.laser = r() < (R.laser || 0); f.grip = r() < (R.grip || 0);
    f.bipod = R.bipod != null ? r() < R.bipod : !!ref.bipod;
    /* his own */
    const room = (T.latitude || 0) * clamp(1.4 - H.discipline, .4, 1.2);
    if (H.own < room) {
      const pool = T.pool || {}, me = H.me;
      /* what he has is what he knows: his issue counts twice */
      const cand        = [['iron', f.optic ? 1 : 2]];
      if (f.optic) cand.push([f.optic, 2]);
      for (const id in pool) if (OPTICS[id] && OPTICS[id].kind !== 'magnifier' && id !== f.optic && fits(gun, id)) cand.push([id, pool[id]]);
      const pick = draw(cand.map(([id, a]     ) => [id, a * (1 - Math.abs(reachOf(id === 'iron' ? null : id) - H.reach)) ** 2]), me);
      f.optic = pick === 'iron' ? null : pick;
      /* a magnifier behind his red dot if he reaches and can get one; none behind anything else */
      f.magnifier = ok(f.optic) && (f.magnifier || me() < (pool.g33 || 0) * H.reach) ? 'g33' : null;
      /* the rest by his liking: kept, added or left off */
      const keep = (has         , avail        ) => has ? me() < .4 + .6 * H.likes : me() < avail * H.likes;
      if (f.light || pool.light || pool.torch) { const want = keep(!!f.light, Math.max(pool.light || 0, pool.torch || 0)); f.light = want ? (f.light || (fits(gun, 'light') && pool.light ? 'light' : fits(gun, 'torch') && pool.torch ? 'torch' : null)) : null; }
      f.laser = keep(f.laser, pool.laser || 0); f.grip = keep(f.grip, pool.grip || 0);
      f.own = true;
    }
    return f;
  };
  /* The sight he looks through (null: his iron sights), its power at the low and the high end, its true field at a
     power. */
  AT.opticOf = (f     ) => f && f.optic ? OPTICS[f.optic] || null : null;

  /* ---- the battle reads the kit -------------------------------------------------------------------------------------

     THE GLASS      a man still, with a magnified sight (or a magnifier behind his red dot), looks through it as well as
                    with his eye (weapons.js perceive). Through it a man at d metres is as big as one at d/M is to the
                    eye, so the battle's own rate of becoming sure of what he sees, 1/(0.45 + d/150) a second, is
                    1/(0.45 + d/M/150) through the glass, out to M times as far as his eye reaches. But the glass sees
                    only its own true field: searching, half his looking is through it (EST) and it covers its field of
                    the arc his eye searches (two foveas, about 40 degrees), so its rate is that share of it; holding on
                    his target, or on something he has half made out (sure to a quarter), it is the whole rate at the
                    sight's full power. A zoom searches at its lowest power, for the widest field, and holds at its
                    highest; a SpecterDR is flipped to four. He takes whichever of the eye and the glass is quicker.
                    Never while he is on the move, and never with night goggles in front of his eyes: their eyepiece
                    cannot sit behind a sight's eye relief. This replaces the marksman's 800 m (weapons.js), which stood
                    for the telescope on his rifle.
     THE AIM        the sight adds its own error to his hold: iron sights about 1.2 milliradians (the front post over the
                    mark, the target out of focus behind it), a red dot or a ring 0.6 (the dot's own size; target and
                    dot in one focal plane), a magnified sight the eye's 0.3 over its power and its reticle's 0.1 (EST,
                    the bands the manuals give). They add to a steady man's 8 milliradians (sim.js laySolution) as
                    errors do, in quadrature, against the sight his weapon's figures were tuned with. They are small
                    beside his hold, as they are in life.
     THE NIGHT      in goggles in the dark a man aims by his IR laser, or through a red dot or ring turned down to its
                    goggle settings, as well as by day (flares.js lets him); through iron sights over the goggles worse;
                    with only a magnified sight, whose eyepiece the goggles cannot get behind, as badly as a man without
                    goggles aiming into the dark (EST shares of flares.js aimInDark).
     THE BIPOD      a man lying down rests his weapon on its bipod if it has one, its own or fitted (senses.js,
                    ai-soldier.js): no longer every marksman's rifle and none of the riflemen's.
     THE WEIGHT     what his fit weighs over his weapon's reference goes on his arms (hands.js, pov-control.js). */
  const GLASS = AT.glass = { share: .5, held: .25 };
  const SIGHT = AT.sightErr = { iron: .0012, dot: .0006, eye: .0003, reticle: .0001, steady: .008 };
  const NIGHT = AT.night = { laser: 0, dotNvg: .1, iron: .5, dot: .6, glass: .9 };
  const magnifies = (o     ) => !!o && o.kind !== 'magnifier' && o.mag[1] > 1;
  /* The glass he finds and holds with this look: its search power, its holding power and its searching share; null
     where he has none to look through now. (Through the glass 7.345) Searching, a man who carries binoculars looks through
     them; laid on a man, through the sight on his weapon (his eye, with iron sights), as a man with both does. A gun on a
     mount is looked along by the man working it, through his glass where he can use it (vision.ts mountGlass). */
  P.glassOf = function (u     ) {
    if (!AT.on || !u || u.vehicle || u.zombie) return null;
    if (u.mountShooter) return this.mountGlass ? this.mountGlass(u) : null;
    const f = this.fitOf(u);
    /* the glass is the fit's, worked out once; whether he can look through it now is this look's */
    if (f && f.glass === undefined) f.glass = glassFor(f);
    const sight = f ? f.glass : null, B = u.aimTarget == null ? this.binosGlass(u) : null;
    if (!sight && !B) return null;
    if (u.path && u.path.length && (u._speed ?? 1) > .2) return null;
    if (this.isDark && this.isDark() && (this.gogglesOn ? this.gogglesOn(u) : u.nightSight)) return null;
    return B || sight;
  };
  /* ---- binoculars (Through the glass 7.345) ---------------------------------------------------------------------------

     WHO CARRIES THEM  his army's issue for his job (factions.js kit.glass: for each crew station, each pair's share of the
                       men at it who carry one), drawn once from a hash of his name, as his fit is; in the 1940s and the
                       cold war every commander carries his side's pair of the day and nobody else does (EST). So far only
                       a vehicle's crew are issued them, by the station each was seated at: the commander, whose work is to
                       look, and the ring gunner of an open vehicle, who has no sight but his eye. A man keeps his pair when
                       he gets out.
     THEIR GLASS       a sight's (THE GLASS above): their power to find and to hold, the share of the searching arc their
                       true field covers, held from a quarter sure. A man looks through them searching and puts them down
                       to aim (glassOf); from a seat, while the hull is halted and his hands are free (vision.ts seatGlass).
     The battle had no binoculars before: a ring gunner on a Mule made out a crouching man at 384 m in clear air with the
     .50 under his hands reaching 1,800 m, and fired a few rounds in five battles. */
  const BINOS_ERA      = AT.binosEra = { '1944': { 0: { Commander: [['b6x30', 1]] }, 1: { Commander: [['b6x30', 1]] } },
    cold: { 0: { Commander: [['m22', 1]] }, 1: { Commander: [['bpc8', 1]] } } };
  /* the switch: off, nobody looks through a pair (they are still issued), and the battle is 7.344's */
  const BINOS      = AT.binoculars = AT.binoculars || { on: true };
  /* the station a crewman was seated at (his record on his vehicle: crewmen.js) */
  function stationOf(sim     , u     )                {
    if (u.crewOf == null) return null;
    for (const v of sim.vehicles || []) if (v.id === u.crewOf) { for (const c of v.crew || []) if (c.unitId === u.id) return c.station || null; return null; }
    return null;
  }
  /* The pair a man is issued for a station (his own if none is given), or null. Each pair's share is its chance: the
     shares of a station add to the chance he carries any. */
  P.issueBinos = function (u     , station         ) {
    const st = station || stationOf(this, u);
    if (!st) return null;
    const D = this.landingDoctrine ? this.landingDoctrine() : null, era = D && D.era;
    const F = this.kitFactionOf ? this.kitFactionOf(u) : null;
    const T = era === '1944' || era === 'cold' ? BINOS_ERA[era][u.team ? 1 : 0] : F && F.kit && F.kit.glass;
    const list = T && T[st];
    if (!list || !list.length) return null;
    const H = habitsOf(this, u), r = rngOf(hash(H.who + ':binos:' + (F ? F.key : '') + ':' + st));
    let x = r();
    for (const [id, w] of list) { x -= w; if (x < 0) return OPTICS[id] ? id : null; }
    return null;
  };
  /* The pair he carries (drawn the first time it is asked for), or null. */
  P.binosOf = function (u     ) {
    if (!AT.on || BINOS.on === false || !u || u.vehicle || u.zombie || u.mountShooter) return null;
    if (u.binos === undefined) u.binos = this.issueBinos(u) || null;
    return u.binos ? OPTICS[u.binos] || null : null;
  };
  /* ...and their glass, the same for every pair of a kind (worked out once) */
  const BGL      = {};
  P.binosGlass = function (u     ) {
    const o = this.binosOf(u);
    if (!o) return null;
    let g = BGL[u.binos];
    if (!g) {
      const arc = 2 * ((S.senseModel && S.senseModel.fovea) || .35);
      g = BGL[u.binos] = { Ms: o.mag[0], Mh: o.mag[1], search: GLASS.share * Math.min(1, trueField(o, o.mag[0]) / arc), held: GLASS.held, binos: true };
    }
    return g;
  };
  function glassFor(f     ) {
    const o = AT.opticOf(f);
    let Ms = 1, Mh = 1, tf = 2;
    if (magnifies(o)) { Mh = o.mag[1]; Ms = o.mag[0] > 1 ? o.mag[0] : Mh; tf = trueField(o, Ms); }
    else if (f.magnifier && OPTICS[f.magnifier]) { const g = OPTICS[f.magnifier]; Mh = Ms = g.mag[0]; tf = trueField(g, Ms); }
    else return null;
    const arc = 2 * ((S.senseModel && S.senseModel.fovea) || .35);
    return { Ms, Mh, search: GLASS.share * Math.min(1, tf / arc), held: GLASS.held };
  }
  AT.glassFor = glassFor;
  /* The sight's own aiming error, rad, at its holding power. */
  function sightErr(f     ) {
    const o = AT.opticOf(f);
    if (!o) return SIGHT.iron;
    let M = magnifies(o) ? o.mag[1] : 1;
    if (!magnifies(o) && f.magnifier && OPTICS[f.magnifier]) M = OPTICS[f.magnifier].mag[0];
    return M > 1 ? SIGHT.eye / M + SIGHT.reticle : SIGHT.dot;
  }
  AT.sightErr.of = sightErr;
  /* How well he aims in goggles in the dark with this fit: the share of flares.js's aimInDark he still pays. */
  function nightShare(f     ) {
    if (f.laser) return NIGHT.laser;
    const o = AT.opticOf(f);
    if (!o) return NIGHT.iron;
    if (magnifies(o)) return NIGHT.glass;
    return o.nvg && !f.magnifier ? NIGHT.dotNvg : o.nvg ? NIGHT.dotNvg : NIGHT.dot;
  }
  AT.nightShare = nightShare;
  const baseSpec = P.weaponSpec;
  P.weaponSpec = function (u     , need     ) {
    const w = baseSpec.call(this, u, need);
    if (!AT.on || !w || !w.spread || !u || u.vehicle || u.zombie || u.possessed || (S.specNeeds && !S.specNeeds(need, 'spread'))) return w;
    const f = this.fitOf(u); if (!f) return w;
    /* the sight against the one the weapon's figures were tuned with, in quadrature with his hold */
    const R = AT.refFit(f.gun);
    if (R.err === undefined) R.err = sightErr(R);
    if (f.err === undefined) f.err = sightErr(f);
    const b = SIGHT.steady * w.spread, s0 = R.err, s1 = f.err;
    let k = s0 === s1 ? 1 : Math.sqrt(Math.max(b * b - s0 * s0 + s1 * s1, b * b * .25)) / b;
    /* the night in goggles */
    if (this.isDark && this.isDark() && this.gogglesOn && this.gogglesOn(u)) {
      /* the light at what he aims at, as flares.js reads it for a man without goggles */
      const F = S.flareModel, t = u.aimTarget != null ? this.entity(u.aimTarget) : u.memory, lit = this.darkRate ? this.darkRate(t || u) : 0;
      if (F && F.aimInDark && !(lit >= 1)) k *= 1 + F.aimInDark * nightShare(f) * (1 - lit);
    }
    if (k !== 1) w.spread = w.spread * k;   // this call's own spec (weapons.js)
    return w;
  };
  /* Whether his weapon has a bipod to lie on: its own or fitted; null where the kit does not say (the old rule then). */
  P.hasBipod = function (u     ) {
    if (!AT.on || !u || u.vehicle) return null;
    const f = this.fitOf(u); if (!f) return null;
    const m = MOUNTS[f.gun];
    return !!(f.bipod || (m && m.bipod === 'built'));
  };
  /* What his fit weighs over his weapon's reference, kg. */
  P.fitExtraKg = function (u     ) { const f = this.fitOf(u); return f ? AT.extraKg(f) : 0; };
})(typeof globalThis !== 'undefined' ? globalThis : this);
