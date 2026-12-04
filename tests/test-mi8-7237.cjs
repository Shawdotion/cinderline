/* The Mi-8, rebuilt 7.237: the Mi-8 built as a Mi-8 is, and its cabin, its men and its doors with it. Shape and direction:
   - its hull, from its own lofted sections (river-fx.ts hullOf): the nose 5.5 m ahead of the mast, 2.5 m across at its
     widest; the cabin's square box (2.34 m by 1.80) inside the skin's lining at every corner along it, the benches'
     outboard edges and the panel inside it too
   - its rotors as a Mi-8's: the tail rotor's disc clear of the main rotor's (in plan, behind its tips), upright on the
     pylon's port side; 18.4 to 18.5 m from the nose to the pylon's end
   - its cabin where its hull is: no bench in the door, the crew's eyes inside the hull under the glazing, the gun's
     pivot in the door; the boom above a man's head all the way, and the clamshell's let-off point clear of the aircraft
     on the ground (Solid on the ground 7.229) and of its turning tail rotor
   node tests/test-mi8-7237.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
/* the hull's drawing (a page script) on a stub page: only its shape is read */
globalThis.window = globalThis; globalThis.rebuildDistrict = function () { };
globalThis.document = { createElement: () => ({ getContext: () => null, style: {}, appendChild() { } }), addEventListener() { }, getElementById() { return null; }, querySelector() { return null; }, body: { appendChild() { } }, head: { appendChild() { } } };
require(path.join(TREE, 'river-fx.js'));
const CC = require(path.join(TREE, 'cabin.js'));
const S = CinderSim.Simulation, RS = CinderRotors, FX = CinderRiverFX;
const tests = []; const test = (n, f) => tests.push([n, f]);
const mesh = FX.meshOf('mi8', { col: (s) => s }, false);
const H = FX.hullOf('mi8'), C = RS.cabins.mi8, T = RS.TYPES.mi8;
const LINING = .04;

test('its hull: the nose 5.5 m ahead of the mast, 2.5 m across, the cabin\'s box, its benches and its panel inside the skin', () => {
  const nose = H.secs[0][0], W = 2 * Math.max(...H.secs.map((s) => s[1]));
  assert(Math.abs(nose - 5.5) < .02, 'the nose ' + nose + ' m ahead of the mast');
  assert(Math.abs(W - 2.5) < .02, 'widest ' + W.toFixed(2) + ' m (Mil: 2.5 m)');
  for (let x = C.aft; x <= C.fore + 1e-9; x += (C.fore - C.aft) / 20) for (const z of [C.floor, C.ceil]) {
    const room = H.skinAt(x, z) - LINING;
    assert(room >= C.wall - .005, 'the cabin\'s corner at x ' + x.toFixed(2) + ', z ' + z + ': the lining ' + room.toFixed(3) + ' m out, the wall ' + C.wall);
  }
  for (let i = 0; i < T.seats; i++) {
    const s = RS.seatAt(i), z = C.floor + C.seat.pan, out = C.wall;
    assert(H.skinAt(s[0], z) - LINING >= out - .005, 'bench ' + i + ' at x ' + s[0].toFixed(2) + ' against a wall inside the skin');
  }
  const P = C.panel;
  for (const [x, z] of [[P.x0, P.z0], [P.x0, P.z1], [P.x1, P.z0], [P.x1, P.z1]]) assert(H.skinAt(x, z) - LINING >= P.y, 'the panel\'s corner (' + x + ', ' + z + ') inside the lining: ' + (H.skinAt(x, z) - LINING).toFixed(3) + ' over ' + P.y);
});

test('its rotors as a Mi-8\'s: the tail rotor\'s disc clear of the main rotor\'s, upright on the port side; 18.4 to 18.5 m long', () => {
  const t = T.tail, clear = Math.abs(t.x) - t.r - T.rotorR;
  assert(clear > 0 && clear < .4, 'the tail rotor\'s disc ' + clear.toFixed(2) + ' m behind the main rotor\'s tips (it was 1.9 m inside them)');
  assert(t.y < 0 && t.cant === 0 && t.blades === 3 && Math.abs(2 * t.r - 3.91) < .01, 'three blades, 3.91 m, upright, to port: y ' + t.y);
  let tail = 0;
  for (const tri of mesh) for (let k = 0; k < 3; k++) tail = Math.min(tail, tri[k][0]);
  const L = H.secs[0][0] - tail;
  assert(L > 18.4 && L < 18.5, 'nose to the pylon\'s end ' + L.toFixed(2) + ' m (Mil: 18.42)');
});

