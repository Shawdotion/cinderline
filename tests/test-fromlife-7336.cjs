/* From life 7.336: a fight seen, felt and heard. A landed blow carries its push, its place and what covered the part;
   the blow that puts a man out sends him down and the battle knows where he lies; a walker goes round a man on the
   ground; a man's pose is carried between the battle's steps; and a blow's sound is made from the blow (fight-voice.js).
   Shape and direction, not numbers. One fist duel on the mat, headless. */
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const GAME = process.env.TREE ? path.resolve(process.env.TREE) : path.join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const html = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
const list = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
for (const f of list) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
for (const f of ['pose-carry.js', 'fight-voice.js']) assert(list.includes(f), f + ' is loaded by the page');
const PC = require(path.join(GAME, 'pose-carry.js'));   // pure: poses in, poses out
require(path.join(GAME, 'fight-voice.js'));
const S = CinderSim.Simulation, FV = globalThis.CinderFightVoice;
let n = 0;
const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

/* ---- the fight's voice, on its own ---- */
const SR = 48000;
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
/* the share of a sound's energy above about 400 Hz (what is left when a one-pole low-pass is taken off) */
const bright = (x) => { const k = 1 - Math.exp(-2 * Math.PI * 400 / SR); let lp = 0, hi = 0, all = 0; for (const v of x) { lp += k * (v - lp); hi += (v - lp) * (v - lp); all += v * v; } return hi / all; };
/* how long it is heard: the last moment it is over a tenth of its peak (s) */
const rings = (x) => { let pk = 0, last = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > .1 * pk) last = i; return last / SR; };

test('A blow\'s sound is made from the blow: the same blow is the same sound, no two takes alike, a short contact sharper than a long one, a helmet ringing on', () => {
  const jaw = FV.render({ sampleRate: SR, by: 'fist', on: 'head', Tc: .005, seed: 1 });
  assert(jaw.every(Number.isFinite) && jaw.some((v) => Math.abs(v) > .5), 'a sound, and no more than full scale');
  assert(same(jaw, FV.render({ sampleRate: SR, by: 'fist', on: 'head', Tc: .005, seed: 1 })), 'the same spec, the same samples');
  assert(!same(jaw, FV.render({ sampleRate: SR, by: 'fist', on: 'head', Tc: .005, seed: 2 })), 'another take differs');
  const belly = FV.render({ sampleRate: SR, by: 'fist', on: 'belly', Tc: .035, seed: 1 });
  assert(bright(jaw) > 2 * bright(belly), 'a fist on a jaw is sharper than a fist in the belly: ' + bright(jaw).toFixed(3) + ' against ' + bright(belly).toFixed(3));
  const helm = FV.render({ sampleRate: SR, by: 'wood', on: 'helmet', Tc: .005, seed: 1 }), head = FV.render({ sampleRate: SR, by: 'wood', on: 'head', Tc: .005, seed: 1 });
  assert(rings(helm) > 1.5 * rings(head), 'a helmet rings on after a head has stopped: ' + rings(helm).toFixed(3) + ' s against ' + rings(head).toFixed(3));
  const road = FV.render({ sampleRate: SR, by: 'ground', on: 'chest', Tc: .024, seed: 1 }), snow = FV.render({ sampleRate: SR, by: 'ground', on: 'chest', Tc: .07, seed: 1 });
  assert(road.every(Number.isFinite) && snow.every(Number.isFinite) && !same(road, snow), 'a body on a road and on snow are two sounds');
  const puff = FV.breath({ sampleRate: SR, J: 6, hz: 120, tract: 1, seed: 1 }), grunt = FV.breath({ sampleRate: SR, J: 16, hz: 120, tract: 1, seed: 1 });
  assert(puff.every(Number.isFinite) && grunt.every(Number.isFinite) && grunt.length > puff.length, 'a harder blow drives more air out, for longer');
});

