/* Cloud shape 7.54: the cloud's shape, read from the sky itself (sky.ts) and from the drawing's own text (cloud-look.js).

   Shape and direction, not golden numbers: that a deck's edge is ragged where its pattern alone was smooth, and the
   deck still covers the share it claims; that an overcast deck's skin is a number, not NaN; that cirrus forms where the
   upper air is near saturation over ice, thin, its ice trailing its head along the shear as S d^2 / (2 v), its fibres
   lying along that shear whichever way it runs (and read alike in the sight's frame and the drawing's); that under a
   deck the sky's light falls with the optical depth of the column over the point; that past the near cells a
   cumulonimbus day lists its towers, and the stand-in stands for the small cumulus alone; and that the first picture
   with cloud waits for the walk's program. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
for (const f of ['dmath', 'sim', 'atlas-vir-data', 'atlas-planet-data', 'atlas', 'atlas-time', 'sky', 'clouds']) require('../game/' + f + '.js');
const K = globalThis.CinderSky, T = globalThis.CinderAtlasTime;
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
const lat = 52.7962, lon = 27.2737;
const at = (mo, d, el) => { let t = T.t(2028, mo, d, 13, 0, 0); for (let k = 0; k < 900; k++) { const s = T.sun(lat, lon, t); if (s.elev <= el && s.az > 180) break; t += 60; } return t; };
const deck = (kind, src, cover, base, top, rel, relB) => { const D = K.KINDS[kind]; return { kind, src, cover, base, top, rel, relB, u: 8, v: -3, edg: D.edg, edk: D.edk, cel: D.cel }; };

test('A deck\'s edge is ragged: along a line across its breaks it goes in and out of cloud more often than its pattern alone does, and still covers the share it claims', () => {
  const l = deck('sc', 'stability', 0.3, 1000, 1350, 150, 40), t = 3.2e10, S = K.deckShape(l, t, 0, 0), h = 1175, X0 = 3.3e6, Y0 = 5.87e6;
  let fine = 0, coarse = 0, lf = false, lc = false;
  for (let i = 0; i < 4000; i++) {
    const X = X0 + i * 10, m = K.mask(l, X, Y0, t), inF = K.deckDens(S, X, Y0, h, m) > 0, inC = m >= S[14];
    if (i && inF !== lf) fine++; if (i && inC !== lc) coarse++; lf = inF; lc = inC;
  }
  assert.ok(coarse > 2 && fine > 1.5 * coarse, 'crossings over 40 km: ' + fine + ' with the fine octaves, ' + coarse + ' by the pattern alone');
  for (const [kind, src, b, tp, r, rb] of [['sc', 'stability', 1000, 1350, 150, 40], ['ac', 'ascent', 4000, 4500, 120, 50], ['as', 'front', 2400, 5400, 80, 40]]) for (const cover of [0.25, 0.5]) {
    const L = deck(kind, src, cover, b, tp, r, rb), SS = K.deckShape(L, t, 0, 0); let hit = 0;
    for (let i = 0; i < 3000; i++) {
      const X = 3e6 + ((i * 0.7548776662466927) % 1) * 1.5e6, Y = 5.6e6 + ((i * 0.5698402909980532) % 1) * 1.5e6, m = K.mask(L, X, Y, t);
      for (let k = 0; k < 120; k++) if (K.deckDens(SS, X, Y, b - rb + (k + 0.5) / 120 * (tp + r - b + rb), m) > 0) { hit++; break; }
    }
    /* (within 4.5 points: a sheet thins to nothing at its breaks, and its last tens of metres are thinner than the 26 m
       this reads it at) */
    assert.ok(Math.abs(hit / 3000 - cover) < 0.045, kind + ' at ' + cover + ' covers ' + (hit / 3000).toFixed(3));
  }
});

test('The shape\'s fine octaves are scaled by the noises\' own spreads, and the drawing\'s twin carries the same numbers', () => {
  const N = K.shapeNoise(), st = (a) => { let s = 0, s2 = 0; for (const v of a) { s += v / 255; s2 += (v / 255) ** 2; } const m = s / a.length; return [m, Math.sqrt(s2 / a.length - m * m)]; };
  const [bm, bs] = st(N.billow), [dm, ds] = st(N.detail), S = K.SHP;
  assert.ok(Math.abs(bm - S.NBM) < 0.002 && Math.abs(bs - S.NBS) < 0.002 && Math.abs(dm - S.NDM) < 0.002 && Math.abs(ds - S.NDS) < 0.002, 'the noises\' means and spreads as SHP has them');
  for (const k of ['FA', 'FAD', 'FC', 'FMAX', 'CL0', 'CL1']) assert.ok(new RegExp('SKY_' + k + '=' + String(S[k]).replace('.', '\\.')).test(K.shapeGLSL), 'the twin has SKY_' + k);
  assert.ok(/skyFallShift/.test(K.shapeGLSL) && /skyFallShift/.test(fs.readFileSync(GAME + '/cloud-look.js', 'utf8')), 'the drawing reads a cirrus where its ice came from, as the sight does');
});

