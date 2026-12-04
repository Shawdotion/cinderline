/* The cab 7.25 — the control tower from the inside: its plan, what its screens are given to show, the stair for a man
   the player has taken, and the assistant at the console's third position.

   Shape and direction: the plan is one plan (the drawing, the screens and the men's stations agree); what the screens
   are given is the field's own state at that instant and nothing else; a taken man climbs at a stair's pace and is kept
   on the cab's floor; with no airfield none of it exists. The screens' own drawing is the page's (src/tower-cab.ts)
   and was checked there against this data, screen by screen (UPDATE-CAB-725.md). */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
const html = fs.readFileSync(base + 'index.html', 'utf8');
for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, C = globalThis.CinderCampaign, AB = S.airbaseModel;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
function place(hour) { const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour }); const s = new S(4949); s.setAutoplay(true); return s; }
const tests = [];
const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const run = (s, secs, each) => { for (let i = 0; i < secs * 30; i++) { s.step(1 / 30); if (each) each(i); } };

test('one plan: twelve screens in their two rooms, the men\'s stations at the console\'s positions, the stair\'s head on the floor', () => {
  const K = AB.cab, T = AB.tower, all = AB.cabScreens(), s = place(10);
  assert.equal(all.length, 12); assert.equal(new Set(all.map((x) => x.id)).size, 12, 'twelve screens, each its own');
  const cab = all.filter((x) => x.room === 'cab'), below = all.filter((x) => x.room === 'approach');
  assert.ok(cab.length === 8 && below.length === 4);
  for (const x of cab) {
    assert.ok(Math.abs(x.x - K.x) < K.s / 2 && Math.abs(x.y - K.y) < K.s / 2 && x.z > K.z && x.z < K.z + K.h, x.id + ' is inside the cab');
    assert.ok(x.y < K.y + K.stand, x.id + ' is north of where the men stand, between them and the runway\'s glass');
  }
  for (const x of below) assert.ok(x.x > T.x0 && x.x < T.x1 && x.y > T.y0 && x.y < T.y1 && x.z > .5 && x.z < 2, x.id + ' is in the approach room, at a console\'s height');
  /* each position has its two desk screens within an arm of it, and the station a man of the tower stands at */
  for (const P of K.positions) {
    const mine = K.screens.filter((x) => x.where === P.pos);
    assert.equal(mine.length, 2, P.pos + ' has two screens'); for (const x of mine) assert.ok(Math.abs(x.dx - P.dx) < .5);
    const st = s.place.stations.find((q) => q.kind === 'towerpos' && q.pos === P.pos);
    assert.ok(st && Math.abs(st.x - (K.x + P.dx)) < .01 && Math.abs(st.y - (K.y + K.stand)) < .01 && Math.abs(st.z - K.z) < .01, 'the ' + P.pos + ' controller\'s station is the plan\'s position');
  }
  const H = K.hatch, F = K.floor;
  assert.ok(H.dx - H.w / 2 > F.x0 && H.dx + H.w / 2 < F.x1 && H.dy - H.d / 2 > F.y0 && H.dy + H.d / 2 < F.y1, 'the stair\'s head is on the floor');
  assert.ok(Math.abs(H.dy - K.stand) > 1.5 && K.stool > K.stand && K.stool < H.dy - H.d / 2, 'clear of the men, with their stools between');
});

