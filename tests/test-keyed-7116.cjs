/* Keyed 7.116: the headset acts of At the consoles 7.106 everywhere a man wears a headset or works a set. A tank's crew on
   their intercom (crew-intercom.ts), the tower's controller at his net and his panel (airbase.ts BY HAND), the men at
   the sets of a place (headset.ts THE MEN AT SETS). Shape and direction, not golden numbers.

   1. THE HAND FIRST: every call a crewman makes is said once his hand has the switch on his cord down, a few tenths of a
      second after it moves; the fire command goes command, identified, fire, on the way.
   2. THE WORDS HOLD THE ROUND: the first round at a new target leaves no sooner than the gunner's "on the way" ends.
   3. MOVE OUT: a tank stood still and given a route does not move until its commander has told its driver to.
   4. FROM CAUSES: a crew with nothing to say and nothing pressing on them do nothing with their hands; a headset worn past
      its man's tolerance, or shifted by a jolt, is settled; nothing else is.
   5. THE TOWER: the controller's call goes out when his switch is down, the crash bell when his press is; an act long
      past its end holds nothing. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, CI = S.crewIntercomModel, HS = S.headsetModel, C = globalThis.CinderCampaign, AB = S.airbaseModel;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const say = (...a) => console.log('     ' + a.join(' '));

/* every headset act started, by whom and when its switch is down */
const ACTS = [];
const hs0 = S.prototype.handsStart;
S.prototype.handsStart = function (u, act, arg) {
  const T = hs0.call(this, u, act, arg);
  if (T > 0 && u && HS.acts[act]) ACTS.push({ t: this.time, act, u: u.id, k: act === 'ptt' ? S.keyedAt(u) : act === 'select' ? S.pressedAt(u) : null });
  return T;
};
/* Two tanks in the open, 180 m apart, the men of the battle far away; neither moves unless the bed lets it */
function bed(seed, opt) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'barren', mode: 'skirmish', mapSize: 900, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none' };
  const s = new S(seed); s.setAutoplay(true);
  for (const u of s.units) { u.x = 20 + (u.id % 20); u.y = 880; u.path = []; }
  const mk = (team, x, y, a) => { const v = s.makeVehicle(team, 'tank', { x, y, angle: a }, (team ? 'red' : 'blue') + '-tank'); v.path = []; s.ensureVehicle(v); s.ensureOccupants && s.ensureOccupants(v); s.ensureMounts && s.ensureMounts(v); return v; };
  const A = mk(0, 250, 250, Math.PI / 2), B = opt && opt.alone ? null : mk(1, 250, 430, -Math.PI / 2);
  return { s, A, B };
}
const step = (s, secs, each) => { for (let i = 0, k = Math.round(secs * 30); i < k; i++) { s.step(1 / 30); if (each && each() === true) break; } };

/* the duel, 20 s: with the intercom, and the same battle the old way (the model off) */
const duel = (on) => {
  CI.on = on; ACTS.length = 0;
  const D = bed(1); let shot = null;
  try { step(D.s, 20, () => { D.A.path = []; if (D.B) D.B.path = []; if (shot == null && D.A.shotAt != null && D.A.shotAt > 1) shot = D.A.shotAt; }); } finally { CI.on = true; }
  return { D, shot, log: D.A.ic ? D.A.ic.log.slice() : [], acts: ACTS.slice() };
};
const OLD = duel(false), NEW = duel(true), LOG = NEW.log;

