/* Out of the ditch 7.147.10: a driver lying along a ditch, his way up its bank, backs out of it (src/vehicle-drive.ts
   ditchOut): wheel hard over toward the bank, his own foot, until both ends of the hull stand on top.

   Shape and direction, not golden numbers.
   node tests/test-ditchout-714710.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RB = S.roadBeds, D = RB.drain;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

/* a Mule and a lane's ditch on level ground, the cross-section the bed lays (drainMix), the road along x at y 300 and its
   ditch on the +y side; its way: 12 m back up onto the road at a slant, then along it */
function lane(out) {
  const dt = 1 / 30, w = 4, hw = w / 2, dr = D.depth + D.wet * 0.3, vw = D.verge[0], [din, dout, bot] = RB.drainShape(vw), g = D.vfall;
  const d1 = vw + (dr - g * vw) / din, d2 = d1 + bot, z = d => d <= 0 ? 0 : d <= vw ? -g * d : Math.min(0, -dr + (d < d1 ? (d1 - d) * din : d > d2 ? (d - d2) * dout : 0));
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.relief = []; s._reliefIdx = null; s.roads = []; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = []; s.transports = []; s.biome = S.biomes.summer; s.weather = 'CLEAR'; s.zones = []; s.swardGrid = undefined;
  s.heightAt = (x, y) => 60 + z(Math.abs(y - 300) - hw);
  if (S.chassisGround && S.chassisGround.forget) S.chassisGround.forget(s);
  const yb = 300 + hw + (d1 + d2) / 2, v = s.makeVehicle(0, 'utility', { x: 100, y: yb, angle: 0 }, 'utility');
  s.time += dt; s.chassisStep(dt);
  v.path = []; const a = -60 * Math.PI / 180;
  for (let i = 1; i <= 12; i++) v.path.push({ x: 100 + i * Math.cos(a), y: yb + i * Math.sin(a) });
  for (let i = 1; i <= 30; i++) v.path.push({ x: v.path[11].x + i, y: 300 });
  S.ditchOutModel.on = out;
  let t = 0, first = null, outAt = null;
  try {
    while (t < 45) {
      s.driveVehicle(v, dt); s.time += dt; s.chassisStep(dt); t += dt;
      if (!first && v._esc && v._esc.ditch) first = { dir: v._esc.dir, lock: v._esc.lock, intent: v.intent };
      if (outAt == null && v.y < 300 + hw - 0.5 && Math.abs(v.roll) < 0.1) outAt = t;
    }
  } finally { S.ditchOutModel.on = true; }
  return { first, outAt };
}
test('Lying along a lane\'s ditch, his way up onto the road: he backs out up the bank, where he could not before', () => {
  const now = lane(true), was = lane(false);
  assert(now.first && now.first.dir === -1 && /backing out/.test(now.first.intent), 'he does not back out: ' + JSON.stringify(now.first));
  assert(now.outAt != null && was.outAt == null, 'out at ' + now.outAt + ' s, and without the way out at ' + was.outAt);
  console.log('  backed out onto the lane at ' + now.outAt.toFixed(1) + ' s; without it, still in the ditch at 45 s');
});
console.log(n + ' passed');
