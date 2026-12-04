/* Aboard the Stork 7.104: the radar aircraft's cabin drawn in its own frame, its crew the battle's own soldiers, and a
   rider who walks it (src/aew-cabin.ts, gl-world.js craftPass, src/aew-crew.ts).

   Shape and direction, not golden numbers.

   THE FRAME: a point of the cabin put into the world through w = O + A c is the point the battle draws for the same place
   on the aircraft (battle-air.js frame(): x forward, y up, z to port); there, 150 km off the map, the world's 32-bit numbers
   step by 15.6 mm, and the frame's own by less than a micrometre.
   THE LOOK: a look along the cabin, carried into the world, has the aircraft's bank as its roll; a look out along a wing in
   that bank goes down or up by it.
   THE CREW: thirteen crewmen and a rider, soldiers of the battle dressed as aircrew (flight overalls, a headset); a side of
   the Foundry's frames, which keeps no men, flies none.
   THE CABIN: its aisle walks from the rest seats to the steps; a chair, a console and the wall are in the way. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, CR = CinderAEWCrew, C0 = globalThis.CinderCampaign;
if (C0 && C0.exerciseModel) C0.exerciseModel.simulate = false;
if (C0 && C0.wingModel) C0.wingModel.simulate = false;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const say = (...a) => console.log('     ' + a.join(' '));
const skirmish = (seed, factions) => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: factions || ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 480 };
  return new S(seed);
};
/* the cabin's file, which is the page's, with as much of a page as it asks for */
const page = { console, Math, Date, JSON, Map, Set, WeakMap, Float32Array, Uint8Array, Array, Object, Number, String, performance: { now: () => 0 },
  setInterval: () => 0, clearInterval() {}, addEventListener() {},
  document: { createElement: () => ({ style: {}, getContext: () => null, querySelector: () => null }), querySelector: () => null, body: { appendChild() {} }, pointerLockElement: null },
  CinderGL: { pov: { free: {} }, internal: {}, api: { col: (c) => c } }, CinderAEWCrew: CR };
page.globalThis = page;
vm.runInNewContext(fs.readFileSync(base + 'aew-cabin.js', 'utf8'), page);
const CB = page.CinderAEWCabin;

test('the frame: a point of the cabin goes where the battle draws it, and there the frame is exact where the world is not', () => {
  const P = { x: -150000, y: 2100, z: 7460, angle: 271 * Math.PI / 180 - Math.PI / 2, pitch: .02, roll: .35 }, A = CB.axes(P);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ax = [A.slice(0, 3), A.slice(3, 6), A.slice(6, 9)];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) assert.ok(Math.abs(dot(ax[i], ax[j]) - (i === j ? 1 : 0)) < 1e-12, 'its axes square and of unit length');
  /* battle-air.js frame(): f forward, r0 = (sin a, -cos a, 0) to port, u0 = r0 x f, rolled: r = r0 cos - u0 sin, u = u0 cos + r0 sin */
  const cy = Math.cos(P.angle), sy = Math.sin(P.angle), cp = Math.cos(P.pitch), sp = Math.sin(P.pitch), f = [cy * cp, sy * cp, sp], r0 = [sy, -cy, 0];
  const u0 = [r0[1] * f[2] - r0[2] * f[1], r0[2] * f[0] - r0[0] * f[2], r0[0] * f[1] - r0[1] * f[0]], cr = Math.cos(P.roll), sr = Math.sin(P.roll);
  const r = [0, 1, 2].map((k) => r0[k] * cr - u0[k] * sr), u = [0, 1, 2].map((k) => u0[k] * cr + r0[k] * sr);
  const m = [3.6, .2, -.9];                                            // a point of the model: 3.6 m forward, 0.2 up, 0.9 to port
  const drawn = [0, 1, 2].map((k) => [P.x, P.y, P.z][k] + m[0] * f[k] + m[1] * u[k] + m[2] * r[k]);
  const c = [m[0], -m[2], m[1] - CB.FLOOR], O = [0, 1, 2].map((k) => [P.x, P.y, P.z][k] + A[6 + k] * CB.FLOOR);
  const ours = [0, 1, 2].map((k) => O[k] + A[k] * c[0] + A[3 + k] * c[1] + A[6 + k] * c[2]);
  const miss = Math.hypot(ours[0] - drawn[0], ours[1] - drawn[1], ours[2] - drawn[2]);
  say('the model\'s point (3.6, 0.2, 0.9 to port) through the cabin\'s frame: ' + (miss * 1e9).toFixed(3) + ' nm from where the battle draws it');
  assert.ok(miss < 1e-6, 'the same place');
  /* a hand 0.35 m in front of the eye, both where the aircraft is: in the world's float32 and in the frame's */
  const f32 = Math.fround, eye = 151234.567, hand = eye + .3517;
  const world = Math.abs((f32(hand) - f32(eye)) - .3517), frame = Math.abs(f32(1.62 + .3517) - f32(1.62) - .3517);
  say('a hand 0.3517 m from the eye at 151 km: drawn ' + (world * 1000).toFixed(2) + ' mm out in the world\'s numbers, ' + (frame * 1e6).toFixed(3) + ' um in the frame\'s');
  assert.ok(world > .003 && frame < 1e-6, 'the world steps by centimetres there, the frame by nothing to speak of');
});

