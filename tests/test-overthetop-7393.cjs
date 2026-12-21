/* Over the top 7.393: over a wall, a log, a window or a car as a recorded man goes over it (vault.ts, from the CMU takes
   in vault-data.ts), fitted to what he crosses and to the battle's time for it, and parked cars crossed at the height
   they are drawn (car-shape.ts). Shape and direction, a few seconds:
   - over a waist-high wall his hands go on its top, his legs keep out of it (where the hand-made pose put them 25 cm
     and more into it) and the drawn hips are where the battle has him; no knee bends backwards
   - over a log his feet keep out of it, where the hand-made stride went through it
   - through a window his hands go on the sill and his head stays under its head
   - a car is crossed at its bonnet's height over the bonnet and at its roof's over the cabin, and over the bonnet his
     legs keep out of it
   - the page makes the battle's fit from the record the ghost sends it, to the bit; off, no record and the old way
   node tests/test-overthetop-7393.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, TV = S.traverseModel, RD = globalThis.CinderRagdoll, VT = globalThis.CinderVault, CS = globalThis.CinderCarShape, J = RD.J;
const tests = []; const test = (n, f) => tests.push([n, f]);
const cm = (x) => (x * 100).toFixed(0) + ' cm';

function village(seed) { S.settings = { mode: 'battle', mapSize: 240, environment: 'winter' }; const s = new S(seed); s.traverseSurvey(); return s; }
function soldier(s) {
 const u = s.units.find((m) => !m.zombie && m.alive && !m.vehicle && m.weapon === 'RIFLE');
 for (const m of s.units) if (m !== u) { m.x = -999; m.y = -999; }
 return u;
}
/* sent over o with the player's key from 0.9 m out on its thin side (along its length by `along`), the mover stepped at
   30 Hz; each step the battle's man and the pose the page draws for him (gl-world.ts poseTraverse's arguments) */
function cross(s, u, o, sg, along) {
 const thinX = o.yaw ? false : o.w <= o.d, yaw = thinX ? 0 : Math.PI / 2, fx = Math.cos(yaw) * sg, fy = Math.sin(yaw) * sg, half = (thinX ? o.w : o.d) / 2;
 const ln = along || 0, at = { x: o.x + (thinX ? 0 : ln) - fx * (half + .9), y: o.y + (thinX ? ln : 0) - fy * (half + .9) };
 if (s.blocked(at.x, at.y, .3)) return null;
 Object.assign(u, { x: at.x, y: at.y, path: [], _tv: null, fatigue: 0, suppression: 0, memory: null, hp: 100 });
 if (!u.possessed) assert(s.possess(u));
 s.playerTraverse(u, Math.atan2(fy, fx));
 const tv = u._tv; if (!(tv && tv.go)) return null;
 const steps = [];
 for (let i = 0; i < 30 * 12 && u._tv; i++) {
  s.time += 1 / 30; s.tick++; s.moveMan(u, 1 / 30);
  const c = u._tv; if (!c || !c.go) break;
  const el = s.time - c.t0 - c.tg; if (el < 0) continue;
  const A = { x: u.x, y: u.y, g: 0, dir: c.dir, cx: c.cx, cy: c.cy, kind: c.kind, top: c.top, open: c.open, depth: c.depth, p: Math.min(1, el / c.T),
   build: s.poseBuild(u), weapon: u.weapon, weaponId: u.weaponId, phase: 0, vault: c.vault || null };
  const out = new Float32Array(51); RD.traversePose(out, A);
  steps.push({ out, x: u.x, y: u.y, lift: c.lift, c });
 }
 u._tv = null;
 return { tv, steps };
}
/* how far a point is inside o (below its top, in from its nearest side; negative outside) */
function inside(o, x, y, z) {
 const c = Math.cos(o.yaw || 0), sn = Math.sin(o.yaw || 0), lx = (x - o.x) * c + (y - o.y) * sn, ly = -(x - o.x) * sn + (y - o.y) * c;
 const top = o.fixture === 'car' ? (CS.topAt(o, x, y) > 0 ? (o.z || 0) + CS.topAt(o, x, y) : -1) : o._tvk === 'window' ? o._tvTop : (o.z || 0) + o.h;
 return Math.min(top - z, o.w / 2 - Math.abs(lx), o.d / 2 - Math.abs(ly));
}
const LEGS = [[J.lHi, J.lKn], [J.lKn, J.lFo], [J.rHi, J.rKn], [J.rKn, J.rFo]];
function deepest(o, steps) {
 let d = 0;
 for (const { out } of steps) for (const [a, b] of LEGS) for (let t = 0; t <= 1; t += .25) {
  const p = (i) => out[a * 3 + i] + (out[b * 3 + i] - out[a * 3 + i]) * t;
  d = Math.max(d, inside(o, p(0), p(1), p(2)));
 }
 return d;
}
/* a knee mostly behind the line from its hip to its foot (out to the side, as a hurdler's trailing knee, is not) */
function backKnees(steps) {
 let n = 0;
 for (const { out, c } of steps) {
  const F = [Math.cos(c.dir), Math.sin(c.dir)], L = (j) => { const wx = out[j * 3] - c.cx, wy = out[j * 3 + 1] - c.cy; return [wx * F[0] + wy * F[1], -wx * F[1] + wy * F[0], out[j * 3 + 2]]; };
  for (const [hi, kn, fo] of [[J.lHi, J.lKn, J.lFo], [J.rHi, J.rKn, J.rFo]]) {
   const H = L(hi), K = L(kn), Fo = L(fo); let ax = Fo[0] - H[0], ay = Fo[1] - H[1], az = Fo[2] - H[2]; const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
   let nx = -az, nz = ax; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
   const mx = ay * nz, my = az * nx - ax * nz, mz = -ay * nx, vx = K[0] - (H[0] + Fo[0]) / 2, vy = K[1] - (H[1] + Fo[1]) / 2, vz = K[2] - (H[2] + Fo[2]) / 2;
   const fwd = vx * nx + vz * nz, out2 = vx * mx + vy * my + vz * mz;
   if (fwd < -.03 && Math.abs(out2) < -fwd) n++;
  }
 }
 return n;
}
const handsOn = (o, steps) => steps.some(({ out }) => [J.lHa, J.rHa].every((j) => { const d = inside(o, out[j * 3], out[j * 3 + 1], out[j * 3 + 2] - .02); return d > -.06 && d < .06; }));
const hipsOff = (steps) => Math.max(...steps.map(({ out, x, y }) => Math.hypot(out[0] - x, out[1] - y)));
function first(s, f) { for (const o of s.objects) if (o.trav && o.hp > 0 && !o._tvCar && f(o)) return o; return null; }

