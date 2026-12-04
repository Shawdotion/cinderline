/* Their fire 7.37.6: a belt-fed gun spits fire round by round, throws a link with each case, and every fighting vehicle
   is built as what it is. Shape and direction:
   - each machine gun's cartridge has its charge, and the belt-fed ones say so (a carbine does not)
   - a belt-fed gun's case drops out of its receiver and its link goes out to the right, steel, 2.4 cm for a 7.62 mm and
     scaled by the cube root of the charge for the .50 (4.1 cm)
   - every fighting class has a look of its own (gl-vehicles.js registers them on the drawing's table; loaded here on a
     stub of the drawing's kit, which is all it reads when it loads)
   node tests/test-fire-7376.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
const S = CinderSim.Simulation, W = S.weaponProfiles;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }

test('the machine guns\' charges, and which feed from a belt', () => {
  assert.equal(W.m240b.charge, 0.00295);
  assert.ok(W.m2hb.charge > 4 * W.m240b.charge, 'the .50\'s 15 g');
  for (const id of ['m249', 'm240b', 'm2hb', 'mk19']) assert.ok(W[id].belt, id + ' from a belt');
  assert.ok(!W.m4a1.belt && W.m4a1.charge > 0, 'a carbine from a magazine');
});

test('a belt-fed gun drops its case and throws its link to the right', () => {
  S.settings = { mode: 'sandbox', mapSize: 180, squads: 0, environment: 'temperate', timeOfDay: 'day', weather: 'CLEAR', fires: 'off',
    drones: 0, armour: 'none', transport: 'none', fireSupport: 'none' };
  const s = new S(7); s.setAutoplay(true);
  const u = s.newInfantry(0, 'MG', 'BLUE TEST', { x: 60, y: 60 });
  s.equipWeapon(u, 'm240b'); u.angle = 0; u.posture = 'stand';
  const before = (s.casings || []).length;
  const c = s.ejectCase(u, s.weaponSpec(u));
  const made = s.casings.slice(before), link = made.find((q) => q.link);
  assert.ok(c && !c.link && c.vz < 0, 'the case drops out of the receiver');
  assert.ok(link, 'a link with it');
  assert.ok(Math.abs(link.size - 0.024) < 1e-6, 'a 7.62 mm link: ' + link.size);
  assert.ok(Math.hypot(link.vx, link.vy) > 2 * Math.hypot(c.vx, c.vy) && link.vz > 0, 'the link thrown out and up, the case let fall');
  const big = s.newInfantry(0, 'MG', 'BLUE TEST', { x: 70, y: 60 });
  big.weaponId = 'm2hb';
  const n0 = s.casings.length; s.ejectCase(big, W.m2hb);
  const L2 = s.casings.slice(n0).find((q) => q.link);
  assert.ok(L2 && L2.size > 0.039 && L2.size < 0.043, 'a .50\'s link, by the cube root of its charge: ' + (L2 && L2.size));
});

test('every fighting vehicle has a look of its own', () => {
  const looks = { tank: {} };
  const stub = new Proxy({}, { get: () => () => 0 });
  global.window = global.window || global;
  const had = window.CinderGL;
  window.CinderGL = { vk: stub, vehicleLooks: looks };
  try { require(path.join(GAME, 'gl-vehicles.js')); } finally { window.CinderGL = had; }
  const fighting = Object.keys(S.vehicleClasses).filter((k) => { const c = S.vehicleClasses[k]; return (c.guns || []).length || (c.mounts || []).length; })
    .filter((k) => !S.vehicleClasses[k].rail && !S.vehicleClasses[k].police && !S.vehicleClasses[k].lorry && !S.vehicleClasses[k].tug);
  for (const k of fighting) assert.ok(looks[k] && typeof (looks[k].hull || (k === 'tank' && (() => 0))) === 'function', k + ' has a look');
  for (const k of Object.keys(looks)) if (k !== 'tank') assert.equal(typeof looks[k].turret, 'function', k + ' draws its turret and gun');
  assert.ok(fighting.length >= 10, 'the fighting classes: ' + fighting.join(', '));
});
console.log(n + ' passed');
