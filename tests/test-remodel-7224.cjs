/* The remodel 7.224: the H-60 built as a Black Hawk is, and its men sat in it as a Black Hawk's are. Shape and direction:
   - its hull, from its own lofted sections (river-fx.ts hullOf): 15.3 to 15.5 m nose to tail, 2.36 m across at its
     widest; the windscreen breaking up from a short nose bay (the bay's top rising little, the windscreen's steeply);
     the instrument panel inside the nose; every troop seat's outboard edge inside the skin's lining
   - its tail rotor where a Black Hawk's is: its hub up at 3.5 to 3.7 m, canted 20 degrees, and struck where it is
     drawn: a level round across the tail meets its leaning disc to port of its hub's plane; an upright tail rotor (the
     Mi-8's) as before
   - its gunners sat at their guns: each on a seat facing out, his eye a seated man's (0.8 m over his pan) and inside the
     hull; without the seat (another type), knelt as before
   node tests/test-remodel-7224.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
/* the hull's drawing (a page script) on a stub page: only its shape is read */
globalThis.window = globalThis; globalThis.rebuildDistrict = function () { };
globalThis.document = { createElement: () => ({ getContext: () => null, style: {}, appendChild() { } }), addEventListener() { }, getElementById() { return null; }, querySelector() { return null; }, body: { appendChild() { } }, head: { appendChild() { } } };
require(path.join(TREE, 'river-fx.js'));
const CC = require(path.join(TREE, 'cabin.js'));
const S = CinderSim.Simulation, RS = CinderRotors, FX = CinderRiverFX, D = 180 / Math.PI;
const tests = []; const test = (n, f) => tests.push([n, f]);
FX.meshOf('h60', { col: (s) => s }, false);
const H = FX.hullOf('h60'), C = RS.cabins.h60;

test('its hull: a Black Hawk\'s length and breadth, the windscreen breaking up from the nose bay, the panel and the seats inside it', () => {
  const S0 = H.secs[0], SL = H.secs[H.secs.length - 1], L = S0[0] - SL[0], W = 2 * Math.max(...H.secs.map((s) => s[1]));
  assert(L > 15.2 && L < 15.5, 'nose to tail ' + L.toFixed(2) + ' m (Sikorsky: 15.26 m, the boom\'s tip past it)');
  assert(Math.abs(W - 2.36) < .02, 'widest ' + W.toFixed(2) + ' m (2.36 m)');
  /* behind the rounded tip: the bay from 5.18 m back to the windscreen's foot at 4.78, the windscreen from there to the roof */
  const top = (x) => H.secAt(x)[3], bay = (top(4.78) - top(5.18)) / (5.18 - 4.78), screen = (top(3.92) - top(4.78)) / (4.78 - 3.92);
  assert(bay < .5 && screen > .85 && screen > 2 * bay, 'the nose bay rises ' + bay.toFixed(2) + ' m a metre, the windscreen ' + screen.toFixed(2));
  const P = C.panel;
  for (const [x, z] of [[P.x0, P.z0], [P.x0, P.z1], [P.x1, P.z0], [P.x1, P.z1]]) assert(H.skinAt(x, z) - .04 >= P.y, 'the panel\'s corner (' + x + ', ' + z + ') inside the lining: ' + (H.skinAt(x, z) - .04).toFixed(3) + ' over ' + P.y);
  for (const r of C.rows) {
    const out = Math.abs(r.y) + .24, z = C.floor + C.seat.pan;
    assert(H.skinAt(r.x, z) - .04 >= out, 'the seat at (' + r.x + ', ' + r.y + '): its edge ' + out.toFixed(2) + ' inside ' + (H.skinAt(r.x, z) - .04).toFixed(3));
  }
});

