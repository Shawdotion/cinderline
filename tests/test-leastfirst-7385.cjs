/* Least first 7.385: the In step search, exact for less. moves-db.js lays the recording's rows into slots by where they
   lie, so a box holds near rows; moves-core.js and rust/moves open the boxes of 64 least bound first and add the
   features most telling first. Shape and direction.
   - the recording made ready: its slots are an order of its rows, its feature order is one, and the core takes it
     (put refuses boxes that do not hold their slots' rows)
   - exact on the real recording: 600 queries (near a row, between two rows, far from any; the row playing now, none,
     or any; every gait mask): the row and the cost are the plain loop's to the bit, through the core and the twin
   - for less: the same queries with the rows, the boxes and the features in their own order (the search's ground as
     it was laid out before) cost more rows, of each kind of query, and at least half as many again in all
   node tests/test-leastfirst-7385.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
delete process.env.CINDERLINE_CORES;   /* the test sets the hybrid's switch itself */
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const S = CinderSim.Simulation, M = CinderMoves, MD = CinderMovesDb, NF = 31;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
const say = (...a) => console.log('   ', ...a);

const db = MD.readFile(path.join(TREE, 'assets', 'moves', 'walk.bin')), N = db.rows;
/* the queries, from the recording's own rows, by a fixed die */
let seed = 7385;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const queries = [];
for (let k = 0; k < 600; k++) {
  const r = Math.floor(rnd() * N), r2 = Math.floor(rnd() * N), kind = k % 3, q = new Float64Array(NF);
  for (let d = 0; d < NF; d++) {
    const a = db.ft[r * NF + d];
    q[d] = kind === 0 ? a + (rnd() - 0.5) * 0.1 : kind === 1 ? (a + db.ft[r2 * NF + d]) / 2 : a + (rnd() - 0.5) * 2;
  }
  const c = Math.floor(rnd() * 3);
  queries.push({ q, cur: c === 0 ? r : c === 1 ? -1 : Math.floor(rnd() * N), mask: [0, 1, 2, 3, 255][Math.floor(rnd() * 5)] });
}
/* the binding on the core or on its twin, by the hybrid's own switch, with a db put afresh */
function use(kind, d) {
  if (kind === 'js') S.cores.setting.moves = 'js'; else delete S.cores.setting.moves;
  M.reset();
  assert.ok(M.put(d), 'the db is put');
  assert.equal(M.kind, kind, 'the engine is the ' + kind);
}

check('the recording made ready: its slots are an order of its rows, its feature order is one, and the core takes it', () => {
  assert.ok(db.ord instanceof Int32Array && db.ord.length === N, 'no slots');
  const seen = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const r = db.ord[i]; assert.ok(r >= 0 && r < N && !seen[r], 'slot ' + i + ' holds ' + r); seen[r] = 1; }
  assert.deepEqual(Array.from(db.fo).sort((a, b) => a - b), Array.from({ length: NF }, (_, i) => i), 'the feature order is not one');
  let moved = 0; for (let i = 0; i < N; i++) if (db.ord[i] !== i) moved++;
  say(N + ' rows in ' + Math.ceil(N / 64) + ' boxes of 64; ' + moved + ' rows not in their own slot; the order begins ' + Array.from(db.fo.subarray(0, 5)).join(' '));
  assert.ok(moved > N / 2, 'the rows are laid by where they lie');
  use('wasm', db);
});

const costs = {};
check('exact on the real recording: the plain loop\'s row and cost to the bit, through the core and the twin', () => {
  for (const kind of ['wasm', 'js']) {
    use(kind, db);
    let costed = 0, jumped = 0;
    const per = [0, 0, 0];
    queries.forEach((x, k) => {
      const a = M.search(x.q, x.cur, x.mask), b = M.searchAll(x.q, x.cur, x.mask);
      assert.ok(a.best === b.best && Object.is(a.cost, b.cost), kind + ': ' + a.best + ' ' + a.cost + ' against the plain loop ' + b.best + ' ' + b.cost);
      costed += a.costed; per[k % 3] += a.costed / (queries.length / 3); if (a.best >= 0) jumped++;
    });
    costs[kind] = costed / queries.length; costs[kind + 'Per'] = per;
    say(kind + ': ' + queries.length + ' queries, ' + jumped + ' found a row that beats the continuation; rows costed ' + costs[kind].toFixed(0) + ' a search');
  }
  assert.equal(costs.wasm, costs.js, 'the core and the twin cost the same rows');
});

check('for less: the rows, boxes and features in their own order cost more rows of every kind, half as many again in all', () => {
  const id = new Int32Array(N); for (let i = 0; i < N; i++) id[i] = i;
  const box = (size) => {
    const nb = Math.ceil(N / size), lo = new Float32Array(nb * NF).fill(Infinity), hi = new Float32Array(nb * NF).fill(-Infinity);
    for (let r = 0; r < N; r++) for (let d = 0; d < NF; d++) { const v = db.ft[r * NF + d], b = Math.floor(r / size) * NF + d; if (v < lo[b]) lo[b] = v; if (v > hi[b]) hi[b] = v; }
    return [lo, hi];
  };
  const [blo, bhi] = box(16), [slo, shi] = box(64);
  const inOrder = Object.assign({}, db, { ord: id, fo: Float64Array.from({ length: NF }, (_, i) => i), blo, bhi, slo, shi });
  use('wasm', inOrder);
  let costed = 0;
  const per = [0, 0, 0];
  queries.forEach((x, k) => {
    const a = M.search(x.q, x.cur, x.mask), b = M.searchAll(x.q, x.cur, x.mask);
    assert.ok(a.best === b.best && Object.is(a.cost, b.cost), 'in order, still exact');
    costed += a.costed; per[k % 3] += a.costed / (queries.length / 3);
  });
  const was = costed / queries.length, now = costs.wasmPer;
  say('rows costed a search: ' + was.toFixed(0) + ' in their own order, ' + costs.wasm.toFixed(0) + ' laid by place and least first (' + (was / costs.wasm).toFixed(1) + ' times fewer)');
  ['near a row', 'between two', 'far from any'].forEach((w, k) => say('  ' + w + ': ' + per[k].toFixed(0) + ' -> ' + now[k].toFixed(0)));
  for (let k = 0; k < 3; k++) assert.ok(now[k] < per[k], 'fewer rows of each kind');
  assert.ok(was >= 1.5 * costs.wasm, 'laid by place, fewer rows costed');
  use('wasm', db);
});

console.log(pass + ' passed, ' + fail + ' failed');
process.exitCode = fail ? 1 : 0;
