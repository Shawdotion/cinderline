/* The logbook 7.95: a vehicle's card read from the vehicle the battle has (logbook.ts), and where a round meets a hull
   (S.hitPlaceModel: battlefield.js worldBox, armor.js vehicleBand and breakTrack). Shape and direction, not numbers.
   node tests/test-logbook-795.cjs   (TREE=<dir> for another tree; about a minute) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HP = S.hitPlaceModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
/* the motorway's ground: some 55 m up where the range is laid */
const make = (seed) => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 2000,
    armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, season: 6, groundPlace: 'motorway', traffic: 'none' };
  const s = new S(seed); for (let i = 0; i < 30; i++) s.step(1 / 30); return s;
};
const run = (s, n) => { for (let i = 0; i < n; i++) s.step(1 / 30); };

test('A car is read as a car and a tank as a tank: its own running gear, parts and arms, its top speed by what limits it', () => {
  const s = make(5);
  const car = s.makeVehicle(0, 'saloon', { x: 900, y: 760, angle: 0 }, 'car'), tank = s.makeVehicle(0, 'tank', { x: 900, y: 700, angle: 0 }, 'tank');
  car.path = []; tank.path = []; run(s, 30);
  const c = S.vehicleSheet(s, car), t = S.vehicleSheet(s, tank);
  assert.equal(c.running.kind, 'wheels'); assert.equal(c.running.wheels.length, 4);
  assert.equal(c.running.wheels.filter((w) => w.driven).length, 2, 'a saloon drives two wheels');
  assert(c.running.wheels.filter((w) => w.steer).every((w) => w.x > 0), 'its front wheels steer');
  const cp = c.parts.map((p) => p.key);
  for (const k of ['mainGun', 'turretDrive', 'optics', 'ammunition']) assert(!cp.includes(k), 'a saloon shows a ' + k);
  assert(c.parts.find((p) => p.key === 'tracksLeft').label === 'Left wheels');
  assert(!c.arms.length && !c.turret);
  assert.equal(c.engine.top.by, 'drag', 'a saloon tops out where its power meets the drag');
  assert.equal(t.running.kind, 'tracks'); assert.equal(t.running.tracks.length, 2);
  assert(t.parts.find((p) => p.key === 'tracksLeft').label === 'Left track' && t.parts.some((p) => p.key === 'mainGun') && t.turret);
  assert.equal(t.engine.top.by, 'governor', 'a tank is held by its governor');
  const html = S.logbookHTML(c, {});
  assert(!/tracksLeft|mainGun|turretDrive/.test(html), 'the card shows the armour model\'s keys');
});

test('On raised ground a round at a hull meets it; switched off, it passes under the box as before', () => {
  const shoot = (on) => {
    HP.on = on;
    const s = make(5), x = 900, y = 700;
    const e = s.makeVehicle(1, 'tank', { x, y, angle: 2.3 }, 'target'); e.path = []; e.fireHold = 1e9; e.rounds = 0; e.reserveRounds = 0; if (e.ammo) for (const k in e.ammo) e.ammo[k] = 0;
    const v = s.makeVehicle(0, 'carrier', { x: x - 110, y, angle: 0 }, 'gun'); v.path = [];
    run(s, 60);
    const ground = s.heightAt(e.x, e.y), box = s.worldBox(e);
    for (let k = 0; k < 4; k++) { v.rounds = Math.max(1, v.rounds); v.reloadUntil = 0; v.cooldown = Math.min(v.cooldown || 0, 0); v.turretAngle = Math.atan2(e.y - v.y, e.x - v.x); s.shoot(v, e); run(s, 30); }
    return { ground, boxOff: box.z - e.z, hits: e.hits };
  };
  try {
    const off = shoot(false), on = shoot(true);
    assert(off.ground > 10, 'the range is not on raised ground: ' + off.ground);
    assert(Math.abs(on.boxOff) < 0.01 && off.boxOff > 10, 'the box stands ' + on.boxOff + ' m off the hull (' + off.boxOff + ' switched off)');
    assert.equal(off.hits.length, 0, 'switched off, a round met the hull');
    assert(on.hits.length >= 3, on.hits.length + ' of 4 rounds met the hull');
    assert(on.hits.every((h) => h.at && h.at.z > 0.3 && h.at.z < 3), 'a strike not at the hull\'s height: ' + JSON.stringify(on.hits.map((h) => h.at)));
    assert(on.hits.some((h) => h.band !== 'running'), 'every round read as one in the running gear');
  } finally { HP.on = true; }
});

test('A round into the right side breaks the right track, and is drawn on the right of the plan', () => {
  const s = make(5), v = s.makeVehicle(0, 'tank', { x: 900, y: 700, angle: 0 }, 'tank'); v.path = []; run(s, 5);
  s.ensureVehicle(v);
  /* a round from the south, travelling north, meets the south face of a hull facing east: its right */
  const p = { x: 900, y: 700 + 1.8, z: v.z + 1.2, vx: 0, vy: -1200, vz: 0, energy: 1e6, kind: 'kinetic' };
  const g = s.vehicleFace(v, p, { axis: 'y' });
  assert(g.lateral > 0 && g.face === 'side');
  for (const on of [true, false]) {
    HP.on = on; v.systems.tracksLeft = v.systems.tracksRight = 1;
    s.breakTrack(v, { lateralSign: 1, effects: [], time: 0 }, 'kinetic', 1);
    const broke = v.systems.tracksRight < 1 ? 'right' : v.systems.tracksLeft < 1 ? 'left' : 'none';
    assert.equal(broke, on ? 'right' : 'left', 'switched ' + (on ? 'on' : 'off'));
  }
  HP.on = true;
  const at = s.vehicleLocal(v, p.x, p.y, p.z);
  assert(at.r > 0 && Math.abs(at.f) < 0.01 && Math.abs(at.z - 1.2) < 0.01, JSON.stringify(at));
});

console.log(n + ' passed');
