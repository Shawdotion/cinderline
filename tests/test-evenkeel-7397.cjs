/* Even keel 7.397: free arms that hang the right way, and runners drawn from a run. Shape and direction.
   One man of a real battle on a bare field (test-instep-372's field), drawn every 1/60 s as the page draws him.
   - the recorded men's carriage, fitted from walk.bin: a runner carries his head further forward of his hips than a
     walker, and both carry it further as they speed up (0.226 against 0.091 m; 0.027 and 0.028 m per m/s^2; at 7.399,
     each man from his own standing and CMU's jogger in: 0.159 against 0.040, 0.030 and 0.031)
   - a lone man run 60 m straight is drawn from a steady run and leans into it: 7.396 drew 93 in 100 of his pictures
     from the end of a run (a brake), his trunk 8.8 degrees back at the median; 7.397 none from a brake, 12 forward
     (since 7.399 each picture sorted by the frame played, kindAt, not by its take's name)
   - with his rifle slung or on his back, or no rifle, both elbows bend the right way (behind the line from shoulder
     to hand) in every picture, and walking his right hand hangs well under his hip: 7.396 bent his left elbow the
     wrong way in every picture and held his right hand 3 cm over the hip joint
   - the slow and the fast ways of making the pose agree to the bit with the recorded arms in it
   - a join's difference is eased over at least the frames K.ease asks (its trunk difference over 0.35 m/s, as fast as
     the recorded starts change a man's carriage)
   - the hand at rest (the 'side' sites the battle's timings and drawings use) hangs under the hip
   node tests/test-evenkeel-7397.cjs   (TREE=<dir> for another tree) */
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
assert.ok(MV.ready(db), 'the core did not take the recording');
const kindOf = (nm) => /ToStand|ToWalk/.test(nm) ? 'brake' : /StandTo|WalkToRun/.test(nm) ? 'start' : /Turn|Change|Around|Back|Side/.test(nm) ? 'turn' : /Stand|Sway/.test(nm) ? 'stand' : 'steady';
/* (A jog 7.399) a picture's kind by what the recorded man is doing in the frame played, not by his take's name: a take
   can hold a start and a steady run, and CMU's 06_StandToJog sets off and then jogs three steady steps at 2.7 to 2.9
   m/s, the speed this man is run at. Turns and standing by the take's name; else his root's speed 5 frames either
   side: speeding up over 1 m/s^2 a start, slowing over 1 m/s^2 a brake, else steady. On 7.397's recording it reads as
   the names did: C3_Run's frames are steady (its man speeding up 0.22 m/s^2 at the median) */
const kindAt = (i) => {
  const c = db.clips[db.take[i]], k = kindOf(c.name); if (k === 'turn' || k === 'stand') return k;
  const f = db.frame[i], a = Math.max(0, f - 5), b = Math.min(c.n - 1, f + 5), acc = b > a ? (db.speed[i - f + b] - db.speed[i - f + a]) / ((b - a) * db.dt) : 0;
  return acc > 1 ? 'start' : acc < -1 ? 'brake' : 'steady';
};
const med = (a) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : NaN; };

