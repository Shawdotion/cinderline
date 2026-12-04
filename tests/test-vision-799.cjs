/* Vision points 7.99: a vehicle sees from the places its seeing is done (vision.ts; operations.js eyeAt and sight,
   senses.js vehicleEye, sight-lines.js, trees.js, sward.js, stands.js, gl-world.js povVehicleEye). Shape and direction only.
   node tests/test-vision-799.cjs   (TREE=<dir> for another tree; under a minute) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, VM = S.visionModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 1, mapSize: 240,
  armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, season: 7, traffic: 'none' };
const s = new S(2); for (let i = 0; i < 20; i++) s.step(1 / 30);
const run = (k) => { for (let i = 0; i < k; i++) s.step(1 / 30); };
const make = (kind, x, y) => { const v = s.makeVehicle(0, kind, { x, y, angle: 0 }, 'vis'); v.path = []; v.manual = true; return v; };
const tank = make('tank', 60, 60), car = make('saloon', 60, 180), lorry = make('lorry', 180, 180);
run(30);
const pts = (v) => { v._vpT = -1; return s.visionPoints(v); };
const by = (v, kind) => pts(v).find((p) => p.kind === kind);
const over = (v, p) => p.wz - v.z;

test('A tank sees from its commander, its gunner\'s sight and its driver; buttoned, from its periscopes', () => {
  tank.buttonedUntil = -1;
  const open = pts(tank).map((p) => p.station + ':' + p.kind).join(' ');
  assert.equal(open, 'Commander:hatch Gunner:sight Driver:head');
  const head = over(tank, by(tank, 'hatch')), sight = over(tank, by(tank, 'sight'));
  tank.buttonedUntil = s.time + 1e6;
  assert.equal(pts(tank).map((p) => p.station + ':' + p.kind).join(' '), 'Commander:cupola Gunner:sight Driver:block');
  const cup = over(tank, by(tank, 'cupola')), block = over(tank, by(tank, 'block')), roof = (tank.h || 2.45);
  assert(head > cup && cup > roof && sight > roof - 0.1 && block < roof, 'heights: head ' + head.toFixed(2) + ', cupola ' + cup.toFixed(2) + ', sight ' + sight.toFixed(2) + ', block ' + block.toFixed(2));
  tank.buttonedUntil = -1;
});

test('A car\'s driver sees from his seat under its roof, a lorry\'s from its cab high over its wheels', () => {
  const c = over(car, by(car, 'window')), l = over(lorry, by(lorry, 'window'));
  assert(c < car.h && c > 0.9, 'a saloon\'s driver\'s eye ' + c.toFixed(2) + ' m up, the car ' + car.h + ' m');
  assert(l > 2.1 && l < lorry.h, 'a lorry\'s driver\'s eye ' + l.toFixed(2) + ' m up, the lorry ' + lorry.h + ' m');
});

test('The eye moves with the hull: nose up, a point ahead of the datum rises and one behind it falls', () => {
  tank.buttonedUntil = s.time + 1e6;
  const q0 = tank.chq.slice(), a = by(tank, 'block'), z0a = a.wz, b = by(tank, 'cupola'), z0b = b.wz;
  /* the hull's attitude pitched 10 degrees nose up about its own left-right axis (body y), its heading kept */
  const p = -10 * Math.PI / 180, h = tank.angle, cz = Math.cos(h / 2), sz = Math.sin(h / 2), cy = Math.cos(p / 2), sy = Math.sin(p / 2);
  tank.chq = [-sz * sy, cz * sy, sz * cy, cz * cy];
  const a1 = by(tank, 'block').wz, b1 = by(tank, 'cupola').wz;
  tank.chq = q0; pts(tank);
  assert(a1 > z0a + 0.2, 'the driver\'s periscope ' + z0a.toFixed(2) + ' to ' + a1.toFixed(2));
  assert(b1 < z0b + 0.05, 'the cupola, behind the datum, ' + z0b.toFixed(2) + ' to ' + b1.toFixed(2));
  tank.buttonedUntil = -1;
});

test('The gunner\'s sight sees along the gun and nowhere else; the battle\'s eye is the point that sees', () => {
  tank.buttonedUntil = s.time + 1e6;
  const man = s.units.find((u) => u.alive && u.team === 1);
  const at = (a) => { man.x = tank.x + Math.cos(a) * 150; man.y = tank.y + Math.sin(a) * 150; man.posture = 'stand'; man.path = []; };
  tank.turretAngle = tank.angle; at(tank.angle); pts(tank);
  s._vpIn = tank; s.visionChoose(tank, man);
  const e = s.eyeAt(tank, { x: 0, y: 0, z: 0 }), p = tank._vp;
  assert(p && p.kind === 'sight', 'straight down the gun the eye was ' + (p && p.kind));
  assert(Math.abs(e.z - p.wz) < 1e-9 && Math.abs(e.x - p.wx) < 1e-9, 'the battle\'s eye is not at the sight');
  at(tank.angle + 1.2); s.visionChoose(tank, man);
  assert(!tank._vp || tank._vp.kind !== 'sight', 'well off the gun the sight still saw him');
  s._vpIn = null; tank._vp = null; tank.buttonedUntil = -1;
});

test('Switched off, a vehicle\'s eye is 2 m over the ground under it, as before', () => {
  VM.on = false;
  try {
    const e = s.eyeAt(car, { x: 0, y: 0, z: 0 });
    assert(Math.abs(e.z - (s.heightAt(car.x, car.y) + 2)) < 1e-9 && e.x === car.x, 'off, the eye was at ' + e.z.toFixed(2));
    assert.equal(s.visionPoints(car), null);
  } finally { VM.on = true; }
});

console.log(n + ' passed');
