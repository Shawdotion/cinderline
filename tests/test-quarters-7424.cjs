/* The Quarters 7.424: an arena of four corners, covers that go down through the floor, and weapons on it to be found.
   Shapes and directions, on the battle itself (arena.ts, arena-tree.ts, falling-covers.ts, floor-arms.ts, seek-arms.ts):
   - the floor is as it was drawn: trees and lit columns even in two corners, slanted walls and sandbags in the other two,
     and half of the first two corners' covers go
   - its columns are of every height, or as they are set
   - behind one a man comes up no higher than his eye and his gun need, his gun with him; one untrained comes right up; and
     what shows of him over it is seen (come-up.ts)
   - a cover that goes hides and stops nothing, and its tree is no longer a tree; the law that times it is its own inverse
   - an arena tree is wood, hides by its leaf and not by its stem alone, falls when it is cut, and shut it fits its hole
   - a man whose cover goes takes it in and does something about it; with the model off he stands where it was
   - weapons lie as the setting has it: how many, of what kinds, loaded or not, and magazines for guns that are there
   - a man with nothing finds a gun and its magazine by eye, loads it and fires it; with the seeker off he does not
   - nothing of it is in a battle without arms on its floor
   - the floor drawn on the sand table is the same battle to the bit              node tests/test-quarters-7424.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
const S = CinderSim.Simulation, W = S.weaponProfiles, FC = S.fallingModel, SK = S.seekModel, BASE = JSON.parse(JSON.stringify(S.settings || {}));
let n = 0;
function test(name, f) { const t = Date.now(); f(); console.log('PASS ' + name + '  (' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); n++; }
const Q = { floor: 'cell', problem: 'quarters', match: '5:5', tiers: ['regular', 'regular'], arms: 'rifles' };
const start = (spec, seed, set) => { S.settings = { ...JSON.parse(JSON.stringify(BASE)), ...(set || S.arenaLaunch(spec)), aiProfile: 'tactical' }; const s = new S(seed); s.setAutoplay(true); return s; };
const run = (s, secs, each) => { const end = s.time + secs; while (s.time < end - 1e-9 && !s.result) { if (each) each(s); s.step(1 / 30); } return s; };
const digest = (s) => s.units.map((u) => [u.x, u.y, u.angle, u.hp, u.suppression, u.alive ? 1 : 0].join(',')).join(' ') + ' ' + s.stats.shots + ' ' + s.stats.hits;

test('the floor is as it was drawn', () => {
  let trees = 0, spots = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const s = start({ ...Q, floor: seed === 1 ? 'hall' : 'cell' }, seed), w = s.map.w, h = s.map.h, stems = new Set(s.trees.map((t) => t.trunk));
    const col = s.objects.filter((o) => !stems.has(o.id) && o.look === 'panel' && o.w < 2 && o.d < 2 && !o.yaw), slant = s.objects.filter((o) => o.yaw);
    const upper = (q) => q.x / w > q.y / h, half = (l, up) => l.filter((q) => upper(q) === up).length;
    for (const up of [true, false]) assert.ok(half(s.trees, up) >= 6 && half(col, up) >= 6 && half(s.trees, up) + half(col, up) === (s.trees.length + col.length) / 2, 'the two grids are not alike, or all of one kind');
    /* the other two corners, clear of the grids: slants of both kinds and nothing else */
    for (const c of [(q) => q.x < w * .45 && q.y < h * .42, (q) => q.x > w * .55 && q.y > h * .58]) {
      const q = slant.filter(c);
      assert.equal(s.trees.filter(c).length + col.filter(c).length, 0, 'a grid cover among the slants');
      assert.ok(q.some((o) => o.material === 'sand') && q.some((o) => o.material === 'concrete'), 'only one kind of slant');
    }
    assert.ok(Math.abs(s.fallingCovers.length - (s.trees.length + col.length) / 2) < 1, s.fallingCovers.length + ' of ' + (s.trees.length + col.length) + ' go');
    trees += s.trees.length; spots += s.trees.length + col.length;
  }
  assert.ok(Math.abs(trees / spots - .5) < .08, 'a tree ' + (100 * trees / spots).toFixed(0) + ' times in a hundred');
});