test('Over a waist-high wall: a recorded man, hands on its top, legs out of it, drawn where the battle has him', () => {
 assert.equal(TV.vault.on, true); assert(VT && VT.clips().length >= 12, 'the takes are loaded');
 const s = village(1), u = soldier(s), o = first(s, (q) => q._tvk === 'over' && q.fixture !== 'car' && q._tvTop >= .9 && q._tvTop <= 1.15);
 assert(o, 'a wall to try');
 const r = cross(s, u, o, 1) || cross(s, u, o, -1); assert(r, 'he went over');
 const pl = VT.planFor(r.tv.vault); assert(pl, 'the crossing has a fit');
 assert(/^\d+_\d+$/.test(pl.take), 'from a recorded take: ' + pl.take);
 assert(handsOn(o, r.steps), 'both hands on the top');
 const d = deepest(o, r.steps); assert(d < .12, 'his legs no more than a graze into it: ' + cm(d));
 assert(hipsOff(r.steps) < .12, 'the drawn hips where the battle has him: ' + cm(hipsOff(r.steps)));
 assert.equal(backKnees(r.steps), 0, 'no knee bent backwards');
 assert(Math.max(...r.steps.map((q) => q.lift)) > .3, 'his body raised over the top with his hips');
 /* the hand-made poses, off */
 TV.vault.on = false; TV.shape.on = false;
 try { const s0 = village(1), u0 = soldier(s0), o0 = s0.objects.find((q) => q.id === o.id), r0 = cross(s0, u0, o0, 1) || cross(s0, u0, o0, -1);
  assert(r0 && !r0.tv.vault, 'off: no record'); const d0 = deepest(o0, r0.steps); assert(d0 > d + .1, 'the hand-made pose went further in: ' + cm(d0) + ' to ' + cm(d)); }
 finally { TV.vault.on = true; TV.shape.on = true; }
});

test('Over a log his feet keep out of it, where the hand-made stride went through it', () => {
 const s = village(1), u = soldier(s), o = first(s, (q) => q._tvk === 'over' && q.fixture !== 'car' && q._tvTop >= .35 && q._tvTop < .6);
 assert(o, 'a log to try');
 const r = cross(s, u, o, 1) || cross(s, u, o, -1); assert(r && r.tv.kind === 'step' && VT.planFor(r.tv.vault), 'a fitted step over it');
 const d = deepest(o, r.steps); assert(d < .06, 'his legs out of it: ' + cm(d));
 assert.equal(backKnees(r.steps), 0, 'no knee bent backwards');
 TV.vault.on = false;
 try { const s0 = village(1), u0 = soldier(s0), o0 = s0.objects.find((q) => q.id === o.id), r0 = cross(s0, u0, o0, 1) || cross(s0, u0, o0, -1);
  assert(deepest(o0, r0.steps) > .2, 'the hand-made stride went through it: ' + cm(deepest(o0, r0.steps))); }
 finally { TV.vault.on = true; }
});

