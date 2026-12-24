/* Press to talk 7.415: three ways to work a radio (hands.ts), by what a man talks through (headset.ts talkKitOf).
   Shapes and directions:
   - who has what: a rich army's leader a headset and a switch on his rifle, the coal towns' a handset, a patrol policeman a
     microphone on his strap
   - by the thumb his hands stay on his rifle; at his chest one is away while he talks, and at a handset for longer; and his
     first word comes sooner in the same order
   - a man who is firing goes on firing while he reports by the thumb, and at a handset he does not
   - talking costs him a quarter of a second on a fresh aim, and only while his own words go out
   - a rifle levelled at him: at 20 m he stops talking however he does it; at 70 m the handset comes down and the thumb talks on
   - a magazine takes his hand from the fore-end, and he says the call again when it is back; with his pistol in his hand he
     talks from his chest
   - he says things in the order they came to him: a shout does not go in front of a call that has its place on the net, and
     when a call is broken off, what he had to shout after it he shouts at once
   - he falls: he is cut off where his words had got to
   - the player's own man does not begin to talk by himself
   - (the drawing) a handset is at his ear and by his lips whichever way he looks, and under the rim of a helmet
   node tests/test-presstotalk-7415.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FIRST = JSON.parse(JSON.stringify(S.settings || {})), DT = 1 / 30, WAYS = ['button', 'chest', 'handset'];
let n = 0, bad = 0; function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]); } }

/* Two of ours with sets, talking through what the army named gives them, and one of theirs who stands where he is put.
   Everybody else is dead. The calls are the test's: the men make none of their own. */
