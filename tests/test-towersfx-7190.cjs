/* The towers drawn (Towers 7.190, piece A3: towers-fx.ts), through a stand-in renderer that records what it is handed.
   Shapes and directions: a lattice tower's legs stand on the battle's own piers and taper to the top; near, its bays are
   drawn member by member, far off as a veil, and a member under a pixel is as transparent as it is narrow; past the eye's
   far cut its silhouette comes inside the cut and its lamps stay where they stand; the lights are on and off by the
   battle's own law, all of a structure's together; nothing is drawn of a light that is not seen, what is drawn is never
   smaller than the eye's blur, and the renderer's own glare is handed the light that reaches the eye; the aureole widens
   with the air's depth, and inside a cloud the point is lost to a wide glow. node tests/test-towersfx-7190.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, CT = CinderTowers, LS = CinderLightSeen;
const f1 = (v, n) => Number(v).toFixed(n == null ? 1 : n);

/* the stand-in renderer: an eye, and a submission that records what it is handed (page only, so loaded after the battle) */
const rec = { seg: [], box: [], disc: [], glow: [], glare: [], vert: 0 };
const POV = { on: true, eye: { x: 0, y: 0, z: 1.7 }, focalPx: 660, far: 2600, F: [1, 0, 0], fovY: 1, cam: { aspect: 1.78 }, haze: 1 / 900 };
const api = { seg: (...a) => rec.seg.push(a), boxI: (...a) => rec.box.push(a), disc: (...a) => rec.disc.push(a), glowParticle: (...a) => rec.glow.push(a), flareGlare: (...a) => rec.glare.push(a),
  vert: () => rec.vert++, groundDecal: () => {}, hAt: () => 0, inView: () => true, SEG_SHADED: 4, DISC_SHADED: 4, view: { k: 4 },
  taperF: (f, a, b) => { const q = Math.round(b * 1000); return q > 0 && Math.abs(b - a) > 5e-4 ? f + q * 256 : f; }, dT: () => (globalThis.sim ? globalThis.sim.time : 0) };
const rgba = (r, g, b, a) => (((Math.max(0, Math.min(255, a * 255)) | 0) << 24) | ((Math.max(0, Math.min(255, b)) | 0) << 16) | ((Math.max(0, Math.min(255, g)) | 0) << 8) | (Math.max(0, Math.min(255, r)) | 0)) >>> 0;
globalThis.document = {};
globalThis.CinderGLCore = { rgba, unpack: (c) => [(c & 255) / 255, ((c >>> 8) & 255) / 255, ((c >>> 16) & 255) / 255, ((c >>> 24) & 255) / 255],
  packColour: (css) => { const h = String(css).slice(1); return rgba(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1); } };
globalThis.CinderGL = { pov: POV, look: { on: false }, active: true, api, internal: { dpr: 1 }, scene: { add() {} } };
globalThis.appendTacticalEntries = function () {};
require(path.join(GAME, 'towers-fx.js'));
const FXM = CinderTowersFX;
const alphaOf = (c) => ((c >>> 24) & 255) / 255;

function battle(tod) {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 4000, timeOfDay: tod || 'night', weather: 'CLEAR', lighting: 'natural', environment: 'woodland',
    fires: 'off', drones: 0, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', atlas: null, power: 0, towers: 0 };
  const s = new S(7);
  s.units.length = 0; if (s.squads) s.squads.length = 0; s.vehicles.length = 0;
  s.heightAt = () => 0; s.resolveObjectives = () => {}; s.checkBreakOff = () => {};
  s.towers = [];
  globalThis.sim = s;
  return s;
}
/* one tower of the battle's own making, of a kind, lit by the FAA's rules; `want` picks among its makings by id (the
   tower's own hash decides its system, so the test looks for one that has what it needs) */
function tower(s, kind, x, y, h, want) {
  for (let k = 0; k < 400; k++) {
    const tw = CT.make(s, { kind, x, y, h, id: 'fx' + kind + k, rules: 'faa' });
    if (want && !want(tw)) continue;
    tw.adls = false;
    return CT.add(s, tw);
  }
  throw new Error('no ' + kind + ' as wanted');
}
function look(x, y, z, at) { POV.eye = { x, y, z }; const dx = at.x - x, dy = at.y - y, dz = (at.z || 0) - z, d = Math.hypot(dx, dy, dz); POV.F = [dx / d, dy / d, dz / d]; }
function frame() { rec.seg.length = rec.box.length = rec.disc.length = rec.glow.length = rec.glare.length = 0; rec.vert = 0; FXM.draw(); return { segs: rec.seg.slice(), lights: FXM.lights() }; }

