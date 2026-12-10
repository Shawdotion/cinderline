/* Shot at 7.331: the halter's gaps closed. Shape and direction.
   node tests/test-shotat-7331.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HL = S.halterModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'rural', squads: 2, mapSize: 480,
  armour: 'full', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); const s = new S(seed || 7); s.wind = { x: 0, y: 0, speed: 0 }; if (S.gustModel) S.gustModel.on = false; return s; };
const DT = 1 / 30;
/* open ground near the middle of the field */
function openAt(s) {
  for (let r = 0; r < 200; r += 6) for (let a = 0; a < 6.28; a += .5) { const x = s.map.w / 2 + Math.cos(a) * r, y = s.map.h / 2 + Math.sin(a) * r; if (!s.buildingAt(x, y) && s.droneCover({ x, y }) === 0) return { x, y }; }
  return { x: s.map.w / 2, y: s.map.h / 2 };
}
/* a halter set in the air at a place, level, still (a test bed: nothing flies it unless the test steps it) */
function hung(s, x, y, agl) {
  const d = s.halterLaunch(1, { x, y }); d.z = s.heightAt(x, y) + agl; d.agl = agl; d.state = 'HOLD'; d.watch = { x, y }; d.heading = 0; d.nx = d.ny = 0; d.nz = 1; d.vx = d.vy = d.vz = 0;
  return d;
}
/* one rifle round on its way from a point at a point, flat and fast (no drop to speak of over 20 m) */
function round(s, from, to, speed) {
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, l = Math.hypot(dx, dy, dz), v = speed || 900;
  const p = { x: from.x, y: from.y, z: from.z, px: from.x, py: from.y, pz: from.z, vx: dx / l * v, vy: dy / l * v, vz: dz / l * v, team: 0, owner: 'test', kind: 'bullet', energy: 1700, mass: .004, drag: 0,
    penetration: 0, round: null, blastScale: 1, muzzle: v, life: 2, ignored: new Set(), bounces: 0, air: true };
  s.projectiles.push(p); return p;
}

test('its body to a round: a duct takes a rotor, the spine kills it, between them is air', () => {
  const d = { kind: 'halter', state: 'HOLD', x: 0, y: 0, z: 10, heading: 0, nx: 0, ny: 0, nz: 1 }, c = { x: 0, y: 0, z: 10 };
  const up = (x, y) => S.halterCrossed(d, c, { x, y, z: 9 }, { x, y, z: 11 }).map((k) => k.part).join('+') || 'nothing';
  const side = S.halterCrossed(d, c, { x: -1, y: .115, z: 10.03 }, { x: 1, y: .115, z: 10.03 }).map((k) => k.part);
  /* how much of its 0.42 m square a round from below meets */
  let hit = 0, n = 0; for (let x = -.205; x < .21; x += .01) for (let y = -.205; y < .21; y += .01) { n++; if (up(x, y) !== 'nothing') hit++; }
  /* leaning 60 degrees nose down, the same shot from below meets it where the lean has put it */
  const lean = { ...d, nx: Math.sin(1.05), nz: Math.cos(1.05) }, leaned = S.halterCrossed(lean, c, { x: .115 * Math.cos(1.05), y: .115, z: 9 }, { x: .115 * Math.cos(1.05), y: .115, z: 11 }).map((k) => k.part);
  console.log('  from below: through a rotor ' + up(.115, .115) + ', the middle ' + up(0, 0) + ', between two ducts ' + up(.115, 0) + '; ' + (hit / n * 100).toFixed(0) + ' % of its square is something. ' +
    'From the side along a pair of ducts: ' + side.join(', ') + '. Leaning 60 degrees: ' + leaned.join(', '));
  assert(up(.115, .115) === 'duct0' && up(0, 0) === 'spine' && up(.115, 0) === 'nothing', 'the parts are not where they are');
  assert(hit / n > .5 && hit / n < .85, 'a round from below should meet most of it and not all');
  assert(side.length === 2 && leaned.length === 1 && /duct/.test(leaned[0]), 'it is not struck as it lies in the air');
});

