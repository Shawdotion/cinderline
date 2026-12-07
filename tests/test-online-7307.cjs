/* On the line 7.307: a tank's coaxial gun fires only along the turret's line. A Basilisk laid on a tank ahead, riflemen
   beside, astern-right and ahead of it, who stand and do not shoot; every coax round's flight bearing against the
   turret's bearing. Shape and direction, headless, a cleared field.
   node tests/test-online-7307.cjs   (TREE=<a game folder> for another copy) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
let pass = 0, fail = 0;
const check = (ok, what, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (detail ? ' (' + detail + ')' : '')); ok ? pass++ : fail++; };
S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
const s = new S(741);
s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
s.vehicles = []; s.transports = []; s.biome = S.biomes.summer;
s.roads = [{ points: [[-100, 300], [700, 300]], width: 800, surface: 'asphalt' }];
s._roadIx = null; if (S.chassisGround) S.chassisGround.forget(s);
function put(team, key, x, y, a) { const v = s.makeVehicle(team, key, { x, y, angle: a }, key + team); v.path = []; s.ensureVehicle(v); s.ensureOccupants?.(v); s.ensureMounts?.(v); v.handDriven = true; v.hand = { throttle: 0, steer: 0, brake: 0, handbrake: 1 }; return v; }
const blue = put(0, 'tank', 300, 300, 0), red = put(1, 'tank', 700, 300, Math.PI);
const spots = [[300, 360, 'right'], [300, 240, 'left'], [250, 340, 'astern-right'], [380, 302, 'ahead']];
const men = s.units.filter((u) => u.team === 1 && !u.vehicle).slice(0, spots.length);
men.forEach((u, i) => { u.alive = true; u.dead = false; u.editorRemoved = false; u.hp = 100; u.x = spots[i][0]; u.y = spots[i][1]; u.path = []; u.posture = 'stand'; u.spot = spots[i][2]; });
const coax = blue.mounts.find((m) => m.kind === 'coax'), seen = new Set(), offs = [], at = {};
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
for (let i = 0; i < 20 / dt; i++) {
  for (const u of men) { u.alive = true; u.hp = 100; u.cooldown = 99; }
  red.hp = Math.max(red.hp, red.maxHp * 0.9);
  s.step(dt);
  for (const p of s.projectiles) {
    if (p.owner !== coax.id || seen.has(p)) continue; seen.add(p);
    const b = Math.atan2(p.vy, p.vx);
    offs.push(Math.abs(wrap(b - blue.turretAngle)));
    const near = men.reduce((m, u) => { const d = Math.abs(wrap(Math.atan2(u.y - p.y, u.x - p.x) - b)); return d < m.d ? { d, u } : m; }, { d: 9, u: null });
    at[near.u.spot] = (at[near.u.spot] || 0) + 1;
  }
}
const worst = offs.length ? Math.max(...offs) : 0;
check(offs.length > 0 && worst <= S.mountModel.coaxTolerance + 0.02,
  'Every coax round leaves along the turret\'s line, within the coax tolerance and the gunner\'s spread',
  `${offs.length} rounds, the worst ${(worst * 57.3).toFixed(1)} deg off the turret`);
check(!at.right && !at.left && !at['astern-right'] && at.ahead > 0,
  'The coax takes the man on the turret\'s line, and none beside or behind the tank', JSON.stringify(at));
check(S.coaxOff(blue, { x: blue.x - 50, y: blue.y }) > 3 && S.coaxOff(blue, { x: blue.x + 50, y: blue.y }) < 0.01,
  'A man astern is half a turn off the coax\'s line, a man ahead on it', 'turret ' + (blue.turretAngle * 57.3).toFixed(1) + ' deg');
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
