/* Bogged 7.353: a driver whose foot is eased for the spin he feels is still trying to go (src/driver.ts pedals marks
   d.spinning; src/vehicle-drive.ts trackPush counts it as pushing), so a vehicle bogged on soft ground rocks itself out,
   says it is bogged and gives its route back for whoever sent it to try again, where before it stood with its route.

   A tug on a thaw day with its one side in a mud patch, its route 80 m straight on: on a dry day it works itself out and
   drives on; in the rain it cannot, and says so, once at that place, however often it tries again. And a driver sent to
   a point far off to his side turns to face it (src/driver.ts, the aim on the route's first point), where he drove a
   wide arc through it; and a man sent to the door of a vehicle standing askew goes round it (src/places.ts). Run with
   TREE=<an older game folder> to see it stand, swing and walk into the hull.

   Shape and direction, not golden numbers.
   node tests/test-bogged-7353.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

/* level ground, no men, no roads; a mud patch so large its edge runs straight along the tug's line, under its one side */
function bare(weather, zones) {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.relief = []; s._reliefIdx = null; s.roads = []; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = []; s.transports = []; s.biome = S.biomes.thaw; s.weather = weather; s.swardGrid = undefined;
  s.zones = zones;
  return s;
}
function day(weather, T) {
  const dt = 1 / 30;
  const s = bare(weather, [{ type: 'mud', x: 300, y: 1300, r: 1000 }]);
  s.heightAt = () => 60;
  if (S.chassisGround && S.chassisGround.forget) S.chassisGround.forget(s);
  const v = s.makeVehicle(0, 'tug', { x: 280, y: 300, angle: 0 }, 'tug-0');
  s.time += dt; s.chassisStep(dt);
  v.path = []; for (let i = 1; i <= 40; i++) v.path.push({ x: 280 + i * 2, y: 300 });
  const said = [], L0 = s.log;
  s.log = function (c, m) { if (c === 'VEHICLE') said.push({ t: s.time, m }); return L0 && L0.apply(this, arguments); };
  let t = 0, eased = false, rock = null, given = null, out = null, gives = 0, wasGiven = false;
  while (t < T) {
    s.driveVehicle(v, dt); s.time += dt; s.chassisStep(dt); t += dt;
    const D = v._dv;
    if (D && D.spinning && v.ctl.throttle < .3) eased = true;
    if (!rock && v._esc && /Bogged/.test(v.intent || '')) rock = t;
    const isGiven = !!v.mired && (!v.path || !v.path.length);
    if (isGiven && !wasGiven) { gives++; if (given == null) given = t; }
    wasGiven = isGiven;
    if (out == null && v.x > 330) out = t;
  }
  return { eased, rock, given, gives, out, said: said.map(e => e.m), x: v.x, left: v.path ? v.path.length : 0 };
}

/* the same tug on firm dry ground facing north, sent to one point 300 m off and 80 degrees to its right: how far it
   swings out to the side of the straight line to it on the way (src/driver.ts, the aim on the first point) */
function swing() {
  const dt = 1 / 30, s = bare('CLEAR', []);
  s.heightAt = () => 60;
  if (S.chassisGround && S.chassisGround.forget) S.chassisGround.forget(s);
  const v = s.makeVehicle(0, 'tug', { x: 150, y: 450, angle: -Math.PI / 2 }, 'tug-0');
  s.time += dt; s.chassisStep(dt);
  const a = -Math.PI / 2 + 80 * Math.PI / 180, to = { x: 150 + 300 * Math.cos(a), y: 450 + 300 * Math.sin(a) };
  v.path = [to];
  const ux = Math.cos(a), uy = Math.sin(a);
  let out = 0, t = 0, near = null;
  while (t < 90 && near == null) {
    s.driveVehicle(v, dt); s.time += dt; s.chassisStep(dt); t += dt;
    out = Math.max(out, Math.abs(-(v.x - 150) * uy + (v.y - 450) * ux));
    if (Math.hypot(v.x - to.x, v.y - to.y) < 150) near = t;
  }
  return { out, near, x: v.x, y: v.y };
}

