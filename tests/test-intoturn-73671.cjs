/* Into the turn 7.367.1: the radar aircraft (aew.ts) drawn banked into its turns. Wings keeps a bank right wing down
   positive (phi, as flight.ts axes reads it); the drawing's frame (battle-air.js frame) leans the aircraft up toward port
   for a positive roll, so the drawing wants -phi. The transports since Brought down 7.363, the 172 and the jets pass it
   so; the radar aircraft passed +phi and banked out of every turn, and its cabin (aew-cabin.js), built on the same frame,
   leant the crew's world the same wrong way.
     node tests/test-intoturn-73671.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const air = fs.readFileSync(GAME + '/battle-air.js', 'utf8'), cabin = fs.readFileSync(GAME + '/aew-cabin.js', 'utf8'), flight = fs.readFileSync(GAME + '/flight.js', 'utf8');
let n = 0; const ok = (name, fn) => { const note = fn(); n++; console.log('ok  ', name + (note ? '\n       ' + note : '')); };

/* the two frames as the game has them, taken from its own files */
const frameSrc = (/function frame\(x[\s\S]*?\n\}/.exec(air) || [])[0], axesSrc = (/function axes\(yaw[\s\S]*?return \{ F, R, U \};\s*\}/.exec(flight) || [])[0];
assert.ok(frameSrc, 'frame() in battle-air.js'); assert.ok(axesSrc, 'axes() in flight.js');
const frame = new Function(frameSrc + ';return frame;')(), axes = new Function('DM', axesSrc + ';return axes;')(Math);

ok('the drawing\'s frame on -phi stands the aircraft up the way the physics\' lift points', () => {
  let worst = 0, wrongWay = 0;
  for (const yaw of [0, .7, 2.1, -1.4]) for (const pitch of [-.1, 0, .12]) for (const phi of [-.35, -.2, .2, .35]) {
    const m = frame(0, 0, 0, yaw, pitch, -phi, 1), up = [m[4], m[5], m[6]], U = axes(yaw, pitch, phi).U;
    worst = Math.max(worst, Math.hypot(up[0] - U[0], up[1] - U[1], up[2] - U[2]));
    /* and on +phi (the old way) the drawn up leans to the other side of the lift */
    const o = frame(0, 0, 0, yaw, pitch, phi, 1), R = axes(yaw, pitch, 0).R;
    if ((o[4] * R[0] + o[5] * R[1] + o[6] * R[2]) * Math.sign(phi) < 0) wrongWay++;
  }
  assert.ok(worst < 1e-6, 'drawn up against lift: ' + worst);
  assert.equal(wrongWay, 48, 'every old frame leant out of the turn');
  return 'drawn up on -phi matches the lift to ' + worst.toExponential(1) + '; on +phi all 48 leant out of the turn';
});

ok('the radar aircraft is handed to the drawing on -phi, as the transports are', () => {
  assert.match(air, /aircraft\('aew',p\.x,p\.y,p\.z,p\.angle\|\|0,p\.pitch\|\|0,-\(p\.roll\|\|0\),/);
  assert.match(air, /aircraft\(p\.team\?'stork-owl':'stork',ox,oy,oz,p\.angle\|\|0,p\.pitch\|\|0,-\(p\.roll\|\|0\),/);
});

ok('its cabin keeps the drawn roll, so the crew\'s world banks with the aircraft seen from outside', () => {
  assert.match(cabin, /function snapOf\(w[^)]*\)\s*\{ const p = w\.p; return \[p\.x, p\.y, p\.z, p\.angle \|\| 0, p\.pitch \|\| 0, -\(p\.roll \|\| 0\),/);
  /* the cabin's axes are the frame's own: forward, starboard (the frame's -r) and up */
  const ax = (/function axes\(P[\s\S]*?\n  \}/.exec(cabin) || [])[0];
  assert.ok(ax, 'axes() in aew-cabin.js');
  const cax = new Function(ax + ';return axes;')();
  const P = { angle: .7, pitch: .05, roll: -.3 }, A = cax(P), m = frame(0, 0, 0, P.angle, P.pitch, P.roll, 1);
  /* (the frame is a Float32Array: single precision) */
  for (let k = 0; k < 3; k++) { assert.ok(Math.abs(A[6 + k] - m[4 + k]) < 1e-6); assert.ok(Math.abs(A[3 + k] + m[8 + k]) < 1e-6); }
});

console.log(n + ' passed');