test('what the screens are given is the field: every aircraft where it is, the day\'s sorties, the runway and its cables, who is at each position and whose voice is on the air', () => {
  const s = place(14.4), AIR = s.airbase, p = AIR.jets[1];
  AIR.trialFault = { [p.id]: 'hydraulics' };
  const seen = { looks: 0, tracks: 0, talk: { local: 0, ground: 0, assistant: 0 }, both: 0, silentTalk: 0, closed: 0, emergency: 0, held: 0, heldWrong: 0, pending: 0 };
  let last = null;
  run(s, 560, (i) => {
    if (i % 15) return;
    const D = s.airbaseTowerData(); last = D; seen.looks++;
    /* the aircraft */
    const inWorld = AIR.craft.filter((q) => q.base.kind === 'jet' ? q.base.phase !== 'away' && (q.fm || q.base.phase === 'cold' || q.base.phase === 'turn') : q.state !== 'GONE' && q.state !== 'WAITING');
    assert.equal(D.tracks.length, inWorld.length, 'a track for every aircraft that is in the world, and for no other');
    for (const t of D.tracks) {
      const q = AIR.craft.find((x) => x.id === t.id);
      assert.ok(q && t.x === q.x && t.y === q.y && t.phase === q.base.phase && t.callsign === q.callsign && t.agl >= 0, 'the track of ' + t.callsign + ' is the aircraft');
      if (!t.gnd && t.kind === 'jet') assert.ok(Math.abs(t.agl - (q.z - globalThis.CinderFlight.GEAR[q.model].h - s.heightAt(Math.max(0, Math.min(s.map.w, q.x)), Math.max(0, Math.min(s.map.h, q.y))))) < .01);
      seen.tracks++;
    }
    /* the sorties */
    assert.deepEqual(D.strips.map((x) => x.id), AIR.sorties.map((x) => x.id), 'a strip for each of the day\'s sorties');
    for (const st of D.strips) for (const ph of st.phases) { const q = AIR.craft.find((x) => x.callsign === ph.callsign); assert.ok(q && q.base.sortie === st.id && ph.phase === q.base.phase, 'a strip\'s aircraft are the ones flying it'); }
    /* the runway, the cables, the emergency */
    assert.equal(D.runway.closed, AIR.runway.closed || null); if (D.runway.closed) seen.closed++;
    assert.deepEqual(D.field.cables.map((g) => g.state), AIR.cables.map((g) => g.state));
    assert.deepEqual(D.runway.held, AIR.runway.on.map((q) => q.callsign));
    if (AIR.crash) { assert.equal(D.crash.callsign, AIR.crash.p.callsign); seen.emergency++; assert.ok(D.tracks.some((t) => t.id === AIR.crash.p.id && t.emergency) || AIR.crash.p.base.phase === 'away'); }
    else assert.equal(D.crash, null);
    /* the men: each position's name is the man standing at that station; one voice at a time, and only while the tower's call is going out */
    const now = AIR.onAir && s.time < AIR.onAir.until;
    let voices = 0;
    for (const P of D.positions) {
      const q = s.place.people.find((x) => x.state === 'there' && x.station && x.station.kind === 'towerpos' && x.station.pos === P.pos);
      assert.equal(P.manned, !!q); assert.equal(P.name, q ? q.name : null);
      if (P.talking) { voices++; seen.talk[P.pos]++; if (!now || !P.manned) seen.silentTalk++; }
    }
    if (voices > 1) seen.both++;
    /* the local controller has in hand whoever holds the runway */
    if (AIR.runway.on.length) { seen.held++; const L = D.positions.find((P) => P.pos === 'local'); if (L.manned && L.working !== AIR.runway.on[0].callsign) seen.heldWrong++; }
    seen.pending += D.strips.filter((x) => x.state === 'due').length;
  });
  say(seen.looks, 'looks,', seen.tracks, 'tracks; the local controller\'s voice on the air in', seen.talk.local, 'of them, the ground controller\'s in', seen.talk.ground + '; the runway closed in', seen.closed, 'and an emergency in hand in', seen.emergency);
  assert.ok(seen.tracks > 500 && seen.pending > 0);
  assert.ok(seen.talk.local > 5 && seen.talk.ground > 5 && seen.talk.assistant === 0, 'both controllers were heard, each at his own work, and the assistant never');
  assert.ok(seen.both === 0 && seen.silentTalk === 0, 'one voice at a time, and nobody "talking" with nothing on the air');
  assert.ok(seen.closed > 20 && seen.emergency > 20, 'the emergency and the closed runway were on the screens while they lasted');
  assert.ok(seen.held > 20 && seen.heldWrong === 0, 'whoever held the runway was the local controller\'s');
  assert.equal(last.met.length, 24); assert.ok(last.radio.length > 0 && last.radio.every((m) => typeof m.text === 'string' && m.from));
  assert.ok(last.approach.spawn > 0 && last.field.padSize > 0 && last.field.stands.length === 6 && last.field.pads.length === 4);
});

