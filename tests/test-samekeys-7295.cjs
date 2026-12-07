/* Same keys 7.295: one set of keys wherever the player is in somebody's place, and one look for saying them (keys.ts).
   Shape and direction:
   - the words: a key in braces is a cap, a tilde greys it, the older pieces' leading E or F and the arrows are keys too
   - a prompt is centred in the stretch no panel covers, and a strip of help stands clear of a panel at the bottom: in
     the gap beside it where its widest part fits, above it where it does not
   - F: a ship is left to her helm, a car's wheel is taken and given back, and nothing under the air viewer full screen
   - F everywhere else: the sea's helm, the air viewer's helicopter and fighter; E beyond his reach says so; a ship's
     views are named as hers
   node tests/test-samekeys-7295.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);
const run = (f) => vm.runInThisContext(fs.readFileSync(path.join(TREE, f), 'utf8'), { filename: path.join(TREE, f) });
const text = (f) => fs.readFileSync(path.join(TREE, f), 'utf8');

/* a page with nothing in it but what these scripts touch: listeners kept, one panel that elementFromPoint can hit */
const listeners = [];
let panel = null;                                       // {x0, x1, y0, y1} in the canvas's pixels, or none
const canvas = { id: 'battlefield', getBoundingClientRect: () => ({ left: 0, top: 0, width: canvas.W, height: canvas.H }) };
const panelEl = { id: 'panel', contains: () => false };
const el = () => ({ style: {}, append() {}, appendChild() {}, set innerHTML(v) { this._h = v; }, get innerHTML() { return this._h || ''; } });
globalThis.window = globalThis;
globalThis.document = {
  createElement: el, head: el(), body: el(), documentElement: el(),
  elementFromPoint: (x, y) => (panel && x >= panel.x0 && x < panel.x1 && y >= panel.y0 && y < panel.y1 ? panelEl : canvas)
};
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
globalThis.addEventListener = (type, fn, capture) => listeners.push({ type, fn, capture });
globalThis.requestAnimationFrame = () => 0;
run('keys.js');
const CK = globalThis.CinderKeys;

/* a 2D context that keeps what is drawn where; text 0.56 of its size wide a character */
function ctx2d(W, H) {
  canvas.W = W; canvas.H = H;
  const drawn = [];
  const c = {
    canvas, font: '10px Arial', textAlign: 'left', textBaseline: 'middle', fillStyle: '#000',
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {}, fill() {},
    fillRect(x, y, w, h) { drawn.push({ x0: x, x1: x + w, y, t: '' }); },
    measureText(t) { const px = +(/(\d+(?:\.\d+)?)px/.exec(c.font) || [0, 10])[1]; return { width: String(t).length * px * 0.56 }; },
    fillText(t, x, y) {
      const w = c.measureText(t).width, x0 = c.textAlign === 'center' ? x - w / 2 : x;
      drawn.push({ x0, x1: x0 + w, y, t: String(t), font: c.font });
    }
  };
  return { c, drawn };
}
const over = (d, p) => d.x1 > p.x0 && d.x0 < p.x1 && d.y + 7 > p.y0 && d.y - 7 < p.y1;

const tests = []; const test = (n, f) => tests.push([n, f]);

test('the words: braces are keys, a tilde greys one, the older E and F and the arrows are keys', () => {
  const P = CK.parse('{E} lay it down here · M4A1 carbine · {E~} take the bag · E take up the M4A1 · F: climb to the cab · {↑↓} sensitivity 4 · {W A S D} walk');
  assert.deepEqual(P.map((p) => p.key), ['E', null, 'E', 'E', 'F', '↑↓', 'W A S D'], 'the key heading each part');
  assert.deepEqual(P.map((p) => p.off), [false, false, true, false, false, false, false], 'greyed only where it says so');
  assert.equal(CK.plain('{E} lay it down here · {R} load'), 'E lay it down here · R load');
  const h = CK.html('{F} take the wheel · {E~} not yet');
  assert.ok(/<kbd class="ck">F<\/kbd> take the wheel/.test(h) && /<kbd class="ck off">E<\/kbd>/.test(h), 'caps in the page\'s own elements: ' + h);
});

