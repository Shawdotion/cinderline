/* Both sides 7.228: what is struck is what is drawn, on both its sides. Shape and direction:
   - timber holds the plug a round pushes off its back by its tension across the grain (materials.ts tensileMPa), weaker
     than its compression across it: the plug wider than the 7.225 one
   - a paper target's hole shows on its back too, as the way out (no wipe), the round's own size
   - a bench is its top, its legs and its shelf (sim.ts segmentParts): a line under its top between the legs meets nothing,
     one into its top meets the top, one into a leg the leg; every line the battle asks agrees (segmentBox)
   - a mark on a bench's top lies on the top's own face: a 5 cm edge, cut at the long edge it reaches
   - an outside wall of a grown town knows its outside (away from its building), and its faces are what they are: a stud
     wall's boards out and board in, a brick skin's brick out, a partition board both sides
   node tests/test-sides-7228.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SM = CinderStrikeMarks, CM = CinderMaterials, seg = CinderSim.segmentBox;
const tests = []; const test = (n, f) => tests.push([n, f]);
S.settings = S.firingRangeSettings({});
const sim = new S(11);

test('timber holds its plug by its tension across the grain', () => {
  const w = CM.row('wood');
  assert.ok(w.tensileMPa > 0 && w.tensileMPa < w.faceMPa / 3, 'weaker in tension than in compression across the grain');
  const R = SM.plugR(1, w.faceMPa, SM.tensileMPa(w, 'timber'));
  assert.ok(Math.abs(R - Math.sqrt(1 + w.faceMPa / w.tensileMPa)) < 1e-9 && R > 2);
  console.log('  timber\'s plug ' + R.toFixed(2) + ' a (7.225: 2.00 a)');
});

test('a paper target\'s hole shows on its back, the way out', () => {
  const u = sim.firingRange.shooter; sim.possess(u);
  const g = sim.gunMake('m4a1', { mag: 30, chamber: true, zeroed: true }); sim.gunToMan(u, g); g.safe = false;
  for (let i = 0; i < 3; i++) sim.step(1 / 30);
  const T = sim.rangeTargets.find((q) => q.id === 'rt1'), v = 880, m = 0.004;
  sim.projectiles.push({ x: T.x - 20, y: T.y, z: T.cz, px: T.x - 20, py: T.y, pz: T.cz, vx: v, vy: 0, vz: 0, team: u.team, owner: u.id, kind: 'bullet', energy: 0.5 * m * v * v, mass: m,
    drag: 0.00135, penetration: 0, round: null, blastScale: 1, muzzle: v, life: 4, ignored: new Set(), bodyIgnored: new Set(), bounces: 0 });
  for (let i = 0; i < 3; i++) sim.step(1 / 30);
  const h = T.holes[0];
  assert.ok(h && h.mk && h.mk.out, 'a back');
  assert.ok(h.mk.out.kind === 'sheet' && h.mk.out.p4 >= 6 && h.mk.p4 >= 2 && h.mk.p4 < 3 && h.mk.out.r === h.mk.r);
});

test('a bench is its top, its legs and its shelf: a line under its top passes between the legs', () => {
  const B = sim.firingRange.lanes[0].bench, b = sim.worldBox(B);
  const top = b.z + b.h;
  const at = (z, dy) => { const h = seg({ x: B.x - 2, y: B.y + dy, z }, { x: B.x + 2, y: B.y + dy, z }, b); return h ? B.parts[h.part].name : null; };
  assert.equal(at(top - 0.25, 0), null, 'under the top, between the legs');
  assert.equal(at(top - 0.02, 0), 'top');
  assert.equal(at(top - 0.25, B.d / 2 - 0.05), 'leg');
  const block = { ...b, parts: undefined };
  assert.ok(seg({ x: B.x - 2, y: B.y, z: top - 0.25 }, { x: B.x + 2, y: B.y, z: top - 0.25 }, block), 'its block would have been struck');
  const r = sim.ray({ x: B.x - 2, y: B.y, z: top - 0.25 }, { x: B.x + 2, y: B.y, z: top - 0.25 });
  assert.ok(!r || r.o !== B, 'the battle\'s ray agrees');
  const los = (z) => sim.losBlocked({ x: B.x - 1.5, y: B.y + 0.1, z }, { x: B.x + 1.5, y: B.y + 0.1, z }, null, null);
  assert.ok(!los(top - 0.3) && los(top - 0.02), 'and a man\'s sight: clear under its top, blocked by it');
});

test('a mark on a bench\'s top lies on the top\'s own face', () => {
  const B = sim.firingRange.lanes[0].bench, b = sim.worldBox(B), top = b.z + b.h;
  const F = SM.faceOf(sim, B, B.x - B.w / 2, B.y, top - 0.02, [-1, 0, 0], 0);
  assert.ok(Math.abs(F.d[2] + F.d[3] - 0.05) < 1e-9 && Math.abs(F.d[3] - 0.02) < 1e-9, 'a 5 cm edge, struck 2 cm under its top');
  const p = { owner: -1, kind: 'bullet', mass: 0.004, vx: 900, vy: 0, vz: 0, ignored: new Set() };
  /* a 5.56 in the top's edge 5 mm under its top: its mark (some 2 cm) cut at the upper edge, not the lower 45 mm off */
  const mk = SM.clip(sim, B, B.x - B.w / 2, B.y, top - 0.005, SM.mark(sim, p, 'wood', [-1, 0, 0], 1600, true, B.x - B.w / 2, B.y, top - 0.005, 0), 0);
  assert.ok(mk.clip && Math.abs(mk.clip[3] - 0.005) < 1e-9 && mk.clip[2] > 90, 'cut at the top\'s upper edge only');
});

