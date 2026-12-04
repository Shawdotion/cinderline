/* The V-22, rebuilt 7.261: the MV-22B built as one is, its cabin and crew where its hull now has them. Shape and direction:
   - its layout from the three-view and Boeing's figures: the radome 6.8 m ahead of the hubs and the fins' trailing edges
     10.7 m behind them (the hubs had stood 8.35 m behind the nose), the fins' tops 5.42 m up (Boeing: 5.5 with the wheels
     on the ground), the cabin the published 7.37 m long under the wing, the sponsons 4.7 m across
   - everything inside it where it should be: the cabin's box, every seated man, the pilots' eyes and helmets and the panel
     inside the skin; the crew door in the hull's side behind the cockpit
   - its blades clear its hull with the nacelles up, half over and forward: no edge of the hull, sampled every 5 cm, inside
     either disc's sweep
   - its glazing and crew door cut near the eye and painted far off, a lighter mesh beyond 250 m
   - its ramp and upper door the tail's own underside: opened, the ramp rests on the ground, the door lifts clear of a man
   node tests/test-v22-7261.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
/* the hull's drawing (a page script) on a stub page: only its shape is read */
globalThis.window = globalThis; globalThis.rebuildDistrict = function () { };
globalThis.document = { createElement: () => ({ getContext: () => null, style: {}, appendChild() { } }), addEventListener() { }, getElementById() { return null; }, querySelector() { return null; }, body: { appendChild() { } }, head: { appendChild() { } } };
require(path.join(TREE, 'river-fx.js'));
const RS = CinderRotors, FX = CinderRiverFX, T = RS.TYPES.v22, C = RS.model.cabins.v22, A = { col: (s) => s };
const far = FX.meshOf('v22', A, false), near = FX.meshOf('v22', A, true), lo = FX.meshOf('v22', A, false, 2), H = FX.hullOf('v22');
const tests = []; const test = (n, f) => tests.push([n, f]);
const part = (n) => T.parts.find((p) => p.name === n);

test('its layout from the three-view and Boeing\'s figures: the radome 6.8 m ahead of the hubs, the fins 10.7 m behind', () => {
  const hub = T.hubs[0][0], nose = H.secs[0][0];
  let tail = 0, top = 0, wide = 0;
  for (const tri of far) for (let k = 0; k < 3; k++) {
    const p = tri[k]; tail = Math.min(tail, p[0]);
    if (Math.abs(Math.abs(p[1]) - 2.8) < .2) top = Math.max(top, p[2]);
    if (p[2] < 1.6 && p[0] > -3.5 && p[0] < 1) wide = Math.max(wide, Math.abs(p[1]));
  }
  console.log('  radome ' + (nose - hub).toFixed(2) + ' m ahead of the hubs, fins ' + (hub - tail).toFixed(2) + ' m behind; fins\' tops ' + top.toFixed(2) + ' m; sponsons ' + (2 * wide).toFixed(2) + ' m across');
  assert(Math.abs(nose - hub - 6.8) < .05, 'the radome 6.8 m ahead of the hubs (it stood 8.35 m)');
  assert(Math.abs(hub - tail - 10.65) < .1, 'the fins\' trailing edges some 10.7 m behind them (they stood 9.15 m)');
  assert(Math.abs(top - 5.46) < .1, 'the fins\' tops at Boeing\'s 5.46 m (17 ft 11 in)');
  assert(Math.abs(C.fore - C.aft - 7.37) < .01, 'the cabin the published 7.37 m long');
  const W = part('wing'), wx = (W.x[0] + W.x[1]) / 2;
  assert(wx > C.aft && wx < C.fore && C.fore - wx > 2.5 && wx - C.aft > 3.5, 'the wing over the cabin\'s front half, as the three-view has it');
  assert(Math.abs(2 * wide - 4.72) < .1, 'the sponsons 4.7 m across');
});

test('everything inside it where it should be: the cabin\'s box, its seated men, the pilots and the panel inside the skin', () => {
  const inside = (x, y, z, r, what) => {
    const w = H.skinAt(x, z);
    assert(Math.abs(y) + r <= w, what + ' at (' + x.toFixed(2) + ', ' + y.toFixed(2) + ', ' + z.toFixed(2) + ') ' + (Math.abs(y) + r).toFixed(2) + ' m out, the skin ' + w.toFixed(2));
  };
  for (const x of [C.fore, C.aft]) for (const z of [C.floor, C.ceil]) inside(x, C.wall, z, .02, 'the cabin\'s corner');
  for (let i = 0; i < T.seats; i++) {
    const [x, y] = RS.seatAt(i, 'v22');
    assert(x > C.aft + .2 && x < C.fore - .2, 'seat ' + i + ' inside the cabin\'s length');
    inside(x, y, C.floor + 1.3, .12, 'seat ' + i + '\'s head');
  }
  for (const role of ['commander', 'pilot']) {
    const e = C.crewEye[role];
    assert(e[0] > C.glazing.x0 && e[0] < C.glazing.x1 + .2 && e[2] > C.glazing.z0, role + '\'s eye ' + e + ' behind the glazing');
    inside(e[0] - .02, e[1], e[2] + .1, .14, role + '\'s helmet');
  }
  const P = C.panel;
  for (const x of [P.x0, P.x1]) for (const z of [P.z0, P.z1]) inside(x, P.y, z, 0, 'the panel\'s corner');
  const D = C.holes.find((q) => q.key === 'door');
  assert(D.x[0] > C.glazing.x0 - 1.2 && D.x[1] < C.glazing.x0 && D.x[1] - D.x[0] > .7, 'the crew door just behind the cockpit\'s glazing');
  assert(H.skinAt((D.x[0] + D.x[1]) / 2, D.z[1]) > C.wall, 'the door in the hull\'s side, its top under the roof\'s shoulder');
});