test('a traced round: through a rotor it falls, through the gap it flies on; crossing at 30 m/s it is met only where it will be', () => {
  const s = battle(), at = openAt(s), g = s.heightAt(at.x, at.y);
  const shot = (aimDx, aimDy, vx) => {
    const d = hung(s, at.x, at.y, 6); d.vx = vx || 0;
    /* the round from 20 m south of it and level with it, at the given point of it (its own frame: x along the map's x) */
    const to = { x: d.x + aimDx, y: d.y + aimDy, z: d.z + .03 }, from = { x: to.x, y: to.y - 20, z: to.z };
    round(s, from, to);
    for (let i = 0; i < 4; i++) { s.time += DT; s.updateProjectiles(DT); if (d.state !== 'LOST') { d.x += d.vx * DT; } }
    const was = d.state; d.state = 'GONE'; return was;
  };
  const rotor = shot(.115, 0), gap = shot(.22, 0), tof = 20 / 900;
  const unled = shot(0, 0, 30), led = shot(30 * tof, 0, 30);
  const d = hung(s, at.x, at.y, 6); round(s, { x: d.x + .115, y: d.y - 20, z: d.z + .03 }, { x: d.x + .115, y: d.y, z: d.z + .03 });
  let t = 0; for (; t < 5 && d.state !== 'DOWN'; t += DT) { s.time += DT; s.updateProjectiles(DT); s.halterStep(d, DT); }
  console.log('  still: at a rotor ' + rotor + ', a hand\'s breadth outside its ducts ' + gap + '. Crossing at 30 m/s, the round ' + (tof * 1000).toFixed(0) + ' ms on its way: laid on it ' + unled +
    ' (it has gone ' + (30 * tof).toFixed(2) + ' m), laid that far ahead ' + led + '. Shot at 6 m it is on the ground ' + t.toFixed(2) + ' s later (' + Math.sqrt(2 * 6 / 9.81).toFixed(2) + ' s for a stone)');
  assert(rotor === 'LOST' && gap === 'HOLD', 'the round did not do what its path says');
  assert(unled === 'HOLD' && led === 'LOST', 'a crossing halter is met where it will be, not where it was');
  assert(d.state === 'DOWN' && t > 1 && t < 2.5 && s.drones.halterStats.shot >= 3, 'shot, it falls');
});

test('the men fire at one they know of, with the battle\'s own shot: near they hit it, far they mostly do not', () => {
  const out = [];
  for (const far of [12, 40]) {
    let fired = 0, struck = 0, down = 0, first = null;
    for (const seed of [7, 11, 23]) {
      const s = battle({}, seed), at = openAt(s), men = s.units.filter((m) => m.team === 0 && m.alive && !m.vehicle);
      for (const m of s.units) { if (m.team === 1) { m.x = s.map.w - 12; m.y = s.map.h - 12; } else if (!m.vehicle) { m.x = 12; m.y = 12; } m.path = []; }
      men.slice(0, 3).forEach((m, i) => { m.x = at.x - far; m.y = at.y + (i - 1) * 2; m.angle = 0; m.posture = 'stand'; m.suppression = 0; });
      const d = hung(s, at.x, at.y, 5);
      for (let t = 0; t < 8 && d.state === 'HOLD'; t += DT) { s.step(DT); if (first == null && s.drones.halterStats && s.drones.halterStats.firedAt) first = t; }
      const St = s.drones.halterStats || {}; fired += St.firedAt || 0; struck += St.struck || 0; if (d.state !== 'HOLD') down++;
    }
    out.push({ far, fired, struck, down, first });
  }
  for (const o of out) console.log('  three men ' + o.far + ' m from one hovering at 5 m, three battles of 8 s: ' + o.fired + ' rounds, ' + o.struck + ' through it, down in ' + o.down + ' of 3; first round ' +
    (o.first == null ? 'never' : o.first.toFixed(1) + ' s in'));
  assert(out[0].fired > 0 && out[1].fired > 0, 'nobody fired at it');
  assert(out[0].first > .3, 'a man fires before he has taken it in');
  assert(out[0].down >= out[1].down && out[0].struck / out[0].fired > out[1].struck / out[1].fired, 'it should be easier to hit near than far');
});

