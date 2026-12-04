/* The race 7.91 (the road network, piece 3): racing round the ring through its traffic (race.ts), and the rider who holds
   his line at the speeds a race asks (driver.ts bikeLane, bikes.ts vCap). Shape and direction, not numbers.
   node tests/test-race-791.cjs   (TREE=<dir> for another tree; about 4 min) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, X = S.traffic, RC = S.raceRingModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const logs = [];
const log0 = S.prototype.log;
S.prototype.log = function (t, x) { if (t === 'THE RACE') logs.push(x); return log0.apply(this, arguments); };
const make = (race, extra, seed) => {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 3000, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
    environment: 'woodland', fires: 'off', drones: 0, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', groundPlace: 'ring', atlas: null,
    traffic: 'light', ride: 'sportbike', race, ...(extra || {}) };
  logs.length = 0;
  return new S(seed || 2);
};
const run = (s, secs, until) => { for (let i = 0; i < secs * 30 && !(until && until()); i++) s.step(1 / 30); };

test('RACE THE RING lays a race: the rider and his rivals on a grid in the ring\'s lanes, in room cleared of its stream, each with a driver of his own, rolling at the stream\'s speed till the start, then let go', () => {
  const s = make({ laps: 3, rivals: 5 }, { traffic: 'moderate' });
  const G = s.ringRace, T = s._traffic, me = G.racers.find((R) => R.rider);
  assert(G && G.racers.length === 6, 'no race of six: ' + (G && G.racers.length));
  assert(G.racers.filter((R) => R.rider).length === 1, 'not one rider');
  assert(T.laid && T.cars.some((k) => !k.racer), 'the ring\'s stream was not laid before the grid');
  for (const R of G.racers) {
    assert(R.c && R.c.st === G.st && G.st.loop, R.name + ' is not on the ring');
    assert(R.v.crew && R.v.crew[0] && R.v.crew[0].name === R.name, R.name + ' has no driver of his own');
    assert(Math.abs(R.c.v0 - G.hold) < 1e-9 && G.hold > 0, R.name + ' is not held to the stream\'s speed before the start');
  }
  for (const k of T.cars) {
    if (k.racer || k.dir !== me.c.dir) continue;
    const d = S.traffic.along(G.st, me.c.s, k.s) * me.c.dir;
    assert(!(d > -14 - RC.room[1] && d < RC.room[0]), 'a car of the stream stands in the grid\'s room, ' + d.toFixed(1) + ' m from the front row');
  }
  run(s, RC.start + 1);
  assert(G.started && logs.some((x) => /^Away!/.test(x)), 'the race did not start');
  for (const R of G.racers) {
    const top = RC.top[R.kind];
    if (top) assert(R.c.v0 * 3.6 >= top[0] - 1e-6 && R.c.v0 * 3.6 <= top[1] + 1e-6, R.name + ' (' + R.kind + ') wants ' + (R.c.v0 * 3.6).toFixed(0) + ' km/h');
  }
});

test('The book: distance round the ring, laps, places by distance, the finish in its order', () => {
  const s = make({ laps: 1, rivals: 3 });
  const G = s.ringRace;
  run(s, 240, () => G.over);
  assert(G.finishers.length >= 1, 'nobody finished one lap in 240 s');
  for (const R of G.finishers) { assert(R.dist >= G.loop, R.name + ' finished short of a lap'); assert.equal(R.laps.length, 1, R.name + ' has ' + R.laps.length + ' lap times'); }
  for (let i = 1; i < G.finishers.length; i++) assert(G.finishers[i].finished >= G.finishers[i - 1].finished, 'the finish is out of order');
  assert(logs.some((x) => /finishes 1st/.test(x)), 'no winner logged');
  const running = G.order.filter((R) => R.finished == null && !R.out);
  for (let i = 1; i < running.length; i++) assert(running[i].dist <= running[i - 1].dist, 'the places are not by distance');
});

test('At 180 km/h the rider holds his line: read against his lane where he is, not a chord ahead, and a lane change done once he is across', () => {
  const s = make({ laps: 99, rivals: 0 });
  const G = s.ringRace, R = G.racers[0], c = R.c, T = s._traffic, M = s.motorway;
  for (const k of T.cars) if (!k.racer) k.v.editorRemoved = true;
  if (T.steady) T.steady.k = 0;
  for (const L of T.lanes) L.next = Infinity;
  let ss = 0, m = 0, changed = null, done = null;
  for (let i = 0; i < 30 * 70; i++) {
    c.weigh = Infinity;
    if (G.started) c.v0 = 180 / 3.6;
    if (s.time > 55 && changed == null && c.lcT < 0) { c.from = c.lane; c.lane = c.lane === 2 ? 1 : 2; c.lcT = s.time; c.lcS = c.s; c.pathT = -1; changed = s.time; }
    s.step(1 / 30);
    if (changed != null && done == null && c.lcT < 0) done = s.time;
    if (s.time > 30 && s.time < 55 && c.lcT < 0) { const e = c.off - X.laneOff(M, c.dir, c.lane); ss += e * e; m++; }
  }
  const rms = Math.sqrt(ss / Math.max(1, m));
  assert(m > 300 && rms < 0.6, 'off his lane\'s middle by ' + rms.toFixed(2) + ' m rms at 180 km/h (7.90\'s rider, reading off a chord ahead: 0.82 m)');
  assert(done != null && done - changed < 12, 'a lane change at 180 km/h not done in 12 s');
});

test('His rivals ride and drive what the mix holds: across battles, more than one kind', () => {
  const kinds = new Set();
  for (const seed of [2, 3, 4]) { const s = make({ laps: 1, rivals: 5 }, null, seed); for (const R of s.ringRace.racers) if (!R.rider) kinds.add(R.kind); }
  assert(kinds.size >= 2, 'every rival rode the same machine: ' + [...kinds].join(', '));
});

console.log(n + ' passed');
