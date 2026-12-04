/* Hot metal 7.37.25: a jet is a body of parts that rounds, bursts and fragments strike, it gives off heat by its engines
   and drops flares, and it can be lost. Shape and direction, not golden numbers. The jets here are held in the air by
   hand (a MARKED TEST BED no player sees: a jet stood still 150 m up, or moved by hand at 180 m/s), except the lost jet,
   which is a battle's own A-10 on its run-in.
   - a known round into a held jet strikes the parts on its line in the order it meets them, and a question round (a man
     asking whether a shot would carry) is told the cost and changes nothing
   - armour: a rifle round into the A-10's titanium tub stops in it; one over the tub, at his head, kills him
   - a holed cell leaks faster under a higher load factor (Torricelli's head times n), and a self-sealing liner closes a
     small hole
   - a wing whose spars are cut and heated folds under a pull the whole wing holds
   - a lost jet puts its pilot out by the battle's seat, meets the ground, and leaves a wreck off the aircraft list with
     its mission closed
   - a jet's nozzles show more from behind than abeam, the A-10's far less than the Su-25's; a jet's flare falls behind it
   - with the body switched off (S.airframeModel.on = false) a round through a jet does nothing to it
   node tests/test-hotmetal-73725.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FL = CinderFlight, AFm = CinderAirframe, HT = CinderHeat;
const dt = 1 / 60;
let n = 0; const t0 = Date.now();
function test(name, f) { f(); console.log('PASS ' + name); n++; }

/* the test bed: a jet held still (or moving at `v` along x) 150 m over the middle of a quiet map */
function bed(model, v) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 240, squads: 2, armour: 'none', transport: 'none', fireSupport: 'none' };
  const s = new S(1); s.setAutoplay(true);
  for (let i = 0; i < 10; i++) s.step(dt);
  const cx = s.map.w / 2, cy = s.map.h / 2, g = FL.ground(s, cx, cy);
  const p = { id: 'testbed:' + model, team: 1, model, callsign: 'TESTBED', kind: 'attack', x: cx, y: cy, z: g + 150, angle: 0, speed: v || 150, pitch: 0, roll: 0, dive: 0, skill: .8, stores: 4 };
  FL.wingState(s, p); p.fm.vx = v || 0; p.fm.vy = p.fm.vz = 0; p.fm.n = 1;
  s.aircraft = s.aircraft || []; s.aircraft.push(p);
  return { s, p, af: AFm.ensure(s, p) };
}
const ROUNDS = { '7.62x54R': [.0096, 820], '7.62x51': [.0095, 830], '12.7x108': [.048, 820], '12.7x108 API': [.048, 820] };
/* a part's middle (or a point given from it) in the jet's frame */
function aim(model, key, o) {
  const q = AFm.TYPES[model].parts.find((x) => x.key === key), m = [(q.x[0] + q.x[1]) / 2, (q.y[0] + q.y[1]) / 2, (q.z[0] + q.z[1]) / 2];
  if (o && o.y != null) m[1] = o.y; if (o && o.dz0 != null) m[2] = q.z[0] + o.dz0;
  return m;
}
/* a round from `from` (m, world offset) at a point of the held jet, flown by the battle's own round loop */
function shot(B, round, at, from, question) {
  const { s, p } = B, [mass, V] = ROUNDS[round], A = FL.axes(p.angle, p.pitch, p.roll), w = FL.toWorld({ x: p.x, y: p.y, z: p.z }, A, at);
  const o = { x: w[0] + from[0], y: w[1] + from[1], z: w[2] + from[2] }, d = Math.hypot(...from);
  const vx = -from[0] / d * V, vy = -from[1] / d * V, vz = -from[2] / d * V + 4.905 * d / V;
  return { x: o.x, y: o.y, z: o.z, px: o.x, py: o.y, pz: o.z, vx, vy, vz, team: 0, owner: null, kind: 'bullet', energy: .5 * mass * V * V, mass, drag: 0, penetration: 0, round,
    muzzle: V, life: 4, ignored: question ? undefined : new Set(), bounces: 0, armed: true, _ax: o.x - vx, _ay: o.y - vy };
}
function fly(B, pr, steps) { const { s } = B; s.projectiles = [pr]; for (let i = 0; i < (steps || 40) && s.projectiles.length; i++) s.updateProjectiles(dt); return s.projectiles[0] || null; }
const run = (B, secs) => { for (let t = 0; t < secs; t += dt) { B.s.time += dt; AFm.bodyStep(B.s, B.p, dt); } };