test('the look: along the cabin it rolls with the bank; out along a wing it goes down or up by it', () => {
  const A = CB.axes({ angle: 0, pitch: 0, roll: .35 }), fwd = CB.worldLook(A, 0, 0), wing = CB.worldLook(A, Math.PI / 2, 0);
  say('banked 20 deg: looking forward, roll ' + (fwd.roll * 180 / Math.PI).toFixed(1) + ' deg, pitch ' + (fwd.pitch * 180 / Math.PI).toFixed(1) + '; looking to starboard, pitch ' + (wing.pitch * 180 / Math.PI).toFixed(1));
  assert.ok(Math.abs(Math.abs(fwd.roll) - .35) < 1e-9 && Math.abs(fwd.pitch) < 1e-9, 'the horizon tilts by the bank');
  assert.ok(Math.abs(Math.abs(wing.pitch) - .35) < 1e-9, 'along the wing the view goes down (or up) by it');
  const level = CB.worldLook(CB.axes({ angle: 1.1, pitch: 0, roll: 0 }), .4, -.1);
  assert.ok(Math.abs(level.roll) < 1e-12 && Math.abs(level.yaw - 1.5) < 1e-12 && Math.abs(level.pitch + .1) < 1e-12, 'level, a look in the cabin is the heading plus the look');
});

test('the crew: thirteen and a rider, soldiers of the battle dressed as aircrew; the Foundry flies none', () => {
  const s = skirmish(5), w = s.aewStation({ x: -150000, y: 0, axis: 0, team: 0, at: .1 });
  CR.step(s);
  const X = s.aewCrew(w.id), units = X.crew.map((c) => s.unitById(c.unit)).filter(Boolean), rider = X.rider && s.unitById(X.rider.unit);
  say(X.crew.length + ' crewmen, rider ' + (rider ? (X.rider.name + ', ' + X.rider.role) : 'none') + '; dress: ' + units[0].crewDress.coverall + ' overalls, ' + units[0].headgear);
  assert.equal(units.length, 13, 'the crew, soldiers of the battle');
  assert.ok(rider && rider.aboardAew === w.id && rider.alive === false && rider.editorRemoved, 'and a rider, kept off the field as they are');
  assert.ok(units.concat([rider]).every((u) => u.crewDress && u.crewDress.coverall && !u.crewDress.camo && u.headgear === 'headset' && !u.armour), 'in flight overalls with a headset, no armour');
  assert.ok(units.filter((u) => u.crewDress.gloves > 0).length === 3, 'flying gloves the flight deck\'s, not the mission crew\'s');
  const f = skirmish(5, ['machines', 'federation']), v = f.aewStation({ x: -150000, y: 0, axis: 0, team: 0, at: .1 });
  CR.step(f);
  const aboard = f.units.filter((u) => u.aboardAew === v.id).length;
  say('the Foundry\'s: unmanned ' + !!v.unmanned + ', ' + aboard + ' men aboard, a crew\'s picture ' + JSON.stringify(f.aewCrew(v.id)));
  assert.ok(v.unmanned && aboard === 0 && f.aewCrew(v.id) === null, 'the works keeps no crews');
});

test('the cabin: its aisle walks from the rest seats to the steps; a chair, the wall and the galley stop a man', () => {
  const R = CB.R_BODY, aisle = CB.walkTo(-3.1, 0, 8.6, 0), chair = CB.walkTo(3.6, 0, 3.6, -1.5), wall = CB.walkTo(.4, 0, .4, 2), galley = CB.walkTo(-3.3, -1.2, -4.5, -1.2);
  say('aft to forward along the aisle: to x ' + aisle[0].toFixed(2) + ' (the steps begin at 8.72); into One\'s chair: stopped at y ' + chair[1].toFixed(2) +
    '; to the starboard wall: y ' + wall[1].toFixed(2) + '; aft along the port side: stopped at the galley, x ' + galley[0].toFixed(2));
  assert.ok(aisle[0] > 8.4 && Math.abs(aisle[1]) < .35, 'the aisle is clear to the foot of the steps');
  assert.ok(chair[1] > -.33 + R - .02 && chair[1] < 0, 'his chair is in the way');
  assert.ok(wall[1] < 1.42 - R + .02 && wall[1] > 1, 'the wall is in the way');
  assert.ok(galley[0] > -3.88 + R - .02 && galley[0] < -3.5, 'the galley is in the way');
});

console.log(n + ' passed');
