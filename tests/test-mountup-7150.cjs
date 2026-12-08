/* Mount up 7.150: vehicle doors as bodies (doors.ts), men through them by their own bodies (doorway.ts), drills, doors heard.
   - a door: unlatched across a slope the downhill one falls open, the uphill one stays; shut hard it latches by its energy,
     pushed softly it stops short, leaned on it clicks shut
   - a man into a Mule's back seat by his way: through its door (latch, swing, sill, seat), the door shut behind him, his
     weight on the hull; out again by his door, clear of it
   - a trained man is through faster than an untaught one
   - at night a slammed door is heard further than a drilled man's eased one
   - switched off, the old door point and its seconds
   Shape and direction, not golden numbers. node tests/test-mountup-7150.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, VD = S.vehicleDoorModel, WAY = S.doorWayModel, dt = 1 / 30;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
function field(o) {
  o = o || {};
  S.settings = { squads: 2, mapSize: o.size || 600, mode: 'economy', timeOfDay: o.night ? 'night' : 'day', weather: 'CLEAR' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = []; s.biome = S.biomes.summer;
  s.roads = [{ points: [[-100, 300], [1000, 300]], width: 1200, surface: 'asphalt' }];
  if (o.slope) s.heightAt = (x, y) => -o.slope * y;
  s._roadIx = null; if (S.chassisGround) S.chassisGround.forget(s);
  if (o.army) s.factionKeys = [o.army, 'federation'];
  return s;
}
function mule(s, x, y) {
  const v = s.makeVehicle(0, 'utility', { x, y, angle: 0 }, 'mule' + s.vehicles.length); v.path = []; s.ensureVehicle(v); s.ensureOccupants(v); s.ensureMounts(v);
  v.occupants = []; v.seatsEmptied = true; v._occupantOwner = v.id; v.crew = (v.crew || []).filter((c) => !c.passenger);
  v.handDriven = true; v.hand = { throttle: 0, steer: 0, brake: 0, handbrake: 1 };
  return v;
}
function man(s, team, x, y, lvl) {
  const u = s.newInfantry(team, 'RIFLE', team ? 'RED 1' : 'BLUE 1', { x, y });
  const p = s.ensurePerson(u); if (p && lvl != null) { p.training = lvl; if (p.skills) for (const k in p.skills) p.skills[k] = Math.max(0.12, Math.min(0.95, lvl)); }
  return u;
}
const run = (s, t, stop) => { for (let i = 0, k = Math.round(t / dt); i < k; i++) { s.step(dt); if (stop && stop()) return true; } return false; };

test('A door is a body: downhill it falls open, uphill it stays; hard it latches, soft it stops short, leaned on it clicks', () => {
  const s = field({ slope: 0.2 }), v = mule(s, 60, 300);
  run(s, 2.5);
  const R = s.doorByKey(v, 'frontR'), L = s.doorByKey(v, 'frontL');
  s.doorUnlatch(v, R, null); s.doorUnlatch(v, L, null); run(s, 3);
  assert(R.th > 1.0 && L.th < 0.05, `downhill ${R.th.toFixed(2)} rad, uphill ${L.th.toFixed(2)}`);
  const f = field(), w = mule(f, 60, 300), d = f.doorByKey(w, 'frontR'), hand = { id: 9 };
  run(f, 1); f.doorUnlatch(w, d, hand); f.doorHand(w, d, hand, d.s.open, 150, 6); run(f, 1.5);
  const k0 = VD.log.length; f.doorHand(w, d, hand, -0.3, 220, 10); run(f, 1.5);
  const slam = VD.log.slice(k0).find((e) => e.door === 'frontR' && e.kind === 'shut');
  assert(d.latch === 'shut' && slam && slam.E >= d.s.Elatch, 'a hard shut latches by its energy: ' + JSON.stringify(slam));
  f.doorUnlatch(w, d, hand); f.doorHand(w, d, hand, 0.9, 150, 6); run(f, 1.5); f.doorHand(w, d, hand, -0.02, 60, 3); run(f, 2);
  assert(d.latch !== 'shut' && d.th > 0, 'pushed softly it does not latch: ' + d.latch + ' ' + d.th.toFixed(3));
  const k1 = VD.log.length; f.doorHand(w, d, hand, -0.15, 260, 4); run(f, 1);
  assert(d.latch === 'shut' && VD.log.slice(k1).some((e) => e.kind === 'click'), 'leaned on, it clicks shut');
});

function intoMule(lvl) {
  const s = field(), v = mule(s, 60, 300);
  run(s, 1.5);
  const u = man(s, 0, 59.8, 303.0, lvl);
  run(s, 0.3);
  const z0 = v._ch ? v._ch.pz : 0, k0 = VD.log.length;
  s.mountUp([u.id], v.id, {});
  let way = null, t0 = null, minZ = z0;
  run(s, 30, () => { if (u.board && !way) { way = u.board; t0 = s.time; } if (v._ch) minZ = Math.min(minZ, v._ch.pz); return s.embarked(u); });
  return { s, v, u, way, T: s.time - t0, sank: z0 - minZ, ev: VD.log.slice(k0) };
}
test('A man into a Mule\'s back seat by his own way, the door shut behind him, his weight on the hull; out again by it', () => {
  const r = intoMule(0.6), { s, v, u, way } = r;
  assert(way && way.kind === 'hinge' && s.embarked(u), 'in by its door: ' + (way && way.kind));
  const keys = way.beats.map((b) => b.k).join(' ');
  /* (No clipping 7.157: round the open door to stand before the doorway, 'before', between opening it and stepping in;
     Clear of it 7.170: round its free edge first, 'round', having stepped back with it as it opened) */
  assert(/reach latch open round before step sit legs/.test(keys), 'his beats: ' + keys);
  assert(r.ev.some((e) => e.kind === 'latch') && r.ev.some((e) => e.kind === 'shut' || e.kind === 'click'), 'the door drawn and shut: ' + r.ev.map((e) => e.kind));
  assert(r.sank > 0.002, 'the hull sank under him: ' + (r.sank * 100).toFixed(1) + ' cm');
  const seat = v.occupants.find((o) => o.unitId === u.id);
  assert(seat && seat.seat === way.seat, 'in the seat he came for');
  run(s, 1);
  s.debus(v.id, 'Debussing');
  let out = null;
  run(s, 20, () => { if (u.board && !out) out = u.board; return u.alive && !u.mounted && !u.board && out; });
  assert(out && out.dir === 'out' && u.alive && !u.mounted, 'out by his way');
  const d = s.doorsOf(v)[way.di];
  assert(Math.hypot(u.x - v.x, u.y - v.y) > 1.5 && d.latch === 'free', 'clear of the hull, the door open behind him');
});

