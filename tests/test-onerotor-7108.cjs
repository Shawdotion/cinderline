/* One rotor 7.108: the missions' older helicopters are aircraft of parts. Shape and direction:
   - the casualty helicopter after a battle is its side's transport, flown in to a spot clear for its rotor near the hurt;
     every casualty near it is carried to its doors by a bearer who goes to him first, and is aboard when it lifts
   - the beach's helicopter lifts are aircraft of parts with their sections in their seats, down with the first wave, and
     their men out through the doors
   - the outbreak's aircraft and the recovery aircraft are aircraft of parts; their missions read them; the inbound time a
     plan works with is the aircraft's own, flown ahead on a copy
   - none of them is drawn, heard or tracked twice: the old readers skip a mission's record of an aircraft of parts
   - (One fleet 7.194) there is no switch: no mission flies an aircraft of its own any more, and no die brings one down
   node tests/test-onerotor-7108.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const run = (s, t, stop) => { const n = Math.round(t * 30); for (let i = 0; i < n && !s.result; i++) { s.step(1 / 30); if (stop && stop(s)) return true; } return false; };

function beach(seed) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', mode: 'skirmish', scenario: 'landing', compactLayout: 'beach',
    mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'mortars', fires: 'off', drones: 1, factions: ['coalition', 'federation'], squads: 6, landingScale: 'company',
    landingPrep: { recon: true }, coast: 'marsh', landingDoctrine: 'envelopment', landingDefence: 'period', landingWeight: 'followon' };
  const s = new S(seed); s.setAutoplay(true); return s;
}
function outbreak(mission, seed, men) {
  const M = S.outbreakModel.missions[mission];
  S.settings = { aiProfile: 'tactical', weather: 'CLEAR', lighting: 'natural', environment: 'barren', mode: 'skirmish', scenario: 'outbreak', outbreak: { mission, men, stage: 'overrun' },
    squads: Math.max(3, Math.ceil(men / 6)), mapSize: M.map, timeOfDay: M.tod, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, obstacles: 'none', biome: 'summer',
    country: 'off', districtStyle: M.ground, compactLayout: '', landingPrep: {}, factions: ['coalition', 'federation'], season: 'auto' };
  const s = new S(seed); s.setAutoplay(true); return s;
}
function fortress() {
  S.settings = { mode: 'fortress', environment: 'barren', mapSize: 240, squads: 4, garrison: 8 };
  const s = new S(741);
  for (const u of s.units.filter(u => u.team === 0 && u.alive).slice(0, 4)) { s.addWound(u, 'legs', 1.2, 'gunshot', 0, null); s.incapacitate(u, false, 'test'); }
  s.result = 'VICTORY'; s.beginAftermath(); for (const u of s.units) if (u.team !== 0 && u.alive) u.alive = false;
  return s;
}

test('the casualty helicopter is its side\'s transport, flown in near the hurt; its casualties carried to its doors and lifted in', () => {
  const s = fortress(), a = s.aftermath, hurt = s.units.filter(u => u.team === 0 && u.incapacitated && !u.dead);
  const was = new Map(hurt.map(u => [u.id, { x: u.x, y: u.y }]));
  let R = null, jump = 0, near = null;
  run(s, 400, () => {
    const h = a.helicopter;
    if (h && h.rotor != null) R = s.rotorById(h.rotor);
    if (R && R.state === 'BOARDING' && !near) near = hurt.filter(u => !u.dead && Math.hypot(u.x - R.x, u.y - R.y) < 150).map(u => u.id);
    /* (how far a casualty is moved in a step while he lies on the ground: carried, or put beside a man 80 m off?) */
    for (const u of hurt) { const p = was.get(u.id); if (!u.aboardHost && !u.dead && !u.loadingInto) jump = Math.max(jump, Math.hypot(u.x - p.x, u.y - p.y)); p.x = u.x; p.y = u.y; }
    return !!(R && h && h.state === 'OUTBOUND');
  });
  assert(R, 'an aircraft of parts was sent');
  assert.equal(R.kind, s.rotorTransportFor(0), 'its side\'s own transport');
  assert(R.fm && R.fm.owner === R, 'flown by its forces');
  assert(near && near.length, 'casualties near it when it was down');
  const alive = near.filter(id => !s.unitById(id).dead), aboard = alive.filter(id => s.unitById(id).aboardHost === R);
  console.log('  ' + aboard.length + ' of ' + alive.length + ' near it aboard when it lifted; the most a casualty was moved in a step ' + jump.toFixed(2) + ' m');
  assert.equal(aboard.length, alive.length, 'every casualty near it is aboard when it lifts');
  /* (taking hold of him within reach puts him at the bearer's hands: a jump of that much once; a drag begun 80 m off had
     put him beside a man there) */
  assert(jump < 3.5, 'carried to it, never moved further in a step than a bearer reaches: ' + jump.toFixed(2));
});

