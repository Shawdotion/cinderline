/* Riders 7.113: the men in a helicopter's seats ride it as the battle's men ride everything else (aboard.ts rideStep),
   driven by what their seats feel of the aircraft's own motion (rotors.ts rotorFelt). Shape and direction:
   - standing on its wheels, a man feels his weight through his seat and sits still
   - the felt force is the airframe's motion at his place: the nose pitching up presses the front row into its seats and
     lifts the back row by the pitch's change times the length between them; in a balanced turn nothing pushes along the
     benches and the floor presses up by one over the cosine of the bank (a marked test bed: an airframe moved by hand)
   - flown by its forces, lifted into the hover, flown off and put down, the men are moved by it: braced in the rough
     of it, pressed up as it climbs away, swaying more in flight than on the ground
   - a man killed in his seat goes as a body with nothing holding it up: forward to what stops him
   - the cabin draws each man from his ride in the battle and keeps no trunk of its own; switched off, nobody rides, and
     the battle is the same to the bit either way (nothing the battle decides reads a ride)
   node tests/test-riders-7113.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
globalThis.CinderTween = require(path.join(TREE, 'draw-tween.js'));
const CC = require(path.join(TREE, 'cabin.js'));
const S = CinderSim.Simulation, RT = CinderRotors.model, AB = S.aboardModel, RIDE = S.rotorRideModel, G = 9.81, DEG = Math.PI / 180;
const tests = []; const test = (n, f) => tests.push([n, f]);
const DT = 1 / 30;

/* open ground with nobody fighting on it; a Mi-8 on its wheels with eight men of side 0 in its seats */
function field() {
  S.settings = { mode: 'battle', mapSize: 600, biome: 'summer', seed: 4 };
  const s = new S(4); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  s.step(DT);
  const at = s.rotorSpot({ x: 150, y: 300 }, CinderRotors.TYPES.mi8, 150);
  const h = s.rotorMake('mi8', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'RIDE 1' });
  const men = s.units.filter((u) => u.alive && !u.vehicleCrew && !u.mounted).slice(0, 8);
  for (const u of men) s.rotorBoard(h, u);
  return { s, h, at, men };
}
const ridesOf = (h) => h.ride.filter(Boolean).map((c) => c.ride).filter(Boolean);
const rms = (a) => Math.sqrt(a.reduce((q, x) => q + x * x, 0) / Math.max(1, a.length));
const digest = (s) => { let x = 0x811c9dc5; const N = (v) => { const t = String(v); for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } };
  for (const u of s.units) { N(u.x); N(u.y); N(u.hp); N(u.facing); N(u.intent); } for (const r of s.rotors) { N(r.x); N(r.y); N(r.h); N(r.angle); N(r.speed); N(r.pitch); N(r.roll); N(r.state); } return x; };

test('standing on its wheels, a man feels his weight through his seat and sits still', () => {
  const { s, h } = field();
  for (let i = 0; i < 150; i++) s.step(DT);
  /* (it sits as the ground under it does, a few degrees off level here: his weight is then a little off the floor's
     normal, along the slope) */
  const site = RT.riderSite(s, h, 0, {}), f = s.feltAt(h, site.x, site.y, site.z, {}), tilt = Math.atan2(Math.hypot(f.fx, f.fy), f.fz);
  assert.ok(Math.abs(f.f - G) < .02 && Math.abs(tilt - Math.hypot(h.pitch, h.roll)) < .5 * DEG, 'his seat presses up with his weight, as the ground tips it: ' + [f.fx, f.fy, f.fz].map((v) => v.toFixed(3)) + ', ' + (tilt / DEG).toFixed(2) + ' deg off its floor');
  const R = ridesOf(h);
  assert.equal(R.length, 8, 'all eight ride');
  for (const r of R) assert.ok(Math.abs(r.thv) + Math.abs(r.phv) + Math.abs(r.sv) < 1e-3 && Math.abs(r.th - r.ref) < 3 * DEG && Math.abs(r.ph) < 3 * DEG, 'sat still: ' + ((r.th - r.ref) / DEG).toFixed(2) + ', ' + (r.ph / DEG).toFixed(2) + ' deg');
});

