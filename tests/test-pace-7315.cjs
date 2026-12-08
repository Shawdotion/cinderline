/* Pace 7.315: shape and direction.
   - how he goes: told of nothing, a wedge at a walk; told of a rifleman 200 m up his route, more carefully; with one in
     plain view on it, more carefully too, and he says so; in contact by the drill's own rule, by bounds
   - how long the task can wait: a mission wanted in a minute sends rested men at a run, and tired men at a walk
   - not a clock: asked again with nothing new he does not decide again; worse news is answered at once; better news
     waits a minute, and at his next look after it he eases
   - a crew: in no hurry with nothing ahead, its fighting pace; an anti-tank man in view up its route, a creep; hit,
     as fast as the ground lets it
   - together: on the move, a man well ahead of his section's rear man goes no faster than the rear man's pace
   - switched off, nothing is decided
   node tests/test-pace-7315.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, PC = S.paceModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* Nobody briefed, so what the leader believes is what the test tells him; a section of the blue side, everyone else
   gone but one rifleman and the red carrier. */
if (S.sidePictureModel) S.sidePictureModel.on = false;
S.settings = { mode: 'battle', mapSize: 800, biome: 'arid', seed: 1, factions: ['federation', 'coalition'] };
const sim = new S(1);
for (let i = 0; i < 20; i++) sim.step(.1);
const key = 'ALPHA', sec = sim.sectionAI[key], men = sim.sectionMembers(key), lead = sim.sectionLeader(key);
const enemy = sim.units.find((u) => u.alive && u.team === 1 && !u.vehicle && /^(RIFLE|MARKSMAN|SCOUT)$/.test(u.weapon));
for (const u of sim.units) if (u.alive && !men.includes(u) && u !== enemy) { u.alive = false; u.editorRemoved = true; }
const O = { x: 300, y: 300 }, away = () => { enemy.x = O.x; enemy.y = 760; };
let n = 0;
const task = (dx = 400) => ({ id: 'pace-test-' + (++n), type: 'ATTACK', at: { x: O.x + dx, y: O.y }, objectiveId: null });
function place() {
  men.forEach((u, i) => { u.x = O.x - (i % 3) * 3; u.y = O.y + (i - 3) * 4; u.posture = 'stand'; u.fatigue = 0; u.seen = []; u.memory = null; u.expect = null; u.mk = u.mk || {}; u.mk.told = null; });
  sec.route = null; sec.routeTo = null; sec.pace = null; away();
}
/* a mate called a rifleman R m up the route, just now */
function told(R) { lead.mk.told = { x: O.x + R, y: O.y, err: 5, t: sim.time, by: men.find((u) => u !== lead).id, what: 'CONTACT', kind: 'man' }; sim.expectNow(lead); }
const brief = (b) => { sim.missionBrief = () => b; };
const calm = { by: null, matters: 0.6 };

test('how he goes: nothing told, a wedge at a walk; a rifleman up the route, more carefully; in contact, bounds', () => {
  assert.ok(PC && PC.on === true, 'the model on');
  brief(calm);
  place(); const a = sim.paceHow(sec, men, null, task());
  assert.equal(a.how + ' ' + a.pace, 'travel walk', a.why); assert.match(a.why, /nothing expected/);
  place(); told(200); const b = sim.paceHow(sec, men, null, task());
  assert.notEqual(b.how, 'travel', 'told of one 200 m up the route: ' + b.why);
  place(); enemy.x = O.x + 150; enemy.y = O.y; lead.seen = [enemy.id];
  const c = sim.paceHow(sec, men, null, task());
  assert.notEqual(c.how, 'travel', 'one in plain view 150 m up the route: ' + c.why);
  assert.match(c.why, /in sight, 150 m east/);
  place(); const d = sim.paceHow(sec, men, { x: O.x + 120, y: O.y, time: sim.time, id: enemy.id }, task(), true, true);
  assert.equal(d.how, 'bound', 'in contact: ' + d.why); assert.match(d.why, /in contact/);
});

test('how long the task can wait: wanted in a minute, rested men run and tired men walk', () => {
  place(); brief({ by: sim.time + 60, matters: 1 });
  const a = sim.paceHow(sec, men, null, task());
  assert.equal(a.pace, 'run', a.why); assert.match(a.why, /the mission is wanted by/);
  place(); for (const u of men) u.fatigue = 0.5;
  const b = sim.paceHow(sec, men, null, task());
  assert.equal(b.pace, 'walk', 'his men half spent: ' + b.why);
  brief(calm);
});

