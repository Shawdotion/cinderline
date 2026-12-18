/* In step, the core (IN-STEP.md 2): the search in Rust (rust/moves), its twin (moves-core.js) and the binding
   (moves.js). Shape and direction.
   - the core is its twin: random states, every phase on the Rust and on the JavaScript, the stores compared byte for
     byte, no NaN; and a twin whose bound leaves out one feature is caught (the check checked)
   - the search is exact: over a recording-like db of 20,000 rows (features that walk smoothly through takes of 100 to
     400 rows, a tenth of the rows not to be jumped to), 2,000 queries, half near a row and half anywhere, the row
     playing now at random: the row and the cost are the plain loop's to the bit, through the core and through the
     twin, and the two agree on every count; where rows cost the same (a still stretch, the query on it), the first is
     taken, and the row playing now is kept against a row that only equals it; the pose sampled between two rows is
     the plain sum's
   - what it costs, said and not held to a number: rows costed, boxes passed over, microseconds a search for the core,
     the twin and the plain loop; and the playback's own case, the query made at the row playing now
   The rows are made here: the recording made ready (moves-db.js) is another piece's, and this test needs none of it.
   node tests/test-instep-core.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
delete process.env.CINDERLINE_CORES;   /* the test sets the hybrid's switch itself */
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
let noDb = false;
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  if (f === 'moves-db.js' && !fs.existsSync(path.join(TREE, f))) { noDb = true; continue; }
  require(path.join(TREE, f));
}
/* a tree whose page does not load them */
for (const [g, f] of [['CinderMovesSchema', 'moves-schema.js'], ['CinderMovesCore', 'moves-core.js'], ['CinderMoves', 'moves.js']]) if (!globalThis[g]) require(path.join(TREE, f));
const S = CinderSim.Simulation, Z = CinderMovesSchema, M = CinderMoves, NF = Z.NF, NP = Z.NP;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('   ', ...a);
if (noDb) say('moves-db.js is not in this tree yet: not loaded');

test('the core is its twin: random states byte for byte, and a changed twin is caught', () => {
  const r = S.cores.fuzz('moves', { states: 120, steps: 3, nan: true });
  assert.ok(r.ok, 'the fuzz: ' + r.why);
  assert.equal(S.cores.get('moves', { caps: { db: 64, bx: 4, bb: 1 } }).kind, 'wasm', 'the core runs in Node');
  /* a box of 16's bound with the first feature of the order left out (still a bound, so the row found is the same: only
     the counts of what was passed over differ), against the same compiled core */
  const was = 'const x=QO[k],a=bl[ob+2*k]-x,e=x-bl[ob+2*k+1];';
  const src = fs.readFileSync(path.join(TREE, 'moves-core.js'), 'utf8').replace(was, 'if(k===0)continue;' + was).replace(/root\.CinderMovesCore=api;[\s\S]*$/, 'return api;})(globalThis);');
  assert.ok(src.includes('if(k===0)continue;' + was), 'the twin was changed');
  const doctored = eval(src);
  S.cores.register('moves-doctored', Object.assign({}, doctored.spec, { file: 'moves' }));
  const d = S.cores.fuzz('moves-doctored', { states: 40, steps: 1 });
  assert.equal(d.ok, false, 'a twin that differs is caught');
  say('fuzz: 120 states the same to the byte in ' + r.ms + ' ms; the changed twin caught at ' + (d.first ? d.first.column + '[' + d.first.index + '] (twin ' + d.first.twin + ', core ' + d.first.core + ')' : d.why) + ', state ' + d.states);
});

/* A recording-like db: takes of 100 to 400 rows whose 31 features walk smoothly (a speed that drifts and is damped),
   so that neighbouring rows are near and a box is tight, as a recording's are; in some takes a still stretch, the
   same features 10 to 30 frames running (a man standing), where many rows cost the same; a pose that walks the same
   way; a tenth of the rows not to be jumped to; each take's rows chained by nx, -1 at its end. */
