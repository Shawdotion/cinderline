/* Breaking point 7.198: an aeroplane's structures carry what their parts make of the air, what is pressed on them and
   their own mass's share of its acceleration, against the strength the design rules give them. Shape and direction:
   - the strength comes from the rules through the type itself: the 172's n1 is 3.8 (CS-23.337), its wing built for the
     pull its own panels make at V_A, stronger at the root than at the tip; its tailplane halves and fin for full control
     at V_A; in level flight its wing carries about 1/n1 of its limit at the greatest weight
   - flying hands off through the codes' design gust, nothing bends
   - 2 kN pressed on the left half of its tailplane bends nothing; 6 kN breaks that half off: its lift and its mass leave
     the aeroplane, its centre of gravity moves, and it departs from the flight the 2 kN push left it in
   - a part broken off leaves the rest moving as it was: the new centre moves as that point of the old body moved
   node tests/test-breaking-7198.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, W = CinderWings, ST = CinderStrength, IN = CinderPlaneInstructor, DEG = 180 / Math.PI;
const tests = []; const test = (n, f) => tests.push([n, f]);

function downwind() {
  S.settings = S.c172Settings({ gal: 40, start: 'circuit' }); S.settings.weather = 'CLEAR';
  const s = new S(5); s.setAutoplay(true);
  const rec = s.planes[0];
  for (let i = 0; i < 30; i++) s.step(1 / 30);
  rec.player = true;
  const p = rec.p, sp = Math.hypot(p.vx, p.vy);
  return { s, rec, tx: p.vx / sp, ty: p.vy / sp };
}
function fly(F, secs) {
  const most = {}, att = [];
  for (let i = 0; i < Math.round(secs * 30); i++) {
    F.s.step(1 / 30);
    const R = F.rec.strength; if (R) for (const q of R.structs) most[q.name] = Math.max(most[q.name] || 0, q.ratio);
    const E = W.eulerOf(F.rec.b); att.push({ th: E.theta * DEG, ph: E.phi * DEG });
  }
  return { most, att, book: F.rec.book.filter((e) => e.what === 'bent' || e.what === 'broke') };
}

test('the strength comes from the rules through the type itself', () => {
  const F = downwind(), plan = ST.planOf(F.rec.mark, F.rec.b.af);
  const wing = plan.structs.find((s) => s.name === 'left wing'), tail = plan.structs.find((s) => s.name === 'left tailplane'), fin = plan.structs.find((s) => s.name === 'fin');
  console.log('  n1 ' + plan.n1.toFixed(2) + '; the wing\'s limit from root to tip ' + wing.stations.map((st) => (st.limUp / 1000).toFixed(1)).join(', ') + ' kN m up, ' + (wing.stations[0].limDown / 1000).toFixed(1) + ' down at the root; a tailplane half ' + (tail.stations[0].limUp / 1000).toFixed(2) + ', the fin ' + (fin.stations[0].limUp / 1000).toFixed(2));
  assert.equal(plan.n1, 3.8, 'CS-23.337 normal category at 2,650 lb');
  assert(wing.stations.every((st, k) => k === 0 || st.limUp < wing.stations[k - 1].limUp), 'stronger at the root than further out');
  assert(Math.abs(wing.stations[0].limDown / wing.stations[0].limUp - 0.4) < 0.1, 'downward about 0.4 of upward');
  const r = fly(F, 3);
  const expect = (F.rec.b.m / plan.mtow) / plan.n1;
  console.log('  in level flight at ' + F.rec.b.m.toFixed(0) + ' kg its wing carries ' + (r.most['left wing'] * 100).toFixed(0) + ' % of its limit (1/n1 of it at ' + plan.mtow.toFixed(0) + ' kg would be ' + (expect * 100).toFixed(0) + ' %)');
  assert(Math.abs(r.most['left wing'] / expect - 1) < 0.35, 'about its share of the limit');
  assert(!r.book.length, 'nothing bent');
});

test('flying hands off through the codes\' design gust, nothing bends', () => {
  const F = downwind(), p = F.rec.p;
  F.s.airGust({ kind: 'front', x: p.x + F.tx * 80, y: p.y + F.ty * 80, z: p.z, way: [F.tx, F.ty, 0], dir: [0, 0, 1], U: 15.24, H: 18.6 });
  const r = fly(F, 6);
  console.log('  the most of its limit: ' + Object.entries(r.most).map(([k, v]) => k + ' ' + (v * 100).toFixed(0) + ' %').join(', '));
  assert(!r.book.length, 'nothing bent: ' + r.book.map((e) => e.part).join(', '));
  assert(r.most['left wing'] > 0.5, 'but it took a good share of it');
});

test('2 kN on the left of its tailplane bends nothing; 6 kN breaks that half off, and it departs', () => {
  const a = downwind(), at = IN.partAt(a.rec, 'left tailplane');
  W.load(a.rec.b, at, [0, 0, -2000], a.s.time + .5, .5, true);
  const ra = fly(a, 4);
  assert(!ra.book.length, '2 kN bends nothing: ' + ra.book.map((e) => e.part).join(', '));
  const F = downwind(), b = F.rec.b, ti = b.af.parts.findIndex((P) => P.id === 'tailL'), m0 = b.m, cg0 = [b.cgx, b.cgy];
  W.load(b, at, [0, 0, -6000], F.s.time + .5, .5, true);
  const r = fly(F, 4);
  const broke = r.book.find((e) => e.what === 'broke' && e.part === 'left tailplane');
  assert(broke, 'the left tailplane broke off: ' + r.book.map((e) => e.what + ' ' + e.part).join(', '));
  assert(b.gone && b.gone[ti] === 1 && Math.abs(b.pf[3 * ti + 2]) < 1e-9, 'it makes no lift any more');
  assert(m0 - b.m > 8, 'its mass left: ' + (m0 - b.m).toFixed(1) + ' kg');
  assert(b.cgx > cg0[0] && b.cgy > cg0[1], 'the centre of gravity moved forward and to the right');
  assert(W.isGone(b, 'tailL') && !W.isGone(b, 'tailR'), 'the drawing hears which half went');
  const dev = Math.max(...r.att.map((q, i) => Math.hypot(q.th - ra.att[i].th, q.ph - ra.att[i].ph)));
  console.log('  6 kN: broke at ' + broke.t.toFixed(1) + ' s at ' + (broke.limit !== 0 ? (broke.M / broke.limit * 100).toFixed(0) : '?') + ' % of its limit; ' + (m0 - b.m).toFixed(1) + ' kg gone; ' + dev.toFixed(0) + ' deg from the 2 kN flight within 4 s');
  assert(dev > 10, 'it departs from the flight the 2 kN push left it in');
});

test('a part broken off leaves the rest moving as it was', () => {
  const F = downwind(), b = F.rec.b, C = new Float64Array(9);
  b.p = 0.3; b.q = -0.2; b.r = 0.1;
  const i = b.af.parts.findIndex((P) => P.id === 'wingL5'), P = b.af.parts[i];
  /* the point of the old body where the new centre will be, and its velocity there */
  const m = b.m, mp = P.mass, nx = (m * b.cgx - mp * P.at[0]) / (m - mp), ny = (m * b.cgy - mp * P.at[1]) / (m - mp), nz = (m * b.cgz - mp * P.at[2]) / (m - mp);
  const d = [nx - b.cgx, ny - b.cgy, nz - b.cgz]; W.dcm(b, C);
  const w = [b.q * d[2] - b.r * d[1], b.r * d[0] - b.p * d[2], b.p * d[1] - b.q * d[0]];
  const want = [b.n + C[0] * d[0] + C[1] * d[1] + C[2] * d[2], b.vn + C[0] * w[0] + C[1] * w[1] + C[2] * w[2]];
  W.breakOff(b, [i]);
  assert(Math.abs(b.n - want[0]) < 1e-9 && Math.abs(b.vn - want[1]) < 1e-9, 'the new centre where that point was, moving as it moved');
  assert(Math.abs(b.cgy - ny) < 1e-12, 'and in the airframe where the rest\'s middle is');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
