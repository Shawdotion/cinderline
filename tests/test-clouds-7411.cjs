/* The clouds' look 7.41.1: the light of cloud-look.js, read from its own shader text and worked here in one colour
   channel, so what is checked is the formula as the card runs it.

   Shape and direction, not golden numbers: that a cell's diffuse light leaks from its sides as diffusion in a column has
   it (nothing lost at the lit face, little until the depth is a good part of the cell's radius, then dying away), so a
   fold in a cumulus seen from 3 km keeps most of the light of the lobe beside it, not the charcoal of round four's leak;
   that a deck's top takes the sun at the slope of its own face, a lump turned to the sun brighter than the flat top and
   one turned away no darker than it; and that the battle's picture rolls a bright cloud off channel by channel with its
   hue held, so the setting sun's orange keeps its hue where the old roll-off turned it yellow, and a noon top over the
   white goes white where the colour scaled whole kept the sky's blue on it. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
const SRC = fs.readFileSync(GAME + '/cloud-look.js', 'utf8');

/* a GLSL function of the march, by name, as text (its signature to its closing brace) */
function glslFn(name) {
  const i = SRC.search(new RegExp('\\b(?:float|vec3)\\s+' + name + '\\('));
  assert.ok(i >= 0, name + ' is in cloud-look.js');
  let j = SRC.indexOf('{', i), d = 0;
  for (let k = j; k < SRC.length; k++) { if (SRC[k] === '{') d++; else if (SRC[k] === '}' && --d === 0) return SRC.slice(i, k + 1); }
  throw new Error('no end to ' + name);
}
/* its text as JavaScript in one channel: types to let, the card's functions to Math's; a vec3 is a number here */
const GLSL = { max: Math.max, min: Math.min, abs: Math.abs, exp: Math.exp, sqrt: Math.sqrt, clamp: (x, a, b) => Math.min(b, Math.max(a, x)), mix: (a, b, t) => a + (b - a) * t };
function asJs(src) {
  return src.replace(/^(?:float|vec3)\s+(\w+)\(([^)]*)\)/, (m, f, a) => 'function ' + f + '(' + a.replace(/\b(?:float|vec3|bool)\s+/g, '') + ')')
    .replace(/\b(?:float|vec3)\s+/g, 'let ').replace(/(\d)\.(?!\d)/g, '$1.0');
}
/* the march's uniforms as one channel (the battle's light at noon: white 1 / sin 40, its many-scattered numbers) */
function lightKit(sunZ) {
  const white = 1 / Math.sin(40 * Math.PI / 180);
  const env = Object.assign({}, GLSL, {
    uMs: { x: 0.9 * white, y: 0.75 * (1 - 0.85), z: 0.35, w: 0.65 },
    uSun: { x: 0, y: Math.sqrt(1 - sunZ * sunZ), z: sunZ },
    sunAt: () => 0.9, uAmb: 0.6, uGnd: 0.3
  });
  const names = Object.keys(env), body = asJs(glslFn('columnLeak')) + '\n' + asJs(glslFn('lightAt')) + '\nreturn {columnLeak, lightAt};';
  return new Function(...names, body)(...names.map(k => env[k]));
}

test('A cell leaks from its sides as diffusion in a column of its radius: nothing at the lit face, little while shallow, then dying away; a fold keeps the light round four took from it', () => {
  const { columnLeak } = lightKit(Math.sin(51 * Math.PI / 180));
  assert.equal(columnLeak(0, 1000, 0.05), 1, 'nothing is lost at the lit face');
  /* (shallow: 1 - kappa^2 / 6, not round four's linear e^(-pi l / r)) */
  assert.ok(columnLeak(100, 1126, 0.1) > 0.97, 'a point 100 m under the lit face of a 1.1 km cell keeps nearly all of it');
  let last = 1;
  for (const d of [50, 200, 500, 1000, 2000, 4000]) { const v = columnLeak(d, 800, 0.05); assert.ok(v < last, 'falls with depth (' + d + ' m)'); last = v; }
  assert.ok(columnLeak(4000, 800, 0.05) < 0.01, 'dies away far down a column');
  assert.ok(columnLeak(500, 1500, 0.05) > columnLeak(500, 500, 0.05), 'a larger cell keeps more at the same depth');
  /* the fold measured from 3 km in 7.38: tau 20.8 toward the sun, 207 m of its cloud, its cell 1,126 m across the
     radius; round four's leak there was e^(-pi l / min(r, 400)) */
  const oldLeak = Math.exp(-Math.PI * 207 / 400), nowLeak = columnLeak(0.5 * 207, 1126, 20.8 / 207);
  assert.ok(oldLeak < 0.25 && nowLeak > 0.95, 'the fold keeps ' + nowLeak.toFixed(2) + ' of its diffuse light, round four ' + oldLeak.toFixed(2));
});

test('A fold seen from above is lit, not charcoal: more than half a sunlit top\'s light, and more than the sky alone gives it', () => {
  const { lightAt } = lightKit(Math.sin(51 * Math.PI / 180));
  /* lightAt(p, u, phase, tau to the sun, tau of other clouds, deck, length in its cloud, cell's radius, face's slope,
     (Cloud shape) the column's tau over the point to its cloud's top, the deck's cover, its thinness); a top and a fold
     near it, a few tenths of an optical depth under the top */
  const top = lightAt({ z: 2500 }, 0.8, 0.1, 0.2, 0, false, 3.5, 1126, -2, 0.3, 0, 1);
  const fold = lightAt({ z: 2500 }, 0.8, 0.1, 20.8, 0, false, 207, 1126, -2, 0.3, 0, 1);
  const sky = 0.6 * 0.35 * (0.3 + 0.7 * 0.8) + 0.3 * 0.65 * (1 - 0.67 * 0.8);
  assert.ok(fold > sky, 'the fold has the sun\'s light diffused through the lobe beside it');
  assert.ok(fold > 0.5 * top, 'the fold ' + fold.toFixed(2) + ' against the lit top ' + top.toFixed(2));
  assert.ok(fold < top, 'and is still a shade under it');
});