test('the columns are of every height, or as they are set', () => {
  const tall = (columns, seed) => { const s = start({ ...Q, columns }, seed), stems = new Set(s.trees.map((t) => t.trunk)); return s.objects.filter((o) => !stems.has(o.id) && o.look === 'panel' && o.w < 2 && o.d < 2 && !o.yaw).map((o) => o.h); };
  const m = tall(undefined, 4).concat(tall('mixed', 5));
  assert.ok(new Set(m).size > 6 && Math.min(...m) < .95 && Math.max(...m) > 2.6 && m.every((h) => h > .59 && h < 3.01), 'heights ' + [...new Set(m)].sort().join(' '));
  assert.ok(tall('low', 4).every((h) => h < 1.51)); assert.ok(tall('tall', 4).every((h) => h === 3));
});
test('behind a thing he comes up no higher than he must, and what shows of him is seen', () => {
  let H = 1;
  S.arenaProblems.bench = { key: 'bench', label: 'Bench', grade: 1, sizes: ['cell'], asks: '', build(sim, A) { A.block(16, 25, .9, 2, H, { look: 'panel', tint: '#cfd6da' }); } };
  const CU = S.comeUpModel, set = (h, tier) => {
    H = h; const s = start({ ...Q, problem: 'bench', match: '1:1', tiers: [tier, 'elite'], lights: 'on' }, 3), u = s.units.find((v) => v.team === 0), e = s.units.find((v) => v.team === 1);
    Object.assign(u, { x: 14.85, y: 25, angle: 0, path: [], posture: 'stand' }); Object.assign(e, { x: 34.85, y: 25, angle: Math.PI, path: [], posture: 'stand' });
    const p = s.comeUp(u, e); if (p) { u.posture = p.posture; u.stoop = p.stoop; }
    return { s, u, e, p, k: s.bodyTall(u) };
  };
  const knee = set(.9, 'elite'), low = set(1.2, 'elite'), over = set(1.4, 'elite'), round = set(1.7, 'elite'), raw = set(1.2, 'untrained');
  assert.equal(knee.p.posture, 'crouch');
  assert.ok(low.p.posture === 'stand' && low.p.stoop > .1 && over.p.stoop < low.p.stoop, 'he keeps down ' + low.p.stoop + ' behind 1.2 m, ' + over.p.stoop + ' behind 1.4');
  assert.ok(low.s.aimPointFor(low.u, low.e).z != null, 'his gun does not clear it from there');
  assert.ok(Math.abs(low.s.muzzleAt(low.u).z - (low.s.muzzleHeld(low.u, 'stand').up - low.p.stoop)) < .02, 'his gun did not come down with him');
  assert.ok(!round.p || !round.p.gun, 'he shoots over what is higher than his gun');
  assert.equal(raw.p.stoop, 0);
  /* his chest is behind it and his eye over it: he sees, so he can be seen */
  const h = set(1.48 * low.k, 'elite'); h.u.posture = 'stand'; h.u.stoop = 0; h.s._sightPre = null;
  assert.ok(h.s.sight(h.u, h.e) && h.s.sight(h.e, h.u), 'he sees and is not seen');
  CU.on = false; try { h.s._sightPre = null; assert.ok(!h.s.sight(h.e, h.u)); } finally { CU.on = true; }
  /* leaning out round the end of one, his gun is not as far out as his eye: it is a centimetre behind the end, and he moves his
     feet out until it is past it */
  const end = set(3, 'elite'); Object.assign(end.u, { y: 24.415, posture: 'crouch', lean: -.45, leanTo: -.45, leanX: 0, leanY: -.45, angle: 0 });
  assert.equal(end.s.aimPointFor(end.u, end.e).why, 'end', 'he fires into the corner of it');
  let asks = 0; end.s.setAutoplay(false);
  for (; asks < 20 && end.s.aimPointFor(end.u, end.e).z == null; asks++) for (let i = 0; i < 3; i++) { Object.assign(end.u, { think: 9, path: [], leanTo: -.45, angle: 0, posture: 'crouch' }); end.s.step(1 / 30); }
  assert.ok(asks > 0 && asks < 20 && end.u.y < 24.4 && end.u.y > 24.415 - CU.out - .01, 'he moved ' + (24.415 - end.u.y) + ' m in ' + asks);
  /* a place just behind the column he is up against is not fired at through it; from ten metres off the same column is theirs */
  const hard = set(3, 'elite'), place = { id: 'area:test', x: 17.5, y: 25 };
  assert.equal(hard.s.aimPointFor(hard.u, place).z, null, 'he fires into his own column');
  hard.u.x = 6; assert.equal(hard.s.aimPointFor(hard.u, place).part, 'cover');
});
test('a cover that goes stops nothing and hides nothing', () => {
  for (const H of [1, 3, 5]) assert.ok(Math.abs(S.coverDrop(S.coverDropTime(H)) - H) < 1e-6);
  assert.ok(S.coverDropTime(3) > Math.sqrt(2 * 3 / FC.g), 'faster than falling');
  const s = start({ ...Q, falls: 'once' }, 3), inside = (c) => c.x > 4 && c.x < s.map.w - 4 && c.y > 4 && c.y < s.map.h - 4;     // (nobody walks within two metres of a map's edge)
  const col = s.fallingCovers.find((c) => c.tree == null && inside(c)), tr = s.fallingCovers.find((c) => c.tree != null && inside(c));
  const across = (c) => !!s.ray({ x: c.x - 1.2, y: c.y, z: 1.2 }, { x: c.x + 1.2, y: c.y, z: 1.2 });
  assert.ok(across(col) && across(tr), 'it hides nothing while it stands');
  const leaf = () => s.foliageAlong({ x: tr.x - 1.5, y: tr.y, z: 3.6 }, { x: tr.x + 1.5, y: tr.y, z: 3.6 }, 0);
  assert.ok(leaf() > .3);
  run(s, Math.max(col.at, tr.at) + 5);
  assert.ok(!across(col) && !across(tr), 'something of it is still in the way');
  assert.ok(leaf() < 1e-6 && s.trees.find((t) => t.id === tr.tree).removed, 'its leaf hangs there yet');
  assert.ok(!s.blocked(col.x, col.y, .3), 'nobody can walk where it stood');
});

