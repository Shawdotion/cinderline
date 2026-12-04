/* Smoke, as it looks 7.2.1: shapes and directions. The drawn smoke keeps the field's smoke: the height profile holds each
   column's mass and reads a slab's own value at a man's eye and chest, its integral is had exactly (the column to the
   top, the mean a step of the walk meets between two heights), and the shader's copies are the same functions; (Plume
   7.280) the billows are a lognormal fluctuation of mean one at every strength, near and far, so they move density about
   without adding or taking any, nearly even in a mixed veil and in lumps with clear pockets in a young cloud or at a
   torn edge; the noise tiles on every
   channel and axis; a tile is packed for the card as the grids hold it; index.html loads the renderer after the
   battlefield renderer and outside the battle's scripts.
   node tests/test-smokelook-721.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
const L = require(base + 'smoke-look.js');
const tests = [];
const test = (n, f) => tests.push([n, f]);

const H = [0.8, 1.4, 5.8];           // the field's slabs (smoke-field.ts LAYER_H)
const column = (s0, s1, s2) => { let m = 0; const dh = 0.002; for (let h = dh / 2; h < 8; h += dh) m += L.profile(s0, s1, s2, h) * dh; return m; };

test('the height profile keeps a column\'s mass', () => {
  const cases = [[1, 1, 1], [2, 0.8, 0.05], [0.3, 0.6, 0.6], [0.05, 0.1, 0.4], [1.5, 0.2, 0], [0, 0, 0.5], [0.4, 0.4, 0.02]];
  for (const [a, b, c] of cases) {
    const want = a * H[0] + b * H[1] + c * H[2], got = column(a, b, c);
    assert.ok(Math.abs(got - want) <= 0.03 * want + 1e-9, `slabs ${a}, ${b}, ${c}: drawn ${got.toFixed(4)} against ${want.toFixed(4)}`);
  }
});

test('at a lying man\'s height and a standing man\'s eye the drawn smoke is the slab\'s own', () => {
  for (const [a, b, c] of [[1, 0.5, 0.2], [0.2, 0.9, 0.3]]) {
    for (const [h, want] of [[0.4, a], [1.5, b], [1.65, b]]) assert.ok(Math.abs(L.profile(a, b, c, h) - want) < 1e-12, h + ' m: ' + L.profile(a, b, c, h));
  }
  assert.equal(L.profile(1, 1, 1, 8.5), 0, 'nothing above the field');
});

test('the profile\'s integral is had exactly: to the top it is the column, between two heights the mean a step meets', () => {
  for (const [a, b, c] of [[1, 1, 1], [2, 0.8, 0.05], [0.05, 0.1, 0.4], [0, 0, 0.5], [0.4, 0.4, 0.02]]) {
    const col = a * H[0] + b * H[1] + c * H[2];
    assert.ok(Math.abs(L.profileTo(a, b, c, 8) - col) < 1e-12 * (1 + col), `slabs ${a}, ${b}, ${c}: to 8 m ${L.profileTo(a, b, c, 8)} against ${col}`);
    for (const [ha, hb] of [[0, 8], [0.3, 1.2], [1.9, 2.6], [2.5, 7.9], [-1, 0.5], [7.5, 9]]) {
      let m = 0; const n = 20000; for (let i = 0; i < n; i++) m += L.profile(a, b, c, ha + (hb - ha) * (i + 0.5) / n) / n;
      assert.ok(Math.abs(L.profileMean(a, b, c, ha, hb) - m) < 1e-4 * (1 + m), `slabs ${a}, ${b}, ${c}, ${ha} to ${hb} m: ${L.profileMean(a, b, c, ha, hb)} against ${m}`);
    }
  }
});

test('the shader\'s profile, its integral and its mean are the same functions as the ones tested', () => {
  /* the GLSL text, read as JavaScript: its functions become functions, its floats and vec2s lets, vec3 s a three-element
     object and a vec2 a two-element one */
  const js = L.PROFILE_GLSL
    .replace(/(?:float|vec2) (\w+)\(([^)]*)\)\{/g, (m, n, a) => 'function ' + n + '(' + a.replace(/\b(float|vec3) /g, '') + '){')
    .replace(/\b(?:float|vec2) /g, 'let ');
  const G = new Function('clamp', 'max', 'abs', 'vec2', js + '\nreturn { profile, profileTo, profileMean };')(
    (x, a, b) => Math.min(b, Math.max(a, x)), Math.max, Math.abs, (x, y) => ({ x, y }));
  for (const s of [[1, 1, 1], [2, 0.8, 0.05], [0.05, 0.1, 0.4], [0, 0, 0.5]]) for (let h = -0.5; h <= 8.6; h += 0.05) {
    const v = { x: s[0], y: s[1], z: s[2] };
    for (const [n, a, b] of [['profile', L.profile(s[0], s[1], s[2], h), G.profile(v, h)], ['to', L.profileTo(s[0], s[1], s[2], h), G.profileTo(v, h)],
      ['mean', L.profileMean(s[0], s[1], s[2], h, h + 0.7), G.profileMean(v, h, h + 0.7)]])
      assert.ok(Math.abs(a - b) < 1e-9, `${n}, slabs ${s} at ${h.toFixed(2)} m: ${a} against the shader's ${b}`);
  }
});

/* (Plume 7.280) The shader's billows, written out on the CPU with the very noise it is given: density is the field's
   mean times F, F made from a coarse and a fine turbulence value (read at two unrelated points, as the shader's fine
   lookup is turned and pushed about against the coarse) at a strength s, with the fine part's weight w fading to nought
   far off. (Through the gaps 7.290) Read as the walk and the card read it, between texels at random places: the tables
   are measured so, and read at the texels themselves the noise is not what either of them reads. */
