/* In step 7.372: the recorded walk on the battle's man (moves.js drive, ragdoll.js livingPose). Shape and direction.
   - one man of a real battle on a bare field (test-move-61's field), walked 20 m along a route by the battle's own body
     and then stopped, drawn every 1/60 s as the page draws him: his drawn heel strikes come within 40 ms of the
     battle's own footfalls at the median, where the drawing as it was missed by 100 ms and more; a foot he stands on
     stays where it fell (under 2.5 cm a stance at the median, and no more than the old drawing's)
   - what he plays is what the battle has him do: no run's rows while the battle walks him, and stopped, he comes to
     rest on both feet
   - the switch: CinderMoves.K.on false gives the drawing as it was
   - a man stopped mid-stride stands on both feet: the drawn stride's lift goes with the stride (it stood him on one leg)
   node tests/test-instep-372.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const TW = require(path.join(TREE, 'draw-tween.js'));
const S = CinderSim.Simulation, RD = CinderRagdoll, MV = CinderMoves, MD = CinderMovesDb, J = RD.J, DT = 1 / 60;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };

const db = MD.readFile(path.join(TREE, 'assets', 'moves', 'walk.bin'));
check('the recording is read and made ready', () => { assert.ok(MV.ready(db), 'the core did not take it'); assert.ok(MV.prepared && db.rows > 10000, 'rows ' + db.rows); });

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
u.pace = 'walk'; u.paceOrder = 'walk'; u.path = []; for (let i = 1; i <= 20; i++) u.path.push({ x: 30 + i, y: 30 });

/* the drawing's state for him, as gl-world.js keeps it (motionOf, poseLiving) */
const bb = s.poseBuild ? s.poseBuild(u) : null, B = bb ? { h: bb.h, w: bb.w, leg: bb.leg, arm: bb.arm, stride: 1, lean: 0, stance: 1, feet: 0 } : null;
const m = { stride: 0, gp: (u.id * .37) % 1, px: u.x, py: u.y, pa: u.facing || 0, legT: null, legs: null };
const A = {}, OLD = new Float64Array(RD.JOINTS * 3), NEW = new Float64Array(RD.JOINTS * 3), rows = [];
let stopAt = null, wrongGait = 0, walking = 0;
for (let k = 0; k < 60 * 40; k++) {
  s.step(DT);
  const now = s.time, x = u.x, y = u.y, trunk = u.facing ?? u.angle ?? 0, pa = u.path, sp = Math.hypot(u._vx || 0, u._vy || 0);
  const moving = u._speed !== undefined ? u._speed > .2 && !!(pa && pa.length) : !!(pa && pa.length);
  const to = moving ? 1 : 0; m.stride = m.stride < to ? Math.min(to, m.stride + 3.2 * DT) : Math.max(to, m.stride - 3.2 * DT);   // gl-world.js easeTo
  const moved = Math.hypot(x - m.px, y - m.py), turn = Math.abs(TW.wrap(trunk - m.pa));
  const vx = (x - m.px) / DT, vy = (y - m.py) / DT; m.px = x; m.py = y; m.pa = trunk;
  m.gp = (m.gp + (Math.min(1.5, moved) + Math.min(turn, 1) * .16) / RD.strideLength('walk', false, B, m.stride, null)) % 1;
  const lr = TW.legsStep(m, vx, vy, trunk, moving, m.legT != null ? DT : 0); m.legT = now; if (lr.flipped) m.gp = (1 - m.gp) % 1;
  Object.assign(A, { x, y, g: 0, facing: trunk, legs: lr.yaw, headYaw: null, moving: moving || m.stride > .02, strideScale: m.stride, pace: 'walk', phase: 0,
    feet: null, stepDir: null, weapon: u.weapon, weaponId: u.weaponId, hands: null, hc: 'patrol', rest: false, limbs: null, hcDown: null, work: null, stoop: 0, brace: null, scramble: null,
    gait: { p: m.gp }, build: B, recoil: 0, rise: 0, shove: 0, gunY: 0, gunP: 0, life: { t: now, seed: 1, rate: 1.6, sway: 0 }, posture: 'stand', aiming: false });
  A.rec = null; RD.livingPose(OLD, A);
  A.rec = MV.drive(u, A, now); if (A.rec) RD.livingPose(NEW, A); else NEW.set(OLD);
  const st = MV.manOf(u), row = st && st.t >= 0 ? Math.floor(st.t) : -1;
  const fr = u._lcap && u._lcap.fr > 0 ? u._lcap.fr : 1;
  if (row >= 0 && u._strideHz > 0 && u._strideHz / fr < 2.4 && sp > .3) { walking++; if (db.gait[row] === 2) wrongGait++; }
  const f = (P, j) => [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]];
  rows.push({ t: now, sp, hz: u._strideHz, stride: u._stride, gp: m.gp, ss: m.stride, rec: !!A.rec, lk: st ? [st.feet[0].lk, st.feet[1].lk] : null,
    nl: f(NEW, J.lFo), nr: f(NEW, J.rFo), ol: f(OLD, J.lFo), or: f(OLD, J.rFo) });
  if (stopAt == null && !(u.path && u.path.length) && sp < .01 && now > 2) stopAt = now;
  if (stopAt != null && now > stopAt + 2) break;
}
const q = (a, f) => { const b = a.map(Math.abs).sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(f * b.length))] : NaN; };
/* heel strikes: the playback's (a foot held from this step on) and the old drawing's (its phase past 0 or a half),
   each in ms from the battle's nearest footfall */
