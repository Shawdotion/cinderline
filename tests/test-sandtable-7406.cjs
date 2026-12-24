/* The sand table 7.406: a map drawn by hand is fought by the battle, on ground, walls, houses, trees and men that are the
   battle's own. Shapes and directions, on the record (map-doc.ts), its builder (map-build.ts) and its trials (map-trials.ts):
   - a floor of the arena read into a map and fought as a map is the same battle to the bit
   - a kill house changed (a way in at its back, two men who wait outside for a shot) is changed in the battle: there is a way
     through where there was a wall, and the two stand still until somebody fires
   - its plan goes by its walls: the arena's own while they are as they were, and the door cut, not the door filled, when not
   - rooms are found in walls as a man would call them, one alone or many far apart
   - told to hold, each man stands where he was put, a sniper and a gunner too; and a weapon's team is led by the other man
   - open country takes what is drawn on it, and all of it is there: a road and its bridge, a house with rooms, a wood, a gun truck
   - a map is the same after it is written and read, and one from anywhere is made safe: nothing in it breaks the battle
   - a thing lifted off the table and put back leaves everything where it was
   - a battle's own ground drawn over: its own number is that battle again, another number other luck on the same ground
   - a round of the trials is the round PLAY gives for that number
   - smoke under a roof is lit by the room's share of the day, and every shader in the page is whole (one with a comment's words
     left among its code will not compile, and the game only warns of it and draws something plainer)
   - a log no tree here ever dropped is drawn (it stopped rounds unseen), and rubble and sandbags lie inside their boxes
   The table itself (sand-table.ts and what hangs on it) runs in the page.   node tests/test-sandtable-7406.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
require(path.join(GAME, 'map-trials.js'));
const BG = require(path.join(GAME, 'box-geom.js'));
const S = CinderSim.Simulation, BASE = JSON.parse(JSON.stringify(S.settings || {}));
let n = 0;
function test(name, f) { const t = Date.now(); f(); console.log('PASS ' + name + '  (' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); n++; }

/* a script with its comments blanked, line for line: what stands in one is not code, whatever it says */
const bare = (f) => fs.readFileSync(path.join(GAME, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
const settings = (o) => ({ ...JSON.parse(JSON.stringify(BASE)), ...o, aiProfile: 'tactical' });
const start = (o, seed) => { S.settings = settings(o); const s = new S(seed); s.setAutoplay(true); return s; };
const run = (s, secs, h) => { const end = s.time + secs; while (s.time < end - 1e-9 && !s.result) s.step(h || s.stepSeconds || 1 / 60); return s; };
/* where every man is and how he does, to the last bit */
const digest = (s) => s.units.map((u) => [u.x, u.y, u.angle, u.hp, u.suppression, u.alive ? 1 : 0].join(',')).join(' ') + ' ' + s.stats.shots + ' ' + s.stats.hits;
const pieces = (s) => s.objects.filter((o) => o.hp > 0).map((o) => [o.x, o.y, o.w, o.d, o.h, o.z || 0, o.yaw || 0, o.material].join(',')).sort();
const KILL = { floor: 'cell', problem: 'house', match: '3:3', tiers: ['regular', 'veteran'], arms: 'rifles' };

test('a floor of the arena, drawn and fought as a map, is the same battle to the bit', () => {
  /* (the gauntlet's Red is told to hold with no place named, as a group placed by hand may be: his own commander tells him) */
  for (const [problem, floor, seed] of [['house', 'cell', 11], ['village', 'yard', 29], ['ring', 'hall', 5], ['gauntlet', 'yard', 29]]) {
    const spec = { ...KILL, floor, problem };
    if (!S.arenaProblems[problem].sizes.includes(floor)) spec.floor = S.arenaProblems[problem].sizes[0];
    const secs = problem === 'house' ? 45 : 20, a = run(start(S.arenaLaunch(spec), seed), secs, 1 / 30), b = run(start(S.mapLaunch(S.mapFromArena(spec, seed)), seed), secs, 1 / 30);
    assert.ok(a.stats.shots > 0 || problem !== 'house', 'nobody fired in the ' + problem);
    assert.equal(digest(b), digest(a), problem + ' drawn is another battle');
  }
});

test('a kill house changed is changed in the battle: a way in where there was a wall, and two who wait for a shot', () => {
  const plain = S.mapTidy(S.mapFromArena(KILL, 1)), doc = JSON.parse(JSON.stringify(plain));
  /* the longest wall inside the hall, a door cut in the middle of it, and two more of Red outside the house's back */
  const walls = doc.items.filter((i) => i.t === 'wall' && i.p.length === 2 && i.h > 2 && !(i.open || []).length && i.p.every((p) => p[0] > 4 && p[1] > 4 && p[0] < 46 && p[1] < 46));
  const w = walls.sort((a, b) => S.mapLen(b.p) - S.mapLen(a.p))[0], L = S.mapLen(w.p), mid = [(w.p[0][0] + w.p[1][0]) / 2, (w.p[0][1] + w.p[1][1]) / 2];
  assert.ok(w && L > 4, 'the kill house has a wall to go through');
  w.open = [{ k: 'door', at: L / 2, w: 1.2 }];
  doc.items.push({ id: 'late', t: 'men', side: 1, who: 'pair', n: 2, x: 45.4, y: 22, yaw: Math.PI, job: { how: 'clear', at: 'b0', wake: { how: 'shot' } } });
  const a = start(S.mapLaunch(plain), 1), b = start(S.mapLaunch(S.mapClean(doc)), 1);
  const shut = (s) => s.objects.some((o) => o.hp > 0 && (o.z || 0) < 1 && (o.z || 0) + o.h > 1.2 && Math.abs(o.x - mid[0]) < o.w / 2 && Math.abs(o.y - mid[1]) < o.d / 2);
  assert.ok(shut(a), 'the wall stood there before'); assert.ok(!shut(b), 'the door is a way through');
  assert.equal(b.units.length, a.units.length + 2);
  const two = b.units.slice(-2), from = two.map((u) => [u.x, u.y]);
  let first = null; b.onSound = null;
  while (b.time < 90 && !b.result && first == null) { b.step(b.stepSeconds || 1 / 60); if (b.stats.shots > 0) first = b.time; }
  assert.ok(first != null, 'somebody fired');
  const still = Math.max(...two.map((u, i) => Math.hypot(u.x - from[i][0], u.y - from[i][1])));
  assert.ok(still < 1.5, 'they waited: ' + still.toFixed(2) + ' m by the first shot, at ' + first.toFixed(0) + ' s');
  /* what they were told beforehand is their own to do: it waits for no commander, who may be the first to fall */
  run(b, 3);
  const sec = b.sectionAI[two[0].squad];
  assert.equal(sec.task && sec.task.type, 'CLEAR', 'they have their order within three seconds of the shot');
  run(b, 12);
  const went = Math.max(...two.map((u, i) => Math.hypot(u.x - from[i][0], u.y - from[i][1])));
  assert.ok(went > 3 || two.some((u) => !u.alive), 'and then went: ' + went.toFixed(1) + ' m fifteen seconds on');
});

test('the plan of a house is the plan of its walls: what is cut is in it, and what is filled is not', () => {
  const plain = S.mapTidy(S.mapFromArena(KILL, 1)), doc = JSON.parse(JSON.stringify(plain)), of = (s) => s.buildings.find((b) => (b.rooms || []).length > 3);
  const at = (b, x, y) => b.doors.some((d) => Math.hypot(d.x - x, d.y - y) < .3), plan = (b) => JSON.stringify([b.rooms, b.doors, b.windows]);
  const own = of(start(S.arenaLaunch(KILL), 1)), copy = of(start(S.mapLaunch(plain), 1));
  assert.equal(plan(copy), plan(own), 'an unchanged copy keeps the plan of the arena');
  /* the east wall: its door filled, another cut five metres along */
  const w = doc.items.find((i) => i.t === 'wall' && i.p.length === 2 && i.p.every((p) => p[0] === 38)), o = w.open.find((q) => q.how === 'door'), y0 = w.p[0][1] + o.s; o.s += 5;
  const cut = of(start(S.mapLaunch(S.mapClean(doc)), 1));
  assert.ok(at(own, 38, y0) && !at(own, 38, y0 + 5)); assert.ok(at(cut, 38, y0 + 5), 'the new door is in the plan'); assert.ok(!at(cut, 38, y0), 'the old one is not');
  assert.equal(cut.doors.length, own.doors.length); assert.equal(cut.windows.length, own.windows.length);
  /* the rest of it is found as its maker drew it: every room its box, and the passage a passage */
  const boxes = (b) => b.rooms.map((r) => [r.x0, r.y0, r.x1, r.y1, r.kind].join('/')).sort(); assert.deepEqual(boxes(cut), boxes(own));
  /* on the table one wall is laid on its own: its rooms are found when they are asked for, and put back they are the arena's again */
  S.mapTables.next = true; let s; try { s = start(S.mapLaunch(plain), 1); } finally { S.mapTables.next = false; }
  const lay = (m, id) => { S.mapLift(s, id); S.mapRemember(s, m); S.mapPut(s, m.items.find((i) => i.id === id)); S.mapReindex(s); S.mapFindRooms(s); return of(s); };
  assert.ok(at(lay(S.mapClean(doc), w.id), 38, y0 + 5), 'the table finds it'); assert.equal(JSON.stringify(lay(plain, w.id).doors), JSON.stringify(own.doors), 'and puts it back');
  /* and a house with no plan drawn over it does not leave a record behind each time it is looked at */
  const hut = { ...plain, items: [...plain.items, { t: 'wall', id: 'hut', stuff: 'brick', h: 2.8, th: .24, closed: true, p: [[41, 4], [46, 4], [46, 9], [41, 9]], open: [{ how: 'door', s: 2, w: 1, top: 2.1 }] }] }, m = S.mapClean(hut);
  S.mapRemember(s, m); S.mapPut(s, m.items.find((i) => i.id === 'hut')); S.mapFindRooms(s); const n0 = s.buildings.length; for (let k = 0; k < 3; k++) lay(m, 'hut');
  assert.equal(s.buildings.length, n0); assert.equal(s.buildings.filter((b) => !b.gone && (b.rooms || []).length === 1 && Math.abs(b.x - 43.5) < .3).length, 1, 'the hut is there once');
});

test('a stub of wall leaves a room one room; a partition with a way through it makes two', () => {
  const B = { t: 'wall', stuff: 'brick', h: 2.8, th: .24 }, find = (...walls) => { const m = S.mapClean({ ...S.mapBlank({ how: 'open', w: 40, h: 40, edge: 'open' }, 'x'), items: [{ ...B, id: 'o', closed: true, p: [[8, 8], [20, 8], [20, 16], [8, 16]], open: [{ how: 'door', s: 3, w: 1.2, top: 2.1 }] }, ...walls.map((p, i) => ({ ...B, id: 'w' + i, p }))] });
    return S.mapRooms(m.items.flatMap((i) => S.mapLegs(i))); };
  const [stub] = find([[14, 8], [14, 11]]), [two] = find([[14, 8], [14, 11.4]], [[14, 12.6], [14, 16]]);
  assert.equal(stub.rooms.length, 1); assert.equal(two.rooms.length, 2); assert.equal(two.doors.length, 2);
  const d = two.doors.find((q) => !q.exterior); assert.ok(Math.hypot(d.x - 14, d.y - 12) < .3, 'the way through is where the gap is: ' + d.x + ', ' + d.y);
  /* houses at the two ends of a wide country are seen as finely as one alone, and one built against a long wall has it for its back */
  const legs = []; for (const [x, y] of [[10, 10], [1900, 1880]]) legs.push(...S.mapLegs({ ...B, closed: true, p: [[x, y], [x + 9, y], [x + 9, y + 7], [x, y + 7]], open: [{ how: 'door', s: 3, w: 1, top: 2.1 }] }));
  legs.push(...S.mapLegs({ ...B, p: [[600, 900], [900, 900]] }), ...S.mapLegs({ ...B, p: [[700, 900], [700, 893], [710, 893], [710, 900]], open: [{ how: 'door', s: 12, w: 1, top: 2.1 }] }));
  const t = Date.now(), all = S.mapRooms(legs); assert.equal(all.length, 3, all.length + ' found'); assert.ok(all.every((b) => b.rooms.length === 1 && b.doors.length === 1)); assert.ok(Date.now() - t < 200, 'and quickly');
});

const country = () => S.mapClean({
  ...S.mapBlank({ how: 'open', w: 160, h: 120, edge: 'open' }, 'A crossing'), look: { biome: 'summer', time: 'day', weather: 'CLEAR' }, style: 'battle', sides: [{ men: 0 }, { men: 0 }],
  items: [{ t: 'river', p: [[80, 0], [80, 120]], w: 7, depth: 1.6, bridges: [{ s: 0.5, w: 7 }] }, { t: 'road', p: [[0, 60], [160, 60]], w: 5 }, { t: 'hill', x: 30, y: 25, r: 18, h: 3 },
    { t: 'house', x: 120, y: 40, w: 12, d: 9, kind: 'house', stuff: 'brick', storeys: 2, seed: 4, front: 's' }, { t: 'wood', x: 35, y: 95, r: 12, k: 'broadleaf', n: 16 },
    { t: 'wall', p: [[100, 70], [112, 70], [112, 80]], stuff: 'sandbags' }, { t: 'prop', k: 'log', x: 60, y: 75, yaw: 0 }, { t: 'prop', k: 'rubble', x: 104, y: 52, yaw: 0 },
    { t: 'men', side: 0, who: 'section', n: 8, x: 20, y: 60, yaw: 0, job: { how: 'take', at: 'h' } }, { t: 'men', side: 1, who: 'section', n: 6, x: 118, y: 62, yaw: Math.PI, job: { how: 'hold' } },
    { t: 'vehicle', side: 0, k: 'guntruck', x: 12, y: 62, yaw: 0 }, { t: 'goal', id: 'h', x: 120, y: 40, w: 14, d: 11 }],
});
test('a patrol goes round by its corners, and does not stand at any of them', () => {
  const path = [[40, 15], [40, 40], [15, 40], [15, 15]];
  const b = start(S.mapLaunch(S.mapClean({ ...S.mapBlank({ how: 'open', w: 60, h: 60, edge: 'open' }, 'Round'), sides: [{ men: 0 }, { men: 0 }], rule: { how: 'none' },
    items: [{ id: 'g', t: 'men', side: 0, who: 'pair', n: 2, x: 15, y: 15, yaw: 0, job: { how: 'patrol', path, loop: true } }] })), 1);
  const at = path.map(() => null);
  while (b.time < 130) { b.step(1 / 60); path.forEach((p, i) => { if (at[i] == null && (i < 3 || at[2] != null) && b.units.some((u) => Math.hypot(u.x - p[0], u.y - p[1]) < 6.5)) at[i] = b.time; }); }
  assert.ok(at.every((t) => t != null), 'every corner: ' + at.map((t) => t == null ? 'never' : t.toFixed(0) + ' s').join(', '));
  /* a leg is 25 m, some twenty seconds at a walk: a stand at each corner was twenty-two more */
  assert.ok(at[3] < 105, 'round in ' + at[3].toFixed(0) + ' s');
});

test('told to hold, each stands where he was put, a sniper and a gunner too, and the man on the weapon has not the radio', () => {
  const man = (id, who, x, y, side, how) => ({ id, t: 'men', who, n: S.mapWho[who].n, x, y, yaw: side ? Math.PI : 0, side, job: { how } });
  for (const seed of [2, 5]) {
    const s = start(S.mapLaunch(S.mapClean({ base: { how: 'arena', floor: 'yard' }, sides: [{ men: 0, grade: 'veteran' }, { men: 0 }], rule: { how: 'last', limit: 300 },
      items: [man('i1', 'sniper', 40, 90, 0, 'hold'), man('i2', 'gun', 40, 125, 0, 'hold'), man('i3', 'fireteam', 40, 160, 0, 'hold'), man('i4', 'rifles', 210, 125, 1, 'seek')] })), seed);
    const all = s.units.filter((u) => u.team === 0), at = all.map((u) => [u.x, u.y]), far = all.map(() => 0);
    for (let k = 0; k < 25 * 60 && !s.result; k++) { s.step(1 / 60); all.forEach((u, i) => { if (u.alive && !u.incapacitated && u.treating == null && !/^(Moving to|Medic)/.test(u.errand ? u.errand.why : '')) far[i] = Math.max(far[i], Math.hypot(u.x - at[i][0], u.y - at[i][1])); }); }
    all.forEach((u, i) => assert.ok(far[i] < 1.2, 'the ' + u.role + ' went ' + far[i].toFixed(1) + ' m from where he was put'));
    for (const id of ['I1', 'I2']) { const L = s.commandNet.squads['BLUE ' + id].leader; assert.ok(!/SNIPER|MG/.test(s.unitById(L) ? s.unitById(L).role : ''), 'the man on the weapon leads'); }
  }
});

test('open country takes what is drawn on it, and all of it is there', () => {
  const d = country(), s = start(S.mapLaunch(d), 3);
  assert.equal(d.lost || 0, 0, 'nothing was left out of it'); assert.equal(s.map.w, 160); assert.equal(s.map.h, 120);
  assert.ok(s.heightAt(30, 25) - s.heightAt(60, 25) > 2, 'the hill rises'); assert.ok(s.trees.length >= 14, s.trees.length + ' trees');
  const B = s.buildings.find((b) => Math.abs(b.x - 120) < 2 && Math.abs(b.y - 40) < 2);
  assert.ok(B && (B.rooms || []).length >= 3, 'the house has rooms'); assert.equal(s.vehicles.filter((v) => v.team === 0).length, 1);
  assert.equal(s.units.filter((u) => u.team === 1).length, 6); assert.ok(s.objects.some((o) => o.material === 'sand'), 'the sandbags stand');
  const way = s.pathTo(s.units.find((u) => u.team === 0), { x: 120, y: 62 }), last = way && way.length && way[way.length - 1];
  assert.ok(last && Math.hypot((last.x ?? last[0]) - 120, (last.y ?? last[1]) - 62) < 4, 'and the bridge is a way over the river');
  assert.ok(way.every((p) => Math.abs((p.x ?? p[0]) - 80) > 6 || Math.abs((p.y ?? p[1]) - 60) < 6), 'the only one');
});

test('a map is the same after it is written and read; one from anywhere is made safe', () => {
  const d = country(), back = S.mapClean(JSON.parse(JSON.stringify(d)));
  assert.equal(JSON.stringify(back), JSON.stringify(d));
  const wild = S.mapClean({ format: 'cinderline-map', v: 1, name: '<img src=x onerror=alert(1)>'.repeat(20), base: { how: 'open', w: 1e9, h: -4, edge: 'lava' }, look: { biome: '__proto__', time: 7, weather: {} },
    items: [null, 7, { t: 'constructor' }, { t: 'wall', p: 'here', stuff: 'cheese' }, { t: 'wall', p: [[NaN, 0], [5, Infinity]], stuff: 'brick' }, { t: 'men', side: 9, who: 'army', n: 1e6, x: 1e7, y: 'q' }, { t: 'vehicle', k: 'deathstar', x: 3, y: 3 },
      { t: 'house', x: 30, y: 30, w: 1e5, d: 0, storeys: 99, kind: 'castle' }, { t: 'hill', x: 20, y: 20, r: -3, h: 1e6 }], sides: 'both', rule: { how: 'luck', secs: -1 } });
  assert.ok(wild.lost > 0, 'it says that it left things out'); assert.ok(wild.base.w <= S.mapLimits.max && wild.base.h >= S.mapLimits.min);
  assert.ok(wild.items.filter((i) => i.t === 'men').every((i) => i.n <= S.mapLimits.men && Number.isFinite(i.x + i.y)));
  const s = run(start(S.mapLaunch(wild), 1), 1); assert.ok(Number.isFinite(s.time) && s.objects.every((o) => Number.isFinite(o.x + o.y + o.w + o.d + o.h)), 'and it runs');
});

test('a thing lifted off the table and put back leaves everything where it was', () => {
  const d = country(); S.mapTables.next = true; let s; try { s = start(S.mapLaunch(d), 3); } finally { S.mapTables.next = false; }
  const before = pieces(s), trees = s.trees.filter((t) => !t.felled).length, house = d.items.find((i) => i.t === 'house'), wood = d.items.find((i) => i.t === 'wood');
  for (const i of [house, wood]) S.mapLift(s, i.id); S.mapReindex(s);
  assert.ok(pieces(s).length < before.length - 20, 'the house and the wood are gone');
  for (const i of [house, wood]) S.mapPut(s, i); S.mapReindex(s);
  assert.equal(s.trees.filter((t) => !t.felled && s.objects[t.trunk] && s.objects[t.trunk].hp > 0).length, trees);
  assert.deepEqual(pieces(s), before);
});

test('a battle drawn over: its own number is that battle, another is other luck on the same ground', () => {
  const plain = settings({ scenario: 'crossroads', biome: 'summer', timeOfDay: 'day', weather: 'CLEAR', blue: 12, red: 12 }), { map, loopSame, ...rest } = plain; void map; void loopSame;
  const doc = S.mapClean(S.mapBlank({ how: 'battle', settings: rest, seed: 7, label: 'the crossroads', men: 'theirs' }, 'The crossroads'));
  const own = run(start(rest, 7), 4), again = run(start(S.mapLaunch(doc), 7), 4), other = run(start(S.mapLaunch(doc), 41), 4);
  assert.equal(digest(again), digest(own), 'its own number'); assert.notEqual(digest(other), digest(own), 'another number');
  assert.deepEqual(other.units.map((u) => u.name), own.units.map((u) => u.name), 'the same men');
  const fixed = (s) => s.objects.filter((o) => o.material !== 'wood').length;
  assert.equal(fixed(other), fixed(own), 'the same ground');
});

test('a round of the trials is the round PLAY gives for that number', () => {
  const doc = S.mapTidy(S.mapFromArena(KILL, 1)), st = settings(S.mapLaunch(doc)), r = globalThis.CinderMapTrials.round(S, st, 6, 200);
  const s = start(S.mapLaunch(doc), 6); s.onSound = () => {}; while (!s.result && !s.decided && s.time < 200) s.step(s.stepSeconds || 1 / 60);
  assert.equal(r.shots, s.stats.shots); assert.ok(Math.abs(r.time - s.time) < .1, r.time + ' and ' + s.time); assert.equal(r.men[0] + r.men[1], s.units.length);
});

test('smoke under a roof takes the sky by the room\'s daylight factor, as the floor does, and its flashes whole', () => {
  const g = bare('smoke-look.js'), i = g.indexOf('vec3 E=staticLux(P,vec3(0.))+fillLux(P);'), j = g.indexOf('if(gDF<.999){vec3 f=Lf/max(1.-T,1e-4);c=(c-f)*gDF+f;}'), k = g.indexOf('c+=tw/ws*E*1.2*uLookLux;');
  assert.ok(i > 0 && j > i && k > j, 'the factor is found, then the sun and the sky are taken by it, then the lamps are added');
  let at = 0; for (const s of ['vec3 Lf=vec3(0.),Flast=vec3(0.);', 'vec3 open=Lin;', 'Lin+=pointLux(p', 'Flast=tint.rgb*(Lin-open);', 'Lf+=wgt*Flast;']) {
    const to = g.indexOf(s, at); assert.ok(to > 0, 'the flashes are kept apart: ' + s + ' in its turn'); at = to;
  }
});

test('every shader the page carries is whole: no words of a comment are left among its code', () => {
  let shaders = 0;
  for (const f of fs.readdirSync(GAME)) {
    if (!f.endsWith('.js') || !/gl_Position|gl_FragCoord|void main *\(/.test(fs.readFileSync(path.join(GAME, f), 'utf8'))) continue;
    const g = bare(f), k = g.indexOf('*/'); shaders++; assert.ok(k < 0, f + ' line ' + g.slice(0, k).split('\n').length + ': a comment ends there that had ended already');
  }
  assert.ok(shaders >= 10, 'they were looked for and found: ' + shaders + ' scripts');
});

test('a log no tree here dropped is drawn, and rubble and sandbags lie inside their boxes', () => {
  const s = start(S.mapLaunch(country()), 3), kinds = { log: 0, rubble: 0, sand: 0 };
  for (const o of s.objects) {
    const k = o.fixture === 'log' && o.treeId == null ? 'log' : o.fixture === 'rubble' ? 'rubble' : o.material === 'sand' ? 'sand' : null; if (!k) continue;
    const b = s.seatBox ? s.seatBox(o) : s.worldBox(o), e = 1e-3, parts = []; kinds[k]++;
    for (const plain of [false, true]) {   // as it is near by, and as it is in a square far from the eye on big ground (gl-world.ts)
      BG.plain = plain; const g = BG.parts(o, b, 0, { look: true }); BG.plain = false; parts.push(g.parts.length); let top = -1e9;
      assert.equal(g.kind, 'shape', k + ' is drawn as what it is'); assert.ok(g.parts.length > 4, k + ' in ' + g.parts.length + ' parts');
      for (const p of g.parts) for (const q of p.p || [[p.x0, p.y0, p.z0], [p.x1, p.y1, p.z1]]) {
        top = Math.max(top, q[2]); assert.ok(Math.abs(q[0] - b.x) <= b.w / 2 + e && Math.abs(q[1] - b.y) <= b.d / 2 + e && q[2] >= b.z - e && q[2] <= b.z + b.h + e, k + ' reaches out of its box');
      }
      assert.ok(top > b.z + b.h * .8, k + (plain ? ', plain,' : '') + ' is as high as its box');
    }
    assert.ok(parts[1] * 3 < parts[0], k + ' is plainer far off: ' + parts.join(' and '));
  }
  assert.ok(kinds.log >= 1 && kinds.rubble >= 1 && kinds.sand >= 1, JSON.stringify(kinds));
});

console.log('\n' + n + '/' + n + ' passed');
