/* The command room 7.9.6: shapes and directions. An order from the post goes the way a headquarters' order goes: ZERO
   calls SUNRAY on the battalion net, he answers, gives it to the section down his own net, and the section's leader
   acknowledges it; with SUNRAY's set dead nobody answers and nothing reaches the section. You, at the base, are one man of
   your own, out of fighting order, with the same body every visit, and a man walked by hand comes up to a table and a
   wall rather than stopping a body's length short, and goes along them. index.html loads the post with the battle and
   you after the places, and the battle worker takes the post's orders.
   node tests/test-room-796.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
const html = fs.readFileSync(base + 'index.html', 'utf8');
for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, C = globalThis.CinderCampaign;

const SETTINGS = { mode: 'skirmish', mapSize: 360, squads: 12, environment: 'woodland', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR',
  lighting: 'natural', fires: 'off', drones: 1, armour: 'auto', transport: 'seeded', fireSupport: 'combined', factions: ['coalition', 'federation'] };
function battle(seed) { const keep = S.settings; try { S.settings = JSON.parse(JSON.stringify(SETTINGS)); const s = new S(seed); s.setAutoplay(true); return s; } finally { S.settings = keep; } }
const run = (s, sec) => { const h = s.stepSeconds || 1 / 30; for (let t = 0; t < sec; t += h) s.step(h); };

const tests = [];
const test = (n, f) => tests.push([n, f]);

test('an order from the post: ZERO calls, SUNRAY answers and passes it on, the section says WILCO', () => {
  const s = battle(7);
  run(s, 20);
  const node = Object.values(s.commandNet.squads).find((n) => n.team === 0 && n.key === 'BRAVO');
  const leader = s.unitById(node.leader);
  const o = s.postOrder(0, 'BRAVO', 'move', { x: leader.x + 40, y: leader.y - 30 });
  const states = [];
  for (let t = 0; t < 60 && !['wilco', 'no answer', 'lost', 'overtaken'].includes(o.state); t += .5) { run(s, .5); if (states[states.length - 1] !== o.state) states.push(o.state); }
  assert.deepEqual(states, ['calling', 'answered', 'sent', 'wilco'], 'each step in its turn');
  assert.ok(o.answered > o.issued && o.sent > o.answered && o.wilco >= o.sent, 'and in time order');
  const net = s.radioLog.filter((m) => m.net === 'BATTALION');
  assert.ok(net.some((m) => m.fromCall === 'ZERO' && /THIS IS ZERO/.test(m.text)) && net.some((m) => /THIS IS \w+ SUNRAY, ROGER/.test(m.text)), 'both heard on the battalion net');
  assert.equal(node.order.task, o.task, 'the section works the post\'s task');
  const board = s.opsBoard({ team: 0 });
  assert.equal(board.orders[board.orders.length - 1].state, 'wilco', 'and the plot table is told');
});

test('with SUNRAY\'s set dead nobody answers, and nothing reaches the section', () => {
  /* Killing him is not enough: the battle hands command to the next man the same second (ai-net.js), and he answers. */
  const s = battle(7);
  run(s, 20);
  const cdr = s.companyCommander(0);
  cdr.radioBattery = 0;   // a flat battery (the net hands every commander a set each second, ai-net.js, so the set is never gone)
  const key = Object.values(s.commandNet.squads).find((n) => n.team === 0 && n.leader !== cdr.id && s.unitById(n.leader) && s.unitById(n.leader).alive).key;
  /* the battalion net's lines, taken as they are made: the log keeps a battle's last 240, and here that is just about the
     minute (In turn 7.412: with more of them heard, the post's first call had gone from it) */
  const net = [], ask = s.transmit;
  s.transmit = function () { const r = ask.apply(this, arguments); if (r && r.net === 'BATTALION') net.push(r); return r; };
  const o = s.postOrder(0, key, 'hold', null);
  run(s, 60);
  assert.equal(s.companyCommander(0), cdr, 'still in command, only deaf to the battalion net');
  assert.equal(o.state, 'no answer');
  assert.equal(o.calls, S.postModel.calls, 'ZERO called as often as it would');
  /* nothing from the post: it sent no task, and the section works none marked as the post's (post.ts t.from). Its own
     company may give it an order again in a minute of fighting: on Lie of the land's ground it gave BRAVO its reserve
     task afresh, the same task in a new order, which the order's identity counted as something reaching the section. */
  const now = s.commandNet.squads[key].order;
  assert.ok(o.task === null && !(now && now.task && now.task.from === 'post'), 'no order reached the section');
  assert.equal(net.length, S.postModel.calls, 'three calls, and no answer on the net');
});

