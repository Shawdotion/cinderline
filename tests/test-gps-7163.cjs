/* The receiver (7.163): GPS on the 172, from what a receiver knows. Shapes and directions: a warm start fixes in the half
   minute the message takes, from the satellites its antenna hears; the broadcast ionosphere, once read, takes most of the
   height's error; an antenna tilted away loses the satellites on its low side; a fix is metres, not kilometres; a stack
   without its power has no GPS.
   node tests/test-gps-7163.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const quiet = console.log; console.log = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
require(path.join(GAME, 'atlas-place.js'));
console.log = quiet;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, O = CinderOrbits, N = CinderGNSS, X = CinderGPSControl, T = CinderAtlasTime, K = CinderSky, RAD = Math.PI / 180;
const lat = 50.5, lon = 24, t0 = T.t(2028, 3, 14, 10, 0), elev = K.site(lat, lon).elev;

/* a receiver on a mast on the Vir, its antenna's axis tilted (deg toward the south), run for secs */
const run = (secs, tilt, withIono, seed) => {
  const r = N.receiver({ kind: 'test', seed: seed || 7, almanac: true, last: { lat: 50.5, lon: 24, h: elev } });
  if (withIono) r.iono = X.klobuchar(t0);
  const site = O.site(lat, lon, elev + 2), a = tilt * RAD, bore = [0, 1, 2].map((i) => Math.cos(a) * site.u[i] - Math.sin(a) * site.n[i]);
  const ctx = { site, bore, vel: [0, 0, 0], end: { lat, lon, h: 2, set: 'gnss', site }, sim: null, place: { lat, lon }, lat, lon, hAsl: elev + 2 };
  for (let s = 0; s < secs; s++) { N.step(r, ctx, t0 + s); if (!withIono) r.iono = null; }
  const f = r.fix, d = f.mode === 'none' ? null : (() => { const dx = f.x - site.x, dy = f.y - site.y, dz = f.z - site.z; return { e: dx * site.e[0] + dy * site.e[1], n: dx * site.n[0] + dy * site.n[1] + dz * site.n[2], u: dx * site.u[0] + dy * site.u[1] + dz * site.u[2] }; })();
  return { r, f, d };
};

test('a fix is metres, not kilometres, and the broadcast ionosphere, once read, takes most of the height\'s error', () => {
  const a = run(45, 0, false), b = run(45, 0, true);
  say('without the ionosphere\'s coefficients: E', a.d.e.toFixed(1), 'N', a.d.n.toFixed(1), 'U', a.d.u.toFixed(1), 'm; with them: E', b.d.e.toFixed(1), 'N', b.d.n.toFixed(1), 'U', b.d.u.toFixed(1), 'm (', b.f.n, 'satellites, HDOP', b.f.hdop.toFixed(2), ')');
  assert.ok(Math.hypot(b.d.e, b.d.n) < 3 && Math.abs(b.d.u) < 5);
  assert.ok(Math.abs(a.d.u) > 2 * Math.abs(b.d.u), 'the ionosphere\'s delay lifts the fix until it is corrected');
});

test('an antenna tilted away loses the satellites on its low side', () => {
  const up = run(40, 0, true), tilted = run(40, 75, true);
  say('upright:', up.r.fix.tracked, 'tracked; tilted 75 degrees to the south:', tilted.r.fix.tracked, 'tracked');
  assert.ok(tilted.r.fix.tracked < up.r.fix.tracked);
});

test('the 172 warm-starts in the half minute the message takes; without its power it has no GPS', () => {
  S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.airRaceSettings({}));
  S.settings.atlas = S.atlasPlace.record({ lat, lon, elev, land: 'vir' }, T.t(2028, 3, 14, 10, 0, 0), null, 'test');
  const sim = new S(4), [A, B] = sim.planes;
  B.hands.avionics = 0;
  for (let i = 0; i < 45 * 30; i++) sim.step(1 / 30);
  const g = A.radio.gps;
  say(A.id, g.fix.mode, 'from', g.fix.n, 'satellites, first fix', (g.first - g.start).toFixed(0), 's after power, HDOP', g.fix.hdop.toFixed(2), 'RAIM', g.fix.raim.available ? 'available' : 'not', ';', B.id, 'with its avionics off:', B.radio.gps ? (B.radio.gps.on ? 'on' : 'off') : 'no receiver');
  assert.equal(g.fix.mode, '3D'); assert.ok(g.fix.n >= 6 && g.fix.hdop < 2 && g.fix.raim.available);
  assert.ok(g.first - g.start >= 18 && g.first - g.start <= 40, 'a warm start waits for subframes 1 to 3');
  assert.ok(!B.radio.gps || !B.radio.gps.on);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' FAILED' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
