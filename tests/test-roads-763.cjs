/* The roads 7.63: roads as their traffic, weather and years leave them. Shape and direction.
   - a made road's carriageway is crowned 1 in 40 to its middle, eased level at a junction; a track is not
   - a track in the battle's grass map: grass on the hump and at the sides, bare earth in its two ruts
   - the road's frame for the drawing (gl-world.js roadFrame): at each point near a road, the nearer of the two pieces
     it lists is the nearest road there, as a search of every piece finds it
   node tests/test-roads-763.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const make = (set, seed) => { S.settings = set; const s = new S(seed); s.heightAt(1, 1); return s; };
const town = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', environment: 'woodland', mode: 'skirmish', mapSize: 480, squads: 2, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0 };
const pieces = (s, keep) => { const out = []; for (const r of s.roads) { if (!keep(r) || !r.points) continue; for (let i = 0; i + 1 < r.points.length; i++) out.push([...r.points[i], ...r.points[i + 1], (r.width || 4) / 2, r]); } return out; };

test('A made road is crowned 1 in 40 to its middle, eased level at a junction; a track is not', () => {
  const s = make(town, 3), P = pieces(s, (r) => !r.track && !r.circuit);
  let n = 0, low = Infinity, high = 0, mouth = 0, mouthN = 0;
  for (const [ax, ay, bx, by, hw] of P) {
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    for (let t = 20; t < L - 20; t += 7) {
      const x = ax + ux * t, y = ay + uy * t; if (x < 10 || y < 10 || x > s.map.w - 10 || y > s.map.h - 10) continue;
      /* how far to another road's carriageway */
      let other = Infinity; for (const q of P) if (q[5] !== P.find((p) => p[0] === ax && p[1] === ay)[5]) { const dx = q[2] - q[0], dy = q[3] - q[1], l2 = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / l2)); other = Math.min(other, Math.hypot(q[0] + dx * u - x, q[1] + dy * u - y) - q[4]); }
      const rise = s.heightAt(x, y) - (s.heightAt(x - uy * hw, y + ux * hw) + s.heightAt(x + uy * hw, y - ux * hw)) / 2, want = hw / 40;
      if (other > 12) { n++; low = Math.min(low, rise / want); high = Math.max(high, rise / want); }
      else if (other < 1) { mouthN++; mouth = Math.max(mouth, Math.abs(rise)); }
    }
  }
  console.log('  ' + n + ' sections clear of junctions: the middle over the edges ' + low.toFixed(2) + ' to ' + high.toFixed(2) + ' of 1 in 40; ' + mouthN + ' in junction mouths, at most ' + (mouth * 100).toFixed(1) + ' cm');
  assert(n >= 20, 'too few sections: ' + n);
  assert(low > .6 && high < 1.1, 'the crown is not 1 in 40 to the middle: ' + low.toFixed(2) + ' to ' + high.toFixed(2));
  assert(mouthN === 0 || mouth < .015, 'a junction is not level: ' + mouth.toFixed(3));
  /* a track (the steppe's) lies on the country as it was: the same ground with the crown switched off, to the bit */
  const steppe = { ...town, mapSize: 360, scenario: 'none', country: 'TREE BELTS' }, CR = S.roadCrownModel;
  const t = make(steppe, 2); CR.on = false; let t0; try { t0 = make(steppe, 2); } finally { CR.on = true; }
  const T = pieces(t, (r) => r.track); assert(T.length > 0, 'no track on the steppe');
  let same = 0, m = 0; for (const [ax, ay, bx, by, hw] of T) { const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    for (let u = 5; u < L - 5; u += 3) for (const o of [-hw, 0, hw]) { const x = ax + ux * u - uy * o, y = ay + uy * u + ux * o; m++; if (Object.is(t.heightAt(x, y), t0.heightAt(x, y))) same++; } }
  assert(m > 100 && same === m, 'a track changed by the crown at ' + (m - same) + ' of ' + m + ' points');
});

test('A track in the battle\'s grass map: grass on the hump and at the sides, bare earth in its two ruts', () => {
  const t = make({ ...town, mapSize: 360, scenario: 'none', country: 'TREE BELTS' }, 2), G = t.swardGrid(), K = S.groundKinds;
  const kindAt = (x, y) => G.kind[Math.floor(y / G.c) * G.w + Math.floor(x / G.c)];
  let hump = 0, rut = 0, n = 0;
  for (const [ax, ay, bx, by] of pieces(t, (r) => r.track && r.surface == null)) { const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    for (let u = 10; u < L - 10; u += 5) { const x = ax + ux * u, y = ay + uy * u; if (x < 5 || y < 5 || x > t.map.w - 5 || y > t.map.h - 5) continue; n++;
      if (kindAt(x, y) === K.grass) hump++;
      if (kindAt(x - uy * .8, y + ux * .8) === K.earth && kindAt(x + uy * .8, y - ux * .8) === K.earth) rut++; } }
  console.log('  ' + n + ' places along the tracks: grass on the hump at ' + hump + ', both ruts bare at ' + rut);
  assert(n > 30 && hump > .9 * n && rut > .9 * n, 'hump ' + hump + ', ruts ' + rut + ' of ' + n);
});

