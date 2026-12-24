/* Openings 7.411: the guns are made of parts, with the holes the gas comes out of, and each works as its own mechanism does.
   Shapes and directions, on the models and the action themselves:
   - every muzzle, port in a muzzle device and hand-guard vent is a hole that can be seen into, and the smoke is sent out of
     that same hole (it reads the list the metal was made from), its shares adding to one
   - no part of a gun passes through another where it shows, at any moment of its stroke or of a change of magazine
   - a round's push reaches the shoulder when the metal strikes: an M4's mostly with the shot, an AK's mostly as its carrier
     strikes home, all of it the same push in the end
   - the trigger is where the finger is put, the grip as thick as the hand that closes on it; his other hand is on the guard of a
     long gun, his shoulder gone forward with it when the guard is further than his arm
   - a launcher on his shoulder points where he looks, with his pack on or off, standing, crouching or lying behind it; on his
     feet it lies on the shoulder, not in it, and his eye is at its sight
   - what is clamped or taped to a gun touches it there and nowhere else, and nothing that moves touches it
   - what the graphics card is sent stays within what it is set up for, and a gun made on the other thread is the same gun
   - on a slow load, a picture drawn before the guns' own scripts have come does not switch them off for the visit; and if the
     other thread cannot have its scripts, the guns are made on this one
   Run by hand, every gun: node tests/gun-clearance.cjs.   node tests/test-openings-7411.cjs */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const GAME = path.join(__dirname, '..', 'game');
/* the battle first (its rounds, its weights and its men's holds are what the recoil is made of) */
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const Q = require('./gun-clearance.cjs'), { CinderViewmodels: V, CinderActions: A, CinderKick: K, CinderGunMesh: MESH, CinderGunParts: PARTS } = Q.load();
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const spec = (id) => { const k = V.key(id, Q.PISTOLS.includes(id) ? 'PISTOL' : null); V.parts(k); return V.SPECS[k]; }, GUNS = [...Q.LONG, ...Q.PISTOLS];
/* (one of each make is enough for what costs a second a gun: the close models) */
const SOME = ['m4a1', 'ak74', 'akm', 'm249', 'pkm', 'svd', 'amr127', 'g3', 'shotgun', 'launcher', 'g17', 'lcp', 'sw686'];

test('every muzzle and every vent is a hole that can be seen into, and what the smoke is told of it adds up', () => {
  let holes = 0, least = 1e9, who = '';
  for (const id of GUNS) {
    const s = spec(id), k = V.key(id), G = SOME.includes(id) ? Q.grid(Q.trianglesOf(V.mesh(k, 0)).all.flat()) : null;
    let mom = 0, smoke = 0;
    for (const o of s.outlets) {
      mom += o.mom; smoke += o.smoke; assert.ok(Math.abs(Math.hypot(...o.dir) - 1) < 1e-6, id + ': a way of one length');
      if (!G || o.kind !== 'muzzle' && o.kind !== 'vent') continue;
      /* from 6 mm outside it, back along the way its gas comes: how far in the first metal is */
      const from = o.at.map((v, i) => (v + o.dir[i] * .006) * 1000), d = Q.reach(G, from, o.dir.map((v) => -v)) - 6;
      holes++; if (d < least) { least = d; who = id + ' ' + o.kind; }
    }
    assert.ok(Math.abs(mom - 1) < .011 && Math.abs(smoke - 1) < .05, id + ': its shares add to ' + mom.toFixed(3) + ' of the push, ' + smoke.toFixed(3) + ' of the smoke');
    assert.ok(s.outlets.some((o) => o.kind === 'muzzle'), id + ' has a muzzle');
  }
  assert.ok(holes > 90, holes + ' holes'); assert.ok(least > 4, 'the shallowest, ' + who + ': ' + least.toFixed(1) + ' mm');
  const far = spec('m4a1').outlets.filter((o) => o.kind === 'muzzle'); assert.ok(far.length >= 6 && far.every((o) => o.dir[2] > -.3), 'a bird cage is shut underneath');
});

