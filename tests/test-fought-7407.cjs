/* Already fought 7.407: a battle fought beforehand is kept in a file and laid on the very battle it was fought on (fought.ts).
   Shapes and directions, on one small fight recorded and read back:
   - to be recorded changes nothing: the battle is the one fought without a recorder, to the bit
   - every man of it is where he was at every step, to 4 mm, and his rifle points where it did; what is drawn of him and is not a
     moving number is the same at every step, and what is not drawn is right within a second (the pace the page's own battles send it at)
   - a jump to a moment finds what reading through to it finds; and going back from past a shell to before it, its hole is not there yet
   - taken over at a step it is a battle again: the men go on, and those who were firing go on firing
   - what is left of one taken over can be recorded from there, and is read back by itself, from its own first moment
   - a part damaged on its way is noticed, and a stretch taken down alone has all it needs to be played
   - watched from the moment the rule gives, a battle still being fought is never caught up with
   The library, the line of time and the camera run in the page.   node tests/test-fought-7407.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), zlib = require('node:zlib');
global.window = global;
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
require(path.join(GAME, 'fought-store.js'));
const S = CinderSim.Simulation, FO = CinderFought; FO.zlib = zlib;
let n = 0;
const test = async (name, f) => { const t = Date.now(); await f(); console.log('PASS ' + name + '  (' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); n++; };

const SECONDS = 20, SET = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 1, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 200, squads: 4, armour: 'off', transport: 'off', fireSupport: 'off' };
const start = () => { S.settings = JSON.parse(JSON.stringify(SET)); const s = new S(5); s.setAutoplay(true); return s; };
const PLAIN = ['id', 'team', 'alive', 'incapacitated', 'posture', 'weapon', 'ammo', 'reloading', 'squad'], MOVES = ['x', 'y', 'z', 'facing', 'head'];
const men = (s) => s.units.map((u) => [...MOVES, ...PLAIN, 'hp'].map((k) => u[k]));
const bits = (s) => s.units.map((u) => [u.x, u.y, u.angle, u.hp, u.suppression].join()).join(' ') + ' ' + s.time + ' ' + s.stats.shots + ' ' + s.stats.hits;

/* a shell on open ground at twelve seconds, away from the men */
const SHELL = 720; let spot = null;
const shell = (s) => {
  if (!spot) for (let y = 30; y < s.map.h - 20 && !spot; y += 7) for (let x = 60; x < s.map.w - 60 && !spot; x += 7) { const f = s.footingAt(x, y); if (!f.indoor && !(f.water > .05) && f.ground === 'grass' || f.ground === 'meadow') if (s.units.every((u) => Math.hypot(u.x - x, u.y - y) > 22) && (s.buildings || []).every((b) => Math.hypot(b.x - x, b.y - y) > 12)) spot = { x, y }; }
  s.blast({ x: spot.x, y: spot.y, z: s.heightAt(spot.x, spot.y) + .4, blastScale: 2.4, owner: null, team: 1, fragments: 0 });
};

