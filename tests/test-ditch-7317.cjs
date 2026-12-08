/* Across the ditch 7.317: shape and direction, on the 1 km woodland battle (seed 2), by the roadside ditch at ALPHA's start.
   - the bank: no way across it, the fall line to 80 degrees off it, keeps a booted man's footing at 0.18 m/s
   - sent over the ditch by his own route, he lays no track: straight down into it, on his hands, and he is across
   - as 7.282 had it (track.straight false), the track was laid along the bank, where it never goes down, and he is still
     walking it on his feet
   - where a way across a bank does keep his footing (his hands down, going down), his track is laid as before
   - his route is priced a metre at a time: by the ditch on CHARLIE's flank a step along the bank costs what the bank's
     own ground does and one along the field beside it nothing, and a route along the ditch's floor keeps to the floor;
     by 7.287's 2 m squares, read on the far bank and on the field, the floor cost the bank's price and the bank the
     field's, and the route ran along the bank
   - a man on a bank where his footing keeps no step at his dare steps down off it onto better footing; as 7.282 had
     it he was held there whichever way he was sent, the way off included
   node tests/test-ditch-7317.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SM = S.steepModel;
/* (What a slip costs 7.321 held off: these comparisons are 7.317's own, on banks whose footing by 7.282's figures wanted the
   hands; 7.321 kicks the boot in and lets a man weigh his hands by what a slip costs, tests/test-slip-7321.cjs) */
if (SM.kick) SM.kick.on = false; if (SM.cost) SM.cost.on = false;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };

S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0,
  factions: ['coalition', 'federation'], environment: 'woodland', mode: 'battle', mapSize: 1000, squads: 3, armour: 'full', transport: 'none', fireSupport: 'none' };
const s = new S(2); s.setAutoplay(true); for (let i = 0; i < 30; i++) s.step(1 / 30);
/* the battle held still: nobody thinks, nobody is sent anywhere but the man the test sends */
s.thinkUnit = function () {}; for (const v of s.units) if (v.alive) { v.roe = 'hold'; v.path = []; }
const H = (x, y) => s.heightAt(x, y), fall = (x, y) => { const gx = (H(x + 1, y) - H(x - 1, y)) / 2, gy = (H(x, y + 1) - H(x, y - 1)) / 2; return { gx, gy, f: Math.hypot(gx, gy) }; };
const u = s.units.find((v) => v.alive && !v.vehicle && v.team === 0 && v.squad === 'ALPHA');
const place = (x, y) => { u.x = x; u.y = y; u.path = []; u.posture = 'stand'; u.stanceOrder = 'stand'; u._zig = null; u._foot = undefined; u.thrown = null; S.steepRead(s, u); };
/* the ways a man's footing is asked about: down the fall line (sg 1) or up it (sg -1), turned i x 10 degrees off it */
const holds = (x, y, sg, hands, last) => {
  const { gx, gy, f } = fall(x, y), ux = -gx / f, uy = -gy / f;
  for (let i = 0; i <= last; i++) {
    const a = i * Math.PI / 18, c = Math.cos(a), sn = Math.sin(a);
    if (s.footHold(u, sg * (ux * c - uy * sn), sg * (uy * c + ux * sn), 0.18, hands).vKeep >= 0.18) return i;
  }
  return -1;
};
/* the bank: by ALPHA's start, steeper than footing's 20 degrees, no way of it holding him on his feet, flat ground 7 m on
   down its fall line (over the ditch), and a route there */