test('no part passes through another where it shows, through the stroke and a change of magazine', () => {
  /* a magazine at the rim of its well, a round in a magazine's lips and a belt's links on each other touch as made */
  const made = /mag and|and mag|top|belt(Out)? and belt/;
  for (const id of ['m4a1', 'ak74', 'g3', 'g17', 'sw686']) for (const r of Q.check(id, { k: .5 }).rows) if (!made.test(r.pair)) assert.ok(r.most - r.rest < 25, id + ': ' + r.pair + ', ' + (r.most - r.rest).toFixed(0) + ' mm more than at rest, ' + r.at);
});

test('the push comes when the metal strikes, and is the same push', () => {
  const G = (id) => K.gun(id, null);
  const first = (g) => g.knocks.filter((q) => q[0] < .004).reduce((a, q) => a + q[1], 0);
  for (const id of ['m4a1', 'ak74', 'm249', 'svd', 'g3', 'sniper338', 'r870']) { const g = G(id); assert.ok(Math.abs(g.knocks.reduce((a, q) => a + q[1], 0) - 1) < 1e-9, id + ': all of it, once'); }
  assert.ok(first(G('m4a1')) > .45 && first(G('ak74')) < .35, 'with the shot: M4 ' + first(G('m4a1')).toFixed(2) + ', AK-74 ' + first(G('ak74')).toFixed(2));
  assert.deepEqual(G('sniper338').knocks, [[0, 1]], 'nothing moves in a bolt rifle but his hand');
});

test('the finger is on the trigger and the hand fits the grip', () => {
  for (const id of GUNS) {
    const s = spec(id); if (id === 'launcher' || id === 'rpg7') continue;
    const t = V.parts(V.key(id)).filter((q) => q.tag === 'trigger' || q.tag === 'trig');
    assert.ok(t.length, id + ' has a trigger');
    const off = Math.min(...t.map((q) => Math.hypot(...[0, 1, 2].map((i) => Math.max(0, Math.abs(s.trigAt[i] - q.c[i]) - q.s[i] / 2)))));
    assert.ok(off < .009, id + ': his finger ' + (off * 1000).toFixed(1) + ' mm from it'); assert.ok(s.gripW > .009 && s.gripW < .023, id + ': a grip ' + (s.gripW * 2000).toFixed(0) + ' mm thick');
  }
});

test('his other hand is where the gun is held, and his shoulder goes with it when it must', () => {
  const RD = globalThis.CinderRagdoll, J = RD.J, at = (o, j) => [0, 1, 2].map((c) => o[j * 3 + c]), sub = (a, b) => a.map((v, i) => v - b[i]);
  const forward = {};
  for (const id of ['m4a1', 'm110', 'ak74', 'akm', 'dmr762', 'sniper338', 'svd', 'hunting308', 'g3', 'mp5', 'shotgun', 'r870']) for (const posture of ['stand', 'crouch', 'prone']) {
    const s = spec(id), o = new Float32Array(RD.JOINTS * 3); RD.livingPose(o, { x: 0, y: 0, g: 0, facing: 0, posture, moving: false, pace: 'walk', phase: 0, aiming: true, weapon: s.cls === 'smg' ? 'SMG' : 'RIFLE', weaponId: id, hc: 'aim', aim: 0, pitch: 0 });
    const b = at(o, J.butt), m = sub(at(o, J.muzzle), b), L = Math.hypot(...m), h = sub(at(o, J.lHa), b), t = h.reduce((a, v, i) => a + v * m[i] / L, 0) - s.held.ot;
    assert.ok(Math.abs(t - s.fore[0]) < .045, id + ' ' + posture + ': his hand ' + (t * 1000).toFixed(0) + ' mm along it, held at ' + (s.fore[0] * 1000).toFixed(0)); if (posture === 'stand') forward[id] = o[J.lSh * 3];
  }
  assert.ok(forward.svd > forward.m4a1 + .02, 'his left shoulder further on with an SVD than with a carbine: ' + ((forward.svd - forward.m4a1) * 1000).toFixed(0) + ' mm');
});

