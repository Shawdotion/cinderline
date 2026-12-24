/* Handset down 7.408: a man on the radio, and a man who has come to kill him. Shapes and directions (hands.ts S.handsetModel):
   - a man in the open near by, his weapon on him: the handset comes down, the call is not said, and it goes out when the
     man is dead and he has had a clear moment, and what it carries arrives when it has been said
   - the same man far off: he says what he has to say
   - the same man near, and a wall between them that hides him: he says what he has to say
   - the better trained let go sooner; the raw forget the call, and what it carried never arrives
   - a man who comes and goes does not have him up and down: he waits for a clear moment
   - the net taken when he comes back to it: he waits for his gap with his hands free, and keeps his place in it
   - a call he turns out not to make holds nobody up (In turn 7.412)
   - a weapon on the mate beside him is a danger too
   - the player's own man is left alone, and a side without the mark talks on
   - a marksman alone at a window, four men coming in on him: he fights first and reports after
   node tests/test-handset-7408.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, HD = S.handsetModel, FIRST = JSON.parse(JSON.stringify(S.settings || {}));
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
const BASE = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 2, scenario: 'none', compactLayout: '',
  mapSize: 260, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', trees: 'none' };
const DT = 1 / 30;
S.talkKitModel.on = false;          // (Press to talk 7.415: some armies' men have headsets now; these have handsets, which is what this is about)

/* One leader with a set, the man he reports to well out of earshot, a mate, and one of theirs who stands where he is put
   with his weapon where he is told to hold it. Nobody else is alive, and nobody fires. */
function scene(skill, o) {
  S.sidePictureModel.spoken.on = false;          // no commander's brief on the net: the report asked for is his one call
  S.settings = { ...JSON.parse(JSON.stringify(FIRST)), ...BASE, ...(o || {}) };
  const s = new S(7); s.setAutoplay(false); s.step(DT);
  const ours = s.units.filter((v) => v.team === 0 && v.alive && !v.vehicle), sets = ours.filter((v) => v.radio === true);
  const u = sets.find((v) => v.weapon === 'RIFLE'), to = sets.find((v) => v !== u), mate = ours.find((v) => v !== u && v !== to);
  const e = s.units.find((v) => v.team === 1 && v.weapon === 'RIFLE' && !v.vehicle);
  for (const v of s.units) if (v !== u && v !== to && v !== mate && v !== e) v.alive = false;
  const p = s.ensurePerson(u); for (const k in p.skills) p.skills[k] = skill; p.training = skill; p.stress = 0; if (p.quirks) p.quirks.length = 0;
  s.objects = []; s.trees = []; s.foliage = []; s.rebuildSpatial();
  s.radioLog.length = 0; s.netBusy = {};          // nobody is in the middle of saying anything
  const at = { u: [60, 130], to: [20, 40], mate: [60, 250], e: null, on: 'u' };
  const W = { s, u, to, mate, e, at, seen: 0 };
  W.step = () => {
    for (const [v, k] of [[u, 'u'], [to, 'to'], [mate, 'mate'], [e, 'e']]) {
      const q = at[k] || [240, 20]; v.x = q[0]; v.y = q[1]; v.path = []; v._vx = v._vy = 0; v.suppression = 0; if (v.alive) v.hp = Math.max(v.hp, 90);
    }
    const aim = at.on === 'u' ? u : at.on === 'mate' ? mate : at.on === 'aside' ? { x: mate.x, y: 2 * u.y - mate.y } : null; e.raise = aim ? 1 : 0;
    e.facing = e.angle = aim ? Math.atan2(aim.y - e.y, aim.x - e.x) : 0; e.posture = 'stand'; e.cooldown = 9; mate.cooldown = to.cooldown = 9; e.shotAt = undefined;
    for (const v of [to, mate]) v.facing = v.angle = Math.atan2(v.y - e.y, v.x - e.x);          // they look the other way, and leave the net to him
    u.facing = u.angle = at.e ? Math.atan2(at.e[1] - u.y, at.e[0] - u.x) : 0; u.rounds = u.maxRounds || 30; u.reactionUntil = 0;
    if (!(u.hands)) u.cooldown = Math.max(u.cooldown || 0, .2);          // his own shooting is not what is asked about here
    s.step(DT);
  };
  W.run = (secs, f) => { for (let i = 0; i < secs * 30; i++) { W.step(); if (f && f()) return true; } return false; };
  W.up = () => !!(u.hands && u.hands.act === 'radio');
  W.call = () => { W.m = s.sendCommandMessage(u, to, 'REPORT', { x: 150, y: 30, vehicle: false, time: s.time, source: 'sight', id: 't' }); W.rec = s.radioLog[s.radioLog.length - 1]; assert.ok(W.rec && W.rec.from === u.id && W.rec._msg === W.m, 'the report is his call'); };
  W.talking = () => { W.run(8, () => !u.hands); W.call(); assert.ok(W.run(4, () => W.up() && W.rec.time < s.time - .3), 'he is on the radio, talking'); };
  W.said = () => isFinite(W.rec.time) && !W.rec.cut && W.rec.time + W.rec.seconds <= s.time + 1e-6;
  return W;
}

