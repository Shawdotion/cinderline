/* GENERATED from src/plasma-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* plasma-fx.ts (Sparks): a plasma carbine's fire: what leaves the muzzle, what is thrown off whatever the bolt strikes, the bolt
   coming apart in the air, and the gun blowing out its heat. The bolt itself, on its way, is tracers.ts's.

   WHAT DECIDES IT. A bullet breaks what it strikes; a bolt boils it. It brings heat and next to no weight, so nothing is dug out by a
   blow: the face it lands on is melted, or turned to vapour, faster than the heat can get away, and the vapour throws the melt off.
   How much is a sum. E of 3,600 J at the muzzle, about half of it into the thing struck:
     steel     1.0 MJ to melt a kilogramme (warmed to 1,500 C, and melted): 1.8 g, which in beads a millimetre across is 440
     earth     1.9 MJ/kg (warmed, melted to glass): 1 g, 700 grains; and the damp in it goes to steam and lifts the dust
     water     2.6 MJ/kg: 0.7 g of steam, a litre and more of it
   So what flies is counted by the energy the bolt had left (`e`, a share of a muzzle's), in grains that are always the same size: a
   bolt at the end of its way throws fewer, not smaller ones. A bullet's strike goes the other way about (strikes.ts).

   WHAT IS SEEN, in the order it comes:
     the gas let go     a ball of the bolt's own colour, gone in a fiftieth of a second, and its light on everything near
     the star           the first of the vapour's push: fine white-hot drops, straight out, gone in a tenth
     two or three jets  the melt squeezed out where the crust gave: narrow, gold, long, the last to land
     the fan            the rest of the melt, slower, that bounces and rolls
     the puff           dust or steam or smoke, by what was struck, lit from inside while there is melt in it
     the scab           what stayed: a crust of melt a hand across that goes from gold to a dull red in a second or two

   Numbers that are not sums are estimates by eye, from film of arcs, thermite and cutting. The battle never reads any of this.

     GL.plasma = CinderPlasmaFX { model, face(o), ground(o), water(o), flesh(o), frame(), fires(u), lightOf(owner), arcOf(u, row), lights(push) } */
