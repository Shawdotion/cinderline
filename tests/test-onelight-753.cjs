/* One light 7.53: shape-and-direction checks of the light of the sun, the sky and the air (src/skylight.ts), and that
   the renderer carries it.
   - the beam keeps e^(-tau) of itself: a little warm of white with the sun high, red and far weaker with it low, nothing
     once the ground's horizon has it, and still there at 3 km when the ground under is in the earth's shadow;
   - the sky is the light the beam lost: blue overhead by day and brighter low down; at sunset warm and brightest low
     toward the sun, still blue overhead;
   - the light on level ground falls with the sun from about 100,000 lux through some hundreds as it sets to a few at
     the end of civil twilight, never rising on the way down;
   - thicker air dims and reddens a low sun; damp air is thicker air;
   - cloud overhead takes the beam and lets down a share of the light as an even sky; a picture that shadows each
     point by the cloud itself keeps the beam whole;
   - the moon is the same light far weaker, and a half moon far less than half a full one;
   - the eye's exposure is 1 for the reference daylight and opens as the light falls, but not all the way: a dusk is
     shown dimmer than a noon;
   - the shaders have the one light's arithmetic, the renderer resolves it by default, and the page loads the model.
   node tests/test-onelight-753.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const K = require(path.join(GAME, 'skylight.js'));
let n = 0; const t0 = Date.now();
function test(name, f) { f(); console.log('PASS ' + name); n++; }
const lum = (c, o = 0) => 0.2126 * c[o] + 0.7152 * c[o + 1] + 0.0722 * c[o + 2];
const A = K.air({ visKm: 25 });
/* the sky's own table at a height (degrees) and a bearing from the sun's (degrees) */
const skyAt = (L, e, phi) => { let j = 0; while (j < K.H - 1 && K.rowEl(j) * 180 / Math.PI < e) j++; const i = Math.min(K.W - 1, Math.floor(phi / 180 * K.W)), o = (j * K.W + i) * 4; return [L.lut[o], L.lut[o + 1], L.lut[o + 2]]; };

