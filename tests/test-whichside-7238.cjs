/* Which side 7.238: after Right-handed 7.234, the questions of left and right it left open. The battle's ground is x east,
   y south, z up (left-handed): facing f, his right is (-sin f, cos f) and his left (sin f, -cos f). A mirror keeps every
   distance, so every check asks a direction. Shape and direction:
   - a round that meets his right arm or leg wounds his right one, his left his left, whichever way he faces (wounds.ts
     sideOn into injuries.ts readWound: it had been a coin)
   - the page takes that side: the flesh event names the wound's side, and a heavy round takes off the arm or the leg on
     it; a burst takes the hand or the foot the battle took off, or the one nearest it (gore-fx.ts, page code run here)
   - a man hit in the arm twists away from it: his trunk turns toward his other side (ragdoll.ts Reaction)
   - the throw: coming straight on, he is drawn to his right front corner, over the thrower's right hip as a right-handed
     man turns in; with his weight going across, round the way it goes (wrestle.ts startThrow, unchanged: confirmed)
   - the arena's review map is drawn as a map, north at the top and east to the right: a man to the north is drawn above
     one to the south, and a man facing south has his facing drawn down the page (arena-ui.ts reviewDraw, page code)
   - vehicles: a door's frame has its +y on the vehicle's right; a tank's loader goes down his own hatch's side, and a van
     is boarded by the doors where doors.ts hangs them (boarding.ts, traffic.ts; Real sides 7.239 moved them to its right)
   - aircraft drawn from air-models.js are drawn as they are built: the Hawk's tail rotor on its right and the Apache's,
     the Hind's and the Hip's on their left, the Russian rotors clockwise seen from above and the American anticlockwise,
     and the Stork's dome square to its own radar's beam all the way round (battle-air.ts overSide and frame, page code)
   node tests/test-whichside-7238.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const RD = CinderRagdoll, J = RD.J, S = CinderSim.Simulation;
let n = 0;
function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { console.log('FAIL ' + name + ': ' + String(e.message).split('\n')[0]); process.exitCode = 1; } }
const page = (file, from, to) => { const w = fs.readFileSync(path.join(TREE, file), 'utf8'), i = w.indexOf(from), j = w.indexOf(to, i + 1); assert(i > 0 && j > i, 'no ' + from + ' in ' + file); return w.slice(i, j); };
const RIGHT = f => [-Math.sin(f), Math.cos(f)];
/* a rifleman alone in a cleared field */
function field() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = []; s.transports = [];
  return s;
}
const fresh = (s, u, f) => Object.assign(u, { alive: true, dead: false, incapacitated: false, x: 300, y: 300, angle: f, posture: 'stand', path: [], hp: 100, wounds: [], injury: null,
  vitals: { blood: 1, bleed: 0, shock: 0, brain: 0, chest: 0, abdomen: 0, arms: 0, legs: 0 } });
/* a 5.56 round met at a point on his side, travelling across him toward his middle */
function shoot(s, u, f, side, region) {
  const R = RIGHT(f), k = side === 'R' ? 1 : -1, off = region === 'arms' ? .265 : .105, z = region === 'arms' ? 1.2 : .4;
  return { x: u.x + R[0] * off * k, y: u.y + R[1] * off * k, z, vx: -R[0] * k * 900, vy: -R[1] * k * 900, vz: 0, energy: 1500, mass: .004, owner: null, hitRegion: region, kind: 'bullet', counted: true, bodyIgnored: new Set() };
}
const sideOf = u => { for (let i = u.wounds.length - 1; i >= 0; i--) if (u.wounds[i].side) return u.wounds[i].side; return null; };

test('A round that meets his right arm or leg wounds his right one, his left his left', () => {
  const s = field(), u = s.units[0];
  let k = 0;
  for (const f of [0, 1.3, -2.7, 2.2]) for (const region of ['arms', 'legs']) for (const side of ['R', 'L']) for (let i = 0; i < 3; i++) {
    fresh(s, u, f); s.time += 1;
    s.applyProjectileHit(u, shoot(s, u, f, side, region));
    assert.equal(sideOf(u), side, region + ' met on his ' + (side === 'R' ? 'right' : 'left') + ', facing ' + f + ': the wound on his ' + sideOf(u));
    k++;
  }
  console.log('  ' + k + ' rounds, each wound on the side the round met him');
});

