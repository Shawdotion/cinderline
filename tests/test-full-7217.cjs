/* Full: the FULL setting and the Foundry's lance as discharges (stroke.ts). Shape and direction, not numbers.
   - FULL: one heavy pulse and a follow current longer than a heartbeat: his heart stops whatever the moment, and he burns
   - the lance strikes a man at 50 m as a discharge, and its own laser lays a channel to 300 m that the hall's does not
   - a frame struck: the stroke goes over its shell to the earth, and nothing of it is hurt
   - the switch off: the old bolt
   About a minute. node tests/test-full-7217.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SK = S.strokeModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
function scene(seed, d, weapon, set, mech) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 1, mapSize: 480, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, biome: 'summer', power: 0 };
  const sim = new S(seed || 13);
  const men = sim.units.filter(u => !u.vehicle && u.alive && !u.civilian), a = men.find(u => u.team === 0), b = men.find(u => u.team === 1);
  const cx = sim.map.w / 2, cy = sim.map.h / 2;
  for (const u of sim.units) if (u !== a && u !== b && !u.vehicle) { u.editorRemoved = true; u.x = -500; u.y = -500; }
  /* a row with nothing between them, the ground's own rises included (the battle's ray) */
  let yy = cy;
  for (let j = 0; j < 80; j++) { const y = cy + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 5, xa = cx - d / 2, xb = cx + d / 2;
    const za = (sim.heightAt(xa, y) || 0) + 1.5, zb = (sim.heightAt(xb, y) || 0) + 1.2;
    if (!sim.ray({ x: xa + .5, y, z: za }, { x: xb - .5, y, z: zb }, null)) { yy = y; break; } }
  a.x = cx - d / 2; a.y = yy; b.x = cx + d / 2; b.y = yy; a.angle = 0; b.angle = Math.PI; b.facing = Math.PI;
  b.roe = 'hold'; b.rounds = 0; b.grenades = 0; b.magazines = []; b.spareMagazines = []; b.bpm = 110;
  if (mech) b.mech = true;
  a.strokeArm = weapon; sim.equipWeapon(a, weapon); if (sim.initAmmunition) sim.initAmmunition(a);
  if (set) a.strokeSet = set;
  return { sim, a, b };
}
function shot(sim, a, b) {
  const bx = b.x, by = b.y, n0 = (sim.strokes || []).length, s0 = sim.stats.shots;
  for (let i = 0; i < 400; i++) {
    b.x = bx; b.y = by; b.path = []; b.cooldown = 1e9;
    a.raise = 1; a.path = []; a.aimTarget = b.id; a.aimReady = 0; a.cooldown = 0; sim.shoot(a, b);
    sim.step(.05);
    if ((sim.strokes || []).slice(n0).some(r => r.owner === a.id) || sim.stats.shots > s0) break;
  }
  for (let i = 0; i < 20; i++) { b.x = bx; b.y = by; sim.step(.05); }
  return (sim.strokes || []).slice(n0).filter(r => r.owner === a.id);
}

test('FULL: one heavy pulse and a follow current longer than a heartbeat: his heart stops whatever the moment, and he burns', () => {
  const res = [];
  for (const seed of [11, 12, 14]) {
    const { sim, a, b } = scene(seed, 10, 'hallcarbine', 'full');
    const L = shot(sim, a, b), F = L.find(r => r.follow);
    res.push({ follow: F ? +(F.I * F.dur).toFixed(2) + ' C over ' + F.dur + ' s' : null, heart: b.rhythm && b.rhythm.kind, burn: Math.max(0, ...(b.wounds || []).filter(w => w.burn).map(w => w.severity)) });
  }
  console.log('  ' + JSON.stringify(res));
  assert(res.every(r => r.follow), 'a FULL shot without its follow current');
  assert(res.every(r => r.heart === 'vf' || r.heart === 'asystole'), 'a FULL shot left a heart beating');
  assert(res.every(r => r.burn > .2), 'a FULL shot burnt nobody deeply');
});

test('The lance strikes a man at 50 m as a discharge, and its own laser lays a channel to 300 m that the hall\'s does not', () => {
  const { sim, a, b } = scene(13, 50, 'p9lance');
  const L = shot(sim, a, b);
  const far = scene(13, 300, 'p9lance'), H = far.sim.heightAt.bind(far.sim), m = { x: far.a.x, y: far.a.y, z: (H(far.a.x, far.a.y) || 0) + 1.5 };
  const tz = (H(far.b.x, far.b.y) || 0) + 1.2, dx = far.b.x - m.x, dz = tz - m.z, len = Math.hypot(dx, dz);
  const lance = far.sim.strokeLay(m, { x: dx / len, y: 0, z: dz / len }, SK.arms.lance.reach, far.a, SK.arms.lance.laserJ);
  const hall = far.sim.strokeLay(m, { x: dx / len, y: 0, z: dz / len }, SK.channel.reach, far.a);
  console.log('  50 m: ' + L.length + ' records, struck ' + (L[0] && L[0].kind) + ', heart ' + (b.rhythm && b.rhythm.kind) + '; at 300 m the lance\'s channel takes ' + lance.kind + ' at ' + lance.L.toFixed(0) + ' m, the hall carbine\'s ends in the ' + hall.kind + ' at ' + hall.L.toFixed(0) + ' m');
  assert(L.length && L[0].kind === 'man' && L[0].u === b.id, 'the lance did not strike the man at 50 m as a discharge');
  assert.equal(lance.kind, 'man', 'the lance\'s channel did not reach a man at 300 m');
  assert.notEqual(hall.kind, 'man', 'the hall carbine\'s channel reached 300 m');
});

test('A frame struck: the stroke goes over its shell to the earth, and nothing of it is hurt', () => {
  const { sim, a, b } = scene(13, 50, 'p9lance', null, true);
  const L = shot(sim, a, b);
  console.log('  struck ' + (L[0] && L[0].kind + ' ' + L[0].on) + '; its wounds ' + (b.wounds || []).length);
  assert(L.length && L[0].kind === 'metal', 'the stroke went into the frame as into a man');
  assert.equal((b.wounds || []).length, 0, 'the frame was hurt');
});

test('The switch off: the old bolt', () => {
  SK.arms.lance.off = true;
  let L, b; try { const s = scene(13, 50, 'p9lance'); b = s.b; L = shot(s.sim, s.a, s.b); } finally { SK.arms.lance.off = false; }
  console.log('  switched off: ' + L.length + ' records; his wounds ' + (b.wounds || []).map(w => w.region + ' ' + w.severity.toFixed(2)).join(', '));
  assert.equal(L.length, 0, 'the old lance left a stroke');
  assert((b.wounds || []).length > 0, 'the old bolt did not hit him');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
