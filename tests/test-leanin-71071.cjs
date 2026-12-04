/* Lean in at once 7.107.1: leaning in over a console in the radar aircraft (src/aew-cabin.ts lean, showLean) shows that
   console's own pictures from the first drawing of its card. Before, lean() marked the console in use only after it had
   shown the card, the card's first drawing found another console (or none) in use and was skipped, and the console leaned
   over before stayed on it until the card's timer came round.

   The cabin's file (the page's) runs on a page stand-in: its elements record what is drawn on their canvases, the free
   camera is a switch, and the battle is a real one with its radar aircraft on station and the crew made.
     node tests/test-leanin-71071.cjs [cabin.js]   (another copy of aew-cabin.js to check: the old one fails) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
require(base + 'aew-consoles.js');
const S = CinderSim.Simulation, CR = CinderAEWCrew, CON = CinderAEWConsoles, C0 = globalThis.CinderCampaign;
if (C0 && C0.exerciseModel) C0.exerciseModel.simulate = false;
if (C0 && C0.wingModel) C0.wingModel.simulate = false;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const say = (...a) => console.log('     ' + a.join(' '));
const cabinFile = process.argv[2] || base + 'aew-cabin.js';

/* (ONLY_DRAW=1: the drawing alone, to measure an old file whose order check fails) */
if (!process.env.ONLY_DRAW) test('in lean(), the use is marked before the card is shown', () => {
  const src = fs.readFileSync(cabinFile, 'utf8'), a = src.indexOf('function lean('), body = src.slice(a, src.indexOf('\n  }\n', a));
  assert.ok(a > 0 && body.indexOf('me.use = U') >= 0 && body.indexOf('me.use = U') < body.indexOf('showLean(U)'), 'the use marked first');
});

test('the card\'s first drawing is the console leaned in to', () => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 400, squads: 2, fireSupport: 'none' };
  const s = new S(3); s.setAutoplay(true); for (let i = 0; i < 3; i++) s.step(1 / 30);
  s.aewStation({ x: -150000, y: 200, axis: 0, team: 0, id: 'aew-blue', at: .12 });
  CR.step(s);
  /* the page stand-in: each canvas's 2D context keeps the words written on it */
  const words = new Map();
  const ctxOf = (c) => new Proxy({}, { get(t, k) { if (k === 'measureText') return () => ({ width: 40 }); if (k === 'fillText') return (x) => { words.get(c).push(String(x)); }; if (k in t) return t[k]; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
  const el = (tag) => { const e = { tag, style: {}, dataset: {}, isConnected: true, textContent: '', innerHTML: '', id: '', width: 768, height: 552, _q: {},
    appendChild(c) { return c; }, addEventListener() {}, removeEventListener() {}, setAttribute() {}, remove() {}, focus() {}, querySelectorAll() { return []; },
    getContext() { if (!words.has(e)) words.set(e, []); return ctxOf(e); },
    querySelector(q) { return e._q[q] || (e._q[q] = el(q === '.a' || q === '.b' ? 'canvas' : 'div')); } }; return e; };
  let timers = 0;
  const page = { console: { log() {}, warn() {}, error() {} }, Math, Date, JSON, Map, Set, WeakMap, Float32Array, Uint8Array, Array, Object, Number, String,
    performance: { now: () => 0 }, setInterval: () => ++timers, clearInterval() {}, setTimeout: () => ++timers, clearTimeout() {}, addEventListener() {}, removeEventListener() {},
    document: { createElement: el, querySelector: () => null, body: el('body'), pointerLockElement: null, addEventListener() {}, exitPointerLock() {} },
    CinderGL: { pov: { free: {} }, internal: {}, api: { col: (c) => c } }, CinderFreeCam: { a: false, active() { return this.a; }, enter() { this.a = true; }, exit() { this.a = false; } },
    CinderAEWCrew: CR, CinderAEWConsoles: CON, sim: s };
  page.globalThis = page; page.window = page;
  vm.runInNewContext(fs.readFileSync(cabinFile, 'utf8'), page);
  const CB = page.CinderAEWCabin;
  assert.equal(CB.open(), true, 'aboard');
  const U = CB.plan().uses.find((q) => q.kind === 'screen' && q.st.key === 'tech');
  CB.lean(U);
  /* (the card is the one element with canvases .a and .b: what was written on its main canvas by its first drawing) */
  const first = [...words.entries()].filter(([c]) => c.tag === 'canvas').map(([, w]) => w).find((w) => w.length) || [];
  say('the card\'s first drawing wrote ' + first.length + ' words: ' + first.slice(0, 3).join(' | '));
  assert.ok(first.includes('RADAR TECHNICIAN'), 'his own console\'s pictures, at once');
});
console.log(n + ' passed');
