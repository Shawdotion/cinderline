/* Head down 7.409: a man whose head is over what hides the rest of him, and the rounds coming in. Shapes and directions
   (ai-section.ts headShows and hiddenAt, ai-soldier.ts headDown, marksmanship.ts):
   - what shows is asked of the ground: kneeling at a sill, at sandbags, behind a barrier or a heap of rubble his chest is
     hidden and his head is not, and lying he is hidden; behind a wall a man's height all of him is hidden kneeling
   - at each of them: while it is quiet he stays up and looks, and nothing else about him is changed; with rounds coming in
     he gets down, and nothing of him shows; when it is over he comes up again
   - the man who is hidden as he kneels is let alone, and so is the man in the open
   - the better trained are down sooner
   - a marksman in the place he was given does the same, and stays flat while he is pinned
   - a side without the mark kneels in the window, as before
   - the marksman alone at his window, in the two rounds he used to be shot in the head: not once pinned with his head up
   node tests/test-headdown-7409.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FIRST = JSON.parse(JSON.stringify(S.settings || {})), DT = 1 / 30, X = 24, Y = 40;
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }

/* what he is behind, its face 1.2 m in front of him or a little less */
const COVER = {
  window: [{ id: 'c', t: 'wall', p: [[X - 5, Y - 3], [X, Y - 3], [X, Y + 3], [X - 5, Y + 3]], closed: true, stuff: 'brick', h: 2.8, th: .4, open: [{ how: 'window', s: 8, w: 1.4, sill: .95, head: 2.1 }, { how: 'door', s: 13.5, w: 1, top: 2.1 }] }],
  sandbags: [{ id: 'c', t: 'wall', p: [[X, Y - 2], [X, Y + 2]], stuff: 'sandbags', h: 1 }],
  barrier: [{ id: 'c', t: 'wall', p: [[X, Y - 2], [X, Y + 2]], stuff: 'barrier', h: 1.05 }],
  rubble: [{ id: 'c', t: 'prop', k: 'rubble', x: X + .4, y: Y, yaw: 0 }],
  tall: [{ id: 'c', t: 'wall', p: [[X, Y - 2], [X, Y + 2]], stuff: 'brick', h: 1.5, th: .4 }],
  open: []
};
const OVER = ['window', 'sandbags', 'barrier', 'rubble'];          // his chest hidden kneeling, and his head not
function map(cover, who, foes) {
  return { format: 'cinderline-map', v: 1, id: 'head', name: 'Head down', base: { how: 'open', w: 150, h: 80, edge: 'open' },
    items: [...COVER[cover], { id: 'him', t: 'men', side: 0, who: who || 'rifles', n: 1, x: X - 1.2, y: Y, yaw: 0, job: { how: 'hold' } },
      { id: 'foe', t: 'men', side: 1, who: 'rifles', n: foes || 1, x: X + (foes ? 86 : 60), y: Y + (foes ? 2 : 0), yaw: Math.PI, job: { how: foes ? 'seek' : 'still' } }],
    sides: [{ grade: 'regular', men: 0 }, { grade: 'regular', men: 0 }], rule: { how: 'last' } };
}
function start(doc, seed) { S.settings = { ...JSON.parse(JSON.stringify(FIRST)), ...S.mapLaunch(S.mapClean(doc)), aiProfile: 'tactical' }; const s = new S(seed); s.setAutoplay(true); return s; }

/* One man at his cover and one of theirs 60 m off in plain view, who stands there and does not fire. How heavy the fire on
   him is, is set. */
function stage(cover, o) {
  o = o || {};
  const s = start(map(cover, o.who), o.seed || 5), u = s.units.find((v) => v.team === 0), e = s.units.find((v) => v.team === 1);
  if (o.minds) s.minds = o.minds.map((m) => S.mindParse(m));
  const p = s.ensurePerson(u), k = o.skill ?? .55; for (const q in p.skills) p.skills[q] = k; p.training = k; p.stress = 0; if (p.quirks) p.quirks.length = 0;
  const W = { s, u, e, sup: 0 }, at = { x: u.x, y: u.y };
  W.step = () => {
    u.suppression = W.sup; u.x = at.x; u.y = at.y; u.cooldown = Math.max(u.cooldown || 0, .2); if (u.hands && u.hands.act === 'radio') u.hands = null; u._radioPend = null;
    e.x = X + 60; e.y = Y; e.path = []; e.posture = 'stand'; e.cooldown = 9; e.hp = Math.max(e.hp || 0, 90); e.facing = e.angle = Math.PI;
    s.step(DT);
  };
  W.run = (secs, f) => { for (let i = 0; i < secs * 30; i++) { W.step(); if (f && f()) return (i + 1) * DT; } return null; };
  W.shows = () => !s.protectedAt(u, e, u.posture) || s.headShows(u, e, u.posture);
  return W;
}

test('What shows of him is asked of the ground, not of what he is behind', () => {
  for (const c of OVER) {
    const { s, u, e } = stage(c), p = { x: u.x, y: u.y };
    assert.ok(s.protectedAt(p, e, 'crouch'), c + ': kneeling, his chest is hidden');
    assert.ok(s.headShows(p, e, 'crouch') && !s.hiddenAt(p, e, 'crouch'), c + ': and his head is not');
    assert.ok(s.hiddenAt(p, e, 'prone'), c + ': lying, all of him is');
  }
  const T = stage('tall'), O = stage('open'), at = { x: T.u.x, y: T.u.y };
  assert.ok(T.s.hiddenAt(at, T.e, 'crouch') && T.s.headShows(at, T.e, 'stand'), 'a wall 1.5 m high hides him kneeling, and not on his feet');
  assert.ok(!O.s.hiddenAt(at, O.e, 'prone'), 'and nothing hides him in the open');
});

