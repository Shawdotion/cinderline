/* Carry home 7.130: a recovery task that ends with one of the team down on the field is not over until they have carried
   him out (extraction.js extractionHomeward, extractionHomewardStep; the carry is extractionOwnDown's, the medical
   model's drag or by hand). Shape and direction:
   - an end with a man of theirs down and men on their feet keeps the task open as HOMEWARD, and says so
   - he is carried by one of his own toward their edge, and is off the field with them
   - then the task ends with the result and words it was going to have, and the rest walk home as before
   - called off from outside, or with nobody of the team on his feet, the end is the end at once
   node tests/test-carryhome-7128.cjs   (TREE=<dir> for another tree: on 7.127 the first two fail) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, { dist, clamp } = CinderSim;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

/* A foot recovery on an empty field (the enemy taken off it: what is under test is the carry, not the fight round it),
   one of the team put down by a wound once they are on the ground, and the task ended from inside. */
function scene(result, opts = {}) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', fires: 'off', squads: 3,
    scenario: 'none', compactLayout: '', mapSize: 140, armour: 'none', fireSupport: 'none', district: 'classic' };
  const s = new S(opts.seed || 3132); for (let i = 0; i < 60; i++) s.step(1 / 30);
  for (const u of s.units) if (u.team === 1) { u.alive = false; u.editorRemoved = true; }
  const edge = s.extractionEdge();
  const man = s.units.filter(u => u.team === 0 && u.alive && !u.zombie)[0];
  man.x = clamp(edge.x + (s.map.w / 2 - edge.x) * .5, 6, s.map.w - 6); man.y = s.map.h * .5;
  s.addWound(man, 'legs', .5, 'fragment', null); man.incapacitated = true; man.alive = false; man.vitals.blood = .8; man.vitals.bleed = .0002;
  const task = s.beginExtraction(man, s.extractionDetachments()[0], 'foot');
  for (let i = 0; i < 120 * 30 && task.state !== 'MOVING'; i++) s.step(1 / 30);
  for (let i = 0; i < 25 * 30; i++) s.step(1 / 30);
  const ops = task.team.map(id => s.entity(id)).filter(u => u.alive && !u.mounted);
  const hit = ops[1];
  s.addWound(hit, 'legs', .35, 'fragment', null); hit.incapacitated = true; hit.alive = false;
  if (opts.allDown) for (const u of ops) { u.incapacitated = true; u.alive = false; }
  const at = { x: hit.x, y: hit.y }, exit = s.extractionExit(task, hit), from = Math.abs(hit.x - exit.x);
  s.closeTask(task, result, 'Ended for the check.');
  return { s, task, hit, at, exit, from };
}

test('An end with one of their own down keeps the task open, carrying him home', () => {
  const { task } = scene('ABORTED');
  assert(task.open, 'the task closed with a man of theirs down on the field');
  assert.equal(task.state, 'HOMEWARD');
  assert(task.narrative.some(x => /Not everybody is out: carrying .+ home/.test(x.line)), 'nobody said they were carrying him home');
});

test('He is carried out by his own, and then the task ends as it was going to', () => {
  const { s, task, hit, exit, from } = scene('ABORTED');
  let carriedBy = null, nearest = from;
  for (let i = 0; i < 600 * 30 && task.open; i++) {
    s.step(1 / 30);
    const b = hit.draggedBy ?? hit.carriedBy;
    if (b != null && task.team.includes(b)) carriedBy = b;
    if (!hit.extractedOff) nearest = Math.min(nearest, Math.abs(hit.x - exit.x));
  }
  assert(carriedBy != null, 'nobody of the team carried him');
  assert(hit.extractedOff || hit.lifted, 'he was not brought off the field (' + nearest.toFixed(1) + ' m from the edge at best, from ' + from.toFixed(1) + ')');
  assert(!task.open, 'the task never ended');
  assert.equal(task.result, 'ABORTED');
  assert.equal(s.extraction.history[0].note, 'Ended for the check.');
});

test('Called off, or with nobody on his feet, the end is the end at once', () => {
  const a = scene('CANCELLED');
  assert(!a.task.open && !a.task.homeward, 'a task called off waited to carry him');
  const b = scene('ABORTED', { allDown: true });
  assert(!b.task.open && !b.task.homeward, 'a task with nobody on his feet waited');
});

console.log(n + ' passed');
