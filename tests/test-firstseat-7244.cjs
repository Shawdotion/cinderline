/* First seat 7.244: the first of a helicopter's crew (crew[0]: the commander, or a gunship's pilot) sits on ONE side of
   the aircraft in everything that seats, draws, wounds, aims or looks with him, each type by its own practice: the Mi-8's
   commander and the Ka-52's pilot on the left, the H-60's (the DAP's, the HH-60's) and the MV-22's aircraft commander on
   the right (the UH-60's operator's manual: the pilot's seat on the right side). Direction only: each type flown at a
   heading that is not along an axis, every place turned into the battle's world and asked which side of the heading it
   is on, (p - o) . R with R = (-sin a, cos a), the aircraft's right in the battle's frame (x east, y south).
   For each type, crew[0]'s
   - seat as the battle keeps it (rotors.ts crewPlace) and his look's side and eye (pilot-look.ts)
   - drawn pose (river-cabin.js drawCrew, a type with a cabin) and face-camera neck (face-cam.js seatOf)
   - wound place: a round through the cockpit on his side meets him (rotors.ts rotorStrike), not the man beside him
   - field of view with the look switched off (heat.ts seen: a launch off his side is seen, off the other side not)
   - ejection seat point (ejection.ts) and the cockpit camera (cockpit.js, the gunships the player flies)
   all on the same side, and crew[1] on the other.
   node tests/test-firstseat-7244.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
globalThis.CinderTween = require(path.join(TREE, 'draw-tween.js'));
const CC = require(path.join(TREE, 'cabin.js'));
const S = CinderSim.Simulation, RT = CinderRotors.model, PL = CinderPilotLook, HT = CinderHeat;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* each type and the side its first seat is on: -1 left (port), +1 right (starboard) */
const FIRST = { mi8: -1, ka52: -1, h60: 1, dap: 1, hh60: 1, v22: 1 };
const A = .4, R = [-Math.sin(A), Math.cos(A)];
const sideOf = (h, w) => Math.sign((w.x - h.x) * R[0] + (w.y - h.y) * R[1]);
const sideL = (s, h, l) => sideOf(h, s.rotorToWorld(h, [l[0], l[1], l[2]]));

/* a page script's own function, lifted out of its file with its braces (strings and comments skipped) */
function lift(file, name) {
  const src = fs.readFileSync(path.join(TREE, file), 'utf8'), i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, file + ' has ' + name);
  let d = 0, q = null;
  for (let j = src.indexOf('{', i); j < src.length; j++) {
    const ch = src[j];
    if (q) { if (ch === '\\') j++; else if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { q = ch; continue; }
    if (ch === '/' && src[j + 1] === '*') { j = src.indexOf('*/', j) + 1; continue; }
    if (ch === '{') d++; else if (ch === '}' && --d === 0) return src.slice(i, j + 1);
  }
  throw new Error('no end to ' + name);
}
/* river-cabin.js's two pilots as drawn: drawCrew with what it draws with stood in, each skeleton's head kept (airframe) */
function drawnHeads(h) {
  const heads = [], C = RT.cabins[h.kind];
  const f = new Function('CC', 'GL', 'RD', 'crewDress', 'drawPilotSeat', 'toWorldPose', 'yawW', 'LP', 'WP', 'drawEngineer', 'drawGunner2',
    lift('river-cabin.js', 'pilotPose') + lift('river-cabin.js', 'drawCrew') + ';return drawCrew;')(
    CC, { shot: null }, () => null, () => ({}), () => {}, (P, src, dst) => dst.set(src), () => 0, new Float32Array(51), new Float32Array(51), () => {}, () => {});
  f({ skeleton: (WP) => heads.push([WP[CC.JN.head * 3], WP[CC.JN.head * 3 + 1], WP[CC.JN.head * 3 + 2]]) }, h, {}, C, 0, null);
  return heads;
}
const faceNeck = new Function('PLk', 'GLAZE', 'DEG', 'JET', 'jetHead', 'BA', lift('face-cam.js', 'seatOf') + ';return seatOf;')(
  () => PL, { mi8: { seat: 'armour' } }, Math.PI / 180, {}, null, null);
const ejectPoint = new Function('root', 'isRotor', lift('ejection.js', 'seatPoint') + ';return seatPoint;')(globalThis, () => true);
/* cockpit.js's SEAT: the battle's seat now; before, a table by kind */
const cockpitSeat = (() => {
  const m = fs.readFileSync(path.join(TREE, 'cockpit.js'), 'utf8').match(/const SEAT\s*=([^;]+);/);
  const v = m ? new Function('window', 'CinderPilotLook', 'return (' + m[1] + ')')(globalThis, PL) : null;
  return typeof v === 'function' ? v : v ? (h) => v[h.kind] || v.ka52 : null;
})();