test('the steel: a lattice tower\'s legs stand on the battle\'s own piers and taper to its top', () => {
  const s = battle(), tw = tower(s, 'lattice3', 2000, 2000, 60);
  const M = FXM.modelOf(tw, api), F = M.mem, piers = s.objects.filter((o) => o.towerOf === tw.id && o.fixture === 'tower pier');
  let worst = 0, foot = 0, top = 0;
  for (let i = 0; i < M.nMem; i++) {
    const o = i * 11; if (F[o + 8] !== 0) continue;   // the legs
    if (F[o + 2] - M.g < 0.01) { const p = piers.reduce((b, q) => Math.min(b, Math.hypot(q.x - F[o], q.y - F[o + 1])), 1e9); worst = Math.max(worst, p); foot = Math.max(foot, Math.hypot(F[o] - tw.x, F[o + 1] - tw.y)); }
    if (Math.abs(F[o + 5] - M.top) < 0.01) top = Math.max(top, Math.hypot(F[o + 3] - tw.x, F[o + 4] - tw.y));
  }
  say(tw.kind, f1(tw.h), 'm, face', f1(tw.face0, 2), 'to', f1(tw.face1, 2), 'm:', piers.length, 'piers, each leg\'s foot within', f1(worst, 3), 'm of one; the legs', f1(2 * foot, 2), 'm apart at the foot,', f1(2 * top, 2), 'at the top;', M.nBay, 'bays,', M.nMem, 'members');
  assert.ok(piers.length === 3 && worst < 0.05, 'on the piers');
  assert.ok(top < foot * 0.5, 'tapering');
});

test('near, the bays member by member; far off, a veil, and a member under a pixel as transparent as it is narrow', () => {
  const s = battle(), tw = tower(s, 'lattice3', 2000, 2000, 60);
  const at = { x: 2000, y: 2000, z: 30 };
  look(1880, 2000, 1.7, at); const A = frame();
  look(400, 2000, 1.7, at); const B = frame();
  const legA = A.segs.filter((q) => q[6] > 0.04 && q[6] < 0.5), alphaFar = B.segs.map((q) => alphaOf(q[8])), veil = B.segs.filter((q) => Math.abs(q[0] - 2000) < 1e-6 && Math.abs(q[3] - 2000) < 1e-6 && q[6] > 0.5);
  const meanFar = alphaFar.reduce((a, b) => a + b, 0) / Math.max(1, alphaFar.length);
  say('at 120 m', A.segs.length, 'segments (all opaque:', A.segs.every((q) => alphaOf(q[8]) > 0.99) ? 'yes' : 'no', '); at 1.6 km', B.segs.length, 'of mean alpha', f1(meanFar, 3), 'with', veil.length, 'veil pieces over the bays');
  assert.ok(B.segs.length < A.segs.length / 2 && veil.length >= 1, 'far off the bays are a veil');
  assert.ok(meanFar < 0.5 && legA.length > 0, 'thin with distance');
});

test('past the far cut the silhouette comes inside it, its lamps stay where they stand', () => {
  /* (a four-legged tower 150 m tall, 15 m across its foot: a guyed mast's 1.3 m face 7 km off is a tenth of a pixel, and its
     third of it steel too faint to draw) */
  const s = battle(), tw = tower(s, 'lattice4', 2000, 2000, 150, (t) => t.system === 'red');
  /* (in the one light's air, as an eye sees by default: a clear day's 30 km, thinning over 1.2 km) */
  CinderGL.look = { on: true, haze: [3.912 / 30000, 1 / 1200, 0] };
  look(2000 - 5000, 2000, 1.7, { x: 2000, y: 2000, z: 75 });
  s.time = 0; let L = []; let shot = null;
  for (let t = 0; t < 4 && !L.length; t += 0.05) { s.time = t; shot = frame(); L = shot.lights.filter((l) => l.kind === 0); }
  const e = POV.eye, reach = Math.max(...shot.segs.map((q) => Math.max(Math.hypot(q[0] - e.x, q[1] - e.y, q[2] - e.z), Math.hypot(q[3] - e.x, q[4] - e.y, q[5] - e.z))));
  const dl = L.length ? Math.hypot(L[0].x - e.x, L[0].y - e.y) : 0;
  CinderGL.look = { on: false };
  say('a', f1(tw.h), 'm', tw.kind, '5 km off: its silhouette in', shot.segs.length, 'pieces, the farthest', f1(reach), 'm from the eye (the cut', POV.far, 'm);', L.length, 'lamps lit, the first', f1(dl), 'm off');
  assert.ok(shot.segs.length > 0 && reach <= POV.far * 0.98, 'inside the cut');
  assert.ok(L.length > 0 && Math.abs(dl - 5000) < 50, 'the lamps where they are');
});

