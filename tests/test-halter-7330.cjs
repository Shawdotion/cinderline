/* The halter 7.330: the Foundry's drone that lands on a man's head. Shape and direction.
   node tests/test-halter-7329.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HL = S.halterModel, R = S.droneFlightModel.FLY.halter.rotor;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'rural', squads: 2, mapSize: 480,
  armour: 'full', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 7); };
const DT = 1 / 30, deg = (r) => r * 180 / Math.PI;
/* one halter up over the middle of the field, flown alone: the battle stands still round it */
function up(s, wind) {
  s.wind = wind ? { x: wind.x, y: wind.y, speed: Math.hypot(wind.x, wind.y) } : { x: 0, y: 0, speed: 0 };
  if (S.gustModel) S.gustModel.on = false;
  const d = s.halterLaunch(1, { x: s.map.w / 2, y: s.map.h / 2 });
  d.agl = 18; d.watch = { x: d.x, y: d.y }; d.state = 'HOLD';
  return d;
}
const run = (s, d, seconds, each) => { for (let t = 0; t < seconds - 1e-9; t += DT) { s.halterStep(d, DT); if (each) each(t + DT); } };
const lean = (d) => deg(Math.acos(Math.min(1, d.nz)));

test('the airframe standing in still air: what its row of numbers comes to', () => {
  const H = S.rotorHover(R);
  console.log('  ' + H.m + ' kg, ' + H.T.toFixed(2) + ' N on ' + (H.A * 1e4).toFixed(0) + ' cm2 of disc (' + H.discLoading.toFixed(0) + ' N/m2): the air down through it at ' +
    H.vh.toFixed(2) + ' m/s, ' + H.ideal.toFixed(0) + ' W ideal, ' + H.power.toFixed(0) + ' W from the battery, ' + (H.endurance / 60).toFixed(1) + ' min; ' +
    H.rpm.toFixed(0) + ' rpm, tips at ' + H.tip.toFixed(0) + ' m/s, blade-pass ' + H.bpf.toFixed(0) + ' Hz');
  assert(Math.abs(H.vh - Math.sqrt(H.T / (2 * 1.225 * H.A))) < 1e-9, 'momentum theory');
  assert(H.endurance > 6 * 60 && H.endurance < 14 * 60, 'a small heavy quad hovers for minutes, not half an hour');
  assert(H.tip < 200, 'the tips well under the speed of sound');
});

test('it hovers: up from the ground to its height and holds it, on the hover\'s power', () => {
  const s = battle(), d = up(s), g = s.heightAt(d.x, d.y), H = S.rotorHover(R);
  let tUp = null; run(s, d, 12, (t) => { if (tUp == null && d.z - g > 17.5) tUp = t; });
  let lo = 1e9, hi = -1e9, p = 0, n = 0; run(s, d, 10, () => { lo = Math.min(lo, d.z - g); hi = Math.max(hi, d.z - g); p += d.power; n++; });
  console.log('  to 18 m in ' + tUp.toFixed(1) + ' s; then held between ' + lo.toFixed(2) + ' and ' + hi.toFixed(2) + ' m on ' + (p / n).toFixed(0) + ' W (the hover\'s ' + H.power.toFixed(0) + '), ' +
    d.rpm.toFixed(0) + ' rpm');
  assert(tUp != null && tUp < 6, 'it did not climb');
  assert(hi - lo < .1 && Math.abs((lo + hi) / 2 - 18) < .2, 'it does not hold its height');
  assert(Math.abs(p / n - H.power) / H.power < .03, 'the hover costs what momentum theory says');
});

test('it goes by leaning: 300 m at its cruise, leaning into its own drag, and stops where it was going', () => {
  const s = battle({ mapSize: 960 }), d = up(s); run(s, d, 8);
  const x0 = d.x, to = { x: x0 + 300, y: d.y }, V = S.droneModel.kinds.halter.speed;
  let top = 0, leanAt = 0, pAt = 0, over = 0, arrived = null;
  for (let t = 0; t < 40; t += DT) {
    const left = S.droneForceFly(s, d, to, V, DT, s.heightAt(d.x, d.y) + 18);
    top = Math.max(top, d.speed); if (Math.abs(d.x - x0 - 150) < 1) { leanAt = lean(d); pAt = d.power; }
    over = Math.max(over, d.x - x0 - 300); if (arrived == null && left < .5 && d.speed < .5) arrived = t;
  }
  const W = R.m * 9.81, want = deg(Math.atan(.5 * 1.225 * R.cdA * V * V / W));
  console.log('  top ' + top.toFixed(1) + ' m/s; at the middle leaning ' + leanAt.toFixed(1) + ' deg (its drag over its weight: ' + want.toFixed(1) + ') on ' + pAt.toFixed(0) +
    ' W; there in ' + arrived.toFixed(1) + ' s, ' + over.toFixed(2) + ' m past it at most');
  assert(Math.abs(top - V) < .6, 'its cruise');
  assert(Math.abs(leanAt - want) < 1.2, 'its lean is not its drag over its weight');
  assert(arrived != null && arrived < 30 && over < 1.5, 'it overshoots or never arrives');
});