let bank = null;
for (let y = 96; y < 180 && !bank; y += 4) for (let x = 912; x < 934 && !bank; x += 0.25) {
  const F = fall(x, y); if (F.f < 0.36 || F.f > 0.8) continue;
  place(x, y);
  if (holds(x, y, 1, false, 9) >= 0 || holds(x, y, -1, false, 9) >= 0) continue;
  const to = { x: x - F.gx / F.f * 7, y: y - F.gy / F.f * 7 };
  if (fall(to.x, to.y).f > 0.2) continue;
  const route = s.pathTo(u, to);
  if (route && route.length) bank = { x, y, f: F.f, gx: F.gx, gy: F.gy, to };
}
assert.ok(bank, 'no bank by ALPHA\'s start');
console.log('  the bank at ' + bank.x.toFixed(2) + ', ' + bank.y.toFixed(0) + ': ' + (Math.atan(bank.f) * 57.3).toFixed(0) + ' degrees, over the ditch to ' + bank.to.x.toFixed(1) + ', ' + bank.to.y.toFixed(1));

/* sent over the ditch by his route: 40 s, his way asked again if it runs out */
const cross = (straight) => {
  SM.track.straight = straight; place(bank.x, bank.y); u.path = s.pathTo(u, bank.to) || [];
  const t0 = s.time; let zig = 0, along = 0, steps = 0, at = null;
  while (s.time - t0 < 40) {
    s.step(1 / 30); steps++;
    if (u._zig && u._zig.at) {
      zig++;
      const F = fall(u.x, u.y), ex = (u._zig.at.x - u.x) / SM.track.ahead, ey = (u._zig.at.y - u.y) / SM.track.ahead;
      if (F.f > 0.2 && Math.abs(ex * F.gx + ey * F.gy) / F.f < 0.1) along++;   // his leg across the fall line: along the bank
    }
    if (Math.hypot(u.x - bank.to.x, u.y - bank.to.y) < 1.5) { at = s.time - t0; break; }
    if (!u.path.length && !u.thrown) u.path = s.pathTo(u, bank.to) || [];
  }
  SM.track.straight = true;
  return { at, zig: zig / steps, along: zig ? along / zig : 0, left: Math.hypot(u.x - bank.to.x, u.y - bank.to.y) };
};
const now = cross(true), was = cross(false);
console.log('  7.317: across in ' + (now.at != null ? now.at.toFixed(1) + ' s' : 'no') + ', on a track ' + (100 * now.zig).toFixed(0) + ' % of it; ' +
  '7.282: ' + (was.at != null ? 'across in ' + was.at.toFixed(1) + ' s' : 'not across, ' + was.left.toFixed(1) + ' m short') + ', on a track ' + (100 * was.zig).toFixed(0) + ' % of it, ' + (100 * was.along).toFixed(0) + ' % of that along the bank');

ok('the bank keeps no way of a booted man\'s footing at a walk, on his feet, the fall line to the contour', () => {
  place(bank.x, bank.y);
  assert.equal(holds(bank.x, bank.y, 1, false, 9), -1); assert.equal(holds(bank.x, bank.y, -1, false, 9), -1);
});
ok('sent over it, he lays no track and is across within 40 s', () => {
  assert.ok(now.at != null, 'not across: ' + now.left.toFixed(1) + ' m short');
  assert.ok(now.zig < 0.25, 'on a track ' + (100 * now.zig).toFixed(0) + ' % of the way');
});
ok('as 7.282 had it, his track ran along the bank and he was not across', () => {
  assert.ok(was.at == null || was.at > 2 * now.at, '7.282 across in ' + (was.at || 0).toFixed(1) + ' s');
  assert.ok(was.zig > 0.5 && was.along > 0.5, 'on a track ' + (100 * was.zig).toFixed(0) + ' %, along the bank ' + (100 * was.along).toFixed(0) + ' %');
});
ok('where a way across a bank keeps his footing, his hands down going down, he still lays his track', () => {
  let cell = null;
  for (let y = 96; y < 400 && !cell; y += 2) for (let x = 880; x < 960 && !cell; x += 0.5) {
    const F = fall(x, y); if (F.f < 0.36 || F.f > 0.8) continue;
    place(x, y);
    const i = holds(x, y, 1, true, 8);
    if (i < 2) continue;
    const to = { x: x - F.gx / F.f * 3, y: y - F.gy / F.f * 3 };
    if (H(to.x, to.y) > H(x, y) - 0.2) continue;
    cell = { x, y, i, to };
  }
  assert.ok(cell, 'no such bank near ALPHA');
  place(cell.x, cell.y); u._foot.mode = 'hands'; u.path = [{ x: cell.to.x, y: cell.to.y }];
  let laid = false;
  for (let k = 0; k < 15 && !laid; k++) { if (u._foot) u._foot.mode = 'hands'; s.step(1 / 30); laid = !!u._zig; }
  console.log('  at ' + cell.x.toFixed(1) + ', ' + cell.y.toFixed(0) + ' his hands hold ' + cell.i * 10 + ' degrees off the fall line: ' + (laid ? 'a track laid' : 'no track'));
  assert.ok(laid, 'no track where a way holds');
});
/* the ditch on CHARLIE's flank (x 752 to 770): its south bank on row 428, its floor on row 429, its north bank on row 430,
   the field on row 431. The prices are kept for a minute (route.life); fresh() starts them again, as a change of the
   square must. */
