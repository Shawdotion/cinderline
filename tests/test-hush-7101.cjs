/* Hush 7.101: the wind heard by the battle's own law, and the beds and loops that carry it. Shape and direction.
   - the wind bed's gain by the law for the wind's noise at an ear: a near calm under the field's noise is silent, a 12 m/s
     wind is what it was, a stronger wind louder, the same wind heard more by night
   - the bed's texture: its low band no longer outweighs its middle, and its loudness no longer lurches from one 20 ms to
     the next (the roughness heard as broken surf)
   - a change of band keeps the old bed playing until the new one is ready, and a level on a band's edge keeps its band
   - the street's whistle is its own bed
   - two loops of a kind start from their own places in their one buffer; a lull does not cut the leaves
   node tests/test-hush-7101.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);

/* just enough of the page for soundscape.js (as test-crack-717): a stub document, game.js's globals, an audio context
   whose sources remember how they were started and stopped */
const param = v => ({ value: v, setTargetAtTime() {}, setValueAtTime(x) { this.value = x; }, cancelScheduledValues() {}, linearRampToValueAtTime(x) { this.value = x; } });
const node = o => Object.assign({ connect() {}, disconnect() {} }, o);
const ac = { currentTime: 0, sampleRate: 16000, destination: {},
  createGain: () => node({ gain: param(1) }), createBiquadFilter: () => node({ type: '', frequency: param(1), Q: param(1), gain: param(0) }),
  createStereoPanner: () => node({ pan: param(0) }), createDelay: () => node({ delayTime: param(0) }),
  createDynamicsCompressor: () => node({ threshold: param(0), knee: param(0), ratio: param(1), attack: param(0), release: param(0) }),
  createOscillator: () => node({ type: '', frequency: param(0), start() {}, stop() {} }), createConvolver: () => node({ buffer: null, normalize: true }),
  createBuffer: (c, n, sr) => ({ numberOfChannels: c, length: n, sampleRate: sr, duration: n / sr, copyToChannel() {} }),
  createBufferSource: () => node({ buffer: null, loop: false, playbackRate: param(1), start(t, off) { this.at = t; this.offset = off || 0; }, stop(t) { this.stopAt = t; }, onended: null }) };
globalThis.window = globalThis;
globalThis.document = { readyState: 'complete', querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({}) };
Object.assign(globalThis, { playSound() {}, enableAudio() {}, updateVehicleAudio() {}, audio: null, audioOn: true, W: 1280, H: 800, rotation: 0, speed: 1, simRate: 1,
  scale: () => 60, unproject: () => ({ x: 0, y: 0 }) });
require(path.join(TREE, 'soundscape.js'));
const G = globalThis.CinderGunAudio, SS = globalThis.CinderSoundscape;

test('The wind bed by the law for the wind\'s noise at an ear', () => {
  const day = 36, night = 28, g = (v, r) => SS.windBed(v, r).gain;
  console.log('  gain by day at 1.3, 2.9, 5, 8, 12, 18 m/s: ' + [1.3, 2.9, 5, 8, 12, 18].map(v => g(v, day).toFixed(3)).join(', ') + ' (before 0.22 at a calm)');
  assert(g(1.3, day) < .001, 'a near calm by day is heard');
  /* (At the ear) by the port's law a 2.9 m/s breeze at a head is some 41 dB(A), over the 36 dB field: heard, faintly (by
     18 + 26 log10(1 + v) it had been 33, under the field, and silent) */
  assert(g(2.9, day) > .001 && g(2.9, day) < .02, 'a 2.9 m/s breeze at a head (41 dB(A) over a 36 dB field) is not heard faintly: ' + g(2.9, day));
  assert(Math.abs(g(12, day) - .52) < .01, 'the 12 m/s wind is not as it was: ' + g(12, day));
  for (let v = 3; v < 20; v += .5) assert(g(v + .5, day) >= g(v, day), 'the bed is quieter in more wind at ' + v);
  /* (At the ear) a faint wind, near the field's quiet, is heard more in the quiet of night; a 5 m/s wind (some 55 dB(A)
     at a head by the port's law) now stands over both the day's field and the night's, and is heard alike */
  assert(g(2.5, night) > g(2.5, day), 'the same faint wind is not heard more in the quiet of night');
  assert(Math.abs(g(5, night) - g(5, day)) < 1e-9, 'a wind far over both fields is not heard alike');
});

