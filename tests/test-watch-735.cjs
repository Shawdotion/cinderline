/* Watch it pass 7.35: a window on a train of the world's.

   Shape and direction: that the line is laid in the window as the battle's own ground (a road the beds grade, ballast
   underfoot, nothing growing or standing on it); that the train goes by where and when the world has it, every car on
   the line and every load on its flat; that a window is not ended by the battle's rule for a beaten side; and that a
   battle without a train is the battle it always was. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
for (const f of ['atlas-vir-data', 'atlas-planet-data', 'atlas', 'atlas-time', 'atlas-place', 'rail', 'freight']) require('../game/' + f + '.js');
const S = CinderSim.Simulation, AT = CinderAtlasTime, F = CinderFreight, RW = S.railWatch;
const W = F.world(); const t0 = AT.WAR.now - 14.9 * 3600; W.ensure(t0);
const p = W.at(t0).find(q => q.tr.no === 2401);
const st = F.watchSettings(W, p.tr, t0);
S.settings = JSON.parse(JSON.stringify(st));
const sim = new S(4242), K = sim.railWatch;

test('The line is laid in the window: a road the beds grade, ballast underfoot, nothing on its formation', () => {
  const rd = sim.roads.find(r => r.rail);
  assert.ok(rd && rd.surface === 'ballast');
  const clear = rd.width / 2 + 5.5, P = rd.points;
  const dist = (x, y) => { let d = Infinity; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)); d = Math.min(d, Math.hypot(a[0] + dx * u - x, a[1] + dy * u - y)); } return d; };
  for (const q of (sim.trees || []).concat(sim.foliage || [])) assert.ok(dist(q.x, q.y) > clear, 'a tree or bush on the formation');
  for (const b of sim.buildings || []) assert.ok(dist(b.x, b.y) > clear, 'a building on the formation');
  let worst = 0; for (let s = 10; s < K.line.len - 10; s += 10) { const a = RW.along(K.line, s - 10), b = RW.along(K.line, s); worst = Math.max(worst, Math.abs(sim.heightAt(b.x, b.y) - sim.heightAt(a.x, a.y)) / 10); }
  assert.ok(worst < 0.02, 'the bed is graded: steepest ' + (worst * 100).toFixed(2) + ' %');
});

test('The train goes by where and when the world has it, every load on its flat', () => {
  let firstIn = null, seen = new Set(), worstU = 0, worstRide = 0;
  for (let i = 0; i < 2000; i++) {
    sim.step(0.1);
    const w = F.posAt(W, p.tr, t0 + sim.time);
    worstU = Math.max(worstU, Math.abs(w.u - K.u));
    for (const v of K.cars) if (!v.railHidden) {
      seen.add(v.id); if (firstIn == null) firstIn = { t: sim.time, due: K.due };
      for (const lv of v.loads || []) worstRide = Math.max(worstRide, Math.hypot(lv.x - (v.x + Math.cos(v.angle) * lv.rideOff), lv.y - (v.y + Math.sin(v.angle) * lv.rideOff)));
    }
    if (K.passed && i > 1200) break;
  }
  assert.ok(firstIn && firstIn.due > 0, 'it is seen coming before it reaches the middle');
  assert.equal(seen.size, K.cars.length, 'every car came through');
  assert.ok(worstU < 5, 'the head where the world has it: worst ' + worstU.toFixed(2) + ' m');
  assert.ok(worstRide < 0.01, 'every load on its flat');
  const flat = K.cars.find(v => v.loads && v.loads.length);
  assert.equal(flat.loads[0].floatZ, RW.railTop + S.railStock.rail_flat.deck);
  assert.equal(sim.result || null, null, 'the window is not ended by the rule for a beaten side');
});

test('A battle without a train is the battle it always was', () => {
  const BASE = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', biome: 'summer', fires: 'off', mode: 'skirmish',
    scenario: 'none', compactLayout: '', squads: 3, mapSize: 180, armour: 'auto', transport: 'none', obstacles: 'none', fireSupport: 'none', vehicleLoadout: 'varied',
    airborneHeld: 0, factions: ['coalition', 'federation'], drones: 0, country: 'off' };
  const digest = on => { RW.on = on; S.settings = JSON.parse(JSON.stringify(BASE)); const s = new S(4242); for (let i = 0; i < 200; i++) s.step(0.1); RW.on = true;
    return JSON.stringify(s.units.map(u => [Math.round(u.x * 100), Math.round(u.y * 100), u.alive ? 1 : 0]).concat(s.vehicles.map(v => [Math.round(v.x * 100), Math.round(v.y * 100)]))); };
  assert.equal(digest(true), digest(false));
});

console.log(n + ' passed');
