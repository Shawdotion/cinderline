/* Only what changed 7.346: shapes and directions. The battle works out again only what has changed: the smoke field
   sweeps an empty slab beside a puff at its rim alone, the sight field brings up to date the boxes of the structures the
   grid saw move within their own cells instead of packing every structure and cell again, and the route grids' kept
   cells take their mark from the rebuild's own record without comparing every structure. Each gives what it replaces:
   - an empty slab swept at its rim: the field the same, value for value, as swept whole, at a fraction of the work
   - a structure shoved a few centimetres within its cells: the grid is the same array, the record lists it, the field
     is patched, and its lines answer as a field packed afresh; shoved across a cell's edge, the field is packed
   - a battle with structures shoved and lowered every half second is the same battle, to the bit, with all three on
     and with all three off
   node tests/test-onlychanged-7346.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, Field = CinderSmokeField, M = S.losFastModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
function battle(seed) { S.settings = { mode: 'battle', mapSize: 180, environment: 'winter' }; const s = new S(seed); s.setAutoplay(true); return s; }

test('an empty slab beside a puff is swept at its rim alone, and the field is the same, value for value', () => {
  /* a lane of garden walls and a roofed shed, three puffs, a wind across them */
  const walls = [{ x: 40, y: 30, w: 20, d: .4, h: 1 }, { x: 60, y: 20, w: .4, d: 25, h: 2.4 }, { x: 70, y: 50, w: 8, d: .3, h: 3 }];
  const geo = { groundAt: (x, y) => Math.sin(x / 30) * 2, roofedAt: (x, y) => x > 70 && x < 78 && y > 42 && y < 50, solidity: () => 1,
    solidsIn: (x0, y0, x1, y1) => walls.filter((o) => o.x < x1 && o.x + o.w > x0 && o.y < y1 && o.y + o.d > y0) };
  const run = (rim) => {
    const was = Field.MODEL.rim; Field.MODEL.rim = rim;
    try {
      const F = Field.create(160, 120, geo), air = { wx: 4, wy: 1.5, z0: .1, night: false };
      const r0 = Field.STATS.rimSweeps, t0 = Field.STATS.tileSweeps;
      Field.inject(F, 30, 40, 0, 60); Field.inject(F, 52, 26, 1, 40); Field.inject(F, 74, 46, 2, 30, true);
      for (let i = 0; i < 60; i++) { if (i % 10 === 0) Field.inject(F, 30 + i / 2, 40, 1, 20); Field.step(F, .1, air); }
      return { F, sum: Field.checksum(F), total: Field.total(F), rims: Field.STATS.rimSweeps - r0, sweeps: Field.STATS.tileSweeps - t0 };
    } finally { Field.MODEL.rim = was; }
  };
  const on = run(true), off = run(false);
  let n = 0;
  for (const k of ['smoke', 'dust']) {
    const a = on.F[k], b = off.F[k];
    assert.equal(a.count, b.count, k + ': the same tiles kept');
    for (let i = 0; i < a.count * 768; i++) { if (a.tileOf[(i / 768) | 0] < 0) continue; assert.ok(a.cur[i] === b.cur[i], k + ' value ' + i + ': ' + a.cur[i] + ' against ' + b.cur[i]); n++; }
  }
  console.log('  6 s of three puffs: ' + on.sweeps + ' tile sweeps, ' + on.rims + ' of their slabs (a tile\'s layer) at the rim alone; ' + n + ' values the same, ' +
    'total ' + on.total.toFixed(3) + ' and ' + off.total.toFixed(3));
  assert.equal(on.sum, off.sum, 'the same checksum');
  assert.ok(on.rims > on.sweeps * .5, 'many slabs swept at their rim: ' + on.rims + ' of ' + on.sweeps * 3);
  assert.equal(off.rims, 0, 'switched off, none');
});

