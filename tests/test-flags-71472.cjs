/* Flags 7.147.2: a flag is a sheet of cloth with its emblem on both faces. Until 7.147.2 every part of a flag was a
   segment, which the renderer draws round, as a tube as thick as it is wide, so the field was a log a metre thick with
   the emblem inside it and every army's flag showed its field colour alone. Shape and direction, a second:
   - every army's flag is drawn: the pole the one segment, the cloth and its emblem triangles
   - the field lies on the cloth (0 m off it) and covers it, 1.65 by 1.05 m
   - every colour of the emblem lies off the cloth on both faces, by at least the lift for the eye's distance
   - the lift is 4 mm close to and grows with distance (three of the depth buffer's steps, d²/(0.05 · 2²⁴))
   - Zarechye's star is a star: ten points, twenty triangles, a face each
   gl-world.js needs a page, so the test takes glFlags and what it uses out of the built file and runs it with the
   renderer's calls written down instead of drawn.
   node tests/test-flags-71472.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = globalThis.CinderSim.Simulation, A = S.armies;
const src = fs.readFileSync(path.join(TREE, 'gl-world.js'), 'utf8');
const i0 = src.indexOf('const FLAGCOL'), i1 = src.indexOf('/* ---- the weapons');
ok(i0 > 0 && i1 > i0, 'glFlags is in gl-world.js');

/* one flag, its pole at the origin, the wind along +x at 4.4 m/s, seen from `eye` m off in front of the cloth */
function draw(key, eye) {
  const tris = [], segs = [];
  const ctx = {
    window: { CinderSim: globalThis.CinderSim }, CinderSim: globalThis.CinderSim, Math,
    sim: { time: 2, wind: { x: 4.4, y: 0, speed: 4.4 }, sectors: [{ id: 1, pole: { x: 0, y: 0 }, flag: { team: 0, faction: key, state: 'up', progress: 1 } }] },
    POV: { on: true, eye: { x: .8, y: -eye, z: 5.9 } },
    hAt: () => 0, inView: () => true, col: (c) => c, matWord: (m) => m, SEG_SHADED: 4, DISC_SHADED: 4, SEG_ROUND: 1,
    seg: (...a) => segs.push(a), disc: () => {}, tri: (a, b, c, colour) => tris.push({ a, b, c, colour }),
  };
  vm.runInNewContext(src.slice(i0, i1) + '\nglFlags();', ctx);
  return { tris, segs };
}
/* how far a point is off the cloth: the cloth runs out along x from the pole's top, drooping, and waves along y (n) */
const ws = 4.4, droop = Math.max(.08, .6 - ws * .06), amp = Math.min(.16, .04 + ws * .012), L = 1.65, Hh = 1.05;
const off = (P) => { const u = P[0] / (Math.cos(droop) * L); return P[1] - Math.sin(u * 5.2 - 2 * (2.2 + ws * .35) + 1.7) * amp * u; };
const area = (t) => { const u = t.b.map((v, i) => v - t.a[i]), v = t.c.map((x, i) => x - t.a[i]); return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; };
const lift = (d) => Math.min(.25, Math.max(.004, 3 * d * d / (.05 * 16777216)));

for (const key of S.armyOrder) {
  const G = A[key].flag, { tris, segs } = draw(key, 10), e = lift(Math.hypot(.8, 10, 0));
  const field = tris.filter((t) => t.colour === G.field && [t.a, t.b, t.c].every((P) => Math.abs(off(P)) < 1e-6));
  const fieldArea = field.reduce((s, t) => s + area(t), 0);
  const emblem = tris.filter((t) => !field.includes(t));
  const colours = [...new Set(emblem.map((t) => t.colour))];
  const faces = colours.map((c) => { const o = emblem.filter((t) => t.colour === c).map((t) => off(t.a)); return { c, front: Math.max(...o), back: Math.min(...o) }; });
  ok(segs.length === 1 && tris.length > 20, `${A[key].name}: the pole is the one segment, the cloth ${tris.length} triangles`);
  /* (the cloth droops along its length, so its sides meet at cos(droop) of a right angle; the wave adds a little) */
  const want = L * Hh * Math.cos(droop);
  ok(fieldArea > want * .99 && fieldArea < want * 1.04, `${A[key].name}: the field lies on the cloth and covers it (${fieldArea.toFixed(3)} m², flat ${want.toFixed(3)})`);
  ok(colours.length > 0 && faces.every((f) => f.front >= e - 1e-9 && f.back <= -e + 1e-9),
    `${A[key].name}: ${colours.length} colour(s) of the emblem on both faces, ${faces.map((f) => (f.front * 1000).toFixed(0) + '/' + (f.back * 1000).toFixed(0)).join(', ')} mm off (at least ${(e * 1000).toFixed(0)})`);
}
const near = draw('coalition', 10).tris, far = draw('coalition', 120).tris;
const most = (T) => Math.max(...T.map((t) => Math.abs(off(t.a))));
ok(most(far) > 5 * most(near), `the lift grows with distance: the emblem's top ${(most(near) * 1000).toFixed(0)} mm off at 10 m, ${(most(far) * 1000).toFixed(0)} mm at 120 m`);
const red = draw('federation', 10).tris.filter((t) => t.colour === A.federation.flag.star);
ok(red.length === 20, `Zarechye's star is ten points, a face each (${red.length} triangles)`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
