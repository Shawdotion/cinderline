/* The timer 7.272: a shot timer on every bench of the range, its start beep a device of the beep model, its ear the
   battle's reports at its microphone. Shape and direction, on the range itself (seed 11):
   - a timer lies on every bench; pressed, it stands by a random 1 to 4 s (the same for the same string), then beeps, and
     the man at the bench hears it
   - in the range house at the factory setting four rounds are four counts at their own times; at sensitivity 7 the room's
     tail counts at +0.10 s; at 8 with 0.13 s the end wall's echo counts and the next round is counted late
   - outdoors at the factory setting four rounds are four; at 8 the range house's echo of the last round counts too
   - it is deaf through its own beep, and a neighbour's round is a shot to it
   node tests/test-timer-7272.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, B = S.beepModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const run = (s, t) => { const n = Math.round(t * 30); for (let i = 0; i < n; i++) s.step(1 / 30); };
function range(where) {
  S.settings = S.firingRangeSettings({});
  const s = new S(11); if (s.setAutoplay) s.setAutoplay(true);
  const R = s.firingRange, u = R.shooter; s.possess(u);
  if (where === 'house') { u.x = R.house.line - 0.75; u.y = R.house.bays[2].y; }
  else if (where === 'line') { u.x = R.line - 0.9; u.y = R.lanes[1].y; }
  u.path = []; u.facing = 0; u.angle = 0;
  return { s, u, R, T: where ? s.shotTimerAt(u.x, u.y, 2) : null };
}
function arm(s, u) { if (u.gun) s.gunFromMan(u); const g = s.gunMake('m4a1', { mag: 30, chamber: true, zeroed: true }); s.gunToMan(u, g); g.safe = false; }
function fire(s, u) {
  const eye = { x: u.x + 0.3, y: u.y, z: 1.5 }; u.cooldown = 0; s.playerAim(u, 0, -0.012, true);
  return s.playerFire(u, null, { launch: { origin: eye, dir: { x: 1, y: 0, z: -0.012 }, up: { x: 0, y: 0, z: 1 }, right: { x: 0, y: 1, z: 0 } }, ads: true, braced: true, sightH: 0.068, zero: 15 });
}
/* a string of four: 0.95 s from the beep, then 0.30, 0.29, 0.31 s apart */
function string(s, u, T, sens, echo) {
  arm(s, u);
  s.shotTimerSet(T, { sens, echo });
  const pr = s.shotTimerPress(u, T);
  run(s, pr.delay + 0.95);
  let fired = 0;
  if (fire(s, u).fired) fired++;
  for (const sp of [0.3, 0.29, 0.31]) { run(s, sp); if (fire(s, u).fired) fired++; }
  run(s, 1.2);
  s.shotTimerPress(u, T);
  const rd = s.shotTimerRead(T);
  run(s, 0.5);
  return { fired, rd, words: rd.shots.map((q) => q.t.toFixed(2) + ' ' + q.src).join(', ') };
}

test('a timer lies on every bench; pressed, it stands by 1 to 4 s, beeps, and the man at the bench hears it', () => {
  const { s, u, R, T } = range('house');
  assert.equal(s.shotTimers.length, R.lanes.length + R.house.bays.length, 'one on every bench');
  B.trace = [];
  const a = s.shotTimerPress(u, T);
  assert(a.ok && a.delay >= 1 && a.delay <= 4, 'standby, 1 to 4 s');
  run(s, a.delay + 0.6);
  const heard = B.trace.filter((q) => q[1] === 'shottimer' && q[2] === u.id);
  const seg = s.beepsNear(T.x, T.y, 3).find((q) => q.kind === 'shottimer');
  console.log('  waited ' + a.delay.toFixed(2) + ' s; beep at ' + seg.ev[0][2] + ' Hz for ' + seg.ev[0][1] + ' s; he heard it at ' + (heard[0] ? heard[0][3].toFixed(0) + ' dB over ' + heard[0][4].toFixed(0) : 'nothing') + '; state ' + T.state);
  assert(heard.length === 1 && heard[0][3] > heard[0][4], 'he heard it, once');
  assert.equal(T.state, 'run');
  s.shotTimerPress(u, T); s.shotTimerPress(u, T);
  const b = range('house'), b1 = b.s.shotTimerPress(b.u, b.T);
  assert.equal(b1.delay.toFixed(6), a.delay.toFixed(6), 'the same string waits the same');
});