/* the sounds themselves, made as the page makes them */
const sr = 24000;
const bandDb = (x, lo, hi) => { let y1 = 0, y2 = 0, s = 0; const a1 = 1 - Math.exp(-2 * Math.PI * hi / sr), a2 = 1 - Math.exp(-2 * Math.PI * lo / sr);
  for (const v of x) { y1 += a1 * (v - y1); y2 += a2 * (y1 - y2); s += (y1 - y2) ** 2; } return 10 * Math.log10(s / x.length + 1e-20); };
const jumps = (x, w) => { const n = Math.round(w * sr), e = []; for (let i = 0; i + n <= x.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += x[j] * x[j]; e.push(10 * Math.log10(s / n + 1e-20)); }
  const d = []; for (let i = 1; i < e.length; i++) d.push(Math.abs(e[i] - e[i - 1])); d.sort((a, b) => a - b); return d[Math.floor(d.length * .95)]; };

test('The bed\'s texture: its low band no longer outweighs its middle, nor lurches', () => {
  for (const W of [.25, .5, 1]) {
    const w = G.renderWind({ sampleRate: sr, seconds: 14, strength: W, seed: 73 }).L, low = bandDb(w, 20, 150) - bandDb(w, 400, 1500), j = jumps(w, .02);
    console.log('  strength ' + W + ': low band over the middle ' + low.toFixed(1) + ' dB (it was 3.6-7.2), 20 ms jumps ' + j.toFixed(2) + ' dB (it was 3.9-5.3)');
    assert(low < 2, 'the low band carries the bed at ' + W + ': ' + low.toFixed(1) + ' dB');
    assert(j < 3, 'the bed lurches at ' + W + ': ' + j.toFixed(2) + ' dB');
  }
});

test('A change of band keeps the old bed until the new one is ready; a level on an edge keeps its band', () => {
  const P = new G.Player(ac, {}), ready = new Set([1]), real = P.bedReady.bind(P);
  P.bedReady = (k, b, o) => ready.has(b) ? real(k, b, o) : null;
  const a = P.weather('wind', .3, { volume: .2 });
  assert(a && a.band === 1, 'no bed at band 1');
  assert.equal(P.weather('wind', .4, { volume: .2 }), a, 'a level of 0.4 (1.6 bands) left band 1');
  const b = P.weather('wind', .5, { volume: .2 });
  assert(b === a && a.src.stopAt == null, 'the old bed stopped before the new band was ready');
  ready.add(2);
  const c = P.weather('wind', .5, { volume: .2 });
  assert(c && c.band === 2 && c !== a && a.src.stopAt != null, 'the new band did not take over once ready');
});

test('The street\'s whistle is its own bed', () => {
  const P = new G.Player(ac, {}), w = P.bedBuffer('wind', 1, {}), h = P.bedBuffer('whistle', 1, {});
  assert(w !== h, 'one buffer for the wind and the whistle');
  /* the field's wind is the same buffer whether the first listener was in a street or not (it was cached by band alone,
     with or without its whistle, by whoever heard it first) */
  const a = G.renderWind({ sampleRate: sr, seconds: 2, strength: .5, whistle: true }).L, b = G.renderWind({ sampleRate: sr, seconds: 2, strength: .5 }).L;
  assert(a.length === b.length && a.every((v, i) => v === b[i]), 'the wind still carries a whistle of its own');
});

test('Two loops of a kind start from their own places; a lull does not cut the leaves', () => {
  const P = new G.Player(ac, {}), offs = [];
  for (let i = 0; i < 6; i++) { const v = P.loop('sector' + i, 'rustle', { variant: 'grass', volume: .5 }); offs.push(v.src.offset); }
  const dur = P.loopBuffer('rustle', 'grass').duration, spread = Math.max(...offs) - Math.min(...offs);
  console.log('  six grass loops start ' + offs.map(o => o.toFixed(2)).join(', ') + ' s into a ' + dur.toFixed(2) + ' s buffer');
  assert(offs.every(o => o >= 0 && o < dur) && spread > 1, 'the loops start together at the head of their buffer');
  const src = fs.readFileSync(path.join(TREE, 'soundscape.js'), 'utf8');
  assert(!/v=Math\.hypot\(w\.x,w\.y\);if\(v<1\)continue/.test(src), 'a lull under 1 m/s still cuts every sector\'s leaves');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