test('The page takes that side: the flesh event names it, and a heavy round takes off that arm or leg', () => {
  /* the page's own watch (gore-fx.js: since One way 7.247 a watcher of the battle's applyProjectileHit at the battle's
     outlet, outlet.js, that emits what the page draws; it had been a wrapper), put on the battle's own outlet here */
  const events = [];
  new Function('S', 'P', 'emit', page('gore-fx.js', 'const OUT=S.outlet', "if(OUT&&HAS('blast'))"))(S, S.prototype, (sim, e) => events.push(e));
  const s = field(), u = s.units[0];
  for (const f of [0, 2.4]) for (const side of ['R', 'L']) {
    fresh(s, u, f); s.time += 1; events.length = 0;
    s.applyProjectileHit(u, shoot(s, u, f, side, 'arms'));
    const e = events.find(x => x.type === 'flesh');
    assert(e && e.side === side, 'the flesh event names the ' + (e && e.side) + ' side for a round on his ' + side);
  }
  /* the gib (gore-fx.js applyGib), its drawing stubbed: which joints it parts */
  const none = () => {}, gib = new Function('reseed', 'rnd', 'rr', 'clamp', 'chunk', 'mote', 'groundMark', 'wallMark', 'rayBoxes', 'gore', 'API', 'CinderRagdoll',
    page('gore-fx.js', 'function applyGib(', "/* A vehicle's magazine going up.") + '\nreturn applyGib;')(none, () => .5, (a, b) => (a + b) / 2, (v, a, b) => Math.max(a, Math.min(b, v)), none, none, none, none, () => null, 'full', { hAt: () => 0 }, RD);
  const cutBy = (spec, u, P) => { const cut = []; gib(u || { id: 1, x: 10, y: 20 }, { rd: { p: P || body(0), sever: (a, b) => cut.push([a, b]), split: none } }, spec); return cut; };
  for (const [region, side, want] of [['arms', 'R', [J.rSh, J.rEl]], ['arms', 'L', [J.lSh, J.lEl]], ['legs', 'R', [J.rKn, J.rFo]], ['legs', 'L', [J.lKn, J.lFo]]])
    assert.deepEqual(cutBy({ kind: 'round', region, energy: 8000, dir: { x: 1, y: 0, z: 0 }, side })[0], want, 'a heavy round on his ' + region + ', ' + side);
  /* a burst: the foot the battle took off, else the hand or the foot nearest it */
  assert.deepEqual(cutBy({ kind: 'blast', level: 1, k: 1, d: .8, from: { x: 10, y: 20, z: 0 } }, { id: 1, x: 10, y: 20, injury: { amputation: { region: 'legs', side: 'R' } } })[0], [J.rKn, J.rFo], 'the right foot, as his wounds say');
  /* a burst a little out to his right of his grip hand (his left hand is out ahead of it on the rifle) */
  const P = body(0), h = J.rHa * 3, Rt = RIGHT(0);
  assert.deepEqual(cutBy({ kind: 'blast', level: 1, k: 1, d: .5, from: { x: P[h] + Rt[0] * .3, y: P[h + 1] + Rt[1] * .3, z: P[h + 2] } }, null, P)[0], [J.rEl, J.rHa], 'the hand nearest the burst');
});
function body(f) {
  const out = new Float32Array(64 * 3);
  RD.livingPose(out, { x: 10, y: 20, g: 0, facing: f, posture: 'stand', moving: false, pace: 'walk', phase: 0, aiming: false, weapon: 'rifle', weaponId: 'm4a1', hc: 'low',
    build: { h: 1, w: 1, lean: 0, stride: 1, stance: 1, feet: 0, seed: 1, rate: 1, steady: 1, quick: 1 }, gait: { p: 0 }, strideScale: 0, gunY: 0, gunP: 0, life: { t: 0, seed: 1, rate: 1.6, sway: 0 } });
  return out;
}

test('A man hit in the arm twists away from it: his trunk turns toward his other side', () => {
  /* the shoulders' line, its bearing growing toward his right as the world's angles do */
  const yaw = P => Math.atan2(P[J.rSh * 3 + 1] - P[J.lSh * 3 + 1], P[J.rSh * 3] - P[J.lSh * 3]);
  for (const f of [0, 1.2, -2.5]) {
    const turn = {};
    for (const side of ['l', 'r']) {
      /* the round across him from the side it hit, so its push on the arm is along his shoulders and turns nothing */
      const P0 = body(f), R = RIGHT(f), k = side === 'l' ? 1 : -1, y0 = yaw(P0);
      const r = new RD.Reaction(P0, { region: 'arms', severity: .5, dir: { x: R[0] * k, y: R[1] * k, z: 0 }, dv: .02, side, facing: f, heightAt: () => 0, seed: 3 });
      let most = 0;
      for (let i = 0; i < 30; i++) { r.target(P0); r.step(1 / 60); const d = Math.atan2(Math.sin(yaw(r.pose()) - y0), Math.cos(yaw(r.pose()) - y0)); if (Math.abs(d) > Math.abs(most)) most = d; }
      turn[side] = most * 180 / Math.PI;
    }
    assert(turn.l > 2 && turn.r < -1, 'facing ' + f + ': hit in the left arm he turned ' + turn.l.toFixed(1) + ' deg toward his right, in the right ' + turn.r.toFixed(1));
    if (f === 0) console.log('  hit in the left arm he turns ' + turn.l.toFixed(1) + ' deg toward his right, in the right ' + (-turn.r).toFixed(1) + ' deg toward his left');
  }
});