test('the range house: the factory setting counts the rounds alone; 7 counts the tail; 8 at 0.13 s the end wall, and a round late', () => {
  const { s, u, T } = range('house');
  const f = string(s, u, T, 4, .10), k7 = string(s, u, T, 7, .10), k8 = string(s, u, T, 8, .13);
  console.log('  factory: ' + f.words + '\n  7: ' + k7.words + '\n  8 at 0.13: ' + k8.words);
  assert(f.fired === 4 && f.rd.n === 4 && f.rd.shots.every((q) => q.src === 'direct'), 'four, the rounds');
  assert(Math.abs(f.rd.splits[0] - 0.3) <= 0.02 && Math.abs(f.rd.first - 0.95) <= 0.03, 'at their times');
  assert(k7.rd.n === 8 && k7.rd.shots.filter((q) => q.src === 'tail').every((q, i) => Math.abs(q.t - k7.rd.shots[2 * i].t - 0.10) <= 0.011), 'each tail at +0.10 s');
  const wall = k8.rd.shots.find((q) => q.src === 'wall');
  assert(wall && Math.abs(wall.t - k8.rd.shots[0].t - 0.18) <= 0.02, 'the end wall at +0.18 s');
  assert(k8.rd.shots.some((q) => q.src === 'tail' && Math.abs(q.t - (wall.t + 0.13)) <= 0.011), 'the next round counted late, as its tail when it woke');
});

test('outdoors the factory setting counts four; at 8 the range house\'s echo of the last round counts', () => {
  const { s, u, T } = range('line');
  const f = string(s, u, T, 4, .10), k8 = string(s, u, T, 8, .10);
  console.log('  factory: ' + f.words + '\n  8: ' + k8.words);
  assert(f.rd.n === 4 && f.rd.shots.every((q) => q.src === 'direct'));
  const h = k8.rd.shots.find((q) => q.src === 'houseWall');
  assert(k8.rd.n === 5 && h && Math.abs(h.t - k8.rd.shots[3].t - 0.35) <= 0.02, 'the house 61 m off at +0.35 s');
});

test('deaf through its own beep; a neighbour\'s round is a shot to it', () => {
  const { s, u, T } = range('house');
  arm(s, u);
  const pr = s.shotTimerPress(u, T);
  run(s, pr.delay + 0.2);
  fire(s, u);
  run(s, 0.6);
  fire(s, u);
  const v = s.units.find((q) => q !== u && q.alive && !q.rangeFrame);
  v.x = u.x; v.y = u.y + 2.5; v.path = [];
  run(s, 0.5);
  s.sound('rifle', v);
  run(s, 0.5);
  s.shotTimerPress(u, T);
  const rd = s.shotTimerRead(T);
  console.log('  counted ' + rd.shots.map((q) => q.t.toFixed(2) + ' ' + q.src + ' by ' + q.by).join(', '));
  assert.equal(rd.n, 2, 'the round in the beep is not counted; his second and the neighbour\'s are');
  assert(rd.shots[0].by === u.id && rd.shots[1].by === v.id);
});

let pass = 0; const t0 = Date.now();
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); pass++; } catch (e) { console.log('FAIL ' + n + '\n     ' + (e && e.stack || e).split('\n').slice(0, 4).join('\n     ')); } }
console.log(pass + ' of ' + tests.length + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
process.exitCode = pass === tests.length ? 0 : 1;
