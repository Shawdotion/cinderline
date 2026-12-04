/* Recovery 7.49: a carrier's jets come back aboard: her landing area and its wires, the arresting engines and their
   officer's setting, the bolter.

   Shape and direction: that a jet whose hook is down on her deck takes the first wire it crosses and the engine stops
   her in its run-out whatever her speed at the wire; that the arresting gear officer's setting for her weight stops her
   more gently than a setting for a lighter or a heavier jet; that a jet whose hook takes nothing goes on off her angled
   deck and round again; that once stopped her hook comes up, the wire is made ready again and she is taxied clear to a
   spot forward; that jets called down from her circle fly her pattern and the groove and come aboard on her wires at a
   carrier's sink; that her landing signal officer waves off a jet coming in to a foul deck; that down a glide path into a
   headwind a jet holds her path over the ground; and that the page's changed scripts compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, DK = S.deckModel, FL = CinderFlight, G = 9.81;
const run = (s, secs, until) => { for (let i = 0; i < Math.round(secs * 30); i++) { s.step(1 / 30); if (until && until()) return true; } return false; };
function carrier(force, kn, seed) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force, hours: 24, swell: 'none', from: 0, size: 4000, ships: [{ cls: 'carrier', heading: 0, x: 2000, y: 3500, speed: kn, jets: 2 }] } };
  const s = new S(seed || 41); s.setAutoplay(true); run(s, 20);
  return { s, v: s._ships[0] };
}
/* a jet on her deck as from a touchdown: on her landing line `a` m from her ramp, running up it at v m/s over the deck,
   at full power, her hook down (or up) */
function onDeck(s, v, a, sp, o) {
  const D = DK.deckOf(v), Ld = DK.LAND.carrier, P = [0, 0];
  DK.onLine(D, Ld, a, 0, P);
  const p = s.parkOnDeck(v, 'hornet', P[0], P[1], -Ld.ang, { callsign: 'Test' });
  const F = p.fm; F.v = sp; F.eng = 1; F.thr = 1; F.flap = 1; F.wb = 0; p.hook = o && o.hook === 0 ? 0 : 1; p.deck.phase = 'land'; p.deck.spot = -1;
  if (o && o.set) p.deck.set = o.set;
  return p;
}
function trap(sp, o) {
  const { s, v } = carrier(4, 20, 41), p = onDeck(s, v, 4, sp, o);
  const F = p.fm; let vPrev = F.v, aMax = 0;
  run(s, 30, () => { if (p.deck.wire) aMax = Math.max(aMax, (vPrev - F.v) * 30); vPrev = F.v; return p.deck.phase !== 'land'; });
  return { s, v, p, aMax };
}

test('A hook down on her deck takes the first wire it crosses, and the engine stops her in its run-out whatever her speed at the wire', () => {
  const outs = [];
  for (const sp of [45, 55, 65]) {
    const { p } = trap(sp);
    assert.equal(p.deck.phase, 'trapped', sp + ' m/s: trapped');
    assert.equal(p.deck.wire, 1, sp + ' m/s: the first wire her hook crossed');
    outs.push(p.deck.out);
  }
  for (const o of outs) assert.ok(o > 0.95 * DK.ENGINE.L && o < 1.08 * DK.ENGINE.L, 'run-outs ' + outs.map((q) => q.toFixed(1)).join(', ') + ' m for 45, 55, 65 m/s');
  assert.ok(Math.max(...outs) - Math.min(...outs) < 5, 'within 5 m of each other');
});

test('The officer\'s setting for her weight stops her more gently than one for a lighter or a heavier jet', () => {
  const m = FL.WING.hornet.mass, peak = {};
  for (const [k, set] of [['light', 0.7 * m], ['right', m], ['heavy', 1.3 * m]]) peak[k] = trap(55, { set }).aMax;
  assert.ok(peak.right < peak.light && peak.right < peak.heavy, 'most deceleration (g): light ' + (peak.light / G).toFixed(2) + ', right ' + (peak.right / G).toFixed(2) + ', heavy ' + (peak.heavy / G).toFixed(2));
});

test('A hook that takes nothing goes on off her angled deck and round again (a bolter)', () => {
  const { s, v } = carrier(4, 20, 43), D = DK.deckOf(v), wod = DK.windOverDeck(s, v);
  const p = onDeck(s, v, 40, 1.2 * FL.wingStall({ model: 'hornet', massK: 1 }, 1) - wod, { hook: 0 });
  run(s, 60);
  assert.ok(!p.crashed && !p.gone, 'not lost');
  assert.ok(!p.fm.gnd && p.z > 300, 'flying, ' + p.z.toFixed(0) + ' m up');
  assert.ok(p.deck.bolters === 1 && !p.deck.wire, 'one bolter, no wire');
  void D;
});

test('Once stopped her hook comes up, the wire is made ready again, and she is taxied clear to a spot forward', () => {
  const { s, v, p } = trap(55);
  const g = v._wires[0];
  run(s, 90, () => p.deck.phase === 'parked' && g.state === 'ready');
  assert.equal(p.hook, 0, 'her hook up');
  assert.equal(g.state, 'ready', 'the one wire ready again');
  assert.equal(p.deck.phase, 'parked', 'parked');
  const D = DK.deckOf(v), sp = DK.spotsOf(D)[p.deck.spot], Ld = DK.LAND.carrier, LN = [0, 0];
  assert.ok(Math.hypot(p.fm.dk.x - sp[0], p.fm.dk.y - sp[1]) < 2, 'on her spot');
  DK.lineOf(D, Ld, p.fm.dk.x, p.fm.dk.y, LN);
  assert.ok(Math.abs(LN[1]) > Ld.width / 2 + 5 || LN[0] > DK.landEnd(D, Ld), 'clear of the landing area');
});