test('a wind: it finds the lean that holds it, untold, and the moving air makes the hover cheaper', () => {
  const s = battle(), d = up(s, { x: 9, y: 0 }), H = S.rotorHover(R); run(s, d, 25);
  const x0 = d.watch.x, w = s.windAt(d.x, d.y, 18, s.time), u = Math.hypot(w.x, w.y);
  let off = 0, l = 0, p = 0, n = 0; run(s, d, 10, () => { off = Math.max(off, Math.hypot(d.x - x0, d.y - d.watch.y)); l += lean(d); p += d.power; n++; });
  const want = deg(Math.atan(.5 * 1.225 * R.cdA * u * u / (R.m * 9.81)));
  console.log('  ' + u.toFixed(1) + ' m/s at its height: within ' + off.toFixed(2) + ' m of its place, leaning ' + (l / n).toFixed(1) + ' deg into it (' + want.toFixed(1) + '), on ' +
    (p / n).toFixed(0) + ' W against ' + H.power.toFixed(0) + ' in still air');
  assert(off < .5, 'the wind carries it off');
  assert(Math.abs(l / n - want) < 1, 'its lean into the wind');
  assert(p / n < H.power, 'air moving across the discs should cost less (Glauert)');
});

test('flat out and run dry: the battery\'s power sets its top speed, under what its lean alone would give; dry, it falls', () => {
  const s = battle({ mapSize: 960 }), d = up(s); run(s, d, 8);
  d.watch = { x: d.x + 5000, y: d.y }; let top = 0, pTop = 0;
  for (let t = 0; t < 14; t += DT) { S.droneForceFly(s, d, d.watch, 80, DT, s.heightAt(d.x, d.y) + 18); if (d.speed > top) { top = d.speed; pTop = d.power; } }
  const byLean = Math.sqrt(R.m * 9.81 * Math.tan(R.tilt) / (.5 * 1.225 * R.cdA));
  const s2 = battle(), e = up(s2), H = S.rotorHover(R); let dry = null, down = null;
  for (let t = 0; t < 900 && down == null; t += DT) { s2.halterStep(e, DT); if (dry == null && e.charge === 0) dry = t; if (e.state === 'DOWN') down = t; }
  console.log('  flat out ' + top.toFixed(1) + ' m/s on ' + pTop.toFixed(0) + ' W (the cells give ' + R.pmax + '; its lean alone would give ' + byLean.toFixed(1) + '); hovering, dry at ' +
    (dry / 60).toFixed(1) + ' min (' + (H.endurance / 60).toFixed(1) + ' by its power), on the ground ' + (down - dry).toFixed(1) + ' s later at ' + e.hitV.toFixed(1) + ' m/s');
  assert(top > 28 && top < byLean, 'top speed');
  assert(pTop > R.pmax * .9 && pTop < R.pmax * 1.05, 'flat out it is at the cells\' power');
  assert(Math.abs(dry - H.endurance) / H.endurance < .05, 'endurance');
  assert(down != null && e.hitV > 10, 'with no battery it falls');
});

