/* How to carry anything 7.220: a man looks a thing of any shape over and works out how it is carried, and by how many.
   Shape and direction:
   - the plan: a box with a handle over its middle goes in one hand, a long light pole to one man, a 125 kg log to a team
     of three or more, a 750 kg steel slab to nobody (said so); two men's shares add to its weight and turn it about its
     middle not at all (the lever's law)
   - one man takes a shape up on his plan's holds and carries it to its place; his hands are on those holds
   - a team carries a log to its place on flat ground: up on the call, careful pace, down together, nobody's hold torn
   - a thin pole in one man's hands is held still about its own length (the turn spring on its own axes)
   node tests/test-grasp-7220.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TH = CinderThings.model, GP = S.graspModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
/* a sandbox on bare ground, nobody else in it, `k` riflemen in a row facing north */
function yard(k) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', season: 'spring', atlas: false, squads: 2, mapSize: 240, drones: 0 };
  const s = new S(741);
  for (const w of s.units) { w.alive = false; w.editorRemoved = true; w.withdrawnOff = true; w.path = []; }
  const X = Math.round(s.map.w * 0.5), Y = Math.round(s.map.h * 0.35);
  for (let i = 0; i < k; i++) s.sandboxApply({ kind: 'RIFLE', x: X + (i - k / 2 + 0.5) * 1.6, y: Y, team: 0, count: 1, stance: 'auto', behavior: 'hold', rotation: 90 });
  const men = s.units.filter(w => w.alive && !w.editorRemoved);
  for (let i = 0; i < 20; i++) s.step(dt);
  return { s, men, X, Y };
}
const shape = (s, parts, mat, at, label) => s.thingAdd('hull', at, { parts, density: TH.density[mat], mat, label });
const run = (s, secs, f) => { for (let i = 0; i < secs * 30; i++) { s.step(dt); if (s.result) { s.result = null; s.endReason = null; } if (f && f()) return true; } return false; };

test('he looks it over: one hand, one man, a team, nobody; the shares by the lever', () => {
  const { s, X, Y } = yard(1);
  const handled = shape(s, [{ c: [0, 0, 0], h: [0.25, 0.12, 0.15], fill: 0.2 }, { c: [0, 0, 0.232], h: [0.12, 0.012, 0.012] }, { c: [-0.11, 0, 0.185], h: [0.012, 0.012, 0.035] }, { c: [0.11, 0, 0.185], h: [0.012, 0.012, 0.035] }], 'wood', { x: X - 4, y: Y + 5 }, 'Box with a handle');
  const pole = shape(s, [{ c: [0, 0, 0], r: 0.03, hz: 1.5, axis: 'x' }], 'wood', { x: X - 1, y: Y + 5 }, 'Pole');
  const log = shape(s, [{ c: [0, 0, 0], r: 0.16, hz: 1.3, axis: 'x' }], 'wood', { x: X + 3, y: Y + 5 }, 'Log');
  const slab = shape(s, [{ c: [0, 0, 0], h: [0.6, 0.4, 0.05] }], 'steel', { x: X + 7, y: Y + 5 }, 'Slab');
  const angle = shape(s, [{ c: [0, 0, 0], h: [0.6, 0.06, 0.06] }, { c: [0.54, 0.46, 0], h: [0.06, 0.4, 0.06] }], 'wood', { x: X + 2, y: Y + 9 }, 'Angle');
  run(s, 1);
  const P = t => S.carryPlan(s, t);
  const ph = P(handled), pp = P(pole), pl = P(log), ps = P(slab), pa = P(angle);
  console.log('  ' + [ph, pp, pl, ps, pa].map(q => q.words).join('\n  '));
  assert.equal(ph.n, 1); assert.equal(ph.mode, 'hand', 'a box with a handle over its middle: in one hand');
  assert.equal(pp.n, 1, 'a long light pole: one man');
  assert.ok(pl.n >= 3, 'a ' + Math.round(log.m) + ' kg log: three or more');
  assert.equal(ps.n, 0, 'a ' + Math.round(slab.m) + ' kg steel slab: nobody'); assert.ok(/more than|wants/.test(ps.words));
  /* the team's shares: their sum is its weight, and their turn about its middle is nothing */
  const team = pl.stations, sum = team.reduce((a, q) => a + q.share, 0);
  let mx = 0, my = 0;
  for (const q of team) { const g = GP.meanOf(q.acts || q.grips); mx += q.share * g[0]; my += q.share * g[1]; }
  assert.ok(Math.abs(sum - log.m) < 0.5, 'shares add to its weight: ' + sum.toFixed(1) + ' of ' + log.m.toFixed(1));
  assert.ok(Math.hypot(mx, my) / log.m < 0.03, 'and turn it about its middle not at all: ' + Math.hypot(mx, my).toFixed(2) + ' kg m');
});