test('the stair: a man the player has taken climbs it at a stair\'s pace, is kept on the cab\'s floor and out of the well, and comes down again; the staff are not moved', () => {
  const s = place(10), K = AB.cab, q = s.place.people.find((x) => x.kind === 'airguard'), u = s.unitById(q.unit);
  run(s, 2);
  const local = s.place.people.find((x) => x.kind === 'atc' && x.state === 'there' && x.station && x.station.pos === 'local'), lu = s.unitById(local.unit), l0 = { x: lu.x, y: lu.y, z: lu.routine.z };
  assert.ok(Math.abs(l0.z - K.z) < .01, 'the local controller is up in the cab');
  u.possessed = true; u.x = K.foot.x; u.y = K.foot.y + 1; u.routine.z = 0; u.path = [];
  assert.equal(s.towerStairAt(u), 'up'); assert.equal(s.towerStairAt(lu), null, 'the stair is the taken man\'s to use');
  assert.equal(s.towerStairUse(u), 'up');
  const pace = (S.placeModel && S.placeModel.stair) || .55, T = K.z / pace;
  let z = 0, rose = true, steps = 0, mid = null;
  while (s.towerStairProgress(u) != null && steps < 30 * 120) { s.step(1 / 30); steps++; if (u.routine.z < z - 1e-9) rose = false; z = u.routine.z; if (steps === Math.round(T * 15)) mid = { z, k: s.towerStairProgress(u) }; }
  say('climbed', K.z, 'm in', (steps / 30).toFixed(1), 's (', T.toFixed(1), 'by the stair\'s pace ); half-way up at', mid.z.toFixed(1), 'm');
  assert.ok(Math.abs(steps / 30 - T) < .5 && rose && Math.abs(mid.z - K.z / 2) < .5 && Math.abs(mid.k - .5) < .03, 'at the stair\'s pace, rising all the way');
  assert.ok(Math.abs(u.routine.z - K.z) < 1e-9 && s.towerStairAt(u) === 'down', 'and stands on the cab\'s floor, by the stair\'s head');
  const push = (dx, dy) => { u.x = K.x + dx; u.y = K.y + dy; s.step(1 / 30); return { dx: u.x - K.x, dy: u.y - K.y }; };
  let at = push(0, -6); assert.ok(Math.abs(at.dy - K.floor.y0) < 1e-6, 'the console stops him: ' + at.dy.toFixed(2));
  at = push(9, 0); assert.ok(Math.abs(at.dx - K.floor.x1) < 1e-6, 'and the glass');
  at = push(K.hatch.dx, K.hatch.dy);
  assert.ok(Math.abs(at.dx - K.hatch.dx) >= K.hatch.w / 2 + .29 || Math.abs(at.dy - K.hatch.dy) >= K.hatch.d / 2 + .29, 'he cannot walk into the stair\'s well: put back to ' + at.dx.toFixed(2) + ', ' + at.dy.toFixed(2));
  at = push(K.positions[1].dx + .1, K.stool);
  assert.ok(Math.hypot(at.dx - K.positions[1].dx, at.dy - K.stool) > .5, 'nor through a stool');
  assert.ok(Math.abs(u.routine.z - K.z) < 1e-9);
  /* down again */
  u.x = K.x + K.hatch.dx; u.y = K.y + K.hatch.dy - K.hatch.d / 2 - .45; s.step(1 / 30);
  assert.equal(s.towerStairUse(u), 'down');
  steps = 0; while (s.towerStairProgress(u) != null && steps < 30 * 120) { s.step(1 / 30); steps++; }
  assert.ok(u.routine.z === 0 && Math.hypot(u.x - K.foot.x, u.y - K.foot.y) < .01 && Math.abs(steps / 30 - T) < .5, 'down at the same pace, to the foot on the ground');
  assert.ok(Math.abs(lu.x - l0.x) < .01 && Math.abs(lu.y - l0.y) < .01 && Math.abs(lu.routine.z - l0.z) < .01, 'and the controller was where he had been throughout');
});