/* one man on the bare field, nobody thinking, walked or run along a straight way; every picture made both ways */
function field(pace, hc, len) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', biome: 'summer', squads: 3, scenario: 'none',
    compactLayout: '', mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off' };
  const s = new S(5); s.setAutoplay && s.setAutoplay(false); s.sectionInitiative = false;
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s.rebuildSpatial && s.rebuildSpatial();
  const u = s.units.find(q => q.team === 0 && !q.vehicle);
  for (const q of s.units) if (q !== u) { q.alive = false; q.editorRemoved = true; }
  s.resolveObjectives = function () {}; s.checkBreakOff = function () {}; s.thinkUnit = function () {};
  s.step(DT);
  Object.assign(u, { x: 30, y: 30, path: [], slot: null, memory: null, seen: [], suppression: 0, cooldown: 99, fatigue: 0, roe: 'hold', paceOrder: pace, stanceOrder: 'auto', posture: 'stand', facing: 0, angle: 0 });
  s.step(DT);
  u.pace = pace; u.paceOrder = pace; u.path = []; for (let i = 1; i <= len; i++) u.path.push({ x: 30 + i, y: 30 });
  const bb = s.poseBuild ? s.poseBuild(u) : null, B = bb ? { h: bb.h, w: bb.w, leg: bb.leg, arm: bb.arm, stride: 1, lean: 0, stance: 1, feet: 0 } : null;
  const m = { stride: 0, gp: (u.id * .37) % 1, px: u.x, py: u.y, pa: u.facing || 0, legT: null, legs: null };
  const A = {}, P = new Float64Array(RD.JOINTS * 3), Q = new Float64Array(RD.JOINTS * 3);
  const R = { fast: 0, kinds: {}, pitch: [], rec: 0, differ: 0, arms: 0, wrong: 0, handHip: [], joins: 0, short: 0 };
  const T = MV.trace = [];
  let tn = 0;
  try {
    for (let k = 0; k < 60 * 30; k++) {
      s.step(DT);
      const now = s.time, x = u.x, y = u.y, trunk = u.facing ?? u.angle ?? 0, pa = u.path;
      const moving = u._speed !== undefined ? u._speed > .2 && !!(pa && pa.length) : !!(pa && pa.length);
      const to = moving ? 1 : 0; m.stride = m.stride < to ? Math.min(to, m.stride + 3.2 * DT) : Math.max(to, m.stride - 3.2 * DT);   // gl-world.js easeTo
      const moved = Math.hypot(x - m.px, y - m.py), turn = Math.abs(TW.wrap(trunk - m.pa));
      const vx = (x - m.px) / DT, vy = (y - m.py) / DT; m.px = x; m.py = y; m.pa = trunk;
      m.gp = (m.gp + (Math.min(1.5, moved) + Math.min(turn, 1) * .16) / RD.strideLength(pace, false, B, m.stride, null)) % 1;
      const lr = TW.legsStep(m, vx, vy, trunk, moving, m.legT != null ? DT : 0); m.legT = now; if (lr.flipped) m.gp = (1 - m.gp) % 1;
      Object.assign(A, { x, y, g: 0, facing: trunk, legs: lr.yaw, headYaw: null, moving: moving || m.stride > .02, strideScale: m.stride, pace, phase: 0,
        feet: null, stepDir: null, weapon: u.weapon, weaponId: u.weaponId, hands: null, hc, rest: false, limbs: null, hcDown: null, work: null, stoop: 0, brace: null, scramble: null,
        gait: { p: m.gp }, build: B, recoil: 0, rise: 0, shove: 0, gunY: 0, gunP: 0, life: { t: now, seed: 1, rate: 1.6, sway: 0 }, posture: 'stand', aiming: false });
      A.rec = MV.drive(u, A, now);
      S.speedDraw.on = false; RD.livingPose(Q, A); S.speedDraw.on = true; RD.livingPose(P, A);
      if (!A.rec) continue;
      R.rec++; for (let i = 0; i < P.length; i++) if (P[i] !== Q[i]) { R.differ++; break; }
      const st = MV.manOf(u);
      /* a join's traced jump is its trunk's, unless a foot's height differed more (moves.js join): those are left out */
      while (tn < T.length) {
        const e = T[tn++];
        if (e.k === 'join' && e.id === u.id && e.at !== J.lFo * 3 + 2 && e.at !== J.rFo * 3 + 2) { R.joins++; if (MV.K.ease && st.span < Math.min(MV.K.span[1], e.trunk / (MV.K.ease * db.dt)) - 1e-9) R.short++; }
      }
      const Fx = Math.cos(trunk), Fy = Math.sin(trunk);
      if ((u._speed || 0) > 2.3) {
        R.fast++;
        const kd = kindAt(Math.floor(st.t)); R.kinds[kd] = (R.kinds[kd] || 0) + 1;
        const fw = (P[J.chest * 3] - P[J.pelvis * 3]) * Fx + (P[J.chest * 3 + 1] - P[J.pelvis * 3 + 1]) * Fy, up = P[J.chest * 3 + 2] - P[J.pelvis * 3 + 2];
        R.pitch.push(Math.atan2(fw, up) * 180 / Math.PI);
      }
      /* each elbow against the line from his shoulder to his hand: forward of it (along his facing) is the wrong way */
      for (const [sh, el, ha] of [[J.lSh, J.lEl, J.lHa], [J.rSh, J.rEl, J.rHa]]) {
        const Sx = P[sh * 3], Sy = P[sh * 3 + 1], Sz = P[sh * 3 + 2], Hx = P[ha * 3] - Sx, Hy = P[ha * 3 + 1] - Sy, Hz = P[ha * 3 + 2] - Sz;
        const Ex = P[el * 3] - Sx, Ey = P[el * 3 + 1] - Sy, Ez = P[el * 3 + 2] - Sz, t = (Ex * Hx + Ey * Hy + Ez * Hz) / (Hx * Hx + Hy * Hy + Hz * Hz || 1);
        R.arms++; if ((Ex - t * Hx) * Fx + (Ey - t * Hy) * Fy > .01) R.wrong++;
      }
      R.handHip.push(P[J.rHa * 3 + 2] - P[J.rHi * 3 + 2]);
    }
  } finally { MV.trace = null; }
  return R;
}

