/* The base 7.92: a forward base laid on the battle's own ground (camp.ts), staffed by life.js lifted to any side, turned out
   in a rush when the danger is on it, and got out of through its gate. Shape and direction, not numbers.
   node tests/test-base-792.cjs   (TREE=<dir> for another tree; about 1 min) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, CM = S.campModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const make = (tod, seed) => {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 480, timeOfDay: tod, weather: 'CLEAR', lighting: 'natural',
    environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'machines'], foundryYear: 'four', squadsBlue: 4, squadsRed: 10, armour: 'none',
    transport: 'none', fireSupport: 'none', sides: { 1: { transport: 'none' } }, evacuation: true };
  return new S(seed || 2);
};
const run = (s, secs, until) => { for (let i = 0; i < secs * 30 && !(until && until()); i++) s.step(1 / 30); };
const night = make('night', 2), C = night.camps[0], L = night.life;

test('THE BASE lays a camp on open ground: a whole wall of HESCO with a gate in a side wall, sangars, tents with bed spaces, a CP, a park inside nosed to the lane, a track from the gate to a road', () => {
  assert(C && C.team === 0, 'no camp');
  const B = C.box, hesco = C.pieces.map((id) => night.objects[id]).filter((o) => o && o.placeProp === 'hesco' && o.campPart === 'wall');
  /* every metre of the wall's line is HESCO but the gate */
  let open = 0;
  for (const [x0, y0, x1, y1] of [[B.x - B.w / 2, B.y - B.d / 2, B.x + B.w / 2, B.y - B.d / 2], [B.x - B.w / 2, B.y + B.d / 2, B.x + B.w / 2, B.y + B.d / 2], [B.x - B.w / 2, B.y - B.d / 2, B.x - B.w / 2, B.y + B.d / 2], [B.x + B.w / 2, B.y - B.d / 2, B.x + B.w / 2, B.y + B.d / 2]]) {
    const L0 = Math.hypot(x1 - x0, y1 - y0);
    for (let t = 1; t < L0 - 1; t += 1) { const x = x0 + (x1 - x0) * t / L0, y = y0 + (y1 - y0) * t / L0; if (!hesco.some((o) => Math.abs(o.x - x) <= o.w / 2 + 0.05 && Math.abs(o.y - y) <= o.d / 2 + 0.05)) open++; }
  }
  assert(open >= CM.gate - 2 && open <= CM.gate + 2, 'the wall is open ' + open + ' m, not just at its gate');
  assert(Math.abs(Math.abs(C.gate.y - B.y) - B.d / 2) < 0.1, 'the gate is not in a side wall');
  assert(C.posts.length === 5 && C.tents.length >= 3 && C.cp, 'no sangars, tents or CP');
  for (const i of C.tents) assert(night.buildings[i].beds.length >= 4, 'a tent with no bed spaces');
  assert(!(night.roads || []).some((r) => r.camp == null && (r.points || []).some((p) => Math.abs(p[0] - B.x) < B.w / 2 && Math.abs(p[1] - B.y) < B.d / 2)), 'a road runs through the camp');
  assert(C.park.length >= 5, 'the park has ' + C.park.length + ' vehicles');
  for (const id of C.park) { const v = night.vehicles.find((x) => x.id === id); assert(night.inCamp(v.x, v.y, C), 'a park vehicle outside the wall'); assert(Math.abs(Math.cos(v.angle - C.parkLine.nose)) > 0.99, 'a vehicle not nosed to the lane'); }
  const track = night.roads.find((r) => r.camp === C.id);
  assert(track && night.carRoadRoute(track.points[0] && { x: track.points[0][0], y: track.points[0][1] }, { x: night.homeEdge(0).at, y: C.c.y }), 'the track does not join the roads home');
});