test('its tail rotor up where a Black Hawk\'s is, canted, and struck where it is drawn; an upright one as before', () => {
  const T = RS.TYPES.h60.tail;
  assert(T.z > 3.5 && T.z < 3.7 && Math.abs(T.cant * D - 20) < 1e-9, 'hub ' + T.z + ' m up, cant ' + (T.cant * D).toFixed(1) + ' deg');
  S.settings = { mode: 'battle', mapSize: 400, biome: 'summer', seed: 7224 };
  const s = new S(7224); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; }
  const at = s.rotorSpot({ x: 200, y: 200 }, RS.TYPES.h60, 60) || { x: 200, y: 200 };
  const h = s.rotorMake('h60', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'PARKED', callsign: 'T1' });
  h.tailPhase = 0;
  /* a round level at 4.2 m, from starboard to port across the tail rotor's hub's station (the battle's y is starboard) */
  const g = s.rotorBase(h), A = { x: h.x + T.x, y: h.y + 30, z: g + 4.2 }, B = { x: h.x + T.x, y: h.y - 30, z: g + 4.2 };
  const hit = RS.strikes(s, h, A, B).find((q) => q.part === 'tailRotor');
  assert(hit, 'the round meets the tail rotor');
  const y = 30 - 60 * hit.t, c = T.cant, want = T.y - (4.2 - T.z) * Math.sin(c) / Math.cos(c);
  assert(Math.abs(y - want) < .01 && y < T.y - .15, 'met at y ' + y.toFixed(3) + ' m (its leaning disc there: ' + want.toFixed(3) + '; its hub\'s plane ' + T.y + ')');
  const M = RS.TYPES.mi8.tail, h8 = s.rotorMake('mi8', 0, { x: at.x, y: at.y + 60, h: 0, speed: 0, angle: 0, state: 'PARKED', callsign: 'T2' });
  h8.tailPhase = 0;
  /* along its first blade (three, the first forward at phase 0), 0.6 m out from the hub */
  const g8 = s.rotorBase(h8), A8 = { x: h8.x + M.x + .6, y: h8.y + 30, z: g8 + M.z }, B8 = { x: h8.x + M.x + .6, y: h8.y - 30, z: g8 + M.z };
  const hit8 = RS.strikes(s, h8, A8, B8).find((q) => q.part === 'tailRotor');
  assert(!M.cant && hit8 && Math.abs((30 - 60 * hit8.t) - M.y) < 1e-6, 'the Mi-8\'s upright disc met in its own plane, y ' + M.y);
});

test('its gunners sat at their guns: facing out, a seated man\'s eye inside the hull; without the seat, knelt as before', () => {
  for (const side of [1, -1]) {
    const st = CC.gunSeatOf(C, side);
    assert(st && st.fy === side && st.fx === 0 && Math.abs(st.by) === C.gunSeat.back, 'the seat faces out, its back ' + st.by);
  }
  const h = { kind: 'h60', type: RS.TYPES.h60, crew: [{}, {}, {}, {}], guns: [{ key: 'm134r' }, { key: 'm134l' }], x: 0, y: 0, h: 0, angle: 0, state: 'LANDED' };
  for (const role of ['engineer', 'gun2']) {
    const e = CC.crewEye(h, role, 1);
    assert(e, role + ' has an eye');
    const over = e.at[2] - C.floor - C.seat.pan;
    assert(over > .7 && over < .9, role + '\'s eye ' + over.toFixed(2) + ' m over his pan');
    assert(Math.abs(e.at[1]) < H.skinAt(e.at[0], e.at[2]) - .1, role + '\'s eye inside the hull: ' + e.at.map((v) => v.toFixed(2)));
  }
  const kept = C.gunSeat; delete C.gunSeat;
  try { const e = CC.crewEye(h, 'engineer', 1), g = CC.gunAt(h, 1); assert(Math.abs(e.at[2] - (g.pivot[2] + .25)) < 1e-9, 'knelt: a quarter of a metre over the gun\'s pivot'); }
  finally { C.gunSeat = kept; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log((tests.length - failed) + ' of ' + tests.length + ' pass');
process.exit(failed ? 1 : 0);
