/* The paint (7.172): the field's markings, drawn at last. Shapes and directions: every marking the field lays is the
   field's (the runway's numbers' strokes too), so the page lays each on the ground's decal pass; cut into pieces of no
   more than 2 m (and 2 cm over each join) that cover each marking end to end; and each piece lies on the field's own ground: every corner within
   3 cm of the ground under its middle, so a flat piece never sinks into the runway's fall or its crown, but where a
   link's formation reaches over the runway's edge and dips it (the junction's own ground, found here).
   node tests/test-paint-7172.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, AS = S.airstrip;
S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}));
const sim = new S(4), F = sim.airstrip;

test('every marking the field lays is the field\'s, the numbers\' strokes too', () => {
  const all = sim.dressing.filter((d) => d.k === 'marking'), mine = all.filter((d) => d.field);
  /* (the numbers: 04's and 22's strokes, from their figures' foot to beyond the threshold's bars) */
  const near = (d, E) => { const m = { x: (d.x + d.x2) / 2 - F.cx, y: (d.y + d.y2) / 2 - F.cy }, s = m.x * F.u.x + m.y * F.u.y; return Math.abs(s - (E.thr - E.end * (6 + 45.7 + 12 + 9))) < 14; };
  const figs = F.ends.map((E) => mine.filter((d) => near(d, E) && Math.abs(d.wd - 1.0) < 1e-6).length);
  say(all.length, 'markings,', mine.length, 'of them the field\'s; the numbers\' strokes', figs.join(' and '));
  assert.equal(mine.length, all.length);
  assert.ok(figs.every((n) => n >= 7), 'each end\'s number drawn');
});

test("cut into pieces of at most 2 m covering each marking end to end, each lying on the field's own ground", () => {
  const P = AS.paintPieces(sim.dressing, 2), recs = sim.dressing.filter((d) => d.field && d.k === 'marking');
  const total = recs.reduce((t, r) => t + Math.hypot(r.x2 - r.x, r.y2 - r.y), 0), covered = P.reduce((t, q) => t + 2 * q.su, 0);
  /* (a link's junction with the runway: within its formation's reach, taxiW / 2 + 4 m, of the link's line) */
  const atLink = (q) => { const m = { x: q.x - F.cx, y: q.y - F.cy }, s = m.x * F.u.x + m.y * F.u.y, o = Math.abs(m.x * F.n.x + m.y * F.n.y); return F.links.some((l) => Math.abs(s - l) < 10.7 / 2 + 4 + 1) && o > 2 && o < F.w / 2 + 2; };
  let worst = 0, worstLink = 0, longest = 0, off = 0;
  for (const q of P) {
    longest = Math.max(longest, 2 * q.su);
    const g = sim.heightAt(q.x, q.y), c = Math.cos(q.a), s = Math.sin(q.a);
    let w = 0;
    for (const [u, v] of [[q.su, q.sv], [-q.su, q.sv], [q.su, -q.sv], [-q.su, -q.sv]]) w = Math.max(w, Math.abs(sim.heightAt(q.x + c * u - s * v, q.y + s * u + c * v) - g));
    if (atLink(q)) worstLink = Math.max(worstLink, w); else { worst = Math.max(worst, w); if (w > 0.03) off++; }
  }
  say(P.length, 'pieces, the longest', longest.toFixed(2), 'm; covering', covered.toFixed(1), 'of', total.toFixed(1), 'm; a corner off the ground under its middle at most', (worst * 100).toFixed(1), 'cm, and', (worstLink * 100).toFixed(1), "cm at the links' junctions with the runway");
  assert.ok(longest <= 2.04 + 1e-9 && covered >= total - 1e-6 && covered - total < 0.04 * P.length + 1e-6 && worst <= 0.03 && off === 0);
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('  ok   ' + n); } catch (e) { fails++; console.log('  FAIL ' + n + '\n       ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' pass');
process.exitCode = fails ? 1 : 0;
