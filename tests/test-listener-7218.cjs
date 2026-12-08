/* The listener: a man with an HF set and a loop takes bearings on the bursts (listener.ts). Shape and direction.
   - in a plasma round each side's radio man logs the other side's bursts with a bearing near the truth, and his section
     is given the place to look
   - steel near the loop bends the bearing: errors among the steel barriers are larger than among the pillars
   - two loops of one side on the same burst give a fix where their lines cross
   About two minutes. node tests/test-listener-7218.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const round = (problem, seed) => { S.settings = Object.assign({}, S.arenaLaunch({ floor: 'hall', problem, match: '4:4', tiers: ['regular', 'regular'], arms: 'plasma' }), { aiProfile: 'tactical' }); const s = new S(seed); s.setAutoplay(true); return s; };
const errs = (s) => s.listenLog().filter(e => e.as !== 'lightning' && e.team !== (s.unitById(e.owner) || {}).team).map(e => Math.abs(((e.bearing - e.trueBearing + 540) % 360) - 180));
const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const p90 = a => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length * .9)]; };

test('In a plasma round each side\'s radio man logs the other side\'s bursts near their bearing, and his section is told', () => {
  const s = round('pillars', 7); let told = 0;
  for (let i = 0; i < 30 * 90 && !s.result; i++) { s.step(1 / 30); told = Math.max(told, s.units.filter(u => u.memory && u.memory.source === 'radio').length); }
  const L = s.units.filter(u => u.listener && !u.listener.auto), E = errs(s);
  console.log('  listeners ' + L.length + '; bursts logged ' + E.length + ', median error ' + med(E) + ' deg; men told by radio at once, at most ' + told);
  assert.equal(L.length, 2, 'not one radio man a side');
  assert(E.length > 0 && med(E) < 8, 'the bursts were not logged near their bearings');
  assert(told > 0, 'nobody was told where to look');
});

test('Steel near the loop bends the bearing: its worst errors among the steel barriers are larger than among the pillars', () => {
  const a = [], b = [];
  /* over eight rounds of each, not two. The steel's own pull where the radio man takes his bearings is a degree or two
     (listener.ts measured(): seven or eight pieces within 25 m), less than his ear's own error (2 degrees and more), and he
     logs whole degrees, so two rounds' 25 or so bursts each did not settle the worst tenth: on either seed alone the steel's
     was no worse than the pillars', and on 8 Dec 2026 a change to the men's hearts (which plasma strokes test) moved the
     pair from 4 against 3 to 3 against 3. Over eight rounds it was 6 against 4 before that change and 5 against 3 after. */
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 11]) { const p = round('pillars', seed), q = round('steel', seed); for (let i = 0; i < 30 * 80; i++) { if (!p.result) p.step(1 / 30); if (!q.result) q.step(1 / 30); } a.push(...errs(p)); b.push(...errs(q)); }
  console.log('  error, median and worst tenth: pillars ' + med(a) + ' / ' + p90(a) + ' deg over ' + a.length + ' bursts, steel ' + med(b) + ' / ' + p90(b) + ' deg over ' + b.length);
  assert(a.length && b.length, 'no bursts logged');
  assert(p90(b) > p90(a), 'the steel did not bend the bearings');
});

test('Two loops of one side on the same burst give a fix where their lines cross', () => {
  const s = round('pillars', 7);
  const side = s.units.filter(u => u.team === 0 && !u.civilian && u.alive && !u.listener).slice(0, 1);
  side.forEach(u => { u.listener = { at: null, set: 'g90', loop: true }; });
  let fixes = 0, err = null;
  for (let i = 0; i < 30 * 90 && !s.result && !fixes; i++) { s.step(1 / 30); const f = s.listenLog().filter(e => e.fix); fixes = f.length; if (f.length) { const e = f[0], o = s.strokes && s.strokes.find(r => r.owner === e.owner && Math.abs(r.burst - e.start) < .2); err = o ? Math.hypot(e.ex - (o.ax + o.bx) / 2, e.ey - (o.ay + o.by) / 2) : null; } }
  console.log('  fixes ' + fixes + (err != null ? ', the first ' + err.toFixed(1) + ' m from the channel\'s middle' : ''));
  assert(fixes > 0, 'two loops on one side never made a fix');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
