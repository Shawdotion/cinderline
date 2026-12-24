/* One gun 7.375: shapes and directions of the gun in a man's hands. Before it a gun was three guns: the modelled one its
   firer saw, a handful of capsules everyone else saw, and a third on a vehicle's mount; sights hung in the air on two of
   them, a belt was a picture, and a pistol had two recoil tables that disagreed thirteen to one.
   - every modelled gun is one piece: no part of any of the 49 stands clear of the rest (36 groups did)
   - the capsule gun seen far off is one piece too (the M249's bar hung 2 cm over its receiver)
   - the modelled gun is the gun in his hands: its grip on the pose's firing hand, its butt in his shoulder, its muzzle
     where the battle has it, for every gun the factions issue
   - a belt is its rounds, counted: slots numbered from the gun, the belt drawn a pitch behind the count after a round and
     run home by the next; a PKM's and an RPD's empties hang out of the far side
   - a pistol's recoil is its own: a .22 under a 9 mm under a .357, a practised hand under a novice's, and the old twelve
     degrees for every pistol gone; its slide's parts are there to be seen (barrel, next round, slide stop, trigger)
   - cases leave by each gun's own port: a PKM's to its left, an M240's and an RPD's out of the bottom, in the battle
     and on the model
   node tests/test-onegun-7375.cjs   (TREE=<a game folder> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
for (const f of ['pov-optics.js', 'pov-weapons.js', 'rounds.js', 'kick.js']) require(path.join(TREE, f));
const A = require(path.join(TREE, 'actions.js'));
const S = CinderSim.Simulation, V = CinderViewmodels, RD = CinderRagdoll, KK = CinderKick;
const tests = []; const test = (n, f) => tests.push([n, f]);
const mm = v => (v * 1000).toFixed(1);

/* a part's box in the gun's own frame: [x0, x1, y0, y1, z0, z1] */
function boxOf(q) {
  /* (a gun made of triangles: each moving part says the box it fills) */
  if (q.k === 'mesh') return [0, 1, 2].flatMap(i => [q.c[i] - q.s[i] / 2, q.c[i] + q.s[i] / 2]);
  if (q.k === 'box') {
    const ax = q.ax, az = q.az, ay = [az[1] * ax[2] - az[2] * ax[1], az[2] * ax[0] - az[0] * ax[2], az[0] * ax[1] - az[1] * ax[0]];
    const e = [0, 1, 2].map(i => (Math.abs(ax[i] * q.s[0]) + Math.abs(ay[i] * q.s[1]) + Math.abs(az[i] * q.s[2])) / 2);
    return [q.c[0] - e[0], q.c[0] + e[0], q.c[1] - e[1], q.c[1] + e[1], q.c[2] - e[2], q.c[2] + e[2]];
  }
  if (q.k === 'cyl' || q.k === 'tube') {
    const r = q.k === 'cyl' ? q.r : Math.max(q.r0, q.r1), a = q.a, b = q.b, L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1e-9;
    const d = [0, 1, 2].map(i => (b[i] - a[i]) / L), e = d.map(c => r * Math.sqrt(Math.max(0, 1 - c * c)));
    return [0, 1, 2].flatMap(i => [Math.min(a[i], b[i]) - e[i], Math.max(a[i], b[i]) + e[i]]);
  }
  if (q.k === 'disc') return [q.c[0] - .0005, q.c[0] + .0005, q.c[1] - q.r, q.c[1] + q.r, q.c[2] - q.r, q.c[2] + q.r];
  if (q.k === 'lens') {
    if (q.kind === 'rear' && q.shape) {
      let y0 = 1, y1 = -1, z0 = 1, z1 = -1;
      for (const r of q.shape.rects || []) { y0 = Math.min(y0, r[0] - r[2]); y1 = Math.max(y1, r[0] + r[2]); z0 = Math.min(z0, r[1] - r[3]); z1 = Math.max(z1, r[1] + r[3]); }
      for (const d of q.shape.discs || []) { y0 = Math.min(y0, d[0] - d[2]); y1 = Math.max(y1, d[0] + d[2]); z0 = Math.min(z0, d[1] - d[2]); z1 = Math.max(z1, d[1] + d[2]); }
      return [q.c[0], q.c[0], q.c[1] + y0, q.c[1] + y1, q.c[2] + z0, q.c[2] + z1];
    }
    return [q.c[0], q.c[0], q.c[1] - q.r, q.c[1] + q.r, q.c[2] - q.r, q.c[2] + q.r];
  }
  return null;
}
const gap = (P, Q) => Math.hypot(Math.max(0, P[0] - Q[1], Q[0] - P[1]), Math.max(0, P[2] - Q[3], Q[2] - P[3]), Math.max(0, P[4] - Q[5], Q[4] - P[5]));
/* how many groups of parts stand clear of the largest, joined where two are within `tol` by `near` */
function islands(n, near) {
  const up = Array.from({ length: n }, (_, i) => i);
  const find = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (near(i, j)) up[find(i)] = find(j);
  return new Set(Array.from({ length: n }, (_, i) => find(i))).size - 1;
}
/* the least distance between two segments */
function segSeg(p1, q1, p2, q2) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s, t;
  if (a < 1e-12 && e < 1e-12) { s = t = 0; }
  else if (a < 1e-12) { s = 0; t = Math.max(0, Math.min(1, f / e)); }
  else {
    const c = dot(d1, r);
    if (e < 1e-12) { t = 0; s = Math.max(0, Math.min(1, -c / a)); }
    else {
      const b = dot(d1, d2), den = a * e - b * b;
      s = den > 1e-12 ? Math.max(0, Math.min(1, (b * f - c * e) / den)) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = Math.max(0, Math.min(1, -c / a)); } else if (t > 1) { t = 1; s = Math.max(0, Math.min(1, (b - c) / a)); }
    }
  }
  const x = [p1[0] + d1[0] * s - p2[0] - d2[0] * t, p1[1] + d1[1] * s - p2[1] - d2[1] * t, p1[2] + d1[2] * s - p2[2] - d2[2] * t];
  return Math.hypot(x[0], x[1], x[2]);
}
const pistolIds = Object.keys(S.pistolCatalogue || {});
const modelKeys = [...new Set([...Object.keys(V.SPECS), ...pistolIds])].filter(id => V.key(id, S.pistolCatalogue[id] ? 'PISTOL' : null) === id);