/* a jet of hers in her circle at 600 m, flying round her */
function aloft(s, v, a, skill, n) {
  const p = s.parkOnDeck(v, 'hornet', 60, 0, 0, { callsign: 'Hornet ' + n, skill });
  const F = p.fm, R = 5000, x = v.x + R * Math.cos(a), y = v.y + R * Math.sin(a);
  F.gnd = false; F.dk = null; F.x = x; F.y = y; F.z = 600; F.vx = -170 * Math.sin(a); F.vy = 170 * Math.cos(a); F.vz = 0; F.flap = 0; F.eng = 1; F.thr = 0.6; F.n = 1; F.ph = 0;
  p.x = x; p.y = y; p.z = 600; p.gear = 0; p.deck.phase = 'hold';
  return p;
}

test('Jets called down from her circle fly her pattern and come aboard on her wires, at a carrier\'s sink', () => {
  const { s, v } = carrier(4, 20, 47), jets = [aloft(s, v, 0, 0.9, 1), aloft(s, v, 2.5, 0.7, 2)];
  run(s, 10);
  assert.equal(s.recoverJets(v), 2, 'two called down');
  run(s, 480, () => jets.every((p) => p.deck.traps > 0));
  for (const p of jets) {
    assert.ok(p.deck.traps === 1 && !p.crashed, p.callsign + ' aboard (bolters ' + p.deck.bolters + ', wave-offs ' + p.deck.waveoffs + ')');
    assert.ok(p.deck.sink > 2 && p.deck.sink < 4.6, p.callsign + ' met her deck sinking ' + p.deck.sink.toFixed(2) + ' m/s: flown into it, no flare');
    assert.ok(Math.abs(p.deck.tdA - DK.LAND.carrier.aim) < 25, p.callsign + '\'s hook met her deck ' + p.deck.tdA.toFixed(1) + ' m along, aimed at ' + DK.LAND.carrier.aim);
  }
});

test('Her landing signal officer waves off a jet coming in to a foul deck, and she goes round', () => {
  const { s, v } = carrier(4, 20, 49), D = DK.deckOf(v), Ld = DK.LAND.carrier, P = [0, 0];
  /* a jet standing in her landing area */
  DK.onLine(D, Ld, 120, 0, P); s.parkOnDeck(v, 'hornet', P[0], P[1], -Ld.ang, { callsign: 'Stuck' });
  /* and one down the groove from its start */
  const p = aloft(s, v, 0, 0.9, 2), Pt = DK.patternOf(v, p), q = Pt.P[Pt.kGroove], F = p.fm, b = v._ch, c = Math.cos(v.angle), sn = Math.sin(v.angle);
  const x = b.px + (q[0] - b.cgx) * c - (q[1] - b.cgy) * sn, y = b.py + (q[0] - b.cgx) * sn + (q[1] - b.cgy) * c, hd = v.angle - Ld.ang, V = 1.2 * FL.wingStall(p, 1);
  Object.assign(F, { x, y, z: 19 + q[2], vx: V * Math.cos(hd), vy: V * Math.sin(hd), vz: -V * Math.sin(DK.PATTERN.glide), flap: 1, thr: 0.4 });
  p.x = x; p.y = y; p.z = F.z; p.gear = 1; p.hook = 1; Object.assign(p.deck, { phase: 'pattern', k: Pt.kGroove, ini: true });
  const w0 = DK.stats.lsoWhy['foul deck'] || 0;
  run(s, 40, () => p.deck.waveoffs > 0);
  assert.ok((DK.stats.lsoWhy['foul deck'] || 0) > w0, 'waved off for a foul deck');
  assert.ok(p.deck.waveoffs === 1 && p.deck.phase === 'pattern' && !p.deck.traps && !p.crashed, 'round again: ' + p.deck.why);
});

test('Down a glide path into a headwind a jet holds her path over the ground (the wind\'s triangle, climb and all)', () => {
  const s = { heightAt: () => 0, map: { w: 20000, h: 20000 }, weather: 'CLEAR', seed: 1, time: 0, wind: { x: -15, y: 0, dir: Math.PI, speed: 15, gust: 1 } };
  const p = { id: 'glide-test', model: 'hornet', skill: 0.9, massK: 1 };
  FL.wingState(s, p);
  const g = 3.5 * Math.PI / 180, V = 69;
  Object.assign(p.fm, { x: 0, y: 5000, z: 600, vx: V - 15, vy: 0, vz: -(V - 15) * Math.tan(g), flap: 1, thr: 0.3 });
  for (let i = 0; i < 30 * 15; i++) FL.wingStep(s, p, { dir: [Math.cos(g), 0, -Math.sin(g)], V, land: true, precise: true }, 1 / 30);
  const x0 = p.fm.x, z0 = p.fm.z;
  for (let i = 0; i < 30 * 15; i++) FL.wingStep(s, p, { dir: [Math.cos(g), 0, -Math.sin(g)], V, land: true, precise: true }, 1 / 30);
  const over = Math.atan2(z0 - p.fm.z, p.fm.x - x0) * 180 / Math.PI;
  assert.ok(Math.abs(over - 3.5) < 0.3, 'her path over the ground ' + over.toFixed(2) + ' degrees, asked 3.5 (through the air ' + (Math.atan2(z0 - p.fm.z, p.fm.x - x0 + 15 * 15) * 180 / Math.PI).toFixed(2) + ')');
});

test('The page\'s changed scripts compile', () => {
  for (const f of ['deck.js', 'hull.js', 'gunnery.js', 'gl-world.js']) new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');
