/* Windage 7.32: shape-and-direction checks in a cleared field. node tests/test-windage-732.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function field(wind) {
  S.settings = { squads: 2, mapSize: 1000, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = []; s.wind = { x: 0, y: wind };
  return s;
}
/* an M4 round fired east from (100, 500), flown by the battle to `d` m: where it is across the line */
function across(s, d) {
  const W = S.weaponProfiles.m4a1, z = 1.5;
  const q = { x: 100, y: 500, z, px: 100, py: 500, pz: z, vx: W.speed, vy: 0, vz: 0.5 * 9.81 * (Math.exp(W.drag * d) - 1) / (W.drag * W.speed), team: 0, owner: -1, kind: 'bullet', energy: 1e9, mass: W.mass, drag: W.drag, penetration: 0, muzzle: W.speed, life: 9, ignored: new Set(), bounces: 0 };
  s.projectiles = [q]; let px = q.x, py = q.y;
  while (s.projectiles.length && q.x < 100 + d) { px = q.x; py = q.y; s.updateProjectiles(dt); }
  const f = (100 + d - px) / (q.x - px);
  return { y: py + (q.y - py) * f - 500, W };
}

test('A round drifts downwind by the lag rule, D = W (t - d/v0), and not at all in still air', () => {
  assert(Math.abs(across(field(0), 600).y) < 0.01, 'still air: no drift');
  const s = field(8), d = 600, { y, W } = across(s, d), w = CinderAir.wind(s, 100, 500, 1.5, 0).y;
  const t = (Math.exp(W.drag * d) - 1) / (W.drag * W.speed), rule = w * (t - d / W.speed);
  assert(y > 0, 'carried downwind (south): ' + y.toFixed(2));
  assert(Math.abs(y - rule) < 0.35 * rule, 'near the rule: ' + y.toFixed(2) + ' m against ' + rule.toFixed(2));
});

test('A skilled shooter aims off upwind by more than a raw one', () => {
  const lay = skill => {
    const s = field(8);
    const u = Object.assign(s.units.find(x => x.team === 0 && x.weaponId === 'm4a1'), { alive: true, dead: false, x: 100, y: 500, posture: 'prone', path: [], hp: 100, wounds: [], suppression: 0, fatigue: 0 });
    s.ensurePerson(u).skills.marksmanship = skill;
    const t = Object.assign(s.units.find(x => x.team === 1), { alive: true, dead: false, x: 500, y: 500, posture: 'stand', path: [] });
    const spec = s.weaponSpec(u); let sum = 0;
    for (let i = 0; i < 200; i++) {
      s.time += dt;
      const c = { ox: 100, oy: 500, tx: 500, ty: 500, d: 400, z: 0.5, speed: spec.speed, spec, isRocket: false, crossing: 0 };
      S.windageModel.on = true; const a = s.laySolution(u, t, c).angle;
      sum += a;
    }
    return sum / 200;
  };
  const skilled = lay(0.9), raw = lay(0.1);
  /* the wind blows south (+y): aiming off upwind is a smaller bearing (north of east) */
  assert(skilled < raw, 'the skilled man aims further north: ' + skilled.toFixed(5) + ' against ' + raw.toFixed(5));
});

console.log(n + ' passed');
