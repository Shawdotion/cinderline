/* Let it hang 7.320: shape and direction, on the 1 km woodland battle (seed 2), by the roadside ditch at ALPHA's start.
   - one hand on the ground bears half what both do (the footing law's hand term)
   - sent over the ditch, his hands down for its bank, his rifle is let go onto its sling in front, not slung onto his
     back, and back in his hands sooner once his feet hold him; with the switch off, onto his back as 7.282
   - sent along the bank further than a bank's few metres, onto his back as before
   - where one hand keeps his margin (here, with one hand made to bear what both do), his rifle stays in his other hand
   node tests/test-hang-7320.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SM = S.steepModel, GR = SM.grip;
/* (What a slip costs 7.321 held off: these comparisons are 7.320's own, on banks whose footing by 7.282's figures wanted the
   hands; 7.321 kicks the boot in and lets a man weigh his hands by what a slip costs, tests/test-slip-7321.cjs) */
if (SM.kick) SM.kick.on = false; if (SM.cost) SM.cost.on = false;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };

S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0,
  factions: ['coalition', 'federation'], environment: 'woodland', mode: 'battle', mapSize: 1000, squads: 3, armour: 'full', transport: 'none', fireSupport: 'none' };
const s = new S(2); s.setAutoplay(true); for (let i = 0; i < 30; i++) s.step(1 / 30);
/* the battle held still: nobody thinks, nobody is sent anywhere but the man the test sends */
s.thinkUnit = function () {}; for (const v of s.units) if (v.alive) { v.roe = 'hold'; v.path = []; }
const H = (x, y) => s.heightAt(x, y), fall = (x, y) => { const gx = (H(x + 1, y) - H(x - 1, y)) / 2, gy = (H(x, y + 1) - H(x, y - 1)) / 2; return { gx, gy, f: Math.hypot(gx, gy) }; };
const u = s.units.find((v) => v.alive && !v.vehicle && v.team === 0 && v.squad === 'ALPHA' && v._handsHeld && v._handsHeld.long === 'hand');
const rifle = () => u._handsHeld.long;
const place = (x, y) => {
  u.x = x; u.y = y; u.path = []; u.posture = 'stand'; u._pw = 'stand'; u._pr = 'stand'; u.stanceOrder = 'stand'; u._zig = null; u._foot = undefined;
  u.thrown = null; u.hands = null; u._handsHeld.long = 'hand'; if (s._handsAway) s._handsAway.length = 0; S.steepRead(s, u);
};
/* the bank: by ALPHA's start, steeper than footing's 20 degrees, his feet alone keeping no way down it, flat ground 7 m on
   down its fall line (over the ditch), and a route there */
/* and the first such where both his hands keep his margin down it (the easy bank: one hand bearing what both do would) */
const findBank = (both) => {
  for (let y = 96; y < 180; y += both ? 1 : 4) for (let x = 912; x < 934; x += 0.25) {
    const F = fall(x, y); if (F.f < 0.36 || F.f > 0.8) continue;
    place(x, y);
    const hx = -F.gx / F.f, hy = -F.gy / F.f;
    if (s.footHold(u, hx, hy, SM.vMin, false).vKeep >= SM.vMin) continue;
    if (both && s.footHold(u, hx, hy, SM.vMin, true).vKeep < SM.vMin) continue;
    const to = { x: x - F.gx / F.f * 7, y: y - F.gy / F.f * 7 };
    if (fall(to.x, to.y).f > 0.2) continue;
    const route = s.pathTo(u, to);
    if (route && route.length) return { x, y, f: F.f, gx: F.gx, gy: F.gy, to };
  }
  return null;
};
const bank = findBank(false), easy = findBank(true);
assert.ok(bank && easy, 'no bank by ALPHA\'s start: ' + JSON.stringify({ bank, easy }));
console.log('  the bank at ' + bank.x.toFixed(2) + ', ' + bank.y + ': ' + (Math.atan(bank.f) * 57.3).toFixed(0) + ' degrees');

ok('one hand on the ground bears half what both do', () => {
  place(bank.x, bank.y);
  const hx = -bank.gx / bank.f, hy = -bank.gy / bank.f;
  const two = s.footHold(u, hx, hy, SM.vMin, true).muH, one = s.footHold(u, hx, hy, SM.vMin, 1).muH, none = s.footHold(u, hx, hy, SM.vMin, false).muH;
  console.log('  his hands add ' + two.toFixed(3) + ' to his grip; one, ' + one.toFixed(3));
  assert.equal(none, 0); assert.ok(two > 0); assert.ok(Math.abs(one - two * GR.one) < 1e-12);
});