const N = L.makeNoise(), D = N.data, M = D.length / 4, model = L.model, BW = CinderSmokeBillows;
const Fat = (a, b, s, w) => L.fluctuation(N, s, L.coarseOf(D[a] / 255, D[a + 1] / 255, D[a + 2] / 255), L.fineOf(D[b] / 255, D[b + 1] / 255, D[b + 2] / 255), w);
function meanF(s, w, K) {
  let sum = 0;
  const r = BW.rng(7), c = new Float64Array(4), f = new Float64Array(4);
  for (let k = 0; k < K; k++) {
    BW.sampleNoise(D, r(), r(), r(), c, 3); BW.sampleNoise(D, r(), r(), r(), f, 3);
    sum += L.fluctuation(N, s, L.coarseOf(c[0], c[1], c[2]), L.fineOf(f[0], f[1], f[2]), w);
  }
  return sum / K;
}

test('the billows move smoke about and keep its mean, a veil or a young cloud, near or far', () => {
  for (const s of [model.sLo, 0.8, model.sHi]) for (const w of [1, 0.5, 0]) {
    const got = meanF(s, w, 60000);
    assert.ok(Math.abs(got - 1) < 0.03, `strength ${s}, fine weight ${w}: F averages ${got.toFixed(4)}`);
  }
});

test('a mixed veil is nearly even; a young cloud, and the torn edge of any cloud, is lumps with clear pockets between', () => {
  const veil = L.strength(0.02, 0.02, 0.01, 0), young = L.strength(0.8, 0.6, 0.3, 0), edge = L.strength(0.02, 0.02, 0.01, 1 / model.edge);
  assert.ok(Math.abs(veil - model.sLo) < 1e-12 && Math.abs(young - model.sHi) < 1e-12 && Math.abs(edge - model.sHi) < 1e-12, `strengths ${veil}, ${young}, ${edge}`);
  const pockets = (s) => { let n = 0; for (let i = 0; i < 4000; i++) if (Fat((i * 61 % M) * 4, (i * 97 % M) * 4, s, 1) < 0.5) n++; return n / 4000; };
  const pv = pockets(veil), py = pockets(young);
  assert.ok(pv < 0.15 && py > 0.4, `space under half the mean: veil ${pv.toFixed(2)}, young cloud ${py.toFixed(2)}`);
});

test('the noise tiles: on every channel and axis the step across the seam is an ordinary neighbour\'s step', () => {
  const S = 64, at = (x, y, z, c) => D[((z * S + y) * S + x) * 4 + c];
  for (let c = 0; c < 4; c++) for (let axis = 0; axis < 3; axis++) {
    let seam = 0, inner = 0, n = 0;
    for (let u = 0; u < S; u += 3) for (let v = 0; v < S; v += 3) {
      const p = (i) => axis === 0 ? [i, u, v] : axis === 1 ? [u, i, v] : [u, v, i];
      seam += Math.abs(at(...p(0), c) - at(...p(S - 1), c));
      inner += Math.abs(at(...p(31), c) - at(...p(32), c));
      n++;
    }
    assert.ok(seam / n < 1.5 * (inner / n) + 1, `channel ${c}, axis ${axis}: seam ${(seam / n).toFixed(1)} against inside ${(inner / n).toFixed(1)}`);
  }
});

test('a tile is packed for the card as the grids hold it: smoke and dust added, the ground the grid\'s', () => {
  for (const f of ['smoke-field.js']) require(base + f);
  const F = CinderSmokeField;
  const geo = { groundAt: (x, y) => 2 + 0.01 * x, roofedAt: () => false, solidsIn: () => [], solidity: () => 1 };
  const field = F.create(64, 64, geo);
  F.inject(field, 20, 20, 1, 40);            // smoke in the middle slab
  F.inject(field, 21, 20, 0, 12, true);      // dust on the ground beside it
  const tile = (Math.floor((20 - field.origin) / 16)) + (Math.floor((20 - field.origin) / 16)) * field.tilesX;
  const out = new Float32Array(1024);
  const r = L.packTile(field, tile, out, null);
  const S = field.smoke, Dg = field.dust, ss = S.dir[tile], ds = Dg.dir[tile];
  assert.ok(ss >= 0 && ds >= 0, 'both grids keep the tile');
  let sum = 0;
  for (let c = 0; c < 256; c++) {
    for (let L0 = 0; L0 < 3; L0++) {
      const want = S.cur[ss * 768 + L0 * 256 + c] + Dg.cur[ds * 768 + L0 * 256 + c];
      assert.ok(Math.abs(out[c * 4 + L0] - want) < 1e-12);
      sum += want;
    }
    assert.equal(out[c * 4 + 3], S.ground[ss * 256 + c]);
  }
  assert.ok(Math.abs(r.sum - sum) < 1e-9 && r.dust > 0 && r.dust < r.sum);
});

test('index.html loads the renderer after the battlefield renderer, outside the battle', () => {
  const order = [...fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(order.indexOf('smoke-look.js') > order.indexOf('gl-world.js'));
  assert.ok(order.indexOf('smoke-look.js') > order.indexOf('portraits.js'));
});

let ok = 0;
for (const [n, f] of tests) { try { f(); ok++; console.log('ok   ' + n); } catch (e) { console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(ok + ' of ' + tests.length + ' passed');
process.exitCode = ok === tests.length ? 0 : 1;