(async () => {
  /* one fight, recorded, and where every man of it was at every step */
  const live = start(), B = new FO.Binder(), jobs = [], seen = [];
  const R = new FO.Recorder(live, (p) => jobs.push(p), { origin: true }), k0 = live.tick;
  await B.add('z', FO.bound(R.origin, R.smoke.whole())); seen.push(men(live));
  while (live.time < SECONDS + R.zero.t) { if (seen.length === SHELL) shell(live); live.step(live.stepSeconds); R.take(live.stepSeconds); seen.push(men(live)); while (jobs.length) await B.part(jobs.shift()); }
  R.finish(); while (jobs.length) await B.part(jobs.shift());
  await B.add('o', FO.outline(R.over));
  const file = await B.bytes(FO.describe(R, { id: 'small', title: 'Small', settings: SET, seed: 5, autoplay: true }));
  const { head, at } = await FO.readHead(file), get = async (name) => { const s = head.sections.find((q) => q[0] === name); return s ? FO.unpack(file.slice(at + s[1], at + s[1] + s[2])) : null; };
  const open = async () => { S.settings = JSON.parse(JSON.stringify(head.settings)); const g = new S(head.seed); g.setAutoplay(true); const V = new FO.Reader(g); for (let i = 0; i < head.parts.length; i++) { const [a, b, , , abs] = head.parts[i]; V.setPart(i, { k0: a, k1: b, abs, p: await get('p' + i), m: await get('m' + i) }); if (head.keys.some((q) => q[0] === i)) V.setKey(i, b, await get('k' + i), await get('n' + i)); } return { g, V }; };

  await test('recorded, it is the battle it would have been, to the bit', () => {
    const s = start(); FO.begin(s); for (let k = 0; k < head.steps; k++) { if (k + 1 === SHELL) shell(s); s.step(s.stepSeconds); }
    assert.equal(bits(s), bits(live)); assert.ok(live.stats.shots > 10, 'nobody fired: ' + live.stats.shots);
    assert.ok(live.tick > k0 && file.length < 3e6, 'the file is ' + file.length + ' bytes');
  });

  const { g, V } = await open();
  await test('read back, every man is where he was at every step', () => {
    const far = MOVES.map(() => 0); let odd = 0; const what = {};
    for (let k = 0; k < head.steps; k++) {
      V.lay(); const a = seen[k + 1], b = men(g); assert.equal(b.length, a.length);
      for (let i = 0; i < a.length; i++) { MOVES.forEach((f, j) => { let d = Math.abs((b[i][j] || 0) - (a[i][j] || 0)); if (j > 2) d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (d > far[j]) far[j] = d; }); PLAIN.forEach((f, j) => { if ((b[i][j + 5] ?? null) !== (a[i][j + 5] ?? null)) { odd++; what[f] = (what[f] || 0) + 1; } }); }
    }
    const hp = MOVES.length + PLAIN.length, last = men(g); last.forEach((m, i) => assert.ok(seen.slice(-61).some((s) => s[i][hp] === m[hp]), 'man ' + i + ' has ' + m[hp] + ' left of him, and had ' + seen[seen.length - 1][i][hp]));
    /* the grass gone quiet where men walked is not in the file: worked out again on the page, it is quiet where it was */
    assert.ok(!Object.values(V.cur.layers).some((L) => L.G.some((G) => G.kind === 'leaf' && G.paths.some((p) => p.includes('spots')))), 'the hushed places are in the file');
    let same = 0, walked = 0; for (const q of live.insects.spots) { walked++; if (g.insectsHushed(q.x, q.y)) same++; } assert.ok(walked > 20 && same / walked > .97, same + ' of ' + walked + ' hushed places');
    MOVES.forEach((f, j) => assert.ok(far[j] <= FO.CURVES[f] * 1.02 + 1e-6, f + ' strays by ' + far[j] + ', and ' + FO.CURVES[f] + ' was promised'));
    assert.equal(odd, 0, JSON.stringify(what)); assert.equal(g.stats.shots, live.stats.shots);
  });

  await test('a jump finds what reading through finds', async () => {
    const { g: a, V: J } = await open(), k = head.keys[0][1] + 7; assert.ok(head.keys.length && k < head.steps);
    J.seek(k); const b = men(a), t = seen[k];
    for (let i = 0; i < t.length; i++) { for (const j of [0, 1, 2]) assert.ok(Math.abs((b[i][j] || 0) - (t[i][j] || 0)) < .009, 'man ' + i + ' is ' + Math.abs(b[i][j] - t[i][j]) + ' m off'); assert.deepEqual(b[i].slice(5, -1).map((v) => v ?? null), t[i].slice(5, -1).map((v) => v ?? null)); }
    /* the ground: dug by the shell, whole again when gone back to before it, and dug again */
    const deep = () => +(a.heightAt(spot.x, spot.y)).toFixed(3), first = () => [a.relief.length, (a.craters || []).length, deep()], late = head.keys.filter((q) => q[1] > SHELL).pop()[1]; J.seek(SHELL - 60); const whole = first(); J.seek(late + 5); const dug = first(); J.seek(200); const back = first(); J.seek(late + 5);
    assert.ok(dug[0] > whole[0] && dug[1] === 1 && dug[2] < whole[2] - .1, 'no hole: ' + [whole, dug].join(' and ')); assert.deepEqual(back, whole); assert.deepEqual(first(), dug); J.seek(k);
    /* and it reads on from there */
    const l = J.left(); for (let q = 0; q < Math.min(30, l); q++) J.lay(); assert.equal(J.k, k + Math.min(30, l));
  });

  await test('taken over, it is a battle again', () => {
    const shots = g.stats.shots, was = g.units.map((u) => [u.x, u.y]); FO.wake(g); for (let k = 0; k < 150; k++) g.step(g.stepSeconds);
    const moved = g.units.filter((u, i) => Math.hypot(u.x - was[i][0], u.y - was[i][1]) > .5).length;
    assert.ok(moved > 2, moved + ' men moved'); assert.ok(g.units.every((u) => u.x === u.x && u.y === u.y && u.x >= 0 && u.x <= g.map.w)); assert.ok(g.stats.shots >= shots);
  });

  await test('and the rest of it can be recorded from there, and read back by itself', () => {
    const got = [], was = [men(g)], q = new FO.Recorder(g, (p) => got.push(p), { origin: true }), z = FO.bound(q.origin, q.smoke.whole()), t0 = g.time, tick = g.tick, holes = g.craters.length;
    for (let k = 0; k < 240; k++) { g.step(g.stepSeconds); q.take(g.stepSeconds); was.push(men(g)); } q.finish();
    assert.equal(q.zero.mid, 1); assert.equal(q.digest.ground, head.digest.ground, 'it no longer tells which ground it was fought on');
    const b = start(); FO.begin(b); const W = new FO.Reader(b, { begun: true }); W.origin(z); got.forEach((p, i) => W.setPart(i, { k0: p.k0, k1: p.k1, abs: p.abs, i, p: p.p, m: p.m }));
    assert.ok(Math.abs(b.time - t0) < 1e-6 && b.tick === tick, 'it begins at ' + b.time + ', and was taken up at ' + t0); assert.equal(b.craters.length, holes, 'the ground it begins on');
    for (let k = 0; k <= 240; k++) { if (k) W.lay(); const m = men(b); was[k].forEach((r, i) => { MOVES.forEach((f, j) => { let d = Math.abs((m[i][j] || 0) - (r[j] || 0)); if (j > 2) d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); assert.ok(d <= FO.CURVES[f] * 1.02 + 1e-6, 'at step ' + k + ' man ' + i + ' has ' + f + ' ' + d + ' off'); }); PLAIN.forEach((f, j) => assert.equal(m[i][j + 5] ?? null, r[j + 5] ?? null, 'at step ' + k + ' man ' + i + ': ' + f)); }); }
    assert.equal(b.craters.length, g.craters.length, 'and what was dug since');
  });

  await test('a stretch taken down alone has all it needs, and damage is noticed', () => {
    const ST = FO.store, c = ST.choose(head, { from: 17, to: 20, minds: false }), names = new Set(c.names), i = head.parts.findIndex((p) => p[3] - head.zero.t > 17), key = head.keys.filter((q) => q[1] <= head.parts[i][0]).pop();
    assert.ok(key && names.has('k' + key[0]) && names.has('p' + i), c.names.join()); assert.ok(!names.has('p0') && !c.names.some((x) => x[0] === 'm'), c.names.join());
    assert.ok(c.bytes < ST.choose(head).bytes);
    const s = head.sections.find((q) => q[0] === 'p1'), part = file.slice(at + s[1], at + s[1] + s[2]); assert.equal(FO.sum(part), s[3]); part[part.length >> 1] ^= 4; assert.notEqual(FO.sum(part), s[3]);
  });

  await test('a battle still being fought is never caught up with, and is not waited for longer than that', () => {
    for (const [W, r, done] of [[300, .31, 0], [300, .31, 120], [60, .8, 5], [600, .05, 0], [90, 1.4, 0]]) {
      const wait = FO.wait(W, done, r), left = (late) => { let least = Infinity; for (let t = 0; t <= W; t += W / 400) least = Math.min(least, Math.min(W, done + r * (wait + late + t)) - t); return least; };
      assert.ok(left(0) > -1e-6, 'caught up with, at ' + W + ' s and ' + r); if (wait > 1) assert.ok(left(-1) < 0, 'it could have begun sooner');
    }
  });

  /* (gl-world.ts wallsFirst) the walls' distances are put down before anything is painted: a point that then lets itself be seen
     through would leave a hole there. So whatever the walls' shader lets through must be the corn's, which the first look leaves out */
  await test('what is drawn first for its distance lets nothing through', () => {
    const core = fs.readFileSync(path.join(GAME, 'gl-core.js'), 'utf8'), bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''), text = (name) => { const i = core.indexOf('const ' + name + '=`'); return i < 0 ? '' : bare(core.slice(i, core.indexOf('`;', i))); };
    const walls = text('MESH_FS'), corn = 'mat>12.5&&mat<13.5){', from = walls.indexOf(corn); assert.ok(from > 0, 'where is the corn?'); let to = from + corn.length; for (let deep = 1; deep; to++) if (walls[to] === '{') deep++; else if (walls[to] === '}') deep--;
    const all = [...walls.matchAll(/\bdiscard\b/g)].map((m) => m.index); assert.ok(all.length); for (const i of all) assert.ok(i > from && i < to, 'let through, and not corn: ' + walls.slice(i - 90, i + 8));
    for (const [, name] of walls.matchAll(/\$\{(\w+)\}/g)) assert.ok(!/\bdiscard\b/.test(text(name)), name + ' lets points through');
    assert.ok(/abs\(vMat\.x\*255\.-13\.\)<\.5\)discard/.test(text('FIRST_FS')));
  });
  console.log(n + ' passed');
})().catch((e) => { console.error(e); process.exit(1); });