/* ---- one fist duel, trained against trained ---- */
const F = (weapon) => ({ side: 'army', skill: 'trained', weapon });
S.settings = { mode: 'skirmish', scenario: 'duel', duelArms: 'yard', squads: 3, mapSize: 'small', timeOfDay: 'day', weather: 'CLEAR', armour: 'none', transport: 'none', fireSupport: 'none', drones: 0,
  obstacles: 'none', biome: 'summer', country: 'off', compactLayout: '', landingPrep: {}, factions: ['coalition', 'federation'], duelYard: { a: F('fist'), b: F('fist'), slow: 1, arena: 'mat' } };
const s = new S(3); s.setAutoplay(true);
const men = s.units.filter((u) => u.alive && !u.vehicle).slice(0, 2), near = [];
let out = null, when = 0;
for (let i = 0; i < 60 * 60 && !out; i++) {
  s.step(1 / 60);
  const d = Math.hypot(men[0].x - men[1].x, men[0].y - men[1].y); if (d < 1.6) near.push(d);
  out = men.find((u) => !u.alive) || null; when = s.time;
}
const landed = s.meleeLog.events.filter((e) => e && e.kind === 'contact' && (e.out === 'landed' || e.out === 'killed'));

test('A landed blow says how hard it pushed, where it met him and what lay over the part; the two fight about a metre apart', () => {
  assert(landed.length >= 3, 'blows landed: ' + landed.length);
  for (const e of landed) {
    assert(e.J > 0 && e.F > 0, 'its push and its force');
    assert(e.z > 0 && e.z < 2.3, 'how high it met him: ' + e.z);
    assert(typeof e.cover === 'string', 'what covered the part');
    const Tc = 1.571 * e.J / e.F; assert(Tc > .001 && Tc < .1, 'they were together some milliseconds: ' + (Tc * 1000).toFixed(1));
  }
  near.sort((a, b) => a - b); const mid = near[near.length >> 1];
  assert(mid > .8 && mid < 1.35, 'apart when close, in the middle: ' + mid.toFixed(2) + ' m');
});

test('The blow that puts a man out sends him down, and the battle knows where he lies', () => {
  assert(out, 'one of them was put out');
  const b = out.mbal, win = men.find((u) => u !== out);
  assert(b && (b.mode === 'down' || b.mode === 'falling') && b.dir, 'down, and which way');
  assert(Math.abs(Math.hypot(b.dir.x, b.dir.y) - 1) < 1e-6);
  const g = s.groundBody(out, {}), G = S.menBalanceModel.ground, st = s.bodyOf(out).stature;
  assert(g && Math.abs(Math.hypot(g.x1 - g.x0, g.y1 - g.y0) - (G.feet + G.head) * st) < 1e-6, 'a line as long as he lies');
  assert((g.x1 - g.x0) * b.dir.x + (g.y1 - g.y0) * b.dir.y > 0 && Math.abs(g.r - G.felled * st) < 1e-9, 'along the way he fell, as broad as a felled man lies');
  assert.equal(s.groundBody(win, {}), null, 'a man on his feet is not on the ground');
});

test('A walker whose way crosses him goes round, and walks to him when he is where the walker is going', () => {
  const win = men.find((u) => u !== out), LO = S.locomotionModel, g = s.groundBody(out, {});
  const mx = (g.x0 + g.x1) / 2, my = (g.y0 + g.y1) / 2, ex = g.x1 - g.x0, ey = g.y1 - g.y0, el = Math.hypot(ex, ey), R = g.r + LO.fallen.room;
  const from = (x, y) => { const t = Math.max(0, Math.min(1, ((x - g.x0) * ex + (y - g.y0) * ey) / (el * el))); return Math.hypot(g.x0 + ex * t - x, g.y0 + ey * t - y); };
  /* stood two metres off his side, sent straight across his middle to two metres beyond */
  const walk = (on, tx, ty) => {
    LO.fallen.on = on;
    const px = mx - ey / el * 2, py = my + ex / el * 2;
    win.x = px; win.y = py; win._lx = px; win._ly = py; win._vx = 0; win._vy = 0; win._gbT = null; win._gbId = -1; win.angle = Math.atan2(ty - py, tx - px);
    let least = 9, end = 9;
    for (let i = 0; i < 60 * 8; i++) {
      win.path = [{ x: tx, y: ty }]; s.tick++; s.moveMan(win, 1 / 60);
      least = Math.min(least, from(win.x, win.y)); end = Math.hypot(win.x - tx, win.y - ty);
    }
    LO.fallen.on = true;
    return { least, end };
  };
  const tx = mx + ey / el * 2, ty = my - ex / el * 2;
  const over = walk(false, tx, ty), round = walk(true, tx, ty), to = walk(true, mx, my);
  assert(over.least < g.r, 'without it he walks over the man: ' + over.least.toFixed(2) + ' m from his line');
  assert(round.least > g.r && round.least > over.least + .2, 'with it he keeps off him: ' + round.least.toFixed(2) + ' m against ' + over.least.toFixed(2));
  assert(round.end < 1, 'and still gets where he was going: ' + round.end.toFixed(2) + ' m short');
  assert(to.least < R, 'sent to the man himself, he goes to him: ' + to.least.toFixed(2) + ' m');
});