test('the garrison is the side\'s own, lived by life.js: team 0, English words, the guard on its sangars, the company asleep on its tents\' floors as men a blast can find', () => {
  assert(L && L.camp === C.id && L.team === 0 && L.foe === 1 && L.lang === 'en', 'no camp life for team 0');
  const men = L.units.map((id) => night.unitById(id));
  assert(men.length >= 20 && men.every((u) => u.team === 0), 'the garrison is not team 0');
  assert(new Set(night.units.map((u) => u.id)).size === night.units.length, 'two men share an id');
  const asleep = men.filter((u) => u.lifeState.sleep);
  assert(asleep.length >= men.length / 2 && asleep.every((u) => u.alive && u.posture === 'prone'), 'the company is not asleep on its floors at 02:30');
  for (const u of asleep) { const p = L.people[u.lifeState.pid]; assert(p.bed && Math.hypot(u.x - p.bed.x, u.y - p.bed.y) < 1.5, 'a sleeper away from his bed space'); }
  const sentries = men.filter((u) => u.lifeState.duty === 'post');
  assert(sentries.length >= 3 && sentries.every((u) => C.posts.some((p) => Math.hypot(p.x - u.x, p.y - u.y) < 3)), 'the posts are not manned');
  for (const q of night.squads.filter((q) => q.life && /^\d+ SECTION$/.test(q.key))) assert(L.tasks[q.key] && L.tasks[q.key].type === 'DEFEND', q.key + ' has no stand on the wall');
});

test('the alarm turns the company out: woken with time, a man puts his plates and helmet on before he goes', () => {
  const s = make('night', 2), C2 = s.camps[0], L2 = s.life;
  const sleepers = L2.units.map((id) => s.unitById(id)).filter((u) => u.lifeState.sleep && u.campKit);
  assert(sleepers.length >= 6, 'too few sleepers out of their kit');
  s.lifeAlarm('a warning shot', { x: C2.c.x, y: C2.c.y }, 'the duty officer');
  run(s, 150);
  const up = sleepers.filter((u) => !u.lifeState.sleep);
  assert(up.length >= sleepers.length / 2, 'only ' + up.length + ' of ' + sleepers.length + ' are up 150 s after the alarm');
  assert(up.some((u) => u.armour && u.armour.plate && !u.campRush), 'nobody put his plates on');
  assert(!up.some((u) => u.campRush), 'a man went in a rush with no danger on him');
});

test('woken with the danger on him (a blast against his tent), a man goes in seconds as he is: his rifle, perhaps his helmet, no plates', () => {
  const s = make('night', 2), C2 = s.camps[0], L2 = s.life;
  const b = s.buildings[C2.tents.find((i) => s.buildings[i].campKey === 'section1')];
  const mine = L2.units.map((id) => s.unitById(id)).filter((u) => u.lifeState.sleep && u.campKit && u.campBed && u.campBed.b === b.id);
  assert(mine.length >= 3, 'too few asleep in the tent');
  s.blast({ x: b.x, y: b.y + b.d / 2 + 5, blastScale: 0.3, owner: -1, team: 1 });
  s.lifeAlarm('a blast in the lines', { x: b.x, y: b.y }, 'the duty officer');
  run(s, 90);
  const rushed = mine.filter((u) => u.campRush);
  assert(rushed.length >= 1, 'nobody in the tent went in a rush');
  for (const u of rushed) { assert(!(u.armour && u.armour.plate) && u.campKit, 'a rushed man has his plates on'); assert(u.campRush.t - (u.lifeState.woke || 0) < 1 + 1e-6, 'his rush was not decided as he got up'); }
  assert(C2.tally.rushed >= rushed.length, 'the tally does not count them');
});

test('a man running for his life with nothing to shoot at trails his rifle in one hand; a man shooting does not', () => {
  const s = make('night', 2), L2 = s.life, u = s.unitById(L2.units.find((id) => s.unitById(id).lifeState.sleep));
  u.campRush = { t: s.time, why: 'a test', helmet: false }; u.pace = 'sprint';
  assert.equal(S.carryOf(s, u, s.time), 'trail');
  u.shotAt = s.time;
  assert.notEqual(S.carryOf(s, u, s.time), 'trail');
});

test('given up, the camp is got out of through its gate: the first vehicle away drives out of the side gate, not over the wall', () => {
  const s = make('night', 2), C2 = s.camps[0], L2 = s.life;
  s.lifeAlarm('a test', { x: C2.c.x, y: C2.c.y }, 'the duty officer');
  run(s, 30);
  s.callEvacuation('a test');
  let out = null;
  run(s, 240, () => { for (const id of C2.park) { const v = s.vehicles.find((x) => x.id === id); if (v && !s.inCamp(v.x, v.y, C2) && v.evac === 'going') { out = v; return true; } } return false; });
  assert(out, 'no vehicle got out of the camp in four minutes');
  assert(Math.hypot(out.x - C2.gate.x, out.y - C2.gate.y) < 30, 'the first vehicle out is ' + Math.round(Math.hypot(out.x - C2.gate.x, out.y - C2.gate.y)) + ' m from the gate');
});

