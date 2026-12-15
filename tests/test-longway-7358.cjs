/* The long way down 7.358: shape and direction. Thin air and its bottle, a man across two conductors of a line, a stick
   dropped along a line, a vehicle on its platform, a high opening's release point up the wind, and two things the
   page asked of the battle that changed it.  node tests/test-longway-7358.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, AIR = S.airborneModel;
let n = 0; const t0 = Date.now(); const test = (name, f) => { f(); console.log('ok   ' + name); n++; };
const BASE = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'summer', squads: 2, mapSize: 1000, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, airborneHeld: 16, airborneHeldB: 0 };
const battle = (seed, more) => { S.settings = JSON.parse(JSON.stringify({ ...BASE, ...(more || {}) })); const s = new S(seed); s.setAutoplay(true); s.step(1 / 30); return s; };
const calm = (s, w) => { s.wind = s.wind || { x: 0, y: 0 }; s.wind.x = w || .001; s.wind.y = 0; s.wind.speed = Math.abs(w); s.wind.gust = 0; s.wind.dir = 0; };
const man = (s) => s.units.find((u) => u.alive && !u.vehicle);

test('Thin air: the higher, the sooner a man is no use; on his bottle he takes none of it, and off it he is put out', () => {
  const T = [4500, 6000, 7600, 9000].map((h) => S.thinAirAt(h));
  assert.ok(T.every((v, i) => !i || v < T[i - 1]), 'time of useful consciousness falls with height: ' + T.map((v) => Math.round(v) + ' s').join(', '));
  const s = battle(23), u = man(s), v = s.units.filter((m) => m.alive && !m.vehicle)[1];
  u.oxygen = { left: 1200 }; v.oxygen = { left: 0 };
  for (let i = 0; i < 1200; i++) { s.thinAir(u, 7600, .5); s.thinAir(v, 7600, .5); }
  assert.equal(u.hypoxia, 0, 'on oxygen at 7,600 m: no dose');
  assert.ok(v.hypoxia >= S.thinAirModel.out && v.incapacitated, 'off it for ten minutes at 7,600 m: out (' + v.hypoxia.toFixed(2) + ')');
});

test('A man across two phases of a line takes the current between them; through his legs it misses his heart more', () => {
  const s = battle(23), u = man(s), V = Math.sqrt(3) * 6350;
  const arms = s.mainsAcross(u, 'arms', 'arms', V), legs = s.mainsAcross(u, 'legs', 'legs', V);
  assert.ok(arms.I > 1 && legs.I > 1, 'amperes either way: ' + arms.I.toFixed(1) + ' and ' + legs.I.toFixed(1) + ' A');
  assert.ok(legs.F < arms.F, 'the heart\'s share: legs ' + legs.F + ' against arms ' + arms.F);
  assert.ok(s.mainsAcross(u, 'arms', 'arms', V / 10).I < arms.I, 'less across less');
});

test('A stick dropped along a power line: men steer away from it, and a man who comes down on it hangs from it', () => {
  const s = battle(23, { airborneHeld: 16 }), P = s.power, sp = P.spans.filter((q) => q.c === 'mv' && !q.underground);
  let best = null, bl = 0;
  for (const q of sp) { const a = P.nodes[q.a], b = P.nodes[q.b]; if (!a || !b) continue; const L = Math.hypot(b.x - a.x, b.y - a.y); if (L > bl && a.x > 150 && a.x < 850 && a.y > 150 && a.y < 850) { bl = L; best = q; } }
  assert.ok(best, 'a line to drop along');
  const a = P.nodes[best.a], b = P.nodes[best.b], st = AIR.stats, w0 = st.wires, s0 = st.steered;
  s.requestDrop(0, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, 16, { kind: 'line', axis: Math.atan2(b.y - a.y, b.x - a.x) });
  let hung = null;
  for (let i = 0; i < 30 * 150 && !hung; i++) { s.step(1 / 30); hung = s.units.find((u) => u.jump && u.jump.state === 'HUNG' && u.jump.can && u.jump.can.wire); }
  assert.ok(st.steered > s0, 'men who saw it below them steered off it: ' + (st.steered - s0));
  assert.ok(st.wires > w0 && hung, 'one came down on it and hangs from it');
  assert.ok(hung.jump.up && hung.jump.up.kind === 'wire', 'getting down off it is his own work: ' + hung.intent);
});

test('A vehicle on its platform: the same vehicle hangs under its canopies, lands on its honeycomb and stands parked for its crew', () => {
  const s = battle(23), at = { x: 500, y: 500 };
  /* (an order's answer is its refusal, or null: the aircraft is the battle's, in its list) */
  assert.equal(s.requestDrop(0, at, undefined, { kind: 'vehicle' }), null, 'a heavy drop ordered');
  const ac = s.airborne.aircraft[s.airborne.aircraft.length - 1];
  assert.ok(ac && ac.kind === 'vehicle' && ac.platform, 'a heavy drop running in');
  let v = null, high = 0, landed = null;
  for (let i = 0; i < 30 * 160 && !landed; i++) {
    s.step(1 / 30);
    const ld = s.airborne.loads.find((l) => l.platform);
    v = ld && s.vehicles.find((w) => w.id === ld.vehicle) || v;
    if (v && ld && ld.state !== 'DOWN') high = Math.max(high, v.floatZ || 0);
    if (v && v.rigged && v.rigged.at != null) landed = v;
  }
  assert.ok(high > 30, 'the vehicle itself in the air under its canopies: ' + high.toFixed(0) + ' m over the ground');
  assert.ok(landed, 'down');
  assert.ok(landed.floatZ > .1 && landed.floatZ < .7, 'on its deck and what the honeycomb kept: ' + landed.floatZ.toFixed(2) + ' m');
  assert.ok(landed.parked && landed.rigged.work < landed.rigged.need, 'parked and still rigged: its crew to de-rig it');
});

