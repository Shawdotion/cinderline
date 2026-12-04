/* In and out 7.119: the H-60's men go out by both its doors as the Mi-8's go out by its door. Shape and direction:
   - each door's next man out is the one aboard nearest it, and the order the drawing reads ahead is the battle's: every
     let-off at the door and the step the plan read
   - every able man of either door is walked to his sill and goes out from it (the door line), none cut
   - a port-door man's sill is on the port side, a starboard man's on the starboard
   node tests/test-inout-7119.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
globalThis.CinderTween = require(path.join(TREE, 'draw-tween.js'));
const S = CinderSim.Simulation, RT = CinderRotors.model, TYPES = CinderRotors.TYPES, CC = require(path.join(TREE, 'cabin.js')), TW = CinderTween;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* an H-60 with eleven aboard flown in from 300 m to land and put them out on open ground */
function insert() {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const s = new S(3); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const lz = s.rotorSpot({ x: 120, y: 120 }, TYPES.h60, 150);
  const h = s.rotorMake('h60', 0, { x: lz.x - 300, y: lz.y, h: 30, speed: 25, angle: 0, state: 'ENROUTE', callsign: 'DOOR 1' });
  for (const u of s.units.filter((u) => u.team === 0 && u.alive).slice(0, 11)) s.rotorBoard(h, u);
  s.rotorFly(h, [{ x: lz.x - 60, y: lz.y }], 'land', { lz, task: 'insert', unload: true });
  return { s, h };
}
let RUN = null;
function run() {
  if (RUN) return RUN;
  const { s, h } = insert(), dt = s.stepSeconds || 1 / 60, st0 = { ...CC.stats };
  CC.focus(h);
  const seatOf = new Map(h.seats.map((id, i) => [id, i]).filter(([id]) => id != null));
  let men = h.men.slice(), plan = null; const lets = [], sills = new Map();
  for (let i = 0; s.time < 120 && !(h.state === 'LANDED' && !h.men.length && lets.length); i++) {
    TW.before(s); s.step(dt); TW.after(s); CC.sample(s);
    const R = CC.record(h);
    if (R && R.plan && R.plan.exact && !plan) plan = R.plan.men.map((m) => ({ ...m }));
    if (R) for (const [id, M] of R.men) if (M.walk && !sills.has(id)) sills.set(id, M.walk.path.pts[M.walk.path.pts.length - 1]);
    for (const id of men) if (!h.men.includes(id)) {
      const u = s.unitById(id), outs = h.type.doors.map((D) => s.rotorToWorld(h, [D.out[0], D.out[1], 0]));
      const door = Math.hypot(u.x - outs[0].x, u.y - outs[0].y) <= Math.hypot(u.x - outs[1].x, u.y - outs[1].y) ? 0 : 1;
      lets.push({ id, t: s.time, door });
    }
    men = h.men.slice();
  }
  return RUN = { s, h, plan, lets, sills, seatOf, line: CC.stats.doorLine - st0.doorLine, cut: CC.stats.cuts - st0.cuts };
}

test('each door\'s next man the nearest aboard it, and the order read ahead is the battle\'s, to the step and the door', () => {
  const { plan, lets, h, seatOf } = run(), dt = 1 / 60;
  assert.equal(lets.length, 11, 'all eleven out');
  assert.ok(plan && plan.length === 11, 'the order out read ahead');
  for (const l of lets) { const m = plan.find((q) => q.id === l.id); assert.ok(m && Math.abs(m.t - l.t) < dt * .01 && m.door === l.door, 'man ' + l.id + ' let off as read'); }
  for (const d of [0, 1]) {
    const D = h.type.doors[d], first = lets.find((l) => l.door === d), rest = lets.filter((l) => l.door === d);
    const dist = (id) => { const p = RT.seatAt(seatOf.get(id), 'h60'); return Math.hypot(p[0] - D.at[0], p[1] - D.at[1]); };
    assert.ok(rest.every((l) => dist(first.id) <= dist(l.id) + 1e-9), 'door ' + D.key + ': the nearest went first');
  }
  assert.ok(lets.some((l) => l.door === 0) && lets.some((l) => l.door === 1), 'both doors used');
});