const ARMY = { button: 'coalition', chest: 'legion', handset: 'militia' };
S.talkKitModel.issue.legion = { open: true };          // (that a man of the Fifth may have bought a switch for his rifle is his own affair)
function scene(way, o) {
  o = o || {}; S.sidePictureModel.spoken.on = false; S.kitUseModel.topUp = false;
  S.settings = { ...JSON.parse(JSON.stringify(FIRST)), aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 2,
    scenario: 'none', compactLayout: '', mapSize: 260, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', trees: 'none' };
  const s = new S(o.seed || 7); s.setAutoplay(false); s.step(DT);
  const [u, to] = s.units.filter((v) => v.team === 0 && v.alive && !v.vehicle && v.weapon === 'RIFLE'); u.radio = to.radio = true;
  const e = s.units.find((v) => v.team === 1 && v.weapon === 'RIFLE' && !v.vehicle), whole = JSON.stringify(e.vitals);
  for (const v of s.units) if (v !== u && v !== to && v !== e) v.alive = false;
  s.objects = []; s.trees = []; s.foliage = []; s.rebuildSpatial(); s.radioLog.length = 0; s.netBusy = {};
  const p = s.ensurePerson(u), k = o.skill || .6; for (const q in p.skills) p.skills[q] = k; p.training = k; p.stress = 0; if (p.quirks) p.quirks.length = 0;
  for (const v of [u, to]) { v.kitArmy = ARMY[way]; v._ears = null; }
  const ask = s.transmit; s.transmit = () => null;
  const W = { s, u, to, e, far: 0, on: false };          // far: how far off the other man stands (0: gone); on: his weapon on him
  W.step = () => {
    for (const [v, x, y] of [[u, 60, 130], [to, 20, 40], [e, W.far ? 60 + W.far : 250, W.far ? 130 : 10]]) { v.x = x; v.y = y; v.path = []; v._vx = v._vy = 0; v.suppression = 0; }
    e.vitals = JSON.parse(whole); e.wounds.length = 0; e.hp = 100; e.alive = true; e.incapacitated = false; e.downUntil = 0; e.fallen = null;
    e.posture = 'stand'; e.cooldown = to.cooldown = 9; e.shotAt = undefined; e.raise = W.on ? 1 : 0; e.facing = e.angle = W.on ? Math.PI : Math.PI / 2; to.facing = to.angle = -2;
    if (u.rounds > 0 && u.rounds < 6) u.rounds = 30;
    s.step(DT);
  };
  W.run = (secs, f) => { for (let i = 0; i < secs * 30; i++) { W.step(); if (f && f()) return true; } return false; };
  W.say = (words, type) => W.rec = ask.call(s, { from: u, to, type: type || 'SITREP', priority: 'priority', text: 'THIS IS GAT ONE. ' + Array.from({ length: words }, (_, i) => 'WORD' + i).join(' ') });
  W.tell = (words) => ask.call(s, { from: to, to: u, type: 'SITREP', priority: 'priority', text: Array.from({ length: words }, (_, i) => 'WORD' + i).join(' ') });
  W.shout = (text) => ask.call(s, { from: u, to, type: 'SHOUT', priority: 'priority', text });
  W.said = (r) => { r = r || W.rec; return isFinite(r.time) && !r.cut && !r.dropped && r.time + r.seconds <= s.time + 1e-6; };
  W.airing = () => isFinite(W.rec.time) && !W.rec.cut && W.rec.time <= s.time && s.time < W.rec.time + W.rec.seconds;
  W.hand = () => !!(u.hands && u.hands.act === 'radio');
  W.run(9, () => s.time > 2 && !u.hands);
  return W;
}

test('Who talks through what: by what his army gives him', () => {
  const { s, u } = scene('button'), K = (army, police) => { u.kitArmy = army; u.police = police; u._ears = null; return S.talkKitOf(u, s); };
  const rich = K('coalition'), poor = K('militia'), patrol = K(null, 'patrol'); u.police = undefined;
  assert.ok(rich.headset && rich.rifle, 'the Compact\'s leader has a headset, and its switch on his rifle');
  assert.ok(!poor.headset && !poor.rifle && !poor.strap, 'the coal towns\' has a handset'); assert.ok(patrol.strap && !patrol.headset, 'the patrolman a microphone on his strap');
  const own = u.radio; u.radio = false; assert.ok(!K('coalition').headset, 'and a man without a radio has nothing to talk through'); u.radio = own;
  S.talkKitModel.on = false; try { assert.ok(!K('coalition').headset, 'switched off, everybody has a handset'); } finally { S.talkKitModel.on = true; }
});

test('By the thumb his hands stay on his rifle; at his chest one is away while he talks, and at a handset for longer', () => {
  const lead = {}, away = {}, air = {};
  for (const way of WAYS) {
    const W = scene(way), t0 = W.s.time; let hand = 0; assert.ok(W.say(9), 'he is asked for a call');
    W.run(16, () => { if (W.u.hands) hand += DT; return W.said() && !W.u.hands; }); assert.ok(W.said(), way + ': he says it'); lead[way] = W.rec.time - t0; away[way] = hand; air[way] = W.rec.seconds;
  }
  console.log('     ' + WAYS.map((w) => w + ': first word after ' + lead[w].toFixed(2) + ' s, a hand away ' + away[w].toFixed(1) + ' s for ' + air[w].toFixed(1) + ' s of words').join('; '));
  assert.equal(away.button, 0, 'by the thumb neither hand leaves the rifle'); assert.ok(away.chest > air.chest && away.handset > away.chest + .5, 'the hand at his chest, and the handset');
  assert.ok(lead.button < lead.chest && lead.chest < lead.handset - .3, 'and the thumb is the quickest to the first word');
});

test('A man who is firing goes on firing while he reports by the thumb, and at a handset he does not', () => {
  const shots = { button: 0, handset: 0 }, words = { button: 0, handset: 0 };
  for (const way of ['button', 'handset']) for (const seed of [7, 8, 9]) {
    const W = scene(way, { seed }), u = W.u; W.far = 75; let r = u.rounds; assert.ok(W.run(20, () => u.rounds < r), 'he opens fire'); W.say(12); r = u.rounds;
    W.run(14, () => { if (W.airing()) { words[way] += DT; if (u.rounds < r) shots[way] += r - u.rounds; } r = u.rounds; return W.said(); });
  }
  console.log('     by the thumb ' + shots.button + ' rounds in ' + words.button.toFixed(0) + ' s of his own words, by handset ' + shots.handset + ' in ' + words.handset.toFixed(0));
  assert.ok(words.button > 10, 'he says it'); assert.ok(shots.button > 0, 'and fires as he says it'); assert.equal(shots.handset, 0, 'with one hand he does not');
});

test('Talking costs him a quarter of a second on a fresh aim, and only while his own words go out', () => {
  const W = scene('button'), { s, u, e } = W, w = S.weaponProfiles[u.weaponId], aim = () => s.aimTime(u, e, w, 60);
  const cost = () => { const T = u._talk, a = aim(); u._talk = null; const b = aim(); u._talk = T; return a - b; };          // the same man at the same instant, talking and not
  W.say(9); assert.ok(u._talk && cost() === 0, 'with his thumb on its way there, nothing');
  assert.ok(W.run(3, W.airing)); assert.ok(Math.abs(cost() - .25) < 1e-9, 'while he talks: ' + cost().toFixed(2) + ' s');
  assert.ok(W.run(12, W.said)); W.step(); assert.equal(cost(), 0, 'and nothing after');
});

test('A rifle levelled at him: near by he stops talking however he does it; at 70 m the handset comes down and the thumb talks on', () => {
  const end = {};
  for (const way of WAYS) for (const far of [20, 70]) {
    const W = scene(way); W.say(9); assert.ok(W.run(4, W.airing)); W.run(.5); W.far = far; W.on = true;
    W.run(12, () => W.said() || !isFinite(W.rec.time)); end[way + far] = W.said(); if (!W.said()) assert.ok(W.rec._off != null && !W.u._talk, way + ' at ' + far + ' m: the call is put off');
  }
  assert.ok(!end.button20 && !end.chest20 && !end.handset20, 'at 20 m each of them stops'); assert.ok(!end.chest70 && !end.handset70, 'at 70 m the two with a hand at it do');
  assert.ok(end.button70, 'and the one with his hands on his rifle talks on');
});

test('A magazine takes his hand from the fore-end, and he says it again when it is back; with his pistol in his hand he talks from his chest', () => {
  const W = scene('button'), { s, u } = W; W.say(9); assert.ok(W.run(3, W.airing) && u._talk, 'he is talking'); u.rounds = 0; u.cooldown = 0; s.reloadWeapon(u);
  assert.equal(u.hands && u.hands.act, 'reload'); assert.ok(!u._talk && !isFinite(W.rec.time), 'his thumb is off the switch, and the call not said');
  assert.ok(W.run(20, () => W.said()), 'he says it after'); assert.ok(u.rounds > 0, 'the magazine in first');
  const V = scene('button'); V.s._handsInstant = true; V.s.switchWeapon(V.u, 'secondary'); V.s._handsInstant = false; assert.equal(V.u.activeSlot, 'secondary', 'his pistol is in his hand');
  V.say(6); assert.ok(V.hand() && V.u.hands.way === 'chest', 'his hand goes to his chest'); assert.ok(V.run(12, V.said));
});

test('He says things in the order they came to him, and a call broken off does not hold up a shout', () => {
  const W = scene('button'), { s, u } = W, theirs = W.tell(6), mine = W.say(8); assert.ok(theirs && mine && !isFinite(mine.time) && mine._place > s.time + 1.5, 'his call waits for the net');
  W.run(1); const place = mine._place, first = W.shout('MOVE UP TO THE NEXT HOUSE AND HOLD THERE!'); assert.ok(first.seconds > place - s.time, 'too long to shout before his turn comes');
  assert.ok(Math.abs(mine._place - place) < 1e-9 && first.time >= place + mine.seconds, 'the call keeps its place, and he shouts after it');
  assert.ok(W.run(6, W.airing), 'his call goes out'); W.run(1); const was = first.time; u.rounds = 0; u.cooldown = 0; s.reloadWeapon(u);
  assert.ok(!isFinite(mine.time) && Math.abs(first.time - s.time) < .05, 'his thumb is off the switch, and he shouts at once: ' + (was - s.time).toFixed(1) + ' s sooner than he would have');
  assert.ok(W.run(25, () => W.said()) && mine.time >= first.time + first.seconds, 'and says the call after it');
});

test('He falls: he is cut off where his words had got to', () => {
  const W = scene('button'); W.say(12); assert.ok(W.run(3, W.airing)); W.run(1); W.u.incapacitated = true; W.s.step(DT); W.s.step(DT);
  assert.ok(!W.u._talk && (W.rec.cut || W.rec.stop), 'nobody hears the rest'); assert.ok(!W.said());
});

test('The player\'s own man does not begin to talk by himself', () => {
  const W = scene('button'), { u, to } = W, first = W.say(6); W.run(.2); const second = W.say(4); assert.ok(first && second);
  W.run(12, () => W.said(first)); const V = scene('button'); V.u.rounds = 0; V.u.cooldown = 0; V.s.reloadWeapon(V.u); const r = V.say(5); assert.ok(r && !isFinite(r.time), 'he has a call to make when his hands are free');
  V.u.possessed = true; assert.ok(!V.run(9, () => V.u._talk), 'he is the player\'s, and waits to be told');
});

test('A handset is at his ear and by his lips whichever way he looks, and under the rim of a helmet', () => {
  for (const f of ['ragdoll.js', 'kit-draw.js']) require(path.join(GAME, f));
  const RD = CinderRagdoll, KD = CinderKitDraw, J = KD.jointsRD(RD.J), W = scene('handset'), { s, u } = W, p = new Float32Array(RD.JOINTS * 3), h = J.head * 3, E = S.headShape.ear;
  W.say(9); assert.ok(W.run(6, W.airing), 'he is talking'); W.run(.5); const held = S.handsPoseAt(s, u, s.time);
  /* its two caps in his head's own frame (m: along his gaze, out to his left, up), his head turned by so much to his right */
  const caps = (turn) => {
    RD.livingPose(p, { x: 10, y: 20, g: 1, facing: 0, posture: 'stand', weapon: 'RIFLE', weaponId: 'm4a1', hands: held, hc: 'act' });
    const f = [Math.cos(turn), Math.sin(turn)], segs = []; globalThis.CinderGL = { headDrawn: () => ({ c: [0, 0, 0], up: [0, 0, 1], fwd: [...f, 0], t: performance.now() }) };
    KD.reachWorld(u, p, J, held, {}); KD.drawAct(u, p, J, { seg: (a, b) => segs.push([0, 1, 2].map((k) => (a[k] + b[k]) / 2 - p[h + k])) }, { item: { kind: 'handset' }, hand: 'L' }, false); delete globalThis.CinderGL;
    const at = (d) => [d[0] * f[0] + d[1] * f[1], d[0] * f[1] - d[1] * f[0], d[2]]; return { ear: at(segs[1]), mouth: at(segs[2]) };
  };
  u.armour = null; u.headgear = 'cap';
  for (const turn of [0, .7, 1.4, -.5]) {
    const c = caps(turn), d = Math.hypot(c.ear[0] - E.x, c.ear[1] - .094, c.ear[2] - E.z); assert.ok(d < .045, 'his head turned ' + turn + ': its earpiece is ' + Math.round(d * 1000) + ' mm from his ear');
    assert.ok(c.mouth[0] > .1 && Math.abs(c.mouth[1]) < .14 && c.mouth[2] < -.1, 'and its other end by his lips');
  }
  caps(-1.2); assert.ok(p[J.elL * 3 + 2] - p[J.shL * 3 + 2] < .1, 'his head hard over to his left, he looks away from it: his elbow stays within a hand\'s breadth of his shoulder\'s height');
  u.armour = { helmet: { limit: 900, cover: .55 } }; u.headgear = 'helmet'; const H = S.helmetOf(u), rim = S.helmetModel.shellOf(H.type, H.k).rim(Math.PI / 2);
  assert.ok(rim < E.z && caps(0).ear[2] + .03 < rim + .005, 'and under a helmet that comes down over his ear');
});

console.log(n + ' passed' + (bad ? ', ' + bad + ' failed' : '')); if (bad) process.exit(1);
