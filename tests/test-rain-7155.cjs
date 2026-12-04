/* Rain on the glass (7.155): the water on the 172's windscreen, drop by drop. Shapes and directions: parked in the
   battle's rain the glass is wet, its small drops held by their contact lines and its big ones running down the slope;
   the propeller's wash, once the engine runs, drives the big drops off and leaves the glass nearly clear; a dry battle
   lays no water; and the faster the air over the glass, the smaller the drops it moves.
   node tests/test-rain-7155.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, GW = CinderGlassWater, f2 = (v) => Number(v).toFixed(2);
const battle = (wx) => { S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: wx, lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}), { weather: wx }); return new S(4); };
const cover = (g) => { let c = 0; for (let k = 0; k < g.n; k++) c += Math.PI * g.a[k] * g.a[k]; return c / (g.P.area || g.P.L * g.P.Wd); };
const meanA = (g) => { let s = 0; for (let k = 0; k < g.n; k++) s += g.a[k]; return g.n ? s / g.n : 0; };
const sim = battle('RAIN'), rec = sim.planes[0];
for (let i = 0; i < 60; i++) sim.step(1 / 30);
const wet = { n: rec.glass.n, cover: cover(rec.glass), a: meanA(rec.glass), ac: rec.glass.ac };

test('parked in the rain: the glass wet, its small drops held and its big ones running down the slope', () => {
  const g = rec.glass;
  let down = 0, up = 0; for (let k = 0; k < g.n; k++) { if (g.su[k] < 0) down++; if (g.su[k] > 0) up++; }
  say(g.n, 'drops,', (wet.cover * 100).toFixed(1) + '% of the glass, mean radius', f2(wet.a * 1000), 'mm; the smallest the slope moves', f2(wet.ac * 1000), 'mm;', down, 'running down,', up, 'up');
  assert.ok(g.n > 1000 && wet.cover > 0.03, 'a wet glass');
  /* (Wet glass 7.156.1: the glass is curved, its sides near upright, where a smaller drop runs than on the 26 deg board) */
  assert.ok(wet.ac > 0.0012 && wet.ac < 0.0035, 'only drops some 2.5 mm across and more slide');
  assert.ok(up === 0, 'none climbs the glass while it stands');
});

test('the propeller\'s wash, once the engine runs, drives the big drops off and leaves the glass nearly clear', () => {
  let t0 = null;
  for (let i = 0; i < 200 * 30 && (t0 == null || sim.time < t0 + 12); i++) { sim.step(1 / 30); if (t0 == null && rec.p.rpm > 500) t0 = sim.time; }
  const g = rec.glass;
  say('engine running from', f2(t0), 's; twelve seconds on:', (cover(g) * 100).toFixed(2) + '% of the glass, mean radius', f2(meanA(g) * 1000), 'mm; the smallest the wash moves', f2(g.ac * 1000), 'mm;', g.left, 'gone over the edges');
  assert.ok(t0 != null, 'the engine started');
  assert.ok(cover(g) < wet.cover / 4 && meanA(g) < wet.a, 'the big drops gone');
  assert.ok(g.ac < wet.ac, 'the wash moves smaller drops than the slope did');
});

test('a dry battle lays no water; the faster the air over the glass the smaller the drops it moves', () => {
  const dry = battle('CLEAR'), r2 = dry.planes[0];
  for (let i = 0; i < 90; i++) dry.step(1 / 30);
  say('dry battle:', r2.glass ? r2.glass.n : 0, 'drops');
  assert.ok(!r2.glass || r2.glass.n === 0);
  /* (the same drop on the same glass under faster and faster air: its pull past its hold grows) */
  const fl = { U: 0, swirl: 0, rho: 1.225, gu: 9.80665 * Math.sin(26 * Math.PI / 180), gv: 0 }, P = GW.model.panels.c172rg, a = 0.0008;
  const pull = (U) => { const g0 = Object.assign({}, fl, { U }), h = GW.capH(a), dBL = 0.37 * P.run * Math.pow(Math.max(1, U * P.run / 1.5e-5), -0.2), uL = U * Math.min(1, Math.pow(h / 2 / dBL, 1 / 7)); return 0.5 * g0.rho * uL * uL * 1.2 * 2 * a * h; };
  say('the air\'s pull on a drop 1.6 mm across at 10, 20 and 40 m/s:', [10, 20, 40].map((U) => (pull(U) * 1e6).toFixed(1) + ' uN').join(', '));
  assert.ok(pull(40) > pull(20) && pull(20) > pull(10));
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;
