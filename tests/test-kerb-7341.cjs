/* By the kerb 7.341: shapes. A town square's benches (war-battle.ts dressTowns) lie along the street they stand by,
   behind its pavement, off the carriageway, their seat towards the road, at a bench's height. The 2 km skirmish of
   seed 3, a window with a town square in it.
   node tests/test-kerb-7341.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation;
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 4, mapSize: 2000,
  armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, season: 6 };
const s = new S(3);
const benches = s.objects.filter((o) => o.fixture === 'bench');
/* the nearest street to a bench: its gap from the bench's near edge to the kerb, the street's way, its pavement, and
   which side of its line the bench is on */
const nearest = (o) => {
  let best = null;
  for (const r of s.roads) for (let q = 1; q < r.points.length; q++) {
    const a = r.points[q - 1], b = r.points[q], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const t = Math.max(0, Math.min(1, ((o.x - a[0]) * dx + (o.y - a[1]) * dy) / (l * l))), px = a[0] + dx * t, py = a[1] + dy * t;
    const half = Math.abs(dy / l) * o.w / 2 + Math.abs(dx / l) * o.d / 2, gap = Math.hypot(o.x - px, o.y - py) - half - r.width / 2;
    if (!best || gap < best.gap) best = { gap, ew: Math.abs(dx) > Math.abs(dy), pave: r.pave || 0, sx: Math.sign(o.x - px), sy: Math.sign(o.y - py) };
  }
  return best;
};
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

test('a square has its four benches, each along its street, behind the pavement and off the road', () => {
  assert.ok(benches.length >= 4, 'benches on the square: ' + benches.length);
  for (const o of benches) {
    const r = nearest(o);
    assert.equal(o.w >= o.d, r.ew, 'a bench at ' + o.x.toFixed(1) + ', ' + o.y.toFixed(1) + ' stands across its street');
    assert.ok(r.gap >= r.pave, 'a bench ' + (r.pave - r.gap).toFixed(2) + ' m into the pavement');
    assert.ok(r.gap - r.pave < 1.5, 'a bench ' + (r.gap - r.pave).toFixed(2) + ' m back from the pavement: not by the street');
  }
});

test('its seat is to the street and its back to the square, at a bench\'s height', () => {
  for (const o of benches) {
    const r = nearest(o);
    /* the street is on the side the bench faces: south of it (sy < 0 from the street's line) means it faces north */
    const want = r.ew ? (r.sy > 0 ? 'n' : 's') : (r.sx > 0 ? 'w' : 'e');
    assert.equal(o.face, want, 'a bench faces away from its street');
    assert.ok(o.h >= 0.8 && o.h <= 0.95, 'a bench ' + o.h + ' m high');
  }
});
test('the square\'s figure stands in a corner, off the streets and their pavements, looking across the crossing', () => {
  const bases = s.objects.filter((o) => o.shape === 'statue' && o.part === 'base' && !o.statueOf);
  assert.ok(bases.length >= 1, 'no figure on the square');
  for (const b of bases) {
    let gap = Infinity;
    for (const r of s.roads) for (let q = 1; q < r.points.length; q++) {
      const a = r.points[q - 1], c = r.points[q], dx = c[0] - a[0], dy = c[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((b.x - a[0]) * dx + (b.y - a[1]) * dy) / l));
      gap = Math.min(gap, Math.hypot(a[0] + dx * t - b.x, a[1] + dy * t - b.y) - b.w / 2 - r.width / 2 - (r.pave || 0));
    }
    assert.ok(gap > 1, 'its base ' + (-gap).toFixed(2) + ' m into a street or its pavement');
    const near = s.objects.filter((o) => o && o.shape !== 'statue' && !o.leaf && Math.abs(o.x - b.x) < (o.w + b.w) / 2 + 0.5 && Math.abs(o.y - b.y) < (o.d + b.d) / 2 + 0.5);
    assert.equal(near.length, 0, 'on its base: ' + near.map((o) => o.fixture || o.material).join(', '));
    /* turned to the crossing: the nearest bench's square middle is the way it looks */
    const mid = benches.reduce((p, o) => [p[0] + o.x / benches.length, p[1] + o.y / benches.length], [0, 0]);
    const toward = Math.atan2(mid[1] - b.y, mid[0] - b.x), off = Math.abs(Math.atan2(Math.sin(b.yaw - toward), Math.cos(b.yaw - toward)));
    assert.ok(off < 0.35, 'it looks ' + off.toFixed(2) + ' rad away from the crossing');
  }
});
console.log(n + ' passed');
