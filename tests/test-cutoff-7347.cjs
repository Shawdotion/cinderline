/* Cut off 7.347: a voice lasts while the man making it can. A few seconds.
   - the gauntlet's guards set out abreast across the way they face, and hold the places they were set out on
   - a line on the net is never said if its man goes down before it begins, and stops where his words had got to if he
     is in it, his key held a moment by why
   - a cry under way stops when he is killed, knocked out or faints; a shout or a call when his chest takes no air, his
     gasps and moans going on; a man who can still make a sound goes on making it
   - a voice carries whose it is, as the battle's own sound of it does when given its maker; no other sound takes a `by`
   - the page stops each of his voices as that moment reaches the ear, by why, and keeps his breath sounds when only his
     breath is gone
   - (Bound) a section's bound marks its movers, and a marked mover does not stop to go firm unless fired on himself;
     the gauntlet's runners go by bounds in short sprint rushes from behind a low wall across their start
   - (Over) a section's way is priced for the man it carries, so the runners' goes over their wall; a point with no man
     goes round it
   node tests/test-cutoff-7347.cjs */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const GAME = path.join(__dirname, '..', 'game'), base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
const S = CinderSim.Simulation, CRY = S.cryModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

function gauntlet(seed) {
  S.settings = Object.assign({}, S.arenaLaunch({ floor: 'hall', problem: 'gauntlet', match: '4:6', tiers: ['regular', 'regular'] }), { aiProfile: 'tactical' });
  const s = new S(seed); s.setAutoplay(true);
  const heard = []; s.onSound = (type, p) => { heard.push([type, p]); };
  return { s, heard };
}
const spread = (men, k) => Math.max(...men.map(u => u[k])) - Math.min(...men.map(u => u[k]));

test('the guards set out abreast across the way they face', () => {
  const { s } = gauntlet(4);
  const red = s.units.filter(u => u.team === 1), blue = s.units.filter(u => u.team === 0);
  assert.equal(red.length, 6); assert.equal(blue.length, 4);
  /* the runners start against the west wall and run east: both sides face along x, so a line across them runs along y */
  assert.ok(spread(red, 'y') > 4 * Math.max(1, spread(red, 'x')), 'red across ' + spread(red, 'y').toFixed(1) + ' m, deep ' + spread(red, 'x').toFixed(1) + ' m');
  for (const u of red) assert.ok(Math.cos(u.angle) < -.99, 'a guard faces west, towards the runners: ' + u.angle.toFixed(2));
  for (const u of blue) assert.ok(Math.cos(u.angle) > .99, 'a runner faces east: ' + u.angle.toFixed(2));
});

test('the guards hold the places they were set out on', () => {
  const { s } = gauntlet(4);
  const set = s.units.filter(u => u.team === 1).map(u => ({ id: u.id, x: u.x, y: u.y }));
  while (s.time < 2 && !s.result) s.step(1 / 30);
  const H = s.arena.held; assert.ok(H, 'the first order kept the places');
  const held = [].concat(...Object.values(H));
  assert.equal(held.length, 6);
  for (const p of set) assert.ok(held.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 1e-6), 'man ' + p.id + ' holds where he was set out');
});

test('a line he has not begun is never said; one he is in stops where he got to', () => {
  const { s } = gauntlet(4);
  const u = s.units.find(v => v.team === 0);
  const waiting = { id: 901, time: s.time + 2, seconds: 2, net: 'test', man: true, from: u.id, text: 'MOVING NOW', kind: 'radio' };
  const on = { id: 902, time: s.time - .8, seconds: 2.6, net: 'test', man: true, from: u.id, text: 'CONTACT FRONT FIFTY METRES BY THE WALL', kind: 'radio' };
  u.dead = true; u.alive = false;
  assert.equal(s.radioCutLine(waiting, u), 'unsaid');
  assert.ok(waiting.cut && waiting.time === Infinity, 'never on the air');
  assert.equal(S.airSaid(waiting), '');
  assert.equal(s.radioCutLine(on, u), 'stopped');
  assert.ok(Math.abs(on.stop.at - .8) < 1e-3, 'stopped .8 s in: ' + on.stop.at);
  assert.equal(on.stop.why, 'killed');
  assert.ok(on.stop.hold >= .12 && on.stop.hold <= .3, 'killed: his key held .12 to .3 s, ' + on.stop.hold);
  assert.ok(Math.abs(S.airEnd(on) - (on.time + on.stop.at + on.stop.hold)) < 1e-9, 'off the air after the hold');
  const said = S.airSaid(on);
  assert.ok(said.endsWith('—') && said.length < on.text.length, 'what he said, as far as he got: ' + said);
  assert.equal(s.radioCutLine(on, u), null, 'a line is stopped once');
});