test('A round into a held jet strikes the parts on its line in the order it meets them; a question round changes nothing', () => {
  const B = bed('hog'), { s, p, af } = B, T = AFm.TYPES.hog;
  /* the parts its line crosses, in the jet's frame, and where along it each is entered */
  const at = aim('hog', 'aftMain'), from = [0, 70, 0];          // (from the starboard beam: the wing's panels, the skin, the aft cell, the hydraulic run)
  /* the question first: what the jet's marks cost a round asked about this stretch, with nothing left behind */
  const before = JSON.stringify([af.parts, af.cells, af.pilot, af.log]);
  const q = shot(B, '12.7x108', at, from, true), a = { x: q.x, y: q.y, z: q.z }, b = { x: q.x + q.vx * .2, y: q.y + q.vy * .2, z: q.z + q.vz * .2 };
  s._afRounds = 1; const marks = s.collisionCandidates(a, b).filter((o) => o.jetMark); s._afRounds = 0;
  const asked = marks.reduce((c, o) => c + s.materialResistance(o, q, { axis: 'z' }), 0);
  assert.ok(marks.length >= 3 && asked > 0, marks.length + ' marks, ' + asked.toFixed(0) + ' J asked');
  assert.equal(JSON.stringify([af.parts, af.cells, af.pilot, af.log]), before, 'a question round changed the jet');
  /* the real round, its strikes recorded as the round loop pays each mark */
  const met = [], base = s.materialResistance;
  s.materialResistance = function (o, r, h) { if (o && o.jetMark && r.ignored instanceof Set && !o.geo.exitOnly) met.push({ key: o.part, t: o.geo.t0 }); return base.call(this, o, r, h); };
  fly(B, shot(B, '12.7x108', at, from));
  delete s.materialResistance;
  assert.ok(met.length >= 3, 'struck ' + met.map((m) => m.key).join(', '));
  const A = FL.axes(p.angle, p.pitch, p.roll), w = FL.toWorld({ x: p.x, y: p.y, z: p.z }, A, at), dir = from.map((c) => -c / Math.hypot(...from));
  const enter = (key) => { const box = T.parts.find((x) => x.key === key), o = [w[0] + from[0], w[1] + from[1], w[2] + from[2]];
    const A0 = AFm.toLocal(A, [p.x, p.y, p.z], { x: o[0], y: o[1], z: o[2] }), B0 = AFm.toLocal(A, [p.x, p.y, p.z], { x: o[0] + dir[0] * 300, y: o[1] + dir[1] * 300, z: o[2] + dir[2] * 300 });
    const g = AFm.slab(A0, B0, box); return g ? g.t0 * 300 : Infinity; };
  const along = met.map((m) => enter(m.key));
  for (let i = 1; i < along.length; i++) assert.ok(along[i] >= along[i - 1] - 1e-6, 'out of order: ' + met.map((m, j) => m.key + '@' + along[j].toFixed(2)).join(', '));
  assert.ok(met.some((m) => m.key === 'aftMain'), 'it reached the cell it was aimed at: ' + met.map((m) => m.key).join(', '));
});

