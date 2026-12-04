/* The chassis 7.27: the crew on a hull that moves (boarding.js, the chassis on), shape and direction. Headless, a
   cleared field, the battle's own steps for what is tested. node tests/test-crew-727.cjs [tree] */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.argv[2] || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, CM = S.chassisModel, dt = 1 / 30;
let pass = 0, fail = 0;
const check = (ok, what, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (detail ? ' (' + detail + ')' : '')); ok ? pass++ : fail++; };
function field() {
  S.settings = { squads: 2, mapSize: 120, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = [];
  return s;
}
function make(s, key) { const v = s.makeVehicle(0, key, { x: 60, y: 40, angle: 0.3 }, key + '-1'); v.path = []; s.ensureVehicle(v); s.ensureOccupants?.(v); s.ensureMounts?.(v); return v; }
function step(s, n) {
  for (let i = 0; i < (n || 1); i++) {
    s.time += dt; s.tick = (s.tick || 0) + 1;
    if (CM.on) s.chassisStep(dt);
    for (const v of s.vehicles) s.updateVehicleState(v, dt);
    s.stepEgress();
    if (CM.on) { s.stepClimbs(); s.stepHullFalls(dt); s.stepHullCrew(dt); }
    s.stepThrownBodies(dt);
  }
}
/* a hull raised by its left roof edge `lift` m over `rise` s, let go past `roll` degrees; returns the log of events */
function tip(key, rise, lift, roll) {
  const s = field(), v = make(s, key);
  step(s);
  const b = v._ch, at = [0, -b.B / 2 * 0.9, b.roof], p0 = s.chassisPoint(v, ...at);
  s.handGrab(v, ...at);
  const t0 = s.time;
  while (s.time - t0 < 6) {
    if (s._hand) { s.handTo(p0.x, p0.y, p0.z + lift * Math.min(1, (s.time - t0) / rise)); if (Math.abs(v.roll) > roll * Math.PI / 180) s.handLet(); }
    step(s);
  }
  return { s, v, R: s.hullCrewStats || {} };
}

/* 1. a jolt past 2.5 g: the men standing in their hatches go down inside, and the hatch is shut over the commander */
{
  const s = field(), v = make(s, 'tank');
  step(s, 20);
  const b = v._ch, p0 = s.chassisPoint(v, 0, 0, b.roof), c = s.stationCrew(v, 'Commander');
  const before = s.crewOutside(v, []).map((m) => m.c.station + ':' + m.how).join(' ');
  s.handGrab(v, 0, 0, b.roof);
  let t0 = s.time; while (s.time - t0 < 2.5) { s.handTo(p0.x, p0.y, p0.z + Math.min(1, (s.time - t0) / 1)); step(s); }
  const held = !c.drop;
  s.handLet(); t0 = s.time;
  let at = null; while (s.time - t0 < 3) { step(s); if (c.drop && at == null) at = s.time - t0; }
  check(before === 'Commander:stand Loader:stand Driver:head' && held && at != null && at < 0.7 && s.time < v.buttonedUntil && !s.crewOutside(v, []).length,
    'A Basilisk dropped 1 m: the commander and loader go down inside as it lands, and the hatches are shut', `out at first: ${before}; went in ${at && at.toFixed(2)} s after let go`);
}
/* 2. a slow tip: the ring gunner goes down inside long before the hull lies over, and nobody is thrown */
{
  const { s, v, R } = tip('utility', 10, 3.5, 70);
  const c = s.stationCrew(v, 'Gunner');
  check(R.drops === 1 && !(R.thrown > 0) && !c.dismounted, 'A Mule tipped slowly: its ring gunner goes in and stays in', `drops ${R.drops}, thrown ${R.thrown || 0}, roll at the end ${(v.roll * 180 / Math.PI).toFixed(0)} deg`);
}
/* 3. a fast tip: the commander cannot get in in time and falls out, hurt by the fall; nobody inside is touched */
{
  const { s, v, R } = tip('tank', 1.2, 3.6, 58);
  const off = s.units.filter((u) => u.offHull);
  const hurt = off.filter((u) => (u.wounds || []).some((w) => /blunt/.test(w.cause || 'blunt')));
  const inside = v.crew.filter((c) => !c.dismounted).map((c) => c.station).sort().join(',');
  check(R.thrown >= 1 && off.length === R.thrown + (R.struck || 0) && hurt.length === off.length && inside === 'Driver,Gunner',
    'A Basilisk tipped fast: the men up in their hatches fall out, each hurt by his fall; the men inside stay in', `thrown ${R.thrown}, struck ${R.struck || 0}, inside ${inside}, wounds ${off.map((u) => (u.wounds || []).map((w) => w.region + ' ' + w.severity.toFixed(2)).join('+')).join('; ')}`);
}
/* 4. bailing out: each man is on the hull for his hatch time, then on the ground beside it */
{
  const s = field(), v = make(s, 'tank');
  step(s, 20);
  const t0 = s.time; s.knockOutVehicle(v, 'a test');
  let onHull = 0; const offAt = {};
  while (s.time - t0 < 5) { step(s); onHull = Math.max(onHull, v.crew.filter((c) => c.climb).length); for (const c of v.crew) if (c.dismounted && offAt[c.station] == null) offAt[c.station] = s.time - t0; }
  const times = Object.values(offAt), [lo, hi] = S.boardingModel.hatchOut;
  const units = s.units.filter((u) => u.alive && u.person && u.person.station);
  const near = units.every((u) => Math.hypot(u.x - v.x, u.y - v.y) < 5.5);
  check(onHull === 4 && times.length === 4 && times.every((t) => t >= lo - 0.05 && t <= hi + 0.05) && units.length === 4 && near,
    'A Basilisk knocked out: its four climb out, each on the hull for his hatch time, then beside it', `off at ${times.map((t) => t.toFixed(2)).join(', ')} s`);
}
/* 5. switched off: the old way, every man on the ground at once, and nothing of this runs */
{
  const was = CM.on; CM.on = false;
  try {
    const s = field(), v = make(s, 'tank');
    step(s, 20);
    s.knockOutVehicle(v, 'a test'); step(s, 1);
    check(v.crew.every((c) => c.dismounted && !c.climb) && !s.hullCrewStats, 'Switched off, a crew bailing out is on the ground the step it gets out, as before');
  } finally { CM.on = was; }
}
/* 6. the same twice is the same */
{
  const a = tip('guntruck', 0.6, 2.4, 60), b = tip('guntruck', 0.6, 2.4, 60);
  const sig = (r) => JSON.stringify(r.s.units.filter((u) => u.offHull).map((u) => [u.x, u.y, (u.wounds || []).map((w) => [w.region, w.severity])])) + JSON.stringify(r.R);
  check(sig(a) === sig(b) && (a.R.thrown || 0) + (a.R.struck || 0) > 0, 'A Jackal flung over twice: the same men off it, the same places, the same wounds', `off ${(a.R.thrown || 0) + (a.R.struck || 0)}`);
}
console.log(`${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