test('on a man\'s head: a round through a rotor leaves it working and unable to fly; through its spine it is dead, and he is free if it had not begun seating', () => {
  const s = battle(), men = s.units.filter((m) => m.team === 0 && m.alive && !m.vehicle), got = [];
  for (const [part, dx] of [['duct', .115], ['spine', 0]]) {
    const u = men[part === 'duct' ? 0 : 1]; u.posture = 'stand'; u.headgear = 'none'; u._helmetC = null;
    const d = s.halterLaunch(1, { x: u.x, y: u.y }); d.state = 'ON'; d.on = u.id; u.halter = d.id; d.heading = 0;
    for (let i = 0; i < 6; i++) { s.halterStep(d, DT); s.time += DT; }                    // carried: it is where his head is, gripping
    const to = { x: d.x + dx, y: d.y + (part === 'duct' ? .115 : 0), z: d.z + (part === 'duct' ? .03 : .02) };
    round(s, { x: to.x, y: to.y - 15, z: to.z }, to);
    for (let i = 0; i < 3; i++) { s.time += DT; s.updateProjectiles(DT); }
    got.push(part + ': ' + d.state + (d.crippled ? ', a rotor gone' : '') + ', he is ' + (u.halter != null ? 'still under it' : u.haltered.outcome) + (u.alive ? '' : ' (and hit)'));
    if (part === 'duct') assert(d.state === 'ON' && d.crippled && u.halter === d.id, 'a rotor shot off it on his head should not stop its work');
    else assert(d.state === 'DOWN' && u.halter == null && u.haltered.outcome === 'shot off him', 'shot through the spine it is finished and he is free');
  }
  console.log('  ' + got.join('; '));
});

test('"the halters turn men" goes over the radio: his section\'s net, then the command net, to the men whose sets hear it, and from them by mouth', () => {
  const s = battle({ squads: 3 }), mine = s.units.filter((m) => m.team === 0 && m.alive && !m.vehicle);
  for (const m of s.units) if (m.team === 1) { m.x = s.map.w - 12; m.y = s.map.h - 12; m.path = []; }
  for (let i = 0; i < 30; i++) s.step(DT);                                  // the command structure and the sets issued
  const X = S.radioNetParts, has = (m) => m.radio === true || !!(X && (X.endOf(s, m, 'prr') || X.endOf(s, m, 'vhf')));
  const sets = mine.filter(has), first = sets.find((m) => s.commandNet.squads[m.squad] && s.commandNet.squads[m.squad].leader !== m.id) || sets[0];
  first.knowsTurned = s.time; first._turnedHow = 'eye'; s.turnedMen = 1;      // (a man has turned somewhere: the system that spreads the word is awake)
  const t0 = s.time; let tOther = null;
  for (let t = 0; t < 40; t += DT) { s.step(DT); if (tOther == null && mine.some((m) => m.squad !== first.squad && m._turnedHow === 'net')) tOther = s.time - t0; }
  const recs = s.radioLog.filter((r) => r.type === 'TURNED'), by = (h) => mine.filter((m) => m._turnedHow === h).length, squads = new Set(mine.filter((m) => m.knowsTurned != null).map((m) => m.squad)).size;
  console.log('  ' + mine.length + ' men in ' + new Set(mine.map((m) => m.squad)).size + ' sections, ' + sets.length + ' with a set of some kind (' + mine.filter((m) => m.radio === true).length + ' on the command net). One man with a set knows: ' + recs.length + ' transmissions (' + recs.map((r) => r.net.split(':')[0].toLowerCase()).join(', ') +
    '); 40 s on, ' + by('net') + ' have it from the radio, ' + by('voice') + ' from a man beside them, in ' + squads + ' sections; ' + mine.filter((m) => m.knowsTurned == null).length + ' have not heard. Another section first had it ' +
    (tOther == null ? 'never' : tOther.toFixed(1) + ' s after he knew'));
  assert(recs.some((r) => /^SQUAD:/.test(r.net)) && recs.some((r) => /^COMMAND:/.test(r.net)), 'it did not go out on both nets');
  assert(tOther != null && tOther > 3, 'another section had it before the words were out');
  assert(mine.filter((m) => m._turnedHow === 'net').every(has), 'a man with no set had it from the radio');
});

