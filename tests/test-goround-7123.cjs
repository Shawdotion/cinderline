/* Go round 7.123: a helicopter's hover approach that goes round comes back to its hover. Shape and direction:
   - an H-60 told to fast-rope, arriving too fast to stop over its point, goes round, comes back to the hover (not to a
     landing, nor to a hold), holds it, and puts its men down the ropes; its ropes wait for it round the circuit
   - the step the go-around is called it is flown on, its speed's worth of way, as a landing's is
   - a landing's go-around still ends in its landing
   - switched off, as 7.120: the hover's go-around is handed the landing's ending and its ropes are given up
   node tests/test-goround-7123.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TYPES = CinderRotors.TYPES, GR = S.goRoundModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* open ground, nobody fighting; an H-60 with six aboard 250 m out at 40 m/s, flying at its point, told to rope there
   (as the SOF plan tells it, en route) or to land there */
function sortie(what, until) {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const s = new S(3); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const at = s.rotorSpot({ x: 120, y: 120 }, TYPES.h60, 150);
  const h = s.rotorMake('h60', 0, { x: at.x - 250, y: at.y, h: 40, speed: 40, angle: 0, state: 'ENROUTE', callsign: 'GR 1' });
  const men = s.units.filter((u) => u.team === 0 && u.alive).slice(0, 6);
  for (const u of men) s.rotorBoard(h, u);
  if (what === 'rope') s.rotorRope(h, { at: { x: at.x, y: at.y } });
  else s.rotorFly(h, [], 'land', { lz: at, task: 'move' });
  const dt = s.stepSeconds || 1 / 60, seen = { states: [], ropeOnRound: [], roundStep: null, landed: false };
  let last = '', px = h.x, py = h.y, sp = h.speed;
  for (let i = 0; s.time < (until || 200); i++) {
    s.step(dt);
    const st = h.state + '|' + h.then;
    if (st !== last) { seen.states.push(st); last = st; }
    if (seen.roundStep == null && h.apRounds > 0) seen.roundStep = { moved: Math.hypot(h.x - px, h.y - py), speed: sp, dt };
    if (h.state === 'ENROUTE' && h.apRounds > 0 && h.rope) seen.ropeOnRound.push(h.rope.state);
    if (h.state === 'LANDED') seen.landed = true;
    px = h.x; py = h.y; sp = h.speed;
    if (what === 'rope' ? !h.men.length && h.rope && h.rope.state === 'DONE' : h.state === 'LANDED') break;
  }
  return { s, h, men, seen };
}

test('a hover that goes round comes back to its hover, holds it and puts its men down the ropes', () => {
  const A = sortie('rope');
  assert.ok(A.seen.states.includes('ENROUTE|hover'), 'its circuit ends in its hover: ' + A.seen.states.join(' > '));
  assert.ok(A.seen.states.lastIndexOf('HOVER|hover') > A.seen.states.indexOf('ENROUTE|hover'), 'back in the hover');
  assert.ok(!A.seen.landed && !A.seen.states.some((x) => x.startsWith('APPROACH') || x.startsWith('HOLDING')), 'never to a landing or a hold');
  assert.ok(A.seen.ropeOnRound.length && A.seen.ropeOnRound.every((r) => r === 'IN'), 'its ropes wait for it round the circuit');
  assert.equal(A.h.men.length, 0, 'all six down the ropes (' + A.h.men.length + ' aboard at ' + A.s.time.toFixed(1) + ' s)');
  console.log('  went round, back in the hover and all six down by ' + A.s.time.toFixed(1) + ' s');
});

test('the step the go-around is called it is flown on, its speed\'s worth of way', () => {
  const r = sortie('rope', 10).seen.roundStep;
  assert.ok(r && r.moved > .8 * r.speed * r.dt, 'moved ' + (r ? r.moved.toFixed(3) : '?') + ' m at ' + (r ? r.speed.toFixed(1) : '?') + ' m/s');
});

test('a landing\'s go-around still ends in its landing', () => {
  const A = sortie('land');
  assert.ok(A.seen.states.includes('ENROUTE|land') && A.seen.landed, 'round and down: ' + A.seen.states.join(' > '));
});

test('switched off, as 7.120: the hover\'s go-around ends as a landing\'s and its ropes are given up', () => {
  GR.on = false;
  try {
    const A = sortie('rope', 70);
    assert.ok(A.seen.states.includes('ENROUTE|land'), 'handed the landing\'s ending: ' + A.seen.states.join(' > '));
    assert.equal(A.h.rope.state, 'DONE', 'its ropes given up');
    assert.equal(A.h.men.length, 6, 'its men still aboard');
  } finally { GR.on = true; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
