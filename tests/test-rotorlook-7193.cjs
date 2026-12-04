/* Through the blades 7.193: one look for every turning rotor in the game (rotor-look.ts), drawn through a veil after the
   cloud. Shape and direction, not numbers.
   - a blade is smeared, never added to or taken away: its dark area is the same stopped, turning slowly and at speed
   - the faster it turns (or the longer the picture), the fainter the smear; the further out, the fainter; stopped, solid
   - seen whole while its tip turns less than its chord; a ring once the fans meet, as dark as the blades' share of it
   - each rotor of a type on its own: the Ka-52's pair turn against each other, the H-60 anticlockwise seen from above,
     the Mi-8 clockwise, and the blade strikes read the same hand as the drawing
   - the battle's rotors no longer write a disc into the solid triangles; the veil is drawn after the cloud and the leaves
   node tests/test-rotorlook-7193.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'rotor-look.js'));
const RL = globalThis.CinderRotorLook, RS = globalThis.CinderRotors, TAU = Math.PI * 2;
const src = f => fs.readFileSync(path.join(TREE, '../src', f), 'utf8');
const tests = []; const test = (n, f) => tests.push([n, f]);
const H60 = { blades: 4, R: 8.18, chord: .53 };
/* the dark area of a mesh: each triangle's area by the mean darkness of its corners */
function dark(m) {
  let A = 0;
  for (let t = 0; t < m.i.length; t += 3) {
    const [a, b, c] = [m.i[t], m.i[t + 1], m.i[t + 2]], P = m.p, C = m.c;
    const ar = Math.abs((P[b * 3] - P[a * 3]) * (P[c * 3 + 1] - P[a * 3 + 1]) - (P[c * 3] - P[a * 3]) * (P[b * 3 + 1] - P[a * 3 + 1])) / 2;
    A += ar * (C[a * 4 + 3] + C[b * 4 + 3] + C[c * 4 + 3]) / 3;
  }
  return A;
}

test('a blade is smeared, never added to or taken away', () => {
  const still = dark(RL.mesh(H60, 0));
  for (const deg of [3, 25, 60, 89, 120, 300]) {
    const d = dark(RL.mesh(H60, deg * Math.PI / 180));
    assert.ok(Math.abs(d / still - 1) < .03, deg + ' deg: ' + d.toFixed(2) + ' against ' + still.toFixed(2));
  }
});

test('fainter with speed and with radius; solid when stopped', () => {
  const at = (rpm, r) => RL.cover(.53, r, rpm / 60 * TAU / 60);
  assert.equal(at(0, 4), 1);
  assert.ok(at(258, 4) < at(77, 4) && at(77, 4) <= at(29, 4), 'fainter as it turns faster');
  assert.ok(at(258, 8) < at(258, 4) && at(258, 4) < at(258, 2), 'fainter further out');
  assert.ok(RL.cover(.53, 4, .9) < RL.cover(.53, 4, .45), 'fainter in a longer picture');
});

test('seen whole under a chord a picture; a ring once the fans meet', () => {
  assert.ok(RL.solid(H60, .5 / 8.18), 'the tip turns half a chord: whole');
  assert.ok(!RL.solid(H60, 2 * .53 / 8.18), 'two chords: smeared');
  const m = RL.mesh(H60, TAU / 4 * 1.2);
  assert.ok(m.ring, 'past the blades\' spacing it is a ring');
  /* the ring's darkness at a radius is the blades' share of that ring, N c / (2 pi r) */
  let best = null;
  for (let k = 0; k < m.p.length / 3; k++) { const r = Math.hypot(m.p[k * 3], m.p[k * 3 + 1]); if (!best || Math.abs(r - 4) < Math.abs(best.r - 4)) best = { r, a: m.c[k * 4 + 3] }; }
  assert.ok(Math.abs(best.a - 4 * .53 / (TAU * best.r)) < 1e-6);
  const s = RL.solidity(H60);
  assert.ok(s > .05 && s < .1, 'an H-60\'s blades cover some 7 % of its disc: ' + s);
});

test('each rotor of a type on its own, the strikes and the drawing on one hand', () => {
  const T = RS.TYPES;
  assert.equal(RS.handOf(T.h60, 0), -1, 'H-60 anticlockwise');
  assert.equal(RS.handOf(T.mi8, 0), 1, 'Mi-8 clockwise');
  assert.equal(RS.handOf(T.ka52, 0), -RS.handOf(T.ka52, 1), 'the Ka-52\'s pair against each other');
  const ka = RL.rotorsOf(T.ka52), mi = RL.rotorsOf(T.mi8);
  assert.equal(ka.filter(r => !r.tail).length, 2);
  assert.ok(ka[0].hub[2] !== ka[1].hub[2], 'one over the other');
  assert.equal(mi.filter(r => r.tail).length, 1);
  assert.equal(mi.find(r => r.tail).look.blades, T.mi8.tail.blades, 'the tail rotor\'s own blades (the Mi-8\'s three)');
  assert.ok(/handOf\(T, k\) \* h\.rotorPhase/.test(src('rotors.ts')), 'the strikes read the hand');
  /* a smear trails its blade: turning one way, the fan lies on the side the blade came from */
  const fan = (d) => { const m = RL.mesh({ blades: 1, R: 8, chord: .5 }, d); let y = 0, n = 0; for (let k = 0; k < m.p.length / 3; k++) if (m.c[k * 4 + 3] > 0) { y += m.p[k * 3 + 1]; n++; } return y / n; };
  assert.ok(fan(.6) < 0 && fan(-.6) > 0, 'behind the blade, each way');
});

test('no disc in the solid triangles; the veil after the cloud and the leaves', () => {
  assert.ok(!/#2b302e1c/.test(src('river-fx.ts')) && !/#2b302e1c/.test(src('battle-air.ts')), 'the old grey disc is gone');
  assert.ok(!/\.1,\.1,\.1,\.12\]/.test(src('air-models.ts')), 'no disc baked into the transports\' propellers');
  assert.ok(!/A\.disc\([^)]*blade/.test(src('landing-fx.ts')), 'the landing\'s rotors are not discs');
  const g = src('gl-world.ts'), ds = g.indexOf('function drawScene('), body = g.slice(ds, g.indexOf('\nfunction runScene(', ds));
  const water = body.indexOf("runScene('water'"), leaves = body.indexOf('discStatic', water), veil = body.indexOf('drawVeil(scope)');
  assert.ok(water > 0 && leaves > water && veil > leaves, 'the veil comes after the cloud (the water stage) and the leaves');
  assert.ok(/gl\.depthMask\(false\);\s*\n?\s*gl\.enable\(gl\.BLEND\)/.test(g.slice(g.indexOf('function drawVeil(')) ), 'and writes no depth');
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(fail ? fail + ' failed' : 'all passed');
process.exitCode = fail ? 1 : 0;
