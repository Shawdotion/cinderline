/* Head out 7.277: shapes and directions. A tracked hull's driver up in his hatch sits there, on his own floor, his lid
   swung aside, clear of his opening (boarding.ts crewOutside 'head', BOARD.lidOf); the gun is held over his head by the deck clearance where
   his hatch lies under it and nowhere else (gunlay.ts clearElevation); the Basilisk's bustle rack, which nothing lifts, is
   not brought round over his hatch while he is up (turretBarred): live, against an enemy behind it, the commander orders
   him in first and the turret waits until he is.  node tests/test-headout-7277.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, B = S.boardingModel, DEG = 180 / Math.PI;
let n = 0;
function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { console.log('FAIL ' + name + ': ' + String(e.message).split('\n')[0]); process.exitCode = 1; } }
/* an empty field (as the gallery's page scene: no men, no buildings), and a vehicle on it with its crew */
function field() {
  S.settings = { squads: 2, mapSize: 240, mode: 'economy', environment: 'summer', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', fireSupport: 'none', drones: 0 };
  const s = new S(741); s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = []; return s;
}
function put(s, key, x, y, team) { const v = s.makeVehicle(team || 0, key, { x, y, angle: 0 }, key + (team || 0) + '-' + s.vehicles.length); v.path = []; s.ensureVehicle(v); if (s.ensureOccupants) s.ensureOccupants(v); if (s.ensureMounts) s.ensureMounts(v); return v; }
const run = (s, t, each) => { for (let i = 0, k = Math.round(t * 30); i < k; i++) { s.step(1 / 30); if (each) each(); } };
const driver = (s, v) => s.crewOutside(v, []).find(m => m.c.station === 'Driver' && m.kind === 'head');
const rel = (v) => Math.atan2(Math.sin(v.turretAngle - v.angle), Math.cos(v.turretAngle - v.angle));

const s = field(), K = put(s, 'carrier', 100, 120), T = put(s, 'tank', 100, 40);
run(s, 2);
const kc = s.vehicleClass(K), A = B.hatchOf(kc, 'Driver'), over = Math.atan2(A.y * kc.d, A.x * kc.w);

test('A head-out driver sits in his hatch on his own floor, his lid swung aside', () => {
  const m = driver(s, K);
  assert.ok(m, 'the Kestrel\'s driver is up in his hatch');
  assert.ok(m.seat > .3, 'he sits (seat ' + m.seat + ')');
  assert.ok(Math.abs(m.f - .6) < .01, 'on the hull\'s floor (' + m.f + ')');
  const L = B.lidOf(kc, 'Driver', kc.w, kc.d, kc.h);
  assert.ok(L && L.swing, 'a turreted tracked hull\'s driver\'s lid swings');
  assert.ok(Math.abs(L.y - A.y * kc.d) >= B.hatchSize, 'aside, clear of his opening (' + L.y.toFixed(2) + ' m across, the hatch at ' + (A.y * kc.d).toFixed(2) + ')');
});

test('The gun is held over his head where his hatch lies under it, and nowhere else', () => {
  const eK = s.clearElevation(K, over) * DEG, eT = s.clearElevation(T, 0) * DEG, back = s.clearElevation(K, Math.PI);
  console.log('  over the Kestrel\'s driver ' + eK.toFixed(1) + ' deg, over the Basilisk\'s ' + eT.toFixed(1) + ' deg');
  assert.ok(eK > 25 && eK < 35, 'the Kestrel: ' + eK);
  assert.ok(eT > 10 && eT < 25, 'the Basilisk: ' + eT);
  assert.ok(back < 0, 'over the back deck, no floor (' + back + ')');
});

test('The Basilisk\'s rack is not brought over his hatch while he is up: 150 to 180 degrees either side', () => {
  for (const d of [150, 160, 180, -150, -170]) assert.ok(s.turretBarred(T, d / DEG), 'barred at ' + d);
  for (const d of [0, 90, 140, -140]) assert.ok(!s.turretBarred(T, d / DEG), 'free at ' + d);
  for (let d = -180; d < 180; d += 10) assert.ok(!s.turretBarred(K, d / DEG), 'the Kestrel has no rack: ' + d);
});

test('Live: an enemy behind it, the driver is ordered in before the rack comes over, and never under it', () => {
  const s2 = field(), t = put(s2, 'tank', 100, 60), e = put(s2, 'tank', 30, 60, 1);
  /* (both held where they stand: the turret, not the hull, is what turns) */
  const d0 = s2.driveVehicle; s2.driveVehicle = function (u, dt) { if (u === t || u === e) { u.path = []; return; } return d0.call(this, u, dt); };
  let most = 0, under = 0, order = null, inAt = null;
  run(s2, 20, () => {
    const r = rel(t), up = !!driver(s2, t);
    most = Math.max(most, Math.abs(r)); if (up && s2.turretBarred(t, r)) under++;
    if (order == null && t.intent === 'Driver, close down') order = s2.time;
    if (order != null && inAt == null && !up) inAt = s2.time;
  });
  console.log('  turret to ' + (most * DEG).toFixed(0) + ' deg; "Driver, close down" at ' + (order || 0).toFixed(2) + ' s, in at ' + (inAt || 0).toFixed(2) + ' s; steps up under the rack: ' + under);
  assert.ok(most * DEG > 170, 'the turret came round');
  assert.ok(order != null && inAt != null && inAt >= order, 'ordered in, then in');
  assert.equal(under, 0, 'never up under the rack');
});
console.log(n + ' passed');
