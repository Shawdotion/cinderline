/* Borrowed light 7.425: shapes and directions.
   - a great lamp laid on low cloud lights the ground below it by about as much as a half moon, less the further off, and the eye, his goggles
     and his pace all have it; a clear sky and a fog send nothing down
   - a side that sees by its eyes has its searchlight laid on the cloud on a black night, and not under a clear sky
   - a car's lamps behind are within their approval, light the road behind it red and nothing before it, and a stop lamp gives it away
   - a driver shot at puts them all out and lights up again when it is over; a touch of the brake too short for the filament shows nothing
   - with no lamps he drives to what he can see: slower under cloud than under a full moon, and faster again under the lit cloud
   - the wet road's mirror has as many rows for the street's lamps as the page fills
   node tests/test-borrowedlight-7425.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FIRST = JSON.parse(JSON.stringify(S.settings || {})), B = S.beams, EY = globalThis.CinderEyesight, RAD = Math.PI / 180, dt = 1 / 30;
let n = 0, bad = 0; function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]); } }
function battle(more, seed = 7) {
  S.settings = { ...JSON.parse(JSON.stringify(FIRST)), aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 300, timeOfDay: 'night', nightSky: 'over', weather: 'CLEAR', environment: 'temperate', biome: 'woodland', grid: 'down', fires: 'off', drones: 0,
    squadsBlue: 1, squadsRed: 1, armour: 'none', transport: 'none', ...(more || {}) };
  const s = new S(seed); s.setAutoplay(false); s.step(dt); return s;
}

/* a lamp of the battle's own stands where it is told, straight up (beams.ts sources) */
let up = null; S.beamModel.sources.push((sim, lamp) => { if (up === sim) lamp('t', null, 'arc', sim.map.w / 2, sim.map.h / 2, sim.heightAt(sim.map.w / 2, sim.map.h / 2) + 1.2, 0, Math.PI / 2, 1); });
test('a lamp laid on low cloud lights the ground as a half moon does, and only under cloud', () => {
  const half = battle({ nightSky: 'half' }).ambientLux(), under = (o, far = 0) => { const s = battle(o), m = s.map.w / 2, at = () => s.skyOver({ x: m + far, y: m }), was = at(); up = s; s.step(dt); s.beamsNow(); const e = at() - was; up = null; return { e, was, s }; };
  const a = under({}), b = under({}, 140), rain = under({ weather: 'RAIN' }), clear = under({ nightSky: 'none' }), fog = under({ weather: 'FOG' });
  assert.ok(a.e > half * 0.4 && a.e < half * 2, a.e.toPrecision(3) + ' lux, a half moon ' + half.toPrecision(3)); assert.ok(b.e < a.e && b.e > a.e * 0.6, '140 m off ' + b.e.toPrecision(3)); assert.ok(rain.e > a.was * 10, 'in rain ' + rain.e);
  assert.ok(clear.e < 1e-9, 'a clear sky sent ' + clear.e); assert.ok(fog.e < a.e * 0.01, 'a fog sent ' + fog.e);
  assert.ok(EY.reach(a.was + a.e) > EY.reach(a.was) * 2, 'and an eye finds a man no further'); assert.ok(EY.tubeReach(a.was + a.e, 'nvg') > EY.tubeReach(a.was, 'nvg'), 'nor do goggles');
});

test('men who see by their eyes have a searchlight laid on the cloud, and not under a clear sky', () => {
  const laid = (sky) => {
    const s = battle({ mapSize: 600, nightSky: sky, squadsBlue: 2, squadsRed: 2, factions: ['militia', 'coalition'] }, 5); s.setAutoplay(true); s.step(dt); const men = s.units.filter((u) => u.alive && u.team === 0 && !u.vehicle), cx = men.reduce((a, u) => a + u.x, 0) / men.length, cy = men.reduce((a, u) => a + u.y, 0) / men.length;
    let r = null; for (let k = 0; k < 200 && !(r && r.ok); k++) { const a = k * 2.4, d = 20 + k * 0.6; r = s.adminSpawn({ kind: 'searchlight', team: 0, x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d }); } assert.ok(r && r.ok, 'no room for the lamp');
    for (let i = 0; i < 30 * 25; i++) { s.step(dt); if (s._cloudLit && s._cloudLit.length) return s.time; } return Infinity;
  };
  const over = laid('over'), clear = laid('none'); assert.ok(over < 25, 'never laid on the cloud'); assert.equal(clear, Infinity);
});