test('not a clock: nothing new, nothing decided; worse news at once; better news waits a minute, then he eases', () => {
  place(); brief(calm);
  const t = task(), a = sim.paceHow(sec, men, null, t), at = a.at;
  assert.equal(sim.paceHow(sec, men, null, t).at, at, 'asked again with nothing new');
  told(200); const b = sim.paceHow(sec, men, null, t);
  assert.notEqual(b.how, 'travel', 'a rifleman 200 m ahead, answered at once: ' + b.why);
  lead.mk.told = null; lead.expect = null;                   // the word taken back: better news
  const c = sim.paceHow(sec, men, null, t);
  assert.equal(c.how, b.how, 'within the minute he keeps his men as they are');
  const t0 = sim.time; sim.time += PC.quiet + 1;
  try { const d = sim.paceHow(sec, men, null, t); assert.equal(d.how, 'travel', 'at his next look, a minute and more on: ' + d.why); }
  finally { sim.time = t0; }
});

test('a crew: no hurry and nothing ahead, its fighting pace; an anti-tank man in view, a creep; hit, all it has', () => {
  const v = sim.vehicles.find((x) => x.team === 1 && !x.destroyed && sim.vehicleUnderAI(x));
  assert.ok(v, 'a red hull under the AI');
  const was = { x: v.x, y: v.y, path: v.path, expect: v.expect, seen: v.seen, lastHit: v.lastHit, job: v.job };
  try {
    v.x = 600; v.y = 300; v.path = Array.from({ length: 12 }, (_, i) => ({ x: 600 - 25 * (i + 1), y: 300 }));
    v.expect = { list: [] }; v.seen = []; v.lastHit = null; v.job = 'RESERVE'; v.pace = null; brief(calm);
    assert.equal(sim.paceVehicle(v).how, 'fighting', v.pace.why);
    /* one of ALPHA's men, with a launcher, 270 m up its route and in its crew's sight */
    const at = men[men.length - 1], weapon = at.weapon, spot = { x: at.x, y: at.y };
    at.x = 330; at.y = 300; at.weapon = 'AT'; v.seen = [at.id]; v.pace = null;
    try {
      assert.equal(sim.paceVehicle(v).how, 'creep', v.pace.why); assert.match(v.pace.why, /in sight, 270 m west/);
      v.lastHit = { time: sim.time };
      assert.equal(sim.paceVehicle(v).how, 'fast', 'hit: ' + v.pace.why); assert.match(v.pace.why, /under fire/);
    } finally { at.weapon = weapon; at.x = spot.x; at.y = spot.y; }
  } finally { Object.assign(v, was); v.pace = null; away(); }
});

test('together: a man well ahead of the rear man goes no faster than him; switched off, as fast as his legs', () => {
  const rear = men[men.length - 1], fore = men.find((u) => u !== lead && u !== rear), drill = sec.drill;
  /* every man 5 m short of his place in the wedge, east, and the rear man 40 m short of his: strung out, the man ahead
     past the slack by 25 m, so held to half the rear man's pace (1 m/s here); his legs alone would take him past it */
  const go = (model) => {
    PC.on = model; place(); sec.drill = 'TRAVEL';
    for (const u of men) { const k = u === rear ? 40 : 5; u.slot = { x: u.x + k, y: u.y, posture: 'move', pace: 'walk', face: { x: u.x + k + 30, y: u.y } }; }
    rear._V = 1;
    sim.publishPlan(sec, men);
    fore.path = [{ x: fore.x + 20, y: fore.y }]; fore._vx = 0; fore._vy = 0; fore._lx = fore.x; fore._ly = fore.y;
    let top = 0;
    for (let i = 0; i < 15; i++) { sim.moveMan(fore, 0.1); top = Math.max(top, Math.hypot(fore._vx, fore._vy)); }
    return top;
  };
  try {
    const held = go(true), free = go(false);
    assert.ok(held <= 0.55, 'on: at most half the rear man\'s pace, ' + held.toFixed(2) + ' m/s');
    assert.ok(free > held + 0.2, 'off: as fast as his legs, ' + free.toFixed(2) + ' against ' + held.toFixed(2) + ' m/s');
  } finally { PC.on = true; sec.drill = drill; for (const u of men) { u.slot = null; u.path = []; } }
});

test('switched off, nothing is decided', () => {
  PC.on = false;
  try { place(); told(200); assert.equal(sim.paceHow(sec, men, null, task()), null); assert.equal(sim.paceReport(sec), null); }
  finally { PC.on = true; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
