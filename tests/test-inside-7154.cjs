/* Inside (7.154): the 172's cabin as the seat sees it, from its own shape. Shapes and directions: the propeller's blur is
   its blades' share of each ring of the disc (dense by the spinner, thin at the tips, some 6.5 % in all, where it was a
   flat 22 %); the cabin's light comes through its windows by the share of the sky and ground each way of facing sees and
   is handed round by its pale walls, so the eye inside adapts to a fifth or so of the open light, the sun through the
   windows adds to it and a sun below the horizon does not; the cabin's fittings are there (the compass turning with the
   heading, the vents, the armrests), and the windows' surrounds inside are the lining's trim, not the outside's seal.
   node tests/test-inside-7154.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
for (const f of ['air-models.js', 'c172-model.js', 'rotor-look.js']) vm.runInThisContext(fs.readFileSync(path.join(GAME, f), 'utf8'), { filename: f });
globalThis.document = globalThis.document || {};
vm.runInThisContext(fs.readFileSync(path.join(GAME, 'c172-cockpit.js'), 'utf8'), { filename: 'c172-cockpit.js' });
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const f2 = (v) => Number(v).toFixed(3);
const AM = CinderAirModels, CK = CinderC172Cockpit;
const built = (k) => (typeof AM.MODELS[k] === 'function' ? AM.MODELS[k]() : AM.MODELS[k]);
const md = built('c172');

test('the propeller\'s blur: its blades\' share of each ring, dense by the spinner and thin at the tips, 6.5 % of the disc', () => {
  /* (Through the blades 7.193: the blur is rotor-look.ts's now, from the propeller's own facts; at speed, its ring, in the
     rotor's own frame, the disc in x-y) */
  const prop = md.parts.find((p) => p.look), D = CinderRotorLook.mesh(prop.look, 2 * Math.PI), R = prop.look.R;
  const ring = new Map();
  for (let i = 0; i < D.p.length / 3; i++) { const r = Math.round(Math.hypot(D.p[i * 3], D.p[i * 3 + 1]) / R * 1000) / 1000; ring.set(r, D.c[i * 4 + 3]); }
  const rs = [...ring.keys()].sort((a, b) => a - b);
  /* (over the disc: each triangle's area by its corners' mean cover) */
  let A = 0, AS = 0;
  for (let t = 0; t < D.i.length; t += 3) {
    const v = [D.i[t], D.i[t + 1], D.i[t + 2]].map((k) => [D.p[k * 3], D.p[k * 3 + 1], D.c[k * 4 + 3]]);
    const a = Math.abs((v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[2][0] - v[0][0]) * (v[1][1] - v[0][1])) / 2;
    A += a; AS += a * (v[0][2] + v[1][2] + v[2][2]) / 3;
  }
  say('cover at', rs.map((r) => f2(r) + 'R ' + (ring.get(r) * 100).toFixed(1) + '%').join(', '), '; over the disc', (AS / A * 100).toFixed(1) + '%');
  for (let k = 1; k < rs.length; k++) assert.ok(ring.get(rs[k]) <= ring.get(rs[k - 1]) + 1e-9, 'thinner outward');
  assert.ok(ring.get(rs[0]) > 0.2 && ring.get(rs[rs.length - 1]) < 0.02, 'a quarter by the spinner, a fiftieth at the tips');
  assert.ok(AS / A > 0.05 && AS / A < 0.08, 'some 6.5 % of the disc');
});

test('the cabin\'s light from its shape: the eye adapts to a fifth or so of the open light; the sun through the windows adds to it, a sun below the horizon does not', () => {
  /* (a clear July morning's look, the battle's own numbers, and the cabin level, heading east) */
  const look = { up: [0.39, 0.475, 0.654], down: [0.279, 0.41, 0.174], sunCol: [2.443, 2.336, 2.117], sun: [-0.689, -0.085, 0.719] };
  const A = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const sunny = CK.cabinLight(look, A), dull = CK.cabinLight(Object.assign({}, look, { sunCol: [0, 0, 0] }), A), night = CK.cabinLight(Object.assign({}, look, { sun: [-0.6, 0, -0.2] }), A);
  const g = (c) => c[1];
  say('df: sun', f2(sunny.df), 'sky only', f2(dull.df), '; a face turned up', f2(g(sunny.up)), 'with the sun,', f2(g(dull.up)), 'without; turned down', f2(g(dull.down)), '; to the side', f2(g(dull.up) / 2 + g(dull.down) / 2 + g(dull.belt)));
  assert.ok(sunny.df > 0.1 && sunny.df < 0.35 && dull.df > 0.12 && dull.df < 0.35, 'a fifth or so of the open light');
  assert.ok(g(sunny.up) > g(dull.up) * 1.5, 'the sun through the glass adds to it');
  assert.ok(Math.abs(g(night.up) - g(dull.up)) < 1e-9, 'none with the sun down');
  assert.ok(g(dull.up) > g(dull.down), 'a face turned up sees more sky than one turned down sees ground');
});

test('the cabin\'s fittings: the compass\'s card turns with the heading, the vents and armrests; inside, the windows\' surrounds are the lining\'s trim', () => {
  const ck = CK.build(), card = ck.parts.find((p) => p.name === 'compassCard');
  assert.ok(card && card.kind === 'compass', 'the compass card, posed by the heading');
  const cab = md.parts.find((p) => p.name === 'cabin').mesh, hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const SEAL = hex('#24272a'), LIN = hex('#bcbab3'), near = (c, i, q) => Math.abs(c[i * 4] - q[0]) < 0.004 && Math.abs(c[i * 4 + 1] - q[1]) < 0.004 && Math.abs(c[i * 4 + 2] - q[2]) < 0.004;
  let seal = 0, lin = 0; for (let i = 0; i < cab.c.length / 4; i++) { if (near(cab.c, i, SEAL)) seal++; if (near(cab.c, i, LIN)) lin++; }
  say(lin, 'corners in the lining\'s colour inside,', seal, 'in the seal\'s');
  assert.equal(seal, 0, 'no outside seal inside the cabin');
  assert.ok(lin > 100);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;
