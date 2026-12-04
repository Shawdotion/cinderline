/* On the call 7.235: a team lifts on UP and sets down on DOWN, each man as he hears it; a man at work makes way and goes
   back to it. Shape and direction:
   - the caller lifts first, the others after him by their own reactions (heard, each within half a second or so of him),
     and nobody's grip is torn on the lift
   - set down on DOWN: every man lowers after the call, the caller first
   - an engineer filling sandbags in a log's way stops, steps aside while it goes by, and is filling again after
   node tests/test-oncall-7235.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TH = CinderThings.model, GP = S.graspModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function yard() {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', season: 'spring', atlas: false, squads: 2, mapSize: 240, drones: 0 };
  const s = new S(741);
  for (const w of s.units) { w.alive = false; w.editorRemoved = true; w.withdrawnOff = true; w.path = []; }
  return s;
}
const run = (s, secs, f) => { for (let i = 0; i < secs * 30; i++) { s.step(dt); if (s.result) { s.result = null; s.endReason = null; } if (f && f()) return true; } return false; };
const place = (s, kind, x, y, rot) => { s.sandboxApply({ kind, x, y, team: 0, count: 1, stance: 'stand', behavior: 'hold', rotation: rot || 90 }); return s.units.filter(w => w.alive && !w.editorRemoved).pop(); };

test('up on the call: the caller first, the rest as they hear it, nobody torn', () => {
  const s = yard(), X = 120, Y = 60, men = [];
  for (let i = 0; i < 4; i++) men.push(place(s, 'RIFLE', X + (i - 1.5) * 1.6, Y));
  run(s, 1);
  const log = s.thingAdd('hull', { x: X, y: Y + 5, yaw: 0 }, { parts: [{ c: [0, 0, 0], r: 0.14, hz: 1.4, axis: 'x' }], density: TH.density.wood, mat: 'wood', label: 'Log' });
  run(s, 1);
  const P = S.carryPlan(s, log, men), torn0 = GP.stats.torn;
  const J = s.teamCarryTo(men.slice(0, P.n), log, { x: X, y: Y + 13 }, P);
  assert.ok(J, P.words);
  run(s, 40, () => J.phase === 'carry');
  assert.equal(J.phase, 'carry', 'up and carrying');
  const caller = J.men.find(m => m.u === J.caller), others = J.men.filter(m => m !== caller);
  const lag = others.map(m => m.upAt - caller.upAt);
  console.log('  ' + P.words + '; UP called at ' + J.upCall.toFixed(2) + ' s; the caller lifts at +' + (caller.upAt - J.upCall).toFixed(2) + ', the others ' + lag.map(v => '+' + v.toFixed(2)).join(' ') + ' after him');
  assert.ok(lag.every(v => v > 0 && v < 1.0), 'the others after him, near enough together');
  run(s, 60, () => J.phase === 'putting');
  assert.equal(J.phase, 'putting', 'set down at its place');
  run(s, 1);
  const c2 = J.men.find(m => m.u === J.caller), downs = J.men.map(m => m.downAt - J.downCall);
  console.log('  DOWN at ' + J.downCall.toFixed(2) + ' s; each lowers at ' + downs.map(v => '+' + v.toFixed(2)).join(' '));
  assert.ok(downs.every(v => v >= c2.downAt - J.downCall - 1e-9), 'the caller lowers first');
  run(s, 10, () => GP.jobsOf(s).indexOf(J) < 0);
  assert.equal(GP.stats.torn - torn0, 0, 'nobody\'s grip torn');
});

test('a man filling sandbags in a load\'s way steps aside and goes back to his filling', () => {
  const s = yard(), X = 120, Y = 60;
  const eng = place(s, 'ENGINEER', X, Y + 8, 270);
  const a = place(s, 'RIFLE', X - 1.6, Y), b = place(s, 'RIFLE', X, Y), c = place(s, 'RIFLE', X + 1.6, Y);
  run(s, 1);
  const type = Object.keys(S.sandbagModel.works || {})[0] || 'sandbags';
  /* a wall of bags 3 m on, his own work (battlefield.ts startBuild: the engineer, the kind, the place), the stores to hand */
  s.supplies[0] = Math.max(s.supplies[0] || 0, 500);
  assert.ok(s.startBuild(eng, type, { x: X + 3, y: Y + 8 }), 'his sandbag work begun (' + type + ')');
  let filling = run(s, 60, () => eng.buildSite && eng.buildSite.status === 'FILLING');
  assert.ok(filling, 'he is filling: ' + (eng.buildSite && eng.buildSite.status));
  /* a log carried north straight through where he kneels */
  const log = s.thingAdd('hull', { x: eng.x, y: eng.y - 6, yaw: Math.PI / 2 }, { parts: [{ c: [0, 0, 0], r: 0.11, hz: 1.6, axis: 'x' }], density: TH.density.wood, mat: 'wood', label: 'Log' });
  run(s, 1);
  const P = S.carryPlan(s, log, [a, b, c]), at = { x: eng.x, y: eng.y }, J = s.teamCarryTo([a, b, c], log, { x: eng.x, y: eng.y + 6 }, P);
  assert.ok(J, 'a team takes the log: ' + P.words);
  let made = false, aside = 0, status = new Set();
  run(s, 90, () => { if (eng.makeWay) { made = true; aside = Math.max(aside, Math.hypot(eng.x - at.x, eng.y - at.y)); } if (eng.buildSite) status.add(eng.buildSite.status); return GP.jobsOf(s).indexOf(J) < 0; });
  const back = run(s, 40, () => eng.buildSite && eng.buildSite.status === 'FILLING' && !eng.makeWay);
  const d = Math.hypot(log.px - eng.x, log.py - (Y + 8 + 6));
  console.log('  made way: ' + made + ', ' + aside.toFixed(2) + ' m aside; the work said ' + [...status].join(', ') + '; filling again: ' + back);
  assert.ok(made, 'he made way');
  assert.ok(status.has('MAKING WAY'), 'his work waited for him');
  assert.ok(back, 'and he went back to his filling');
});

console.log(n + ' passed');
