/* In turn 7.412: the line on a radio net (hands.ts layLine). Shapes and directions:
   - three men ask while a fourth is talking: each is heard, in the order they asked, a breath after the one before,
     though the battle's log has moved on past them all, as it does in seconds in a big battle
   - a more pressing call goes in after the one on the air and ahead of a less pressing one that waits, over nobody
   - the man talking is cut off: the next lifts his handset at once
   - the next man's hands are full when his gap comes: the one behind him has it, and he goes after
   - a man waiting for his gap leaves a chore that would make him miss it, unless he has nothing in his rifle
   - a man who gives up his slot does not call the net clear while another is talking on it
   - somebody shouting is not on the air: a caller with a place does not wait for him, but for his own shout he does
   - the player's own man does not lift the handset by himself for what he had to say
   node tests/test-inturn-7412.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FIRST = JSON.parse(JSON.stringify(S.settings || {})), DT = 1 / 30;
let n = 0, bad = 0; function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]); } }

/* Five men with sets, out of each other's hearing, with nobody to fight and a net to themselves. */
function scene() {
  S.sidePictureModel.spoken.on = false; S.kitUseModel.topUp = false;          // no brief on the net, and no pouches filled from a pack
  S.settings = { ...JSON.parse(JSON.stringify(FIRST)), aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 2,
    scenario: 'none', compactLayout: '', mapSize: 260, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', trees: 'none' };
  const s = new S(7); s.setAutoplay(false); s.step(DT);
  const men = s.units.filter((v) => v.team === 0 && v.alive && !v.vehicle && v.weapon === 'RIFLE').slice(0, 5);
  for (const v of s.units) if (!men.includes(v)) v.alive = false;
  s.objects = []; s.trees = []; s.foliage = []; s.rebuildSpatial();
  for (const v of men) v.radio = true;
  s.radioLog.length = 0; s.netBusy = {};          // nobody is in the middle of saying anything
  const ask = s.transmit; s.transmit = () => null;          // the calls are the test's: the men make none of their own
  const W = { s, men };
  W.step = () => { men.forEach((v, i) => { v.x = 30 + 45 * i; v.y = 130; v.path = []; v._vx = v._vy = 0; v.suppression = 0; }); s.step(DT); };
  W.run = (secs, f) => { for (let i = 0; i < secs * 30; i++) { W.step(); if (f && f()) return true; } return false; };
  W.say = (i, words, priority, type) => ask.call(s, { from: men[i], to: null, net: 'N1', type: type || 'TRAFFIC', priority: priority || 'priority', text: Array.from({ length: words }, (_, k) => 'WORD' + i + k).join(' ') });
  W.said = (r) => isFinite(r.time) && !r.cut && !r.dropped && r.time + r.seconds <= s.time + 1e-6;
  W.waits = (r) => r.time === Infinity && !r.dropped && !r.cut;
  W.run(12, () => s.time > 2 && men.every((v) => !v.hands && !(v._radioPend && v._radioPend.length)));
  return W;
}
const end = (r) => S.airEnd(r), apart = (...R) => { const Q = [...R].sort((a, b) => a.time - b.time); for (let i = 1; i < Q.length; i++) assert.ok(Q[i].time > end(Q[i - 1]), 'nobody talks over anybody: ' + Q.map((r) => r.time.toFixed(1) + '-' + end(r).toFixed(1)).join(', ')); };

test('Three ask while a fourth is talking: each is heard, in the order they asked, a breath after the one before', () => {
  const W = scene(), R = [W.say(0, 4)]; W.run(.2); for (const i of [1, 2, 3]) { R.push(W.say(i, 4)); W.run(.1); }
  assert.ok(R.every(Boolean) && W.waits(R[2]) && W.waits(R[3]) && !W.men[2].hands, 'they wait, and with their hands free');
  W.s.radioLog.length = 0;          // the log keeps a battle's last 240 lines: with eight hundred men that is nine seconds
  W.run(14, () => R.every(W.said));
  assert.ok(R.every(W.said), 'heard: ' + R.map((r) => W.said(r) ? 'yes' : r.dropped ? 'dropped' : 'no').join(', '));
  for (let i = 1; i < 4; i++) { const g = R[i].time - end(R[i - 1]); assert.ok(g > .2 && g < .6, 'the ' + (i + 1) + 'th comes in ' + g.toFixed(2) + ' s after the one before'); }
});

test('A more pressing call goes in after the one on the air and ahead of the one that waits, over nobody', () => {
  const W = scene(), a = W.say(0, 9); W.run(6, () => a.time < W.s.time && end(a) - W.s.time < 2.6);
  const r = W.say(1, 4, 'routine'); assert.ok(r && W.waits(r), 'a routine call waits'); W.run(.1);
  const p = W.say(2, 1); assert.ok(p, 'and a priority call is asked for');
  W.run(10, () => W.said(p) && W.said(r)); assert.ok(W.said(a) && W.said(p) && W.said(r), 'all three are heard');
  apart(a, p, r); assert.ok(p.time < r.time, 'the pressing one first');
});

test('The man talking is cut off: the next lifts his handset at once', () => {
  const W = scene(), a = W.say(0, 18); W.run(4, () => a.time < W.s.time - .5);
  const b = W.say(1, 4), left = end(a) - W.s.time; assert.ok(b && W.waits(b) && left > 4, 'the next has ' + left.toFixed(1) + ' s to wait');
  W.run(.3); W.men[0].alive = false; const t = W.s.time; W.run(9, () => W.said(b));
  assert.ok(W.said(b) && b.time - t < 1.8, 'he is talking ' + (b.time - t).toFixed(1) + ' s after the other fell');
});

test('His hands are full when his gap comes: the man behind him has it, and he goes after', () => {
  const W = scene(), a = W.say(0, 5); W.run(.2); const b = W.say(1, 3); W.run(.1); const c = W.say(2, 3); assert.ok(b && c && W.waits(b) && W.waits(c));
  W.run(6, () => a.time < W.s.time && end(a) - W.s.time < 1.4); const u = W.men[1]; u.rounds = 0; u.cooldown = 0; W.s.reloadWeapon(u); assert.equal(u.hands && u.hands.act, 'reload');
  W.run(12, () => W.said(b) && W.said(c)); assert.ok(W.said(c) && W.said(b), 'both are heard: ' + [b, c].map((r) => W.said(r) ? 'yes' : r.dropped ? 'dropped' : 'no').join(', '));
  apart(a, b, c); assert.ok(c.time < b.time && c.time - end(a) < 2, 'the one behind him ' + (c.time - end(a)).toFixed(1) + ' s after the net fell silent');
});

test('A man waiting for his gap leaves a chore that would make him miss it, unless he has nothing in his rifle', () => {
  const W = scene(), u = W.men[1], a = W.say(0, 12); W.run(.2); const b = W.say(1, 3); assert.ok(a && b && W.waits(b));
  const fill = () => W.s.handsPlanT(u, 'topUp', { n: 3, off: true, on: true, own: 3, rounds: 30 }); assert.ok(fill() > end(a) - W.s.time, 'filling his pouches takes ' + fill().toFixed(1) + ' s');
  const was = u.rounds; assert.equal(W.s.handsStart(u, 'topUp', { n: 3, off: true, on: true, own: 3, rounds: 30 }), 0, 'it can wait'); u.rounds = 0;
  assert.ok(W.s.handsStart(u, 'topUp', { n: 3, off: true, on: true, own: 3, rounds: 30 }) > 0, 'with nothing in his rifle it cannot'); u.rounds = was;
});

test('A man who gives up his slot does not call the net clear while another is talking on it', () => {
  const W = scene(), a = W.say(0, 18, 'routine'); W.run(3, () => a.time < W.s.time - .3); const b = W.say(1, 6), u = W.men[1]; assert.ok(a && b);
  W.run(2, () => b.time < W.s.time); u.rounds = 0; u.cooldown = 0; W.s.reloadWeapon(u); assert.equal(u.hands && u.hands.act, 'reload', 'he breaks in, and has to change his magazine');
  assert.ok(Math.abs(W.s.netBusy.N1.until - end(a)) < .05, 'the net is busy till the first man is done, not free: ' + (W.s.netBusy.N1.until - W.s.time).toFixed(1) + ' s');
});

test('Somebody shouting is not on the air: a caller does not wait for him, but for his own shout he does', () => {
  const W = scene(), a = W.say(0, 14, null, 'SHOUT'), b = W.say(1, 3), t = W.s.time; assert.ok(a && b);
  W.run(9, () => W.said(b)); assert.ok(W.said(b) && b.time - t < 2, 'he is talking ' + (b.time - t).toFixed(1) + ' s after he asked');
  W.run(4, () => W.said(a)); const c = W.say(2, 8, null, 'SHOUT'), d = W.say(2, 3); W.run(9, () => W.said(d));
  assert.ok(W.said(d) && d.time > end(c), 'one mouth: shouting till ' + end(c).toFixed(1) + ', on the radio from ' + d.time.toFixed(1));
});

test('The player\'s own man does not lift the handset by himself for what he had to say', () => {
  const W = scene(), a = W.say(0, 6); W.run(.2); const b = W.say(1, 3), u = W.men[1]; assert.ok(b && W.waits(b));
  u.possessed = true; assert.ok(!W.run(8, () => u.hands && u.hands.act === 'radio'), 'his hands are left alone'); assert.ok(W.said(a));
});

console.log(n + ' passed' + (bad ? ', ' + bad + ' failed' : '')); if (bad) process.exit(1);
