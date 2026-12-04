/* Muzzles 7.30: shape-and-direction checks, in a cleared field: a vehicle's machine guns and a man's rifle leave their muzzles. node tests/test-muzzles-730.cjs */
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
  s.biome = S.biomes.summer; s.roads = [{ points: [[-100, 300], [700, 300]], width: 800, surface: 'asphalt' }]; s._roadIx = null;
  if (S.chassisGround) S.chassisGround.forget(s);
  return s;
}
/* A tank with its turret turned `turn` off its nose, a man 80 m off along the turret, and its machine guns let fire
   at him: the first round of each, and where the battle says that gun's muzzle is. */
function fire(turn) {
  const s = field(), v = s.makeVehicle(0, 'tank', { x: 100, y: 300, angle: 0 }, 'gun'); v.path = []; v.systems = null;
  for (let i = 0; i < 30; i++) { s.time += dt; s.chassisStep(dt); }
  const t = Object.assign(s.units[0], { alive: true, dead: false, x: 100 + 80 * Math.cos(turn), y: 300 + 80 * Math.sin(turn), posture: 'stand', path: [], hp: 100, wounds: [], team: 1 });
  const got = {};
  for (let i = 0; i < 300 && Object.keys(got).length < 2; i++) {
    s.time += dt; v.lastPerception = s.time; v.seen = [t.id]; v.turretAngle = turn; v.turretOff = 0;
    for (const m of s.ensureMounts(v)) { m.seen = [t.id]; m.lookAt = 1e9; }
    const k = s.projectiles.length; s.stepMounts(dt);
    for (let j = k; j < s.projectiles.length; j++) {
      const p = s.projectiles[j], m = v.mounts.find(m => m.id === p.owner);
      if (m && !got[m.kind]) got[m.kind] = { p: { x: p.px, y: p.py, z: p.pz }, O: { ...s.mountMuzzle(v, m) } };
    }
  }
  return { s, v, got, g: s.heightAt(v.x, v.y) };
}

test('A tank\'s coax fires from beside its main gun and turns with the turret; its round leaves the coax\'s muzzle', () => {
  for (const turn of [0, Math.PI / 2]) {
    const { s, v, got } = fire(turn), c = got.coax;
    assert(c, 'the coax fired');
    const G = s.gunMount(v);
    assert(Math.hypot(c.p.x - c.O.x, c.p.y - c.O.y, c.p.z - c.O.z) < 0.01, 'the round starts at the muzzle');
    assert(Math.abs(c.O.z - G.z) < 0.15, 'at the main gun\'s height, not a man\'s shoulder: ' + c.O.z.toFixed(2) + ' against ' + G.z.toFixed(2));
    /* ahead of the trunnion along the turret's bearing, whichever way the turret is turned */
    const along = (c.O.x - G.x) * Math.cos(turn) + (c.O.y - G.y) * Math.sin(turn);
    assert(along > 0.15 * s.vehicleClass(v).turretW, 'out past the turret\'s face: ' + along.toFixed(2) + ' m');
  }
});

test('A tank\'s roof gun fires from its post over the loader\'s hatch, above the roof', () => {
  const { s, v, got, g } = fire(Math.PI / 2), r = got.pintle;
  assert(r, 'the roof gun fired');
  const c = s.vehicleClass(v), roof = g + c.turretZ + c.turretH;
  assert(Math.hypot(r.p.x - r.O.x, r.p.y - r.O.y, r.p.z - r.O.z) < 0.01, 'the round starts at the muzzle');
  assert(r.O.z > roof, 'above the turret roof (' + roof.toFixed(2) + ' m): ' + r.O.z.toFixed(2));
});

/* A rifleman in the field, a man 60 m off to fire at, and a wall between them when asked: his first round. */
function rifleman(posture, wall) {
  const s = field();
  const u = Object.assign(s.units.find(x => x.team === 0 && x.weaponId === 'm4a1'), { alive: true, dead: false, x: 200, y: 300, posture, path: [], hp: 100, wounds: [], cooldown: 0, rounds: 30, angle: 0, lean: null, blind: null });
  const t = Object.assign(s.units.find(x => x.team === 1), { alive: true, dead: false, x: 260, y: 300, posture: 'stand', path: [], hp: 100, wounds: [] });
  if (wall) { s.objects.push({ id: 'w', x: 200.6, y: 300, w: 0.25, d: 4, h: 3, z: 0, material: 'brick', hp: 1e6, maxHp: 1e6 }); s.rebuildSpatial(); }
  s.friendlyInLine = () => false;
  /* he takes his sight picture before the first round (a gate of its own), so the clock runs while he tries */
  const k = s.projectiles.length;
  for (let i = 0; i < 150 && s.projectiles.length === k; i++) { s.time += dt; u.cooldown = 0; u.posture = posture; s.shoot(u, t); }
  return { s, u, p: s.projectiles[k] };
}

test('A rifleman\'s round leaves the muzzle of the rifle the page draws, not 0.45 m in front of his middle', () => {
  for (const posture of ['stand', 'crouch', 'prone']) {
    const { s, u, p } = rifleman(posture), J = CinderRagdoll.J, pose = new Float32Array(CinderRagdoll.JOINTS * 3);
    assert(p, posture + ': he fired');
    CinderRagdoll.livingPose(pose, { x: u.x, y: u.y, g: s.heightAt(u.x, u.y), facing: 0, posture, aiming: true, weapon: u.weapon, weaponId: u.weaponId, build: s.poseBuild(u) });
    const m = J.muzzle * 3, off = Math.hypot(p.px - pose[m], p.py - pose[m + 1], p.pz - pose[m + 2]);
    assert(off < 0.05, posture + ': ' + off.toFixed(3) + ' m from the drawn muzzle');
    assert(p.px - u.x > 0.5, posture + ': out past his hands, ' + (p.px - u.x).toFixed(2) + ' m ahead of him');
  }
});

test('Against a wall his muzzle stops short of it, so a round could not leave from its far side', () => {
  /* (he will not fire into a wall he can see is there: the battle's line-of-fire gate; this asks where the muzzle is) */
  const s = field();
  const u = Object.assign(s.units.find(x => x.team === 0 && x.weaponId === 'm4a1'), { alive: true, dead: false, x: 200, y: 300, posture: 'stand', path: [], hp: 100, wounds: [] });
  const free = s.manMuzzle(u, 0).x;
  s.time += 1;
  s.objects.push({ id: 'w', x: 200.6, y: 300, w: 0.25, d: 4, h: 3, z: 0, material: 'brick', hp: 1e6, maxHp: 1e6 }); s.rebuildSpatial();
  const held = s.manMuzzle(u, 0).x;
  assert(free > 200.6, 'in the open the muzzle is out past where the wall will be: x ' + free.toFixed(2));
  assert(held < 200.6 - 0.125, 'against it, this side of its face: x ' + held.toFixed(2));
});

console.log(n + ' passed');