test('A man in the open near by with his weapon on him: down comes the handset, and the call goes when he has had a clear moment', () => {
  const W = scene(.55), { s, u, at } = W; W.talking();
  at.e = [90, 130]; const t0 = s.time;
  assert.ok(W.run(4, () => !W.up()), 'the handset comes down'); const took = s.time - t0;
  assert.ok(took < 2.5, 'in ' + took.toFixed(1) + ' s'); assert.ok(!W.said() && !isFinite(W.rec.time) && !isFinite(W.m.at), 'the call is not said, and what it carries has not gone');
  assert.ok(!W.run(6, () => W.up()), 'he does not lift it again with the man standing there');
  at.e = null; W.e.alive = false; const t1 = s.time;
  assert.ok(W.run(8, () => W.up()), 'the man gone, he lifts it'); assert.ok(s.time - t1 >= HD.clear - .3, 'after a clear moment: ' + (s.time - t1).toFixed(1) + ' s');
  assert.ok(W.run(14, W.said), 'and says it'); assert.ok(Math.abs(W.m.at - (W.rec.time + W.rec.seconds)) < 1e-6, 'and it arrives when he has');
});

test('The same man far off, or near and hidden from him by a wall: he says what he has to say', () => {
  for (const wall of [false, true]) {
    const W = scene(.55), { s, at } = W; W.talking();
    if (wall) { s.objects.push({ id: 9001, x: 66, y: 130, w: .4, d: 12, h: 3, hp: 9000, maxHp: 9000, material: 'concrete' }); s.rebuildSpatial(); }
    at.e = wall ? [90, 130] : [235, 130];
    assert.ok(W.run(12, W.said), wall ? 'behind his wall he talks on' : 'and at ' + (at.e[0] - 60) + ' m');
  }
});

test('The better trained let go sooner, and the raw forget the call: what it carried never arrives', () => {
  const took = [], kept = [];
  for (const k of [.92, .55, .15]) {
    const W = scene(k), { s, at } = W; W.talking(); at.e = [90, 130]; const t0 = s.time;
    assert.ok(W.run(9, () => !W.up()) || true); took.push(s.time - t0);
    W.run(14); at.e = null; W.e.alive = false; W.run(16);
    kept.push(W.said()); if (!W.said()) { assert.ok(W.rec.forgot, 'he forgot it'); assert.ok(!s.commandNet.messages.includes(W.m), 'and it never arrives'); }
  }
  assert.ok(took[0] < took[1] && took[1] < took[2], 'elite ' + took[0].toFixed(1) + ' s, regular ' + took[1].toFixed(1) + ', untrained ' + took[2].toFixed(1));
  assert.ok(took[0] < 1.3 && took[2] > took[0] + 1, 'the trained at once, the raw a good while after');
  assert.deepEqual([kept[0], kept[2]], [true, false], 'after a quarter of a minute the trained man still has it in mind, the raw man has not');
});

