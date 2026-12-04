/* Seen aboard 7.117: the men in a helicopter are seen from outside, sat where the battle sits them. Shape and direction:
   - the H-60 has a cabin of its own: its eleven seats in rows across it, each the battle's seat (the Mi-8's benches as they
     were)
   - a round through a seated man meets him where he is drawn sitting: a line down through each H-60 seat meets that seat's
     man and no other (his body by his row and his cabin's own floor), and the Mi-8's as before
   - the two pilots sit where their cabin has them (their eyes the cabin's), a type without a cabin of its own as before
   - near the eye a type with a cabin of its own is drawn with its hull cut at its doors, its gunners' windows and its
     glazing, its cabin's after end closed; far off whole, its open doors dark, its glazing painted (no lining inside it);
     a type without a cabin, one hull
   - the H-60's second gun is laid from its own pivot, out of the port window
   node tests/test-seen-7117.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RT = CinderRotors.model, TYPES = CinderRotors.TYPES;
const tests = []; const test = (n, f) => tests.push([n, f]);

function aircraft(kind, n) {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const s = new S(3); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const at = s.rotorSpot({ x: 120, y: 120 }, TYPES[kind], 150);
  const h = s.rotorMake(kind, 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: .4, state: 'LANDED', callsign: 'SEEN 1' });
  for (const u of s.units.filter((u) => u.team === 0 && u.alive).slice(0, n)) s.rotorBoard(h, u);
  return { s, h };
}

test('the H-60 has a cabin of its own: eleven seats in rows, each the battle\'s seat; the Mi-8\'s benches as they were', () => {
  const C = RT.cabins.h60;
  assert.ok(C && C.rows && C.rows.length === TYPES.h60.seats, 'a row seat for each of the H-60\'s seats');
  assert.equal(RT.cabins.dap, C); assert.equal(RT.cabins.hh60, C);
  C.rows.forEach((r, i) => assert.deepEqual(RT.seatAt(i, 'h60'), [r.x, r.y]));
  assert.ok(C.rows.some((r) => r.fx < 0) && C.rows.some((r) => r.fx > 0), 'rows face each other, knees to knees');
  /* (The remodel 7.237) the Mi-8's benches still benches down its walls, moved with its cabin: the first row 2.03 m ahead
     of the mast, 0.48 m apart (they were 3.08 and 0.58) */
  assert.deepEqual(RT.seatAt(0, 'mi8'), [2.03, -.82]); assert.deepEqual(RT.seatAt(5, 'mi8'), [2.03 - 2 * .48, .82]);
  for (const r of C.rows) assert.ok(r.x > C.aft && r.x < C.fore && Math.abs(r.y) < C.wall, 'each seat inside the cabin');
});

test('a line down through a seat meets that seat\'s man and no other (H-60 rows, Mi-8 benches)', () => {
  for (const [kind, n] of [['h60', 11], ['mi8', 12]]) {
    const { s, h } = aircraft(kind, n), C = RT.cabins[kind];
    let met = 0;
    for (let i = 0; i < h.seats.length; i++) {
      if (h.seats[i] == null) continue;
      const [x, y] = RT.seatAt(i, kind), top = s.rotorToWorld(h, [x, y, C.ceil - .05]), low = s.rotorToWorld(h, [x, y, C.floor + .05]);
      const seats = RT.strikes(s, h, top, low).filter((q) => q.part === 'seat').map((q) => q.seat);
      assert.deepEqual(seats, [i], kind + ' seat ' + i + ' met by its own man only');
      met++;
    }
    assert.ok(met >= Math.min(n, h.seats.length) - 1, kind + ': men aboard to meet');
  }
});

test('the two pilots sit where their cabin has them; a type without a cabin where its cockpit has them', () => {
  for (const kind of ['mi8', 'h60']) {
    const { h } = aircraft(kind, 0), E = RT.cabins[kind].crewEye;
    assert.deepEqual(h.crew[0].seat, E.commander, kind + ' commander'); assert.deepEqual(h.crew[1].seat, E.pilot, kind + ' pilot');
  }
  const { h } = aircraft('ka52', 0);
  /* (First seat 7.244) the Ka-52's pilots' eyes where its cockpit is drawn (rotors.ts COCKPIT_EYE), the pilot on the left.
     (The Ka-52, rebuilt 7.257) read from its cockpit's record, where its hull now has them; the test had them written as
     4.75 m ahead of the mast and 2.25 up */
  const K = RT.cockpits.ka52.crewEye;
  assert.deepEqual(h.crew[0].seat, K.commander); assert.deepEqual(h.crew[1].seat, K.pilot); assert.ok(K.commander[1] < 0, 'the pilot on the left');
});

