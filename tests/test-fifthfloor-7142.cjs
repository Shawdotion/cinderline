/* Fifth floor 7.142: the next 69 plain scripts in the page's load order are TypeScript (src/ai-nextgen.ts to
   src/neat.ts). Shape and direction, a few seconds:
   - each .js is the build of its .ts with the source's lines, no source turns the checker off, and each .js compiles
   - the names these scripts read through the global object are declared for the checker
   - the battle's scripts load in node, the batch's rules and kits answer by their names, and a short battle runs
   That the built JavaScript is the last edition's with only spaces and listed brackets added is proved in the build repo
   (harness/tsverify.cjs); see the edition's UPDATE file.
   node tests/test-fifthfloor-7142.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const FLOOR = ["ai-nextgen","heart","devices","injuries","malfunctions","body-clock","effort","living","wasm-core","hybrid","sound-level","ground-tiles","walk-raster","sound-field","distance-fields","town-plan","town-kinds","town-grow","town-read","town-live","town-register","ties","knowhow","town-log","town-day","know","beliefs","talk","needs","choose","phones","town-word","struggle-table","town-worker","fall-of-shot","possess","line-of-fire","landing","waters","shores","foothold","deep-tasks","war-world","war-economy","war-forces","war-arms","war-combat","war-command","war-home","war-air","war-battle","war-visit","fielded","captives","birds","field-record","factions","names-more","peoples","colours","beachhead","body-armour","drones","air-guard","drone-crews","drone-flight","registered-fire","wing-exercises","neat"];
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
const handed = ["CinderBrains","CinderNEAT","CinderNamesMore","CinderShips","CinderWasm","CinderWasmEmbedded","CinderCaptives","__cinderCage","__dirname","process","importScripts"];
const undeclared = handed.filter((k) => !new RegExp('declare (var|function) ' + k.replace(/\$/g, '\\$') + '\\b').test(dts));
ok(!undeclared.length, 'the ' + handed.length + ' names these scripts read through the global object are declared' + (undeclared.length ? ': not ' + undeclared.join(', ') : ''));

/* the battle's scripts, as the tests and the workers load them */
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const battle = {"ai-nextgen":["setup"],"heart":["heartOf"],"devices":["setup"],"injuries":["injuryRandom"],"malfunctions":["mishapDraw"],"body-clock":["bodyClockOn"],"effort":["effortPower"],"living":["livingAt"],"sound-level":["receivedLevel"],"ground-tiles":["groundTiles"],"walk-raster":["walkRaster"],"sound-field":["soundFieldFor"],"distance-fields":["distanceField"],"town-live":["ledgerSearch"],"know":["store"],"beliefs":["lesson"]};
const missing = [];
for (const [n, names] of Object.entries(battle)) for (const k of names) if (typeof P[k] !== 'function') missing.push(n + '.' + k);
ok(!missing.length, 'the batch hangs its ' + Object.values(battle).flat().length + ' named rules on the battle' + (missing.length ? ': missing ' + missing.join(', ') : ''));
const kits = {"wasm-core":"CinderWasm","war-world":"CinderWar","captives":"CinderCaptives","names-more":"CinderNamesMore","neat":"CinderNEAT"};
const absent = Object.entries(kits).filter(([, k]) => globalThis[k] == null).map(([n, k]) => n + ' ' + k);
ok(!absent.length, 'the batch\'s ' + Object.keys(kits).length + ' kits answer by their names' + (absent.length ? ': not ' + absent.join(', ') : ''));

/* a short battle */
const sim = new S(7142);
let threw = null;
try { for (let i = 0; i < 600 && !sim.result; i++) sim.step(1 / 30); } catch (e) { threw = e; }
ok(!threw, 'twenty seconds of a battle run' + (threw ? ': ' + threw.message : ''));
ok(sim.units.some((u) => u.alive) && sim.time > 5, `the battle moved on (${sim.time.toFixed(1)} s, ${sim.units.filter((u) => u.alive).length} men standing)`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