test('his key is held by what happened to him', () => {
  const { s } = gauntlet(4);
  const u = s.units.find(v => v.team === 1);
  u.wounds = (u.wounds || []).concat([{ time: s.time, cause: 'gunshot' }]);
  const p = s.radioCutPlan({ id: 7 }, u);
  assert.equal(p.why, 'hit'); assert.equal(p.struck, 'round');
  assert.ok(p.hold >= .25 && p.hold <= .6, 'hit: .25 to .6 s, ' + p.hold);
  assert.ok(p.breath === 'grunt' || p.breath === 'gasp', 'awake, the hit drives his breath out: ' + p.breath);
  const k = s.radioCutPlan({ id: 7 }, Object.assign(Object.create(Object.getPrototypeOf(u)), u, { dead: true }));
  assert.equal(k.why, 'killed'); assert.equal(k.breath, null);
  assert.equal(s.radioCutPlan({ id: 7 }, u).hold, p.hold, 'the same man and line, the same hold: no dice');
});

/* a cry under way, as cryRaise leaves it: begun `ago` seconds since, `len` long */
function crying(s, u, kind, ago, len) {
  const V = CRY.voices[kind];
  u._cry = { n: 1, next: s.time + 4, spent: 5, last: { t: s.time - ago, kind, L1: V ? V.L1 : 100, push: 1, len } };
  return u._cry;
}
test('a cry stops when he is killed, and the voice he did not use is his again', () => {
  const { s, heard } = gauntlet(4);
  const u = s.units.find(v => v.team === 0), me = crying(s, u, 'call', .3, .9);
  const next0 = me.next, spent0 = me.spent;
  u.dead = true; u.alive = false;
  s.cryHushStep();
  assert.equal(me.last.cut, 'killed');
  assert.ok(Math.abs(me.last.len - .3) < 1e-9, 'it lasted .3 s of its .9: ' + me.last.len);
  assert.ok(Math.abs(next0 - me.next - .6) < 1e-9, 'his next cry as much sooner');
  const left = .6 * Math.pow(10, (CRY.voices.call.L1 - CRY.voices.scream.L1) / 30);
  assert.ok(Math.abs(spent0 - me.spent - left) < 1e-9, 'the voice he did not use given back');
  const h = heard.find(([t, p]) => t === 'hush' && p.by === u.id);
  assert.ok(h && h[1].why === 'killed', 'the page is told whose and why');
  heard.length = 0; s.cryHushStep();
  assert.ok(!heard.some(([t]) => t === 'hush'), 'once: a dead man is not hushed again');
});

test('a chest that takes no air chokes his call off and leaves his moan', () => {
  const { s } = gauntlet(4);
  const [a, b] = s.units.filter(v => v.team === 1);
  const ca = crying(s, a, 'call', .2, .9), cb = crying(s, b, 'moan', .2, 1.6);
  for (const u of [a, b]) u.vitals.chest = .5;
  assert.ok(s.cryBreathless(a) && s.conscious(a), 'awake, without the breath to raise his voice');
  s.cryHushStep();
  assert.equal(ca.last.cut, 'breath'); assert.ok(Math.abs(ca.last.len - .2) < 1e-9);
  assert.ok(!cb.last.cut && cb.last.len === 1.6, 'his moan goes on');
});

test('a man who can still make a sound goes on making it', () => {
  const { s, heard } = gauntlet(4);
  const u = s.units.find(v => v.team === 1), me = crying(s, u, 'moan', .2, 1.6);
  for (let i = 0; i < 5; i++) s.cryHushStep();
  assert.ok(!me.last.cut && me.last.len === 1.6);
  assert.ok(!heard.some(([t]) => t === 'hush'));
});

test('a voice carries whose it is, as the battle\'s own sound of it would; nothing else takes a `by`', () => {
  const { s, heard } = gauntlet(4);
  const u = s.units.find(v => v.team === 1);
  s.cryRaise(u, { kind: 'scream', L1: 105, push: .8, len: .8, drive: 1 });
  const cry = heard.find(([t]) => t === 'scream');
  assert.ok(cry && cry[1].by === u.id, 'his cry is marked as his');
  heard.length = 0;
  s.sound('scream', { x: u.x, y: u.y, voice: 'male', by: u.id }); s.sound('stroke', { x: u.x, y: u.y, bx: 1, by: 2, bz: 3 });
  assert.equal(heard[0][1].by, u.id, 'the battle\'s scream given its maker carries him');
  assert.ok(!('by' in heard[1][1]), 'a stroke\'s `by` is the point it struck, not a man');
});

