/* On the rope 7.115: a rope out of a helicopter is a body, and a man goes down it by the forces his hands, his boots and
   his weight put on it. Shape and direction:
   - the rope hangs from its bar as a body: its top on the bar, every link its length, the air's drag across it (a wind
     carries its hanging part downwind)
   - an unhurt man holds his pace and lands soft; a man whose right arm is broken cannot hold his weight, comes down too
     fast and is hurt as a fall hurts; nothing is settled by a draw (the same men come down the same way twice)
   - where the hover is too high for the fast rope, the men rappel, one to a line, and the line below a man holds him even
     with no hands
   - switched off, as before (a straight rope, the fall settled at the door)
   node tests/test-onrope-7115.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RB = S.ropeBodyModel, CR = globalThis.CinderRope;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* open ground with nobody fighting on it; an H-60 with six men aboard sent to put them down by rope near the middle */
function rope(opts, hurt, wind) {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const s = new S(3); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  if (wind) { const base = s.windAt; s.windAt = function (x, y, z, t) { const w = base ? base.call(this, x, y, z, t) : { x: 0, y: 0, z: 0 }; return { x: (w.x || 0) + wind, y: w.y || 0, z: w.z || 0 }; }; }
  const at = s.rotorSpot({ x: 120, y: 120 }, CinderRotors.TYPES.h60, 150);
  const h = s.rotorMake('h60', 0, { x: at.x - 300, y: at.y, h: 40, speed: 30, angle: 0, state: 'ENROUTE', callsign: 'ROPE 1' });
  const men = s.units.filter((u) => u.team === 0 && u.alive).slice(0, 6);
  for (const u of men) s.rotorBoard(h, u);
  if (hurt) { const L = (men[0].injury = men[0].injury || {}).limbs = Object.assign((men[0].injury || {}).limbs || {}, { rArm: 1 }); void L; }
  const ok = s.rotorRope(h, Object.assign({ at: { x: at.x, y: at.y } }, opts || {}));
  const seen = { top: new Map(), most: 0, link: 0, bar: 0, two: 0, fallSet: false, mid: null };
  for (let i = 0; i < 160 * 30 && !(h.rope && h.rope.state === 'DONE'); i++) {
    s.step(1 / 30);
    for (const u of men) { const O = u.onRope; if (O) { seen.top.set(u.id, Math.max(seen.top.get(u.id) || 0, O.v || 0)); if (O.fall >= 0) seen.fallSet = true; } }
    if (h.rope && h.rope.ropes) for (const r of h.rope.ropes) {
      if (r.men.length > 1 && h.rope.method === 'rappel') seen.two++;
      if (!r.body) continue;
      const n = r.body.n, bar = s.rotorToWorld(h, r.at);
      seen.bar = Math.max(seen.bar, Math.hypot(n[0].x - bar.x, n[0].y - bar.y, n[0].z - bar.z));
      for (let k = 1; k < n.length; k++) seen.link = Math.max(seen.link, Math.hypot(n[k].x - n[k - 1].x, n[k].y - n[k - 1].y, n[k].z - n[k - 1].z) / r.body.link);
      if (h.rope.state === 'GO' && seen.mid == null) { const m = CR.at(r.body, 6, { x: 0, y: 0, z: 0 }), b = s.rotorToWorld(h, r.at); seen.mid = m.x - b.x; }
    }
  }
  return { s, h, men, ok, seen, lands: new Map((h.rope && h.rope.lands || []).map((l) => [l[0], l[1]])) };
}

test('the rope hangs from its bar as a body: its top on the bar, every link its length, the air across it', () => {
  const A = rope();
  assert(A.ok && A.h.rope.method === 'fast', 'a fast rope');
  assert(A.seen.bar < 1e-6, 'its top on the bar: ' + A.seen.bar);
  assert(A.seen.link < 1.01, 'every link its length (at most ' + A.seen.link.toFixed(3) + ')');
  const B = rope(null, false, 8);
  console.log('  6 m down the rope, downwind of its bar: ' + A.seen.mid.toFixed(2) + ' m in still air, ' + B.seen.mid.toFixed(2) + ' m in a wind of 8 m/s');
  assert(B.seen.mid > A.seen.mid + .3, 'a wind carries its hanging part downwind');
});

test('an unhurt man holds his pace and lands soft; a man with his right arm broken cannot hold his weight and is hurt; no draw', () => {
  const A = rope(null, true);
  const hurt = A.men[0], others = A.men.slice(1);
  const M = CR.massOf(A.s, hurt);
  assert(CR.fastMost(A.s, hurt) < M * 9.81 + 400, 'his friction with one hand');
  for (const u of others) if (A.lands.has(u.id)) assert(A.lands.get(u.id) < 2.5 && A.seen.top.get(u.id) < 6.2, 'man ' + u.id + ' landed at ' + A.lands.get(u.id));
  assert(A.lands.has(hurt.id) && A.lands.get(hurt.id) > 5, 'the man with the broken arm came down at ' + (A.lands.get(hurt.id) || 0).toFixed(2) + ' m/s');
  assert((hurt.wounds || []).some((w) => w.region === 'legs'), 'and is hurt in his legs');
  assert(!A.seen.fallSet, 'nobody\'s fall settled at the door');
  const B = rope(null, true);
  assert.deepEqual([...B.lands.values()].map((v) => v.toFixed(6)), [...A.lands.values()].map((v) => v.toFixed(6)), 'the same men come down the same way');
});

test('too high for the fast rope, they rappel, one to a line; the line below a man holds him even with no hands', () => {
  const A = rope({ method: 'rappel', height: 30 });
  assert(A.ok && A.h.rope.method === 'rappel' && A.h.rope.len === RB.rappel.len, 'a rappel');
  assert.equal(A.seen.two, 0, 'never two men on a line');
  for (const u of A.men) assert(A.lands.has(u.id) && A.lands.get(u.id) < 2 && A.seen.top.get(u.id) <= RB.rappel.speed[1] + .3, 'man ' + u.id + ': ' + A.lands.get(u.id));
  const M = CR.massOf(A.s, A.men[0]) * 9.81;
  assert(CR.rappelMost(A.s, null, 30) > M, 'thirty metres of line below him hold him with no hands');
  assert(CR.rappelMost(A.s, null, 4) < M, 'four do not');
});

test('switched off: a straight rope, as before', () => {
  const was = RB.on; RB.on = false;
  try {
    const A = rope();
    assert(A.ok && A.h.rope.ropes.every((r) => !r.body), 'no body');
  } finally { RB.on = was; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
