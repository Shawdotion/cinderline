/* On the benches 7.37.18: a lorry's passengers sit on its troop seats (aboard.ts benchSeat, from lorry.ts's bench.L and
   bench.R), are listed where the drawing and the ride find them (boarding.js crewOutside), and ride there. Shape and
   direction, headless, a cleared field. node tests/test-benches-73718.cjs [tree] */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.argv[2] || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, AB = S.aboardModel, dt = 1 / 30;
let pass = 0, fail = 0;
const check = (ok, what, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (detail ? ' (' + detail + ')' : '')); ok ? pass++ : fail++; };
function field(rough) {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = []; s.biome = S.biomes.summer;
  if (rough) { s.roads = []; s.heightAt = (x, y) => 0.18 * Math.sin(x / 2.3) * Math.sin(y / 1.9) + 0.12 * Math.sin(x / 5.1 + 1); }
  else s.roads = [{ points: [[-100, 300], [700, 300]], width: 800, surface: 'asphalt' }];
  s._roadIx = null; if (S.chassisGround) S.chassisGround.forget(s);
  return s;
}
const run = (s, t, each) => { for (let i = 0, k = Math.round(t / dt); i < k; i++) { s.step(dt); if (each) each(); } };
function put(s, key, x) {
  const v = s.makeVehicle(0, key, { x, y: 300, angle: 0 }, key + x); v.path = []; s.ensureVehicle(v); s.ensureOccupants?.(v); s.ensureMounts?.(v);
  return v;
}

/* 1. every passenger of a 3-tonner on a troop seat: over the bed, on a bench, facing in, the front filled first */
{
  const s = field(false), v = put(s, 'lorry', 60);
  run(s, 0.3);
  const sh = S.lorryModel.sheetOf(s, v), bed = sh.parts.find((p) => p.k === 'bed'), R = sh.parts.find((p) => p.k === 'bench.R');
  const floor = bed.z + bed.h / 2, top = R.z + R.h / 2, x0 = bed.x - bed.l / 2, x1 = bed.x + bed.l / 2;
  const pas = v.crew.filter((c) => c.passenger), SITE = {};
  let ok = pas.length > 0, front = -Infinity, back = Infinity;
  for (const c of pas) {
    s.aboardSite(v, c, null, SITE);
    const side = c.seat % 2 ? 1 : -1;
    ok = ok && SITE.x > x0 && SITE.x < x1 && Math.abs(SITE.y - side * Math.abs(R.y)) < 1e-6 && Math.abs(SITE.z - (top + AB.bench.hip)) < 1e-6 &&
      Math.abs(SITE.face + side * Math.PI / 2) < 1e-6;
    if (c.row === 0) front = SITE.x; if (c.row === Math.floor((pas.length - 1) / 2)) back = SITE.x;
  }
  check(ok && front > back, 'Every passenger of a 3-tonner sits on its troop seats, over its bed, facing in, the front filled first',
    `${pas.length} men, hips ${(top + AB.bench.hip).toFixed(2)} m over a bed at ${floor.toFixed(2)} m, from x ${front.toFixed(2)} back to ${back.toFixed(2)} in a bed ${x1.toFixed(2)} to ${x0.toFixed(2)}`);
}
/* 2. the battle lists them as sat on a bench (the drawing shows them, the hull is felt where they are), not ready under the
      tilt; a Jackal's passengers keep their open seats facing out */
{
  const s = field(false), v = put(s, 'lorry', 60), jk = put(s, 'guntruck', 80);
  run(s, 0.3);
  const L = s.crewOutside(v, []).filter((m) => m.c.passenger), J = s.crewOutside(jk, []).filter((m) => m.c.passenger);
  const pas = v.crew.filter((c) => c.passenger);
  const SITE = {}, jc = jk.crew.find((c) => c.passenger); s.aboardSite(jk, jc, null, SITE);
  const jside = jc.side || (jc.seat % 2 ? 1 : -1);
  check(L.length === pas.length && L.every((m) => m.kind === 'bench' && m.how === 'sit' && m.f > 1) && J.length > 0 && J.every((m) => m.kind === 'seat') &&
    Math.abs(SITE.face - jside * Math.PI / 2) < 1e-6,
    'The battle lists a lorry\'s passengers as sat on its benches; a Jackal\'s keep their open seats, facing out',
    `lorry ${L.length} on benches, feet at ${L[0].f.toFixed(2)} m; Jackal ${J.length} in open seats`);
}
/* 3. over bumpy ground they ride on the benches: the ride rough, braced, every number finite; nobody falls out on level
      going */
{
  const s = field(true), v = put(s, 'lorry', 60);
  v.handDriven = true;
  let n = 0, rough = 0, bad = 0, lean = 0;
  run(s, 8, () => {
    v.hand = { throttle: 0.6, steer: 0, brake: 0, handbrake: 0 };
    if (s.time > 3) for (const c of v.crew) if (c.passenger && c.ride) {
      n++; if (c.ride.rough) rough++; lean = Math.max(lean, Math.abs(c.ride.th));
      if (!Number.isFinite(c.ride.th) || !Number.isFinite(c.ride.ph) || !Number.isFinite(c.ride.s)) bad++;
    }
  });
  check(n > 0 && bad === 0 && rough / n > 0.5 && lean > 0.005 && v.crew.every((c) => !c.passenger || !c.dismounted),
    'On the benches over bumpy ground the men ride braced, swaying, and stay aboard',
    `${(v.chd && v.chd.kmh || 0).toFixed(0)} km/h, rough ${(100 * rough / n).toFixed(0)}% of the time, largest lean ${(lean * 57.3).toFixed(1)} deg`);
}
/* 4. a lorry gone over onto its side throws the men on its benches out (boarding.js feelHull, as it does a man in an open
      seat); before they stayed in their places, held under its floor */
{
  const s = field(false), v = put(s, 'lorry', 60);
  run(s, 0.3);
  const b = v._ch, a = 95 * Math.PI / 180, pas = v.crew.filter((c) => c.passenger);
  b.asleep = false; b.qw = Math.cos(a / 2); b.qx = Math.sin(a / 2); b.qy = 0; b.qz = 0;
  s.feelHull(v, dt);
  const out = pas.filter((c) => !v.crew.includes(c)).map((c) => s.unitById(c.unitId)).filter((u) => u && u.alive && !u.mounted);
  check(pas.length > 0 && out.length === pas.length, 'A lorry gone over onto its side throws the men on its benches out',
    `${out.length} of ${pas.length} on the ground: "${out[0] && out[0].intent}"`);
}
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