/* a man on open ground sent to the driver's door of a tug standing askew, from its far side (src/places.ts openPath,
   hullsIn): how much of his way lies through the hull, and where it ends */
function walkRound() {
  const s = bare('CLEAR', []);
  s.place = { precincts: [{ key: 'a', x0: 0, y0: 0, x1: 20, y1: 20 }, { key: 'b', x0: 580, y0: 580, x1: 600, y1: 600 }] };
  const v = s.makeVehicle(0, 'tug', { x: 300, y: 300, angle: 54 * Math.PI / 180 }, 'tug-0');
  const door = s.placeDoor(v, 'driver'), u = { x: v.x - 3 * (door.x - v.x), y: v.y - 3 * (door.y - v.y) };
  const way = [u].concat(s.placePath(u, door));
  const c = Math.cos(v.angle), sn = Math.sin(v.angle), hl = v.w / 2, hw = v.d / 2;
  let through = 0;
  for (let i = 1; i < way.length; i++) for (let k = 0; k <= 100; k++) {
    const t = k / 100, x = way[i - 1].x + (way[i].x - way[i - 1].x) * t - v.x, y = way[i - 1].y + (way[i].y - way[i - 1].y) * t - v.y;
    if (Math.abs(x * c + y * sn) < hl && Math.abs(-x * sn + y * c) < hw) through += Math.hypot(way[i].x - way[i - 1].x, way[i].y - way[i - 1].y) / 100;
  }
  const end = way[way.length - 1];
  return { through, legs: way.length - 1, end: Math.hypot(end.x - door.x, end.y - door.y) };
}

const rain = day('RAIN', 40), dry = day('CLEAR', 90), sw = swing(), wr = walkRound();
test('His foot eased for the spin, he is still trying: the tug in the mud rocks itself, says once that it is bogged and goes on trying', () => {
  assert(rain.eased, 'his foot was never eased for the spin with the wheels spinning (d.spinning)');
  assert(rain.rock != null && rain.rock < 10, 'it never rocked itself out: ' + JSON.stringify(rain));
  assert(rain.said.some(m => /bogged/.test(m)), 'it never said it was bogged: ' + JSON.stringify(rain.said));
  assert(rain.given != null && rain.given < 30, 'its route was never given back: ' + JSON.stringify(rain));
  /* it goes on trying, and says so once at that place */
  assert(rain.gives >= 2 && rain.said.length === 1, 'tried ' + rain.gives + ' times and said so ' + rain.said.length + ' times: ' + JSON.stringify(rain.said));
  console.log('  in the rain: rocking at ' + rain.rock.toFixed(1) + ' s, its route given back at ' + rain.given.toFixed(1) + ' s and ' + rain.gives + ' times in 40 s, "' + rain.said[0] + '" said once');
});
test('On a dry thaw day the same tug works itself out of the mud and drives on', () => {
  assert(dry.out != null, 'still in the mud at 90 s, at x ' + dry.x.toFixed(1) + ' with ' + dry.left + ' points of its route');
  console.log('  dry: out and 50 m on at ' + dry.out.toFixed(1) + ' s');
});
test('Sent to a point far off to its side, it turns to face it and goes straight, not round a wide arc through it', () => {
  assert(sw.near != null, 'not half way there in 90 s: at ' + sw.x.toFixed(1) + ',' + sw.y.toFixed(1));
  assert(sw.out < 15, 'swung ' + sw.out.toFixed(1) + ' m out to the side of its line on the way');
  console.log('  80 degrees off a point 300 m away: swung ' + sw.out.toFixed(1) + ' m to the side, half way at ' + sw.near.toFixed(1) + ' s');
});
test('A man sent to the door of a vehicle standing askew, from its far side, is given a way round it, not through it', () => {
  assert(wr.through < 0.05 && wr.end < 0.01, JSON.stringify(wr));
  console.log('  to the door from the far side: ' + wr.legs + ' legs, ' + wr.through.toFixed(2) + ' m of them through the hull');
});
console.log(n + ' passed');