/* ---- the hunt and the landing ---- */
/* one man of side 0 alone under open sky in the middle of the field, his mates sent to a corner; a halter 90 m off */
function alone(o) {
  const s = battle(o); s.wind = { x: 0, y: 0, speed: 0 };
  const u = s.units.find((m) => m.team === 0 && m.alive && !m.vehicle); let at = null;
  for (let r = 0; r < 200 && !at; r += 6) for (let a = 0; a < 6.28; a += .5) { const x = s.map.w / 2 + Math.cos(a) * r, y = s.map.h / 2 + Math.sin(a) * r; if (!s.buildingAt(x, y) && s.droneCover({ x, y }) === 0) { at = { x, y }; break; } }
  for (const m of s.units) if (m !== u && m.team === 0) { m.x = 10; m.y = 10; }
  u.x = at.x; u.y = at.y; u.path = []; u._speed = 0; u.posture = 'stand'; u.angle = 0;
  const d = s.halterLaunch(1, { x: u.x - 90, y: u.y + 20 }); d.agl = 16; d.watch = { x: u.x - 30, y: u.y };
  return { s, u, d };
}
/* the man moved by hand (a test bed): toward the velocity he wants at no more than his legs give, 6 m/s^2 */
function legs(u, wantAngle, v) {
  u.v = u.v || { x: 0, y: 0 }; const wx = Math.cos(wantAngle) * v - u.v.x, wy = Math.sin(wantAngle) * v - u.v.y, w = Math.hypot(wx, wy), q = Math.min(1, 6 * DT / (w || 1));
  u.v.x += wx * q; u.v.y += wy * q; u.angle = Math.atan2(u.v.y, u.v.x); u.x += u.v.x * DT; u.y += u.v.y * DT; u._speed = Math.hypot(u.v.x, u.v.y);
}
function hunt(sc, seconds, move) {
  const { s, u, d } = sc; let t = 0;
  for (; t < seconds && d.state !== 'ON' && d.state !== 'AWAY' && d.state !== 'DOWN'; t += DT) { if (move) move(u, t); s.halterStep(d, DT); s.time += DT; }
  return t;
}

test('it lands on a standing man\'s head: on his helmet\'s crown, or lower on a bare head, gently and near the middle', () => {
  const A = alone(), tA = hunt(A, 30), hA = S.halterHead(A.s, A.u), eA = A.s.eyeAt(A.u, {});
  const B = alone(); B.u.headgear = 'none'; const tB = hunt(B, 30), hB = S.halterHead(B.s, B.u), eB = B.s.eyeAt(B.u, {});
  console.log('  helmet (' + S.helmetOf(A.u, A.s).type + '): on in ' + tA.toFixed(1) + ' s, ' + (A.d.touch.miss * 100).toFixed(1) + ' cm off the middle at ' + A.d.touch.v.toFixed(2) + ' m/s, its feet ' +
    ((A.d.z - eA.z) * 100).toFixed(1) + ' cm over his eyes; bare: on in ' + tB.toFixed(1) + ' s, ' + ((B.d.z - eB.z) * 100).toFixed(1) + ' cm over his eyes');
  assert(A.d.state === 'ON' && B.d.state === 'ON' && tA < 12 && tB < 12, 'it did not land');
  assert(A.u.halter === A.d.id && A.d.quiet === true && A.d.rpm === 0, 'on him its rotors are stopped and he carries it');
  assert(A.d.touch.miss <= HL.grip.reach && A.d.touch.v <= HL.grip.speed, 'the clamp\'s reach and speed');
  assert(hA.bare === false && hB.bare === true && A.d.z - eA.z > B.d.z - eB.z + .01, 'a helmet stands it higher than a bare head');
});

test('a man who runs and jinks on his own legs is caught all the same; under a roof he is not gone for', () => {
  const zig = (u, t) => legs(u, (Math.floor(t) % 2 ? 1 : -1) * Math.PI / 4, 5.5);
  const A = alone(), tA = hunt(A, 60, zig);
  const B = alone(); let roof = null;
  for (const b of B.s.buildings || []) { const x = b.x + b.w / 2, y = b.y + b.h / 2; if (B.s.droneCover({ x, y }) >= 1) { roof = { x, y }; break; } }
  let pick = 'no house on this field';
  if (roof) { B.u.x = roof.x; B.u.y = roof.y; B.d.x = roof.x - 30; B.d.y = roof.y; B.d.z = B.s.heightAt(B.d.x, B.d.y) + 16; const p = B.s.halterPick(B.d); pick = p ? 'picked ' + p.id : 'nobody'; }
  console.log('  running 5.5 m/s, turning 90 degrees every second: on his head in ' + tA.toFixed(1) + ' s after ' + A.d.tries + ' misses, at ' + (A.d.touch ? A.d.touch.v.toFixed(2) : '-') +
    ' m/s against his head; the man under a roof: ' + pick);
  assert(A.d.state === 'ON' && tA < 40, 'a man cannot outrun it in the open');
  assert(!roof || pick === 'nobody', 'it went for a man it cannot come down on');
});

