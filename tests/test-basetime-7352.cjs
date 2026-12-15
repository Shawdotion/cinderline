/* The base in real time 7.352: shape and direction, on a small battle given a place of its own (the base itself is
   1.3 GB and a minute to set up; tools/audit/ghost-cost.cjs measures it).
   - a place's people and stations are lists kept by their own keys (GH.rolls) and sent by the 'roll' policy; the
     place keeps its fields policy without its walkers' grids, and the field (airbase) is sent field by field
   - a person is sent by reference wherever else the battle holds him: the field's men on the ghost are the place's
     people, not copies of them, and his marching body, which lists its men (each naming the body), is not unrolled
   - what the page reads of a person comes within a tenth of a second; what it never reads, within a second
   - a man's new station is his new station on the ghost, not his old one renamed
   - a person who joins or leaves the place joins or leaves its list on the ghost
   - the fields a place, its battalion and a helicopter hang on a man are declared, so the base's men keep one layout
   node tests/test-basetime-7352.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, GH = S.ghostModel;
let n = 0;
const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

const CASE = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'],
  environment: 'woodland', mode: 'skirmish', mapSize: 360, squads: 2, armour: 'off', transport: 'off', fireSupport: 'off' };
const make = () => { S.settings = JSON.parse(JSON.stringify(CASE)); const s = new S(7349); s.setAutoplay(true); return s; };
const A = make(), B = make();

/* A stand-in place in the shape places.ts and battalion.ts give the base: stations, people at them, a battalion
   record each naming the marching body he walks in, the body listing its men; and the field's rolls by trade
   (airbase.men) holding the same people again. A test bed only: no battle steps with it. */
const stations = [];
for (let i = 0; i < 8; i++) stations.push({ id: i, kind: i < 4 ? 'desk' : 'cot', pos: { x: 10 + i * 3, y: 20 }, busy: false });
const body = { kind: 'file', state: 'halted', men: [] };
const people = [];
for (let i = 0; i < 24; i++) {
  const p = { pid: 100 + i, name: 'Person ' + i, kind: 'staff', cell: 0, state: 'work', station: stations[i % 4], want: { doing: 'work', at: { x: 1, y: 2 } },
    fatigue: 0.1, hours: 8, trade: i % 2 ? 'ops' : 'stores', nightDuty: false, index: i, bn: { asleep: false, guard: false, meal: null, strag: false, body } };
  body.men.push(p); people.push(p);
}
const airbase = { men: { ops: people.filter((p) => p.trade === 'ops'), stores: people.filter((p) => p.trade === 'stores') }, stats: { sorties: 0 } };
A.place = { name: 'stand-in', people, stations };
A.airbase = airbase;
const dt = A.stepSeconds || 1 / 30, RP = Math.round(0.1 / dt), RK = Math.round(1 / dt);   // a tenth and a second, in steps
const pass = (k) => { let D; for (let i = 0; i < k; i++) { D = A.ghostDiff(); B.ghostApply(structuredClone(D)); } return D; };
const ghostOf = (pid) => B.place.people.find((p) => p.pid === pid);

test('A place\'s people and stations are rolls kept by their own keys; the place keeps its walkers\' grids out, the field goes field by field', () => {
  const pl = GH.members.place;
  assert.equal(pl.how, 'fields');
  assert(pl.skip.includes('navs'));
  assert.equal(pl.fields.people.how, 'roll'); assert.equal(pl.fields.people.key, 'pid');
  assert.equal(pl.fields.stations.how, 'roll'); assert.equal(pl.fields.stations.key, 'id');
  assert.equal(GH.rolls['place.people'], 'pid'); assert.equal(GH.rolls['place.stations'], 'id');
  assert(pl.fields.people.read.includes('state') && pl.fields.people.read.includes('station'), 'what the panels read of a person is read');
  assert.equal(GH.members.airbase.how, 'fields');
});

test('A person is sent by reference wherever else he is held: the field\'s men on the ghost are the place\'s people, his body not unrolled', () => {
  const D = pass(1);
  const text = JSON.stringify(D.mem.airbase);
  assert(text.includes('"$ref":100') || text.includes('"$ref":101'), 'the field names its men by their keys');
  assert(!text.includes('Person 3"'), 'the field\'s men are not copied');
  pass(RK);
  for (const p of B.airbase.men.ops) assert.equal(p, ghostOf(p.pid), 'one person on the ghost, held twice');
  const g = ghostOf(100);
  assert.equal(g.name, 'Person 0'); assert.equal(g.bn.body.state, 'halted');
  assert.equal(g.station, B.place.stations[0]);
});

test('What the page reads of a person comes within a tenth of a second; what it never reads, within a second', () => {
  const p = people[5];
  p.state = 'sleep'; p.bn.asleep = true; p.diary = ['woke at six'];
  pass(RP);
  assert.equal(ghostOf(p.pid).state, 'sleep'); assert.equal(ghostOf(p.pid).bn.asleep, true);
  pass(RK);
  assert.deepEqual(ghostOf(p.pid).diary, ['woke at six']);
});

test('A man\'s new station is his new station on the ghost, not his old one renamed', () => {
  const p = people[2];
  p.station = stations[6]; pass(RP);
  p.station = stations[7]; stations[7].busy = true; pass(RP);
  assert.equal(B.place.stations[6].id, 6); assert.equal(B.place.stations[7].id, 7);
  assert.equal(ghostOf(p.pid).station, B.place.stations[7]); assert.equal(B.place.stations[7].busy, true);
});

test('A person who joins or leaves the place joins or leaves its list on the ghost', () => {
  const q = { pid: 200, name: 'New hand', kind: 'staff', cell: 0, state: 'arrive', station: stations[1], want: null, fatigue: 0, hours: 0, trade: 'ops', nightDuty: false,
    index: 24, bn: { asleep: false, guard: false, meal: null, strag: false, body } };
  people.push(q); airbase.men.ops.push(q); pass(RP);
  assert.equal(ghostOf(200).name, 'New hand'); assert(B.airbase.men.ops.includes(ghostOf(200)), 'the field holds the new hand by reference');
  people.splice(people.indexOf(people[0]), 1); pass(RP);
  assert.equal(B.place.people.length, people.length); assert.equal(ghostOf(100), undefined);
});

test('The ghost\'s place and field equal the battle\'s at the end, and a quiet roll costs next to nothing to send', () => {
  pass(2 * RK);
  const d = S.ghostCompare(A.ghostDump(2), B.ghostDump(2), 20, true).filter((x) => /^(place|airbase)\b/.test(String(x[1])));
  assert.deepEqual(d, []);
  const quiet = pass(1);
  const sent = JSON.stringify(quiet.mem.place || {});
  assert(sent.length < 200, 'a step with nothing changed sends little of the place: ' + sent.slice(0, 200));
});

test('What a place, its battalion and a helicopter hang on a man is declared, so its men keep one layout', () => {
  const sh = S.soldierShape, all = new Set([...sh.fields, ...(sh.later || [])]);
  for (const f of ['placePid', 'campaignId', 'asleepInCot', 'lifeArms', 'rotorCrewOf', 'crewRole', 'rotorSeated']) assert(all.has(f), f + ' declared');
});

console.log(n + ' passed');
