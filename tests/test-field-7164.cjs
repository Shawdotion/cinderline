/* The field (7.164): I69's lights, as the battle keeps them. Shapes and directions: a threshold's split lamp shows green out
   toward the approach and red in toward the runway, and the displaced stretch's edge lamps red to the aeroplanes landing
   over it; each PAPI stands on the approaching pilot's left where the path's eye crosses the threshold at 40 ft, its two
   units a quarter of a degree either side of the path, so on the path one is white and one red, high both white, low both
   red; three, five and seven clicks of the mic on the field's frequency light the field low, medium and high for fifteen
   minutes, and clicks on another frequency or with the radio off count for nothing; by night the field's own pilot clicks
   them on and shows his lights. node tests/test-field-7164.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, AS = S.airstrip, DEG = Math.PI / 180;
const make = (tod) => { S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: tod, weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({})); return new S(4); };
const sees = (l, eye) => (l.split && (eye.x - l.x) * l.split.to.x + (eye.y - l.y) * l.split.to.y > 0 ? l.split.c : l.c);

test('the lamps: green out toward an approach, red in toward the runway\'s end, red over the displaced stretch', () => {
  const sim = make('day'), F = sim.airstrip, E22 = F.ends.find((e) => e.name === '22'), E04 = F.ends.find((e) => e.name === '04');
  const out22 = F.at(E22.s0 + 400, 0), on = F.at(0, 0), out04 = F.at(E04.s0 - 400, 0);
  const thr22 = F.lamps.find((l) => l.kind === 'threshold' && l.c === 'red' && Math.hypot(l.x - F.at(E22.s0, 0).x, l.y - F.at(E22.s0, 0).y) < 15);
  const disp = F.lamps.filter((l) => l.kind === 'edge' && l.split && l.split.c === 'red'), green04 = F.lamps.filter((l) => l.kind === 'threshold' && l.c === null);
  say(F.lamps.length, 'lamps; 22\'s threshold lamp to its approach', sees(thr22, out22), ', to the runway', sees(thr22, on), '; 04\'s displaced stretch', disp.length, 'edge lamps, to 04\'s approach', sees(disp[0], out04), ', to the runway', sees(disp[0], on), '; 04\'s green bars', green04.length);
  assert.equal(sees(thr22, out22), 'green'); assert.equal(sees(thr22, on), 'red');
  assert.ok(disp.length >= 4 && sees(disp[0], out04) === 'red' && sees(disp[0], on) === 'white');
  assert.ok(green04.length === 8 && sees(green04[0], out04) === 'green' && sees(green04[0], on) === null);
});

test('the PAPI: on the approaching pilot\'s left, where the path crosses the threshold at 40 ft; on the path one white, one red', () => {
  const sim = make('day'), F = sim.airstrip;
  for (const P of F.papi) {
    const E = F.ends.find((e) => e.name === P.end), d = Math.abs(P.s - E.thr), left = { x: E.inward.y, y: -E.inward.x };
    const u = P.units[0], ctr = F.at(P.s, 0), sideL = (u.x - ctr.x) * left.x + (u.y - ctr.y) * left.y;
    /* an eye on the path, 2 km out along the approach, and one a degree above and below it */
    const at = (deg) => { const D = 2000; return P.units.map((q) => AS.papiWhite(deg, q.deg)); };
    const on = at(P.gp), hi = at(P.gp + 1), lo = at(P.gp - 1);
    say('runway', P.end, P.gp.toFixed(2), 'deg:', d.toFixed(0), 'm past its threshold (40 ft / tan', P.gp, '=', (40 * 0.3048 / Math.tan(P.gp * DEG)).toFixed(0) + ')', sideL > 0 ? 'on the left' : 'on the RIGHT', '; units', P.units.map((q) => q.deg).join('/'), '; on the path', on.join('/'), 'high', hi.join('/'), 'low', lo.join('/'));
    assert.ok(Math.abs(d - 40 * 0.3048 / Math.tan(P.gp * DEG)) < 0.5 && sideL > 0);
    assert.deepEqual(on, [0, 1]); assert.deepEqual(hi, [1, 1]); assert.deepEqual(lo, [0, 0]);
  }
});

test('pilot-controlled lighting: three, five, seven clicks on the field\'s frequency; nothing on another, or unpowered; out after fifteen minutes', () => {
  const sim = make('day'), F = sim.airstrip, r = sim.planes[0], h = r.hands;
  h.master = 1; h.avionics = 1; r.player = true;
  const clicks = (n) => { for (let k = 0; k < n; k++) { h.ptt = 1; sim.step(1 / 10); h.ptt = 0; sim.step(1 / 10); } for (let k = 0; k < 15; k++) sim.step(1 / 10); return F.lit.level; };
  const a = clicks(3), b = clicks(5), c = clicks(7);
  r.radio.com[0].act = 121.5; F.lit.level = 0; const d = clicks(7);
  r.radio.com[0].act = 122.975; h.avionics = 0; const e = clicks(7);
  h.avionics = 1; clicks(7); const until = F.lit.until - sim.time;
  say('three clicks', a, ', five', b, ', seven', c, '; seven on 121.5', d, '; seven with the avionics off', e, '; lit for another', until.toFixed(0), 's');
  assert.deepEqual([a, b, c, d, e], [1, 2, 3, 0, 0]);
  assert.ok(until > 15 * 60 - 5 && until <= 15 * 60);
});

test('by night the field\'s own pilot clicks the field on as he taxies, and shows his lights', () => {
  const sim = make('night'), F = sim.airstrip, r = sim.planes[0];
  let litAt = null, seen = {};
  for (let i = 0; i < 300 * 30 && !(seen.land && litAt); i++) {
    sim.step(1 / 30);
    if (F.lit && F.lit.level && litAt == null) litAt = { t: sim.time, phase: r.pilot && r.pilot.phase, level: F.lit.level };
    if (r.hands.nav) seen.nav = true; if (r.hands.taxi) seen.taxi = true; if (r.hands.land && r.pilot.phase === 'takeoff') seen.land = true;
  }
  say('lit at', litAt && litAt.t.toFixed(1), 's, while', litAt && litAt.phase, ', level', litAt && litAt.level, '; his lights: nav', !!seen.nav, ', taxi', !!seen.taxi, ', landing on the take-off', !!seen.land, '; dark', F.dark);
  assert.ok(F.dark && litAt && litAt.level === 3 && litAt.phase === 'taxi');
  assert.ok(seen.nav && seen.taxi && seen.land);
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS', n); } catch (e) { fail++; console.log('FAIL', n, '\n', e && e.stack); } }
console.log(fail ? fail + ' FAILED' : 'all ' + tests.length + ' pass');
process.exitCode = fail ? 1 : 0;
