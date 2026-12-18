/* Laid as read 7.389: the In step search's store kept in the order the search reads it. moves.js put lays what the
   search reads by slot (a box's rows side by side), each row's features and each box's least and most in the order
   the features are added; moves-core.js and rust/moves read it so. The same sums in the same order. Shape and
   direction.
   - laid as read: each slot holds its row's features in the order they are added and its row's ok, each row knows its
     slot, and each box holds its least and most of each feature side by side, in that order
   - the same answers and the same work: 300 queries on the real recording give the plain loop's row and cost to the
     bit, through the core and the twin, with the same rows costed and boxes passed over on both
   - a box's rows side by side: each box of 16's features lie on one or two pages of 4 KB of the store, where kept by
     row they lay on many
   node tests/test-laidasread-7389.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
delete process.env.CINDERLINE_CORES;   /* the test sets the hybrid's switch itself */
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const S = CinderSim.Simulation, M = CinderMoves, MD = CinderMovesDb, NF = 31, B16 = 16;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
const say = (...a) => console.log('   ', ...a);

const db = MD.readFile(path.join(TREE, 'assets', 'moves', 'walk.bin')), N = db.rows;
const nb = Math.ceil(N / B16), ns = Math.ceil(N / 64);
const on = (eng) => { if (eng === 'js') S.cores.setting.moves = 'js'; else delete S.cores.setting.moves; M.reset(); assert.ok(M.put(db), 'the db is put'); assert.equal(M.kind, eng, 'the engine'); };

check('laid as read: by slot, each row\'s features and each box\'s least and most in the order they are added', () => {
  on('wasm');
  const v = M.views, fo = Int32Array.from(db.fo), ord = db.ord;
  for (let k = 0; k < NF; k++) assert.equal(v.fo[k], fo[k], 'the order is the db\'s');
  for (let s = 0; s < N; s++) {
    const r = ord[s];
    if (v.so[r] !== s) assert.fail('row ' + r + ' says slot ' + v.so[r] + ', it is in ' + s);
    if (v.os[s] !== db.ok[r]) assert.fail('slot ' + s + ' ok ' + v.os[s] + ', its row\'s ' + db.ok[r]);
    for (let k = 0; k < NF; k++) if (!Object.is(v.fs[s * NF + k], db.ft[r * NF + fo[k]])) assert.fail('slot ' + s + ' number ' + k);
  }
  const box = (L, lo, hi, count) => {
    for (let b = 0; b < count; b++) for (let k = 0; k < NF; k++)
      if (!Object.is(L[b * NF * 2 + 2 * k], lo[b * NF + fo[k]]) || !Object.is(L[b * NF * 2 + 2 * k + 1], hi[b * NF + fo[k]])) assert.fail('box ' + b + ' number ' + k);
  };
  box(v.bl, db.blo, db.bhi, nb); box(v.sl, db.slo, db.shi, ns);
  say(N, 'slots and', nb + ns, 'boxes laid as read');
});

let rnd = (() => { let s = 7389; return () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296; })();
const Q = [];
for (let i = 0; i < 300; i++) {
  const kind = i % 3, r = Math.floor(rnd() * N), r2 = Math.floor(rnd() * N), q = new Float64Array(NF);
  for (let d = 0; d < NF; d++) { const a = db.ft[r * NF + d]; q[d] = kind === 0 ? a + (rnd() - 0.5) * 0.1 : kind === 1 ? (a + db.ft[r2 * NF + d]) / 2 : a + (rnd() - 0.5) * 2; }
  const ck = Math.floor(rnd() * 3), cur = ck === 0 ? r : ck === 1 ? -1 : Math.floor(rnd() * N);
  Q.push({ q, cur, mask: [0, 1, 2, 3, 255][Math.floor(rnd() * 5)] });
}
check('the same answers and the same work: the plain loop\'s row and cost to the bit, core and twin, the same rows costed', () => {
  const got = {};
  for (const eng of ['wasm', 'js']) {
    on(eng);
    got[eng] = Q.map((x, i) => {
      const a = Object.assign({}, M.search(x.q, x.cur, x.mask)), b = M.searchAll(x.q, x.cur, x.mask);
      assert.ok(a.best === b.best && Object.is(a.cost, b.cost) && Object.is(a.curCost, b.curCost), eng + ' query ' + i + ': row ' + a.best + ' cost ' + a.cost + ', the plain loop\'s ' + b.best + ' ' + b.cost);
      return a;
    });
  }
  let costed = 0;
  for (let i = 0; i < Q.length; i++) {
    const a = got.wasm[i], b = got.js[i];
    assert.ok(a.costed === b.costed && a.skip16 === b.skip16 && a.skip64 === b.skip64, 'query ' + i + ': core and twin did different work');
    costed += a.costed;
  }
  say(Q.length, 'queries, the plain loop\'s answers on both engines;', (costed / Q.length).toFixed(0), 'rows costed a search');
});

check('a box\'s rows side by side: each box of 16 lies on one or two pages of 4 KB, where kept by row it lay on many', () => {
  const pages = (bytes) => { const p = new Set(); for (const [a, n] of bytes) for (let x = Math.floor(a / 4096); x <= Math.floor((a + n - 1) / 4096); x++) p.add(x); return p.size; };
  let byRow = 0, asRead = 0, most = 0;
  for (let b = 0; b < nb; b++) {
    const i1 = Math.min(N, b * B16 + B16), rows = [], slots = [];
    for (let i = b * B16; i < i1; i++) { rows.push([db.ord[i] * NF * 4, NF * 4]); slots.push([i * NF * 4, NF * 4]); }
    byRow += pages(rows); const p = pages(slots); asRead += p; if (p > most) most = p;
  }
  say('pages of 4 KB a box of 16: kept by row', (byRow / nb).toFixed(1), ', laid as read', (asRead / nb).toFixed(2), '(at most', most + ')');
  assert.ok(most <= 2, 'a box laid as read lies on ' + most + ' pages');
  assert.ok(byRow / nb >= 8, 'kept by row, a box lay on only ' + (byRow / nb).toFixed(1) + ' pages');
});

delete S.cores.setting.moves;
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
