/* Two wheels 7.84 (The open road, piece 2): the motorcycle as a body on the chassis, balanced by its front and its rider
   (bikes.ts, chassis.ts steerFront), its rider coming off it (bikes.ts, blast-throw.js, contact.ts). Shape and
   direction, not numbers.  node tests/test-bike-784.cjs   (TREE=<dir> for another tree; about 2 min) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, BK = S.bikeModel, B = S.bike, D2R = Math.PI / 180;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 2000,
  armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, season: 6, groundPlace: 'motorway' };
/* the test's own hands on its bikes: the battle's orders and driving left out for them, the controls set each step */
const P = S.prototype, bo = P.vehicleOrders, bd = P.driveVehicle;
P.vehicleOrders = function (v) { if (v && v.testBike) return; return bo.apply(this, arguments); };
P.driveVehicle = function (v, dt) { if (v && v.testBike) { v._driven = true; return; } return bd.apply(this, arguments); };
let HOLD = null;
CinderEngine.system({ name: 'test.bike', reads: ['vehicles.pose'], writes: ['vehicles.controls'], phase: 'end', before: ['chassis'], when: () => !!HOLD, run(sim, dt) { HOLD(sim, dt); } });
const s = new S(2), st = s.motorway.stretches[0], dk = s.decks[0];
function along(q) {
  const ss = st.ss, P0 = st.points; let i = 0; while (i + 2 < ss.length && ss[i + 1] < q) i++;
  const f = Math.max(0, Math.min(1, (q - ss[i]) / Math.max(1e-9, ss[i + 1] - ss[i]))), a = P0[i], b = P0[i + 1];
  const ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy) || 1;
  return { x: a[0] + ux * f, y: a[1] + uy * f, ux: ux / L, uy: uy / L, lx: -uy / L, ly: ux / L };
}
/* a sportbike at (x, y) heading a, rolling at U m/s, its controls set each step by ctl(v, b, t) */
function ride(x, y, a, U, ctl, secs, each) {
  const v = s.makeVehicle(0, 'sportbike', { x, y, angle: a }, 'T' + (n * 10 + Math.round(U)));
  v.path = []; v.testBike = true;
  s.step(1 / 30);
  const b = s.chassisOf(v);
  b.vx = U * Math.cos(a); b.vy = U * Math.sin(a); for (const W of b.wheels) W.w = U / W.r; b.bal = null;
  v.ctl = { throttle: 0.2, brake: 0, steer: 0, dir: 1, handbrake: false, lean: 0 };
  let t = 0;
  HOLD = () => { if (!v.riderOff) ctl(v, b, t); };
  for (let i = 0; i < 30 * secs; i++) { s.step(1 / 30); t += 1 / 30; if (each) each(v, b, t); }
  HOLD = null;
  return { v, b };
}
const keep = (U) => (v, b) => { const u = B.noseSpeed(b); v.ctl.throttle = Math.max(0, Math.min(1, 0.25 + 0.6 * (U - u))); v.ctl.brake = u > U + 1 ? 0.2 : 0; v.ctl.dir = 1; };
const gone = (v) => { v.hp = 0; v.destroyed = true; v.x = -300; v.y = -300; };

/* ---- on the motorway itself ---- */
const p0 = along(dk.sMw - 900), a0 = Math.atan2(p0.uy, p0.ux), x0 = p0.x + p0.lx * 8, y0 = p0.y + p0.ly * 8;

test('He holds on through his hardest braking; thrown into a car across his lane he leaves it at his own speed and is hurt where he meets it', () => {
  const r1 = ride(x0, y0, a0, 30, (v, b, t) => { if (t < 1) keep(30)(v, b); else { v.ctl.throttle = 0; v.ctl.brake = 1; } v.ctl.lean = 0; }, 7);
  assert(!r1.v.riderOff, 'thrown off by his own brakes: ' + JSON.stringify(r1.v.riderOff));
  assert(Math.hypot(r1.b.vx, r1.b.vy) < 0.5, 'it did not stop');
  gone(r1.v);
  const q = along(dk.sMw - 900 + 70), M = s.makeVehicle(0, 'utility', { x: q.x + q.lx * 8, y: q.y + q.ly * 8, angle: Math.atan2(q.uy, q.ux) + Math.PI / 2 }, 'TCAR');
  M.path = []; M.testBike = true;
  let launch = null;
  const r2 = ride(x0, y0, a0, 25, (v, b) => { keep(25)(v, b); v.ctl.lean = 0; }, 6, (v) => {
    if (v.riderOff && !launch) { const u = s.units.find((w) => w.id === v.riderOff.id); launch = { u, sp: u && u.thrown ? Math.hypot(u.thrown.vx, u.thrown.vy) : 0 }; }
  });
  assert(launch && launch.u, 'he stayed on through a car');
  assert(launch.sp > 0.85 * 25, 'he left at ' + launch.sp.toFixed(1) + ' m/s from 25');
  assert((launch.u.wounds || []).some((w) => w.cause === 'blunt' || /blunt/.test(String(w.type || ''))) || !launch.u.alive, 'meeting the car did not hurt him');
  gone(r2.v); gone(M);
});

