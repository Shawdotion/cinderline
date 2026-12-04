/* Make way 7.227: men step aside for a load coming, and hear it called if they do not see it. Shape and direction:
   - a man standing in a team's way who sees the load coming steps out of its corridor and waits, and it goes by him
   - a man with his back to it does not see it; the carriers call COMING THROUGH, he hears it, and makes way
   - a box in a man's arms turns with him no faster than he turns his body (3 rad/s), however his facing jumps
   node tests/test-makeway-7227.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TH = CinderThings.model, GP = S.graspModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function yard(k) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', season: 'spring', atlas: false, squads: 2, mapSize: 240, drones: 0 };
  const s = new S(741);
  for (const w of s.units) { w.alive = false; w.editorRemoved = true; w.withdrawnOff = true; w.path = []; }
  const X = 120, Y = 60;
  for (let i = 0; i < k; i++) s.sandboxApply({ kind: 'RIFLE', x: X + (i - k / 2 + 0.5) * 1.6, y: Y, team: 0, count: 1, stance: 'auto', behavior: 'hold', rotation: 90 });
  const men = s.units.filter(w => w.alive && !w.editorRemoved);
  for (let i = 0; i < 20; i++) s.step(dt);
  return { s, men, X, Y };
}
const run = (s, secs, f) => { for (let i = 0; i < secs * 30; i++) { s.step(dt); if (s.result) { s.result = null; s.endReason = null; } if (f && f()) return true; } return false; };
/* two men carry a 3.6 m log north 14 m; a third stands in its way 8 m on, facing it or with his back to it */
function scene(facing) {
  const { s, men, X, Y } = yard(2), [a, b] = men;
  const log = s.thingAdd('hull', { x: X, y: Y + 4, yaw: Math.PI / 2 }, { parts: [{ c: [0, 0, 0], r: 0.08, hz: 1.8, axis: 'x' }], density: TH.density.wood, mat: 'wood', label: 'Log' });
  /* the third man placed at his post in its way (the sandbox keeps a man holding at his own post) */
  s.sandboxApply({ kind: 'RIFLE', x: X + 0.1, y: Y + 12, team: 0, count: 1, stance: 'stand', behavior: 'hold', rotation: facing ? 270 : 90 });
  const c = s.units.filter(w => w.alive && !w.editorRemoved).find(w => w !== a && w !== b);
  /* not seeing it: his line of sight to it shut (as a wall at his back would), so only his ears can tell him */
  if (!facing) { const ray0 = s.ray.bind(s); s.ray = (p0, p1) => (Math.hypot(p0.x - c.x, p0.y - c.y) < 0.05 ? true : ray0(p0, p1)); }
  run(s, 1);
  const J = s.teamCarryTo([a, b], log, { x: X, y: Y + 18 }, S.carryPlan(s, log, [a, b]));
  assert.ok(J, 'the two take it');
  let made = false, closest = Infinity, called0 = GP.way.calls;
  run(s, 90, () => { if (c.makeWay) made = true; if (J.phase === 'carry') closest = Math.min(closest, Math.hypot(log.px - c.x, log.py - c.y)); return GP.jobsOf(s).indexOf(J) < 0; });
  return { s, c, log, made, closest, calls: GP.way.calls - called0, there: Math.hypot(log.px - X, log.py - Y - 18) };
}

test('a man in its way who sees it coming steps aside, and it goes by him', () => {
  const r = scene(true);
  console.log('  made way: ' + r.made + '; the log\'s middle came within ' + r.closest.toFixed(2) + ' m of him; set down ' + r.there.toFixed(2) + ' m from its place; calls ' + r.calls);
  assert.ok(r.made, 'he made way');
  assert.ok(r.there < 0.8, 'it went on to its place: ' + r.there.toFixed(2));
});

test('a man with his back to it is called, hears it, and makes way', () => {
  const r = scene(false);
  console.log('  calls ' + r.calls + '; made way: ' + r.made + '; set down ' + r.there.toFixed(2) + ' m from its place');
  assert.ok(r.calls >= 1, 'COMING THROUGH called');
  assert.ok(r.made, 'heard, and made way');
});

test('a box in his arms turns with him no faster than his body turns', () => {
  const { s, men, X, Y } = yard(1), u = men[0];
  const box = s.thingAdd('hull', { x: X + 1, y: Y + 3 }, { parts: [{ c: [0, 0, 0], h: [0.25, 0.18, 0.15], fill: 0.2 }], density: TH.density.wood, mat: 'wood', label: 'Box' });
  run(s, 1);
  s.haulStart(u, box, { x: X + 1, y: Y + 30 }, 'test');
  run(s, 30, () => u.haul && u.haul.phase === 'carry' && !u.hands);
  run(s, 1);
  /* his facing jumps half a turn; the box comes round at his body's pace */
  u.angle += Math.PI;
  let wMax = 0;
  run(s, 2, () => { wMax = Math.max(wMax, Math.abs(box.wz), Math.abs(box.wx), Math.abs(box.wy)); });
  console.log('  its fastest turn after his facing jumped half a turn: ' + wMax.toFixed(2) + ' rad/s');
  assert.ok(wMax < 5, 'no faster than about his own turn: ' + wMax.toFixed(2));
});

console.log(n + ' passed');
