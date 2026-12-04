/* Traffic 7.85 (The open road, piece 3): the motorway's traffic, cars and vans driven by civilians on the battle's own
   bodies, following by the intelligent driver model, changing lane by MOBIL, from light to a jam (traffic.ts). Shape and
   direction, not numbers.  node tests/test-traffic-785.cjs   (TREE=<dir> for another tree; about 6 min) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TR = S.trafficModel, X = S.traffic;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const make = (traffic, extra) => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 2000,
    armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, season: 6, groundPlace: 'motorway', traffic, ...(extra || {}) };
  for (const k in TR.stats) TR.stats[k] = 0;
  return new S(2);
};
const run = (s, secs, each) => { for (let i = 0; i < secs * 30; i++) { s.step(1 / 30); if (each) each(s, i); } };

test('Light traffic runs near the speeds its drivers want, and keeps to the right but to overtake', () => {
  const s = make('light');
  const v = [0, 0, 0], k = [0, 0, 0];
  run(s, 100, (s, i) => { if (i % 30 || s.time < 40) return; for (const c of s._traffic.cars) { if (c.crashed) continue; v[c.lane] += c.vNow; k[c.lane]++; } });
  const mean = (v[0] + v[1] + v[2]) / (k[0] + k[1] + k[2]) * 3.6;
  assert(mean > 85, 'light traffic averages ' + mean.toFixed(0) + ' km/h');
  assert(k[0] > k[2], 'more in the fast lane (' + k[2] + ') than the slow one (' + k[0] + ')');
  assert(!TR.stats.crashes, TR.stats.crashes + ' crashes in light traffic');
});

test('Moderate traffic flows without a crash; a car stopped in a lane is driven round; nobody aims at a civilian car', () => {
  const s = make('moderate', { squads: 2, armour: 'light' });
  run(s, 30);
  /* one stopped in the middle lane of the carriageway that runs along the line, a third of the way in */
  const T = s._traffic, L = T.lanes.find((l) => l.dir === 1 && l.lane === 1), st = L.st;
  const q = L.sIn + (L.sOut - L.sIn) * 0.4, p = X.at(st, q, X.laneOff(s.motorway, 1, 1));
  const w = s.makeVehicle(0, 'saloon', { x: p.x, y: p.y, angle: Math.atan2(p.uy, p.ux) }, 'stopped one');
  w.path = []; w.civilian = true; w.crashed = true;
  let aimed = 0, passed = new Set();
  run(s, 100, (s, i) => {
    if (i % 15) return;
    for (const v of s.vehicles) if (!v.civilian && v.gunTarget != null) { const t = s.entity(v.gunTarget); if (t && t.civilian) aimed++; }
    for (const u of s.units) if (u.alive && (u.seen || []).some((id) => { const t = s.entity(id); return t && t.civilian; })) aimed++;
    for (const c of s._traffic.cars) if (c.dir === 1 && c.s > q + 30 && c.born < s.time - 5) passed.add(c.v.id);
  });
  assert(!TR.stats.crashes, TR.stats.crashes + ' crashes in moderate traffic');
  assert(TR.stats.gone > 10, 'only ' + TR.stats.gone + ' cars came through the window');
  assert(passed.size > 5, 'the stopped car held its lane: ' + passed.size + ' got past it');
  assert(aimed === 0, 'a civilian car was aimed at or counted an enemy ' + aimed + ' times');
});

test('Jammed behind a bottleneck beyond the window, the queue backs up: near it they crawl, further back they still run', () => {
  const s = make('jammed');
  run(s, 210);
  const T = s._traffic, near = [], far = [];
  for (const c of T.cars) { const d = (c.sOut - c.s) * c.dir; if (d < 300) near.push(c.vNow); else if (d > 900) far.push(c.vNow); }
  const m = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length) * 3.6;
  assert(near.length > 20, 'no queue: ' + near.length + ' cars within 300 m of the bottleneck');
  assert(m(near) < 30, 'the queue at the bottleneck moves at ' + m(near).toFixed(0) + ' km/h');
  assert(m(far) > m(near) + 20, 'upstream ' + m(far).toFixed(0) + ' km/h against ' + m(near).toFixed(0) + ' in the queue');
});

test('Switched off, or set to none, there is no traffic', () => {
  const s = make('none');
  run(s, 5);
  assert(!s._traffic && !s.vehicles.some((v) => v.traffic), 'traffic with TRAFFIC none');
  TR.on = false;
  const s2 = make('heavy');
  run(s2, 5);
  TR.on = true;
  assert(!s2._traffic && !s2.vehicles.some((v) => v.traffic), 'traffic with the model off');
});

console.log(n + ' passed');
