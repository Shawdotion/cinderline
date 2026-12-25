/* GENERATED from src/eyesight.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* eyesight.ts (As dark as it is 7.421): ONE LAW OF SIGHT, for the men's eyes and for the picture.

   Until now a night was a fixed 0.05 lux to every man in it: a full moon, a half moon, starlight and a wood under a whole
   sky of cloud were one night, at which a man saw 140 metres; and the picture gave each of them the same dark grey. An eye
   does neither. What it can make out is set by one thing, measured many times over: the least difference in brightness it
   can see, which depends on how bright the ground behind is and on how large the thing is.

   THE LAW is Adrian's (1989, "Visibility of targets: model for calculation", fitted to the observations of Blackwell 1946,
   Aulhorn 1964 and his own, from daylight down to about a hundred-thousandth of a candela a square metre):

       dL = k ( sqrtPhi(L) / a  +  sqrtLam(L) )^2

       dL    the least step in luminance seen (cd/m2)
       L     the luminance the eye is used to, the ground's behind the thing (cd/m2)
       a     how large the thing is, across, in minutes of arc
       sqrtPhi, sqrtLam   two curves of L: how the eye adds up light over a small thing, and what it needs over a large one
       k     2.6 for a thing seen every time; 1 for one seen as often as not

   A small thing needs a great step (all its light must do the work), a large one a small step; and in the dark both grow, a
   small thing's much faster. That is the whole of why a man is lost at fifty metres by starlight while the wood behind him
   is still plain against the sky.

   WHAT A MAN SEES OF A MAN (reach). A man standing is 0.94 m across, as a round thing of his own area. He differs from the
   ground behind him by some four tenths of its brightness (EST: wet cloth on dry grass, a face, a shadow), and that ground
   sends back 0.15 of the light on it. So with E lux on them both,

       L = 0.15 E / pi,   0.4 L = dL  ->  a = sqrtPhi / ( sqrt(0.4 L / k) - sqrtLam ),   reach = 0.94 m x 3438 / a

   with k one, since his certainty in the battle is built from look after look and its range is where a look is as likely as
   not to find him. By day that is five kilometres, and nobody finds a man at five kilometres: he is a speck in a country
   full of specks. What limits a man by day is finding him, the battle's own 500 m (weapons.ts). The two ranges stand one
   after the other, as two delays do, 1 / R = 1 / 500 + 1 / reach, and `share` is that R against the battle's day.

       a clear day 1.00 | dusk, 12 lux 0.87 | a full moon, 0.16 lux 0.45 (220 m) | a half moon 0.23 (115 m) |
       starlight 0.11 (55 m) | a moonless night under cloud 0.05 (24 m) | a cellar: nothing

   which are the figures the old field manuals give for a man on foot at night (a man standing: some 200 m by a full moon,
   50 by starlight, 15 to 30 under cloud), and nothing here was fitted to them.

   WHAT SPOILS IT is one more luminance (Crawford 1947, the equivalent background): an eye that has not yet got used to the
   dark, and an eye with a light shining into it, both see as though the ground behind the thing were brighter by so much.
   So they are added to L and the law is asked again. A light at an angle th degrees from what he looks at, putting E lux on
   his eye, lays 10 E / th^2 cd/m2 over it (Stiles and Holladay: gl-world.ts's glare, the same law). The dark comes back in
   two parts: the nerves' in seconds, and the bleached pigment's in minutes (`dark`, below).

   A BIGGER THING IS SEEN FROM FURTHER (`k`, how many times a man's breadth it is): a hull 3.4, a boat 2.6, a ship forty.

   AN IMAGE TUBE (goggles) is not an eye: it counts light. Its picture is as sharp as its own glass by moonlight, and
   grainy in proportion to the root of the light when there is too little of it (Rose 1948; the makers' figures: 20/25 by a
   quarter moon, 20/70 under cloud with no moon). It needs some light: in a cellar it sees no better than the eye behind it,
   unless he brings a light of his own, which may be one only the tube can see.

   A THERMAL SIGHT (a fighting vehicle's gunner's) sees by what things give off, not by what falls on them: the dark is
   nothing to it. What limits it is its own sharpness: a man is made out at some 3.7 km through a sight that magnifies 6.5
   times (Johnson's two samples across 0.75 m, at a tenth of a milliradian a sample: EST), 570 m for each magnification.

   TO THE SIDE OF WHERE HE LOOKS (Out of the corner of his eye 7.426; aside, beside). Two things hold an eye back there, and what
   each asks of a thing's size is added as the sides of a right angle are:

       a^2 = ( sharp (1 + th / E2) )^2 + light( L cos(th / 1.12) )^2

       th     degrees off the way he looks
       sharp  what a thing must be across by day, straight ahead, for its shape to show: 0.6'
       E2     the angle at which an eye is half as sharp: 2.3 degrees for a shape (Geisler and Perry 1998), 5.6 for a thing
              that moves (unreferenced motion, Levi, Klein and Aitsebaomo 1984, in Strasburger, Rentschler and Juttner 2011)
       light  what more it must be only to send enough light, Adrian's law above. The rods catch it as well at 50 degrees as at
              10 (Wilkinson, Anderson, Bradley and Thibos 2020), so it does not grow to the side, but for the pupil, which from
              there is a narrower window (Mathur, Gehrmann and Atchison 2013), and shuts at 101 degrees

   By day sharpness is the longer side by far, by starlight the light is. So at noon a man standing still 60 degrees off is made
   out at 156 m of the battle's 500, by a full moon at 131 of 225 and by starlight at 46 of 57: by day he is sharp ahead and
   nearly blind to the side, and by night he sees little anywhere and nearly as much out of the corner of his eye. EST: that a moving man's size is wanted by the grain an eye has for motion.

   A flash or a lamp in the dark brings its own light and has no shape to make out: it is a point. What it puts on the eye falls as
   the square of the distance, and the pupil lets in its share from the side, so it is noticed to sqrt(cos(th / 1.12)) as far.

   Pure: no battle state, no dice, the same in the page, in a worker and under Node (CinderDMath). */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath, PI = Math.PI, LN10 = DM.ln(10);
  const clamp = (v        , a        , b        )         => (v < a ? a : v > b ? b : v);
  const log10 = (v        )         => DM.ln(v) / LN10, pow10 = (v        )         => DM.exp(v * LN10);

  /* ---- Adrian's two curves -------------------------------------------------------------------------------------- */
  const LMIN = 1e-6;                /* the least background the observations reach, cd/m2: below it an eye sees its own dark */
  function curves(L        , out                          )       {
    const l = log10(Math.max(LMIN, L));
    if (l >= -0.22185) {            /* 0.6 cd/m2 and up: the cones */
      const x = pow10(l * 0.1556), y = pow10(l * 0.5867);
      out.p = log10(4.1925 * x) + 0.1684 * y; out.q = 0.05946 * pow10(l * 0.466);
    } else if (l <= -2.37882) {     /* 0.00418 and down: the rods */
      out.p = pow10(0.028 + 0.173 * l); out.q = pow10(-0.891 + 0.5275 * l + 0.0227 * l * l);
    } else {                        /* both together */
      out.p = pow10(-0.072 + 0.3372 * l + 0.0866 * l * l); out.q = pow10(-1.256 + 0.319 * l);
    }
  }
  /* kept at every twentieth of a power of ten and read between: a look at night asks them for every man in it */
  const T0 = -7, T1 = 6, TS = 20, TN = (T1 - T0) * TS + 1, TP = new Float64Array(TN), TQ = new Float64Array(TN);
  { const o = { p: 0, q: 0 }; for (let i = 0; i < TN; i++) { curves(pow10(T0 + i / TS), o); TP[i] = o.p; TQ[i] = o.q; } }
  const O = { p: 0, q: 0 };
  function at(L        )                           {
    const x = clamp((log10(Math.max(1e-7, L)) - T0) * TS, 0, TN - 1.001), i = x | 0, f = x - i;
    O.p = TP[i] + (TP[i + 1] - TP[i]) * f; O.q = TQ[i] + (TQ[i + 1] - TQ[i]) * f;
    return O;
  }
  /* the least step seen of a thing `a` minutes of arc across on a ground of L */
  function step(L        , a        , k = 1)         { const o = at(L), r = o.p / Math.max(0.1, a) + o.q; return k * r * r; }
  /* the least size (minutes of arc) at which a step dL shows on a ground of L; Infinity where none does */
  function size(L        , dL        , k = 1)         {
    const o = at(L), r = Math.sqrt(Math.max(0, dL) / k) - o.q;
    return r > 1e-9 ? o.p / r : Infinity;
  }

  /* ---- what a man sees of a man --------------------------------------------------------------------------------- */
  const MIN = 3437.747;             /* minutes of arc in a radian */
  const MAN = { across: 0.94, contrast: 0.4, ground: 0.15, find: 500, day: 2000 };
  /* how far off a man standing can be made out with E lux on him and the ground behind him; `over` what else is on the
     eye (a glare's veil, the dark not yet come back), cd/m2 */
  function reach(E        , over = 0)         {
    const L = MAN.ground * Math.max(0, E) / PI, a = size(L + over, MAN.contrast * L);
    return a === Infinity ? 0 : MAN.across * MIN / a;
  }
  /* the last one asked for: a look asks twice of the same light (how far, and how far to the side), and most looks are at men under one sky */
  let KE = -1, KO = -1, KR = 0;
  const kept = (E        , over        )         => { if (E !== KE || over !== KO) { KR = reach(E, over); KE = E; KO = over; } return KR; };
  const both = (r        , find = MAN.find)         => (r > 0 ? 1 / (1 / find + 1 / r) : 0);
  const RDAY = reach(MAN.day), DAY = both(RDAY);
  /* ...and that as a share of the battle's day (1 at 2,000 lux and over) */
  const S0 = -7, SN = (4 - S0) * TS + 1, SH = new Float64Array(SN);
  for (let i = 0; i < SN; i++) SH[i] = Math.min(1, both(reach(pow10(S0 + i / TS))) / DAY);
  function share(E        , over = 0, k = 1)         {
    if (!(E > 1e-7)) return 0;
    if (over > 0 || k !== 1) return Math.min(1, both(kept(E, over) * k) / both(RDAY * k));
    const x = clamp((log10(E) - S0) * TS, 0, SN - 1.001), i = x | 0;
    return SH[i] + (SH[i + 1] - SH[i]) * (x - i);
  }
  const SIZE = { man: 1, hull: 3.4, boat: 2.6, ship: 40 };

  /* ---- to the side of where he looks ------------------------------------------------------------------------------ */
  /* what the thing does: 0 still, 1 moving, 2 a flash or a lamp in the dark. E2 for the first two */
  const SIDE = { half: [2.3, 5.6], pupil: 1.12 };
  const DAYLIT = MAN.ground * MAN.day / PI, SHARP = size(DAYLIT, MAN.contrast * DAYLIT), DEG = 180 / PI;
  /* the pupil's window, kept at every half degree and read between */
  const WN = Float64Array.from({ length: 260 }, (_, i) => Math.max(0, DM.cos(i / 2 / DEG / SIDE.pupil)));
  const window = (th        )         => { const x = clamp(th * DEG * 2, 0, 258.999), i = x | 0; return WN[i] + (WN[i + 1] - WN[i]) * (x - i); };
  /* the size wanted at th radians off: `here` what the light asks and straight ahead is all there is, and the bluntness over it */
  const wants = (here        , th        , what        )         => {
    const s = Math.min(SHARP, here), b = 1 + th * DEG / SIDE.half[what];
    return Math.sqrt(here * here + s * s * (b * b - 1));
  };
  /* how far off a man standing can be made out th radians to the side of the way he looks, as `reach` is straight ahead */
  function reachAside(E        , over        , th        , what = 0)         {
    const L = MAN.ground * Math.max(0, E) / PI * window(th), a = size(L + over, MAN.contrast * L);
    return a === Infinity ? 0 : MAN.across * MIN / wants(a, th, what);
  }
  /* ...and that as a share of straight ahead by the same light: what the battle's own range is to be multiplied by */
  function askAside(E        , over        , k        , th        , what        )         {
    if (what === 2) return Math.sqrt(window(th));
    const r = kept(E, over);
    return r > 0 ? Math.min(1, both(reachAside(E, over, th, what) * k) / both(r * k)) : 1;
  }
  /* kept by light (a tenth of a power of ten) and angle (two degrees) for a man under his own light, which most looks are */
  const A0 = -6, AL = 101, AS = 28.64788975654116, AN = 53, SA                 = [0, 1].map((w) => {
    const t = new Float64Array(AL * AN);
    for (let i = 0; i < AL; i++) for (let j = 0; j < AN; j++) t[i * AN + j] = askAside(pow10(A0 + i / 10), 0, 1, j / AS, w);
    return t;
  });
  let AE = -1, AX = 0;
  function aside(E        , over        , k        , th        , what = 0)         {
    if (what === 2 || over > 0 || k !== 1 || !(E > 1e-5)) return askAside(E, over, k, th, what);
    if (E !== AE) { AE = E; AX = clamp((log10(E) - A0) * 10, 0, AL - 1.001); }      /* by day, and for every man under one sky, the same light again */
    const x = AX, y = clamp(th * AS, 0, AN - 1.001), i = x | 0, j = y | 0, f = x - i, g = y - j, T = SA[what], n = i * AN + j;
    return (T[n] * (1 - g) + T[n + 1] * g) * (1 - f) + (T[n + AN] * (1 - g) + T[n + AN + 1] * g) * f;
  }
  /* the same for an eye at a lit picture, a tube's or a thermal sight's, that shows a man out to r metres: the picture is bright
     whatever the night is, so what blunts it to the side is the eye's own sharpness, and the grain it has already */
  function beside(r        , k        , th        , what = 0)         {
    if (what === 2) what = 1;                                  /* (a flash on the picture is a bright thing that moves) */
    return r > 0 ? Math.min(1, both(MAN.across * MIN / wants(MAN.across * MIN / r, th, what) * k) / both(r * k)) : 1;
  }
  /* Snow sends back eight tenths of the light on it: a man in the open on a snowy field shows as he would on grass by five times
     as much. (He stands out from it by the same four tenths: one in white by less and one in green by more, EST.) */
  const SNOW = 0.8 / MAN.ground;
  /* how far ahead he sees the ground he is to tread on: a root or a stone `w` metres across, as much brighter or darker than what it
     lies on as a man is, and seen every time (k 2.6), since it only has to be missed once */
  const tread = (E        , w        )         => { const L = MAN.ground * Math.max(0, E) / PI, a = size(L, MAN.contrast * L, 2.6); return a === Infinity ? 0 : w * MIN / a; };
  /* the same for an eye that finds a man by day at `find` metres instead of the battle's 500 (an infected's, a lookout's) */
  const seen = (E        , find        , k = 1)         => { const r = reach(E) * k; return r > 0 ? r / (r + find) * (1 + find / (RDAY * k)) : 0; };
  /* how fast a shape is made out, as a share of daylight, from the same share (flares.ts darkRate's form and its floor: a man
     near enough to be seen at all is made out in the end) */
  const quick = (s        )         => clamp(DM.exp(1.6 * DM.ln(Math.max(1e-6, s) / 0.9)), 0.12, 1);

  /* ---- an image tube -------------------------------------------------------------------------------------------- */
  /* the least size its picture shows (minutes of arc) with E lux on what it looks at: its own sharpness a0, and the grain
     of too few photons, b2 / E. Two tubes: the third generation's by the makers' figures; an old one, a third as sharp and
     a fifth as quick (EST). To find a man he must span two of them, and the field takes some of it (0.6, EST: a haze, a
     hedge behind him, a hand that shakes) */
  const TUBE      = { gen3: { a0: 1.2, b2: 1.08e-3 }, old: { a0: 2.6, b2: 8e-3 }, field: 0.6 };
  function tubeReach(E        , kind         )         {
    const K = TUBE[kind || 'gen3'] || TUBE.gen3;
    if (!(E > 0)) return 0;
    return MAN.across * MIN * TUBE.field / (2 * Math.sqrt(K.a0 * K.a0 + K.b2 / E));
  }
  const tubeShare = (E        , kind         , k = 1)         => Math.min(1, both(tubeReach(E, kind) * k) / both(RDAY * k));
  /* a thermal sight: the same by night and by day */
  const HEAT = { reach: 570 };
  const heatShare = (k = 1)         => Math.min(1, both(HEAT.reach * k) / both(RDAY * k));

  /* ---- the dark, lost and come back ------------------------------------------------------------------------------ */
  /* An eye's state is two numbers: `n`, the log10 of the luminance its nerves are used to, and `p`, the share of its rods'
     pigment that light has bleached. Light is taken up in a second or so; the dark comes back in the nerves within a few
     seconds a power of ten; and the pigment grows again with a time constant of 217 s. What bleached pigment does to the
     eye is Crawford's equivalent background, 100 p^2 cd/m2 (EST, set to give what is measured: a whole bleach takes some 27
     minutes to go, 0.24 of a power of ten a minute, Lamb 1981; an evening in a lit room takes a dozen, Haig 1941). A field
     of L cd/m2 through the pupil it leaves open bleaches at A L sp / 1e7 a second (A the pupil, mm2; sp how much of the
     light the rods take, 1.4 for white: a deep red lamp's is a fiftieth of that, which is why a man reads his map by red).
     So by starlight a torch's pool on the ground costs him ten seconds, ten seconds of a bright wall two or three minutes,
     and coming out of a day of sun the better part of half an hour. */
  const EYE = { up: 0.9, down: 2.5, pig: 217, Q: 1e7, eq: 100, white: 1.4 };
  const pupil = (L        )         => { const d = 4.9 - 3 * DM.tanh(0.4 * (log10(Math.max(1e-6, L)) + 0.5)); return PI / 4 * d * d; };   /* Moon and Spencer 1944, mm2 */
  function dark(e                          , L        , dt        , sp = EYE.white)         {
    const l = log10(Math.max(LMIN, L * sp / EYE.white));
    if (dt > 0) {
      const d = l - e.n;
      e.n = d > 0 ? l - d * DM.exp(-dt / EYE.up) : l - d * DM.exp(-dt / EYE.down);
      const on = L > 0.01 ? L * pupil(L) * sp / EYE.Q : 0, k = on + 1 / EYE.pig, ps = on / k;
      e.p = ps + (e.p - ps) * DM.exp(-k * dt);
    }
    return pow10(e.n) + EYE.eq * e.p * e.p;
  }
  /* the state as an equivalent background, without a step */
  const eyeOver = (e                          )         => pow10(e.n) + EYE.eq * e.p * e.p;

  /* the veil a light lays over what is th degrees off it, putting E lux on the eye (Stiles and Holladay; under a degree
     the CIE's steeper law, 1999: 10 / th^3 + 5 / th^2) */
  function veil(E        , th        )         { const t = Math.max(0.1, th); return t >= 1.5 ? 10 * E / (t * t) : E * (10 / (t * t * t) + 5 / (t * t)); }

  /* ---- how bright a picture of it is ------------------------------------------------------------------------------ */
  /* What the eye could just see there, the player can just see here (Ward 1994, Ferwerda et al. 1996: match the least step
     seen, not the brightness). On a screen whose white is 200 cd/m2, before an eye used to it and to the lit room it stands
     in (100), the least step of a thing a degree across is step(100, 60'); there it is step(L, 60'). The ratio is what the
     scene's light is to be multiplied by. So a full moon's ground is a dim, clear picture with its shadows in it,
     starlight's is a few shapes against the sky, and a wood under cloud is black. `gain` is that ratio as a share of the
     screen for each cd/m2 of the scene. */
  const SCREEN = { white: 200, eye: 100, size: 60 };
  const dScreen = step(SCREEN.eye, SCREEN.size);
  const gain = (L        )         => dScreen / step(L, SCREEN.size) / SCREEN.white;     /* screen share for a cd/m2 */

  const api = { curves, at, step, size, reach, share, SIDE, reachAside, aside, beside, tread, seen, quick, tubeReach, tubeShare, heatShare, HEAT, SIZE, SNOW, TUBE, MAN, EYE, dark, eyeOver, pupil, veil, gain, SCREEN, LMIN, DAY, both, log10, pow10 };
  root.CinderEyesight = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
