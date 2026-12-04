/* Off his feet 7.78: one flight for every body that leaves the ground. Shape and direction only.
   - a burst's wind lifts a man off his feet, turns him toward where he goes, lands him and slides him; down after it
   - thrown into a wall, he meets it (it is not flown through) and comes to rest at its face
   - the lab's hand holds a man up with his feet off the ground and lets him fall: onto his feet from 2 m with a sprain,
     worse from 5 m; flung, he turns and lands flat, worse hurt than let fall from the same height
   - swept, a standing man goes down; an S7 at a run bowls a man into the air; the same burst that throws a man only
     staggers an S7 (its own mass)
   node tests/test-off-778.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, FLY = S.flightModel, DT = 1 / 30;
/* (Breaking trail 7.82) the lab's lane lies under its winter district's own snow (barren, seed 5), in which a runner now
   goes at what the snow lets him (trail.ts): an S7 no longer comes fast enough to bowl a man over. These flights are on
   the ground they were written for; the walk in snow is test-trail's. */
if (S.trailModel) S.trailModel.on = false;
let n = 0; const test = (name, fn) => { fn(); console.log('PASS ' + name); n++; };
function lab() {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', mode: 'sandbox', mapSize: 180, squads: 0,
    armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', drones: 0, factions: ['coalition', 'machines'], trees: 'none' };
  const s = new S(5); s.setAutoplay && s.setAutoplay(false);
  for (let pass = 0; pass < 4; pass++) for (const ob of s.objects.slice()) if (ob.hp > 0 && !ob.editorRemoved && ob.y > 40 && ob.y < 90 && ob.x > 10 && ob.x < 170) s.sandboxApply({ kind: 'erase', x: ob.x, y: ob.y });
  for (let k = 0; k < 2; k++) { s.sandboxApply({ kind: 'RIFLE', x: 150 + k * 2, y: 150, team: 0, rotation: 0, behavior: 'hold' }); s.sandboxApply({ kind: 'RIFLE', x: 155 + k * 2, y: 150, team: 1, rotation: 0, behavior: 'hold' }); }
  s.shoot = function () {};
  return s;
}
function man(s, who, x, y) {
  const team = who === 'man' ? 0 : 1; s.sandboxApply({ kind: 'RIFLE', x, y, team, rotation: 0, behavior: 'hold' });
  const u = s.units.filter(q => q.team === team).at(-1);
  if (who === 'S7') { u.series = 7; u.form = 'frame'; u.mb = null; s.mechBody(u); u.physique = undefined; }
  Object.assign(u, { x, y, path: [], paceOrder: 'walk', posture: 'stand', angle: 0, facing: 0, roe: 'hold' }); return u;
}
const legs = (u, n0) => (u.wounds || []).slice(n0).filter(w => w.region === 'legs').reduce((a, w) => Math.max(a, +w.severity), 0);
const worst = (u, n0) => (u.wounds || []).slice(n0).reduce((a, w) => Math.max(a, +w.severity), 0);

test('a burst lifts a man off his feet, turns him, lands and slides him, and he is down after it', () => {
  const s = lab(), u = man(s, 'man', 60, 60); s.thinkUnit = function (q) { if (q === u) return; };
  for (let i = 0; i < 10; i++) s.step(DT);
  const p = { x: 61.2, y: 60, blastScale: 6, fragments: 0 }, e = s.blastEffectOn(u, p, false);
  s.applyBlastBody(u, p, e, false);
  assert.ok(u.thrown, 'not thrown by a wind of ' + e.velocity.toFixed(2) + ' m/s');
  /* (The trial) landed: the flight's own count, since with the wind on his own mass (blast-throw.js windBody) a short flight
     can land and end inside one step */
  let up = 0, turned = 0, landed = false, down = false; const L0 = FLY.stats.landed;
  for (let k = 0; k < 120; k++) {
    s.step(DT); const t = u.thrown, g = s.heightAt(u.x, u.y) || 0;
    if (t) { up = Math.max(up, t.z - g); turned = Math.max(turned, Math.abs(t.pitch || 0)); if (t.landed) landed = true; }
    if (u.downUntil > s.time) down = true;
  }
  assert.ok(up > 0.05, 'he never left the ground (' + up.toFixed(3) + ' m)');
  assert.ok(turned > 0.3, 'he did not turn over toward where he went (' + turned.toFixed(2) + ' rad)');
  assert.ok((landed || FLY.stats.landed > L0) && !u.thrown, 'he did not land and come to rest');
  assert.ok(down, 'he was not down after it');
  assert.ok(u.x < 60, 'he went toward the burst, not away from it');
});

test('thrown into a wall, he meets it and comes to rest at its face, not through it', () => {
  /* (The trial) the wall within what the wind on his own mass now throws him (0.7 m in the open at 3.3 m/s, where it was
     2 m at 4.3 for a 78 kg man): it stood 2.3 m off and he came to rest short of it */
  const WX = 59.0, s = lab(), u = man(s, 'man', 60, 60); s.sandboxApply({ kind: 'wall', x: WX, y: 60, team: 1, rotation: 90 });
  s.thinkUnit = function (q) { if (q === u) return; };
  for (let i = 0; i < 10; i++) s.step(DT);
  const m0 = FLY.stats.met, p = { x: 61.2, y: 60, blastScale: 6, fragments: 0 };
  s.applyBlastBody(u, p, s.blastEffectOn(u, p, false), false);
  for (let k = 0; k < 120; k++) s.step(DT);
  assert.ok(FLY.stats.met > m0, 'he never met the wall');
  assert.ok(u.x > WX + 0.3, 'he went through the wall to ' + u.x.toFixed(2));
});

