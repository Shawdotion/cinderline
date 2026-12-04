/* From every seat 7.118: the view from any seat of a helicopter with a cabin, in any battle. Shape and direction:
   - every seat in one order: the commander's, the pilot's, the crew chief's at his gun, the second gunner's at his (the
     H-60's), then each rider's by his seat; a type without a cabin has none
   - each seat's eye is in its own place: the two pilots side by side, the gunners at their own sides, every rider's eye
     inside the cabin over his own seat
   - the free camera's pick is the seat nearest the middle of its picture: looking at the right seat gives the pilot,
     looking at a rider gives him; an aircraft of the other side is not offered when it may not be looked through
   - two seats of one row see out of their own openings, not one shared
   node tests/test-seats-7118.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RT = CinderRotors.model, TYPES = CinderRotors.TYPES, CC = require(path.join(TREE, 'cabin.js'));
const tests = []; const test = (n, f) => tests.push([n, f]);

function aircraft(kind, n, team) {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const s = new S(3); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const at = s.rotorSpot({ x: 120, y: 120 }, TYPES[kind], 150);
  const h = s.rotorMake(kind, team || 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: .4, state: 'LANDED', callsign: 'SEAT 1' });
  for (const u of s.units.filter((u) => u.team === 0 && u.alive).slice(0, n)) s.rotorBoard(h, u);
  return { s, h };
}

test('every seat in one order: the crew\'s, then each rider\'s; a type without a cabin has none', () => {
  const { s, h } = aircraft('h60', 6), L = CC.seats(h, s);
  assert.deepEqual(L.slice(0, 4).map((q) => q.role), ['commander', 'pilot', 'engineer', 'gun2']);
  assert.equal(L.length, 4 + 6);
  assert.deepEqual(L.slice(4).map((q) => q.i), [0, 1, 2, 3, 4, 5]);
  const m = aircraft('mi8', 8), M = CC.seats(m.h, m.s);
  assert.deepEqual(M.slice(0, 3).map((q) => q.role), ['commander', 'pilot', 'engineer']); assert.equal(M.length, 3 + 8);
  const k = aircraft('ka52', 0);
  assert.equal(CC.seats(k.h, k.s).length, 0);
});

test('each seat\'s eye in its own place: pilots side by side, gunners at their own sides, riders over their seats', () => {
  const { s, h } = aircraft('h60', 11), L = CC.seats(h, s), C = RT.cabins.h60, by = (r) => L.find((q) => q.role === r).at;
  /* the pilot in command in the right seat, as the UH-60's manual has it (First seat 7.244) */
  assert.ok(by('commander')[1] > 0 && by('pilot')[1] < 0 && Math.abs(by('commander')[0] - by('pilot')[0]) < 1e-9, 'side by side, the commander on the right');
  assert.ok(by('engineer')[1] > 0 && by('gun2')[1] < 0, 'the crew chief to starboard, the gunner to port');
  const g2 = CC.crewEye(h, 'gun2');
  assert.ok(Math.abs(g2.az + Math.PI / 2) < .5, 'the gunner looks out of the port side');
  for (const q of L.filter((q) => q.u)) {
    const [x, y] = RT.seatAt(q.i, 'h60'), e = q.at;
    assert.ok(e[0] > C.aft && e[0] < C.fore && Math.abs(e[1]) < C.wall && e[2] > C.floor + 1 && e[2] < C.ceil, 'rider ' + q.i + '\'s eye in the cabin');
    assert.ok(Math.hypot(e[0] - x, e[1] - y) < .45, 'rider ' + q.i + '\'s eye over his own seat');
  }
});

test('the free camera\'s pick: the seat nearest the middle of its picture; the other side\'s aircraft only when it may be looked through', () => {
  const { s, h } = aircraft('h60', 6), P = CC.pose(h), L = CC.seats(h, s);
  const eye = { x: h.x - Math.sin(h.angle) * 8 + Math.cos(h.angle) * 2, y: h.y + Math.cos(h.angle) * 8 + Math.sin(h.angle) * 2, z: s.rotorBase(h) + 1.6 };
  const at = (q) => { const w = CC.toWorld(P, q.at), d = [w[0] - eye.x, w[1] - eye.y, w[2] - eye.z], l = Math.hypot(...d); return d.map((v) => v / l); };
  for (const q of [L.find((q) => q.role === 'pilot'), L.find((q) => q.u && q.i === 1)]) {
    const got = CC.seatNear(s, eye, at(q), .8);
    assert.ok(got && got.h === h && (q.u ? got.seat.u === q.u : got.seat.role === q.role), 'looking at ' + (q.role || 'rider ' + q.i));
  }
  const pilot = L.find((q) => q.role === 'pilot');
  assert.equal(CC.seatNear(s, eye, at(pilot), .8, (x) => x.team === 1), null, 'not offered when it may not be looked through');
});

test('two seats of one row see out of their own openings', () => {
  const C = RT.cabins.h60, h = { kind: 'h60', type: TYPES.h60 }, a = CC.seatOf(0, h), b = CC.seatOf(1, h);
  const oa = CC.opening(C, a, 1.75), ob = CC.opening(C, b, 1.75);
  assert.notEqual(oa, ob, 'each its own');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);