test('the felt force is the airframe\'s motion at his place: a pitch-up presses the front row down and lifts the back; a balanced turn presses up by 1/cos of the bank (test bed)', () => {
  /* TEST BED: an airframe moved by hand, not flown, so that the motion is known exactly */
  const T = CinderRotors.TYPES.mi8, dt = 1 / 60;
  const mk = () => ({ id: 'bed', kind: 'mi8', type: T, x: 300, y: 300, h: 30, angle: 0, speed: 0, pitch: 0, roll: 0, state: 'ENROUTE', felt: null, fm: null });
  const sim = { time: 0, rotorBase: (q) => q.h, rotorFelt: S.prototype.rotorFelt };
  /* hovering still, then the nose coming up at alpha = 0.8 rad/s^2 */
  let h = mk(), q = 0;
  for (let k = 0; k < 40; k++) { sim.time += dt; if (k >= 20) { q += .8 * dt; h.pitch += q * dt; } RT.feltStep(sim, h, dt); }
  const a = RT.riderSite(sim, h, 0, {}), b = RT.riderSite(sim, h, 18, {});
  const fa = sim.rotorFelt(h, a.x, a.y, a.z, {}), fb = sim.rotorFelt(h, b.x, b.y, b.z, {});
  const want = .8 * (a.x - b.x);
  assert.ok(fa.fz > G && fb.fz < G, 'the front row pressed down (' + fa.fz.toFixed(2) + '), the back lifted (' + fb.fz.toFixed(2) + ')');
  assert.ok(Math.abs((fa.fz - fb.fz) - want) < .05 * want, 'by alpha times the length between them: ' + (fa.fz - fb.fz).toFixed(3) + ' of ' + want.toFixed(3) + ' m/s^2');
  /* a balanced turn at 40 m/s and 0.2 rad/s: banked atan(v w / g) */
  h = mk(); sim.time = 0;
  const v = 40, w = .2, bank = Math.atan(v * w / G), R = v / w, c = { x: 300, y: 300 + R };
  for (let k = 0; k < 90; k++) { sim.time += dt; const th = -Math.PI / 2 + w * sim.time; h.x = c.x + R * Math.cos(th); h.y = c.y + R * Math.sin(th); h.angle = th + Math.PI / 2; h.roll = bank; RT.feltStep(sim, h, dt); }
  const m = RT.riderSite(sim, h, 6, {}), f = sim.rotorFelt(h, 0, 0, m.z, {});
  assert.ok(Math.abs(f.fx) < .05 && Math.abs(f.fy) < .05, 'nothing along the benches or across: ' + f.fx.toFixed(3) + ', ' + f.fy.toFixed(3));
  assert.ok(Math.abs(f.fz - G / Math.cos(bank)) < .03, 'the floor presses up by 1/cos of ' + (bank / DEG).toFixed(1) + ' deg: ' + f.fz.toFixed(3) + ' of ' + (G / Math.cos(bank)).toFixed(3));
});