/* sent over the ditch for 40 s (his way asked again if it runs out): where his rifle went when his hands went down, and
   how long after his feet held him again it was back in his hands */
const cross = (on, one, B) => {
  B = B || bank; GR.on = on; const g1 = GR.one; if (one != null) GR.one = one;
  place(B.x, B.y); u.path = s.pathTo(u, B.to) || [];
  const t0 = s.time; let down = null, oneHand = false, feetAt = null, inAt = null, arr = null, acts = {};
  while (s.time - t0 < 40) {
    s.step(1 / 30);
    if (u.hands && u.hands.act) acts[u.hands.act] = true;
    if (u._foot && u._foot.mode === 'hands') { if (u._foot.one) oneHand = true; if (down == null && !u.hands) down = rifle(); }
    const atTo = Math.hypot(u.x - B.to.x, u.y - B.to.y) < 1.5;
    if (feetAt == null && down != null && !(u._foot && u._foot.mode === 'hands')) feetAt = s.time;
    if (feetAt != null && inAt == null && rifle() === 'hand' && !u.hands) inAt = s.time;
    if (arr == null && atTo) arr = s.time - t0;
    if (atTo && inAt != null) break;
    if (!u.path.length && !u.thrown && !atTo) u.path = s.pathTo(u, B.to) || [];
  }
  GR.on = true; GR.one = g1;
  return { down, oneHand, arr, back: feetAt != null && inAt != null ? inAt - feetAt : null, acts: Object.keys(acts).join(' ') };
};
const hang = cross(true), back = cross(false);
console.log('  over the ditch: 7.320 rifle ' + hang.down + ' (' + hang.acts + '), in his hands ' + (hang.back != null ? hang.back.toFixed(2) + ' s' : 'never') + ' after his feet held, across in ' + (hang.arr != null ? hang.arr.toFixed(1) + ' s' : 'no') + ';' +
  ' off, rifle ' + back.down + ' (' + back.acts + '), in his hands ' + (back.back != null ? back.back.toFixed(2) + ' s' : 'never') + ' after, across in ' + (back.arr != null ? back.arr.toFixed(1) + ' s' : 'no'));
ok('over the ditch his rifle hangs on its sling in front, and is back in his hands sooner; off, onto his back', () => {
  assert.equal(hang.down, 'hang'); assert.equal(hang.oneHand, false);
  assert.equal(back.down, 'back');
  assert.ok(hang.back != null && back.back != null, 'not back in his hands');
  assert.ok(hang.back < back.back, 'hang ' + hang.back + ' s, back ' + back.back + ' s');
});

/* sent 8 m along the bank, its contour: more than a bank's few metres of steep way ahead */
ok('sent along the bank further than a bank\'s few metres, his rifle goes onto his back as before', () => {
  place(bank.x, bank.y);
  const ax = -bank.gy / bank.f, ay = bank.gx / bank.f, P = [];
  for (let k = 1; k <= 16; k++) P.push({ x: bank.x + ax * 0.5 * k, y: bank.y + ay * 0.5 * k });
  let along = 0; for (const p of P) if (fall(p.x, p.y).f >= SM.from) along += 0.5; else break;
  u.path = P;
  let down = null;
  for (let i = 0; i < 90 && down == null; i++) { s.step(1 / 30); if (u._foot && u._foot.mode === 'hands' && !u.hands && u._handsHeld.long !== 'hand') down = rifle(); }
  console.log('  along the bank, ' + along.toFixed(1) + ' m of it steep ahead: rifle ' + down);
  if (along > GR.hang) assert.equal(down, 'back'); else assert.equal(down, 'hang');
  assert.ok(along > GR.hang, 'the bank is only ' + along + ' m long here');
});

ok('where one hand keeps his margin his rifle stays in his other hand (one hand made to bear what both do)', () => {
  const sec = GR.stats.second, r = cross(true, 1, easy), second = GR.stats.second - sec;
  console.log('  at ' + easy.x.toFixed(2) + ', ' + easy.y + ' (' + (Math.atan(easy.f) * 57.3).toFixed(0) + ' degrees), one hand bearing both hands\' share: on one hand ' + r.oneHand +
    ', rifle ' + r.down + ' as his hand went down; further on, his other hand down ' + second + ' time(s), acts: ' + (r.acts || 'none'));
  assert.equal(r.oneHand, true); assert.equal(r.down, 'hand');
});
ok('the switch is there and on', () => { assert.equal(GR.on, true); assert.equal(GR.one, 0.5); assert.equal(GR.hang, 3); });
console.log('test-hang-7320: ' + n + ' passed');