function makeDb(N, seed) {
  let s = seed >>> 0;
  const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const ft = new Float32Array(N * NF), ok = new Uint8Array(N), nx = new Int32Array(N), pose = new Float32Array(N * NP);
  const x = new Float64Array(NF), vel = new Float64Array(NF), p = new Float64Array(NP), still = [];
  let r = 0, takes = 0;
  while (r < N) {
    const len = Math.min(N - r, 100 + Math.floor(rnd() * 301)); takes++;
    for (let d = 0; d < NF; d++) { x[d] = (rnd() - .5) * 3; vel[d] = 0; }
    for (let k = 0; k < NP; k++) p[k] = (rnd() - .5) * 2;
    const at = rnd() < .3 ? Math.floor(rnd() * (len - 30)) : -1, hold = 10 + Math.floor(rnd() * 21);
    for (let i = 0; i < len; i++, r++) {
      const held = at >= 0 && i > at && i <= at + hold;
      if (held) still.push(r);
      for (let d = 0; d < NF; d++) { if (!held) { vel[d] = vel[d] * .9 + (rnd() - .5) * .03; x[d] += vel[d]; } ft[r * NF + d] = x[d]; }
      for (let k = 0; k < NP; k++) { p[k] += (rnd() - .5) * .02; pose[r * NP + k] = p[k]; }
      ok[r] = rnd() < .9 ? 1 : 0;
      nx[r] = i + 1 < len ? r + 1 : -1;
    }
  }
  const box = (per) => {
    const n = Math.ceil(N / per), lo = new Float32Array(n * NF), hi = new Float32Array(n * NF);
    for (let b = 0; b < n; b++) for (let d = 0; d < NF; d++) {
      let a = Infinity, c = -Infinity;
      for (let q = b * per; q < Math.min(N, b * per + per); q++) { const f = ft[q * NF + d]; if (f < a) a = f; if (f > c) c = f; }
      lo[b * NF + d] = a; hi[b * NF + d] = c;
    }
    return [lo, hi];
  };
  const [blo, bhi] = box(16), [slo, shi] = box(64);
  return { rows: N, ft, ok, nx, pose, blo, bhi, slo, shi, takes, still };
}
const N = 20000, db = makeDb(N, 20261215);
const NB = Math.ceil(N / 16), NS = Math.ceil(N / 64);
let okRows = 0; for (let r = 0; r < N; r++) okRows += db.ok[r];
/* the queries: half near a row (its features, a little off), half anywhere in the features' own range; and besides,
   200 on a still row exactly, where every row of the stretch costs nought (ties), the row playing now that row
   itself, none, or any */
const queries = [], ties = [];
{
  let s = 99; const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const lo = new Float64Array(NF).fill(Infinity), hi = new Float64Array(NF).fill(-Infinity);
  for (let r = 0; r < N; r++) for (let d = 0; d < NF; d++) { const f = db.ft[r * NF + d]; if (f < lo[d]) lo[d] = f; if (f > hi[d]) hi[d] = f; }
  for (let k = 0; k < 2000; k++) {
    const q = new Float64Array(NF), near = k % 2 === 0, r0 = Math.floor(rnd() * N);
    for (let d = 0; d < NF; d++) q[d] = near ? db.ft[r0 * NF + d] + (rnd() - .5) * .1 : lo[d] + rnd() * (hi[d] - lo[d]);
    queries.push({ q, near, r0, cur: rnd() < .1 ? -1 : Math.floor(rnd() * N) });
  }
  for (let k = 0; k < 200; k++) {
    const r0 = db.still[Math.floor(rnd() * db.still.length)], q = Float64Array.from(db.ft.subarray(r0 * NF, r0 * NF + NF));
    ties.push({ q, r0, cur: k % 3 === 0 ? r0 : k % 3 === 1 ? -1 : Math.floor(rnd() * N) });
  }
}
const seen = {};
/* the binding on the core or on its twin, by the hybrid's own switch, with the db put afresh */
function use(kind) {
  if (kind === 'js') S.cores.setting.moves = 'js'; else delete S.cores.setting.moves;
  M.reset();
  assert.ok(M.put(db), 'the db is put');
  assert.equal(M.kind, kind, 'the engine is the ' + kind);
}
const answers = () => queries.map((x) => { const r = M.search(x.q, x.cur); return { best: r.best, cost: r.cost, curCost: r.curCost, costed: r.costed, skip16: r.skip16, skip64: r.skip64 }; });
/* microseconds a query, over one pass (each timed pass follows a pass that warmed it) */
function perQuery(f, n) { const t0 = process.hrtime.bigint(); f(); return Number(process.hrtime.bigint() - t0) / n / 1000; }

