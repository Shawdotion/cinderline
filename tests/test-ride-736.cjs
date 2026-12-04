/* Riding 7.36: hitching a ride on a train of the world's.

   Shape and direction: that you are put beside the line where the train will next stand, as a man of the battle; that
   you board only while it stands, through a door, in the seconds the battle's boarding takes; that aboard you go where
   your car goes, from one window to the next, the same man; that you get down only while it stands; and that a wagon
   is not knocked out for having no crew (it has none on purpose). */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
for (const f of ['atlas-vir-data', 'atlas-planet-data', 'atlas', 'atlas-time', 'atlas-place', 'rail', 'freight']) require('../game/' + f + '.js');
const S = CinderSim.Simulation, AT = CinderAtlasTime, F = CinderFreight, RW = S.railWatch;
const W = F.world(); const t = AT.WAR.now - 17.6 * 3600; W.ensure(t + 86400);
const tr = W.at(t).find(q => q.tr.no === 2401).tr;
const stand = F.nextStand(W, tr, t);
const uMid = stand.u - tr.body.len / 2, tOpen = Math.max(t, stand.tFrom - 150);
S.settings = JSON.parse(JSON.stringify(F.watchSettings(W, tr, tOpen, { u: uMid, size: 640, you: { u: uMid, off: -9, name: 'Test Rider' } })));
let sim = new S(77), K = sim.railWatch, u = sim.unitById(K.you), k = null;

test('You are put beside the line where it will stand, as a man of the battle', () => {
  assert.ok(stand && stand.tTo - stand.tFrom >= 90, 'a stand of a minute and a half or more');
  assert.ok(u && u.you && u.alive && !u.mounted);
  const m = RW.along(K.line, K.mid);
  let d = Infinity; for (let s = 0; s <= K.line.len; s += 5) { const p = RW.along(K.line, s); d = Math.min(d, Math.hypot(p.x - u.x, p.y - u.y)); }
  assert.ok(d > 6 && d < 12, 'beside the line: ' + d.toFixed(1) + ' m off it');
  void m;
});

test('You board only while it stands, through a door, in the seconds boarding takes', () => {
  /* asked while it is still coming: refused */
  for (let i = 0; i < 400 && !(K.cars.some(v => !v.railHidden) && K.v > 1); i++) sim.step(0.1);
  if (K.v > 0.4) { K.board = 0; sim.step(0.1); assert.equal(K.board, null); assert.equal(K.aboard, null); }
  for (let i = 0; i < 3000 && !(K.v < 0.05 && K.cars.some(v => !v.railHidden) && sim.time > 60); i++) sim.step(0.1);
  const nc = RW.nearestCar(sim); assert.ok(nc && nc.r < 30, 'a door near');
  K.board = nc.k; k = nc.k; const t0 = sim.time;
  for (let i = 0; i < 400 && K.aboard == null; i++) sim.step(0.1);
  assert.equal(K.aboard, k);
  assert.ok(u.mounted && !u.alive, 'aboard, off the field');
  assert.ok(sim.time - t0 >= 3, 'it took the door\'s seconds: ' + (sim.time - t0).toFixed(1) + ' s');
});

test('Aboard you go where your car goes, window after window, the same man', () => {
  /* wait until it moves, then ride through three windows */
  const raise = (tt, seed) => { const c = S.carrySnap(u, { sim }); S.settings = JSON.parse(JSON.stringify(F.rideSettings(W, tr, tt, k, { name: 'Test Rider', carry: c }))); sim = new S(seed); K = sim.railWatch; u = sim.unitById(K.you); };
  raise(stand.tTo - 15, 90);
  let windows = 0, worst = 0;
  for (let i = 0; i < 20000 && windows < 3; i++) {
    sim.step(0.1);
    const car = K.cars[k]; worst = Math.max(worst, Math.hypot(u.x - car.x, u.y - car.y));
    assert.ok(car.x > -1 && car.y > -1 && car.x < sim.map.w + 1 && car.y < sim.map.h + 1 || car.railHidden === false, 'the car in its window');
    if (K.shift) { raise(K.t0 + sim.time, 100 + windows); windows++; assert.equal(K.aboard, k); assert.ok(u.mounted); assert.equal((sim.ensurePerson(u) || {}).name, 'Test Rider'); }
  }
  assert.equal(windows, 3, 'three windows ridden');
  assert.ok(worst < 0.01, 'with the car');
});

test('You get down only while it stands; a wagon is not knocked out for having no crew', () => {
  K.alight = true; sim.step(0.1);
  if (K.v > 0.2) assert.ok(u.mounted, 'not while it moves');
  for (let i = 0; i < 30000 && !(K.v < 0.05 && sim.time > 30); i++) { sim.step(0.1); if (K.shift) break; }
  for (const v of K.cars) assert.ok(!v.knockedOut && v.hp > 0, v.vehicleClass + ' knocked out');
});

test('Every script the page loads compiles (7.34 shipped play-hub.js broken by an apostrophe that lost its escaping)', () => {
  const vm = require('node:vm');
  for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) {
    try { new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f }); } catch (e) { assert.fail(f + ': ' + e.message); }
  }
});

console.log(n + ' passed');
