/* Lightning strikes: storm lightning on the battle's discharge (lightning.ts). Shape and direction, not numbers.
   - where it strikes: a man on the high ground in the open takes a leader over him, and from further out the bigger its
     current; a tree beside him takes it instead
   - round a struck tree: a man a metre off takes a side flash, a man eight metres off does not
   - the ground's current: a man lying with his head toward the root takes more of it than a man standing there
   - a direct strike with a continuing current holds his heart still and stops his breathing; his heart starts again by
     itself; rescue breaths slow the want of oxygen
   - the switch off: the old strike, nothing on the battle's records
   About a minute. node tests/test-lightning-7213.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const field = (seed, env) => { S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'STORM', lighting: 'natural', environment: env || 'woodland', squads: 2, mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, biome: 'summer', power: 0 }; const s = new S(seed || 11); for (let i = 0; i < 20; i++) s.step(1 / 30); return s; };
const H = (s, x, y) => s.heightAt ? s.heightAt(x, y) || 0 : 0;
const hill = (s, x, y, R) => { let b = { x, y, z: -1e9 }; for (let i = -R; i <= R; i += 2) for (let j = -R; j <= R; j += 2) { const z = H(s, x + i, y + j); if (z > b.z) b = { x: x + i, y: y + j, z }; } return b; };
const clear = (s, x, y, R, keep) => { for (const o of s.objects) if (o.hp > 0 && Math.hypot(o.x - x, o.y - y) < R && o !== keep) { o.hp = 0; o.editorRemoved = true; } };
const men = (s, n) => { const M = s.units.filter(u => !u.vehicle && !u.civilian && !u.mech && u.alive).slice(0, n); for (const u of s.units) if (!M.includes(u)) { u.x = 3; u.y = 3; u.editorRemoved = true; } M.forEach(m => { m.path = []; m.goal = null; }); return M; };
const lightningOf = s => (s.strokes || []).filter(r => r.kind === 'lightning');

test('Where it strikes: a man on high open ground takes a leader over him, from further out the bigger the current; a tree beside him takes it', () => {
  const s = field(3), top = hill(s, s.map.w / 2, s.map.h / 2, 50);
  clear(s, top.x, top.y, 120);
  const [m] = men(s, 1); m.x = top.x; m.y = top.y; m.posture = 'stand';
  const reach = I => { const r = 10 * Math.pow(I, .65); let last = -1; for (let d = 0; d <= 40; d += .5) if (s.flashWhere(top.x + d, top.y, r).kind === 'man') last = d; return last; };
  const r10 = reach(10), r30 = reach(30);
  /* beside a tree: the same man 2.5 m from a tree's trunk, the leader over him */
  const t2 = field(5), tree = t2.objects.filter(o => o.fixture === 'tree' && o.hp > 0 && o.h > 9 && o.x > 40 && o.y > 40 && o.x < t2.map.w - 40 && o.y < t2.map.h - 40)[0];
  clear(t2, tree.x, tree.y, 30, tree);
  const [m2] = men(t2, 1); m2.x = tree.x + tree.w / 2 + 2.5; m2.y = tree.y; m2.posture = 'stand';
  const withTree = t2.flashWhere(m2.x, m2.y, 10 * Math.pow(30, .65));
  console.log('  a standing man on the rise drew leaders within ' + r10 + ' m at 10 kA, ' + r30 + ' m at 30 kA; with an 11 m tree 2.5 m off: ' + withTree.kind);
  assert(r10 >= 0, 'a leader over the man did not take him');
  assert(r30 > r10, 'a bigger current did not reach him from further out');
  assert.notEqual(withTree.kind, 'man', 'the man was struck with a tree beside him');
});

test('Round a struck tree: a man a metre off takes a side flash, a man eight metres off does not', () => {
  const s = field(5);
  const tree = s.objects.filter(o => o.fixture === 'tree' && o.hp > 0 && o.h > 9 && o.x > 40 && o.y > 40 && o.x < s.map.w - 40 && o.y < s.map.h - 40)[0];
  clear(s, tree.x, tree.y, 30, tree);
  const [a, b] = men(s, 2);
  a.x = tree.x + tree.w / 2 + 1; a.y = tree.y; a.posture = 'stand';
  b.x = tree.x - tree.w / 2 - 8; b.y = tree.y; b.posture = 'stand';
  const st = s.lightningTest(tree.x + .5, tree.y + .5, { I: 30, strokes: 2, cc: false });
  const how = u => lightningOf(s).flatMap(r => (r.hurt || []).filter(h => h.u === u.id).map(h => h.how));
  console.log('  struck ' + st.what + '; a metre off: ' + [...new Set(how(a))].join(', ') + '; eight metres off: ' + ([...new Set(how(b))].join(', ') || 'no flash'));
  assert.equal(st.what, 'tree', 'the leader over the tree did not take it');
  assert(how(a).includes('side'), 'the man a metre off took no side flash');
  assert(!how(b).includes('side'), 'the man eight metres off took a side flash');
});

