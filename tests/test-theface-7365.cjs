/* The face 7.365: shapes and directions. The camera's lens puts a ray where its law says (a pinhole's edge is stretched,
   the lens's is not; the picture it is taken from holds its corner), its sensor comes down for a bright picture and up
   for a dim one, with a lag. An ejection is flown as bodies: the canopy thrown off, the seat off its rails and burning
   from behind his hips, leant back on its drogue, away from him before his canopy is full; and the man it leaves is an
   airman in his flight helmet. The windblast holds at the speed he left at and tears at 580 knots.
     node tests/test-theface-7365.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
/* (the lens is the page's: its law and its numbers are plain functions, loaded here by name) */
require(base + 'camera-lens.js');
const S = CinderSim.Simulation, EJ = globalThis.CinderEject, CL = globalThis.CinderCameraLens, DEG = Math.PI / 180;
let n = 0; const ok = (name, fn) => { const note = fn(); n++; console.log('ok  ', name + (note ? '\n       ' + note : '')); };
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, what + ': ' + a + ' against ' + b);

ok('the lens puts a ray where its law says, and squeezes the edge a pinhole stretches', () => {
  const L = CL.LENSES.action, pin = { k: 1, hfov: 100 * DEG };
  /* the edge of the picture is half the field across, and the law and its inverse agree */
  near(CL.radius(L, L.hfov / 2), 1, 1e-9, 'the lens\'s edge'); near(CL.radius(pin, 50 * DEG), 1, 1e-9, 'the pinhole\'s edge');
  for (const th of [5, 20, 40, 59]) near(CL.angle(L, CL.radius(L, th * DEG)) / DEG, th, 1e-9, 'there and back at ' + th);
  /* a degree of the world at the edge against a degree at the middle */
  const stretch = (Q, th) => (CL.radius(Q, th + 1e-4) - CL.radius(Q, th - 1e-4)) / (CL.radius(Q, 1e-4) - CL.radius(Q, -1e-4));
  const sp = stretch(pin, 50 * DEG), sl = stretch(L, 59 * DEG);
  assert.ok(sp > 2.2 && sl < 1.5 && sl > 1, 'the pinhole stretches its edge, the lens barely: ' + sp.toFixed(2) + ', ' + sl.toFixed(2));
  /* a ray the pinhole put on its edge is inside the lens's picture, and a wider one is still in it */
  assert.ok(CL.radius(L, 50 * DEG) < .9 && CL.radius(pin, 59 * DEG) > 1.3);
  /* a point on the lens's line is the middle of the screen; one to its right is right of it; one behind is not drawn */
  const c = CL.project(L, 0, 0, 5, 960, 696), r = CL.project(L, 1, 0, 1, 960, 696);
  near(c.x, 480, 1e-9, 'the middle'); near(c.y, 348, 1e-9, 'the middle'); assert.ok(r.x > 480 + 300 && r.x < 960);
  assert.equal(CL.project(L, 0, 0, -1, 960, 696), null);
  return 'a degree at the edge against one at the middle: pinhole (100) ' + sp.toFixed(2) + ', lens (118) ' + sl.toFixed(2);
});

ok('the picture the lens is taken from holds its corner and is fine enough for its middle', () => {
  const L = CL.LENSES.action, w = 960, h = 696, s = CL.source(L, w, h, 4096, 4096);
  /* the screen's corner ray lands inside the pinhole picture, on its corner */
  const rc = Math.hypot(1, h / w), th = CL.angle(L, rc);
  near(Math.tan(th) / rc, s.tanH, 1e-9, 'its corner across'); near(s.tanV / s.tanH, s.h / s.w, 1e-9, 'its shape');
  /* a pixel of it for each of the screen's at the middle: f times its tangent across, wider than the screen */
  near(s.w / w, CL.focal(L) * s.tanH, .01, 'its size'); assert.ok(s.scale > 1.5 && s.scale < 2.5);
  /* and no larger than there is room for, the same shape */
  const t = CL.source(L, w, h, 1280, 720); assert.ok(t.w <= 1280 && t.h <= 720); near(t.w / t.h, w / h, .01, 'its shape, fitted');
  return 'a ' + w + ' by ' + h + ' screen is taken from ' + s.w + ' by ' + s.h + ' (' + s.scale.toFixed(2) + ' times as wide), ' + Math.round(s.fovH / DEG) + ' degrees across';
});

ok('the sensor comes down for a bright picture and up for a dim one, within what it can do, with a lag', () => {
  const L = CL.LENSES.action;
  assert.ok(CL.gain(L, .6) < 1 && CL.gain(L, .05) > 1); near(CL.gain(L, L.grey), 1, 1e-9, 'grey is left as it is');
  assert.equal(CL.gain(L, 1e-6), L.gain[1]); assert.equal(CL.gain(L, 1), L.gain[0]);
  const a = CL.settle(L, 1 / 18), b = CL.settle(L, L.tau), c = CL.settle(L, 5);
  assert.ok(a > 0 && a < .2 && Math.abs(b - (1 - 1 / Math.E)) < 1e-9 && c > .99);
  return 'a picture every 55 ms moves the exposure ' + Math.round(a * 100) + '% of the way; ' + L.tau + ' s moves it 63%';
});

