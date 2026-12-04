/* Ground floor 7.137: the battle's first 27 plain scripts in the page's load order are TypeScript (src/dmath.ts to
   src/bodies.ts: the deterministic maths and sort, the ground, the buildings and the grid, the men's index, wounds,
   bodies, weapons, vehicles, their crews and the medics), each stripped by scripts/build-ts.cjs into the .js the page, the
   workers and the tests load. Shape and direction, a few seconds:
   - each .js is the build of its .ts (the banner) and has the source's lines, so a line in a stack trace or the
     profiler is the source's line
   - no .ts turns the checker off: `tsc -p tsconfig.json` checks all 27 under the project's strict settings, and the
     four names they hand each other through the global object are declared for it
   - the battle's scripts still load in node from index.html, what the battle files hang on the battle is there by
     its old names, the two deterministic kits answer, and a short battle runs
   That the built JavaScript is 7.135's with only spaces and a listed few brackets added is proved in the build repo
   (harness/tsverify.cjs); see UPDATE-GROUNDFLOOR-7137.md.
   node tests/test-groundfloor-7137.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const FLOOR = ['dmath', 'dsort', 'soldier-shape', 'acoustics', 'tactics', 'operations', 'men-index', 'fixtures',
  'cqb-contract', 'wounds', 'physique', 'battlefield', 'seat', 'modes', 'sandbox', 'weapons', 'names', 'people',
  'zombies', 'armor', 'vehicles', 'mounts', 'occupants', 'crew', 'vehicle-loadout', 'medical', 'bodies'];
const built = [], lines = [], open = [];
for (const n of FLOOR) {
  const tsFile = path.join(TREE, '../src', n + '.ts'), jsFile = path.join(TREE, n + '.js');
  if (!fs.existsSync(tsFile)) { built.push(n + ' (no .ts)'); continue; }
  const ts = lf(fs.readFileSync(tsFile, 'utf8')), js = lf(fs.readFileSync(jsFile, 'utf8'));
  if (!js.startsWith(`/* GENERATED from src/${n}.ts by scripts/build-ts.cjs`)) built.push(n);
  if (ts.split('\n').length !== js.split('\n').length) lines.push(n);
  if (/@ts-(nocheck|ignore|expect-error)/.test(ts)) open.push(n);
}
ok(!built.length, `each of the ${FLOOR.length} .js files is built from its src/*.ts` + (built.length ? ': not ' + built.join(', ') : ''));
ok(!lines.length, 'each build has its source\'s lines' + (lines.length ? ': not ' + lines.join(', ') : ''));
ok(!open.length, 'no source turns checking off' + (open.length ? ': ' + open.join(', ') : ''));
const dts = fs.readFileSync(path.join(TREE, '../types', 'cinderline.d.ts'), 'utf8');
const handed = ['OperationRoles', 'CinderTalent', 'CinderNames', 'CinderDriver'];
ok(handed.every((k) => new RegExp('declare var ' + k + '\\b').test(dts)), 'the names they hand each other are declared: ' + handed.join(', '));

/* the battle's scripts, as the tests and the workers load them */
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const battle = {
  operations: ['vehicleSlot', 'makeBuilding', 'cellIndex'], battlefield: ['heightAt', 'reliefIndex'],
  'men-index': ['menNear', 'menAlong'], wounds: ['weaponSpec', 'bodyVolumes'], physique: ['bodyOf'],
  medical: ['addWound', 'refreshBleeding'], sandbox: ['resolveObjectives', 'planSquads'],
  weapons: ['weaponOptions', 'equipWeapon'], armor: ['ensureVehicle', 'stationCrew'], crew: ['vehicleDriver'],
  occupants: ['ensureOccupants', 'hitTable'],
};
const missing = [];
for (const [n, names] of Object.entries(battle)) for (const k of names) if (typeof P[k] !== 'function') missing.push(n + '.' + k);
ok(!missing.length, 'the battle files hang their ' + Object.values(battle).flat().length + ' named rules on the battle' + (missing.length ? ': missing ' + missing.join(', ') : ''));
const DM = globalThis.CinderDMath, DS = globalThis.CinderDSort;
ok(!!DM && DM.sin(0) === 0 && DM.cos(0) === 1 && Math.abs(DM.atan2(1, 1) - Math.PI / 4) < 1e-15, 'the maths kit (CinderDMath) answers');
const xs = [5, 3, 9, 3, 1];
ok(!!DS && typeof DS.sort === 'function' && DS.sort(xs.slice(), (a, b) => a - b).join() === '1,3,3,5,9', 'the sort kit (CinderDSort) sorts');

/* a short battle: the ground, the grid, men, wounds and medics all run */
const sim = new S(7137);
let threw = null;
try { for (let i = 0; i < 600 && !sim.result; i++) sim.step(1 / 30); } catch (e) { threw = e; }
ok(!threw, 'twenty seconds of a battle run' + (threw ? ': ' + threw.message : ''));
ok(sim.units.some((u) => u.alive) && sim.time > 5, `the battle moved on (${sim.time.toFixed(1)} s, ${sim.units.filter((u) => u.alive).length} men standing)`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