test('the lights: on and off by the battle\'s own law, all of a structure\'s flashing lights together', () => {
  const s = battle(), tw = tower(s, 'guyed', 2000, 2000, 250, (t) => t.system === 'red');
  look(2000 - 900, 2000, 1.7, { x: 2000, y: 2000, z: 120 });
  const flash = tw.lights.filter((L) => L.flash), steady = tw.lights.filter((L) => !L.flash);
  let agree = 0, n = 0, together = 0, onFrames = 0;
  for (let t = 0; t < 6; t += 0.1) {
    s.time = t; const L = frame().lights.filter((l) => l.kind === 0);
    const want = tw.lights.reduce((a, Lv) => a + (CT.lightOn(tw, Lv, t) ? (Lv.count || 1) : 0), 0);
    const ons = flash.map((Lv) => CT.lightOn(tw, Lv, t));
    if (ons.every((v) => v === ons[0])) together++;
    if (ons[0]) onFrames++;
    agree += L.length === want ? 1 : 0; n++;
  }
  say(tw.system, 'system,', tw.lights.length, 'levels (' + flash.length + ' flashing at', tw.fpm, 'a minute,', steady.length, 'steady), mode', tw.mode + ': the lamps drawn match the battle\'s law in', agree, 'of', n, 'frames; the flashing levels together in', together, '; on in', onFrames);
  assert.ok(agree === n && together === n && onFrames > 0 && onFrames < n, 'by the law');
});

test('nothing drawn of a light that is not seen; what is drawn never smaller than the eye\'s blur', () => {
  /* a red mast's beacons (L-864, 2,000 cd) and the L-810s between them (32.5 cd), flashing together: near, all are seen; 8 km
     off on the same night the beacons are and the L-810s are not */
  const s = battle(), tw = tower(s, 'guyed', 2000, 2000, 250, (t) => t.system === 'red');
  const L810 = tw.lights.find((L) => L.type === 'L-810'), on = (() => { for (let t = 0; t < 6; t += 0.05) if (CT.lightOn(tw, L810, t)) return t; return 0; })();
  const shot = (d) => { look(2000 - d, 2000, 1.7, { x: 2000, y: 2000, z: 120 }); s.time = on; return frame().lights.filter((l) => l.kind === 0); };
  const near = shot(800), glare = rec.glare.slice(), far = shot(8000), per = (A, type) => A.filter((l) => tw.lights.some((L) => L.type === type && Math.abs(l.z + 0.4 - (tw.z0 + L.z)) < 3)).length;
  const at = LS.seen(s, POV.eye, CT.lightAt(tw, L810, 0, {}), CT.intensity(tw, L810) * CT.beamOf('L-810', 0.8));
  const nNear810 = near.length - per(near, 'L-864') , n864 = tw.lights.filter((L) => L.type === 'L-864').reduce((a, L) => a + (L.count || 1), 0);
  say('at 800 m', near.length, 'lamps drawn (least', f1(Math.min(...near.map((l) => l.minPx)), 1), 'px, faintest', f1(Math.min(...near.map((l) => l.s)), 3) + '); at 8 km', far.length,
    'of them, the', n864, 'beacons; an L-810 there puts', at.E.toExponential(2), 'lux on the eye against', at.ET.toExponential(2));
  assert.ok(near.length === tw.lights.reduce((a, L) => a + (L.count || 1), 0) && near.every((l) => l.minPx >= 1.6 && l.s >= FXM.FX.vTh) && nNear810 > 0, 'seen and drawn');
  assert.ok(far.length === n864 && !at.seen, 'the unseen not drawn');
  /* each lamp drawn hands the renderer's own glare (flareGlare) the light that reaches the eye: its candela over the square of
     its distance is the battle's E for that lamp */
  const e = { x: 2000 - 800, y: 2000, z: 1.7 }, L0 = tw.lights[0], top = CT.lightAt(tw, L0, 0, {}), g0 = glare.find((q) => Math.abs(q[2] - top.z) < 3);
  const d0 = g0 ? Math.hypot(g0[0] - e.x, g0[1] - e.y, g0[2] - e.z) : 1;
  const want = LS.seen(s, e, top, CT.intensity(tw, L0) * CT.beamOf(L0.type, Math.atan2(e.z - top.z, Math.hypot(top.x - e.x, top.y - e.y)) * 180 / Math.PI)).E;
  say('the glare handed on for the top beacon puts', g0 ? (g0[3] / (d0 * d0)).toExponential(3) : 'none', 'lux on the eye, the battle\'s E', want.toExponential(3) + ';', glare.length, 'glares for', near.length, 'lamps');
  assert.ok(g0 && Math.abs(g0[3] / (d0 * d0) / want - 1) < 0.02 && glare.length === near.length, 'the renderer\'s glare, of the light that arrives');
});