test('the search is exact: the plain loop\'s row and cost to the bit, on the core and on the twin', () => {
  use('wasm');
  const got = { wasm: answers() };
  seen.usWasm = perQuery(() => { for (const x of queries) M.search(x.q, x.cur); }, queries.length);
  let want = null;
  seen.usAll = perQuery(() => { want = queries.map((x) => M.searchAll(x.q, x.cur)); }, queries.length);
  use('js');
  got.js = answers();
  seen.usJs = perQuery(() => { for (const x of queries) M.search(x.q, x.cur); }, queries.length);
  let found = 0, kept = 0;
  for (const kind of ['wasm', 'js']) queries.forEach((x, k) => {
    const a = got[kind][k], b = want[k];
    assert.equal(a.best, b.best, kind + ' query ' + k + ': row ' + a.best + ', the plain loop\'s ' + b.best);
    assert.ok(Object.is(a.cost, b.cost) && Object.is(a.curCost, b.curCost), kind + ' query ' + k + ': cost ' + a.cost + ' and ' + a.curCost + ', the plain loop\'s ' + b.cost + ' and ' + b.curCost);
    if (kind === 'wasm') { if (a.best >= 0) found++; else kept++; }
  });
  queries.forEach((x, k) => { for (const f of ['costed', 'skip16', 'skip64']) assert.equal(got.wasm[k][f], got.js[k][f], 'query ' + k + ': the core and the twin count ' + f + ' alike'); });
  const mean = (f, pick) => { const g = got.wasm.filter((_, k) => !pick || pick(queries[k])); return g.reduce((s, a) => s + a[f], 0) / g.length; };
  seen.costed = mean('costed'); seen.skip64 = mean('skip64'); seen.skip16 = mean('skip16');
  seen.near = mean('costed', (x) => x.near); seen.far = mean('costed', (x) => !x.near);
  say(N + ' rows (' + db.takes + ' takes, ' + okRows + ' ok), 2,000 queries: ' + found + ' found a row that beats the continuation, ' + kept + ' kept it; the core and the twin each the plain loop\'s row and cost to the bit');
  say('rows costed: ' + seen.costed.toFixed(0) + ' a search of the ' + okRows + ' ok (' + (100 * seen.costed / okRows).toFixed(1) + ' %; near a row ' + seen.near.toFixed(0) + ', anywhere ' + seen.far.toFixed(0) + '); boxes passed over: ' +
    seen.skip64.toFixed(0) + ' of ' + NS + ' of 64 (' + (100 * seen.skip64 / NS).toFixed(1) + ' %) and ' + seen.skip16.toFixed(0) + ' of ' + NB + ' of 16 besides (' + (100 * seen.skip16 / NB).toFixed(1) + ' %)');
  say('a search: the core ' + seen.usWasm.toFixed(1) + ' us, the twin ' + seen.usJs.toFixed(1) + ' us, the plain loop ' + seen.usAll.toFixed(1) + ' us (' + (seen.usAll / seen.usWasm).toFixed(0) + ' times the core)');
});