test('Quiet, he is up and looking; rounds coming in, he is down and nothing of him shows; over, he is up again', () => {
  for (const c of OVER) {
    const W = stage(c), { s, u } = W; W.run(3);
    const till = s.time + 5; u.peek = { up: false, until: till };       // (as he comes from other cover, biding his time behind it)
    let low = 0; W.run(12, () => { if (u.posture === 'prone') low++; return false; }); assert.equal(low, 0, c + ': twelve quiet seconds, and he never lies down');
    assert.ok(u.seen.includes(W.e.id), c + ': he can see the man from there');
    if (c === 'window') assert.ok(!u.peek.up && u.peek.until === till, 'and his turns behind other cover are left as they were');
    W.sup = .5; const took = W.run(9, () => u.posture === 'prone'); assert.ok(took != null && took < 6, c + ': down in ' + (took || 0).toFixed(1) + ' s');
    assert.ok(!W.shows() && u.coverDown, c + ': nothing of him shows');
    let hid = 0, out = 0; W.run(10, () => { if (W.shows()) out++; else hid++; return false; }); assert.ok(hid > out, c + ': down for longer than he is up, while they come in (' + (hid / 30).toFixed(1) + ' s and ' + (out / 30).toFixed(1) + ')');
    W.sup = 0; assert.ok(W.run(12, () => u.posture !== 'prone' && u.seen.includes(W.e.id)) != null, c + ': up again, and he can see him');
  }
});

test('The man who is hidden as he kneels is let alone, and so is the man in the open', () => {
  for (const c of ['tall', 'open']) {
    const seen = (minds) => { const W = stage(c, { minds }), a = []; W.run(2); W.sup = .5; W.run(12, () => { a.push(W.u.posture[0]); return false; }); return a.join(''); };
    const now = seen(null), was = seen(['new -headdown', 'new -headdown']);
    assert.equal(now, was, c + ': the same twelve seconds under fire with the mark and without it');
    if (c === 'tall') assert.ok(!now.includes('p'), 'and behind the wall he never has to lie down');
  }
});

test('The better trained are down sooner', () => {
  const mean = (skill) => { let sum = 0; for (const seed of [1, 2, 3, 4]) { const W = stage('window', { skill, seed }); W.run(3 + seed * .11); W.sup = .5; const t = W.run(9, () => W.u._pw === 'prone' || W.u.posture === 'prone'); assert.ok(t != null, 'he gets down'); sum += t; } return sum / 4; };
  const raw = mean(.12), good = mean(.92);
  console.log('     raw ' + raw.toFixed(2) + ' s, elite ' + good.toFixed(2) + ' s');
  assert.ok(good < raw - .6 && good < 1.2, 'an elite man at once, a raw one late');
});

test('A marksman in the place he was given does the same, and lies flat while he is pinned', () => {
  const W = stage('window', { who: 'marksman' }), { u } = W; W.run(4); assert.equal(u.posture, 'crouch', 'he kneels at the window to look');
  W.sup = .5; assert.ok(W.run(6, () => u.posture === 'prone') != null, 'rounds coming in: down');
  W.sup = .9; W.run(2); let up = 0; W.run(6, () => { if (W.shows()) up++; return false; }); assert.equal(up, 0, 'pinned: six seconds, and nothing of him shows');
  W.sup = 0; assert.ok(W.run(12, () => u.posture === 'crouch') != null, 'and up again after');
});

test('A side without the mark kneels in the window, as before', () => {
  for (const who of ['rifles', 'marksman']) {
    const W = stage('window', { who, minds: ['new -headdown', 'new'] }), { u } = W; W.run(4); W.sup = .5; let low = 0; W.run(6, () => { if (u.posture === 'prone') low++; return false; });
    assert.equal(low, 0, who + ': he stays where he sees from');
  }
});

test('The marksman alone at his window: not once pinned with his head over the sill, and he goes on shooting', () => {
  let bad = 0, pinned = 0, fired = 0;
  for (const seed of [2, 4]) {
    const doc = map('window', 'marksman', 4); for (const i of doc.items) { if (i.p) i.p = i.p.map(([x, y]) => [x - 4, y]); if (i.x) i.x -= 4; }
    const s = start(doc, seed), u = s.units.find((v) => v.team === 0); let last = u.shotAt;
    for (let i = 0; i < 60 * 30 && !s.result; i++) {
      s.step(DT); if (!u.alive || u.incapacitated) break;
      if (u.shotAt !== last) { last = u.shotAt; fired++; }
      if (!((u.suppression || 0) > .7 || u.pinned)) continue; pinned += DT;
      const E = s.units.filter((e) => e.team === 1 && e.alive && !e.incapacitated);
      if (E.every((e) => s.protectedAt(u, e, u.posture)) && E.some((e) => s.headShows(u, e, u.posture))) bad += DT;
    }
  }
  console.log('     pinned ' + pinned.toFixed(1) + ' s, ' + bad.toFixed(1) + ' of it with his head up; ' + fired + ' rounds fired');
  assert.ok(pinned > 3, 'he is pinned in these rounds'); assert.ok(bad < .8, 'and his head is down'); assert.ok(fired >= 14, 'he shoots as he did');
});

console.log(n + ' checks passed');
