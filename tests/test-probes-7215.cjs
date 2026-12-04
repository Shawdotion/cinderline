/* Probes: the TASER on the battle's discharge (probes.ts). Shape and direction, not numbers.
   - at 3 m on a man in a shirt both probes go in and the pulses lock his muscles: he goes down, 19 pulses a second on the
     battle's records
   - further off the spread grows (a foot for every seven) and fewer pairs land on him
   - a soldier in his plate carrier: no circuit through the plate
   - probes close together: pain, no lockout
   - the switch off: the old dice
   About a minute. node tests/test-probes-7215.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
function bed(seed) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, biome: 'summer', power: 0 };
  const s = new S(seed || 31); for (let i = 0; i < 10; i++) s.step(1 / 30);
  if (S.policeModel) S.policeModel.on = true;
  const M = s.units.filter(u => !u.vehicle && !u.civilian && !u.mech && u.alive), o = M[0], t = M.find(u => u.team !== o.team) || M[1];
  for (const u of s.units) if (u !== o && u !== t) { u.x = 3; u.y = 3; u.editorRemoved = true; }
  t.team = o.team; for (const u of [o, t]) { u.roe = 'hold'; u.roeOrder = 'hold'; u.manual = true; }
  const at = (d, k, armour) => {
    const cx = s.map.w / 2, cy = s.map.h / 2;
    o.x = cx; o.y = cy; o.angle = 0; o.posture = 'stand'; o.path = []; o.police = { role: 'patrol', taser: { cartridges: 9 }, task: null };
    t.x = cx + d; t.y = cy + ((k || 0) % 7 - 3) * .01; t.angle = Math.PI; t.facing = Math.PI; t.posture = 'stand'; t.path = []; t.dead = false; t.alive = true; t.rhythm = null; t._taser = null; t.downUntil = 0; t.incapacitated = false; t.taserDone = false;
    t.armour = armour ? undefined : { carrier: false };
  };
  return { s, o, t, at };
}
const pulses = s => (s.strokes || []).filter(r => r.kind === 'taser');

test('At 3 m on a man in a shirt both probes go in and the pulses lock his muscles: he goes down, 19 pulses a second', () => {
  const { s, o, t, at } = bed(); at(3);
  const r = s.taserFire(o, t);
  for (let i = 0; i < 30; i++) s.step(1 / 30);
  const P = pulses(s), rate = P.length > 1 ? (P.length - 1) / (P[P.length - 1].t - P[0].t) : 0;
  console.log('  ' + JSON.stringify({ hit: r.hit, lockout: r.lockout, why: r.why }) + '; spread ' + Math.round(t._taser.spread * 100) + ' cm; ' + P.length + ' pulses in a second (' + rate.toFixed(1) + '/s); he is ' + t.posture);
  assert(r.hit && r.lockout, 'both probes in at 3 m did not lock him');
  assert.equal(t.posture, 'prone', 'his muscles locked and he stayed on his feet');
  assert(rate > 17 && rate < 21, 'the pulses did not come at about 19 a second');
});

test('Further off the spread grows and fewer pairs land on him', () => {
  const { s, o, t, at } = bed();
  const run = d => { let both = 0, spread = 0, n = 0; for (let k = 0; k < 40; k++) { at(d, k); const r = s.taserFire(o, t); if (r.hit) both++; if (t._taser) { spread += t._taser.spread; n++; } for (let i = 0; i < 4; i++) s.step(1 / 30); } return { both, spread: n ? spread / n : 0 }; };
  const near = run(3), far = run(7);
  console.log('  3 m: ' + near.both + '/40 both in, spread ' + Math.round(near.spread * 100) + ' cm; 7 m: ' + far.both + '/40, spread ' + Math.round(far.spread * 100) + ' cm');
  assert(far.spread > near.spread * 1.8, 'the spread did not grow with the distance');
  assert(far.both < near.both, 'as many pairs landed at 7 m as at 3 m');
});

test('A soldier in his plate carrier: no circuit through the plate', () => {
  const { s, o, t, at } = bed(); let circuits = 0, why = '';
  for (let k = 0; k < 20; k++) { at(3, k, true); const r = s.taserFire(o, t); if (t._taser) circuits++; why = r.why || why; for (let i = 0; i < 4; i++) s.step(1 / 30); }
  console.log('  20 pulls at 3 m on a man in his carrier: ' + circuits + ' circuits (' + why + ')');
  assert.equal(circuits, 0, 'a pulse went through his plate');
});

test('Probes close together: pain, no lockout', () => {
  const { s, o, t, at } = bed(), PR = S.probesModel, a0 = PR.angle;
  PR.angle = .4 * Math.PI / 180;
  let r; try { at(3); r = s.taserFire(o, t); } finally { PR.angle = a0; }
  for (let i = 0; i < 20; i++) s.step(1 / 30);
  console.log('  ' + Math.round((t._taser ? t._taser.spread : 0) * 100) + ' cm apart: ' + JSON.stringify({ hit: r.hit, lockout: r.lockout, why: r.why }) + '; he is ' + t.posture);
  assert(r.hit && !r.lockout, 'probes a few centimetres apart locked him');
  assert.notEqual(t.posture, 'prone', 'he went down from probes a few centimetres apart (pain may bend him, not lock him)');
});

test('The switch off: the old dice', () => {
  const { s, o, t, at } = bed(); S.probesModel.on = false;
  let r; try { at(3); r = s.taserFire(o, t); } finally { S.probesModel.on = true; }
  console.log('  switched off: ' + JSON.stringify(r) + ', ' + pulses(s).length + ' pulses');
  assert(r.fired && !t._taser && pulses(s).length === 0, 'the old TASER made a circuit');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