test('the playback\'s case: the query made at the row playing now', () => {
  /* the query a little off the row playing now (the man where the recording has him, the way ahead a little other),
     so the continuation is a low bar from the first box */
  const own = queries.filter((x) => x.near).map((x) => ({ q: x.q, cur: x.r0 }));
  const out = {};
  for (const kind of ['wasm', 'js']) {
    use(kind);
    let costed = 0, skip64 = 0, jumped = 0;
    for (const x of own) {
      const a = M.search(x.q, x.cur), b = M.searchAll(x.q, x.cur);
      assert.ok(a.best === b.best && Object.is(a.cost, b.cost) && Object.is(a.curCost, b.curCost), kind + ': the plain loop\'s row and cost');
      costed += a.costed; skip64 += a.skip64; if (a.best >= 0) jumped++;
    }
    out[kind] = { costed: costed / own.length, skip64: skip64 / own.length, jumped, us: perQuery(() => { for (const x of own) M.search(x.q, x.cur); }, own.length) };
  }
  seen.own = out;
  say(own.length + ' queries at the row playing now: ' + out.wasm.jumped + ' jump; rows costed ' + out.wasm.costed.toFixed(0) + ' a search (' + (100 * out.wasm.costed / okRows).toFixed(1) + ' %), boxes of 64 passed over ' +
    (100 * out.wasm.skip64 / NS).toFixed(1) + ' %; the core ' + out.wasm.us.toFixed(1) + ' us, the twin ' + out.js.us.toFixed(1) + ' us');
});

test('ties go to the first, and the row playing now keeps its place against a row that only equals it', () => {
  /* every ok row's cost the plain way, to find the rows that cost the same as the answer */
  const costOf = (q, r) => { let s = 0; for (let d = 0; d < NF; d++) { const e = q[d] - db.ft[r * NF + d]; s = s + e * e; } return s; };
  let first = 0, kept = 0;
  for (const kind of ['wasm', 'js']) {
    use(kind);
    for (const x of ties) {
      const a = M.search(x.q, x.cur), b = M.searchAll(x.q, x.cur);
      assert.ok(a.best === b.best && Object.is(a.cost, b.cost) && Object.is(a.curCost, b.curCost), kind + ' on row ' + x.r0 + ': row ' + a.best + ' cost ' + a.cost + ', the plain loop\'s ' + b.best + ' ' + b.cost);
      if (kind !== 'wasm') continue;
      const c = a.best >= 0 ? a.cost : a.curCost;
      let same = 0, at = -1;
      for (let r = 0; r < N; r++) if (db.ok[r] && costOf(x.q, r) === c) { same++; if (at < 0) at = r; }
      if (a.best >= 0 && same > 1) { first++; assert.equal(a.best, at, 'of ' + same + ' rows that cost ' + c + ', the first'); }
      if (a.best < 0 && x.cur >= 0 && db.ok[x.cur] && same > 1) kept++;
    }
  }
  assert.ok(first > 30 && kept > 30, 'ties met: ' + first + ' answers shared with other rows, ' + kept + ' continuations kept against equals');
  say(db.still.length + ' still rows; 200 queries on them: ' + first + ' times several rows cost the least and the first was taken, ' + kept +
    ' times the row playing now was kept against rows that only equal it; the core and the twin the plain loop\'s each time');
});

test('the pose between two rows is the plain sum\'s', () => {
  let s = 5; const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const ts = []; for (let k = 0; k < 300; k++) ts.push(k < 3 ? [0, N - 1, N - 1.5][k] : rnd() * (N - 1));
  const out = new Float64Array(NP);
  for (const kind of ['wasm', 'js']) {
    use(kind);
    for (const t of ts) {
      M.sample(t, out);
      const i = Math.floor(t), a = t - i, j = db.nx[i] >= 0 ? db.nx[i] : i;
      for (let k = 0; k < NP; k++) {
        const p = db.pose[i * NP + k], want = p + (db.pose[j * NP + k] - p) * a;
        assert.ok(Object.is(out[k], want), kind + ' t ' + t + ' number ' + k + ': ' + out[k] + ', the plain sum ' + want);
      }
    }
  }
  say('300 places between rows, 45 numbers each, the plain sum\'s to the bit on the core and on the twin');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
