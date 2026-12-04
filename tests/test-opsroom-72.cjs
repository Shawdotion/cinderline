/* The ops room 7.2: shapes and directions. The board a headquarters' screens read (ops-board.js) carries the company's
   picture with each report's age, the sections as their SITREPs had them, the radio in order and only what is new since
   the page last asked, a helmet, and the ground once; and reading it, as often as the page does, leaves the battle
   exactly as it would have been. index.html loads the board with the battle and the room after the places.
   node tests/test-opsroom-72.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
const html = fs.readFileSync(base + 'index.html', 'utf8');
for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
const S = CinderSim.Simulation;

const SETTINGS = { mode: 'skirmish', mapSize: 240, squads: 6, environment: 'woodland', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR',
  fires: 'off', drones: 1, armour: 'none', transport: 'none', fireSupport: 'none', factions: ['coalition', 'federation'] };
function battle(seed) { const keep = S.settings; try { S.settings = JSON.parse(JSON.stringify(SETTINGS)); const s = new S(seed); s.setAutoplay(true); return s; } finally { S.settings = keep; } }
const digest = (s) => s.units.map((u) => [u.id, u.x.toFixed(6), u.y.toFixed(6), u.hp, u.alive ? 1 : 0].join(',')).join(';');

const tests = [];
const test = (n, f) => tests.push([n, f]);

/* One battle read twice a second for 60 s, as the page reads it; its twin never read. */
const a = battle(5), b = battle(5);
let first = null, since = -1, newer = [];
for (let i = 1; i <= 60 * 60; i++) {
  a.step(1 / 60); b.step(1 / 60);
  if (i % 30 === 0) {
    const r = a.opsBoard({ team: 0, since, ground: !first });
    if (!first) first = r;
    if (r.radio.length) { newer.push(r.radio); since = r.radio[r.radio.length - 1].id; }
  }
}
const last = a.opsBoard({ team: 0 });

test('reading the board never changes the battle', () => {
  assert.equal(digest(a), digest(b));
});

test('the ground comes once, with buildings, roads and trees on the map', () => {
  const g = first.ground;
  assert.ok(g && g.w > 0 && g.h > 0);
  assert.ok(g.trees.length > 0 && g.roads.length > 0, 'a woodland map has trees and roads');
  assert.equal(last.ground, null, 'only when asked');
});

test('the picture is reports with ages, and the sections their SITREPs', () => {
  assert.ok(last.picture.length > 0, 'a minute in, the company has reports');
  for (const r of last.picture) { assert.ok(r.age >= 0 && r.age <= 70, 'no report older than the picture keeps'); assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y)); }
  const reported = last.sections.filter((s) => s.report);
  assert.ok(reported.length >= 3, 'most sections have reported');
  for (const s of reported) { assert.ok(s.report.age >= 0); assert.ok(s.report.men >= s.report.wounded); assert.ok(s.call); }
});

test('the radio comes in order, and a read since a serial brings only newer traffic', () => {
  const all = newer.flat();
  assert.ok(all.length > 5, 'a minute of a company fight is not silent');
  for (let i = 1; i < all.length; i++) assert.ok(all[i].id > all[i - 1].id, 'never twice, never out of order');
  const tail = a.opsBoard({ since: all[all.length - 1].id }).radio;
  for (const m of tail) assert.ok(m.id > all[all.length - 1].id);
});

test('the helmet is a man of ours, and a man asked for is the man shown', () => {
  const h = last.helmet;
  assert.ok(h && a.unitById(h.id).team === 0);
  const other = a.units.find((u) => u.team === 0 && u.alive && u.id !== h.id);
  assert.equal(a.opsBoard({ follow: other.id }).helmet.id, other.id);
  const theirs = a.units.find((u) => u.team === 1);
  assert.notEqual(a.opsBoard({ follow: theirs.id }).helmet.id, theirs.id, 'never one of theirs');
});

test('index.html loads the board with the battle and the room after the places', () => {
  const order = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(order.indexOf('ops-board.js') >= 0 && order.indexOf('ops-board.js') < order.indexOf('portraits.js'));
  assert.ok(order.indexOf('ops-room.js') > order.indexOf('places-ui.js'));
});

let ok = 0;
for (const [n, f] of tests) { try { f(); ok++; console.log('ok   ' + n); } catch (e) { console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(ok + ' of ' + tests.length + ' passed');
process.exitCode = ok === tests.length ? 0 : 1;