test('the arena\'s tree is a tree of the battle', () => {
  const AT = S.arenaTree, s = start({ ...Q, falls: 'off' }, 2);
  for (const k of Object.keys(AT.dims)) {
    assert.ok(AT.crown(k, 1).r <= AT.dims[k].hole, k + ' shut is wider than its hole');
    assert.ok(AT.crown(k, 0).r > 2 * AT.crown(k, 1).r, k + ' does not open');
  }
  const t = s.trees.find((q) => AT.is(q.kind)), o = s.objects[t.trunk];
  assert.equal(o.material, 'wood');
  assert.ok(o.w < .7 && o.h > 2.5);
  const leaf = s.foliage[t.crown], up = leaf.z1;
  o.hp = 0; s.structureFell(o); run(s, .5);
  assert.ok(t.felled && t.log && leaf.z1 < up / 3 && Math.hypot(leaf.x - t.x, leaf.y - t.y) > 1, 'it does not come down');
});

test('a man whose cover goes does something about it', () => {
  const did = {}, seen = (on) => {
    FC.on = on; let lost = 0;
    FC.tally = (q) => { lost++; did[q.did] = (did[q.did] || 0) + 1; };
    try { for (const seed of [3, 5, 9]) run(start({ ...Q, falls: 'waves' }, seed), 32); } finally { FC.on = true; FC.tally = null; }
    return lost;
  };
  assert.ok(seen(true) >= 2, 'nobody in three rounds lost his cover');
  assert.ok(Object.keys(did).length > 1 || did.still === undefined, 'every man did the same: ' + JSON.stringify(did));
  assert.equal(seen(false), 0);
});

