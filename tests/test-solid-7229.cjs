/* Solid on the ground 7.229: an aircraft on the ground stands in a man's way, and nobody walks into its turning tail rotor.
   Shape and direction:
   - its body is its parts that reach below a man's head (1.8 m), turned with its heading: beside its cabin and under its
     boom a man cannot stand, two metres out he can; in the air nothing of it is in his way; its turning tail rotor keeps
     him off its disc and the ground behind it, a stopped one does not
   - four men sent across a landed H-60 go round its nose, never through it nor behind its tail; with the switch off
     they walk through it, as before
   - its men let off at its doors come out and go round it, none of them in it; a man still gets in at its door
   - the route search's contract: the wrapper says where its hulls are
   node tests/test-solid-7229.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RS = CinderRotors, RT = RS.model, SOLID = S.rotorSolidModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
/* a point in an aircraft's frame, into the battle's */
const W = (h, lx, ly) => ({ x: h.x + lx * Math.cos(h.angle) - ly * Math.sin(h.angle), y: h.y + lx * Math.sin(h.angle) + ly * Math.cos(h.angle) });
/* whether a man's middle at p stands in its body or its tail rotor's ground (no breadth: where he is, not where he may be) */
const inIt = (s, p) => RT.inBody(s, p.x, p.y, 0);

test('its body stands in his way below his head, turned with it; nothing of it in the air; its tail rotor kept off while it turns', () => {
  const h = { type: RS.TYPES.h60, x: 100, y: 100, h: 0, angle: .4, state: 'LANDED', parts: {} }, s = { rotors: [h], time: 0 };
  const at = (lx, ly) => RT.inBody(s, W(h, lx, ly).x, W(h, lx, ly).y, .3);
  assert(at(0, 1.3) && at(0, -1.3), 'beside its cabin');
  assert(at(-6, 0), 'under its boom (1.2 m up)');
  assert(!at(0, 3.5) && !at(4, -3), 'two metres out from it');
  assert(at(-15, 0) && at(-10, 1.5), 'behind its tail and under its tail rotor, turning');
  assert(!at(-10, 2.6), 'beside its tail rotor\'s disc, a pace clear');
  h.state = 'PARKED';
  assert(!at(-15, 0) && !at(-11.5, 0), 'a stopped rotor: behind its tail is clear');
  assert(at(0, 1.3), 'its body still stands');
  h.state = 'ENROUTE'; h.h = 12;
  assert(!at(0, 0) && !at(-15, 0), 'twelve metres up, nothing of it');
});

/* four men from 8 m off its starboard side to 8 m off its port */
function across(on) {
  SOLID.on = on;
  S.settings = { mode: 'battle', mapSize: 400, biome: 'summer', seed: 7229, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, timeOfDay: 'day', weather: 'CLEAR' };
  const s = new S(7229); s.setAutoplay(false);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const at = s.rotorSpot({ x: 200, y: 200 }, RS.TYPES.h60, 60) || { x: 200, y: 200 };
  const h = s.rotorMake('h60', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: .4, state: 'LANDED', callsign: 'T1' });
  const men = s.units.filter((u) => u.team === 0 && u.alive).slice(0, 4), G = [];
  men.forEach((u, k) => { const a = s.rotorToWorld(h, [-4 + k * 2.5, 8, 0]), b = s.rotorToWorld(h, [-4 + k * 2.5, -8, 0]); u.x = a.x; u.y = a.y; u.manual = true; G.push(b); });
  let inside = 0, done = null;
  for (let i = 0; i < 30 * 40 && done == null; i++) {
    if (i % 45 === 0) men.forEach((u, k) => { if (Math.hypot(u.x - G[k].x, u.y - G[k].y) > 1) { u.goal = { x: G[k].x, y: G[k].y }; u.path = s.pathTo(u, u.goal); u.paceOrder = 'walk'; u.commitUntil = s.time + 2; } });
    s.step(1 / 30);
    SOLID.on = true; for (const u of men) if (inIt(s, u)) inside++; SOLID.on = on;
    if (men.every((u, k) => Math.hypot(u.x - G[k].x, u.y - G[k].y) < 1)) done = s.time;
  }
  SOLID.on = true;
  return { inside, done };
}