test('A trained man is through the door faster than an untaught one', () => {
  const raw = intoMule(0.15), good = intoMule(0.9);
  assert(raw.way && good.way && good.T < raw.T, `trained ${good.T.toFixed(2)} s, untaught ${raw.T.toFixed(2)} s`);
});

test('At night a slammed door is heard further than a drilled man\'s eased one', () => {
  const heard = (army, lvl) => {
    const s = field({ night: true, army, size: 900 }), v = mule(s, 450, 450);
    run(s, 1);
    const men = [man(s, 0, 449.8, 453, lvl), man(s, 0, 449.8, 447, lvl)], foes = [];
    /* (7.322.1) listeners at 300 and 450 m, out of sight: at 150 m on a clear night a man makes out the Mule and the
       men at her doors (9 of 16 did, on the commit before as well), and doorway.ts takes no door's sound over a sight
       under 4 s old, so the ring at 150 m measured the eye, not the door. A slam carries about 890 m, an eased door 44 m. */
    for (const R of [300, 450]) for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; foes.push(man(s, 1, 450 + Math.cos(a) * R, 450 + Math.sin(a) * R, 0.5)); }
    run(s, 0.5); for (const f of foes) f.memory = null;
    s.mountUp(men.map((u) => u.id), v.id, {});
    const got = new Set(); let done = null;
    run(s, 30, () => { for (const f of foes) if (f.memory && f.memory.heard === 'a vehicle door') got.add(f.id); if (done == null && men.every((u) => s.embarked(u))) done = s.time; return done != null && s.time > done + 2; });
    return got.size;
  };
  const slam = heard('militia', 0.85), quiet = heard('coalition', 0.85);
  assert(slam > quiet, `the Whistle's slams heard by ${slam} of 16, the Compact's eased doors by ${quiet}`);
});

test('Switched off: the old door point and its seconds', () => {
  WAY.on = false;
  try {
    const s = field(), v = mule(s, 60, 300); run(s, 1);
    const u = man(s, 0, 59.8, 303, 0.6); run(s, 0.3);
    s.mountUp([u.id], v.id, {});
    let way = false; run(s, 30, () => { if (u.board) way = true; return s.embarked(u); });
    assert(s.embarked(u) && !way, 'in by the old point, no way');
  } finally { WAY.on = true; }
});
console.log(n + ' passed');
