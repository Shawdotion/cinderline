/* Crews by name 7.355: shape and direction, on a small battle with armour and carriers and its ghost laid every diff
   (tools/audit/ghost-cost.cjs measures the base: the vehicles' part of the diff 1.6 ms a step before, 0.6 after).
   - a vehicle's crew is a roll kept by each man's id; its chassis is read in part at the paces the page needs
   - a crewman is one record on the ghost wherever he is held (his soldier's person); a chassis's ground scratch never goes
   - a man out of the middle of a crew leaves the ghost's crew the battle's, man by man, each the ghost's same record
   - his seat's state comes the next step; his person's records (his skills, his practice) once a second
   - a sleeping chassis is looked at once a second; woken, what the drawing reads of it comes the step it wakes
   - after the slowest pace the ghost's vehicles equal the battle's in every field the dump holds
   The changes to the crews and the bodies are made here by hand where the battle would make them: a test bed, no step.
   node tests/test-crewsbyname-7355.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, GH = S.ghostModel;
let n = 0;
const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

const CASE = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'],
  environment: 'woodland', mode: 'skirmish', mapSize: 360, squads: 2, armour: 'full', transport: 'seeded', fireSupport: 'off' };
const make = () => { S.settings = JSON.parse(JSON.stringify(CASE)); const s = new S(7355); s.setAutoplay(true); return s; };
const A = make(), B = make();
const dt = A.stepSeconds || 1 / 60, RK = Math.round(1 / dt);   // a second, in steps
/* the battle stepped (its bodies and its crews' soldiers made), its ghost laid each step; any chassis's ground scratch
   sent in that time noted (gnd: it is the ghost's own, {$keep}) */
let gndSent = 0;
const gnds = (o) => { if (o && typeof o === 'object') for (const k in o) { if (k === 'gnd' && !(o[k] && o[k].$keep === 1)) gndSent++; gnds(o[k]); } };
for (let i = 0; i < 90; i++) { A.step(dt); const D = A.ghostDiff(); gnds(D.mem.vehicles); B.ghostApply(structuredClone(D)); }
/* then only diffs: what changes is what the test changes */
const pass = (k, each) => { const out = []; for (let i = 0; i < k; i++) { if (each) each(i); const D = A.ghostDiff(); out.push(JSON.stringify(D.mem.vehicles || null)); B.ghostApply(structuredClone(D)); } return out; };
const ghostOf = (v) => B.vehicles.find((x) => x.id === v.id);

test('A vehicle\'s crew is a roll kept by each man\'s id, his person slow; its chassis is read at the paces the page needs', () => {
  const V = GH.members.vehicles;
  assert.equal(V.how, 'fleet');
  assert.equal(V.fields.crew.how, 'roll'); assert.equal(V.fields.crew.key, 'id');
  for (const f of ['talent', 'skills', 'practice', 'journal', 'personRef']) assert(V.fields.crew.slowSet.has(f), f + ' is his person\'s, once a second');
  for (const f of ['station', 'condition', 'dismounted', 'ride', 'look']) assert(!V.fields.crew.slowSet.has(f), f + ' is drawn, every step');
  assert.equal(V.fields._ch.how, 'paced'); assert.equal(V.fields._ch.still, 'asleep');
  assert('wheels' in V.fields._ch.stepS && 'asleep' in V.fields._ch.stepS, 'what the drawing reads of a body, every step');
  assert('eng' in V.fields._ch.tenthS && 'grips' in V.fields._ch.secondS);
});

test('A crewman is one record on the ghost wherever he is held, and a chassis\'s ground scratch is never sent', () => {
  let persons = 0;
  for (const a of A.vehicles) for (const c of a.crew || []) {
    const u = c.unitId != null ? A.units[c.unitId] : null; if (!u || u.person !== c) continue;
    persons++;
    const g = B.vehicles.find((x) => x.id === a.id).crew.find((x) => x.id === c.id);
    assert.equal(B.units[c.unitId].person, g, c.id + ' is his soldier\'s person on the ghost too, not a second record');
  }
  assert(persons > 0, 'a crewman who is his soldier\'s person (crewmen.ts)');
  assert.equal(gndSent, 0, 'a chassis\'s ground scratch (gnd) went with its first sight');
  assert(A.vehicles.some((x) => x._ch && x._ch.gnd), 'the battle\'s bodies have their scratch');
});

const v = A.vehicles.find((x) => (x.crew || []).length >= 3);
test('A man out of the middle of a crew leaves the ghost\'s crew the battle\'s, man by man, each the ghost\'s same record', () => {
  assert(v, 'a vehicle with a crew of three or more');
  pass(1);
  const had = new Map(ghostOf(v).crew.map((c) => [c.id, c]));
  const out = v.crew[0];
  v.crew = v.crew.filter((c) => c !== out);   // as boarding.ts lets a man out: the list made again without him
  pass(1);
  assert.deepEqual(ghostOf(v).crew.map((c) => c.id), v.crew.map((c) => c.id));
  for (const c of ghostOf(v).crew) assert.equal(c, had.get(c.id), c.id + ' is the ghost\'s same record, not the man before him\'s');
  assert.equal(ghostOf(v).crew[0].station, v.crew[0].station);
  v.crew = [...v.crew, out];   // and back in, at the end (embark.ts)
  pass(1);
  assert.deepEqual(ghostOf(v).crew.map((c) => c.id), v.crew.map((c) => c.id));
});

test('His seat\'s state comes the next step; his person\'s records once a second', () => {
  const c = v.crew[0], slow = ['practice', 'skills', 'talent'].find((f) => c[f] && typeof c[f] === 'object');
  assert(slow, 'a crewman carries his person\'s records');
  const k = Object.keys(c[slow])[0];
  const sent = pass(RK, (i) => { c.condition = i % 2 ? 'Able' : 'Wounded'; c[slow][k] = 1000 + i; });
  const gc = ghostOf(v).crew.find((x) => x.id === c.id);
  assert.equal(gc.condition, c.condition);
  const withSeat = sent.filter((s) => s.includes('"condition"')).length, withPerson = sent.filter((s) => s.includes('"' + slow + '"')).length;
  assert.equal(withSeat, RK, 'his condition every step');
  assert(withPerson >= 1 && withPerson <= 2, 'his ' + slow + ' in ' + withPerson + ' of ' + RK + ' steps');
  pass(RK);
  assert.equal(gc[slow][k], c[slow][k]);
});

test('A sleeping chassis is looked at once a second; woken, what the drawing reads of it comes the step it wakes', () => {
  const s = A.vehicles.find((x) => x._ch && x._ch.asleep && x._ch.wheels && x._ch.wheels.length);
  assert(s, 'a body asleep');
  const W = s._ch.wheels[0];
  const sent = pass(RK, (i) => { W.slip = 0.001 * (i + 1); });
  const looks = sent.filter((x) => x.includes('"slip"')).length;
  assert(looks >= 1 && looks <= 2, 'asleep: its wheels looked at ' + looks + ' times in ' + RK + ' steps');
  s._ch.asleep = false; W.slip = 0.25;
  pass(1);
  assert.equal(ghostOf(s)._ch.asleep, false); assert.equal(ghostOf(s)._ch.wheels[0].slip, 0.25);
  s._ch.asleep = true;
});

test('After the slowest pace the ghost\'s vehicles equal the battle\'s in every field the dump holds', () => {
  pass(2 * RK);
  const d = S.ghostCompare(A.ghostDump(2), B.ghostDump(2), 20, true).filter((x) => x[0] === 'member' && /^vehicles\b/.test(String(x[1])));
  assert.deepEqual(d, []);
});

console.log(n + ' passed');
