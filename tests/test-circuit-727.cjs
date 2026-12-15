/* The circuit (the chassis, piece 6): shapes and directions.
   1. The circuit closes on itself, 1.5 to 2.5 km, 10 m of road the battle reads as road (sim.onRoad) all the way round
      and none 9 m off its edge, with rise and fall under it; its ground is laid (sim.grounds: mown verges, a gravel bed
      outside each braking corner, off the road), no utility poles stand along it, and each car has its own colour.
   2. The line of least curvature keeps inside the road less half the car, and bends less than the centreline does.
   3. The plan: a theoretical lap in the band of a 300 kW car on its tyres (75 to 95 s); less grip dared, a slower lap.
   4. An elite driver alone: his second lap within 8 per cent of the theoretical, no spin; an untrained one slower.
   5. Two cars, two laps, untrained on pole and elite behind: both finish, the elite first; the same race twice is the
      same to the bit; the cars are their drivers' (no other driver moved them), and their pedals and wheel are worked
      by the battle's one driver (driver.ts) every step; off the grid (the first 10 s) at most a brush (under 1 cm).
   6. The day: a summer day is a dry made road, rain a wet one, a winter seed packed snow; the plan reads the road's
      grip (slower on each), and an elite driver alone on the wet road does two laps with no spin.
   7. Race distance is driven: a car carried across the infield is credited nothing for it; the S key at 145 km/h on
      the back straight, the wheel held straight, stops the car without turning it round.
   8. The chassis's switch off: no circuit, no race, nothing of it runs; and the drivers' system leaves the engine's
      order as it was (nothing that sorts after 'chassis' is put before it).
   node tests/test-circuit-727.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, C = S.circuit;
const tests = []; const test = (n, f) => tests.push([n, f]);
function race(cars, laps, tmax, day, each) {
  S.settings = Object.assign({ mode: 'sandbox', environment: 'barren', mapSize: 240, squads: 2, weather: 'CLEAR', season: 'summer', circuit: { laps, cars: cars.map((skill) => ({ skill })) } }, day || {});
  const s = new S(4242), dt = s.stepSeconds || 1 / 60;
  while (s.race.state !== 'finished' && s.time < tmax) { s.step(dt); if (each) each(s); }
  return s;
}
/* how far two hulls' boxes overlap (m; 0 apart), by the separating axes of their footprints */
function overlap(a, b) {
  const box = (v) => { const c = Math.cos(v.angle), s = Math.sin(v.angle); return { x: v.x, y: v.y, ax: [[c, s], [-s, c]], h: [(v._ch ? v._ch.L : 4.9) / 2, (v._ch ? v._ch.B : 2) / 2] }; };
  const A = box(a), B = box(b); let least = Infinity;
  for (const ax of [...A.ax, ...B.ax]) {
    const pr = (o) => Math.abs(o.ax[0][0] * ax[0] + o.ax[0][1] * ax[1]) * o.h[0] + Math.abs(o.ax[1][0] * ax[0] + o.ax[1][1] * ax[1]) * o.h[1];
    const o = pr(A) + pr(B) - Math.abs((B.x - A.x) * ax[0] + (B.y - A.y) * ax[1]);
    if (o <= 0) return 0; least = Math.min(least, o);
  }
  return least;
}

