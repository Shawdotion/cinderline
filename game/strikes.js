/* GENERATED from src/strikes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* strikes.ts (Sparks): what a strike throws off, by what was struck, how hard, and from which way.

   WHAT DECIDES IT. The battle already says what was struck, where, at what moment, by what, and with how much energy left. From
   that come two things. HOW LARGE it is: a crater holds as many joules as it has cubic centimetres of its material broken, so its
   width goes as the cube root of the energy, s = (E / 1,700 J)^(1/3), one for a rifle's 5.56, 2.1 for a .50, 4 and over for a
   cannon's shell. HOW FAST it leaves: that is the material's own, sqrt(strength / density), the same for a small crater as for a
   large one. So a heavier round throws the same speeds in larger pieces, and since a larger piece is slowed over a longer way
   (sparks.ts, L), they go further and higher. That is the whole of why a .50 in the dirt stands two metres high and a rifle one.

   WHICH WAY. What breaks loose first goes fastest, in a narrow jet out of the hole along the face's own outward way; what follows is
   pushed aside by the round and leaves in a low skirt round it, near the face. A round that comes in at a slant carries all of it
   along the way it was going, the harder the face the more (off a steel plate the splash goes along the plate).

   WHAT, by the material:
     earth       a spike of dust, crumbs and a few clods, a low skirt; wet earth hardly any dust and more clods; sand finer and
                 more of it; turf its shreds; snow its powder and lumps
     water       a column and a crown, and the drops coming down again
     masonry     dust in a jet and a skirt over the face, chips, a few sparks off anything hard, and crumbs running out of the hole
                 for a second after
     steel       nothing of the plate's own to speak of, but the round's: its metal splashed out flat along the face, white hot,
                 and longer sparks of steel that burst as they burn
     wood        splinters, pale chips and a little dust, no spark
     glass       glitter;    a sandbag its sand, and then what runs out of the hole;    board its white dust;    cloth lint
     a tracer    whatever it strikes: its burning compound breaks up and goes on burning, in its own colour

   A BURST is the same laws at another size (burst.ts has its charge, its fireball, its crater and its reach): its sparks and
   burning crumbs, the earth's grains, the light it throws.

   Every number that is not a sum is an estimate by eye against footage. The battle never reads any of this.

     CinderStrikes.face(o)  ground(o)  water(o)  burst(b, t)  wreck(...)  cookOff(...)  fall(...)  lights(push) */