test('An overcast deck\'s skin is a number: its level is one the pattern never reaches, not an infinity', () => {
  const l = deck('ns', 'day', 1, 600, 5000, 60, 30), S = K.deckShape(l, 3.2e10, 0, 0);
  assert.ok(Number.isFinite(S[14]), 'its threshold ' + S[14]);
  for (const h of [580, 620, 4950, 5040]) { const d = K.deckDens(S, 3.31e6, 5.88e6, h, K.mask(l, 3.31e6, 5.88e6, 3.2e10)); assert.ok(Number.isFinite(d), 'density at ' + h + ' m: ' + d); }
});

test('Cirrus forms where the upper air is near saturation over ice: on a third to half of the Vir\'s days, thin, its ice trailing its head along the shear', () => {
  let days = 0, ice = 0, thin = 0, k = 0;
  for (let mo = 1; mo <= 12; mo++) for (let d = 2; d <= 28; d += 5) {
    const cl = K.clouds(lat, lon, T.t(2028, mo, d, 14, 0, 0)); days++;
    const c = cl.layers.find((l) => l.ice && l.src === 'jet');
    if (c) { ice++; if (c.shear && c.fall > 0) k++; }
  }
  assert.ok(ice > 0.25 * days && ice < 0.65 * days, 'ice cloud on ' + ice + ' of ' + days + ' days');
  assert.ok(k === ice, 'each with its shear and fall');
  /* the mean optical depth straight up through a cirrus field: under 2 */
  const t = at(8, 21, 4), F = K.field(lat, lon, t), o = {}, c = F.clouds.layers.find((l) => l.kind === 'ci');
  assert.ok(c, 'cirrus on 21 August');
  let tau = 0, cols = 0, any = 0;
  for (let i = 0; i < 400; i++) {
    const x = (i % 20 - 10) * 900, y = (Math.floor(i / 20) - 10) * 900; let ct = 0;
    for (let z = c.base - c.relB; z < c.top + c.rel; z += 50) { F.atXY(x, y, z, t, o); if (o.kind === 'ci') ct += o.beta * 50; }
    tau += ct; cols++; if (ct > 0) { any++; thin = Math.max(thin, ct); }
  }
  assert.ok(any > 0 && thin < 2, 'its columns\' optical depth at most ' + thin.toFixed(2) + ' over ' + any + ' of ' + cols + ' columns');
  /* the ice at depth d under the top is read at its head, S d^2 / (2 v) up the shear */
  const S = F.deckShape(c, t), sh = c.shear, d = 1000, X = 3.31e6, Y = 5.88e6, h = c.top - d;
  const head = [S[24] * d * d, S[25] * d * d], want = [sh[0] * d * d / (2 * K.SHP.VFALL), sh[1] * d * d / (2 * K.SHP.VFALL)];
  assert.ok(Math.abs(head[0] - want[0]) < 1e-6 && Math.abs(head[1] - want[1]) < 1e-6 && Math.hypot(...want) > 50, 'the head ' + Math.round(Math.hypot(...want)) + ' m up the shear from ice that has fallen 1 km');
  assert.ok(h > c.base, 'the ice falls within the layer');
});

test('A cirrus\'s grain lies along its own shear, whichever way that runs, and the sight\'s frame and the drawing\'s read one pattern', () => {
  const t = 3.2e10, P = [3.2e6, 5.8e6], X0 = 3.3137e6, Y0 = 5.8711e6;
  for (const deg of [-51, 39]) {
    const l = deck('ci', 'jet', 0.6, 9000, 9600, 300, 300), a = deg * Math.PI / 180;
    l.shear = [1.2e-3 * Math.cos(a), 1.2e-3 * Math.sin(a)]; l.fall = 600;
    const S0 = K.deckShape(l, t, 0, 0, undefined, P[0], P[1]), S1 = K.deckShape(l, t, X0, Y0, undefined, P[0], P[1]), h = 9500, m = S0[14] + 0.3;
    /* one pattern: the sight's frame (origin 0) and the drawing's (origin X0, Y0) give the same density */
    let worst = 0;
    for (let i = 0; i < 400; i++) { const X = X0 + (i % 20) * 37.3, Y = Y0 + Math.floor(i / 20) * 41.9; worst = Math.max(worst, Math.abs(K.deckDens(S0, X, Y, h, m) - K.deckDens(S1, X - X0, Y - Y0, h, m))); }
    assert.ok(worst < 1e-6, 'the two frames part by ' + worst);
    /* its grain: the structure tensor of the heads' density over 3 km at 25 m; the fibres lie across its main gradient */
    const W = 120, g = new Float64Array(W * W);
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) g[j * W + i] = K.deckDens(S0, X0 + i * 25, Y0 + j * 25, h, m);
    let xx = 0, yy = 0, xy = 0;
    for (let j = 1; j < W - 1; j++) for (let i = 1; i < W - 1; i++) { const gx = g[j * W + i + 1] - g[j * W + i - 1], gy = g[(j + 1) * W + i] - g[(j - 1) * W + i]; xx += gx * gx; yy += gy * gy; xy += gx * gy; }
    const fib = 0.5 * Math.atan2(2 * xy, xx - yy) + Math.PI / 2; let off = Math.abs(((fib - a) * 180 / Math.PI) % 180); if (off > 90) off = 180 - off;
    assert.ok(off < 15, 'shear ' + deg + ' deg: its fibres ' + off.toFixed(1) + ' deg off it');
  }
});

