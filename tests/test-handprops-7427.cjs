/* Small things in the hand 7.427, what lies on the table (hand-props.ts) and a player's ways to have it (sandbox.ts, spawn-line.ts).
   Shape and direction, on a skirmish (one section a side, 480 m, seed 7):
   - the ball, the cube and the tetrahedron weigh the same; a bottle weighs its glass and is harder to spin than a solid rod of its size and
     weight, and is held by its neck; a knife knows which way its edge faces
   - the things on every table are asleep within two seconds, none off it and none 3 mm in it or over it
   - glass goes by how fast it is struck, by the mass behind the blow and by how hard what struck it is; on its side a bottle holds a fall
     of 0.4 m to a road and breaks from 1.2, and holds one of 3 m to earth; the pieces weigh what it did and soon lie still
   - an edge cuts a hand deeper the harder it is pressed, and deeper again as it slips; its flat, its back and a ball cut nothing; the wound
     is in the hand that held it, and a glove may keep it
   - the field tools and the line put them down by their names and take them back, what is left of a broken one too
   node tests/test-handprops-7427.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const S = CinderSim.Simulation, PM = S.propsModel, L = CinderSpawnLine;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 480, timeOfDay: 'day', weather: 'CLEAR',
  environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'legion'], squadsBlue: 1, squadsRed: 1, armour: 'none',
  transport: 'none', fireSupport: 'none' };
const sim = new S(7); sim.setAutoplay(false);
for (let i = 0; i < 30; i++) sim.step(1 / 30);
const u = sim.units.find(q => q.team === 0 && q.alive && !q.vehicle), X = u.x + 12, Y = u.y + 10;
const run = s => { for (let i = 0; i < s * 60; i++) { u.path = []; u.posture = 'stand'; u.stanceOrder = 'stand'; sim.step(1 / 60); } };
const low = t => { let z = Infinity; for (let i = 0; i < t.n; i++) z = Math.min(z, t.pz + t.R[6] * t.pts[3 * i] + t.R[7] * t.pts[3 * i + 1] + t.R[8] * t.pts[3 * i + 2]); return z; };
const clear = () => { for (const t of (sim.things || []).slice()) sim.thingRemove(t); };

check('three of one weight, a bottle that is a shell, a knife with an edge', () => {
  const [ball, cube, tetra, b, k] = ['ball', 'cube', 'tetra', 'bottle', 'knife'].map((w, i) => sim.propAdd(w, { x: X + i, y: Y }));
  for (const t of [ball, cube, tetra]) { assert.ok(Math.abs(t.m - 0.13) < 1e-3, t.label + ' weighs ' + t.m); assert.equal(t.hilt, null); assert.equal(t.blade, null); }
  assert.ok(Math.abs(b.m - 0.2) < 1e-6 && b.Ix > 0.5 * b.m * 0.0305 ** 2 && b.Iy > 5 * b.Ix, 'the bottle ' + b.m + ' kg, ' + b.Ix + ', ' + b.Iy);
  assert.ok(b.hilt.a[0] > b.hilt.b[0] && b.hilt.b[0] > 0 && b.hilt.r < 0.02, 'its neck ' + JSON.stringify(b.hilt));
  /* the edge faces across the blade, and the handle is on the other side of its middle from the point */
  const B = k.blade, d = [0, 1, 2].map(i => B.b[i] - B.a[i]), l = Math.hypot(...d);
  assert.ok(Math.abs(B.e.reduce((s, v, i) => s + v * d[i], 0)) / l < 0.2 && k.hilt.a[0] * B.b[0] < 0, 'the blade ' + JSON.stringify([B.a, B.b, B.e]));
  for (const t of [ball, b, k]) assert.ok(t.asleep && !t.obj, t.label + ' lies still, in nobody\'s way');
  clear();
});

check('every table\'s things lie still on it within two seconds', () => {
  for (const set of Object.keys(PM.sets)) {
    const T = sim.propTable({ x: X, y: Y, yaw: 0.4 }, set), top = T.table.pz + T.table.box[5] + T.table.box[2];
    run(2);
    assert.equal(T.things.length, PM.sets[set].length, set);
    for (const t of T.things) { const e = low(t) - top; assert.ok(t.asleep && Math.abs(e) < 0.003, set + ': ' + t.label + ' asleep ' + t.asleep + ', ' + (1000 * e).toFixed(1) + ' mm over it'); }
    assert.ok(Math.hypot(T.stand.x - T.table.px, T.stand.y - T.table.py) < 0.8, 'he can reach it');
    clear();
  }
});

