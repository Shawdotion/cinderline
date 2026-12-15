/* Two wheels round 7.374: shapes and directions.
   1. A skilled rider on each motorcycle laps the park circuit without falling, and keeps a rider's room from the edge
      (his line a metre in from it where a driver's is 0.4 m).
   2. The plan prices a crest: over the top of the valley's crest on Cinder Fell the road holds a car with less than its
      weight, so the plan is slower there than the same line taken as flat; a hollow is not counted as more.
   3. Cinder Fell: a stage that closes, 4 to 6 km, on loose roads of their own widths (the hairpins widened), the climb
      rising and the col the highest part of it; run one car at a time a minute apart, the fastest on paper first, and
      placed by each one's own time.
   4. The days reach the wheels: on the stage gravel in the dry, packed snow in winter, wet clay off the road in the thaw.
   node tests/test-twowheels-7374.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const day = (o) => ({ mode: 'sandbox', environment: 'barren', mapSize: 240, squads: 2, weather: 'CLEAR', season: 'summer', atlas: false, ...o });

test('a skilled rider on each bike laps the park without falling, a metre in from the edge', () => {
  for (const cls of ['sportbike', 'trailbike']) {
    S.settings = day({ circuit: { laps: 1, cars: [{ cls, skill: 'skilled' }] } });
    const s = new S(4242), dt = s.stepSeconds || 1 / 60, R = s.race, c = R.cars[0], v = s.vehicles.find((q) => q.id === c.vid);
    const T = S.circuit.tracks[R.track], Ln = c.drv.line, car = S.circuit.carOf(s, v);
    let edge = Infinity;
    for (let i = 0; i < T.N; i++) edge = Math.min(edge, T.W[i] / 2 - Math.abs(Ln.alpha[i]) - car.B / 2);
    assert.ok(edge > 0.95 && edge < 1.05, cls + ': the line keeps ' + edge.toFixed(2) + ' m from the edge');
    while (s.time < R.go + 160 && !c.finished && !v.riderOff) s.step(dt);
    assert.ok(!v.riderOff, cls + ': down at ' + (v.riderOff ? S.circuit.cornerAt(T, c.s) : ''));
    assert.ok(c.finished && c.lapTimes[0] < 120, cls + ': a lap in ' + (c.lapTimes[0] || NaN).toFixed(1) + ' s');
  }
});

test('the plan slows for a crest and counts no more for a hollow', () => {
  S.settings = day({ circuit: { track: 'fell', laps: 1, cars: [{ cls: 'saloon', skill: 'elite' }] } });
  const s = new S(4242), C = S.circuit, T = C.tracks.fell, v = s.vehicles[0], car = C.carOf(s, v), Ln = s.race.cars[0].drv.line;
  const mu = C.groundGrip(s, Ln, car), dare = [0.75, 0.97, 1];
  const flat = { ...Ln, kv: new Float64Array(Ln.N) }, pl = C.speedPlan(Ln, car, dare, 4, mu), pf = C.speedPlan(flat, car, dare, 4, mu);
  let crest = 0;
  for (let i = 0; i < Ln.N; i++) if (Ln.kv[i] < Ln.kv[crest]) crest = i;
  assert.ok(Ln.kv[crest] < -0.002, 'a crest on the stage, ' + Ln.kv[crest].toFixed(4) + ' per m');
  assert.ok(pl.v[crest] < pf.v[crest] - 0.5, 'over it ' + (pl.v[crest] * 3.6).toFixed(0) + ' km/h, taken as flat ' + (pf.v[crest] * 3.6).toFixed(0));
  assert.ok(pl.t > pf.t, 'the stage slower on paper with its crests: ' + pl.t.toFixed(1) + ' s against ' + pf.t.toFixed(1));
  const hollow = { ...Ln, kv: Ln.kv.map((x) => Math.abs(x)) }, ph = C.speedPlan(hollow, car, dare, 4, mu);
  assert.ok(Math.abs(ph.t - pf.t) < 1e-6, 'its hollows count for nothing more than flat road');
});

test('Cinder Fell: a stage in the hills, a minute apart, placed by each one\'s own time', () => {
  S.settings = day({ circuit: { track: 'fell', laps: 1, cars: [{ cls: 'utility', skill: 'skilled' }, { cls: 'patrolcar', skill: 'elite' }, { cls: 'saloon', skill: 'skilled' }] } });
  const s = new S(4242), T = S.circuit.tracks.fell, R = s.race;
  assert.ok(T.free.A > 20 && T.free.B > 20, 'the loop closes on its free straights');
  assert.ok(T.L > 4000 && T.L < 6000, T.L.toFixed(0) + ' m');
  const by = Object.fromEntries(T.sections.map((q) => [q.key, q]));
  assert.equal(by.valley.surf, 'gravel'); assert.equal(by.col.surf, 'dirt');
  assert.ok(by.col.w < by.valley.w && Math.max(...T.W) >= 8.5, 'narrower over the col, the hairpins widened');
  const H = (s0) => s.heightAt(T.x[Math.round(s0 / T.ds) % T.N], T.y[Math.round(s0 / T.ds) % T.N]);
  assert.ok(H(by.climb.s1) - H(by.climb.s0) > 60, 'the climb rises ' + (H(by.climb.s1) - H(by.climb.s0)).toFixed(0) + ' m');
  assert.ok(H((by.col.s0 + by.col.s1) / 2) > H(by.valley.s0) + 60, 'the col high above the valley');
  assert.ok(s.mapStyle.startsWith('THE STAGE'), s.mapStyle);
  const order = R.cars.slice().sort((a, b) => a.hcp - b.hcp);
  assert.deepEqual(order.map((c) => c.hcp), [0, 60, 120], 'away a minute apart');
  for (let k = 1; k < order.length; k++) assert.ok(order[k].planLap >= order[k - 1].planLap, 'the fastest on paper first');
  /* placed by their own times: the one away last but quickest is ahead of one in before him */
  const [a, b] = order;
  a.finished = b.finished = true; a.finishT = 250; b.finishT = 280;   // b in later, but 280 - 60 = 220 s on the stage
  S.circuit.rank(s, R);
  assert.ok(R.order.indexOf(b.no) < R.order.indexOf(a.no), 'the quicker on the stage ahead');
});

test('the days reach the wheels on the stage', () => {
  const grip = (o) => {
    S.settings = day({ ...o, circuit: { track: 'fell', laps: 1, cars: [{ cls: 'saloon', skill: 'elite' }] } });
    const s = new S(4242), T = S.circuit.tracks.fell, i = Math.round(400 / T.ds), G = S.chassisModel.soilGrip;
    return { road: G(s, T.x[i], T.y[i], 3000, 0.2, 0.15), off: G(s, T.x[i] + 30, T.y[i] + 30, 3000, 0.2, 0.15) };
  };
  const dry = grip({}), snow = grip({ season: 'deepwinter', biome: 'winter' }), mud = grip({ season: 'thaw', biome: 'thaw', weather: 'RAIN' });
  assert.equal(dry.road.name, 'gravel');
  assert.equal(snow.road.name, 'packed snow'); assert.ok(snow.road.mu < 0.4 * dry.road.mu, 'snow a third of the gravel or less');
  assert.ok(mud.off.mu < 0.7 * dry.off.mu && /wet|mud/.test(mud.off.name), 'off the road in the thaw: ' + mud.off.name + ' ' + mud.off.mu.toFixed(2));
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