(function () {
  'use strict';
  const root      = typeof window !== 'undefined' ? window : globalThis;
  const S      = root.CinderSparks; if (!S) return;
  const max = Math.max, min = Math.min, hypot = Math.hypot, sqrt = Math.sqrt, exp = Math.exp;
  const clamp = (v        , a        , b        )         => max(a, min(b, v));

  const M      = {
    on: true,
    fine: 18,                      // points of the picture to a metre where a strike has all its grains; fewer below that, by as much
    least: .2,                     // and the fewest it ever has, of them all
    seen: .01,                     // the least of a lamp's light that is worth lighting it for: so much of white, half a metre from it
    stats: { strikes: 0, bursts: 0, lights: 0 },
  };
  const GL = ()      => root.CinderGL;
  const on = ()          => M.on && S.model.on && !!(GL() && GL().internal);

  /* ---- the strike in hand ---------------------------------------------------------------------------------------------------- */
  /* where, when, the face's outward way, the part of the round's own way that lies along the face (as long as the slant's sine),
     the air's motion there, what lies under it, and how many of its grains can be seen from here */
  const Q      = { x: 0, y: 0, z: 0, t: 0, nx: 0, ny: 0, nz: 1, gx: 0, gy: 0, gz: 0, wx: 0, wy: 0, floor: null, few: 1, head: 1 };
  /* points of the picture to a metre, there */
  function closeUp(x        , y        , z        )         {
    const I = GL().internal, P = I.POV; if (!P || !P.on || !P.eye) return ((I.view && I.view.k) || 10) * (I.dpr || 1);
    return (P.focalPx || 800) / max(.3, hypot(x - P.eye.x, y - P.eye.y, z - P.eye.z));
  }
  /* the floor under a point of a wall: the ground, or the highest top of anything solid that is under it */
  function floorUnder(x        , y        , z        )         {
    const I = GL().internal, sim = root.sim; let g = sim && sim.heightAt ? sim.heightAt(x, y) || 0 : 0;
    if (I.boxesNear && z - g > .3) for (const b of I.boxesNear(x, y, .05)) {
      const top = b.z + b.h; if (top <= g || top > z + .01) continue;
      const dx = x - b.x, dy = y - b.y, u = b.yaw ? dx * b.yc + dy * b.ys : dx, w = b.yaw ? -dx * b.ys + dy * b.yc : dy;
      if (Math.abs(u) <= b.w / 2 && Math.abs(w) <= b.d / 2) g = top;
    }
    return g;
  }
  function take(o     , onGround         )       {
    const sim = root.sim, n = o.n || [0, 0, 1], v = o.v || [0, 0, -1], l = hypot(v[0], v[1], v[2]) || 1, a = v[0] / l, b = v[1] / l, c = v[2] / l;
    const in_ = a * n[0] + b * n[1] + c * n[2];
    Q.x = o.x; Q.y = o.y; Q.z = o.z; Q.t = o.t; Q.nx = n[0]; Q.ny = n[1]; Q.nz = n[2]; Q.head = min(1, Math.abs(in_));
    Q.gx = a - n[0] * in_; Q.gy = b - n[1] * in_; Q.gz = c - n[2] * in_;
    const w = sim && sim.windAt ? sim.windAt(o.x, o.y, .3, sim.time) : sim && sim.wind; Q.wx = w && w.x || 0; Q.wy = w && w.y || 0;
    Q.few = clamp(closeUp(o.x, o.y, o.z) / M.fine, M.least, 1);
    Q.floor = onGround ? { nx: n[0], ny: n[1], h: .02 } : { nx: 0, ny: 0, h: max(.02, o.z - floorUnder(o.x + n[0] * .1, o.y + n[1] * .1, o.z)) };
    S.seed(o.x, o.y, o.z, o.t); M.stats.strikes++;
  }
  /* one jet of it: `out` how much along the face's outward way, `on_` how much along the way the round was going */
  function jet(make     , out        , on_        , o     )       {
    o.x = Q.x + Q.nx * .012; o.y = Q.y + Q.ny * .012; o.z = Q.z + Q.nz * .012; if (o.t === undefined) o.t = Q.t;
    if (o.ax === undefined) { o.ax = Q.nx * out + Q.gx * on_; o.ay = Q.ny * out + Q.gy * on_; o.az = Q.nz * out + Q.gz * on_; }
    if (o.wx === undefined) { o.wx = Q.wx; o.wy = Q.wy; } if (o.floor === undefined) o.floor = Q.floor; o.n *= Q.few; make(o);
  }
  const HOT = S.hot, GRIT = S.grit, DUST = S.dust;
  const rgb = (c          , k = 1)           => [min(1, c[0] / 255 * k), min(1, c[1] / 255 * k), min(1, c[2] / 255 * k)];
  const mix = (a          , b          , k        )           => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  /* what is ground to dust is paler than the thing it came off: light goes in and out of a powder by a hundred little faces */
  const pale = (c          , k        )           => mix(c, [.97, .955, .92], k);
  const light = (o     )       => S.pool({ x: Q.x, y: Q.y, z: Q.z, t: Q.t, nx: Q.nx, ny: Q.ny, nz: Q.nz, ...o });

  /* ---- a tracer's burning compound, broken up by whatever it struck ------------------------------------------------------------ */
  function burning(o     , s        )       {
    const c = o.flame; if (!c) return; const top = max(c[0], c[1], c[2], 1e-3), t = [sqrt(c[0] / top), sqrt(c[1] / top), sqrt(c[2] / top), .85];
    jet(HOT, .7, .9, { cone: 1.1, n: 26 * s, v: 15, least: .08, L: 3.2, T: 2450, burn: .22, cool: .2, light: 5, size: .0032, bounce: .45, tint: t });
    jet(HOT, 1, 0, { cone: 1.4, n: 2, v: .6, L: 1, g: 0, T: 2700, burn: .02, cool: .03, light: 4, size: .05, tint: t });
    light({ up: .08, cd: 260, rgb: c, fades: .06, r: .5 });
  }

  /* ---- faces ------------------------------------------------------------------------------------------------------------------- */
  /* metal off a hard thing: `n` of them, white hot, gone in a few hundredths of a second */
  function struck(n        , v        , s        )       {
    jet(HOT, .8, .9, { cone: 1.15, n, v, least: .1, L: 1.7, T: 2350, burn: .03, cool: .07, light: 3.2, size: .0021 * sqrt(s), bounce: .35 });
  }
  function masonry(s        , o     , hard        )       {
    const r = sqrt(s), c = pale(rgb(o.dust), .4), k = o.chip && o.chip.length ? o.chip : [o.dust], a = pale(rgb(k[0]), .25), b = rgb(k[k.length - 1], .85), m = o.frag ? .45 : 1;
    jet(DUST, 1, .3, { cone: .32, n: 18 * m, v: 30, least: .01, size: .046 * s, takes: .2, thick: 2.6, rise: .06, life: 1.5 + .4 * s, stir: .014, colour: c });
    jet(DUST, 1, .5, { cone: -1.36, n: 14 * m, v: 14, least: .1, size: .042 * s, takes: .24, thick: 1.5, rise: -.08, life: 1.2 + .3 * s, stir: .012, colour: c, flat: .3 });
    jet(GRIT, 1, .4, { cone: 1.05, n: 120 * m * r, v: 15, least: .06, L: 8, size: .0038 * r, long: 1.5, colour: a, life: 1.6, bounce: .3, jitter: .4 });
    jet(GRIT, 1, .3, { cone: .85, n: 12 * m * s, v: 6.5, least: .2, L: 26, size: .0105 * r, long: 1.5, colour: b, life: 4.5, bounce: .24, spin: 5, jitter: .35 });
    /* crumbs that run out of the hole after it, down the face */
    if (!o.frag) jet(GRIT, 0, 0, { t: Q.t + .06, ax: Q.nx * .5, ay: Q.ny * .5, az: Q.nz * .5 - .8, cone: .5, n: 22 * r, v: .9, least: .05, L: 4, size: .0036 * r, colour: c, life: 1.3, bounce: .1 });
    if (hard > 0) { struck(hard * m * r, 24, s); if (!o.frag) light({ up: .06, cd: 200 * s, T: 2350, fades: .025, r: .4 }); }
  }
  /* The splash. A round on steel stops in a few hundredths of a millisecond and most of its energy has nowhere to go but into its
     own metal: the lead runs, the jacket tears, and all of it goes out along the plate, for the plate gives no way on. */
  function steel(s        , o     )       {
    const r = sqrt(s), m = o.frag ? .3 : 1, heavy = s > 2.2;
    jet(HOT, 1, .3, { cone: 1.2, n: 2, v: .8, least: .5, L: 1, g: 0, T: 2850, burn: .014 + .004 * s, cool: .02, light: 6, size: .055 * s, tint: [1, .9, .66, .35] });
    jet(HOT, .42, 1.5, { cone: -1.3, n: 88 * m * r, v: 62, least: .05, L: 1.1 * r, T: 2550, burn: .016, cool: .05, light: 4.6, size: .0021 * r, bounce: .3 });
    jet(HOT, .55, 1.3, { cone: 1.2, n: 60 * m * r, v: 24, least: .08, L: 3.6 * r, T: 2350, burn: .12, cool: .13, light: 4, size: .0026 * r, bounce: .45 });
    if (!o.frag) jet(HOT, .6, 1.2, { cone: 1.05, n: 16 * r, v: 17, least: .3, L: 4 * r, T: 2350, burn: .2, cool: .12, light: 5, size: .003 * r, bursts: 1 });
    jet(DUST, 1, .5, { cone: 1.0, n: 5 * m, v: 5, least: .1, size: .03 * s, takes: .25, thick: .9, rise: .35, life: 1.1 + .3 * s, stir: .02, colour: [.46, .46, .47], root: heavy ? 1.5 : 0, rootFor: .05 });
    if (o.dust && !o.frag) jet(GRIT, .6, .8, { cone: 1.2, n: 14 * r, v: 9, L: 9, size: .0022 * r, long: 1.7, colour: [.25, .27, .28], life: 1, bounce: .3 });
    light({ up: .07 * r, cd: (o.frag ? 220 : 1100) * s * s, T: 2600, fades: .03 + .008 * s, r: .3 + .3 * s });
    if (!o.frag) lamp(Q.x + Q.nx * .6, Q.y + Q.ny * .6, Q.z + Q.nz * .6, 32 * s * s, [1, .74, .42], .022 + .006 * s, Q.t, .45 * r);
  }
  function wood(s        , o     )       {
    const r = sqrt(s), m = o.frag ? .5 : 1, a = o.chip && o.chip.length ? rgb(o.chip[0]) : [.55, .5, .41], raw = mix(a, [.9, .78, .56], .7);   // (its inside, paler than its weathered face)
    jet(GRIT, 1, .35, { cone: .7, n: 40 * m * r, v: 10, least: .1, L: 3.4, size: .0038 * r, long: 7, colour: raw, life: 1.8, bounce: .25, spin: 4, jitter: .3 });
    jet(GRIT, 1, .3, { cone: .9, n: 60 * m * r, v: 8, least: .08, L: 2.4, size: .0042 * r, long: 2.4, colour: raw, life: 1.5, bounce: .2, spin: 7, jitter: .35 });
    jet(GRIT, 1, .2, { cone: .8, n: 5 * m * s, v: 4.5, least: .3, L: 8, size: .009 * r, long: 3.4, colour: a, life: 2.6, bounce: .22, spin: 3, jitter: .3 });
    jet(DUST, 1, .3, { cone: .42, n: 12 * m, v: 16, least: .02, size: .038 * s, takes: .22, thick: 1.2, rise: .05, life: 1.3 + .3 * s, stir: .012, colour: pale(rgb(o.dust), .35) });
  }
  function bag(s        , o     )       {
    const r = sqrt(s), m = o.frag ? .5 : 1, c = rgb(o.dust);
    jet(DUST, 1, .2, { cone: .4, n: 11 * m, v: 11, least: .05, size: .042 * s, takes: .2, thick: 2.4, rise: 0, life: 1.4 + .3 * s, stir: .01, colour: c });
    jet(GRIT, 1, .2, { cone: .7, n: 60 * m * r, v: 7, least: .1, L: 2.6, size: .0026 * r, colour: c, life: 1.1, bounce: .1 });
    for (let i = 0; i < (o.frag ? 0 : 3); i++) jet(GRIT, 0, 0, { t: Q.t + .1 + i * .22, ax: Q.nx * .45, ay: Q.ny * .45, az: -1, cone: .22, n: 26 * r * (1 - .28 * i), v: 1, least: .3, L: 3, size: .0026, colour: c, life: 1, bounce: .05 });
  }
  function glass(s        , o     )       {
    const r = sqrt(s), c = o.chip && o.chip.length ? rgb(o.chip[0]) : [.85, .9, .93];
    for (const on_ of [.9, -.5]) {             // out of both its faces, more of it on with the round
      jet(GRIT, on_ > 0 ? -.4 : 1, on_, { cone: .75, n: (on_ > 0 ? 58 : 26) * r, v: 9, least: .08, L: 7, size: .003 * r, long: 2.2, colour: c, life: 1.6, bounce: .35, spin: 11, jitter: .4 });
    }
    jet(GRIT, 0, 0, { ax: Q.nx * .3, ay: Q.ny * .3, az: -1, cone: .5, n: 24 * r, v: 1.4, least: .1, L: 10, size: .0042 * r, long: 2, colour: c, life: 1.6, bounce: .35, spin: 8, jitter: .4 });
    jet(DUST, 1, 0, { cone: .8, n: 3, v: 4, size: .02 * s, thick: .5, life: .8, colour: [.93, .95, .97] });
  }
  function board(s        , o     )       {
    const r = sqrt(s), m = o.frag ? .5 : 1, c = rgb(o.dust);
    jet(DUST, 1, .2, { cone: .5, n: 12 * m, v: 12, least: .05, size: .036 * s, takes: .22, thick: 2.2, rise: .02, life: 1.5 + .3 * s, stir: .012, colour: c });
    jet(GRIT, 1, .3, { cone: .95, n: 46 * m * r, v: 8, least: .08, L: 3.5, size: .0038 * r, long: 1.5, colour: c, life: 1.5, bounce: .12, jitter: .12 });
  }
  function cloth(s        , o     )       {
    jet(DUST, 1, .3, { cone: .8, n: 3, v: 4, least: .1, size: .022 * s, thick: .6, life: .9, colour: rgb(o.dust) });
    jet(GRIT, 1, .6, { cone: .9, n: 10, v: 3.5, L: .5, size: .0022, long: 4, colour: rgb(o.dust), life: 1.5, bounce: .02, spin: 2, g: .6 });
  }

  /* {x,y,z,t, n: [x,y,z] its outward way, v: how the round came in, s: its size (above), kind: what it is made of, dust, chip: its
     colours (0 to 255), frag: a burst's splinter, out: the round's way out by the far face, flame: a tracer's colour} */
  function face(o     )          {
    if (!on()) return false;
    take(o, o.n && o.n[2] > .8 && !o.wall);
    if (o.out) Q.head = 1;
    const s = o.s;
    switch (o.kind) {
      case 'steel': steel(s, o); break;
      case 'wood': wood(s, o); break;
      case 'sand': bag(s, o); break;
      case 'glass': case 'laminate': glass(s, o); break;
      case 'frame': board(s, o); break;
      case 'canvas': case 'paper': cloth(s, o); break;
      case 'concrete': masonry(s, o, o.out ? 0 : 16); break;
      case 'brick': case 'veneer': masonry(s, o, o.out ? 0 : 5); break;
      default: masonry(s, o, o.out ? 0 : 8);
    }
    if (o.flame && !o.out) burning(o, 1);
    return true;
  }

  /* ---- the ground ---------------------------------------------------------------------------------------------------------------- */
  const PAVED                         = { hard: 1, setts: 1 }, STONY                         = { gravel: 1, ballast: 1, pebbles: 1, rubble: 1 };
  const DARK = [.15, .115, .085];
  /* {x,y,z,t, n: the ground's own up, v, s, foot: what a boot would meet there (footing.ts), look: the burst's colours of it
     (blast-fx.ts earthOf), ground: the colour it is drawn in, frag, flame} */
  function ground(o     )          {
    if (!on()) return false;
    const F = o.foot || {}, g = F.ground || 'soil';
    if (PAVED[g]) return face({ ...o, kind: 'concrete', dust: o.look.dust, chip: [o.look.clod, o.look.dust] });
    if (g === 'boards') return face({ ...o, kind: 'wood', dust: [182, 160, 120], chip: [[141, 128, 104]] });
    take(o, true);
    const s = o.s, r = sqrt(s), m = o.frag ? .45 : 1;
    if (F.snow > .03) {
      const c = [.95, .965, .985], deep = min(1, F.snow / .12);
      jet(DUST, 1, .3, { cone: .3, n: 15 * m, v: 17, least: .04, size: .05 * s, takes: .2, thick: 1.8, rise: -.1, life: 1.5 + .4 * s, stir: .012, colour: c });
      jet(DUST, 1, .6, { cone: -1.25, n: 9 * m, v: 7, least: .3, size: .045 * s, thick: 1, rise: -.05, life: 1.4, colour: c, flat: .5 });
      jet(GRIT, 1, .4, { cone: .75, n: 80 * m * r, v: 8.5, least: .08, L: 2.2, size: .0052 * r, colour: c, life: 1.4, bounce: .03, jitter: .06 });
      jet(GRIT, 1, .3, { cone: .7, n: 12 * m * s, v: 5, least: .2, L: 7, size: .013 * r, colour: c, life: 1.8, bounce: .06, jitter: .06 });
      if (deep < 1) jet(GRIT, 1, .3, { cone: .6, n: 34 * m * r * (1 - deep), v: 8, L: 7, size: .0045 * r, colour: DARK, life: 1.4 });
      if (o.flame) burning(o, 1); return true;
    }
    const wet = clamp((F.wet || 0) * 1.15 - .1, 0, 1), sand = g === 'sand', mud = g === 'mud' || g === 'marsh', stony = STONY[g] === 1, sod = g === 'grass' || g === 'meadow' || g === 'reeds';
    const dry = 1 - .85 * (mud ? 1 : wet), clod = mix(rgb(o.look.clod), DARK, sand ? 0 : .25), dust = mix(rgb(o.look.dust), rgb(o.ground || o.look.dust), .3), tint = mix(pale(dust, .3), clod, .55 * (1 - dry));
    /* the spike, the skirt */
    if (dry > .2) {
      jet(DUST, 1, .28, { cone: .16, n: 22 * m * dry, v: 42, least: .004, size: .05 * s, takes: .18, thick: sand ? 2.4 : 1.9, rise: .1, life: 1.6 + .5 * s, stir: .016, colour: tint });
      jet(DUST, 1, .6, { cone: -1.28, n: 14 * m * dry, v: 13, least: .1, size: .048 * s, takes: .26, thick: 1.3, rise: .02, life: 1.6 + .3 * s, stir: .014, colour: tint, flat: .6 });
    }
    /* crumbs: the fast ones up in the spike, the rest wide */
    jet(GRIT, 1, .3, { cone: .28, n: 90 * m * r, v: 15, least: .12, L: sand ? 2.6 : 6, size: .0033 * r, long: 1.25, colour: clod, life: 1.6, bounce: .08, jitter: .3 });
    jet(GRIT, 1, .5, { cone: .85, n: (sand ? 160 : 120) * m * r, v: 8, least: .1, L: sand ? 2.4 : 7, size: (sand ? .0026 : .004) * r, long: 1.2, colour: sand ? mix(clod, dust, .5) : clod, life: 1.5, bounce: .08, jitter: .3 });
    if (!sand) jet(GRIT, 1, .4, { cone: .7, n: (7 + 9 * wet) * m * s, v: 5.5, least: .25, L: 26, size: .0125 * r, long: 1.35, colour: clod, life: 2.4, bounce: .12, spin: 4, jitter: .3 });
    if (sod) jet(GRIT, 1, .5, { cone: .8, n: 16 * m * r, v: 6, least: .15, L: .9, size: .0028, long: 7, colour: mix(rgb(o.ground || [96, 112, 62]), [.36, .42, .2], .4), life: 1.7, bounce: .02, spin: 2.5, jitter: .35 });
    /* a stone in it now and then: as many sparks as the ground has stones */
    if (stony) { struck(12 * m * r, 20, s); jet(GRIT, 1, .4, { cone: .9, n: 16 * m * r, v: 11, L: 22, size: .008 * r, long: 1.4, colour: dust, life: 2.4, bounce: .3, jitter: .35 }); }
    if (o.flame) burning(o, 1);
    return true;
  }

  /* ---- water ---------------------------------------------------------------------------------------------------------------------- */
  /* {x,y,z: its surface, t, v, s} The hole the round opens closes again from its foot up, and throws a column; its rim is the crown */
  function water(o     )          {
    if (!on()) return false;
    take({ ...o, n: [0, 0, 1] }, true); const s = o.s, r = sqrt(s), m = o.frag ? .4 : 1, c = [.9, .94, .955];
    jet(GRIT, 1, .4, { cone: .5, n: 60 * m * r, v: 6.5, least: .2, L: 4, size: .0042 * r, long: 1.8, colour: c, life: 1.2, bounce: 0, opaque: .8, spin: .5, jitter: .08 });
    jet(DUST, 1, .3, { cone: .11, n: 12 * m, v: 13, least: .05, size: .032 * s, takes: .13, thick: 1.6, rise: -.5, life: .8 + .2 * s, stir: .006, colour: c });
    jet(GRIT, 1, .1, { t: Q.t + .03, cone: .1, n: 70 * m * r, v: 10, least: .15, L: 6, size: .005 * r, long: 2.4, colour: c, life: 1.6, bounce: 0, opaque: .85, spin: .3, jitter: .08 });
    jet(DUST, 1, 0, { cone: -1.3, n: 8 * m, v: 3.4, size: .03 * s, thick: .7, rise: -.2, life: .8, colour: c, flat: .8 });
    return true;
  }

  /* ---- lamps: what of this lights the men and the walls round it --------------------------------------------------------------------

     A lamp is dear where a grain is not: the card adds each one to the light on every point of the picture. So one is lit only where
     it would show (a brick's few sparks under the sun do not), two at one place that die away alike are one, and of all there are the
     picture takes the few that bring it most (gl-world.ts lights).

     Whether it shows is for the eye to say, as it is open to the day or the night. A lamp of I candela puts I / r2 lux on a thing r
     metres off, which gives back three tenths of it, I / r2 x .3 / pi cd/m2; the picture shows that as so much of white by its gain
     (sparks.ts gain: what 1e5 cd/m2 comes to). So C = pi / .3 x 1e5 / gain candela are white a metre off: 270,000 by day, four by night;
     and a hundredth of white, half a metre off, is C / 400: 680 by day, a hundredth of one by night.

     By night, then, nearly anything is white for metres round, and a strike's own sparks are lost in front of what it lights. The small
     ones, and those that go on, have a most: `white`, the metres to which they may white out what is there (I K / (K + I), K = C white2).
     A burst has none. */
  const LAMPS        = [];
  const whole = ()         => Math.PI / .3 * 1e5 / max(1e-3, S.gain || GL().hotGain());
  const shown = (cd        , white        )         => { const K = whole() * white * white; return cd * K / (K + cd); };
  const enough = ()         => whole() * M.seen * .25;
  /* Taken down so, it is still seen in its colour as far out as the cones would see it (5 cd/m2 and over: .14 sqrt(I) metres, and
     fading for ten times that), or as far as there is still a good deal more of it there than of the night: a twentieth of white (sparks.ts
     seen) */
  const coloured = (x        , y        , z        , cd        , white        )       => { if (S.seen) S.seen(x, y, z, min(1.4 * sqrt(cd), 4.5 * white)); };
  const held = (x        , y        , z        , cd        , white        )         => { coloured(x, y, z, cd, white); return shown(cd, white); };
  function lamp(x        , y        , z        , cd        , c          , fades        , t = Q.t, white = 0)       {
    if (cd < enough()) return;
    /* I1 e^(-(t - t1)/f) + I2 e^(-(t - t2)/f) is one lamp from t2 on, of what is left of the first and all of the second. (One that is
       still to come is left by itself: put with the first, it would have to be told backwards from its own time, and that grows) */
    if (t < GL().timeDrawn() + .05) for (const l of LAMPS) {
      const a = t - l.t; if (a < -.02 || a > 5 * l.fades || !l.white !== !white || Math.abs(l.fades - fades) > .3 * fades || hypot(l.x - x, l.y - y, l.z - z) > .8) continue;
      if (a < 0) { const late = cd * exp(a / l.fades); l.was += late; l.cd += late; return; }     // it was the first of the two
      const was = l.cd * exp(-a / l.fades), k = cd / (was + cd); l.x += (x - l.x) * k; l.y += (y - l.y) * k; l.z += (z - l.z) * k;
      l.c = [l.c[0] + (c[0] - l.c[0]) * k, l.c[1] + (c[1] - l.c[1]) * k, l.c[2] + (c[2] - l.c[2]) * k]; l.was = was; l.cd = was + cd; l.t = t; l.white = max(l.white, white); return;
    }
    if (LAMPS.length < 48) LAMPS.push({ x, y, z, cd, c, fades, t, white, was: 0 });
  }
  /* the page's own light for a burst (its `blast` effect), where it is one that is lit from here */
  const lit = (e     , t        )          => { for (const b of BURSTS) if (Math.abs(b.x - e.x) < .5 && Math.abs(b.y - e.y) < .5 && Math.abs(b.t - t) < .15) return true; return false; };
  const BURSTS        = [];
  /* asked by the page as it works out the picture's lights (gl-world.ts lights) */
  function lights(push     )       {
    if (!LAMPS.length) return; const now = GL().timeDrawn(), least = enough(); let k = 0; M.stats.lights = 0;
    for (const l of LAMPS) {
      const a = now - l.t; let i = a < -.1 ? 0 : (a < 0 ? l.was : l.cd) * exp(-a / l.fades); if (a > l.fades * 12 || a < -3 || a >= 0 && i < least) continue; LAMPS[k++] = l;
      if (l.white && i > 0) i = held(l.x, l.y, l.z, i, l.white);
      if (i > 0) { push(l.x, l.y, l.z, i, l.c[0], l.c[1], l.c[2], 0, 'many', min(400, sqrt(i / .015))); M.stats.lights++; }
    }
    LAMPS.length = k;
  }

  /* ---- a burst ----------------------------------------------------------------------------------------------------------------------- */
  /* b: the battle's own record of it (burst.ts burstOf): its charge's cube root w3 (kg^1/3), its fireball's radius, its crater;
     look: the colours of the earth it is in. Grains in number go as the charge's square root, in size as w3's. */
  function burst(b     , look     , t        )          {
    if (!on()) return false;
    const q = b.w3, R = max(.35, b.Rfb), h = max(.02, b.z - b.g), many = clamp(q * sqrt(q) * 1.9, .7, 9), r = sqrt(max(.5, q / .6)), snow = b.snow > .02;
    take({ x: b.x, y: b.y, z: b.z, t, n: [0, 0, 1], v: b.fall ? [b.fall.x, b.fall.y, b.fall.z] : [0, 0, -1] }, true);
    Q.floor = { nx: 0, ny: 0, h }; Q.few = clamp(Q.few * 1.6, M.least, 1); M.stats.bursts++;
    const any_ = b.air ? { strewn: .02 } : {}, clod = snow ? [.86, .88, .9] : rgb(look.clod), dust = snow ? [.93, .945, .96] : rgb(look.dust);
    /* the flash: white, the fireball's own size, two or three pictures long */
    jet(HOT, 1, 0, { cone: 1.4, n: 5 / Q.few, v: R * 9, least: 0, L: .35 * R, g: 0, T: 2950, burn: .012 + .006 * q, cool: .022 + .01 * q, light: 9, size: R * .62, tint: [1, .9, .66, .35] });
    /* its filling and its case, burning: a star that is gone in a tenth of a second, then what goes on burning and comes down */
    jet(HOT, 1, 0, { cone: 1.5, ...any_, n: 230 * many, v: 95, least: .04, L: 1.6 * r, T: 2600, burn: .035, cool: .07, light: 5, size: .0036 * r, bounce: .3 });
    jet(HOT, 1, 0, { cone: 1.25, ...any_, n: 130 * many, v: 40, least: .1, L: 5 * r, T: 2350, burn: .22, cool: .2, light: 4.5, size: .004 * r, bounce: .42 });
    jet(HOT, 1, 0, { cone: 1.1, ...any_, n: 22 * many, v: 34, least: .2, L: 7 * r, T: 2350, burn: .32, cool: .2, light: 5, size: .0046 * r, bursts: 1 });
    /* embers the hot gas carries up, and the wind along */
    jet(HOT, 1, 0, { cone: .9, ...any_, n: 40 * many, v: 11, least: .1, L: .7, g: .16, T: 1950, burn: .5, cool: .7, light: 4, size: .0034 * r });
    /* the soot that swallows it, lit from inside while there is fire there */
    jet(DUST, 1, 0, { cone: 1.35, ...any_, n: 16 + 5 * q, v: 26 * r, least: .1, size: .17 * R, takes: .3, thick: 3.6, rise: 1.1, life: 1.2 + .3 * q, stir: .05 * q, colour: [.2, .185, .17], root: 5, rootFor: .07 + .035 * q });
    if (!b.air && !b.water) {
      /* the ground's own, out of the crater: grains in the thousand, clods, and its dust low and quick */
      const paved = PAVED[b.ground] === 1, big = b.crater ? 1 : .5;
      jet(GRIT, 1, .25, { cone: .95, n: 250 * many * big, v: 30, least: .06, L: 8 * r, size: .0068 * r, long: 1.3, colour: clod, life: 2.8, bounce: .14, jitter: .3 });
      jet(GRIT, 1, .2, { cone: .55, n: 110 * many * big, v: 24 * r, least: .2, L: 16 * r, size: .0105 * r, long: 1.35, colour: clod, life: 3.8, bounce: .16, spin: 4, jitter: .3 });
      jet(DUST, 1, 0, { cone: -1.42, n: 22 + 8 * q, v: 42 * r, least: .2, size: .15 * R, takes: .22, thick: 2.2, rise: .1, life: 1.6 + .4 * q, stir: .05, colour: dust, flat: .5 });
      if (paved) jet(HOT, 1, 0, { cone: 1.4, n: 90 * many, v: 30, L: 2.2 * r, T: 2300, burn: .06, cool: .1, light: 3, size: .003 * r, bounce: .4 });
      S.pool({ x: b.x, y: b.y, z: b.g, t, nx: 0, ny: 0, nz: 1, up: .25 + .3 * R, cd: 160000 * q * q, T: 2500, fades: .02 + .016 * q, r: 5 * R });
    } else if (b.water && !b.air) {
      jet(GRIT, 1, .15, { cone: .5, n: 330 * many, v: 26, least: .1, L: 8 * r, size: .008 * r, long: 2, colour: [.9, .94, .955], life: 3, bounce: 0, opaque: .8, jitter: .08 });
    }
    /* Its light. A fireball cools as it swells, from 2,900 K by a half in 0.05 q s (EST), and a hot body's light falls so steeply
       with its heat that the white of it is all but gone in twice the fiftieth of a second in which a man would blink; the orange
       of what is still burning in the soot lights the ground round it for a few tenths after. */
    const lz = max(b.z, b.g + .5) + .3 * R;
    lamp(b.x, b.y, lz, 160000 * q * q, [1, .8, .54], .007 + .006 * q);
    lamp(b.x, b.y, lz, 700 * q * q, [1, .52, .2], .05 + .045 * q);
    BURSTS.push({ x: b.x, y: b.y, t }); if (BURSTS.length > 24) BURSTS.shift();
    return true;
  }

  /* ---- hulls and walls that go -------------------------------------------------------------------------------------------------------- */
  /* its rounds burning: a jet of fire out of the turret's ring for a second or more, in spurts, and sparks up with it */
  function cookOff(x        , y        , z        , t        , big = 1)          {
    if (!on()) return false; const g = floorUnder(x, y, z);
    take({ x, y, z, t, n: [0, 0, 1], v: [0, 0, -1] }, false); Q.floor = { nx: 0, ny: 0, h: max(.5, z - g) }; Q.few = clamp(Q.few * 1.6, M.least, 1);
    for (let i = 0; i < 14; i++) {
      const k = (1 - i / 17) * (.7 + .6 * S.next()), at = t + i * .085 + S.next() * .03;
      jet(HOT, 1, 0, { t: at, cone: .16, n: 56 * k * big, v: 30 * k, least: .3, L: 6, T: 2500, burn: .26, cool: .22, light: 5, size: .0062, bounce: .4 });
      jet(HOT, 1, 0, { t: at, cone: .1, n: 4, v: 19 * k, least: .2, L: 3, g: 0, T: 2400, burn: .06, cool: .1, light: 3.4, size: .34 * k, tint: [1, .72, .34, .5] });
      jet(DUST, 1, 0, { t: at + .05, cone: .2, n: 4, v: 15 * k, least: .2, size: .28, takes: .24, thick: 3, rise: 1.6, life: 2.6, stir: .12, colour: [.14, .13, .125], root: 4, rootFor: .16 });
      lamp(x, y, z + 1.4, 26000 * k * big, [1, .66, .32], .07, at, 1.6);
    }
    jet(HOT, 1, 0, { cone: 1.3, n: 520 * big, v: 34, least: .08, L: 5, T: 2400, burn: .3, cool: .25, light: 4.6, size: .005, bounce: .42 });
    jet(HOT, 1, 0, { cone: .8, n: 120 * big, v: 13, L: .8, g: .14, T: 2000, burn: .8, cool: .9, light: 4, size: .004 });
    return true;
  }
  /* a vehicle as it is lost: what is loose and burning in it */
  function wreck(x        , y        , z        , t        )          {
    if (!on()) return false; const g = floorUnder(x, y, z);
    take({ x, y, z, t, n: [0, 0, 1], v: [0, 0, -1] }, false); Q.floor = { nx: 0, ny: 0, h: max(.4, z - g) }; Q.few = clamp(Q.few * 1.6, M.least, 1);
    jet(HOT, 1, 0, { cone: 1.4, n: 360, v: 26, least: .06, L: 5, T: 2350, burn: .22, cool: .22, light: 4.4, size: .0044, bounce: .42 });
    jet(HOT, 1, 0, { cone: .8, n: 70, v: 9, L: .8, g: .16, T: 1950, burn: .7, cool: .8, light: 4, size: .0038 });
    jet(GRIT, 1, 0, { cone: 1.3, n: 160, v: 15, least: .1, L: 14, size: .012, long: 2, colour: [.2, .21, .2], life: 2.8, bounce: .28, spin: 5, jitter: .3 });
    jet(DUST, 1, 0, { cone: 1.1, n: 22, v: 11, least: .1, size: .3, takes: .28, thick: 3.2, rise: 1.4, life: 2.6, stir: .1, colour: [.15, .14, .135], root: 4.5, rootFor: .2 });
    lamp(x, y, z + .6, 60000, [1, .68, .34], .12, t, 2.6);
    return true;
  }
  /* a wall that comes down: its dust out from under it as it lands, thick and low, and its crumbs from every height it stood to.
     cx, cy: its middle; ux, uy: along it; w, d: its length and thickness; z: its foot; h: how high it stood */
  function fall(o     , colours     , t        )          {
    if (!on()) return false; const g = floorUnder(o.x, o.y, o.z + .05), vol = o.w * o.d * o.h, dust = rgb(colours.dust), chip = colours.chip && colours.chip.length ? rgb(colours.chip[0]) : dust;
    const parts = clamp(Math.round(o.w * 1.1), 2, 8), k = clamp(sqrt(vol), .5, 3);
    take({ x: o.x, y: o.y, z: o.z, t, n: [0, 0, 1], v: [0, 0, -1] }, false); const few = Q.few;
    for (let i = 0; i < parts; i++) {
      const a = ((i + .2 + .6 * S.next()) / parts - .5) * o.w; Q.x = o.x + o.ux * a; Q.y = o.y + o.uy * a; Q.few = few;
      const up = o.h * (.25 + .7 * S.next()), lands = sqrt(2 * up / 9.81); Q.z = o.z + up; Q.floor = { nx: 0, ny: 0, h: max(.05, Q.z - g) };
      jet(GRIT, 1, 0, { cone: 1.5, n: 54 * k, v: 3.6, least: .05, L: 24, size: .013, long: 1.5, colour: chip, life: 2.8, bounce: .2, spin: 3, jitter: .35 });
      jet(DUST, 1, 0, { cone: 1.5, n: 4 * k, v: 3.2, least: .3, size: .1, takes: .2, thick: .55, rise: -1.6, life: 1.5, stir: .05, colour: dust });
      Q.z = g + .1; Q.floor = { nx: 0, ny: 0, h: .1 };
      jet(DUST, 1, 0, { t: t + lands, cone: -1.35, n: 6 * k, v: 7 + 2 * o.h, least: .2, size: .26, takes: .24, thick: 2.2, rise: .3, life: 4 + o.h * .5, stir: .1, colour: dust, flat: .3 });
      jet(DUST, 1, 0, { t: t + lands, cone: 1.2, n: 5 * k, v: 4 + 1.5 * o.h, least: .1, size: .3, takes: .26, thick: 1.8, rise: .5, life: 3.5 + o.h * .5, stir: .12, colour: dust });
      jet(GRIT, 1, 0, { t: t + lands, cone: 1.2, n: 40 * k, v: 5, least: .1, L: 16, size: .009, long: 1.5, colour: chip, life: 1.8, bounce: .25, spin: 5, jitter: .35 });
    }
    return true;
  }

  /* kit: for another thing that strikes and is not a round (plasma-fx.ts) */
  root.CinderStrikes = { model: M, on, lit, face, ground, water, burst, cookOff, wreck, fall, lights, lamp, enough, shown, coloured, held, floorUnder, kit: { Q, take, jet, light, rgb, mix, pale } };
})();