test('the hand first: each call is said once the speaker has his switch down, and the fire command goes in its order', () => {
  assert.ok(LOG.length >= 4, 'the crew spoke: ' + LOG.length);
  let worst = 0;
  for (const r of LOG) {
    assert.ok(r.from != null, 'a crewman of the battle said it');
    const a = NEW.acts.filter((x) => x.act === 'ptt' && x.u === r.from && x.t <= r.time + 1e-6 && x.k != null && x.k <= r.time + 1e-6).pop();
    assert.ok(a, 'his hand had the switch down before "' + r.text + '"');
    const reach = a.k - a.t; worst = Math.max(worst, reach);
    assert.ok(reach > .25 && reach < 1.5, 'the reach and the press take some tenths of a second: ' + reach.toFixed(2));
  }
  const words = LOG.map((r) => r.text);
  assert.ok(/^GUNNER, \w+, TANK\.$/.test(words[0]) && words[1] === 'IDENTIFIED.' && words[2] === 'FIRE.' && words[3] === 'ON THE WAY.', 'command, identified, fire, on the way: ' + words.join(' | '));
  say(LOG.map((r) => r.time.toFixed(2) + ' ' + r.fromCall + ': ' + r.text).join('; '), '| longest reach', worst.toFixed(2), 's');
});

test('the words hold the round: none leaves before "on the way" is said, though the old way fired once the lay was done', () => {
  const w = LOG.find((r) => r.text === 'ON THE WAY.'), end = w.time + w.seconds;
  assert.ok(OLD.shot != null && OLD.shot < end, 'the old way fired at ' + OLD.shot + ', before the words would have ended at ' + end.toFixed(2));
  assert.ok(NEW.shot == null || NEW.shot >= end - 1 / 30 - 1e-9, 'with the intercom no round before ' + end.toFixed(2) + ': ' + NEW.shot);
  say('the lay done and the old way fired at', OLD.shot.toFixed(2), 's; on the way ended at', end.toFixed(2), 's; round', NEW.shot == null ? 'none by 20 s (the target lost first)' : NEW.shot.toFixed(2));
});

test('move out: a tank stood still and given a route waits for "driver, move out"', () => {
  const M = bed(3, { alone: true }), v = M.A;
  step(M.s, 6, () => { v.path = []; });
  const x0 = v.x, y0 = v.y, t0 = M.s.time;
  v.path = [{ x: 250, y: 280 }, { x: 250, y: 320 }, { x: 250, y: 360 }];
  let said = null, atSaid = null, most = 0;
  step(M.s, 12, () => {
    if (!v.path.length) v.path = [{ x: 250, y: 360 }];
    const r = v.ic && v.ic.log.find((q) => /^DRIVER, (MOVE OUT|BACK UP).$/.test(q.text) && q.time >= t0);
    if (r && said == null && M.s.time >= r.time + r.seconds) { said = r; atSaid = Math.hypot(v.x - x0, v.y - y0); }
    if (said) most = Math.max(most, Math.hypot(v.x - x0, v.y - y0));
  });
  assert.ok(said, 'the commander told the driver');
  /* (the farthest it got: the battle's own orders may send it back to its fire position afterwards) */
  const after = most;
  assert.ok(atSaid < .3, 'still where it stood until the words were done: ' + atSaid.toFixed(2) + ' m');
  assert.ok(after > 2, 'and under way after them: ' + after.toFixed(1) + ' m');
  say('ordered at', (said.time - t0).toFixed(2), 's after the route, said in', said.seconds.toFixed(2), 's; moved', atSaid.toFixed(2), 'm before, then', after.toFixed(1), 'm');
});