test('the aureole widens with the air\'s depth; inside a cloud the point is lost to a wide glow', () => {
  /* a lamp putting E0 on the eye before the air (2,000 cd at 1 km: 2e-3 lux), against the battle's night (0.05 lux: B 0.016 cd/m2) */
  const B = 0.016, ET = 8e-7, g = (E0, tau, wet, tc, inC) => FXM.glowOf(E0 * Math.exp(-tau - tc), E0, ET, B, tau, wet, tc, inC, 60, 1000, 0.17, false);
  const thin = g(2e-3, 1, 1, 0, false), thick = g(2e-3, 4, 4, 0, false), dry = g(2e-3, 0.3, 0, 0, false), cloud = g(2e-3, 0.1, 0, 3, true);
  say('a 2,000 cd lamp 1 km off at night: the fog\'s aureole at tau 1 and 4:', thin.aureole ? f1(thin.aureole.ang / Math.PI * 180, 2) : 'none', 'and', thick.aureole ? f1(thick.aureole.ang / Math.PI * 180, 2) : 'none',
    'deg (brightness', thin.aureole ? f1(thin.aureole.s, 3) : '-', 'and', thick.aureole ? f1(thick.aureole.s, 3) : '-', '); a clear night\'s haze at tau 0.3:', dry.aureole ? f1(dry.aureole.ang / Math.PI * 180, 1) + ' deg' : 'none',
    '; in a cloud of tau 3: core', !!cloud.core, ', glow', cloud.cloud ? f1(cloud.cloud.ang / Math.PI * 180, 1) + ' deg' : 'none');
  assert.ok(thin.aureole && thick.aureole && thick.aureole.ang > thin.aureole.ang * 1.8, 'wider in thicker air');
  assert.ok(!cloud.core && cloud.cloud && cloud.cloud.ang > 0.05, 'a glow, not a point');
});

test('the cost: microseconds a tower a frame, near, at a kilometre and past the cut', () => {
  const s = battle(), tws = [tower(s, 'lattice4', 2000, 2000, 120), tower(s, 'guyed', 2600, 2400, 250), tower(s, 'monopine', 1800, 1700, 30), tower(s, 'monopole', 2300, 1500, 40)];
  const run = (x, y) => { look(x, y, 1.7, { x: 2200, y: 2000, z: 40 }); frame(); const t0 = process.hrtime.bigint(); for (let i = 0; i < 100; i++) { s.time = i / 30; frame(); } return Number(process.hrtime.bigint() - t0) / 1000 / 100 / tws.length; };
  const near = run(1700, 2000), mid = run(900, 2000), far = run(2200 - 6000, 2000);
  say('four towers (lattice4 120 m, guyed 250 m, monopine 30 m, monopole 40 m): near', f1(near), 'us a tower a frame, from 1.3 km', f1(mid), ', from 6 km', f1(far), '(node, the stand-in renderer)');
  assert.ok(near < 400 && far < 60, 'small');
});

(async () => {
  let fail = 0;
  for (const [n, f] of tests) {
    try { await f(); console.log('PASS ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); }
  }
  console.log(fail ? fail + ' FAILED' : 'all ' + tests.length + ' passed');
  process.exit(fail ? 1 : 0);
})();
