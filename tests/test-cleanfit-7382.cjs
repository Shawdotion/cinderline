/* Clean fit 7.382: the recorded walk without its pops, and a pilot's kit fitted to the Toy Nose. Shape and direction.
   - one man of a real battle on a bare field (test-instep-372's field) walked, stopped, walked, stopped, run and stopped,
     drawn every 1/60 s as the page draws him: no knee jumps 12 cm in one picture beyond his own move, and hardly a
     picture moves any joint 8 cm (as built in In step 7.372 a knee went 17.5 cm, and 12 pictures went over 8 cm, on
     the same plan)
   - stopped past the hold with both feet down, he comes to rest as he stands: no foot moves 2 cm in a picture. The last
     stop is held a short 0.8 s (CinderMoves.K.hold), so the stand he plays has not ended by then: he was handed back to
     the old pose there, which stands its own feet under him, a foot moved tens of cm in the picture
   - a jet pilot's Toy Nose under his oxygen mask: nothing of the snout's end is drawn (the mask closes over it, as a
     real one closes over a man's nose), and the mask's hard shell stands in front of the snout
   - a helicopter pilot's lowered visor stops above the snout, so the snout is not drawn through the glass
   node tests/test-cleanfit-7382.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
for (const f of ['head-mesh.js', 'head-human.js', 'head-style-toynose.js', 'helmet-mesh.js', 'flight-kit.js']) require(path.join(TREE, f));
const TW = require(path.join(TREE, 'draw-tween.js'));
const S = CinderSim.Simulation, RD = CinderRagdoll, MV = CinderMoves, MD = CinderMovesDb, J = RD.J, DT = 1 / 60;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };

const db = MD.readFile(path.join(TREE, 'assets', 'moves', 'walk.bin'));
assert.ok(MV.ready(db), 'the recording was not taken');

/* the field: one man, nobody thinking */
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', biome: 'summer', squads: 3, scenario: 'none',
  compactLayout: '', mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off' };
const s = new S(5); s.setAutoplay && s.setAutoplay(false); s.sectionInitiative = false;
s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s.rebuildSpatial && s.rebuildSpatial();
const u = s.units.find(q => q.team === 0 && !q.vehicle);
for (const q of s.units) if (q !== u) { q.alive = false; q.editorRemoved = true; }
s.resolveObjectives = function () {}; s.checkBreakOff = function () {}; s.thinkUnit = function () {};
s.step(DT);
Object.assign(u, { x: 30, y: 30, path: [], slot: null, memory: null, seen: [], suppression: 0, cooldown: 99, fatigue: 0, roe: 'hold', paceOrder: 'walk', stanceOrder: 'auto', posture: 'stand', facing: 0, angle: 0 });
s.step(DT);

/* the plan: walk, stop, walk, stop, run, stop (a stop longer than the hold, CinderMoves.K.hold) */
const HOLD0 = MV.K.hold, HOLD = .8;
const plan = [{ to: [45, 30], pace: 'walk' }, { wait: 2 }, { to: [60, 30], pace: 'walk' }, { wait: 2 }, { to: [70, 30], pace: 'run' }, { wait: HOLD + 1.5 }];
const routeTo = (tx, ty) => { const r = [], L = Math.hypot(tx - u.x, ty - u.y), n = Math.max(1, Math.round(L)); for (let i = 1; i <= n; i++) r.push({ x: u.x + (tx - u.x) * i / n, y: u.y + (ty - u.y) * i / n }); return r; };
let leg = -1, waitUntil = 0, tEnd = null, lastWaitFrom = null;
const nextLeg = () => { const L = plan[++leg]; if (!L) return false; if (L.wait) { waitUntil = s.time + L.wait; if (leg === plan.length - 1) { lastWaitFrom = s.time; MV.K.hold = HOLD; } return true; }
  u.pace = L.pace; u.paceOrder = L.pace; u.path = routeTo(L.to[0], L.to[1]); return true; };
nextLeg();

