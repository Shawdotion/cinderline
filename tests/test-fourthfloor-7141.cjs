/* Fourth floor 7.141: the next 25 plain scripts in the page's load order are TypeScript (src/highlights.ts to
   src/field-repair.ts: the course and selection, prisoners, extraction and the hunters, boarding, breaking, a man's
   senses and his fighting body, stealth, strongpoints, drills, corners, the trees and the country, the town's rise,
   field medicine and field repair). Shape and direction, a few seconds:
   - each .js is the build of its .ts with the source's lines, and no source turns the checker off; the war's ground
     (CinderWar), which trees.js and country.js read, is declared for the checker
   - a class's left-out arguments are named optional at its constructor, not cast at each call: body.js's Plan
     (`new Plan(x0,v0,a0,x1,T)`, v1 and a1 left out) builds with five arguments and runs its curve to rest
   - the battle's scripts load in node, the batch hangs its rules on the battle by their old names, and a short battle
     runs
   That the built JavaScript is 7.140's with only spaces and listed brackets added is proved in the build repo
   (harness/tsverify.cjs); see UPDATE-FOURTHFLOOR-7141.md.
   node tests/test-fourthfloor-7141.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const FLOOR = ['highlights', 'wing-course', 'selection', 'buildup', 'battle-integration', 'prisoners', 'extraction',
  'specops', 'embark', 'boarding', 'hunters', 'breaking', 'mode-exercise', 'senses', 'body', 'stealth', 'strongpoints',
  'drills', 'battle-lane', 'corners', 'trees', 'country', 'town-raise', 'field-medicine', 'field-repair'];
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
ok(/declare var CinderWar\b/.test(dts), 'the war\'s ground (CinderWar) is declared for the checker');
const bodyTs = path.join(TREE, '../src', 'body.ts');
const bt = fs.existsSync(bodyTs) ? fs.readFileSync(bodyTs, 'utf8') : '';
ok(/constructor\([^)]*v1\?: any,a1\?: any\)/.test(bt) && !/\(Plan as any\)/.test(bt), 'Plan\'s left-out arguments are optional at its constructor, with no cast at a call');

/* the battle's scripts, as the tests and the workers load them */
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const battle = { senses: ['hasBody', 'faceNow'], body: ['bodyState', 'bodyIntent'], stealth: ['canSuppress'], drills: ['applyDrill'],
  corners: ['leanView'], trees: ['treeRoom'], country: ['generateCountry'], 'field-medicine': ['medService'],
  'field-repair': ['nextRepair'], prisoners: ['takePrisoner'], extraction: ['extractionDetachments'],
  hunters: ['huntCandidates'], breaking: ['breakKind'] };
const missing = [];
for (const [n, names] of Object.entries(battle)) for (const k of names) if (typeof P[k] !== 'function') missing.push(n + '.' + k);
ok(!missing.length, 'the batch hangs its ' + Object.values(battle).flat().length + ' named rules on the battle' + (missing.length ? ': missing ' + missing.join(', ') : ''));

/* Plan, built the way body.js builds it: five arguments, from rest at 0 to rest at 1 m in 2 s. A minimum-jerk curve is
   half way at half time and, there, at its fastest, 15/8 of the mean speed (0.9375 m/s); at T it is at rest at 1. */
let mid = null, end = null, threwP = null;
try { const p = new S.Plan(0, 0, 0, 1, 2); mid = p.at(1); end = p.at(2); } catch (e) { threwP = e; }
ok(!threwP && mid && Math.abs(mid.x - 0.5) < 1e-9 && Math.abs(mid.v - 0.9375) < 1e-9 && end && end.x === 1 && end.v === 0,
  'a five-argument Plan runs its curve: half way at half time at 15/8 of the mean speed, at rest at the end' + (threwP ? ': ' + threwP.message : mid ? ` (${mid.x.toFixed(3)} m, ${mid.v.toFixed(4)} m/s)` : ''));

/* a short battle */
const sim = new S(7141);
let threw = null;
try { for (let i = 0; i < 600 && !sim.result; i++) sim.step(1 / 30); } catch (e) { threw = e; }
ok(!threw, 'twenty seconds of a battle run' + (threw ? ': ' + threw.message : ''));
ok(sim.units.some((u) => u.alive) && sim.time > 5, `the battle moved on (${sim.time.toFixed(1)} s, ${sim.units.filter((u) => u.alive).length} men standing)`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
