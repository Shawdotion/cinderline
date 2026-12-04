/* In the hold 7.285: a line on a set made as the headset asks for it (voice-live.js lineOf). Shape and direction:
   - a radar crewman's intercom line with the man behind it is said at the boom at his lips in the hold, his voice raised
     over the propellers' drone (more effort than the same line with nobody behind it, which falls to a handset in the
     open), in his own voice
   - a man his army renamed speaks on the net in the voice he shouts in (VL.who: the name his dice were dealt under)
   - the radar's headset asks the live voice with the man and the line's priority (aew-scope.js)
   node tests/test-hold-7285.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
for (const f of ['radio-chain.js', 'voice-tongue.js', 'voice-g2p.js', 'voice-model.js', 'voice-live.js']) require(path.join(TREE, f));
const S = CinderSim.Simulation, VL = CinderVoiceLive;
const tests = []; const test = (n, f) => tests.push([n, f]);

S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 5, factions: ['federation', 'coalition'], aew: 'both' };
const sim = new S(5);
for (let i = 0; i < 20; i++) sim.step(.1);   // the radar aircraft go on station at the battle's first step, crews and all

test('a radar crewman on the intercom: at his boom in the hold, his own voice raised over the drone', () => {
  const w = (sim.aew || [])[0]; assert.ok(w, 'a radar aircraft on station');
  const X = sim.aewCrew(w.id), c = X && X.crew.find((q) => q.unit != null), u = c && sim.unitById(c.unit);
  assert.ok(u && u.aboardAew != null, 'his soldier, aboard');
  const text = 'Crew, Pilot, turning right.', opt = { id: u.person ? u.person.id : 'crew', quality: 1, channel: 'intercom', stress: 0 };
  const alone = VL.lineOf(sim, text, opt), his = VL.lineOf(sim, text, { ...opt, from: u.id, priority: 'routine' });
  assert.equal(alone.R.place, 'open'); assert.equal(alone.R.mic, 'handset');
  assert.equal(his.R.place, 'hold'); assert.equal(his.R.mic, 'boom'); assert.equal(his.R.set, 'intercom');
  assert.ok(his.m.effort > alone.m.effort + 3, 'raised over the drone: ' + alone.m.effort.toFixed(1) + ' then ' + his.m.effort.toFixed(1));
  assert.equal(his.voice0.key, VL.who(sim, u).key, 'his own voice');
});

test('a man his army renamed: the same voice on the net as in the world', () => {
  const u = sim.units.find((q) => !q.vehicle && q.person && q.person.nameKey != null && q.person.nameKey !== q.person.name);
  assert.ok(u, 'a renamed man (the Federation names its men in Russian, over the list names they were dealt under)');
  const L = VL.lineOf(sim, 'Report.', { from: u.id, name: u.person.name, channel: 'ground' });
  assert.equal(L.voice0.key, VL.who(sim, u).key);
  assert.notEqual(L.voice0.key, String(u.person.name));
});

test("the radar's headset asks the live voice with the man and the line's priority", () => {
  const src = fs.readFileSync(path.join(TREE, 'aew-scope.js'), 'utf8');
  assert.match(src, /sp\.say\(r\.text, \{[^}]*from: r\.from, priority: r\.priority/);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(tests.length - failed + '/' + tests.length);
process.exit(failed ? 1 : 0);