test('A man who comes and goes does not have him up and down', () => {
  const W = scene(.75), { s, u, at } = W; W.talking(); at.e = [90, 130]; W.run(4, () => !W.up());
  let lifts = 0, was = false;
  for (let i = 0; i < 14; i++) { at.e = i % 2 ? [90, 130] : null; W.run(1, () => { const up = W.up(); if (up && !was) lifts++; was = up; }); }
  assert.equal(lifts, 0, 'he waits for a clear moment');
});

test('The net taken when he comes back to it: he takes his place, waits with his hands free, and keeps it whoever comes in behind him', () => {
  const W = scene(.75), { s, u, to, at } = W, say = (from, to) => s.transmit({ from, to, type: 'SITREP', priority: 'priority', text: 'THIS IS GAT ONE. IN POSITION, HOLDING HERE. OVER.' });
  W.run(8, () => !u.hands); W.rec = say(u, to); W.run(4, () => W.up() && W.rec.time < s.time - .3);
  at.e = [90, 130]; W.run(4, () => !W.up()); assert.ok(!W.said(), 'the call put off'); W.run(2); at.e = null; W.e.alive = false;
  const net = W.rec.net, B = s.netBusy, zero = { id: 'zero', station: true, alive: true, team: 0, callsign: 'ZERO' };          // somebody else is on it for the next five seconds
  const other = s.transmit({ from: zero, to: null, net, type: 'TRAFFIC', priority: 'priority', text: 'ALL STATIONS, THIS IS ZERO. MOVE NOW TO THE LINE. OUT.' }), clear = other.time + other.seconds;
  assert.ok(W.run(4, () => B[net].until > clear + 1), 'he takes the next place on it'); assert.ok(!W.up(), 'and does not stand there with the handset at his ear');
  const his = B[net].until - W.rec.seconds; say(to, u); assert.ok(B[net].until > his + W.rec.seconds + 1, 'another man comes in behind him');
  assert.ok(W.run(12, W.up)); const lift = s.time; assert.ok(W.run(16, W.said), 'he says it');
  assert.ok(Math.abs(W.rec.time - his) < .4 && W.rec.time - lift < 2, 'in his own place, the handset up in time for it: ' + (W.rec.time - lift).toFixed(1) + ' s before');
});

test('A call he turns out not to make holds nobody up: the next man has the net when the one on it is done', () => {
  const W = scene(.75), { s, u, to, at } = W, zero = { id: 'zero', station: true, alive: true, team: 0, callsign: 'ZERO' };
  const say = (from, text, type) => s.transmit({ from, to: null, net: 'N1', type: type || 'SITREP', priority: 'priority', text });
  W.run(8, () => !u.hands); at.e = [90, 130]; assert.ok(W.run(4, () => u.seen.includes(W.e.id)), 'he sees him'); W.run(.4);
  const other = say(zero, 'ALL STATIONS, THIS IS ZERO. MOVE NOW TO THE LINE. OUT.'), clear = other.time + other.seconds;
  assert.equal(say(u, 'THIS IS GAT ONE. ENEMY INFANTRY SEEN TO THE EAST. OUT.', 'WORD'), null, 'with a man coming at him he does not pass the word now');
  W.rec = say(to, 'THIS IS GAT TWO. ALL UP AND READY HERE. OVER.'); assert.ok(W.rec, 'the next man asks for the net');
  assert.ok(W.run(16, W.said), 'and is heard'); assert.ok(W.rec.time - clear < .6, (W.rec.time - clear).toFixed(1) + ' s after the net is clear');
});

