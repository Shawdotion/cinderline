/* Engines heard 7.312: shape and direction.
   - a vehicle's running engine is heard by its level at a metre and its firing note, from the battle's one table
     (sound-level.ts engines), which the page's voice of it reads too (vehicle-voice.ts), each class's note by its
     engine's cylinders and strokes
   - a man at night facing away from an idling enemy carrier 120 m off hears it and turns his head to it; with the ears
     for engines off he does not hear it
   - in a skirmish a held sector scores only while no able man of the other side has it within his weapon's reach and a
     clear line to it, and its total ends nothing; elsewhere the count is as it was
   node tests/test-engines-7312.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SND = S.soundLevelModel, ENG = S.engineEarModel, H = S.sectorHoldModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

test('one table of engines: the page reads its levels, and each note is the engine\'s firings a turn', () => {
  const VV = require(path.join(TREE, 'vehicle-voice.js'));
  const ENGINES = { tank: [4, 12], carrier: [2, 6], recce: [4, 6], utility: [4, 8], lorry: [4, 6], lowloader: [4, 8], saker: [4, 9], rhib: [2, 6], trailbike: [4, 1] };
  for (const [k, [stroke, cyl]] of Object.entries(ENGINES)) {
    const row = SND.engines[k];
    assert.ok(row && row.dB[1] > row.dB[0], k + ' has a level idling and working');
    assert.equal(row.fire, cyl / (stroke / 2), k + ': ' + cyl + ' cylinders, ' + stroke + '-stroke');
    if (VV && VV.DT && VV.DT[k] && VV.DT[k].dB) assert.deepEqual(VV.DT[k].dB, row.dB, k + ': the page\'s level is the battle\'s');
  }
});

/* a night skirmish on a 480 m map: an enemy rifleman 120 m from an idling carrier, put where nobody else is within 60 m,
   facing straight away from it */
function stage(on) {
  ENG.on = on;
  S.settings = { mode: 'skirmish', mapSize: 480, environment: 'summer', seed: 5, timeOfDay: 'night', weather: 'CLEAR', armour: 'carriers', transport: 'none', fireSupport: 'none', squads: 4, factions: ['federation', 'coalition'] };
  const sim = new S(5);
  for (let i = 0; i < 30; i++) sim.step(.1);
  const V = sim.vehicles.find((x) => x.hp > 0 && !x.destroyed && sim.engineNow(x));
  assert.ok(V, 'a running vehicle');
  const M = sim.units.find((u) => u.alive && !u.vehicle && u.team !== V.team && /^(RIFLE|CARBINE)$/.test(u.weapon));
  let at = null, best = -Infinity;
  for (let k = 0; k < 72; k++) {
    const a = k * Math.PI / 36, p = sim.standable({ x: V.x + Math.cos(a) * 120, y: V.y + Math.sin(a) * 120 });
    if (!p || p.x < 5 || p.y < 5 || p.x > sim.map.w - 5 || p.y > sim.map.h - 5 || Math.abs(Math.hypot(p.x - V.x, p.y - V.y) - 120) > 3) continue;
    const near = Math.min(...sim.units.filter((u) => u.alive && u !== M && !u.vehicle).map((u) => Math.hypot(u.x - p.x, u.y - p.y)));
    const score = near > 60 ? -sim.soundBackground(p.x, p.y) * 1000 + near : -1e9 + near;
    if (score > best) { best = score; at = p; }
  }
  const away = Math.atan2(at.y - V.y, at.x - V.x);
  Object.assign(M, { x: at.x, y: at.y, path: [], goal: null, posture: 'stand', facing: away, head: away, angle: away, memory: null, seen: [], _engHeard: null });
  let heard = null, turned = null;
  const t0 = sim.time;
  while (sim.time - t0 < 2) {
    M.x = at.x; M.y = at.y; M.path = []; M.goal = null;
    sim.step(.1);
    if (heard == null && M.memory && M.memory.how === 'engine') heard = +(sim.time - t0).toFixed(1);
    const b = Math.atan2(V.y - M.y, V.x - M.x), look = M.head != null ? M.head : M.facing;
    if (turned == null && Math.abs(Math.atan2(Math.sin(look - b), Math.cos(look - b))) < Math.PI / 6) turned = +(sim.time - t0).toFixed(1);
  }
  ENG.on = true;
  return { heard, turned, e: sim.engineNow(V), bg: sim.soundBackground(at.x, at.y) };
}

