/* Carb ice (7.158): the battle's air has its water, and a carburettor ices from it. Shapes and directions: the air's vapour
   is the sky's own at a placed battle and the weather's share of saturation at an unplaced one, fog wetter than a clear
   day; the throttle plate's gap runs colder than the open air, so in humid air ice grows; the pilot reads it on his
   manifold gauge (the constant-speed propeller hides it from the tachometer), pulls the carb heat, and the ice melts.
   (Finals) The race is flown in a fog ten degrees under the standard day's: a wall sits near the air's stagnation
   temperature, not the stream's own, so at full throttle in a 15 C fog the walls stay a degree and a half above freezing.
   node tests/test-carbice-7158.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, AIR = CinderAir;
const battle = (wx, dT) => { S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: wx, lighting: 'natural', environment: 'woodland', fires: 'off' }, S.airRaceSettings({}), { weather: wx }); const sim = new S(4); if (dT) sim.isaDT = dT; return sim; };
const fog = battle('FOG', -10), rec = fog.planes[0];
let most = 0, coldest = 1e9;
for (let i = 0; i < 300 * 30; i++) { fog.step(1 / 30); if (rec.eng) { most = Math.max(most, rec.eng.ice); coldest = Math.min(coldest, rec.eng.Tv); } }

test('the air has its water: fog wetter than a clear day', () => {
  const clear = battle('CLEAR', -10), ef = AIR.vapourOf(fog, 0), ec = AIR.vapourOf(clear, 0);
  say('vapour at the ground: fog', ef.toFixed(0), 'Pa, clear', ec.toFixed(0), 'Pa');
  assert.ok(ef > ec && ec > 0);
});

test('in humid air the throttle plate\'s gap runs under freezing and ice grows', () => {
  say('the coldest the charge ran', (coldest - 273.15).toFixed(1), 'C; ice at most', (most * 1000).toFixed(1), 'g');
  assert.ok(coldest < 273.15 && most > 0.001);
});

test('the pilot reads it on his manifold gauge, pulls the carb heat, and it melts', () => {
  const seen = rec.book.filter((b) => b.what === 'carb ice');
  say(seen.length, 'times:', seen.map((b) => 'at ' + b.t.toFixed(0) + ' s, ' + b.mp + ' inHg against his ' + b.mark).join('; '), '; ice now', (rec.eng.ice * 1000).toFixed(1), 'g');
  assert.ok(seen.length >= 1 && seen[0].mark - seen[0].mp >= 1.5);
  assert.ok(rec.eng.ice < most, 'the heat melted it');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;
