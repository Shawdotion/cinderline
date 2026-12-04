/* The hall floor: the Lab's round in the hall. Shape and direction, not numbers.
   - the gallery staffed for the Lab's rounds: six staff up on the deck, eyes and bodies at its height, nobody's contact,
     not in the round's count; a rifles round has none
   - the physician goes down by the stair (his height the step under him) and the door, on his own legs, to the man
   - the floor is the earth: the Lab's grid one potential (nothing across a man lying by a stroke's root), soil not; the
     grid halves the harness's heart share
   - steel: a line laid over a barrier's top within the striking distance goes into the steel; a suit against it is
     earthed round the man's head
   About a minute. node tests/test-hallfloor.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const round = (spec, seed) => { S.settings = Object.assign({}, S.arenaLaunch(Object.assign({ floor: 'hall', problem: 'pillars', match: '4:4', tiers: ['regular', 'regular'], arms: 'plasma' }, spec)), { aiProfile: 'tactical' }); const s = new S(seed || 7); s.setAutoplay(true); return s; };
const field = (seed) => { S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, biome: 'summer' }; return new S(seed || 11); };

test('The gallery staffed for the Lab\'s round: six up on the deck, nobody\'s contact, not in the count; a rifles round has none', () => {
  const s = round({}), O = s._obs, G = s.arena.gallery;
  assert(O && O.men.length === 6 && G.staffed, 'the gallery was not staffed');
  const eye = s.eyeAt(O.men[1], { x: 0, y: 0, z: 0 }), g = s.heightAt ? s.heightAt(O.men[1].x, O.men[1].y) || 0 : 0;
  const boxes = s.bodyVolumes(O.men[1]);
  assert(eye.z - g > G.z + 1 && Math.min(...boxes.map(b => b.z)) - g > G.z - .05, 'a man on the deck does not see or stand at its height');
  let seen = 0; for (let i = 0; i < 30 * 40 && !s.result; i++) { s.step(1 / 30); for (const u of s.units) if (!u.civilian && (u.seen || []).some(id => O.ids.has(id))) seen++; }
  const blue = s.units.filter(u => u.team === 0 && S.arenaUp(u)).length;
  console.log('  staff ' + O.men.map(u => u.hallStaff.post).join(', ') + '; eye ' + (eye.z - g).toFixed(2) + ' m up; contacts on them ' + seen + '; blue counted ' + blue);
  assert.equal(seen, 0, 'a man on the floor took the staff for contacts');
  assert(blue <= 4, 'the staff were counted among blue\'s standing men');
  assert(!round({ arms: 'rifles' })._obs, 'a rifles round had a staffed gallery');
});

test('The physician: along the deck, down the stair a step at a time, through the door, to the man, on his own legs', () => {
  const s = round({}, 3), O = s._obs, G = s.arena.gallery, doc = O.men.find(u => u.hallStaff.post === 'physician');
  for (let i = 0; i < 30 * 20; i++) s.step(1 / 30);
  const v = s.units.find(u => !u.civilian && u.alive && u.team === 1); s.rhythmFibrillate(v, s.time, 'the test');
  let onStair = [], door = null, reached = null, fast = 0;
  for (let i = 0; i < 30 * 120 && reached == null; i++) {
    const x0 = doc.x, y0 = doc.y; s.step(1 / 30);
    if (doc.hallStaff.state === 'stair') onStair.push([doc.x, doc.perchZ]);
    if (door == null && doc.perchZ === 0 && doc.y < s.arena.L) door = { x: doc.x, t: s.time };
    if (/cpr|after/.test(doc.hallStaff.state)) reached = s.time;
    fast = Math.max(fast, Math.hypot(doc.x - x0, doc.y - y0) * 30);
  }
  const mono = onStair.every((p, k) => k === 0 || p[1] <= onStair[k - 1][1] + 1e-9), mid = onStair.find(p => p[1] > .5 && p[1] < G.z - .5);
  console.log('  ' + onStair.length + ' steps on the stair, height falling ' + mono + '; through the door at x ' + (door && door.x.toFixed(1)) + ' (door ' + G.door.x + '); with him at ' + (reached && reached.toFixed(1)) + ' s; fastest ' + fast.toFixed(2) + ' m/s');
  assert(onStair.length > 20 && mono && mid, 'he did not come down the stair a step at a time');
  assert(door && Math.abs(door.x - G.door.x) < 1, 'he did not come onto the floor by the door');
  assert(reached != null, 'he never reached the man');
  assert(fast < 8, 'he moved faster than legs do');
});

test('The floor is the earth: on soil a man lying by a stroke\'s root takes its current, on the Lab\'s grid nothing; the grid halves the heart\'s share', () => {
  const dose = (s, at) => { const m = s.units.find(u => !u.vehicle && u.alive && !u.civilian); for (const u of s.units) if (u !== m && !u.vehicle) u.editorRemoved = true;
    m.x = at.x + 1.2; m.y = at.y; m.posture = 'prone'; m.angle = Math.PI; m.path = []; m.hallKit = null; return s.strokeGround({ t: s.time, I: 27.5, tau: 82e-6, owner: -1 }, at, null); };
  const f = field(), h = round({ arms: 'rifles', match: '1:1' });
  const soil = dose(f, { x: f.map.w / 2, y: f.map.h / 2 }), grid = dose(h, { x: 50, y: 50 });
  const share = (s, x, y) => { const m = s.units.find(u => !u.vehicle && u.alive && !u.civilian); m.editorRemoved = false; m.x = x; m.y = y; m.posture = 'stand'; m.hallKit = { on: true }; m.sweat = 1; return s.strokeLoad(m, { region: 'chest', V: 30e3, Rch: 1050 }, s.time).heart; };
  const hs = share(field(), 120, 120), hg = share(round({ arms: 'rifles', match: '1:1' }), 50, 50);
  console.log('  lying head toward the root at 1.2 m: soil ' + (soil[0] ? (soil[0].q * 1e6).toFixed(1) + ' uC (' + soil[0].what + ')' : 'nothing') + ', the grid ' + (grid.length ? 'something' : 'nothing') + '; soaked harness heart share soil ' + (hs * 100).toFixed(2) + '%, grid ' + (hg * 100).toFixed(2) + '%');
  assert(soil.length && soil[0].q > 20e-6, 'on soil the ground\'s current did not cross a man lying toward its root');
  assert.equal(grid.length, 0, 'on the Lab\'s grid a man took the ground\'s current');
  assert(hg < hs * .7, 'the grid did not lower the heart\'s share');
});

test('Steel: a line over a barrier\'s top goes into the steel; a suit against it is earthed round his head', () => {
  const s = round({ problem: 'steel', match: '1:1' });
  for (const u of s.units) if (u.civilian) u.editorRemoved = true;
  const bar = s.objects.find(o => o.material === 'steel'), wb = s.worldBox(bar), top = wb.z + wb.h;
  const over = s.strokeLay({ x: bar.x - 3, y: bar.y, z: top + .12 }, { x: 1, y: 0, z: 0 }, 40, null), high = s.strokeLay({ x: bar.x - 3, y: bar.y, z: top + .35 }, { x: 1, y: 0, z: 0 }, 40, null);
  const m = s.units.find(u => !u.civilian); m.hallKit = { on: true }; m.posture = 'crouch'; m.path = []; m.angle = 0; m.x = bar.x - bar.w / 2 - .14; m.y = bar.y;
  const against = s.strokeLoad(m, { region: 'chest', V: 30e3, Rch: 1050 }, s.time); m.x -= .5; const back = s.strokeLoad(m, { region: 'chest', V: 30e3, Rch: 1050 }, s.time);
  console.log('  12 cm over its top: ' + over.kind + '; 35 cm over: ' + high.kind + '; against it: ' + against.path + '; half a metre back: ' + back.path);
  assert.equal(over.kind, 'metal', 'a line within the striking distance of the steel did not go into it');
  assert.notEqual(high.kind, 'metal', 'a line well over the steel still went into it');
  assert(against.shunt && against.head === 0 && back.head === 1, 'a suit against the steel was not earthed round his head');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;