test('The A-10\'s tub stops a rifle round; one over the tub, at his head, kills him', () => {
  const B = bed('hog'), { af } = B;
  const left = fly(B, shot(B, '7.62x54R', aim('hog', 'tubFloor', { y: .35 }), [-50, 15, -120]), 14);      // (0.23 s: 60 m past the jet, still in the air, had it gone through)
  assert.ok(!left, 'the round flew on');
  assert.equal(af.pilot.wounds.length, 0, 'it reached him through the floor');
  assert.ok(af.parts[AFm.TYPES.hog.parts.findIndex((q) => q.key === 'tubFloor')].hits > 0, 'it met the floor');
  fly(B, shot(B, '7.62x54R', aim('hog', 'head'), [0, 70, 0]));
  assert.ok(af.pilot.dead, 'the round at his head over the tub: ' + JSON.stringify(af.pilot.wounds.map((w) => w.region + ' ' + w.severity.toFixed(2))));
});

test('A holed cell leaks faster at a higher load factor, and a self-sealing liner closes a small hole', () => {
  const B = bed('hog'), { p, af } = B, C = af.cells.fwdMain;
  fly(B, shot(B, '7.62x51', aim('hog', 'fwdMain', { y: .2, dz0: .25 }), [-60, 20, -120]));
  assert.ok(C.holes.length > 0 && C.holes.every((h) => h.sealAt != null), 'holes ' + JSON.stringify(C.holes.map((h) => [+(h.d * 1000).toFixed(1), h.sealAt != null])));
  p.fm.n = 1; run(B, dt); const q1 = C.leak;
  p.fm.n = 4; run(B, dt); const q4 = C.leak;
  assert.ok(q1 > 0 && q4 / q1 > 1.9 && q4 / q1 < 2.1, 'leak ' + q1.toFixed(4) + ' kg/s at 1 g, ' + q4.toFixed(4) + ' at 4 g (sqrt 4 = 2)');
  p.fm.n = 1; run(B, 9);
  assert.equal(C.leak, 0, 'still leaking after 9 s: ' + C.leak.toFixed(4) + ' kg/s');
});

test('A wing cut and heated folds under a pull the whole wing holds', () => {
  const whole = bed('hog');
  whole.p.fm.n = 6; run(whole, 1);
  assert.ok(!(whole.af.wingGone && whole.af.wingGone.some(Boolean)) && !whole.af.lost, 'the whole wing failed at 6 g');
  /* (the test bed's hand: the port wing's front spar half cut through, its spars and root panel at 300 C as a fire beside
     them leaves them) */
  const B = bed('hog'), { p, af } = B, L = AFm.LISTS.hog;
  af.parts[L.spars[-1][0].i].dmg = .5;
  for (const q of [...L.spars[-1], L.root[-1]]) af.parts[q.i].T = 300;
  p.fm.n = 1; run(B, 1);
  assert.ok(!(af.wingGone && af.wingGone[0]), 'it folded at 1 g');
  p.fm.n = 6; run(B, dt * 2);
  assert.ok(af.wingGone && af.wingGone[0], 'the port wing held at 6 g');
  assert.equal(af.lost && af.lost.why, 'a wing has failed');
});

test('A lost jet puts its pilot out by the battle\'s seat and leaves a wreck off the aircraft list, its mission closed', () => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'full' };
  const s = new S(3); s.setAutoplay(true); s.beginAftermath = function () { this.result = null; this.endReason = null; };
  while (s.time < 2) s.step(dt);
  const en = s.units.filter((u) => u.alive && u.team === 1);
  s.callForFire(0, 'air', { x: en[0].x, y: en[0].y }, null, { force: true });
  let p = null;
  while (s.time < 300) { s.step(dt); p = (s.aircraft || []).find((q) => q.team === 0 && q.run); if (p && p.af && p.run.phase === 'RUNIN') break; }
  assert.ok(p && p.af, 'no A-10 on its run-in');
  const ms = s.missionById(p.mission);
  assert.notEqual(ms.state, 'COMPLETE');
  /* (the test bed's hand: lost, and its nose put down so it meets the ground) */
  AFm.lose(s, p, 'test bed');
  p.fm.vz = -40;
  const t1 = s.time;
  while (s.time < t1 + 60 && !(p.af.crashed && p.eject && p.eject.men.every((m) => m.state !== 'waiting' && m.state !== 'firing'))) s.step(dt);
  assert.ok(p.eject, 'no seat fired');
  const man = p.eject.men[0];
  assert.ok(man.state !== 'lost' && man.unit != null && s.unitById(man.unit), 'his seat: ' + man.state);
  assert.ok(p.af.crashed && !p.af.crashed.away, 'it did not meet the ground');
  assert.ok(!s.aircraft.includes(p) && s.airWrecks.includes(p), 'the wreck is still in the sky\'s list');
  assert.equal(ms.state, 'COMPLETE');
  assert.ok(!p.af.pilot.dead, 'he went in with it');
});

