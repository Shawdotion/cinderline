/* At his elbow 7.418: a contact report to a leader within a voice's reach (comms.ts elbowWords). Shapes and directions:
   - beside him: no call signs, no grid; the direction, the range and the kind; and a fraction of the time
   - further off, and by a set, the whole report as before
   - the clock is the leader's: from where he stands, with twelve the way their section faces and not the way his chest points
   - a thing beside the enemy is named only if the leader has it in sight
   - where he has the place already, the direction and what is new, and no range
   - by what the man was taught: a raw man says little of where, and still says what
   - a side without the mark says it by the radio's form
   node tests/test-elbow-7418.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FIRST = JSON.parse(JSON.stringify(S.settings || {}));
let n = 0, bad = 0; function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]); } }

/* A leader at 40,130 who faces east, one of his men, and an enemy who is only a place and a kind in the report. */
function scene(o) {
  o = o || {}; S.settings = { ...JSON.parse(JSON.stringify(FIRST)), aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 2,
    scenario: 'none', compactLayout: '', mapSize: 260, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', trees: 'none' };
  const s = new S(7); s.setAutoplay(false); s.step(1 / 30); s.minds = o.minds ? o.minds.map((m) => S.mindParse(m)) : null;
  const node = Object.values(s.commandNet.squads).find((q) => q.team === 0), L = s.unitById(node.leader), man = s.units.find((v) => v.squad === node.key && v !== L && !v.vehicle);
  s.objects = o.objects || []; s.trees = []; s.foliage = []; s.buildings = []; s.rebuildSpatial();
  const W = { s, L, man, said: null };
  const T = s.transmit; s.transmit = function (spec) { const r = T.apply(this, arguments); if (spec.type === 'CONTACT') W.said = { text: spec.text, r }; return r; };
  W.tell = (r, at) => {
    const [x, y] = at || [46, 128]; L.x = 40; L.y = 130; L.facing = L.angle = W.face || 0; man.x = x; man.y = y; man.facing = man.angle = 0; L.posture = man.posture = 'stand';
    for (const v of [L, man]) { v.radio = true; v.hands = null; v.suppression = 0; const p = s.ensurePerson(v); p.stress = 0; }
    s.mateKeyA = () => (o.taught == null ? .9 : o.taught); s.radioLog.length = 0; s.netBusy = {}; s.time += 60; W.said = null;
    s.sendCommandMessage(man, L, 'REPORT', { id: 9001, news: 'new', kind: 'MG', men: 1, x: 190, y: 130, time: s.time, ...r }); return W.said;
  };
  return W;
}
const wall = (x, y, w, d) => ({ id: 9100 + x, x, y, w, d, h: 4, hp: 9000, maxHp: 9000, material: 'concrete' });

test('Beside his leader: no call signs and no grid, the direction, the range and the kind, in less than half the time', () => {
  const near = scene().tell({}), old = scene({ minds: ['new -elbow', 'new -elbow'] }).tell({});
  assert.equal(near.text, 'CONTACT, TWELVE O\'CLOCK, 150, MACHINE GUN.'); assert.equal(near.r.kind, 'voice'); assert.ok(near.r.seconds < .5 * old.r.seconds, near.r.seconds + ' s, was ' + old.r.seconds);
  assert.match(old.text, /THIS IS .* MACHINE GUN, GRID .* RANGE .* OVER\.$/, 'a side without the mark: as on the radio');
  assert.match(scene().tell({ kind: 'marksman', men: 3 }).text, /SNIPER, THREE MEN\.$/); assert.match(scene().tell({ vehicle: true }).text, /ARMOUR\.$/);
});

test('Further off, and by a set, he gives the whole report', () => {
  const far = scene().tell({}, [110, 60]); assert.equal(far.r.kind, 'radio'); assert.match(far.text, /THIS IS .* MACHINE GUN, GRID .* RANGE .* OVER\.$/);
});

test('The clock is the leader\'s: from where he stands, and twelve is the way the section faces', () => {
  const W = scene(), hour = (q) => q.text.match(/([A-Z]+) O'CLOCK/)[1];
  assert.equal(hour(W.tell({ x: 60, y: 130 }, [46, 118])), 'TWELVE', 'straight ahead of the leader, though not of the man beside him');
  W.face = -Math.PI / 2; assert.equal(hour(W.tell({ x: 60, y: 130 }, [46, 118])), 'TWELVE', 'he has stepped aside for a moment: the words outlast it');
  W.s.enemyBearing = () => -Math.PI / 2; assert.equal(hour(W.tell({ x: 60, y: 130 }, [46, 118])), 'THREE', 'the section faces another way');
});

test('A thing beside the enemy is named only if the leader has it in sight', () => {
  const by = wall(190, 134, 6, .5), open = scene({ objects: [by] }).tell({}), shut = scene({ objects: [by, wall(60, 130, .6, 60)] }).tell({});
  assert.match(open.text, /150, BY THE WALL, MACHINE GUN/); assert.doesNotMatch(shut.text, /BY THE/); assert.match(shut.text, /TWELVE O'CLOCK, 150, MACHINE GUN/, 'the rest he gives him');
});

test('Where the leader has the place already: the direction and what is new', () => {
  const W = scene(), t = (news, r) => W.tell({ news, ...r }).text;
  assert.equal(t('kind'), 'TWELVE O\'CLOCK, MACHINE GUN.'); assert.equal(t('more', { kind: 'RIFLE', men: 4 }), 'TWELVE O\'CLOCK, INFANTRY, FOUR MEN.');
  assert.equal(t('still'), 'TWELVE O\'CLOCK, STILL THERE.'); assert.equal(t('down', { gone: true }), 'TWELVE O\'CLOCK, TARGET DOWN.'); assert.match(t('nearer'), /TWELVE O'CLOCK, 150,/, 'nearer: the range is the news');
});

test('By what he was taught: a raw man says less of where, and still says what', () => {
  const [elite, some, raw] = [.9, .3, .05].map((taught) => scene({ taught }).tell({}).text);
  assert.match(elite, /O'CLOCK, 150/); assert.equal(some, 'CONTACT FRONT, MACHINE GUN.'); assert.equal(raw, 'THERE, MACHINE GUN.');
});

console.log(n + ' passed' + (bad ? ', ' + bad + ' failed' : '')); if (bad) process.exit(1);
