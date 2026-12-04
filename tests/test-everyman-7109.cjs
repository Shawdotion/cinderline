/* Every man aboard 7.109: on and off a helicopter as men do it. Shape and direction:
   - a man sent to an aircraft on the ground walks to the nearer of its doors and climbs in there, in his own time; he is
     never aboard while he is still away from a door
   - a door takes one man at a time: the next waits his turn
   - a casualty brought to a door is lifted in, slower than a man climbs in
   - an aircraft that comes down in any battle leaves its crew on the field as men, not records
   - switched off, a man is put aboard where he is, as before
   node tests/test-everyman-7109.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, DOOR = S.rotorDoorModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* the barge's town with its night left out, an H-60 put down on the market square, and men of ours near it */
function scene(seed) {
  const was = S.lifeModel.on; S.lifeModel.on = false;
  let s;
  try { S.settings = JSON.parse(JSON.stringify(S.pristanSettings({ mission: 'barge', trade: 'seal', seed }))); s = new S(seed); s.setAutoplay(true); }
  finally { S.lifeModel.on = was; }
  const at = s.rotorSpot({ x: 964, y: 632 }, CinderRotors.TYPES.h60, 150);
  const h = s.rotorMake('h60', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'SUPER 61' });
  const men = []; for (let i = 0; i < 3; i++) men.push(s.pristanMan('ranger', 'RIFLE', 'CHALK 1', { x: at.x + 18 + i * 2, y: at.y + 6 }, 400 + i));
  s.resetCommandNet();
  return { s, h, men };
}
const step = (s, n) => { for (let i = 0; i < n; i++) s.step(1 / 30); };

test('a man walks to the nearer door and climbs in there, in his own time; never aboard away from a door', () => {
  const { s, h, men } = scene(21), u = men[0];
  let r = '', seen = new Set(), farAboard = false, climbT = 0;
  for (let i = 0; i < 60 * 30 && r !== 'aboard'; i++) {
    r = s.rotorBoardAtDoor(h, u); seen.add(r);
    if (r === 'climbing') climbT += 1 / 30;
    if (u.aboardHost === h && !seen.has('climbing')) farAboard = true;
    s.step(1 / 30);
  }
  r = s.rotorBoardAtDoor(h, u);
  assert.equal(r, 'aboard', 'he got in: ' + [...seen].join(' '));
  assert(seen.has('going') && seen.has('climbing'), 'he went to the door and climbed: ' + [...seen].join(' '));
  assert(!farAboard, 'never aboard before he climbed');
  console.log('  climbed in over ' + climbT.toFixed(2) + ' s');
  assert(climbT > 1 && climbT < 3.5, 'a man\'s own time at an aircraft\'s door: ' + climbT.toFixed(2));
});

test('a mission that walks its men to the door gets them in at the aircraft\'s own door, whichever type', () => {
  for (const type of ['h60', 'mi8']) {
    const { s, men } = scene(26), u = men[0];
    const at = s.rotorSpot({ x: 900, y: 640 }, CinderRotors.TYPES[type], 150);
    const h = s.rotorMake(type, 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'LIFT 2' });
    u.x = at.x + 25; u.y = at.y + 12;
    let r = '', next = 0;
    for (let i = 0; i < 60 * 30 && r !== 'aboard'; i++) {
      /* as the river's and the special operations' pickups do: every 3 s to "the door" (their own point was the Mi-8's) */
      if (s.time >= next) { next = s.time + 3; s.assignTactical(u, s.standable(s.rotorDoorPoint(h, [3.8, 3.2, 0])), 'To the aircraft'); u.paceOrder = 'sprint'; }
      if (Math.hypot(u.x - h.x, u.y - h.y) < 4.2 + h.type.hull.w / 2) r = s.rotorBoardAtDoor(h, u, { go: false });
      s.step(1 / 30);
    }
    assert.equal(s.rotorBoardAtDoor(h, u, { go: false }), 'aboard', type + ': he got in at its door');
  }
});

test('a door takes one man at a time: the next waits his turn', () => {
  const { s, h, men } = scene(22);
  const D = s.rotorDoorFor(h, men[0]);
  for (const u of men) { u.x = D.x + .2; u.y = D.y + .2; u.path = []; u.goal = null; }
  const r0 = s.rotorBoardAtDoor(h, men[0]), r1 = s.rotorBoardAtDoor(h, men[1]);
  assert.equal(r0, 'climbing'); assert.equal(r1, 'waiting', 'the second waits while the first is in the door');
  let n = 0; while (s.rotorBoardAtDoor(h, men[1]) !== 'climbing' && n++ < 200) { s.rotorBoardAtDoor(h, men[0]); s.step(1 / 30); }
  assert(men[0].aboardHost === h, 'the first is in before the second starts');
});

test('a casualty brought to a door is lifted in, slower than a man climbs in', () => {
  const { s, h, men } = scene(23), c = men[0];
  s.addWound(c, 'legs', 1.2, 'gunshot', 0, null); s.incapacitate(c, false, 'test');
  const D = s.rotorDoorFor(h, c); c.x = D.x + 1.5; c.y = D.y;
  let t = 0, r = '';
  for (let i = 0; i < 20 * 30 && r !== 'aboard'; i++) { r = s.rotorBoardAtDoor(h, c); if (r === 'climbing') t += 1 / 30; s.step(1 / 30); }
  assert.equal(s.rotorBoardAtDoor(h, c), 'aboard');
  console.log('  lifted in over ' + t.toFixed(2) + ' s');
  assert(t >= 3.9, 'a stretcher through a door takes its seconds: ' + t.toFixed(2));
});

test('an aircraft that comes down leaves its crew on the field as men', () => {
  const { s, h } = scene(24);
  h.state = 'ENROUTE'; h.h = 12; h.speed = 10; h.route = [{ x: h.x + 500, y: h.y }]; h.then = 'out'; h.fm = null;
  s.rotorFall(h, 'falls');
  step(s, 10 * 30);
  assert.equal(h.state, 'DOWN');
  const men = h.crew.map(c => c.unit != null ? s.unitById(c.unit) : null).filter(Boolean);
  assert(men.length === h.crew.length, 'every one of the crew a man on the field: ' + men.length + ' of ' + h.crew.length);
  assert(men.every(u => Math.hypot(u.x - h.x, u.y - h.y) < 15), 'by the wreck');
});

test('switched off, a man is put aboard where he is, as before', () => {
  const was = DOOR.on; DOOR.on = false;
  try {
    const { s, h, men } = scene(25);
    assert.equal(s.rotorBoardAtDoor(h, men[0]), 'aboard', 'aboard at once');
  } finally { DOOR.on = was; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