test('from causes: hands idle with nothing to say; a worn or a jolted headset settled, and nothing else', () => {
  const Q = bed(5, { alone: true }), v = Q.A;
  step(Q.s, 3, () => { v.path = []; });
  /* every man's headset fresh on his head */
  for (const c of v.crew) if (c.hs) { c.hs.at = Q.s.time; c.hs.shift = false; }
  const from = ACTS.length;
  step(Q.s, 30, () => { v.path = []; });
  const idle = ACTS.slice(from).filter((a) => v.crew.some((c) => c.unitId === a.u));
  assert.equal(idle.length, 0, 'no act without a cause: ' + JSON.stringify(idle));
  /* the gunner's worn past his tolerance: he settles his, nobody else */
  const g = v.crew.find((c) => c.station === 'Gunner'), men = v.crew.filter((c) => !c.passenger && c.unitId != null);
  g.hs.at = Q.s.time - g.hs.tol - 1;
  const from2 = ACTS.length;
  step(Q.s, 4, () => { v.path = []; });
  const worn = ACTS.slice(from2).filter((a) => a.act === 'headset');
  assert.ok(worn.some((a) => a.u === g.unitId), 'the gunner settled his worn headset');
  assert.equal(worn.filter((a) => a.u !== g.unitId).length, 0, 'and nobody else touched his');
  /* a jolt: three g up through the seats for 0.3 s (what the ride feels, aboard.ts feltAt): every man puts his right */
  const f0 = S.prototype.feltAt;
  S.prototype.feltAt = function (w) { const f = f0.apply(this, arguments); if (w === v && f) f.fz += 30; return f; };
  const from3 = ACTS.length;
  try { step(Q.s, .3, () => { v.path = []; if (v._ch) v._ch.asleep = false; }); } finally { S.prototype.feltAt = f0; }
  step(Q.s, 4, () => { v.path = []; });
  const jolted = ACTS.slice(from3).filter((a) => a.act === 'headset');
  assert.ok(men.every((c) => jolted.some((a) => a.u === c.unitId)), 'every man of the crew put his right after the jolt: ' + jolted.length + ' of ' + men.length);
  say('30 s idle: no acts; the worn one settled by its man alone; after a 3 g jolt', jolted.length, 'of', men.length, 'settled');
});

test('the tower: the controller\'s call when his switch is down, the bell when his press is; a stale act holds nothing', () => {
  const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour: 10 });
  const s = new S(4949); s.setAutoplay(true);
  let u = null;
  step(s, 60, () => { u = AB.trial.keyer(s); return !!u && !u.hands && s.time > 1.5; });
  assert.ok(u, 'a controller of the battle\'s at the local position');
  assert.equal(u.headgear, 'headset', 'with his headset on');
  const t0 = s.time;
  AB.trial.say(s, 'ALL STATIONS, CINDERLINE TOWER, RADIO CHECK.');
  step(s, 8, () => (s.radioLog || []).some((r) => /RADIO CHECK/.test(r.text) && r.time <= s.time));
  const r = (s.radioLog || []).find((q) => /RADIO CHECK/.test(q.text));
  const k = ACTS.find((a) => a.act === 'ptt' && a.u === u.id && a.t >= t0 - 1e-9);
  assert.ok(r && k, 'said, by his hand');
  assert.ok(Math.abs(r.time - k.k) < 1e-6 && r.time - k.t > .25, 'its words from his switch down, ' + (r.time - k.t).toFixed(2) + ' s after his hand moved');
  /* the bell */
  step(s, 8, () => !u.hands);
  let rang = null; const t1 = s.time;
  AB.trial.panel(s, 'bell-test', () => { rang = s.time; });
  step(s, 5, () => rang != null);
  const p = ACTS.find((a) => a.act === 'select' && a.u === u.id && a.t >= t1 - 1e-9);
  assert.ok(p && rang != null && rang >= p.k - 1e-9 && rang - p.t > .2, 'the bell when the button is down: ' + (rang - t1).toFixed(2) + ' s');
  /* an act long past its planned end is put down for a call */
  step(s, 8, () => !u.hands);
  s.handsStart(u, 'headset', { side: 'L' }); const h = u.hands; h.steps.forEach((x) => { x.t1 -= 30; x.t0 -= 30; }); h.T1 -= 30;
  const t2 = s.time;
  AB.trial.say(s, 'ALL STATIONS, CINDERLINE TOWER, TIME CHECK.');
  step(s, 8, () => (s.radioLog || []).some((q) => /TIME CHECK/.test(q.text) && q.time <= s.time));
  const r2 = (s.radioLog || []).find((q) => /TIME CHECK/.test(q.text));
  assert.ok(r2 && r2.time - t2 < 3, 'said in ' + (r2 ? (r2.time - t2).toFixed(2) : '-') + ' s past a stale act');
  say('call keyed in', (r.time - k.t).toFixed(2), 's; bell in', (rang - t1).toFixed(2), 's; past a stale act', (r2.time - t2).toFixed(2), 's');
});

console.log(n + ' checks passed');
