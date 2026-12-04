/* The field 7.33: the edition's one proof set. Each piece kept its own short test of shape and direction; this runs
   them in turn, so `node tests/test-field-733.cjs` says whether the edition holds. */
'use strict';
const { execFileSync } = require('node:child_process'), path = require('node:path');
const pieces = ['draw', 'ground', 'crop', 'fatigue', 'reverb', 'wind', 'line'];
let bad = 0;
for (const p of pieces) {
  const f = path.join(__dirname, 'test-e733-' + p + '.cjs');
  try { execFileSync(process.execPath, [f], { stdio: 'pipe', timeout: 300000 }); console.log('ok   ' + p); }
  catch (e) { bad++; console.log('FAIL ' + p + '\n' + String(e.stdout || '').split('\n').filter(l => /FAIL|Error/.test(l)).slice(0, 5).join('\n')); }
}
console.log(bad ? bad + ' of ' + pieces.length + ' pieces failed' : 'PASS the field 7.33: ' + pieces.length + ' pieces hold');
process.exit(bad ? 1 : 0);
