/* Checklists and loading (7.173): the handbook's checklists ticked from the aeroplane, and its loading the handbook's way.
   Shapes and directions: flown from cold and dark by its instructor, the list follows what the aeroplane does (starting,
   before take-off, take-off, the climb, before landing on the downwind); the start and the run-up tick from what it showed
   (the oil pressure in time, each magneto's drop within 5 rpm of the pilot's own book, the propeller cycled, the carb
   heat), and a check never done is never ticked (he does not move the controls stop to stop); a lesson begun at the hold
   opens on before take-off. Loaded, its people are the battle's own men, each his own weight; the load sheet by the
   handbook's arms sits within half an inch of the body's own centre of gravity; and four aboard with bags and fuel is
   over the gross weight and aft of the limit, alone within it. node tests/test-checklists-7173.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, CK = CinderPlaneChecklist, AS = S.airstrip;
const make = (c172) => { S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings(c172)); return new S(4); };
const done = (r, id, k) => CK.view(r, id).items.find((it) => it.key === id + '.' + k);

test('flown from cold: the list follows the aeroplane, and each check ticks from what it showed, none given away', () => {
  const sim = make({ start: 'cold' }), r = sim.planes[0], seen = [];
  for (let k = 0; k < 270 * 60; k++) { sim.step(1 / 60); const id = r.check && r.check.list; if (id && seen[seen.length - 1] !== id) seen.push(id); }
  const book = r.book.find((b) => b.what === 'runup'), mags = done(r, 'beforeTakeoff', 'mags'), oil = done(r, 'start', 'oil');
  say('lists:', seen.join(' > '));
  say('oil', oil.note, '; magnetos', mags.note, '(his book: R -' + book.drops.magR + ', L -' + book.drops.magL + '); propeller', done(r, 'beforeTakeoff', 'cyc').note, '; carb heat', done(r, 'beforeTakeoff', 'carbck').note, '; flight controls', done(r, 'beforeTakeoff', 'ctl').done ? 'ticked' : 'not ticked');
  assert.deepEqual(seen.slice(0, 4), ['start', 'beforeTakeoff', 'takeoff', 'climb']);
  assert.ok(seen.includes('beforeLanding') && seen.indexOf('beforeLanding') > seen.indexOf('climb'));
  const nums = (mags.note.match(/-?\d+/g) || []).map(Number);
  assert.ok(oil.done && mags.done && Math.abs(-nums[0] - book.drops.magR) <= 5 && Math.abs(-nums[1] - book.drops.magL) <= 5, 'the drops as his own book has them, within 5 rpm');
  assert.ok(done(r, 'beforeTakeoff', 'cyc').done && done(r, 'beforeTakeoff', 'carbck').done && !done(r, 'beforeTakeoff', 'ctl').done);
  const h = make({ start: 'hold' }); for (let k = 0; k < 60; k++) h.step(1 / 60);
  say('a lesson at the hold opens on', h.planes[0].check.list);
  assert.equal(h.planes[0].check.list, 'beforeTakeoff');
});

test('loading: the battle\'s own men at their own weights; the handbook\'s sheet beside the body; over and aft flagged', () => {
  const full = make({ start: 'hold', gal: 62, load: { right: true, rear: 2, bagA: 120, bagB: 40 } }), alone = make({ start: 'hold', gal: 40 });
  const F = AS.sheetOf(full, full.planes[0]), A = AS.sheetOf(alone, alone.planes[0]);
  const men = F.rows.filter((q) => /Pilot|seat/.test(q.what)).map((q) => Math.round(q.lb)), seated = full.planes[0].seats.map((id) => id != null && full.unitById(id).planeSeated === full.planes[0].id);
  say('four aboard:', men.join(', '), 'lb; the sheet', Math.round(F.lb), 'lb at', F.cg.toFixed(2), 'in, the body', F.body.toFixed(2), 'in; within', F.within, '| alone:', Math.round(A.lb), 'lb at', A.cg.toFixed(2), 'in (body', A.body.toFixed(2) + '); within', A.within);
  assert.ok(seated.every(Boolean) && new Set(men).size > 1, 'each man his own weight, all seated');
  assert.ok(Math.abs(F.cg - F.body) < 0.5 && Math.abs(A.cg - A.body) < 0.5);
  assert.ok(!F.within && F.lb > F.mtow && F.cg > F.aft && A.within);
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('  ok   ' + n); } catch (e) { fails++; console.log('  FAIL ' + n + '\n       ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' pass');
process.exitCode = fails ? 1 : 0;
