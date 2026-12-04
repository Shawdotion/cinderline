/* Heave 7.40: every loose thing a body (things.ts), hands on things (handle.ts), what rides in a vehicle (stow.ts), things
   that strike men (things.ts), sandbags laid a bag at a time and props made bodies when moved (sandbags.ts).

   Shape and direction, not golden numbers: a thing let fall comes to rest and loses energy; it holds on a slope its grip
   holds and slides on a steeper one; on a braking lorry a lashed pallet stays where it is and the loose stores slide, a
   can standing across the lorry going over; a man takes a crate up, carries it as his load and sets it down where he was
   sent; a crate sliding into a man's shins hurts his legs; an engineer's first sandbag is laid in its place within the
   time his soil gives a bag (7.56: about 4 minutes in loam) and the battle's cover grows with it; a dead man's rifle falls as a body and its ground item
   follows it; and with the models off nothing of this exists. node tests/test-heave-740.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, TH = S.thingsModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function field(slope) {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  s.vehicles = []; s.transports = []; s.things = [];
  s.biome = S.biomes.summer; s.roads = [{ points: [[-100, 300], [700, 300]], width: 800, surface: 'asphalt' }]; s._roadIx = null;
  if (S.chassisGround) S.chassisGround.forget(s);
  if (slope) { s.roads = []; s._roadIx = null; s.heightAt = (x) => (x - 60) * Math.tan(slope); }
  return s;
}
const lean = (t) => Math.acos(Math.max(-1, Math.min(1, t.R[8])));
const steps = (s, k, f) => { for (let i = 0; i < k; i++) { s.time += dt; if (f) f(); s.chassisStep(dt); s.thingsStep(dt); } };

test('A crate let fall from 1.5 m comes to rest flat on the ground, asleep, having lost energy; the battle has its box', () => {
  const s = field(), t = s.thingAdd('crate', { x: 60, y: 300, z: 1.5, yaw: 0.3, pitch: 0.4, roll: 0.2 });
  const E0 = s.thingEnergy(t);
  steps(s, 90);
  const r = s.thingRest(t);
  assert.ok(t.asleep, 'asleep');
  assert.ok(Math.abs(r.clear) < 0.01, 'on the ground: ' + r.clear);
  assert.ok(r.tilt < 0.05 || Math.abs(r.tilt - Math.PI / 2) < 0.05, 'flat on a face: ' + r.tilt);
  assert.ok(s.thingEnergy(t) < E0, 'lost energy');
  assert.ok(t.obj && t.obj.hp > 0 && t.obj.thing === t, 'a box of the battle');
});

test('A crate holds on a slope its grip holds (20 degrees on loam, mu 0.55) and slides down a steeper one (35)', () => {
  for (const [deg, slides] of [[20, false], [35, true]]) {
    const s = field(deg * Math.PI / 180);
    const t = s.thingAdd('crate', { x: 60, y: 300, z: 0.3, pitch: -deg * Math.PI / 180 }, { awake: true });
    steps(s, 90);
    const moved = Math.hypot(t.px - 60, t.py - 300);
    if (slides) assert.ok(moved > 2 && t.px < 60, 'slid downhill: ' + moved); else assert.ok(moved < 0.2, 'held: ' + moved);
  }
});

test('On a 3-tonner braking hard, the lashed pallets stay where they are and the loose stores slide; a can standing across goes over', () => {
  const s = field();
  const v = s.makeVehicle(0, 'lorry', { x: 60, y: 300, angle: 0 }, 'lorry'); v.path = []; v.systems = null;
  v.load = { kg: 1500, what: 'rations and water, 1.5 t' };
  s.step(dt);
  const L = v.load.things;
  assert.ok(Array.isArray(L) && L.some(t => t.kind === 'pallet') && L.some(t => t.kind === 'jerrycan'), 'the load is things');
  const top = L.filter(t => t.kind === 'jerrycan')[0];
  steps(s, 30);
  v.ctl = { throttle: 1, brake: 0, steer: 0, handbrake: false, dir: 1 };
  /* up to 40 km/h */
  let i = 0; while (Math.hypot(v._ch.vx, v._ch.vy) < 11 && i++ < 500) steps(s, 1);
  const rel = L.map(t => [t.px - v.x, t.py - v.y]);
  v.ctl = { throttle: 0, brake: 1, steer: 0, handbrake: false, dir: 1 };
  steps(s, 200);
  const moved = L.map((t, k) => Math.hypot(t.px - v.x - rel[k][0], t.py - v.y - rel[k][1]));
  const pallets = moved.filter((m, k) => L[k].kind === 'pallet'), loose = moved.filter((m, k) => L[k].kind !== 'pallet');
  assert.ok(pallets.every(m => m < 0.06), 'lashed pallets held: ' + pallets.map(m => m.toFixed(2)));
  assert.ok(loose.filter(m => m > 0.05).length > loose.length / 2, 'most loose stores slid: ' + loose.filter(m => m > 0.05).length + ' of ' + loose.length);
  assert.ok(L.filter(t => t.kind === 'jerrycan').some(t => lean(t) > 0.6), 'a jerrycan went over');
  void top;
});