test('in the page, each of his voices stops as the moment reaches the ear, by why', () => {
  /* just enough of the page for the player and the tap (as test-tap-713.cjs): nodes that remember when they start and stop */
  const param = v => ({ value: v, setTargetAtTime() {}, setValueAtTime(x) { this.value = x; }, cancelScheduledValues() {}, linearRampToValueAtTime(x, t) { (this.ramps || (this.ramps = [])).push([x, t]); this.value = x; } });
  const node = o => Object.assign({ connect() {}, disconnect() {} }, o);
  const ac = { currentTime: 0, sampleRate: 48000, destination: {},
    createGain: () => node({ gain: param(1) }), createBiquadFilter: () => node({ type: '', frequency: param(1), Q: param(1), gain: param(0) }),
    createStereoPanner: () => node({ pan: param(0) }), createDelay: () => node({ delayTime: param(0) }),
    createDynamicsCompressor: () => node({ threshold: param(0), knee: param(0), ratio: param(1), attack: param(0), release: param(0) }),
    createOscillator: () => node({ type: '', frequency: param(0), start() {}, stop() {} }), createConvolver: () => node({ buffer: null, normalize: true }),
    createBuffer: (c, n, sr) => ({ numberOfChannels: c, length: n, sampleRate: sr, duration: n / sr, copyToChannel() {} }),
    createBufferSource: () => node({ buffer: null, loop: false, playbackRate: param(1), detune: param(0), start(t) { this.startAt = t; }, stop(t) { this.stopAt = t; }, onended: null }) };
  globalThis.window = globalThis;
  globalThis.document = { readyState: 'complete', querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({}) };
  Object.assign(globalThis, { playSound() {}, enableAudio() {}, updateVehicleAudio() {}, audio: null, audioOn: true, W: 1280, H: 800, rotation: 0, shotKey: () => 'm4a1_556' });
  for (const f of ['soundscape.js', 'sound-worker.js', 'sound-tap.js']) require(base + f);
  const T = globalThis.CinderTap;
  globalThis.audio = { ac, player: new CinderGunAudio.Player(ac, { maxVoices: 44, variations: 5 }) }; T.attach(audio.player);
  assert.equal(T.ownerOf('hush'), 'tap', 'the tap stops voices; nothing plays for a hush');
  const P = audio.player, buf = ac.createBuffer(1, 96000, 48000);
  const voice = (by, kind) => T.voiceOf(by, P.play(buf, { distance: 34.3, when: 1, volume: 1, rate: 1, cat: 'cries' }, 'scream'), kind);
  const scream = voice(7, 'male'), gasp = voice(7, 'gasp');
  assert.ok(Math.abs(scream.delay - .1) < .002 && Math.abs(scream.at - 1.1) < .002 && Math.abs(scream.end - 3.1) < .002, 'its time at the ear');
  T.ear.call({ units: [], time: 0 }, 'hush', { x: 0, y: 0, by: 7, why: 'breath' });
  const h = T.hushOf(7, 0);
  assert.ok(h && h.why === 'breath', 'when he was hushed is kept for his words still to come');
  assert.ok(Math.abs(scream.stopAt - (h.T + scream.delay + .06 + .005)) < 1e-6, 'his shout choked off 60 ms after the moment reaches the ear');
  assert.equal(gasp.stopAt, undefined, 'his gasp goes on: his breath is all he has');
  const faint = voice(8, 'moan');
  T.ear.call({ units: [], time: 0 }, 'hush', { x: 0, y: 0, by: 8, why: 'faint' });
  const hf = T.hushOf(8, 0);
  assert.ok(Math.abs(faint.stopAt - (hf.T + faint.delay + .28 + .005)) < 1e-6, 'fainting, his voice falls away over a quarter second');
  assert.ok(faint.detune.ramps && faint.detune.ramps[0][0] === -320, 'and down a third of an octave as it goes');
  assert.equal(scream.hush(5, .02, 0), false, 'a voice is stopped once');
  const done = voice(9, 'male');
  assert.equal(done.hush(done.end + .1, .02, 0), false, 'a voice over by then is left alone');
});

test('a bound marks its movers, and a marked mover does not stop to go firm', () => {
  /* seed 14, the first 30 s: the runners bound along the start wall. A man newly firm in a step that began with his slot
     a bound mover's must have been fired on himself in the last 2 s. With going firm reading only the player's bounds,
     4 went firm in these 30 s (and 3, 0 and 2 on seeds 2, 4 and 7). */
  const { s } = gauntlet(14);
  let moverSteps = 0, firm = 0;
  while (s.time < 30 && !s.result) {
    const up = s.units.filter(u => u.team === 0 && S.arenaUp(u));
    const was = new Map(up.map(u => [u.id, { mover: !!(u.slot && u.slot.bound && u.slot.posture === 'move'), firm: !!u.firm }]));
    s.step(1 / 30);
    for (const u of up) {
      const w = was.get(u.id); if (!w.mover) continue; moverSteps++;
      if (u.firm && !w.firm && !(u.shotAtAt != null && s.time - u.shotAtAt < 2)) firm++;
    }
  }
  assert.ok(moverSteps > 300, 'the runners bounded: ' + moverSteps + ' steps of a man moving in a bound');
  assert.equal(firm, 0, 'no man went firm in his bound unless fired on');
});