test('an outside wall knows its outside, and its faces are what they are', () => {
  S.settings = S.firstNightSettings('standard', 0, { grown: true });
  const t = new S(1);
  const B = (t.buildings || []).filter((b) => b.complex).map((b) => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y - b.d / 2, y1: b.y + b.d / 2 }));
  const inside = (x, y) => B.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1);
  let away = 0, into = 0;
  for (const o of t.objects) { if (!o.out) continue; const k = Math.min(o.w, o.d) / 2 + 0.3; const a = inside(o.x + o.out[0] * k, o.y + o.out[1] * k), b = inside(o.x - o.out[0] * k, o.y - o.out[1] * k); if (!a && b) away++; else if (a && !b) into++; }
  assert.ok(away > 1000 && into === 0, away + ' away from their buildings, ' + into + ' into them');
  const f = t.objects.find((o) => o.out && o.material === 'frame'), v = t.objects.find((o) => o.out && o.material === 'veneer'), q = t.objects.find((o) => o.partition);
  const out = (o) => [o.out[0], o.out[1], 0], inn = (o) => [-o.out[0], -o.out[1], 0];
  assert.equal(SM.faceMaterial(f, 'frame', out(f)), 'wood'); assert.equal(SM.faceMaterial(f, 'frame', inn(f)), 'frame');
  if (v) { assert.equal(SM.faceMaterial(v, 'veneer', out(v)), 'brick'); assert.equal(SM.faceMaterial(v, 'veneer', inn(v)), 'frame'); }
  assert.equal(SM.faceMaterial(q, q.material, [1, 0, 0]), q.material === 'frame' || q.material === 'veneer' ? 'frame' : q.material);
  console.log('  ' + away + ' outside walls face away from their buildings; a stud wall: ' + SM.kindOf(SM.faceMaterial(f, 'frame', out(f))) + ' out, ' + SM.exitKindOf(SM.faceMaterial(f, 'frame', inn(f))) + ' in');
});

let pass = 0;
for (const [nm, f] of tests) { try { f(); pass++; console.log('PASS ' + nm); } catch (e) { console.log('FAIL ' + nm + '\n  ' + (e && e.message)); } }
console.log(pass + '/' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;
setTimeout(() => process.exit(process.exitCode), 50);