test('the circuit closes, is road all the way round and grass beside it, and rises and falls', () => {
  S.settings = { mode: 'sandbox', environment: 'barren', mapSize: 240, squads: 2, circuit: { laps: 1, cars: [{ skill: 'elite' }] } };
  const s = new S(4242), T = C.layout('park'), N = T.N;
  const gap = Math.hypot(T.x[0] - T.x[N - 1], T.y[0] - T.y[N - 1]);
  assert.ok(Math.abs(gap - T.ds) < 0.01, 'the last sample is one step from the first: ' + gap.toFixed(3) + ' m');
  assert.ok(T.L > 1500 && T.L < 2500, 'a lap of ' + T.L.toFixed(0) + ' m');
  let on = 0, off = 0, zmin = Infinity, zmax = -Infinity;
  for (let i = 0; i < N; i += 3) {
    const nx = -Math.sin(T.a[i]), ny = Math.cos(T.a[i]);
    if (s.onRoad(T.x[i], T.y[i]) && s.onRoad(T.x[i] + 4.6 * nx, T.y[i] + 4.6 * ny) && s.onRoad(T.x[i] - 4.6 * nx, T.y[i] - 4.6 * ny)) on++;
    if (!s.onRoad(T.x[i] + 14 * nx, T.y[i] + 14 * ny) || T.k[i] > 0.04) off++;
    const z = s.heightAt(T.x[i], T.y[i]); zmin = Math.min(zmin, z); zmax = Math.max(zmax, z);
  }
  assert.equal(on, Math.ceil(N / 3), 'road across its width at every sample (' + on + ' of ' + Math.ceil(N / 3) + ')');
  assert.ok(off >= Math.ceil(N / 3) - 2, 'not road 9 m beyond the edge');
  assert.ok(zmax - zmin > 6, 'it rises and falls ' + (zmax - zmin).toFixed(1) + ' m');
  const G = s.grounds || [], traps = G.filter((g) => g.kind === 'gravel' && g.bed > 0 && g.poly);
  assert.ok(G.some((g) => g.kind === 'grass' && g.line && g.width > T.width) && traps.length >= 5, 'its ground: ' + G.map((g) => g.kind).join(', '));
  let onR = 0, pts = 0; for (const g of traps) for (const p of g.poly) { pts++; if (s.onRoad(p[0], p[1])) onR++; }
  assert.equal(onR, 0, 'the traps lie off the road (' + onR + ' of ' + pts + ' of their points on it)');
  s.step(1 / 60);
  const poles = (s.power && s.power.nodes || []).filter((n) => n.kind === 'pole').length;
  assert.equal(poles, 0, 'no utility poles along a circuit: ' + poles);
  S.settings.circuit.cars = [{ skill: 'elite' }, { skill: 'elite' }, { skill: 'elite' }];
  const c3 = new S(4242).race.cars.map((c) => c.colour);
  assert.ok(c3.every((x) => /^#[0-9a-f]{6}$/.test(x)) && new Set(c3).size === 3, 'each car its own colour: ' + c3.join(' '));
});

test('the line keeps inside the road and bends less than the centreline', () => {
  const T = C.layout('park'), Ln = C.racingLine(null, T, 2.0);
  let worst = 0, sl = 0, sc = 0;
  for (let i = 0; i < T.N; i++) { worst = Math.max(worst, Math.abs(Ln.alpha[i])); sl += Ln.k[i] * Ln.k[i] * Ln.d[i]; sc += T.k[i] * T.k[i] * T.ds; }
  assert.ok(worst <= T.width / 2 - 1 + 1e-9, 'at most ' + worst.toFixed(2) + ' m off the centreline');
  assert.ok(sl < 0.75 * sc, 'its squared curvature ' + sl.toFixed(3) + ' against the centreline\'s ' + sc.toFixed(3));
});

test('the plan: a theoretical lap in the band, slower for less grip dared', () => {
  S.settings = { mode: 'sandbox', environment: 'barren', mapSize: 240, squads: 2, circuit: { laps: 1, cars: [{ skill: 'elite' }] } };
  const s = new S(4242), d = s.race.cars[0].drv, t1 = C.speedPlan(d.line, d.car, 1).t, t75 = C.speedPlan(d.line, d.car, 0.75).t;
  assert.ok(t1 > 75 && t1 < 95, 'the theoretical lap ' + t1.toFixed(2) + ' s');
  assert.ok(t75 > t1 * 1.08, 'three quarters of the grip: ' + t75.toFixed(2) + ' s');
});

test('an elite driver alone is within 8 per cent of the plan with no spin; an untrained one slower', () => {
  /* Elites differ: a man's quirks are keyed by his name, and twelve elites (seeds 1 to 11 and 4242) drove their flying
     lap 5.2 to 6.8 per cent over the plan at 7.277 and 5.8 to 6.9 at 7.305, the median 6.4 both times. The bound was 6,
     inside that spread: seed 4242's driver was the quickest of the twelve (5.2) until 7.283's names made him another
     man (6.7), and the check failed with nothing in the driving changed. */
  const e = race(['elite'], 2, 300), u = race(['untrained'], 2, 400), ce = e.race.cars[0], cu = u.race.cars[0];
  assert.equal(ce.lapTimes.length, 2, 'the elite does his two laps');
  const over = ce.lapTimes[1] / e.race.theory - 1;
  assert.ok(over > 0 && over < 0.08, 'the elite\'s flying lap ' + ce.lapTimes[1].toFixed(2) + ' s, ' + (over * 100).toFixed(1) + ' % over the theoretical ' + e.race.theory.toFixed(2));
  assert.equal(ce.spins, 0, 'the elite never spins');
  assert.ok(cu.lapTimes.length === 2 && cu.lapTimes[1] > ce.lapTimes[1] * 1.1, 'the untrained ' + cu.lapTimes.map((t) => t.toFixed(1)).join(', ') + ' s');
});

test('two cars, two laps: both finish, the elite first, the same race twice the same', () => {
  let rub = 0;
  const p0 = S.driverModel.stats.pedals, a = race(['untrained', 'elite'], 2, 500, null, (s) => { const R = s.race; if (R.state === 'racing' && s.time < R.go + 10) rub = Math.max(rub, overlap(s.vehicles[0], s.vehicles[1])); });
  const steps = Math.round(a.time / (a.stepSeconds || 1 / 60));
  const pedals = S.driverModel.stats.pedals - p0, b = race(['untrained', 'elite'], 2, 500);
  const A = a.race, B = b.race;
  assert.equal(A.state, 'finished', 'the race finishes');
  assert.ok(A.cars.every((c) => c.finished && !c.retired), 'both cars see the flag');
  assert.equal(A.cars.find((c) => c.pos === 1).level, 'elite', 'the elite wins from second on the grid');
  assert.deepEqual(A.cars.map((c) => c.lapTimes), B.cars.map((c) => c.lapTimes), 'the same laps to the bit');
  assert.deepEqual(a.vehicles.map((v) => [v.x, v.y, v.angle]), b.vehicles.map((v) => [v.x, v.y, v.angle]), 'the cars where they were');
  assert.ok(a.vehicles.every((v) => !v.path || !v.path.length), 'no route was given them');
  assert.ok(pedals >= 2 * steps - 4, 'the battle driver worked both cars\' pedals every step: ' + pedals + ' in ' + steps + ' steps');
  /* (Race day 7.369) each driver's reaction to the lights is his own: the untrained on pole is away 0.06 s later than
     his level's, and crossing to his line on the left without a glance (the untrained look round seldom) his rear corner
     brushes the elite's front by 3 mm: a brush, not a shunt */
  assert(rub < 0.01, 'off the grid at most a brush: most overlap in the first 10 s ' + rub.toFixed(3) + ' m');
});

test('the day: dry, wet or white, and the drivers drive the road it gives', () => {
  const mk = (day, seed) => { S.settings = Object.assign({ mode: 'sandbox', environment: 'barren', mapSize: 240, squads: 2, circuit: { laps: 1, cars: [{ skill: 'elite' }] } }, day); return new S(seed); };
  const dry = mk({ season: 'summer', weather: 'CLEAR' }, 3), wet = mk({ season: 'summer', weather: 'RAIN' }, 3), snow = mk({ weather: 'CLEAR' }, 3);
  assert.equal(dry.race.road.name, 'made road', 'a summer day: ' + dry.race.road.name);
  assert.equal(wet.race.road.name, 'wet road', 'rain: ' + wet.race.road.name);
  assert.equal(snow.race.road.name, 'packed snow', 'seed 3 as it falls is a winter day: ' + snow.race.road.name);
  const t = [dry, wet, snow].map((s) => s.race.theory);
  assert.ok(t[0] < t[1] && t[1] < t[2] && t[2] > 1.5 * t[0], 'the theoretical lap dry, wet, snow: ' + t.map((x) => x.toFixed(1)).join(', ') + ' s');
  const w = race(['elite'], 2, 400, { weather: 'RAIN' }), c = w.race.cars[0];
  assert.equal(c.lapTimes.length, 2, 'the elite does his two wet laps');
  assert.equal(c.spins, 0, 'and never spins (' + c.lapTimes.map((x) => x.toFixed(1)).join(', ') + ' s)');
});

test('race distance is driven: a car carried across the infield gains nothing; S at speed stops it straight', () => {
  S.settings = { mode: 'sandbox', environment: 'barren', mapSize: 240, squads: 2, weather: 'CLEAR', season: 'summer', circuit: { laps: 1, cars: [{ skill: 'elite' }, { skill: 'trained', player: true }] } };
  const s = new S(4242), T = C.layout('park'), me = s.race.cars[1], v = s.vehicles.find((u) => u.id === me.vid);
  s.takeWheel(v);
  while (s.time < s.race.go + 2) s.step(1 / 60);
  const p0 = me.prog, i = Math.round(1000 / T.ds);
  v.x = T.x[i]; v.y = T.y[i]; v.angle = T.a[i];
  for (let k = 0; k < 60; k++) s.step(1 / 60);
  assert.ok(me.prog - p0 < 5, 'carried 0.75 km round: credited ' + (me.prog - p0).toFixed(1) + ' m, owed ' + me.cutM.toFixed(0) + ' m');
  assert.ok(me.cutM > 600, 'and owes what it skipped: ' + me.cutM.toFixed(0) + ' m');
  S.settings = { mode: 'sandbox', environment: 'barren', mapSize: 240, squads: 2, weather: 'CLEAR', season: 'summer', circuit: { laps: 2, cars: [{ skill: 'elite' }] } };
  const b = new S(4242), c = b.race.cars[0], car = b.vehicles[0], st = T.straights.find((q) => q.name === 'the back straight');
  while (!(c.laps === 1 && c.s > st.s0 + 200 && c.s < st.s1)) b.step(1 / 60);
  const u0 = c.speed; b.takeWheel(car);
  let slip = 0;
  for (let k = 0; k < 180; k++) {
    car.hand.throttle = -1; car.hand.steer = 0; b.step(1 / 60);
    const h = car._ch, ca = Math.cos(car.angle), sa = Math.sin(car.angle), fw = h.vx * ca + h.vy * sa, rt = -h.vx * sa + h.vy * ca;
    if (Math.hypot(fw, rt) > 3) slip = Math.max(slip, Math.abs(Math.atan2(rt, fw)) * 180 / Math.PI);
  }
  assert.ok(u0 > 35, 'at speed: ' + (u0 * 3.6).toFixed(0) + ' km/h');
  assert.ok(slip < 8 && c.speed < u0 - 12, 'S held 3 s, the wheel straight: most body slip ' + slip.toFixed(1) + ' deg, ' + (u0 * 3.6).toFixed(0) + ' to ' + (c.speed * 3.6).toFixed(0) + ' km/h');
});

test('the chassis switched off lays no circuit and runs nothing; the order of the engine is as it was', () => {
  S.chassisModel.on = false;
  try {
    S.settings = { mode: 'sandbox', environment: 'barren', mapSize: 240, squads: 2, circuit: { laps: 1, cars: [{ skill: 'elite' }] } };
    const s = new S(4242);
    let ran = 0; const d0 = s.raceDrive; s.raceDrive = function () { ran++; return d0.apply(this, arguments); };
    for (let k = 0; k < 120; k++) s.step(1 / 60);
    assert.ok(!s.race && !s.raceScene && s.vehicles.length === 0 && ran === 0, 'race ' + !!s.race + ', cars ' + s.vehicles.length + ', drivers ran ' + ran);
  } finally { S.chassisModel.on = true; }
  const names = CinderEngine.describe().map((x) => x.name), at = names.indexOf('chassis');
  const early = names.slice(0, at).filter((n) => n > 'chassis');
  assert.deepEqual(early, [], 'systems that sort after chassis but run before it: ' + early.join(', '));
  assert.ok(names.indexOf('car.racers') === at - 1, 'the drivers go just before the chassis');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
