/* The far view: on big ground a square is drawn in full only while it is big on the screen, and from its far tier
   otherwise (gl-world.js S.worldTiles.far, sqFar, sqTiers). node tests/test-farview-759.cjs

   Shape and direction, on the page's renderer run headless against a WebGL that keeps what it is sent (gl-stub.cjs):
   that a square built in full holds exactly what it held before the far view, record for record in every store; that
   the whole of a big map in view draws a fraction of what it drew and holds a fraction of the memory; that small ground
   is untouched (the tiers stay off); and that squares let go give their room back. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const base = GAME + '/';
const R = require(base + '../tests/gl-stub.cjs').load(base, { mem: true, draw: ['gl-core.js', 'actions.js', 'ragdoll.js', 'kit-draw.js', 'box-geom.js', 'gl-world.js', 'gore-fx.js', 'places-fx.js'] });
const S = CinderSim.Simulation, GL = R.GL, SW = S.worldTiles, Q = () => GL.internal.statics.squares;
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
const battle = (size) => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'],
    environment: 'urban', mode: 'skirmish', mapSize: size, squads: 6, armour: 'none', transport: 'none', fireSupport: 'mortars' };
  const sim = new S(11); sim.setAutoplay(true); R.use(sim); for (let i = 0; i < 20; i++) R.step(); return sim;
};
const view = (z, x, y) => R.run(`zoom=${z};pan={x:0,y:0};${x == null ? '' : `{const p=project(${x},${y});pan={x:W/2-p.x,y:H*.49-p.y};}`}`);
const KINDS = [['opaque', 30], ['tall', 30], ['cut', 30], ['decor', 30], ['seg', 10], ['disc', 9], ['shadow', 12]];
const u32 = (buf) => { const b = R.bytes(buf); return new Uint32Array(b.buffer, b.byteOffset, b.byteLength >> 2); };
/* square s's records in every store, as strings, in the order its slot holds them */
function recordsOf(s) {
  const out = {}, st = Q().stores;
  for (const [kind, w] of KINDS) { const t = st[kind], a = u32(t.buf), per = kind === 'seg' || kind === 'disc' ? 1 : 3, ww = w / per, L = [];
    for (let i = 0; i < t.used[s] / per; i++) L.push(Array.from(a.subarray(t.start[s] * ww + i * w, t.start[s] * ww + (i + 1) * w)).join(','));
    out[kind] = L; }
  return out;
}
const rebuild = () => { Q().ready = false; R.frame(); };

const sim = battle(1280);
let ref = null, near = [];
test('A square built in full holds exactly what it held before the far view, record for record in every store', () => {
  view(9, 640, 470);
  SW.far = false; rebuild(); for (let i = 0; i < 3; i++) R.frame();
  assert.equal(Q().tiers, false, 'off: no tiers');
  ref = new Map(); for (let s = 0; s < Q().n; s++) if (Q().vis[s]) ref.set(s, recordsOf(s));
  SW.far = true; rebuild();
  assert.equal(Q().tiers, true, 'on: tiers');
  for (let i = 0; i < 80; i++) R.frame();
  near = [...ref.keys()].filter((s) => Q().full[s] === 1);
  assert.ok(near.length >= 6, near.length + ' squares in view built in full');
  let records = 0;
  for (const s of near) { const a = recordsOf(s), b = ref.get(s);
    for (const [kind] of KINDS) { assert.deepEqual(a[kind], b[kind], 'square ' + s + ' ' + kind); records += a[kind].length; } }
  assert.ok(records > 5000, records + ' records compared');
});

test('A square in its far tier holds no opaque, tall or cut meshes and no limbs, and its far tier is what it draws', () => {
  const T = Q(), st = T.stores;
  let farSq = 0, farRecords = 0;
  for (let s = 0; s < T.n; s++) if (T.full[s] !== 1) { farSq++;
    for (const k of ['opaque', 'tall', 'cut', 'seg']) assert.equal(st[k].used[s], 0, 'square ' + s + ' ' + k);
    farRecords += st.far.used[s]; }
  assert.ok(farSq > 200 && farRecords > 0, farSq + ' squares far, ' + farRecords + ' far vertices');
  for (const s of near) assert.equal(st.far.used[s], 0, 'a square in full draws no far tier');
});

test('The whole of a big map in view draws a fraction of what it drew, and holds a fraction of the memory', () => {
  const g = R.stats, draw = () => { R.frame(); g.verts = 0; g.inst = 0; R.frame(); return g.verts + 4 * g.inst; };
  const bytes = () => KINDS.concat([['far', 30]]).reduce((a, [k]) => a + Q().stores[k].total * Q().stores[k].words * 4, 0);
  view(1);
  SW.far = false; rebuild(); const offV = draw(), offB = bytes();
  SW.far = true; rebuild(); for (let i = 0; i < 10; i++) R.frame(); const onV = draw(), onB = bytes();
  assert.ok(onV < offV * 0.75, 'vertices drawn ' + offV + ' -> ' + onV);
  assert.ok(onB < offB * 0.5, 'bytes in the stores ' + (offB >> 20) + ' MB -> ' + (onB >> 20) + ' MB');
  console.log('  1.3 km whole map: vertices ' + (offV / 1e6).toFixed(2) + 'M -> ' + (onV / 1e6).toFixed(2) + 'M; stores ' + (offB / 1048576).toFixed(1) + ' MB -> ' + (onB / 1048576).toFixed(1) + ' MB');
});

test('Squares let go give their room back', () => {
  const T = Q(), st = T.stores.tall;
  view(9, 640, 470); for (let i = 0; i < 60; i++) R.frame();
  const built = T.stats.fullBuilt, heldNear = st.total;
  assert.ok(T.stats.full > 0 && heldNear > 0, T.stats.full + ' in full');
  /* nothing big enough to be wanted, and let go at once */
  const np = SW.nearPx, fp = SW.farPx; SW.nearPx = SW.farPx = 1e9; SW.keep = 0; const ca = SW.compactAt; SW.compactAt = 0; for (let i = 0; i < 5; i++) R.frame(); SW.keep = 5; SW.nearPx = np; SW.farPx = fp; SW.compactAt = ca;
  assert.equal(T.stats.full, 0, 'none in full once none is wanted');
  assert.ok(st.total < heldNear / 2, 'tall store ' + heldNear + ' -> ' + st.total + ' vertices of room');
  assert.ok(T.stats.fullBuilt >= built, 'built ' + T.stats.fullBuilt);
});

test('Small ground is untouched: under SQ.farAt structures the tiers stay off', () => {
  SW.far = 'auto'; battle(240); R.frame();
  assert.equal(Q().tiers, false, 'a 240 m battle (' + CinderSim.Simulation.prototype.constructor.name + ') draws every square in full');
});

console.log(n + ' passed');
