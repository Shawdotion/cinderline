/* Lighter air 7.195: the air field under a hovering rotor's wash does the same work for less. Shape and direction:
   - each column's jet, tabled once a step against the distance from where it comes down, is the jet's own law
   - a tile's stirred air is worked out once a step for both grids (the smoke and the dust share one air)
   - each tile takes the sweeps its own air needs: a cloud in a wash is carried the same way (the same total, the same
     middle, nothing below nothing) with fewer sweeps than when every tile took as many as the fastest
   - a square of ground gives its dust evenly over its own cells, and nowhere else
   node tests/test-lighter-7195.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const D = CinderDownwash, Field = CinderSmokeField;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* an H-60's wash, low over flat ground: 8.2 m rotor, 8 m up (as test-downwash-7110's cloud) */
const WASH = { id: 1, x: 100, y: 100, R: 8.18, H: 8, c: 400, dk: .09, vi: 12.8, fallV: 19, cap: 25.6, reach: 140, T: 84000, M: 84000, rho: 1.225, share: 1 };
const geo = { groundAt: () => 0, roofedAt: () => false, solidsIn: () => [], solidity: () => 1 };
const airWith = (list) => { const air = { wx: 0, wy: 0, z0: .1, night: false }; D.airFlows({ rotorWash: { list } }, air); return air; };

test('each column\'s jet, tabled against the distance, is the jet\'s own law', () => {
  const air = airWith([WASH]), o = [0, 0], J = [0, 0];
  const LO = [0, .8, 2.2], HI = [.8, 2.2, 8];
  let worst = 0;
  for (const r of [3, 8.18, 12, 20, 33.3, 61, 120]) for (let L = 0; L < 3; L++) {
    air.flow(WASH.x + r, WASH.y, L, o);
    D.jetAt(WASH, r, J);
    const de = J[1], want = J[0] * (D.below(HI[L] / de) - D.below(LO[L] / de)) * de / (HI[L] - LO[L]);
    worst = Math.max(worst, Math.abs(o[0] - want) / Math.max(.05, Math.abs(want)));
    assert(Math.abs(o[1]) < 1e-9, 'straight out along the jet');
  }
  console.log('  the table against the law, 3 to 120 m, every layer: within ' + (worst * 100).toFixed(2) + ' % (the most at the tip of the rotor, where the jet turns)');
  assert(worst < .01, 'within a per cent');
  /* the tile form gives the same air as the point form, cell by cell */
  const a = new Float32Array(3 * 512), most = air.flowTile(96, 112, 16, a);
  let gap = 0, m = 0;
  for (let L = 0; L < 3; L++) for (let c = 0; c < 256; c++) {
    const i = c % 16, j = (c - i) / 16;
    air.flow(96 + i + .5, 112 + j + .5, L, o);
    gap = Math.max(gap, Math.abs(a[L * 512 + c * 2] - o[0]), Math.abs(a[L * 512 + c * 2 + 1] - o[1]));
    m = Math.max(m, Math.abs(o[0]) + Math.abs(o[1]));
  }
  assert(gap < 1e-4 && Math.abs(most - m) < 1e-4, 'the tile form is the point form: ' + gap);
});

/* near: smoke 9 m from the rotor, low (L0), and dust beside it at head height (L1), in the same tiles; far: the smoke
   near the rotor and more smoke 60 m out at head height, where the outwash is slow, in the same grid */
function cloud(levels, steps, far) {
  const was = Field.MODEL.levels; Field.MODEL.levels = levels;
  try {
    const F = Field.create(220, 220, geo), air = airWith([WASH]);
    for (let k = 0; k < 9; k++) {
      Field.inject(F, 108 + (k % 3), 98 + Math.floor(k / 3), 0, 40);
      if (far) Field.inject(F, 40 - (k % 3), 102 + Math.floor(k / 3), 1, 30);
      else Field.inject(F, 108 + (k % 3), 102 + Math.floor(k / 3), 1, 30, true);
    }
    const put = Field.total(F), sw0 = Field.STATS.tileSweeps, ft0 = Field.STATS.flowTiles;
    let firstFlows = 0;
    for (let i = 0; i < steps; i++) { Field.step(F, .1, air); if (i === 0) firstFlows = Field.STATS.flowTiles - ft0; }
    let m = 0, mx = 0, low = 0;
    Field.eachBlock(F, 1, (x, y, L, sm, du) => { m += sm + du; mx += (sm + du) * x; });
    for (const g of [F.smoke, F.dust]) for (let s = 0; s < g.count; s++) if (g.tileOf[s] >= 0) for (let k = 0; k < 768; k++) low = Math.min(low, g.cur[s * 768 + k]);
    const smokeBusy = [F.smoke, F.dust].map(g => { let n = 0; for (let s = 0; s < g.count; s++) if (g.tileOf[s] >= 0) n++; return n; });
    return { put, total: Field.total(F), mid: mx / m, sweeps: Field.STATS.tileSweeps - sw0, low, firstFlows, kept: smokeBusy };
  } finally { Field.MODEL.levels = was; }
}

test('a tile\'s stirred air is worked out once a step for both grids', () => {
  const c = cloud(true, 1, false);
  console.log('  first step: ' + c.firstFlows + ' tiles\' air worked out for ' + c.kept[0] + ' smoke tiles and ' + c.kept[1] + ' dust tiles kept');
  assert(c.firstFlows > 0, 'the wash reaches the cloud');
  assert(c.firstFlows < c.kept[0] + c.kept[1], 'not once for each grid');
});

test('each tile its own sweeps: the cloud goes the same way, with fewer sweeps, nothing below nothing', () => {
  const all = cloud(false, 20, true), own = cloud(true, 20, true);
  console.log('  after 2 s: every tile as the fastest ' + all.sweeps + ' tile-sweeps, its middle ' + (all.mid - 100).toFixed(2) + ' m out, ' + all.total.toFixed(1) + ' of ' + all.put.toFixed(1) + ' m2 left; ' +
    'each its own ' + own.sweeps + ', ' + (own.mid - 100).toFixed(2) + ' m, ' + own.total.toFixed(1) + ' m2');
  assert(own.sweeps < all.sweeps * .8, 'fewer sweeps');
  assert(Math.abs(own.total - all.total) / all.total < .01, 'the same smoke and dust left (nothing made or lost by the sweeps)');
  assert(Math.abs(own.mid - all.mid) < .5, 'carried the same way');
  assert(own.low >= 0 && all.low >= 0, 'no cell holds less than nothing: ' + own.low);
});

test('a square of ground gives its dust evenly over its own cells, and nowhere else', () => {
  const F = Field.create(64, 64, geo);
  Field.injectSquare(F, 20, 24, 4, 0, 32, true);
  let inside = 0, outside = 0, lo = Infinity, hi = 0;
  for (let y = 18.5; y < 31; y++) for (let x = 14.5; x < 27; x++) {
    const v = Field.sigmaAt(F, x, y, 0);
    if (x > 20 && x < 24 && y > 24 && y < 28) { inside++; lo = Math.min(lo, v); hi = Math.max(hi, v); } else if (v > 0) outside++;
  }
  console.log('  16 cells at ' + lo.toFixed(3) + ' to ' + hi.toFixed(3) + ' /m each, ' + outside + ' cells outside; total ' + Field.total(F).toFixed(2) + ' m2 of 32');
  assert.equal(inside, 16);
  assert(hi - lo < 1e-6 && lo > 0, 'evenly');
  assert.equal(outside, 0, 'nowhere else');
  assert(Math.abs(Field.total(F) - 32) < 1e-3, 'all of it');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
