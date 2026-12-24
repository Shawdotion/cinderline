/* GENERATED from src/gun-gas.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-gas.ts (Gunsmoke 7.405): the smoke, the gas and the hot air a gun gives off, as part of the air round it.

   Before, a gun's smoke was a few soft dots placed again in every picture in front of wherever the muzzle then was: it
   followed the gun (99% of the muzzle's own sideways travel, measured), it did not know the wind, and it looked like what
   it was. A gun only lets smoke go. From that moment it is the air's: this file lets it go, and carries it.

   SMOKE DOES NOT BLUR, IT IS PULLED OUT AND FOLDED. A smoke particle is some 0.3 um across and wanders by itself
   sqrt(2 D t), D 1.2e-10 m2/s: a twentieth of a millimetre in ten seconds. All the spreading that is seen is moving air
   carrying neighbouring bits of smoke apart, which draws a puff out into threads and sheets, folds them and tears them.
   So smoke is kept as THREADS: lines of nodes that left the gun one after another, each carried by the air where it is.
   A thread holds a fixed amount of smoke, so where it is pulled long it goes thin, and where it folds it is thick.

     HOW MUCH          A round leaves about a hundredth of its powder as smoke (US EPA AP-42 15.1, weighed at Aberdeen:
                       17.2 mg from a 5.56 mm M855's 1.76 g, 23.1 mg from a 7.62 mm M80, 9.5 mg from a 9 mm, which owes
                       most of it to the primer). It dims E = kappa m, kappa 3 m2/g (aloft.ts's own): 0.052 m2 a round
                       of 5.56. Spread over a width s it has an optical depth E / (2 pi s2): 0.8 at 10 cm, 0.05 at 40.
     THE JET           The gas keeps its momentum I = q x 1430 m/s (kick.ts's gas) and gathers air as it goes, a ball a
                       quarter as wide as it is far along (alpha), so I = C x3 dx/dt, C = 1.5 rho (4 pi / 3) alpha3,
                       and x4 = x04 + 4 (I / C) t: a 5.56 mm's front is 0.95 m out in 10 ms, 1.7 m in a tenth of a second
                       and 3 m in a second. The last gas out has little of the momentum: each thread of a jet runs from
                       gas that stays by the muzzle to gas at the front.
     THE MUZZLE        What is on the muzzle turns the gas: a brake's ports throw it out sideways, a flash hider's slots
                       up and to the sides, a suppressor lets it out slowly (DEV: each device's jets, their way off the
                       bore, their share of the momentum and of the smoke). A gun whose model says where its own openings
                       are has its jets there (gunsmoke-fx.ts). A jet that meets a wall goes along it from there.
     THE HAZE          Smoke that has thinned past showing as threads is not gone: it is a haze, and the next round's joins it
                       (kept as soft clouds, each with all the smoke it was given, where that lay and as wide). In the open
                       the wind takes it off and widens it in seconds; in a closed room it fills the room and stays for
                       minutes, so a room a magazine has been fired in is seen through a veil.
     COLD AIR          A gramme of powder makes a fifth of a gramme of water, and in cold air that is a white mist the
                       moment it is out, gone again once enough dry air has got into it (mist, mistT: gunsmoke-fx.ts).
     THE NEXT ROUND    drives through the smoke of the last and carries it on: air within a ball's width of the line is
                       moved forward about that width as the ball goes by (Darwin's drift), and aside.
     THE AIR           The battle's wind (sward.ts windAt: its gusts, its slower going near the ground, a rotor's wash), what
                       men, guns and bursts do to it (body-air.ts), and in it eddies of every size down to 5 cm, each as fast as
                       the wind's own turbulence makes it: rate e = u*3 / (0.4 z), and eddies of length l moving at 0.48 (e l)^(1/3) (Kolmogorov's spectrum, summed over a third of a
                       decade). They are one field of moving air that carries every thread, so two threads side by side
                       go the same way until an eddy as small as the gap between them parts them: that is what makes a
                       sheet of smoke curl instead of fuzzing. Eddies smaller than 5 cm widen a thread by Richardson's
                       law: d(s2)/dt = 2 x 0.65 e^(1/3) s^(4/3), s no more than those eddies' own 5 cm. And under some
                       twelve of Kolmogorov's lengths (nu3 / e)^(1/4), 9 mm in a light wind and 3 cm in a still room, there
                       are no eddies at all: the air there moves as one and a thread only grows by 0.12 sqrt(e / nu) of
                       itself a second. That is why smoke leaves a muzzle as a clean ribbon and only then goes ragged.
     STIRRED AIR       A round leaves the air it went through churning. A ball of gas with momentum has only its strength
                       K = I / C (m4/s) and its age to go by: it is moving at 0.35 K^(1/4) t^(-3/4), its eddies at three tenths
                       of that, and they are as big as it is wide, so they turn over at e = 0.0034 K^(1/2) t^(-5/2). A tenth of
                       a second after a 5.56 mm that is 5 m2/s3, five hundred times a light wind's, and after a second about
                       the wind's own. The smoke that comes after boils in it.
     A HOT BARREL      gives off smoke of its own (the oil on it and the fouling in it, from about 150 C: barrels.ts) and
                       hot air, rising at some 0.3 m/s in lines from the muzzle, the gas block, the hand guard's vents and
                       the barrel. The hot air is in the same threads: it bends light (n - 1 falls 9.3e-7 a kelvin), which
                       is the shimmer over a barrel. air-pass.ts draws both.

   In the page only: what a man can see through this thin, brief smoke is not changed by it. The battle gives the rounds,
   the barrels' heat, the wind and the rooms. Switch: CinderGunGas.model.on. */