(function () {
  'use strict';
  const root      = typeof window !== 'undefined' ? window : globalThis;
  const S      = root.CinderSparks, X      = root.CinderStrikes, SIM      = root.CinderSim;
  if (!S || !X || !X.kit || !SIM) return;
  const max = Math.max, min = Math.min, hypot = Math.hypot, sqrt = Math.sqrt, sin = Math.sin, cos = Math.cos;
  const { Q, take, jet, light, rgb, mix, pale } = X.kit, HOT = S.hot, GRIT = S.grit, DUST = S.dust, lamp = X.lamp;
  const W = SIM.Simulation.weaponProfiles;
  const GL = ()      => root.CinderGL;

  /* what each gas is seen as: from outside, where it is thin and cool, and at its middle */
  /* (`tube`: shut in glass, at rest: argon's violet, neon's red) */
  const GAS                                                                    = {
    argon: { far: [.24, .38, 1], near: [.66, .82, 1], tube: [.13, .2, 1] },
    neon: { far: [1, .22, .05], near: [1, .74, .52], tube: [1, .1, .02] },
  };
  const M      = { on: true, full: 3600, gas: GAS, stats: { flashes: 0, hits: 0, ended: 0, vents: 0 } };
  const on = ()          => M.on && X.on();
  const GOLD = [1, .74, .16, .95];
  const share = (o     )         => max(.1, min(1.6, (o.E || M.full) / M.full));

  /* ---- the parts of a hit -------------------------------------------------------------------------------------------------- */
  function gasOut(e        , g     , r        )       {
    jet(HOT, 1, -.25, { cone: 1.2, n: 4, v: 5 * r, least: .15, L: .3, g: 0, T: 3000, burn: .016, cool: .03, light: 6, size: .105 * r, tint: [...g.far, .95] });
    jet(HOT, 1, 0, { cone: 1.4, n: 2, v: 1.2, L: .5, g: 0, T: 2950, burn: .024, cool: .035, light: 7, size: .07 * r, tint: [1, .93, .72, .45] });
    jet(HOT, 1, 0, { cone: 1.5, n: 60 * e, v: 24, least: .15, L: .45, g: .1, T: 3000, burn: .03, cool: .05, light: 5, size: .0021, tint: [...g.near, .9] });
    light({ up: .22, cd: 5200 * e, rgb: g.far, fades: .02, r: 1.7 * r });
    lamp(Q.x + Q.nx * .9, Q.y + Q.ny * .9, Q.z + Q.nz * .9, 2400 * e, g.far, .018, Q.t, .5);
  }
  /* the star, the jets and the fan: `k` how much of it melts to throw, `T` how hot it comes off, `keep` how long a bead stays bright */
  function melt(e        , k        , T        , keep        , tint                      , along        )       {
    const n = e * k, c = tint ? { tint } : {};
    jet(HOT, 1, along, { cone: 1.5, n: 170 * n, v: 27, least: .07, L: .85, T: T + 150, burn: .02, cool: .06, light: 5, size: .0024, bounce: .3, ...c });
    for (let i = 0, jets = 2 + (S.next() < .5 ? 1 : 0); i < jets; i++) {
      /* somewhere in the half of the sky over the face, not close along it */
      const a = 6.2832 * S.next(), b = .15 + .75 * S.next(), ux = Math.abs(Q.nz) < .8 ? 0 : 1, uz = 1 - ux;
      let px = Q.ny * uz, py = Q.nz * ux - Q.nx * uz, pz = -Q.ny * ux; const l = hypot(px, py, pz) || 1; px /= l; py /= l; pz /= l;
      const qx = Q.ny * pz - Q.nz * py, qy = Q.nz * px - Q.nx * pz, qz = Q.nx * py - Q.ny * px, s = sin(b), u = s * cos(a), v = s * sin(a), w = cos(b);
      jet(HOT, 0, 0, { ax: Q.nx * w + px * u + qx * v + Q.gx * along * .5, ay: Q.ny * w + py * u + qy * v + Q.gy * along * .5, az: Q.nz * w + pz * u + qz * v + Q.gz * along * .5 + .12,
        cone: .085, n: 27 * n, v: 9 + 5.5 * S.next(), least: .38, L: 5, T, burn: .16 * keep, cool: .13 * keep, light: 2.4, size: .0052, bounce: .4, ...c });
    }
    jet(HOT, 1, along, { cone: 1.05, n: 100 * n, v: 9, least: .14, L: 3.4, T: T - 50, burn: .12 * keep, cool: .16 * keep, light: 3, size: .0036, bounce: .42, ...c });
    /* and low, close along the face, a crackle of fine drops */
    jet(HOT, 1, along, { cone: -1.32, n: 110 * n, v: 15, least: .06, L: .8, T: T + 50, burn: .05, cool: .07, light: 4, size: .0022, bounce: .3, ...c });
  }
  /* what stayed on the face, going out */
  function scab(e        , T        , keep        )       {
    jet(HOT, 1, 0, { cone: -1.54, n: 44 * e, v: .1, least: .02, L: .02, g: 0, wx: 0, wy: 0, T, burn: .16 * keep, cool: .75 * keep, light: 4.4, size: .0058, bounce: 0 });
    light({ up: .06, cd: 34 * e, T: 1700, fades: .42 * keep, r: .3 });
  }
  function glow(e        , r        , long        )       {
    light({ up: .14, cd: 3400 * e, T: 2450, fades: long, r: 1.2 * r });
    lamp(Q.x + Q.nx * .7, Q.y + Q.ny * .7, Q.z + Q.nz * .7, 190 * e, [1, .74, .4], long, Q.t, .35);
  }
  function puff(e        , r        , c          , thick        , rise        , life        )       {
    jet(DUST, 1, .12, { cone: .5, n: 26, v: 17, least: .008, size: .055 * r, takes: .22, thick, rise, life, stir: .012, colour: c, root: 2.6, rootFor: .15 });
    jet(DUST, 1, .1, { cone: .8, n: 8, v: 3.4, least: .1, size: .07 * r, takes: .3, thick: thick * .8, rise, life: life * 1.2, stir: .012, colour: c, root: 3.6, rootFor: .22 });
    jet(DUST, 1, .3, { cone: -1.36, n: 14 * e, v: 9, least: .25, size: .05 * r, takes: .24, thick: thick * .22, rise: .05, life, stir: .012, colour: c, flat: .6, root: 1.2, rootFor: .12 });
  }

  /* ---- by what was struck ---------------------------------------------------------------------------------------------------- */
  /* {x,y,z,t, n: the face's outward way, v: how the bolt came in, E: what it had left (J), kind, dust, chip: strikes.ts's, gas, wall} */
  function face(o     )          {
    if (!on()) return false;
    take(o, o.n && o.n[2] > .8 && !o.wall); M.stats.hits++;
    const e = share(o), r = Math.cbrt(e), g = GAS[o.gas] || GAS.argon, dust = rgb(o.dust || [150, 146, 138]), chip = o.chip && o.chip.length ? rgb(o.chip[0]) : dust;
    gasOut(e, g, r);
    switch (o.kind) {
      case 'steel':
        melt(e, 1.35, 2450, 1.5, undefined, .5); glow(e, r, .1); scab(e, 2150, 1.5);
        /* and what runs down it and drips */
        if (Math.abs(Q.nz) < .5) jet(HOT, 0, 0, { t: Q.t + .1, ax: Q.nx * .3, ay: Q.ny * .3, az: -1, cone: .3, n: 14 * e, v: .9, least: .1, L: 12, T: 2250, burn: .35, cool: .4, light: 5, size: .0052, bounce: .25 });
        jet(DUST, 1, .2, { cone: .55, n: 7, v: 5, least: .08, size: .04 * r, takes: .24, thick: .55, rise: .6, life: 2, stir: .02, colour: [.6, .6, .63], root: 3, rootFor: .14 });
        break;
      case 'wood':
        melt(e, .28, 2200, .9, undefined, .3); glow(e, r, .1);
        jet(HOT, 1, .1, { cone: .75, n: 15, v: 5.5, least: .12, L: .32, g: -.22, T: 2080, burn: .045, cool: .085, light: 1.7, size: .026 * r, strewn: .02, tint: [1, .5, .14, .7] });     // the gas it gives off, alight: licks of it, not a ball
        jet(HOT, 1, .2, { cone: .95, n: 80 * e, v: 6.5, least: .1, L: .8, g: .16, T: 1950, burn: .45, cool: .55, light: 4, size: .0034 });                            // embers, that the air carries
        jet(GRIT, 1, .3, { cone: .8, n: 60 * e, v: 9, least: .1, L: 3, size: .0036, long: 6, colour: mix(chip, [.2, .15, .11], .5), life: 1.8, bounce: .22, spin: 5, jitter: .35 });
        puff(e, r, [.46, .43, .4], 1.3, .7, 2.6); scab(e, 1750, 1.7);
        break;
      case 'glass': case 'laminate':
        X.face({ ...o, s: 1.1 * r, flame: null }); melt(e, .4, 2250, .9, GOLD, .4); glow(e, r, .06);
        break;
      case 'canvas': case 'paper': case 'frame':
        melt(e, .3, 2200, .7, GOLD, .3); glow(e, r, .08);
        jet(HOT, 1, .2, { cone: 1, n: 60 * e, v: 5, least: .1, L: .6, g: .12, T: 1950, burn: .4, cool: .5, light: 4, size: .003 });
        puff(e, r, o.kind === 'frame' ? pale(dust, .3) : [.5, .47, .44], 1.4, .5, 2.2); scab(e, 1700, 1.2);
        break;
      default:                                                       // stone, brick, concrete, a sandbag: the damp in it bursts the face, and what is left runs like glass
        melt(e, .8, 2400, 1, GOLD, .4); glow(e, r, .1); scab(e, 2050, 1.3);
        if (o.kind !== 'sand') jet(GRIT, 1, .3, { cone: 1, n: 90 * e, v: 11, least: .08, L: 9, size: .0044, long: 1.4, colour: pale(chip, .25), life: 1.7, bounce: .28, spin: 7, jitter: .4 });
        puff(e, r, pale(dust, .35), 2.6, .3, 1.9);
    }
    return true;
  }
  /* {…, foot, look, ground: as strikes.ts's} */
  function ground(o     )          {
    if (!on()) return false;
    const F = o.foot || {}, k = F.ground || 'soil';
    if (k === 'hard' || k === 'setts') return face({ ...o, kind: 'concrete', dust: o.look.dust, chip: [o.look.clod, o.look.dust] });
    if (k === 'boards') return face({ ...o, kind: 'wood', dust: [182, 160, 120], chip: [[141, 128, 104]] });
    const e = share(o), r = Math.cbrt(e), g = GAS[o.gas] || GAS.argon, snow = F.snow > .03, wet = max(0, min(1, (F.wet || 0) * 1.15 - .1)) || (k === 'mud' || k === 'marsh' ? .8 : 0);
    take(o, true); M.stats.hits++; gasOut(e, g, r);
    const clod = mix(rgb(o.look.clod), [.15, .115, .085], .25), dust = pale(mix(rgb(o.look.dust), rgb(o.ground || o.look.dust), .25), snow ? .95 : .62);
    melt(e, snow ? .45 : .95 - .4 * wet, 2450, 1, GOLD, .35); glow(e, r, snow ? .06 : .11);
    puff(e, r, snow || wet > .5 ? [.95, .965, .98] : dust, snow ? 2.6 : 4, snow || wet > .5 ? 1 : .35, 1.9);
    jet(GRIT, 1, .35, { cone: .75, n: (snow ? 150 : 110) * e, v: 7.5, least: .1, L: snow ? 2.4 : 8, size: snow ? .005 : .0042, long: 1.2, colour: snow ? [.95, .965, .985] : clod, life: 1.5, bounce: .08, jitter: snow ? .06 : .3 });
    if (!snow) { scab(e, 2000, 1); jet(DUST, 1, 0, { t: Q.t + .35, cone: .3, n: 4, v: .8, least: .2, size: .045 * r, takes: .4, thick: .28, rise: .55, life: 3.2, stir: .02, colour: [.74, .72, .7] }); }
    return true;
  }
  /* it goes into the water and the water goes up: steam, white and quick, over the round's own column */
  function water(o     )          {
    if (!on()) return false;
    const e = share(o), r = Math.cbrt(e), g = GAS[o.gas] || GAS.argon; X.water({ ...o, s: 1.15 * r });
    take({ ...o, n: [0, 0, 1] }, true); M.stats.hits++; gasOut(e, g, r); glow(e * .4, r, .04);
    jet(DUST, 1, .1, { cone: .7, n: 16, v: 9, least: .05, size: .06 * r, takes: .3, thick: 1.9, rise: 1.7, life: 1.9, stir: .03, colour: [.96, .975, .985], root: 1.6, rootFor: .08 });
    jet(DUST, 1, 0, { cone: -1.4, n: 10, v: 6, least: .2, size: .05 * r, thick: .9, rise: .5, life: 1.4, colour: [.96, .975, .985], flat: .7 });
    return true;
  }
  /* a man: the flash, a few threads of his clothes alight, and steam. It sears; it does not splash */
  function flesh(o     )          {
    if (!on()) return false;
    const e = share(o), g = GAS[o.gas] || GAS.argon, l = hypot(o.v[0], o.v[1], o.v[2]) || 1;
    take({ ...o, n: [-o.v[0] / l, -o.v[1] / l, -o.v[2] / l] }, false); M.stats.hits++; gasOut(e * .8, g, .85);
    jet(HOT, 1, 0, { cone: 1.2, n: 46 * e, v: 9, least: .1, L: 1.1, T: 2250, burn: .07, cool: .12, light: 4.5, size: .0027, bounce: .3, tint: GOLD });
    jet(HOT, 1, 0, { cone: 1.1, n: 18 * e, v: 2.2, least: .2, L: .5, g: .08, T: 1850, burn: .4, cool: .5, light: 3.6, size: .0028 });
    jet(DUST, 1, 0, { cone: .9, n: 7, v: 3.4, least: .1, size: .045, takes: .3, thick: .75, rise: .7, life: 1.7, stir: .02, colour: [.84, .83, .82], root: 1.8, rootFor: .08 });
    glow(e * .5, 1, .06);
    return true;
  }

  /* ---- the gun --------------------------------------------------------------------------------------------------------------- */
  /* AT THE MUZZLE. No powder, so no fire: what the field did not take along, thrown out after it in a ring and a wisp, in the gas's
     own colour, and a spray of drops off the last coil's guard */
  function flash(m     , gas        , t        )       {
    const g = GAS[gas] || GAS.argon, sim = root.sim, w = sim.windAt ? sim.windAt(m.x, m.y, m.z, sim.time) : sim.wind || Q, h = max(.05, m.z - (sim.heightAt ? sim.heightAt(m.x, m.y) || 0 : 0));
    const at = { x: m.x, y: m.y, z: m.z, t, ax: m.ax, ay: m.ay, az: m.az, wx: w.x || 0, wy: w.y || 0, floor: { nx: 0, ny: 0, h } };
    S.seed(m.x, m.y, m.z, t); M.stats.flashes++;
    HOT({ ...at, cone: .3, n: 3, v: 9, least: .2, L: .3, g: 0, T: 3000, burn: .01, cool: .022, light: 5.5, size: .062, tint: [...g.far, .95] });
    HOT({ ...at, cone: .1, n: 2, v: 5, least: .1, L: .3, g: 0, T: 3000, burn: .012, cool: .018, light: 6.5, size: .036, tint: [...g.near, .8] });
    HOT({ ...at, cone: -1.25, n: 64, v: 7, least: .7, L: .16, g: 0, T: 2950, burn: .012, cool: .03, light: 4, size: .0011, tint: [...g.far, .95] });
    HOT({ ...at, cone: .2, n: 40, v: 30, least: .08, L: .7, g: .3, T: 2850, burn: .03, cool: .06, light: 4.5, size: .0011, bounce: .3, tint: [...g.far, .8] });
    DUST({ ...at, cone: .25, n: 3, v: 5, least: .1, size: .022, takes: .3, thick: .16, rise: .4, life: 1.1, stir: .02, colour: [.86, .87, .9] });
  }
  /* THE BLOWER. Hot air out of the ports on both sides, for as long as they are open: a thin haze and what scale it brings with it */
  const PORT = .21;                                                  // m behind the muzzle
  function vent(u     , m     , T        )       {
    const l = hypot(m.ax, m.ay) || 1, rx = -m.ay / l, ry = m.ax / l, sim = root.sim, left = u.plasmaVent - sim.time, first = !VENT.has(u.id);
    if (!first && T - (VENT.get(u.id) || 0) < .045) return; VENT.set(u.id, T); if (first) M.stats.vents++;
    const w = sim.windAt ? sim.windAt(m.x, m.y, m.z, sim.time) : sim.wind || Q, h = max(.05, m.z - (sim.heightAt ? sim.heightAt(m.x, m.y) || 0 : 0)), k = min(1, left / .8);
    S.seed(m.x, m.y, T, u.id);
    for (const s of [-1, 1]) {
      const at = { x: m.x - m.ax * PORT + rx * s * .03, y: m.y - m.ay * PORT + ry * s * .03, z: m.z - m.az * PORT, t: T, ax: rx * s - m.ax * .25, ay: ry * s - m.ay * .25, az: .18, wx: w.x || 0, wy: w.y || 0, floor: { nx: 0, ny: 0, h } };
      DUST({ ...at, cone: .12, n: 2, v: 6 * (.5 + .5 * k), least: .3, size: .013, takes: .3, thick: .42 * k, rise: 1.3, life: .75, stir: .03, colour: [.88, .89, .91], root: first ? 1.6 : 0, rootFor: .1 });
      if (first || S.next() < .4 * k) HOT({ ...at, cone: .3, n: first ? 16 : 2, v: 7, least: .15, L: 1.2, T: 1950, burn: .1, cool: .16, light: 4, size: .0016, bounce: .3 });
    }
  }
  const VENT                   = new Map();

  /* WHAT THE GUN ITSELF GIVES OFF, for its drawing (gl-guns.ts uArc). `row`: its first-person row (pov-weapons.ts), which says where its
     coils and its gauge are.
       its coils    the bank fills between shots, and the light runs along them as it does: at the far end, it is ready. A man who is not
                    about to fire lets it down, and there is a pilot light and no more; he would be seen by it at night
       its gauge    gas alight up to what is left in the cell
       its throat   as hot as the battle has it (barrels.ts), and its skin 700 degrees hotter for a moment after each shot: all of a
                    shot's heat goes in by the skin, and is into the metal behind it in a fifteenth of a second */
  const ARC = new Float32Array(16), LIT                = new Map();
  function arcOf(u     , row     )                      {
    const sim = root.sim, gl = GL(), w = u && W[u.weaponId], A = row && row.arc; if (!A || !w || !w.ring || !sim || !on()) return null;
    const T = gl && gl.timeDrawn ? gl.timeDrawn() : sim.time, g = GAS[gasFor(u)] || GAS.argon, since = u.shotAt != null ? T - u.shotAt : 1e9, off = u.plasmaVent > T || u.reloadUntil > T || !(u.rounds > 0) || u.alive === false;
    let l = LIT.get(u.id); if (!l || l.u !== u) LIT.set(u.id, l = { u, q: 0, t: T, x: 0, y: 0, z: 0, hx: 0, hy: 0, hz: 0, K: 288, at: -1, g }); const dt = max(0, min(.2, T - l.t)), rate = w.cyclic / 60, ready = !off && (since < 4 || u.possessed || !!u.target);
    l.q = since * rate < 1 && since >= 0 ? (off ? 0 : max(0, since * rate)) : ready ? min(1, l.q + dt * rate) : max(0, l.q - dt * (off ? 6 : .8)); l.t = T; l.g = g;
    const C = sim.barrelTemp ? sim.barrelTemp(u, T) : 15, air = sim.airTempC ? sim.airTempC() : 15, skin = since >= 0 && since < 1 ? 700 * Math.exp(-since / .066) : 0;
    ARC[0] = g.tube[0]; ARC[1] = g.tube[1]; ARC[2] = g.tube[2]; ARC[3] = off ? 400 : 17000; ARC[4] = A.from; ARC[5] = A.to; ARC[6] = l.q; ARC[7] = row.sightH;
    ARC[8] = A.foot; ARC[9] = A.top; ARC[10] = u.reloadUntil > T ? 0 : min(1, (u.rounds || 0) / w.magazine); ARC[11] = 9000; ARC[12] = C + skin + 273; ARC[13] = air + (C - air) * .62 + 273; l.K = C + 273;
    return ARC;
  }
  /* and what of that falls round it: 7 candela with the coils full, and the throat's own, 4 candela when it is at its hottest (a hot face's
     orange light goes as exp(-24000 / T): at 800 degrees there is next to none) */
  function lights(push     )       {
    if (!LIT.size || !on()) return; const gl = GL(), T = gl.timeDrawn();
    for (const [id, l] of LIT) {
      if (T - l.t > 2 || T < l.t - 2) { LIT.delete(id); continue; } if (Math.abs(T - l.at) >= .1) continue;
      if (l.q > .04) push(l.x, l.y, l.z, 7 * l.q, l.g.tube[0], l.g.tube[1], l.g.tube[2], 0, false, 6);
      if (l.K > 1000) push(l.hx, l.hy, l.hz, 4 * Math.exp(24000 * (1 / 1350 - 1 / l.K)), 1, .42, .1, 0, false, 5);
    }
  }

  /* ---- once a picture, when every gun in it has been placed (gl-world.ts, by gunsmoke's own frame) -------------------------------- */
  const last                   = new Map(); let seq = 0, of      = null;
  function frame()       {
    const sim = root.sim, gl = GL(); if (!sim || !gl || !gl.timeDrawn) return;
    if (of !== sim) { of = sim; seq = 0; last.clear(); VENT.clear(); LIT.clear(); if (root.CinderEngine && root.CinderEngine.since) for (const ev of root.CinderEngine.since(sim, 0)) seq = max(seq, ev.seq); }
    if (!on()) return; const T = gl.timeDrawn();
    for (const e of sim.effects) {
      if (e.type !== 'muzzle' || e.owner == null) continue;
      const u = sim.unitById(e.owner), w = u && W[u.weaponId]; if (!w || !w.ring) continue;
      const left = sim.time - (e.max - e.life), was = last.get(e.owner); if (T < left - .002 || was != null && Math.abs(left - was) < .02) continue;
      const m = gl.muzzleOf(e.owner); if (!m) { if (T - left > .1) last.set(e.owner, left); continue; }
      last.set(e.owner, left); flash(m, gasFor(u), left);
    }
    const E = root.CinderEngine;
    if (E && E.since) for (const ev of E.since(sim, seq)) { seq = max(seq, ev.seq); if (ev.type === 'plasmaend' && ev.data) apart(ev.data, ev.t); }
    /* the guns in the picture: where each one's light is, for the next; and any that is blowing (by the men drawn, and not by the battle's
       own list, which stays where the battle is run) */
    for (const l of LIT.values()) {
      if (T - l.t > .1) continue; const u = l.u, m = gl.muzzleOf(u.id); if (!m) continue;
      l.x = m.x - m.ax * .13 + (m.ux || 0) * .04; l.y = m.y - m.ay * .13 + (m.uy || 0) * .04; l.z = m.z - m.az * .13 + .04; l.at = T;
      l.hx = m.x - m.ax * PORT; l.hy = m.y - m.ay * PORT; l.hz = m.z - m.az * PORT + .05;
      if (u.plasmaVent > sim.time) vent(u, m, T); else VENT.delete(u.id);
    }
  }
  /* its field gave way: what was going round flies straight on out, and so makes a ring across the way it was going; what was at its
     middle runs on ahead; and the ring hangs a moment as wisps, going out */
  function apart(d     , t        )       {
    const l = hypot(d.vx, d.vy, d.vz) || 1, g = GAS[d.gas] || GAS.argon;
    take({ x: d.x, y: d.y, z: d.z, t, n: [d.vx / l, d.vy / l, d.vz / l], v: [d.vx, d.vy, d.vz] }, false); M.stats.ended++;
    jet(HOT, 1, 0, { cone: -1.53, n: 150, v: 34, least: .8, L: .62, g: .1, T: 3000, burn: .035, cool: .075, light: 5, size: .0022, tint: [...g.near, .9] });
    jet(HOT, 1, 0, { cone: -1.5, n: 34, v: 21, least: .62, L: .42, g: 0, T: 2900, burn: .05, cool: .1, light: 2, size: .013, tint: [...g.far, .95] });
    jet(HOT, 1, 0, { cone: .3, n: 60, v: 40, least: .15, L: 1.1, g: .1, T: 2950, burn: .04, cool: .09, light: 4.5, size: .0021, tint: [...g.far, .9] });
    jet(HOT, 1, 0, { cone: 1.2, n: 2, v: 2, least: .2, L: .4, g: 0, T: 3000, burn: .01, cool: .02, light: 6, size: .1, tint: [...g.far, .95] });
    lamp(d.x, d.y, d.z, 2600, g.far, .03, t, 3);
  }
  const gasFor = (u     )         => { const P = SIM.Simulation.plasmaGunModel; return P ? P.gas[u.team === 1 ? 1 : 0] : 'argon'; };
  /* is this man's gun one whose fire is made here (gl-world.ts: then the powder's flash is not) */
  const fires = (u     )          => { const w = u && W[u.weaponId]; return !!(w && w.ring) && on(); };
  /* the colour of the light his shot throws round him, or null for a powder's */
  function lightOf(owner     )                  {
    const sim = root.sim, u = owner != null && sim ? sim.unitById(owner) : null, w = u && W[u.weaponId];
    return w && w.ring ? (GAS[gasFor(u)] || GAS.argon).far : null;
  }

  const API = root.CinderPlasmaFX = { model: M, on, face, ground, water, flesh, frame, fires, lightOf, flash, vent, apart, arcOf, lights };
  if (GL()) GL().plasma = API;
})();
