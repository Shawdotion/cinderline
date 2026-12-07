/* Their wits 7.310: shape and direction.
   - a round's crack is no place where anyone was heard: the picture weighs it light and counts nobody at it
   - a round meets a commander standing in his hatch where he stands, the part by where it meets him, and wounds him by
     the battle's rule for a round in a man (its energy times that part's share, over 900 J), on his own soldier
   - a rifleman takes a vehicle for his mark only while one of its crew is out of its armour where he can see him;
     with them all down inside it is no mark of his
   node tests/test-wits-7310.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, DM = CinderDMath, HS = S.hatchShotModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 5, factions: ['federation', 'coalition'] };
const sim = new S(5);
for (let i = 0; i < 50; i++) sim.step(.1);
const v = (sim.vehicles || []).find((x) => x.crew && x.crew.length >= 2 && x.hp > 0 && !x.destroyed);
v.buttonedUntil = -1;
const world = (m) => { const box = sim.worldBox(v), c = DM.cos(v.angle || 0), s = DM.sin(v.angle || 0); return { x: v.x + m.x * c - m.y * s, y: v.y + m.x * s + m.y * c, z0: box.z || 0 }; };
const commander = () => sim.crewOutside(v, []).find((m) => m.c.station === 'Commander' && m.how !== 'head');

test("a crack's guess is weighed light, and nobody is counted at it", () => {
  const at = { x: 120, y: 120 }, r = { id: null, x: 121, y: 119, time: sim.time, source: 'sound', confidence: .35 };
  const heard = sim.estimateNear([{ ...r, how: 'report' }], at, 30), cracked = sim.estimateNear([{ ...r, how: 'crack' }], at, 30);
  assert.ok(heard.men > 0, 'a report heard is somebody there: ' + heard.men);
  assert.equal(cracked.men, 0, 'a crack is not');
});

test('a round meets the commander where he stands, the part by where it meets him, and wounds his soldier by the rule', () => {
  assert.ok(HS && HS.on, 'the model on');
  const m = commander(); assert.ok(m, 'a commander up in his hatch: ' + JSON.stringify(sim.crewOutside(v, []).map((k) => k.c.station + ':' + k.how)));
  const w = world(m), dx = w.x - v.x, dy = w.y - v.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const seg = (z) => [{ x: w.x + ux * 100, y: w.y + uy * 100, z }, { x: w.x - ux, y: w.y - uy, z }];
  const chest = sim.hullHit(...seg(w.z0 + m.cz), v), head = sim.hullHit(...seg(w.z0 + m.hz - .05), v);
  assert.equal(chest && chest.axis, 'crew'); assert.equal(chest.crew.c, m.c); assert.equal(chest.part, 'chest');
  assert.equal(head && head.axis, 'crew'); assert.equal(head.part, 'brain');
  const u = sim.unitById(m.c.unitId), n0 = (u.wounds || []).length, E = 1350;
  const shooter = sim.units.find((x) => x.team !== v.team && !x.vehicle);
  const r = sim.vehicleImpact(v, { energy: E, owner: shooter.id, x: w.x, y: w.y, z: w.z0 + m.cz, vx: -ux * 800, vy: -uy * 800, vz: 0, kind: 'bullet' }, chest);
  assert.equal(r.outcome, 'crew');
  assert.ok(Math.abs(r.severity - E * .6 / 900) < 1e-9, 'severity ' + r.severity);
  const W = u.wounds.slice(n0);
  assert.equal(W.length, 1); assert.equal(W[0].region, 'chest'); assert.notEqual(m.c.condition, 'Able');
  assert.ok(v.buttonedUntil > sim.time, 'and the crew go down inside');
});

test('a vehicle is his mark only while one of its crew is out where he can see him', () => {
  v.buttonedUntil = -1;
  const u = sim.units.find((x) => x.alive && x.team !== v.team && !x.vehicle && !x.mounted && /^(RIFLE|CARBINE)$/.test(x.weapon));
  /* stand him where his muzzle has a line to a man of its crew */
  let at = null;
  for (let k = 0; k < 72 && !at; k++) {
    const a = k * Math.PI / 36, p = sim.standable({ x: v.x + Math.cos(a) * 120, y: v.y + Math.sin(a) * 120 });
    if (!p || p.x < 5 || p.y < 5 || p.x > sim.map.w - 5 || p.y > sim.map.h - 5) continue;
    u.x = p.x; u.y = p.y; u.posture = 'stand'; u.facing = u.head = Math.atan2(v.y - p.y, v.x - p.x); u._crewAim = null;
    if (sim.crewTarget(u, v)) at = p;
  }
  assert.ok(at, 'a place with a line to the crew');
  assert.equal(sim.selectTarget(u, [v]), v, 'up in the hatch: his mark');
  const aim = sim.aimPointFor(u, v); assert.equal(aim.part, 'crew');
  v.buttonedUntil = sim.time + 60; u._crewAim = null;
  assert.equal(sim.crewOutside(v, []).length, 0, 'all down inside');
  assert.equal(sim.selectTarget(u, [v]), null, 'buttoned up: no mark of his');
});

let pass = 0, fail = 0;
for (const [n, f] of tests) { try { f(); pass++; console.log('ok  ', n); } catch (e) { fail++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(fail ? 'FAIL' : 'PASS', 'Their wits 7.310:', pass, 'passed,', fail, 'failed');
process.exit(fail ? 1 : 0);