test('The road\'s frame for the drawing: the nearer of the two pieces a metre lists is the nearest road there', () => {
  const src = fs.readFileSync(path.join(TREE, 'gl-world.js'), 'utf8'), a = src.indexOf('const ROADF='), b = src.indexOf('GL.roadFrame=ROADF;', a);
  assert(a > 0 && b > a, 'no road frame in gl-world.js');
  const tex = []; const C = { TEXTURE_2D: 1, UNPACK_ALIGNMENT: 2, RGBA: 3, RGBA8: 4, UNSIGNED_BYTE: 5, RGBA32F: 6, FLOAT: 7, TEXTURE_MIN_FILTER: 8, NEAREST: 9, TEXTURE_MAG_FILTER: 10, TEXTURE_WRAP_S: 11, CLAMP_TO_EDGE: 12, TEXTURE_WRAP_T: 13 };
  const gl = Object.assign({ createTexture: () => ({}), bindTexture() {}, pixelStorei() {}, texParameteri() {}, texImage2D: (t, l, ifmt, w, h, bd, f, ty, data) => tex.push({ ifmt, w, h, data }) }, C);
  for (const [set, seed] of [[town, 3], [{ ...town, mapSize: 360, scenario: 'none', country: 'HEDGEROWS' }, 2]]) {
    const sim = make(set, seed); tex.length = 0;
    const F = new Function('gl', 'sim', 'GL', src.slice(a, b) + 'roadFrame();return ROADF;')(gl, sim, {});
    const idx = tex.find((x) => x.ifmt === C.RGBA8), seg = tex.find((x) => x.ifmt === C.RGBA32F);
    const segAt = (i) => { const o = 2 * i * 4, q = seg.data; return [q[o], q[o + 1], q[o + 2], q[o + 3], q[o + 4]]; };
    const out = (p, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], l2 = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / l2)); return Math.hypot(s[0] + dx * u - p[0], s[1] + dy * u - p[1]) - s[4]; };
    const all = []; for (let i = 0; i < F.segs; i++) all.push(segAt(i));
    let n = 0, ok = 0, worst = 0;
    for (let k = 0; k < 6000; k++) {
      const s0 = all[k % all.length], t = ((k * 0.6180339887) % 1), side = ((k * 0.381966) % 1) * 2 - 1;
      const L = Math.hypot(s0[2] - s0[0], s0[3] - s0[1]), ux = (s0[2] - s0[0]) / L, uy = (s0[3] - s0[1]) / L, w = s0[4] + .9;
      const p = [s0[0] + ux * L * t - uy * side * w, s0[1] + uy * L * t + ux * side * w];
      if (p[0] < 0 || p[1] < 0 || p[0] >= sim.map.w || p[1] >= sim.map.h) continue;
      let truth = Infinity; for (const s of all) truth = Math.min(truth, out(p, s)); if (truth > .9) continue; n++;
      const o = (Math.floor(p[1] * F.tpm) * F.w + Math.floor(p[0] * F.tpm)) * 4; let got = Infinity;
      for (const j of [0, 2]) { const i = idx.data[o + j] + 256 * idx.data[o + j + 1] - 1; if (i >= 0) got = Math.min(got, out(p, segAt(i))); }
      if (Math.abs(got - truth) < 1e-4) ok++; else worst = Math.max(worst, got - truth);
    }
    console.log('  ' + F.segs + ' pieces, ' + F.w + ' x ' + F.h + ' metres: ' + ok + ' of ' + n + ' points on or beside a road find the nearest road (worst miss ' + worst.toFixed(2) + ' m), laid in ' + F.ms.toFixed(0) + ' ms');
    assert(n > 1500 && ok >= .995 * n, ok + ' of ' + n);
  }
});

let ok = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); ok++; } catch (e) { console.log('FAIL ' + n + '\n  ' + e.message); } }
console.log(ok + ' roads checks passed' + (ok < tests.length ? ', ' + (tests.length - ok) + ' failed' : ''));
process.exitCode = ok < tests.length ? 1 : 0;