test('a launcher points where he looks, whatever is on his back', () => {
  const RD = globalThis.CinderRagdoll, J = RD.J, at = (o, j, i) => o[J[j] * 3 + i];
  for (const id of ['rpg7', 'launcher']) for (const posture of ['stand', 'crouch', 'prone']) for (const pack of [false, true]) {
    const o = new Float32Array(192), g = RD.gunOf('AT', id), key = RD.modelOf('AT', id).key;
    RD.livingPose(o, { x: 0, y: 0, g: 0, facing: 0, posture, moving: false, pace: 'walk', phase: 0, aiming: true, weapon: 'AT', weaponId: id, hc: 'aim', build: { h: 1, w: 1, lean: 0, stride: 1, stance: 1, feet: 0, seed: 1, rate: 1, steady: 1, quick: 1 }, gait: { p: 0 }, strideScale: 0, gunY: 0, gunP: 0, life: { t: 0, seed: 1, rate: 1.6, sway: 0 } });
    const line = () => { const d = [0, 1, 2].map((i) => at(o, 'muzzle', i) - at(o, 'butt', i)), n = Math.hypot(...d); return d.map((v) => v / n); }, was = line();
    const left = RD.clearPose(o, { L: g.len, aiming: true, tube: true, sh: g.sh, held: true, pack, facing: 0, mag: null, modelL: g.len, caps: RD.capsOf(key), grip: true }), is = line();
    const off = Math.acos(Math.min(1, was[0] * is[0] + was[1] * is[1] + was[2] * is[2])) * 180 / Math.PI, what = id + ' ' + posture + (pack ? ' with his pack' : '');
    assert.ok(off < 1.5, what + ': ' + off.toFixed(1) + ' degrees off'); assert.ok(left < .012, what + ': ' + (left * 1000).toFixed(0) + ' mm into him');
    if (posture === 'prone') continue;
    /* his head's middle from the tube's line (it was 11 to 19 mm left of the sight, with his pack on up to 50 on the wrong side of it, and 66 to 90 over), and that line over his shoulder's joint */
    const h = [0, 1, 2].map((i) => at(o, 'head', i) - at(o, 'butt', i)), t = h[0] * is[0] + h[1] * is[1] + h[2] * is[2], aside = is[1] * t - h[1] - g.side, over = h[2] - is[2] * t - g.sight, lies = at(o, 'butt', 2) + is[2] * g.sh - at(o, 'rSh', 2);
    assert.ok(aside > .03 && aside < .06 && over < .07, what + ': his head is ' + (aside * 1000).toFixed(0) + ' mm left of its sight and ' + (over * 1000).toFixed(0) + ' over it'); assert.ok(lies > .085, what + ': its line is ' + (lies * 1000).toFixed(0) + ' mm over his shoulder joint');
  }
});

test('what hangs on a gun sits on it, clear of all that moves', () => {
  for (const [id, ...hung] of [['m4a1', 'laser', 'light', 'grip'], ['ak74', 'torch'], ['mp5', 'torch']]) {
    const R = Q.check(id, { k: .3, hung }).rows.filter((r) => hung.some((w) => r.pair.split(' and ').includes(w)));
    for (const r of R) assert.ok(/body/.test(r.pair) && r.most - r.rest < .5 && r.deep < 2.5, id + ': ' + r.pair + ', ' + r.deep.toFixed(1) + ' mm deep, ' + r.at);
    assert.ok(R.length || id !== 'ak74', id + ': the tape lies on the gun');
  }
});