test('the beach\'s lifts are aircraft of parts with their sections in their seats, down with the first wave, the men out at the doors', () => {
  const s = beach(4), Lg = s.landing;
  run(s, 3);
  const waiting = Lg.heliLifts.flatMap(l => l.men).map(id => s.units[id]);
  assert(waiting.length && waiting.every(u => s.embarked(u)), 'aboard before they go');
  let first = null;
  run(s, 120, x => { const h = (x.landing.helis || []).find(h => h.state === 'LANDED'); if (h && first == null) first = x.time; return first != null && x.time > first + 6; });
  const lifts = Lg.helis.filter(h => h.rotor != null);
  assert(lifts.length && lifts.length === Lg.helis.length, 'every lift an aircraft of parts: ' + lifts.length + ' of ' + Lg.helis.length);
  assert(first != null && Math.abs(first - Lg.touchdown) <= 18, 'down at ' + first + ' against H-hour at ' + Lg.touchdown);
  const out = lifts.flatMap(h => h.men).map(id => s.units[id]).filter(u => u && !u.aboardHost && u.heliborne);
  assert(out.length >= 4, 'men out of the doors: ' + out.length);
  const R = s.rotorById(lifts[0].rotor);
  assert(out.every(u => Math.hypot(u.x - R.x, u.y - R.y) < 40), 'out by the aircraft, not appearing elsewhere');
});

test('the outbreak\'s aircraft and the recovery aircraft are aircraft of parts, and a plan\'s inbound time is the aircraft\'s own', () => {
  const s = outbreak('recover', 3, 5), O = s.outbreak;
  const t = s.heliInbound(O.lz, 0), t2 = s.rotorSendTime(0, O.lz, { within: 40, task: 'rescue', from: { x: O.lz.x < s.map.w / 2 ? -1000 : s.map.w + 1000, y: O.lz.y } });
  assert(t > 20 && Math.abs(t - t2) < 1e-9, 'the inbound time is the aircraft\'s flown ahead: ' + t.toFixed(1) + ' s');
  const h = s.callHelicopter('test', { delay: 0 });
  assert(h && h.rotor != null && s.rotorById(h.rotor), 'the outbreak\'s aircraft is one of sim.rotors');
  run(s, 200, x => h.state === 'DOWN' || h.state === 'GONE');
  const R = s.rotorById(h.rotor);
  assert(h.state === 'DOWN' || h.state === 'LIFT' || h.state === 'GONE', 'it came in: ' + h.state);
  assert(Math.hypot(h.x - R.x, h.y - R.y) < 1e-9, 'its record is where the aircraft is');
});

test('no aircraft is drawn, heard or tracked twice: the old readers skip a record of an aircraft of parts', () => {
  const s = fortress();
  run(s, 300, x => !!(x.aftermath.helicopter && x.aftermath.helicopter.rotor != null));
  const rec = s.aftermath.helicopter;
  assert(rec && rec.rotor != null && rec.x == null, 'the record keeps no place of its own');
  const others = [];
  for (const k of s.extraction && s.extraction.tasks || []) if (k.aircraft && k.aircraft.rotor == null) others.push(k.aircraft);
  if (s.aftermath.helicopter && s.aftermath.helicopter.rotor == null) others.push(s.aftermath.helicopter);
  assert.equal(others.length, 0, 'nothing of the record left for a second drawing');
});

test("(One fleet 7.194) no switch brings back a mission's own aircraft, nor the die that brought one down", () => {
  assert.equal(S.oneRotorModel, undefined, 'the switch is gone');
  assert(!(S.livingSwitches || []).includes('oneRotorModel'), 'nor listed among the switches');
  const s = fortress();
  assert.equal(typeof s.engageHeli, 'undefined', "the beach lifts' die is gone");
  assert.equal(typeof s.engageAircraft, 'undefined', "the recovery aircraft's die is gone");
  run(s, 120, x => !!x.aftermath.helicopter);
  assert(s.aftermath.helicopter && s.aftermath.helicopter.rotor != null, 'the casualty helicopter is an aircraft of parts');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