function aircraft(kind) {
  S.settings = { mode: 'battle', mapSize: 400, biome: 'summer', seed: 7244 };
  const s = new S(7244); s.setAutoplay(true);
  const at = s.rotorSpot({ x: 200, y: 200 }, CinderRotors.TYPES[kind], 150);
  const h = s.rotorMake(kind, 0, { x: at.x, y: at.y, h: 120, speed: 0, angle: A, state: 'ENROUTE', callsign: 'FIRST 1' });
  return { s, h };
}
const facets = {};

test('every type seats its first man on its own side, and every place that has him agrees', () => {
  const bad = [];
  for (const [kind, want] of Object.entries(FIRST)) {
    const { s, h } = aircraft(kind), got = {};
    const P = PL.pilots(s).filter((q) => q.craft === h);
    for (const i of [0, 1]) {
      const w = i ? -want : want, row = {};
      row.seat = sideL(s, h, h.crew[i].seat);
      const Pi = P.find((q) => q.seat === i);
      row.look = Pi ? Pi.side : 0;
      row.eye = Pi ? sideL(s, h, PL.eyeOf(s, Pi)) : 0;
      row.face = Pi ? sideL(s, h, faceNeck(Pi).neck) : 0;
      row.eject = sideL(s, h, ejectPoint(s, h, i));
      if (RT.cabins[kind]) row.drawn = sideL(s, h, drawnHeads(h)[i]);
      if (cockpitSeat && h.type.role === 'gunship' && i === 0) row.cockpit = sideL(s, h, cockpitSeat(h));
      for (const [k, v] of Object.entries(row)) if (v !== w) bad.push(kind + ' crew[' + i + '] ' + k + ' on the ' + (v < 0 ? 'left' : v > 0 ? 'right' : 'nowhere') + ', not the ' + (w < 0 ? 'left' : 'right'));
      got[i] = row;
    }
    facets[kind] = got;
  }
  assert.deepEqual(bad, [], bad.join('\n'));
});

test('a round through the cockpit on his side meets him, not the man beside him', () => {
  const bad = [];
  for (const [kind, want] of Object.entries(FIRST)) {
    const { s, h } = aircraft(kind), e = h.crew[0].seat, ck = h.type.parts.find((p) => p.kind === 'crew');
    let met = null; s.rotorWoundCrew = (hh, who) => { met = who; return true; };
    /* level, across the aircraft from his side's skin, at his head's height on his type's side */
    const w = s.rotorToWorld(h, [e[0], want * Math.abs(e[1]), e[2]]), v = [-R[0] * want * 900, -R[1] * want * 900, 0];
    s.rotorStrike(h, ck.name, { x: w.x, y: w.y, z: w.z, vx: v[0], vy: v[1], vz: 0, energy: 40000, kind: 'bullet' });
    if (met !== 0) bad.push(kind + ': met crew[' + met + ']');
  }
  assert.deepEqual(bad, [], bad.join('\n'));
});

test('with the look switched off, a launch off his side is seen by him alone and one off the other side is not', () => {
  const LOOK = S.pilotLookModel, was = LOOK.on, bad = [];
  LOOK.on = false;
  try {
    for (const [kind, want] of Object.entries(FIRST)) {
      const { s, h } = aircraft(kind), z = s.rotorBase(h) + 1.8;
      h.crew.forEach((c, i) => { c.out = i !== 0; });
      for (const off of [1, -1]) {
        const b = h.angle + off * 1.2, at = { x: h.x + Math.cos(b) * 120, y: h.y + Math.sin(b) * 120, z };
        const m = { p: { ...at }, at, born: s.time, called: [], K: { sustain: [0, 0] } };
        const saw = HT.seen(s, h, m, true) === 'eyes';
        if (saw !== (off === want)) bad.push(kind + ': a launch on the ' + (off < 0 ? 'left' : 'right') + (saw ? ' seen' : ' not seen'));
      }
    }
  } finally { LOOK.on = was; }
  assert.deepEqual(bad, [], bad.join('\n'));
});

let fails = 0;
for (const [n, f] of tests) {
  try { f(); console.log('PASS ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n  ' + String(e.message).split('\n').slice(0, 12).join('\n  ')); }
}
if (process.env.FACETS) console.log(JSON.stringify(facets));
console.log((tests.length - fails) + '/' + tests.length + ' passed');
process.exit(fails ? 1 : 0);