test('the assistant: the console\'s third position has its man by day, one to a watch, and nobody by night; the two are the last of the field\'s roll', () => {
  const who = (hour) => { const s = place(hour); run(s, 90); return { s, D: s.airbaseTowerData() }; };
  const am = who(10), pm = who(16), night = who(23.4);
  const A = (r) => r.D.positions.find((P) => P.pos === 'assistant');
  assert.ok(A(am).manned && A(pm).manned && A(am).name !== A(pm).name, 'an assistant to each of the day\'s watches: ' + A(am).name + ', ' + A(pm).name);
  assert.ok(!A(night).manned && night.D.positions.find((P) => P.pos === 'local').manned, 'by night the one controller has the cab to himself');
  for (const r of [am, pm]) { const q = r.s.place.people.find((x) => x.name === A(r).name); assert.equal(q.kind, 'towerhand'); assert.ok(r.s.unitById(q.unit).routine.z > 13, 'and he is up in the cab'); }
  const field = am.s.place.people.filter((x) => String(x.pid).startsWith('a:')), k = field.findIndex((x) => x.kind === 'towerhand');
  assert.ok(k === field.length - 2 && field[field.length - 1].kind === 'towerhand', 'added at the end of the roll, so that every man before them is who he was');
  assert.ok(am.s.place.people.filter((x) => x.kind === 'atc').length === 5);
});

test('the watch changes: the reliefs climb, stand behind the men they relieve, and step up when the positions are free; the cab is never empty', () => {
  /* (found by the day's own flying: with the third position manned, 7.23's reliefs had no free position to take
     during the quarter of an hour the watches overlap, stood at the stair's foot all afternoon, and nothing was
     cleared to land) */
  const s = place(13.8), AIR = s.airbase, K = AB.cab;
  let unmanned = 0, behind = 0;
  run(s, 240, (i) => {
    if (!AIR.tower.manned) unmanned++;
    if (i % 30 === 0 && s.place.people.some((q) => q.state === 'there' && q.station && q.station.kind === 'towerrelief' && s.unitById(q.unit).routine.z > 13)) behind++;
  });
  const at = (pos) => s.place.people.find((q) => q.state === 'there' && q.station && q.station.kind === 'towerpos' && q.station.pos === pos);
  const L = at('local'), G2 = at('ground'), H = at('assistant');
  say('14:00 to', s.placeClockText() + ': the cab unmanned', (unmanned / 30).toFixed(1), 's; a relief stood behind his man in', behind, 'of 240 looks; now', [L, G2, H].map((q) => q ? q.kind + ' ' + q.index : 'nobody').join(', '));
  assert.ok(unmanned < 60, 'the cab had a controller in it through the change: ' + (unmanned / 30).toFixed(1) + ' s without');
  assert.ok(behind > 10, 'the reliefs stood behind the men they were relieving, up in the cab');
  assert.ok(L && L.kind === 'atc' && L.index === 2 && G2 && G2.kind === 'atc' && G2.index === 3 && H && H.kind === 'towerhand' && H.index === 1, 'and the afternoon\'s three have the three positions');
  for (const q of [L, G2, H]) { const u = s.unitById(q.unit); assert.ok(Math.abs(u.routine.z - K.z) < .01 && Math.abs(u.x - q.station.x) < .01, 'each at his own, up in the cab'); }
  assert.ok(!s.place.people.some((q) => q.station && q.station.kind === 'towerrelief'), 'nobody is left standing behind');
});

test('with no airfield there is no tower: a battle has none of it, and the page\'s module does nothing without a page', () => {
  S.settings = {}; const b = new S(7);
  assert.ok(!b.airbase && b.airbaseTowerData() === null, 'a battle is given no tower data');
  const u = b.units[0]; assert.equal(b.towerStairAt(u), null); assert.equal(b.towerStairUse(u), null); assert.equal(b.towerStairProgress(u), null);
  b.towerStairStep(); b.airbaseTrailStep();
  require(base + 'tower-cab.js');
  assert.equal(globalThis.CinderTowerCab, undefined, 'tower-cab.js is the page\'s');
  const order = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), at = (f) => order.indexOf(f);
  assert.ok(at('airbase-tower.js') > at('airbase.js') && at('tower-cab.js') > at('ops-room.js') && at('tower-cab.js') > at('airbase-tower.js') && at('airbase-fx.js') > 0);
});

let ok = 0, ran = 0;
for (const [n, f] of tests) {
  if (process.env.ONLY && !new RegExp(process.env.ONLY).test(n)) continue;
  const t0 = Date.now(); ran++;
  try { f(); ok++; console.log('ok   ' + n + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)'); }
  catch (e) { console.log('FAIL ' + n + '\n     ' + (e && e.message || e)); if (process.env.TRACE) console.log(e.stack); }
}
console.log(ok + ' of ' + ran + ' passed');
process.exitCode = ok === ran && ran > 0 ? 0 : 1;
