/* Close heads for less 7.378: a solid head writes each of its distinct corners once a frame and an index a corner
   (head-style-toynose.ts distinct, placeDistinct; gl-world.ts TriBuffer.mesh, upload, draw), where it wrote every corner
   of every triangle whole. Shape and direction:
   - the same picture: the frame's triangles as the GPU reads them, by their indices, are the old stream to the bit, for
     helmeted, bare, flight-helmeted, dead and human heads at each distance, with other triangles written before, between
     and after them, two frames running
   - fewer corners: a helmeted man's head close writes a third or less of the corners it wrote whole
   - a frame with no head goes corner by corner as before, and nothing draws the frame's triangles past their indices
   gl-world.js's own TriBuffer is read out of the file and run on a stand-in for WebGL that keeps what reaches the GPU.
   node tests/test-closeheads-7378.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
globalThis.window = globalThis;
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
for (const f of ['head-mesh.js', 'head-human.js', 'head-style-toynose.js', 'helmet-mesh.js', 'flight-kit.js']) require(path.join(TREE, f));
const S = CinderSim.Simulation, HM = globalThis.CinderHeadMesh;
let pass = 0, fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack || e)); } };
const battle = (a, b, seed = 3) => { S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: [a, b], mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'none' }; return new S(seed); };

/* what reaches the GPU: the corners' words, the indices, and each draw */
const GLW = fs.readFileSync(path.join(TREE, 'gl-world.js'), 'utf8');
const gpu = { vb: null, ix: null, drawn: [] };
const gl = { ARRAY_BUFFER: 1, ELEMENT_ARRAY_BUFFER: 2, DYNAMIC_DRAW: 3, TRIANGLES: 4, UNSIGNED_INT: 5, FLOAT: 6, UNSIGNED_BYTE: 7, VERTEX_ARRAY_BINDING: 8, vao: null,
  createBuffer: () => ({}), createVertexArray: () => ({}), bindVertexArray(v) { this.vao = v; }, bindBuffer() {}, enableVertexAttribArray() {}, vertexAttribPointer() {},
  getParameter() { return this.vao; }, bufferData() {},
  bufferSubData(t, at, src, from, n) { const w = new Uint32Array(src.buffer, src.byteOffset + from * 4, n).slice(); if (t === 1) gpu.vb = w; else gpu.ix = w; },
  drawArrays(m, first, n) { gpu.drawn.push({ by: 'corners', n }); }, drawElements(m, n) { gpu.drawn.push({ by: 'indices', n }); } };
const a0 = GLW.indexOf('function TriBuffer('), b0 = GLW.indexOf('TriBuffer.prototype.draw=');
if (a0 < 0 || b0 < a0) { console.log('FAIL gl-world.js has no TriBuffer.draw: the frame\'s triangles go to the GPU corner by corner only\n0 passed, 1 failed'); process.exit(1); }
const TriBuffer = new Function('gl', GLW.slice(a0, GLW.indexOf('\n', b0)) + '\nreturn TriBuffer;')(gl);
/* the last draw's corners as the GPU reads them: each index's corner in turn, or the corners as written */
const seen = () => { const d = gpu.drawn[gpu.drawn.length - 1]; if (d.by === 'corners') return { by: d.by, w: gpu.vb.slice(0, d.n * 10) };
  const w = new Uint32Array(d.n * 10); for (let c = 0; c < d.n; c++) w.set(gpu.vb.subarray(gpu.ix[c] * 10, gpu.ix[c] * 10 + 10), c * 10); return { by: d.by, w }; };

