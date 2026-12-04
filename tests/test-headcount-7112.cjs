/* Head count 7.112: a company commander reckons his strength over his rifles alone. Shape and direction:
   - a crew (a hull's, a landing craft's, a ship's watch, a drone team) is out of his establishment and his count alike, so a
     side reads itself the same before its vehicles' crews take their seats as after (in 7.111 they made it weaker)
   - a beach landing's company reads itself whole before a shot (7.111: 48%, its boats' and destroyer's crews)
   - the escort's ambushers break off by the same reckoning
   - switched off, as 7.111
   node tests/test-headcount-7112.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HEAD = S.headCountModel;
/* two of the proof battles: a skirmish at night with vehicles and drone teams on both sides, and a beach landing */
const CASES = {
  night240: { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 1, factions: ['coalition', 'federation'], environment: 'urban', mode: 'skirmish', mapSize: 240, squads: 6, armour: 'auto', transport: 'seeded', fireSupport: 'mortars' },
  landing: { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 1, factions: ['coalition', 'federation'], environment: 'barren', mode: 'skirmish', scenario: 'landing', compactLayout: 'beach', mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'mortars', squads: 6, landingScale: 'company', landingPrep: {} },
};
const tests = []; const test = (n, f) => tests.push([n, f]);
const battle = (kase, seed) => { S.settings = JSON.parse(JSON.stringify(CASES[kase])); const s = new S(seed); s.setAutoplay(true); return s; };
const run = (s, t) => { for (let i = 0; i < t * 30; i++) s.step(1 / 30); };
const off = (f) => { const was = HEAD.on; HEAD.on = false; try { return f(); } finally { HEAD.on = was; } };

/* a skirmish at night with vehicles and drone teams on both sides: the reading before the first step, and a second in */
function seated() {
  const s = battle('night240', 1), before = [0, 1].map((t) => s.commanderStrength(t).strength);
  run(s, 1);
  return { s, before, after: [0, 1].map((t) => s.commanderStrength(t).strength) };
}

test('a side reads itself the same before its vehicles\' crews take their seats as after', () => {
  const { s, before, after } = seated();
  assert(s.squads.some((q) => q.vehicleCrew), 'the bed has crews seated');
  assert.deepEqual(after, before, 'the reading, both sides');
  const old = off(seated);
  assert(old.after[0] < old.before[0] && old.after[1] < old.before[1], '7.111 read them weaker: ' + JSON.stringify(old.before) + ' to ' + JSON.stringify(old.after));
});

test('every crew is out of his establishment and his count, and only crews', () => {
  const s = battle('night240', 1); run(s, 2);
  for (const team of [0, 1]) {
    const R = s.commanderStrength(team), crew = new Set(s.squads.filter((q) => q.team === team && s.crewSquad(q)).map((q) => q.key));
    assert(crew.size >= 2, 'a vehicle crew and a drone team at least');
    assert(R.men.every((u) => !crew.has(u.squad)), 'no crewman in his count');
    const est = s.squads.filter((q) => q.team === team && !q.retired && !crew.has(q.key)).reduce((n, q) => n + (q.initial || 0), 0);
    assert.equal(R.initial, est, 'his establishment is his sections\'');
  }
});

test('a beach landing\'s company reads itself whole before a shot', () => {
  const now = (() => { const s = battle('landing', 1); run(s, 2); return s.commanderStrength(0).strength; })();
  const was = off(() => { const s = battle('landing', 1); run(s, 2); return s.commanderStrength(0).strength; });
  console.log('  the landing company before a shot reads ' + now.toFixed(2) + ' (7.111: ' + was.toFixed(2) + ')');
  assert.equal(now, 1);
  assert(was < .6, '7.111 read its boats\' and destroyer\'s crews as men it had lost');
});

test('the escort\'s ambushers break off by the same reckoning', () => {
  const s = battle('night240', 1);
  if (!s.checkBreakOff) return;
  s.escort = {}; s.time = 40;
  s.commanderStrength = () => ({ men: [], initial: 10, strength: .45 });
  s.checkBreakOff();
  assert(!s.escort.redBroken, 'at 45% they fight on');
  s.commanderStrength = () => ({ men: [], initial: 10, strength: .35 });
  s.checkBreakOff();
  assert(s.escort.redBroken, 'at 35% they break off');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
