/* Kick and port 7.125: a round's recoil from the gun's own figures, and the man who takes it (kick.js). Shape and direction:
   - the M4's free recoil is the carbine's published 4.5-5.5 J; every rifle, machine gun and sub-machine gun the battle
     fields with a cartridge in the rounds table has figures, and a pistol and a launcher keep their tables (null)
   - a brake takes most of the gas's push: the AK-74 climbs less than the AK-103, and less than its own round would
     with a flash hider
   - the weight takes the push: the M240B's impulse is twice the M4's, yet its butt comes back slower
   - the PKM on its bipod, against the 2000 fps film: about a centimetre back a round, no climb to speak of, and eight
     rounds walk it back into him by several centimetres
   - his hands: a quick, practised man's climb settles sooner and overshoots less than a slow novice's
   - switched off, nothing is worked out (the drawing's and first person's tables, as 7.123)
   node tests/test-kick-7125.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'rounds.js')); require(path.join(TREE, 'kick.js'));
const S = CinderSim.Simulation, KK = CinderKick, KM = S.kickModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
const sim = new S(3);
const man = sim.units.find((u) => u.team === 0 && u.alive && !u.vehicle);
function armed(id, posture) { man.weaponId = id; man.weapon = S.weaponProfiles[id].role || man.weapon; man.posture = posture; return man; }
/* the drawing's three springs (gl-world.js springStep), n rounds T apart: the peak of each, and the climb's trace */
function burst(K, n, T, dur) {
  const sp = [[K.fw, K.fz], [K.rw, K.rz], [K.sw, K.sz]], imp = [K.kick, K.rise, K.shove], s = [[0, 0], [0, 0], [0, 0]], pk = [0, 0, 0], tr = [];
  for (let t = 0, k = 0; t < dur; t += 1 / 240) {
    if (k < n && t >= k * T - 1e-9) { for (let i = 0; i < 3; i++) s[i][1] += imp[i]; k++; }
    for (let i = 0; i < 3; i++) { const [w, z] = sp[i]; s[i][1] += (-w * w * s[i][0] - 2 * z * w * s[i][1]) / 240; s[i][0] += s[i][1] / 240; pk[i] = Math.max(pk[i], s[i][0]); }
    tr.push([t, s[1][0], s[0][0] + s[2][0]]);
  }
  return { pk, tr };
}

test('the M4 kicks as an M4 does; long guns and pistols have figures, launchers keep their tables', () => {
  const m4 = KK.gun('m4a1');
  assert.ok(m4.E > 4.5 && m4.E < 5.5, 'M4 free recoil ' + m4.E.toFixed(2) + ' J');
  for (const id of ['ak74', 'ak103', 'svd', 'm249', 'pkm', 'm240b', 'mp5', 'g3']) assert.ok(KK.gun(id), id + ' has figures');
  /* (One gun 7.375) a pistol is worked out from its own figures too: the M9 is the catalogue's Beretta */
  assert.ok(KK.gun('m9') && KK.gun('m9').pistol && KK.gun('m9').J > 2.5 && KK.gun('m9').J < 4.5); assert.equal(KK.gun('rpg7'), null);
});
test('a brake takes most of the gas: the AK-74 climbs less than the AK-103 and than its round with a flash hider', () => {
  const a74 = KK.gun('ak74'), a103 = KK.gun('ak103');
  const W = S.weaponProfiles.ak74, R = CinderRounds.of('ak74');
  const bare = W.mass * W.speed + R.charge / 1000 * KM.gas;
  assert.ok(a74.J < .85 * bare, 'AK-74 ' + a74.J.toFixed(2) + ' N s against ' + bare.toFixed(2) + ' without its brake');
  assert.ok(a74.w0 < .7 * a103.w0, 'climb rate ' + a74.w0.toFixed(2) + ' against the AK-103\'s ' + a103.w0.toFixed(2));
});
test('the weight takes the push: the M240B\'s butt comes back slower than the M4\'s, at twice the impulse', () => {
  const m4 = KK.shot(sim, armed('m4a1', 'stand'), 'stand', {}), mg = KK.shot(sim, armed('m240b', 'stand'), 'stand', {});
  assert.ok(mg.gun.J > 1.8 * m4.gun.J);
  assert.ok(mg.kick < m4.kick, 'M240B ' + mg.kick.toFixed(2) + ' m/s, M4 ' + m4.kick.toFixed(2));
});
test('the PKM on its bipod, as filmed: a centimetre a round, no climb, a burst walks it back several centimetres', () => {
  const K = KK.shot(sim, armed('pkm', 'prone'), 'prone', {});
  const one = burst(K, 1, .1, 1), eight = burst(K, 8, 60 / (S.weaponProfiles.pkm.cyclic || 650), 1.2);
  assert.ok(one.pk[0] > .007 && one.pk[0] < .013, 'one round ' + (one.pk[0] * 100).toFixed(2) + ' cm');
  assert.ok(eight.pk[1] < .2 / 57.3, 'climb ' + (eight.pk[1] * 57.3).toFixed(2) + ' deg');
  const back = Math.max(...eight.tr.map((r) => r[2]));
  assert.ok(back > .025 && back < .055, 'eight rounds ' + (back * 100).toFixed(1) + ' cm back');
});
test('his hands: a quick, practised man settles sooner and overshoots less than a slow novice', () => {
  const u = armed('m4a1', 'stand'), p = sim.ensurePerson(u), was = p.skills.handling;
  p.skills.handling = 1; const pro = KK.shot(sim, u, 'stand', {});
  p.skills.handling = 0; const nov = KK.shot(sim, u, 'stand', {});
  p.skills.handling = was;
  assert.ok(pro.rw > nov.rw && pro.rz > nov.rz, 'spring ' + pro.rw.toFixed(1) + '/' + pro.rz.toFixed(2) + ' against ' + nov.rw.toFixed(1) + '/' + nov.rz.toFixed(2));
  const settle = (K) => { const b = burst(K, 1, 1, 1.2), pk = Math.max(...b.tr.map((r) => r[1])); let t = 0; for (const r of b.tr) if (Math.abs(r[1]) > .1 * pk) t = r[0]; return { t, under: -Math.min(...b.tr.map((r) => r[1])) / pk }; };
  const a = settle(pro), b = settle(nov);
  assert.ok(a.t < b.t, 'settled ' + a.t.toFixed(2) + ' s against ' + b.t.toFixed(2));
  assert.ok(a.under < b.under, 'overshoot ' + (a.under * 100).toFixed(0) + '% against ' + (b.under * 100).toFixed(0) + '%');
});
test('switched off: nothing worked out, the tables stand', () => {
  KM.on = false;
  try { assert.equal(KK.shot(sim, armed('m4a1', 'stand'), 'stand', {}), null); } finally { KM.on = true; }
});