test('from its height it does not fly down: it falls with its rotors all but stopped, and he hears it about a second before it is on him', () => {
  const out = [];
  for (const v of [0, 5.5]) {
    const A = alone(); A.d.agl = 350; A.d.x = A.u.x - 150; A.d.z = A.s.heightAt(A.d.x, A.d.y) + 350; A.d.watch = { x: A.u.x - 100, y: A.u.y };
    let heard = null, let0 = null, t = 0, vmax = 0, quietFall = 0;
    for (; t < 80 && A.d.state !== 'ON' && A.d.state !== 'AWAY'; t += DT) {
      if (v) legs(A.u, 0, v); A.s.halterStep(A.d, DT); A.s.time += DT;
      if (A.d.drop && let0 == null) let0 = t;
      if (A.d.drop) { vmax = Math.max(vmax, -A.d.vz); if (A.d.loud < .5) quietFall += DT; }
      if (t > 2 && heard == null && A.s.droneHeard(A.u, A.d)) heard = t;
    }
    out.push({ v, on: A.d.state === 'ON', t, heard, let0, vmax, quietFall, tries: A.d.tries, left: A.d.charge / (R.wh * R.usable * 3600) });
  }
  for (const o of out) console.log('  man at ' + o.v + ' m/s: let go at ' + o.let0.toFixed(1) + ' s from 350 m, falling at up to ' + o.vmax.toFixed(1) + ' m/s for ' + o.quietFall.toFixed(1) +
    ' s near silent; first heard ' + (o.t - o.heard).toFixed(2) + ' s before it is on his head; ' + o.tries + ' misses; battery left ' + (o.left * 100).toFixed(0) + ' %');
  const vt = Math.sqrt(2 * R.m * 9.81 / (1.225 * R.cdA));
  for (const o of out) {
    assert(o.on && o.tries === 0, 'it did not take him first time');
    assert(o.heard != null && o.heard > o.let0 && o.t - o.heard < 3, 'he heard it long before it was on him');
    assert(o.vmax < vt + .5 && o.vmax > vt - 3, 'it falls at what its drag gives');
  }
  assert(out[0].t - out[0].heard < 1.6, 'a standing man has more than a second and a half of warning');
});

test('whom it takes: the man down before the man standing, the man alone before the man among his mates', () => {
  const { s, u, d } = alone(), mates = s.units.filter((m) => m.team === 0 && m.alive && !m.vehicle && m !== u).slice(0, 4);
  /* u stands with two mates at his shoulder; a fourth man stands alone 40 m off; a fifth lies wounded by the group */
  const [m1, m2, far, hurt] = mates;
  for (const [m, dx, dy] of [[m1, 2, 1], [m2, -2, 1], [far, 0, 40], [hurt, 3, -2]]) { m.x = u.x + dx; m.y = u.y + dy; m.path = []; m._speed = 0; m.posture = 'stand'; }
  d.x = u.x - 40; d.y = u.y + 15; d.z = s.heightAt(d.x, d.y) + 16; d.heading = 0;
  const first = s.halterPick(d);
  s.incapacitate(hurt, false, 'test');
  const second = s.halterPick(d);
  console.log('  five men in its picture: it takes ' + (first === far ? 'the man standing alone' : 'man ' + first.id) + '; with one of the group down, ' + (second === hurt ? 'the man down' : 'man ' + (second && second.id)));
  assert(first === far, 'the man alone');
  assert(second === hurt, 'the man down');
});

/* ---- the install ---- */
test('what a head\'s kit leaves it: the helmet\'s own shell is asked, place by place', () => {
  const HM = S.helmetModel, out = {};
  for (const type of ['highcut', 'round', 'fullcut']) out[type] = Object.keys(HL.sites).filter((k) => !HM.covers({ type, k: 1 }, HL.sites[k].p));
  const A = alone(), withHelmet = S.halterSites(A.s, A.u); A.u.headgear = 'none'; const bare = S.halterSites(A.s, A.u);
  console.log('  open under a high-cut: ' + out.highcut.join(', ') + '; a round shell: ' + out.round.join(', ') + '; a full-cut: ' + out.fullcut.join(', ') +
    '. This man (' + withHelmet.helmet + '): the most link ' + withHelmet.most.toFixed(2) + '; bare-headed ' + bare.most.toFixed(2));
  assert(out.highcut.includes('templeL') && !out.highcut.includes('crown'), 'a high-cut shell leaves the temples and covers the crown');
  assert(!out.round.includes('templeL') && out.round.includes('nape'), 'a round shell leaves the nape');
  assert(out.fullcut.join() === 'neck', 'a full-cut shell leaves only the neck');
  assert(bare.most > withHelmet.most && bare.open[0] === 'crown', 'a bare head is the best head it can have');
});