test('The throw: straight on, to his right front corner over the thrower\'s right hip; across, round the way his weight goes', () => {
  /* wrestle.js startThrow as it stands, its helpers given: a man who knows wrestling (0.9) throws one coming on */
  const D = CinderDMath, W = S.wrestleModel.n, wr = u => u._wr || (u._wr = {});
  const start = new Function('W', 'wr', 'grOf', 'DM', 'velOf', 'gripOf', 'muOf', 'massOf', 'G', 'clamp', 'tierOf',
    page('wrestle.js', 'function startThrow(', 'function driveStep(') + '\nreturn startThrow;')(W, wr, () => .9, () => D, (sim, v) => v.vel, () => null, () => .8, () => 80, 9.81,
    (x, a, b) => Math.max(a, Math.min(b, x)), () => 'master');
  for (const f of [0, 1.1, -2.3]) {
    const F = [Math.cos(f), Math.sin(f)], R = RIGHT(f), L = [-R[0], -R[1]];
    const go = (vel) => { const u = { id: 0, x: 0, y: 0 }, v = { id: 1, x: F[0] * .55, y: F[1] * .55, vel };
      start({ time: 0, wrGauss: () => 0, bodyIntent: () => {}, gripsOn: () => [] }, u, v); return u._wr; };
    const on = go({ x: -F[0], y: -F[1] });
    assert.equal(on.kind, 'hip', 'coming on, the hip throw');
    const d = on.dir, along = d.x * F[0] + d.y * F[1], left = d.x * L[0] + d.y * L[1];
    /* the man thrown faces the thrower: his right is the thrower's left */
    assert(along < -.5 && left > .3, 'facing ' + f + ': straight on, drawn ' + (-along).toFixed(2) + ' forward and ' + left.toFixed(2) + ' to his right (the thrower\'s left)');
    const across = go({ x: -F[0] + R[0] * .6, y: -F[1] + R[1] * .6 }).dir;
    assert(across.x * R[0] + across.y * R[1] > .3, 'his weight going to the thrower\'s right, he goes round to it');
  }
});

test('The arena\'s review map: north at the top and east to the right, a man facing south drawn facing down the page', () => {
  /* arena-ui.js reviewAt and reviewDraw as the page has them, drawing to a canvas that notes what it draws */
  const calls = [], g = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => calls.push([k, ...a]), set: (o, k, v) => { o[k] = v; return true; } });
  const cv = { width: 400, getContext: () => g }, rv = { querySelector: () => cv }, RV = { t: 1 };
  const draw = new Function('rv', 'RV', page('arena-ui.js', 'function reviewAt(', '/* ---- the floor, drawn as the ground') + '\nreturn reviewDraw;')(rv, RV);
  /* three men standing still: A in the north-west facing south, B south of him facing east, C east of A */
  const tr = (x, y, a) => [0, x, y, a, 0, 0, 2, x, y, a, 0, 0];
  const R = { men: { 1: { name: 'A', team: 0 }, 2: { name: 'B', team: 0 }, 3: { name: 'C', team: 1 } }, log: [], first: {},
    review: { dt: .5, tracks: { 1: tr(5, 5, Math.PI / 2), 2: tr(5, 15, 0), 3: tr(15, 5, Math.PI) }, sight: [], fire: [], strokes: [], hits: [] } };
  draw({ arena: { rec: R, L: 20, zones: [], starts: [] }, map: { w: 20, h: 20 }, objects: [] });
  const discs = calls.filter(c => c[0] === 'arc' && c[3] === 8).map(c => [c[1], c[2]]);
  const ticks = []; for (let i = 0; i + 1 < calls.length; i++) if (calls[i][0] === 'moveTo' && calls[i + 1][0] === 'lineTo' && Math.abs(Math.hypot(calls[i + 1][1] - calls[i][1], calls[i + 1][2] - calls[i][2]) - 16) < 1e-6) ticks.push([calls[i + 1][1] - calls[i][1], calls[i + 1][2] - calls[i][2]]);
  assert.equal(discs.length, 3, 'three men drawn'); assert.equal(ticks.length, 3, 'three facings drawn');
  const [A, B, C] = discs;
  assert(B[1] > A[1] + 50, 'B, ten metres south of A, is drawn below him: ' + A[1].toFixed(0) + ' -> ' + B[1].toFixed(0));
  assert(C[0] > A[0] + 50 && Math.abs(C[1] - A[1]) < 1, 'C, east of A, to his right on the page');
  assert(ticks[0][1] > 15, 'A faces south: his facing drawn down the page (' + ticks[0].map(v => v.toFixed(0)) + ')');
  assert(ticks[1][0] > 15, 'B faces east: drawn to the right'); assert(ticks[2][0] < -15, 'C faces west: drawn to the left');
});
test("Vehicles: a door's +y is the vehicle's right; the loader goes down his own hatch's side; a van is boarded where its doors hang", () => {
  const s = field(), B = S.boardingModel;
  for (const f of [0, 2.2, -1.4]) {
    const v = { x: 300, y: 300, angle: f, w: 5.4, d: 2.2 }, R = RIGHT(f), side = q => (q.hx - v.x) * R[0] + (q.hy - v.y) * R[1];
    assert(side(s.doorAt(v, { x: 0, y: 1 }, 0)) > .5, 'a door at y +1 on the right');
    /* the loader: his hatch on the turret's left (hatchAt, the turret's frame has the same +y), his way down that side */
    assert(B.hatchAt.Loader.y < 0 && side(s.doorAt(v, B.hatches.Loader, 0)) < -.5, 'the loader goes down the side of his own hatch');
    for (const st of ['Commander', 'Gunner', 'Driver']) assert(Math.sign(B.hatchAt[st].y) === Math.sign(B.hatches[st].y), st + ': down his own side');
    /* a van: its cab's passengers' door and its sliding door, on the side doors.ts hangs its sliding door */
    const D = B.kinds.van.doors, slide = S.vehicleDoorModel.specsOf(s, { vehicleClass: 'van' }).find(q => q.kind === 'slide');
    assert(slide && (slide.side === 1 || slide.side === -1), 'no sliding door on the van');
    assert(side(s.doorAt(v, D[0], 0)) * slide.side > .5 && side(s.doorAt(v, D[1], 1)) * slide.side > .5, 'the van boarded on the side its sliding door hangs');
  }
});