const lands = [], oldLands = [];
for (let i = 1; i < rows.length; i++) {
  const a = rows[i - 1], c = rows[i]; if (!(c.hz > 0)) continue;
  let p = c.stride; p -= Math.round(p); const ms = p / c.hz * 1000;
  if (c.lk && a.lk && c.rec && a.rec) for (let k = 0; k < 2; k++) if (c.lk[k] && !a.lk[k]) lands.push(ms);
  if (c.ss >= .98) for (const at of [0, .5]) { const p0 = (a.gp - at + 1) % 1, p1 = (c.gp - at + 1) % 1; if (p1 < p0 && p0 > .5) oldLands.push(ms); }
}
/* slide: how far a foot that is down moves over the ground while it is down, a stance (the new drawing's held; the
   old drawing's low) */
function slide(down, key) {
  const per = [];
  for (const side of [0, 1]) { let run = 0, n = 0;
    for (let i = 1; i < rows.length; i++) { const a = rows[i - 1], c = rows[i], pa = a[key[side]], pc = c[key[side]];
      if (c.sp > .05 && down(a, side, pa) && down(c, side, pc)) { run += Math.hypot(pc[0] - pa[0], pc[1] - pa[1]); n++; }
      else if (n) { if (n >= 3) per.push(run * 100); run = 0; n = 0; } } }
  return per;
}
const sNew = slide((r, k) => !!(r.lk && r.lk[k]), ['nl', 'nr']), sOld = slide((r, k, p) => p[2] < .07, ['ol', 'or']);
console.log(`  heel strikes: new ${lands.length}, median ${q(lands, .5).toFixed(0)} ms; old ${oldLands.length}, median ${q(oldLands, .5).toFixed(0)} ms`);
console.log(`  a stance's slide: new ${sNew.length}, median ${q(sNew, .5).toFixed(1)} cm; old ${sOld.length}, median ${q(sOld, .5).toFixed(1)} cm`);
check('his drawn heel strikes are in step with the battle\'s footfalls', () => {
  assert.ok(lands.length >= 12, 'heel strikes ' + lands.length);
  assert.ok(q(lands, .5) < 40, 'median ' + q(lands, .5).toFixed(0) + ' ms');
  assert.ok(q(oldLands, .5) > 2 * q(lands, .5), 'the old drawing ' + q(oldLands, .5).toFixed(0) + ' ms');
});
check('a foot he stands on stays where it fell', () => {
  assert.ok(sNew.length >= 12, 'stances ' + sNew.length);
  assert.ok(q(sNew, .5) < 2.5, 'median ' + q(sNew, .5).toFixed(1) + ' cm');
  assert.ok(q(sNew, .5) <= q(sOld, .5), 'the old drawing ' + q(sOld, .5).toFixed(1) + ' cm');
});
check('walked, he is drawn walking; stopped, he stands on both feet', () => {
  assert.ok(walking > 300 && wrongGait === 0, `a run's row ${wrongGait} of ${walking} pictures walking`);
  assert.ok(stopAt != null, 'he never stopped');
  const last = rows[rows.length - 1];
  assert.ok(last.rec, 'stood drawn from the recording');
  for (const p of [last.nl, last.nr]) assert.ok(p[2] < .09, 'a foot ' + (p[2] * 100).toFixed(1) + ' cm up');
});
check('the switch gives the drawing as it was', () => {
  MV.K.on = false; const r = MV.drive(u, A, s.time + DT); MV.K.on = true;
  assert.equal(r, null);
});
check('stopped mid-stride, he stands on both feet', () => {
  const P = new Float64Array(RD.JOINTS * 3);
  Object.assign(A, { rec: null, moving: false, strideScale: 0, gait: { p: .25 } }); RD.livingPose(P, A);
  for (const j of [J.lFo, J.rFo]) assert.ok(P[j * 3 + 2] < .09, 'a foot ' + (P[j * 3 + 2] * 100).toFixed(1) + ' cm up');
});
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
