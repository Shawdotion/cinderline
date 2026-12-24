/* Hands full 7.410: whoever acts on words having been said waits for them to be said, and no longer. A man's hands may be at
   something when he comes to key; then nobody knows yet when his words will be out (comms.ts S.saidAt). Shapes and directions:
   - the post's order: SUNRAY's hands are busy as he comes to answer; the order is his once he has said ROGER, and he passes it on
   - his hands are busy for longer than the net's patience: that answer is never said, so he gives it again, and passes the order on
   - he goes down with the answer unsaid: ZERO has heard nothing, and calls again
   - the controller's call for fire, the same three ways: a brief never said is said again; a leader well away is asked where
     his men are and his answer waited for; nothing is cleared hot until the words are out
   node tests/test-handsfull-7410.cjs */
'use strict';
const path = require('node:path'), assert = require('node:assert/strict'), fs = require('node:fs');
const GAME = process.env.TREE ? path.resolve(process.env.TREE) : path.join(__dirname, '..', 'game');   // the game's folder
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, DT = 1 / 30;
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }

/* His hands at something for so many seconds more (his other gun, whatever he has; the last of it drawn out). */
function busy(s, u, secs) {
  u.hands = null;
  for (const [act, arg] of [['switch', 'secondary'], ['check', {}], ['clear', {}]]) if (s.handsStart(u, act, arg) > 0) break;
  const h = u.hands; assert.ok(h && h.act !== 'radio', 'his hands are at something');
  const more = secs - (h.T1 - s.time), last = h.steps[h.steps.length - 1];
  if (more > 0) { last.T += more; last.t1 += more; h.T1 += more; }
}
const run = (s, secs, f) => { for (let i = 0; i < secs * 30 && !s.result; i++) { s.step(DT); if (f && f()) return true; } return false; };
const ends = (r) => r.time + r.seconds;