test('an idling carrier 120 m behind a man at night is heard and turned to; with no ears for engines it is not', () => {
  const on = stage(true), off = stage(false);
  console.log('     on: heard ' + on.heard + ' s, turned ' + on.turned + ' s (' + on.e.L1.toFixed(1) + ' dB at a metre, ' + on.e.f.toFixed(1) + ' Hz, din ' + on.bg.toFixed(0) + ' dB); off: heard ' + off.heard + ', turned ' + off.turned);
  assert.ok(on.heard != null && on.heard <= 1, 'heard within a second: ' + on.heard);
  assert.ok(on.turned != null && on.turned <= 2, 'turned to it within two: ' + on.turned);
  assert.equal(off.heard, null, 'not heard with the ears for engines off');
  assert.equal(off.turned, null, 'nor turned to in two seconds');
});

test('a held sector scores only out of the other side\'s fire, and in a skirmish no total ends the battle', () => {
  S.settings = { mode: 'skirmish', mapSize: 120, squads: 3, seed: 17 };
  const sim = new S(17), p = sim.sectors[0];
  assert.equal(sim.mode, 'skirmish');
  assert.ok(sim.sectorHoldApplies(), 'the skirmish keeps the rule');
  /* ours on it, theirs all down but one rifleman, whose line to it is open or not */
  const foe = sim.units.filter((u) => u.team === 1);
  for (const u of foe) { u.alive = true; u.incapacitated = true; }
  for (const v of sim.vehicles || []) if (v.team === 1) v.knockedOut = true;   // their guns too: a carrier's reaches 3 km
  const R = foe.find((u) => u.weapon === 'RIFLE') || foe[0];
  R.incapacitated = false;
  const ours = sim.units.find((u) => u.team === 0);
  for (const u of sim.units) if (u.team === 0 && u !== ours) { u.x = 4; u.y = 4; }
  ours.x = p.x; ours.y = p.y; p.owner = 0; p.control = 1;
  /* a place in his reach with a clear line to the sector, and one with a building between */
  let open = null, shut = null;
  const to = { x: p.x, y: p.y, z: sim.heightAt(p.x, p.y) + H.at }, eye = { x: 0, y: 0, z: 0 };
  for (let r = 20; r <= 100 && !(open && shut); r += 4) for (let k = 0; k < 48 && !(open && shut); k++) {
    const a = k * Math.PI / 24, q = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
    if (q.x < 2 || q.y < 2 || q.x > sim.map.w - 2 || q.y > sim.map.h - 2 || sim.blocked(q.x, q.y, .4)) continue;
    Object.assign(R, q, { posture: 'stand' });
    const hit = sim.ray(sim.eyeAt(R, eye), to);
    if (!hit && !open) open = q; else if (hit && hit.o && !hit.o.terrain && !shut) shut = q;
  }
  assert.ok(open && shut, 'a place open to the sector and a place shut from it');
  const score = (q, secs) => { Object.assign(R, q); p.reachOwner = null; const s0 = sim.sectorScore[0]; for (let i = 0; i < secs * 10; i++) { sim.time += .1; sim.resolveObjectives(.1); } return sim.sectorScore[0] - s0; };
  const underFire = score(open, 3), behind = score(shut, 3);
  console.log('     his line open at ' + Math.round(Math.hypot(open.x - p.x, open.y - p.y)) + ' m: +' + underFire.toFixed(1) + ' in 3 s; behind a building at ' + Math.round(Math.hypot(shut.x - p.x, shut.y - p.y)) + ' m: +' + behind.toFixed(1));
  assert.ok(underFire < .2, 'no points while he can fire on it: ' + underFire);
  assert.ok(behind > 2, 'points while he cannot: ' + behind);
  /* a decision is taken by the aftermath (aftermath.ts sim.decided) where it follows, else it stands as the result */
  const decided = () => sim.decided || (sim.result ? { result: sim.result, reason: sim.endReason } : null);
  sim.sectorScore[0] = 400; sim.resolveObjectives(.1);
  assert.equal(decided(), null, '400 points end no skirmish');
  H.on = false; sim.resolveObjectives(.1); H.on = true;
  assert.equal(decided() && decided().result, 'VICTORY', 'the old count did, at 360');
});

let pass = 0;
for (const [n, f] of tests) { try { f(); pass++; console.log('ok   ' + n); } catch (e) { console.log('FAIL ' + n + '\n     ' + (e && e.message)); process.exitCode = 1; } }
console.log(pass + ' passed');