check('the recorded men\'s carriage: a runner\'s head further forward of his hips than a walker\'s, and further as either speeds up', () => {
  const c = MV.prepared && MV.prepared.carry;
  assert.ok(c && c.length === 6 && [...c].every(Number.isFinite), 'no carriage fitted: ' + (c && [...c].join(',')));
  assert.ok(c[3] > c[0] + .05, 'running ' + c[3].toFixed(3) + ' m against walking ' + c[0].toFixed(3));
  assert.ok(c[2] > 0 && c[5] > 0, 'speeding up: walking ' + c[2].toFixed(4) + ', running ' + c[5].toFixed(4) + ' m per m/s^2');
});
const run = field('run', 'hang', 60), walk = field('walk', 'back', 30), none = field('walk', 'none', 30);
check('a man run 60 m straight is drawn from a run, not from the end of one, and leans into it', () => {
  assert.ok(run.fast > 600, 'only ' + run.fast + ' pictures at a run');
  const brake = (run.kinds.brake || 0) / run.fast, steady = (run.kinds.steady || 0) / run.fast, p = med(run.pitch);
  assert.ok(brake < .1, 'from a brake in ' + (100 * brake).toFixed(0) + ' of 100 pictures (7.396: 93)');
  assert.ok(steady > .5, 'from a steady run in only ' + (100 * steady).toFixed(0) + ' of 100');
  assert.ok(p > 5, 'his trunk at the median ' + p.toFixed(1) + ' degrees forward (7.396: 8.8 back)');
});
check('slung, on his back or with no rifle, both elbows bend the right way in every picture, walking and running', () => {
  for (const [nm, R] of [['running, slung', run], ['walking, on his back', walk], ['walking, no rifle', none]]) {
    assert.ok(R.arms > 1000, nm + ': only ' + R.arms + ' arms drawn');
    assert.equal(R.wrong, 0, nm + ': ' + R.wrong + ' of ' + R.arms + ' elbows forward of the line from shoulder to hand');
  }
});
check('walking with his hands free, his right hand hangs well under his hip (7.396: 3 cm over the hip joint)', () => {
  for (const [nm, R] of [['on his back', walk], ['no rifle', none]]) { const h = med(R.handHip); assert.ok(h < -.1, nm + ': right hand ' + h.toFixed(3) + ' m from his hip joint'); }
});
check('the slow and the fast ways of making the pose agree to the bit, the recorded arms in it', () => {
  for (const [nm, R] of [['running, slung', run], ['walking, on his back', walk], ['walking, no rifle', none]]) {
    assert.ok(R.rec > 1000, nm + ': only ' + R.rec + ' recorded pictures');
    assert.equal(R.differ, 0, nm + ': ' + R.differ + ' pictures differ');
  }
});
check('a join is eased over at least the frames its trunk difference asks at K.ease', () => {
  assert.ok(MV.K.ease > 0, 'no K.ease');
  const joins = run.joins + walk.joins + none.joins, short = run.short + walk.short + none.short;
  assert.ok(joins > 20, 'only ' + joins + ' joins');
  assert.equal(short, 0, short + ' of ' + joins + ' joins eased quicker than K.ease');
});
check('the hand at rest hangs under the hip (the sites the timings and the drawings use)', () => {
  const st = S.handlingModel && S.handlingModel.sites;
  assert.ok(st && st.side && st.sideL, 'no rest sites');
  assert.ok(st.side[3] < -.1 && st.sideL[3] < -.1, 'side ' + st.side + ', sideL ' + st.sideL);
});
console.log(pass + ' passed, ' + fail + ' failed');
process.exitCode = fail ? 1 : 0;