/* ZERO's order to the company commander, run to the moment his answer is due. */
function posted() {
  S.settings = { mode: 'skirmish', mapSize: 300, squads: 6, environment: 'woodland', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
    fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', factions: ['coalition', 'federation'] };
  const s = new S(7); s.setAutoplay(true); run(s, 3);
  for (const u of s.units) if (u.team === 1) u.alive = false;          // nobody to fight: it is his hands that are asked about
  const cdr = s.companyCommander(0), key = Object.keys(s.commandNet.squads).find((k) => s.commandNet.squads[k].team === 0 && s.commandNet.squads[k].leader !== cdr.id);
  s.result = null; s.finish = () => {}; s.endBattle = () => {};
  const o = s.postOrder(0, key, 'move', { x: cdr.x + 40, y: cdr.y - 30 });
  assert.ok(run(s, 20, () => o.callEnds >= 0 && s.time > o.callEnds + .4), 'ZERO has called');
  const acks = () => s.radioLog.filter((r) => r.net === 'BATTALION' && r.type === 'ACK');
  return { s, cdr, o, acks, sent: (secs) => run(s, secs, () => o.state !== 'calling' && o.state !== 'answered') };
}

test('SUNRAY\'s hands are busy as he comes to answer: the order is his when he has said so, and he passes it on', () => {
  const { s, cdr, o, acks, sent } = posted(); busy(s, cdr, 3); const free = cdr.hands.T1;
  assert.ok(sent(40), 'passed on, not left ' + o.state); assert.ok(o.sent > 0 && o.state === 'sent' || o.state === 'wilco', o.state + ' ' + o.why);
  const a = acks(); assert.equal(a.length, 1, 'one answer'); assert.ok(a[0].time >= free, 'given when his hands were free');
  assert.equal(o.answered, a[0].time); assert.ok(o.sent >= ends(a[0]) + S.postModel.think - 1e-6, 'and his few seconds are from the end of it'); assert.equal(o.calls, 1, 'ZERO had no need to call again');
});

test('Busy for longer than the net\'s patience: that answer is never said, so he gives it again', () => {
  const { s, cdr, o, acks, sent } = posted(); busy(s, cdr, 14);
  assert.ok(sent(60), 'passed on, not left ' + o.state); assert.ok(o.sent > 0, o.state + ' ' + o.why);
  const a = acks(); assert.ok(a.length >= 2 && a[0].dropped && isFinite(a[a.length - 1].time), 'the first dropped, the last said'); assert.ok(o.sent > ends(a[a.length - 1]));
});

test('He goes down with the answer unsaid: ZERO has heard nothing, and calls again', () => {
  const { s, cdr, o, acks } = posted(); busy(s, cdr, 6); run(s, 1);
  assert.equal(o.state, 'calling', 'nothing is answered yet'); cdr.alive = false;
  assert.ok(run(s, 40, () => o.calls > 1 || o.ended > 0), 'the order does not hang'); assert.ok(acks()[0].cut, 'his answer was never said');
  assert.ok(o.calls > 1 && o.sent < 0, 'called again, and passed on by nobody: ' + o.state);
});

test('An air controller whose hands are full goes on with his mission, and nothing is taken as said before it is', () => {
  const was = S.lifeModel.on; S.lifeModel.on = false; S.settings = JSON.parse(JSON.stringify(S.pristanSettings({ mission: 'barge', trade: 'seal', seed: 14 })));
  const s = new S(14); s.setAutoplay(true); S.lifeModel.on = was;
  const ctl = s.pristanMan('cct', 'RIFLE', 'BLOCK', { x: 1250, y: 715 }, 3), lead = s.pristanMan('ranger', 'RIFLE', 'BLOCK', { x: 1314, y: 719 }, 4);
  const h = s.rotorMake('dap', 0, { x: 1250, y: 300, h: 45, state: 'HOLDING', callsign: 'BLACK SWORD 1', skill: .8 }); h.hold = { x: 1250, y: 400, r: 250 };
  s.jtacTight(h); s.resetCommandNet(); run(s, 1);
  const from = s.radioLog.length ? s.radioLog[s.radioLog.length - 1].id : -1, said = (re) => s.radioLog.filter((r) => r.id > from && re.test(r.text));
  busy(s, ctl, 12);
  const m = s.jtacCall(ctl, { x: lead.x + 260, y: lead.y, label: 'the lorry on the road' }, {});
  /* 1 the brief: dropped while his hands were full, and said again */
  assert.ok(run(s, 40, () => m.times.briefOut != null && m.times.briefOut <= s.time), 'the brief is given, not left at ' + m.state + ', wait ' + m.wait);
  const b = said(/FIVE LINE/); assert.ok(b.length >= 2 && b[0].dropped, 'the first was never said'); assert.equal(m.times.briefOut, b[b.length - 1].time);
  assert.equal(m.steps.filter((q) => q.step === 'brief' && /1-3/.test(q.text)).length, 1, 'and is not in the account twice');
  /* 2 the leader well away: asked, and his answer waited for */
  assert.ok(run(s, 70, () => m.state === 'clear'), 'past the check of our own men, not left at ' + m.state + ', wait ' + m.wait);
  const ask = said(/CONFIRM YOUR POSITION/).pop(), ans = said(/OF TARGET/).pop();
  assert.ok(ask && ans && ans.from === lead.id && ans.time >= ends(ask), 'he is asked, and then he answers'); assert.equal(m.times.friendlies, ends(ans));
  /* 3 cleared hot: his hands busy again as he comes to say it */
  run(s, 20, () => s.time > m.wait - .2); busy(s, ctl, 4);
  assert.ok(run(s, 30, () => m.state === 'run'), 'handed over, not left at ' + m.state + ', wait ' + m.wait);
  const hot = said(/CLEARED HOT/).pop(); assert.ok(isFinite(hot.time) && m.times.handed >= ends(hot) - 1e-6, 'and only when he had said it');
});
console.log(n + ' checks');
