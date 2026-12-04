/* Typed 7.128: seven of the game's scripts are TypeScript (src/ballistics.ts, hands, ai-soldier, pov-control, ragdoll,
   gl-core and gl-world), each stripped by scripts/build-ts.cjs into the .js the page, the workers and the tests load.
   Shape and direction, a few seconds:
   - each .js is the build of its .ts (the banner) and has the source's lines, so a line in a stack trace or the
     profiler is the source's line
   - no .ts turns the checker off (@ts-nocheck, @ts-ignore, @ts-expect-error): `tsc -p tsconfig.json` checks all seven
     under the project's strict settings
   - the battle's scripts still load in node from index.html, what the three battle files hang on the battle is there
     by its old names, the drawing's kit (CinderRagdoll) answers by its names, and a short battle runs
   That the built JavaScript is 7.127's with only spaces and a listed few brackets added is proved in the build repo
   (harness/tsverify.cjs); see UPDATE-TYPED-7128.md.
   node tests/test-typed-7128.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const SEVEN = ['ballistics', 'hands', 'ai-soldier', 'pov-control', 'ragdoll', 'gl-core', 'gl-world'];
for (const n of SEVEN) {
  const tsFile = path.join(TREE, '../src', n + '.ts'), jsFile = path.join(TREE, n + '.js');
  if (!fs.existsSync(tsFile)) { ok(false, `src/${n}.ts is there`); continue; }
  const ts = lf(fs.readFileSync(tsFile, 'utf8')), js = lf(fs.readFileSync(jsFile, 'utf8'));
  ok(js.startsWith(`/* GENERATED from src/${n}.ts by scripts/build-ts.cjs`), `${n}.js is built from src/${n}.ts`);
  ok(ts.split('\n').length === js.split('\n').length, `${n}: the build has the source's ${ts.split('\n').length} lines`);
  ok(!/@ts-(nocheck|ignore|expect-error)/.test(ts), `src/${n}.ts turns no checking off`);
  ok(/: any\b/.test(ts), `src/${n}.ts carries its types (untyped names are any, said so)`);
}

/* the battle's scripts, as the tests and the workers load them */
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const battle = { ballistics: ['updateProjectiles', 'crackPass', 'vehicleSkin', 'blast'], 'ai-soldier': ['considerGrenade', 'initGrenades', 'stepGrenades'] };
for (const [n, names] of Object.entries(battle)) ok(names.every((k) => typeof P[k] === 'function'), `${n}.js hangs ${names.join(', ')} on the battle`);
ok(typeof P.carryOf === 'function' || typeof S.carryOf === 'function' || typeof (globalThis.CinderHands || {}).carryOf === 'function', 'hands.js still says how a man carries his weapon (carryOf)');
const RD = globalThis.CinderRagdoll;
const rdNames = ['clearPose', 'plantFeet', 'reflexPose', 'gunWeight', 'gunFrame', 'TRUNK_SHAPE', 'CLEAR', 'FEET', 'GUN_HOLD', 'reflexEnv'];
ok(!!RD && rdNames.every((k) => RD[k] !== undefined), 'ragdoll.js publishes CinderRagdoll with ' + rdNames.length + ' of its 7.127 names');

/* a short battle, rounds flying (ballistics), men carrying and firing (hands, ai-soldier) */
const sim = new S(7128);
let threw = null, shots = 0;
try { for (let i = 0; i < 600 && !sim.result; i++) { sim.step(1 / 30); shots = Math.max(shots, sim.stats && sim.stats.shots || 0); } } catch (e) { threw = e; }
ok(!threw, 'twenty seconds of a battle run' + (threw ? ': ' + threw.message : ''));
ok(sim.units.some((u) => u.alive) && sim.time > 5, `the battle moved on (${sim.time.toFixed(1)} s, ${sim.units.filter((u) => u.alive).length} men standing${shots ? ', ' + shots + ' shots' : ''})`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