test('every able man walked to his sill and out from it, each on his own door\'s side', () => {
  const { lets, sills, line, cut } = run();
  assert.equal(line, 11, 'the door line: eleven out from their places at the sill');
  assert.equal(cut, 0, 'none cut');
  for (const l of lets) { const sl = sills.get(l.id); assert.ok(sl && Math.sign(sl[1]) === (l.door === 0 ? 1 : -1), 'man ' + l.id + '\'s sill on his door\'s side'); }
});

test('a man climbs in at the door itself and takes the free seat nearest it', () => {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const s = new S(3); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const lz = s.rotorSpot({ x: 120, y: 120 }, TYPES.h60, 150);
  const h = s.rotorMake('h60', 0, { x: lz.x, y: lz.y, h: 0, speed: 0, angle: .3, state: 'LANDED', callsign: 'DOOR 2' });
  const men = s.units.filter((u) => u.team === 0 && u.alive).slice(0, 4), dt = s.stepSeconds || 1 / 60;
  /* walked by hand, as a mission walks the men it puts aboard (the battle's own orders for them otherwise) */
  men.forEach((u, k) => { const w = s.rotorToWorld(h, [1 - k * .6, (k % 2 ? -1 : 1) * 14, 0]); u.x = w.x; u.y = w.y; u.manual = true; });
  const far = new Map(), firstSeat = new Map();
  for (let i = 0; s.time < 40 && men.some((u) => u.aboardHost !== h); i++) {
    for (const u of men) {
      const r = s.rotorBoardAtDoor(h, u);
      if (r === 'climbing') {
        const D = h.type.doors.find((q) => q.key === u.doorIn.key), c = RT.climbOf(h, D), p = s.rotorToWorld(h, [c[0], c[1], 0]);
        far.set(u.id, Math.max(far.get(u.id) || 0, Math.hypot(u.x - p.x, u.y - p.y)));
        if (!firstSeat.has(u.id)) firstSeat.set(u.id, RT.seatFor(h, D.key));
      }
    }
    s.step(dt);
  }
  assert.ok(men.every((u) => u.aboardHost === h), 'all four aboard');
  for (const u of men) {
    const D = h.type.doors.find((q) => q.key === u.doorIn.key), skin = s.rotorToWorld(h, [D.at[0], D.at[1], 0]), c = RT.climbOf(h, D), p = s.rotorToWorld(h, [c[0], c[1], 0]);
    assert.ok(Math.hypot(p.x - skin.x, p.y - skin.y) < .4, 'his place to climb in against the skin');
    assert.ok(far.has(u.id) && far.get(u.id) < .35, 'there while he climbs, within his own width (' + (far.get(u.id) || 0).toFixed(3) + ' m)');
    assert.ok(u.doorIn.at != null && u.doorIn.at >= u.doorIn.from, 'his times kept');
  }
  /* the first man in by each door took the seat nearest it */
  for (const key of ['door', 'port']) {
    const u = men.filter((m) => m.doorIn.key === key).sort((a, b) => a.doorIn.from - b.doorIn.from)[0];
    if (!u) continue;
    const D = h.type.doors.find((q) => q.key === key), i = h.seats.indexOf(u.id);
    const best = RT.cabins.h60.rows.map((r, j) => [j, Math.hypot(r.x - D.at[0], r.y - D.at[1])]).sort((a, b) => a[1] - b[1] || a[0] - b[0])[0][0];
    assert.ok(i === best || i === firstSeat.get(u.id), key + ': the first in took the nearest seat (' + i + ', nearest ' + best + ')');
  }
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);