test('the beam: warm of white with the sun high, red and weak with it low, none below the horizon', () => {
  const hi = K.sunE(A, 60, 0), lo = K.sunE(A, 2, 0), gone = K.sunE(A, -1, 0);
  assert.ok(lum(hi) > 70000 && lum(hi) < 120000, 'the sun 60 degrees up puts ' + Math.round(lum(hi)) + ' lux on a face square to it');
  assert.ok(hi[0] > hi[1] && hi[1] > hi[2] && hi[2] / hi[0] > 0.5, 'a high sun is a little warm of white');
  assert.ok(lum(lo) < lum(hi) / 50, 'a sun 2 degrees up is under a fiftieth of a high one: ' + lum(lo).toFixed(0) + ' lux');
  assert.ok(lo[2] / lo[0] < 0.1, 'and nearly all that is left of it is red (blue over red ' + (lo[2] / lo[0]).toFixed(3) + ')');
  assert.equal(lum(gone), 0, 'a degree under the horizon there is no beam on the ground');
});
test('the beam aloft: a cloud at 3 km is lit after the ground under it is dark', () => {
  const up = K.sunE(A, -1, 3000), down = K.sunE(A, -1, 0);
  assert.ok(lum(up) > 0 && lum(down) === 0, 'the sun a degree down: ' + lum(up).toFixed(1) + ' lux at 3 km, none on the ground');
  assert.ok(lum(K.sunE(A, 2, 1500)) > 5 * lum(K.sunE(A, 2, 0)), 'and a low sun is far brighter above the haze than under it');
});
test('the sky by day: blue overhead, brighter low down', () => {
  const L = K.light({ el: 40, h: 0, air: A }), zen = skyAt(L, 85, 90), hor = skyAt(L, 2, 90);
  assert.ok(zen[2] > zen[1] && zen[1] > zen[0], 'overhead the sky is blue: ' + zen.map((v) => v.toFixed(3)).join(' '));
  assert.ok(lum(hor) > 1.3 * lum(zen), 'and the low sky is brighter than the high (' + (lum(hor) / lum(zen)).toFixed(2) + ' times)');
  assert.ok(lum(zen) > 0.03 && lum(zen) < 0.3, 'the zenith is ' + lum(zen).toFixed(3) + ' of a white card in the sun');
});
test('the sky at sunset: warm and brightest low toward the sun, still blue overhead', () => {
  const L = K.light({ el: 1, h: 0, air: A }), toward = skyAt(L, 4, 3), away = skyAt(L, 4, 177), zen = skyAt(L, 85, 90);
  assert.ok(lum(toward) > 3 * lum(away), 'low toward the sun is ' + (lum(toward) / lum(away)).toFixed(1) + ' times as bright as away from it');
  assert.ok(toward[0] / toward[2] > 2 * zen[0] / zen[2], 'and redder than the sky overhead');
  assert.ok(zen[2] > zen[0], 'which is still blue');
  assert.ok(L.horN > 1, 'the low sky brightens toward the sun\'s bearing');
});
test('the light on level ground falls with the sun, through the long-measured figures', () => {
  let was = Infinity; const got = {};
  for (const el of [60, 40, 20, 10, 5, 2, 0, -2, -4, -6, -9, -12]) { const L = K.light({ el, h: 0, air: A }); got[el] = L.lux.all; assert.ok(L.lux.all < was, 'less at ' + el + ' degrees than above it'); was = L.lux.all; }
  assert.ok(got[60] > 70000 && got[60] < 130000, 'the sun high: ' + Math.round(got[60]) + ' lux (about 100,000 is measured)');
  assert.ok(got[0] > 400 && got[0] < 1300, 'the sun on the horizon: ' + Math.round(got[0]) + ' lux (400 to 800)');
  assert.ok(got[-6] > 1.5 && got[-6] < 12, 'the end of civil twilight: ' + got[-6].toFixed(1) + ' lux (3.4)');
  assert.ok(got[-12] < 0.05, 'the end of nautical twilight: ' + got[-12].toFixed(4) + ' lux (0.008)');
});
test('the reference: a clear day\'s sun 40 degrees up is the picture\'s own white and the eye\'s 1', () => {
  const L = K.light({ el: 40, h: 0, air: A });
  assert.ok(Math.abs(L.expo - 1) < 0.02, 'the exposure is ' + L.expo.toFixed(3));
  assert.ok(Math.abs(lum(L.sun) - 1) < 0.02, 'the beam on a face square to it is ' + lum(L.sun).toFixed(3) + ' of the reference');
  const level = [0, 1, 2].map((c) => L.sun[c] * Math.sin(40 * Math.PI / 180) + L.up[c]);
  assert.ok(Math.max(...level) / Math.min(...level) < 1.03, 'and that daylight on level ground is white: ' + level.map((v) => v.toFixed(3)).join(' '));
});
test('thicker air dims and reddens a low sun; damp air is thicker', () => {
  const clear = K.sunE(K.air({ visKm: 40 }), 3, 0), thick = K.sunE(K.air({ visKm: 8 }), 3, 0);
  assert.ok(lum(thick) < lum(clear) / 5, 'at 3 degrees an 8 km air leaves ' + (lum(thick) / lum(clear) * 100).toFixed(1) + '% of what a 40 km air does');
  assert.ok(thick[2] / thick[0] < clear[2] / clear[0], 'and redder');
  assert.ok(K.visOfRh(0.5) > 35 && K.visOfRh(0.9) < 20 && K.visOfRh(0.99) < 6 && K.visOfRh(0.5) > K.visOfRh(0.8), 'visibility falls as the air nears saturation: ' + [0.5, 0.8, 0.9, 0.99].map((r) => K.visOfRh(r).toFixed(0)).join(', ') + ' km');
});
test('cloud overhead takes the beam and lets down an even share of the light', () => {
  const clear = K.light({ el: 40, h: 0, air: A }), ovc = K.light({ el: 40, h: 0, air: A, cover: 1, tau: 30 }), kept = K.light({ el: 40, h: 0, air: A, cover: 1, tau: 30, keepBeam: true });
  assert.equal(lum(ovc.sun), 0, 'under a whole deck there is no beam');
  const share = ovc.lux.all / clear.lux.all;
  assert.ok(share > 0.05 && share < 0.4, 'and ' + (share * 100).toFixed(0) + '% of the clear day\'s light comes down');
  assert.ok(Math.abs(lum(kept.sun) - lum(clear.sun)) < 1e-6, 'a picture that shadows each point by the cloud itself keeps the beam whole');
  assert.ok(ovc.expo > clear.expo, 'the eye opens under it');
});
test('the moon: the same light far weaker, a half moon far less than half a full one', () => {
  const full = K.light({ el: -40, h: 0, air: A, moon: { el: 50, illum: 1 } }), half = K.light({ el: -40, h: 0, air: A, moon: { el: 50, illum: 0.5 } }), none = K.light({ el: -40, h: 0, air: A });
  assert.equal(full.body, 'moon'); assert.equal(none.body, 'none');
  assert.ok(full.lux.all > 0.05 && full.lux.all < 0.5, 'a full moon 50 degrees up: ' + full.lux.all.toFixed(3) + ' lux');
  assert.ok((half.lux.all - none.lux.all) < 0.2 * (full.lux.all - none.lux.all), 'a half moon gives ' + ((half.lux.all - none.lux.all) / (full.lux.all - none.lux.all) * 100).toFixed(0) + '% of a full one');
  assert.ok(none.lux.all > 1e-4 && none.lux.all < 5e-3, 'with neither, the stars and the airglow: ' + none.lux.all.toFixed(5) + ' lux');
});
test('the eye opens as the light falls, but not all the way', () => {
  const R = K.REF();
  assert.ok(Math.abs(K.adapt(R.Lbar) - 1) < 1e-9, '1 for the reference daylight');
  let was = 0, shown = Infinity;
  for (const L of [R.Lbar, 1000, 100, 10, 1, 0.01]) { const e = K.adapt(L); assert.ok(e > was, 'more exposure at ' + L + ' cd/m2'); assert.ok(e * L <= shown + 1e-9, 'and a dimmer picture for it'); was = e; shown = e * L; }
  const a = K.appear(R.Lbar), d = K.appear(100), m = K.appear(0.01);
  assert.ok(a.sat > d.sat && d.sat > m.sat && Math.abs(d.sat - 1) < 0.01 && a.con > 1 && a.con < 1.1 && d.con === 1, 'a noon is shown with more colour and contrast than a dusk, a moonlit night with less colour');
});
test('the renderer carries it: the shaders\' arithmetic, the default, the page', () => {
  const text = require('./source-text.cjs');   // the code as text, without the spaces its types leave (Typed 7.128)
  const core = text(path.join(GAME, 'gl-core.js')), world = text(path.join(GAME, 'gl-world.js')), page = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
  for (const s of ['vec3 lookIrrOne(', 'vec3 lookSkyOne(', 'uniform vec3 uLookLux', 'return lookEnc(lookLin(base)*(El+E*uLookLux)+gLookAdd);', 'float lump(vec2 q)']) assert.ok(core.includes(s), 'gl-core.js has ' + s);
  for (const s of ['function oneResolve(S)', 'function oneGlare(pass,w,h)', 'function oneOcclude()', 'S0.oneLightModel={on:true,byDefault:true,night:true,duels:false', 'GL.eyeLight=']) assert.ok(world.includes(s), 'gl-world.js has ' + s);
  assert.ok(page.indexOf('<script src="skylight.js">') > page.indexOf('<script src="clouds.js">') && page.indexOf('<script src="skylight.js">') < page.indexOf('<script src="gl-core.js">'), 'the page loads skylight.js after clouds.js and before the renderer');
});
test('one beam: the cloud code\'s sun is this model\'s', () => {
  for (const f of ['dmath.js', 'clouds.js']) require(path.join(GAME, f));
  const CL = globalThis.CinderClouds;
  if (!CL) { console.log('  (clouds.js gives no CinderClouds in node without the battle: read from its text)'); assert.ok(fs.readFileSync(path.join(GAME, '../src', 'clouds.ts'), 'utf8').includes('if (SL && SL.beamShare) return SL.beamShare(el, h, out);')); return; }
  const a = CL.sunLight(20, 1000), b = K.beamShare(20, 1000);
  assert.deepEqual(a.map((v) => +v.toFixed(9)), b.map((v) => +v.toFixed(9)), 'the sun at a cloud is the model\'s beam');
  const k = CL.sunShare(51, 0), kd = CL.sunShare(4, 0);
  assert.ok(k.every((v) => v > 0.6 && v < 0.9) && k[0] > k[1] && k[1] > k[2] && kd.every((v, i) => v < 0.2 && v < k[i]) && CL.sunShare(-2, 0).every((v) => v === 0), 'a shadow takes most of the light by day (' + k.map((v) => v.toFixed(2)).join(', ') + '), little at dusk, none at night');
});
test('the ground smoke stands in the cloud\'s shadow too', () => {
  /* the one light's beam is whole, and each thing it lights takes the cloud's shadow for itself: the smoke's walk keeps
     the sun's part of its light apart and takes the shadow from that part where the smoke stands */
  const smoke = fs.readFileSync(path.join(GAME, 'smoke-look.js'), 'utf8');
  for (const s of ['vec3 Ls=vec3(0.),SlastS=vec3(0.);', 'L+=wgt*S;Ls+=wgt*Ss;', 'L+=wgt*Slast;Ls+=wgt*SlastS;', 'c-=Ls/max(1.-T,1e-4)*(1.-cloudSunT(P));']) assert.ok(smoke.includes(s), 'smoke-look.js has ' + s);
  assert.ok(smoke.includes('else c=finish(c,bodyLux(P)*1.2);'), 'and the battle\'s own light still finishes the smoke as it did');
});
console.log(n + ' tests passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