const fresh = () => { const L = SM.route.life; SM.route.life = -1; S.steepCellCost(s, u, 0, 0); SM.route.life = L; };
const onBank = (R) => R.filter((p) => fall(p.x, p.y).f >= 0.36).length;
const routeAlong = (cell) => {
  SM.route.cell = cell; fresh(); place(766, 429);
  /* (7.287's squares as the battle's own searches had read them: the floor's on the south bank, the north bank's on the field) */
  if (cell === 2) for (let x = 750; x <= 770; x++) { S.steepCellCost(s, u, x, 428); S.steepCellCost(s, u, x, 431); }
  /* (keep: a search of its own; the battle hands a man his last route again for a second, ways.ts) */
  const R = s.pathTo(u, { x: 752, y: 429 }, false, { keep: true }) || [];
  SM.route.cell = 1; fresh();
  return R;
};
const byMetre = routeAlong(1), bySquare = routeAlong(2);
SM.route.cell = 1; fresh(); place(766, 429);
const bankStep = S.steepStepCost(s, u, 760, 430, -1, 0), fieldStep = S.steepStepCost(s, u, 760, 431, -1, 0);
/* the bank's own price going west, read fresh at the point (S.wayPolar: the time a metre takes by his best way, t[1] west) */
const WP = S.wayPolar(s, u, 760, 430), own = Math.max(0, SM.route.vFlat * WP.t[1] - 1 / S.slopeWalk(-fall(760, 430).gx));
console.log('  by the ditch: a metre along the bank adds ' + bankStep.toFixed(2) + ' (its own ground: ' + own.toFixed(2) + '), along the field ' + fieldStep.toFixed(2) +
  '; along the floor from 766, 429 to 752, 429 the route has ' + onBank(byMetre) + ' of ' + byMetre.length + ' points on a bank (7.287\'s squares: ' + onBank(bySquare) + ' of ' + bySquare.length + ')');
ok('priced by the metre, a step along the bank costs what its own ground does, and one along the field beside it nothing', () => {
  assert.ok(fall(760, 430).f >= 0.36 && fall(760, 431).f < 0.36, 'the ground is not as it was: ' + fall(760, 430).f.toFixed(2) + ', ' + fall(760, 431).f.toFixed(2));
  assert.ok(own > 1 && Math.abs(bankStep - own) <= 0.02 * own, 'the bank adds ' + bankStep.toFixed(2) + ', its own ground ' + own.toFixed(2));
  assert.equal(fieldStep, 0);
});
ok('a route along the ditch\'s floor keeps to it by the metre; by 7.287\'s squares it ran along the bank', () => {
  assert.ok(byMetre.length > 0 && onBank(byMetre) <= 1, 'on a bank ' + onBank(byMetre) + ' of ' + byMetre.length);
  assert.ok(onBank(bySquare) >= 8, '7.287 on a bank ' + onBank(bySquare) + ' of ' + bySquare.length);
});
/* a man on a bank where his footing keeps no step at his dare, sent off it to the ditch's floor or the field above, a
   metre and a half on, by a step that lands on easier ground than he stands on: held, as 7.282 had it, wherever he was
   sent (the way off included); with 7.317 the step onto better footing is taken. The first such place on the banks by
   CHARLIE's flank and ALPHA's start. */
