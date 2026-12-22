/* A jog 7.399: a recorded steady jog at the pace a loaded man runs. Shape and direction.
   - walk.bin holds CMU's jogger (subject 104): five takes, each with its mirror, credited in its header, his steady
     steps at the game's size between 2.3 and 3.5 m/s (the ACCAD men's steady runs go from 3.06)
   - the trunk feature is each recorded man's own less his standing's, as the drawing takes it: standing, every actor's
     sits at nothing; at a steady run the ACCAD men's is 19 and 16 cm forward and the jogger's 6
   - a man run 60 m straight at the battle's run is drawn from the jog's steady frames at its own pace: 7.398 drew him
     from Male2's C3_Run, recorded at 3.8 m/s and played at 0.75 of it; 7.399 from CMU's 06_StandToJog, recorded at 2.6
     to 2.9 and played within 15% of it
   node tests/test-ajog-7399.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const TW = require(path.join(TREE, 'draw-tween.js'));
const S = CinderSim.Simulation, RD = CinderRagdoll, MV = CinderMoves, MD = CinderMovesDb, DT = 1 / 60;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
const db = MD.readFile(path.join(TREE, 'assets', 'moves', 'walk.bin'));
assert.ok(MV.ready(db), 'the core did not take the recording');
const NF = db.NF, raw = (r, d) => db.ft[r * NF + d] / db.scale[d] + db.mean[d];   // the features by row (ord lays them by slot)
/* the recorded man's acceleration at row i, from his root's speed 5 frames either side (the evenkeel measure's) */
const accAt = (i) => {
  const c = db.clips[db.take[i]], f = db.frame[i], a = Math.max(0, f - 5), b = Math.min(c.n - 1, f + 5);
  return b > a ? (db.speed[i - f + b] - db.speed[i - f + a]) / ((b - a) * db.dt) : 0;
};

check('walk.bin holds the jog: five takes of CMU subject 104, mirrored, credited, steady at 2.3 to 3.5 m/s', () => {
  const jog = db.clips.filter(c => c.actor === 'CMU104');
  assert.equal(jog.length, 5, 'takes of CMU104: ' + jog.length);
  assert.ok(db.clips.length >= 85, 'takes in all: ' + db.clips.length);
  const own = new Set(), back = new Set();
  for (let r = 0; r < db.rows; r++) if (db.clips[db.take[r]].actor === 'CMU104') (db.mirrored[r] ? back : own).add(db.take[r] + ':' + db.frame[r]);
  assert.ok(own.size > 300 && own.size === back.size, 'his frames ' + own.size + ', their mirrors ' + back.size);
  const text = JSON.stringify(db.header || {}) + JSON.stringify(db.source || '') + JSON.stringify(db.licence || '');
  assert.ok(/mocap\.cs\.cmu\.edu/.test(text), 'no CMU credit in the header');
  /* his steady frames (06 after its first step): the recorded man going at a loaded man's run, neither speeding up nor
     slowing much */
  const sp = [];
  for (let r = 0; r < db.rows; r++) { const c = db.clips[db.take[r]]; if (c.take === 'CMU104_06_StandToJog' && !db.mirrored[r] && db.frame[r] >= 40 && Math.abs(accAt(r)) < 1) sp.push(db.speed[r]); }
  sp.sort((a, b) => a - b);
  assert.ok(sp.length > 20, 'steady frames in 06: ' + sp.length);
  assert.ok(sp[0] > 2.3 && sp[sp.length - 1] < 3.5, 'steady 06 from ' + sp[0].toFixed(2) + ' to ' + sp[sp.length - 1].toFixed(2) + ' m/s');
});

check('the trunk feature is each man\'s own less his standing\'s: standing at nothing for every actor, the jogger upright at a run', () => {
  const acts = ['Male1', 'Male2', 'CMU104'], st = {}, run = {};
  for (const a of acts) { st[a] = []; run[a] = []; }
  for (let r = 0; r < db.rows; r++) {
    const c = db.clips[db.take[r]], a = c.actor || 'Male1';
    if (!st[a]) continue;
    if (c.kind === 'stand' || (a === 'CMU104' && c.restStart && db.frame[r] < 10)) st[a].push(raw(r, 29));
    else if (db.gait[r] === 2 && db.speed[r] > 2.3 && Math.abs(accAt(r)) < 1) run[a].push(raw(r, 29));
  }
  const mean = (v) => v.reduce((s, x) => s + x, 0) / (v.length || 1);
  for (const a of acts) assert.ok(st[a].length > 5 && Math.abs(mean(st[a])) < .015, a + ' standing ' + mean(st[a]).toFixed(3) + ' m over ' + st[a].length + ' rows');
  assert.ok(mean(run.Male1) > .12 && mean(run.Male2) > .12, 'ACCAD runners ' + mean(run.Male1).toFixed(3) + ', ' + mean(run.Male2).toFixed(3) + ' m forward');
  assert.ok(Math.abs(mean(run.CMU104)) < .08, 'the jogger ' + mean(run.CMU104).toFixed(3) + ' m forward of his standing');
});