test('A high opening is let go up the wind from the mark, and further up a stronger one', () => {
  const reach = (w) => { const s = battle(23, { airborneHeld: 8 }); calm(s, w); assert.equal(s.requestDrop(0, { x: 500, y: 500 }, 8, { kind: 'haho' }), null); const ac = s.airborne.aircraft[s.airborne.aircraft.length - 1]; return { R: ac.reach, gx: ac.green.x - 500 }; };
  const still = reach(0), blown = reach(8);
  assert.ok(still.R > 3000, 'in still air it is the wing\'s own reach that is used: ' + Math.round(still.R) + ' m');
  assert.ok(blown.R > still.R * 1.5, 'in 8 m/s further: ' + Math.round(blown.R) + ' m');
  assert.ok(blown.gx < 0, 'up the wind (it blows toward +x): released at ' + Math.round(blown.gx) + ' m');
});

test('What the panels ask changes nothing: a man\'s mind is the battle\'s last reading, and only a timer is pressed as a timer', () => {
  const s = battle(23); for (let i = 0; i < 60; i++) s.step(1 / 30);
  const u = s.units.find((m) => m.alive && m.mind), at = u.mind.at, v = s.units.find((m) => m !== u && m.alive && Array.isArray(m.seen));
  for (let i = 0; i < 5; i++) { s.time += .3; s.mindReport(u); }
  assert.equal(u.mind.at, at, 'asked for between readings, his mind is not read again for the panel');
  const r = s.shotTimerPress(u, v);
  assert.ok(!r.ok && Array.isArray(v.seen), 'a man handed in for a timer is not one: ' + r.words);
});

test('What getting into a vehicle hangs on a man is declared where he is made', () => {
  const L = S.soldierShape.later.concat(S.soldierShape.fields);
  for (const f of ['mountTarget', 'embusUntil', 'embarkRouteAt', 'embarkBest', 'embarkBestAt', 'embarkTried', 'embarkDoor', 'boardDoor', 'postmortemSeep', 'oxygen', 'hypoxia', 'dropCrewFor']) assert.ok(L.includes(f), f);
});

console.log(n + ' of 7 passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