check('glass goes by how hard it is struck', () => {
  const H = PM.glass.H, over = (v, m, on) => PM.blow(0.09, v, m, { H: H[on] }).over;
  assert.ok(over(4, 0.2, 'road') > over(3, 0.2, 'road') && over(4, 0.2, 'road') > over(4, 0.1, 'road'));
  assert.ok(over(4, 0.2, 'steel') > over(4, 0.2, 'road') && over(4, 0.2, 'road') > over(4, 0.2, 'wood') && over(4, 0.2, 'wood') > over(4, 0.2, 'earth'));
  const kind = sim.groundKindAt, drop = (on, h) => {
    sim.groundKindAt = () => on;
    const t = sim.propAdd('bottle', { x: X, y: Y, z: 9 }); t.pz += sim.heightAt(X, Y) + h - low(t);
    run(Math.sqrt(2 * h / 9.81) + 0.3);
    return sim.things.includes(t) ? null : sim.things.slice();
  };
  try {
    assert.equal(drop('road', 0.4), null, 'it holds 0.4 m to a road'); clear();
    assert.equal(drop('loam', 3), null, 'it holds 3 m to earth'); clear();
    const P = drop('road', 1.2);
    assert.ok(P && P.length >= 5 && P.every(t => t.kind === 'shard'), 'from 1.2 m to a road it breaks');
    assert.ok(Math.abs(P.reduce((s, t) => s + t.m, 0) - 0.2) < 1e-3, 'its pieces weigh what it did');
    run(2); assert.ok(P.every(t => t.asleep), 'and lie still');
    for (let i = 0; i < 9; i++) { const t = sim.propAdd('bottle', { x: X + 1, y: Y }); sim.propBreak(t, [t.px, t.py, t.pz], [1, 0, 0], 20, 1, 'steel', true); }
    assert.ok(sim.things.length <= PM.shards.cap, 'no more of it than ' + PM.shards.cap + ' lies about: ' + sim.things.length);
  } finally { sim.groundKindAt = kind; clear(); }
});

check('an edge cuts the hand that closes on it', () => {
  const k = sim.propAdd('knife', { x: X, y: Y }), ball = sim.propAdd('ball', { x: X + 1, y: Y }), B = k.blade;
  const at = [0, 1, 2].map(i => (B.a[i] + B.b[i]) / 2), d = [0, 1, 2].map(i => (B.b[i] - B.a[i]) / Math.hypot(B.b[0] - B.a[0], B.b[1] - B.a[1], B.b[2] - B.a[2]));
  /* on the edge itself: the nearest place of its line */
  const line = B.line.reduce((p, q) => Math.hypot(q[0] - at[0], q[1] - at[1], q[2] - at[2]) < Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]) ? q : p);
  const cut = (F, v) => sim.bladeCut(k, line, d.map(x => x * v), F), back = line.map((v, i) => v - 0.03 * B.e[i]), flat = line.map((v, i) => v - 0.012 * B.e[i]);
  assert.ok(cut(100, 0) > cut(30, 0) && cut(30, 0) > 0 && cut(30, 1) > 2 * cut(30, 0), [cut(30, 0), cut(100, 0), cut(30, 1)].join());
  assert.equal(sim.bladeCut(k, back, [0, 0, 0], 100), 0, 'its back'); assert.equal(sim.bladeCut(k, flat, [0, 0, 0], 100), 0, 'its flat'); assert.equal(sim.bladeCut(ball, [0, 0, 0.034], [0, 0, 0], 100), 0, 'a ball');
  const n = u.wounds.length, w = sim.handCut(u, 'l', k, 0.004, { cover: 'bare' });
  assert.ok(w && w.part === 'hand' && w.side === 'l' && u.wounds.length === n + 1, JSON.stringify(w));
  assert.ok(sim.handCut(u, 'r', k, 0.004, { cover: 'leather' }).coverStopped, 'a leather glove keeps it');
  clear();
});

check('a player has them by their names, and can take them back', () => {
  for (const [said, kind, n] of [['a juggling table', 'ball', 1], ['three balls', 'ball', 3], ['beer bottles', 'bottle', 1], ['a table of knives', 'knife', 3], ['two tables of bottles', 'bottle', 6]]) {
    const r = L.read(said), e = sim.spawnLine(said, { here: { x: X, y: Y } });
    assert.ok(e.ok && !r.unread.length, said + ': ' + (e.error || r.unread));
    assert.deepEqual(L.read(L.say(r.spec)).spec, r.spec, said);
    assert.equal(sim.things.filter(t => t.kind === kind).length, n, said);
    sim.adminUndo(); assert.equal(sim.things.length, 0, said + ' taken back');
  }
  const r = sim.adminSpawn({ kind: 'thing', thing: 'bottles', count: 2, x: X, y: Y }), t = r.things[0];
  sim.propBreak(t, [t.px, t.py, t.pz], [1, 0, 0], 20, 1, 'steel', true);
  assert.ok(sim.things.length > 5); sim.adminUndo(); assert.equal(sim.things.length, 0, 'with what is left of the broken one');
  assert.match(sim.adminSpawn({ kind: 'thing', thing: 'constructor', x: X, y: Y }).error, /No such/);
});

console.log(pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
