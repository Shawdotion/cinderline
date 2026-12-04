/* Marks on the suit: where an arc's root met a man, its mark kept with him (gore-fx.ts suitMark, gl-world.ts suitMarks;
   drawing only). Shape: the page keeps the mark a root leaves on anything (arc spots in the Lab's suit, the burn and its
   figure on cloth) and lays it each frame with the same decals on his body as it is drawn (standing, lying, a body), and
   the battle's records carry what it needs (the struck man, the part, the channel's start).
   About twenty seconds. node tests/test-suitmarks-7226.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
test('The page keeps the marks and draws them on a man standing, lying, or a body', () => {
  const g = fs.readFileSync(path.join(TREE, 'gore-fx.js'), 'utf8'), w = fs.readFileSync(path.join(TREE, 'gl-world.js'), 'utf8');
  assert(/function suitMark\(/.test(g) && /suitMarksOf\(/.test(g), 'gore-fx keeps no marks on a man');
  assert(/function suitMarks\(/.test(w) && (w.match(/suitMarks\(u/g) || []).length >= 4, 'the page does not draw them on every kind of man it draws');
  const fn = w.slice(w.indexOf('function suitMarks('), w.indexOf('function glLiving('));
  assert(/kind:spots\?7:8/.test(g), 'the marks are not the ones a root leaves on anything else');
  /* (the review) laid on him, not a flat square on a curve: each pit and branch put on the outermost round part drawn there */
  assert(/V\.parts/.test(fn) && /disc\(/.test(fn) && /seg\(/.test(fn) && !/faceDecal\(/.test(fn), 'the marks are not laid on his drawn surface');
});
test('The records carry the struck man, the part and the channel\'s start', () => {
  S.settings = Object.assign({}, S.arenaLaunch({ floor: 'hall', problem: 'pillars', match: '4:4', tiers: ['regular', 'regular'], arms: 'plasma' }), { aiProfile: 'tactical' });
  const s = new S(7); s.setAutoplay(true);
  for (let i = 0; i < 30 * 60 && !(s.strokes || []).some(r => r.kind === 'man' && r.u != null); i++) s.step(1 / 30);
  const r = (s.strokes || []).find(r => r.kind === 'man' && r.u != null);
  console.log('  ' + (r ? 'a stroke into man ' + r.u + ', his ' + r.region + ', from (' + r.ax.toFixed(1) + ', ' + r.ay.toFixed(1) + ')' : 'no stroke into a man'));
  assert(r && r.region && r.ax != null && r.ay != null, 'a stroke into a man without what its mark needs');
});
let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
