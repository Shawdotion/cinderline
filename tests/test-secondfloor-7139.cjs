/* Second floor 7.139: the next 20 plain scripts in the page's load order are TypeScript (src/ordnance.ts to
   src/mode-hq.ts: shells and their laying, blast and what it throws, explosions, paratroopers, melee, casings, fire,
   storms, reorganisation, grenades, flares and the light, power, the compact maps and the battle modes: uplink, escort,
   house, duel, siege, trench and headquarters). Shape and direction, a few seconds:
   - each .js is the build of its .ts with the source's lines, and no source turns the checker off; the contact kit
     blast-throw.js reads is declared for the checker
   - the battle's scripts load in node, the batch hangs its rules on the battle by their old names, and a short battle
     runs
   That the built JavaScript is 7.138's with only spaces and listed brackets added is proved in the build repo
   (harness/tsverify.cjs); see UPDATE-SECONDFLOOR-7139.md.
   node tests/test-secondfloor-7139.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const FLOOR = ['ordnance', 'blast-throw', 'explosions', 'paratroopers', 'melee', 'casings', 'fire', 'storm',
  'reorganisation', 'grenades', 'flares', 'power', 'compact-maps', 'mode-uplink', 'mode-escort', 'mode-house',
  'mode-duel', 'mode-siege', 'mode-trench', 'mode-hq'];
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
ok(/declare var CinderContact\b/.test(dts), 'the contact kit blast-throw.js reads is declared (CinderContact)');

/* the battle's scripts, as the tests and the workers load them */
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const battle = {
  ordnance: ['laySolution'], 'blast-throw': ['blastEffectOn'], explosions: ['burstCover'], paratroopers: ['requestDrop'],
  melee: ['meleeWeapon'], casings: ['ejectCase'], fire: ['ignite', 'startFire'], storm: ['lightningStrike'],
  reorganisation: ['squadStrength'], grenades: ['grenadeIssue'], flares: ['ambientLight', 'isDark'], power: ['ambientLux'],
  'compact-maps': ['applyCompactLayout'], 'mode-uplink': ['raiseMast'], 'mode-escort': ['escortPath'],
  'mode-house': ['houseSeesHim'], 'mode-duel': ['armDuellist'], 'mode-siege': ['setupFortress'], 'mode-trench': ['isTrenchMode'],
  'mode-hq': ['raiseHQTeam'],
};
const missing = [];
for (const [n, names] of Object.entries(battle)) for (const k of names) if (typeof P[k] !== 'function') missing.push(n + '.' + k);
ok(!missing.length, 'the batch hangs its ' + Object.values(battle).flat().length + ' named rules on the battle' + (missing.length ? ': missing ' + missing.join(', ') : ''));

/* a short battle: rounds, blasts, light and the modes' hooks all run */
const sim = new S(7139);
let threw = null;
try { for (let i = 0; i < 600 && !sim.result; i++) sim.step(1 / 30); } catch (e) { threw = e; }
ok(!threw, 'twenty seconds of a battle run' + (threw ? ': ' + threw.message : ''));
ok(sim.units.some((u) => u.alive) && sim.time > 5, `the battle moved on (${sim.time.toFixed(1)} s, ${sim.units.filter((u) => u.alive).length} men standing)`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