test('Leaned past what its tread holds it goes down: it slides on its own body, he slides on, and a made road burns him', () => {
  /* (The race 7.91) its lean as it slides, not where it comes to rest: sliding 80 m on its side it may cross the
     carriageway and stop against its edge, stood up there (it did once the rider's push grew with his speed, bikes.ts
     vCap: the same fall, a slide a few centimetres other) */
  let slid = 0;
  const r = ride(x0, y0, a0, 25, (v, b, t) => { keep(25)(v, b); v.ctl.lean = t > 0.5 ? 58 * D2R : 0; }, 9, (v, b) => { if (v.riderOff && B.noseSpeed(b) > 5) slid = Math.max(slid, Math.abs(B.leanOf(b))); });
  assert(r.v.riderOff && /down/.test(r.v.riderOff.why), 'he did not come off as it went down: ' + JSON.stringify(r.v.riderOff));
  assert(slid > 60 * D2R, 'it did not slide on its side (' + (slid / D2R).toFixed(0) + ' degrees)');
  const u = s.units.find((w) => w.id === r.v.riderOff.id);
  assert(u && (u.wounds || []).some((w) => w.cause === 'burn' && w.region === 'legs'), 'no friction burn after a slide from 90 km/h');
  gone(r.v);
});

/* ---- TEST BED: flat, firm and empty (a marked stand-in no player sees): the ground at 0, nothing standing ---- */
s.heightAt = () => 0; s.decks = null;
for (const o of s.objects) if (o) { o.hp = 0; o.x = -500; o.y = -500; }
if (s.rebuildSpatial) s.rebuildSpatial();
S.chassisModel.soilGrip = function () { return { mu: 1, rr: 0, tmu: 0.8, tK: 0.025, sink: 0, name: 'test bed' }; };

test('It leans as a bend asks of it, tan(lean) = v^2 / (g R)', () => {
  let psi0 = null, t0 = 0, lean = 0, k = 0, sp = 0;
  const r = ride(1000, 1000, 0, 15, (v, b, t) => { keep(15)(v, b); v.ctl.lean = t > 0.5 ? 20 * D2R : 0; }, 6, (v, b, t) => {
    if (t >= 3 && psi0 == null) { psi0 = v.angle; t0 = t; }
    if (t >= 3) { lean += B.leanOf(b); sp += B.noseSpeed(b); k++; }
  });
  let dpsi = r.v.angle - psi0; dpsi = Math.atan2(Math.sin(dpsi), Math.cos(dpsi));
  const w = dpsi / (6 - t0), U = sp / k, R = U / Math.abs(w), want = Math.atan(U * U / (9.81 * R)), got = Math.abs(lean / k);
  assert(Math.abs(got - 20 * D2R) < 3 * D2R, 'it leaned ' + (got / D2R).toFixed(1) + ' degrees for 20');
  assert(Math.abs(got - want) < 3.5 * D2R, 'at ' + U.toFixed(1) + ' m/s on a bend of ' + R.toFixed(0) + ' m it leans ' + (got / D2R).toFixed(1) + ', the law ' + (want / D2R).toFixed(1));
  gone(r.v);
});

test('Nobody steering, it stands itself up at speed; at a crawl it falls', () => {
  const free = (U) => ride(1000, 1100, 0, U, (v, b, t) => { keep(U)(v, b); v.ctl.hold = 0; v.ctl.lean = 0; if (t < 0.05) b.wx += 0.6 * Math.cos(v.angle); }, 4);
  const fast = free(10), lf = Math.abs(B.leanOf(fast.b));
  assert(lf < 2 * D2R, 'at 10 m/s it ends ' + (lf / D2R).toFixed(1) + ' degrees over');
  gone(fast.v);
  const slow = free(3), ls = Math.abs(B.leanOf(slow.b));
  assert(ls > 30 * D2R || slow.v.riderOff, 'at 3 m/s it stood (' + (ls / D2R).toFixed(1) + ' degrees)');
  gone(slow.v);
});

test('To lean into a bend to its right he first turns the front to its left', () => {
  let first = 0, last = 0;
  const r = ride(1000, 1200, 0, 20, (v, b, t) => { keep(20)(v, b); v.ctl.lean = t > 0.5 ? 15 * D2R : 0; }, 3, (v, b, t) => {
    const F = b.wheels.find((w) => w.steer), d = F ? F.d : 0;
    if (t > 0.5 && !first && Math.abs(d) > 0.1 * D2R) first = Math.sign(d);
    if (t > 2.5) last = d;
  });
  assert(first < 0, 'the front first turned ' + (first > 0 ? 'right' : 'nowhere'));
  assert(last > 0, 'held in the bend the front is not turned into it (' + (last / D2R).toFixed(2) + ' degrees)');
  assert(B.leanOf(r.b) > 10 * D2R, 'it did not lean right');
  gone(r.v);
});

console.log(n + ' passed');
