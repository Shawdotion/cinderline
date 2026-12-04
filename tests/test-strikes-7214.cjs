/* Crisp strikes 7.214: what a round leaves on the face it strikes, from the strike (strike-marks.ts). Shape and direction:
   - a hole is the round's own: a 5.56 in paper 0.95 of 5.56 mm, a 9 mm 0.95 of 9; at 60 degrees off square twice as long,
     laid along the round's line
   - a crater is the round's square-on energy over the face's resistance to a crater (materials.ts faceMPa): a 5.56 at
     1700 J some 4 cm across in concrete, less in stone than in brick, less for less energy and off square
   - ball on steel flattens: no hole, its own volume in a smear half a millimetre thick; through it, a hole of its size; a
     hedge keeps nothing
   - the same strike gives the same mark, two strikes their own
   - the range keeps each struck target's marks in the face's own terms, at the round's size, cut at the face's edge
   node tests/test-strikes-7214.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SM = CinderStrikeMarks, W = S.weaponProfiles;
const tests = []; const test = (n, f) => tests.push([n, f]);
const men = {}, sim = { unitById: (id) => men[id] };
let nid = 0;
function round(wid, E, dir) { const id = nid++; men[id] = { weaponId: wid }; const w = W[wid], v = Math.sqrt(2 * E / w.mass); return { owner: id, kind: 'bullet', mass: w.mass, energy: E, vx: v * dir[0], vy: v * dir[1], vz: v * dir[2], ignored: new Set() }; }
const sq = [1, 0, 0], n = [-1, 0, 0], off = (deg) => [Math.cos(deg * Math.PI / 180), 0, -Math.sin(deg * Math.PI / 180)];
const mark = (wid, E, dir, mat, thru, x = 1) => SM.mark(sim, round(wid, E, dir), mat, n, E, thru, x, 2, 1, 0);

test('a hole is the round\'s own, drawn out along its line when it comes in off square', () => {
  const a = mark('m4a1', 1700, sq, 'canvas', true), b = mark('m17', 500, sq, 'canvas', true), c = mark('m4a1', 1700, off(60), 'canvas', true);
  assert.ok(Math.abs(a.r * 2 - 0.95 * 0.00556) < 1e-5 && Math.abs(b.r * 2 - 0.95 * 0.009) < 1e-5);
  assert.ok(Math.abs(c.su / c.sv - 2) < 0.01 && Math.abs(c.u[2] + 1) < 1e-6, 'twice as long, along the line it came down: ' + (c.su / c.sv).toFixed(2));
  console.log('  5.56 ' + (a.r * 2000).toFixed(2) + ' mm, 9 mm ' + (b.r * 2000).toFixed(2) + ' mm; at 60 degrees ' + (c.su * 2000 * a.r / a.r).toFixed(1) + ' by ' + (c.sv * 2000).toFixed(1) + ' mm of mark');
});

test('a crater is the round\'s square-on energy over the face\'s resistance', () => {
  const crater = (m) => m.sv / 1.35 * 2;
  const con = mark('m4a1', 1700, sq, 'concrete', false), bri = mark('m4a1', 1700, sq, 'brick', false), sto = mark('m4a1', 1700, sq, 'stone', false);
  const low = mark('m4a1', 500, sq, 'concrete', false), slant = mark('m4a1', 1700, off(60), 'concrete', false);
  assert.ok(crater(con) > 0.035 && crater(con) < 0.045, 'concrete ' + (crater(con) * 1000).toFixed(1) + ' mm');
  assert.ok(crater(sto) < crater(con) && crater(con) < crater(bri) && crater(low) < crater(con) && crater(slant) < crater(con));
  console.log('  5.56 at 1700 J: concrete ' + (crater(con) * 1000).toFixed(1) + ', brick ' + (crater(bri) * 1000).toFixed(1) + ', stone ' + (crater(sto) * 1000).toFixed(1) + ' mm; 500 J ' + (crater(low) * 1000).toFixed(1) + '; at 60 degrees ' + (crater(slant) * 1000).toFixed(1));
});

test('ball on steel flattens to a smear of its own volume; a round through leaves its hole; a hedge nothing', () => {
  const s = mark('m4a1', 1300, sq, 'steel', false), t = mark('sniper338', 5000, sq, 'steel', true);
  const rs = Math.sqrt(W.m4a1.mass / 10500 / (Math.PI * 0.0005));
  assert.ok(Math.abs(s.r - rs) < 1e-9 && s.sv > s.r && !s.through, 'smear ' + (s.r * 2000).toFixed(1) + ' mm across');
  assert.ok(t.through && Math.abs(t.r * 2 - 1.05 * 0.0086) < 1e-5);
  assert.equal(mark('m4a1', 1700, sq, 'hedge', true), null);
});

test('the same strike gives the same mark, two strikes their own', () => {
  const a = mark('m4a1', 1700, sq, 'concrete', false, 1), b = mark('m4a1', 1700, sq, 'concrete', false, 1), c = mark('m4a1', 1700, sq, 'concrete', false, 1.37);
  assert.equal(a.seed, b.seed); assert.notEqual(a.seed, c.seed);
});

test('the range keeps a target\'s marks on its own face, at the round\'s size, cut at its edge', () => {
  S.settings = S.firingRangeSettings({});
  const s = new S(11); if (s.setAutoplay) s.setAutoplay(true);
  const u = s.firingRange.shooter; s.possess(u);
  const g = s.gunMake('m4a1', { mag: 30, chamber: true, zeroed: true }); s.gunToMan(u, g); g.safe = false;
  for (let i = 0; i < 3; i++) s.step(1 / 30);
  const card = s.rangeTargets.find((q) => q.id === 'rt1'), plate = s.rangeTargets.find((q) => q.id === 'rt4');
  const shoot = (T, dy, dz) => { const o = [T.x - 20, T.y, T.cz], to = [T.x, T.y + dy, T.cz + dz], d = Math.hypot(to[0] - o[0], to[1] - o[1], to[2] - o[2]), v = 880, m = 0.004;
    s.projectiles.push({ x: o[0], y: o[1], z: o[2], px: o[0], py: o[1], pz: o[2], vx: (to[0] - o[0]) / d * v, vy: (to[1] - o[1]) / d * v, vz: (to[2] - o[2]) / d * v, team: u.team, owner: u.id,
      kind: 'bullet', energy: 0.5 * m * v * v, mass: m, drag: 0.00135, penetration: 0, round: null, blastScale: 1, muzzle: v, life: 4, ignored: new Set(), bodyIgnored: new Set(), bounces: 0 });
    for (let i = 0; i < 3; i++) s.step(1 / 30); };
  /* the plate struck low first, while it hangs still (struck, it swings back and a second round passes under it) */
  shoot(card, 0, 0); shoot(plate, 0, -0.1);
  const h = card.holes[0], m1 = plate.marks[0];
  assert.ok(h && h.mk && Math.abs(h.mk.r * 2 - 0.95 * 0.00556) < 1e-5, 'a 5.56 hole in the card');
  assert.ok(m1 && m1.mk && m1.mk.kind === 'steel' && Math.hypot(m1.mk.ux, m1.mk.uy) > 0.99 && m1.y < -0.08, 'a splash low on the plate');
  const edge = plate.face.w / 2 - Math.hypot(m1.x, m1.y), whole = SM.mark(sim, round('m4a1', 1600, sq), 'steel', n, 1600, false, 1, 2, 1, 0);
  assert.ok(Math.max(m1.mk.su, m1.mk.sv) <= Math.max(edge, m1.mk.r * 1.05) + 1e-9 && Math.max(m1.mk.su, m1.mk.sv) < whole.sv, 'the low splash cut at the plate\'s rim');
  console.log('  card hole ' + (h.mk.r * 2000).toFixed(2) + ' mm; a splash ' + (whole.sv * 2000).toFixed(0) + ' mm across in the open, the low one cut to ' + (Math.max(m1.mk.su, m1.mk.sv) * 2000).toFixed(0) + ' mm at ' + (edge * 1000).toFixed(0) + ' mm from the rim');
});

let pass = 0;
for (const [nm, f] of tests) { try { f(); pass++; console.log('PASS ' + nm); } catch (e) { console.log('FAIL ' + nm + '\n  ' + (e && e.message)); } }
console.log(pass + '/' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;
setTimeout(() => process.exit(process.exitCode), 50);
