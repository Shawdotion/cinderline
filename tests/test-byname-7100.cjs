/* By name 7.100: a script loaded twice no longer ties the shot in a loop (withdraw.js), and the page names each script
   once (index.html). Shape and direction only.
   node tests/test-byname-7100.cjs   (TREE=<dir> for another tree; a few seconds) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);
const html = fs.readFileSync(path.join(TREE, 'index.html'), 'utf8'), names = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
for (const f of names) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

test('The page loads each script once (a browser runs a second <script> tag again; node\'s require does not, so no proof sees it)', () => {
  const seen = new Set(), twice = names.filter((f) => seen.has(f) || !seen.add(f));
  assert.equal(twice.length, 0, 'named twice: ' + twice.slice(0, 8).join(' '));
});

S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 1, mapSize: 240,
  armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, season: 7, traffic: 'none' };
const s = new S(2); for (let i = 0; i < 20; i++) s.step(1 / 30);
const man = (team) => s.units.find((u) => u.team === team && u.alive && !u.vehicle && !u.zombie && u.rounds > 0);

test('withdraw.js run a second time, as a page that names it twice does: a man still fires, through its two layers more and no deeper', () => {
  const u = man(0), t = man(1);
  assert(u && t, 'a man on each side');
  /* How deep one shot goes: the stack where fire-modes.js, inside withdraw.js's wrap, asks how he fires. */
  const depth = () => { let d = 0; s.fireModeFor = function () { d = new Error().stack.split('\n').length; return S.prototype.fireModeFor.apply(this, arguments); };
    try { u.cooldown = 0; u.burstRemaining = 0; s.shoot(u, t); } finally { delete s.fireModeFor; } return d; };
  Error.stackTraceLimit = 10000;
  const once = depth();
  vm.runInThisContext(fs.readFileSync(path.join(TREE, 'withdraw.js'), 'utf8'), { filename: path.join(TREE, 'withdraw.js') });
  let twice = 0, err = null;
  try { twice = depth(); } catch (e) { err = e; }
  assert(!err, 'the shot after a second load: ' + (err && err.message));
  console.log('  one shot ' + once + ' frames deep at its deepest, after a second load ' + twice);
  assert(once > 20 && twice > once && twice - once <= 4, 'one shot ' + once + ' frames deep, after a second load ' + twice);
});

console.log(n + ' passed');
