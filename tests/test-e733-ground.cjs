/* 7.33, the wheat's ground: shape-and-direction checks.
   - the orchard is an orchard: fruit trees half an oak's height, in rows a man walks between, fewer than the old grid;
     no other map grows the fruit kind;
   - the hedges have their trees here and there, and the farm's hedge one only;
   - the section's ways from the lane to the yard are open;
   - one day: the wheat's day is the season's and the atlas's (the header's clock), and snow is not left round the corn.
   node tests/test-e733-ground.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
for (const f of ['atlas-vir-data.js', 'atlas-planet-data.js', 'atlas.js', 'atlas-time.js', 'atlas-place.js']) require('../game/' + f);
const S = CinderSim.Simulation, WH = S.wheatModel, T = globalThis.CinderAtlasTime;
let n = 0;
const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const mission = (seed, extra) => {
  S.settings = { mode: 'skirmish', scenario: 'wheat', compactLayout: 'wheat', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
    fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', squads: 2, ...(extra || {}) };
  const s = new S(seed); s.setAutoplay(true); return s;
};
const s = mission(5);

test('the orchard: fruit trees 3.5 to 6 m, crowns from 1.2 m, trunks 5 m and more apart, fewer than the 72 oaks', () => {
  const K = S.treeModel.kinds.fruit;
  assert.ok(K && K.height[1] <= 6 && K.crownBase[0] >= 1.2);
  for (const b of Object.values(S.treeModel.biomes)) assert.ok(!b.mix.some(([k]) => k === 'fruit'), 'no biome grows fruit');
  const O = s.trees.filter((t) => t.kind === 'fruit');
  assert.ok(O.length >= 35 && O.length < 60, 'orchard trees ' + O.length);
  assert.ok(O.every((t) => t.h <= 6 && t.crownZ >= 1.2 && t.d <= .3));
  let near = Infinity; for (const a of O) for (const b of O) if (a !== b) near = Math.min(near, Math.hypot(a.x - b.x, a.y - b.y));
  assert.ok(near > 5, 'nearest two trunks ' + near.toFixed(1) + ' m');
  const hide = WH.hides.find((h) => h.key === 'orchard');
  assert.ok(O.some((t) => Math.hypot(t.x - hide.x, t.y - hide.y) < t.crownR + .5), 'the orchard hide is under a tree');
});

test('the hedges: trees here and there, the farm side one', () => {
  const oaks = s.trees.filter((t) => t.kind === 'broadleaf' && t.x > 25);
  assert.ok(oaks.length <= 16, 'hedge oaks ' + oaks.length);
  assert.equal(oaks.filter((t) => t.x > WH.hedges.east).length, 1);
});

test('the ways: every man of the section has a way from the lane to the yard, not much longer than the gates make it', () => {
  for (const u of s.units.filter((q) => q.team === 0)) {
    const p = s.pathTo(u, WH.yard); assert.ok(p && p.length, 'a way for ' + u.id);
    let d = 0, a = u; for (const q of p) { d += Math.hypot(q.x - a.x, q.y - a.y); a = q; }
    assert.ok(d < 420, 'way ' + d.toFixed(0) + ' m');
  }
});

test('one day: the wheat\'s, the season\'s and the atlas\'s are the same, in leaf', () => {
  for (const seed of [1, 2, 3, 4]) {
    const m = mission(seed, { biome: 'winter' }), d = S.wheatDayOf(seed);
    assert.deepEqual(m.wheat.day, d);
    assert.equal(m.season.month, d.month); assert.equal(m.season.day, d.day);
    assert.ok(['woodland', 'summer'].includes(m.biome.key), 'biome ' + m.biome.key);
    const fx = S.atlasPlace.fixedPlace({ scenario: 'wheat', compactLayout: 'wheat', timeOfDay: 'day' }, seed);
    const w = T.date(fx.t, T.ZONE_VIR);
    assert.equal(w.m, d.month); assert.equal(w.d, d.day);
    assert.ok(fx.t >= T.WAR.began && fx.t <= T.WAR.now, 'a day of the war');
  }
  const c = {}; for (let i = 1; i <= 200; i++) { const d = S.wheatDayOf(i); c[d.month] = (c[d.month] || 0) + 1; }
  assert.ok(c[5] > 5 && c[5] < 40 && c[6] > 60 && c[7] > 60, 'days spread over the months ' + JSON.stringify(c));
});
console.log(n + ' passed');
