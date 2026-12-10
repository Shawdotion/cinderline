/* Own pace 7.337: shape and direction.
   - each his own: men of one section are given paces of their own, longer legs a quicker one, kept with who he is
   - never steady: walking a long straight way on open ground, a man's speed wanders round his own pace, a few per cent,
     (drawn from his id and the step, not the battle's dice)
   - together, not one: a man just past the slack ahead of his section's rear man keeps his own pace; far past it he still
     closes up, slower than the rear man
   - switched off: every man cruises at the one speed again
   node tests/test-ownpace-7337.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, LO = S.locomotionModel, PC = S.paceModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

S.settings = { mode: 'battle', mapSize: 800, biome: 'arid', seed: 1, factions: ['federation', 'coalition'] };
const sim = new S(1);
for (let i = 0; i < 20; i++) sim.step(.1);
const key = 'ALPHA', sec = sim.sectionAI[key], men = sim.sectionMembers(key);
for (const u of sim.units) if (u.alive && !men.includes(u)) { u.alive = false; u.editorRemoved = true; }
const O = { x: 300, y: 300 };
/* a man walked east along a straight way for `secs`, his speed each tenth after the first `settle` seconds */
function walk(u, secs, settle = 4) {
  u.x = O.x; u.y = O.y; u.posture = 'stand'; u.fatigue = 0; u.pace = 'walk'; u.slot = null;
  u._vx = 0; u._vy = 0; u._lx = u.x; u._ly = u.y;
  if (u._lcap) u._lcap.sway = 0;
  u.path = Array.from({ length: 80 }, (_, i) => ({ x: O.x + 2 * (i + 1), y: O.y }));
  const v = [];
  for (let i = 0; i < secs * 10; i++) { sim.moveMan(u, 0.1); sim.tick++; if (i >= settle * 10) v.push(Math.hypot(u._vx, u._vy)); }
  return v;
}
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); };

test('each his own: a section\'s men cruise at paces of their own, longer legs quicker', () => {
  assert.ok(LO.own && LO.own.on === true, 'the model on');
  const own = men.map((u) => sim.locoCaps(u).own);
  assert.ok(Math.max(...own) - Math.min(...own) > 0.03, 'spread of own paces: ' + own.map((x) => x.toFixed(3)).join(' '));
  for (const u of men) { const c = sim.locoCaps(u); assert.ok(Math.abs(c.own * c.fr - Math.exp(c.habit)) < 1e-9, 'his own pace is his habit over fr (the root of his leg)'); }
  const k = sim.locoCaps(men[0]).habit; sim.locoCaps(men[0]); assert.equal(sim.locoCaps(men[0]).habit, k, 'kept with who he is');
});

test('never steady: a man\'s speed on a straight way wanders a few per cent round his own pace', () => {
  const u = men[1];
  const a = walk(u, 20);
  const cv = sd(a) / mean(a);
  assert.ok(cv > 0.005 && cv < 0.12, 'his speed wanders a few per cent: ' + (cv * 100).toFixed(1) + ' %');
  assert.ok(a.some((x, i) => i > 0 && Math.abs(x - a[i - 1]) > 1e-4), 'not one speed held');
  LO.own.on = false;
  try { const f = walk(u, 20); assert.ok(sd(f) / mean(f) < cv / 2, 'switched off, steadier: ' + (sd(f) / mean(f) * 100).toFixed(2) + ' %'); }
  finally { LO.own.on = true; }
});

test('together, not one: just past the slack he keeps his own pace; far past it he closes up', () => {
  const rear = men[men.length - 1], fore = men.find((u) => u !== rear && u !== sim.sectionLeader(key)), drill = sec.drill;
  const run = (k) => {
    for (const u of men) { u.x = O.x; u.y = O.y + 4 * men.indexOf(u); u.posture = 'stand'; }
    sec.drill = 'TRAVEL';
    for (const u of men) { const d = u === rear ? 5 + k : 5; u.slot = { x: u.x + d, y: u.y, posture: 'move', pace: 'walk', face: { x: u.x + d + 30, y: u.y } }; }
    rear._V = 1; fore._V = 1.6;
    sim.publishPlan(sec, men);
    fore.path = [{ x: fore.x + 30, y: fore.y }]; fore._vx = 0; fore._vy = 0; fore._lx = fore.x; fore._ly = fore.y;
    let top = 0;
    for (let i = 0; i < 15; i++) { sim.moveMan(fore, 0.1); top = Math.max(top, Math.hypot(fore._vx, fore._vy)); }
    return top;
  };
  try {
    const near = run(PC.together.slack + 1), far = run(PC.together.slack * 3);
    assert.ok(near > 1.2, 'a metre past the slack, near his own pace, not the rear man\'s 1 m/s: ' + near.toFixed(2));
    assert.ok(far < 1, 'far past it, slower than the rear man: ' + far.toFixed(2));
  } finally { sec.drill = drill; for (const u of men) { u.slot = null; u.path = []; } }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