test('what comes of it is read off the link, his own need and his heart: his, the works\', nobody\'s, dead, or held and wanted', () => {
  const s = battle(), men = s.units.filter((m) => m.team === 0 && m.alive && !m.vehicle).slice(0, 4), got = [];
  const cases = [['joined', { most: .81, seat: 1, link: .8, sites: ['templeL', 'templeR', 'nape'] }], ['mad', { most: .81, seat: .6, link: .45, sites: ['templeL', 'templeR', 'nape'] }],
    ['dud', { most: .08, seat: 1, link: .08, sites: ['neck'] }], ['dead', { most: .31, seat: .2, link: .06, sites: ['nape', 'neck'] }]];
  cases.forEach(([want, I], i) => {
    const u = men[i], d = s.halterLaunch(1, { x: u.x, y: u.y }); d.state = 'ON'; d.on = u.id; u.halter = d.id; u.haltered = { by: 1, phase: 'TAKE', outcome: null };
    Object.assign(I, { phase: 'TAKE', t: 0, held: true, shake: 0 }); d.inst = I; if (want === 'joined') s.ensurePerson(u).stress = 0;
    const squad = u.squad; S.halterOutcome(s, d, u, I);
    got.push(want + ' -> ' + I.outcome + ' (link ' + I.link.toFixed(2) + ' of ' + I.need.toFixed(2) + ' needed, cost ' + I.cost.toFixed(2) + ' of ' + I.stands.toFixed(2) + ')');
    if (want === 'joined') { assert(I.outcome === 'joined' && u.team === 1 && u.turned && u.turned.from === 0 && u.squad !== squad && u.alive && u.halter === d.id, 'he is the works\' man, up, in a section of theirs, the halter still on him'); }
    if (want === 'mad') assert(I.outcome === 'mad' && u.team === 0 && u.alive && u.broken && u.halter == null && d.state === 'AWAY', 'broken, nobody\'s, and it has left him');
    if (want === 'dud') assert(I.outcome === 'dud' && u.incapacitated && u.custody === 1 && u.wanted === 1 && u.halter === d.id, 'held where he lies, the works\' to collect');
    if (want === 'dead') assert((I.outcome === 'dead' || I.outcome === 'seized') && !u.alive && d.state === 'AWAY', 'a bad deep seat is past what a heart stands');
  });
  console.log('  ' + got.join('; '));
});

test('hands: his own cannot break it in the 2.2 s he has; a mate at his side has his strap undone and it off him before it seats', () => {
  const bed = (mate) => {
    const A = alone(); A.d.agl = 16; A.d.x = A.u.x - 20; A.d.z = A.s.heightAt(A.d.x, A.d.y) + 16; A.d.targetId = A.u.id; A.d.state = 'STOOP';
    let m = null; if (mate) { m = A.s.units.find((v) => v.team === 0 && v.alive && !v.vehicle && v !== A.u); m.x = A.u.x + 1; m.y = A.u.y; m.suppression = 0; }
    let t = 0, k = 0, on = null, still = null, off = null; const d = A.d;
    for (; t < 60; t += DT) {
      A.s.halterStep(d, DT); if (++k % 3 === 0) A.s.halterHands(); A.s.time += DT;
      if (on == null && d.state === 'ON') on = t; if (still == null && d.inst && d.inst.held) still = t;
      if (on != null && d.state !== 'ON') { off = t; break; } if (d.inst && d.inst.phase === 'SEAT') break;
    }
    return { A, m, on, still, off, d };
  };
  const one = bed(false), two = bed(true);
  console.log('  alone: his body is not his ' + (one.still - one.on).toFixed(1) + ' s after it lands; he heaved ' + one.d.inst.heaves + ' times with ' + one.d.inst.ownForce.toFixed(0) + ' N against ' +
    one.d.inst.ownHold.toFixed(0) + '. With a mate: off him ' + (two.off - two.on).toFixed(1) + ' s after it landed (' + two.A.u.haltered.outcome + '), his helmet ' + (two.A.u.helmetLost ? 'gone with it' : 'on') +
    ', the halter ' + two.d.state);
  assert(one.off == null && one.still != null && Math.abs(one.still - one.on - 2.2) < .2 && one.d.inst.ownForce < one.d.inst.ownHold, 'alone he does not get it off');
  assert(two.off != null && two.A.u.haltered.outcome === 'freed by a mate' && two.A.u.helmetLost && two.A.u.alive && two.A.u.halter == null, 'a mate at his side frees him');
});

