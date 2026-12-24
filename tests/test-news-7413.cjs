/* News 7.413: a man reports a contact when it is news to the man he reports to (ai-net.ts). Shapes and directions:
   - five men beside their leader who see one enemy say so once between them, not every few seconds
   - what changes in a way that matters is said: a more dangerous kind, a much nearer man, a man down
   - further off, a report the net would not take has told nobody: nothing of it arrives, and he asks again
   - the less trained he is the more he repeats himself
   - what is said to a mate beside him leaves the net free, and a man has one mouth
   - a situation report is said when the state in it has changed
   - a side without the mark reports by the clock, as before
   node tests/test-news-7413.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FIRST = JSON.parse(JSON.stringify(S.settings || {})), DT = 1 / 30;
let n = 0, bad = 0; function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]); } }

/* A leader, four of his men about him or far off, and two of theirs who stand where they are put, the
   second of them not till he is wanted. Nobody fires. Further off, a wall hides them from the leader. */
function scene(o) {
  o = o || {}; S.sidePictureModel.spoken.on = false; S.kitUseModel.topUp = false;          // no brief on the net, and no pouches filled from a pack
  S.settings = { ...JSON.parse(JSON.stringify(FIRST)), aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 2,
    scenario: 'none', compactLayout: '', mapSize: 260, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', trees: 'none' };
  const s = new S(7); s.setAutoplay(false); s.step(DT); if (o.minds) s.minds = o.minds.map((m) => S.mindParse(m));
  const node = Object.values(s.commandNet.squads).find((q) => q.team === 0), L = s.unitById(node.leader), men = s.units.filter((v) => v.squad === node.key && v !== L && !v.vehicle).slice(0, 4);
  const foes = s.units.filter((v) => v.team === 1 && !v.vehicle && v.weapon === 'RIFLE').slice(0, 2);
  for (const v of s.units) if (v !== L && !men.includes(v) && !foes.includes(v)) v.alive = false;
  s.objects = o.far ? [{ id: 9003, x: 48, y: 126, w: .6, d: 40, h: 4, hp: 9000, maxHp: 9000, material: 'concrete' }] : [];
  s.trees = []; s.foliage = []; s.rebuildSpatial();
  for (const v of [L, ...men]) { v.radio = true; const p = s.ensurePerson(v); for (const k in p.skills) p.skills[k] = o.skill == null ? .9 : o.skill; p.stress = 0; if (p.quirks) p.quirks.length = 0; }
  s.radioLog.length = 0; s.netBusy = {};
  const W = { s, L, men, foes, node, asked: [], at: { L: [40, 130], men: [[46, 122], [46, 127], [46, 133], [46, 138]], foes: [[120, 130], null] } };
  if (o.far) W.at.men = [[110, 40], [10, 10], [10, 14], [10, 18]];
  if (o.far) W.at.foes = [[190, 40], null];
  const T = s.transmit; s.transmit = function (spec) { const r = W.jam ? null : T.apply(this, arguments); if (spec.type === 'CONTACT' && spec.from.team === 0) W.asked.push({ t: s.time, by: spec.from.id, text: spec.text, r }); return r; };
  W.step = () => {
    const put = (v, q) => { v.x = q[0]; v.y = q[1]; v.path = []; v._vx = v._vy = 0; v.suppression = 0; v.cooldown = 9; v.posture = 'stand'; if (v.alive) v.hp = Math.max(v.hp, 90); };
    put(L, W.at.L); men.forEach((v, i) => { put(v, W.at.men[i]); v.facing = v.angle = W.at.foes[0] ? Math.atan2(W.at.foes[0][1] - v.y, W.at.foes[0][0] - v.x) : 0; });
    L.facing = L.angle = o.far ? Math.PI : 0; foes.forEach((v, i) => { if (!W.at.foes[i]) { v.alive = false; return; } put(v, W.at.foes[i]); v.facing = v.angle = 0; });
    s.step(DT);
  };
  W.run = (secs, f) => { for (let i = 0; i < secs * 30; i++) { W.step(); if (f && f()) return true; } return false; };
  return W;
}
const says = (W, re) => W.asked.filter((q) => re.test(q.text)).length;

test('Five men who see one enemy beside their leader report him once, not every few seconds', () => {
  const W = scene(); W.run(24); assert.ok(W.men.filter((v) => (v.seen || []).includes(W.foes[0].id)).length >= 3, 'they see him');
  const old = scene({ minds: ['new -news', 'new -news'] }); old.run(24);
  assert.ok(W.asked.length >= 1 && W.asked.length <= 3, 'reported ' + W.asked.length + ' times'); assert.ok(old.asked.length > 4 * W.asked.length, 'by the clock ' + old.asked.length);
  assert.ok(W.node.reports.some((r) => r.id === W.foes[0].id && W.s.time - r.time < 6), 'and the leader has him all the same, and fresh');
});

test('A change that matters is said: a machine gun, a man at half the distance, a man down', () => {
  const W = scene({ far: true }); W.run(24); const a = W.asked.length; assert.ok(a >= 1, 'he is reported');
  W.at.foes[1] = [190, 44]; W.foes[1].alive = true; W.foes[1].weapon = 'MG'; W.run(24); assert.ok(says(W, /MACHINE GUN/) >= 1, 'the gun beside him: ' + W.asked.slice(a).map((q) => q.text.slice(-60)).join(' | '));
  const b = W.asked.length; W.at.foes = [[122, 60], [124, 64]]; W.run(24); assert.ok(W.asked.length > b, 'much nearer');
  assert.ok(W.node.reports.some((r) => r.id === W.foes[0].id), 'the leader has him'); W.s.incapacitate(W.foes[0], true, 'test'); W.run(24);
  assert.ok(says(W, /TARGET DOWN/) >= 1, 'down'); assert.ok(!W.node.reports.some((r) => r.id === W.foes[0].id), 'and he is off the list');
});

test('A report the net would not take has told nobody: nothing arrives, and he asks again', () => {
  const W = scene({ far: true }); W.jam = true; W.run(14); assert.ok(W.asked.length >= 2, 'he asks again: ' + W.asked.length);
  assert.equal(W.node.reports.length, 0, 'and his leader knows of nobody'); W.jam = false; const k = W.asked.length;
  assert.ok(W.run(24, () => W.node.reports.length > 0), 'till it is said'); const r = W.asked.slice(k).find((q) => q.r).r; assert.ok(S.saidAt(r) <= W.s.time, 'and not before the last word');
});

test('The less trained he is the more he repeats himself', () => {
  const [raw, elite] = [.05, .95].map((skill) => { const W = scene({ skill }); W.run(60); return W.asked.length; });
  assert.ok(raw > elite, 'raw ' + raw + ', elite ' + elite);
});

test('What is said to a mate beside him leaves the net free, and a man has one mouth', () => {
  const W = scene(), { s, L, men } = W; W.at.foes[0] = null; W.run(8, () => s.time > 2 && men.every((v) => !v.hands)); s.radioLog.length = 0; s.netBusy = {}; W.at.men[3] = [200, 200]; W.step();
  const words = 'ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN', a = s.transmit({ from: men[0], to: L, net: 'N1', type: 'TRAFFIC', priority: 'priority', text: words });
  assert.equal(a.kind, 'voice'); assert.ok(!s.netBusy.N1, 'the net is free');
  const b = s.transmit({ from: men[0], to: L, net: 'N1', type: 'TRAFFIC', priority: 'priority', text: 'AND ONE MORE THING' }); assert.ok(b.time > S.airEnd(a), 'his own next words come after');
  const c = s.transmit({ from: men[3], to: L, net: 'N1', type: 'TRAFFIC', priority: 'priority', text: 'ON THE SET' }); assert.equal(c.kind, 'radio'); W.run(6, () => c.time < s.time);
  assert.ok(c.time < S.airEnd(a), 'and a man far off calls while he talks');
});

test('A situation report is said when the state in it has changed', () => {
  const W = scene({ far: true }), { s, L, men } = W, calls = []; W.at.foes[0] = null; const T = s.transmit; s.transmit = function (spec) { if (spec.type === 'SITREP' && spec.from === L) calls.push(spec.text); return T.apply(this, arguments); };
  const say = (r) => { s.sendCommandMessage(L, men[0], 'SITREP', { squad: W.node.key, reports: [], readiness: { men: 5, ammo: 1, pressure: 0, ...r } }); W.run(16); };
  say(); say(); assert.equal(calls.length, 0, 'all well, as they set out'); say({ men: 4 }); assert.equal(calls.length, 1, 'a man fewer'); say({ men: 4 }); assert.equal(calls.length, 1, 'the same again is not said'); say({ men: 4, ammo: .2 }); assert.equal(calls.length, 2, 'nearly out of rounds');
});

console.log(n + ' passed' + (bad ? ', ' + bad + ' failed' : '')); if (bad) process.exit(1);
