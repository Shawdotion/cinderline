/* Heavy things: a sack in each hand, two men to a heavy crate, a full drum walked on its rim. node tests/test-heavy-760.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
/* an economy battle, the enemy withdrawn, kept open (a test bed: with no enemy left it would be decided and stop) */
function battle() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', aftermath: false };
  const s = new S(741);
  for (let i = 0; i < 10; i++) s.step(dt);
  for (const v of s.units) if (v.team === 1) { v.alive = false; v.withdrawnOff = true; v.editorRemoved = true; v.path = []; }
  for (const v of s.vehicles || []) if (v.team === 1) { v.departed = true; v.editorRemoved = true; v.withdrawnOff = true; v.path = []; }
  const go = () => { s.step(dt); if (s.result) { s.result = null; s.endReason = null; } };
  const run = sec => { for (let i = 0; i < sec * 30; i++) go(); };
  run(3);
  const u = s.units.find(v => v.team === 0 && v.alive && v.weapon === 'RIFLE');
  s.possess(u); s.playerStance(u, 'stand');
  const free = () => { for (let i = 0; i < 30 * 8 && u.hands; i++) go(); };
  return { s, u, go, run, free };
}
const tiltOf = d => Math.acos(Math.max(-1, Math.min(1, d.R[8]))) * 180 / Math.PI;

test('A sandbag in each hand: the second taken in his other hand, both carried at his sides, set down one at a time', () => {
  const { s, u, run, free } = battle(), a = u.angle || 0;
  const b1 = s.thingAdd('sandbag', { x: u.x + Math.cos(a) * 0.7 - Math.sin(a) * 0.3, y: u.y + Math.sin(a) * 0.7 + Math.cos(a) * 0.3, yaw: a });
  const b2 = s.thingAdd('sandbag', { x: u.x + Math.cos(a) * 0.7 + Math.sin(a) * 0.3, y: u.y + Math.sin(a) * 0.7 - Math.cos(a) * 0.3, yaw: a });
  run(1);
  assert.ok(s.playerTake(u, b1).ok); run(3); free();
  const c = s.playerCanTake(u, b2);
  assert.ok(c.ok && c.two, c.words);
  assert.ok(s.playerTake(u, b2).ok); run(3); free();
  assert.ok(u.carry && u.carry2 && b1.held === u && b2.held === u, 'both in his hands');
  assert.equal(u.carryKg, b1.m + b2.m);
  assert.ok(Math.abs(b1.pz - b2.pz) < 0.1, 'both at his sides');
  assert.ok(s.playerPut(u, null).ok); run(3); free();
  assert.ok(u.carry && u.carry.t === b2 && !u.carry2, 'the second is what he holds now');
  assert.ok(s.playerPut(u, null).ok); run(3);
  assert.ok(!u.carry && !b1.held && !b2.held);
});

test('Two men to a heavy crate: a mate comes to its other end, both lift it level, carry it, and set it down together', () => {
  const { s, u, go, run } = battle(), a = u.angle || 0;
  const t = s.thingAdd('chest', { x: u.x + Math.cos(a) * 0.92, y: u.y + Math.sin(a) * 0.92, yaw: a });
  run(1);
  /* (Make way 7.227) more than one man's: the plan says how many, by the men near and their strength (a weak man at one end
     of an 80 kg crate calls two mates, not one) */
  const many = c => !!(c.team || c.pair);
  assert.ok(many(s.playerCanTake(u, t)), 'not one man\'s');
  /* any box too heavy for one man and not for two is two men's: a crate standing in a battle weighs what its box does */
  const str = (s.bodyOf(u).strength || {}).index || 1, HB0 = S.handleModel;
  const big = s.thingAdd('crate', { x: u.x - Math.cos(a) * 3, y: u.y - Math.sin(a) * 3, yaw: a }, { l: 0.9, w: 0.5, h: 0.5, m: 1.5 * HB0.lift * str });
  const light = s.thingAdd('crate', { x: u.x - Math.cos(a) * 5, y: u.y - Math.sin(a) * 5, yaw: a }, { l: 0.9, w: 0.5, h: 0.5, m: 30 });
  assert.ok(many(s.playerCanTake(u, big)) && !many(s.playerCanTake(u, light)), 'an 85 kg crate more than one man\'s, a 30 kg one his own');
  s.thingRemove(big); s.thingRemove(light);
  assert.ok(s.playerTake(u, t).ok, 'a mate called');
  /* (Make way 7.227) the two men's carry is a team of two (grasp.ts): his job is the team's */
  const job = () => u.teamJob || u.pairJob;
  for (let i = 0; i < 30 * 40 && !(job() && job().phase === 'carry'); i++) go();
  assert.equal(job() && job().phase, 'carry', 'lifted together');
  run(1);
  const hx = t.l / 2, g = s.heightAt(t.px, t.py), z1 = t.pz + t.R[6] * hx - g, z2 = t.pz - t.R[6] * hx - g;
  assert.ok(z1 > 0.5 && z2 > 0.5 && Math.abs(z1 - z2) < 0.15, 'level, up: ' + z1.toFixed(2) + ' ' + z2.toFixed(2));
  const x0 = t.px, y0 = t.py, wx = -Math.cos(a), wy = -Math.sin(a);
  /* he walks off backward at a walk, getting up to it over half a second as a man does (the page's walker) */
  for (let i = 0; i < 75; i++) { const st = 0.03 * Math.min(1, (i + 1) / 15); u.x += wx * st; u.y += wy * st; go(); }
  assert.ok(t.team ? t.team.length >= 2 && t.team.every(m => m.on) : t.held && t.held2, 'they all still have it');
  assert.ok(Math.hypot(t.px - x0, t.py - y0) > 1.2, 'it came with them');
  assert.ok(s.playerPut(u, null).ok); run(6);
  assert.ok(!t.held && !t.held2 && !t.team && !u.pairJob && !u.teamJob, 'down, the job done');
});