test('A weapon on the mate beside him leaves him less time than one as far to the other side of him; a man who looks away, all he needs', () => {
  const T = {};
  for (const on of ['mate', 'aside', 'none']) {
    const W = scene(.75), { at, u } = W; at.mate = [72, 150]; W.talking(); at.on = on; at.e = [124, 130];
    assert.ok(W.run(4, () => u.seen.includes(W.e.id)), 'he sees him'); W.run(.4); T[on] = u._handset.T;
    if (on === 'mate') assert.equal(u._handset.mate, W.mate.id, 'he knows whom it is on');
    if (on === 'none') assert.ok(W.run(12, W.said), 'he talks on'); else assert.ok(W.run(3, () => !W.up()), 'he puts it down');
  }
  assert.ok(T.mate < T.aside * .95 && T.aside < T.none, 'the time he has: ' + ['mate', 'aside', 'none'].map((k) => T[k].toFixed(1) + ' s').join(', '));
});

test('The player\'s own man is left to the player, and a side without the mark talks on', () => {
  const W = scene(.75), { at, u } = W; W.talking(); u.possessed = true; const h = u.hands; at.e = [90, 130];
  assert.ok(!W.run(2.5, () => u.hands !== h || h.yielded), 'his handset is his own');
  const was = HD.on; HD.on = false;
  try { const V = scene(.75); V.talking(); V.at.e = [105, 130]; assert.ok(V.run(12, V.said), 'without it he talks on'); } finally { HD.on = was; }
});

test('A marksman alone at a window, four men coming in on him: he fights first, and reports when he can', () => {
  const X = 20, Y = 40, doc = { format: 'cinderline-map', v: 1, id: 'window', name: 'A window', base: { how: 'open', w: 150, h: 80, edge: 'open' },
    items: [{ id: 'room', t: 'wall', p: [[X - 5, Y - 3], [X, Y - 3], [X, Y + 3], [X - 5, Y + 3]], closed: true, stuff: 'brick', h: 2.8, th: .4, open: [{ how: 'window', s: 8, w: 1.4, sill: .95, head: 2.1 }, { how: 'door', s: 13.5, w: 1, top: 2.1 }] },
      { id: 'him', t: 'men', side: 0, who: 'marksman', n: 1, x: X - 1.2, y: Y, yaw: 0, job: { how: 'hold' } }, { id: 'four', t: 'men', side: 1, who: 'rifles', n: 4, x: X + 90, y: Y + 2, yaw: Math.PI, job: { how: 'seek' } }],
    sides: [{ grade: 'regular', men: 0 }, { grade: 'regular', men: 0 }], rule: { how: 'last' } };
  let said = 0; S.sidePictureModel.spoken.on = true;
  for (const seed of [2, 3]) {
    S.settings = { ...JSON.parse(JSON.stringify(FIRST)), ...S.mapLaunch(S.mapClean(doc)), aiProfile: 'tactical' };
    const s = new S(seed); s.setAutoplay(true); const u = s.units.find((v) => v.team === 0); let first = null, danger = 0, lifts = 0, was = null;
    for (let i = 0; i < 45 * 30 && !s.result && u.alive; i++) {
      s.step(DT); if (first == null && u.shotAt > 0) first = s.time;
      const h = u.hands && u.hands.act === 'radio' ? u.hands : null; if (h && h !== was) lifts++; was = h; if (h && s.time < 20 && s.contactThreat(u, undefined, true)) danger += DT;
    }
    said += s.radioLog.filter((r) => r.from === u.id && r._made != null && !r.cut && isFinite(r.time) && r.time + r.seconds < s.time).length;
    console.log('  seed ' + seed + ': first shot at ' + (first == null ? 'never' : first.toFixed(1) + ' s') + ', ' + danger.toFixed(1) + ' s of the first twenty talking with a danger in view, the handset lifted ' + lifts + ' times in ' + s.time.toFixed(0) + ' s');
    assert.ok(first != null && first < 12, 'he fires while they are still far off'); assert.ok(danger < 8, 'he is not on the radio through it'); assert.ok(lifts <= 7, 'nor up and down');
  }
  assert.ok(said > 0, 'and his report goes out');
});
console.log(n + ' passed');