test('the works comes for a man it holds: its nearest goes to him and carries him to its edge of the field with the battle\'s own carry; shot on the way, the man lies where he was dropped', () => {
  const bed = (shoot) => {
    const s = battle(), men = s.units.filter((m) => m.team === 0 && m.alive && !m.vehicle), u = men[0], at = openAt(s);
    for (const m of s.units) { if (m.vehicle) continue; if (m.team === 0 && m !== u) { m.x = 12; m.y = 12; } if (m.team === 1) { m.x = s.map.w - 25; m.y = at.y + (m.id % 5) * 3; } m.path = []; }
    u.x = s.map.w - 85; u.y = at.y; u.path = [];
    const d = s.halterLaunch(1, { x: u.x, y: u.y }); d.state = 'ON'; d.on = u.id; u.halter = d.id; u.haltered = { by: 1, phase: 'TAKE', outcome: null };
    const I = { phase: 'TAKE', t: 0, held: true, shake: 0, most: .08, seat: 1, link: .08, sites: ['neck'] }; d.inst = I; S.halterOutcome(s, d, u, I);
    const x0 = u.x, far0 = s.map.w - 8 - u.x; let took = null, method = null, who = null, t = 0, shotAt = null;
    for (; t < 320 && !u.extractedOff; t += DT) {
      s.step(DT);
      if (took == null && u.draggedBy != null) { took = t; who = s.unitById(u.draggedBy); method = who.carryMethod; }
      if (shoot && took != null && shotAt == null && u.x - x0 > far0 * .4) { shotAt = t; s.incapacitate(who, true, 'test'); }
      if (shotAt != null && t > shotAt + 20) break;
    }
    return { s, u, d, took, method, who, t, x0, far0, shotAt };
  };
  const A = bed(false), B = bed(true);
  console.log('  held ' + A.far0.toFixed(0) + ' m from the works\' edge: one of theirs has hold of him ' + (A.took == null ? 'never' : A.took.toFixed(0) + ' s on (' + A.method + ')') + ' and he is off the field at ' + A.t.toFixed(0) + ' s (' +
    (A.far0 / Math.max(1, A.t - A.took)).toFixed(2) + ' m/s with him). His carrier shot ' + (B.shotAt == null ? 'never' : (B.u.x - B.x0).toFixed(0) + ' m on') + ': 20 s later he is ' +
    (B.u.extractedOff ? 'gone' : B.u.draggedBy != null ? 'in another\'s hands' : 'lying where he was dropped') + ', still held and wanted: ' + (B.u.wanted === 1 && B.u.halter != null));
  assert(A.took != null && A.u.extractedOff && A.u.haltered.outcome === 'collected' && A.d.state === 'GONE' && A.s.drones.halterStats.collected === 1, 'he was not collected');
  assert((A.far0 / (A.t - A.took)) < 3, 'a man carrying another does not run');
  assert(B.shotAt != null && !B.u.extractedOff && B.u.x - B.x0 > 5, 'with his carrier shot he should still be on the field, part of the way');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
