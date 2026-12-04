/* On the beam: the beacons round I69 as the world's own transmitters and the 172's receivers reading them. Shapes and
   directions, not targets: the stations' published places give the radials AirNav gives; the course deviation needle
   follows position and course, never heading; the localizer's and the glide slope's needles cross where their patterns
   cross (the glide slope's false path at three times its angle included); the ADF's loops read the beacon from the nose and
   swing toward a low wing; and in the 172's own battle the VORs are below the horizon on the ground and heard aloft.
   node tests/test-beam-7178.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const quiet = console.log; console.log = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
require(path.join(GAME, 'atlas-place.js'));
console.log = quiet;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, N = CinderNavaids, st = (id) => N.stations.find((s) => s.id === id);
const radialOf = (s, la, lo) => ((N.bearing(s.lat, s.lon, la, lo) - s.decl) % 360 + 360) % 360, nm = (s, la, lo) => N.distance(s.lat, s.lon, la, lo) / 1852;

test('the stations at their published places give the radials AirNav gives the fields', () => {
  const I69 = [39.0783961, -84.2102078], LUK = [39.1029772, -84.4176058];
  const got = [[st('FLM'), I69, 14, 26.2], [st('MXQ'), I69, 226, 28.4], [st('FLM'), LUK, 354, 27.7], [st('MXQ'), LUK, 240, 34.7]];
  for (const [s, p, r, d] of got) {
    const rr = radialOf(s, ...p), dd = nm(s, ...p);
    say(s.id, 'r' + rr.toFixed(1) + '/' + dd.toFixed(1), 'against AirNav r' + String(r).padStart(3, '0') + '/' + d);
    assert.ok(Math.abs(((rr - r + 540) % 360) - 180) < 0.7 && Math.abs(dd - d) < 0.15);
  }
  assert.ok(Math.abs(st('I-LUK').course - st('I-LUK').decl - 205) < 0.5, 'the localizer lies on the chart\'s 205');
});

test('the needle follows where the aeroplane is and the course set, never its heading', () => {
  const a = N.cdiVor(20, 14), b = N.cdiVor(20, 194), c = N.cdiVor(104, 14);
  say('on r020: OBS 014', a.tofrom < 0 ? 'FROM' : 'TO', 'needle', a.needle.toFixed(2), '| OBS 194', b.tofrom > 0 ? 'TO' : 'FROM', 'needle', b.needle.toFixed(2), '| abeam', c.tofrom);
  assert.ok(a.tofrom < 0 && a.needle < 0, 'outbound on 014 and right of it: the course is to the left');
  assert.ok(b.tofrom > 0 && b.needle > 0, 'the same place with the reciprocal set reads TO, the needle the other way');
  assert.equal(c.tofrom, 0);
  assert.equal(N.cdiVor(30, 14).needle, -1, 'past 10 deg the needle is at its stop');
});

test('the localizer and the glide slope cross where their patterns cross', () => {
  const L = st('I-LUK'), w = L.width * Math.PI / 180, D = (deg) => N.locDdm(deg * Math.PI / 180, w).ddm;
  say('LOC DDM at -2.82, 0, +1.4, +2.82, +20 deg:', [-L.width, 0, 1.4, L.width, 20].map((d) => D(d).toFixed(3)).join(' '), '| behind at 179:', D(179).toFixed(3));
  assert.ok(Math.abs(D(L.width) - 0.155) < 1e-6 && Math.abs(D(-L.width) + 0.155) < 1e-6 && D(20) > 0.155 && D(-20) < -0.155);
  assert.ok(D(179) > 0, 'behind the array the same side keeps the same tone, so a pilot flying the back course reads it backwards');
  const g = L.gs, lam = 299792458 / (g.f * 1e6), R = [-0.95, 0], r = N.gsRatio(g.theta * Math.PI / 180, g.h1, lam, R);
  const G = (deg) => N.gsDdm(deg * Math.PI / 180, g.h1, lam, R, r);
  const e = [1, 2.64, 3, 3.36, 5, 6, 8.5, 9.5];
  say('GS DDM:', e.map((x) => x + ' deg ' + G(x).ddm.toFixed(3)).join(', '), '| carrier at 6 deg', G(6).csb.toFixed(3), 'of', G(1.5).csb.toFixed(3) + ' at 1.5');
  assert.ok(G(2.64).ddm > 0 && G(3.36).ddm < 0 && Math.abs(G(3).ddm) < 0.01, 'fly up under the path, down over it');
  assert.ok(G(8.5).ddm < 0 && G(9.5).ddm > 0, 'a second crossing near 9 deg, its sense reversed');
  assert.ok(G(6).csb < 0.1 * G(1.5).csb, 'the carrier fails near twice the angle');
});

test('the ADF\'s loops read the beacon from the nose, and swing toward a low wing', () => {
  const C = (psi, phi) => { const cp = Math.cos(psi), sp = Math.sin(psi), cf = Math.cos(phi), sf = Math.sin(phi);
    return [cp, -sp * cf, sp * sf, sp, cp * cf, -cp * sf, 0, sf, cf]; };
  const level = N.loops(100, C(40 * Math.PI / 180, 0)), banked = N.loops(85, C(40 * Math.PI / 180, 30 * Math.PI / 180));
  say('beacon at 100 true, heading 040: needle', level.toFixed(1), '| at 085, banked 30 right:', banked.toFixed(1), 'against 45 level');
  assert.ok(Math.abs(level - 60) < 1e-6);
  assert.ok(banked > 45.5 && banked < 60, 'banked right, a beacon off the right side reads further round toward the low wing');
});

test('in the 172\'s battle: the VORs below the horizon on the ground, heard aloft; the ADF on Sporty\'s', () => {
  S.settings = Object.assign({ aiProfile: 'tactical', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}), { timeOfDay: 'day', weather: 'CLEAR', season: 7 });
  const sim = new S(4), rec = sim.planes[0], R = rec.radio;
  while (sim.time < 300) sim.step(1 / 30);
  const g = R.nav[0], A = R.adf, hdg = (CinderWings.eulerOf(rec.b).psi * 180 / Math.PI + 360) % 360, rel = ((A.brg - hdg) % 360 + 360) % 360;
  say('on the ground: FLM snr', g.snr.toFixed(1), g.flag ? 'FLAG' : '', '| ADF needle', A.needle.toFixed(1), 'the beacon', rel.toFixed(1), 'from the nose');
  assert.ok(g.flag && g.snr < 0);
  assert.ok(Math.abs(((A.needle - rel + 540) % 360) - 180) < 3);
  while (sim.time < 430) sim.step(1 / 30);
  const at = N.placeOf(sim, rec), want = radialOf(st('FLM'), at.lat, at.lon);
  say('downwind at', Math.round(rec.p.agl / 0.3048), 'ft: FLM snr', g.snr.toFixed(1), 'radial', g.radial.toFixed(1), '(the geometry', want.toFixed(1) + ')', 'ident', g.ident, '| MXQ', R.nav[1].ident);
  assert.ok(!g.flag && g.ident === 'FLM' && R.nav[1].ident === 'MXQ');
  assert.ok(Math.abs(((g.radial - want + 540) % 360) - 180) <= N.model.bias + 1e-9);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' FAILED' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