test('flown by its forces, lifted into the hover, flown off and put down, the men are moved by it', () => {
  const { s, h, at } = field();
  for (let i = 0; i < 30; i++) s.step(DT);
  const ground = []; for (let i = 0; i < 60; i++) { s.step(DT); for (const r of ridesOf(h)) ground.push(r.thv, r.phv); }
  s.rotorHover(h, at, 12, { heading: 0 });
  let up = 0, braced = 0, n = 0;
  const air = [];
  for (let i = 0; i < 30 * 25; i++) {
    s.step(DT);
    if (h.h > .5 && h.h < 8 && h.felt) { const st = RT.riderSite(s, h, 0, {}), f = s.rotorFelt(h, st.x, st.y, st.z, {}); up = Math.max(up, f.fz - G); }
    if (h.h > 2) for (const r of ridesOf(h)) { air.push(r.thv, r.phv); n++; if (r.tone > 1.5) braced++; }
  }
  /* out a kilometre and back in to a spot, so the approach has its length (from the hover straight to a spot 330 m off
     he is too high to stop on it, and goes round) */
  const lz = s.rotorSpot({ x: 480, y: 300 }, h.type, 120) || { x: 480, y: 300 };
  s.rotorFly(h, [{ x: 1300, y: 300 }], 'land', { lz, task: 'insert' });
  let landedAt = null, bump = 0;
  for (let i = 0; i < 30 * 150 && landedAt == null; i++) {
    s.step(DT);
    for (const r of ridesOf(h)) { air.push(r.thv, r.phv); n++; if (r.tone > 1.5) braced++; }
    if (h.state === 'LANDED') landedAt = s.time;
  }
  for (let i = 0; i < 15; i++) { s.step(DT); for (const r of ridesOf(h)) bump = Math.min(bump, r.s); }
  assert.ok(up > .3, 'pressed up as it climbs away from the ground: ' + up.toFixed(2) + ' m/s^2 over his weight');
  assert.ok(landedAt != null, 'put down at ' + landedAt);
  assert.ok(rms(air) > 10 * rms(ground) && rms(air) > .5 * DEG, 'they sway more in the air (their trunks turning ' + (rms(air) / DEG).toFixed(3) + ' deg/s) than on the ground (' + (rms(ground) / DEG).toFixed(4) + ')');
  assert.ok(braced > 0, 'braced in the rough of it (' + braced + ' of ' + n + ' man-steps)');
  assert.ok(bump < 0, 'the wheels meet the ground and they sink on their seats: ' + (bump * 1000).toFixed(1) + ' mm');
  assert.ok(RIDE.stats.steps > 0 && RT.felt.stats.steps > 0, 'stepped by the battle');
});

test('a man killed in his seat goes as a body with nothing holding it up: forward to what stops him', () => {
  const { s, h, at, men } = field();
  s.rotorHover(h, at, 12, { heading: 0 });
  for (let i = 0; i < 30 * 12; i++) s.step(DT);
  const u = men[2], i = h.seats.indexOf(u.id);
  u.dead = true; u.hp = 0;
  for (let k = 0; k < 60; k++) s.step(DT);
  const R = h.ride[i].ride;
  assert.ok(R.tone < .05, 'nothing holds him up: tone ' + R.tone.toFixed(3));
  assert.ok(Math.abs(R.th - AB.stops.sit[1]) < 1e-9, 'forward to his stop (' + (R.th / DEG).toFixed(1) + ' deg of ' + (AB.stops.sit[1] / DEG).toFixed(1) + ')');
  const other = h.ride[h.seats.indexOf(men[3].id)].ride;
  assert.ok(Math.abs(other.th - other.ref) < 5 * DEG, 'the man beside him sits on: ' + ((other.th - other.ref) / DEG).toFixed(2) + ' deg');
});

test('the cabin draws each man from his ride in the battle; switched off nobody rides, and the battle is the same to the bit', () => {
  assert.equal(CC.K.trunk, undefined, 'the cabin keeps no trunk of its own');
  const { s, h, at, men } = field();
  s.rotorHover(h, at, 12, { heading: 0 });
  CC.focus(h);
  for (let i = 0; i < 30 * 8; i++) { CinderTween.before(s); s.step(DT); CinderTween.after(s); CC.sample(s); }
  for (const u of men) {
    const m = CC.manAt(h, u), c = h.ride[h.seats.indexOf(u.id)], d = AB.drawn(c, CC.pose(h).alpha, [0, 0, 0, 0, 0]);
    assert.ok(m.sway.ride && m.sway.ride.every((v, k) => Math.abs(v - d[k]) < 1e-12), 'man ' + u.id + ' drawn from his ride: ' + JSON.stringify(m.sway.ride));
  }
  /* on and off, the same battle */
  const go = (on) => { RIDE.on = on; const F = field(); F.s.rotorHover(F.h, F.at, 12, { heading: 0 }); for (let i = 0; i < 30 * 10; i++) F.s.step(DT); RIDE.on = true; return F; };
  const A = go(true), B = go(false);
  assert.ok(B.h.ride.every((c) => c === null), 'off: nobody rides');
  assert.equal(digest(A.s), digest(B.s), 'the battle the same to the bit with the ride on and off');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
