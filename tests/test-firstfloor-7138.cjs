/* First floor 7.138: the next 26 plain scripts in the page's load order are TypeScript (src/environment.ts to
   src/marksmanship.ts: the ground's look and the district's buildings, the gun sounds, the command net, a man's
   picture of the fight, the section, company and vehicle AI, orders, driving, routes and the ground's sense, digging,
   reinforcements, lorries, experience and talent, the radio, fire support, ammunition and marksmanship). Shape and
   direction, a few seconds:
   - each .js is the build of its .ts with the source's lines, and no source turns the checker off; the two kits the
     batch publishes are declared for the checker
   - the two places the checker refused something no type note can answer, changed by hand to the same meaning:
     a section told to CLEAR runs its clearing drill where the battle has one and holds where it has not, and any
     other task it does not know it holds (ai-section.js runTask: the commented fall through became an empty case);
     vehicle-drive.js's `else if(crossing);` is `else if(crossing){}`
   - the battle's scripts load in node, the batch hangs its rules on the battle by their old names, and a short battle
     runs with the AI thinking
   That the built JavaScript is 7.137's with only spaces, listed brackets and the named hand changes is proved in the
   build repo (harness/tsverify.cjs); see UPDATE-FIRSTFLOOR-7138.md.
   node tests/test-firstfloor-7138.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const FLOOR = ['environment', 'biomes', 'district-gen', 'gunaudio', 'combat-options', 'fieldcraft', 'ai-net',
  'ai-picture', 'ai-section', 'ai-company', 'ai-orders', 'ai-vehicles', 'vehicle-drive', 'ground-sense', 'ways',
  'engineering', 'reinforcements', 'trucks', 'experience', 'talent', 'comms', 'fire-support', 'support-reserve',
  'ammunition', 'arsenal', 'marksmanship'];
const built = [], lines = [], open = [];
for (const n of FLOOR) {
  const tsFile = path.join(TREE, '../src', n + '.ts'), jsFile = path.join(TREE, n + '.js');
  if (!fs.existsSync(tsFile)) { built.push(n + ' (no .ts)'); continue; }
  const ts = lf(fs.readFileSync(tsFile, 'utf8')), js = lf(fs.readFileSync(jsFile, 'utf8'));
  if (!js.startsWith(`/* GENERATED from src/${n}.ts by scripts/build-ts.cjs`)) built.push(n);
  if (ts.split('\n').length !== js.split('\n').length) lines.push(n);
  if (/@ts-(nocheck|ignore|expect-error)/.test(ts)) open.push(n);
}
ok(!built.length, `each of the ${FLOOR.length} .js files is built from its src/*.ts` + (built.length ? ': not ' + built.slice(0, 6).join(', ') + (built.length > 6 ? '...' : '') : ''));
ok(!lines.length, 'each build has its source\'s lines' + (lines.length ? ': not ' + lines.join(', ') : ''));
ok(!open.length, 'no source turns checking off' + (open.length ? ': ' + open.join(', ') : ''));
const dts = fs.readFileSync(path.join(TREE, '../types', 'cinderline.d.ts'), 'utf8');
ok(['CinderBiomes', 'CinderGunAudio'].every((k) => new RegExp('declare var ' + k + '\\b').test(dts)), 'the kits it publishes are declared: CinderBiomes, CinderGunAudio');
const drive = lf(fs.readFileSync(path.join(TREE, 'vehicle-drive.js'), 'utf8'));
ok(!/else if\(crossing\);/.test(drive) && /else if\(crossing\)\{\}/.test(drive), 'vehicle-drive.js: a crossing driver does nothing in that branch, written {} where it was ;');

/* the battle's scripts, as the tests and the workers load them */
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;

/* runTask, the rewritten switch: what each task runs, with stand-in drills that only record their name */
const ran = (type, withClear) => {
  const seen = [];
  const me = { holdDrill: () => seen.push('hold'), moveDrill: () => seen.push('move') };
  if (withClear) me.clearDrill = () => seen.push('clear');
  P.runTask.call(me, {}, [], [], null, { type }, null, null);
  return seen.join(',');
};
ok(ran('CLEAR', true) === 'clear' && ran('CLEAR', false) === 'hold' && ran('HOLD', true) === 'hold' && ran(undefined, true) === 'hold' && ran('MOVE', true) === 'move',
  'runTask: CLEAR clears where the battle can, else holds; an unknown task holds; MOVE moves');

const battle = {
  'ai-net': ['onNet', 'refreshCommandStructure'], 'ai-picture': ['contactKind', 'reportFrom'],
  'ai-section': ['runTask', 'enemyBearing'], 'ai-company': ['stanceOf', 'setStance'], 'ai-orders': ['routeExposure', 'coveredRoute'],
  'ai-vehicles': ['vehicleThreats'], 'vehicle-drive': ['hullInTheWay', 'pathAroundHulls'], 'ground-sense': ['groundExposure'],
  ways: ['waysAt'], engineering: ['worksPlan'], trucks: ['ensureTruck'], experience: ['makeQuirks'], comms: ['gridOf'],
  'fire-support': ['callForFire', 'dangerClose'], ammunition: ['magazineSize'], marksmanship: ['selectTarget'],
  'district-gen': ['raiseBuilding'],
};
const missing = [];
for (const [n, names] of Object.entries(battle)) for (const k of names) if (typeof P[k] !== 'function') missing.push(n + '.' + k);
ok(!missing.length, 'the batch hangs its ' + Object.values(battle).flat().length + ' named rules on the battle' + (missing.length ? ': missing ' + missing.join(', ') : ''));
ok(typeof globalThis.CinderBiomes === 'object' && typeof globalThis.CinderGunAudio === 'object', 'biomes.js and gunaudio.js publish their kits');

/* a short battle: men see, report, are ordered and move */
const sim = new S(7138);
let threw = null;
try { for (let i = 0; i < 600 && !sim.result; i++) sim.step(1 / 30); } catch (e) { threw = e; }
ok(!threw, 'twenty seconds of a battle run' + (threw ? ': ' + threw.message : ''));
const moved = sim.units.filter((u) => u.alive && u.spawn && Math.hypot(u.x - u.spawn.x, u.y - u.spawn.y) > 1).length;
ok(sim.units.some((u) => u.alive) && sim.time > 5, `the battle moved on (${sim.time.toFixed(1)} s, ${sim.units.filter((u) => u.alive).length} men standing${moved ? ', ' + moved + ' moved from where they began' : ''})`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
