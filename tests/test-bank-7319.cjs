/* From the bank 7.319: shape and direction, on the 1 km woodland battle (seed 2), on the ditches' banks by ALPHA's start.
   - standing still on a bank where the step he stands on holds him (its grip against tan(theta_s), PLANTED), he stays on
     his feet with his rifle in his hands; as 7.282 read him (his slowest step's margin) his hands went down and his rifle
     onto his back
   - at his place in his section on a bank where no step holds him still, he lies on it (lying holds him there, LYING)
     with his rifle in his hands; with lying off, as 7.282, he is on his hands with his rifle on his back
   - in a fight, sent along a bank a way his feet will not take, he crawls; out of one he scrambles over it as before
   - his rifle, on his back from a scramble, comes off it as he lies down; as 7.282 had it (takeUp false) it stayed there
   - lying's margin is its own law: mu + dig sqrt(1 + f^2) / (M g) - f
   node tests/test-bank-7319.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SM = S.steepModel;
/* (What a slip costs 7.321 held off: these comparisons are 7.319's own, on banks whose footing by 7.282's figures wanted the
   hands; 7.321 kicks the boot in and lets a man weigh his hands by what a slip costs, tests/test-slip-7321.cjs) */
if (SM.kick) SM.kick.on = false; if (SM.cost) SM.cost.on = false;
/* (Let it hang 7.320 lets a rifle hang in front for a bank instead of slinging it: held off here, where the comparisons
   are 7.319's own, rifle in hand or on his back; test-hang-7320.cjs has the rest) */
if (SM.grip) SM.grip.on = false;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };

S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0,
  factions: ['coalition', 'federation'], environment: 'woodland', mode: 'battle', mapSize: 1000, squads: 3, armour: 'full', transport: 'none', fireSupport: 'none' };
const s = new S(2); s.setAutoplay(true); for (let i = 0; i < 30; i++) s.step(1 / 30);
/* the battle held still: nobody thinks, nobody is sent anywhere but the man the test sends (his section's think gives him
   its own slot each step, so the test gives him his again before his slot is carried out); the test says who is a threat */
s.thinkUnit = function () {}; for (const v of s.units) if (v.alive) { v.roe = 'hold'; v.path = []; }
let foe = null; const baseThreat = s.soldierThreat; s.soldierThreat = function (v) { return foe && v === u ? foe : baseThreat.call(this, v); };
const H = (x, y) => s.heightAt(x, y), fall = (x, y) => { const gx = (H(x + 1, y) - H(x - 1, y)) / 2, gy = (H(x, y + 1) - H(x, y - 1)) / 2; return { gx, gy, f: Math.hypot(gx, gy) }; };
const u = s.units.find((v) => v.alive && !v.vehicle && v.team === 0 && v.squad === 'ALPHA' && v._handsHeld && v._handsHeld.long === 'hand');
const rifle = () => u._handsHeld.long;
/* placed on his feet, his rifle in his hands, nothing in them being done, his footing read afresh */
const place = (x, y, order) => {
  u.x = x; u.y = y; u.path = []; u.posture = 'stand'; u._pw = 'stand'; u._pr = 'stand'; u.stanceOrder = order || 'stand'; u._zig = null; u._foot = undefined;
  u.thrown = null; u.hands = null; u.slot = null; u._handsHeld.long = 'hand'; S.steepRead(s, u);
};
const still = (x, y) => { place(x, y); const P = SM.planted; SM.planted = true; const a = S.footStill(s, u).holds; SM.planted = false; const b = S.footStill(s, u).holds; SM.planted = P; return { now: a, was: b }; };
/* two places on the ditches' banks: by ALPHA's base of fire, where his planted step holds him and 7.282's read did not
   (on these banks, all but a few places); and by CHARLIE's flank, where no step holds him still but lying does */
let planted = null, lie = null;
for (const [xa, xb, ya, yb] of [[700, 750, 330, 390], [750, 830, 405, 440]]) {
  for (let y = ya; y < yb && !(planted && lie); y += 0.5) for (let x = xa; x < xb && !(planted && lie); x += 0.5) {
    const F = fall(x, y); if (F.f < 0.38 || F.f > 0.9) continue;
    const r = still(x, y);
    if (!planted && r.now && !r.was) planted = { x, y, f: F.f };
    if (!lie && !r.now && !r.was && S.lieHold(s, u).holds) lie = { x, y, f: F.f };
  }
}
assert.ok(planted && lie, 'no such places on these banks: ' + JSON.stringify({ planted, lie }));
const deg = (f) => (Math.atan(f) * 57.3).toFixed(0) + ' degrees';
console.log('  planted at ' + planted.x + ', ' + planted.y + ' (' + deg(planted.f) + '); lying at ' + lie.x + ', ' + lie.y + ' (' + deg(lie.f) + ')');

/* standing still there 6 s */
const stand = (P) => { SM.planted = P; place(planted.x, planted.y); for (let i = 0; i < 180; i++) s.step(1 / 30); SM.planted = true; return { hands: !!(u._foot && u._foot.mode === 'hands'), rifle: rifle() }; };
const stood = stand(true), was = stand(false);
console.log('  standing still: 7.319 ' + (stood.hands ? 'on his hands' : 'on his feet') + ', rifle ' + stood.rifle + '; 7.282 ' + (was.hands ? 'on his hands' : 'on his feet') + ', rifle ' + was.rifle);
ok('standing still where his planted step holds him he keeps his feet and his rifle; 7.282 put his hands down and slung it', () => {
  assert.equal(stood.hands, false); assert.equal(stood.rifle, 'hand');
  assert.equal(was.hands, true); assert.equal(was.rifle, 'back');
});

