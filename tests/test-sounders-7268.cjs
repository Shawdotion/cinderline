/* Sounders aboard: the core. A vehicle's sounders on the Beeps model (beeps.ts hosts, readers, a cab's and a crew's outs,
   a horn's facing, the ages), the police car's siren as the first of them, and the voices made as the devices make them
   (gunaudio.js: a horn's valve strokes through its bell, a siren's band-limited drive through its driver and horn).
   Shape and direction.   node tests/test-sounders-aboard.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, G = require(path.join(TREE, 'gunaudio.js')), B = S.beepModel, M = B.math, sr = 48000;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 2, mapSize: 480,
  armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 7); };
const tick = (s, n) => { for (let i = 0; i < n; i++) { s.time += B.every; M.step(s); } };
/* a line's level in a stretch (Goertzel), and the strongest one near a frequency */
const lineAt = (y, f, a, b) => { const i0 = Math.round(a * sr), n = Math.round((b - a) * sr), w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w); let s1 = 0, s2 = 0; for (let i = i0; i < i0 + n; i++) { const v = y[i] * (.5 - .5 * Math.cos(2 * Math.PI * (i - i0) / n)), s = v + c * s1 - s2; s2 = s1; s1 = s; } return Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)); };

test('a police car\'s siren: on with its crew\'s switch, the wail on the run and the yelp when slow, on the car at its grille, quieter behind it, off when they kill it', () => {
  const s = battle({}); s.step(.25);
  const v = s.vehicles.find(q => q.vehicleClass === 'utility');   // a test bed: a vehicle given a police car's record
  v.police = { siren: true }; v.speedSigned = 15; tick(s, 8);
  const q = s.beeps.byKey.get('siren:v' + v.id);
  const ahead = M.dirLoss(B.devices.siren, q, q.x + Math.cos(q.yaw) * 30, q.y + Math.sin(q.yaw) * 30), behind = M.dirLoss(B.devices.siren, q, q.x - Math.cos(q.yaw) * 30, q.y - Math.sin(q.yaw) * 30);
  console.log('  at 15 m/s: ' + q.mode + ', ' + Math.hypot(q.x - v.x, q.y - v.y).toFixed(2) + ' m ahead of the car\'s middle, ' + q.L1.toFixed(1) + ' dB at a metre, ' + behind.toFixed(1) + ' dB less behind');
  assert(q.on && q.mode === 'wail', 'not wailing on the run');
  assert(Math.abs(ahead) < 1e-9 && Math.abs(behind - B.devices.siren.dir) < 1e-6, 'not facing ahead');
  v.speedSigned = 3; tick(s, 16); assert.equal(q.mode, 'yelp', 'not yelping when slow');
  v.police.siren = false; tick(s, 1); assert(!q.on, 'still on when killed');
});

test('the ages: a landing\'s present is the modern age; a device of the cold war and after is in a cold battle and not in 1944', () => {
  const D = { era: ['cold', 'modern'] }, s = battle({});
  const at = (era, doctrine) => { const prev = S.settings.era; if (era) S.settings.era = era; else delete S.settings.era; s._doctrine = doctrine ? { era: doctrine } : null; const r = M.fits(s, D); if (prev) S.settings.era = prev; else delete S.settings.era; s._doctrine = null; return r; };
  assert(at(null, 'present') && at(null, 'now') && at(null, 'next'), 'a landing doctrine\'s age not read as modern');
  assert(at('cold') && at('modern') && !at('1944'), 'the ages wrong');
  assert(M.fits(s, { era: 'modern' }) && !at('1944', null) === true, 'a modern device in the default battle');
});

test('a cab\'s speaker is heard outside only through the cab', () => {
  const s = battle({}); s.step(.25);
  B.devices.__cabTest = { tr: 'speaker', drive: 'sine', f: 1000, L1: 70, hull: 25, pat: 'backup', out: 'cab' };
  const v = s.vehicles[0], q = S.soundersModel.mount(s, 'cabtest:v' + v.id, '__cabTest', v, [0, 0, 1.2]);
  M.start(s, q, s.time); tick(s, 2);
  console.log('  a 70 dB chime in the cab is ' + M.outL1(q).toFixed(1) + ' dB at a metre outside');
  assert(Math.abs(M.outL1(q) - (q.L1 - 25)) < 1e-9, 'not through the cab');
  M.stop(q); delete B.devices.__cabTest;
});

test('the air horn is a valve, not a synthesiser: its harmonics wander from stroke to stroke (a synthesiser\'s stand still), and it plays its note', () => {
  const y = G.renderAirHorn({ bells: [311.1], dur: 1.4, tauP: .07, seed: 5 });
  /* its pitch: the strongest line within 10 % of the note */
  let f = 311.1, best = 0; for (let x = 280; x <= 342; x += .25) { const m = lineAt(y, x, .5, 1.3); if (m > best) { best = m; f = x; } }
  /* each harmonic's level over 40 ms windows of the steady part: its wander as a share of its mean */
  const wander = (h) => { const L = []; for (let t = .5; t < 1.25; t += .04) L.push(lineAt(y, h * f, t, t + .04)); const m = L.reduce((p, q) => p + q, 0) / L.length; let v = 0; for (const x of L) v += (x - m) * (x - m); return Math.sqrt(v / L.length) / m; };
  const W = [1, 2, 4, 6].map(wander), floor = lineAt(y, f * 1.5, .5, 1.3);
  console.log('  plays ' + f.toFixed(1) + ' Hz; its harmonics 1, 2, 4, 6 wander ' + W.map((w) => (100 * w).toFixed(1) + ' %').join(', ') + ' over 40 ms (the additive horn before: 0.2 to 2.4 %); the note ' + (20 * Math.log10(best / floor)).toFixed(0) + ' dB over the floor between harmonics');
  assert(Math.abs(f / 311.1 - 1) < .03, 'off its note');
  assert(W[2] > .04 && W[3] > .08, 'its harmonics stand still');
  assert(W.every((w) => w < .6), 'its harmonics thrash');
});

test('the siren\'s drive is band-limited (nothing folds back under the Nyquist frequency) and its loop joins', () => {
  /* a held 1700 Hz note: its odd harmonics up to 23 kHz; the 15th (25.5 kHz) would fold back to 22.5 kHz, the 17th
     (28.9) to 19.1 kHz, the 29th (49.3) to 1.3 kHz: a naive square puts tones there that are no harmonic of the note */
  const y = G.renderSiren({ mode: 'hilo', fA: 1700, fB: 1700, dur: 1, nl: 0, edge: 1e-6 });
  const h1 = lineAt(y, 1700, .2, .9), fold = Math.max(lineAt(y, 19100, .2, .9), lineAt(y, 1300, .2, .9), lineAt(y, 22500, .2, .9));
  const L = G.sirenLoop({ mode: 'wail' }); let inside = 0; for (let i = 1; i < L.length; i++) inside = Math.max(inside, Math.abs(L[i] - L[i - 1]));
  const seam = Math.abs(L[0] - L[L.length - 1]);
  console.log('  folded tones ' + (20 * Math.log10(fold / h1)).toFixed(0) + ' dB under the note; the wail\'s loop ' + (L.length / sr).toFixed(2) + ' s, its seam a step of ' + seam.toFixed(3) + ' against ' + inside.toFixed(3) + ' within');
  assert(20 * Math.log10(fold / h1) < -45, 'aliases');
  assert(seam < inside / 3, 'the loop clicks');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = fails ? 1 : 0;
