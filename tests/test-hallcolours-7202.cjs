/* Hall colours: the hall's issue to each side. Shape and direction.
   - every fighter in an arena round carries his side's kit (u.teamKit); the two sides' shirts and bands differ; the
     gallery's staff carry none
   - in the hall nobody wears his field pack (kit.ts S.packOf); in a field battle a rifleman still does, and has no team kit
   Seconds. node tests/test-hallcolours-7202.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const round = (arms) => { S.settings = Object.assign({}, S.arenaLaunch({ floor: 'hall', problem: 'open', match: '3:3', tiers: ['regular', 'regular'], arms }), { aiProfile: 'tactical' }); const s = new S(7); s.setAutoplay(true); return s; };

test('Each side in its own colours: every fighter his side\'s kit, the sides apart, the staff in none', () => {
  for (const arms of ['rifles', 'plasma']) {
    const s = round(arms), men = s.units.filter(u => !u.civilian), staff = s.units.filter(u => u.civilian);
    const sides = [0, 1].map(t => men.filter(u => u.team === t).map(u => u.teamKit));
    console.log('  ' + arms + ': blue ' + sides[0].length + ' in ' + (sides[0][0] && sides[0][0].shirt + '/' + sides[0][0].band) + ', red ' + sides[1].length + ' in ' + (sides[1][0] && sides[1][0].shirt + '/' + sides[1][0].band) + '; staff ' + staff.length + ' with kit ' + staff.filter(u => u.teamKit).length);
    assert(sides.every(l => l.length && l.every(k => k && k === l[0])), 'a fighter without his side\'s kit');
    assert(sides[0][0].shirt !== sides[1][0].shirt && sides[0][0].band !== sides[1][0].band, 'the two sides wear the same');
    assert(staff.every(u => !u.teamKit), 'the gallery\'s staff were issued a side\'s kit');
  }
});

test('No field pack in the hall; a rifleman in the field keeps his, and no team kit', () => {
  const s = round('rifles'), packs = s.units.filter(u => !u.civilian && S.packOf(u)).length;
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, biome: 'summer' };
  const f = new S(11), r = f.units.find(u => !u.vehicle && u.weapon === 'RIFLE');
  console.log('  packs worn in the hall: ' + packs + '; a rifleman in the field: ' + (S.packOf(r) ? 'pack on' : 'none') + ', team kit ' + (r.teamKit ? 'yes' : 'none'));
  assert.equal(packs, 0, 'a fighter in the hall wears his field pack');
  assert(S.packOf(r) && !r.teamKit, 'a rifleman in the field lost his pack or gained a team kit');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;