/* the drawing's state for him, as gl-world.js keeps it (motionOf, poseLiving) */
const bb = s.poseBuild ? s.poseBuild(u) : null, B = bb ? { h: bb.h, w: bb.w, leg: bb.leg, arm: bb.arm, stride: 1, lean: 0, stance: 1, feet: 0 } : null;
const m = { stride: 0, gp: (u.id * .37) % 1, px: u.x, py: u.y, pa: u.facing || 0, legT: null };
const A = {}, NEW = new Float64Array(RD.JOINTS * 3), rows = [];
const LEGS = [J.lHi, J.rHi, J.lKn, J.rKn, J.lFo, J.rFo];
for (let k = 0; k < 60 * 120; k++) {
  if (waitUntil && s.time >= waitUntil) { waitUntil = 0; if (!nextLeg()) tEnd = s.time; }
  else if (!waitUntil && !(u.path && u.path.length) && Math.hypot(u._vx || 0, u._vy || 0) < .01) { if (!nextLeg()) tEnd = tEnd ?? s.time; }
  if (tEnd != null && s.time >= tEnd) break;
  s.step(DT);
  const now = s.time, x = u.x, y = u.y, trunk = u.facing ?? u.angle ?? 0, pa = u.path;
  const moving = u._speed !== undefined ? u._speed > .2 && !!(pa && pa.length) : !!(pa && pa.length);
  const to = moving ? 1 : 0; m.stride = m.stride < to ? Math.min(to, m.stride + 3.2 * DT) : Math.max(to, m.stride - 3.2 * DT);   // gl-world.js easeTo
  const moved = Math.hypot(x - m.px, y - m.py), turn = Math.abs(TW.wrap(trunk - m.pa));
  const vx = (x - m.px) / DT, vy = (y - m.py) / DT; m.px = x; m.py = y; m.pa = trunk;
  m.gp = (m.gp + (Math.min(1.5, moved) + Math.min(turn, 1) * .16) / RD.strideLength(u.pace || 'walk', false, B, m.stride, null)) % 1;
  const lr = TW.legsStep(m, vx, vy, trunk, moving, m.legT != null ? DT : 0); m.legT = now; if (lr.flipped) m.gp = (1 - m.gp) % 1;
  Object.assign(A, { x, y, g: 0, facing: trunk, legs: lr.yaw, headYaw: null, moving: moving || m.stride > .02, strideScale: m.stride, pace: u.pace || 'walk', phase: 0,
    feet: null, stepDir: null, weapon: u.weapon, weaponId: u.weaponId, hands: null, hc: 'patrol', rest: false, limbs: null, hcDown: null, work: null, stoop: 0, brace: null, scramble: null,
    gait: { p: m.gp }, build: B, recoil: 0, rise: 0, shove: 0, gunY: 0, gunP: 0, life: { t: now, seed: 1, rate: 1.6, sway: 0 }, posture: 'stand', aiming: false });
  A.rec = null; RD.livingPose(NEW, A);
  A.rec = MV.drive(u, A, now); if (A.rec) RD.livingPose(NEW, A);
  rows.push({ t: now, x, y, rec: !!A.rec, p: LEGS.map(j => [NEW[j * 3], NEW[j * 3 + 1], NEW[j * 3 + 2]]) });
}
const restAt = MV.manOf(u); MV.K.hold = HOLD0;
/* each picture: every leg joint's move beyond his own (cm); drawn from the recording in both pictures, or not (a hand-over) */
const all = [];
for (let i = 1; i < rows.length; i++) {
  const a = rows[i - 1], c = rows[i];
  const own = Math.hypot(c.x - a.x, c.y - a.y), d = c.p.map((q, n) => (Math.hypot(q[0] - a.p[n][0], q[1] - a.p[n][1], q[2] - a.p[n][2]) - own) * 100);
  all.push({ t: c.t, rec: a.rec && c.rec, knee: Math.max(d[2], d[3]), any: Math.max(...d), feet: Math.max(d[4], d[5]) });
}
const jumps = all.filter(j => j.rec);
const worstKnee = Math.max(...jumps.map(j => j.knee)), over8 = jumps.filter(j => j.any > 8).length;
console.log(`  ${jumps.length} pictures drawn from the recording; the largest knee jump ${worstKnee.toFixed(1)} cm; pictures over 8 cm ${over8}`);
check('his legs do not jump: no knee 12 cm in a picture, hardly a picture over 8 cm', () => {
  assert.ok(jumps.length > 2000, 'pictures ' + jumps.length);
  assert.ok(worstKnee < 12, 'a knee went ' + worstKnee.toFixed(1) + ' cm');
  assert.ok(over8 <= 4, over8 + ' pictures over 8 cm');
});
check('stopped past the hold with both feet down, he rests as he stands', () => {
  assert.ok(lastWaitFrom != null, 'the last stop never came');
  const after = all.filter(j => j.t > lastWaitFrom), worst = Math.max(...after.map(j => j.feet));
  console.log(`  the last stop: ` + after.length + ` pictures, a foot's largest move ` + worst.toFixed(1) + ' cm');
  assert.ok(after.length > 60, 'pictures in the last stop ' + after.length);
  assert.ok(worst < 2, 'a foot moved ' + worst.toFixed(1) + ' cm in a picture');
  assert.ok(restAt && restAt.on && restAt.rest, 'not at rest in the recording');
});