test('what the card is sent is what it is set up for, and either thread makes the same gun', () => {
  let near = 0, far = 0;
  for (const id of GUNS) { const k = V.key(id); spec(id); const b = V.mesh(k, 1); far = Math.max(far, b.tris); assert.ok(b.parts.length <= 48, id + ': its moving pieces'); if (SOME.includes(id)) { const a = V.mesh(k, 0); near = Math.max(near, a.tris); assert.ok(a.parts.length <= 48 && b.tris < a.tris * .55, id + ': the coarse one is coarse'); } }
  assert.ok(near < 112e3 && far < 22e3, near + ' and ' + far + ' triangles at the most'); assert.ok(PARTS.STEEL.length <= 80, 'finishes');
  const row = structuredClone(V.order('ak74')), q = MESH.make(row.make, row, 1), m = V.mesh('ak74', 1); assert.equal(q.tris, m.tris); assert.deepEqual(new Uint8Array(q.buf), new Uint8Array(m.buf));
  const page = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8'), at = (f) => { const i = page.indexOf('"' + f + '"'); assert.ok(i > 0, f + ' is loaded'); return i; };
  assert.ok(at('gun-pistols.js') < at('pov-weapons.js') && at('gl-rig.js') < at('gl-guns.js') && at('gl-world.js') < at('gl-guns.js'));
  for (const [, f] of fs.readFileSync(path.join(GAME, 'gun-worker.js'), 'utf8').matchAll(/'(gun-[a-z]+\.js)'/g)) assert.ok(fs.existsSync(path.join(GAME, f)), f);
});
/* The drawing's own file, given a card that takes everything and a page that is still loading: what is asked of it in a picture is
   ready(), and what it wants made is put(). */
test('a picture drawn while the page is still loading does not switch the guns off, and with no other thread they are made here', () => {
  const src = fs.readFileSync(path.join(GAME, 'gl-guns.js'), 'utf8'), said = [], posted = [];
  const gl = new Proxy({}, { get: (t, k) => k === 'getExtension' ? () => null : (t[k] = t[k] || (() => ({}))) });
  const page = (readyState) => {
    const window = {}, document = { readyState }, CinderGL = window.CinderGL = { scene: { add() { } }, internal: { gl, frame: 1, core: { LIGHT_GLSL: ' ', program: () => ({ p: {}, u: { uPart: 1 } }) } } };
    class Worker { constructor() { posted.push(this); } postMessage(q) { this.q = q; } terminate() { this.ended = true; } }
    new Function('window', 'document', 'CinderGL', 'Worker', 'location', 'console', 'setTimeout', src)(window, document, CinderGL, Worker, { protocol: 'http:' }, { warn: (...a) => said.push(a.join(' ')) }, (f) => f());
    return { window, document, G: CinderGL.guns };
  };
  const P = page('loading'), { G, window: w } = P;
  assert.equal(G.ready(), false); assert.equal(G.state, 1, 'before its finishes have come: not yet, and not never');
  w.CinderGunParts = PARTS; assert.equal(G.ready(), false); assert.equal(G.state, 1, 'before the table of guns has come');
  w.CinderViewmodels = V; assert.equal(G.ready(), true, 'the next picture asks again'); assert.equal(said.length, 0, said[0]);
  G.ask('g17', false); assert.equal(posted.length, 1); assert.equal(posted[0].q.key, 'g17'); assert.equal(G.stats.wanted, 1);
  posted[0].onmessage({ data: { key: 'g17', far: 1, m: null, why: 'gun-kit.js would not load', broken: true } });
  assert.ok(posted[0].ended && G.stats.made === 1 && G.stats.wanted === 0, 'made on the page'); assert.equal(said.length, 1);
  const Q2 = page('complete'); assert.equal(Q2.G.ready(), false); assert.equal(Q2.G.state, -1, 'the page has loaded without them: never'); assert.equal(said.length, 2, 'and it says so');
});
console.log('all ' + n + ' pass');