test('a prompt and a strip keep to the stretch no panel covers', () => {
  /* a panel down the right of the view: the prompt is centred in what is left */
  panel = { x0: 700, x1: 1024, y0: 0, y1: 768 };
  let { c, drawn } = ctx2d(1024, 768);
  const box = CK.prompt(c, 1024, 768, '{E} lay it down here · M4A1 carbine · no magazine · SAFE · {R} load · {T} mag off', { y: 476 });
  assert.ok(Math.abs(box.x + box.w / 2 - 350) < 12 && box.x + box.w <= 700, 'centred in 0..700: ' + JSON.stringify(box));
  const main = drawn.find((d) => d.t === 'lay it down here');
  assert.ok(main && /700 13px/.test(main.font), 'what E does, large: ' + JSON.stringify(main));
  assert.ok(drawn.some((d) => d.t === 'E') && drawn.indexOf(drawn.find((d) => d.t === 'E')) < drawn.indexOf(main), 'its key a cap before it');

  /* nothing at the bottom: each row on one line, at the bottom */
  panel = null;
  ({ c, drawn } = ctx2d(1000, 768));
  const row = '{F} take the helm · {I} {ESC} back to the map · {[ ]} next · {M} marks · {B} her bridge wing / astern of her · {DRAG} look about · {WHEEL} zoom';
  CK.strip(c, 1000, 768, [row], { bottom: 754 });
  assert.ok(drawn.length && drawn.filter((d) => d.t).every((d) => Math.abs(d.y - 754.5) < 1), 'one line at the bottom');

  /* a board at the bottom (the helm's at sea) leaving gaps narrower than the strip's widest part: it stands above it */
  panel = { x0: 120, x1: 890, y0: 660, y1: 754 };
  ({ c, drawn } = ctx2d(1010, 768));
  CK.strip(c, 1010, 768, [row], { bottom: 754 });
  assert.ok(drawn.length && !drawn.some((d) => over(d, panel)), 'nothing under the board: ' + JSON.stringify(drawn.filter((d) => over(d, panel)).slice(0, 2)));
  assert.ok(drawn.every((d) => d.y < 660), 'above it');

  /* a narrower board leaves a gap the widest part fits: the strip wraps there, beside it */
  panel = { x0: 300, x1: 760, y0: 660, y1: 754 };
  ({ c, drawn } = ctx2d(1020, 768));
  CK.strip(c, 1020, 768, [row], { bottom: 754 });
  assert.ok(drawn.length && !drawn.some((d) => over(d, panel)), 'nothing under the board');
  assert.ok(drawn.some((d) => d.y > 660), 'beside it, at the bottom: ' + Math.max(...drawn.map((d) => d.y)));
  panel = null;
});

test('F: a ship is left to her helm, a car\'s wheel taken and given back, nothing under the air viewer', () => {
  const taken = [], left = [];
  globalThis.sim = { autoplay: false, takeWheel: (t) => { taken.push(t); return true; }, leaveWheel: (t) => left.push(t) };
  globalThis.CinderGL = { pov: { target: null, mode: 'commander' } };
  globalThis.CinderPOV = { active: () => true };
  run('drive-control.js');
  const D = globalThis.CinderDrive, down = listeners.filter((l) => l.type === 'keydown').pop().fn;
  const F = () => { const e = { code: 'KeyF', repeat: false, target: { matches: () => false }, eaten: false, preventDefault() { e.eaten = true; }, stopImmediatePropagation() {} }; down(e); return e.eaten; };
  const ship = { vehicle: true, ship: {}, helm: {}, hull: {}, hp: 100, team: 0 }, car = { vehicle: true, hp: 100, team: 0 };
  CinderGL.pov.target = ship;
  assert.ok(!D.can(ship) && !F() && !taken.length, 'a ship: F left to her helm');
  CinderGL.pov.target = car;
  assert.ok(D.can(car) && F() && taken[0] === car && D.active(), 'a car: F takes the wheel');
  assert.ok(F() && left[0] === car && !D.active(), 'and F gives it back');
  globalThis.CinderAirView = { full: () => true };
  assert.ok(CK.covered() && !F() && taken.length === 1, 'under the air viewer full screen, F is the viewer\'s');
  globalThis.CinderAirView = { full: () => false };
  assert.ok(!CK.covered(), 'the viewer small: the battle\'s again');
});

test('F everywhere else, E beyond his reach said, a ship\'s views hers', () => {
  const sea = text('atsea-ui.js');
  assert.ok(/if\(canHelm\(t\)\)\{e\.preventDefault\(\);e\.stopImmediatePropagation\(\);takeHelm\(t\);\}/.test(sea), 'F takes her helm with the eye on her');
  assert.ok(/AV\.onTake=/.test(text('air-view.js')), 'the air viewer asks its films');
  for (const f of ['hose-scene.js', 'wings-range.js']) {
    const s = text(f);
    assert.ok(/AV\.onTake\(/.test(s) && /\{F\} take the/.test(s), f + ': F takes, and its line says so');
  }
  const range = text('range-ui.js');
  assert.ok(range.includes("'{E~} lay it down here · a step closer · '") && range.includes('Out of his reach: a step closer to lay it down.'), 'E beyond reach greyed and said');
  for (const f of ['pov.js', 'pov-control.js', 'drive-control.js', 'atsea-ui.js']) assert.ok(text(f).includes('CinderKeys.covered()'), f + ' stands aside under the viewer');
  assert.ok(text('pov.js').includes("'her bridge wing'"), 'a ship\'s bridge wing named');
});

(async () => {
  let n = 0;
  for (const [name, f] of tests) {
    try { await f(); console.log('PASS ' + name); n++; } catch (e) { console.log('FAIL ' + name + '\n  ' + e.message); }
  }
  console.log(n + '/' + tests.length);
  process.exit(n === tests.length ? 0 : 1);
})();
