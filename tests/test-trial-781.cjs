/* The trial 7.81: men and Foundry frames on one course, through the battle's own systems. Shape and direction only.
   - the course runs to its end: every man and frame empties the pistol at the 100 m figure until it is dry, its slide held
     open; the S7 throws the empty pistol furthest, sprints fastest and carries furthest
   - the run: a man's foot is stopped by the ration carton and he trips; the S7's foot kicks it on (the meeting law's foot);
     a frame sends the full drum further than a man does
   - the charge: the same burst's wind gives a frame a fraction of a man's speed (its own mass and size)
   - the yard: two men in the walled yard find each other and fight, nobody puts up an aid tent; a frame in the yard boxes
     with its bare hands (no rifle given back), and the S7 beats a trained man
   node tests/test-trial-781.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, DT = 1 / 30;
let n = 0; const test = (name, fn) => { fn(); console.log('PASS ' + name); n++; };

S.settings = S.trialSettings();
const s = new S(1); s.setAutoplay && s.setAutoplay(false);
const T = s.trial;
for (let k = 0; k < 30 * 900 && !T.done; k++) s.step(DT);
const B = T.book, by = (st, who) => B[st].find(r => r.who === who);

test('the course runs to its end; every one empties the pistol at 100 m, slide held open; the S7 throws, runs and carries furthest', () => {
  assert.ok(T.done, 'the course did not finish');
  for (const r of B.pistol) { assert.equal(r.fired, 15, r.label + ' fired ' + r.fired); assert.equal(r.slide, 'held open', r.label); assert.ok(r.screen > 0, r.label + ' put nothing on his screen'); }
  const m = by('throw', 'meridian'), f = by('throw', 'S7');
  assert.ok(f.land > 2 * m.land, 'the S7 threw ' + f.land + ' m, the man ' + m.land);
  /* (The throw 7.205) thrown for distance at the angle his own throw carries furthest at through the air (throwing.ts: a
     faster throw lower, as a thrower's arc is), well under 45 degrees for a man's pistol */
  for (const r of B.throw) assert.ok(r.angle >= 10 && r.angle <= 46, r.label + ' threw at ' + r.angle + ' degrees');
  assert.ok(by('sprint', 'S7').t100 < by('sprint', 'meridian').t100, 'the S7 was not the faster over 100 m');
  for (const k of ['sandbag', 'crate']) assert.ok(by(k, 'S7').dist > by(k, 'meridian').dist, 'the S7 did not carry the ' + k + ' furthest');
});

test('the run: the carton stops a man\'s foot and kicks on from the S7\'s; a frame sends the full drum further', () => {
  const m = by('run', 'meridian'), f = by('run', 'S7');
  const cm = m.meet.find(x => x.kind === 'carton'), cf = f.meet.find(x => x.kind === 'carton');
  assert.ok(cm.moved > 0.2 && cf.moved > cm.moved, 'the carton moved ' + cm.moved + ' m for the man, ' + cf.moved + ' for the S7');
  assert.ok(cm.vout < cm.vin / 2, 'the man ran on through the carton at ' + cm.vout + ' m/s');
  assert.ok(cf.vout > cf.vin * 0.8, 'the S7 was checked by the carton (' + cf.vin + ' > ' + cf.vout + ')');
  const dm = m.meet.find(x => x.kind === 'drum'), df = f.meet.find(x => x.kind === 'drum');
  assert.ok(df.moved > dm.moved, 'the drum moved ' + df.moved + ' m for the S7, ' + dm.moved + ' for the man');
});

test('the charge: the same wind gives a frame a fraction of a man\'s speed', () => {
  const m = by('charge', 'meridian'), f = by('charge', 'S7');
  assert.ok(Math.abs(m.kPa - f.kPa) < 0.1 * m.kPa, 'not the same burst: ' + m.kPa + ' and ' + f.kPa + ' kPa');
  assert.ok(f.wind < m.wind / 2.5, 'the S7 got ' + f.wind + ' m/s of wind, the man ' + m.wind);
  assert.equal(m.wall, 'met it', 'the man was not put into the wall');
});

test('the yard: men find each other and fight with no aid tent; a frame boxes bare-handed and the S7 beats a man', () => {
  const man = { side: 'army', weapon: 'fist', skill: 'trained', nerve: 'steady' };
  S.settings = { mode: 'skirmish', scenario: 'duel', duelArms: 'yard', timeOfDay: 'day', environment: 'barren', duelYard: { a: man, b: Object.assign({}, man), slow: 1 } };
  const y = new S(2); y.setAutoplay(true);
  let tent = false;
  for (let k = 0; k < 30 * 90 && !y.result; k++) { y.step(DT); if (y.units.some(u => /aid tent/.test(u.intent || ''))) tent = true; }
  assert.ok(!tent, 'a man went to put up the aid tent in the yard');
  assert.ok(y.meleeLog.events.some(e => e.kind === 'contact' && e.out === 'landed'), 'nobody landed a blow in 90 s');
  S.settings = S.trialBoutSettings(T.snaps[0], 7, false);
  const r = new S(1); r.setAutoplay(true);
  for (let k = 0; k < 30 * 90 && !r.result; k++) r.step(DT);
  const b = r.trialBoutReport(), fr = r.units[1];
  assert.ok(fr.mech && fr.series === 7 && fr.noFirearm && !(fr.rounds > 0), 'the yard\'s S7 was given a gun');
  assert.ok(b.bBlows.landed >= 2, 'the S7 landed ' + b.bBlows.landed + ' blows');
  assert.ok(b.aAfter !== 'on his feet' && b.bAfter === 'on his feet', 'the man ' + b.aAfter + ', the S7 ' + b.bAfter);
});

console.log(n + ' passed');
