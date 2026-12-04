/* The torque 7.207: a single-rotor helicopter's engines turn its rotor and the rotor turns its body the other way; its
   tail rotor holds it, as far as its own blades push. Shape and direction, in a quiet battle (every man one of ours):
   - the tail rotor shot away in a low hover, the torque turns it against its rotor's turn (an H-60's anticlockwise rotor:
     the nose right; a Mi-8's clockwise: left), until its pilot knows and closes the throttles; then the turn slows
   - at speed the fin holds the nose near its way
   - both engines gone, the nose kicks the other way first (the tail rotor still set against a torque that is gone)
   - with the switch off, the rule as before
   node tests/test-torque-7207.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, D = 180 / Math.PI;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* a helicopter flown to a height and speed along the map until it holds them */
function flying(kind, H, V, seed) {
  S.settings = { mode: 'battle', mapSize: 1600, biome: 'summer', seed };
  const s = new S(seed); s.setAutoplay(true); s.wind = { x: 0, y: 0 };
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const T = CinderRotors.TYPES[kind], at = s.rotorSpot({ x: 150, y: 800 }, T, 80) || { x: 150, y: 800 };
  const h = s.rotorMake(kind, 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'P1' });
  h.skill = .75;
  s.rotorFly(h, [{ x: 1550, y: 800, h: H, v: V }], 'hold');
  for (let i = 0; i < 30 * 120; i++) { s.step(1 / 30); if (Math.abs(h.h - H) < 2 && Math.abs(h.speed - V) < 2 && s.time > 12) break; }
  return { s, h };
}
const wrapD = (a) => ((a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
function shoot(s, h, part) { const st = h.parts[part] || (h.parts[part] = { hp: 0, lost: false, hits: 0 }); st.lost = true; st.hp = 0; s.rotorFail(h, part, 'hit'); }
/* the heading's turn (rad, clockwise seen from above positive) over n steps, and the yaw rate at the end */
function turn(s, h, n) { let a = h.angle, t = 0; for (let i = 0; i < n; i++) { s.step(1 / 30); t += wrapD(h.angle - a); a = h.angle; } return { t, r: h.fm.r }; }

test('the tail rotor gone in a low hover: the torque turns it against its rotor, until the throttles are closed', () => {
  for (const [kind, sign] of [['h60', 1], ['mi8', -1]]) {
    const { s, h } = flying(kind, 5, 3, 7207);
    shoot(s, h, 'tailRotor');
    assert(h.tailLost && h.state === 'FALLING' && h.auto && h.auto.why === 'tail', kind + ': flown down on its forces: ' + h.state);
    const a = turn(s, h, 24);
    assert(sign * a.t > 15 / D && sign * a.r > 40 / D, kind + ' turns against its rotor: ' + (a.t * D).toFixed(0) + ' deg, ' + (a.r * D).toFixed(0) + ' deg/s');
    for (let i = 0; i < 30 * 3 && h.auto.phase === 'KNOW-LOW'; i++) s.step(1 / 30);
    assert(h.throttle === 0, kind + ': the throttles closed when he knows');
    const r1 = Math.abs(h.fm.r); turn(s, h, 20);
    assert(h.state === 'DOWN' || Math.abs(h.fm.r) < r1, kind + ': the turn slows with the torque gone: ' + (r1 * D).toFixed(0) + ' then ' + (Math.abs(h.fm.r) * D).toFixed(0));
  }
});

test('at speed the fin holds the nose near its way', () => {
  const { s, h } = flying('h60', 150, 40, 7208);
  shoot(s, h, 'tailRotor');
  const a = turn(s, h, 60);
  assert(Math.abs(a.t) < 30 / D, 'turned ' + (a.t * D).toFixed(1) + ' deg in two seconds');
});

test('both engines gone, the nose kicks against the torque that is gone', () => {
  const { s, h } = flying('h60', 30, 3, 7209);
  for (const k of ['engineL', 'engineR']) { h.parts[k].lost = true; h.parts[k].hp = 0; }
  s.rotorFail(h, 'engineR', 'hit');
  const a = turn(s, h, 9);
  assert(a.t < -.5 / D, 'an H-60 (its rotor anticlockwise) kicks nose left: ' + (a.t * D).toFixed(2) + ' deg');
});

test('switched off, the rule as before', () => {
  const was = S.rigidRotorModel.torque; S.rigidRotorModel.torque = false;
  try {
    const { s, h } = flying('h60', 5, 3, 7210);
    shoot(s, h, 'tailRotor');
    assert(h.state === 'FALLING' && !h.fallFlown && (h.fallHow === 'spins' || h.fallHow === 'runs on'), 'the rule: ' + h.state + ' ' + h.fallHow);
  } finally { S.rigidRotorModel.torque = was; }
});

let failed = 0;
for (const [n, f] of tests) { const t = Date.now(); try { f(); console.log('ok   ' + n + ' (' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); } catch (e) { failed++; console.log('FAIL ' + n + '\n      ' + e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
