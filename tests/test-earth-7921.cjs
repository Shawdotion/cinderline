/* Down to earth 7.92.1: the far tier's walls, hedges, banks, cars and containers stand on their ground (gl-world.js
   farBox0). node tests/test-earth-7921.cjs

   Shape and direction, on the page's renderer run headless against a WebGL that keeps what it is sent (gl-stub.cjs), on
   RIDE THE RING's world window of seed 2, whose city stands on ground 20 to 40 m above the sea: that each far box's foot
   is the foot of the battle's own seated box for it (it had been that and the ground again), and that nothing in the far
   tier stands more than 20 m over the ground under it but the city's great statue, which is that tall. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const base = GAME + '/';
const R = require(base + '../tests/gl-stub.cjs').load(base, { mem: true, draw: ['gl-core.js', 'actions.js', 'ragdoll.js', 'kit-draw.js', 'box-geom.js', 'gl-world.js', 'gore-fx.js', 'places-fx.js'] });
const S = CinderSim.Simulation, GL = R.GL, Q = () => GL.internal.statics.squares;
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 3000, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
  environment: 'woodland', fires: 'off', drones: 0, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', groundPlace: 'ring', atlas: null, traffic: 'light', ride: 'sportbike' };
const sim = new S(2); R.use(sim); R.step(); R.frame(); R.frame();
const T = Q(), st = T.stores.far, f32 = (() => { const b = R.bytes(st.buf); return new Float32Array(b.buffer, b.byteOffset, b.byteLength >> 2); })(), w = st.words;
/* every vertex of the far tier, square by square */
const verts = [];
for (let s = 0; s < st.cap.length; s++) for (let v = 0; v < st.used[s]; v++) { const o = (st.start[s] + v) * w; verts.push([f32[o], f32[o + 1], f32[o + 2], s]); }

test('The ring\'s window is drawn in its far tier on high ground', () => {
  assert.equal(T.tiers, true, 'tiers on');
  assert.ok(verts.length > 100000, verts.length + ' far vertices');
  assert.ok(sim.heightAt(1500, 1500) > 15, 'the city square ' + sim.heightAt(1500, 1500).toFixed(1) + ' m up');
});

test('A far box stands on the battle\'s own seated foot, not on that and the ground again', () => {
  /* the far tier's rule for what it draws outside the buildings (gl-world.js farThing), level boxes only */
  const far = (o) => !o.editorRemoved && !o.wreck && o.hp > 0 && !o.furniture && !o.drawnBy && !(o.building != null && o.building >= 0) && !o.roofSlab && !o.slab && !o.yaw
    && !['tree', 'log', 'stump'].includes(o.fixture) && ((o.h || 0) >= 2.5 || Math.max(o.w || 0, o.d || 0) >= 3 && (o.h || 0) >= 1.4);
  const bySq = new Map(); for (const v of verts) { if (!bySq.has(v[3])) bySq.set(v[3], []); bySq.get(v[3]).push(v); }
  let checked = 0, onFoot = 0, worst = 0;
  for (const o of sim.objects) {
    if (!o || !far(o)) continue;
    const s = Math.min(T.nx - 1, Math.floor(o.x / T.T)) + Math.min(T.ny - 1, Math.floor(o.y / T.T)) * T.nx, L = bySq.get(s);
    if (!L || T.full[s] === 1) continue;
    const b = sim.seatBox(o), g = sim.heightAt(o.x, o.y);
    if (g < 10) continue;
    let lo = Infinity;
    for (const [x, y, z] of L) if (Math.abs(x - b.x) <= b.w / 2 + .01 && Math.abs(y - b.y) <= b.d / 2 + .01 && z < lo) lo = z;
    if (!(lo < Infinity)) continue;
    /* within a metre: the lowest vertex in its footprint may be a neighbour's (a hedge's bank under it, a lower wall
       beside it); on ground 10 m and more up the ground counted twice is 10 m and more off */
    checked++; const d = Math.abs(lo - b.z); if (d < 1) onFoot++; worst = Math.max(worst, d);
    if (checked >= 300) break;
  }
  assert.ok(checked >= 100, checked + ' far boxes on ground over 10 m checked');
  assert.equal(onFoot, checked, onFoot + ' of ' + checked + ' on their seated foot (worst ' + worst.toFixed(2) + ' m off)');
});

test('Nothing in the far tier stands more than 20 m over its ground but the great statue', () => {
  const statues = sim.objects.filter((o) => o && o.shape === 'statue');
  let high = 0, other = 0;
  for (const [x, y, z] of verts) if (z - sim.heightAt(x, y) > 20) { high++; if (!statues.some((o) => Math.hypot(o.x - x, o.y - y) < 12)) other++; }
  assert.equal(other, 0, other + ' far vertices 20 m and more over their ground away from a statue (of ' + verts.length + ')');
  console.log('   ' + high + ' of ' + verts.length + ' far vertices over 20 m, all at the statues');
});

console.log(n + ' passed');