test('four men sent across a landed H-60 go round it, never through it nor behind its tail; with the switch off, through it', () => {
  const off = across(false), on = across(true);
  console.log('  off: ' + off.inside + ' steps in it, across at ' + (off.done == null ? '-' : off.done.toFixed(1)) + ' s; on: ' + on.inside + ', across at ' + (on.done == null ? '-' : on.done.toFixed(1)) + ' s');
  assert(off.inside > 30, 'switched off, they walk through it: ' + off.inside);
  assert.equal(on.inside, 0, 'solid: no step of theirs in it or behind its tail');
  assert(on.done != null && on.done < 40, 'all four across');
});

test('its men let off come out and go round it, none in it; a man still gets in at its door', () => {
  SOLID.on = true;
  S.settings = { mode: 'battle', mapSize: 'small', biome: 'summer', seed: 7229, squads: 2, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, timeOfDay: 'day', weather: 'CLEAR' };
  const s = new S(7229); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 8; u.y = 8 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const lz = s.rotorSpot({ x: s.map.w / 2, y: s.map.h / 2 }, RS.TYPES.h60, 150);
  const h = s.rotorMake('h60', 0, { x: lz.x - 250, y: lz.y, h: 25, speed: 22, angle: 0, state: 'ENROUTE', callsign: 'T2' });
  const men = s.units.filter((u) => u.team === 0 && u.alive).slice(0, 11);
  for (const u of men) s.rotorBoard(h, u);
  s.rotorFly(h, [{ x: lz.x - 50, y: lz.y }], 'land', { lz, task: 'insert', unload: true });
  let inside = 0, out = null;
  for (let i = 0; i < 30 * 60 && out == null; i++) {
    s.step(1 / 30);
    if (h.state === 'LANDED' || h.state === 'UNLOADING') for (const u of men) if (!u.aboardHost && inIt(s, u)) inside++;
    if (men.every((u) => !u.aboardHost)) out = s.time;
  }
  for (let i = 0; i < 30 * 8; i++) { s.step(1 / 30); for (const u of men) if (!u.aboardHost && (h.state === 'LANDED' || h.state === 'UNLOADING') && inIt(s, u)) inside++; }
  console.log('  eleven out by ' + (out == null ? '-' : out.toFixed(1)) + ' s, ' + inside + ' steps of theirs in it');
  assert(out != null, 'all eleven out');
  assert.equal(inside, 0, 'none of them in it on his way');
  /* one of them back in, from abaft its starboard side: to its door's climb point, and up */
  const u = men[0];
  if (h.state === 'LANDED' || h.state === 'UNLOADING') {
    const p = s.rotorToWorld(h, [-6, 6, 0]); u.x = p.x; u.y = p.y; u.manual = true;
    let r = 'going', tin = 0;
    for (let i = 0; i < 30 * 30 && r !== 'aboard' && r !== 'no'; i++) { r = s.rotorBoardAtDoor(h, u); s.step(1 / 30); if (!u.aboardHost && inIt(s, u)) tin++; }
    assert.equal(r, 'aboard', 'got in at its door');
    assert.equal(tin, 0, 'and never stood in it on his way');
  }
});

test('the route search\'s contract: the wrapper says where its hulls are', () => {
  const P = S.prototype, out = [];
  assert.equal(typeof P.blockedByVehicle.boxes, 'function');
  const s = { vehicles: [], transports: [], rotors: [{ type: RS.TYPES.h60, x: 50, y: 60, h: 0, angle: 0, state: 'LANDED', parts: {} }] };
  assert(P.blockedByVehicle.boxes.call(s, .3, false, out) && out.some((v, i) => i % 4 === 0 && v === 50 && out[i + 1] === 60), 'a square round the aircraft on the ground');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log((tests.length - failed) + ' of ' + tests.length + ' pass');
process.exit(failed ? 1 : 0);
