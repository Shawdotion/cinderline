/* Edge to edge 7.299: the grass reaches the sides of the picture, and building waits to be asked. Shape and direction:
   - a side of the picture tilts with the look: on a 25 degree slope looking down, a tuft on ground below his feet is
     in the picture by its own height and was let go by the eye's (the old side test, one height for the whole ring);
     the shader now tries each tuft at its own ground and lets none in the picture go
   - the ground offers nothing until he chooses to build; each work in the build menu is the battle's own fixture,
     marked under its own name and paid for at its own cost
   - the build menu stands in the stretch of the view no panel covers, the chosen row lit
   (the cells listed for a look: test-meadow-762.cjs; the player's wall and bags: test-fillandlay-7436.cjs)
   node tests/test-edgetoedge-7299.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);
const text = (f) => fs.readFileSync(path.join(TREE, f), 'utf8');
const tests = []; const test = (n, f) => tests.push([n, f]);

test('A side of the picture tilts with the look: tufts below his feet in the picture were let go at his height, none at their own', () => {
  /* the camera as the renderer makes it (gl-world.js povMatrix) */
  const glw = text('gl-world.js'), ci = glw.search(/function\s+camAxes\s*\(/), cj = glw.indexOf('\nfunction povCamera', ci);
  assert(ci >= 0 && cj > ci, 'no camAxes in gl-world.js');
  const { povMatrix } = new Function(glw.slice(ci, cj) + ';return {povMatrix};')();
  /* the shader's side test now reads the tuft's own ground, and measures a miss in metres */
  const vs = text('ground-life.js');
  assert(/float g0=uHgtM\.z>\.5\?hgtAt\(root\):uGz;/.test(vs) && /uMVP\*vec4\(root,g0,1\.\)/.test(vs) && /length\(r0-r3\)/.test(vs), 'the side test is not by each tuft\'s own ground');
  /* the two tests side by side, as the shader works them: (x, y, z, w) of a point in the picture */
  const clip = (M, x, y, z) => [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14], M[3] * x + M[7] * y + M[11] * z + M[15]];
  const out = (c0, c1, sR, sL) => (c0[3] < .05 && c1[3] < .05) || (c0[0] - c0[3] > sR && c1[0] - c1[3] > sR) || (-c0[0] - c0[3] > sL && -c1[0] - c1[3] > sL);
  const before = (M, e, x, y) => { const g = e.z - 1.6, c0 = clip(M, x, y, g), c1 = clip(M, x, y, g + 1.2);
    return (c0[3] < .05 && c1[3] < .05) || (c0[0] > c0[3] * 1.15 && c1[0] > c1[3] * 1.15) || (c0[0] < -c0[3] * 1.15 && c1[0] < -c1[3] * 1.15); };
  const now = (M, x, y, g) => { const r0 = [M[0], M[4], M[8]], r3 = [M[3], M[7], M[11]];
    const sR = 1.2 * Math.hypot(r0[0] - r3[0], r0[1] - r3[1], r0[2] - r3[2]), sL = 1.2 * Math.hypot(r0[0] + r3[0], r0[1] + r3[1], r0[2] + r3[2]);
    return out(clip(M, x, y, g), clip(M, x, y, g + 1.5), sR, sL); };
  const tilt = Math.tan(25 * Math.PI / 180), ground = (x, y) => tilt * (y - 500);
  const looks = [['down 25 degrees', -0.44, 0], ['down 25, leaning right', -0.44, 0.17], ['down 40 degrees', -0.7, 0]];
  for (const [name, pitch, roll] of looks) {
    const e = { x: 500, y: 500, z: ground(500, 500) + 1.62 }, M = new Float32Array(16);
    povMatrix(M, e, 0, pitch, 1.02, 1.95, 0.05, 6000, roll);
    let inPic = 0, lostBefore = 0, lostNow = 0;
    for (let y = 200; y <= 800; y += 2) for (let x = 200; x <= 800; x += 2) {
      if (Math.hypot(x - e.x, y - e.y) > 300) continue;
      const g = ground(x, y);
      let seen = false;
      for (let q = 0; q <= 4 && !seen; q++) { const c = clip(M, x, y, g + 0.2 * q); seen = c[3] > 0.05 && Math.abs(c[0]) <= c[3] && Math.abs(c[1]) <= c[3]; }
      if (!seen) continue;
      inPic++;
      if (before(M, e, x, y)) lostBefore++;
      if (now(M, x, y, g)) lostNow++;
    }
    console.log('  ' + name + ': ' + inPic + ' tufts in the picture; let go at his height ' + lostBefore + ' (' + (100 * lostBefore / inPic).toFixed(1) + '%), at their own ' + lostNow);
    assert(inPic > 2000, 'too few tufts in the picture to tell');
    assert(lostBefore > inPic * 0.01, 'the old test let go too few here to show the tilt: ' + lostBefore);
    assert.equal(lostNow, 0, 'a tuft in the picture let go by its own ground');
  }
});

