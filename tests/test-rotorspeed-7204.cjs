/* The rotor's own speed 7.204: a helicopter's rotor is a flywheel with its own speed, and an aircraft whose engines have
   both gone is flown down by its pilot on it (rotor-pilot.ts autorotate), not by a rule. Shape and direction, in a quiet
   battle (every man one of ours):
   - the engines gone and the collective held, the rotor slows (the power it takes and nothing giving it); lowered in a
     descent, the air coming up through the disc turns it faster again
   - a crew flying its route keeps its rotor at its rated speed: never asks more than its engines give
   - an H-60 at 150 m and 40 m/s losing both engines is flown down through the drill's phases and meets the ground in
     some twenty seconds (the rule's took a minute and more), judged by the touchdown's own judge; the best pilot knows
     sooner, so his rotor has slowed less when his hand first moves (how the touch ends is the physics', not a rule's)
   - with the switch off, the rule as before
   node tests/test-rotorspeed-7204.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, FL = CinderFlight, RP = CinderRotorPilot;
const tests = []; const test = (n, f) => tests.push([n, f]);

function quiet(seed) {
  S.settings = { mode: 'battle', mapSize: 1000, biome: 'summer', seed };
  const s = new S(seed); s.setAutoplay(true); s.wind = { x: 0, y: 0 };
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  return s;
}
/* an H-60 flown to 150 m and 40 m/s along the map, until it holds them */
function cruise(seed, skill) {
  const s = quiet(seed), T = CinderRotors.TYPES.h60, at = s.rotorSpot({ x: 150, y: 500 }, T, 80) || { x: 150, y: 500 };
  const h = s.rotorMake('h60', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'P1' });
  h.skill = skill;
  s.rotorFly(h, [{ x: 950, y: 500, h: 150, v: 40 }], 'hold');
  const oms = [];
  for (let i = 0; i < 30 * 90; i++) { s.step(1 / 30); if (h.fm) oms.push(h.fm.om); if (Math.abs(h.h - 150) < 3 && Math.abs(h.speed - 40) < 2 && s.time > 12) break; }
  return { s, h, oms };
}
function fail(s, h) {
  h.parts.engineL.lost = true; h.parts.engineR.lost = true; h.parts.engineL.hp = 0; h.parts.engineR.hp = 0;
  s.rotorFail(h, 'engineR', 'Both engines are hit and fail.');
}

test('the engines gone and the collective held, the rotor slows; lowered in a descent, the air turns it faster again', () => {
  const { s, h } = cruise(1, .75), F = h.fm;
  h.power = 0;
  const col = FL.collectiveFor(s, h, F.T);
  for (let i = 0; i < 30; i++) FL.rotorStep(s, h, { vx: F.vx, vy: F.vy, vz: F.vz, col, spend: true }, 1 / 30);
  assert(F.om < .93, 'a second with the collective held: ' + F.om.toFixed(3));
  const low = F.om;
  for (let i = 0; i < 30 * 5; i++) FL.rotorStep(s, h, { vx: F.vx, vy: F.vy, vz: F.vz, col: 0, spend: true }, 1 / 30);
  assert(F.om > low + .05 && F.vz < -5, 'lowered, sinking, turned faster: ' + F.om.toFixed(3) + ' at ' + F.vz.toFixed(1) + ' m/s');
});

test('a crew flying its route keeps its rotor at its rated speed', () => {
  const { oms } = cruise(2, .75);
  assert(oms.length > 300 && oms.every((o) => Math.abs(o - 1) < 1e-9), 'every step at 1: ' + Math.min(...oms) + ' to ' + Math.max(...oms));
});

test('both engines gone at 150 m and 40 m/s: flown down through the drill, on the ground in twenty seconds, judged; the best knows sooner', () => {
  const run = (skill) => {
    const { s, h } = cruise(3, skill), t0 = s.time, seen = new Set();
    const n0 = RP.AR.stats.list.length;
    fail(s, h);
    assert(h.state === 'FALLING' && h.fallFlown === 'auto' && h.auto, 'flown down, not by the rule: ' + h.state);
    for (let i = 0; i < 30 * 60 && h.state !== 'DOWN'; i++) { s.step(1 / 30); if (h.auto) seen.add(h.auto.phase); }
    const rec = RP.AR.stats.list[n0];
    return { h, t: s.time - t0, seen, rec };
  };
  const best = run(1), green = run(.1);
  for (const R of [best, green]) {
    assert(R.h.state === 'DOWN' && R.t > 10 && R.t < 30, 'on the ground in ' + R.t.toFixed(1) + ' s');
    assert(['GLIDE', 'FLARE', 'CUSHION'].every((p) => R.seen.has(p)), 'its phases: ' + [...R.seen].join(' '));
    assert(R.rec && ['ok', 'hard', 'crash'].includes(R.rec.how), 'judged at the touch: ' + JSON.stringify(R.rec));
  }
  assert(best.rec.omKnown > green.rec.omKnown + .03, 'the rotor when his hand moves, the best and the untrained: ' + best.rec.omKnown.toFixed(3) + ', ' + green.rec.omKnown.toFixed(3));
});

test('switched off, the rule as before', () => {
  const was = S.rotorSpeedModel.on; S.rotorSpeedModel.on = false;
  try {
    const { s, h } = cruise(4, .75);
    fail(s, h);
    assert(h.state === 'FALLING' && !h.fallFlown && h.fallHow === 'autorotates', 'the rule: ' + h.state + ' ' + h.fallHow);
  } finally { S.rotorSpeedModel.on = was; }
});

let failed = 0;
for (const [n, f] of tests) { const t = Date.now(); try { f(); console.log('ok   ' + n + ' (' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); } catch (e) { failed++; console.log('FAIL ' + n + '\n      ' + e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