test('Through a window: hands on the sill, his head under its head', () => {
 const s = village(1), u = soldier(s);
 let r = null, o = null;
 for (const q of s.objects) { if (!(q.trav && q._tvk === 'window' && q.hp > 0)) continue; q._tvGlass = 0; r = cross(s, u, q, 1) || cross(s, u, q, -1); if (r && r.tv.vault) { o = q; break; } }
 assert(r && o && VT.planFor(r.tv.vault), 'a fitted window');
 assert(handsOn(o, r.steps), 'both hands on the sill');
 /* his head (its middle; its crown 12 cm above) while it is over the wall's thickness */
 const over = r.steps.filter(({ out }) => inside(o, out[J.head * 3], out[J.head * 3 + 1], -9) > 0);
 assert(over.length, 'his head went through');
 const head = Math.max(...over.map(({ out }) => out[J.head * 3 + 2]));
 assert(head + .12 < o._tvTop + o._tvOpen, 'his head under the window head: ' + head.toFixed(2) + ' of ' + (o._tvTop + o._tvOpen).toFixed(2));
 assert(deepest(o, r.steps) < .12, 'his legs no more than a graze into the wall: ' + cm(deepest(o, r.steps)));
});

test('A parked car is crossed at the height it is drawn: its bonnet low, its cabin a climb; over the bonnet, out of it', () => {
 const s = village(1), u = soldier(s);
 const park = (x, y, seed) => { const L = 4.2, Wd = 1.75, b = s.object(x, y, L, Wd, 1.45, 'steel', 260, 0); b.fixture = 'car'; b.carBody = true; const f = seed & 1 ? 1 : -1; b.face = f > 0 ? 'e' : 'w';
  const e = s.object(x + f * (L / 2 - .6), y, 1, Wd - .4, .8, 'steel', 900, .25); e.fixture = 'engine'; e.engine = true; return b; };
 let car = null; for (let x = 20; x < 220 && !car; x += 9) for (let y = 20; y < 220 && !car; y += 13) if (!s.blocked(x, y, 4.5)) car = park(x, y, 3);
 s.rebuildSpatial(); s._tvS = null; s.traverseSurvey();
 assert(car.trav && Math.abs(car._tvTop - CS.of(car).zw) < .02, 'the car a crossing at its waist: ' + car._tvTop);
 const fr = CS.front(car), bon = cross(s, u, car, 1, fr * car.w * .33), mid = cross(s, u, car, 1, 0);
 assert(bon && Math.abs(bon.tv.top - .87) < .03, 'over the bonnet at the bonnet: ' + (bon && bon.tv.top));
 assert(mid && Math.abs(mid.tv.top - 1.45) < .03 && mid.tv.kind === 'mantle', 'over the cabin, its roof, a climb: ' + (mid && mid.tv.top + ' ' + mid.tv.kind));
 assert(VT.planFor(bon.tv.vault), 'over the bonnet fitted');
 assert(deepest(car, bon.steps) < .06, 'his legs out of the bonnet: ' + cm(deepest(car, bon.steps)));
});

test('The page makes the battle\'s fit from the record the ghost sends it, to the bit; off, no record', () => {
 const s = village(2), u = soldier(s), o = first(s, (q) => q._tvk === 'over' && q.fixture !== 'car' && q._tvTop >= .6 && q._tvTop <= 1.15);
 const thinX = o.w <= o.d, sg = 1, fx = thinX ? sg : 0, fy = thinX ? 0 : sg, half = (thinX ? o.w : o.d) / 2;
 Object.assign(u, { x: o.x - fx * (half + .9), y: o.y - fy * (half + .9), path: [], _tv: null }); if (!u.possessed) s.possess(u);
 s.playerTraverse(u, Math.atan2(fy, fx));
 const q = u._tv && u._tv.vault; assert(q, 'a record');
 assert(JSON.stringify(q).length < 400, 'a small one: ' + JSON.stringify(q).length + ' bytes');
 const a = VT.planFor(q), b = VT.fit(VT.choose(JSON.parse(JSON.stringify(q))), JSON.parse(JSON.stringify(q)));
 assert(a && b && a.take === b.take && a.mirrored === b.mirrored);
 const pa = new Float32Array(45), pb = new Float32Array(45);
 for (const t of [0, .3, .9, a.T * .5, a.T]) { VT.sample(a, t, pa); VT.sample(b, t, pb); assert.deepEqual([...pa], [...pb], 'the same pose at ' + t); }
 u._tv = null; TV.vault.on = false;
 try { s.playerTraverse(u, Math.atan2(fy, fx)); assert(u._tv && u._tv.go && !u._tv.vault, 'off: the crossing as before'); } finally { TV.vault.on = true; u._tv = null; }
});

(async () => {
 let n = 0;
 for (const [name, f] of tests) { try { await f(); console.log('ok   ' + name); n++; } catch (e) { console.log('FAIL ' + name + '\n     ' + (e && e.message)); } }
 console.log(n + '/' + tests.length + ' passed'); if (n !== tests.length) process.exitCode = 1;
})();
