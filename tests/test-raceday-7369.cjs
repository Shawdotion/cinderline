/* Race day 7.369: shapes and directions.
   1. A scratch start on the lights: five lamps a second apart, out after a hold of 0.2 to 3 s; a grid by qualifying puts
      the quickest on paper on pole, a reversed one last; every car is timed to 10 m from its slot, and none jumps it.
   2. The air courses are laid gate by gate: each bend's speed is the one its radius allows at the bank a crew dares
      (v = sqrt(g tan(bank) R)), and the plan brakes into a tight gate from far enough back (a backward pass).
   3. Helicopters on the low course: all six away together on the lights, past gates within the first minute, none
      down, and none closer to another than its rotor's reach.
   4. Through the guns: four posts by the course, two with heat-seeking launchers, on the other side.
   node tests/test-raceday-7369.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);

function circuit(grid, cars, tmax) {
  S.settings = { mode: 'sandbox', environment: 'barren', mapSize: 240, squads: 2, weather: 'CLEAR', season: 'summer', circuit: { laps: 1, grid, cars } };
  const s = new S(4242), dt = s.stepSeconds || 1 / 60;
  let jumped = 0; const at0 = new Map(s.race.cars.map((c) => { const v = s.vehicles.find((q) => q.id === c.vid); return [c, { v, x: v.x, y: v.y }]; }));
  while (s.time < tmax && s.race.state !== 'finished') { s.step(dt); if (s.time < s.race.go) for (const [, o] of at0) if (Math.hypot(o.v.x - o.x, o.v.y - o.y) > 0.3) jumped++; }
  return { s, jumped };
}

test('lights out: five lamps, a hold, a grid by the paper lap, every getaway timed', () => {
  const field = ['untrained', 'trained', 'elite', 'skilled'].map((skill) => ({ skill }));
  const { s, jumped } = circuit('qualifying', field, 30), R = s.race, L = R.lights;
  assert.equal(L.on.length, 5, 'five lamps');
  for (let k = 1; k < 5; k++) assert.ok(Math.abs(L.on[k] - L.on[k - 1] - 1) < 1e-9, 'a second apart');
  assert.ok(L.hold >= 0.2 && L.hold <= 3, 'held ' + L.hold.toFixed(2) + ' s before going out');
  assert.ok(Math.abs(R.go - (L.on[4] + L.hold)) < 1e-9, 'out after the fifth and the hold');
  const byGrid = R.cars.slice().sort((a, b) => a.grid - b.grid);
  for (let k = 1; k < byGrid.length; k++) assert.ok(byGrid[k].planLap >= byGrid[k - 1].planLap, 'slot ' + (k + 1) + ' no quicker on paper than slot ' + k);
  assert.equal(byGrid[0].level, 'elite', 'the elite on pole');
  for (const c of R.cars) assert.ok(c.getaway != null && c.getaway > 1 && c.getaway < 4, '#' + c.no + ' away to 10 m in ' + c.getaway + ' s');
  assert.equal(jumped, 0, 'nobody rolls before the lights go out');
  const rev = circuit('reversed', field, 1).s.race.cars.slice().sort((a, b) => a.grid - b.grid);
  assert.equal(rev[rev.length - 1].level, 'elite', 'reversed: the elite at the back');
});

const AR = S.airRaceModel;
function air(spec, tmax, seed) {
  S.settings = S.airRaceSettings(spec);
  const s = new S(seed || 23), dt = s.stepSeconds || 1 / 60;
  let near = Infinity;
  while (s.time < tmax) {
    s.step(dt);
    const H = s.airRace.racers.filter((r) => r.kind === 'rotor' && !r.out).map((r) => s.rotorById(r.id)).filter(Boolean);
    for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) {
      const a = H[i], b = H[j], d = Math.hypot(a.x - b.x, a.y - b.y, s.rotorBase(a) - s.rotorBase(b));
      near = Math.min(near, d - ((a.type.rotorR || 8) + (b.type.rotorR || 8)));
    }
  }
  return { s, R: s.airRace, near };
}

test('the laid courses: each bend at the speed its radius and the bank allow, braked into from far enough back', () => {
  for (const [key, n] of [['crazy', 11], ['low', 9], ['fast', 7]]) assert.equal(AR.courses[key].gates.length, n, key + ': ' + n + ' gates');
  S.settings = S.airRaceSettings({ course: 'low', field: 'rotors' });
  const s = new S(23), C = s.airRace.course, n = C.gates.length;
  for (const r of s.airRace.racers) {
    const h = s.rotorById(r.id), a = (h.type.decel || 2.6) * AR.rotor.brake, vc = r.vc;
    for (let i = 0; i < n; i++) {
      const G = C.gates[i], nx = C.gates[(i + 1) % n], d = Math.hypot(nx.x - G.x, nx.y - G.y);
      assert.ok(vc[i] <= Math.sqrt(9.81 * Math.tan(r.bank) * G.R) + 1e-9, r.mark + ' gate ' + (i + 1) + ' no faster than its bend');
      assert.ok(vc[i] <= Math.sqrt(vc[(i + 1) % n] ** 2 + 2 * a * d) + 1e-6, r.mark + ' gate ' + (i + 1) + ' can brake to the next');
    }
    const tight = C.gates.reduce((m, G) => (G.R < m.R ? G : m), C.gates[0]), open = C.gates.reduce((m, G) => (G.R > m.R ? G : m), C.gates[0]);
    assert.ok(vc[tight.i] < vc[open.i], r.mark + ': the tightest bend slower than the widest');
  }
});

test('helicopters on the low course: away together, through gates, none down, none in another\'s rotor', () => {
  const { R, near } = air({ course: 'low', field: 'rotors' }, R0go() + 60);
  assert.equal(R.racers.length, 6, 'six helicopters');
  assert.ok(R.racers.every((r) => r.start != null), 'all away on the lights');
  assert.ok(R.racers.every((r) => r.gate >= 2), 'each past two gates in a minute: ' + R.racers.map((r) => r.gate).join(' '));
  assert.ok(R.racers.every((r) => !r.out), 'none down: ' + R.racers.map((r) => r.out || '-').join(' '));
  assert.ok(near > 0, 'no rotor inside another\'s reach (closest ' + near.toFixed(1) + ' m clear)');
});
function R0go() { return AR.go; }

test('through the guns: four posts of the other side, two with launchers', () => {
  S.settings = S.airRaceSettings({ course: 'crazy', field: 'everything', threat: 'guns' });
  const s = new S(23), P = s.airRace.course.posts || [];
  assert.equal(P.length, 4, 'four posts');
  const men = s.units.filter((u) => /^POST /.test(u.squad || ''));
  assert.ok(men.length === 12 && men.every((u) => u.team === 1), 'their men on the other side: ' + men.length);
  assert.equal(men.filter((u) => u.aa).length, 2, 'two launchers');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS', n); } catch (e) { failed++; console.log('FAIL', n, '\n ', e.message); } }
if (failed) { console.log(failed + ' failed'); process.exit(1); }
