/* Mends 7.322.1: a section put out of a vehicle while it is still getting in. The men walking over are stood down, and a
   man halfway in through the door finishes his step and comes back out, so nobody is left sitting in a vehicle under
   fire that his section has just left. Before, the men walking over kept going and got in, and the man in the door sat
   down and stayed (embark.ts stepTransportAI, boarding.ts dismountOccupants, doorway.ts finishIn).

   The bench is test-conduct-19's: a section beside an empty Mule with a long way to go, nothing in contact. It is told to
   go, gets in, and the moment its first man is seated the Mule comes under fire where it stands. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(GAME + '/' + f);
}
const S = CinderSim.Simulation, { dist, clamp } = CinderSim;
let n = 0; const t0 = Date.now();
function test(name, f) { f(); console.log('PASS ' + name); n++; }
const carried = (seed) => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', squads: 3, mapSize: 180,
    armour: 'full', fireSupport: 'none' };
  return new S(seed);
};
/* The first operation of test-conduct-19's list that fields a vehicle with seats. */
let seated = null;
for (let k = 1; k < 200 && seated === null; k++) { const c = carried(k * 37 + 3); if (c.vehicles.some((v) => (c.vehicleClass(v).seats || 0) > 0)) seated = k * 37 + 3; }
const quiet = (s) => { for (const u of s.units) if (u.team === 1) { u.seen = []; u.path = []; } };
const step = (s, secs, each) => { for (let i = 0; i < secs * 30; i++) { s.step(1 / 30); quiet(s); if (each) each(); } };

test('A section put out under fire while still getting in: nobody walks on to the vehicle, nobody stays in it', () => {
  assert(seated !== null, 'no operation fielded a vehicle with seats');
  const s = carried(seated);
  s.setAutoplay(true);
  step(s, 2);
  const v = s.vehicles.find((x) => (s.vehicleClass(x).seats || 0) > 0 && x.team === 0);
  s.debus(v.id, 'clearing the bench');
  const far = { x: v.x < s.map.w / 2 ? s.map.w - 6 : 6, y: v.y < s.map.h / 2 ? s.map.h - 6 : 6 };
  for (const u of s.units) if (u.team === 1) { u.x = clamp(far.x, 2, s.map.w - 2); u.y = clamp(far.y, 2, s.map.h - 2); u.seen = []; u.path = []; u.roe = 'hold'; u.manual = true; }
  for (const x of s.vehicles) if (x.team === 1) x.editorRemoved = true;
  s.projectiles = []; s.incoming = []; s.aircraft = [];
  const squad = s.squads.find((q) => !q.team && s.units.some((u) => u.alive && u.squad === q.key));
  const men = s.units.filter((u) => u.alive && u.squad === squad.key);
  men.forEach((u, i) => { u.x = v.x + (i % 3) * 1.4 - 1.4; u.y = v.y + Math.floor(i / 3) * 1.4 + 3; u.seen = []; u.suppression = 0; u.manual = false; u.manualUntil = 0; });
  const away = v.x < s.map.w / 2 ? 1 : -1;
  const goal = { x: clamp(v.x + 90 * away, 8, s.map.w - 8), y: clamp(v.y, 8, s.map.h - 8) };
  s.giveSectionTask(squad.key, S._newTask('MOVE', goal, { by: 'company', reason: 'bench' }));
  step(s, .1);
  s.companyNode(0).reports = []; for (const node of Object.values(s.commandNet.squads)) node.reports = [];
  for (const u of s.units) if (u.team === 0) { u.memory = null; u.seen = []; }
  s._rideAt = 0; s.stepTransportAI();
  assert(s.units.some((u) => u.mountTarget === v.id), 'nobody was sent to the vehicle');
  /* until the first man is in his seat */
  let k = 0; while (!(v.occupants || []).some((o) => !o.dismounted && o.passenger) && k++ < 30 * 20) step(s, 1 / 30);
  const coming = () => men.filter((u) => u.alive && (u.mountTarget === v.id || u.board && u.board.vid === v.id && u.board.dir === 'in'));
  const before = coming().length;
  assert(before > 0, 'the whole section was in before the first man was seated: nothing to put out mid-boarding');
  /* under fire where it stands: the transport AI puts them out (liftContact reads the vehicle's suppression) */
  v.suppression = .6; s._rideAt = 0; s.stepTransportAI();
  const walking = men.filter((u) => u.alive && u.mountTarget === v.id && !u.board).length;
  assert.equal(walking, 0, walking + ' men still walking over to the vehicle after "everybody out"');
  step(s, 14, () => { v.suppression = Math.max(v.suppression || 0, .6); });
  const aboard = (v.occupants || []).filter((o) => !o.dismounted).length;
  assert.equal(aboard, 0, aboard + ' still aboard 14 s after "everybody out" (' + before + ' were on their way in)');
  assert.equal(men.filter((u) => u.alive && u.mounted === v.id).length, 0, 'a man of the section is sitting in the vehicle');
});

console.log(n + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
