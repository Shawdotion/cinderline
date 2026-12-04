/* The race (7.152): the 172 against the battle's own aeroplanes round gates over the field's country. Shapes and
   directions: the course's gates stand on a ring across the way round, their pylons a gate's width apart, the line the
   pilots fly running straight through each; a path through a gate's middle inside its band counts, one outside its pylons
   or over its band is a miss; every racer starts in the air on its own engine and is flown by its own pilot with the same
   laws; a faster machine laps faster; the book gives every racer a place and closes when all are home.
   node tests/test-race-7152.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, AR = CinderAirRace, KT = 0.514444, f0 = (v, n) => Number(v).toFixed(n == null ? 0 : n);
S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.airRaceSettings({}));
const sim = new S(4), R = sim.airRace;

test('the course: gates on a ring across the way round, their pylons a gate apart, the line straight through each', () => {
  const G = R.course.gates, w = AR.model.width;
  say(G.length, 'gates on a ring of', f0(R.course.R), 'm;', R.course.path.length, 'points in the line;', 'pylons', f0(Math.hypot(G[0].A.x - G[0].B.x, G[0].A.y - G[0].B.y)), 'm apart');
  assert.equal(G.length, AR.model.gates);
  for (const g of G) {
    assert.ok(Math.abs(Math.hypot(g.A.x - g.B.x, g.A.y - g.B.y) - w) < 1e-6, 'its pylons a gate apart');
    assert.ok(Math.abs((g.B.x - g.A.x) * g.tx + (g.B.y - g.A.y) * g.ty) < 1e-6, 'across the way through it');
    assert.ok(g.x > 0 && g.x < sim.map.w && g.y > 0 && g.y < sim.map.h && g.zhi > g.zc && g.zc > g.zlo);
    /* (the line: a point before it and after it along its own way) */
    const k = R.course.path.findIndex((p) => p.x === g.x && p.y === g.y), a = R.course.path[k - 1], b = R.course.path[k + 1];
    assert.ok(Math.abs((g.x - a.x) * g.ty - (g.y - a.y) * g.tx) < 1e-6 && Math.abs((b.x - g.x) * g.ty - (b.y - g.y) * g.tx) < 1e-6, 'straight through it');
  }
});

test('a gate: through its middle inside its band counts; outside its pylons, or over its band, is a miss', () => {
  const g = R.course.gates[0], at = (s, z) => ({ x: g.A.x + (g.B.x - g.A.x) * s, y: g.A.y + (g.B.y - g.A.y) * s, z });
  const before = (p) => ({ x: p.x - g.tx * 20, y: p.y - g.ty * 20, z: p.z }), after = (p) => ({ x: p.x + g.tx * 20, y: p.y + g.ty * 20, z: p.z });
  const go = (s, z) => { const p = at(s, z); return AR.crossing(g, before(p), after(p)); };
  const inside = (c) => c && c.s >= 0 && c.s <= 1 && c.z >= g.zlo && c.z <= g.zhi;
  assert.ok(inside(go(0.5, g.zc)) && !inside(go(1.6, g.zc)) && !inside(go(0.5, g.zhi + 30)) && !inside(go(-0.3, g.zc)));
  assert.equal(AR.crossing(g, after(at(0.5, g.zc)), before(at(0.5, g.zc))), null, 'not flown the wrong way');
});

test('the racers: in the air on their own engines, each flown by its pilot; the faster machine laps faster; a place for each, the book closed when all are home', () => {
  const planes = sim.planes.map((r) => r.id + ' ' + r.mark + ' ' + f0(Math.hypot(r.b.vn, r.b.ve, r.b.vd) / KT) + ' kt' + (r.pilot ? ' (' + r.pilot.phase + ')' : ''));
  say(planes.join('; '));
  assert.ok(sim.planes.length >= 3 && sim.planes.every((r) => r.pilot && r.pilot.phase === 'race' && r.seats[0] != null && r.p.agl > 50));
  /* (a flying start's propeller settles with its engine's power on the shaft: firing, at the speed its governor holds,
     not windmilling, nor stopped dead by the engine's friction as the air happens to fall) */
  for (let i = 0; i < 30; i++) sim.step(1 / 30);
  say('after a second:', sim.planes.map((r) => r.id + ' ' + f0(r.p.rpm) + ' rpm' + (r.eng ? (r.eng.firing ? ' firing' : ' not firing') : '')).join('; '));
  assert.ok(sim.planes.filter((r) => r.mark === 'c172rg').every((r) => r.eng && r.eng.firing && r.p.rpm > 2400), 'the 172s\' engines running at the start');
  for (let i = 0; i < 420 * 30 && !R.over; i++) sim.step(1 / 30);
  for (const r of R.racers) say(r.place + '.', r.id, r.mark, 'laps', r.laps.map((t) => f0(t, 1)).join(' / '), 'missed', r.misses, r.finished != null ? 'finished ' + f0(r.finished, 1) + ' s' : r.out ? 'out: ' + r.out : 'still racing');
  const c = R.racers.find((r) => r.mark === 'c172rg'), sp = R.racers.find((r) => r.mark !== 'c172rg');
  assert.ok(c.laps.length >= 1 && sp.laps.length >= 1 && sp.laps[0] < 0.8 * c.laps[0], 'the Spitfire laps faster than the 172');
  assert.ok(R.racers.every((r) => r.place >= 1 && r.place <= R.racers.length) && new Set(R.racers.map((r) => r.place)).size === R.racers.length, 'a place each');
  assert.ok(R.over && R.racers.every((r) => r.finished != null || r.out), 'the book closed');
  assert.ok(R.racers.filter((r) => r.mark === 'c172rg').every((r) => r.misses <= 2), 'the 172s fly their gates');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;
