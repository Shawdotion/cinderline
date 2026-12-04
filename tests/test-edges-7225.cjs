/* Clean edges 7.225: a strike's mark is cut where its face ends, and a round through a thing marks its far face
   (strike-marks.ts faceOf, clip, exitOf, exitMark). Shape and direction:
   - a mark near a wall's end is cut there and nowhere else; where the next box of the same wall goes on flush there is no
     edge; a mark in the middle is not cut
   - a face's two axes lie in it, square to its normal, turned with its box, and the strike's distances to its edges add to
     the face's width and height
   - the way out is on the round's own line, at the far face: through 120 mm of wall at 30 degrees off square, 120 / cos 30
     of it; its normal the far face's, along the round
   - the plug: the far face spalls a = R / sqrt(1 + Rs / ft) wide (concrete 11.6 a, timber 2.65 a), wider than the crater going
     in, and a wall thinner than the crater and the cone together is broken through to what is left
   - the far face shows its own: a sheet's hole without the wipe, a stud wall's board, the mark facing out along the round
   node tests/test-edges-7225.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SM = CinderStrikeMarks, W = S.weaponProfiles, CM = CinderMaterials;
const tests = []; const test = (n, f) => tests.push([n, f]);
const men = {}; let nid = 1000;
const fake = { unitById: (id) => men[id] };
function round(wid, E, dir) { const id = nid++; men[id] = { weaponId: wid }; const w = W[wid], v = Math.sqrt(2 * E / w.mass); return { owner: id, kind: 'bullet', mass: w.mass, energy: E, vx: v * dir[0], vy: v * dir[1], vz: v * dir[2], ignored: new Set() }; }
S.settings = S.firingRangeSettings({});
const sim = new S(11);
sim.unitById = ((own) => (id) => men[id] || own.call(sim, id))(sim.unitById);
/* a brick wall of two boxes flush side by side (a seam at y 50) that ends at y 53; a stud wall; a turned concrete wall */
const A = sim.object(40, 48, 0.2, 4, 2.4, 'brick', 1e9), B = sim.object(40, 51.5, 0.2, 3, 2.4, 'brick', 1e9);
const Fw = sim.object(60, 60, 0.12, 4, 2.4, 'frame', 1e9), Tw = sim.object(80, 80, 0.2, 3, 2.4, 'concrete', 1e9);
Tw.yaw = 25 * Math.PI / 180; delete Tw._wb;
sim.rebuildSpatial();
const foot = sim.worldBox(A).z;
const big = (o, y, z) => { const p = round('m2hb', 18000, [1, 0, 0]), mk = SM.mark(sim, p, 'brick', [-1, 0, 0], 18000, false, 39.9, y, foot + z, 0); return SM.clip(sim, o, 39.9, y, foot + z, mk); };

test('a mark is cut where its wall ends, not at a seam, not in the middle', () => {
  const end = big(B, 52.98, 1.2), seam = big(A, 49.99, 1.2), mid = big(A, 48, 1.2);
  assert.ok(end.clip, 'cut at the end');
  const cuts = end.clip.slice(0, 4).filter((d) => d < 90);
  assert.equal(cuts.length, 1); assert.ok(Math.abs(cuts[0] - 0.02) < 1e-6, 'two centimetres from the end: ' + cuts[0]);
  assert.equal(seam.clip, null, 'the next box goes on flush: no edge');
  assert.equal(mid.clip, null);
  console.log('  a .50 crater ' + (end.sv * 2000).toFixed(0) + ' mm square, cut ' + (cuts[0] * 1000).toFixed(0) + ' mm from the wall\'s end; none at the seam 10 mm off');
});

test('a face\'s axes lie in it, turned with its box, and its edges are where the box\'s are', () => {
  const c = Math.cos(Tw.yaw), s = Math.sin(Tw.yaw), b = sim.worldBox(Tw), n = [-c, -s, 0];
  const F = SM.faceOf(sim, Tw, 80 - 0.1 * c + 0.3 * -s, 80 - 0.1 * s + 0.3 * c, b.z + 1, n);
  const dot = (a, q) => a[0] * q[0] + a[1] * q[1] + a[2] * q[2], cr = (a, q) => [a[1] * q[2] - a[2] * q[1], a[2] * q[0] - a[0] * q[2], a[0] * q[1] - a[1] * q[0]];
  assert.ok(Math.abs(dot(F.e1, n)) < 1e-9 && Math.abs(dot(F.e2, n)) < 1e-9 && Math.abs(dot(F.e1, F.e2)) < 1e-9);
  const e3 = cr(F.e1, F.e2); assert.ok(dot(e3, F.n) > 0.999 && dot(F.n, n) > 0.999, 'e1, e2 and n turn as x, y and z');
  assert.ok(Math.abs(F.d[0] + F.d[1] - Tw.d) < 1e-9 && Math.abs(F.d[2] + F.d[3] - b.h) < 1e-9, 'the distances span the face');
  assert.ok(Math.abs(F.d[1] - F.d[0] - 0.6) < 1e-6 || Math.abs(F.d[0] - F.d[1] - 0.6) < 1e-6, 'the strike 0.3 m off its middle');
});