test('Pristan\'s garrison is as it was: life defaults to team 1 and its own tongue, and is shut to a battle with no life', () => {
  assert.equal(S.lifeOn({ scenario: 'pristan', life: { team: 1 } }), true);
  assert.equal(S.lifeOn({ scenario: 'none', life: { camp: null } }), false);
  assert.equal(S.lifeOn({ scenario: 'none' }), false);
});
test('the ammunition is alive: a section bearer whose spares are gone draws a box at the point, and the point holds that much less', () => {
  const s = make('night', 2), C2 = s.camps[0], L2 = s.life;
  const pts = C2.pieces.map((id) => s.objects[id]).filter((o) => o && o.fixture === 'ammo');
  assert(pts.length >= 4 && pts.every((o) => o.rounds > 0 && o.team === 0), 'the crates are not an ammunition point of ours');
  assert(s.ammunitionPoints(0).some((o) => pts.includes(o)), 'the battle does not know the crates as a point');
  const bearer = L2.units.map((id) => s.unitById(id)).find((u) => u.weapon === 'SUPPLY');
  assert(bearer, 'no section has a bearer');
  assert(L2.units.map((id) => s.unitById(id)).some((u) => u.weapon === 'ENGINEER'), 'no section has a pioneer');
  const before = pts.reduce((n, o) => n + o.rounds, 0);
  s.lifeAlarm('a test', { x: C2.c.x, y: C2.c.y }, 'the duty officer');
  bearer.lifeState.sleep = false; bearer.resting = false; bearer.manual = false; bearer.posture = 'stand'; bearer.spareMagazines = [];
  bearer.x = pts[0].x + 1.2; bearer.y = pts[0].y; bearer.path = [];
  run(s, 6);
  const after = pts.reduce((n, o) => n + o.rounds, 0), size = s.magazineSize(bearer);
  assert(bearer.spareMagazines.length > 0, 'the bearer drew nothing');
  assert.equal(before - after, bearer.spareMagazines.length * size, 'the point lost ' + (before - after) + ', the bearer took ' + bearer.spareMagazines.length * size);
});

test('given up, a rearguard holds while the others get out and is given no seat till it goes; the duty NCO blows the ammunition point after it; the set is taken or smashed', () => {
  const s = make('night', 2), C2 = s.camps[0];
  s.lifeAlarm('a test', { x: C2.c.x, y: C2.c.y }, 'the duty officer');
  run(s, 30);
  s.callEvacuation('a test');
  const F = C2.fall, E = s.evac;
  assert(F && F.rear.n0 >= 3, 'no rearguard');
  assert(F.held != null && s.vehicles.find((v) => v.id === F.held).campHeld, 'no vehicle kept for it');
  assert(s.missionFor(0).hold && Object.keys(s.missionFor(0).hold).length >= 2, 'the withdrawal does not leave it holding');
  run(s, 20);
  for (const id of F.rear.men) { const m = E.men.get(id); assert(!(m && m.v != null), 'a man of the rearguard was given a seat while it holds'); }
  run(s, 300, () => F.released != null && F.charge && F.charge.state === 'fired');
  assert(F.released != null, 'the rearguard never went');
  assert(F.charge && (F.charge.state === 'fired' || F.charge.state === 'lost'), 'the charge is ' + (F.charge && F.charge.state));
  if (F.charge.state === 'fired') { assert(F.charge.fuseAt >= F.released, 'the charge fired before the rearguard went'); assert(C2.pieces.map((id) => s.objects[id]).filter((o) => o && o.fixture === 'ammo').every((o) => o.hp <= 0), 'a crate survived the charge'); }
  assert(F.set && ['taken', 'smashed', 'left', 'gone'].includes(F.set.state), 'the set is ' + (F.set && F.set.state));
});

console.log(n + ' passed');
