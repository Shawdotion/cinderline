/* Third floor 7.140: the next 30 plain scripts in the page's load order are TypeScript (src/cqc.ts to
   src/academy-range.ts: room clearing, the aftermath, mines and the fire map, and the campaign above the battle: its
   stores, theatre, enemy, people, officers, works, transport, fortune, battles, honours, operations, scale, retreat,
   hospital, weeks and tasks, the academy and its classes, exercises and range, the staff, personnel and the personnel
   database). Shape and direction, a few seconds:
   - each .js is the build of its .ts with the source's lines, and no source turns the checker off; the six names the
     campaign's scripts hand each other through the global object are declared for the checker
   - the battle's scripts load in node, the batch hangs its rules on the battle by their old names, the campaign,
     academy and database kits answer by theirs, a campaign is made, and a short battle runs
   That the built JavaScript is 7.139's with only spaces and listed brackets added is proved in the build repo
   (harness/tsverify.cjs); see UPDATE-THIRDFLOOR-7140.md.
   node tests/test-thirdfloor-7140.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const FLOOR = ['cqc', 'aftermath', 'mines', 'fire-control', 'campaign', 'campaign-stores', 'campaign-theatre',
  'campaign-opfor', 'campaign-people', 'campaign-officers', 'campaign-infrastructure', 'campaign-transport',
  'campaign-fortune', 'academy', 'academy-exercises', 'academy-classes', 'campaign-debrief', 'campaign-battle',
  'campaign-honours', 'campaign-ops', 'campaign-scale', 'campaign-retreat', 'campaign-hospital', 'campaign-weeks',
  'campaign-tasks', 'staff', 'personnel', 'notables', 'personnel-db', 'academy-range'];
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
const handed = ['CinderCampaign', 'CinderAcademy', 'CinderCampaignUI', 'CinderDB', 'cinderStorage', 'CinderProgress'];
ok(handed.every((k) => new RegExp('declare var ' + k + '\\b').test(dts)), 'the names the campaign hands round are declared: ' + handed.join(', '));

/* the battle's scripts, as the tests and the workers load them */
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const battle = { cqc: ['planOf', 'buildingWith'], aftermath: ['aftermathApplies'], mines: ['indexMines'], 'fire-control': ['setFireMap'] };
const missing = [];
for (const [n, names] of Object.entries(battle)) for (const k of names) if (typeof P[k] !== 'function') missing.push(n + '.' + k);
ok(!missing.length, 'the batch hangs its ' + Object.values(battle).flat().length + ' named rules on the battle' + (missing.length ? ': missing ' + missing.join(', ') : ''));
const C = globalThis.CinderCampaign, A = globalThis.CinderAcademy, DB = globalThis.CinderDB;
ok(!!C && ['newCampaign', 'available', 'operationSettings', 'applyOutcome'].every((k) => typeof C[k] === 'function') &&
  !!A && typeof A.ensure === 'function' && !!DB && ['find', 'query', 'csv'].every((k) => typeof DB[k] === 'function'),
  'the campaign, academy and database kits answer by their names');
let camp = null, threwC = null;
try { camp = C.newCampaign(7140); } catch (e) { threwC = e; }
ok(!threwC && !!camp && Array.isArray(camp.roster) && !!camp.factions, 'a campaign is made, with its factions and roster' + (threwC ? ': ' + threwC.message : camp && camp.roster ? ` (${camp.roster.length} on the roll)` : ''));

/* a short battle */
const sim = new S(7140);
let threw = null;
try { for (let i = 0; i < 600 && !sim.result; i++) sim.step(1 / 30); } catch (e) { threw = e; }
ok(!threw, 'twenty seconds of a battle run' + (threw ? ': ' + threw.message : ''));
ok(sim.units.some((u) => u.alive) && sim.time > 5, `the battle moved on (${sim.time.toFixed(1)} s, ${sim.units.filter((u) => u.alive).length} men standing)`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
