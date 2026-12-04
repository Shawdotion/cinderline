/* The chassis: a vehicle on the ground is a body. Shape-and-direction checks, one battle field cleared for each.
   node tests/test-chassis-727.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, CH = S.chassisModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function field(slope) {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = []; s.transports = [];
  /* a dry summer's made road across the whole field: the figures below are a made road's (the ground's own grip is
     chassis-ground.ts's, and its own test) */
  s.biome = S.biomes.summer; s.roads = [{ points: [[-100, 300], [700, 300]], width: 800, surface: 'asphalt' }]; s._roadIx = null;
  if (S.chassisGround) S.chassisGround.forget(s);
  if (slope) s.heightAt = (x) => (x - 60) * Math.tan(slope);
  return s;
}
function put(s, key, x, y, a) { const v = s.makeVehicle(0, key, { x, y, angle: a || 0 }, key); v.path = []; v.systems = null; return v; }
const run = (s, t) => { for (let i = 0, k = Math.round(t / dt); i < k; i++) { s.time += dt; s.chassisStep(dt); } };

test('Switched off, a vehicle is the point it was: no body, nothing moves', () => {
  CH.on = false;
  try { const s = field(), v = put(s, 'tank', 60, 300, 0.3); run(s, 1); assert.equal(v._ch, undefined); assert.equal(v.x, 60); assert.equal(v.angle, 0.3); }
  finally { CH.on = true; }
});

test('A tank taken by one corner hangs nose up, and dropped it lands and comes to rest level, losing energy', () => {
  const s = field(), v = put(s, 'tank', 60, 300, 0.3);
  run(s, 1);
  const b = v._ch, g = b.grips[4], p = s.chassisPoint(v, g[0], g[1], g[2]);
  s.handGrab(v, g[0], g[1], g[2]);
  for (let i = 1; i <= 60; i++) { s.handTo(p.x, p.y, p.z + 2.5 * i / 60); run(s, dt); }
  run(s, 2);
  assert(v.pitch > 0.25, 'held by its front, its nose is up');
  s.handLet();
  const E0 = s.chassisEnergy(v);
  run(s, 5);
  assert(s.chassisEnergy(v) < E0, 'it has lost energy');
  assert(Math.abs(v.pitch) < 0.03 && Math.abs(v.roll) < 0.03, 'it rests level on level ground');
  assert(Math.abs(v.z) < 0.05, 'on its running gear, at the ground');
});

test('Parked on its handbrake a Mule holds on 25 degrees; off it, it rolls away downhill', () => {
  for (const hb of [true, false]) {
    const s = field(25 * Math.PI / 180), v = put(s, 'utility', 60, 300, Math.PI);
    v.ctl = { throttle: 0, brake: 0, steer: 0, handbrake: hb, dir: 0 };
    run(s, 4);
    const moved = Math.hypot(v.x - 60, v.y - 300);
    if (hb) assert(moved < 0.1, 'held: ' + moved); else assert(moved > 5 && v.x < 60, 'rolled downhill: ' + moved);
  }
});

test('Braking from 72 km/h stops a Mule in the distance its tyres allow, and ABS stops the patrol car shorter', () => {
  const stop = (key) => {
    const s = field(), v = put(s, key, 20, 300), b = (run(s, 0.5), v._ch);
    b.vx = 20; for (const W of b.wheels) W.w = 20 / W.r; b.asleep = false;
    v.ctl = { brake: 1, throttle: 0, steer: 0, dir: 0 };
    const x0 = b.px; run(s, 6);
    return b.px - x0;
  };
  const mule = stop('utility'), car = stop('patrolcar');
  assert(mule > 20 && mule < 33, 'Mule ' + mule);
  assert(car > 18 && car < mule, 'patrol car ' + car);
});

test('Engines and gearboxes: the patrol car reaches 100 km/h in 4.5 to 7.5 s, the tank tops out near its 68 km/h', () => {
  const s = field(), car = put(s, 'patrolcar', 20, 200), tank = put(s, 'tank', 20, 400);
  car.ctl = { throttle: 1, dir: 1, steer: 0, brake: 0 }; tank.ctl = { throttle: 1, dir: 1, steer: 0, brake: 0 };
  let t100 = null;
  for (let t = 0; t < 70; t += dt) { s.time += dt; s.chassisStep(dt); if (t100 == null && car.chd.kmh >= 100) t100 = t; }
  assert(t100 > 4.5 && t100 < 7.5, '0-100 ' + t100);
  assert(tank.chd.kmh > 60 && tank.chd.kmh < 72, 'tank ' + tank.chd.kmh);
});

test('A tank in neutral with the steering over turns on the spot', () => {
  const s = field(), v = put(s, 'tank', 100, 300, 0);
  v.ctl = { throttle: 0.7, brake: 0, steer: 1, dir: 0 };
  let turned = 0, a = v.angle;
  for (let i = 0; i < 300; i++) { s.time += dt; s.chassisStep(dt); let d = v.angle - a; d = Math.atan2(Math.sin(d), Math.cos(d)); turned += d; a = v.angle; }
  assert(turned > 1, 'turned ' + turned);
  assert(Math.hypot(v.x - 100, v.y - 300) < 1.5, 'on the spot');
});