/* a level road by night with nothing on it but what is put there */
function road(sky, kind, o) {
  const s = battle({ nightSky: sky, mapSize: 900 }, 741); s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.trees = []; s.foliage = []; s.rebuildSpatial(); for (const u of s.units) { u.alive = false; u.dead = true; } s.vehicles = []; s.transports = [];
  s.roads = [{ points: [[-100, 300], [1000, 300]], width: 800, surface: 'asphalt' }]; s._roadIx = null; s.swardGrid = undefined; if (S.chassisGround) S.chassisGround.forget(s);
  const v = s.makeVehicle(0, kind, { x: 60, y: 300, angle: 0, ...(o || {}) }, 'v'); v.path = []; v.civilian = !!(o && o.civilian); if (v.civilian && !(v.crew && v.crew.length)) v.crew = [{}]; v.ctl = { brake: 0, throttle: 0, handbrake: false };
  s.go = (t) => { for (let i = 0; i < Math.round(t * 30); i++) { s.time += dt; S.traffic.lampsStep(s); } s.beamsNow(); }; return { s, v };
}
test('the lamps behind are within their approval, and light the road behind', () => {
  const one = (k, d) => B.candela(B.LAMPS[k], d * RAD) / 2;   // (UN Regulation 7: least and most on the axis, and at the least 80 degrees off)
  for (const [k, least, most, wide] of [['tail', 4, 12, 0.05], ['stop', 60, 185, 0.3]]) { assert.ok(one(k, 0) >= least && one(k, 0) <= most, k + ' ' + one(k, 0).toFixed(1) + ' cd'); assert.ok(one(k, 80) >= wide * 0.95, k + ' ' + one(k, 80).toFixed(2) + ' cd 80 degrees off'); }
  const { s, v } = road('over', 'saloon', { civilian: true }), lux = (d) => s.luxAt({ x: v.x + d, y: 300 }); s.go(0.3); assert.equal(v.rear, 1); const tail = lux(-7), dark = s.ambientLux(); v.ctl.brake = 0.4; s.go(0.3); assert.equal(v.rear, 2); const stop = lux(-7);
  assert.ok(tail > dark * 100 && stop > tail * 5, 'five metres behind: tail ' + tail.toPrecision(3) + ', stop ' + stop.toPrecision(3)); v.lamps = false; s._rears && s.beamsNow(); const ahead = lux(8); assert.ok(ahead < stop * 0.01, 'and before it ' + ahead);
  for (const k of ['tail', 'stop']) assert.ok(B.LAMPS[k].rgb[0] === 1 && B.LAMPS[k].rgb[1] < 0.05, k + ' is not red');
});
test('shot at he puts them out; a touch of the brake shows nothing', () => {
  const { s, v } = road('over', 'saloon', { civilian: true }); s.go(0.3); v.ctl.brake = 0.3; s.go(1 / 30); assert.equal(v.rear, 1, 'lit within a thirtieth of a second'); s.go(0.2); assert.equal(v.rear, 2); v.ctl.brake = 0; s.go(0.2); assert.equal(v.rear, 1);
  v.suppression = 0.5; s.go(0.1); assert.ok(!v.lamps && !v.rear, 'shot at, and lit'); v.suppression = 0; s.go(60); assert.ok(v.lamps && v.rear === 1, 'a minute after, and still dark');
});
test('without lamps he drives to what he can see', () => {
  const pace = (sky, lit) => {
    const { s, v } = road(sky, 'saloon', { civilian: true }); v.lampSet = { head: false }; if (lit) s._cloudLit = [{ id: 't', b: { L: B.LAMPS.arc }, x: 450, y: 300, base: 600, half: 200, deep: 148, z: 874, I: 19300, z2: 2044, I2: 2526, E: 0.0259, R: 0.77, far: 12000, lm: 60600 }];
    let most = 0; for (let i = 0; i < 30 * 16; i++) { s.time += dt; S.traffic.lampsStep(s); s.chassisDrive(v, [{ x: 880, y: 300 }], { top: 26 }, dt); s.chassisStep(dt); if (i > 60) most = Math.max(most, Math.hypot(v._ch.vx || 0, v._ch.vy || 0)); } return most;
  };
  const cloud = pace('over'), moon = pace('full'), lit = pace('over', true); assert.ok(cloud > 4 && cloud < 14, 'under cloud ' + cloud.toFixed(1) + ' m/s'); assert.ok(moon > cloud * 1.6, 'full moon ' + moon.toFixed(1)); assert.ok(lit > cloud * 1.6, 'lit cloud ' + lit.toFixed(1));
});

test('the wet road\'s mirror and the page agree how many street lamps it takes', () => {
  const page = fs.readFileSync(path.join(GAME, 'gl-world.js'), 'utf8'), shader = fs.readFileSync(path.join(GAME, 'gl-core.js'), 'utf8');
  const many = +/LANS=(\d+)/.exec(page)[1], rows = +/uniform vec4 uLan\[(\d+)\]/.exec(shader)[1]; assert.equal(rows, many * 4); assert.ok(/else if\(gDF>=\.999\)streetShine\(p,n\)/.test(shader), 'and wet ground does not ask it');
});

console.log(n + ' passed' + (bad ? ', ' + bad + ' FAILED' : '')); process.exit(bad ? 1 : 0);
