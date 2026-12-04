/* The lines 7.26: a battalion lives at the base. Shape and direction, quick:
   - the ground is laid by its rules: a cot for every man, the ammunition point at its inhabited building distance from
     every room men sleep in (22.2 x Q^(1/3) m), the range's danger area clear of every building
   - the battalion is the battle's own men, one to a cot, and at 03:00 nearly all of them are asleep
   - the armoury's book is the racks: every weapon in, none out, at the start of the day
   The day, the range day and the groups by training were measured at length (UPDATE-LINES-726.md); this is the shape.
   node tests/test-lines-726.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const base = GAME + '/';
const html = require('node:fs').readFileSync(base + 'index.html', 'utf8');
for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, C = globalThis.CinderCampaign;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
function place(hour) { const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour }); const s = new S(4949); s.setAutoplay(true); return s; }
const run = (s, secs) => { for (let i = 0; i < secs * 30; i++) s.step(1 / 30); };
const tests = [];
const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const night = place(3); run(night, 5);
const L = night.place.lines, ST = night.place.stations;

test('the ground: a cot for every man, the ammunition point at its distance, the range\'s danger area clear', () => {
  assert.ok(L && L.version >= 2, 'the base has its lines');
  const cots = Object.values(L.rooms).flatMap((r) => r.cots || []);
  assert.equal(new Set(cots).size, cots.length, 'no cot laid twice');
  assert.ok(cots.length >= L.strength.all, cots.length + ' cots for ' + L.strength.all + ' men');
  const M = L.ammo, mx = (M.store.x0 + M.store.x1) / 2, my = (M.store.y0 + M.store.y1) / 2;
  assert.ok(Math.abs(M.ibd - 22.2 * Math.cbrt(M.Q)) < .01, 'the distance is the rule\'s for its net explosive');
  let near = Infinity;
  for (const r of Object.values(L.rooms)) {
    const dx = Math.max(r.x0 - M.store.x1, M.store.x0 - r.x1, 0), dy = Math.max(r.y0 - M.store.y1, M.store.y0 - r.y1, 0);
    near = Math.min(near, Math.hypot(dx, dy));
  }
  assert.ok(near >= M.ibd, 'nearest room men sleep in ' + near.toFixed(0) + ' m from the store, the rule ' + M.ibd.toFixed(0) + ' m');
  const D = L.range.danger, inside = (x, y) => { let k = false; for (let i = 0, j = D.length - 1; i < D.length; j = i++) { const [xi, yi] = D[i], [xj, yj] = D[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) k = !k; } return k; };
  const inFan = night.objects.filter((o) => o.building != null && o.hp > 0 && inside(o.x, o.y));
  assert.equal(inFan.length, 0, 'no building in the danger area');
  say(cots.length, 'cots;', 'Q', M.Q, 'kg, rule', M.ibd.toFixed(0), 'm, nearest room', near.toFixed(0), 'm; danger area clear (mx ' + mx.toFixed(0) + ', my ' + my.toFixed(0) + ')');
});

test('the battalion: the battle\'s own men, one to a cot, asleep at 03:00', () => {
  const R = night.battalionReport(), B = night.battalion;
  assert.equal(R.strength, 368);
  const pids = Object.keys(B.people), rows = night.place.people.filter((p) => p.bn);
  assert.equal(rows.length, pids.length, 'a row for every man on the roll');
  const cot = rows.map((p) => p.bn.cot), units = rows.map((p) => p.unit);
  assert.equal(new Set(cot).size, cot.length, 'no two men share a cot');
  assert.equal(new Set(units).size, units.length, 'no man doubled');
  /* (a sleeper is parked off the field, alive false with asleepInCot; he is still the battle's unit, in his squad) */
  for (const u of units) { const x = night.unitById(u); assert.ok(x && !x.dead && (x.alive || x.asleepInCot), 'each man a unit of the battle, up or asleep in his cot'); }
  assert.ok(R.asleep > .8 * R.strength, R.asleep + ' of ' + R.strength + ' asleep at 03:00');
  say(R.strength, 'on the roll,', R.asleep, 'asleep,', R.up, 'up at', R.clock);
});

test('the armoury: the book is the racks, every weapon in at the start of the day', () => {
  const A = night.armouryReport();
  assert.ok(A.lines > 0 && A.in === A.lines && A.out === 0, 'in ' + A.in + ', out ' + A.out + ', lines ' + A.lines);
  assert.equal(L.armoury.racks.length > 0 && L.armoury.racks.reduce((n, r) => n + (r.holds || 0), 0) >= A.lines, true, 'the racks hold the book');
  say('in', A.in, 'out', A.out, 'of', A.lines, 'in', L.armoury.racks.length, 'racks');
});

let ok = 0; const t0 = Date.now();
for (const [n, f] of tests) { try { f(); ok++; console.log('ok  ', n); } catch (e) { console.log('FAIL', n, '\n     ', e.message); } }
console.log(ok + ' of ' + tests.length + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
process.exitCode = ok === tests.length ? 0 : 1;