test('Every modelled gun is one piece: no sight, stock, guard or handle stands clear of the gun it belongs to', () => {
  assert.ok(modelKeys.length >= 45, 'the models: ' + modelKeys.length);
  for (const k of modelKeys) {
    const B = V.parts(k).map(boxOf).filter(Boolean);
    const n = islands(B.length, (i, j) => gap(B[i], B[j]) <= .0015);
    assert.equal(n, 0, k + ': ' + n + ' group(s) of parts joined to nothing');
  }
});

test('The gun seen far off is one piece too: every capsule of it touches another', () => {
  for (const k of ['m4a1', 'ak74', 'ak103', 'm249', 'm240b', 'pkm', 'm110', 'svd', 'sniper338', 'hunting308', 'rpg7', 'm107', 'spike127', 'p9lance']) {
    const parts = RD.MODELS[k]; assert.ok(parts && parts.length, k);
    /* as gl-world.ts drawWeapon lays them: along the gun, below the bore, to its left; a hanging part from 1.5 cm under */
    const C = parts.map(q => q.drop ? [[q.at, .015, q.sd || 0], [q.at + (q.lean || 0) * q.len, .015 + q.len, q.sd || 0], q.w / 2] : [[q.a, q.dn || 0, q.sd || 0], [q.b, q.dn || 0, q.sd || 0], q.w / 2]);
    const n = islands(C.length, (i, j) => segSeg(C[i][0], C[i][1], C[j][0], C[j][1]) <= C[i][2] + C[j][2] + .002);
    assert.equal(n, 0, k + ': ' + n + ' capsule(s) hanging in the air');
  }
});

