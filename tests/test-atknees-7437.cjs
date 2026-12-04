/* At his knees 7.43.7: the thing the player's man means is the one his eye's ray meets, or, where his look meets the ground,
   the one he could lift ahead of him nearest there. A sandbag he has just filled lies at his knees, below the lowest he can
   look kneeling, and E took up nothing (it filled another bag).
   node tests/test-atknees-7437.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function man() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  const u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
  for (let i = 0; i < 10; i++) s.step(dt);
  for (const w of s.units) if (w !== u && Math.hypot(w.x - u.x, w.y - u.y) < 60) w.x += 120;
  s.possess(u); s.playerStance(u, 'crouch'); u.ctrl.yaw = 0;
  for (let i = 0; i < 40; i++) s.step(dt);
  return { s, u };
}
/* his look along his facing at a pitch, from his kneeling eye (1.1 m, 0.15 m ahead of his feet) */
function look(s, u, pitch) {
  const a = u.angle || 0, e = { x: u.x + Math.cos(a) * 0.15, y: u.y + Math.sin(a) * 0.15, z: s.heightAt(u.x, u.y) + 1.1 };
  const d = { x: Math.cos(a) * Math.cos(pitch), y: Math.sin(a) * Math.cos(pitch), z: Math.sin(pitch) };
  return { L: s.lookHit(e, d, 2.6), e, d };
}

test('A sack at his knees: his look meets the ground just past it, and it is still the thing he means, and he takes it', () => {
  const { s, u } = man();
  const a = u.angle || 0, b = s.thingAdd('sandbag', { x: u.x + Math.cos(a) * 0.45, y: u.y + Math.sin(a) * 0.45, yaw: a + Math.PI / 2 });
  for (let i = 0; i < 30; i++) s.step(dt);
  const { L, e, d } = look(s, u, -1.0);
  assert.ok(L && L.ground && !L.thing, 'the ray meets the ground, not the sack');
  assert.equal(s.thingLookedAt(u, L, e, d), b);
  assert.ok(s.playerTake(u, s.thingLookedAt(u, L, e, d)).ok);
});

test('Not a thing behind him, well aside, or out of his reach; and the thing his ray meets is always the one', () => {
  const { s, u } = man();
  const a = u.angle || 0, at = (r, da) => ({ x: u.x + Math.cos(a + da) * r, y: u.y + Math.sin(a + da) * r });
  s.thingAdd('sandbag', at(0.6, Math.PI));        // behind him
  s.thingAdd('sandbag', at(0.6, 1.2));            // 70 degrees aside
  s.thingAdd('crate', at(2.4, 0.1));               // ahead, out of his reach
  for (let i = 0; i < 30; i++) s.step(dt);
  const v = look(s, u, -1.2);
  assert.equal(s.thingLookedAt(u, v.L, v.e, v.d), null);
  const c = s.thingAdd('crate', at(1.0, 0));
  for (let i = 0; i < 30; i++) s.step(dt);
  const w = look(s, u, -0.75);
  assert.ok(w.L && w.L.thing === c, 'his ray meets the crate');
  assert.equal(s.thingLookedAt(u, w.L, w.e, w.d), c);
});
console.log(n + ' passed');
