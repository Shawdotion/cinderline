/* Going over 7.26.1: a trip is what is under a man's feet, and a fall is a closed injury. Shape and direction, quick:
   - the ground carries the chance: a made surface below open country, open country well below rubble, mud and wire
   - every trip made to hurt (the draws forced) is the ankle going over: no vessel cut beyond a graze, no thigh or shin
     broken, nobody dead of a fall alone, no man bled by falls
   The base morning and the eleven battles before and after are in UPDATE-FALLS-7261.md; this is the shape.
   node tests/test-falls-7261.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const base = GAME + '/';
for (const [, f] of require('node:fs').readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
const S = CinderSim.Simulation, T = S.mishapModel.trip, G = T.ground;
const tests = [];
const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const battle = (secs) => {
  S.settings = { mode: 'battle', mapSize: 240, environment: 'winter' };
  const s = new S(1); s.setAutoplay(true);
  const d = s.mishapDraw; s.mishapDraw = function (u, salt, k) { return salt === 41 || salt === 47 ? 0 : d.call(this, u, salt, k); };
  for (let i = 0; i < secs * 30 && !s.result; i++) s.step(1 / 30);
  return { s };
};

test('the ground carries the chance: made below country, country well below broken ground', () => {
  say('a second of running: made', G.made, 'country', G.country, 'rubble', G.rubble, 'mud', G.mud, 'wire', G.wire, 'sand', G.sand);
  assert.ok(G.made < G.country, 'a road or floor trips less than open country');
  for (const k of ['rubble', 'mud', 'wire', 'sand']) assert.ok(G[k] > 20 * G.country, k + ' catches feet far more than open country');
  assert.ok(T.light < 1 && T.load > 1, 'empty hands help, a heavy weapon hinders');
});

test('a trip that hurts is the ankle going over: a graze at most, no thigh or shin, nobody dead of it alone', () => {
  const { s } = battle(20);
  const falls = s.units.flatMap((u) => (u.wounds || []).filter((w) => w.cause === 'fall').map((w) => ({ u, w })));
  const vessels = new Set(falls.map((f) => f.w.vessel)), sites = new Set(falls.map((f) => f.w.site));
  const broken = falls.filter((f) => f.w.fracture).length;
  /* bled: blood lost by men whose only wounds are falls (a forced run gives a man four or five sprains, and the pain may
     put him down; what a fall must not do is bleed him) */
  const fallOnly = s.units.filter((u) => u.wounds && u.wounds.length && u.wounds.every((w) => w.cause === 'fall'));
  const deadOfFall = fallOnly.filter((u) => u.dead).length, bled = Math.max(0, ...fallOnly.map((u) => 1 - ((u.vitals && u.vitals.blood) ?? 1)));
  say(falls.length + ' falls that hurt; vessels', [...vessels].join(','), '; sites', [...sites].join(','), '; ankles broken', broken, '; dead of a fall alone', deadOfFall, '; most blood lost by a man with only falls', (bled * 100).toFixed(2) + '%');
  assert.ok(falls.length > 20, 'the forced draws made falls');
  assert.deepEqual([...vessels], ['capillary'], 'no fall cuts more than a graze');
  assert.deepEqual([...sites], ['ankle'], 'every fall is the ankle');
  assert.ok(broken < falls.length * .3, 'most are sprains, not breaks');
  assert.equal(deadOfFall, 0, 'nobody dies of a fall alone');
  assert.ok(bled < .03, 'no man with only falls has lost 3% of his blood');
});

let pass = 0; const t0 = Date.now();
for (const [n, f] of tests) { try { f(); pass++; console.log('ok   ' + n); } catch (e) { console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(pass + ' of ' + tests.length + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
process.exitCode = pass === tests.length ? 0 : 1;
