/* Own throats 7.340: shapes. The phrase bank (assets/radio) is said by Kokoro, the live voice's own network, in its
   British men, not by Windows' David and Zira; nothing builds it with System.Speech any more; every phrase is in every
   man's atlas; and a shouted call is louder than the same man's level voice on the net.
   node tests/test-ownthroats-7340.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ATLAS = path.join(GAME, 'assets', 'radio'), M = JSON.parse(fs.readFileSync(path.join(ATLAS, 'manifest.json'), 'utf8'));
const pcm = (f) => { const b = fs.readFileSync(path.join(ATLAS, f)), n = b.readUInt32LE(40), x = new Float32Array(n / 2); for (let i = 0; i < x.length; i++) x[i] = b.readInt16LE(44 + i * 2) / 32768; return x; };
const rms = (x, a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); };
const tests = []; const test = (n, f) => tests.push([n, f]);

test('the bank is the live voice\'s network, in its British men, and no Windows voice is left', () => {
  assert.match(M.source, /Kokoro/); assert.doesNotMatch(M.source, /Windows|System\.Speech/);
  assert.ok(M.voices.length >= 2, 'one man for every soldier');
  for (const v of M.voices) { assert.equal(v.sex, 'male'); assert.match(v.base, /^bm_/); assert.equal(v.sourceRate, 24000); }
  const live = JSON.parse(fs.readFileSync(path.join(GAME, 'assets', 'voice', 'voices.json'), 'utf8'));
  const names = live.names;
  for (const v of M.voices) assert.ok(JSON.stringify(names).includes(v.base), v.base + ' is not one of the live voice\'s men');
});

test('nothing builds it with System.Speech', () => {
  const root = path.join(__dirname, '..');
  assert.ok(!fs.existsSync(path.join(root, 'scripts', 'build-radio-voices.ps1')), 'the PowerShell builder is still there');
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'scripts', 'make-radio-assets.cjs'), 'utf8'), /System\.Speech\.Synthesis|SelectVoice/);
});

test('every phrase is said by every man, inside his atlas', () => {
  const n = Object.keys(M.phrases).length;
  for (const v of M.voices) {
    const len = fs.statSync(path.join(ATLAS, v.file)).size / 2 - 22;
    assert.equal(v.ranges.length, n, v.file + ' is missing phrases');
    for (const [a, b] of v.ranges) assert.ok(a >= 0 && b > a + 24000 * .08 && b <= len, v.file + ': a clip is empty or out of its atlas');
  }
});

test('effort brightens 2-4 kHz half a dB over the rest for each dB of it (Lienard and Di Benedetto), not more', () => {
  require(path.join(GAME, 'voice-model.js'));
  const T = globalThis.CinderVoiceModel.K.tilt, mid = Math.log2(Math.sqrt(2000 * 4000) / T.from);
  assert.ok(Math.abs(T.effort * Math.min(mid, Math.log2(T.to / T.from)) - .5) < .02, 'the 2-4 kHz band rises ' + (T.effort * mid).toFixed(2) + ' dB a dB');
});

/* His pitch in a clip: the median over its voiced 40 ms frames of the lag where the frame best matches itself
   (autocorrelation, 70 to 400 Hz), a frame voiced where that match is over half its energy */
function pitch(x, a, b) {
  const sr = 24000, N = 960, f = [];
  for (let s = a; s + N + 400 < b; s += 480) {
    let e = 0; for (let i = 0; i < N; i++) e += x[s + i] * x[s + i];
    if (e < 1e-4) continue;
    let best = 0, lag = 0;
    for (let L = Math.floor(sr / 400); L <= Math.ceil(sr / 70); L++) { let c = 0; for (let i = 0; i < N; i++) c += x[s + i] * x[s + i + L]; if (c > best) { best = c; lag = L; } }
    if (best > .5 * e) f.push(sr / lag);
  }
  f.sort((p, q) => p - q); return f.length ? f[f.length >> 1] : 0;
}
test('a shouted call is said higher than the same man on the net (the model\'s effort and arousal, voice-model.js knobs)', () => {
  /* each line leaves the model at one level (the battle sets how loud he is), so a shout is told by its pitch: some 8
     semitones up for the world's calls (14 dB of effort), 1.5 on the net */
  const NET = ['ROGER', 'OVER', 'STANDING BY', 'CONTACT', 'WILCO'], LOUD = ['GET DOWN', 'CONTACT FRONT', 'FRAG OUT', 'MOVING', 'GRENADE'];
  for (const v of M.voices) {
    const x = pcm(v.file), hz = (k) => { const [a, b] = v.ranges[M.phrases[k]]; return pitch(x, a, b); };
    const mean = (ks) => { const h = ks.map(hz).filter((y) => y > 0); return h.reduce((s, y) => s + Math.log2(y), 0) / h.length; };
    const st = 12 * (mean(LOUD) - mean(NET));
    assert.ok(st > 3, v.base + ': the shouts are only ' + st.toFixed(1) + ' semitones over the net\'s voice');
  }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  - ' + n); } catch (e) { failed++; console.log('FAIL - ' + n + '\n      ' + (e && e.message)); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
