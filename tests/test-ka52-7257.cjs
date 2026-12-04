/* The Ka-52, rebuilt 7.257: the Ka-52 built as a Ka-52 is, and its crew with it. Shape and direction:
   - its layout from Kamov's lengths: the nose 4.78 m ahead of the mast, 13.53 m from the nose to the fin's tip, 16.0 m with
     the rotors turning; the rotors 3.5 and 4.68 m up under the hub's top at 4.93
   - nothing of its hull above the lower rotor's plane inside the blades' circle but the mast and its hubs: the fin stands
     behind their tips (it had stood inside them, 4.2 m tall)
   - its two pilots in their cockpit: their eyes under the glazing, their heads, shoulders, knees and feet inside the skin,
     the panel ahead of them inside it too
   - its glazing cut near the eye (the two seen through it) and painted far off
   node tests/test-ka52-7257.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
/* the hull's drawing (a page script) on a stub page: only its shape is read */
globalThis.window = globalThis; globalThis.rebuildDistrict = function () { };
globalThis.document = { createElement: () => ({ getContext: () => null, style: {}, appendChild() { } }), addEventListener() { }, getElementById() { return null; }, querySelector() { return null; }, body: { appendChild() { } }, head: { appendChild() { } } };
require(path.join(TREE, 'river-fx.js'));
const RS = CinderRotors, FX = CinderRiverFX, T = RS.TYPES.ka52, K = RS.model.cockpits && RS.model.cockpits.ka52;
const mesh = FX.meshOf('ka52', { col: (s) => s }, false), H = FX.hullOf('ka52');
const tests = []; const test = (n, f) => tests.push([n, f]);

test('its layout from Kamov\'s lengths: the nose 4.78 m ahead of the mast, 13.53 m to the fin\'s tip, 16.0 m turning; its rotors under 4.93 m', () => {
  let tail = 0, top = 0;
  for (const tri of mesh) for (let k = 0; k < 3; k++) { tail = Math.min(tail, tri[k][0]); top = Math.max(top, tri[k][2]); }
  const nose = H.secs[0][0];
  assert(Math.abs(nose - 4.78) < .02, 'the nose ' + nose + ' m ahead of the mast');
  assert(Math.abs(nose - tail - 13.53) < .03, 'nose to the fin\'s tip ' + (nose - tail).toFixed(2) + ' m (Kamov: 13.53)');
  assert(Math.abs(T.rotorR - tail - 16.0) < .03, 'with the rotors turning ' + (T.rotorR - tail).toFixed(2) + ' m (Kamov: 16.0)');
  assert(T.rotorZ.length === 2 && T.rotorZ[0] < T.rotorZ[1] && Math.abs(top - 4.93) < .01, 'the rotors at ' + T.rotorZ + ', the hub\'s top ' + top.toFixed(2) + ' m (Kamov: 4.93)');
});

test('nothing above the lower rotor\'s plane inside the blades\' circle but the mast and its hubs: the fin behind their tips', () => {
  /* every edge of every face, a point each 5 cm along it (a fin's leading edge runs from its root to its tip with no corner
     between them) */
  const z0 = T.rotorZ[0] - .05;
  let worst = null, near = Infinity;
  for (const tri of mesh) for (let k = 0; k < 3; k++) {
    const a = tri[k], b = tri[(k + 1) % 3], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .05));
    for (let i = 0; i <= n; i++) {
      const p = [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * i / n), r = Math.hypot(p[0], p[1]);
      if (p[2] < z0 || r < .4) continue;
      near = Math.min(near, r - T.rotorR);
      if (r < T.rotorR + .3 && (!worst || r > worst.r)) worst = { r, p };
    }
  }
  assert(!worst, worst ? 'a point ' + worst.p.map((v) => v.toFixed(2)) + ', ' + worst.r.toFixed(2) + ' m from the mast, in the lower blades\' way' : '');
  assert(near > .45 && near < .8, 'the nearest of it ' + near.toFixed(2) + ' m beyond the blades\' tips (the fin\'s leading edge: 0.6 m)');
});

test('its two pilots in their cockpit: eyes under the glazing, heads, shoulders, knees and feet inside the skin, the panel too', () => {
  assert(K, 'a cockpit record (rotors.ts cockpits)');
  const G = K.glazing, inside = (x, y, z, r, what) => {
    const w = H.skinAt(x, z);
    assert(Math.abs(y) + r <= w, what + ' at (' + x.toFixed(2) + ', ' + y.toFixed(2) + ', ' + z.toFixed(2) + ') ' + (Math.abs(y) + r).toFixed(2) + ' m out, the skin ' + w.toFixed(2));
  };
  for (const role of ['commander', 'pilot']) {
    const e = K.crewEye[role], X = e[0] + .05, pan = e[2] - .8, hip = pan + .09;
    assert(e[0] > G.x0 && e[0] < G.x1 && e[2] > G.z0 && e[2] < G.z1, role + '\'s eye ' + e + ' under the glazing');
    /* where river-cabin.ts pilotPose sits him: his head, his shoulders, his knees and his feet on the pedals */
    inside(X - .02, e[1], e[2] + .08, .13, role + '\'s helmet');
    for (const s of [-1, 1]) {
      inside(X - .05, e[1] + s * .19, hip + .48, .07, role + '\'s shoulder');
      inside(X + .38, e[1] + s * .13, hip + .04, .08, role + '\'s knee');
      inside(X + .6, e[1] + s * .1, pan - .38, .07, role + '\'s boot');
    }
  }
  for (const [x, z] of [[K.panel.x0, K.panel.z0], [K.panel.x0, K.panel.z1], [K.panel.x1, K.panel.z0], [K.panel.x1, K.panel.z1]]) inside(x, K.panel.y, z, 0, 'the panel\'s corner');
});

test('its glazing cut near the eye, the two seen through it; painted far off', () => {
  const G = K.glazing, inG = (t) => { const c = [0, 1, 2].map((j) => (t[0][j] + t[1][j] + t[2][j]) / 3); return c[0] > G.x0 && c[0] < G.x1 && c[2] > G.z0 && c[2] < G.z1; };
  const near = FX.meshOf('ka52', { col: (s) => s }, true);
  const glassNear = near.filter((t) => t[5] === 'glass' && inG(t)).length, glassFar = mesh.filter((t) => t[5] === 'glass' && inG(t)).length;
  const lining = near.filter((t) => t[5] === 'lining').length;
  assert(glassNear === 0 && lining > 0, 'near: ' + glassNear + ' panes in the glazing, ' + lining + ' faces of lining');
  assert(glassFar > 40, 'far: ' + glassFar + ' faces of glass painted');
});

let pass = 0;
for (const [n, f] of tests) { try { f(); pass++; console.log('ok   ' + n); } catch (e) { console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(pass === tests.length ? 'all ' + pass + ' passed' : pass + ' of ' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;