/* gl-core.ts packColour and shadePacked, gl-world.ts's material word, and its API's vert, reserve and mesh */
const packColour = (css) => { const h = css.slice(1); return ((255 << 24) | (parseInt(h.slice(4, 6), 16) << 16) | (parseInt(h.slice(2, 4), 16) << 8) | parseInt(h.slice(0, 2), 16)) >>> 0; };
const shadePacked = (c, f) => { const r = Math.min(255, (c & 255) * f), g = Math.min(255, ((c >>> 8) & 255) * f), b = Math.min(255, ((c >>> 16) & 255) * f); return ((c & 0xff000000) | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; };
const matWord = (id, u = 0, v = 0, fl = 0) => (id | (Math.min(255, Math.round(u)) << 8) | (Math.min(255, Math.round(v)) << 16) | (fl << 24)) >>> 0;
const kOf = (T, mesh) => { const R = { f: null, u: null, i: 0 };
  const K = { shade: shadePacked, col: packColour, MAT_CLOTH: matWord(8), mat: matWord, SEG_ROUND: 1, SEG_SHADED: 64, seg() {}, tri() {},
    vert: (x, y, z, nx, ny, nz, c, m, u, v) => T.vertN(x, y, z, nx, ny, nz, c, m, u || 0, v || 0),
    reserve: (nv) => { R.i = T.reserve(nv); R.f = T.f; R.u = T.u; return R; } };
  if (mesh) K.mesh = (nv, ix, ni) => { R.i = T.mesh(nv, ix, ni); R.f = T.f; R.u = T.u; return R; };
  return K; };

/* the heads: a real helmet of the battle's, at each distance, goggles down; bare, bearded; a boonie; an airman's helmet
   with its gold visor down; the dead; the helmet alone (o.gearOnly, where the style has it); and two human heads with
   their eyes turned */
const s = battle('coalition', 'federation', 4), P = packColour;
const man = s.units.find((u) => u.team === 0 && !u.vehicle && u.headgear === 'helmet' && u.armour && u.armour.helmet);
man.nightSight = true; delete man._helmetC;
const H = S.helmetOf(man, s), FL = S.helmetModel.flightOf('jet', 'west');
const at = (k, extra) => { const c = [1234.567 + k * 3.3, 2345.678 - k * 1.7, 78.9 + k * .11], yaw = k * 1.1, el = (k % 3 - 1) * .2;
  const fwd = [Math.cos(yaw) * Math.cos(el), Math.sin(yaw) * Math.cos(el), Math.sin(el)];
  return Object.assign({ c, up: [.05 * (k % 2), -.04, 1], fwd, r: .11, skin: P('#c08a62'), hair: P('#2b2016'), gear: 'bare', gearCol: P('#5a5d48'), gearCol2: shadePacked(P('#5a5d48'), .72), ears: true,
    face: { at: [c[0] + fwd[0] * .15, c[1] + fwd[1] * .15, c[2] - .03], r: .075, col: P('#e0b898') }, neckFrom: [c[0], c[1], c[2] - .12], neckR: .04 }, extra); };
const HEADS = [
  ['toynose', at(0, { gear: 'helmet', helmet: H, lod: 'close', nvg: H.device ? 'down' : '-', camo: H.finish === 'cover' ? 3 : 0, band: P('#c9a14a'), mount: P('#1e2022'), strap: P('#34362f'), earpro: { look: 'cups', colour: '#2a2b29' } })],
  ['toynose', at(1, { gear: 'helmet', helmet: H, lod: 'near', nvg: '-' })],
  ['toynose', at(2, { gear: 'helmet', helmet: H, lod: 'mid' })],
  ['toynose', at(3, { gear: 'helmet', helmet: H, lod: 'far', ears: false })],
  ['toynose', at(4, { gear: 'bare', lod: 'close', beard: true })],
  ['toynose', at(5, { gear: 'boonie', lod: 'close' })],
  ['toynose', at(6, { gear: 'helmet', helmet: FL, lod: 'close', lens: 'down', tint: 'gold', stripe: P('#b8322a'), nvg: '-', r: .11 * (FL.headScale || 1) })],
  ['toynose', at(7, { gear: 'helmet', helmet: H, lod: 'close', face: null, camo: 2 })],
  ['toynose', at(8, { gear: 'helmet', helmet: H, lod: 'close', gearOnly: true, neckFrom: null, face: null, ears: false })],
  ['human', at(9, { gear: 'helmet', helmet: H, lod: 'close', eyes: [.3, -.2], iris: P('#3b6aa0') })],
  ['human', at(10, { gear: 'bare', lod: 'close', eyes: [-.4, .1] })]];
/* one frame: other triangles first, the heads with more between them, a solid placed whole (Carriers' reserve) last */
const frame = (T, mesh) => {
  const K = kOf(T, mesh); T.clear();
  const other = (j) => { for (let q = 0; q < 3 * (1 + j % 3); q++) K.vert(j + q * .5, j - q * .25, q * .125, 0, 0, 1, (0xff336699 + j) >>> 0, j * 7 + q, q * .1, j * .2); };
  other(0);
  HEADS.forEach(([style, o], j) => { HM.styles[style].draw(K, Object.assign({}, o)); if (j % 2) other(j + 1); });
  const R = K.reserve(6); for (let q = 0; q < 60; q++) R.u[R.i * 10 + q] = 0x01020304 + q;
  T.upload(); T.draw(); return seen(); };

test('the same picture: what the GPU reads by the indices is the old stream to the bit, two frames running', () => {
  const Told = new TriBuffer(), Tnew = new TriBuffer();
  for (let f = 0; f < 2; f++) {
    const A = frame(Told, false), B = frame(Tnew, true);
    assert.equal(A.by, 'corners', 'without the mesh call, corner by corner as before');
    assert.equal(B.by, 'indices', 'with it, by the indices');
    assert.equal(B.w.length, A.w.length, 'as many corners drawn');
    let diff = 0; for (let q = 0; q < A.w.length; q++) if (A.w[q] !== B.w[q]) diff++;
    assert.equal(diff, 0, 'every word of every corner the same, in the same order');
    if (f === 0) console.log(`     a frame of ${HEADS.length} heads and other triangles: ${A.w.length / 10} corners drawn; ${Told.n} written whole, ${Tnew.n} with the indices`);
  }
});

test('fewer corners: a helmeted head close writes a third or less of the corners it wrote whole', () => {
  const one = (mesh) => { const T = new TriBuffer(); HM.styles.toynose.draw(kOf(T, mesh), Object.assign({}, HEADS[0][1])); return T.n; };
  const whole = one(false), dist = one(true);
  console.log(`     ${whole} corners whole, ${dist} distinct (${(100 * dist / whole).toFixed(0)}%)`);
  assert.ok(dist > whole * .1 && dist < whole * .4, 'between a tenth and two fifths');
});

test('a frame with no head goes corner by corner; nothing draws the frame\'s triangles past their indices', () => {
  const T = new TriBuffer(), K = kOf(T, true);
  frame(T, true); T.clear();
  for (let q = 0; q < 6; q++) K.vert(q, q, q, 0, 0, 1, 0xff000000 + q, q, 0, 0);
  T.upload(); T.draw();
  assert.equal(seen().by, 'corners', 'after a frame with heads, one without them by its corners');
  assert.equal(seen().w.length, 60);
  assert.ok(!/drawArrays\(gl\.TRIANGLES,0,(CR)?TRI\.n\)/.test(GLW), 'every draw of the frame\'s triangles is TriBuffer.draw');
  assert.ok(!/\b(CR)?TRI\.n=0/.test(GLW), 'and every emptying of them is clear(), which empties the indices too');
});

console.log(pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);