test('a structure shoved within its cells: the same grid, listed, the field patched and its lines as a fresh pack\'s', () => {
  const s = battle(3);
  for (let i = 0; i < 30; i++) s.step(1 / 30);
  const C = s.GRID_CELL, inside = (v, half) => { const a = ((v - half) % C + C) % C, b = ((v + half) % C + C) % C; return a > .3 && b < C - .3 && a < b; };
  const o = s.objects.find((q) => q.hp > 0 && !q.yaw && q.h > 1.2 && !(q.z > 0) && q.w < 4 && q.d < 4 && inside(q.x, q.w / 2) && inside(q.y, q.d / 2));
  assert.ok(o, 'a wall or a box well inside its cells');
  s.worldBox(o);
  /* lines along and across it at a man's heights, and lines over the whole map */
  const lines = [];
  for (const z of [.4, 1, 1.5]) for (const d of [-.3, 0, .3]) { lines.push([{ x: o.x - 15, y: o.y + d * o.d, z }, { x: o.x + 15, y: o.y + d * o.d, z }], [{ x: o.x + d * o.w, y: o.y - 15, z }, { x: o.x + d * o.w, y: o.y + 15, z }]); }
  for (let k = 0; k < 300; k++) lines.push([{ x: 5 + (k * 37) % 170, y: 5 + (k * 53) % 170, z: 1.6 }, { x: 5 + (k * 71) % 170, y: 5 + (k * 29) % 170, z: 1.4 }]);
  const ask = () => lines.map(([a, b]) => s.losBlocked(a, b, null, null));
  ask();
  M.stats = {};
  const cells0 = s.cells, v0 = s.gridVersion, x0 = o.x;
  o.x += .04; s.rebuildSpatial();
  assert.equal(s.cells, cells0, 'no cell changed: the grid is the array it was');
  assert.ok(S.gridDelta(s, v0 + 1).includes(o.id), 'the record lists it');
  const got = ask();
  assert.equal(M.stats.patch, 1, 'the field patched'); assert.ok(!M.stats.pack, 'not packed');
  M.patch = false; s._sightField.gv = NaN;
  const want = ask(); M.patch = true;
  assert.deepEqual(got, want, 'its lines answer as a field packed afresh');
  const hid = got.filter(Boolean).length;
  /* across its cell's edge: a new grid, no record to patch from, packed */
  M.stats = {};
  o.x = Math.floor((x0 + o.w / 2) / C + 1) * C - o.w / 2 + .5; s.rebuildSpatial();
  assert.notEqual(s.cells, cells0, 'a cell changed: a new grid');
  assert.equal(S.gridDelta(s, s.gridVersion), null, 'nothing to patch from');
  ask();
  assert.equal(M.stats.pack, 1, 'packed'); assert.ok(!M.stats.patch, 'not patched');
  console.log('  a ' + (o.fixture || o.material || 'structure') + ' shoved 4 cm: ' + lines.length + ' lines (' + hid + ' hidden) the same from the patched field as from a fresh pack; shoved into the next cell, packed');
});

test('a battle with structures shoved and lowered is the same battle, to the bit, with all three on and all off', () => {
  /* every man's place, facing, life and fear, the shots and hits, and the grid's version */
  const digest = (s) => { const dv = new DataView(new ArrayBuffer(8)); let H = 0x811c9dc5;
    const mix = (v) => { dv.setFloat64(0, +v || 0); for (let i = 0; i < 8; i++) H = Math.imul(H ^ dv.getUint8(i), 16777619) >>> 0; };
    for (const u of s.units) { mix(u.x); mix(u.y); mix(u.angle); mix(u.alive ? 1 : 0); mix(u.suppression); mix(u.morale); }
    mix(s.stats.shots); mix(s.stats.hits); mix(s.gridVersion); return H; };
  const run = (on) => {
    const T = S.groundTilesModel, E = S.gridRegions, was = [Field.MODEL.rim, M.patch, T.light];
    Field.MODEL.rim = on; M.patch = on; T.light = on; M.stats = {};
    const m0 = E.stats.marks;
    try {
      const s = battle(5), standing = s.objects.filter((q) => q.hp > 0 && !q.thing && q.w < 6 && q.d < 6);
      for (let i = 0; i < 30 * 12; i++) {
        s.step(1 / 30);
        if (i % 15 === 7) {
          /* a hull's shove: a few centimetres; now and then one lowered in place (a wall knocked down to its stump) */
          const o = standing[(i * 7919) % standing.length];
          if (o.hp > 0) { if (i % 60 === 37) o.h = Math.max(.3, o.h * .5); else o.x += .03; s.rebuildSpatial(); }
        }
      }
      return { h: digest(s), shots: s.stats.shots, patch: M.stats.patch || 0, pack: M.stats.pack || 0, marks: E.stats.marks - m0, v: s.gridVersion };
    } finally { [Field.MODEL.rim, M.patch, T.light] = was; }
  };
  const on = run(true), off = run(false);
  console.log('  12 s, a structure shoved every half second: ' + on.v + ' versions; on, the sight field patched ' + on.patch + ' times and packed ' + on.pack +
    ', the record marked ' + on.marks + ' times; off, packed ' + off.pack + ' and marked ' + off.marks + '; ' + on.shots + ' shots either way');
  assert.equal(on.h, off.h, 'the same battle to the bit');
  assert.ok(on.patch > on.pack, 'mostly patched');
  assert.ok(on.marks < off.marks, 'fewer comparisons of every structure');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;