test('The modelled gun is the gun in his hands: grip on the firing hand, butt in the shoulder, muzzle where the battle has it', () => {
  const ROLE = { m249: 'MG', m240b: 'MG', pkm: 'MG', rpd: 'MG', mp5: 'SMG' };
  for (const id of ['m4a1', 'ak74', 'ak103', 'akm', 'g3', 'm110', 'svd', 'dmr762', 'sniper338', 'amr127', 'm249', 'm240b', 'pkm', 'rpd', 'mp5', 'shotgun', 'm4sd', 'carbineSuppressed']) {
    const k = V.key(id, ROLE[id] || 'RIFLE'); V.parts(k);
    const h = V.SPECS[k].held;
    assert.ok(h && h.ok, id + ': held ' + JSON.stringify(h));
    assert.ok(h.be >= -.035 && h.be <= .05, id + ': its butt ' + mm(h.be) + ' mm from his shoulder');
    assert.ok(h.muz <= .09 && h.muz >= -.12, id + ': its muzzle ' + mm(h.muz) + ' mm from the battle\'s');
  }
  for (const id of ['g17', 'beretta92', 'm1911a1', 'sw686', 'p08']) { V.parts(id); assert.ok(V.SPECS[id].held && V.SPECS[id].held.ok, id); }
  /* the AKM is held as an AK, not as the rifle of its role */
  assert.equal(RD.gunOf('RIFLE', 'akm').grip, RD.gunOf('RIFLE', 'ak103').grip);
  /* the PKM and the RPD are fed from a belt, the PKM from its right and the others from their left */
  for (const id of ['m249', 'm240b', 'pkm', 'rpd']) assert.equal(V.SPECS[id].fam, 'mg', id);
  assert.ok(V.SPECS.pkm.feedRight && !V.SPECS.m249.feedRight && !V.SPECS.rpd.feedRight);
});

test('A belt is its rounds, counted from the gun, and it is drawn across by the gun\'s own cycle', () => {
  for (const id of ['m249', 'm240b', 'pkm', 'rpd']) {
    const P = V.parts(id), s = V.SPECS[id];
    const slots = P.filter(q => q.tag === 'belt' && q.j != null), js = [...new Set(slots.map(q => q.j))].sort((a, b) => a - b);
    assert.ok(js.length >= 6, id + ': ' + js.length + ' rounds on its belt');
    /* (the round in the feed tray is under the cover: the first to be seen is the next, or the one after) */
    assert.ok(js[0] <= 1, id + ': the first slot is at the gun');
    assert.deepEqual(js, js.map((_, i) => i + js[0]), id + ': the slots are numbered from the gun, none missed');
    assert.ok(slots.some(q => q.tip), id + ': tracer tips among them');
    assert.ok(s.beltRun && s.beltRun.Y.length > 4 && s.beltRun.len > .08, id + ': the belt\'s run from its box to the feed');
    const out = P.filter(q => q.tag === 'beltOut').length;
    if (id === 'pkm' || id === 'rpd') assert.ok(out >= 4 && s.beltOut, id + ': its empty belt hangs out of the far side');
    else assert.equal(out, 0, id + ': its links fall away one by one');
    /* a round fired: the belt is drawn a pitch behind the count, and is home before the next */
    const u = { weaponId: id, weapon: 'MG', shotAt: -1e9, rounds: 50, cooldown: 9, person: { skills: { handling: .6 } } }, sim = { time: 0 };
    A.partsOf(u, 0, sim); u.rounds--; u.shotAt = 1.0003; sim.time = 1.0003;
    const sys = A.systemOf(id), gapT = 60 / (sys.rpm || sys.cyclic || 700);
    const l0 = A.partsOf(u, 1.004, sim).lag, l1 = A.partsOf(u, 1.0003 + gapT * .45, sim).lag, l2 = A.partsOf(u, 1.0003 + gapT * .98, sim).lag;
    assert.ok(l0 > .7 && l0 <= 1, id + ': just fired, a pitch behind (' + l0.toFixed(2) + ')');
    assert.ok(l1 < l0 && l2 <= l1 && l2 < .12, id + ': run home by the next round (' + [l0, l1, l2].map(v => v.toFixed(2)) + ')');
  }
});