test('A man fetches a crate: he lifts it to his arms, carries it as his load, and sets it down where he was sent', () => {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  const u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
  for (const v of s.units) if (v.team !== u.team) { v.x = 30; v.y = 30; v.path = []; }
  const crate = s.thingAdd('crate', { x: u.x + 6, y: u.y + 1, yaw: 0.4 }), to = { x: u.x + 12, y: u.y + 8 };
  /* (The load 7.209) his load is his outfit's, and the battle issues his grenades and his rifle's sight in its first step */
  s.step(dt);
  const load0 = s.locoLoad(u);
  assert.ok(s.haulStart(u, crate, to));
  let high = 0, laden = 0;
  for (let i = 0; i < 30 * 45 && (u.haul || u.carry || u.hands); i++) {
    s.step(dt);
    if (u.carry) { high = Math.max(high, crate.pz - s.heightAt(crate.px, crate.py)); laden = Math.max(laden, s.locoLoad(u) - load0); }
  }
  assert.ok(high > 0.8, 'carried in his arms: ' + high);
  assert.ok(Math.abs(laden - crate.m) < 1, 'its weight his load: ' + laden);
  assert.ok(Math.hypot(crate.px - to.x, crate.py - to.y) < 0.3, 'set down where he was sent');
  for (let i = 0; i < 30; i++) s.step(dt);
  assert.ok(crate.asleep && !crate.held, 'at rest');
});

test('A crate sliding into a standing man\'s shins hurts his legs; the man who holds a thing is never struck by it', () => {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  const u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
  for (const v of s.units) if (v.team !== u.team) { v.x = 30; v.y = 30; v.path = []; }
  u.path = []; for (let i = 0; i < 40; i++) { u.posture = 'stand'; s.step(dt); }
  const w0 = (u.wounds || []).length, a = u.angle || 0;
  s.thingAdd('crate', { x: u.x + Math.cos(a) * 1.5, y: u.y + Math.sin(a) * 1.5, z: s.heightAt(u.x, u.y) + 0.16, yaw: a, vx: -Math.cos(a) * 5, vy: -Math.sin(a) * 5 }, { awake: true });
  for (let i = 0; i < 60; i++) { if (i < 3) u.posture = 'stand'; s.step(dt); }
  const nw = (u.wounds || []).slice(w0);
  assert.ok(nw.some(w => w.region === 'legs' && w.cause === 'blunt'), 'a blunt wound to the legs: ' + JSON.stringify(nw.map(w => w.region + ':' + w.cause)));
  const bag = s.thingAdd('sandbag', { x: u.x + 0.4, y: u.y });
  const st0 = TH.stats.struck;
  s.thingTake(u, bag); for (let i = 0; i < 60; i++) s.step(dt);
  assert.equal(TH.stats.struck, st0, 'his own sack never struck him');
});