test('The same run twice is the same to the bit', () => {
  const once = () => { const s = field(), v = put(s, 'utility', 30, 300); v.ctl = { throttle: 0.8, steer: 0.4, brake: 0, dir: 1 }; run(s, 6); return [v.x, v.y, v.angle, v.z, v.pitch, v.roll].join(); };
  assert.equal(once(), once());
});

/* (wave 3) */
test('A man on the hull feels 1 g into the floor standing, is thrown forward braking, and feels nothing while it falls', () => {
  const s = field(), v = put(s, 'utility', 30, 300);
  run(s, 2);
  const f0 = s.chassisFelt(v, 0, 0, 1.5);
  assert(Math.abs(f0.fz - 9.81) < 0.01 && Math.abs(f0.fx) < 0.01, 'standing ' + f0.fx + ' ' + f0.fz);
  const b = v._ch; b.vx = 15; for (const W of b.wheels) W.w = 15 / W.r; b.asleep = false;
  v.ctl = { brake: 1, throttle: 0, steer: 0, dir: 0 }; run(s, 0.6);
  assert(s.chassisFelt(v, 0, 0, 1.5).fx < -5, 'braking');
  v.ctl = null; run(s, 4);
  const p = s.chassisPoint(v, 0, 0, b.roof); s.handGrab(v, 0, 0, b.roof);
  for (let i = 1; i <= 60; i++) { s.handTo(p.x, p.y, p.z + 3 * i / 60); run(s, dt); }
  run(s, 2); s.handLet(); run(s, 4 * dt);
  assert(s.chassisFelt(v, 0, 0, 1.5).f < 0.5, 'falling');
});

test('A rope pulls its two bodies alike, a crewless or knocked-out vehicle sleeps, and a wreck does not throw its own hull', () => {
  const s = field(), A = put(s, 'utility', 200, 300), B = put(s, 'utility', 193, 300);
  run(s, 0.4);
  B.ctl = { throttle: 0, brake: 0, steer: 0, dir: 0 };
  const J = s.chassisJoin(A, [-2.3, 0, 0.6], B, [2.3, 0, 0.6], { kind: 'rope', len: 3.2 });
  A.ctl = { throttle: 0.4, brake: 0, steer: 0, dir: 1 };
  run(s, 6);
  assert(J.T > 0 && Math.abs(J.d - 3.2) < 0.05, 'taut ' + J.T + ' ' + J.d);
  assert(Math.abs(A._ch.vx - B._ch.vx) < 0.1 && B._ch.vx > 3, 'towed alike ' + A._ch.vx + ' ' + B._ch.vx);
  const s2 = field(), T = put(s2, 'tank', 300, 300), M = put(s2, 'utility', 300, 320);
  run(s2, 1);
  T.ctl = { throttle: 1, brake: 0, steer: 0, dir: 1 }; T.hp = 0; T.knockedOut = true; T.destroyed = true;
  M.ctl = { throttle: 0.5, brake: 0, steer: 0, dir: 1 }; M.crew = [{ role: 'Driver', dismounted: true }];
  const E0 = s2.chassisEnergy(T); s2.wreckVehicle(T); run(s2, 3);
  assert(T._ch.asleep && M._ch.asleep, 'asleep ' + T._ch.asleep + ' ' + M._ch.asleep);
  assert(s2.chassisEnergy(T) <= E0 + 1 && Math.hypot(T.x - 300, T.y - 300) < 0.05, 'the wreck stands');
});

test('The Saker pulls away on its clutch, will not turn on the spot, and a pivoting Basilisk is held on a slope', () => {
  const s = field(), v = put(s, 'saker', 100, 300);
  run(s, 1);
  v.ctl = { throttle: 1, brake: 0, steer: 0, dir: 1 }; run(s, 12);
  assert(v.chd.kmh > 20 && v.chd.kmh < 42, 'Saker ' + v.chd.kmh);
  const s2 = field(), w = put(s2, 'saker', 100, 300);
  w.ctl = { throttle: 0.7, brake: 0, steer: 1, dir: 0 }; run(s2, 5);
  assert(Math.abs(w.angle) < 0.05, 'no pivot ' + w.angle);
  const s3 = field(10 * Math.PI / 180), t = put(s3, 'tank', 100, 300, Math.PI / 2);
  run(s3, 1); const x0 = t.x;
  t.ctl = { throttle: 0.7, brake: 0, steer: 1, dir: 0 }; run(s3, 6);
  assert(Math.abs(t.x - x0) < 3, 'held: ' + (t.x - x0));
});

