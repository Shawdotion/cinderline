/* I69 placed (7.168): the 172's battles stand at Clermont County on the planet. Shapes and directions: placed at the
   field's own reference point, on Ohio's clocks (daylight time in summer, standard in winter), in the month, light and
   weather the setup asks for; the ground the window's own, as before; and the satellites over Ohio in its sky, so the
   172's GPS fixes in its own battle.
   node tests/test-i69-7168.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const quiet = console.log; console.log = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
require(path.join(GAME, 'atlas-place.js'));
console.log = quiet;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation;
const base = { aiProfile: 'tactical', lighting: 'natural', environment: 'woodland', fires: 'off' };
const fly = (extra, seed) => { S.settings = Object.assign({}, base, S.c172Settings({}), { timeOfDay: 'day', weather: 'CLEAR' }, extra || {}); return new S(seed || 4); };

test('a 172 battle stands at I69, on Ohio\'s clocks, in the month and light the setup asks for', () => {
  const jul = fly({ season: 7 }), jan = fly({ season: 1, timeOfDay: 'night' }), A = jul.atlas, B = jan.atlas;
  say(A.where.place, A.where.lat + ',' + A.where.lon, A.where.elev + ' m;', A.when.label, 'UTC' + A.when.zone, 'sun', A.light.sunElev, '|', B.when.label, 'UTC' + B.when.zone, 'sun', B.light.sunElev);
  assert.equal(A.where.lat, 39.0784); assert.equal(A.where.lon, -84.2102); assert.equal(A.where.elev, 257.1);
  assert.equal(A.when.m, 7); assert.equal(A.when.zone, -4); assert.ok(A.light.sunElev > 6);
  assert.equal(B.when.m, 1); assert.equal(B.when.zone, -5); assert.ok(B.light.sunElev < -6);
});

test('the setup\'s weather picks the day: a clear day asked for is a clear day', () => {
  let n = 0, clear = 0;
  for (const seed of [1, 2, 3, 5, 6]) { const s = fly({ season: 4, weather: 'CLEAR' }, seed); n++; if (s.atlas.weather.kind === 'CLEAR' && !s.atlas.weather.fog) clear++; }
  say(clear, 'of', n, 'April battles asked for clear weather are on clear days at I69');
  assert.equal(clear, n);
});

test('the ground is the battle\'s own window, as before it was placed', () => {
  const placed = fly({ season: 7 }, 9), loose = fly({ season: 7, atlas: null }, 9);
  assert.ok(placed.atlas && !loose.atlas);
  let worst = 0; for (let x = 200; x < placed.map.w; x += 400) for (let y = 200; y < placed.map.h; y += 400) worst = Math.max(worst, Math.abs(placed.heightAt(x, y) - loose.heightAt(x, y)));
  say('the ground placed and unplaced differ by at most', worst, 'm over the window');
  assert.equal(worst, 0);
});

test('the 172\'s own battle has the satellites over Ohio: its GPS fixes', () => {
  S.settings = Object.assign({}, base, { timeOfDay: 'day', weather: 'CLEAR' }, S.airRaceSettings({}));
  const sim = new S(4);
  for (let i = 0; i < 40 * 30; i++) sim.step(1 / 30);
  const g = sim.planes[0].radio.gps;
  say(sim.planes[0].id, 'at I69:', g.fix.mode, 'from', g.fix.n, 'satellites, HDOP', g.fix.hdop.toFixed(2), 'first fix', (g.first - g.start).toFixed(0), 's after power');
  assert.equal(g.fix.mode, '3D'); assert.ok(g.fix.n >= 5);
  const d = sim.atlas, lat = g.fix.lat, lon = g.fix.lon;
  assert.ok(Math.abs(lat - d.where.lat) < 0.05 && Math.abs(lon - d.where.lon) < 0.05, 'the fix is at the field');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' FAILED' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