(function (root     ) {
  'use strict';
  const TAU = 2 * Math.PI, exp = Math.exp, sqrt = Math.sqrt, floor = Math.floor, cbrt = Math.cbrt, min = Math.min, max = Math.max, hypot = Math.hypot, abs = Math.abs;

  /* EST unless a source is named above. */
  const M = {
    on: true,
    kappa: 3,                // m2 of light stopped a gramme of smoke
    perG: 10, primer: 6,     // mg of smoke a gramme of powder, and a pistol's or a shotgun's primer's own (mg)
    vGas: 1430, alpha: .25,  // m/s the gas leaves at; a jet's radius over how far it has gone
    C: 1.2 * 4 * Math.PI / 3 * .25 * .25 * .25 * 1.5,
    x0: .05,                 // m: a jet begins this far along its own law, as wide as the bore and its blast
    swirl: .34, stir: .0034,  // the jet's own eddies' speed over its own; how hard the air it leaves behind is stirred
    uneven: .85,             // how unevenly the smoke lies among a jet’s threads and along each (the spread of its logarithm)
    strand: .11, sheet: .36, along: 1.6,   // a thread's half-width over its jet's radius, where sixteen share it (fewer are as much wider as fills it); m of air to a tile of the grain; how much finer it is across a line than along it, at least
    rich: .65,               // Richardson's constant for a half-width (Ott and Mann measured 0.5 for the gap between two bits: 0.65 here)
    fine: .05,               // m: the largest of the eddies that only widen a thread; the larger ones are carried one by one
    tiles: [2.4, .6, .15],   // m: the lengths of the eddies carried one by one, longest of each third of a decade
    still: 1.2e-4,           // m2/s3: how hard the air of a closed room or a windless day is stirred
    ooze: .018, oozeT: .35,  // the share of a round's smoke that leaves the bore slowly, and over how long (s)
    rise: .3,                // m/s the air over a hot barrel climbs at (1.9 B^(1/3) for 140 W a metre)
    gone: .0016,             // a thread this thin (optical depth) is let go
    dndT: 9.3e-7,            // how much a kelvin takes off the air's refractive index
    cap: 6000, many: 1700,   // nodes at most; more than this, and the thinnest are let go sooner
    veil: .003, veils: 48, air: 600,  // the haze: thinner than this through its middle (optical depth) it is let go; how many clouds of it; how long a shut room keeps it (s)
    merge: [.45, .9, 1.7], loose: .12,   // s: when a round's threads begin to join two by two (sooner when there are many); how much of the gap between them goes into the width of the one
    keep: 1.2, leash: 1,     // s: how long smoke is known by where it was; how far from there its grain goes with it at most (its half-widths)
    cut: .28,                // m between the flat cuts across the view that the grain of wide smoke is read on
    torn: 1.2, tornT: 1.1,   // how much more torn old smoke is than new (times), and how soon (s): what is folded again and again is ever less even
    split: .11, most: 40,    // m between a thread's nodes where something goes through it, at most; nodes in one thread
    alike: .15,              // m/s: two nodes told of the air by no more than this apart need not have the one between them ask
    asks: 700,               // the most nodes that ask what bodies do to the air in one picture; with more about them the threads take it in turns
  };

  /* The grain lies askew of the world. It repeats every tile, and seen square on that would show as wallpaper; a cut across it at an
     odd angle never comes to the same place twice. Rows of a turn about three axes. */
  const ASKEW = (() => { const [a, b, c] = [.71, .48, 1.13], C = Math.cos, D = Math.sin; return [C(b) * C(c), D(a) * D(b) * C(c) - C(a) * D(c), C(a) * D(b) * C(c) + D(a) * D(c), C(b) * D(c), D(a) * D(b) * D(c) + C(a) * C(c), C(a) * D(b) * D(c) - D(a) * C(c), -D(b), D(a) * C(b), C(a) * C(b)]; })();

  /* a share as uneven as that: e to a bell curve, near enough (three dice) */
  function uneven(k        )         { return exp((Math.random() + Math.random() + Math.random() - 1.5) * 2 * k); }

  /* ---- what is on the muzzle -----------------------------------------------------------------------------------------

     Each jet: how far off the bore (radians), which way round it (0 up, a quarter turn to the right, half a turn down), its
     share of the gas's momentum, its share of the smoke, and how wide it opens (1: as a free jet does). A device's shares
     need not add to one: what is missing went into the gun (kick.ts has the push). `back`: how far behind the end of the gun
     its side openings are (m). The flash is by the same ways: `ball` how big the fire in front is, `tongue` how long a
     tongue of it stands in each side port. */
  const q4 = Math.PI / 2;
  const DEV      = {
    /* a bare muzzle: all of it ahead, and the largest flash */
    none: { jets: [[0, 0, 1, 1, 1]], ball: 1, tongue: 0 },
    /* a bird cage (the M16A2's: five slots, none under it, so it kicks no dust up and pushes the muzzle down) */
    cage: { jets: [[0, 0, .93, .8, 1.1], [1.05, 0, .014, .05, .8], [1.05, .9, .014, .04, .8], [1.05, -.9, .014, .04, .8], [1.05, 1.8, .012, .035, .8], [1.05, -1.8, .012, .035, .8]], ball: .42, tongue: .42, back: .022 },
    /* a long slotted hider or prongs, open all round (G3, M14, SVD, PKM, M240) */
    prong: { jets: [[0, 0, .9, .78, 1.15], [.8, 0, .02, .045, .8], [.8, 1.26, .02, .045, .8], [.8, 2.51, .02, .045, .8], [.8, -2.51, .02, .045, .8], [.8, -1.26, .02, .045, .8]], ball: .38, tongue: .62, back: .03 },
    /* a cone (the BAR's, a booster's mouth) */
    cone: { jets: [[0, 0, .95, 1, 1.35]], ball: .85, tongue: 0 },
    /* the AK-74's brake: two big ports, each side, thrown a little back; small ones up and to the right */
    ak74: { jets: [[0, 0, .34, .34, 1], [1.72, q4, .27, .27, .9], [1.72, -q4, .27, .27, .9], [.9, .5, .07, .12, .7]], ball: .55, tongue: .95, back: .045 },
    /* the AKM's slant: open above, so the gas leaves upward and to the right */
    slant: { jets: [[.16, .5, .85, .8, 1.1], [.75, .5, .15, .2, .9]], ball: .8, tongue: .35, back: .012 },
    /* a rifle's two- or three-chamber brake: most of it out to the sides and back */
    brake: { jets: [[0, 0, .32, .3, 1], [1.85, q4, .34, .35, .9], [1.85, -q4, .34, .35, .9]], ball: .6, tongue: 1.1, back: .04 },
    /* a suppressor: the gas leaves cooled and slowly, and goes on leaving */
    can: { jets: [[0, 0, .16, .75, 1.25]], ball: .05, tongue: 0, slow: 2.6 },
  };
  /* which weapon wears what (rounds.ts says flash, brake, compensator, suppressor, booster or none; this says which kind) */
  const WEARS      = {
    m4a1: 'cage', ar15p: 'cage', m249: 'cage', m110: 'cage', dmr762: 'brake', m240b: 'prong', m60: 'prong', g3: 'prong', m14: 'prong', pkm: 'prong', svd: 'prong',
    bar: 'cone', m2hb: 'prong', ak74: 'ak74', ak103: 'ak74', akm: 'slant', sniper338: 'brake', amr127: 'brake', m107: 'brake', spike127: 'brake',
    carbineSuppressed: 'can', m4sd: 'can', blk300: 'can', mg42: 'cone', hunting308: 'none',
  };
  const KIND      = { flash: 'cage', brake: 'brake', compensator: 'slant', suppressor: 'can', booster: 'cone', none: 'none' };
  function deviceOf(id        , can          )         {
    if (can) return 'can';
    if (WEARS[id]) return WEARS[id];
    const R = root.CinderRounds, r = R && R.of ? R.of(id) : null;
    return r && KIND[r.device] || 'none';
  }

  /* An opening: where it is, from the end of the gun (metres ahead, to the right, up); the way it faces, in the same three; its
     shares of the gas's momentum and of the smoke, how wide it opens (1: as a free jet) and its own half-width (m). */
                                                                                                                                            
  function jetsOf(dev        )        {
    const D = DEV[dev] || DEV.none; if (D.list) return D.list;
    return D.list = D.jets.map((J          ) => {
      const c = Math.cos(J[0]), s = Math.sin(J[0]), up = Math.cos(J[1]), rt = Math.sin(J[1]), side = s > .3;
      return { at: side ? [-(D.back || 0), rt * .01, up * .01] : [0, 0, 0], dir: [c, s * rt, s * up], mom: J[2], smoke: J[3], cone: J[4], r: side ? .005 : 0 };
    });
  }

  /* ---- the eddies: one field of moving air ----------------------------------------------------------------------------

     Forty-eight waves whose lengths divide a tile, each moving the air square to its own way (so none is made or lost:
     the field has no sources), their strengths falling as Kolmogorov's do (the energy at k as k^(-5/3)), laid once on a
     32-cube and read between its points. The same table serves every size of eddy, stretched. */
  const N = 32, N1 = N - 1;
  let ED                      = null, EX = 0, EY = 0, EZ = 0;
  function rnd(seed        )               { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function eddies()               {
    if (ED) return ED;
    const T = new Float32Array(N * N * N * 3), R = rnd(7402), cs           = [], sn           = [];
    for (let i = 0; i < N; i++) { cs.push(Math.cos(TAU * i / N)); sn.push(Math.sin(TAU * i / N)); }
    const seen = new Set        ();
    for (let k = 0; k < 48;) {
      const a = Math.round(R() * 6 - 3), b = Math.round(R() * 6 - 3), c = Math.round(R() * 6 - 3), n = hypot(a, b, c), key = a < 0 || a === 0 && (b < 0 || b === 0 && c < 0) ? [-a, -b, -c].join() : [a, b, c].join();
      if (n < 1 || n > 3.3 || seen.has(key)) continue;
      seen.add(key); k++;
      const A = Math.pow(n, -11 / 6), v = () => { const p = [R() - .5, R() - .5, R() - .5]; return [(p[1] * c - p[2] * b) / n * A, (p[2] * a - p[0] * c) / n * A, (p[0] * b - p[1] * a) / n * A]; }, P = v(), Q = v();
      for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o += 3) {
        const i = (a * x + b * y + c * z) & N1, C = cs[i], S = sn[i];
        T[o] += P[0] * C + Q[0] * S; T[o + 1] += P[1] * C + Q[1] * S; T[o + 2] += P[2] * C + Q[2] * S;
      }
    }
    let s2 = 0; for (let i = 0; i < T.length; i++) s2 += T[i] * T[i];
    const g = 1 / sqrt(s2 / T.length); for (let i = 0; i < T.length; i++) T[i] *= g;
    return ED = T;
  }
  /* the air's velocity at a place in the tile (one unit a tile), of unit size a component: left in EX, EY, EZ */
  function eddy(x        , y        , z        )       {
    const T = ED ; x = (x - floor(x)) * N; y = (y - floor(y)) * N; z = (z - floor(z)) * N;
    const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k;
    const x0 = (i & N1) * 3, x1 = (i + 1 & N1) * 3, y0 = (j & N1) * N * 3, y1 = (j + 1 & N1) * N * 3, z0 = (k & N1) * N * N * 3, z1 = (k + 1 & N1) * N * N * 3;
    const a = (1 - u) * (1 - v) * (1 - w), b = u * (1 - v) * (1 - w), c = (1 - u) * v * (1 - w), d = u * v * (1 - w), e = (1 - u) * (1 - v) * w, f = u * (1 - v) * w, g = (1 - u) * v * w, h = u * v * w;
    const A = z0 + y0 + x0, B = z0 + y0 + x1, C = z0 + y1 + x0, D = z0 + y1 + x1, E = z1 + y0 + x0, F = z1 + y0 + x1, G = z1 + y1 + x0, H = z1 + y1 + x1;
    EX = T[A] * a + T[B] * b + T[C] * c + T[D] * d + T[E] * e + T[F] * f + T[G] * g + T[H] * h;
    EY = T[A + 1] * a + T[B + 1] * b + T[C + 1] * c + T[D + 1] * d + T[E + 1] * e + T[F + 1] * f + T[G + 1] * g + T[H + 1] * h;
    EZ = T[A + 2] * a + T[B + 2] * b + T[C + 2] * c + T[D + 2] * d + T[E + 2] * e + T[F + 2] * f + T[G + 2] * g + T[H + 2] * h;
  }

  /* ---- the smoke's grain ------------------------------------------------------------------------------------------------

     What the threads are too coarse to show: smoke stirred by the same eddies, made once as a 64-cube that repeats. Each
     point is traced back through the eddies to where its air came from, and takes the smoke that was there: a smooth
     pattern pulled into the sheets and hooks stirring makes of any smoke. Its values are ranked, so every shade from
     thinnest to thickest is as common as any other, and the drawing can make it as torn as it likes (e^(k u)) while the
     mean it must keep is known exactly: (e^k - 1) / k. Made a few layers at a time. */
  const GN = 64, grain      = { data: null                     , raw: null                       , z: 0, ready: false };
  function grainStep(layers        )          {
    if (grain.ready) return true;
    eddies();
    if (!grain.raw) {
      grain.raw = new Float32Array(GN * GN * GN);
      const R = rnd(1917); grain.w = [];
      for (let k = 0; k < 9; k++) grain.w.push([Math.round(R() * 4 - 2), Math.round(R() * 4 - 2), Math.round(R() * 4 - 2) || 1, R() * TAU]);
    }
    const D = grain.raw                , end = min(GN, grain.z + layers), h = .017;
    for (; grain.z < end; grain.z++) for (let y = 0, o = grain.z * GN * GN; y < GN; y++) for (let x = 0; x < GN; x++, o++) {
      let a = x / GN, b = y / GN, c = grain.z / GN;
      for (let s = 0; s < 9; s++) { eddy(a, b, c); const vx = EX, vy = EY, vz = EZ; eddy(a * 2 + .37, b * 2 + .11, c * 2 + .71); a -= h * (vx + .35 * EX); b -= h * (vy + .35 * EY); c -= h * (vz + .35 * EZ); }
      let v = 0; for (const w of grain.w) v += Math.cos(TAU * (w[0] * a + w[1] * b + w[2] * c) + w[3]);
      D[o] = v;
    }
    if (grain.z < GN) return false;
    const B = 2048, H = new Uint32Array(B); let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < D.length; i++) { if (D[i] < lo) lo = D[i]; if (D[i] > hi) hi = D[i]; }
    const g = (B - 1) / (hi - lo); for (let i = 0; i < D.length; i++) H[(D[i] - lo) * g | 0]++;
    const C = new Float32Array(B); let s = 0; for (let i = 0; i < B; i++) { s += H[i]; C[i] = s / D.length; }
    const O = new Uint8Array(D.length); for (let i = 0; i < D.length; i++) O[i] = min(255, C[(D[i] - lo) * g | 0] * 255.99 | 0);
    grain.data = O; grain.raw = null; grain.ready = true;
    return true;
  }

  /* ---- the threads --------------------------------------------------------------------------------------------------------

     A node's numbers: where it is; its half-width; its jet's way, how far that jet has carried it and the jet's strength
     (I / C, m4/s, nought when it is spent); how fast it rises; the smoke (m2) and the bent light (m3 of index) between it
     and the next; its place in the grain; what it is made of (0 oil, 0.5
     powder smoke or mist, 1 dust); how torn; when it left; the eddies' push on it, kept while it is not worked
     out afresh; its other place in the grain (renew); and how hard a body has stirred the air it is in. */
  const X = 0, Y = 1, Z = 2, SG = 3, DX = 4, DY = 5, DZ = 6, GO = 7, K = 8, W = 9, E = 10, H = 11, GX = 12, GY = 13, GZ = 14, SP = 15, TR = 16, BORN = 17, VX = 18, VY = 19, VZ = 20, HX = 21, HY = 22, HZ = 23, ST = 24, IX = 25, IY = 26, IZ = 27, S = 28;

                                                                                                                                                                                                                                                                                                                                                                                                                                                                 
                                                                                                                                                                                               
                                                                                                                                         

  function world() {
    eddies();
    const threads           = [], balls         = [], hazes         = [], free                              = new Map();
    const guns                = new Map();
    const w      = { t: 0, nodes: 0, round: 0, frame: 0, made: 0, wants: 0, every: 1, drift: [0, 0, 0], threads, balls, hazes, guns, ms: 0, tile: [0, 0, 0], mix: 0, from: [0, 0, 0, 0, 0, 0] };

    /* WHERE IT IS, by squares of 2 m: the lowest of it in each. (One box about all of it says nothing: with a gun at either end of a fight everybody between
       them was in it, and the men and the swirls that may be followed were used up by those with no smoke near them.) Laid afresh in every
       fourth picture, and at once where a gun or a round lets any go. */
    const spots                      = new Map(); let laying = false;
    function mark(x0        , y0        , x1        , y1        , z        )       {
      const a = floor(x1 / 2), b = floor(y1 / 2), c = floor(y0 / 2);
      for (let i = floor(x0 / 2); i <= a; i++) for (let j = c; j <= b; j++) { const k = i * 65536 + j, was = spots.get(k); if (was === undefined || z < was) spots.set(k, z); }
    }
    /* the lowest smoke within r of a place, and some of a square more; Infinity: none (kept for the bodies that ask it: only where there are any, air.body) */
    function lowest(x        , y        , r        )         {
      let z = Infinity; if (!spots.size) return z; const a = floor((x + r) / 2), b = floor((y + r) / 2), c = floor((y - r) / 2);
      for (let i = floor((x - r) / 2); i <= a; i++) for (let j = c; j <= b; j++) { const q = spots.get(i * 65536 + j); if (q !== undefined && q < z) z = q; }
      return z;
    }
    function take(cap        )               { const F = free.get(cap); return F && F.length ? F.pop()  : new Float32Array(cap * S); }
    function give(T        )       { let F = free.get(T.cap); if (!F) free.set(T.cap, F = []); if (F.length < 200) F.push(T.d); }
    function thread(cap        , owner     , round        , lod        )         {
      const T         = { turn: w.made++, told: -1, push: null, n: 0, cap, d: take(cap), held: false, owner, seed: Math.random(), round, dead: false, wx: 0, wy: 0, wz: 0, eps: M.still, roof: Infinity, floor: -Infinity, lod, born: w.t, level: 9, mate: null, stop: Infinity, at: 0, ax: 0, ay: 0, az: 0, mist: 0, mistT: 1, wide: M.strand, joins: 0 };
      threads.push(T); return T;
    }

    /* A ROUND. `o`: the muzzle (x, y, z), the bore (ax, ay, az) and the gun's up (ux, uy, uz), the powder (q, grammes), the smoke
       (mg), what is on the muzzle (dev), how many threads the eye can use (strands), how long ago it was fired (age, s), how much
       thicker the cold's mist makes it at first and how long that lasts (mist, a share more; mistT, s), how far ahead the bore
       meets something solid (stop, m). `jets`: the gun's own openings where its model has them, else the device's; `extra`: more
       (the ejection port, the gas block), and what is not the round's own smoke has its amount with it (E, m2). */
    function shot(o     )       {
      const D = DEV[o.dev] || DEV.none, I = o.q * 1e-3 * M.vGas, smoke = M.kappa * o.smoke * 1e-3 * (1 - M.ooze), id = ++w.round;
      const heat = -M.dndT * o.q * 1750 / 1206;                       // m3 of index: about 1.75 kJ a gramme still in the gas as heat
      /* the gun's own right (up, across, ahead: the map's y runs to the right of its x) */
      const rx = o.uy * o.az - o.uz * o.ay, ry = o.uz * o.ax - o.ux * o.az, rz = o.ux * o.ay - o.uy * o.ax;
      const J        = (o.jets || jetsOf(o.dev)).concat(o.extra || []);
      /* too far off for its side jets to be told apart: their smoke goes with the largest */
      let main = 0, lump = 0; for (let i = 1; i < J.length; i++) if (J[i].E == null && J[i].smoke > J[main].smoke) main = i;
      const few = o.strands < 4; if (few) for (let i = 0; i < J.length; i++) if (i !== main && J[i].E == null && J[i].smoke < .2) lump += J[i].smoke;
      for (let i = 0; i < J.length; i++) {
        const j = J[i], own = j.E != null; if (few && i !== main && !own && j.smoke < .2) continue;
        const share = own ? .3 : j.smoke + (i === main ? lump : 0), strands = max(1, Math.round(o.strands * (share >= .5 ? 1 : .08 + .9 * share))), k0 = I * j.mom / M.C, x0 = j.r > 0 ? min(.08, max(.012, j.r / M.alpha)) : M.x0;
        const amount = own ? j.E  : smoke * share, warm = own ? 0 : heat * share, sp = j.sp != null ? j.sp : o.sp == null ? .5 : o.sp;
        const sx = o.x + o.ax * j.at[0] + rx * j.at[1] + o.ux * j.at[2], sy = o.y + o.ay * j.at[0] + ry * j.at[1] + o.uy * j.at[2], sz = o.z + o.az * j.at[0] + rz * j.at[1] + o.uz * j.at[2];
        const dx = o.ax * j.dir[0] + rx * j.dir[1] + o.ux * j.dir[2], dy = o.ay * j.dir[0] + ry * j.dir[1] + o.uy * j.dir[2], dz = o.az * j.dir[0] + rz * j.dir[1] + o.uz * j.dir[2];
        const stop = j.stop != null ? j.stop : j.dir[0] > .8 && o.stop ? o.stop : Infinity;
        /* two ways square to the jet, to open it by */
        let px = -dy, py = dx, pl = hypot(px, py); if (pl < .05) { px = 1; py = 0; pl = 1; } px /= pl; py /= pl;
        const qx = -dz * py, qy = dz * px, qz = dx * py - dy * px;
        const turn = Math.random() * TAU, n = o.strands < 3 ? 4 : o.strands < 6 || share < .2 ? 6 : 9, set           = [], at             = [], lot           = [], dr = w.drift, L = M.sheet;
        /* no two threads have the same smoke in them: a few have most of it (a jet mixes unevenly, by as much again and by half) */
        let lots = 0; for (let s = 0; s < strands; s++) lots += lot[s] = uneven(M.uneven);
        for (let s = 0; s < strands; s++) {
          const T = thread(9, o.id, id, o.strands), d = T.d;
          T.wide = min(.42, M.strand * sqrt(16 / strands)); T.stop = stop; T.ax = dx; T.ay = dy; T.az = dz; T.at = sx * dx + sy * dy + sz * dz + stop; if (!own) { T.mist = o.mist || 0; T.mistT = (o.mistT || 1) * (.7 + .8 * Math.random()); }
          const ph = turn + s * 2.39996, rho = strands < 2 ? 0 : sqrt((s + .5) / strands);
          let wa = 0, wb = 0, sum = 0, lump = 0;
          /* threads 0, 8, 16 stay to the end, 4, 12 till the third joining, 2, 6 till the second, the odd ones till the first */
          T.level = s % 8 === 0 ? 9 : s % 4 === 0 ? 2 : s % 2 === 0 ? 1 : 0; set.push(T); at.push([rho * Math.cos(ph), rho * Math.sin(ph)]);
          for (let k = 0; k < n; k++) {
            const f = k / (n - 1), a = k * S;
            /* a thread wanders across its jet from the tail to the front */
            wa += (Math.random() - .5) * .55; wb += (Math.random() - .5) * .55;
            const open = M.alpha * j.cone, r = rho * open, ea = (r * Math.cos(ph + wa) + wb * open * .6), eb = (r * Math.sin(ph + wa) + wa * open * .6);
            const g = .1 + .9 * Math.pow(f, .8) * (.86 + .28 * Math.random());   // how far this node goes, over how far the front does
            d[a + X] = sx; d[a + Y] = sy; d[a + Z] = sz; d[a + SG] = j.r > 0 ? max(.002, j.r * .7) : .006;
            d[a + DX] = dx + px * ea + qx * eb; d[a + DY] = dy + py * ea + qy * eb; d[a + DZ] = dz + qz * eb;
            d[a + GO] = x0; d[a + K] = k0 * g * g * g * g; d[a + W] = .28; d[a + VX] = d[a + VY] = d[a + VZ] = 0;
            /* more of it toward the front, thicker here and thinner there by turns (never one bead on a string), and none at the very end */
            lump = .65 * lump + (Math.random() - .5) * M.uneven; const m = (.35 + f) * exp(lump) * (k === n - 2 ? .4 : 1); sum += k < n - 1 ? m : 0; d[a + E] = k < n - 1 ? m : 0; d[a + H] = d[a + E];
            /* its place in the grain is its place in the air that takes it up, six tenths of a second on, against the wind's way so far:
               the sheets are the air's, and whatever smoke lies in the same air, this round's or the last one's, lies in the same
               sheets. (Each round had its own, and thirty rounds' laid over each other were an even grey.) */
            const go = sqrt(sqrt(x0 * x0 * x0 * x0 + 2.4 * d[a + K]));
            d[a + GX] = (sx + d[a + DX] * go - dr[0]) / L; d[a + GY] = (sy + d[a + DY] * go - dr[1]) / L; d[a + GZ] = (sz + d[a + DZ] * go - dr[2]) / L + w.t * .06;
            d[a + HX] = d[a + IX] = (sx - dr[0]) / L; d[a + HY] = d[a + IY] = (sy - dr[1]) / L; d[a + HZ] = d[a + IZ] = (sz - dr[2]) / L + w.t * .06; d[a + ST] = 0;
            d[a + SP] = sp; d[a + TR] = 3.2; d[a + BORN] = w.t - (o.age || 0);
          }
          for (let k = 0; k < n; k++) { const a = k * S; d[a + E] *= amount * lot[s] / lots / sum; d[a + H] *= warm * lot[s] / lots / sum; }
          T.n = n;
        }
        /* each joins the nearest of those that outlast it */
        for (let s = 0; s < strands; s++) { let best = Infinity; for (let q = 0; q < strands; q++) if (set[q].level > set[s].level) { const e = hypot(at[q][0] - at[s][0], at[q][1] - at[s][1]); if (e < best) { best = e; set[s].mate = set[q]; } } }
        balls.push({ x: sx, y: sy, z: sz, ax: dx, ay: dy, az: dz, go: x0, k: k0, t: w.t - (o.age || 0), round: id });
      }
      mark(o.x - 1, o.y - 1, o.x + 1, o.y + 1, o.z - .3); while (balls.length > 30) balls.shift();
      const G = guns.get(o.id); if (G) { G.left += M.kappa * o.smoke * 1e-3 * M.ooze * (D.slow || 1); G.shot = w.t; }
      if (o.age > 0) for (let i = threads.length - 1; i >= 0 && threads[i].round === id; i--) carry(threads[i], min(.05, o.age));
    }

    /* THE GUN ITSELF, told each picture: where its muzzle is and how it lies, and from where on it smoke and hot air leave.
       `src`: [metres back from the muzzle, metres over the bore, metres to the right, how many threads, the ring they
       leave from (m), smoke (m2/s), heat (W), what it is, how much thicker a mist makes it at first (a share more) and how long
       that lasts (s)], every one through the time since the last picture. A thread's last node rides on the gun until the air
       has it; the gun's own movement is put between, so a gun swung fast leaves a line. What leaves goes into the length
       between that node and the one before it, which the air is drawing out: as much smoke to the centimetre from its first
       moment. (Given to it all at once when it was let go, it was a white speck on the muzzle.) */
    function gun(id     , o     )       {
      let G = guns.get(id);
      if (!G) guns.set(id, G = { left: 0, shot: -9, at: w.t, lines: [], x: o.x, y: o.y, z: o.z, ax: o.ax, ay: o.ay, az: o.az, ux: o.ux, uy: o.uy, uz: o.uz });
      const dt = w.t - G.at; G.at = w.t;
      /* taken from one place to another in one go (a camera's cut, a man put somewhere): nothing between */
      if (hypot(o.x - G.x, o.y - G.y, o.z - G.z) > 1.2) { for (const L of G.lines) for (let i = 0; L && i < L.length; i++) if (L[i]) { L[i].held = false; L[i] = null; } Object.assign(G, { x: o.x, y: o.y, z: o.z, ax: o.ax, ay: o.ay, az: o.az, ux: o.ux, uy: o.uy, uz: o.uz }); }
      const rx = o.uy * o.az - o.uz * o.ay, ry = o.uz * o.ax - o.ux * o.az, rz = o.ux * o.ay - o.uy * o.ax;
      const rx0 = G.uy * G.az - G.uz * G.ay, ry0 = G.uz * G.ax - G.ux * G.az, rz0 = G.ux * G.ay - G.uy * G.ax;
      /* what is left in the bore after a round comes out over a third of a second */
      const out = G.left * (1 - exp(-max(0, dt) / M.oozeT)); G.left -= out;
      if (dt > 0 && dt < .5) for (let i = 0; i < o.src.length; i++) {
        const q = o.src[i], L = G.lines[i] || (G.lines[i] = []), n = q[3];
        const smoke = q[5] * dt + (i === 0 ? out : 0), heat = q[6] * dt, on = smoke > 1e-7 * n || heat > .004 * n;
        const p0 = [G.x - G.ax * q[0] + G.ux * q[1] - rx0 * q[2], G.y - G.ay * q[0] + G.uy * q[1] - ry0 * q[2], G.z - G.az * q[0] + G.uz * q[1] - rz0 * q[2]];
        const p1 = [o.x - o.ax * q[0] + o.ux * q[1] - rx * q[2], o.y - o.ay * q[0] + o.uy * q[1] - ry * q[2], o.z - o.az * q[0] + o.uz * q[1] - rz * q[2]];
        for (let s = n; s < L.length; s++) if (L[s]) { L[s] .held = false; L[s] = null; }        // (fewer than there were: seen from further off)
        const far = hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), adds = max(1, min(6, Math.round(max(dt / .026, far / .022))));
        for (let s = 0; s < n; s++) {
          let T                = L[s] || null;
          if (T && (T.dead || !on)) { if (!T.dead) T.held = false; T = L[s] = null; }
          if (!on) continue;
          /* each line's place wanders along the metal, and what it gives comes and goes: side by side and alike they were the teeth
             of a comb */
          const z = i > 0 ? T ? T.seed : .5 : 0, a = s / n * TAU + i * .7 + (z && 1.1 * Math.sin(w.t * (1.1 + 1.9 * z) + z * 41)), l = q[4] * (z ? .8 + .45 * Math.sin(w.t * (.8 + 1.3 * z) + z * 97) : 1), c = Math.cos(a) * l, v = Math.sin(a) * l;
          const some = z ? exp(1.15 * Math.sin(w.t * (2.3 + 3.7 * z) + z * 63) - .38) : 1;
          /* the ring faces ahead at the muzzle, and lies along the gun's flank elsewhere */
          const ox = i === 0 ? c * rx + v * o.ux : c * o.ax + v * .25 * rx, oy = i === 0 ? c * ry + v * o.uy : c * o.ay + v * .25 * ry, oz = i === 0 ? c * rz + v * o.uz : c * o.az + v * .25 * rz;
          if (!T) { T = L[s] = thread(48, id, 0, o.strands); T .held = true; for (let k = 0; k < 2; k++) put(T , p0[0] + ox, p0[1] + oy, p0[2] + oz, i, q[7]); }
          for (let k = 1; k <= adds; k++) {
            const f = k / adds, D = T .d, h = (T .n - 1) * S, b = h - S; T .mist = q[8] || 0; T .mistT = q[9] || 1;
            D[b + E] += smoke * some / n / adds; D[b + H] -= M.dndT * heat / n / adds / 1206;
            D[h + X] = p0[0] + (p1[0] - p0[0]) * f + ox; D[h + Y] = p0[1] + (p1[1] - p0[1]) * f + oy; D[h + Z] = p0[2] + (p1[2] - p0[2]) * f + oz;
            /* let go once the air has had the one before it a moment, and the next one held */
            if (w.t - D[b + BORN] >= .024 || adds > 1) { D[h + BORN] = w.t; put(T , D[h + X], D[h + Y], D[h + Z], i, q[7]); }
          }
        }
      }
      G.x = o.x; G.y = o.y; G.z = o.z; G.ax = o.ax; G.ay = o.ay; G.az = o.az; G.ux = o.ux; G.uy = o.uy; G.uz = o.uz;
    }
    /* a gun that is no longer told of: its lines are the air's */
    function release(id     )       { const G = guns.get(id); if (!G) return; for (const L of G.lines) for (const T of L || []) if (T) T.held = false; guns.delete(id); }
    /* how hard the rounds of the last second and a half have left the air here stirred (m2/s3) */
    function stirred(x        , y        , z        , own        )         {
      let e = 0;
      for (const b of balls) {
        if (b.k < 1.5 || b.round === own) continue;                         // (its own jet's stirring is in the jet's law)
        const px = x - b.x, py = y - b.y, pz = z - b.z, s = px * b.ax + py * b.ay + pz * b.az; if (s < -.15 || s > b.go + .1) continue;
        const c = .1 + M.alpha * max(0, s), r2 = px * px + py * py + pz * pz - s * s; if (r2 > 6 * c * c) continue;
        const t = max(.02, w.t - b.t); e += M.stir * sqrt(b.k) / (t * t * sqrt(t)) * exp(-r2 / (2 * c * c));
      }
      return min(e, 60);
    }
    /* a node laid at the end of a line, held by the gun until the next; a full line gives up every other node of its old part */
    function put(T        , x        , y        , z        , src        , sp        )       {
      if (T.n >= T.cap) thin(T); mark(x, y, x, y, z);
      const d = T.d, a = T.n * S; d.fill(0, a, a + S);
      d[a + X] = x; d[a + Y] = y; d[a + Z] = z; d[a + SG] = src ? .0034 : .0022; d[a + W] = M.rise * (.75 + .3 * Math.random());
      /* its place in the grain: the air's, which goes by with the wind and climbs */
      const dr = w.drift; d[a + GX] = (x - dr[0]) / M.sheet; d[a + GY] = (y - dr[1]) / M.sheet; d[a + GZ] = (z - dr[2] - M.rise * w.t) / M.sheet;
      d[a + HX] = d[a + IX] = d[a + GX]; d[a + HY] = d[a + IY] = d[a + GY]; d[a + HZ] = d[a + IZ] = (z - dr[2]) / M.sheet + w.t * .06;
      d[a + SP] = sp || 0; d[a + TR] = 2.6; d[a + BORN] = w.t; T.n++;
    }
    /* WHERE IT WAS. The grain of wide smoke is the air's own, and stands in it: what a drawing needs of each bit of smoke is how far
       it has been carried since a moment ago, so that its sheets go with it. A trace of that cannot be kept for ever: smoke in a
       swirl would be wound up like marbled paper, where in the air eddies too small to follow fold it afresh, and a second
       later nothing is left of the old folds. So a node keeps two, and by turns each is begun again from where the node now is,
       at the moment the picture gives that one no weight (w.mix). With each, where the eye was: the drawing's cuts are laid from there. */
    function renew(at        , e     )       {
      const L = M.sheet, dr = w.drift, up = w.t * .06, f = at === HX ? 0 : 3; w.from[f] = e.x - dr[0]; w.from[f + 1] = e.y - dr[1]; w.from[f + 2] = e.z - dr[2];
      for (const T of threads) { const d = T.d; for (let a = 0, m = T.n * S; a < m; a += S) { d[a + at] = (d[a] - dr[0]) / L; d[a + at + 1] = (d[a + 1] - dr[1]) / L; d[a + at + 2] = (d[a + 2] - dr[2]) / L + up; } }
      for (const h of hazes) { h.at3[f + 3] = (h.x - dr[0]) / L; h.at3[f + 4] = (h.y - dr[1]) / L; h.at3[f + 5] = (h.z - dr[2]) / L + up; }
    }
    function thin(T        )       {
      const d = T.d, old = floor(T.n * .7); let to = 1;
      for (let i = 1; i < T.n; i++) {
        if (i < old && i & 1) { const p = (to - 1) * S, a = i * S; d[p + E] += d[a + E]; d[p + H] += d[a + H]; continue; }
        if (to !== i) d.copyWithin(to * S, i * S, i * S + S); to++;
      }
      T.n = to;
    }

    /* the air carries a thread for dt seconds */
    function carry(T        , dt        )       {
      const d = T.d, held = T.held ? T.n - 1 : T.n, e3 = cbrt(T.eps), tl = M.tiles, t = w.t;
      const a0 = .48 * e3 * cbrt(tl[0]), a1 = .48 * e3 * cbrt(tl[1]), a2 = .48 * e3 * cbrt(tl[2]), dr = w.drift;
      const fr = w.frame, calm = exp(-dt * (.28 + 1.6 * e3)), rest = exp(-.7 * dt), pull = .12 * sqrt(T.eps / 1.5e-5);
      for (let i = 0; i < held; i++) {
        const a = i * S; let x = d[a], y = d[a + 1], z = d[a + 2], s = d[a + SG], ux = 0, uy = 0, uz = 0;
        /* the eddies' push changes slowly on old smoke: worked out in every picture for a quarter of a second, then in every
           other one, then in every fourth */
        const k = d[a + K], age = t - d[a + BORN], every = age < .25 ? 1 : age < .8 ? 2 : 4, fresh = every === 1 || (fr + i) % every === 0;
        if (k > 0) {
          const g = d[a + GO]; let g1 = sqrt(sqrt(g * g * g * g + 4 * k * dt)), dx = g1 - g; const U = dx / dt, b = M.alpha * g1;
          /* something solid ahead: up to it, and from there along it, outward from the jet's middle, most of its push spent */
          if (T.stop < Infinity) {
            const c = d[a + DX] * T.ax + d[a + DY] * T.ay + d[a + DZ] * T.az;
            if (c > .3 && g1 * c > T.stop) {
              dx = max(0, T.stop / c - g); const ex = d[a + DX] - c * T.ax, ey = d[a + DY] - c * T.ay, ez = d[a + DZ] - c * T.az, l = 1 / max(.02, hypot(ex, ey, ez));
              x += d[a + DX] * dx; y += d[a + DY] * dx; z += d[a + DZ] * dx; dx = 0;
              d[a + DX] = ex * l; d[a + DY] = ey * l; d[a + DZ] = ez * l; d[a + K] = k * .1; g1 = max(M.x0, M.alpha * T.stop);
            }
          }
          x += d[a + DX] * dx; y += d[a + DY] * dx; z += d[a + DZ] * dx; s += T.wide * M.alpha * dx;
          /* the jet's own eddies, about as long as it is wide, and slower as it slows */
          if (fresh && U > .25) { const L = .4 / b, m = M.swirl * min(U, 14); eddy(x * L + T.round * .37, y * L + t * .9, z * L); ux += EX * m; uy += EY * m; uz += EZ * m; }
          d[a + GO] = g1; if (U < .05) d[a + K] = 0;
        }
        /* the wind's eddies, carried along with it and slowly turning over; one no wider than the thread only shakes it */
        if (fresh) {
        const s1 = TAU * s, f0 = a0 * exp(-.5 * (s1 / tl[0]) * (s1 / tl[0])), f1 = a1 * exp(-.5 * (s1 / tl[1]) * (s1 / tl[1])), f2 = a2 * exp(-.5 * (s1 / tl[2]) * (s1 / tl[2]));
        eddy((x - dr[0]) / tl[0] + t * a0 * .13, (y - dr[1]) / tl[0], (z - dr[2]) / tl[0]); ux += EX * f0; uy += EY * f0; uz += EZ * f0;
        eddy((x - dr[0]) / tl[1], (y - dr[1]) / tl[1] + t * a1 * .4, (z - dr[2]) / tl[1] + .3); ux += EX * f1; uy += EY * f1; uz += EZ * f1;
        if (f2 > .004) { eddy((x - dr[0]) / tl[2] + .6, (y - dr[1]) / tl[2], (z - dr[2]) / tl[2] + t * a2 * 1.2); ux += EX * f2; uy += EY * f2; uz += EZ * f2; }
        /* hot air climbing breaks into eddies of its own a hand's breadth up */
        const r = d[a + W];
        if (r > .01 && !(k > 0)) { const q = min(1, max(0, (age * M.rise - .06) / .24)) * r * .55; if (q > .004) { eddy(x / .3 + T.round * .1, y / .3 + .4, (z - t * .2) / .3); ux += EX * q; uy += EY * q; uz += EZ * q * .6; } }
        d[a + VX] = ux; d[a + VY] = uy; d[a + VZ] = uz;
        } else { ux = d[a + VX]; uy = d[a + VY]; uz = d[a + VZ]; }
        x += (ux + T.wx) * dt; y += (uy + T.wy) * dt; z += (uz + T.wz + d[a + W]) * dt; d[a + W] *= calm; d[a + ST] *= rest;
        /* (Richardson) and the eddies too small to be followed widen it, where there are any so small */
        const l = min(s, M.fine); s = min(sqrt(s * s + 2 * M.rich * e3 * l * cbrt(l) * dt), s * exp(min(3, pull * dt)));
        if (z < T.floor + .4 * s) z = T.floor + .4 * s;
        if (z > T.roof - .3 * s) { z = T.roof - .3 * s; d[a + W] = 0; }
        if (T.stop < Infinity) { const q = x * T.ax + y * T.ay + z * T.az - T.at + .4 * min(s, .1); if (q > 0) { x -= q * T.ax; y -= q * T.ay; z -= q * T.az; } }
        d[a] = x; d[a + 1] = y; d[a + 2] = z; d[a + SG] = s;
      }
    }

    /* A BODY GOING THROUGH IT (body-air.ts, when the air has any: air.body). What it pushes aside, draws after it and turns over
       takes each point of a thread along; and where it leaves the air churned harder than the wind has it, the thread is torn
       and widened as by a wind that strong. */
    /* A thread's nodes are a hand's breadth or two apart, and a swirl is no wider: where one is being pushed about, a node is put
       halfway between two that have come far apart, on the curve through their neighbours, with half the smoke that lay
       between them. (It joins no other after that.) */
    function finer(T        , B     )       {
      let d = T.d; if (T.n < 2 || T.n >= M.most) return;
      for (let i = T.n - 2; i >= 0; i--) {
        const a = i * S, b = a + S, l = hypot(d[b] - d[a], d[b + 1] - d[a + 1], d[b + 2] - d[a + 2]); if (l < max(M.split, .8 * d[a + SG]) * 1.6 || d[a + K] > 0) continue;
        if (!B.at(.5 * (d[a] + d[b]), .5 * (d[a + 1] + d[b + 1]), .5 * (d[a + 2] + d[b + 2])) || B.vx * B.vx + B.vy * B.vy + B.vz * B.vz < .02) continue;
        if (T.n >= T.cap) { if (T.cap >= M.most) return; const F = take(min(M.most, T.cap * 2)); F.set(d.subarray(0, T.n * S)); give(T); T.cap = min(M.most, T.cap * 2); T.d = d = F; }
        d.copyWithin(b + S, b, T.n * S); T.n++;
        const p = i > 0 ? a - S : a, q = i + 3 < T.n ? b + S + S : b + S, c = b + S;
        for (let k = 0; k < S; k++) d[b + k] = .5 * (d[a + k] + d[c + k]);
        for (let k = 0; k < 3; k++) d[b + k] = .5625 * (d[a + k] + d[c + k]) - .0625 * (d[p + k] + d[q + k]);
        d[b + E] = d[a + E] = .5 * d[a + E]; d[b + H] = d[a + H] = .5 * d[a + H];
        T.level = 9; T.mate = null; if (T.n >= M.most) return;
      }
    }
    const BOX = [0, 0, 0, 0, 0, 0];
    function shoved(T        , h        , B     )       {
      const d = T.d, m = (T.held ? T.n - 1 : T.n) * S; if (m <= 0) return;
      let x0 = d[0], x1 = x0, y0 = d[1], y1 = y0, z0 = d[2], z1 = z0;
      for (let a = S; a < m; a += S) { const x = d[a], y = d[a + 1], z = d[a + 2]; if (x < x0) x0 = x; else if (x > x1) x1 = x; if (y < y0) y0 = y; else if (y > y1) y1 = y; if (z < z0) z0 = z; else if (z > z1) z1 = z; }
      const b = BOX; if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (z0 < b[2]) b[2] = z0; if (x1 > b[3]) b[3] = x1; if (y1 > b[4]) b[4] = y1; if (z1 > b[5]) b[5] = z1;
      if (laying) mark(x0, y0, x1, y1, z0);
      if (!B.near(x0, y0, z0, x1, y1, z1)) { T.told = -1; return; }
      /* its turn to ask, or it goes on as it was last told: a sixtieth of a second ago the air was much the same */
      const due = T.told !== m || h > .02 || (T.turn + w.frame) % w.every === 0; w.wants += .6 * m / S;
      if (due && !T.held && w.nodes < M.cap * .7) { const was = T.n; finer(T, B); if (T.n !== was) { T.told = -1; w.wants -= .6 * m / S; return shoved(T, h, B); } }
      const dr = w.drift, t0 = M.tiles[1], t1 = M.tiles[2], c0 = .48 * cbrt(t0), c1 = .48 * cbrt(t1);
      /* (its nodes lie closer together than most of what moves the air is wide: every other one asks, and one between two who
         were told much the same goes with them both) */
      const V = T.push || (T.push = new Float32Array((M.most + 2) * 4)), n = m / S, ask = (i        )       => { const a = i * S, o = i * 4; if (B.at(d[a], d[a + 1], d[a + 2])) { V[o] = B.vx; V[o + 1] = B.vy; V[o + 2] = B.vz; V[o + 3] = B.eps; } else V[o] = V[o + 1] = V[o + 2] = V[o + 3] = 0; };
      if (due) for (let i = 0; i < n; i += 2) ask(i);
      if (due) for (let i = 1; i < n; i += 2) {
        const o = i * 4, p = o - 4, q = o + 4; if (i + 1 >= n || abs(V[p] - V[q]) + abs(V[p + 1] - V[q + 1]) + abs(V[p + 2] - V[q + 2]) > M.alike) ask(i); else for (let k = 0; k < 4; k++) V[o + k] = .5 * (V[p + k] + V[q + k]);
      }
      T.told = m;
      for (let a = 0, o = 0; a < m; a += S, o += 4) {
        const x = d[a], y = d[a + 1], z = d[a + 2]; let ux = V[o], uy = V[o + 1], uz = V[o + 2]; const e = V[o + 3]; if (!ux && !uy && !uz && !e) continue;
        if (e > d[a + ST]) d[a + ST] = e;
        if (e > 2 * T.eps) {
          const e3 = cbrt(e), f0 = e3 * c0, f1 = e3 * c1, s = d[a + SG], l = min(s, M.fine);
          eddy((x - dr[0]) / t0, (y - dr[1]) / t0 + .5, (z - dr[2]) / t0 + w.t * f0 * .4); ux += EX * f0; uy += EY * f0; uz += EZ * f0;
          eddy((x - dr[0]) / t1 + .3, (y - dr[1]) / t1, (z - dr[2]) / t1 + w.t * f1); ux += EX * f1; uy += EY * f1; uz += EZ * f1;
          d[a + SG] = sqrt(s * s + 2 * M.rich * e3 * l * cbrt(l) * h);
        }
        d[a] = x + ux * h; d[a + 1] = y + uy * h; d[a + 2] = min(T.roof - .3 * d[a + SG], max(T.floor + .4 * d[a + SG], z + uz * h));
      }
    }

    /* A PICTURE'S STEP. `air`: wind(x, y, z) leaves [x, y, z] m/s, stir (m2/s3), the roof's height and the ground's. */
    function step(dt        , air     )       {
      if (!(dt > 0)) return;
      const t0 = performance.now(), n = dt > .034 ? min(4, Math.ceil(dt / .025)) : 1, h = min(dt, .2) / n;
      for (let q = 0; q < n; q++) {
        w.t += h; w.frame++; laying = (w.frame & 3) === 0; if (laying) { spots.clear(); for (const c of hazes) mark(c.x - c.s, c.y - c.s, c.x + c.s, c.y + c.s, c.z - c.s); } w.every = min(3, max(1, Math.ceil(w.wants / M.asks))); w.wants = 0;
        { const c = w.t / M.keep, b = c - h / M.keep, none = !threads.length && !hazes.length; if (none || floor(c) !== floor(b)) renew(HX, air); if (none || floor(c + .5) !== floor(b + .5)) renew(IX, air); }
        const A = air.at(air.x, air.y, air.z); w.drift[0] += A.wx * h; w.drift[1] += A.wy * h; w.drift[2] += A.wz * h;
        /* the next round through the smoke of the last (Darwin's drift): once for each node, as the ball goes by it */
        for (const b of balls) {
          const g1 = sqrt(sqrt(b.go * b.go * b.go * b.go + 4 * b.k * h));
          if (b.k > 1.5 && w.t - b.t < .25) for (const T of threads) {
            if (T.round === b.round) continue;
            const d = T.d, m = T.held ? T.n - 1 : T.n;
            for (let i = 0; i < m; i++) {
              const a = i * S, x = d[a] - b.x, y = d[a + 1] - b.y, z = d[a + 2] - b.z, s = x * b.ax + y * b.ay + z * b.az;
              if (s < b.go - M.x0 || s >= g1 - M.x0) continue;
              const c = M.alpha * s + .03, r2 = x * x + y * y + z * z - s * s; if (r2 > 5 * c * c) continue;
              const f = exp(-r2 / (c * c)), u = .85 * c * f, v = .4 * f;
              d[a] += b.ax * u + (x - b.ax * s) * v; d[a + 1] += b.ay * u + (y - b.ay * s) * v; d[a + 2] += b.az * u + (z - b.az * s) * v;
            }
          }
          b.go = g1;
        }
        /* the air a round has been through goes off with the wind, stirring less and less */
        for (const b of balls) if (w.t - b.t > .04) { b.x += A.wx * h; b.y += A.wy * h; b.z += A.wz * h; }
        for (let i = balls.length - 1; i >= 0; i--) if (w.t - balls[i].t > 1.4) balls.splice(i, 1);
        let nodes = 0; BOX[0] = BOX[1] = BOX[2] = 1e9; BOX[3] = BOX[4] = BOX[5] = -1e9;
        for (const T of threads) {
          if (T.n > 0 && (w.t - T.born < .3 || T.held || (w.frame + (T.seed * 64 | 0) & 1) === 0)) {
            const m = (T.n >> 1) * S, B = air.at(T.d[m], T.d[m + 1], T.d[m + 2]);
            T.wx = B.wx; T.wy = B.wy; T.wz = B.wz; T.eps = B.eps + stirred(T.d[m], T.d[m + 1], T.d[m + 2], T.round); T.roof = B.roof; T.floor = B.floor;
          }
          carry(T, h); if (air.body) shoved(T, h, air.body); nodes += T.n;
        }
        w.nodes = nodes;
      }
      /* THREADS THAT HAVE COME TO LIE OVER EACH OTHER join, over a third of a second, a node at a time: the one that is left
         has the smoke of both, at the place that balances them (both exactly), and is a thread still, not a tube as wide as the
         gap was: how far a round's smoke has spread is how far apart its threads are, and joined ones made as wide as that were
         a fog with nothing in it for a man to disturb */
      const press = max(1, w.nodes / 2600), part = 1 - exp(-min(dt, .2) / .12);
      for (const T of threads) {
        if (T.level > 2 || !T.mate) continue;
        if (!T.joins) { if ((w.t - T.born) * press < M.merge[T.level]) continue; T.joins = w.t; }
        let R         = T.mate; while (R.dead && R.mate) R = R.mate; if (R.dead || R.n !== T.n) { T.level = 9; T.mate = null; continue; }
        T.mate = R; const last = w.t - T.joins > .42, A = T.d, B = R.d;
        for (let i = 0; i < T.n; i++) {
          const a = i * S, g = last ? 1 : part, e = A[a + E] * g, all = B[a + E] + e, f = i < T.n - 1 ? (all > 0 ? e / all : 0) : last ? .5 : g * .5;
          const dx = A[a] - B[a], dy = A[a + 1] - B[a + 1], dz = A[a + 2] - B[a + 2], sb = B[a + SG], sa = A[a + SG];
          B[a + SG] = sqrt(sb * sb * (1 - f) + sa * sa * f + M.loose * f * (1 - f) * (dx * dx + dy * dy + dz * dz) / 3);
          B[a] += dx * f; B[a + 1] += dy * f; B[a + 2] += dz * f;
          B[a + E] += e; A[a + E] -= e; const q = A[a + H] * g; B[a + H] += q; A[a + H] -= q;
        }
        if (last) T.n = 0;
      }
      /* what has thinned past seeing is let go: a line's from its old end; a round's thread joins its neighbour while it has one, and
         goes whole when it has none (sooner when there are very many) */
      const thinnest = M.gone * .4 * max(1, Math.pow(w.nodes / M.many, 3));
      for (let i = threads.length - 1; i >= 0; i--) {
        const T = threads[i], d = T.d, least = T.round && !T.mate ? thinnest : M.gone; let drop = 0;
        while (drop < T.n - (T.held ? 1 : 0)) {
          const a = drop * S, b = a + S, s = d[a + SG], l = drop < T.n - 1 ? hypot(d[b] - d[a], d[b + 1] - d[a + 1], d[b + 2] - d[a + 2]) : 0;
          const thick = d[a + E] / (max(l, 1.5 * s) * s * 2.5066), bent = Math.abs(d[a + H]) / (s * s * s * 6);
          if (thick > least || bent > 4e-6 || w.t - d[a + BORN] < .1 && drop < T.n - 1 && T.round) break;
          drop++;
        }
        if (T.round && T.mate && T.level < 3 && T.n > 1 && drop >= T.n - 1) { if (!T.joins) T.joins = w.t; continue; }
        if (T.round ? drop >= T.n - 1 && T.n > 1 : drop > 0) veil(T, T.round ? T.n - 1 : drop);
        if (T.round ? drop >= T.n - 1 : drop > 0) { if (T.round) T.n = 0; else { d.copyWithin(0, drop * S, T.n * S); T.n -= drop; } }
        if (T.n < 1 || T.n < 2 && !T.held) { T.dead = true; give(T); threads[i] = threads[threads.length - 1]; threads.pop(); }
      }
      clouds(min(dt, .2), air); w.box = BOX[0] < BOX[3] ? BOX : null;                        // (where any of it is, for whoever asks what goes near it)
      for (const [id, G] of guns) if (w.t - G.at > 4) release(id);
      w.ms = performance.now() - t0;
    }

    /* THE HAZE. The first n nodes of a thread go to the nearest cloud of it that reaches them, or begin one: the sum of the
       smoke, the point that balances it and how wide it lies are kept, whatever joins */
    function veil(T        , n        )       {
      const d = T.d; let m = 0, x = 0, y = 0, z = 0, q = 0, sp = 0;
      for (let i = 0; i < n; i++) { const a = i * S, e = d[a + E]; if (!(e > 0)) continue; m += e; x += e * d[a]; y += e * d[a + 1]; z += e * d[a + 2]; sp += e * d[a + SP]; q += e * (d[a] * d[a] + d[a + 1] * d[a + 1] + d[a + 2] * d[a + 2] + 3 * d[a + SG] * d[a + SG]); }
      if (!(m > 2e-6)) return;
      x /= m; y /= m; z /= m; sp /= m; const s = max(.03, sqrt(max(0, q / m - x * x - y * y - z * z) / 3));
      let to              = null, best = Infinity;
      for (const h of hazes) {
        if (h.roof !== T.roof || Math.abs(h.floor - T.floor) > 1.2 || (h.sp > .75) !== (sp > .75)) continue;
        const r = hypot(x - h.x, y - h.y, z - h.z) / (1.6 * max(h.s, s) + .25); if (r < best) { best = r; to = h; }
      }
      if (to && (best < 1 || hazes.length >= M.veils)) {
        const h = to, all = h.E + m, f = m / all, dx = x - h.x, dy = y - h.y, dz = z - h.z;
        h.s = sqrt(h.s * h.s * (1 - f) + s * s * f + f * (1 - f) * (dx * dx + dy * dy + dz * dz) / 3); h.x += dx * f; h.y += dy * f; h.z += dz * f; const p = dx * f / M.sheet, o = dy * f / M.sheet, u = dz * f / M.sheet; for (const k of [0, 3, 6]) { h.at3[k] += p; h.at3[k + 1] += o; h.at3[k + 2] += u; } h.sp += (sp - h.sp) * f; h.E = all; h.at = w.t;
      } else { const gx = (x - w.drift[0]) / M.sheet, gy = (y - w.drift[1]) / M.sheet, gz = (z - w.drift[2]) / M.sheet + w.t * .06; hazes.push({ x, y, z, s, E: m, at3: [gx, gy, gz, gx, gy, gz, gx, gy, gz], turn: gx, eps: T.eps, at: w.t, sp, roof: T.roof, floor: T.floor, box: null }); }
    }
    const PI6 = Math.PI / 3;
    function clouds(dt        , air     )       {
      for (let i = hazes.length - 1; i >= 0; i--) {
        const h = hazes[i], A = air.at(h.x, h.y, h.z), e3 = cbrt(A.eps); h.roof = A.roof; h.floor = A.floor; h.box = A.box || null; h.eps = A.eps;
        h.x += A.wx * dt; h.y += A.wy * dt; h.z += (A.wz + (A.roof < Infinity ? .02 : 0)) * dt;
        if (h.x < BOX[0]) BOX[0] = h.x; if (h.y < BOX[1]) BOX[1] = h.y; if (h.z < BOX[2]) BOX[2] = h.z; if (h.x > BOX[3]) BOX[3] = h.x; if (h.y > BOX[4]) BOX[4] = h.y; if (h.z > BOX[5]) BOX[5] = h.z;
        const B = air.body, q = .7 * h.s;                                                    // (a body through a cloud of it: the mean of what it does to six places in it)
        if (B && B.near(h.x - q, h.y - q, h.z - q, h.x + q, h.y + q, h.z + q)) { let ux = 0, uy = 0; for (let k = 0; k < 6; k++) { const c = k * PI6; if (B.at(h.x + q * Math.cos(c), h.y + q * Math.sin(c), h.z)) { ux += B.vx; uy += B.vy; } } h.x += ux * dt / 6; h.y += uy * dt / 6; }
        h.s = sqrt(h.s * h.s + 2 * M.rich * e3 * h.s * cbrt(h.s) * dt);
        /* a room holds it: no wider than fills it, and inside its walls */
        const b = h.box; if (b) {
          const wx = b[2] - b[0], wy = b[3] - b[1], wz = min(4, h.roof - h.floor), most = .3 * cbrt(wx * wy * wz), k = min(1, h.s / most);
          h.s = min(h.s, most); h.E *= exp(-dt / M.air);
          const px = min(.5 * wx, .3 * wx * k + .1), py = min(.5 * wy, .3 * wy * k + .1);
          h.x = min(b[2] - px, max(b[0] + px, h.x)); h.y = min(b[3] - py, max(b[1] + py, h.y)); h.z = min(h.roof - .28 * wz * k, max(h.floor + .28 * wz * k, h.z));
        } else if (h.z < h.floor + .5 * h.s) h.z = h.floor + .5 * h.s;
        h.at3[2] += .06 * dt;
        if (h.E < M.veil * TAU * h.s * h.s && w.t - h.at > 3) {   // (the first of a round to thin waits for the rest)
          hazes[i] = hazes[hazes.length - 1]; hazes.pop(); }
      }
    }

    /* how far a bit of smoke this wide has been carried since it was at A[a] (tiles of the grain), no farther than its leash; what is
       over is forgotten: it was a little nearer then */
    const D3 = [0, 0, 0];
    function carried(A     , a        , x        , y        , z        , s        )       {
      const far = M.leash * s / M.sheet, l = sqrt((D3[0] = x - A[a]) ** 2 + (D3[1] = y - A[a + 1]) ** 2 + (D3[2] = z - A[a + 2]) ** 2); if (l <= far) return;
      const k = far / l; D3[0] *= k; D3[1] *= k; D3[2] *= k; A[a] = x - D3[0]; A[a + 1] = y - D3[1]; A[a + 2] = z - D3[2];
    }
    /* for the drawing of it: how much of the second trace is seen, the rest the first; where an eye is in the grain (whole pairs of tiles off); and
       how far along its look it is past where each trace's cuts are laid from (m) */
    function seen(v     , e          , F          )       {
      const L = M.sheet, dr = w.drift, f = w.from, x = e[0] - dr[0], y = e[1] - dr[1], z = e[2] - dr[2], A = ASKEW, o = (k        ) => { const q = A[k] * x / L + A[k + 1] * y / L + A[k + 2] * (z / L + w.t * .06); return q - 2 * floor(q / 2); };
      v.mix = w.mix; v.place = [o(0), o(3), o(6)]; v.cuts = [0, 3].map(k => (x - f[k]) * F[0] + (y - f[k + 1]) * F[1] + (z - f[k + 2]) * F[2]).concat(M.cut);
    }
    /* the nodes as the card takes them: twenty numbers each, a thread's last with nothing after it */
    function pack(out              , limit        )         {
      /* (the grain repeats each tile, so whole tiles are taken off its places: a half-precision picture is to hold them) */
      const O = w.tile, f0 = threads.length ? threads[0].d : null, h0 = hazes[0]; if (f0 && threads[0].n) { O[0] = floor(f0[GX]); O[1] = floor(f0[GY]); O[2] = floor(f0[GZ]); } else if (h0) { O[0] = floor(h0.at3[0]); O[1] = floor(h0.at3[1]); O[2] = floor(h0.at3[2]); }
      let n = 0; w.mix = .5 + .5 * Math.cos(TAU * w.t / M.keep); const L = M.sheet, dr = w.drift, up = w.t * .06;
      for (const T of threads) {
        if (T.n < 2) continue; if (n + T.n > limit) break;
        const d = T.d; let was = 0;
        for (let i = 0; i < T.n; i++, n++) {
          const a = i * S, o = n * 20, last = i === T.n - 1, fog = T.mist > 0 ? 1 + T.mist * min(1, max(0, 2 - 2 * (w.t - d[a + BORN]) / T.mistT)) : 1;
          out[o] = d[a]; out[o + 1] = d[a + 1]; out[o + 2] = d[a + 2]; out[o + 3] = d[a + SG];
          out[o + 4] = d[a + GX] - O[0]; out[o + 5] = d[a + GY] - O[1]; out[o + 6] = d[a + GZ] - O[2];
          /* (a jet's own rush is not counted: in its first hundredths of a second one side of it has gone a metre and the next hardly any, and
             the sheets between were drawn as thin skins about it, like bubbles. They go with it once it has slowed to a drift) */
          const go = d[a + GO], U = d[a + K] > 0 ? d[a + K] / (go * go * go) : 0;
          const x = (d[a] - dr[0]) / L, y = (d[a + 1] - dr[1]) / L, z = (d[a + 2] - dr[2]) / L + up, s = d[a + SG] / (1 + U * U / 1.5);
          carried(d, a + HX, x, y, z, s); out[o + 12] = D3[0]; out[o + 13] = D3[1]; out[o + 14] = D3[2]; out[o + 15] = 0;
          carried(d, a + IX, x, y, z, s); out[o + 16] = D3[0]; out[o + 17] = D3[1]; out[o + 18] = D3[2];
          /* the grain a half-width spans: a line a centimetre wide shows sheets of 2 mm, one ten times as wide sheets of 6 (it
             has been folded as it widened, not blown up like a picture) */
          /* (and never fewer of them across the line than half as many again as lie along it: what flows is drawn out the way it
             goes. The slow tail of a jet, its grain still packed close, looked like fur) */
          let r = was; if (!last) { const b = a + S, u = d[b] - d[a], v = d[b + 1] - d[a + 1], q = d[b + 2] - d[a + 2], g = d[b + GX] - d[a + GX], h = d[b + GY] - d[a + GY], k = d[b + GZ] - d[a + GZ]; r = sqrt((g * g + h * h + k * k) / (u * u + v * v + q * q + 1e-6)); }
          out[o + 7] = max(sqrt(d[a + SG]), min(1.2, M.along * (i ? .5 * (r + was) : r) * d[a + SG]));
          /* (and a line drawn out to twice its length or more has none of it left to show: its sheets are along it now, and it is smooth) */
          out[o + 19] = min(1, max(0, 2.2 * r * L - .3)); was = r;
          out[o + 8] = last ? 0 : d[a + E] * fog; out[o + 9] = last ? 0 : d[a + H]; out[o + 10] = d[a + SP];
          /* (how torn it shows: a picture is open for a sixtieth of a second, and gas faster than some 6 m/s is smeared past its own
             sheets in that; and what a body has just churned is mixed evener than what hangs) */
          out[o + 11] = d[a + TR] * (1 + (M.torn - 1) * (1 - exp(-(w.t - d[a + BORN]) / M.tornT))) / ((1 + U * U / 36) * (1 + .5 * cbrt(d[a + ST])));
        }
      }
      /* a cloud of haze is a short thread, as long as it is wide, lying across */
      for (const h of hazes) {
        if (n + 2 > limit) break; const a = h.turn, l = .7 * h.s, c = Math.cos(a) * l, v = Math.sin(a) * l, g = sqrt(h.s), A = h.at3, hx = (h.x - dr[0]) / L, hy = (h.y - dr[1]) / L, hz = (h.z - dr[2]) / L + up;
        carried(A, 3, hx, hy, hz, h.s); const E0 = D3.slice(); carried(A, 6, hx, hy, hz, h.s);
        for (let k = 0; k < 2; k++, n++) {
          const o = n * 20, q = k ? 1 : -1, x = c * q / M.sheet - O[0], y = v * q / M.sheet - O[1]; out[o] = h.x + c * q; out[o + 1] = h.y + v * q; out[o + 2] = h.z; out[o + 3] = h.s;
          out[o + 4] = A[0] + x; out[o + 5] = A[1] + y; out[o + 6] = A[2] - O[2]; for (let j = 0; j < 3; j++) { out[o + 12 + j] = E0[j]; out[o + 16 + j] = D3[j]; } out[o + 15] = out[o + 19] = 1; out[o + 7] = g; out[o + 8] = k ? 0 : h.E; out[o + 9] = 0; out[o + 10] = h.sp; out[o + 11] = 3;
        }
      }
      return n;
    }
    /* what there is, for a measure or a drawing from above: each thread's nodes */
    function list()        {
      const L        = [];
      for (const T of threads) for (let i = 0; i < T.n - (T.held ? 1 : 0); i++) { const a = i * S, d = T.d; L.push({ id: T.seed.toFixed(9) + ':' + d[a + DX].toFixed(5) + ':' + d[a + DZ].toFixed(5) + ':' + d[a + BORN].toFixed(4), x: d[a], y: d[a + 1], z: d[a + 2], s: d[a + SG], E: d[a + E], round: T.round, owner: T.owner, lod: T.lod, jet: d[a + K] > 0, born: d[a + BORN] }); }
      return L;
    }
    function clear()       { for (const T of threads) { T.dead = true; give(T); } threads.length = 0; balls.length = 0; hazes.length = 0; guns.clear(); spots.clear(); w.nodes = w.t = w.frame = w.round = 0; w.drift[0] = w.drift[1] = w.drift[2] = 0; }
    Object.assign(w, { shot, gun, release, step, pack, seen, list, clear, lowest });
    return w;
  }

  root.CinderGunGas = { ASKEW, model: M, DEV, deviceOf, jetsOf, world, eddies, grain, grainStep, GN, STRIDE: 20,
    /* a round's smoke (mg) from its powder (g) and what kind of arm fires it */
    smokeOf: (q        , small         ) => M.perG * q + (small ? M.primer : 0) };
  if (typeof module !== 'undefined') module.exports = root.CinderGunGas;
})(typeof globalThis !== 'undefined' ? globalThis : this);
