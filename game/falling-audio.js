/* GENERATED from src/falling-audio.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* falling-audio.ts (Quarters 7.424): what a cover going down through the floor sounds like (falling-covers.ts), made from
   what makes it. Nothing is recorded, and nothing is a tone chosen by ear.

   GOING DOWN. It falls as the battle has it fall, v(t) = vt tanh(g t / vt), and three things sound as it does.
     THE AIR      it is a piston: what is under it can only get out round it, through a gap a few centimetres wide, so
                  the air there goes faster than the thing does by the share of its floor to the gap's, U = v A / a: 38 m/s
                  round a column 1.6 m square, 9 round a tree. A jet's noise is broad, its middle at a Strouhal number of
                  0.2 (f = 0.2 U / gap) and its pressure as the cube of its speed, so the hiss climbs and swells together,
                  and a tree, whose hole fits it more loosely for its size, hardly breathes at all.
     THE GUIDES   rollers over the joints and roughness of their rails, one every centimetre or so: f = v / 1.2 cm, as
                  loud as it is fast; and what they shake is the thing itself, which rings at its own low notes (a hollow
                  panelled box's, or a timber stem's: EST) that stay where they are whatever its speed.
     THE BUFFERS  half a tonne to a tonne stopped in a hand's breadth: a thud under everything, then the plate that
                  closes over it, a sixth of a second after.
   SHUTTING. A tree's crown is drawn in first: a small geared motor to a bough, no two quite alike, whose whine follows
   the speed the law of the boughs gives it (up from nothing and down to nothing), the leaves brushing over each other as
   the square of that, and each bough coming to rest against the pole.

   The page plays them from the list the picture is drawn from (sim.sinking), at the moment drawn, as loud at a metre as
   the men hear them (S.fallingModel L1 and motors), through the ear every other sound goes through (soundscape.ts heard).
   S.coverVoice has the renders, which a test runs without a page. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation, FC = S && S.fallingModel;
  if (!FC) return;
  const TAU = Math.PI * 2;
  const dice = (seed        ) => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  /* a thing struck rings at its own notes: [Hz, seconds to a third, share] */
  function ring(out              , at        , sr        , notes            , k        )       {
    for (const [f, d, g] of notes) for (let i = 0, n = Math.min(out.length - at, Math.round(d * 7 * sr)), w = TAU * f / sr; i < n; i++) out[at + i] += k * g * Math.exp(-i / (d * sr)) * Math.sin(w * i);
  }
  /* noise with a middle that moves: a band filter of two states, its middle set as it goes */
  function band(q        ) {
    let a = 0, b = 0, g = 0, h = 0; const k = 1 / q;
    return { at(f        , sr        ) { g = Math.tan(Math.PI * Math.min(.45, f / sr)); h = 1 / (1 + g * (g + k)); }, run(x        ) { const v1 = h * (a + g * (x - b)), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; return k * v1; } };
  }
  function finish(out              , sr        )               {
    let p = 0; const n = out.length, e = Math.round(.03 * sr);
    for (let i = 0; i < n; i++) { if (i > n - e) out[i] *= (n - i) / e; p = Math.max(p, Math.abs(out[i])); }
    if (p > 0) for (let i = 0; i < n; i++) out[i] *= .85 / p;
    return out;
  }
  const VOICE      = S.coverVoice = {
    /* {H: metres it goes down, area: of its floor, round: its edge's length, gap, timber} */
    fall(sr        , seed        , o     )               {
      const r = dice(seed), T = S.coverDropTime(o.H), out = new Float32Array(Math.round((T + .8) * sr)), nT = Math.round(T * sr);
      const jet = o.area / Math.max(.02, o.round * o.gap), air = band(.8), guide = band(2.2), body = (o.timber ? [[112, 9, .5], [236, 12, .3]] : [[62, 8, .7], [97, 9, .5], [148, 10, .35]]).map(([f, q, g]) => { const b = band(q); b.at(f, sr); return { b, g }; });
      for (let i = 0; i < nT; i++) {
        const v = FC.vt * Math.tanh(FC.g * (i / sr) / FC.vt), U = v * jet, x = r() * 2 - 1, y = r() * 2 - 1;
        if ((i & 31) === 0) { air.at(Math.max(30, .2 * U / o.gap), sr); guide.at(Math.max(20, v / .012), sr); }
        const roll = guide.run(y) * v / FC.vt;
        let s = air.run(x) * Math.pow(U / 38, 3) * 1.6 + roll * .3;
        for (const q of body) s += q.b.run(roll) * q.g * 1.5;
        out[i] += s;
      }
      ring(out, 0, sr, [[1850, .004, .5], [3120, .0028, .3], [640, .008, .35]], .45);                       // the latch let go
      const hit = o.timber ? .75 : 1.15, dull = band(.7); dull.at(180, sr);
      ring(out, nT, sr, [[41, .09, 1], [78, .06, .55], [133, .04, .3]], hit);
      for (let i = 0, n = Math.min(out.length - nT, Math.round(.06 * sr)); i < n; i++) out[nT + i] += dull.run(r() * 2 - 1) * Math.exp(-i / (.012 * sr)) * hit;
      ring(out, nT + Math.round(.16 * sr), sr, [[235, .05, .5], [415, .034, .35], [790, .018, .18]], .4);   // the plate over it
      return finish(out, sr);
    },
    /* {T: seconds it takes, n: boughs} */
    shut(sr        , seed        , o     )               {
      const r = dice(seed), out = new Float32Array(Math.round((o.T + .25) * sr)), nT = Math.round(o.T * sr), leaf = band(.7);
      leaf.at(3600, sr);
      const M = Array.from({ length: o.n }, () => ({ f: 780 * (1 + (r() - .5) * .07), ph: r() * TAU, g: .6 + .8 * r(), w: 0 }));
      let grain = 0;
      for (let i = 0; i < nT; i++) {
        const s = i / nT, v = 4 * s * (1 - s);           // the boughs' own speed, 1 at the most (arena-tree.ts fold)
        let x = 0;
        for (const m of M) {
          if ((i & 63) === 0) m.w += (r() - .5) * .012 - m.w * .2;
          m.ph += TAU * m.f * v * (1 + m.w) / sr;
          x += m.g * (Math.sin(m.ph) + .5 * Math.sin(2 * m.ph + 1) + .3 * Math.sin(5 * m.ph)) * v;
        }
        if (i % 160 === 0) grain = Math.pow(r(), 3);
        out[i] += x / o.n * .5 + leaf.run(r() * 2 - 1) * (.25 + 1.5 * grain) * v * v;
      }
      for (let k = 0; k < o.n; k++) ring(out, Math.round((o.T - .05 + r() * .07) * sr), sr, [[560 + r() * 160, .011, .5], [1120 + r() * 260, .007, .3]], .16);
      return finish(out, sr);
    },
  };

  if (typeof document === 'undefined') return;
  const AM = root.CinderAmbience;
  if (!AM || !AM.add || !AM.buffer) return;
  function player()      { try { return typeof audio !== 'undefined' && audio && audio.player && (typeof audioOn === 'undefined' || audioOn) ? audio : null; } catch (e) { return null; } }
  const ST      = { sim: null, done: new Map() };
  function play(au     , SS     , kind        , C     , o     , at     , dB        )       {
    const pl = SS.heard(at, dB, .004, at.z);
    if (!pl) return;
    const v = C.n % 3, b = AM.buffer('cover-' + kind + '-' + v + '-' + Object.values(o).map((q     ) => Math.round(q * 100)).join('-'), (sr        ) => VOICE[kind](sr, 401 + v * 7919, o));
    au.player.play(b, Object.assign({}, pl, { volume: .9 * pl.audible }));
  }
  AM.add(function () {
    const sim = root.sim, L = sim && sim.sinking, SS = root.CinderSoundscape;
    if (!L || !L.length || !SS || !SS.heard) return;
    const au = player();
    if (!au) return;
    if (ST.sim !== sim) { ST.sim = sim; ST.done = new Map(); }
    const TW = root.CinderTween, now = TW && TW.valid ? TW.time : sim.time;
    for (const C of L) {
      const o = sim.objects[C.ids[0]], st = ST.done.get(C.n) || 0;
      if (!o || st === 3) continue;
      const g = sim.heightAt ? sim.heightAt(o.x, o.y) : 0, tree = C.tree != null ? sim.trees[C.tree] : null, D = tree && S.arenaTree && S.arenaTree.is(tree.kind) ? S.arenaTree.dims[tree.kind] : null;
      if (!(st & 1) && now >= C.at) {
        ST.done.set(C.n, st | 1);
        if (C.fold > 0 && D && now - C.at < .3) play(au, SS, 'shut', C, { T: C.fold, n: D.n }, { x: o.x, y: o.y, z: g + D.zs + .4 }, FC.motors);
      }
      if (now >= C.at + C.fold && !((ST.done.get(C.n) || 0) & 2)) {
        ST.done.set(C.n, 3);
        const box = D ? { area: Math.PI * D.d * D.d / 4, round: Math.PI * D.hole * 2, gap: D.hole - D.d / 2, timber: 1 } : { area: o.w * o.d, round: 2 * (o.w + o.d), gap: .04, timber: tree ? 1 : 0 };
        if (now - C.at - C.fold < .3) play(au, SS, 'fall', C, { H: C.H, ...box }, { x: o.x, y: o.y, z: g + .3 }, FC.L1);
      }
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