test('A deck\'s lumps take the sun at their own faces\' slope, and the battle\'s roll-off keeps a sunset\'s orange orange', () => {
  const s25 = Math.sin(25 * Math.PI / 180), { lightAt } = lightKit(s25);
  const flat = lightAt({ z: 1000 }, 1, 0.05, 0.5, 0, true, 20, 0, -2, 0.2, 0.3, 1);
  const toward = lightAt({ z: 1000 }, 1, 0.05, 0.5, 0, true, 20, 0, Math.cos((65 - 30) * Math.PI / 180), 0.2, 0.3, 1);
  const away = lightAt({ z: 1000 }, 1, 0.05, 0.5, 0, true, 20, 0, Math.cos((65 + 30) * Math.PI / 180), 0.2, 0.3, 1);
  assert.ok(toward > 1.4 * flat, 'a face turned 30 degrees to a 25 degree sun ' + toward.toFixed(2) + ' against the flat top ' + flat.toFixed(2));
  assert.equal(away, flat, 'a face turned away is lit through its lump as the flat top is');
  /* the battle's finish (GW_HOOK), from its own text: each channel rolled off on its own (cloudRoll), the hue, where the
     middle channel lies between the least and the most, the colour's own */
  const g = /const GW_HOOK=\{key:'gl-world',glsl:'([^']+)'/.exec(SRC);
  assert.ok(g, 'the battle\'s finish is in cloud-look.js');
  const hook = g[1].replace(/\\n/g, '\n');
  const roll = new Function('exp', asJs(/float cloudRoll\([^]*?\}/.exec(hook)[0]) + '\nreturn cloudRoll;')(Math.exp);
  const ret = /return b-a>1e-5\?([^:]+):vec3\(fb\);/.exec(hook);
  assert.ok(ret, 'its hue is held between its least and its most channel');
  const per = new Function('c', 'a', 'b', 'fa', 'fb', 'return ' + ret[1] + ';');
  const finish = c => { const a = Math.min(...c), b = Math.max(...c); if (b <= 0.78) return c; const fa = roll(a), fb = roll(b); return c.map(x => b - a > 1e-5 ? per(x, a, b, fa, fb) : fb); };
  const hue = c => (c[1] - c[2]) / (c[0] - c[2]);
  const orange = [1.5, 0.8, 0.2], f = finish(orange), old = orange.map(v => roll(v)), whole = orange.map(v => v * roll(1.5) / 1.5);
  assert.ok(Math.abs(hue(f) - hue(orange)) < 1e-9, 'the setting sun\'s orange keeps its hue, ' + f.map(v => v.toFixed(2)).join(', '));
  assert.ok(f[1] / f[0] < 0.6 && old[1] / old[0] > 0.75, 'not the lemon of the channels rolled off alone (green to red ' + (f[1] / f[0]).toFixed(2) + ', lemon ' + (old[1] / old[0]).toFixed(2) + ')');
  assert.ok(Math.max(...f) <= 1 && f[2] >= whole[2], 'within the white, and no more saturated than the colour scaled whole');
  /* a sunlit top at noon, all three channels over the white with the sky's blue on it: white, not the sky's blue (7.41.1
     as reviewed scaled it whole and kept a lead of 36 levels) */
  const top = [1.2, 1.27, 1.4], t = finish(top), tw = top.map(v => v * roll(1.4) / 1.4);
  assert.ok((t[2] - t[0]) * 255 < 8 && (tw[2] - tw[0]) * 255 > 30, 'a noon top goes white, B - R ' + ((t[2] - t[0]) * 255).toFixed(1) + ' levels (scaled whole ' + ((tw[2] - tw[0]) * 255).toFixed(1) + ')');
  assert.deepEqual(finish([0.5, 0.6, 0.7]), [0.5, 0.6, 0.7], 'under the knee nothing changes');
});

test('Smoke drawn after the cloud fades into it by its own distance: whole in front, a half where the cloud\'s light fell to a half, no clearer than the cloud lets through', () => {
  /* (cloudT's share, fadeAt, from its own text: IN THE AIR's sprites read it; 7.38 cut them off level at s1) */
  const fadeAt = new Function('max', 'exp', 'log', asJs(glslFn('fadeAt')) + '\nreturn fadeAt;')(Math.max, Math.exp, Math.log);
  /* a deck's base met 400 m off, its light at a half 40 m in, the two halves together letting 1 % through */
  assert.equal(fadeAt(300, 400, 440, 470, 0.5, 0.99), 1, 'in front of the cloud, all of it');
  assert.ok(Math.abs(fadeAt(440, 400, 440, 470, 0.5, 0.99) - 0.5) < 1e-6, 'a half at s1, where the cloud\'s own light fell to a half');
  let last = 1;
  for (const d of [405, 420, 440, 460, 500]) { const v = fadeAt(d, 400, 440, 470, 0.5, 0.99); assert.ok(v < last, 'falls smoothly with depth (' + d + ' m)'); last = v; }
  assert.ok(Math.abs(fadeAt(2000, 400, 440, 470, 0.5, 0.99) - 0.01) < 1e-9, 'and never under what the whole cloud lets through');
  /* a thin cloud (its light never fell to a half): its own share, reached over twice its mean depth */
  assert.ok(Math.abs(fadeAt(400 + 2 * 60, 400, -1, 460, 0.3, 0.3) - 0.7) < 1e-6, 'a thin wisp lets through its own share');
});

console.log(n + ' tests passed');