test('the hand holds him with his feet off the ground; let fall from 2 m he lands on his feet hurt a little, from 5 m worse; flung, worse still', () => {
  const out = {};
  for (const [key, feet, fling] of [['2m', 2, 0], ['5m', 5, 0], ['flung', 2, 8]]) {
    const s = lab(), u = man(s, 'man', 60, 60); s.thinkUnit = function (q) { if (q === u) return; };
    for (let i = 0; i < 10; i++) s.step(DT);
    const H = s.bodyOf(u).stature, g = s.heightAt(60, 60) || 0, n0 = (u.wounds || []).length;
    for (let i = 0; i < 60; i++) { s.handHold(u, 60, 60, g + feet + .72 * H); s.step(DT); }
    assert.ok(Math.abs(u.thrown.z - g - feet) < 0.15, 'held: his feet at ' + (u.thrown.z - g).toFixed(2) + ' m, the hand had them at ' + feet);
    s.handRelease(u, fling, 0, 0);
    let on = null; for (let k = 0; k < 120; k++) { const t = u.thrown; s.step(DT); if (t && t.landedOn) on = t.landedOn; }
    out[key] = { on, legs: legs(u, n0), worst: worst(u, n0) };
  }
  assert.equal(out['2m'].on, 'feet', 'let fall upright, he did not land on his feet');
  assert.ok(out['2m'].legs > 0 && out['2m'].legs < 0.6, 'from 2 m his legs took ' + out['2m'].legs);
  assert.ok(out['5m'].legs > out['2m'].legs + 0.3, 'from 5 m his legs took ' + out['5m'].legs + ', from 2 m ' + out['2m'].legs);
  assert.ok(out.flung.on === 'trunk' || out.flung.on === 'head', 'flung, he landed on his ' + out.flung.on);
  assert.ok(out.flung.worst >= out['2m'].worst, 'flung he was hurt ' + out.flung.worst + ', let fall ' + out['2m'].worst);
});

test('swept, a standing man goes down; an S7 at a run bowls a man into the air; a burst that throws a man only staggers an S7', () => {
  { const s = lab(), u = man(s, 'man', 60, 60); s.thinkUnit = function (q) { if (q === u) return; };
    for (let i = 0; i < 10; i++) s.step(DT);
    s.sweepLegs(u, 1, 0); let down = false;
    for (let k = 0; k < 40; k++) { s.step(DT); if (u.mbal && (u.mbal.mode === 'falling' || u.mbal.mode === 'down') || u.downUntil > s.time) down = true; }
    assert.ok(down, 'swept, he stayed up'); }
  { const s = lab(), r = man(s, 'S7', 30, 60), w = man(s, 'man', 56, 60); w.angle = Math.PI; w.facing = Math.PI;
    s.thinkUnit = function (q) { if (q === r || q === w) return; };
    for (let i = 0; i < 10; i++) s.step(DT);
    r.paceOrder = 'sprint'; r.pace = 'sprint'; r.goThrough = true; const P = []; for (let k = 1; k <= 60; k++) P.push({ x: 30 + k, y: 60 }); r.path = P;
    let flew = false; for (let k = 0; k < 240; k++) { s.step(DT); if (w.thrown) flew = true; }
    assert.ok(flew, 'the man was not bowled into the air'); }
  { const res = {};
    for (const who of ['man', 'S7']) {
      const s = lab(), u = man(s, who, 60, 60); s.thinkUnit = function (q) { if (q === u) return; };
      for (let i = 0; i < 10; i++) s.step(DT);
      const p = { x: 61.2, y: 60, blastScale: 6, fragments: 0 };
      s.applyBlastBody(u, p, s.blastEffectOn(u, p, false), false);
      let flew = false; for (let k = 0; k < 60; k++) { if (u.thrown) flew = true; s.step(DT); }
      res[who] = { flew, moved: Math.hypot(u.x - 60, u.y - 60) };
    }
    assert.ok(res.man.flew && !res.S7.flew, 'the burst threw the man ' + res.man.flew + ' and the S7 ' + res.S7.flew);
    assert.ok(res.S7.moved > 0.05, 'the S7 was not moved at all by the wind'); }
});

test('a thing to the head is judged as a blow: the melee\'s 300 J, and it turns an unaware head harder than a braced one', () => {
  const TH = S.thingsModel, KO = S.meleeModel.knockout;
  assert.equal(TH.strike.refJ.brain, 300, 'a blow to the head is not the melee\'s 300 J');
  const a = {};
  for (const from of ['behind', 'front']) {
    const s = lab(), u = man(s, 'man', 60, 60); s.thinkUnit = function (q) { if (q === u) return; };
    for (let i = 0; i < 10; i++) s.step(DT);
    const H = s.bodyOf(u).stature, g = s.heightAt(60, 60) || 0, sx = from === 'front' ? 1 : -1; TH.stats.headAlpha = 0;
    s.thingAdd('gun', { x: 60 + sx, y: 60, z: g + .93 * H, yaw: 0, vx: -sx * 10, vy: 0, vz: .15 }, { awake: true });
    for (let k = 0; k < 20; k++) s.step(DT);
    a[from] = TH.stats.headAlpha;
  }
  assert.ok(a.behind > KO.at * 0.5, 'a rifle at 10 m/s from behind turned his head at only ' + a.behind + ' rad/s2');
  assert.ok(a.behind > 2.5 * a.front, 'unaware ' + a.behind + ' rad/s2, braced ' + a.front);
});

console.log(n + ' passed');
