/* TypeScript 7.1: build the game's JavaScript from its TypeScript sources. Playing never needs this step. The .js
   files it writes are kept in the project, in game/, and index.html, the tests and the workers load
   them exactly as they have always loaded JavaScript (the same bargain build-wasm.cjs makes for the Rust cores).

     node scripts/build-ts.cjs            build every src/*.ts into game/<name>.js, beside the index.html that loads it
     node scripts/build-ts.cjs --check    write nothing; name every .js that is not the build of its .ts, and fail if any is

   The JavaScript is the TypeScript with its types blanked out, by Node's own type stripping (node:module, mode
   'strip'): every type annotation becomes spaces, so each line and column of the .js is the same line and column of
   the .ts. A stack trace, a profiler entry or a breakpoint in the page points straight into the source, with no
   source maps to keep in step. That is why only erasable TypeScript is allowed (no enums, namespaces or parameter
   properties): tsconfig.json says erasableSyntaxOnly, and the stripper refuses the rest.

   The first line gains a banner, on that same line so that no line moves. Output is LF whatever the checkout, and
   the check compares with line endings made LF, so core.autocrlf can never make a build look stale. Type checking is
   separate and optional for playing: `npx tsc -p tsconfig.json` (package.json: npm run check). */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

/* Type stripping is still marked experimental in Node 24 and says so on every run; the warning is about the API's
   future, not about this build, so only that one warning is held back. */
const emitWarning = process.emitWarning;
process.emitWarning = function (warning, ...rest) {
  const type = typeof rest[0] === 'string' ? rest[0] : rest[0] && rest[0].type;
  if (type === 'ExperimentalWarning' && /stripTypeScriptTypes|type strip/i.test(String(warning))) return;
  return emitWarning.call(process, warning, ...rest);
};
const { stripTypeScriptTypes } = require('node:module');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const checkOnly = process.argv.includes('--check');
const lf = (text) => text.replace(/\r\n/g, '\n');
const banner = (name) => `/* GENERATED from src/${name} by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ `;

function buildOne(name) {
  const source = lf(fs.readFileSync(path.join(SRC, name), 'utf8'));
  return banner(name) + stripTypeScriptTypes(source, { mode: 'strip' });
}

const sources = fs.existsSync(SRC) ? fs.readdirSync(SRC).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts')).sort() : [];
const stale = [];
for (const name of sources) {
  const target = path.join(ROOT, 'game', name.replace(/\.ts$/, '.js'));
  const built = buildOne(name);
  const current = fs.existsSync(target) ? lf(fs.readFileSync(target, 'utf8')) : null;
  if (current === built) continue;
  if (checkOnly) {
    stale.push(`${path.basename(target)} is not the build of src/${name}${current === null ? ' (missing)' : ''}`);
    continue;
  }
  if (current !== null && !current.startsWith('/* GENERATED from src/')) console.log(`note: ${path.basename(target)} was hand-written; it is now built from src/${name}`);
  fs.writeFileSync(target, built);
  console.log(`built ${path.basename(target)} from src/${name}`);
}
if (checkOnly) {
  if (stale.length) {
    console.error(stale.map((s) => 'STALE: ' + s).join('\n') + '\nrun: node scripts/build-ts.cjs');
    process.exit(1);
  }
  console.log(`every generated .js is the build of its .ts (${sources.length} sources)`);
}