test('is he still ours: a turned man is nobody\'s enemy to his old section until he has fired, and for a moment after', () => {
  const s = battle(), men = s.units.filter((m) => m.team === 0 && m.alive && !m.vehicle), u = men[0], mate = men.find((m) => m !== u && m.squad === u.squad), other = men.find((m) => m.squad !== u.squad);
  mate.x = u.x + 6; mate.y = u.y; other.x = u.x - 6; other.y = u.y;
  assert(s.changeSide(u, 1, 'test') && u.team === 1, 'he did not change sides');
  const before = S.turnedKnown(s, mate, u);
  for (let i = 0; i < 12 && u.turned.shownAt == null; i++) { u.shotAt = s.time; s.step(DT); }
  const shown = u.turned.shownAt; let tMate = null, tOther = null;
  for (let t = 0; t < 12 && (tMate == null || tOther == null); t += .05) { s.time += .05; if (tMate == null && S.turnedKnown(s, mate, u)) tMate = s.time - shown; if (tOther == null && S.turnedKnown(s, other, u)) tOther = s.time - shown; }
  console.log('  before he has fired: ' + (before ? 'an enemy' : 'a mate getting up') + '; after: a man of another section takes ' + tOther.toFixed(1) + ' s to see him for what he is, a man of his own ' + tMate.toFixed(1) + ' s');
  assert(before === false && shown != null, 'he was known for an enemy before he had done anything');
  assert(tOther > .4 && tMate > tOther * .9 && tMate < 12, 'the moment it takes');
});

test('what the works does with him: he walks back to his section holding his fire and calling a mate by name, and fires from among them; it works once', () => {
  const s = battle(), men = s.units.filter((m) => m.team === 0 && m.alive && !m.vehicle), u = men[0], mate = men[1], third = men[2];
  for (const m of s.units) if (m.team === 0 && m !== u && m !== mate && m !== third) { m.x = 20; m.y = 20; }
  for (const m of s.units) if (m.team === 1) { m.x = s.map.w - 20; m.y = s.map.h - 20; }
  mate.x = u.x + 22; mate.y = u.y; mate.angle = 0; third.x = u.x + 60; third.y = u.y;      // the mate looks away from him
  const d = s.halterLaunch(1, { x: u.x, y: u.y }); d.state = 'ON'; d.on = u.id; u.halter = d.id; d.inst = { phase: 'DONE', t: 0, held: false, outcome: 'joined', sites: [], shake: 0 }; s.changeSide(u, 1, 'halter');
  let held = 0, hails = 0, sprung = null;
  for (let t = 0; t < 40 && !sprung; t += DT) { s.step(DT); mate.angle = 0; if (u.roe === 'hold') held++; if (u.turned.sprung) sprung = u.turned.sprung; }
  hails = Math.max(hails, sprung ? sprung.calls : 0);
  console.log('  he held his fire for ' + (held * DT).toFixed(1) + ' s, called a mate by name ' + hails + ' time' + (hails === 1 ? '' : 's') + ', and his rifle came up ' + (sprung ? sprung.far.toFixed(1) + ' m from him (' + sprung.why + ')' : 'never'));
  assert(sprung && (sprung.why === 'unseen' || sprung.why === 'close') && sprung.far < 15.5 && held * DT > 1 && hails >= 1, 'he did not walk in and spring it');
  /* a man who has learnt knows the next one on sight, unfired */
  const v = men[3], w = men[4]; v.x = third.x + 30; v.y = third.y; const d2 = s.halterLaunch(1, { x: v.x, y: v.y }); d2.state = 'ON'; d2.on = v.id; v.halter = d2.id; d2.inst = { phase: 'DONE', t: 0, held: false, outcome: 'joined', sites: [], shake: 0 }; s.changeSide(v, 1, 'halter');
  const naive = S.turnedKnown(s, third, v); third.knowsTurned = s.time; let known = null;
  for (let t = 0; t < 12 && known == null; t += .1) { s.time += .1; if (S.turnedKnown(s, third, v)) known = t; }
  console.log('  the next one, to a man who has not learnt: ' + (naive ? 'an enemy' : 'a mate') + '; to one who has, an enemy ' + (known == null ? 'never' : known.toFixed(1) + ' s after he sees the thing on his head') + ', without a shot fired');
  assert(naive === false && known != null && known < 8, 'learning did not carry to the next man');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message || e)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