test('the gauntlet\'s runners go by short rushes from behind a wall across their start', () => {
  const { s } = gauntlet(14);
  const D = S.sectionDrill, box = s.arena.starts[0];
  /* the field's own barrier, 3.4 m out from the runners' box and 3.5 m past it at each end */
  const wall = (s.objects || []).find(o => o.look === 'barrier' && Math.abs(o.x - (box[2] + 3.4)) < .01);
  assert.ok(wall, 'a wall 3.4 m in front of the box');
  assert.ok(Math.abs(wall.h - 1.05) < 1e-6 && wall.w < .4, 'the barrier\'s height and thickness: ' + wall.h + ' by ' + wall.w);
  assert.ok(wall.y - wall.d / 2 <= box[1] - 3.4 && wall.y + wall.d / 2 >= box[3] + 3.4, 'past the box at both ends');
  let task = null, dest = null, c = null;
  while (s.time < 20 && !dest && !s.result) {
    s.step(1 / 30);
    const sec = Object.values(s.sectionAI || {}).find(q => q && q.team === 0);
    if (sec && sec.task) task = sec.task;
    if (sec && sec.bound && sec.bound.dest) {
      dest = sec.bound.dest; const up = s.units.filter(u => u.team === 0 && S.arenaUp(u));
      c = { x: up.reduce((a, u) => a + u.x, 0) / up.length, y: up.reduce((a, u) => a + u.y, 0) / up.length };
    }
  }
  assert.ok(task && task.bound === 'always' && task.pace === 'sprint', 'across by bounds, at a sprint');
  assert.ok(task.rushLeg === D.rushLeg && task.rushTime === D.rushTime, 'in the assault\'s rushes: ' + task.rushLeg + ' m, ' + task.rushTime + ' s');
  assert.ok(dest, 'the runners began a bound');
  const d = Math.hypot(dest.x - c.x, dest.y - c.y);
  assert.ok(d <= D.rushLeg * 1.45 + 1, 'the first stop a rush from them, not an open-field leg: ' + d.toFixed(1) + ' m');
});

test('(Over) a section\'s way is priced for the man it carries: over the runners\' wall for him, round it for nobody', () => {
  /* seed 14 at the runners' first bound. Priced for nobody, every wall was shut to the section's way, and its first stop
     lay round the wall's south end, (11, 58); priced for its least able climber, the way goes over and the stop lies
     past the wall within its span. Then the same query from the section's centre, once with the man and once without:
     where each way crosses the wall's line. */
  const { s } = gauntlet(14);
  const box = s.arena.starts[0], wall = (s.objects || []).find(o => o.look === 'barrier' && Math.abs(o.x - (box[2] + 3.4)) < .01);
  const y0 = wall.y - wall.d / 2, y1 = wall.y + wall.d / 2;
  let sec = null;
  while (s.time < 20 && !s.result) { s.step(1 / 30); sec = Object.values(s.sectionAI || {}).find(q => q && q.team === 0); if (sec && sec.bound && sec.bound.dest) break; }
  const dest = sec && sec.bound && sec.bound.dest;
  assert.ok(dest, 'the runners began a bound');
  assert.ok(dest.x > wall.x && dest.y > y0 && dest.y < y1, 'the first stop past the wall, within its span: ' + dest.x + ', ' + dest.y);
  const men = s.units.filter(u => u.team === 0 && u.squad === sec.key && S.arenaUp(u));
  const c = men.reduce((a, u) => ({ x: a.x + u.x / men.length, y: a.y + u.y / men.length }), { x: 0, y: 0 });
  const as = S.sectionWalker(s, sec.key);
  assert.ok(as && typeof as.id === 'number', 'the section has a man to price its way for');
  const crossY = r => { let p = c; for (const q of r || []) { if ((p.x - wall.x) * (q.x - wall.x) <= 0 && p.x !== q.x) return p.y + (q.y - p.y) * (wall.x - p.x) / (q.x - p.x); p = q; } return null; };
  const yo = crossY(s.pathTo({ x: c.x, y: c.y, team: 0, memory: null, as }, sec.routeTo));
  const yr = crossY(s.pathTo({ x: c.x, y: c.y, team: 0, memory: null, as: null }, sec.routeTo));
  assert.ok(yo != null && yo > y0 && yo < y1, 'for him the way crosses the wall\'s line within its span: y ' + yo);
  assert.ok(yr != null && (yr <= y0 || yr >= y1), 'for nobody it goes round an end: y ' + yr + ' (the wall ' + y0.toFixed(1) + ' to ' + y1.toFixed(1) + ')');
});

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + (e && e.message)); }
}
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