/* The base, as the campaign opens it. */
function base1(seed) { const c = C.newCampaign({ seed: 11, strength: 64 }); S.settings = C.placeSettings(c, 'base', { hour: 10 }); const s = new S(seed); s.setAutoplay(true); run(s, 1); return s; }

test('you at the base: one man of your own, out of fighting order, the same body every visit', () => {
  const rec = { name: 'Test Name', rank: 'Maj', seed: 4242 };
  const a = base1(4949), b = base1(5151);
  const people = a.placeReport().people.length;
  /* (the airbase 7.23: the compound stands at its origin on the field's map, and every figure of it is from there) */
  const O = a.place.origin || { x: 0, y: 0 };
  const u = a.placeYou(rec, { x: O.x + 16, y: O.y + 16.6 }, -Math.PI / 2), v = b.placeYou(rec, { x: O.x + 30, y: O.y + 30 }, 0);
  assert.equal(a.placeYou(rec, { x: O.x + 40, y: O.y + 40 }, 0), u, 'one of you at a time');
  assert.equal(a.ensurePerson(u).name, 'Test Name');
  assert.ok(u.routine.unarmed && u.routine.dress === 'barracks', 'no rifle, no webbing');
  assert.equal(a.bodyOf(u).stature, b.bodyOf(v).stature, 'your height is yours, wherever you come');
  assert.equal(a.placeReport().people.length, people, 'you are not one of the staff');
  run(a, 3);
  assert.ok(Math.hypot(u.x - O.x - 16, u.y - O.y - 16.6) < .05, 'left alone you stand where you were put');
});

test('a man walked by hand comes up to the table and the wall, and goes along them', () => {
  const s = base1(4949);
  const O = s.place.origin || { x: 0, y: 0 };
  const u = s.placeYou({ name: 'Test', seed: 1 }, { x: O.x + 16, y: O.y + 16.6 }, -Math.PI / 2);
  s.possess(u);
  const walk = (dx, dy, sec) => { const h = 1 / 30; for (let t = 0; t < sec; t += h) { s.playerMove(u, dx, dy, 'walk'); s.playerAim(u, Math.atan2(dy, dx), 0, false); s.step(h); } };
  walk(0, -1, 6);
  assert.ok(u.y - O.y < 11.7 && u.y - O.y > 11.2, 'up to the table\'s edge (11.2), not a body\'s length short: ' + (u.y - O.y).toFixed(2));
  walk(-1, 0, 12);
  assert.ok(u.x - O.x < 6.8, 'along the table and up to the west wall (6): ' + (u.x - O.x).toFixed(2));
});

test('index.html loads the post with the battle and you after the places; the worker takes the post\'s orders', () => {
  const order = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(order.indexOf('post.js') > order.indexOf('ops-board.js') && order.indexOf('post.js') < order.indexOf('portraits.js'));
  assert.ok(order.indexOf('you.js') > order.indexOf('places-ui.js') && order.indexOf('you.js') < order.indexOf('ops-room.js'));
  assert.match(fs.readFileSync(base + 'battle-worker.js', 'utf8'), /CALLS = new Set\(\[[^\]]*'postOrder'/);
});

let ok = 0;
for (const [n, f] of tests) { try { f(); ok++; console.log('ok   ' + n); } catch (e) { console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(ok + ' of ' + tests.length + ' passed');
process.exitCode = ok === tests.length ? 0 : 1;