test('A jet\'s nozzles show more from behind than abeam, the A-10\'s far less than the Su-25\'s; its flare falls behind it', () => {
  const look = (model) => {
    const B = bed(model, 180), { s, p } = B; s.heatOn(); p.fm.thr = .6;
    for (let t = 0; t < 12; t += dt) HT.jetHeat(s, p, dt);
    s.heat.sceneAt = -1;
    const src = HT.scene(s).filter((x) => x.owner === p.id && x.law === 2), A = FL.axes(p.angle, p.pitch, p.roll);
    const I = (l) => { const v = [0, 1, 2].map((i) => A.F[i] * l[0] + A.R[i] * l[1] + A.U[i] * l[2]); return src.reduce((a, x) => a + x.I * HT.shows(x, v[0], v[1], v[2]), 0); };
    return { behind: I([-1, 0, 0]), beam: I([0, 1, 0]), below: I([0, 0, -1]), B };
  };
  const hog = look('hog'), rook = look('rook');
  assert.ok(hog.behind > 2 * hog.beam && rook.behind > rook.beam, 'A-10 ' + hog.behind.toFixed(2) + '/' + hog.beam.toFixed(2) + ', Su-25 ' + rook.behind.toFixed(2) + '/' + rook.beam.toFixed(2) + ' u behind/abeam');
  assert.ok(hog.beam < rook.beam / 3 && hog.below < rook.below / 3 && hog.behind < rook.behind, 'the A-10 hides its nozzles: abeam ' + hog.beam.toFixed(2) + ' against ' + rook.beam.toFixed(2) + ', below ' + hog.below.toFixed(2) + ' against ' + rook.below.toFixed(2));
  const { s, p } = hog.B;
  p.cm = { stock: 240, left: 240, next: 0, salvo: 0, salvoNext: 0, k: 0 };
  assert.ok(HT.releaseJet(s, p, 2));
  const d = s.heat.decoys[s.heat.decoys.length - 1];
  for (let t = 0; t < 1; t += dt) { s.time += dt; p.x += 180 * dt; HT.stepDecoys(s, dt); }
  assert.ok(p.x - d.x > 50 && d.z < p.z, 'the flare after 1 s: ' + (p.x - d.x).toFixed(0) + ' m behind, ' + (p.z - d.z).toFixed(1) + ' m below');
  assert.ok(Math.hypot(d.vx, d.vy, d.vz) < 100, 'still at ' + Math.hypot(d.vx, d.vy, d.vz).toFixed(0) + ' m/s');
});

test('With the body switched off, a round through a jet does nothing to it', () => {
  const M = S.airframeModel;
  M.on = false;
  try {
    const B = bed('hog'), { s, p, af } = B;
    const r = shot(B, '12.7x108 API', aim('hog', 'hotR'), [0, 70, 14]), E0 = r.energy, left = fly(B, r, 8);   // (0.13 s: 38 m past it)
    assert.ok(left && left.energy > .99 * E0, 'the round did not fly on through the jet');
    assert.equal(af.hits || 0, 0);
    assert.equal(af.log.length, 0, af.log.map((l) => l.text).join(' / '));
    assert.equal(AFm.sight(s, p), null, 'the men on the ground still see a jet to shoot at');
    assert.equal(s.airframeOf(p), null);
  } finally { M.on = true; }
});

console.log(n + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