test('one man takes a shape up on his holds and carries it to its place', () => {
  const { s, men, X, Y } = yard(1), u = men[0];
  const drum = shape(s, [{ c: [0, 0, 0], r: 0.28, hz: 0.42, axis: 'z', fill: 0.013 }], 'steel', { x: X + 1, y: Y + 5 }, 'Drum');
  run(s, 1);
  const to = { x: X + 1, y: Y + 12 };
  assert.ok(s.haulStart(u, drum, to, 'test'), 'he can carry it alone: ' + S.carryPlan(s, drum, [u], u).words);
  let onHolds = Infinity;
  const done = run(s, 60, () => {
    if (u.carry && u.carry.t === drum && !u.hands) {
      const R = S.thingGripAt(drum, 'R', u.x, u.y, u.angle || 0), st = drum.plan.stations[0];
      onHolds = Math.min(onHolds, ...st.grips.map(g => { const w = GP.worldOf(drum, g); return Math.hypot(w[0] - R.x, w[1] - R.y, w[2] - R.z); }));
    }
    return !u.haul;
  });
  const d = Math.hypot(drum.px - to.x, drum.py - to.y);
  console.log('  ' + drum.plan.words + '; his right hand ' + onHolds.toFixed(3) + ' m from a hold; set down ' + d.toFixed(2) + ' m from its place');
  assert.ok(done, 'the haul ends');
  assert.ok(onHolds < 0.01, 'his hand on a hold of the plan');
  assert.ok(d < 0.8, 'set down at its place: ' + d.toFixed(2));
});

test('a team carries a log to its place: up together, down together, nobody torn', () => {
  const { s, men, X, Y } = yard(6);
  const log = shape(s, [{ c: [0, 0, 0], r: 0.16, hz: 1.3, axis: 'x' }], 'wood', { x: X, y: Y + 5, yaw: 0.3 }, 'Log');
  run(s, 1);
  const P = S.carryPlan(s, log, men), torn0 = GP.stats.torn;
  const J = s.teamCarryTo(men.slice(0, P.n), log, { x: X, y: Y + 14 }, P);
  assert.ok(J, 'the team takes it: ' + P.words);
  let maxF = 0, maxUp = 0;
  run(s, 120, () => {
    for (const m of J.men) if (m.u.carry) maxF = Math.max(maxF, Math.hypot(m.u.carry.fhx || 0, m.u.carry.fhy || 0));
    maxUp = Math.max(maxUp, log.pz - s.heightAt(log.px, log.py));
    return GP.jobsOf(s).indexOf(J) < 0;
  });
  const d = Math.hypot(log.px - X, log.py - Y - 14);
  console.log('  ' + P.words + '; carried ' + d.toFixed(2) + ' m from its place, up to ' + maxUp.toFixed(2) + ' m, the hardest pull at a man\'s hands ' + maxF.toFixed(0) + ' N');
  assert.ok(GP.jobsOf(s).indexOf(J) < 0, 'the job is done');
  assert.ok(maxUp > 0.5, 'it was lifted');
  assert.ok(d < 0.6, 'set down at its place: ' + d.toFixed(2));
  assert.equal(GP.stats.torn - torn0, 0, 'nobody\'s hold torn');
});

