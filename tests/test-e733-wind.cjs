/* 7.33 wind: a rocket turns into the wind, its sight is graduated for its own flight, a head or tail wind is allowed for
   on the drop, and the wind is read along the line. Shape-and-direction checks in a cleared field. node tests/test-e733-wind.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function field(wind, valley) {
  S.settings = { squads: 2, mapSize: 1000, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = []; s.wind = wind;
  if (valley) { s.heightAt = x => (x > 100 && x < 600 ? -valley * Math.sin(Math.PI * (x - 100) / 500) : 0); s.groundHit = null; }
  s.random = () => 0.5;   // no lay error and no range error: the read is his skill exactly
  return s;
}
/* a man at (100, 500) fires east at a man d m off; the round flown by the battle to the range: across (+ south) and over */
function shot(s, weaponId, skill, d, posture) {
  const u = Object.assign(s.units.find(q => q.team === 0), { alive: true, dead: false, x: 100, y: 500, posture, path: [], hp: 100, wounds: [], suppression: 0, fatigue: 0, braced: false });
  u.weaponId = weaponId; u.weapon = weaponId === 'rpg7' ? 'AT' : 'RIFLE';
  s.ensurePerson(u).skills.marksmanship = skill;
  const t = Object.assign(s.units.find(q => q.team === 1), { alive: true, dead: false, x: 100 + d, y: 500, posture: 'stand', path: [] });
  const spec = s.weaponSpec(u), isRocket = weaponId === 'rpg7', g0 = s.heightAt ? s.heightAt(100, 500) : 0;
  const z = g0 + ({ prone: .5, crouch: 1.1 }[posture]) * (s.bodyK ? s.bodyK(u) : 1);
  const { angle, vz } = s.laySolution(u, t, { ox: 100, oy: 500, tx: 100 + d, ty: 500, d, z, speed: spec.speed, spec, isRocket, crossing: 0 });
  const tz = (s.heightAt ? s.heightAt(100 + d, 500) : 0) + 1.2 * (s.bodyK ? s.bodyK(t) : 1);
  const q = { x: 100 + Math.cos(angle) * .45, y: 500 + Math.sin(angle) * .45, z, vx: Math.cos(angle) * spec.speed, vy: Math.sin(angle) * spec.speed, vz, team: 0, owner: u.id, kind: isRocket ? 'rocket' : 'bullet', energy: 1e9, mass: spec.mass, drag: spec.drag, penetration: 0, muzzle: spec.speed, life: 9, ignored: new Set(), bounces: 0 };
  q.px = q.x; q.py = q.y; q.pz = q.z;
  if (isRocket) { const m = S.ordnanceModel.motors.rpg7; q.motor = { to: m.to, burn: m.burn, startAt: s.time + m.delay, spent: 0, fin: m.fin, lead: m.delay }; }
  s.projectiles = [q]; t.alive = false; t.dead = true;
  let px = q.x, py = q.y, pz = q.z;
  while (s.projectiles.length && q.x < 100 + d) { px = q.x; py = q.y; pz = q.z; s.updateProjectiles(dt); s.time += dt; }
  const f = (100 + d - px) / ((q.x - px) || 1);
  return { side: py + (q.y - py) * f - 500, high: pz + (q.z - pz) * f - tz, vz };
}

test('An RPG-7 laid by its sight comes down on its mark at 200 m (it went ten metres over)', () => {
  const a = shot(field({ x: 0, y: 0 }), 'rpg7', 1, 200, 'crouch');
  assert(Math.abs(a.high) < 0.5, 'over by ' + a.high.toFixed(2) + ' m');
});

test('A rocket under thrust turns into the wind and drifts upwind; a gunner who reads it aims downwind', () => {
  const raw = shot(field({ x: 0, y: 6 }), 'rpg7', 0, 200, 'crouch').side;   // the wind blows south (+y)
  assert(raw < -1, 'unheld it goes upwind (north): ' + raw.toFixed(2) + ' m');
  const held = shot(field({ x: 0, y: 6 }), 'rpg7', 1, 200, 'crouch').side;
  assert(Math.abs(held) < Math.abs(raw) / 3, 'held off it comes back: ' + held.toFixed(2) + ' m');
  const bullet = shot(field({ x: 0, y: 6 }), 'm4a1', 0, 200, 'prone').side;
  assert(bullet > 0, 'a bullet goes downwind: ' + bullet.toFixed(3) + ' m');
});

test('A head wind is allowed for with a higher climb and a tail wind a lower one, so the drop comes out the same', () => {
  const still = shot(field({ x: 0, y: 0 }), 'm4a1', 1, 600, 'prone'), head = shot(field({ x: -8.4, y: 0 }), 'm4a1', 1, 600, 'prone'),
    tail = shot(field({ x: 8.4, y: 0 }), 'm4a1', 1, 600, 'prone');
  assert(head.vz > still.vz && tail.vz < still.vz, 'climbs: ' + [head.vz, still.vz, tail.vz].map(v => v.toFixed(4)).join(' '));
  assert(Math.abs(head.high - still.high) < 0.01 && Math.abs(tail.high - still.high) < 0.01, 'same height at the mark: ' + [head.high, still.high, tail.high].map(v => v.toFixed(3)).join(' '));
});

test('Across a valley the wind is read along the line, where the round flies, not only at the muzzle', () => {
  const WA = S.windageModel;
  WA.along = false; const lip = shot(field({ x: 0, y: 6 }, 40), 'm4a1', 1, 500, 'prone').side;
  WA.along = true; const line = shot(field({ x: 0, y: 6 }, 40), 'm4a1', 1, 500, 'prone').side;
  assert(lip > 0.5 && Math.abs(line) < lip / 3, 'read at the lip ' + lip.toFixed(2) + ' m, along the line ' + line.toFixed(2) + ' m');
});

console.log(n + ' passed');