/* one jet called in and lost over the map (the test bed's hand), followed from its seat's firing */
function lost() {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 1200, squads: 4, armour: 'none', transport: 'none', fireSupport: 'full' };
  const s = new S(3); s.setAutoplay(true); s.beginAftermath = function () { this.result = null; this.endReason = null; };
  const dt = 1 / 60; while (s.time < 2) s.step(dt);
  const en = s.units.filter((u) => u.alive && u.team === 1);
  s.callForFire(0, 'air', { x: en[0].x, y: en[0].y }, null, { force: true });
  let p = null; const over = 260, inside = (q) => q.x > over && q.y > over && q.x < s.map.w - over && q.y < s.map.h - over;
  for (let i = 0; i < 60 * 400 && !(p && p.af && inside(p)); i++) { s.step(dt); p = (s.aircraft || []).find((q) => q.team === 0 && q.run); }
  assert.ok(p && p.fm, 'a jet over the map');
  globalThis.CinderAirframe.lose(s, p, 'test bed');
  return { s, p, dt };
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

ok('an ejection is flown as bodies, and leaves an airman', () => {
  const { s, p, dt } = lost();
  let T0 = null, m = null, off = null, lit = null, nozBehind = true, leanMax = 0, leanLate = null, away = null, full = null, canopyBody = null;
  for (let i = 0; i < 60 * 40; i++) {
    s.step(dt);
    m = p.eject && p.eject.men && p.eject.men[0]; if (!m || m.fire == null || s.time < m.fire) continue;
    if (T0 == null) T0 = m.fire;
    const t = s.time - T0;
    if (p.eject.canopy && !canopyBody) canopyBody = p.eject.canopy;
    if (off == null && m.state !== 'firing') off = t;
    if (m.noz) { if (lit == null) lit = t; /* the fire comes from behind his hips: the seat's back, not under his boots */ if (dot(sub(m.noz, m.p), m.F) >= 0) nozBehind = false; }
    if (m.F && m.v && m.p && !m.seatBody && m.state !== 'firing') {
      const V = Math.hypot(m.v[0], m.v[1], m.v[2]) || 1, lean = Math.acos(Math.max(-1, Math.min(1, dot(m.F, m.v) / V))) / DEG;
      leanMax = Math.max(leanMax, lean); if (t > .9) leanLate = lean;
    }
    if (away == null && m.seatBody) away = t;
    if (full == null && (m.fill || 0) >= .99) full = t;
    if (full != null && t > full + 1) break;
  }
  assert.ok(T0 != null && off != null && lit != null && away != null && full != null, 'the whole sequence ran');
  assert.ok(off > .1 && off < .3, 'off the rails in ' + off.toFixed(2) + ' s');
  assert.ok(nozBehind, 'the rocket burns from behind his hips');
  /* the air's push above his hips against the drogue's pull below: leant back, neither square to the air nor on its back */
  assert.ok(leanLate > 15 && leanLate < 45 && leanMax < 60, 'the seat rides leant back on its drogue: ' + leanLate.toFixed(0) + ' (most ' + leanMax.toFixed(0) + ')');
  assert.ok(off < away && away < full, 'the seat is away before his canopy is full');
  /* the canopy and the seat are bodies of the battle */
  const kinds = (s.ejecta || []).map((b) => b.kind);
  assert.ok(canopyBody && kinds.includes('canopy') && kinds.includes('seat'), 'bodies: ' + kinds.join(', '));
  /* the windblast at the speed he left at: every hold kept */
  const B = m.blast; assert.ok(B && !B.armL && !B.armR && !B.legs && !B.helmet && B.arm < B.gripL && B.leg < B.legHold, 'the air at ' + Math.round(B.q / 1000) + ' kPa tears nothing');
  /* the man he is: the battle's, an airman, in his flight helmet with its visor and mask */
  const u = s.unitById(m.unit), hel = S.helmetOf(u, s);
  assert.ok(u && u.airman && hel && /^flight/.test(hel.key) && hel.att && hel.att.visor && hel.att.mask, 'an airman in his flight helmet: ' + (hel && hel.key));
  /* and both bodies come to the ground */
  for (let i = 0; i < 60 * 40 && (s.ejecta || []).some((b) => !b.landed); i++) s.step(dt);
  assert.ok((s.ejecta || []).every((b) => b.landed), 'the seat and the canopy land');
  return 'off the rails +' + off.toFixed(2) + ' s, lit +' + lit.toFixed(2) + ', seat away +' + away.toFixed(2) + ', canopy full +' + full.toFixed(2) + '; leant ' + leanLate.toFixed(0) + ' degrees on the drogue; ' + hel.key;
});

ok('the windblast is the air\'s pressure against what holds: it tears at 580 knots what 340 leaves', () => {
  const K = EJ.BLAST, q = (kt) => .5 * 1.19 * (kt * .5144) ** 2;
  const at = (kt) => ({ arm: q(kt) * K.arm * K.shelter, leg: q(kt) * K.leg * K.shelter, helmet: q(kt) * K.helmet });
  const lo = at(340), hi = at(580), grip = K.grip + 2.5 * K.gripSd;
  /* (a man's grip is his own: the mean man's holds at 340 knots, and no man's at 580) */
  assert.ok(lo.arm < K.grip && lo.leg < K.legHold && lo.helmet < K.strap, 'at 340 knots the mean grip, the garters and the straps hold');
  assert.ok(hi.arm > grip && hi.leg > K.legHold && hi.helmet > K.strap, 'at 580 knots nothing does');
  return 'on an arm ' + Math.round(lo.arm) + ' N at 340 knots and ' + Math.round(hi.arm) + ' at 580, against a grip of ' + K.grip + '; on his helmet ' + Math.round(lo.helmet) + ' and ' + Math.round(hi.helmet) + ' against ' + K.strap;
});

console.log('\n' + n + ' passed');