test('a thin pole in one man\'s hands is held still about its length', () => {
  const { s, men, X, Y } = yard(1), u = men[0];
  const pole = shape(s, [{ c: [0, 0, 0], r: 0.025, hz: 1.4, axis: 'x' }], 'wood', { x: X + 1, y: Y + 4 }, 'Pole');
  run(s, 1);
  assert.ok(s.haulStart(u, pole, { x: X + 1, y: Y + 12 }, 'test'));
  /* its turn about its own length (things.ts keeps a thing's turn in its own axes: x is the pole's length); its swing round
     to lie along his walk as he lifts it is a turn about the upright, and is his */
  let rollMax = 0, wMax = 0;
  run(s, 60, () => { if (pole.held === u) { rollMax = Math.max(rollMax, Math.abs(pole.wx)); wMax = Math.max(wMax, Math.hypot(pole.wx, pole.wy, pole.wz)); } return !u.haul; });
  console.log('  ' + pole.plan.words + '; its fastest turn about its length in his hands ' + rollMax.toFixed(2) + ' rad/s (any way ' + wMax.toFixed(2) + ')');
  assert.ok(rollMax < 2, 'no spin about its length: ' + rollMax.toFixed(2) + ' rad/s (the mean-weight damper spun one at 80)');
});

test('the sandbox\'s carry yard: each shape carried to its place by as many as it wants, or left and said why', () => {
  const w = 240, h = 170, x0 = 120, y0 = 60, acts = [];
  for (let i = 0; i < 8; i++) acts.push({ kind: 'RIFLE', team: 0, count: 1, x: x0 + (i - 3.5) * 1.6, y: y0, behavior: 'hold', stance: 'stand', rotation: 90 });
  for (let i = 0; i < 12; i++) acts.push({ kind: 'thing:shape', count: 1, x: x0 + (i % 6 - 2.5) * 3.2, y: y0 + 6 + Math.floor(i / 6) * 3.4, rotation: (i * 45) % 180 });
  acts.push({ kind: 'yard', x: x0, y: y0 + 7, rotation: 90 });
  const s = S.fromSandboxBlueprint({ version: 1, seed: 7, mapSize: w, environment: 'barren', actions: acts });
  assert.ok(s.yard && s.yard.jobs.length === 12 && s.yard.men.length === 8, 'the yard: eight men, twelve shapes');
  const torn0 = GP.stats.torn;
  /* (Struggle 7.236) a load past what its men carry without straining is carried slower and set down to rest on the way */
  run(s, 400, () => s.yard.done);
  const by = {}; for (const q of s.yard.jobs) { const k = q.state === 'none' ? 'left: ' + q.words : q.state; by[k] = (by[k] || 0) + 1; }
  const modes = {}; for (const q of s.yard.jobs) if (q.state === 'there') { const k = q.by.length + ' ' + (q.t.plan ? q.t.plan.mode : ''); modes[k] = (modes[k] || 0) + 1; }
  console.log('  after ' + s.time.toFixed(0) + ' s: ' + JSON.stringify(by) + '; carried ' + JSON.stringify(modes));
  assert.ok(s.yard.done, 'the yard is done');
  for (const q of s.yard.jobs) assert.ok(q.state === 'there' || (q.state === 'none' && /heavy|wants|hold/.test(q.words)), q.t.label + ': ' + q.state + ' ' + q.words);
  assert.ok(Object.keys(modes).some(k => k[0] === '1') && Object.keys(modes).some(k => +k[0] >= 2), 'one man and teams both');
  assert.equal(GP.stats.torn - torn0, 0, 'nobody\'s hold torn');
});

console.log(n + ' passed');
