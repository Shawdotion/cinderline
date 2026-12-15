/* One sheet 7.367: shapes and directions. From a man's eyes the ground under long grass is drawn risen towards the
   grass's top (ground-life.js MEADOW). Where the ground is laid in two grids (gl-world.js fineTerrain: fine squares whose
   borders lie on the coarse grid's edges) each vertex used to take its own rise, and the coarse edge's straight line
   between its two corners parted from the fine border's points wherever the grass's height changed along it: a slit
   the fog showed through, a pale line across the grass seen lying down. Now every vertex takes its rise from its coarse
   quad's four corners, mixed as the quad's two triangles mix them, so on any coarse edge both grids rise alike.
     node tests/test-onesheet-7367.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const core = fs.readFileSync(GAME + '/gl-core.js', 'utf8'), life = fs.readFileSync(GAME + '/ground-life.js', 'utf8');
let n = 0; const ok = (name, fn) => { const note = fn(); n++; console.log('ok  ', name + (note ? '\n       ' + note : '')); };
const VS = (/const TERRAIN_VS=`([\s\S]*?)`;/.exec(core) || [])[1] || '';

ok('the terrain shader rises a vertex from its coarse quad\'s four corners, read from the drawn heights', () => {
  assert.ok(VS.length > 0, 'TERRAIN_VS in gl-core.js');
  assert.match(VS, /uniform highp sampler2D uMeadowZ;uniform vec4 uMeadowC;/);
  /* the quad the vertex is in, by the coarse step, and the four corners' heights at their texels (a step is Mt texels) */
  assert.match(VS, /ivec2 i=clamp\(ivec2\(floor\(p\.xy\/c\)\),ivec2\(0\),n-1\);/);
  for (const at of ['i\\*M', '\\(i\\+ivec2\\(1,0\\)\\)\\*M', '\\(i\\+ivec2\\(0,1\\)\\)\\*M', '\\(i\\+1\\)\\*M'])
    assert.match(VS, new RegExp('texelFetch\\(uMeadowZ,' + at + ',0\\)'), 'a corner read at ' + at);
  /* and the old way kept behind the switch: each vertex its own rise when there is no coarse step */
  assert.match(VS, /\}else vRise=meadowRise\(p\.xy,p\.z\);/);
});

ok('the corner mix is each coarse edge\'s straight line, so a fine border point rises with the edge it lies on', () => {
  /* the shader's own expression, evaluated as it stands (GLSL's ?: and arithmetic read the same in JavaScript) */
  const ex = (/vRise=(t\.x>=t\.y\?[^;]+);/.exec(VS) || [])[1];
  assert.ok(ex, 'the mix in TERRAIN_VS');
  const mix = new Function('t', 'ra', 'rb', 'rc', 'rd', 'return ' + ex + ';');
  let seed = 7, worst = 0, inside = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 200; k++) {
    const ra = rnd() * .7, rb = rnd() * .7, rc = rnd() * .7, rd = rnd() * .7;
    /* along the four edges at the fine grid's half-metre points (a 3 m step in six) and finer */
    for (let f = 0; f <= 12; f++) {
      const s = f / 12, lerp = (p, q) => p + (q - p) * s;
      for (const [t, line] of [[{ x: s, y: 0 }, lerp(ra, rb)], [{ x: 1, y: s }, lerp(rb, rd)], [{ x: 0, y: s }, lerp(ra, rc)], [{ x: s, y: 1 }, lerp(rc, rd)]])
        worst = Math.max(worst, Math.abs(mix(t, ra, rb, rc, rd) - line));
    }
    /* inside, never beyond its corners (a plane on each triangle) */
    const t = { x: rnd(), y: rnd() }, r = mix(t, ra, rb, rc, rd);
    if (r >= Math.min(ra, rb, rc, rd) - 1e-12 && r <= Math.max(ra, rb, rc, rd) + 1e-12) inside++;
  }
  assert.ok(worst < 1e-12, 'an edge point off its line by ' + worst);
  assert.equal(inside, 200);
  /* the case found on seed 11: the border x 960, corners at y 606 and 609 risen 0.001 and 0.118 m; at y 608 the
     fine vertex's own rise was 0.003 m against the line's 0.079, a 7.6 cm slit; the mix puts it on the line */
  const line = .001 + (.118 - .001) * 2 / 3, now = mix({ x: 1, y: 2 / 3 }, 0, .001, 0, .118);
  assert.ok(Math.abs(line - .003 - .076) < .001 && Math.abs(now - line) < 1e-12);
  return 'worst edge point off its line: ' + worst.toExponential(1) + ' m over 200 quads; seed 11\'s 7.6 cm now ' + Math.abs(now - line).toFixed(3) + ' m';
});

ok('the ground hands the shader the coarse step and the drawn heights, and the old way stays a switch away', () => {
  assert.match(life, /const MEADOW\s*=\{on:true,start:5,full:25,k:null,oneSheet:true\};/);
  assert.match(life, /g\.uniform4f\(u\.uMeadowC,one\?t\.step:0,one\?M:1,sim\.map\.w,sim\.map\.h\)/);
  assert.match(life, /g\.bindTexture\(g\.TEXTURE_2D,G\.height\);g\.uniform1i\(u\.uMeadowZ,22\)/);
  /* unit 22 is this one's alone: no other script binds it */
  const others = fs.readdirSync(GAME).filter(f => f.endsWith('.js') && f !== 'ground-life.js' && f !== 'notes.js')
    .filter(f => /TEXTURE0\s*\+\s*22\b/.test(fs.readFileSync(GAME + '/' + f, 'utf8')));
  assert.deepEqual(others, []);
});

console.log('\n' + n + ' passed');
