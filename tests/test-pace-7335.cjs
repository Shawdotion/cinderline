/* Each at its own pace 7.335: a man's fields go to the page's ghost as often as the page needs them (ghost.js): what the
   drawing reads every step, what the page reads otherwise every tenth of a second, what it never reads once a second
   (GH.unread). Shape and direction, not numbers. One small battle, headless; the diff run without the battle stepping, so
   every read of a man is the diff's own. */
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const GAME = process.env.TREE ? path.resolve(process.env.TREE) : path.join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const html = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
const list = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
const at = list.indexOf('portraits.js');
for (const f of list.slice(0, at)) require(path.join(GAME, f));
const S = CinderSim.Simulation, GH = S.ghostModel;
let n = 0;
const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

test('No script of the page names a field sent once a second, and no drawn field is among them', () => {
  const names = new Set();
  for (const f of list.slice(at)) {
    const s = fs.readFileSync(path.join(GAME, f), 'utf8');
    for (const m of s.matchAll(/\.([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
    for (const m of s.matchAll(/['"]([A-Za-z_$][\w$]*)['"]/g)) names.add(m[1]);
  }
  assert(Array.isArray(GH.unread) && GH.unread.length > 100, 'the page\'s unread fields, listed');
  /* one the page has come to name goes back to the tenth: take it off GH.unread in ghost.ts */
  assert.deepEqual(GH.unread.filter((f) => names.has(f)), []);
  assert.deepEqual(GH.unread.filter((f) => GH.man.includes(f)), []);
});

/* two sections a side on the small map, fought for a second */
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
  environment: 'woodland', mode: 'skirmish', mapSize: 360, squads: 2, armour: 'none', transport: 'none', fireSupport: 'none' };
const g = new S(7); g.setAutoplay(true);
const h = g.stepSeconds || 1 / 60;
for (let k = 0; k < 60; k++) g.step(h);
g.ghostDiff();
const RP = Math.max(1, Math.round(GH.restPlainEvery / h)), RK = RP * Math.max(1, Math.round(GH.restEvery / h / RP));
const u = g.units.find((x) => x && x.alive);
/* every read of each of his fields while the diff looks over a second of steps, then his fields put back as they were */
const readsOver = (steps) => {
  const reads = {}, box = {};
  for (const k of Object.keys(u)) {
    const d = Object.getOwnPropertyDescriptor(u, k);
    if (!d || !('value' in d) || typeof d.value === 'function') continue;
    box[k] = d.value;
    Object.defineProperty(u, k, { configurable: true, enumerable: d.enumerable, get() { reads[k] = (reads[k] || 0) + 1; return box[k]; }, set(v) { box[k] = v; } });
  }
  try { for (let k = 0; k < steps; k++) g.ghostDiff(); }
  finally { for (const k in box) { delete u[k]; u[k] = box[k]; } }
  return reads;
};
const plain = (k) => u[k] === null || typeof u[k] !== 'object';
const hotF = 'x', tenthF = Object.keys(u).find((k) => !GH.man.includes(k) && !GH.unread.includes(k) && plain(k) && typeof u[k] !== 'function');
const lateF = Object.keys(u).find((k) => GH.unread.includes(k) && plain(k));

test('The diff looks at a drawn field every step, one the page reads otherwise every tenth, one it never reads once a second', () => {
  assert(tenthF && lateF, 'a man has fields of each pace');
  const r = readsOver(RK);
  assert.equal(r[hotF], RK);
  assert.equal(r[tenthF], RK / RP);
  assert.equal(r[lateF], 1);
});

test('A man costs the diff fewer looks a second than when every field the page does not draw went every tenth', () => {
  const sum = (r) => Object.values(r).reduce((a, b) => a + b, 0);
  const now = sum(readsOver(RK));
  /* (a diff first after each change of the list: a man is looked over whole once when his fields are compiled anew) */
  const was = GH.unread; GH.unread = []; g.ghostDiff();
  let before; try { before = sum(readsOver(RK)); } finally { GH.unread = was; g.ghostDiff(); }
  console.log('  a man read ' + before + ' times a second by the diff before, ' + now + ' now');
  assert(now < before * 0.8, 'at least a fifth fewer');
});

test('A change to a field the page never reads reaches the diff on the man\'s second, and only then', () => {
  const v = 12345.678, seen = [];
  u[lateF] = v;
  for (let k = 0; k < RK; k++) { const d = g.ghostDiff(), row = d.men.find((r) => r.id === u.id); if (row && row.f[lateF] === v) seen.push(k); }
  assert.equal(seen.length, 1);
});

console.log(n + ' passed');