/* the battle, for its works: every script the page loads before the portraits */
let S = null;
function battle() {
  if (S) return S;
  for (const [, f] of text('index.html').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
  return (S = CinderSim.Simulation);
}
const dt = 1 / 30;
function man(seed) {
  /* a test bed kept open with no aftermath (as test-fillandlay-7436's), the men near him moved off */
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', aftermath: false };
  const s = new S(seed), step = s.step;
  s.step = function (h) { step.call(this, h); if (this.result) { this.result = null; this.endReason = null; } };
  const u = s.units.find((v) => v.team === 0 && v.weapon === 'RIFLE');
  for (let i = 0; i < 10; i++) s.step(dt);
  for (const w of s.units) if (w !== u && Math.hypot(w.x - u.x, w.y - u.y) < 60) w.x += 120;
  s.possess(u); s.playerStance(u, 'stand');
  for (let i = 0; i < 20; i++) s.step(dt);
  return { s, u };
}
/* his eye's ray to the ground 1.6 m off on a bearing */
function lookDown(s, u, a) {
  const e = { x: u.x, y: u.y, z: s.heightAt(u.x, u.y) + 1.62 }, p = { x: u.x + Math.cos(a) * 1.6, y: u.y + Math.sin(a) * 1.6 };
  p.z = s.heightAt(p.x, p.y); const l = Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z);
  return s.lookHit(e, { x: (p.x - e.x) / l, y: (p.y - e.y) / l, z: (p.z - e.z) / l }, 2.6);
}

test('The ground offers nothing until he chooses to build; each work in the menu is the battle\'s own, under its name, at its cost', () => {
  battle();
  const SB = S.sandbagModel, kinds = SB.playerKinds.filter((k) => k.type !== 'fill');
  assert.deepEqual(SB.playerKinds.map((k) => k.type).slice(-1), ['fill'], 'a bag to fill closes the menu');
  const { s, u } = man(741);
  /* turned round until his look meets ground a work can stand on */
  let L = null, g = null;
  for (let k = 0; k < 8 && !(g && g.ok); k++) { L = lookDown(s, u, k * Math.PI / 4); g = s.playerGroundAct(u, L, 'sandbags'); }
  assert.ok(g && g.ok, g && g.words);
  assert.equal(s.playerGroundAct(u, L), null, 'the ground offers nothing unasked');
  assert.equal(s.playerBuildFirst(u, null), 'sandbags', 'the menu opens on a sandbag wall');
  assert.equal(s.playerBuildFirst(u, 'position'), 'position', 'or the work he chose last');
  for (const k of kinds) {
    const F = S.fixtures[k.type];
    assert.ok(F && SB.works[k.type], k.type + ' is not one of the battle\'s works');
    const c = s.playerGroundAct(u, L, k.type);
    assert.ok(c.ok && c.act === 'wall' && c.words.includes(k.name) && c.words.includes(F.cost + ' of the stores'), c.words);
  }
  /* marked: a hasty wall costs its own 5, not a sandbag wall's 12, and the menu goes on to filling for it */
  const have = s.supplies[0], r = s.playerMarkWall(u, L, 'scrape');
  assert.ok(r.ok, r.words);
  assert.equal(s.supplies[0], have - S.fixtures.scrape.cost);
  assert.ok(r.W.type === 'scrape' && Math.max(r.W.w, r.W.d) === S.fixtures.scrape.w && r.words.startsWith('A hasty wall marked'), r.words);
  assert.equal(s.playerBuildFirst(u, 'scrape'), 'fill');
});

test('The build menu stands in the stretch of the view no panel covers, the chosen row lit', () => {
  /* a page with nothing in it but what keys.js touches, and a panel down the left of the view */
  const canvas = { id: 'battlefield', getBoundingClientRect: () => ({ left: 0, top: 0, width: 1600, height: 900 }) };
  const panelEl = { id: 'panel', contains: () => false };
  const el = () => ({ style: {}, append() {}, appendChild() {} });
  const panel = { x0: 0, x1: 330 };
  const g = { window: null, document: { createElement: el, head: el(), body: el(), documentElement: el(), elementFromPoint: (x) => (x >= panel.x0 && x < panel.x1 ? panelEl : canvas) },
    getComputedStyle: () => ({ getPropertyValue: () => '' }), addEventListener() {}, requestAnimationFrame: () => 0, performance, console };
  g.window = g; vm.createContext(g);
  vm.runInContext(text('keys.js'), g, { filename: 'keys.js' });
  const CK = g.CinderKeys;
  assert.equal(typeof CK.menu, 'function', 'no menu in keys.js');
  const drawn = [];
  const c = { canvas, font: '10px Arial', textAlign: 'left', textBaseline: 'middle', fillStyle: '#000', lineWidth: 1, strokeStyle: '#000',
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {}, fill() {}, stroke() {}, fillRect() {}, strokeRect() {},
    measureText(t) { const px = +(/(\d+(?:\.\d+)?)px/.exec(c.font) || [0, 10])[1]; return { width: String(t).length * px * 0.56 }; },
    fillText(t, x, y) { drawn.push({ t: String(t), x, y, fill: c.fillStyle }); } };
  const rows = ['{1} sandbag wall · 3 m, 12 of the stores', '{2} hasty wall · 2.2 m, 5 of the stores', '{3} fighting position · 3 m, 14 of the stores'];
  const box = CK.menu(c, 1600, 900, rows, 1, { title: 'BUILD · {TAB} put it away' });
  assert.ok(box && box.x >= panel.x1, 'the menu stands over the panel: x ' + (box && box.x));
  const name = (n) => drawn.find((d) => d.t === n);
  assert.ok(name('hasty wall') && name('sandbag wall') && name('fighting position'), 'a row not drawn: ' + drawn.map((d) => d.t).join(' | '));
  assert.equal(name('hasty wall').fill, '#f2c46b', 'the chosen row is not lit');
  assert.notEqual(name('sandbag wall').fill, '#f2c46b', 'a row not chosen is lit');
  assert.ok(name('sandbag wall').y < name('hasty wall').y && name('hasty wall').y < name('fighting position').y, 'the rows out of order');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); } }
console.log((tests.length - failed) + '/' + tests.length);
if (failed) process.exitCode = 1;