/* (wave 3, fix round) */
test('Coasting into a vertical step a tank loses energy; a Mule whose brakes come off rolls; a moved winch end wakes its rope', () => {
  const s = field(); s.heightAt = (x) => (x < 70 ? 0 : 0.9);
  const t = put(s, 'tank', 40, 300); t.crew = null; t.ctl = { throttle: 0, brake: 0, steer: 0, dir: 0 };
  run(s, dt); t.x = 70 - 3 - 0.5 * t._ch.L; run(s, 0.6);
  const b = t._ch; b.vx = 4; b.asleep = false; b.still = 0; for (const Tk of b.tracks) Tk.w = 4 / Tk.r;
  const E0 = s.chassisEnergy(t) + b.tracks.reduce((e, Tk) => e + 0.5 * Tk.I * Tk.w * Tk.w, 0);
  let Emax = 0; for (let i = 0; i < 120; i++) { run(s, dt); Emax = Math.max(Emax, s.chassisEnergy(t)); }
  assert(Emax <= E0 && b.pz < 1.6, 'energy ' + Emax + ' of ' + E0 + ', centre up to ' + b.pz);
  const s2 = field(12 * Math.PI / 180), m = put(s2, 'utility', 300, 300, 0); m.crew = null;
  m.ctl = { throttle: 0, brake: 1, steer: 0, dir: 0 }; run(s2, 3);
  assert(m._ch.asleep, 'asleep on its brakes');
  m.ctl.brake = 0; const x0 = m.x; run(s2, 2);
  assert(m.x < x0 - 2, 'rolled away downhill ' + (m.x - x0));
  const s3 = field(), w = put(s3, 'utility', 300, 300); w.crew = null; w.ctl = { throttle: 0, brake: 0, steer: 0, dir: 0 };
  run(s3, 2);
  const p = s3.chassisPoint(w, 2.3, 0, 0.6), J = s3.chassisJoin(w, [2.3, 0, 0.6], null, [p.x + 2, p.y, p.z], { kind: 'rope', len: 2.2 });
  run(s3, 3); const wx0 = w.x;
  for (let i = 0; i < 60; i++) { J.pb[0] += dt; J.pv = [1, 0, 0]; run(s3, dt); }
  assert(w.x > wx0 + 0.5, 'followed its winch ' + (w.x - wx0));
});

/* (wave 3, soak fix) */
test('A parked Mule struck by a carrier meets it the same asleep or awake and feels it; a craft over a sleeper is met as it comes', () => {
  const bump = (sleep) => {
    const s = field(), m = put(s, 'utility', 300, 300, 0), c = put(s, 'carrier', 0, 0, 0);
    m.crew = c.crew = null; c.x = 300 - 0.5 * (m.w || 4.6) - 0.5 * (c.w || 6) - 0.5; c.y = 300;
    run(s, sleep ? 4 : dt * 2);
    if (!sleep) m._ch.asleep = false;
    const was = m._ch.asleep;
    c.ctl = { throttle: 0, brake: 0, steer: 0, handbrake: false, dir: 0 }; c._ch.vx = 2; c._ch.asleep = false;
    let top = 0, at = 0, pk = 0;
    for (let i = 0; i < 20; i++) { run(s, dt); if (m._ch.vx > top) { top = m._ch.vx; at = c._ch.vx; } pk = Math.max(pk, m._ch.fpk); }
    return { was, e: (top - at) / 1.7, pk };
  };
  const A = bump(true), B = bump(false);
  assert(A.was && !B.was, 'asleep, then awake, when struck');
  assert(Math.abs(A.e - B.e) < 0.02 && A.e < 0.3, 'restitution asleep ' + A.e + ', awake ' + B.e);
  assert(A.pk > 3 * 9.81, 'the struck crew feel it: ' + A.pk / 9.81 + ' g');
  /* an LCAC (no body: its owner moves it) runs at 17 m/s over where an Otter is parked asleep */
  const s = field(), o = put(s, 'otter', 300, 300, 0); o.crew = null; run(s, 4);
  const K = S.landingCraftKinds.lcac, lc = { id: 'lc', x: 220, y: 300, z: 0, w: K.length, d: K.beam, h: K.h, hp: 1500, landingCraft: true, transport: true, angle: 0, kind: 'lcac', spec: K, departed: false };
  s.transports.push(lc);
  let J = 0, vmax = 0;
  for (let i = 0; i < 180; i++) { lc.x = Math.min(301, lc.x + 17 * dt); run(s, dt); const p = s.chassisPushOn(lc); if (p) J += p.x; vmax = Math.max(vmax, Math.hypot(o._ch.vx, o._ch.vy)); }
  const Eo = 0.5 * o._ch.m * vmax * vmax, Ec = 0.5 * K.speed * K.speed * S.chassisGround.craft.lcac;
  assert(vmax > 10 && vmax < 1.4 * 17, 'rammed as it came: ' + vmax + ' m/s');
  assert(J < 0 && Eo < Ec, 'the craft took the push back (' + J + ' N s), the energy is the craft\'s');
});

console.log(n + ' tests passed');
