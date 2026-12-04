/* Sixth floor 7.143: the next 48 plain scripts in the page's load order are TypeScript (src/brains.ts to
   src/harness.ts). Shape and direction, a few seconds:
   - each .js is the build of its .ts with the source's lines, no source turns the checker off, and each .js compiles
   - the names these scripts read through the global object are declared for the checker
   - the battle's scripts load in node, the batch's rules and kits answer by their names, and a short battle runs
   That the built JavaScript is the last edition's with only spaces and listed brackets added is proved in the build repo
   (harness/tsverify.cjs); see the edition's UPDATE file.
   node tests/test-sixthfloor-7143.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const FLOOR = ["brains","sim-fastpath","drive","places","outbreak","town-contact","town-lod","groups","z-access","z-schema","z-store","z-core","infected-stage","infected-mind","horde-county","z-percept","battle-scale","locomotion","men-balance","routes-pull","minds","hearing","fire-modes","zbody","infection","holdout","group-mind","group-plan","sortie","withdraw","police","cqb-know","police-arms","police-cars","police-know","police-ai","dispatch","civ-arms","bring-in","melee-arms","melee-contact","grapple","melee-sound","melee-mind","melee-log","melee-men","melee-steel","harness"];
const built = [], lines = [], open = [], broken = [];
for (const n of FLOOR) {
  const tsFile = path.join(TREE, '../src', n + '.ts'), jsFile = path.join(TREE, n + '.js');
  if (!fs.existsSync(tsFile)) { built.push(n + ' (no .ts)'); continue; }
  const ts = lf(fs.readFileSync(tsFile, 'utf8')), js = lf(fs.readFileSync(jsFile, 'utf8'));
  if (!js.startsWith(`/* GENERATED from src/${n}.ts by scripts/build-ts.cjs`)) built.push(n);
  if (ts.split('\n').length !== js.split('\n').length) lines.push(n);
  if (/@ts-(nocheck|ignore|expect-error)/.test(ts)) open.push(n);
  try { new vm.Script(js, { filename: n + '.js' }); } catch (e) { broken.push(n + ': ' + e.message); }
}
ok(!built.length, `each of the ${FLOOR.length} .js files is built from its src/*.ts` + (built.length ? ': not ' + built.slice(0, 6).join(', ') + (built.length > 6 ? '...' : '') : ''));
ok(!lines.length, 'each build has its source\'s lines' + (lines.length ? ': not ' + lines.join(', ') : ''));
ok(!open.length, 'no source turns checking off' + (open.length ? ': ' + open.join(', ') : ''));
ok(!broken.length, 'each built .js compiles as a classic script' + (broken.length ? ': ' + broken.slice(0, 3).join('; ') : ''));
const dts = fs.readFileSync(path.join(TREE, '../types', 'cinderline.d.ts'), 'utf8');
const handed = ["CinderZSchema","CinderZStore","CinderZCore","CinderZPercept","CinderBringIn"];
const undeclared = handed.filter((k) => !new RegExp('declare (var|function) ' + k.replace(/\$/g, '\\$') + '\\b').test(dts));
ok(!undeclared.length, 'the ' + handed.length + ' names these scripts read through the global object are declared' + (undeclared.length ? ': not ' + undeclared.join(', ') : ''));

/* the battle's scripts, as the tests and the workers load them */
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const battle = {"sim-fastpath":["losBlocked"],"drive":["onRoad"],"places":["setup"],"outbreak":["soldiersNow"],"z-access":["infectedList"],"z-store":["zOpen"],"infected-stage":["zStartSpan"],"infected-mind":["mindDice"],"horde-county":["countyEnsure"],"z-percept":["crowdObserver"],"battle-scale":["menOnField"],"locomotion":["surfaceAt"],"men-balance":["manBalance"],"minds":["thinkingTime"],"fire-modes":["fireModeFor"],"zbody":["zRand"]};
const missing = [];
for (const [n, names] of Object.entries(battle)) for (const k of names) if (typeof P[k] !== 'function') missing.push(n + '.' + k);
ok(!missing.length, 'the batch hangs its ' + Object.values(battle).flat().length + ' named rules on the battle' + (missing.length ? ': missing ' + missing.join(', ') : ''));
const kits = {"brains":"CinderBrains","z-schema":"CinderZSchema","z-store":"CinderZStore","z-core":"CinderZCore","z-percept":"CinderZPercept","bring-in":"CinderBringIn"};
const absent = Object.entries(kits).filter(([, k]) => globalThis[k] == null).map(([n, k]) => n + ' ' + k);
ok(!absent.length, 'the batch\'s ' + Object.keys(kits).length + ' kits answer by their names' + (absent.length ? ': not ' + absent.join(', ') : ''));

/* a short battle */
const sim = new S(7143);
let threw = null;
try { for (let i = 0; i < 600 && !sim.result; i++) sim.step(1 / 30); } catch (e) { threw = e; }
ok(!threw, 'twenty seconds of a battle run' + (threw ? ': ' + threw.message : ''));
ok(sim.units.some((u) => u.alive) && sim.time > 5, `the battle moved on (${sim.time.toFixed(1)} s, ${sim.units.filter((u) => u.alive).length} men standing)`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