test('Under a deck the sky\'s light falls with the optical depth of the column over the point: a thin rim bright, a thick middle dark', () => {
  const SRC = fs.readFileSync(GAME + '/cloud-look.js', 'utf8');
  const fn = (name) => { const i = SRC.search(new RegExp('\\b(?:float|vec3)\\s+' + name + '\\(')); let j = SRC.indexOf('{', i), dd = 0; for (let k2 = j; k2 < SRC.length; k2++) { if (SRC[k2] === '{') dd++; else if (SRC[k2] === '}' && --dd === 0) return SRC.slice(i, k2 + 1); } return ''; };
  const asJs = (src) => src.replace(/^(?:float|vec3)\s+(\w+)\(([^)]*)\)/, (m, f, a) => 'function ' + f + '(' + a.replace(/\b(?:float|vec3|bool)\s+/g, '') + ')').replace(/\b(?:float|vec3)\s+/g, 'let ').replace(/(\d)\.(?!\d)/g, '$1.0');
  const env = { max: Math.max, min: Math.min, abs: Math.abs, exp: Math.exp, sqrt: Math.sqrt, mix: (a, b, x) => a + (b - a) * x, uMs: { x: 1.4, y: 0.1125, z: 0.35, w: 0.65 }, uSun: { z: 0.02 }, sunAt: () => 0.3, uAmb: 0.5, uGnd: 0.2 };
  const names = Object.keys(env), lk = new Function(...names, asJs(fn('columnLeak')) + '\n' + asJs(fn('lightAt')) + '\nreturn lightAt;')(...names.map((q) => env[q]));
  /* a stratocumulus base at dusk: 50 m of it over the rim (tau 2.3), 290 m over the middle (tau 13) */
  const rim = lk({ z: 1000 }, 0, 0.05, 200, 0, true, 0, 0, -2, 2.3, 0.25, 1), mid = lk({ z: 1000 }, 0, 0.05, 200, 0, true, 0, 0, -2, 13, 0.25, 1);
  /* (the ground's light on a base is the same under both, so the share they part by is a fifth and more; by the height in
     its cloud alone, as until 7.53, the two were the same) */
  assert.ok(rim > 1.15 * mid, 'the rim ' + rim.toFixed(3) + ' against the middle ' + mid.toFixed(3));
  /* and a thin ice deck takes less of the sun's many-times light than a water deck at the same place (thin, deckThin) */
  const water = lk({ z: 9000 }, 0.5, 0.05, 0.3, 0, true, 0, 0, -2, 0, 0.3, 1), ice = lk({ z: 9000 }, 0.5, 0.05, 0.3, 0, true, 0, 0, -2, 0, 0.3, 0.5);
  assert.ok(ice < water, 'ice ' + ice.toFixed(3) + ' under water ' + water.toFixed(3));
});

test('Past the near cells a cumulonimbus day lists its towers to 160 km, and the stand-in is the small cumulus\'s alone', () => {
  const t = at(7, 11, 45), F = K.field(lat, lon, t), near = F.cells(45, t), far = F.cells(45, t, { tcu: 100, cb: 160 });
  const cbFar = far.filter((q) => q.kind === 'cb' && Math.hypot(q.x, q.y) > 60000).length;
  assert.ok(far.length > near.length && cbFar > 0, near.length + ' cells to 45 km, ' + far.length + ' with the towers further, ' + cbFar + ' cumulonimbus past 60 km');
  assert.ok(F.standIn && F.standIn.cover < 0.01, 'no small cumulus on a cumulonimbus day: the stand-in covers ' + F.standIn.cover);
});

test('The first picture with cloud waits for the walk\'s program, begun at once', () => {
  const SRC = fs.readFileSync(GAME + '/cloud-look.js', 'utf8');
  assert.ok(/function linked\(gl,X,P,now\)/.test(SRC) && /linked\(gl,X,P\.march,!!need&&LOOK\.wait!==false\)/.test(SRC), 'a picture that needs the cloud finishes its program');
  assert.ok(/\n warm\(\);\n/.test(SRC), 'the program begun when the battle\'s card is made');
});
console.log(n + ' tests passed');