test('A full drum walked on its rim: tipped, rolled at a slow walk, stood up again', () => {
  const { s, u, go, run } = battle(), a = u.angle || 0;
  const d = s.thingAdd('drum', { x: u.x + Math.cos(a) * 0.65, y: u.y + Math.sin(a) * 0.65, yaw: 0 });
  run(1);
  assert.ok(d.m > 180, 'full: ' + d.m.toFixed(0) + ' kg');
  assert.ok(s.playerTake(u, d).ok); run(4);
  assert.ok(d.held === u && tiltOf(d) > 20 && tiltOf(d) < 45, 'on its rim: ' + tiltOf(d).toFixed(1));
  const x0 = d.px, y0 = d.py, wx = -Math.sin(a), wy = Math.cos(a);
  for (let i = 0; i < 150; i++) { u.x += wx * 0.5 / 30; u.y += wy * 0.5 / 30; go(); }
  assert.ok(d.held === u && tiltOf(d) < 45, 'still his, on its rim: ' + tiltOf(d).toFixed(1));
  assert.ok(Math.hypot(d.px - x0, d.py - y0) > 1.8, 'rolled with him');
  assert.ok(s.playerPut(u, null).ok); run(3);
  assert.ok(!d.held && tiltOf(d) < 3, 'stood up and let go: ' + tiltOf(d).toFixed(1));
});

test('An engineer far from his soil carries his sandbags two at a time, and with the hands off nothing of this exists', () => {
  const SB = S.sandbagModel, HB = S.handleModel;
  const { s, u, run } = battle(), a = u.angle || 0;
  /* the haul of two: both fetched, each set at its own place */
  const b1 = s.thingAdd('sandbag', { x: u.x + Math.cos(a) * 1.5, y: u.y + Math.sin(a) * 1.5, yaw: a });
  const b2 = s.thingAdd('sandbag', { x: u.x + Math.cos(a) * 1.5 + 0.6, y: u.y + Math.sin(a) * 1.5, yaw: a });
  const v = s.units.filter(w => w.team === 0 && w.alive && w !== u && !w.possessed).sort((p, q) => Math.hypot(p.x - b1.px, p.y - b1.py) - Math.hypot(q.x - b1.px, q.y - b1.py))[0];
  const to = (dx) => ({ x: b1.px + dx, y: b1.py + 3, z: s.heightAt(b1.px + dx, b1.py + 3), yaw: 0, reach: 0.85 });
  const A = to(0), B = to(0.7);
  assert.ok(s.haulStart(v, b1, A, 'test', { t: b2, to: B }));
  for (let i = 0; i < 30 * 60 && v.haul; i++) s.step(dt);
  assert.ok(!v.haul && !b1.held && !b2.held, 'both set down');
  const da = Math.hypot(b1.px - A.x, b1.py - A.y), db = Math.hypot(b2.px - B.x, b2.py - B.y);
  assert.ok(da < 0.9 && db < 0.9 && Math.hypot(b2.px - b1.px, b2.py - b1.py) > 0.3, 'each at its own place: ' + da.toFixed(2) + ' ' + db.toFixed(2));
  assert.ok(SB.pairFar > 0, 'pairs only when the soil is far');
  HB.on = false;
  try {
    const t = s.thingAdd('chest', { x: u.x + 1, y: u.y });
    assert.ok(!s.playerTake(u, t).ok, 'no hands, no carry');
  } finally { HB.on = true; }
});
console.log(n + ' passed');