/* ---- the port: down behind his cover with nothing to shoot ---- */
const RD = CinderRagdoll, JJ = RD.J;
function posed(id, weapon, hc, aiming, hcDown) {
  const out = new Float32Array(RD.JOINTS * 3);
  RD.livingPose(out, { x: 0, y: 0, g: 0, facing: 0, posture: 'crouch', moving: false, pace: 'walk', phase: 0, aiming, weapon, weaponId: id,
    gait: { p: 0 }, strideScale: 0, recoil: 0, rise: 0, shove: 0, hc, hcDown });
  const b = [out[JJ.butt * 3], out[JJ.butt * 3 + 1], out[JJ.butt * 3 + 2]], m = [out[JJ.muzzle * 3], out[JJ.muzzle * 3 + 1], out[JJ.muzzle * 3 + 2]];
  const d = [m[0] - b[0], m[1] - b[1], m[2] - b[2]], l = Math.hypot(...d);
  /* (Right-handed 7.234) facing east his left is -y in this world (y runs south); +y, the mirror's left, was his right */
  return { up: Math.asin(d[2] / l) * 180 / Math.PI, left: -d[1] / l, m, b };
}
test('the port is the battle\'s: down behind cover, freshly decided, and still; not walking on, not stale, not after a shot, not off', () => {
  const u = armed('m4a1', 'crouch'), was = { path: u.path, shotAt: u.shotAt, aim: u.aimTarget, cd: u.coverDown, at: u.coverDownAt };
  try {
    u.coverDown = true; u.coverDownAt = sim.time; u.path = []; u.shotAt = -99; u.aimTarget = null; u.suppression = 0; u.seen = [];
    assert.equal(S.carryOf(sim, u, sim.time), 'port');
    u.path = [{ x: u.x + 5, y: u.y }]; assert.notEqual(S.carryOf(sim, u, sim.time), 'port', 'walking on');
    u.path = []; u.coverDownAt = sim.time - 2; assert.notEqual(S.carryOf(sim, u, sim.time), 'port', 'a decision 2 s old');
    u.coverDownAt = sim.time; u.shotAt = sim.time - .3; assert.equal(S.carryOf(sim, u, sim.time), 'aim');
    u.shotAt = -99; S.portModel.on = false; assert.notEqual(S.carryOf(sim, u, sim.time), 'port');
  } finally { S.portModel.on = true; u.path = was.path; u.shotAt = was.shotAt; u.aimTarget = was.aim; u.coverDown = was.cd; u.coverDownAt = was.at; }
});
test('drawn at the port: a rifle upright, the muzzle up; a machine gun across his knees; a launcher upright', () => {
  const r = posed('ak74', 'RIFLE', 'port', false), p = posed('ak74', 'RIFLE', 'patrol', false);
  assert.ok(r.up > 65, 'rifle ' + r.up.toFixed(0) + ' deg up'); assert.ok(p.up < 0, 'patrol ' + p.up.toFixed(0));
  const mg = posed('pkm', 'MG', 'port', false);
  assert.ok(Math.abs(mg.up) < 15 && mg.left > .6, 'MG ' + mg.up.toFixed(0) + ' deg, left ' + mg.left.toFixed(2));
  const t = posed('rpg7', 'AT', 'port', false);
  assert.ok(t.up > 70, 'launcher ' + t.up.toFixed(0) + ' deg up');
});
test('coming up from the port: the weapon rises from upright, not from a patrol carry it was never in', () => {
  const from = posed('ak74', 'RIFLE', 'aim', false, 'port'), old = posed('ak74', 'RIFLE', 'aim', false, null);
  assert.ok(from.up > 65, 'from the port ' + from.up.toFixed(0) + ' deg'); assert.ok(old.up < 0, 'without it ' + old.up.toFixed(0) + ' deg');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('  ok  ' + n); } catch (e) { failed++; console.log('  FAIL ' + n + '\n       ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
