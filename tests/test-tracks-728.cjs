/* The tracks 7.28: shape-and-direction checks, each in a cleared field or a short battle. node tests/test-tracks-728.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function field() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = []; s.transports = [];
  s.biome = S.biomes.summer; s.roads = [{ points: [[-100, 300], [700, 300]], width: 800, surface: 'asphalt' }]; s._roadIx = null; s.swardGrid = undefined;
  if (S.chassisGround) S.chassisGround.forget(s);
  return s;
}
const run = (s, t, f) => { for (let i = 0, k = Math.round(t / dt); i < k; i++) { s.time += dt; s.chassisStep(dt); S.hullMenModel.step(s); if (s.stepThrownBodies) s.stepThrownBodies(dt); if (f) f(); } };
const man = (s, i, x, y, posture) => Object.assign(s.units[i], { alive: true, dead: false, x, y, posture: posture || 'stand', path: [], mounted: false, thrown: null, downUntil: 0, hp: 100, wounds: [] });

test('A tank\'s round and flash leave the muzzle the drawing draws, on the line the gun is laid; switched off, from the hull', () => {
  for (const on of [true, false]) {
    S.gunLayModel.on = on;
    try {
      const s = field(), v = s.makeVehicle(0, 'tank', { x: 100, y: 300, angle: 0 }, 'gun'); v.path = []; v.systems = null;
      run(s, 1);
      const t = man(s, 0, 400, 300, 'stand');
      t.team = 1; v.seen = [t.id]; v.gunTarget = t.id; v.gunTargetAt = s.time; v.turretAngle = 0;
      /* laid, loaded (the loader's cycle runs on the battle's clock) and fired */
      const n0 = s.projectiles.length;
      for (let i = 0; i < 600 && s.projectiles.length === n0; i++) { s.time += dt; s.chassisStep(dt); s.slewTurret(v, dt); v.cooldown = 0; v.seen = [t.id]; v.gunTargetAt = s.time; s.shoot(v, t); }
      assert(s.projectiles.length > n0, 'it fired: ' + v.intent);
      const p = s.projectiles[n0], G = s.gunMount(v);
      const off = Math.hypot(p.x - G.mx, p.y - G.my, p.z - G.mz);
      if (on) assert(off < 0.05, 'the round leaves the muzzle: ' + off.toFixed(3) + ' m off');
      else assert(Math.hypot(p.x - v.x, p.y - v.y) < 1, 'switched off, half a metre from the hull\'s centre as before');
    } finally { S.gunLayModel.on = true; }
  }
});

test('A hull\'s hit points are not its gunner\'s wounds: a whole hull lays as well as a battered one, within a hundredth', () => {
  const s = field(), v = s.makeVehicle(0, 'carrier', { x: 100, y: 300, angle: 0 }, 'c'); v.path = []; v.systems = null;
  const t = man(s, 0, 250, 300);
  v.hp = 500; const whole = s.baseSpread(v, t, 0);
  v.hp = 200; const shot = s.baseSpread(v, t, 0);
  assert(whole > 0 && whole < 0.02, 'a whole hull\'s spread is a gunner\'s, not -0.1: ' + whole);
  assert.equal(whole, shot);
});

test('Men and hulls: a man walks into a tank\'s side and stops on it; a Mule at speed knocks one down; one lying between the tracks is passed over', () => {
  { const s = field(), v = s.makeVehicle(0, 'tank', { x: 60, y: 300, angle: 0 }, 't'); v.path = []; v.systems = null; run(s, 1);
    const u = man(s, 0, 60, 296);
    for (let i = 0; i < 60; i++) { u.y += 0.05; run(s, dt); }
    assert(Math.abs(u.y - v.y) >= v._ch.B / 2 + 0.25, 'stopped on the face: ' + (u.y - v.y).toFixed(2)); }
  { const s = field(), v = s.makeVehicle(0, 'utility', { x: 40, y: 300, angle: 0 }, 'm'); v.path = []; v.systems = null;
    const u = man(s, 0, 80, 300.3); v.ctl = { throttle: 1, brake: 0, steer: 0, dir: 1 };
    let hit = false; run(s, 8, () => { if (u.thrown) hit = true; });
    assert(hit && u.posture === 'prone' && (u.wounds || []).length, 'struck, down and hurt'); }
  { const s = field(), v = s.makeVehicle(0, 'tank', { x: 40, y: 300, angle: 0 }, 't'); v.path = []; v.systems = null; run(s, 1);
    const u = man(s, 0, 60, 300, 'prone'); v.ctl = { throttle: 0.5, brake: 0, steer: 0, dir: 1 };
    run(s, 12);
    assert(v.x > 70 && !(u.wounds || []).length && u.alive, 'between the tracks, unhurt'); }
});

test('The band: a Basilisk climbs a 0.7 m wall it could not with a box for a hull and no inclined runs', () => {
  const climb = (band) => {
    S.trackBandModel.on = band;
    try {
      const s = field(); s.heightAt = (x) => (x < 80 ? 0 : 0.7);
      const v = s.makeVehicle(0, 'tank', { x: 60, y: 300, angle: 0 }, 't'); v.path = []; v.systems = null; v.crew = null;
      run(s, 1); v.ctl = { throttle: 1, brake: 0, steer: 0, dir: 1 };
      run(s, 20);
      return v.x > 84 && v.z > 0.5;
    } finally { S.trackBandModel.on = true; }
  };
  assert(climb(true), 'with the band it is up');
  assert(!climb(false), 'without it, held at the wall');
});

test('Everything that drives: every class on the grid, the slowest on pole, each held until its handicap', () => {
  const classes = S.racingModel.every.classes;
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, season: 'summer',
    circuit: { track: 'park', laps: 1, handicap: true, cars: classes.map((k) => ({ cls: k, skill: 'skilled' })) } };
  const s = new S(3); s.setAutoplay(true);
  const R = s.race;
  assert.equal(R.cars.length, classes.length);
  assert.equal(R.cars[0].hcp, 0, 'the slowest goes first');
  for (let i = 1; i < R.cars.length; i++) assert(R.cars[i].hcp >= R.cars[i - 1].hcp, 'the grid is in order of the handicap');
  while (s.time < R.go + 20) s.step(dt);
  const last = R.cars[R.cars.length - 1], v = s.vehicles.find((u) => u.id === last.vid);
  assert(last.hcp > 20 && Math.hypot(v._ch.vx, v._ch.vy) < 0.2, 'the fastest is still on the grid 20 s after the lights');
  assert(R.cars[0].prog > 20, 'the slowest is away');
  assert(!R.cars.some((c) => c.retired), 'nobody retired for waiting on his handicap');
});

console.log(n + ' tracks checks passed');