test('The ground\'s current: lying with his head toward the root takes more of it than standing there', () => {
  const q = posture => {
    const s = field(9), at = { x: s.map.w / 2, y: s.map.h / 2 }, [m] = men(s, 1);
    m.x = at.x + 4; m.y = at.y; m.posture = posture; m.angle = Math.PI; m.bpm = 80;
    const g = s.strokeGround({ t: s.time, I: 3e4, tau: 150e-6, owner: -1, kind: 'lightning', reach: 50, wet: .9 }, at, null);
    return g.filter(x => x.u === m.id).reduce((t, x) => t + x.q, 0);
  };
  const lie = q('prone'), stand = q('stand');
  console.log('  4 m from a 30 kA root: lying ' + (lie * 1e3).toFixed(2) + ' mC, standing ' + (stand * 1e3).toFixed(3) + ' mC');
  assert(lie > 0, 'the ground\'s current did not reach the man lying');
  assert(lie > 5 * stand, 'lying was not much worse than standing');
});

test('A direct strike with a continuing current holds his heart still and stops his breathing; the heart starts again by itself; breaths slow the want of oxygen', () => {
  const run = breaths => {
    const s = field(7, 'desert'), top = hill(s, s.map.w / 2, s.map.h / 2, 50);
    clear(s, top.x, top.y, 120);
    const [v, mate] = men(s, 2); v.x = top.x; v.y = top.y; v.posture = 'stand'; mate.x = top.x + 25; mate.y = top.y;
    const st = s.lightningTest(top.x + .5, top.y, { I: 30, strokes: 3, cc: true, ccDur: .2 });
    for (let i = 0; i < 15; i++) s.step(1 / 30);
    const R0 = v.rhythm ? v.rhythm.kind : null, A0 = !!v.apnoea;
    let restarted = null;
    for (let i = 0; i < 30 * 120; i++) { if (breaths && v.apnoea) { mate.treating = v.id; mate.treatTier = 'inj:cpr'; } s.projectiles.length = 0; s.step(1 / 30); if (restarted == null && !v.rhythm && R0) restarted = s.time; }
    return { what: st.what, R0, A0, restarted, hyp: v.apnoea ? v.apnoea.hyp : null, dead: !!v.dead };
  };
  const alone = run(false), helped = run(true);
  console.log('  struck ' + alone.what + ': heart ' + alone.R0 + ', breathing stopped ' + alone.A0 + ', heart back at ' + (alone.restarted && alone.restarted.toFixed(1)) + ' s; without breath for 2 min alone ' + (alone.hyp && alone.hyp.toFixed(2)) + ' min, with breaths ' + (helped.hyp && helped.hyp.toFixed(2)) + ' min');
  assert.equal(alone.what, 'man', 'the leader over the man did not take him');
  assert.equal(alone.R0, 'asystole', 'his heart was not held still');
  assert(alone.A0, 'his breathing did not stop');
  assert(alone.restarted != null, 'his heart did not start again by itself');
  assert(helped.hyp != null && alone.hyp != null && helped.hyp < alone.hyp / 3, 'rescue breaths did not slow the want of oxygen');
});

test('The switch off: the old strike, nothing on the battle\'s records', () => {
  const s = field(4), LT = S.lightningModel, at = { x: s.map.w / 2, y: s.map.h / 2 };
  LT.on = false;
  try { for (let i = 0; i < 20; i++) s.lightningStrike(at); } finally { LT.on = true; }
  const off = lightningOf(s).length;
  s.lightningStrike(at);
  for (let i = 0; i < 30; i++) s.step(1 / 30);
  const lux = s.strokeLux({ x: at.x + 30, y: at.y, z: 1.6 });
  console.log('  switched off: ' + off + ' records; on, a leader over the map: ' + lightningOf(s).length + ' records, ' + lux.toFixed(1) + ' lux of its light 30 m off');
  assert.equal(off, 0, 'the old strike left lightning on the records');
  assert(lightningOf(s).length > 0, 'a leader over the map left nothing on the records');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