const readHeld = (x, y, to, getOff) => { SM.getOff = getOff; place(x, y); u.path = [{ x: to.x, y: to.y }]; const F = S.steepRead(s, u); SM.getOff = true; return F; };
let perch = null;
for (const [xa, xb, ya, yb] of [[800, 830, 410, 440], [905, 935, 90, 180]]) {
  for (let y = ya; y < yb && !perch; y += 0.25) for (let x = xa; x < xb && !perch; x += 0.25) {
    const F = fall(x, y); if (F.f < 0.45) continue;
    for (const sg of [1, -1]) {   // down the fall line, then up it
      const ex = -sg * F.gx / F.f, ey = -sg * F.gy / F.f, to = { x: x + ex * 1.5, y: y + ey * 1.5 };
      if (fall(to.x, to.y).f >= SM.from || fall(x + ex * 0.4, y + ey * 0.4).f >= F.f) continue;
      const was = readHeld(x, y, to, false);
      if (!was || !was.held) continue;
      const now = readHeld(x, y, to, true);
      perch = { x, y, to, f: F.f, dare: was.dare, now: !!(now && now.held), way: sg > 0 ? 'down to the floor' : 'up to the field' };
      break;
    }
  }
  if (perch) break;
}
/* sent off it for 20 s (his way given again if it is taken from him: held 4 s, way.ts marks the place and asks again) */
const getOff = (on) => {
  SM.getOff = on; place(perch.x, perch.y); u.path = [{ x: perch.to.x, y: perch.to.y }];
  const t0 = s.time, d0 = Math.hypot(u.x - perch.to.x, u.y - perch.to.y);
  while (s.time - t0 < 20 && Math.hypot(u.x - perch.to.x, u.y - perch.to.y) > 0.6) { s.step(1 / 30); if (!u.path.length && !u.thrown) u.path = [{ x: perch.to.x, y: perch.to.y }]; }
  SM.getOff = true;
  return { t: s.time - t0, left: Math.hypot(u.x - perch.to.x, u.y - perch.to.y), d0 };
};
const off = perch ? getOff(true) : null, stuck = perch ? getOff(false) : null;
if (perch) console.log('  on the bank at ' + perch.x.toFixed(2) + ', ' + perch.y.toFixed(2) + ' (' + (Math.atan(perch.f) * 57.3).toFixed(0) + ' degrees, his dare ' + perch.dare.toFixed(2) +
  ' sigmas), sent ' + perch.way + ' ' + off.d0.toFixed(1) + ' m on: 7.317 ' + (off.left <= 0.6 ? 'there in ' + off.t.toFixed(1) + ' s' : off.left.toFixed(1) + ' m short after 20 s') +
  '; 7.282 ' + (stuck.left <= 0.6 ? 'there in ' + stuck.t.toFixed(1) + ' s' : 'still ' + stuck.left.toFixed(1) + ' m short after 20 s'));
ok('held on a bank where no step keeps his dare, he still steps off it onto better footing; 7.282 held him there', () => {
  assert.ok(perch, 'no such place on these banks');
  assert.equal(perch.now, false, 'held with 7.317');
  assert.ok(off.left <= 0.6, '7.317 not off: ' + off.left.toFixed(1) + ' m of ' + off.d0.toFixed(1) + ' left');
  assert.ok(stuck.left > off.d0 - 0.3, '7.282 moved ' + (off.d0 - stuck.left).toFixed(1) + ' m');
});
ok('the switches are there and on', () => { assert.equal(SM.track.straight, true); assert.equal(SM.route.cell, 1); assert.equal(SM.getOff, true); });
console.log('test-ditch-7317: ' + n + ' passed');
