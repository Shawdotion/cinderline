/* Shouldered 7.423: a carrier's shoulder straps lie on the shoulders he is drawn with. Shape and direction:
   - the top of his jacket (rig-skin.ts over) is the skin's: highest near his neck, falling away outward, before and behind; -1 off him
   - over the top of his shoulder a strap's underside is on his skin, never in it and within 2 cm, for a slight man and a
     broad one, in a plate carrier and a soft vest; laid for the round segments it is 5 cm and more over that skin
   - it is taut: it bends only one way from panel to panel, and its outer edge is no higher than its inner
   - a man drawn as round segments has his straps on those
   - what a cable lies on is the strap's top where the strap is, and his jacket beside it
   node tests/test-shouldered-7423.cjs */
'use strict';
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
const GAME = path.join(__dirname, '..', 'game');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
require(path.join(GAME, 'carrier-mesh.js'));
const S = CinderSim.Simulation, SK = CinderRigSkin, CM = CinderCarrierMesh, std = S.bodySizeModel.standard, tl = .47;
SK.use(SK.read(new Uint8Array(fs.readFileSync(path.join(GAME, 'assets', 'body', 'man.glb')))));
let pass = 0, fail = 0;
const test = (n, f) => { try { f(); pass++; console.log('PASS ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + (e && e.stack || e)); } };
const armour = { plate: { plate: { limit: 4200, front: .68, belly: .3, side: .45 }, soft: { limit: 520, cover: .8 }, carrier: 'plate' }, vest: { plate: null, soft: { limit: 520, cover: .8 }, carrier: 'softvest' } };
const men = [];
for (const kind of ['plate', 'vest']) for (const k of [.88, 1, 1.12]) {
  const b = Object.assign({}, std, { box: Object.assign({}, std.box, { d: k, w: k }) }), CD = S.carrierOf({ armour: armour[kind], physique: b }, null, b);
  men.push({ name: kind + ' ' + k, CD, T: S.trunkOf(b, 'issue', CD, { mid: [0, 0], side: [0, 0], spread: 0, front: 0, back: 0, seat: 0, vest: null, vestKeep: null }) });
}
const cm = (x) => (x * 100).toFixed(1) + ' cm';

test('the top of his shoulders is the skin\'s', () => {
  const T = men[1].T, h = (f, l) => SK.over(T, tl, f, l) - tl;
  assert.ok(h(0, .07) > h(0, .1) && h(0, .1) > h(0, .14), 'it falls away outward');
  assert.ok(h(0, .085) > h(.07, .085) && h(0, .085) > h(-.08, .085), 'and before and behind');
  assert.ok(Math.abs(h(0, .085) - h(0, -.085)) < .01, 'the same on both sides');
  assert.equal(SK.over(T, tl, .5, 0), -1, 'nothing half a metre before him');
});
/* the strap's underside over (f, l), l across it, of a shape */
const under = (q, f, s) => { const n = q.F.length - 1, x = (f - q.F[0]) / (q.F[n] - q.F[0]) * n, k = Math.min(n - 1, Math.floor(x)), at = (v) => v[k] + (v[k + 1] - v[k]) * (x - k); return at(q.a) + (at(q.b) - at(q.a)) * s; };
test('a strap lies on his shoulder, on every build and in either carrier', () => {
  for (const m of men) for (const side of ['l', 'r']) {
    const on = CM.shape(m.T, tl, m.CD, true, true).strap[side], off = CM.shape(m.T, tl, m.CD, true, false).strap[side];
    let least = 9, most = -9, old = 9;
    for (const f of [-.03, -.015, 0, .015]) for (const s of [.05, .25, .5, .75, .95]) {
      const l = on.L + Math.sign(on.L) * (s - .5) * on.w, top = SK.over(m.T, tl, f, l), g = under(on, f, s) - top;
      least = Math.min(least, g); most = Math.max(most, g); if (s === .5) old = Math.min(old, under(off, f, s) - top);
    }
    assert.ok(least > -.003, m.name + ': not in him, ' + cm(least)); assert.ok(most < .02, m.name + ': on him, ' + cm(most));
    if (m.name.endsWith(' 1')) assert.ok(old > .05, m.name + ': for the round segments it stood ' + cm(old) + ' over his skin');
  }
});
test('it is taut, and lies over to the slope', () => {
  for (const m of men) { const q = CM.shape(m.T, tl, m.CD, true, true).strap.l;
    for (const e of [q.a, q.b]) for (let k = 1; k < e.length - 1; k++) assert.ok(e[k] >= (e[k - 1] + e[k + 1]) / 2 - 1e-9, m.name + ': bends only one way');
    for (let k = 0; k < q.a.length; k++) assert.ok(q.b[k] <= q.a[k] + .002, m.name + ': its outer edge is no higher'); }
});
test('on the round segments where he is drawn as those', () => {
  const m = men[1], q = CM.shape(m.T, tl, m.CD, true, false).strap.l, g = under(q, 0, .5) - S.trunkGeom.topAt(m.T, tl, 0, q.L);
  assert.ok(g > -.003 && g < .02, 'on the columns\' round top, ' + cm(g));
});
test('a cable lies on the strap\'s top, and on his jacket beside it', () => {
  const m = men[1], G = { T: m.T, tl }, q = CM.shape(m.T, tl, m.CD, true, true).strap, t = CM.shoulderAt(G, 0, .085, true) - under(q.l, 0, .5);
  assert.ok(t > .011 && t < .015, 'the strap\'s thickness over its underside, ' + cm(t));
  assert.ok(Math.abs(CM.shoulderAt(G, 0, .14, true) - SK.over(m.T, tl, 0, .14)) < 1e-9, 'outside the strap, his jacket');
});
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
