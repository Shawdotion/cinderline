/* GENERATED from src/cloud-light.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* cloud-light.ts (Borrowed light 7.425): A LAMP LAID ON LOW CLOUD LIGHTS THE GROUND UNDER IT.

   In the winter of 1944 the armies in the west stood their great searchlights two and three miles behind the line, in folds of the ground, and laid
   them on the cloud. Men lifted mines, mended roads and walked up to the line by what came back down, and wrote that it was about as much as a half moon
   gives. They called it artificial moonlight. Here the same lamp does the same by the law that sends it down a beach: nothing says how light the
   ground is but the lamp's own lumens and the cloud there is over the battle.

     WHAT GOES UP     The beam's lumens (beams.ts), less what the air, the rain and the smoke on the way turn aside.
     WHAT COMES BACK  A cloud's drops take no light, they only turn it, so what does not get through comes back:
                          R = 1 - 1 / (1 + 0.75 (1 - g) tau)
                      (two streams: g .85, how far forward a drop throws light; tau the cloud's depth). It is what the same cloud keeps off the
                      ground of the moon and the stars (night-light.ts pass): .77 for a rain cloud thirty deep, .96 for one two hundred.
     HOW WIDE         Light goes l = 1 / (beta (1 - g)) into it, some 150 m, before it has forgotten which way it was going, and wanders as far to
                      the side before it finds its way out. So a spot ten yards across comes back as a glow half a mile across.
     ON THE GROUND    A place that shines down evenly from H up lights level ground r to the side of it by the inverse square and the cosine
                      at either end; a glow that wide does so as though it stood 1.85 l higher (the whole sum, Hankel's, within a tenth):
                          E = I h^2 / (h^2 + r^2)^2        I = lumens x R / pi (cd),  h = H + 1.85 l
     TO AND FRO       The ground gives back rho of that (.15, snow .8), the cloud R of what it is given, and so on:
                      in all rho R / (1 - rho R) as much again, from h (2.2 + 1.2 rho R) up, so wide that it fills the shadows of the first.
                      A tenth more over grass; over snow more than the first throw, a mile off.
     WHAT STOPS IT    Walls, roofs, hills and leaves, as they stop the moon. Two lines are asked, to its near side and its far one, so what
                      stands before it throws a soft edge: hard to find under it, plain where it stands low and far off.
     A BROKEN SKY     On the atlas the cloud is asked for its depth over that very place at that minute (clouds.ts, the cloud that is drawn), so
                      a gap going by lets the light out and the ground goes dark.

   CHECKED: one great lamp (beams.ts `arc`, 80,000 lumens) under a rain cloud 600 m up puts .025 lux on the ground below it, where the battle's half moon
   puts .029 (night-light.ts). The men of 1945 wrote "equal to that of a half-moon" of two dozen lamps along five thousand yards, and by this law two
   dozen of these make two to eight. It is left so: the edition's account says why.

   sim._cloudLit is the list of what is lit so, made with the lamps each step (beams.ts step); night-light.ts skyLuxAt adds it to the sky's light where a
   thing stands, skyOver over a roof, so every reader of the light has it: eyes, goggles, a man's pace, a room by its windows, the picture.
   S.cloudLightModel.on is the switch. Nothing here is random. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation, DM = root.CinderDMath;
  if (!S || !DM || !S.beamModel) return;
  const P = S.prototype, BM = S.beamModel, PI = Math.PI;
  const CL      = S.cloudLightModel || (S.cloudLightModel = {});
  if (CL.on == null) CL.on = true;
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('cloudLightModel')) L.push('cloudLightModel'); }
  Object.assign(CL, {
    lift: 1.85,            // how much higher the glow stands than the cloud, in the depths l light goes into it
    again: [2.2, 1.2],     // and what goes to and fro, in the first's height
    half: 1.5,             // how far to either side of its middle the glow's two halves lie, in the same depths
    least: 2e-5,           // lux straight under it from which a lit cloud is reckoned (a tenth of a night of cloud and no moon)
    far: 12000,            // m along its beam that the cloud is looked for
    rho: [0.15, 0.8],      // what grass gives back, and snow (night-light.ts)
    keep: 4, moved: 0.1,   // s a man's shade from it is kept while he stands there, and how far it may have moved, in its own height
  });
  const twoStream = (tau        )         => 1 / (1 + 0.75 * 0.15 * tau);

  /* ---- where a beam meets the cloud ---------------------------------------------------------------------------------------- */
  const A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 }, O      = {};
  /* The glow a lamp at (x, y, z) shining along (dx, dy, dz) makes, for each lumen of its beam: where it is, how high, its candela (I, and I2 what goes to
     and fro). Null where there is no cloud for it, or a hill stands in the way. */
  function meet(sim     , x        , y        , z        , dx        , dy        , dz        )      {
    const SG = root.CinderSkyGlow, LS = root.CinderLightSeen; if (!SG || !SG.decksOver || !LS || !(dz > 0.03) || !sim.map) return null;
    const mx = sim.map.w / 2, my = sim.map.h / 2, on = (px        , py        )          => px >= 0 && py >= 0 && px <= sim.map.w && py <= sim.map.h;
    const g0 = sim.heightAt ? sim.heightAt(mx, my) || 0 : 0; let best      = null;
    for (const d of SG.decksOver(sim)) {
      const base = g0 + d.base, s = (base - z) / dz; if (s > CL.far) break; if (!(base - z > 20)) continue;
      const cx = x + dx * s, cy = y + dy * s; let hill = false;
      if (dz < 0.6 && sim.heightAt) for (let i = 1; i < 16 && !hill; i++) { const q = s * i / 16, px = x + dx * q, py = y + dy * q; hill = on(px, py) && z + dz * q < sim.heightAt(px, py); }
      if (hill) return null;
      /* the way up, and down again: haze, rain and fog turn light aside but on the whole forward, as the cloud's own drops do; smoke loses it */
      A.x = x; A.y = y; A.z = z; B.x = cx; B.y = cy; B.z = base; const up = LS.depth(sim, A, B, O), T1 = DM.exp(-(up.smoke || 0)) * twoStream(up.tau - (up.smoke || 0));
      const gz = on(cx, cy) && sim.heightAt ? sim.heightAt(cx, cy) : g0; A.x = cx; A.y = cy; A.z = gz + 1; const T2 = twoStream(LS.depth(sim, A, B, O).tau);
      /* the cloud there: the battle's own is whole; the sky's is asked how deep it is over that place now */
      let R = d.R; if (!d.own) { A.z = base - 100; B.z = g0 + d.top + 100; R = 1 - twoStream(LS.depth(sim, A, B, O).cloud); }
      const h = base - gz + CL.lift * d.deep, I = T1 * R * T2 / PI, b = CL.rho[sim.biome && sim.biome.snowCover ? 1 : 0] * R, E = I / (h * h);
      if (!best || E > best.E) best = { x: cx, y: cy, base, half: CL.half * d.deep, deep: d.deep, z: gz + h, I, z2: gz + h * (CL.again[0] + CL.again[1] * b), I2: I * b / (1 - b), E, R, T: T1 * T2, far: s };
    }
    return best;
  }
  /* (beams.ts land: a lamp whose line meets nothing. Looked at as often as where any beam lands, and kept with it) */
  BM.sky = function (sim     , b     , q     )       {
    if (q.sky === undefined) q.sky = CL.on && !b.ir ? meet(sim, b.x, b.y, b.z, b.dx, b.dy, b.dz) : null;
    const g = q.sky, lm = b.L.core * b.k; if (!g || !(g.E * lm > CL.least)) return;
    b.cloud = { id: b.key + b.id, b, x: g.x, y: g.y, base: g.base, half: g.half, deep: g.deep, z: g.z, I: g.I * lm, z2: g.z2, I2: g.I2 * lm, E: g.E * lm, R: g.R, far: g.far, lm };
  };

  /* ---- the light under it --------------------------------------------------------------------------------------------------- */
  /* on level ground at (x, y, z) from a place of I cd at (cx, cy, cz) that shines down evenly */
  const down = (I        , cx        , cy        , cz        , x        , y        , z        )         => { const h = cz - z, dx = cx - x, dy = cy - y, q = h * h + dx * dx + dy * dy; return h > 0 ? I * h * h / (q * q) : 0; };
  /* (a man stands on the ground; a bare place says how high it is, over the sea or over the ground: a height under the ground there is over it) */
  const HIGH = (sim     , p     )         => { const g = sim.heightAt ? sim.heightAt(p.x, p.y) || 0 : 0; return p.z == null || p.posture != null ? g : p.z < g - 1 ? g + p.z : p.z; };
  /* in the open, as over a roof */
  function open(sim     , p     )         {
    const C = sim._cloudLit; if (!C) return 0;
    const z = HIGH(sim, p); let E = 0; for (const c of C) E += down(c.I, c.x, c.y, c.z, p.x, p.y, z) + down(c.I2, c.x, c.y, c.z2, p.x, p.y, z); return E;
  }
  /* how much of it gets to a thing with its eye at z: a line to either half of it, no farther than it takes to clear any roof */
  const F = { x: 0, y: 0, z: 0 }, T = { x: 0, y: 0, z: 0 };
  function through(sim     , p     , c     , z        )         {
    const SH = S.nightModel.shade, dx = c.x - p.x, dy = c.y - p.y, r = Math.sqrt(dx * dx + dy * dy), ux = r > 1 ? dx / r : 1, uy = r > 1 ? dy / r : 0, H = Math.max(1, c.base - z); let m = 0;
    for (let i = -1; i <= 1; i += 2) {
      const q = r + i * c.half, k = Math.min(1, SH.up / H, SH.far / Math.sqrt(q * q + H * H));
      F.x = p.x; F.y = p.y; F.z = z; T.x = p.x + ux * q * k; T.y = p.y + uy * q * k; T.z = z + H * k;
      if (sim.losBlocked && sim.losBlocked(F, T, p, null)) continue;
      const leaf = sim.foliageAlong ? sim.foliageAlong(F, T, 0) : 0; m += leaf > 0 ? DM.exp(-SH.leaf * leaf) : 1;
    }
    return m / 2;
  }
  /* where a thing stands: the first throw as it gets to it, what goes to and fro as the crown over it leaves the sky's (o: night-light.ts shadeAt's record of
     it; a man's is kept on him, and his shade from each lit cloud with it) */
  function under(sim     , p     , z        , o     , kept         )         {
    const C = sim._cloudLit; if (!C) return 0;
    const g = HIGH(sim, p); let E = 0;
    for (const c of C) {
      const e = down(c.I, c.x, c.y, c.z, p.x, p.y, g); let m = 1;
      if (e > CL.least / 4) {
        let k      = null; if (kept) { if (!o.c) o.c = []; for (const q of o.c) if (q.id === c.id) { k = q; break; } }
        const far = CL.moved * (c.base - g);
        if (!k || sim.time - k.t >= CL.keep || sim.time < k.t || Math.abs(k.x - c.x) > far || Math.abs(k.y - c.y) > far) {
          m = through(sim, p, c, z); if (kept) { if (!k) o.c.push(k = { id: c.id, t: 0, x: 0, y: 0, m: 0 }); k.t = sim.time; k.x = c.x; k.y = c.y; k.m = m; }
        } else m = k.m;
      }
      E += e * m + down(c.I2, c.x, c.y, c.z2, p.x, p.y, g) * o.s;
    }
    return E;
  }
  /* the sky's light over a place and whatever stands on it (a room has its share of this by its windows, interior-light.ts) */
  P.skyOver = function (           p     )         { const E = this.ambientLux(); return this._cloudLit ? E + open(this, p) : E; };
  if (Array.isArray(S.battleShape) && !S.battleShape.includes('_cloudLit')) S.battleShape.push('_cloudLit');

  /* which way a lamp at (x, y, z) is pointed to light the ground about (gx, gy) by the cloud: {a, e, and the glow it makes there for each lumen}, or null */
  function lay(sim     , x        , y        , z        , gx        , gy        )      {
    const SG = root.CinderSkyGlow; if (!CL.on || !SG || !SG.decksOver || !sim.map) return null;
    const g0 = sim.heightAt ? sim.heightAt(sim.map.w / 2, sim.map.h / 2) || 0 : 0, ex = gx - x, ey = gy - y, D = Math.sqrt(ex * ex + ey * ey); let best      = null;
    for (const d of SG.decksOver(sim)) {
      const h = g0 + d.base - z; if (!(h > 20)) continue; const s = Math.sqrt(D * D + h * h), g = meet(sim, x, y, z, ex / s, ey / s, h / s);
      if (g && (!best || g.E > best.g.E)) best = { a: D > 1 ? DM.atan2(ey, ex) : null, e: DM.atan2(h, D), g };
    }
    return best;
  }
  /* and what `lm` lumens laid so would put on level ground at (x, y) */
  const wouldBe = (g     , lm        , x        , y        , z        )         => down(g.I * lm, g.x, g.y, g.z, x, y, z) + down(g.I2 * lm, g.x, g.y, g.z2, x, y, z);

  S.cloudLight = { model: CL, meet, lay, wouldBe, open, under, through, down };
  root.CinderCloudLight = S.cloudLight;
  if (typeof module !== 'undefined' && module.exports) module.exports = S.cloudLight;
})(typeof globalThis !== 'undefined' ? globalThis : this);