test('its blades clear its hull with the nacelles up, half over and forward: no edge inside either disc\'s sweep', () => {
  const R = T.rotorR, half = T.chord / 2;
  for (const nac of [Math.PI / 2, Math.PI / 4, 0]) {
    let near = Infinity;
    for (let k = 0; k < T.hubs.length; k++) {
      const c = RS.hubOf(T, k, nac), u = RS.axisOf(T, k, nac);
      for (const tri of far) for (let j = 0; j < 3; j++) {
        const a = tri[j], b = tri[(j + 1) % 3], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .05));
        for (let i = 0; i <= n; i++) {
          const p = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * i / n - c[q]), al = p[0] * u[0] + p[1] * u[1] + p[2] * u[2];
          if (Math.abs(al) > half) continue;
          const rr = Math.hypot(p[0] - al * u[0], p[1] - al * u[1], p[2] - al * u[2]);
          near = Math.min(near, rr - R);
        }
      }
    }
    console.log('  nacelles at ' + (nac * 180 / Math.PI).toFixed(0) + ' degrees: the nearest of the hull ' + near.toFixed(2) + ' m beyond the blades\' tips');
    assert(near > .05, 'clear of both discs with the nacelles at ' + (nac * 180 / Math.PI).toFixed(0) + ' degrees');
  }
});

test('its glazing and crew door cut near the eye and painted far off, a lighter mesh beyond 250 m', () => {
  assert(near !== far && near.some((t) => t[5] === 'lining') && near.some((t) => t[5] === 'frame'), 'near: cut, the lining inside, the glazing framed');
  assert(!far.some((t) => t[5] === 'lining') && far.some((t) => t[5] === 'glass'), 'far off: painted, no lining');
  const D = C.holes.find((q) => q.key === 'door'), mid = (t) => [0, 1, 2].map((q) => (t[0][q] + t[1][q] + t[2][q]) / 3);
  const inDoor = (t) => { const m = mid(t); return m[1] > .5 && m[0] > D.x[0] + .1 && m[0] < D.x[1] - .1 && m[2] > D.z[0] + .15 && m[2] < D.z[1] - .15; };
  assert(!near.some((t) => t[5] === 'skin' && inDoor(t)), 'near: no skin across the crew door');
  assert(far.some((t) => t[5] === 'part' && t[3] === '#262b2d' && inDoor(t)), 'far off: the open door dark');
  console.log('  triangles: far ' + far.length + ', near ' + near.length + ', beyond 250 m ' + lo.length);
  assert(lo.length < far.length * .6, 'beyond 250 m a lighter mesh');
});

test('its ramp and upper door are the tail\'s own underside: opened, the ramp rests on the ground and the door lifts clear of a man', () => {
  for (const M of [far, near]) {
    const R = M.ramp;
    assert(R && R[0].L.length && R[1].L.length, 'the ramp and the door cut from the hull');
    const at = (Q, a) => { let lo = 9, hi = -9; const c = Math.cos(a), s = Math.sin(a), [hx, hz] = Q.hinge; for (const T of Q.L) for (let k = 0; k < 3; k++) { const p = T[k], z = hz + (p[0] - hx) * s + (p[2] - hz) * c; lo = Math.min(lo, z); hi = Math.max(hi, z); } return [lo, hi]; };
    const [rl] = at(R[0], R[0].max), [dl] = at(R[1], R[1].max), [sl] = at(R[0], 0);
    assert(sl > .3, 'shut, the ramp is the hull\'s underside, off the ground');
    assert(rl >= -.01 && rl < .06, 'open, the ramp\'s end rests on the ground: ' + rl.toFixed(3) + ' m');
    assert(dl > 2.2, 'open, the door ' + dl.toFixed(2) + ' m over the ground: a man walks out under it');
    const Dc = T.doors.find((d) => d.key === 'clamshell');
    assert(Dc.out[0] < Math.min(...R[0].L.flatMap((q) => [q[0][0], q[1][0], q[2][0]])) - .5, 'the men let off clear behind the ramp\'s end');
  }
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);