test("Aircraft drawn as built: tail rotors on their own sides, rotors their own ways round, the Stork's dome square to its beam", () => {
  require(path.join(TREE, 'air-models.js'));   // the models (the page loads them after the battle's scripts)
  const AM = globalThis.CinderAirModels, K = new Function('AM', 'MODELS', page('battle-air.js', 'function overSide(', 'function draw(') + ';return {model, frame, mul, partMatrix};')(AM, {});
  const at = (M, p) => [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]];
  for (const name of Object.keys(AM.MODELS)) assert(K.model(name).overSide, name + ' drawn as its mirror image');
  const bearing = (M, part, ang, p) => { const Q = K.mul(M, K.partMatrix(part.pivot, part.axis, ang)), a = at(Q, [0, 0, 0]), b = at(Q, p); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  for (const f of [0, 2.5]) {
    const M = K.frame(0, 0, 100, f, 0, 0, 1), R = RIGHT(f);
    for (const [name, tail, cw] of [['hawk', 1, false], ['apache', -1, false], ['hind', -1, true], ['hip', -1, true]]) {
      const md = K.model(name), tr = md.parts.find(q => q.name === 'tailrotor'), ro = md.parts.find(q => q.name === 'rotor');
      const w = at(M, tr.pivot), lat = w[0] * R[0] + w[1] * R[1];
      assert(Math.sign(lat) === tail, name + ': its tail rotor ' + (lat > 0 ? 'on its right' : 'on its left') + ' (' + lat.toFixed(2) + ' m)');
      /* a world bearing grows clockwise seen from above (x east, y south), so a rotor turning clockwise turns its blade's */
      const d = Math.atan2(Math.sin(bearing(M, ro, .3, [3, 0, 0]) - bearing(M, ro, .2, [3, 0, 0])), Math.cos(bearing(M, ro, .3, [3, 0, 0]) - bearing(M, ro, .2, [3, 0, 0])));
      assert((d > 0) === cw, name + ': its rotor turning ' + (d > 0 ? 'clockwise' : 'anticlockwise') + ' seen from above');
    }
    /* the Stork: the battle sets its dome to the radar's turn (aew.ts), and its radar's beam points a right angle round from
       it (radar.ts mountRead: psi, the heading and a quarter turn); the dome's band, the antenna's top, lies square to it */
    const md = K.model('aew'), dome = md.parts.find(q => q.dome);
    for (const turn of [0, .6, 2.2, -1.1]) {
      const band = bearing(M, dome, -turn, [3, 0, 0]), beam = f + Math.PI / 2 + turn;
      assert(Math.abs(Math.cos(band - beam)) < 1e-3, 'facing ' + f + ', the dome turned ' + turn + ': its band ' + (band * 180 / Math.PI).toFixed(0) + ' deg against the beam ' + (beam * 180 / Math.PI).toFixed(0));
    }
  }
});
console.log(n + ' passed');