test('A pistol\'s recoil is its own figures in his two hands, and its working parts are there to be seen', () => {
  const g = id => KK.gun(id, 'PISTOL');
  for (const id of ['mk4', 'g17', 'm1911a1', 'sw686']) assert.ok(g(id) && g(id).pistol && g(id).w0 > 0, id);
  assert.ok(g('mk4').w0 < .5 * g('g17').w0, 'a .22 climbs under half a 9 mm');
  assert.ok(g('g17').w0 < g('m1911a1').w0 && g('m1911a1').w0 < g('sw686').w0, 'a 9 mm under a .45 under a .357');
  /* the climb's peak on the hands' spring: v / w e^(-z atan(q / z) / q) */
  const peak = (v, w, z) => { const q = Math.sqrt(1 - z * z); return v / w * Math.exp(-z * Math.atan2(q, z) / q); };
  const hands = (hf, sk) => KK.hold({ handlingFactor: () => hf, skill: () => sk }, {}, 'stand', false, {}, true);
  const pro = hands(.6, 1), nov = hands(2.2, 0), deg = r => r * 180 / Math.PI;
  const a = deg(peak(g('g17').w0, pro.rw, pro.rz)), b = deg(peak(g('g17').w0, nov.rw, nov.rz));
  assert.ok(a > 1.2 && a < 4 && b > 3 * a && b < 20, 'a Glock 17: ' + a.toFixed(1) + ' degrees in a practised hand, ' + b.toFixed(1) + ' in a novice\'s');
  /* out at arm's length less of him is behind it than behind a butt in his shoulder */
  const rifle = KK.hold({}, {}, 'stand', false, {}, false);
  assert.ok(pro.m < rifle.m && pro.fw < rifle.fw);
  for (const id of ['g17', 'm1911a1', 'm17']) {
    const P = V.parts(id), has = t => P.some(q => q.tag === t);
    for (const t of ['slide', 'barrel', 'next', 'stop', 'trig', 'mag']) assert.ok(has(t), id + ': its ' + t);
    const s = V.SPECS[id];
    assert.ok(s.tilt > .01 && s.tilt < .05 && s.caseOut && s.caseOut.dir[1] > .5, id + ': its barrel tilts to unlock, its case goes right');
  }
  /* the trigger is held through the shot and let out to its reset after it */
  const u = { weaponId: 'g17', weapon: 'PISTOL', shotAt: -1e9, rounds: 10, cooldown: 9, person: { skills: { handling: .6 } } }, sim = { time: 0 };
  A.partsOf(u, 0, sim); u.rounds--; u.shotAt = 1; sim.time = 1;
  const t0 = A.partsOf(u, 1.03, sim).trigger, t1 = A.partsOf(u, 1.13, sim).trigger, t2 = A.partsOf(u, 1.3, sim).trigger;
  assert.ok(t0 === 1 && t1 > 0 && t1 < 1 && t2 === 0, 'the trigger: ' + [t0, t1, t2].map(v => v.toFixed(2)));
});

test('Cases leave by each gun\'s own port: a PKM\'s to its left, an M240\'s and an RPD\'s out of the bottom', () => {
  for (const id of ['m4a1', 'ak74', 'm249']) { V.parts(id); assert.ok(V.SPECS[id].caseOut.dir[1] > .5, id + ' to the right'); }
  V.parts('pkm'); assert.ok(V.SPECS.pkm.caseOut.dir[1] < -.5, 'the PKM to the left');
  for (const id of ['m240b', 'rpd']) { V.parts(id); assert.ok(V.SPECS[id].caseOut.dir[2] < -.8, id + ' out of the bottom'); }
  /* and in the battle, whose case it is: across the bore, the way it goes */
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const sim = new S(3), u = sim.units.find(x => !x.vehicle && !x.dead && x.role === 'RIFLE') || sim.units.find(x => !x.vehicle && !x.dead);
  const across = id => { u.weaponId = id; u.ejectLeft = false; let s = 0, down = 0, n = 0;
    for (let i = 0; i < 12; i++) { const c = sim.ejectCase(u, { magazine: 30, caseLen: .039 }); if (!c) continue; const b = [u.bearing, u.turretAngle, u.angle].find(Number.isFinite) ?? 0;
      s += Math.cos(b) * c.vy - Math.sin(b) * c.vx; if (c.vz < 0) down++; n++; assert.equal(c.by, u.id); }
    return { side: s / n, down: down / n }; };
  const m4 = across('m4a1'), pk = across('pkm'), rp = across('rpd');
  assert.ok(m4.side * pk.side < 0, 'a PKM throws its case to the other side from an M4: ' + m4.side.toFixed(2) + ' ' + pk.side.toFixed(2));
  assert.ok(rp.down === 1 && Math.abs(rp.side) < .5 * Math.abs(m4.side) && m4.down === 0, 'an RPD drops it');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('  ok  ' + n); } catch (e) { failed++; console.log('  FAIL ' + n + '\n       ' + (e && e.message || e)); } }
console.log(failed ? failed + ' FAILED' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
