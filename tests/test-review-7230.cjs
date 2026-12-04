/* The review: the arena's record keeps what an after-action review draws, and the board draws it (arena.ts the review's
   samples, fire, hits and downs; arena-ui.ts THE REVIEW). Shape and direction: every man is sampled every half second with
   the enemy in his eyes, each burst he fires and each hit is kept from where to where, each down has its place, the
   battle's words for it and whose round or stroke it was; the record only reads (the same round with it on or off); the
   page draws from the record. About a minute.   node tests/test-review-7230.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const round = (spec, seed, on, tmax) => {
  S.arenaReviewModel.on = on;
  S.settings = Object.assign({}, S.arenaLaunch(spec), { aiProfile: 'tactical' });
  const s = new S(seed); s.setAutoplay(true);
  for (let i = 0; i < 30 * tmax && !s.result; i++) s.step(1 / 30);
  S.arenaReviewModel.on = true;
  return s;
};
const RIFLES = { floor: 'cell', problem: 'pillars', match: '4:4', tiers: ['regular', 'regular'], arms: 'rifles' };
const tests = []; const test = (n, f) => tests.push([n, f]);
let A = null;
test('Every man every half second, what he saw, fired and hit, and each down with its place, words and man', () => {
  A = round(RIFLES, 7, true, 120);
  const R = A.arena.rec, V = R.review, men = Object.keys(R.men).length;
  const n = Object.values(V.tracks).map(T => T.length / 6), want = Math.floor(A.time / .5);
  console.log('  ' + A.result + ' at ' + A.time.toFixed(1) + ' s: ' + men + ' men, ' + n.join('/') + ' samples, ' + V.sight.length + ' looks, ' + V.fire.length + ' bursts, ' + V.hits.length + ' hits');
  assert.equal(n.length, men, 'a man with no track');
  for (const k of n) assert(k >= want - 1 && k <= want + 2, 'a man sampled ' + k + ' times in ' + A.time.toFixed(1) + ' s');
  assert(V.sight.length > 0 && V.sight.every(e => e[2].length && e[2].every(id => R.men[id] && R.men[id].team !== R.men[e[1]].team)), 'a look at nobody, or at his own side');
  assert(V.fire.length > 0 && V.fire.every(f => isFinite(f[3]) && isFinite(f[4])), 'a burst with no place');
  assert(V.hits.length > 0 && V.hits.every(h => h[4] != null && h[6] != null), 'a hit with no line');
  const downs = R.log.filter(e => e.k === 'down');
  for (const d of downs) console.log('  ' + d.t.toFixed(1) + ' s  ' + R.men[d.id].name + ' down: ' + d.why + (d.by != null ? ', by ' + R.men[d.by].name : ''));
  assert(downs.length > 0 && downs.every(d => d.x != null && d.why && d.why.length > 3), 'a down with no place or no words');
});
test('A man a stroke put down is put down by the stroke\'s man', () => {
  const s = round({ floor: 'hall', problem: 'pillars', match: '4:4', tiers: ['regular', 'regular'], arms: 'plasma' }, 11, true, 45);
  const R = s.arena.rec, downs = R.log.filter(e => e.k === 'down');
  let n = 0;
  for (const d of downs) {
    const u = s.unitById(d.id), wound = (u.wounds || []).some(w => w.by != null && R.men[w.by] && !w.internal && !w.old);
    if (wound) continue;
    const last = R.review.strokes.filter(r => r[3] === d.id && r[0] <= d.t + 1e-6 && r[0] >= d.t - 5).pop();
    if (!last) continue;
    n++; console.log('  ' + d.t.toFixed(1) + ' s  ' + R.men[d.id].name + ': ' + d.why + ', by ' + R.men[d.by].name);
    assert.equal(d.by, last[1], 'a down by a stroke not credited to its man');
  }
  assert(n > 0, 'no down by a stroke in 45 s to read');
  assert(R.review.strokes.some(r => r[0] < s.time - 10), 'the review lost the bursts older than the battle keeps them');
});
test('The record only reads: the round is the same with it on or off, and the page draws from it', () => {
  const B = round(RIFLES, 7, false, 120);
  assert.equal(B.result, A.result); assert.equal(B.time, A.time, 'the round ended at another time with the review off');
  assert.equal(B.arena.rec.review, null, 'a review kept with it off');
  const ui = fs.readFileSync(path.join(TREE, 'arena-ui.js'), 'utf8');
  assert(/function reviewDraw\(/.test(ui) && /R\.review/.test(ui) && /V\.strokes/.test(ui) && /ar-rv-open/.test(ui), 'the page does not draw the review from the record');
});
let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