/* one man on the bare field, nobody thinking, run along a straight way at the battle's run (test-evenkeel-7397's field) */
function field(len) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', biome: 'summer', squads: 3, scenario: 'none',
    compactLayout: '', mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off' };
  const s = new S(5); s.setAutoplay && s.setAutoplay(false); s.sectionInitiative = false;
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s.rebuildSpatial && s.rebuildSpatial();
  const u = s.units.find(q => q.team === 0 && !q.vehicle);
  for (const q of s.units) if (q !== u) { q.alive = false; q.editorRemoved = true; }
  s.resolveObjectives = function () {}; s.checkBreakOff = function () {}; s.thinkUnit = function () {};
  s.step(DT);
  Object.assign(u, { x: 30, y: 30, path: [], slot: null, memory: null, seen: [], suppression: 0, cooldown: 99, fatigue: 0, roe: 'hold', paceOrder: 'run', stanceOrder: 'auto', posture: 'stand', facing: 0, angle: 0 });
  s.step(DT);
  u.pace = 'run'; u.paceOrder = 'run'; u.path = []; for (let i = 1; i <= len; i++) u.path.push({ x: 30 + i, y: 30 });
  const bb = s.poseBuild ? s.poseBuild(u) : null, B = bb ? { h: bb.h, w: bb.w, leg: bb.leg, arm: bb.arm, stride: 1, lean: 0, stance: 1, feet: 0 } : null;
  const m = { stride: 0, gp: (u.id * .37) % 1, px: u.x, py: u.y, pa: u.facing || 0, legT: null, legs: null };
  const A = {}, P = new Float64Array(RD.JOINTS * 3), R = { fast: 0, jog: 0, steadyJog: 0, ratio: [], speed: [] };
  for (let k = 0; k < 60 * 30; k++) {
    s.step(DT);
    const now = s.time, x = u.x, y = u.y, trunk = u.facing ?? u.angle ?? 0, pa = u.path;
    const moving = u._speed !== undefined ? u._speed > .2 && !!(pa && pa.length) : !!(pa && pa.length);
    const to = moving ? 1 : 0; m.stride = m.stride < to ? Math.min(to, m.stride + 3.2 * DT) : Math.max(to, m.stride - 3.2 * DT);
    const moved = Math.hypot(x - m.px, y - m.py), turn = Math.abs(TW.wrap(trunk - m.pa));
    const vx = (x - m.px) / DT, vy = (y - m.py) / DT; m.px = x; m.py = y; m.pa = trunk;
    m.gp = (m.gp + (Math.min(1.5, moved) + Math.min(turn, 1) * .16) / RD.strideLength('run', false, B, m.stride, null)) % 1;
    const lr = TW.legsStep(m, vx, vy, trunk, moving, m.legT != null ? DT : 0); m.legT = now; if (lr.flipped) m.gp = (1 - m.gp) % 1;
    Object.assign(A, { x, y, g: 0, facing: trunk, legs: lr.yaw, headYaw: null, moving: moving || m.stride > .02, strideScale: m.stride, pace: 'run', phase: 0,
      feet: null, stepDir: null, weapon: u.weapon, weaponId: u.weaponId, hands: null, hc: 'hang', rest: false, limbs: null, hcDown: null, work: null, stoop: 0, brace: null, scramble: null,
      gait: { p: m.gp }, build: B, recoil: 0, rise: 0, shove: 0, gunY: 0, gunP: 0, life: { t: now, seed: 1, rate: 1.6, sway: 0 }, posture: 'stand', aiming: false });
    A.rec = MV.drive(u, A, now);
    RD.livingPose(P, A);
    if (!A.rec || (u._speed || 0) <= 2.3) continue;
    const st = MV.manOf(u), i = Math.floor(st.t), c = db.clips[db.take[i]];
    R.fast++; R.speed.push(u._speed);
    if (c.actor === 'CMU104') { R.jog++; if (Math.abs(accAt(i)) < 1) R.steadyJog++; R.ratio.push(u._speed / db.speed[i]); }
  }
  return R;
}
const med = (a) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : NaN; };
const run = field(60);
check('a man run 60 m straight is drawn from the jog\'s steady frames, at its own pace', () => {
  assert.ok(run.fast > 600, 'pictures running: ' + run.fast);
  const sp = med(run.speed);
  assert.ok(sp > 2.3 && sp < 3.2, 'the battle runs him at ' + sp.toFixed(2) + ' m/s');
  assert.ok(run.steadyJog / run.fast > .6, 'from the jog\'s steady frames in ' + run.steadyJog + ' of ' + run.fast);
  const q = med(run.ratio);
  assert.ok(q > .85 && q < 1.15, 'played ' + q.toFixed(2) + ' times as fast as recorded');
});

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