/* the pilot's head, as head-style-toynose.ts builds it, each triangle with its colour as a tag */
const HM = globalThis.CinderHeadMesh, HMo = S.helmetModel;
const NAMES = { '#191c21': 'VISOR', '#c9a044': 'VISOR', '#121a1c': 'LENS', '#4b5048': 'MASK', '#3b4039': 'MASK', '#8b8f89': 'MASKHARD', '#5b6258': 'MASKHARD' };
const TAG = new Map(), tagOf = (n) => { if (!TAG.has(n)) TAG.set(n, TAG.size + 100); return TAG.get(n); };
const SKIN = tagOf('SKIN'), FACE = tagOf('FACE');
function head(helmet, lens) {
  const T = [], K = { tri(a, b, c, col) { T.push([a, b, c, col]); }, col: (h) => tagOf(NAMES[h] || h), shade: (c) => c };
  HM.styles.toynose.draw(K, { style: 'toynose', c: [0, 0, 0], up: [0, 0, 1], fwd: [1, 0, 0], r: 0.11, skin: SKIN, hair: tagOf('HAIR'), gear: 'helmet', gearCol: tagOf('SHELL'),
    gearCol2: tagOf('SHELL2'), helmet, lod: 'close', ears: true, lens, tint: 'smoke', stripe: tagOf('STRIPE'), face: { at: [0.1, 0, -0.03], r: 0.075, col: FACE } });
  const of = (name) => T.filter(t => t[3] === tagOf(name)).flatMap(t => [t[0], t[1], t[2]]);
  return { T, face: T.filter(t => t[3] === FACE).flatMap(t => [t[0], t[1], t[2]]), skin: T.filter(t => t[3] === SKIN).flatMap(t => [t[0], t[1], t[2]]), of };
}
check('a jet pilot\'s snout is closed inside his oxygen mask', () => {
  const west = HMo.flightOf('jet', 'west');
  for (const lens of ['down', 'up']) {
    const H = head(west, lens), hard = H.of('MASKHARD');
    assert.ok(H.T.length > 1000 && hard.length > 0, 'no mask drawn (' + H.T.length + ' triangles)');
    assert.equal(H.face.length, 0, 'the snout\'s end is drawn (' + H.face.length / 3 + ' triangles), visor ' + lens);
    const snoutFront = Math.max(...H.skin.map(p => p[0])), hardFront = Math.max(...hard.map(p => p[0]));
    assert.ok(hardFront > snoutFront, `the mask's front ${(hardFront * 100).toFixed(1)} cm, the snout's ${(snoutFront * 100).toFixed(1)} cm`);
  }
});
check('a helicopter pilot\'s lowered visor stops above his snout', () => {
  const H = head(HMo.flightRec, 'down'), lens = [...H.of('LENS'), ...H.of('VISOR')];
  assert.ok(H.face.length > 0 && lens.length > 0, 'snout ' + H.face.length + ', visor ' + lens.length);
  const top = Math.max(...H.face.map(p => p[2])), wide = Math.max(...H.face.map(p => Math.abs(p[1]))), back = Math.min(...H.face.map(p => p[0]));
  const before = lens.filter(p => p[0] > back - .01 && Math.abs(p[1]) < wide);
  assert.ok(before.length > 0, 'no glass in front of the snout');
  const low = Math.min(...before.map(p => p[2]));
  assert.ok(low >= top, `the glass comes down to ${(low * 100).toFixed(1)} cm, the snout's top is at ${(top * 100).toFixed(1)} cm`);
});
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
