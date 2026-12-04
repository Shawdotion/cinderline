/* TypeScript 7.1: every generated .js is the build of the .ts beside it (build-ts.cjs), or this fails. An edited .ts
   that was never built would leave the game running the old code with nothing on screen to say so. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const { execFileSync } = require('node:child_process');
const path = require('node:path');
try {
  const out = execFileSync(process.execPath, [path.join(GAME, '../scripts/build-ts.cjs'), '--check'], { encoding: 'utf8', stdio: 'pipe' });
  console.log('PASS ' + out.trim());
} catch (e) {
  console.error(String(e.stdout || '') + String(e.stderr || ''));
  process.exit(1);
}