/* at his place in his section 8 s, his drill asking him to kneel there (executeSlot each step, as his section's think would) */
const atSlot = (on, take) => {
  SM.lie.on = on; SM.takeUp = take !== false; place(lie.x, lie.y, 'auto');
  const sl = { x: lie.x, y: lie.y, posture: 'crouch' };
  for (let i = 0; i < 240; i++) { u.slot = sl; s.executeSlot(u); s.step(1 / 30); }
  const r = { prone: u._pr === 'prone', hands: !!(u._foot && u._foot.mode === 'hands'), rifle: rifle(), d: Math.hypot(u.x - lie.x, u.y - lie.y) };
  SM.lie.on = true; SM.takeUp = true;
  return r;
};
const lay = atSlot(true), nolie = atSlot(false);
console.log('  at his place: 7.319 ' + (lay.prone ? 'lying' : lay.hands ? 'on his hands' : 'up') + ', rifle ' + lay.rifle + ', ' + lay.d.toFixed(2) + ' m from it; lying off ' + (nolie.prone ? 'lying' : nolie.hands ? 'on his hands' : 'up') + ', rifle ' + nolie.rifle);
ok('at his place on a bank no step holds him on, he lies there with his rifle in his hands; lying off, on his hands with it on his back', () => {
  assert.equal(lay.prone, true); assert.equal(lay.rifle, 'hand'); assert.ok(lay.d < 0.5, 'slid ' + lay.d.toFixed(2) + ' m');
  assert.equal(nolie.prone, false); assert.equal(nolie.hands, true); assert.equal(nolie.rifle, 'back');
});

/* his rifle on his back from a scramble there, then lying allowed: taken up as he gets down (takeUp), or left (7.282) */
const takeUp = (take) => {
  SM.lie.on = false; place(lie.x, lie.y, 'auto'); const sl = { x: lie.x, y: lie.y, posture: 'crouch' };
  for (let i = 0; i < 240 && rifle() !== 'back'; i++) { u.slot = sl; s.executeSlot(u); s.step(1 / 30); }
  const back = rifle() === 'back';
  SM.lie.on = true; SM.takeUp = take;
  for (let i = 0; i < 240; i++) { u.slot = sl; s.executeSlot(u); s.step(1 / 30); }
  const r = { back, prone: u._pr === 'prone', rifle: rifle() };
  SM.takeUp = true;
  return r;
};
const took = takeUp(true), left = takeUp(false);
console.log('  rifle on his back, then down: 7.319 rifle ' + took.rifle + ', 7.282 rifle ' + left.rifle);
ok('his rifle, on his back from a scramble, comes off it as he lies down; as 7.282 had it, it stayed there', () => {
  assert.ok(took.back && left.back, 'never on his back');
  assert.ok(took.prone && left.prone, 'not lying');
  assert.equal(took.rifle, 'hand'); assert.equal(left.rifle, 'back');
});

/* sent along the bank (across its fall line) 4 m, with an enemy he knows of 150 m off or none */
const along = (fight) => {
  const F = fall(lie.x, lie.y), ax = -F.gy / F.f, ay = F.gx / F.f;
  place(lie.x, lie.y, 'auto'); const sl = { x: lie.x + ax * 4, y: lie.y + ay * 4, posture: 'move' }; u.path = [{ x: sl.x, y: sl.y }];
  foe = fight ? { x: lie.x + 150, y: lie.y, time: s.time } : null;
  let prone = 0, hands = 0;
  for (let i = 0; i < 150; i++) {
    if (foe) foe.time = s.time;
    u.slot = sl; s.executeSlot(u); if (!u.path.length || u.path.length > 1) u.path = [{ x: sl.x, y: sl.y }];
    s.step(1 / 30);
    if (u._pr === 'prone' || u._pw === 'prone') prone++; else if (u._foot && u._foot.mode === 'hands') hands++;
  }
  foe = null;
  return { prone: prone / 150, hands: hands / 150 };
};
const crawl = along(true), scramble = along(false);
console.log('  along the bank 5 s: in a fight lying ' + (100 * crawl.prone).toFixed(0) + ' % of it; out of one on his hands ' + (100 * scramble.hands).toFixed(0) + ' %, lying ' + (100 * scramble.prone).toFixed(0) + ' %');
ok('in a fight, sent along the bank a way his feet will not take, he goes on his belly; out of one he scrambles as before', () => {
  assert.ok(crawl.prone > 0.8, 'lying ' + crawl.prone.toFixed(2));
  assert.equal(scramble.prone, 0); assert.ok(scramble.hands > 0.5, 'on his hands ' + scramble.hands.toFixed(2));
});

ok('lying\'s margin is its law: mu + dig sqrt(1 + f^2) / (M g) - f', () => {
  place(lie.x, lie.y);
  const L = S.lieHold(s, u), M = s.locoMass(u);
  console.log('  lying there: mu ' + L.mu.toFixed(2) + ', dig ' + L.dig.toFixed(0) + ' N, M ' + M.toFixed(0) + ' kg, tan ' + L.tan.toFixed(2) + ', margin ' + L.m.toFixed(2));
  assert.ok(Math.abs(L.m - (L.mu + L.dig * Math.sqrt(1 + L.tan * L.tan) / (M * 9.81) - L.tan)) < 1e-9);
  assert.ok(L.holds && L.m > 0 && L.dig > 0);
});
ok('the switches are there and on', () => { assert.equal(SM.planted, true); assert.equal(SM.takeUp, true); assert.equal(SM.lie.on, true); });
console.log('test-bank-7319: ' + n + ' passed');