test('weapons lie as the setting has it', () => {
  const lie = (scatter, seed) => { const s = start({ ...Q, arms: 'none', scatter }, seed); return { s, guns: s.groundItems.filter((g) => g.kind !== 'mag'), mags: s.groundItems.filter((g) => g.kind === 'mag'), blades: s.meleeDropped() }; };
  const none = { rifle: 0, smg: 0, shotgun: 0, mg: 0, marksman: 0, pistol: 0, hand: 0 };
  const a = lie({ per: 1, mags: 'in' }, 4), b = lie({ per: 2, mags: 'apart' }, 4), c = lie({ per: 1, mags: 'in', kinds: { ...none, pistol: 1 } }, 4);
  assert.equal(a.guns.length + a.blades.length, 10); assert.equal(b.guns.length + b.blades.length, 20);
  assert.ok(a.guns.every((g) => g.n === W[g.weaponId].magazine)); assert.ok(b.guns.every((g) => g.n === 0));
  assert.ok(c.guns.length === 10 && c.guns.every((g) => W[g.weaponId].pistol) && !c.blades.length);
  assert.ok(b.mags.length > 0 && b.mags.every((m) => b.guns.some((g) => S.floorArmsModel.fits(g.weaponId, m.weaponId))), 'a magazine for a gun nobody can have');
  assert.ok(b.guns.concat(b.mags).every((g) => !b.s.blocked(g.x, g.y, .05)), 'a thing lies inside a wall');
  for (const u of b.s.units) assert.equal(b.s.armsOf(u), null, 'a man came in with something');
  const e = start({ ...Q, scatter: { per: .5, mags: 'few' } }, 4);
  assert.ok(e.units.every((u) => u.rounds === 0 && e.armsOf(u) === 'empty'), 'the magazines are not out of their own guns');
});

test('a man with nothing finds a gun and its magazine, and uses them', () => {
  const go = (on) => {
    SK.on = on;
    try {
      const s = start({ ...Q, problem: 'open', match: '1:1', arms: 'none', scatter: { per: .01, mags: 'apart' } }, 5), u = s.units.find((v) => v.team === 0), e = s.units.find((v) => v.team === 1), hx = Math.sign(e.x - u.x), at = [e.x, e.y];
      for (const l of [s.groundItems, s.meleeDropped()]) if (l) l.length = 0;
      s.kitLay({ kind: 'long', weaponId: 'ak74', x: u.x + 5 * hx, y: u.y + 1, angle: 1, n: 0, size: 30, from: null, state: 'lying', why: 'scatter', keep: true });
      s.kitLay({ kind: 'mag', weaponId: 'ak74', x: u.x + 7 * hx, y: u.y - 2, angle: 1, n: 30, size: 30, from: null, state: 'lying', why: 'scatter', keep: true });
      let least = 99;
      run(s, 30, () => { e.manual = true; e.path = []; e.goal = null; if (e.alive) { e.x = at[0]; e.y = at[1]; } least = Math.min(least, u.kit && u.kit.longDown == null && u.rounds > 0 ? u.rounds : 99); });
      return { say: s.armsSay(u), has: s.armsOf(u), fired: least < 30, knew: least < 99 };
    } finally { SK.on = true; }
  };
  const w = go(true), wo = go(false);
  assert.ok(w.knew && w.fired, 'he did not find it, load it and fire it: ' + JSON.stringify(w));
  assert.ok(!wo.fired, 'he did it with the seeker off');
});

test('nothing of it is in a battle without arms on its floor', () => {
  const f = (on) => { SK.on = on; try { return digest(run(start({ ...Q, falls: 'off' }, 6), 12)); } finally { SK.on = true; } };
  assert.equal(f(true), f(false));
});

test('drawn on the sand table it is the same battle to the bit', () => {
  const spec = { ...Q, arms: 'none', falls: 'waves', scatter: { per: 1, mags: 'apart' } }, a = run(start(spec, 11), 14), b = run(start(null, 11, S.mapLaunch(S.mapFromArena(spec, 11))), 14);
  assert.ok(a.fallen.gone > 0 && a.units.some((u) => a.armsOf(u)), 'nothing had happened yet');
  assert.equal(digest(b), digest(a));
});

console.log(n + ' passed');