test('the way out is on the round\'s line, at the far face', () => {
  const b = sim.worldBox(Fw), th = 30 * Math.PI / 180, dir = [Math.cos(th), Math.sin(th), 0];
  const X = SM.exitOf(sim, Fw, 60 - 0.06, 60, b.z + 1.2, dir);
  assert.ok(Math.abs(X.T - 0.12 / Math.cos(th)) < 1e-9 && Math.abs(X.x - 60.06) < 1e-9 && X.n[0] === 1, (X.T * 1000).toFixed(1) + ' mm');
  const c = Math.cos(Tw.yaw), s = Math.sin(Tw.yaw), tb = sim.worldBox(Tw), Xt = SM.exitOf(sim, Tw, 80 - 0.1 * c, 80 - 0.1 * s, tb.z + 1, [c, s, 0]);
  assert.ok(Math.abs(Xt.T - 0.2) < 1e-9 && Math.abs(Xt.n[0] - c) < 1e-9 && Math.abs(Xt.n[1] - s) < 1e-9, 'a turned wall: its own far face');
  console.log('  120 mm of stud wall at 30 degrees: ' + (X.T * 1000).toFixed(1) + ' mm of it');
});

test('the far face spalls by the plug, wider than the crater going in, cut short in a thin wall', () => {
  const con = CM.row('concrete'), wood = CM.row('wood');
  assert.ok(Math.abs(SM.plugR(1, con.faceMPa, SM.tensileMPa(con, 'masonry')) - 11.6) < 0.05);
  assert.ok(Math.abs(SM.plugR(1, wood.faceMPa, SM.tensileMPa(wood, 'timber')) - Math.sqrt(1 + wood.faceMPa / wood.tensileMPa)) < 1e-9 && wood.tensileMPa < wood.faceMPa / 3, 'timber held by its tension across the grain');
  const p = round('m2hb', 18000, [1, 0, 0]), inn = SM.mark(fake, p, 'concrete', [-1, 0, 0], 18000, true, 1, 2, 1, 0);
  const out = SM.exitMark(fake, p, 'concrete', [1, 0, 0], 18000, 0.3, inn.depth, 1.3, 2, 1, 0);
  const crater = 2 * 2 * inn.depth, spall = 2 * out.Rc;
  assert.ok(spall > crater && Math.abs(out.Rc - 0.00635 * 11.6) < 0.0005, 'spall ' + (spall * 1000).toFixed(0) + ' mm against a crater of ' + (crater * 1000).toFixed(0));
  const thin = SM.exitMark(fake, p, 'concrete', [1, 0, 0], 18000, inn.depth + 0.01, inn.depth, 1.3, 2, 1, 0);
  assert.ok(Math.abs(thin.Rc - (0.00635 + 1.5 * 0.01)) < 1e-6, 'a cone of the 10 mm left');
  console.log('  a .50 through 300 mm of concrete: crater ' + (crater * 1000).toFixed(0) + ' mm in, spall ' + (spall * 1000).toFixed(0) + ' mm out');
});

test('the far face shows its own: a sheet without its wipe, a stud wall\'s board, facing out', () => {
  const p = round('m4a1', 1700, [1, 0, 0]);
  const inn = SM.mark(fake, p, 'canvas', [-1, 0, 0], 1700, true, 1, 2, 1, 0), out = SM.exitMark(fake, p, 'canvas', [1, 0, 0], 1700, 0.004, 0, 1.004, 2, 1, 0);
  assert.ok(inn.p4 < 3 && out.p4 >= 6 && out.r === inn.r && out.kind === 'sheet');
  assert.equal(SM.exitMark(fake, p, 'frame', [1, 0, 0], 1700, 0.12, 0, 1.12, 2, 1, 0).kind, 'board');
  assert.equal(SM.exitMark(fake, p, 'veneer', [1, 0, 0], 1700, 0.2, 0, 1.2, 2, 1, 0).kind, 'board');
  assert.equal(SM.exitMark(fake, p, 'hedge', [1, 0, 0], 1700, 1, 0, 2, 2, 1, 0), null);
  assert.ok(out.n[0] === 1 && inn.n[0] === -1, 'the way in faces the round, the way out faces on along it');
});

let pass = 0;
for (const [nm, f] of tests) { try { f(); pass++; console.log('PASS ' + nm); } catch (e) { console.log('FAIL ' + nm + '\n  ' + (e && e.message)); } }
console.log(pass + '/' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;
setTimeout(() => process.exit(process.exitCode), 50);