test('An engineer\'s first sandbag is filled, carried and laid in its place in the time his soil gives a bag (Dig in 7.56: by hand about 4 minutes in loam); the battle\'s cover grows with it', () => {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  const u = s.units.find(v => v.team === 0 && v.weapon === 'ENGINEER');
  for (const v of s.units) if (v.team !== u.team) { v.x = 30; v.y = 30; v.path = []; }
  s.supplies[u.team] = 500; u.nextBuild = 1e9;
  assert.ok(s.startBuild(u, 'sandbags', { x: u.x + 4, y: u.y + 3 }));
  const W = u.buildSite.bags;
  assert.ok(W && W.slots.length >= 60, 'the wall is laid out in bags: ' + (W && W.slots.length));
  /* (Dig in 7.56) the sourced rate: a bag's fill and tie for gravel, the slowest unfrozen soil here, and a minute to carry and lay */
  const lim = S.sandbagModel.fill * 1.6 + S.sandbagModel.tie + 60;
  for (let i = 0; i < 30 * lim && !W.slots[0].laid; i++) s.step(dt);
  const q = W.slots[0];
  assert.ok(q.laid && q.t, 'the first bag laid');
  assert.ok(Math.hypot(q.t.px - q.x, q.t.py - q.y, q.t.pz - q.z) < 0.01 && q.t.asleep, 'in its place, at rest');
  const runs = [...W.runs.values()].flat().filter(o => o && o.hp > 0);
  assert.ok(runs.length >= 1 && runs.every(o => o.fixture === 'sandbags' && o.material === 'sand'), 'the battle has it as sandbags');
  /* knocked out of its place, it leaves its run */
  TH.api.wake(s, q.t);
  assert.ok(!q.laid && [...W.runs.values()].flat().filter(o => o && o.hp > 0).length < runs.length, 'a bag moved leaves the wall');
});

test('A dead man\'s rifle falls as a body from his hands and comes to rest; its ground item follows it', () => {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  const u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
  u.posture = 'stand'; for (let i = 0; i < 20; i++) s.step(dt);
  s.incapacitate(u, true, 'test');
  const it = (s.groundItems || []).find(g => g.from === u.id && g.kind === 'long');
  assert.ok(it && it.thing, 'his rifle is a body');
  const t = it.thing, z0 = t.pz - s.heightAt(t.px, t.py);
  /* at his hands for the way he was (a man lying holds it 0.22 m up, standing 1.15) */
  assert.ok(z0 > 0.15, 'it starts at his hands: ' + z0);
  for (let i = 0; i < 150; i++) s.step(dt);
  assert.ok(t.asleep && s.thingRest(t).clear < 0.02, 'on the ground, at rest');
  assert.ok(Math.abs(it.x - t.px) < 1e-9 && Math.abs(it.y - t.py) < 1e-9, 'the item where the body is');
});

test('With the models off, nothing of this exists: no bodies for a dead man\'s rifle, no load things, no bags', () => {
  const was = [TH.on, S.handleModel.on, S.sandbagModel.on, S.stowModel.on];
  TH.on = false; S.handleModel.on = false; S.sandbagModel.on = false; S.stowModel.on = false;
  try {
    S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
    const s = new S(741);
    const u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
    for (let i = 0; i < 20; i++) s.step(dt);
    s.incapacitate(u, true, 'test');
    for (let i = 0; i < 20; i++) s.step(dt);
    assert.ok(!(s.things && s.things.length), 'no things');
    assert.ok((s.groundItems || []).every(g => !g.thing), 'no item has a body');
  } finally { [TH.on, S.handleModel.on, S.sandbagModel.on, S.stowModel.on] = was; }
});
console.log(n + ' passed');