test('its cabin where its hull is: no bench in the door, the crew\'s eyes under the glazing, the gun in the door, the boom over a man\'s head, the let-off point clear', () => {
  const D = C.holes.find((q) => q.key === 'door');
  for (let i = 0; i < T.seats; i++) {
    const s = RS.seatAt(i);
    for (const H of C.holes) if (H.kind === 'door' && (H.wall === 'port') === (s[1] < 0)) assert(s[0] + .235 <= H.x[0] || s[0] - .235 >= H.x[1], 'bench ' + i + ' at ' + s[0].toFixed(2) + ' clear of the ' + H.key + ' ' + H.x);
    assert(s[0] - .235 >= C.aft && s[0] + .235 <= C.fore, 'bench ' + i + ' inside the cabin');
  }
  const G = C.glazing;
  for (const k of ['commander', 'pilot']) {
    const e = C.crewEye[k];
    assert(e[0] > G.x0 && e[0] < G.x1 && e[2] > G.z0 && e[2] < G.z1, k + '\'s eye ' + e + ' under the glazing');
    assert(Math.abs(e[1]) < H.skinAt(e[0], e[2]) - .2, k + '\'s eye inside the hull');
  }
  const g = C.gun.pivot;
  assert(g[0] > D.x[0] && g[0] < D.x[1] && g[2] > D.z[0] && g[2] < D.z[1], 'the gun\'s pivot in the door: ' + g);
  const boom = T.parts.find((p) => p.name === 'tailBoom');
  assert(boom.z[0] >= 1.8, 'the boom\'s underside ' + boom.z[0] + ' m up (it was 1.6: a man let off behind the clamshell stood in it)');
  S.settings = { mode: 'battle', mapSize: 400, biome: 'summer', seed: 7235 };
  const s = new S(7235); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; }
  const at = s.rotorSpot({ x: 200, y: 200 }, RS.TYPES.h60, 60) || { x: 200, y: 200 };
  const h = s.rotorMake('mi8', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'T1' });
  h.spin = 1;
  for (const dr of T.doors) {
    const p = s.rotorToWorld(h, [dr.out[0], dr.out[1], 0]);
    assert(!S.rotorModel.inBody(s, p.x, p.y, .3), 'the ' + dr.key + '\'s let-off point (' + dr.out + ') clear of the aircraft and its tail rotor');
  }
});

test('its men out by all three ways at once, the front ones by the doors and the rear by the clamshell; a side door\'s men off on its own side', () => {
  S.settings = { mode: 'battle', mapSize: 'small', biome: 'summer', seed: 7235, squads: 2, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, timeOfDay: 'day', weather: 'CLEAR' };
  const s = new S(7235); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 8; u.y = 8 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const lz = s.rotorSpot({ x: s.map.w / 2, y: s.map.h / 2 }, RS.TYPES.h60, 150);
  const h = s.rotorMake('mi8', 0, { x: lz.x - 250, y: lz.y, h: 25, speed: 22, angle: 0, state: 'ENROUTE', callsign: 'T2' });
  const men = s.units.filter((u) => u.team === 0 && u.alive).slice(0, 12), seatX = new Map();
  for (const u of men) { s.rotorBoard(h, u); seatX.set(u.id, RS.seatAt(h.seats.indexOf(u.id))[0]); }
  const by = new Map(), was = s.rotorLetOff;
  s.rotorLetOff = function (hh, u, p) {
    if (hh === h) { const c = Math.cos(h.angle), sn = Math.sin(h.angle), dx = p.x - h.x, dy = p.y - h.y, lx = dx * c + dy * sn, ly = -dx * sn + dy * c;
      let best = null, bd = 1e9; for (const D of T.doors) { const d = Math.hypot(lx - D.out[0], ly - D.out[1]); if (d < bd) { bd = d; best = D.key; } } by.set(u.id, { key: best, u }); }
    return was.call(this, hh, u, p);
  };
  s.rotorFly(h, [{ x: lz.x - 50, y: lz.y }], 'land', { lz, task: 'insert', unload: true });
  let out = null;
  for (let i = 0; i < 30 * 90 && out == null; i++) { s.step(1 / 30); if (men.every((u) => !u.aboardHost)) out = s.time; }
  assert(out != null && by.size === men.length, 'all ' + men.length + ' out (' + by.size + ')');
  const n = { door: 0, port: 0, clamshell: 0 }, xs = { side: [], clamshell: [] };
  for (const [id, r] of by) { n[r.key]++; (r.key === 'clamshell' ? xs.clamshell : xs.side).push(seatX.get(id)); }
  console.log('  out by the starboard door ' + n.door + ', the port door ' + n.port + ', the clamshell ' + n.clamshell);
  assert(n.door > 0 && n.port > 0 && n.clamshell > 0, 'every way out used');
  const mean = (a) => a.reduce((p, q) => p + q, 0) / a.length;
  assert(mean(xs.side) > mean(xs.clamshell) + 1, 'the doors\' men sat forward (' + mean(xs.side).toFixed(2) + ' m) of the clamshell\'s (' + mean(xs.clamshell).toFixed(2) + ')');
  for (const [, r] of by) if (r.key !== 'clamshell' && r.u.goal) {
    const c = Math.cos(h.angle), sn = Math.sin(h.angle), ly = -(r.u.goal.x - h.x) * sn + (r.u.goal.y - h.y) * c;
    assert(Math.sign(ly) === (r.key === 'port' ? -1 : 1), 'a man of the ' + r.key + ' sent off on its own side: ' + ly.toFixed(1));
  }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log((tests.length - failed) + ' of ' + tests.length + ' pass');
process.exit(failed ? 1 : 0);