test('With no room to go round him (a corridor), he steps over him and gets there; a man carried is off the ground', () => {
  const win = men.find((u) => u !== out), g = s.groundBody(out, {});
  const mx = (g.x0 + g.x1) / 2, my = (g.y0 + g.y1) / 2, ex = g.x1 - g.x0, ey = g.y1 - g.y0, el = Math.hypot(ex, ey);
  const px = mx - ey / el * 2, py = my + ex / el * 2, tx = mx + ey / el * 2, ty = my - ex / el * 2;
  /* walls a man's breadth and a little either side of the straight way across him: 0.9 m between them */
  const ux = (tx - px) / 4, uy = (ty - py) / 4, b0 = s.blocked;
  s.blocked = (x, y, r) => Math.abs((x - px) * -uy + (y - py) * ux) + (r || 0) > .45;
  let least = 9, end = 9;
  try {
    win.x = px; win.y = py; win._lx = px; win._ly = py; win._vx = 0; win._vy = 0; win._gbT = null; win._gbId = -1; win.angle = Math.atan2(uy, ux);
    for (let i = 0; i < 60 * 8; i++) {
      win.path = [{ x: tx, y: ty }]; s.tick++; s.moveMan(win, 1 / 60);
      least = Math.min(least, Math.hypot(win.x - mx, win.y - my)); end = Math.hypot(win.x - tx, win.y - ty);
    }
  } finally { s.blocked = b0; }
  assert(least < g.r, 'over him: ' + least.toFixed(2) + ' m from his middle at the nearest');
  assert(end < 1, 'and there, not turned into the wall: ' + end.toFixed(2) + ' m short');
  const was = out.carried;
  out.carried = 'pair'; assert.equal(s.groundBody(out, {}), null, 'carried between two men, he is off the ground');
  out.carried = 'drag'; assert(s.groundBody(out, {}), 'dragged, he lies on it');
  out.carried = was;
});

test('A man\'s pose is carried between the battle\'s steps: half way between two steps is half way between their poses', () => {
  assert(PC.K.on, 'the carry is on');
  const r = PC.make(), W = new Float32Array(17 * 3), u = { alive: true };
  const at = (t, T) => ({ sim: s, u, t, T, sx: 0, sy: 0, sg: 0, sa: 0, x: 0, y: 0, a: 0, leg: null });
  PC.draw(r, W, at(1, 1));                                           // a first step: drawn as he is
  W.fill(0); W[2] = .3; PC.draw(r, W, at(1 + 1 / 30, 1 + 1 / 60));   // the next step has a joint 30 cm up; the picture is half way to it
  assert(Math.abs(W[2] - .15) < 1e-6, 'half way: ' + W[2].toFixed(3) + ' m');
  W.fill(0); W[2] = .3; PC.draw(r, W, at(1 + 1 / 30, 1 + 1 / 30));   // the picture at the step itself
  assert(Math.abs(W[2] - .3) < 1e-6, 'and at the step, the step\'s own pose');
});

console.log(n + ' passed');