/* the drawing's hull, in node: river-fx.js's meshOf with a colour of its own */
function meshes() {
  /* river-fx.js draws only in a page: a page's two names it waits for, standing in */
  globalThis.window = globalThis;
  if (typeof globalThis.document === 'undefined') globalThis.document = { addEventListener() {}, getElementById() { return null; }, createElement() { return { getContext() { return null; }, style: {} }; } };
  if (typeof globalThis.rebuildDistrict !== 'function') globalThis.rebuildDistrict = function () {};
  if (!globalThis.CinderRiverFX) require(path.join(TREE, 'river-fx.js'));
  const A = { col: (s) => s };
  return (kind, open) => globalThis.CinderRiverFX.meshOf(kind, A, open);
}
test('near the eye the hull is cut at the doors, the gunners\' windows and the glazing, its after end closed; far off whole', () => {
  const M = meshes(), mid = (T) => [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3, (T[0][2] + T[1][2] + T[2][2]) / 3];
  /* a face whose middle is well inside one of the type's own doors (a tenth of a metre in from its edges, at the hull's side:
     not the DAP's pod under its wing) */
  const inDoor = (C, what = 'skin') => (T) => { const [x, y, z] = mid(T); return T[5] === what && C.holes.some((H) => H.kind === 'door' && x > H.x[0] + .1 && x < H.x[1] - .1 && z > H.z[0] + .1 && z < H.z[1] - .1 && Math.sign(y) === (H.wall === 'stbd' ? 1 : -1) && Math.abs(y) < 1.3); };
  for (const kind of ['h60', 'dap', 'mi8']) {
    const far = M(kind, false), near = M(kind, true), door = inDoor(RT.cabins[kind]), dark = inDoor(RT.cabins[kind], 'part');
    assert.ok(far.filter(dark).length > 0 && near.filter(dark).length === 0, kind + ': far off, the open doors dark; near, open');
    assert.equal(near.filter(door).length, 0, kind + ': near, no skin across a door');
    assert.ok(near.some((T) => T[5] === 'frame'), kind + ': the glazing framed');
    assert.ok(near.some((T) => T[5] === 'lining'), kind + ': the lining inside');
    /* (The Mi-8, rebuilt 7.237) far off the glazing is painted on the whole skin, glass in its frames (The remodel 7.224's
       loftCut paint), so a frame there is the glazing's own; what far off must not carry is the inside: no lining */
    assert.ok(!far.some((T) => T[5] === 'lining'), kind + ': far off, no lining');
    assert.ok(!far.some((T) => T[5] === 'frame') || far.some((T) => T[5] === 'glass'), kind + ': far off, frames only round painted glazing');
  }
  assert.ok(M('h60', true).some((T) => T[5] === 'bulk'), 'the H-60\'s cabin closed at its after end');
  /* (The Ka-52, rebuilt 7.257) a type with only a cockpit (rotors.ts cockpits) has its glazing cut near the eye as a cabin's
     is, its two pilots seen through it; it had one hull near and far, a box of glass over nobody */
  const kn = M('ka52', true), kf = M('ka52', false);
  assert.ok(kn !== kf && kn.some((T) => T[5] === 'lining') && kn.some((T) => T[5] === 'frame') && !kf.some((T) => T[5] === 'lining'), 'a type with only a cockpit: its glazing cut near, painted far');
});

test('the H-60\'s second gun is laid from its own pivot, out of the port window; a type with one gun has none', () => {
  const CC = require(path.join(TREE, 'cabin.js'));
  const { h } = aircraft('h60', 0), g = CC.gunAt(h, 1, 1), g0 = CC.gunAt(h, 1);
  assert.deepEqual(g.pivot, RT.cabins.h60.gun2); assert.ok(g.dir[1] < 0 && g0.dir[1] > 0, 'port and starboard');
  const m = aircraft('mi8', 0).h;
  assert.equal(CC.gunAt(m, 1, 1), null);
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);
